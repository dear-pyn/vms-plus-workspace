# ต้นแบบ → Figma

ดึงหน้าจอจากต้นแบบ Overhaul (v2) เป็น JSON แล้วใช้ปลั๊กอิน **VMS+ · Prototype → Figma** วาดลง Figma

ผลที่ได้เป็นภาพวาดจาก DOM: frame, text, ไอคอน Material Symbols, svg และรูป **ไม่ใช่ instance ของ library** (ใน `design/component-mapping.json` มี key แค่ตัวเดียว) จึงใช้เป็นจุดเริ่มหรือภาพอ้างอิงได้ แต่ห้ามอ้างว่าตรง design system จนกว่าจะเปลี่ยนเป็น component จริงและตรวจตามขั้น 4 ใน `docs/WORKFLOW.md`

## 1. รันต้นแบบด้วยข้อมูลจำลอง

ห้ามใช้ `npm run dev` ที่อ่าน `.env.local` เพราะชี้ข้อมูลกลางที่คนอื่นใช้อยู่ ให้ build โดยไม่ใส่ค่า Supabase แล้วเปิดไฟล์จาก `out/`

```sh
NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= npm run build
cd out && python3 -m http.server 3111
```

## 2. ดึงหน้าจอ

```sh
npm run figma:export -- --url=http://localhost:3111/prototypes/overhaul/
```

| ตัวเลือก | ผล |
| --- | --- |
| (ไม่ใส่) | หน้า Overview, ทุกเคสที่มีปุ่ม "เปิด" ใน Overview และ **ทุก scene ของ action** ในแต่ละเคส (ดูด้านล่าง) |
| `--no-scenes` | เฉพาะหน้าแรกของแต่ละเคส (แบบเดิม เร็วกว่า) |
| `--max-triggers=40` | จำนวนปุ่มสูงสุดที่กดต่อหน้า |
| `--only=ขั้น 3` | เฉพาะเคสที่ชื่อเคสหรือชื่อกลุ่มมีคำนี้ |
| `--manual` | เปิด Chrome ให้กดเอง กด F8 เพื่อเก็บหน้าปัจจุบัน (ใช้กับ modal และ dropdown ที่เปิดค้าง) ปิดหน้าต่างเมื่อเสร็จ |
| `--width=1280` | ความกว้างจอ (ค่าเริ่มต้น 1440) |

### scene ของ action

ในแต่ละหน้าเคส ตัวดึงจะกดทุกปุ่ม แท็บ dropdown และเมนูที่กดได้ทีละตัว แล้วเก็บผลที่เกิดขึ้น

- modal, เมนู, dropdown, แท็บ, ข้อความแจ้ง หรือเนื้อหาที่เปลี่ยนในหน้า → เก็บเป็น scene `<เคส> · กด "<ปุ่ม>"`
- ถ้าเปิด modal ที่มีช่องกรอก จะกรอกค่าตัวอย่างให้ (เก็บ scene `· กรอกครบ`) แล้วกดปุ่มใน modal ทีละปุ่ม ยกเว้นปิดและยกเลิก → เก็บผลหลังกด เช่นยืนยันสำเร็จ หรือสถานะเปลี่ยน
- หน้าใหม่ที่ไปถึงจากการกดแต่ไม่อยู่ใน Overview → เก็บเป็นหน้าเพิ่ม พร้อม scene ของหน้านั้น
- หน้าที่เหมือนกันทุกตัวอักษรเก็บครั้งเดียว

ทุก scene เริ่มจากข้อมูลตั้งต้น เพราะตัวดึงล้าง localStorage ก่อนโหลดทุกครั้ง และตอบคำขอไป Supabase ด้วย error จึงไม่แตะข้อมูลกลาง แม้รันกับ `npm run dev`

ช่องที่ไม่ใช่ input ปกติ (เช่นปฏิทินหรือ combobox ของเราเอง) อาจกรอกอัตโนมัติไม่ได้ ถ้า scene หลังยืนยันขาดไป ให้ใช้ `--manual` เก็บเพิ่ม

ไฟล์ผลลัพธ์อยู่ที่ `tools/figma-export/out/<วันเวลา>.json` และไม่ขึ้น git

ปุ่ม Mock มุมซ้ายล่างจะไม่ถูกดึง ถ้าส่วนอื่นไม่อยากให้ติดไปด้วย ให้ใส่ `data-figma-skip` ที่ element นั้น

## 3. จัดตาม scene + ใส่เลขกำกับ

```sh
npm run figma:scenes -- tools/figma-export/out/<ไฟล์ export>.json [ไฟล์ export อื่นเพิ่ม …]
```

จัดหน้าจอตาม scene ของ artifact "Overhaul v2 สิ่งที่เปลี่ยน" (Scene 1–13) ตามแผนผังใน `tools/figma-export/scenes.json` แล้วใส่เลขกำกับให้ทุกหน้าจอเป็น `<scene>-<ลำดับ>` เช่น `4-03` หน้าจอในต้นแบบที่ artifact ไม่มี (ขั้น 4, ขั้น 5, รายการแผน, Purchase Order, แถบบน) อยู่ใน Scene 14 ขึ้นไป ส่วนหน้าที่ไม่เข้า scene ไหนเลยอยู่ใน scene สุดท้าย "หน้าอื่นที่ไปถึงจากการกด" จึงไม่มีหน้าจอไหนหาย

ถ้าไม่ใส่ไฟล์ จะใช้ไฟล์ export ล่าสุด ผลลัพธ์คือโฟลเดอร์ `tools/figma-export/out/<วันเวลา>-scenes/` ไฟล์ละ scene (`scene-01.json` …) พร้อม `INDEX.txt` บอกจำนวนหน้าจอและขนาดไฟล์ · ในปลั๊กอินเปิดทีละไฟล์ เมื่อ artifact เพิ่มหรือเปลี่ยน scene ให้แก้ `scenes.json`

## 4. วาดลง Figma

1. ถ้ายังไม่เคย import ปลั๊กอิน ให้เปิด Figma desktop → Plugins → Development → Import plugin from manifest… → เลือก `tools/prototype-figma-plugin/manifest.json`
2. เปิดไฟล์และหน้าที่ต้องการ → Plugins → Development → **VMS+ · Prototype → Figma**
3. เลือกไฟล์ JSON → เลือกหน้าที่จะวาด → ตั้งคำนำหน้าชื่อ frame (ค่าเริ่มต้น `OH2`) → กด **วาดลง Figma**

ไฟล์จาก `figma:scenes` วาดเป็น Section ละ scene: หัวข้อ "Scene N · ชื่อ", รายการสิ่งที่เปลี่ยนตาม artifact, แถวละสถานะของหน้าจอ และเหนือทุก frame มีเลขกำกับกับสิ่งที่กด frame ชื่อ `<เลข> · <สิ่งที่กด>`

ไฟล์จาก `figma:export` ตรง ๆ: แต่ละหน้าเป็น frame ชื่อ `OH2 / <กลุ่ม> / <เคส>` เคสละ 1 แถว: หน้าแรกของเคสอยู่ซ้าย แล้ว scene ของ action เรียงต่อทางขวา ข้อมูลต้นทาง (branch, sha, hash) เก็บใน shared plugin data namespace `vms` key `prototype`

ฟอนต์ที่ใช้คือ IBM Plex Sans Thai และ Material Symbols Outlined **ต้องติดตั้งในเครื่องก่อนเปิด Figma** (ดาวน์โหลดจาก Google Fonts ใส่ `~/Library/Fonts` แล้วปิด-เปิด Figma ใหม่) ถ้าไม่มี ปลั๊กอินจะใช้ฟอนต์ไทยตัวอื่นแทน (IBM Plex Sans Thai Looped → Noto Sans Thai Looped → Sarabun → Thonburi) และแจ้งเตือนในผลลัพธ์ ห้ามใช้ Inter แทน เพราะ Inter ไม่มีอักษรไทย Figma จะแสดงเป็นฟอนต์ไทยแบบไม่มีหัว ส่วนไอคอนที่ไม่มีฟอนต์จะเป็นกรอบเส้นประชื่อ `icon/<ชื่อ>`

## ข้อจำกัด

- Layout เป็นตำแหน่งตายตัว ไม่ใช้ auto layout
- ไม่ดึง gradient, ภาพพื้นหลังจาก CSS และ `::before` / `::after` ส่วนกล่องที่ถูกหมุนหรือเอียงจะวาดเป็นรูปหลายเหลี่ยม
- ข้อความภาษาไทยในบรรทัดที่ยาวอาจตัดคำไม่ตรงกับ browser ให้ตรวจด้วยตาก่อนใช้

แก้ปลั๊กอินที่ `tools/prototype-figma-plugin/source.js` แล้วรัน `npm run plugins:build` ห้ามแก้ `code.js` เพราะไฟล์นี้สร้างอัตโนมัติ
