const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A7 (กฟภ. 18/12/2569): ขั้น 2 แสดง "วันที่หน่วยงานเลือก" แบบอ่านอย่างเดียว เมื่อมีนัดที่หน่วยงานตอบรับ · ไม่มีการนัด = ซ่อน */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 const open=async(title)=>{await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:title}).first().getByRole('button',{name:'เปิด',exact:true}).click();await page.getByRole('heading',{name:'ข้อมูลการรับยานพาหนะเข้าอู่',exact:true}).waitFor();};
 /* เจ้าของงาน 22/12/2569: ลูกค้าต้องการรับทราบวันที่ที่ขั้น 1 เอง → ขั้น 2 ไม่มีช่องนี้ (ขั้น 1 แสดงตอนหน่วยงานตอบรับ) */
 await open('รอตรวจรับยานพาหนะ (มาจากการนัดหมาย)');
 assert.equal(await page.getByLabel('วันที่หน่วยงานเลือก',{exact:true}).count(),0,'step 2 must not show the agency date');
 await page.getByText('การส่งมอบ',{exact:false}).first().click();
 const al=page.getByText('ผู้นำส่งตัวอย่าง ตอบรับนัดหมายแล้ว',{exact:true});await al.waitFor();const box=al.locator('xpath=..');const txt=await box.innerText();assert.ok(txt.includes('วันที่หน่วยงานเลือก 07/10/2569'),txt);assert.ok(txt.includes('ตอบรับเมื่อ 02/10/2569'),txt);assert.equal(await page.getByLabel('วันที่หน่วยงานเลือก',{exact:true}).count(),0,'ไม่มีช่องเดิมแล้ว');await page.screenshot({path:process.env.SHOT||'/private/tmp/claude-501/s/670757822332/scratchpad/shots/a7-alert.png'});
 await open('รอตรวจรับยานพาหนะ (ขั้น 1 เลือกไม่มีการนัดหมาย)');
 assert.equal(await page.getByLabel('วันที่หน่วยงานเลือก',{exact:true}).count(),0);
 assert.deepEqual(errors,[]);console.log('PASS: agency-chosen date shown as info alert at step 1 only; step 2 has none');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
