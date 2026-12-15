"""Derive a review scenario from the preserved May baseline. Never remove JO1 obligations."""
from math import ceil

def february_plan(sch, merged, coverage):
    rows = sch['rows']
    by_id = {r['id']: r for r in rows}
    cutoff = '2027-02-12'
    target = '2027-02-26'
    valid = {r['id'] for r in rows if r['tier'] in ('P0','P1')
             and r.get('start') and max(r['end'],r.get('qaEnd') or '') <= cutoff}
    while True:
        ready = {i for i in valid if set(by_id[i]['deps']) <= valid}
        if ready == valid:
            break
        valid = ready
    for r in rows:
        if r['tier'] not in ('P0','P1') or r['id'] in valid:
            continue
        r['tier'] = 'P3'
        blocked = sorted(set(r['deps']) - valid)
        reason = 'รอ ' + ', '.join(blocked) if blocked else 'ทดสอบไม่จบภายใน 12 ก.พ.'
        r['why'] = reason + ' · เสนอหารือขอบเขต ยังไม่อนุมัติให้ตัดออก · แผนเดิม ' + r['start'] + ' ถึง ' + (r.get('qaEnd') or r['end']) + ' · ' + r['why'].split(' → ')[0]
        r['baseline'] = {k:r.pop(k) for k in ('start','end','qaEnd','who') if k in r}
    sch['to'] = target
    sch['round2'] = {k:dict(sch['round2'][k], start='2027-02-'+a,end='2027-02-'+b)
                     for k,a,b in [('sit','15','17'),('uat','18','22'),('doc','15','25'),('deliver','26','26')]}
    sch['marks'] = {d:t for d,t in sch['marks'].items() if d<=sch['flag']}
    sch['marks'].update({'2027-02-12':'ปิดงานรายใบ','2027-02-15':'SIT','2027-02-18':'UAT',
                         '2027-02-23':'แก้ไขและทวนผล','2027-02-26':'🚩 เป้ารอบ 2'})
    def group(t):
        return [r for r in rows if r['tier']==t]
    def effort(rs):
        return sum(float(r['md'].get(k) or 0) for r in rs for k in ('be','fe','qa','ba','ux','doc'))
    first, second, later = map(group, ('P0','P1','P3'))
    total = effort(first+second+later)
    cap = sum(sch['capacity'].values()) + 20*13
    for c in coverage:
        c['cards'] = sorted({merged.get(i,i) for i in c['cards']})
    mapped = sum(c['status']=='done' or bool(c['cards']) and set(c['cards'])<=valid for c in coverage)
    sch['verdict'] = dict(ok=not later and mapped==len(coverage),label=f'รอหารือ {len(later)} การ์ด · {effort(later):g} MD',
                          p0md=f'{effort(first):g}', capacity=str(sum(sch['capacity'].values())),jo1=f'{mapped}/{len(coverage)} ข้อ')
    sch['summary'] = [
        f'แผนเสนอรอบ 1 วันที่ 29 ม.ค. มี {len(first)} การ์ด ({effort(first):g} MD) · รอบ 2 เพิ่ม {len(second)} การ์ด ({effort(second):g} MD) โดยคงวันและคนตามแผน lean เดิม',
        'ปิดการทดสอบรายใบ 12 ก.พ. · SIT 15–17 ก.พ. · UAT 18–22 ก.พ. · แก้ไขและทวนผล 23–25 ก.พ. · ส่งรอบ 2 วันที่ 26 ก.พ. รอยืนยันวันหยุดและคิว กฟภ.',
        f'งานเต็ม {total:g} MD เทียบกำลังถึง 26 ก.พ. ไม่เกิน {cap:g} MD (ม.ค. รวม ธ.ค. + 20 วัน × 13 คน) ขาดอย่างน้อย {total-cap:g} MD หรือ {ceil((total-cap)/20)} คนเต็มเดือนถ้าเพิ่มเฉพาะ ก.พ. ก่อนหักเวลาทดสอบรวมและข้อจำกัดบทบาท',
        'นับข้อที่มีการ์ดครบในสองรอบหรือเดิมระบุว่าเสร็จแล้ว ยังต้องตรวจรับจริง · P3 คือข้อเสนอให้หารือเพิ่มกำลังหรือปรับรอบกับ กฟภ. ยังอยู่ในขอบเขตเดิม',
        'รอบแรกให้ QA ทำ SIT 40% รอบสอง 60% ที่เหลือ Dev ตรวจไขว้ · MD รวมงานเอกสารและออกแบบ · ช่วงกลาง ธ.ค. ใช้กำลังตามแผนเดิม'
    ]
    print(sch['verdict'],sch['summary'][0],total)
