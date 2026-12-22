const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A8 (กฟภ. 18/12/2569): ผู้ลงนามไม่มีเบอร์ → ช่องเบอร์กรอกเองได้ (ไม่บังคับ · ตรวจรูปแบบ) · มีเบอร์ = เติมอัตโนมัติ แก้ไม่ได้ — ขั้น 1 และขั้น 5 */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 const open=async(title)=>{await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
  await page.getByRole('row').filter({hasText:title}).first().getByRole('button',{name:'เปิด',exact:true}).click();await page.getByRole('radio').first().waitFor();};
 const pick=async(label,q)=>{const c=page.getByRole('combobox',{name:label});await c.click();await c.fill(q);await page.getByRole('option').first().click();};
 for(const [title,kind,who,phoneLabel,hasPhoneQ] of [
  ['ยังไม่นัดหมาย (เลือกนัดหมาย','1',null,'เบอร์โทรศัพท์ผู้ส่งมอบยานพาหนะ',null],
  ['ยังไม่นัดรับยานพาหนะ','5','ธนพล','เบอร์โทรศัพท์ผู้รับมอบยานพาหนะ','ประวิทย์']]){
  await open(title);
  await page.getByRole('radio').first().check({force:true});
  const label=kind==='1'?/^ผู้ส่งมอบยานพาหนะ/:/^ผู้รับมอบยานพาหนะ/;
  await pick(label,who||'ตัวอย่าง');
  const phone=page.getByLabel(phoneLabel,{exact:false});await phone.waitFor();
  assert.equal(await phone.evaluate(e=>e.readOnly),false,kind+': phoneless signer → editable');
  assert.equal(await phone.getAttribute('placeholder'),'ระบุเบอร์โทรศัพท์');
  await phone.fill('abc');await phone.blur();
  await page.getByText('กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง',{exact:true}).waitFor();
  await phone.fill('081-234-5678');await phone.blur();
  assert.equal(await page.getByText('กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง',{exact:true}).count(),0);
  /* ไม่บังคับ: ล้างช่องแล้วไม่มี error */
  await phone.fill('');await phone.blur();assert.equal(await page.getByText('กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง',{exact:true}).count(),0);
  if(hasPhoneQ){await pick(label,hasPhoneQ);const p2=page.getByLabel(phoneLabel,{exact:false});assert.equal(await p2.evaluate(e=>e.readOnly),true,kind+': signer with phone → readonly autofill');assert.match(await p2.inputValue(),/^0/);}
  console.log('OK step',kind);
 }
 assert.deepEqual(errors,[]);console.log('PASS: manual phone for signer without phone (steps 1 and 5), optional, validated; auto-filled when HR has phone');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
