const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A10 (เจ้าของงาน 22/12/2569): modal "เพิ่มยานพาหนะ" (แผน/PO) กรองประเภทได้หลายค่า (OR) */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/#/plan/ORZ6900001/edit');
 await page.getByRole('button',{name:/เพิ่มยานพาหนะ/}).first().click();
 const dlg=page.getByRole('dialog');await dlg.waitFor();
 /* ประเภทอยู่เป็นบรรทัดล่างของเซลล์ "ยี่ห้อ รุ่น" (ข้อความท้ายสุดในเซลล์) — หาเซลล์ที่มีบรรทัดรองไม่ว่าง */
 const typeCol=async()=>{await dlg.locator('tbody tr').first().waitFor();
  return [...new Set(await dlg.locator('tbody tr').evaluateAll(trs=>trs.map(tr=>{const cells=[...tr.children];const c=cells[2];const leaves=[...c.querySelectorAll('*')].filter(n=>!n.children.length).map(n=>n.textContent.trim()).filter(Boolean);return leaves[leaves.length-1];})))];};
 const all=await typeCol();console.log('types in first page:',all);
 await dlg.getByRole('button',{name:/^ตัวกรอง/}).click();
 const combo=dlg.getByRole('combobox',{name:'ประเภทยานพาหนะ'});await combo.click();
 assert.equal(await combo.evaluate(e=>e.tagName),'INPUT','type filter must be multi-select');
 const lb=page.getByRole('listbox').last();const opts=await lb.getByRole('option').allTextContents();assert.ok(opts.length>=2);
 const pick=opts.slice(0,2).map(t=>t.trim());
 for(const t of pick){await lb.getByRole('option',{name:t,exact:true}).click();}
 await dlg.getByRole('heading',{name:'เพิ่มยานพาหนะ'}).first().click();
 const got=await typeCol();console.log('picked',pick,'got',got);
 assert.ok(got.length>0&&got.every(t=>pick.includes(t)),'OR filter');
 assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
