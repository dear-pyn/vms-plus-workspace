const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A11 AC-03 (22/12/2569 เจ้าของงานตอบ ก): ผู้อนุมัติส่งกลับแก้ไข → แก้รูปก่อน Overhaul ที่ขั้น 7 (มีกล่องอัปโหลด) · ขั้น 6 อ่านอย่างเดียวเสมอ · งานปกติ = อ่านอย่างเดียวทุกขั้น */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 const open=async(title)=>{await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:title}).first().getByRole('button',{name:'เปิด',exact:true}).click();await page.getByRole('heading',{name:'รูปสภาพยานพาหนะก่อน Overhaul',exact:true}).waitFor();};
 const upload=()=>page.locator('input[type=file][aria-label="รูปสภาพยานพาหนะก่อน Overhaul"]');
 await open('ผู้อนุมัติส่งกลับแก้ไข');
 assert.equal(await upload().count(),0,'ขั้น 6: รูปก่อน Overhaul อ่านอย่างเดียว แม้ถูกส่งกลับ');
 await page.getByRole('button',{name:/ยืนยันการส่งอนุมัติ/}).first().click();
 await page.getByRole('heading',{name:'รูปสภาพยานพาหนะก่อน Overhaul',exact:true}).waitFor();
 assert.equal(await upload().count(),1,'ส่งกลับแก้ไข: แก้รูปก่อน Overhaul ได้ที่ขั้น 7');
 await open('รอปิดงาน (มาจากการนัดรับยานพาหนะ)');
 assert.equal(await upload().count(),0,'งานปกติ: อ่านอย่างเดียว');
 assert.deepEqual(errors,[]);console.log('PASS: A11 sent-back edit before-photos at step 7');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
