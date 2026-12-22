const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A10 (กฟภ. 18/12/2569): ตัวกรองประเภทยานพาหนะเลือกได้หลายค่า (OR) · ใช้ร่วม 2 จุด: #/vehicles (VehicleList) และฟอร์มแผน (PlanForm) */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 const types=async(table)=>{const idx=(await table.getByRole('columnheader').allTextContents()).findIndex(t=>t.includes('ประเภท'));assert.ok(idx>=0,'type column');
  return [...new Set(await table.locator('tbody tr').evaluateAll((trs,i)=>trs.map(tr=>{const el=tr.children[i];const sub=el&&[...el.querySelectorAll('*')].filter(n=>!n.children.length).map(n=>n.textContent.trim()).filter(Boolean);return sub&&sub[sub.length-1];}),idx))];};
 for(const route of ['#/vehicles','#/plan/ORZ6900001/edit']){
  await page.goto(base+route);await page.waitForLoadState('networkidle');
  const table=page.getByRole('table').first();await table.waitFor();
  const all=await types(table);
  if(all.length<2){console.log('SKIP (types<2) on',route,all);continue;}
  await page.getByRole('button',{name:/^ตัวกรอง/}).click();
  const dlg=page.getByRole('dialog');
  const combo=dlg.getByRole('combobox',{name:'ประเภทยานพาหนะ'});await combo.click();
  assert.equal(await combo.evaluate(e=>e.tagName),'INPUT',route+' type filter must be multi-select input');
  const pick=all.slice(0,2);
  for(const t of pick){await dlg.getByRole('option',{name:t,exact:true}).click();}
  assert.equal(await dlg.getByRole('button',{name:`เอา ${pick[0]} ออก`}).count(),1);
  assert.equal(await dlg.getByPlaceholder('เลือกประเภทยานพาหนะ').count()+await dlg.getByRole('button',{name:`เอา ${pick[1]} ออก`}).count()>=1,true);
  await dlg.getByRole('button',{name:'ตกลง',exact:true}).click();
  const got=await types(table);assert.ok(got.length>0&&got.every(t=>pick.includes(t)),`${route} OR filter: ${got} ⊆ ${pick}`);
  assert.deepEqual(new Set(got),new Set(pick),route+' both selected types shown');
  /* ล้างตัวกรอง → ทั้งหมด */
  await page.getByRole('button',{name:/^ตัวกรอง/}).click();await page.getByRole('dialog').getByRole('button',{name:'ล้างตัวกรอง',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'ตกลง',exact:true}).click();
  assert.deepEqual(new Set(await types(table)),new Set(all),route+' cleared = all');
  console.log('OK',route,pick);
 }
 assert.deepEqual(errors,[]);console.log('PASS: multi-value vehicle type filter (OR) works on both VehicleBrowser call sites');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
