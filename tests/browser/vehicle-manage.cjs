const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* เจ้าของงาน 21/12/2569: แท็บยานพาหนะมีปุ่ม "จัดการ" ท้ายแถว → เข้างานรายคัน (#/job/<po>/<plate>) · แถวที่ยังไม่มี PO ไม่มีปุ่ม */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/vehicles');await page.waitForLoadState('networkidle');
 await page.waitForSelector('table',{timeout:20000});const table=page.locator('table').first();
 const menus=table.getByRole('button',{name:/^จัดการ /});assert.ok(await menus.count()>0,'มีเมนูจัดการท้ายแถว');
 let found=0;const n=await menus.count();
 for(let i=0;i<n;i++){await menus.nth(i).click();const item=page.getByRole('menuitem',{name:'จัดการงาน'});
  if(await item.count()){found++;if(found===1){await item.click();await page.waitForFunction(()=>/#\/job\//.test(location.hash));console.log('went to',decodeURIComponent(page.url().split('#')[1]));await page.goBack();await table.waitFor();}else await page.keyboard.press('Escape');}
  else await page.keyboard.press('Escape');}
 assert.ok(found>0,'มีแถวที่มี "จัดการงาน"');console.log('menus',n,'with manage',found);
 assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
