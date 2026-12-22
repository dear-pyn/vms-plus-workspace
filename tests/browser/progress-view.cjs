const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A5 (22/12/2569): ขั้น 7 ตารางบันทึกการติดตามงานซ่อม มีปุ่ม "ดู" ที่ action row → modal ดูอย่างเดียว */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 const row=page.getByRole('row').filter({hasText:'ปิดงานแล้ว (ดูย้อนหลังทุกขั้น)'}).first();await row.getByRole('button').first().click();
 await page.getByRole('heading',{name:'บันทึกการติดตามงานซ่อม',exact:true}).waitFor();
 const eye=page.getByRole('button',{name:/^ดูบันทึกการติดตาม/});
 assert.ok(await eye.count()>=1,'ต้องมีปุ่มดูในแถวติดตาม');
 await eye.first().click();
 const dlg=page.getByRole('dialog');await dlg.waitFor();
 const t=await dlg.innerText();
 for(const k of ['รายละเอียดการติดตามงานซ่อม','วันที่','ความคืบหน้า','รายละเอียด','หมายเหตุ']) assert.ok(t.includes(k),k);
 assert.equal(await dlg.getByRole('textbox').count(),0,'ดูอย่างเดียว ไม่มีช่องกรอก');
 await page.waitForTimeout(500);await page.screenshot({path:process.env.SHOT||'/private/tmp/claude-501/s/670757822332/scratchpad/shots/a5-view.png'});
 await dlg.getByRole('button',{name:'ปิด'}).last().click();await dlg.waitFor({state:'hidden'});
 console.log('PASS: step 7 progress row opens read-only modal');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
