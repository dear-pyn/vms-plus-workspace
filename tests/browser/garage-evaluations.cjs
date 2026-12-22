const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A3 (21/12/2569 ตัวเลือก ข): ขั้น 7 "ข้อมูลผู้ซ่อม" → ลิงก์ "ดูประวัติการประเมินอู่" → หน้ารายละเอียดอู่มี "ประวัติการประเมิน" เฉลี่ย/จำนวนตรงกับรายการ */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const ctx=await browser.newContext({viewport:{width:1440,height:1000}});const page=await ctx.newPage();page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอส่งอนุมัติปิดงาน'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 const link=page.getByRole('link',{name:'ดูประวัติการประเมินอู่',exact:true});await link.waitFor();
 assert.equal(await link.getAttribute('target'),'_blank');
 const [tab]=await Promise.all([ctx.waitForEvent('page'),link.click()]);tab.setDefaultTimeout(10000);tab.on('pageerror',e=>errors.push(e.message));
 await tab.waitForLoadState('networkidle');
 const sec=tab.getByRole('region',{name:'ประวัติการประเมิน'});await sec.waitFor();
 /* A1 (22/12/2569): รูปแบบ "4.5 ★ (5 ครั้ง)" มีไอคอนดาวคั่น */
 await sec.getByText('(5 ครั้ง)',{exact:true}).waitFor();
 assert.match((await sec.locator('dl').first().textContent()).replace(/\s+/g,''),/4\.5(star)?\(5ครั้ง\)/);
 const table=sec.getByRole('table',{name:'รายการประเมินอู่/ศูนย์บริการ'});
 const rows=await table.locator('tbody tr').evaluateAll(trs=>trs.map(tr=>[...tr.children].map(c=>c.textContent.trim())));
 assert.equal(rows.length,5);
 assert.ok(rows.every(r=>/^PO-\d{6}$/.test(r[0])&&/^\d{2}\/\d{2}\/\d{4}$/.test(r[1])&&/^\d\.\d$/.test(r[2])),JSON.stringify(rows));
 const avg=rows.reduce((n,r)=>n+Number(r[2]),0)/rows.length;assert.equal(avg.toFixed(1),'4.5');
 const keys=rows.map(r=>r[1].split('/').reverse().join(''));assert.deepEqual(keys,[...keys].sort().reverse(),'newest first');
 /* อู่ที่ไม่มีประวัติ (VND-003) */
 await tab.goto(base+'#/garages');await tab.waitForLoadState('networkidle');
 await tab.getByRole('table',{name:'รายการอู่/ศูนย์บริการ'}).getByRole('button',{name:'VND-003',exact:true}).click();
 await tab.getByRole('region',{name:'ประวัติการประเมิน'}).getByText('ยังไม่มีการประเมิน',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: A3 link from step 7 → evaluation history');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
