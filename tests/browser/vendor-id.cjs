const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A2 (21/12/2569): Vendor ID ช่องแยกจากรหัสอู่ — คอลัมน์รายการ · ฟอร์ม (ไม่บังคับ ตรวจรูปแบบ) · รายละเอียด · ไม่มีค่า = "-" */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/#/garages');await page.waitForLoadState('networkidle');
 const table=page.getByRole('table',{name:'รายการอู่/ศูนย์บริการ'});await table.waitFor();
 const heads=(await table.getByRole('columnheader').allTextContents()).map(x=>x.trim());
 assert.equal(heads[0],'รหัส');assert.equal(heads[1],'Vendor ID');
 const cells=await table.locator('tbody tr').evaluateAll(trs=>trs.map(tr=>[tr.children[0].textContent.trim(),tr.children[1].textContent.trim()]));
 assert.deepEqual(cells.find(c=>c[0]==='VND-001'),['VND-001','1000012001']);
 assert.deepEqual(cells.find(c=>c[0]==='VND-002'),['VND-002','-']);
 await table.getByRole('button',{name:'VND-002',exact:true}).click();
 await page.getByText('Vendor ID',{exact:true}).first().waitFor();
 await page.getByRole('button',{name:'แก้ไข',exact:true}).first().click();
 const f=page.getByLabel('Vendor ID',{exact:false});await f.waitFor();assert.equal(await f.inputValue(),'');
 await f.fill('ab#1');await f.blur();await page.getByText(/รูปแบบ Vendor ID ไม่ถูกต้อง/).waitFor();
 await f.fill('V-77001');await f.blur();assert.equal(await page.getByText(/รูปแบบ Vendor ID ไม่ถูกต้อง/).count(),0);
 await page.getByRole('button',{name:'บันทึก',exact:true}).click();
 await page.getByText('V-77001',{exact:true}).first().waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: vendor id column/form/detail');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
