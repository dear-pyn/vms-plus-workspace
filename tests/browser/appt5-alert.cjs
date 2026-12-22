const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A7 CR (22/12/2569): ขั้น 5 (นัดรับยานพาหนะคืน) หลังหน่วยงานตอบรับ แสดง Alert info เหมือนขั้น 1 */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอปิดงาน (มาจากการนัดรับยานพาหนะ)'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByRole('button',{name:/นัดรับ/}).first().click();
 await page.waitForTimeout(800);await page.screenshot({path:'/private/tmp/claude-501/s/670757822332/scratchpad/shots/a7-step5.png'});await page.getByText('ตอบรับนัดหมายแล้ว',{exact:false}).waitFor();
 assert.match(await page.locator('body').innerText(),/วันที่หน่วยงานเลือก 08\/11\/2569/);
 await page.screenshot({path:process.env.SHOT||'/private/tmp/claude-501/s/670757822332/scratchpad/shots/a7-step5.png'});
 assert.deepEqual(errors,[]);console.log('PASS: A7 step 5 alert');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
