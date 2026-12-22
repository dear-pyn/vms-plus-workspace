const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* B2 AC-11 (22/12/2569): ส่งสำเร็จแต่ Smart Inventory ยังไม่เบิกจ่าย (ไม่ใช่ COMPLETED) → "ซ่อมสำเร็จ" กดไม่ได้ + ข้อความบอกเหตุผล · (เดิม: ส่งไม่สำเร็จ (400 / timeout) → toast · modal ค้างพร้อมข้อมูล · ตารางไม่มีแถว/ป้าย · ยืนยันซ้ำเมื่อสำเร็จ → มีแถว · กำลังส่ง/ไม่ทราบ modal ค้าง */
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
 const finish=page.getByRole('button',{name:'ซ่อมสำเร็จ',exact:true});
 const hint='ยังมีอะไหล่ที่ Smart Inventory เบิกจ่ายไม่สำเร็จ';
 await submit();
 await page.getByRole('dialog').waitFor({state:'detached'});
 await page.getByText(hint,{exact:false}).waitFor();
 assert.equal(await finish.isDisabled(),true,'ส่งสำเร็จแต่ยังรอของ: ซ่อมสำเร็จกดไม่ได้');
 assert.deepEqual(errors,[]);console.log('PASS: B2 finish blocked while waiting parts');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
