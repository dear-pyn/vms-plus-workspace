const {chromium}=require('playwright-core');const assert=require('node:assert/strict');
/* A6 (21/12/2569): ตั้งค่าแม่แบบรายการตรวจรับ → ขั้น 2 ของยานพาหนะที่ตรงใช้รายการตามแม่แบบ (snapshot) · เพิ่มรายการเฉพาะคัน · แก้/ลบแม่แบบภายหลังงานเดิมไม่เปลี่ยน */
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1500,height:1100}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base=(process.env.VMS_TEST_URL||'http://127.0.0.1:3021')+'/prototypes/overhaul/';
 await page.goto(base+'#/checklist');await page.waitForLoadState('networkidle');
 await page.getByRole('heading',{name:'ตั้งค่ารายการตรวจรับยานพาหนะ',exact:true}).waitFor();
 const list=page.getByRole('table',{name:'รายการแม่แบบรายการตรวจรับ'});
 const std=list.getByRole('row').filter({hasText:'มาตรฐาน'});await std.getByText('ค่าตั้งต้น',{exact:true}).waitFor();
 assert.equal((await std.locator('td').nth(2).textContent()).trim(),'13');
 await std.getByRole('button',{name:/^จัดการ/}).click();
 assert.equal(await page.getByRole('menuitem',{name:'ลบแม่แบบ',exact:true}).count(),0,'standard cannot be deleted');
 await page.keyboard.press('Escape');
 /* สร้างแม่แบบ — ปุ่มบันทึกกดไม่ได้จนครบ */
 await page.getByRole('button',{name:'เพิ่มแม่แบบ',exact:true}).click();
 const save=page.getByRole('button',{name:'บันทึก',exact:true});assert.equal(await save.isDisabled(),true);
 await page.getByLabel('ชื่อแม่แบบ').fill('แม่แบบทดสอบ');assert.equal(await save.isDisabled(),true,'items blank + no scope');
 await page.getByLabel('ชื่อรายการที่ 1').fill('ตรวจปั๊มไฮดรอลิก');assert.equal(await save.isDisabled(),true,'no scope');
 const types=page.getByRole('combobox',{name:/ประเภทยานพาหนะ/}).or(page.getByLabel('ประเภทยานพาหนะ'));
 await types.first().click();
 for(const t of ['รถเครน 10 ตัน','รถเครน 5 ตัน','รถกระเช้า','รถเจาะหลุมปักเสา']){await page.getByRole('option',{name:t,exact:true}).click();}
 await page.keyboard.press('Escape');await page.getByLabel('ชื่อแม่แบบ').click();
 assert.equal(await save.isDisabled(),false);
 await page.getByRole('button',{name:'เพิ่มรายการ',exact:true}).click();
 await page.getByLabel('ชื่อรายการที่ 2').fill('ชุดแบตเตอรี่เสริม');
 await page.getByLabel('ชนิดรายการที่ 2').selectOption({label:'มี / ไม่มี + ยี่ห้อ และจำนวน'});
 await page.getByRole('button',{name:'เลื่อนรายการที่ 2 ขึ้น',exact:true}).click();
 assert.equal(await page.getByLabel('ชื่อรายการที่ 1').inputValue(),'ชุดแบตเตอรี่เสริม','reorder');
 /* ชื่อซ้ำกับมาตรฐานไม่ได้ */
 await page.getByLabel('ชื่อแม่แบบ').fill('มาตรฐาน');await page.getByText('มีแม่แบบชื่อนี้แล้ว',{exact:true}).waitFor();assert.equal(await save.isDisabled(),true);
 await page.getByLabel('ชื่อแม่แบบ').fill('แม่แบบทดสอบ');
 await save.click();
 await list.getByRole('row').filter({hasText:'แม่แบบทดสอบ'}).waitFor();
 assert.equal((await list.getByRole('row').filter({hasText:'แม่แบบทดสอบ'}).locator('td').nth(2).textContent()).trim(),'2');
 /* ช่องทดสอบ */
 const box=page.getByRole('region',{name:'ทดสอบการเลือกแม่แบบ'});
 await box.getByRole('combobox').click();await box.getByRole('combobox').fill('กรุงเทพ');await page.getByRole('option').first().click().catch(async()=>{await box.getByRole('combobox').fill('');await page.getByRole('option').first().click();});
 await box.getByText('แม่แบบทดสอบ',{exact:true}).waitFor();
 /* ขั้น 2 ของยานพาหนะที่ตรง */
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอตรวจรับยานพาหนะ (มาจากการนัดหมาย'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 const checks=page.getByRole('table',{name:'รายการเอกสารรับยานพาหนะ',exact:true});await checks.waitFor();
 await page.getByText('ใช้แม่แบบ: แม่แบบทดสอบ',{exact:true}).waitFor();
 const rows=await checks.locator('tbody tr').count();assert.equal(rows,2,'2 items from template, not 13');
 assert.equal(await checks.getByText('แผ่นป้ายทะเบียนหน้า-หลัง').count(),0);
 await checks.getByLabel('ยี่ห้อชุดแบตเตอรี่เสริม').waitFor();
 /* รายการเฉพาะคัน */
 await page.getByLabel('รายการเฉพาะคัน').fill('กล้องบันทึกภาพหน้ารถ');
 await page.getByRole('button',{name:'เพิ่มรายการ',exact:true}).click();
 const custom=checks.getByRole('row').filter({hasText:'กล้องบันทึกภาพหน้ารถ'});await custom.getByText('เฉพาะคัน',{exact:true}).waitFor();
 assert.equal(await checks.locator('tbody tr').count(),3);
 await custom.getByRole('button',{name:'ลบรายการ กล้องบันทึกภาพหน้ารถ'}).click();assert.equal(await checks.locator('tbody tr').count(),2);
 /* แก้แม่แบบ + ลบแม่แบบ หลังมี snapshot → งานเดิมไม่เปลี่ยน */
 await page.goto(base+'#/checklist');await page.waitForLoadState('networkidle');
 await list.getByRole('row').filter({hasText:'แม่แบบทดสอบ'}).getByRole('button',{name:/^จัดการ/}).click();
 await page.getByRole('menuitem',{name:'แก้ไข',exact:true}).click();
 await page.getByLabel('ชื่อรายการที่ 1').fill('รายการที่แก้ทีหลัง');await page.getByRole('button',{name:'บันทึก',exact:true}).click();
 await list.waitFor();
 await list.getByRole('row').filter({hasText:'แม่แบบทดสอบ'}).getByRole('button',{name:/^จัดการ/}).click();
 await page.getByRole('menuitem',{name:'ลบแม่แบบ',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'ลบ',exact:true}).click();
 await page.waitForFunction(()=>![...document.querySelectorAll('tr')].some(r=>r.textContent.includes('แม่แบบทดสอบ')));
 await page.goBack().catch(()=>{});
 await page.goto(base+'#/cases');await page.waitForLoadState('networkidle');await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
 await page.getByRole('row').filter({hasText:'รอตรวจรับยานพาหนะ (มาจากการนัดหมาย'}).first().getByRole('button',{name:'เปิด',exact:true}).click();
 await checks.waitFor();
 assert.equal(await checks.locator('tbody tr').count(),2,'old job keeps snapshot after template edited and deleted');
 await checks.getByText('ชุดแบตเตอรี่เสริม').waitFor();assert.equal(await checks.getByText('รายการที่แก้ทีหลัง').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS: A6 template → step 2 snapshot, custom item, edit/delete does not change old job');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
