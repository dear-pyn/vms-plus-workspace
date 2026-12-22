const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* D3 AC-03 (22/12/2569 เจ้าของงานตอบ ข): Smart Inventory ไม่ส่งราคามา → แถวจากคลังกรอกราคาเองได้ (แก้ไขจากเมนูแถว) · ปิดงานยังบังคับราคาทุกแถว (MTD-790) */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1600,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://localhost:3020')+'/prototypes/overhaul/';
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอปิดงาน (มาจากการนัดรับยานพาหนะ)'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await page.getByRole('heading',{name:'รายละเอียดงานที่ดำเนินการ',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'แบตเตอรี่ 12V 100Ah'}).first().getByRole('button',{name:'ตัวรถ/เครื่องยนต์',exact:true}).click();
 const row=page.getByRole('row').filter({hasText:'แบตเตอรี่ 12V 100Ah'}).first();await row.waitFor();
 await row.getByRole('button').last().click();await page.getByRole('menuitem',{name:'แก้ไข',exact:true}).click();
 const dlg=page.getByRole('dialog');const price=dlg.getByLabel('ราคาต่อหน่วย (บาท)');
 assert.equal(await price.isEditable(),true,'แถวจากคลัง: ราคากรอกเองได้');
 await price.fill('4500');await dlg.getByRole('button',{name:'บันทึก',exact:true}).click();
 await page.getByRole('row').filter({hasText:'แบตเตอรี่ 12V 100Ah'}).first().getByText('4,500.00').first().waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: D3 smart row price editable');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
