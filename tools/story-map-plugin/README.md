# VMS+ · Story Map JO1 (FigJam plugin)

ให้ dev ประเมิน MD / ย้าย rc / มอบหมายคน ใน FigJam แทนหน้า Hub

1. FigJam → Plugins → Development → Import plugin from manifest → เลือก `manifest.json` โฟลเดอร์นี้
2. ตั้งค่าทีม + แถว rc ในปลั๊กอิน → "วางแผนที่" (โน้ต 1 ใบ = การ์ด 1 ใบ · สีตามสถานะ FLO · ชื่อการ์ดกดไป FLO ได้)
3. ลากโน้ตข้ามแถว = เปลี่ยน rc · แก้ `MD: …` และ `👤 ชื่อ` ในโน้ต · ตัดออก = ลากไปแถว "ตัดออก" + พิมพ์ `เหตุผลตัด: …`
4. "คำนวณจากบอร์ดตอนนี้" → ตารางทันไหม/ล้นกี่ MD/ภาระรายคน + วางสรุปบนบอร์ด

ข้อมูลการ์ดเป็น snapshot จาก Hub (`data.json`) · refresh: `cd tools/hub && node ../../docs/overhaul-quest/export_storymap.cjs && cd ../.. && npm run plugins:build`
ไม่เชื่อมกับค่าที่กรอกใน Hub (คนละที่เก็บ) · `code.js` generated ห้ามแก้ตรง
