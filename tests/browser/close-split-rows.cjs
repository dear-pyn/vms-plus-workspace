const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* D3 (22/12/2569): ขั้น 6 แยกแถวอะไหล่ Smart Inventory กับแถวซื้อเอง */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 try{const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 const row=page.getByRole('row').filter({hasText:'รอปิดงาน (มาจากการนัดรับยานพาหนะ)'}).first();await row.getByRole('button').first().click();
 await page.getByRole('heading',{name:'รายละเอียดงานที่ดำเนินการ',exact:true}).waitFor();
 const wires=page.getByRole('row').filter({hasText:'สายไฟ 6 sq.mm'});
 assert.equal(await wires.count(),2,'สายไฟต้องมี 2 แถว');
 const texts=await wires.allInnerTexts();
 assert.ok(texts.some(t=>/ซื้อเอง/.test(t)),'มีแถวซื้อเอง');
 assert.ok(texts.some(t=>/Smart Inventory/.test(t)),'มีแถว Smart Inventory');
 console.log(texts.map(t=>t.replace(/\s+/g,' ')));
 await page.screenshot({path:process.env.SHOT||'/private/tmp/claude-501/s/670757822332/scratchpad/shots/d3-split.png',fullPage:true});
 console.log('PASS: step 6 splits Smart Inventory row and self-bought row');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
