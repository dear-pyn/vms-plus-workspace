const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* เจ้าของงาน 28/12/2569: ไม่แก้รูป · รูปก่อน/หลัง Overhaul แสดงอ่านอย่างเดียวที่ขั้น 7 (ถูกส่งกลับก็ไม่มีกล่องอัปโหลด) · ไม่มีรูป = หัวข้อ + "ไม่มีรูป" */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 const heads=['รูปสภาพยานพาหนะก่อน Overhaul','รูปสภาพยานพาหนะหลัง Overhaul'];
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'ผู้อนุมัติส่งกลับแก้ไข'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByRole('heading',{name:'รายละเอียดงานที่ดำเนินการ',exact:true}).waitFor();
 for(const t of heads) assert.equal(await page.getByRole('heading',{name:t,exact:true}).count(),0,'ขั้น 6 ไม่มี '+t);
 await page.getByRole('button',{name:/ยืนยันการส่งอนุมัติ/}).first().click();
 for(const t of heads) await page.getByRole('heading',{name:t,exact:true}).waitFor();
 {const b=await page.getByRole('heading',{name:heads[0],exact:true}).boundingBox(),a=await page.getByRole('heading',{name:heads[1],exact:true}).boundingBox();assert.ok(b.y<a.y,'ก่อนอยู่เหนือหลัง');}
 assert.equal(await page.locator('input[type=file][aria-label="รูปสภาพยานพาหนะก่อน Overhaul"]').count(),0,'ขั้น 7: รูปอ่านอย่างเดียว แม้ถูกส่งกลับ');
 assert.deepEqual(errors,[]);console.log('PASS: photos view-only at step 7, none at step 6');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
