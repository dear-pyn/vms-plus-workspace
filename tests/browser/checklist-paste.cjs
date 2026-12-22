const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A6: วางหลายรายการเป็นข้อความ → เพิ่มรายการในแม่แบบ */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/#/checklist');
 await page.getByRole('button',{name:'เพิ่มแม่แบบ'}).click();
 await page.getByRole('button',{name:'วางหลายรายการ'}).click();
 const dlg=page.getByRole('dialog');
 await dlg.getByRole('textbox').fill('1. ยางอะไหล่\n2. แบตเตอรี่ | ยี่ห้อ\n- ประแจถอดล้อ\nยางอะไหล่');
 await dlg.getByRole('button',{name:'เพิ่มรายการ'}).click();
 const list=page.getByRole('list',{name:'รายการตรวจรับในแม่แบบ'});
 assert.equal(await list.locator('li').count(),3);
 assert.equal(await page.getByLabel('ชื่อรายการที่ 2').inputValue(),'แบตเตอรี่');
 assert.ok(await page.getByText('ข้ามรายการที่ชื่อซ้ำ 1 รายการ').count());
 assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
