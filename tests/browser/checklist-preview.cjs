const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A6: ตารางแม่แบบมีคอลัมน์ "ใช้กับยานพาหนะ" · ฟอร์มมีตัวอย่างสด "ยานพาหนะที่จะใช้แม่แบบนี้" */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/#/checklist');
 await page.getByRole('columnheader',{name:'ใช้กับยานพาหนะ'}).waitFor();
 const std=await page.getByRole('row',{name:/มาตรฐาน/}).innerText();assert.match(std,/\d+ คัน/);console.log('standard row:',std.replace(/\s+/g,' '));
 await page.getByRole('button',{name:'เพิ่มแม่แบบ'}).click();
 const sec=page.getByRole('region',{name:'ยานพาหนะที่จะใช้แม่แบบนี้'});
 await sec.getByText('ยังไม่มียานพาหนะที่ใช้แม่แบบนี้').waitFor();
 await page.getByLabel('ยี่ห้อ').first().click();await page.getByRole('option',{name:'HINO',exact:true}).click();
 await sec.getByText(/\d+ คัน ·/).waitFor();console.log('preview:',(await sec.innerText()).replace(/\s+/g,' '));
 assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
