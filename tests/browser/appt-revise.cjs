const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A7 (22/12/2569): ขั้น 1 หลังหน่วยงานตอบรับ (ยังไม่เริ่มตรวจรับ) มีปุ่ม "แก้ไข" + "ถัดไป" · แก้ไข = เลือกช่วงใหม่ ส่งนัดใหม่ → รอหน่วยงานตอบรับ */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 const open=async(title)=>{await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:title}).first().getByRole('button',{name:'เปิด',exact:true}).click();await page.getByRole('heading',{name:'ข้อมูลการรับยานพาหนะเข้าอู่',exact:true}).waitFor();};
 /* 1) ถัดไป → ขั้น 2 */
 await open('รอตรวจรับยานพาหนะ (มาจากการนัดหมาย)');
 await page.getByText('การส่งมอบ',{exact:false}).first().click();
 await page.getByText('ตอบรับนัดหมายแล้ว',{exact:false}).waitFor();
 assert.equal(await page.getByRole('button',{name:'แก้ไข',exact:true}).count(),1);assert.equal(await page.getByRole('button',{name:'ถัดไป',exact:true}).count(),1);
 await page.screenshot({path:process.env.SHOT||'/private/tmp/claude-501/s/670757822332/scratchpad/shots/a7-buttons.png'});
 await page.getByRole('button',{name:'ถัดไป',exact:true}).click();
 await page.getByRole('heading',{name:'ข้อมูลการรับยานพาหนะเข้าอู่',exact:true}).waitFor();
 /* 2) แก้ไข แล้วย้อนกลับ = กลับหน้าเดิมไม่บันทึก */
 await page.getByText('การส่งมอบ',{exact:false}).first().click();
 await page.getByRole('button',{name:'แก้ไข',exact:true}).click();
 await page.getByRole('button',{name:'ย้อนกลับ',exact:true}).click();
 await page.getByText('ตอบรับนัดหมายแล้ว',{exact:false}).waitFor();
 /* 3) แก้ไข → ฟอร์มพรีฟิลด์ · ยืนยัน → รอหน่วยงานตอบรับ */
  await page.getByRole('button',{name:'แก้ไข',exact:true}).click();
 await page.getByRole('radiogroup').waitFor();
 assert.equal(await page.getByRole('radio',{name:/ไม่มีการนัดหมาย/}).isDisabled(),true,'ตอบรับแล้ว: เปลี่ยนเป็นไม่มีนัดไม่ได้');
 await page.getByRole('button',{name:'ยืนยัน',exact:true}).click();
 assert.equal(await page.getByText('รอตอบกลับจากหน่วยงาน').count(),0,'ช่วงเดิมผ่านมาแล้ว ต้องเลือกช่วงใหม่ก่อนส่ง');
 await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();await page.getByRole('button',{name:'เติมข้อมูลให้ครบ',exact:true}).click();await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();
 await page.getByRole('button',{name:'ยืนยัน',exact:true}).click();
 await page.getByText('รอตอบกลับจากหน่วยงาน').waitFor();
 /* 4) ไม่มีปุ่มเมื่อเริ่มตรวจรับแล้ว (งานขั้น 3 ขึ้นไป) */
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'ปิดงานแล้ว (ดูย้อนหลังทุกขั้น)'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByText('การส่งมอบ',{exact:false}).first().click();await page.getByText('ตอบรับนัดหมายแล้ว',{exact:false}).waitFor();
 assert.equal(await page.getByRole('button',{name:'แก้ไข',exact:true}).count(),0,'เริ่มตรวจรับ/ปิดงานแล้ว แก้นัดไม่ได้');
 assert.deepEqual(errors,[]);console.log('PASS: step 1 accepted shows แก้ไข/ถัดไป · revise resends · back keeps');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
