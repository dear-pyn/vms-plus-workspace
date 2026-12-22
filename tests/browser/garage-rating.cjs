const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A1 (กฟภ. 18/12/2569): รายการอู่มีคอลัมน์ "คะแนนประเมิน" — ข้อมูลสมมติ */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/#/garages');await page.waitForLoadState('networkidle');
 const table=page.getByRole('table',{name:'รายการอู่/ศูนย์บริการ'});await table.waitFor();
 await table.getByRole('columnheader',{name:'คะแนนประเมิน',exact:true}).waitFor();
 const cells=await table.locator('tbody tr').evaluateAll(trs=>trs.map(tr=>{const c=tr.children[6];const t=c?.cloneNode(true);t?.querySelectorAll('.material-symbols-outlined').forEach(i=>i.remove());return {text:t?.textContent?.replace(/\s+/g,' ').trim(),star:!!c?.querySelector('.material-symbols-outlined')};}));
 const T=cells.map(c=>c.text);assert.ok(T.includes('4.5(5 ครั้ง)'),T.join('|'));assert.ok(T.includes('ยังไม่มีการประเมิน'),T.join('|'));assert.ok(cells.filter(c=>c.text==='4.5(5 ครั้ง)').every(c=>c.star),'มีดาวทุกแถวที่มีคะแนน');assert.ok(cells.filter(c=>c.text==='ยังไม่มีการประเมิน').every(c=>!c.star),'ไม่มีดาวเมื่อไม่มีการประเมิน');
 assert.ok(T.every(c=>/^\d\.\d\([\d,]+ ครั้ง\)$/.test(c)||c==='ยังไม่มีการประเมิน'),T.join('|'));
 assert.deepEqual(errors,[]);console.log('PASS: garage list shows rating column');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
