# หน้า Team Effort (ส่วนตัว): timesheet man-day + จำนวนการ์ดค้าง ต่อคน -> tools/hub/team-effort.html
import json,re
hub=open('../../tools/hub/index.html').read()
root_css=re.search(r':root\{.*?\n\}',hub,re.S).group(0)
cd=json.loads(re.search(r'<script id="card-data" type="application/json">(.*?)</script>',hub,re.S).group(1))
nick,people=cd['nick'],cd['people']
Q=json.load(open('overhaul-quest-data.json'));O=json.load(open('ov-other.json'))
COL=json.load(open('ov-col.json'))
PHM={'Backlog':'backlog','To do':'backlog','In progress':'dev','Review MR':'dev','Ready to Review':'dev','Ready to test':'test','Ready for test (DEV)':'test','Testing':'test','Ready to Deploy (UAT)':'test','Ready for test (UAT)':'test','Testing (UAT)':'test'}
TS=json.load(open('ov-timesheet.json'))  # name -> {nov:{wd,ot},dec:{wd,ot}}
low={v.lower()[:9]:k for k,v in people.items()}
def letter(name):
    return low.get(name.lower()[:9])
P={}
def person(l,name):
    return P.setdefault(l,dict(id=l,name=name,nick=nick.get(l,name.split()[0]),open=dict(doing=[],todo=[],back=[]),done=0))
for l,n in people.items():
    if l!='Q': person(l,n)
pool=[]
def add(l,state,card):
    card['ph']=PHM.get(COL.get(card['k']),'backlog' if state in('todo','back') else 'unk');card['col']=COL.get(card['k'],'')
    if not l: pool.append(dict(card,s=state));return
    person(l,people.get(l,l))['open'][state].append(card)
for i in Q['items']:
    k=i['state']
    if i.get('pending') or k=='off': continue
    l=(i.get('who') or [None])[0]
    if k=='done':
        if l: person(l,people[l])['done']+=1
        continue
    s='doing' if k in('doing','deploy','proto') else ('todo' if k=='todo' else 'back')
    add(l,s,dict(t=i['title'][:70],k=i.get('flo') or i['id'],e='Overhaul'))
for i in O['items']:
    l=i.get('w') or None
    if i['s']=='done':
        if l: person(l,people[l])['done']+=1
        continue
    add(l,i['s'],dict(t=i['t'][:70],k=i['k'],e=next(c['title'] for c in O['cols'] if c['id']==i['g'])))
extra=[]
for name,v in TS.items():
    l=letter(name)
    if l: P[l]['ts']=v
    else: extra.append(dict(name=name,ts=v))
ROLE={l:'dev' for l in 'KVPYAHIT'};ROLE['D']='ba'
for l,p in P.items(): p['role']=ROLE.get(l,'?')
out=dict(people=list(P.values()),extra=extra,pool=pool)
html=open('effort-template.html').read().replace('/*CSS*/',root_css).replace('__DATA__',json.dumps(out,ensure_ascii=False))
open('../../tools/hub/team-effort.html','w').write(html);print(len(html),len(pool),{l:(len(p['open']['doing']),len(p['open']['todo'])) for l,p in P.items()})
