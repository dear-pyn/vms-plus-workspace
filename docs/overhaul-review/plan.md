# แผนเตรียมรีวิว Overhaul กับ กฟภ. (QA track + PM track + รวมเอกสาร)

วันที่วางแผน: 16/12/2569 · ผู้รัน: worker (sonnet) 2 ตัวขนานกัน · ผู้รวม: main agent
OUT = /private/tmp/claude-501/s/348426333010/scratchpad/overhaul-review
REPO = /Users/preeyanuchanprasert/Workspace/PEA-Maintain-D/vms-plus-workspace
CODE = /Users/preeyanuchanprasert/Workspace/PEA-Maintain-D/code
TRELLO = /Users/preeyanuchanprasert/Workspace/PEA-Maintain-D/trello

## ค่าตั้งต้นที่ planner เลือกเอง (ไม่ได้ถามเจ้าของงาน)
- ขอบเขต = JO1 ข้อ 7.4 (คำนิยาม + 7.4.1 + 7.4.2 ทุก bullet) + ข้อ cross-cutting ที่ Overhaul ใช้: 7.5 (อู่), 7.6 (รายงาน/แบบฟอร์ม), 7.7 (สิทธิ์), 7.8 (เชื่อมระบบ), 7.9 (login) — เฉพาะส่วนที่แตะ Overhaul
- เลขอ้างอิง bullet = "7.4.1 ข้อ n" นับ bullet ตามลำดับใน jo1-official.txt (บรรทัด 200-229). 7.4.2 มี 14 bullet (รวม 6 bullet ท้ายที่ย่อหน้าต่างระดับ) — นับต่อเนื่อง 1-14
- "ระบบมีจริง" ใช้หลักฐานลำดับนี้: UAT/SIT ผล TC > code main > การ์ด FLO Done > prototype. prototype อย่างเดียว = observed ไม่ใช่ confirmed
- code main ในเครื่องอาจเก่า (maintain-d-fe main ล่าสุด 18/11/2569) — ห้าม pull/fetch; ระบุวันที่ commit ที่อ่านไว้ในหลักฐาน
- รอบส่งมอบ: รอบ 1 = 29/01/2570, รอบ 2 = 26/02/2570 (มติเจ้าของงาน)

## กฎสำหรับ worker ทุกตัว (ห้ามข้าม)
1. อ่าน REPO/AGENTS.md และ REPO/docs/FLO-AGENT-INSTRUCTIONS.md ก่อนเรียก FLO
2. FLO อ่านอย่างเดียว: ใช้ได้แค่ mcp__flo__get_item / list_items / search_items / get_epic_summary. ห้าม create/update/comment/move ใดๆ
3. ห้ามแก้ไฟล์ใน REPO, CODE, TRELLO; ห้ามคำสั่ง git ที่เปลี่ยน state (commit/checkout/pull/fetch/stash). อ่าน git log ได้
4. captures (REPO/tools/capture/captures/) มีข้อมูลส่วนบุคคลจริง — ห้ามคัดลอกชื่อ เลขพนักงาน ทะเบียนรถ เลข PO/เลขงานจริงลงผลลัพธ์ ใช้แค่ "หน้าจอ X มี/ไม่มี field Y"
5. ใน demo script ใช้บทบาท/ประเภทบัญชี (เช่น "หัวหน้า กบค.", "ช่าง", "ผู้อนุมัติ") ไม่ใช่ชื่อคน
6. ทุกแถวต้องมีสถานะหลักฐาน: confirmed (UAT/SIT pass หรือ code main + การ์ด Done) / observed (เห็นใน prototype/capture/code แต่ยังไม่ทดสอบ) / pending (ไม่มีหลักฐาน หรือรอลูกค้า)
7. ห้ามเดาพฤติกรรม backend ว่าเป็น confirmed
8. เขียนผลลัพธ์เป็นภาษาไทย ไฟล์ markdown ตาราง; ข้อความอ้าง JO1 ยกมาตรงตัว ไม่เกิน 1 บรรทัด (ตัดด้วย "…")
9. ทุกจุดที่เรียกระบบภายนอก (Smart Inventory, SAP, VMMS, PEA Life, HR, notification/LINE) ต้องเช็ก 5 ผล: success / retryable / non-retryable / slow / unknown
10. ห้ามเขียนไฟล์อื่นนอก OUT

## แหล่งข้อมูลที่ยืนยันแล้วว่ามีอยู่ (16/12)
| # | แหล่ง | ใช้ทำอะไร |
|---|---|---|
| S1 | REPO/docs/e2e-gap/jo1-official.txt บรรทัด 196-235 | ข้อความ JO1 ที่ลงนาม (7.4-7.9) |
| S2 | REPO/docs/e2e-gap/jo1-coverage.json | map ข้อ JO1 → การ์ด/สถานะ |
| S3 | REPO/docs/e2e-gap/sa-summary.md (## Overhaul, path O1-O7; ## ความเสี่ยงสูงสุด; ## คำถามถึงเจ้าของงาน) | gap ฝั่ง SA |
| S4 | REPO/docs/e2e-gap/cards-sa.json, cards-full-sa.json, cards-jo1-extra.json, schedule.json (tier), estimates.json, overrides.json, pm-summary.md, february-review.md, codex-overhaul-repair.md | การ์ด OH-xx, tier, MD, แผนกุมภา |
| S5 | REPO/tools/hub/index.html — script#flow-check, #jo1-check, #tc-data, #card-data (snapshot 15/12) | Overhaul แถวต่อแถว vs 7.4, ผล TC, สถานะการ์ด. ดึงด้วย python: หา `<script id="X"` แล้ว json.loads เนื้อหา |
| S6 | REPO/docs/journeys/overhaul-user-journey.md + REPO/tools/overhaul-journey-plugin/journey.json | ลำดับ journey (ใช้เป็นแกน demo) |
| S7 | REPO/domains/overhaul/ (README.md, edge-cases.md, open-questions.md, line-questions-map.md, rules.json, features/, prototype/, versions/TODO-overhaul.md, versions/NOTI-overhaul-2026-12-02.md, versions/flo-overhaul-v2-cards.md) | EC, คำถามค้าง, prototype fallback |
| S8 | REPO/docs/e2e-gap/tc-overhaul-notify-recipient.md (12 TC, UAT 15/12; R-06/R-07/R-09 bug ลิงก์) + cr-overhaul-notify-link-draft.md | TC แจ้งเตือน + CR ร่าง |
| S9 | TRELLO/Test case/Sprint 1-7/SIT/, Sprint 8/*.xlsx, Sprint 9/*.xlsx, Sprint 9/prototype-vs-uat/(round1, round2, raw), Testcase Pattern.xlsx, TRELLO/JO-ข้อ7-card-gap-check.csv | TC SIT รายสปรินต์ (อ่าน xlsx ด้วย python openpyxl, filter แถวที่มีคำ Overhaul/โอเวอร์ฮอล/OH/MTD-18..23,33,787 และการ์ดลูก) |
| S10 | FLO product MTD: epic MTD-18,19,20,21,22,23,33,787; การ์ด MTD-24,248,791,792,793,794,805,857,863,974 + ลูกของ epic (list_items/get_epic_summary) | AC + สถานะล่าสุด |
| S11 | CODE/maintain-d-fe/src/app/overhaul-utility-vehicle/ (+[overhaulId]), CODE/maintain-d-be (domain/, adapter/, migrations/ ค้นคำ overhaul) | หลักฐาน code main |
| S12 | REPO/tools/capture/captures/INDEX.md → steps.md ของชุด Overhaul | หลักฐานหน้าจอ UAT (observed, ข้อมูลจริง — ห้ามคัดลอก) |

ถ้าแหล่งใดเปิดไม่ได้: บันทึกในหัวข้อ "แหล่งที่ใช้ไม่ได้" ของผลลัพธ์ แล้วทำต่อ

---

## Track A — Senior QA (worker #1)
เป้าหมาย: ตอบว่า TC พร้อมพาลูกค้าดูครบทุกข้อหรือยัง และเขียนบทเดโม่ ไม่ได้รันเทส (document review)
Skill อ้างอิง: อ่าน REPO/.claude/skills/ ไม่จำเป็น; ใช้แนวทาง senior-qa ได้

### ขั้นตอน
A0. Verify: ls ทุก S1-S12; อ่าน S1 บรรทัด 196-235 สร้างรายการ requirement ID: DEF (คำนิยาม 7.4), 7.4.1-1..7, 7.4.2-1..14, 7.5, 7.6, 7.7, 7.8 (Overhaul เท่านั้น)
A1. อ่าน S6 สร้างลำดับขั้น journey: J1 แผน → J2 PO/จัดจ้าง → J3 นัดหมายอู่ → J4 รับรถ/ลงนาม → J5 ความคืบหน้าซ่อม → J6 ตรวจความปลอดภัยหลังซ่อม → J7 ส่งคืนรถ → J8 ปิดงาน → J9 อนุมัติ → J10 ประกัน/ติดตามหลัง Overhaul. ถ้า S6 ใช้ชื่อขั้นต่างไป ใช้ของ S6 และระบุ mapping
A2. ดึง S5 #tc-data และ #card-data และ #flow-check (python) → รายการ TC ต่อการ์ด Overhaul + ผลล่าสุด
A3. อ่าน S9 xlsx ทุกสปรินต์ + prototype-vs-uat round1/round2 → TC ID, การ์ด, ผล, วันที่. รวมกับ A2 (ถ้าขัดกัน เอาวันที่ใหม่กว่า และทำเครื่องหมาย "ขัดกัน")
A4. อ่าน S8 → TC แจ้งเตือน 12 ข้อ ผล UAT 15/12
A5. FLO (S10) อ่าน AC ของการ์ดที่ map กับแต่ละ requirement → ตรวจว่า AC มี TC รองรับไหม
A6. อ่าน S7 edge-cases.md → EC ของจุดเรียกระบบภายนอก (Smart Inventory, SAP, notification) ตรวจว่ามี TC ครบ 5 ผลไหม
A7. เขียน matrix (a), demo script (b), gaps (c) ลงไฟล์เดียว

### ผลลัพธ์: OUT/qa-readiness.md
(a) ตาราง "ความพร้อม TC" — คอลัมน์:
| Req ID (JO1) | ขั้น journey | การ์ด MTD | TC ID | แหล่ง TC (ไฟล์/sheet) | ผลล่าสุด (pass/fail/not run/none) + วันที่ | เดโม่สดได้? (yes/no/fallback) | blocker | สถานะหลักฐาน |

(b) "สิ่งที่ต้องเล่นให้ดู" เรียงตาม J1→J10 — คอลัมน์:
| ลำดับ | ขั้น | บทบาท/บัญชี | ข้อมูลตั้งต้นที่ต้องเตรียม (ประเภทข้อมูล ไม่ใช่ค่าจริง) | กดอะไร (≤3 บรรทัด) | ผลที่ต้องเห็น | ข้อ JO1 ที่แสดง | ความเสี่ยงถ้าพังกลางเดโม่ | fallback (path prototype / capture set ชื่อ ไม่ใช่รูปที่มีข้อมูลจริง) | เวลา (นาที) |
รวมเวลาเดโม่ทั้งหมดไม่เกิน 45 นาที; ระบุจุดที่ควรเล่นจาก prototype แทนของจริง

(c) "ช่องว่าง" แยก 3 กลุ่ม: ไม่มี TC เลย / TC fail หรือมี bug เปิด (เช่น R-06/R-07/R-09) / TC ยังไม่รัน. แต่ละแถว: Req ID, การ์ด, สิ่งที่ขาด, ความรุนแรง (สูง/กลาง/ต่ำ = กระทบเดโม่หรือการตรวจรับ), ข้อเสนอ (เขียน TC เพิ่ม / แก้ก่อนวันรีวิว / เล่น prototype แทน)
(d) Checklist เตรียมข้อมูลเดโม่บน UAT (บัญชีตามบทบาท, รถในแผน, PO, งานที่อยู่ทุกสถานะ) — ระบุแค่ประเภท
(e) แหล่งที่ใช้ไม่ได้ / ข้อที่ขัดกันระหว่างแหล่ง

### Done criteria (A)
- ทุก Req ID จาก A0 อยู่ใน (a) อย่างน้อย 1 แถว (ไม่มีการ์ด = แถวที่เขียน "none")
- ทุกขั้น J1-J10 อยู่ใน (b) พร้อม fallback
- ทุกแถวมีสถานะหลักฐาน; ไม่มีชื่อคน/เลขพนักงาน/ทะเบียนจริง (grep ไฟล์ผลลัพธ์หาเลข 6+ หลัก และรูปแบบทะเบียนก่อนส่ง)
- ท้ายไฟล์: สรุป 5 บรรทัด (พร้อมเดโม่กี่ข้อ/ทั้งหมด, fail กี่ข้อ, ไม่มี TC กี่ข้อ)

---

## Track B — Senior PM (worker #2)
เป้าหมาย: เทียบ JO1 ที่ลงนาม กับระบบจริง หาจุดไม่ตรง 100% และเตรียมคำถามให้ลูกค้าเลือก
Skill อ้างอิง: แนวทาง po-pm (ไม่ต้องเรียก skill ถ้าไม่จำเป็น)

### ขั้นตอน
B0. Verify: ls S1-S5, S7, S10, S11. สร้างรายการ Req ID เหมือน A0 (ต้องใช้รหัสเดียวกัน: DEF, 7.4.1-n, 7.4.2-n, 7.5, 7.6, 7.7, 7.8, 7.9) พร้อมข้อความ JO1 ตรงตัว ≤1 บรรทัด
B1. อ่าน S2 jo1-coverage.json + S5 #jo1-check + #flow-check → สถานะต่อข้อ
B2. อ่าน S3 (## Overhaul O1-O7, ความเสี่ยง, คำถาม) + S4 (cards-sa, tier จาก schedule.json, MD จาก estimates.json, february-review.md) → gap card OH-xx ต่อข้อ + tier + MD
B3. FLO S10: อ่าน epic + การ์ด; จดสถานะ column, AC ที่ต่างจากถ้อยคำ JO1, มติลูกค้าที่บันทึกในคำอธิบาย
B4. Code S11: ยืนยันว่ามีหน้า/API/field จริงสำหรับข้อที่อ้างว่าทำแล้ว (ค้น field เช่น งบประมาณ, ปีแผน, ค่าแรง, ค่าอะไหล่, ราคายานพาหนะ, export excel/pdf, dashboard, filter, smart inventory). ระบุ path:line และวันที่ commit main
B5. อ่าน S7 open-questions.md + line-questions-map.md → คำถามที่ถามลูกค้าไปแล้ว/ค้างอยู่ (ห้ามถามซ้ำ ให้อ้างอิง)
B6. จัดแต่ละ Req ID เป็น 1 ใน 4 กลุ่ม: ครบ (tick ได้) / ไม่ตรง 100% / ยังไม่ได้ทำเลย / นอกขอบเขต Overhaul
B7. ร่างคำถามถึงลูกค้าสำหรับกลุ่ม "ไม่ตรง" และ "ยังไม่ได้ทำ"

### ผลลัพธ์: OUT/pm-jo1-gap.md
(1) ตาราง "ไม่ตรง JO1 100%" — คอลัมน์:
| # | เลขอ้างอิง (เช่น 7.4.2 ข้อ 6) | ข้อความ JO1 (ยกมา ≤1 บรรทัด) | สิ่งที่ระบบมีจริง (หลักฐาน: MTD-x / path:line / TC ID UAT) | ต่างจาก JO1 ยังไง | คำถามถึงลูกค้า | ทางเลือกที่เราเสนอ | ผลกระทบ MD / วันส่ง (ถ้ารู้, ไม่รู้ = "ยังไม่ประเมิน") | สถานะหลักฐาน |
รูปแบบคำถาม: สุภาพ ปิดท้ายด้วยตัวเลือก เช่น "ขออนุญาตสอบถามว่า … (ก) ใช้ X แทนได้หรือไม่ (ข) ที่แสดงในวันนี้เพียงพอหรือไม่ (ค) ขอยกไปเป็น CR/รอบส่งมอบ 26/02/2570"
(2) "ครบตาม JO1 — ให้ลูกค้า tick" — | เลขอ้างอิง | ข้อความ JO1 | หลักฐาน | จะแสดงในเดโม่ขั้นไหน (J1-J10) |
(3) "ยังไม่ได้ทำเลย" — | เลขอ้างอิง | ข้อความ JO1 | การ์ด/OH ที่วางไว้ (ถ้ามี) | tier | MD | ส่งได้รอบไหน (29/01 / 26/02 / ไม่อยู่ในแผน) | คำถามถึงลูกค้า |
(4) "ข้อขึ้นกับระบบภายนอก" (Smart Inventory, SAP, notification ฯลฯ): สถานะ API ตาม CLAUDE.md root + 5 ผลครบไหม
(5) ความเสี่ยงต่อการตรวจรับ JO1 (top 5) + ค่าปรับที่เกี่ยว (0.20%/วัน ข้อ 13.2) ถ้าเลื่อน
(6) แหล่งที่ใช้ไม่ได้ / ข้อมูลขัดกัน

### Done criteria (B)
- ทุก Req ID จาก B0 อยู่ใน (1), (2) หรือ (3) อย่างใดอย่างหนึ่ง และนับรวมได้ครบ (ใส่บรรทัดนับท้ายไฟล์: ครบ x / ไม่ตรง y / ไม่ได้ทำ z / รวม n)
- ทุกแถว (1)/(3) มีคำถามแบบมีตัวเลือก; ไม่เดา MD — ใช้จาก estimates.json หรือเขียน "ยังไม่ประเมิน"
- ไม่มีข้อมูลส่วนบุคคล; ไม่มีการเขียน FLO/git

---

## Step C — รวมเอกสาร (main agent ทำ หลัง A และ B เสร็จ)
1. ตรวจ Req ID ของ A และ B ตรงกัน; ขัดกัน (เช่น A บอก pass แต่ B บอกยังไม่ได้ทำ) → ใส่หัวข้อ "ข้อขัดกัน" แสดงหลักฐานทั้งสองฝั่ง ไม่ตัดสินเอง
2. เขียน OUT/overhaul-review-pack.md (ภาษาไทย) ลำดับ:
   1) สรุปผู้บริหาร 5 บรรทัด (ครบ/ไม่ตรง/ไม่ได้ทำ, พร้อมเดโม่กี่ข้อ)
   2) วาระประชุมแนะนำ (≤90 นาที): เปิด 5' → เดโม่ J1-J10 45' → tick ข้อที่ครบ 10' → คำถามไม่ตรง JO1 20' → สรุปมติ/ขั้นถัดไป 10'
   3) บทเดโม่ (จาก A-b)
   4) ข้อที่ครบ ให้ tick (B-2)
   5) คำถามถึงลูกค้า เรียงตามเลขข้อ JO1 พร้อมช่องว่าง "มติ" (B-1, B-3)
   6) ความเสี่ยงเดโม่ + fallback; ช่องว่าง TC (A-c)
   7) อื่น ๆ ที่ควรเตรียม (ด้านล่าง)
   8) ภาคผนวก: matrix เต็ม (A-a), แหล่งหลักฐาน
3. grep ข้อมูลส่วนบุคคลอีกรอบก่อนส่งเจ้าของงาน
4. ไม่ publish/ไม่เขียน FLO จนกว่าเจ้าของงานสั่ง (ถ้าจะทำ artifact ตาม memory ให้ถามในคำตอบ 1 บรรทัด)

## อื่น ๆ ที่ควรเตรียม (ใส่ใน pack ข้อ 7)
- ฟอร์มบันทึกมติในที่ประชุม: เลขข้อ JO1 / ตัวเลือกที่ลูกค้าเลือก / ผู้ยืนยัน (ตำแหน่ง) / วันที่ — ใช้ต่อเป็นหลักฐานใน FLO และ CR
- ร่าง CR ที่มีอยู่แล้ว (docs/e2e-gap/cr-overhaul-notify-link-draft.md) พร้อมแนบ ถ้าลูกค้าถามเรื่องลิงก์แจ้งเตือน
- แผนส่งมอบ 2 รอบ (29/01/2570, 26/02/2570) ว่าข้อไหนเข้ารอบไหน — 1 สไลด์/ตาราง
- รายการเอกสารส่งมอบต่อ JO ตาม TOR (คู่มือ 4 ประเภท, รายงานทดสอบ 6 ประเภท) ที่ Overhaul ยังขาด — เช็กแค่ว่ามี/ไม่มี
- ข้อมูลเดโม่บน UAT ต้องเป็นข้อมูลทดสอบ ไม่ใช่ข้อมูลจริงของพนักงาน; สำรอง screenshot/วิดีโอสั้นของแต่ละขั้นที่ไม่มีข้อมูลส่วนบุคคล
- ซ้อมเดโม่ 1 รอบก่อนวันจริง (D-1) ด้วยบัญชีทุกบทบาท; เช็ก UAT build ล่าสุดตรงกับ main
- คำถามเก่าที่ค้างใน domains/overhaul/open-questions.md รวมเข้าวาระเดียวกัน ไม่ถามแยก
