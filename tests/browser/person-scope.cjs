const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* D1 (มติเจ้าของงาน 21/12/2569 · ยังไม่ยืนยันกับ กฟภ.): ผู้ส่งมอบกรองตามสังกัดยานพาหนะ · ผู้รับมอบไม่กรอง ไม่มีป้าย (กบค.) · ค้นด้วยหน่วยงานได้ */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอตรวจรับยานพาหนะ (มาจากการนัดหมาย)'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByRole('heading',{name:'ลงนามการรับมอบยานพาหนะ',exact:true}).waitFor();
 assert.equal(await page.getByText('ผู้รับมอบยานพาหนะ (กบค.)').count(),0);
 assert.equal(await page.getByRole('combobox').nth(1).getAttribute('placeholder'),'ค้นหาชื่อ-นามสกุล, รหัสพนักงาน, หน่วยงาน');
 await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();await page.getByRole('button',{name:'เติมข้อมูลให้ครบ',exact:true}).click();await page.getByRole('button',{name:'Mock · Prototype',exact:true}).click();
 const giver=page.getByRole('combobox',{name:/ผู้ส่งมอบยานพาหนะ/}),receiver=page.getByRole('combobox',{name:/^ผู้รับมอบยานพาหนะ/});
 
 /* ผู้รับมอบ: ไม่กรอง — ค้น "ตัวอย่าง" ได้หลายหน่วยงาน (กบค. + กฟฟ.) */
 await receiver.click();await receiver.fill('ตัวอย่าง');
 const subs=async()=>page.getByRole('option').evaluateAll(o=>o.map(x=>x.textContent||''));
 let rs=await subs();assert.ok(rs.some(t=>t.includes('กบค.'))&&rs.some(t=>t.includes('กฟฟ.')),'receiver unfiltered: '+rs.length);
 await receiver.fill('กฟฟ.กทม');rs=await subs();assert.ok(rs.length>=1&&rs.every(t=>t.includes('กฟฟ.กทม.')),'search by agency');
 await page.keyboard.press('Escape');
 /* ผู้ส่งมอบ: เฉพาะหน่วยงานเดียว (หรือที่เลือกไว้เดิม) */
 if(await giver.isEnabled()){await giver.click();await giver.fill('ตัวอย่าง');const gs=await subs();
  const agencies=new Set(gs.map(t=>(t.match(/กฟฟ\.[^\s·]+/)||[])[0]));assert.ok(gs.length>=1&&agencies.size<=2,'giver filtered by vehicle agency: '+[...agencies]);
  assert.ok(gs.every(t=>!t.includes('กบค.')),'no กบค. staff in giver list');await page.keyboard.press('Escape');}
 assert.deepEqual(errors,[]);console.log('PASS: giver filtered by vehicle agency, receiver unfiltered + agency search, no (กบค.) tag');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
