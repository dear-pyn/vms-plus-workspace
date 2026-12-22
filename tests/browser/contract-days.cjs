const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A9 (มติ 21/12/2569): วันเริ่ม + จำนวนวัน → วันสิ้นสุดอ่านอย่างเดียว · บังคับ · PO เดิมไม่มีจำนวนวัน = "-" */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 await page.goto(base+'#/plan/ORZ7000011/po/new');await page.waitForLoadState('networkidle');
 const start=page.getByLabel('วันเริ่มสัญญา');const days=page.getByLabel('จำนวนวันของสัญญา');const end=page.getByLabel('วันสิ้นสุดสัญญา');
 await start.waitFor();
 assert.equal(await end.evaluate(e=>e.readOnly),true);
 await page.getByText('คำนวณจากวันเริ่มสัญญาและจำนวนวัน นับวันเริ่มเป็นวันที่ 1',{exact:true}).waitFor();
 await start.fill('25/01/2570');await start.blur();
 await days.fill('10');assert.equal(await end.inputValue(),'03/02/2570');
 await days.fill('1');assert.equal(await end.inputValue(),'25/01/2570');
 await days.fill('0');await days.blur();await page.getByText('กรุณาระบุจำนวนวันเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป',{exact:true}).waitFor();
 assert.equal(await end.inputValue(),'');
 await days.fill('1.5');assert.equal(await days.inputValue(),'15','non-digits stripped');
 /* ปุ่มบันทึกกดไม่ได้เมื่อไม่มีวัน (ช่องอื่นอาจยังไม่ครบ จึงเช็คว่า disabled แน่ๆ) */
 await days.fill('');assert.equal(await page.getByRole('button',{name:'บันทึก',exact:true}).isDisabled(),true);
 /* PO เดิม: ไม่มีจำนวนวัน → "-" และวันสิ้นสุดเดิมยังอยู่ */
 /* หน้าใหม่ — ฟอร์มที่แก้ค้างมี leave guard */
 const page2=await browser.newPage({viewport:{width:1440,height:1000}});page2.setDefaultTimeout(10000);page2.on('pageerror',e=>errors.push(e.message));
 await page2.goto(base+'#/plan/ORZ6900001/po/PO-690101');await page2.waitForLoadState('networkidle');
 const dd=page2.locator('dt',{hasText:'จำนวนวันของสัญญา'}).locator('xpath=following-sibling::dd[1]');await dd.waitFor();assert.equal((await dd.textContent()).trim(),'-');
 assert.match(await page2.locator('dt',{hasText:'วันสิ้นสุดสัญญา'}).locator('xpath=following-sibling::dd[1]').textContent(),/30\/11\/2569/);
 /* แก้ PO เดิม: ระบบคำนวณจำนวนวันจากวันเริ่ม/สิ้นสุดมาให้ (22/12/2569) 01/09–30/11/2569 = 91 วัน */
 await page2.goto(base+'#/plan/ORZ6900001/po/PO-690101/edit');await page2.waitForLoadState('networkidle');
 const dEdit=page2.getByLabel('จำนวนวันของสัญญา');await dEdit.waitFor();assert.equal(await dEdit.inputValue(),'91');
 assert.deepEqual(errors,[]);console.log('PASS: A9 contract days → end date');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
