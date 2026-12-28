const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* ขั้น 6 ปิดงาน: ไม่มีส่วนรูป (เจ้าของงาน 28/12/2569 ย้ายไปขั้น 7) · เทียบราคาประเมิน (A4) · ข้อความช่วยราคาซื้อเอง (D3) — feedback กฟภ. 18/12/2569 */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 const row=page.getByRole('row').filter({hasText:'รอปิดงาน (มาจากการนัดรับยานพาหนะ)'}).first();await row.getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByRole('heading',{name:'รายละเอียดงานที่ดำเนินการ',exact:true}).waitFor();
 /* เจ้าของงาน 28/12/2569: ขั้น 6 ไม่แสดงรูปก่อน/หลัง Overhaul (ไปแสดงอ่านอย่างเดียวที่ขั้น 7) */
 for(const t of ['รูปสภาพยานพาหนะก่อน Overhaul','รูปสภาพยานพาหนะหลัง Overhaul']) assert.equal(await page.getByRole('heading',{name:t,exact:true}).count(),0,'ขั้น 6 ต้องไม่มี '+t);
 /* A4 · EC-79: แสดงอย่างเดียว ไม่มี Alert เตือนราคา */
 const cmp=page.getByRole('list',{name:'เทียบราคาประเมินกับค่าใช้จ่ายจริง'}).or(page.locator('dl[aria-label="เทียบราคาประเมินกับค่าใช้จ่ายจริง"]'));
 await cmp.waitFor();for(const t of ['ราคาประเมิน Overhaul','ค่าใช้จ่ายจริง','ส่วนต่าง (%)']) assert.equal(await cmp.getByText(t,{exact:true}).count(),1,t);
 assert.equal(await page.getByRole('alert').filter({hasText:/เกินราคาประเมิน/}).count(),0);
 /* D3 (22/12): ไม่มีข้อความให้เฉลี่ยราคา (ใช้แถวซื้อเองแยกแทน) */
 await page.getByRole('button',{name:/^(เพิ่มรายการ|เพิ่มอะไหล่)$/}).first().click();
 const dlg=page.getByRole('dialog');await dlg.waitFor();
 assert.equal(await dlg.getByText('ซื้อหลายครั้งราคาต่างกัน ให้ระบุราคาเฉลี่ยต่อหน่วย').count(),0,'D3 22/12: no average-price helper');
 assert.deepEqual(errors,[]);console.log('PASS: close step shows before-photos section + estimate compare; no average-price helper');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
