const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* B2 (22/12/2569): ส่งไม่สำเร็จ (400 / timeout) → toast · modal ค้างพร้อมข้อมูล · ตารางไม่มีแถว/ป้าย · ยืนยันซ้ำเมื่อสำเร็จ → มีแถว · กำลังส่ง/ไม่ทราบ modal ค้าง */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1600,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/job/PO-690101/'+encodeURIComponent('8234 กค กทม'));await page.waitForLoadState('networkidle');
 const mode=async(label)=>{await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();await page.getByLabel('Smart Inventory').selectOption({label});await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();};
 const table=()=>page.getByRole('table',{name:'รายการเบิกอะไหล่',exact:true});
 const submit=async()=>{
  await page.getByRole('button',{name:'เบิกอะไหล่',exact:true}).first().click();
  const dlg=page.getByRole('dialog');
  await dlg.getByRole('searchbox').or(dlg.getByPlaceholder('ค้นหาชื่อหรือรหัสอะไหล่')).first().fill('กรองน้ำมัน');
  await dlg.getByRole('button',{name:/^เพิ่ม กรองน้ำมันเครื่อง จากคลัง Smart Inventory/}).click();
  await dlg.getByRole('button',{name:'ตรวจสอบรายการ',exact:true}).click();
  for(const l of ['ผู้ตรวจ','หัวหน้าคลังพัสดุ','ผู้อนุมัติ']){const s=dlg.getByLabel(l,{exact:true});await s.selectOption({index:1});}
  await dlg.getByRole('button',{name:'ถัดไป',exact:true}).click();
  await dlg.getByLabel('โดยให้ส่งไปที่กอง/คลังพัสดุ').fill('คลังพัสดุ กบค.');
  await dlg.getByLabel('สำหรับใช้ในงาน').fill('ซ่อมรถ');
  await dlg.getByRole('button',{name:'ยืนยันเบิกอะไหล่',exact:true}).last().click();
 };
 const toastText='ส่งใบเบิกไป Smart Inventory ไม่สำเร็จ';
 const rowsOf=()=>table().getByRole('row').filter({hasText:'กรองน้ำมันเครื่อง'});
 /* 1) ล้มเหลวทั้ง 2 แบบ: toast + เหตุผล + ข้อความต่อท้าย · modal ค้างพร้อมข้อมูล · ตารางไม่มีแถว/ป้าย · ยืนยันซ้ำเมื่อสำเร็จ → แถวสำเร็จ modal ปิด */
 const before=await rowsOf().count();
 for(const [m,reason] of [['ส่งใบเบิกไม่สำเร็จ · ข้อมูลไม่ถูกต้อง (400)','ไม่พบรหัสพนักงานของผู้อนุมัติ'],['ส่งใบเบิกไม่สำเร็จ · ระบบไม่ตอบ (ส่งซ้ำได้)','ระบบ Smart Inventory ไม่ตอบ']]){
  await mode(m);await submit();
  await page.getByText(toastText,{exact:true}).waitFor();
  await page.getByText(reason).first().waitFor();await page.getByText('ข้อมูลยังอยู่ในกล่อง แก้ไขแล้วกดยืนยันอีกครั้ง').waitFor();
  const dlg=page.getByRole('dialog');
  assert.equal(await dlg.count(),1,m+': modal stays open');
  assert.equal(await dlg.getByLabel('โดยให้ส่งไปที่กอง/คลังพัสดุ').inputValue(),'คลังพัสดุ กบค.',m+': header kept');
  assert.equal(await dlg.getByLabel('สำหรับใช้ในงาน').inputValue(),'ซ่อมรถ',m+': detail kept');
  await dlg.getByRole('button',{name:'ย้อนกลับ',exact:true}).click();
  for(const l of ['ผู้ตรวจ','หัวหน้าคลังพัสดุ','ผู้อนุมัติ'])assert.notEqual(await dlg.getByLabel(l,{exact:true}).inputValue(),'',m+': approver '+l+' kept');
  await dlg.getByText('กรองน้ำมันเครื่อง').first().waitFor();
  assert.equal(await rowsOf().count(),before,m+': no new row');
  assert.equal(await table().getByRole('row').filter({hasText:'ส่งไม่สำเร็จ'}).count(),0,m+': no failed badge');
  /* ปิด modal เอง = ทิ้งข้อมูล */
  await page.keyboard.press('Escape');
  if(await page.getByRole('dialog').count())await page.getByRole('dialog').getByRole('button',{name:/ปิด|ย้อนกลับ/}).first().click().catch(()=>{});
  await page.goto(base+'#/job/PO-690101/'+encodeURIComponent('8234 กค กทม'));await page.reload();await page.waitForLoadState('networkidle');
  assert.equal(await rowsOf().count(),before,m+': still no row after reload');
 }
 /* แก้แล้วกดยืนยันอีกครั้งเมื่อสลับเป็นสำเร็จ */
 await mode('ส่งใบเบิกไม่สำเร็จ · ระบบไม่ตอบ (ส่งซ้ำได้)');await submit();
 await page.getByText(toastText,{exact:true}).waitFor();
 await mode('ปกติ');
 const dlg2=page.getByRole('dialog');
 await dlg2.getByRole('button',{name:'ยืนยันเบิกอะไหล่',exact:true}).last().click();
 await page.getByText('เบิกอะไหล่สำเร็จ',{exact:true}).first().waitFor();
 await page.waitForFunction(()=>!document.querySelector('[role=dialog]'));
 await table().getByRole('row').filter({hasText:'เบิกจ่ายสำเร็จ'}).first().waitFor();
 assert.equal(await rowsOf().count(),before+1,'success adds exactly one row');
 assert.equal(await table().getByRole('row').filter({hasText:'ส่งไม่สำเร็จ'}).count(),0);
 /* 4) กำลังส่ง / ไม่ทราบสถานะ (มติ 08/12/2569 เดิม): modal ยังเปิด ข้อมูลอยู่ ไม่มีแถวใหม่ */
 for(const m of ['กำลังส่ง (ระหว่างส่งซ้ำอัตโนมัติ)','ไม่ทราบสถานะ (EC-12)']){
  await mode(m);await submit();await page.waitForTimeout(900);
  assert.equal(await page.getByRole('dialog').count(),1,m+': modal stays open');
  assert.equal(await table().getByRole('row').filter({hasText:'ส่งไม่สำเร็จ'}).count(),0);
  assert.equal(await rowsOf().count(),before+1);
  await page.keyboard.press('Escape');await page.getByRole('dialog').getByRole('button',{name:'ปิด'}).first().click({timeout:2000}).catch(()=>{});
  await page.goto(base+'#/job/PO-690101/'+encodeURIComponent('8234 กค กทม'));await page.reload();await page.waitForLoadState('networkidle');
 }
 assert.deepEqual(errors,[]);console.log('PASS: B2 failed requisition not stored, modal keeps data');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
