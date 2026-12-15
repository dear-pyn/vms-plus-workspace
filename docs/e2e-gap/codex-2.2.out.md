สร้างและตรวจสอบไฟล์ JSON UTF-8 ทั้งสองไฟล์แล้ว โดยไม่ได้แก้ไขไฟล์เดิม

- [jo1-coverage.json](/Users/preeyanuchanprasert/Workspace/PEA-Maintain-D/vms-plus-workspace/docs/e2e-gap/jo1-coverage.json) มี 188 รายการ แบ่งเป็น `done` 8 รายการ, `covered` ด้วยการ์ดเดิม 90 รายการ และ `uncovered` 90 รายการ
- [cards-jo1-extra.json](/Users/preeyanuchanprasert/Workspace/PEA-Maintain-D/vms-plus-workspace/docs/e2e-gap/cards-jo1-extra.json) มีการ์ดใหม่ `JO-01` ถึง `JO-90` เชื่อมกลับไปยังรายการ `uncovered` ครบทุกข้อ

Hub ไม่มีรายการสถานะเขียว จึงใช้หลักฐานการทำงานที่บันทึกไว้ใน Hub และการ์ดเดิมประกอบการจัดสถานะ `done` ส่วน PVT เพิ่มตามโจทย์และระบุไว้ในไฟล์ว่ารอยืนยันกับ กฟภ. เพราะใบสั่งงานไม่ได้ระบุชื่อการทดสอบนี้โดยตรง