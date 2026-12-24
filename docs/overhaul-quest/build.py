# รวมข้อมูล Overhaul (FLO จริง · รีวิวลูกค้า v3 · JO1/E2E gap) -> overhaul-quest-data.json
# ผู้รับผิดชอบ = ช่อง assignee ของการ์ดใน FLO เท่านั้น (ไม่เดา · ไม่มีการ์ด = ไม่มีชื่อ)
import json,collections,re,datetime as dt
F=json.load(open('ov-flo.json'))['cards']; F2=json.load(open('ov-flo2.json'))['cards']; R=json.load(open('ov-review.json')); G=json.load(open('ov-gap.json'))
PEOPLE={'Kaewta Sueyanyongsiri':'K','Panupong Yapradith':'Y','Preeyanuch Anprasert':'D','Purim Phumwana':'U','permpoon poolperm':'P','Varattaya Panyachotchuang':'V','Tapakorn Nakason':'T'}
SM={'todo':'todo','in_progress':'doing','done':'done',None:'todo'}
FM={c['key']:dict(state=c['state'],who=[PEOPLE[a] for a in c['assignees'] if a in PEOPLE]) for c in F}
for c in F2: FM[c['key']]=dict(state=SM[c['status']],who=[PEOPLE[a] for a in c['assignees'] if a in PEOPLE])
STAGES=[('วางแผน','🗺️'),('PO','📜'),('นัดหมาย','📅'),('ส่งรถ/ติดตาม','🚚'),('ปิดงาน','🏁'),('อนุมัติ','✅'),('ประกัน/ติดตามหลัง','🛡️'),('อู่','🔧'),('รายงาน/เอกสาร','📄'),('ทดสอบ/ส่งมอบ','👑')]
EPIC_STAGE={'MTD-18':'ส่งรถ/ติดตาม','MTD-19':'ปิดงาน','MTD-20':'อนุมัติ','MTD-21':'นัดหมาย','MTD-22':'นัดหมาย','MTD-23':'อู่','MTD-33':'รายงาน/เอกสาร'}
KW=[('PO','PO'),('นัด','นัดหมาย'),('อู่','อู่'),('ปิดงาน','ปิดงาน'),('อนุมัติ','อนุมัติ'),('ประกัน','ประกัน/ติดตามหลัง'),('Dashboard','รายงาน/เอกสาร'),('รายงาน','รายงาน/เอกสาร'),('แผน','วางแผน'),('เบิก','ส่งรถ/ติดตาม')]
STAGE_OV={'MTD-788':'ส่งรถ/ติดตาม','MTD-55':'รายงาน/เอกสาร','MTD-58':'รายงาน/เอกสาร','MTD-64':'รายงาน/เอกสาร','MTD-66':'รายงาน/เอกสาร','MTD-67':'รายงาน/เอกสาร'}
def stage_of(c):
    if c['key'] in STAGE_OV: return STAGE_OV[c['key']]
    if c['key'] in ('MTD-538','MTD-539','MTD-699','MTD-700','MTD-701','MTD-704') or 'Purchase Order' in c['title']: return 'PO'
    if c['type']=='test': return 'ทดสอบ/ส่งมอบ'
    if c['epic'] in EPIC_STAGE and c['epic']!='MTD-18': return EPIC_STAGE[c['epic']]
    for k,s in KW:
        if k.lower() in c['title'].lower(): return s
    return EPIC_STAGE.get(c['epic'],'ส่งรถ/ติดตาม')
TESTSTEP={'MTD-1053','MTD-1248','MTD-822','MTD-823','MTD-948'}  # ไม่ใช่ Overhaul / ซ้ำ
v3keys={i['flo'] for i in R['items'] if i['flo']}|{'MTD-1231'}
D2={c['key'] for c in F2 if c['category'] in('test','doc-kt','doc-test-report','doc-plan','security','deploy') and c['key'] not in TESTSTEP}
items=[];fkeys={c['key'] for c in F}
def short(t):
    t=re.sub(r'^(\[[^\]]*\]\s*)+','',t).strip()
    return t if len(t)<=70 else t[:68].rsplit(' ',1)[0]+'…'
SHORT={'MTD-1056':'แผนดำเนินงานและ Timeline','MTD-1057':'รายละเอียดบุคลากรและ Man-day','MTD-1058':'Deployment Plan / Phasing Plan','MTD-1059':'แผน Implementation รายฟังก์ชัน','MTD-1060':'นัดอบรมผู้พัฒนา (KT Source Code)','MTD-1061':'Requirement Specification','MTD-1062':'Business Flow / User Flow','MTD-1063':'คู่มือผู้ใช้ (User Manual)','MTD-1064':'Figma Hi-Fi / Design System','MTD-1065':'Source Code ใน Git กฟภ.','MTD-1066':'System Architecture','MTD-1067':'API Specification','MTD-1068':'ER Diagram + Data Dictionary','MTD-1069':'API Collection (Postman)','MTD-1070':'อบรมผู้พัฒนา: อธิบาย Source Code','MTD-1071':'Unit Test (รายงานรวม)','MTD-1072':'Installation Plan','MTD-1073':'คู่มือติดตั้ง + คู่มือผู้ดูแลระบบ','MTD-1074':'Server Environment Configuration','MTD-1075':'Fortify SCA (Source Code)','MTD-1076':'Black Duck (Library)','MTD-1077':'Fortify WebInspect (Web App)','MTD-1078':'Test Plan','MTD-1079':'Test Case Matrix','MTD-1080':'รายงานผล Functional/Unit/SIT/UAT','MTD-1081':'UAT บน UAT odds + กฟภ. ลงนาม','MTD-1082':'Non-Functional / Load Test','MTD-1052':'Integration test env. (Pass with condition)','MTD-1054':'เตรียมข้อมูลทดสอบ UAT','MTD-1055':'เอกสาร Warranty 1 ปี'}
def fm(k): return FM.get(k,{}).get('who',[])
# 1 การ์ดเดิมใน FLO
for c in F:
    if 'epic' in (c['tags'] or []) or c['key'] in v3keys or c['key'] in D2 or (c['state']=='off' and c['type']=='other'): continue
    if c['type']=='defect' or c['key'] in TESTSTEP: continue
    items.append(dict(id=c['key'],stage=stage_of(c),title=short(c['title']),src='flo',flo=c['key'],state=FM[c['key']]['state'],who=fm(c['key']),cr=c['type']=='cr'))
_tc=[i for i in items if i['stage']=='ทดสอบ/ส่งมอบ' and i['state']=='done' and i['src']=='flo']
items=[i for i in items if i not in _tc]
if _tc: items.append(dict(id='TC-sprint',stage='ทดสอบ/ส่งมอบ',title='เขียน TC + Execute test รายสปรินต์ (%d ใบ ปิดแล้ว)'%len(_tc),src='test',flo=None,state='done',who=[],cat='ทดสอบ',n=len(_tc)))
# 2 ขั้น ทดสอบ/ส่งมอบ: การ์ดเอกสาร/ทดสอบจริงจาก FLO
CAT={'test':'ทดสอบ','security':'Security scan','doc-kt':'เอกสารส่งมอบ','doc-test-report':'รายงานทดสอบ','doc-plan':'เอกสารแผน','deploy':'Deploy/ติดตั้ง'}
for c in F2:
    if c['key'] not in D2: continue
    items.append(dict(id=c['key'],stage='ทดสอบ/ส่งมอบ',title=SHORT.get(c['key'],short(c['title']).split(' — ')[0]),src='test',flo=c['key'],state=FM[c['key']]['state'],who=fm(c['key']),cat=CAT[c['category']]))
for id_,t,cat in [('X-1','เขียน TC ที่ยังไม่มี (อู่ เบิกอะไหล่ SI HR)','ทดสอบ'),('X-2','TC ผู้รับแจ้งเตือนนอกแผน 12 ข้อ','ทดสอบ'),('X-3','รัน TC ที่ค้าง ~260 ข้อ','ทดสอบ'),('X-4','ทดสอบ 5 ผลลัพธ์ของระบบภายนอก (SI · HR)','ทดสอบ'),('X-5','PVT หลัง Go-Live (ถ้า กฟภ. กำหนด)','ทดสอบ'),('X-6','ชุดส่งมอบ: Hard copy 1 ชุด + Thumb drive 5 อัน + Git','เอกสารส่งมอบ'),('X-7','Time Sheet ส่งพร้อมงานต่อ JO','เอกสารส่งมอบ')]:
    items.append(dict(id=id_,stage='ทดสอบ/ส่งมอบ',title=t,src='test',flo=None,state='nocard',who=[],cat=cat))
# 3 รีวิวลูกค้า v3 (assignee = การ์ดใน FLO)
def s3(i):
    if i['flo']: return 'proto' if i['proto_done'] else 'todo'
    return 'proto' if i['proto_done'] else 'nocard'
def pick(st):
    for s,_ in STAGES:
        if st.startswith(s) or s in st: return s
    return 'ส่งรถ/ติดตาม'
_seen={}
for i in R['items']:
    pend=i['decision']=='pending' or i['code'] in('A6',) or i['code'].startswith('N-')
    if i['flo'] and i['flo'] in _seen:
        j=_seen[i['flo']]; j['title']+=' + '+i['title'][:50]; j['code']+=' · '+i['code']; continue
    it=dict(id='v3-'+i['code'],stage=pick(i['stage']),title=i['title'][:70],src='review',flo=i['flo'],state=s3(i),who=fm(i['flo']) if i['flo'] else [],cr=i['kind']=='cr',defect=i['kind']=='defect',pending=pend,code=i['code'],md=i['est_md'])
    items.append(it)
    if i['flo']: _seen[i['flo']]=it
# 4 JO1 gap (ไม่รวม E2E เพราะใช้การ์ดจริงด้านบน)
for g in G['items']:
    b=g['bucket']
    if b in('dup_existing','not_needed','e2e'): continue
    if g['code']=='7.4.1-1': continue
    st='done' if b=='done' else 'nocard'
    items.append(dict(id=g['code'],stage=g['stage'] if g['stage'] in dict(STAGES) else 'รายงาน/เอกสาร',title=g['title'][:70],src='gap',flo=None,parent=g['flo'],state=st,who=[],pending=b=='pending_decision',round=2 if b=='round2' else 1,md=g['est_md'],jo=g['jo_ref'],note=g['note']))
# 4b จับคู่กับการ์ดจริงทั้งบอร์ด (ไล่ 23/12) — การ์ดมาก่อนข้อใน JO
MP=json.load(open('ov-map.json'))
for k,(stg,t,stt) in MP['extra'].items():
    if not any(i.get('flo')==k for i in items): items.append(dict(id=k,stage=stg,title=t,src='flo',flo=k,state=stt,who=fm(k),cr=False))
byflo={i['flo']:i for i in items if i.get('flo')}
drop=set()
for i in items:
    v=MP['m'].get(i['id'])
    if not v or i['state'] not in('nocard','proto','todo') or (i['src']=='review' and i['flo']): continue
    kind,cards=v[0],v[1:]
    if kind=='match':
        t=byflo.get(cards[0])
        if t: t.setdefault('covers',[]).append(i['title'][:40]); drop.add(i['id'])
        else: i['flo']=cards[0]; i['state']='done'
    elif kind in('partial','none') and cards: i['parent']=cards[0]; i['partial']=kind=='partial'
    elif kind in('decided','parked'):
        i['pending']=True; i['why']=('ตัดสินแล้วว่าไม่ทำ' if kind=='decided' else 'พักไว้ (API ยังไม่รองรับ)')+' · ดู '+cards[0]
# ตัดข้อที่เจ้าของงานตอบแล้วว่าไม่ต้องทำเพิ่ม (หน้า 'รีวิว Overhaul กับ กฟภ.' 18/12) ไม่นับซ้ำกับการ์ดเดิม
OWNER_NO_NEW={'OH-19':'ประกัน 180 วัน: เลือก ค กรอกเองแบบวันนี้ (MTD-791)','OH-16':'ใบรับรองความปลอดภัย: เลือก ก แนบไฟล์ที่ออกนอกระบบ','OH-15':'ตรวจไม่ผ่าน: เจ้าของงาน 18/12 ไม่ต้องเพิ่มทางย้อนกลับขั้นซ่อม'}
drop|=set(OWNER_NO_NEW)
items=[i for i in items if i['id'] not in drop]
# ---- กำหนดเสร็จ (ร่าง) ----
R_PRI={i['code']:(i['priority'] if i['priority'] else 50) for i in R['items']}
HOL={'2026-12-31','2027-01-01','2027-04-06','2027-04-13','2027-04-14','2027-04-15','2027-05-03','2027-05-04'}
def wd(s,e):
    d=dt.date.fromisoformat(s);e=dt.date.fromisoformat(e);o=[]
    while d<=e:
        if d.weekday()<5 and d.isoformat() not in HOL:o.append(d.isoformat())
        d+=dt.timedelta(1)
    return o
def spread(lst,s,e):
    days=wd(s,e)
    for n,it in enumerate(lst): it['due']=days[min(len(days)-1,int(n*len(days)/max(1,len(lst))))]
DUE={'MTD-1078':'2027-01-08','MTD-1079':'2027-01-08','MTD-1054':'2027-01-15','MTD-1082':'2027-01-15','X-1':'2027-01-15','X-2':'2027-01-15','X-4':'2027-01-22','X-3':'2027-01-28',
 'MTD-1056':'2027-02-05','MTD-1057':'2027-02-05','MTD-1061':'2027-02-05','MTD-1062':'2027-02-05','MTD-1064':'2027-02-05','MTD-1058':'2027-02-09','MTD-1059':'2027-02-09','MTD-1063':'2027-02-10',
 'MTD-1075':'2027-02-08','MTD-1076':'2027-02-08','MTD-1077':'2027-02-08','MTD-1060':'2027-02-10','MTD-1070':'2027-02-11','MTD-1081':'2027-02-11','MTD-1080':'2027-02-12','X-6':'2027-02-12','X-7':'2027-02-12',
 'MTD-1055':'2027-05-06','X-5':'2027-05-13'}
# ส่งมอบ: D1=29 ม.ค. · D2=15 ก.พ. (พร้อมเอกสาร) · D3=6 พ.ค. รอบ 2 / ปิดสัญญา
D1_TEST={'MTD-1078','MTD-1079','MTD-1054','MTD-1082','X-1','X-2','X-3','X-4'}
D3_TEST={'MTD-1055'}
D4_TEST={'X-5'}
act=[i for i in items if i['state']!='done' and not i.get('pending')]
for i in act:
    if i['id'] in DUE: i['due']=DUE[i['id']]
rest=[i for i in act if 'due' not in i]
v3=sorted([i for i in rest if i['src']=='review' and i.get('code') not in('A6','P1') and not i['id'].startswith('v3-N')],key=lambda i:R_PRI.get(i['code'],99))
spread(v3,'2026-12-28','2027-01-16')
byflo={}
for i in v3:
    if i['flo']: byflo.setdefault(i['flo'],i['due']); i['due']=byflo[i['flo']]
spread([i for i in rest if i['src']=='flo'],'2027-01-05','2027-01-16')
spread([i for i in rest if i['src']=='gap' and i.get('round')==1],'2027-01-12','2027-01-22')
spread([i for i in rest if i['src']=='gap' and i.get('round')==2],'2027-02-01','2027-04-23')
for i in items:
    if i['state']=='done': i['dl']=None;continue
    if i.get('pending') or i['id'] in('v3-A6','v3-P1') or i['id'].startswith('v3-N'): i['dl']='W';continue
    if i['src']=='test': i['dl']='D1' if i['id'] in D1_TEST else ('D3' if i['id'] in D3_TEST else ('D4' if i['id'] in D4_TEST else 'D2'))
    elif i['src']=='gap' and i.get('round')==2: i['dl']='D3'
    else: i['dl']='D1'
ORD={'D1':0,'D2':1,'D3':2,'D4':3,'W':4}
rk=sorted([i for i in items if i['dl'] in ORD and i['dl']],key=lambda i:(ORD[i['dl']],i.get('due','9'),R_PRI.get(i.get('code'),50)))
for n,i in enumerate(rk,1): i['rank']=n
out=dict(updated='2026-12-23',stages=[dict(name=n,icon=ic) for n,ic in STAGES],items=items,
  open_questions=R['open_questions'],
  deliveries=[dict(id='D1',d='2027-01-29',t='ส่งมอบ 29 ม.ค.',p='P0'),dict(id='D2',d='2027-02-15',t='ส่งมอบพร้อมเอกสาร 15 ก.พ.',p='P1'),dict(id='D3',d='2027-05-06',t='ส่งมอบรอบ 2 · 6 พ.ค.',p='P2'),dict(id='D4',d='2027-05-13',t='หลังส่งมอบ · สิ้นสุดสัญญา 13 พ.ค.',p='P3')],
  milestones=[dict(d='2027-01-15',t='Code freeze รอบ 29 ม.ค. (ร่าง) · ส่งหนังสือนัดกรรมการตรวจรับ',k='freeze'),dict(d='2027-01-18',t='เริ่ม UAT กับ กฟภ. รอบ 29 ม.ค. (ร่าง)',k='uat'),dict(d='2027-01-22',t='แจ้งกำหนดส่งมอบ กฟภ. ล่วงหน้า 5 วันทำการ · UAT ลงนาม (ร่าง)',k='ntf'),dict(d='2027-01-29',t='ส่งมอบ 29 ม.ค.',k='ship'),dict(d='2027-02-02',t='กรรมการตรวจรับ รอบ 29 ม.ค. (ร่าง · ต้องนัดกับ กฟภ.)',k='cmt'),
    dict(d='2027-02-05',t='Code freeze รอบ 15 ก.พ. (ร่าง) = 1.1.0-rc.4 · แจ้งส่งมอบ 5 วันทำการ · นัดกรรมการ',k='freeze'),dict(d='2027-02-08',t='เริ่ม UAT รอบ 15 ก.พ. (ร่าง) ถึง 11 ก.พ. ลงนาม',k='uat'),dict(d='2027-02-16',t='กรรมการตรวจรับ รอบ 15 ก.พ. (ร่าง · ต้องนัดกับ กฟภ.)',k='cmt'),
    dict(d='2027-04-22',t='Code freeze รอบ 6 พ.ค. (ร่าง) · ส่งหนังสือนัดกรรมการ',k='freeze'),dict(d='2027-04-26',t='เริ่ม UAT รอบ 6 พ.ค. (ร่าง) ถึง 30 เม.ย.',k='uat'),dict(d='2027-04-27',t='แจ้งกำหนดส่งมอบ กฟภ. ล่วงหน้า 5 วันทำการ (ร่าง)',k='ntf'),dict(d='2027-05-11',t='กรรมการตรวจรับ รอบ 6 พ.ค. (ร่าง · ต้องนัดกับ กฟภ.)',k='cmt'),
    dict(d='2027-02-15',t='ส่งมอบ 1.1.0 พร้อมเอกสาร (จันทร์ · tag 1.1.0 ศ. 12 ก.พ.)',k='ship'),dict(d='2027-05-06',t='ส่งมอบรอบ 2',k='ship'),dict(d='2027-05-13',t='สิ้นสุดสัญญา',k='end')],
  phases=[dict(id='cr',t='ทำการ์ดจากรีวิวลูกค้า (v3)',s='2026-12-28',e='2027-01-16',c='#A80689',src='ร่าง'),
    dict(id='r1',t='ทำข้อที่ขาดตาม JO1 รอบ 1',s='2027-01-05',e='2027-01-22',c='#3538CD',src='ร่าง'),
    dict(id='perf',t='Performance/Load test',s='2027-01-13',e='2027-01-15',c='#B54708',src='schedule.json'),
    dict(id='uat1',t='SIT + UAT รอบ 1',s='2027-01-22',e='2027-01-28',c='#067647',src='ร่าง'),
    dict(id='doc',t='จัดทำเอกสารส่งมอบ + Security scan',s='2027-01-25',e='2027-02-12',c='#0E9384',src='ร่าง'),
    dict(id='uat15',t='SIT + UAT ก่อนส่ง 15 ก.พ.',s='2027-02-01',e='2027-02-11',c='#067647',src='ร่าง'),
    dict(id='r2',t='ทำข้อรอบ 2',s='2027-02-15',e='2027-04-24',c='#6172F3',src='ร่าง'),
    dict(id='sit2',t='SIT รอบ 2',s='2027-04-26',e='2027-04-28',c='#B54708',src='schedule.json'),
    dict(id='uat2',t='UAT รอบ 2',s='2027-04-29',e='2027-05-03',c='#067647',src='schedule.json')])
DN=json.load(open('ov-done.json'))
for i in out['items']:
    if i.get('flo') in DN: i['started']=DN[i['flo']]['s']; i['done']=DN[i['flo']]['d']
json.dump(out,open('overhaul-quest-data.json','w'),ensure_ascii=False,indent=0)
c=collections.Counter((i['stage'],i['state']) for i in items)
print(len(items),collections.Counter(i['state'] for i in items),collections.Counter(i['src'] for i in items))
for s,_ in STAGES: print(s,{k[1]:v for k,v in c.items() if k[0]==s})
print('no due:',[i['id'] for i in items if i['state']!='done' and not i.get('pending') and 'due' not in i])
print('assignees:',collections.Counter(w for i in items if i['state']!='done' for w in i['who']),'none:',sum(1 for i in items if i['state']!='done' and not i['who']))
