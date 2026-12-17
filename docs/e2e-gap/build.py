"""สร้าง tools/hub/gap-e2e.js ใหม่ · รัน: python3 docs/e2e-gap/build.py [YYYY-MM-DD]
รวม: cards-sa/ba/jo1-extra.json + TECH จาก estimates.json + เนื้อการ์ดเต็ม cards-full-*.json (ถ้ามี)
     + flo-match.json + MD จาก estimates*.json + ตาราง PM schedule.json (ถ้ามี)
ตัวแสดงผล: cal-js.html (ปฏิทิน + แผงเนื้อการ์ด) + เส้นทาง E2E จาก sa/ba-summary.md
publish: publish_files เฉพาะ as=gap-e2e.js ไป Hub A3LanToJJKaVpQRk16G22d (shared_live=public, patch) — ไม่ต้องแตะ index.html"""
import json, re, os, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
J = lambda f, dflt=None: json.load(open(os.path.join(D, f))) if os.path.exists(os.path.join(D, f)) else dflt
order = {'overhaul': 0, 'repair': 1, 'maintenance': 2, 'safety': 3, 'platform': 4, 'delivery': 5}
cards = J('cards-sa.json', []) + J('cards-ba.json', []) + J('cards-jo1-extra.json', [])
est = J('estimates.json', {'cards': {}, 'tech': []}); estj = J('estimates-jo.json', {'cards': {}})
for t in est.get('tech', []):
    cards.append({'id': t['id'], 'domain': 'platform', 'title': t.get('title', t['id']), 'journey': 'ฐานระบบกลาง (Senior Dev)',
                  'step': '-', 'scene': '-', 'feature': t.get('feature', ''), 'gap': 'missing-flow', 'actor': 'ทีม dev',
                  'detail': [t.get('note', '')] + (['ใช้โดย: ' + ', '.join(t.get('used_by', []))] if t.get('used_by') else []),
                  'evidence': [], 'label': 'observed', 'jo': '-', 'flo': '', 'priority': 'must', 'question': ''})
cards = [c for _, c in sorted(enumerate(cards), key=lambda x: (order.get(x[1]['domain'], 9), x[0]))]
full = {}
for f in ('cards-full-sa.json', 'cards-full-ba.json', 'cards-full-jo.json'):
    for x in J(f, []) or []: full[x['id']] = x
fm = J('flo-match.json', {})
tech = {t['id']: t for t in est.get('tech', [])}
for c in cards:
    x = full.get(c['id'])
    if x:
        for k in ('action', 'target', 'type', 'flo_title', 'body'): c[k] = x.get(k, '')
    m = fm.get(c['id'])
    if m: c['match'] = m['match']; c['floList'] = m.get('flo', []); c['floNote'] = m.get('note', '')
    e = est['cards'].get(c['id']) or estj['cards'].get(c['id']) or tech.get(c['id'])
    if e: c['md'] = {k: e.get(k) for k in ('be', 'fe', 'qa', 'ba', 'ux', 'doc', 'deps', 'risk', 'note') if k in e}
    c['detail'] = c.get('detail', [])
# lean.json: เนื้อแบบ lean ต่อการ์ด (เจ้าของงานสั่ง 14/12) · MD ใน schedule.json คือค่าที่ใช้จริง
for k, v in (J('lean.json', {}).get('cards', {}) or {}).items():
    c = next((x for x in cards if x['id'] == k), None)
    if c: c['lean'] = {x: v.get(x) for x in ('keep_ac', 'defer', 'reuse', 'ux_new', 'note')}
# overrides.json: เปลี่ยนชื่อ + รวมการ์ด (เจ้าของงานสั่ง)
ov = J('overrides.json', {})
byid0 = {c['id']: c for c in cards}
for k, (t, f) in ov.get('rename', {}).items():
    if k in byid0: byid0[k]['title'] = t; byid0[k]['feature'] = f
merged = {}
for m in ov.get('merge', []):
    a, b = byid0.get(m['from']), byid0.get(m['into'])
    if not a or not b: continue
    merged[m['from']] = m['into']
    b['title'] = m.get('title', b['title']); b['feature'] = m.get('feature', b['feature'])
    b['body'] = (b.get('body') or '') + m.get('append', '')
    am, bm = a.get('md', {}), b.setdefault('md', {})
    for k in ('be', 'fe', 'qa', 'ba', 'ux', 'doc'): bm[k] = (float(bm.get(k) or 0) + float(am.get(k) or 0)) or bm.get(k, 0)
    bm['deps'] = [d for d in bm.get('deps', []) if d != m['from']]
    bm['note'] = (bm.get('note', '') + ' · รวม ' + m['from'] + ': ' + am.get('note', '')).strip(' ·')
    if a.get('jo') and a['jo'] != '-' and (b.get('jo') or '-') == '-': b['jo'] = a['jo']
cards = [c for c in cards if c['id'] not in merged]
# ข้อความในใบสั่งงาน JO1 ต่อการ์ด (เจ้าของงานสั่ง 17/12: ไม่ต้องกดเข้าไปดู)
cov0 = J('jo1-coverage.json', [])
head = {}
for ln in open(os.path.join(D, 'jo1-official.txt')).read().splitlines():
    r = re.match(r'^\s*(7(?:\.\d+)+)\s+(.+?)\s*$', ln)
    if r and r.group(1) not in head:
        head[r.group(1)] = re.sub(r'\s*(มีรายละเอียด|ดังนี้|ดังต่อไปนี้).*$', '', r.group(2)).strip(' ,')
covtext = {x['ref']: x['text'] for x in cov0}
for c in cards:
    ids = {c['id']} | {f for f, t in merged.items() if t == c['id']}
    it = [{'ref': x['ref'], 'text': x['text']} for x in cov0 if ids & set(x['cards'])]
    if not it and (c.get('jo') or '-') != '-':
        refs = list(dict.fromkeys(re.findall(r'7(?:\.\d+)+', c['jo'])))
        it = [{'ref': r, 'text': head[r]} for r in refs if r in head]
        if not refs:
            k = re.sub(r'^JO1\s*', '', c['jo']).strip()
            if k in covtext: it = [{'ref': k, 'text': covtext[k]}]
            elif k in head: it = [{'ref': k, 'text': head[k]}]
        if 'ยกเลิก' in c['jo']: it = [dict(x, text=x['text'] + ' (ยกเลิก)') for x in it]
    c['joItems'] = it
for c in cards:
    if 'md' in c: c['md']['deps'] = sorted({merged.get(d, d) for d in c['md'].get('deps', [])} - {c['id']})
# การ์ดที่ไม่อยู่ใน JO1 → กลุ่ม "การ์ดอื่น ๆ" (เจ้าของงาน 14/12) · TECH รับเลข JO1 จากการ์ดที่ใช้มัน
byid = {c['id']: c for c in cards}
noj = lambda c: (c.get('jo') or '-').strip() in ('-', '')
for t in est.get('tech', []):
    refs = sorted({byid[u]['jo'] for u in t.get('used_by', []) if u in byid and not noj(byid[u])})
    if refs and t['id'] in byid: byid[t['id']]['jo'] = 'ฐานของ ' + ' · '.join(refs[:6]) + (' …' if len(refs) > 6 else '')
other = {c['id'] for c in cards if noj(c)}
sch = J('schedule.json', {'rows': []})
rid = {r['id']: r for r in sch.get('rows', [])}
for f, t in merged.items():
    a, b = rid.get(f), rid.get(t)
    if a and b:
        for k in ('start',): 
            if a.get(k) and (not b.get(k) or a[k] < b[k]): b[k] = a[k]
        for k in ('end', 'qaEnd'):
            if a.get(k) and (not b.get(k) or a[k] > b[k]): b[k] = a[k]
        b['who'] = list(dict.fromkeys((b.get('who') or []) + (a.get('who') or [])))
        b['why'] = (b.get('why') or '') + ' · รวมงาน ' + f
        if not b.get('md'): b['md'] = byid[t].get('md', {})
sch['rows'] = [r for r in sch.get('rows', []) if r['id'] not in merged]
sch['marks'] = {sch['flag']: '🚩 ส่ง JO1 รอบ 1'}
for r in sch['rows']: r['deps'] = sorted({merged.get(d, d) for d in r.get('deps', [])} - {r['id']})
for r in sch.get('rows', []):
    if r['id'] in other: r['tier'] = 'other'; r.pop('start', None); r.pop('end', None); r.pop('qaEnd', None)
paths = []; dom = None; P = {k: [] for k in order}
for ln in open(os.path.join(D, 'sa-summary.md')).read().splitlines():
    if ln.startswith('## Overhaul'): dom = 'overhaul'
    elif ln.startswith('## งานซ่อม'): dom = 'repair'
    elif ln.startswith('## '): dom = None
    r = re.match(r'\|\s*([OR]\d[^|]*)\|\s*(.+?)\s*\|$', ln)
    if dom and r: P[dom].append(r.group(1).strip() + ': ' + r.group(2).replace('**', ''))
for ln in open(os.path.join(D, 'ba-summary.md')).read().splitlines():
    r = re.match(r'\*\*(.+?):\*\*\s*(.+)', ln)
    if r: P['safety' if r.group(1).startswith(('ปจ.2', 'B')) else 'maintenance'].append(r.group(1) + ': ' + r.group(2))
data = {'updated': sys.argv[1] if len(sys.argv) > 1 else '2026-12-17', 'cards': cards,
        'paths': [{'domain': k, 'lines': v} for k, v in P.items() if v],
        'schedule': sch, 'coverage': J('jo1-coverage.json', [])}
from february import february_plan
february_plan(sch, merged, data['coverage'])
code = open(os.path.join(D, 'cal-js.html')).read()
css = re.search(r'<style>(.*?)</style>', code, re.S).group(1).strip()
js = re.search(r'<script>(.*?)</script>', code, re.S).group(1)
paths_js = r"""
{
  const ph = document.getElementById('gp-paths'), D = window.GAP_E2E;
  if (ph) {
  const N = {overhaul:'Overhaul',repair:'งานซ่อม',maintenance:'บำรุงรักษาตามวาระ',safety:'ปจ.2 Safety inspection'};
  const byId = {}; D.cards.forEach(c=>byId[c.id]=c);
  const E = (t,cls,txt)=>{ const n=document.createElement(t); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; };
  const split = (s,seps)=>{ const out=[]; let d=0,cur=''; for(let i=0;i<s.length;i++){ const ch=s[i]; if(ch==='(') d++; if(ch===')') d=Math.max(0,d-1); const sep=d===0&&seps.find(x=>s.startsWith(x,i)); if(sep){ out.push(cur); cur=''; i+=sep.length-1; } else cur+=ch; } out.push(cur); return out.map(x=>x.trim()).filter(Boolean); };
  const IDG = /\b(OH|RP|MT|SI|TECH)-(\d+(?:\/\d+)*)/g;
  const ids = s => { const o=[]; s.replace(IDG,(m,p,n)=>{ n.split('/').forEach(x=>o.push(p+'-'+x.padStart(2,'0'))); return m; }); return [...new Set(o)].filter(i=>byId[i]); };
  const EMO = /✅|⚠️|⚠|❌/g;
  function step(raw){
    const ok=raw.includes('✅'), pa=/⚠/.test(raw), no=raw.includes('❌');
    const st = no&&!ok&&!pa ? 'no' : (pa||no) ? 'pa' : 'ok';
    const reason = (raw.match(/\(([^)]*)\)/g)||[]).map(x=>x.slice(1,-1).replace(IDG,'').replace(/[·,\s]+$|^[·,\s]+/g,'').replace(/\s*·\s*·\s*/g,' · ').trim()).filter(Boolean).join(' · ');
    const label = raw.replace(/\([^)]*\)/g,'').replace(IDG,'').replace(EMO,'').replace(/\s+/g,' ').trim();
    return {st, label, reason, ids:ids(raw)};
  }
  const SYM = {ok:'✓',pa:'!',no:'✕'}, TXT = {ok:'มีแล้ว',pa:'มีบางส่วน',no:'ยังไม่มี'};
  const strip = (t,pre)=>String(t||'').replace(new RegExp('^\\s*('+pre+')\\s*:?\\s*'),'');
  ph.textContent='';
  const leg = E('div','ep-leg'); ['ok','pa','no'].forEach(k=>{ const x=E('span'); x.append(E('i','ep-dot '+k,SYM[k]),' '+TXT[k]); leg.appendChild(x); });
  leg.appendChild(E('span','muted','· วงกลมเรียงตามลำดับขั้นงานจริง · กดวงกลมเหลือง/แดงเพื่อดูการ์ดเต็ม'));
  ph.appendChild(leg);
  (D.paths||[]).forEach(p=>{
    const paths = p.lines.map(t=>{ const i=t.indexOf(': '); const name=t.slice(0,i), steps=split(t.slice(i+2),['→',' · ']).map(step); return {name, steps}; });
    const all = paths.flatMap(x=>x.steps), cnt = k=>all.filter(s=>s.st===k).length;
    const dd = E('details','card ep-dom'); dd.open = true;
    const sm = E('summary'); sm.append(E('b','ep-dom-h',N[p.domain]||p.domain));
    const cs = E('span','ep-cnt'); ['ok','pa','no'].forEach(k=>{ const x=E('span'); x.append(E('i','ep-mini '+k),cnt(k)+' '+TXT[k]); cs.appendChild(x); }); sm.appendChild(cs); dd.appendChild(sm);
    paths.forEach(pt=>{
      const box = E('div','ep-path');
      const h = E('div','ep-ph'); const m=pt.name.match(/^(?:บำรุงรักษา |ปจ\.2 )?([A-Z]\d)\s*(.*)$/);
      h.append(E('span','ep-code',m?'เส้น '+m[1].slice(1):''), E('b','',m?m[2]:pt.name));
      const miss = pt.steps.filter(s=>s.st!=='ok');
      h.appendChild(E('span','muted ep-pc', miss.length ? 'ยังขาด '+miss.length+' จาก '+pt.steps.length+' ขั้น' : 'ครบทุกขั้น'));
      box.appendChild(h);
      const ol = E('ol','ep-flow');
      pt.steps.forEach((s,i)=>{ const li=E('li','ep-st '+s.st); const b=E('button','ep-dot '+s.st,SYM[s.st]); b.type='button';
        b.title = TXT[s.st]+': '+s.label+(s.reason?' — '+s.reason:'')+(s.ids.length?' · '+s.ids.join(', '):'');
        b.setAttribute('aria-label', b.title);
        if (s.ids.length && window.gpOpen) b.addEventListener('click',()=>window.gpOpen(s.ids[0])); else b.disabled = s.st==='ok' || !s.ids.length;
        li.append(b, E('span','ep-lab',s.label)); ol.appendChild(li); });
      box.appendChild(ol);
      if (miss.length){
        const ul = E('div','ep-miss');
        ul.appendChild(E('div','ep-mh','สิ่งที่ต้องมี และทำไม'));
        miss.forEach(s=>{
          const r = E('div','ep-mr');
          const top = E('div','ep-mt'); top.append(E('i','ep-mini '+s.st), E('b','',s.label), E('span','muted',' — '+TXT[s.st]+(s.reason?' · '+s.reason:'')));
          r.appendChild(top);
          s.ids.forEach(id=>{ const c=byId[id]; if(!c) return;
            const need = c.feature || strip((c.detail||[])[1],'ต้องมี');
            const why = strip((c.detail||[])[2],'ถ้าไม่มี');
            const b = E('button','ep-card'); b.type='button';
            const l1 = E('span','ep-c1'); l1.append(E('span','mono',id), E('span','',' ต้องมี: '+need));
            const l2 = E('span','ep-c2'); l2.append(E('b','','เพราะ: '), ((c.joItems||[]).length ? 'ใบสั่งงาน '+c.joItems.slice(0,2).map(j=>j.ref+' “'+j.text+'”').join(' · ')+(c.joItems.length>2?' และอีก '+(c.joItems.length-2)+' ข้อ':'') : c.jo&&c.jo!=='-' ? 'ใบสั่งงาน '+c.jo+' กำหนดไว้' : 'ไม่อยู่ในใบสั่งงาน JO1')+(why?' · ถ้าไม่มี: '+why:''));
            const bk = window.gpBucket?window.gpBucket(id):''; const l3 = E('span','pill '+(/^ต้องทำ/.test(bk)?'success':/^รอตัดสิน/.test(bk)?'warning':'gray'), bk);
            b.append(l1,l2,l3); if (window.gpOpen) b.addEventListener('click',()=>window.gpOpen(id)); r.appendChild(b); });
          ul.appendChild(r);
        });
        box.appendChild(ul);
      }
      dd.appendChild(box);
    });
    ph.appendChild(dd);
  });
  }
  const u = document.getElementById('gp-upd'); if (u) u.textContent = 'อัปเดต ' + D.updated + ' · ' + D.cards.length + ' การ์ด';
}
"""
extra_css = ".gp-jh{font-size:14px;font-weight:600;color:var(--gray-700);margin:16px 0 4px}#gp-paths{display:flex;flex-direction:column;gap:12px}.ep-leg{display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:13px}.ep-leg>span{display:inline-flex;align-items:center;gap:6px}.ep-leg .ep-dot{width:22px;height:22px;font-size:12px;cursor:default}.ep-dom{padding:14px 18px}.ep-dom>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:12px;align-items:center}.ep-dom-h{font-size:16px}.ep-cnt{display:inline-flex;gap:12px;font-size:13px;color:var(--gray-700)}.ep-cnt>span{display:inline-flex;align-items:center;gap:5px}.ep-mini{display:inline-block;width:10px;height:10px;border-radius:50%;flex:none}.ep-mini.ok{background:#16a34a}.ep-mini.pa{background:#f59e0b}.ep-mini.no{background:#dc2626}.ep-path{border-top:1px solid var(--gray-200);margin-top:14px;padding-top:14px}.ep-ph{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}.ep-code{font-size:12px;font-weight:600;background:var(--gray-100);border-radius:4px;padding:1px 6px}.ep-pc{font-size:12.5px;margin-left:auto}.ep-flow{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;row-gap:14px}.ep-st{position:relative;width:112px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}.ep-st+.ep-st::before{content:'';position:absolute;top:15px;right:calc(50% + 18px);width:calc(100% - 36px);height:2px;background:var(--gray-300)}.ep-dot{width:32px;height:32px;border-radius:50%;border:0;display:inline-flex;align-items:center;justify-content:center;font:700 15px/1 var(--font);color:#fff;cursor:pointer;flex:none;font-style:normal}.ep-dot.ok{background:#16a34a}.ep-dot.pa{background:#f59e0b}.ep-dot.no{background:#dc2626}.ep-dot:disabled{cursor:default}.ep-dot:focus-visible{outline:2px solid var(--brand-900);outline-offset:2px}.ep-lab{font-size:12px;line-height:1.35;color:var(--gray-700);padding:0 4px;overflow-wrap:anywhere}.ep-st.no .ep-lab{color:#b42318;font-weight:600}.ep-st.pa .ep-lab{color:#b54708}.ep-miss{margin-top:14px;background:var(--gray-50);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:10px}.ep-mh{font-size:13px;font-weight:600;color:var(--gray-700)}.ep-mr{display:flex;flex-direction:column;gap:4px}.ep-mt{display:flex;align-items:center;gap:6px;font-size:13.5px;flex-wrap:wrap}.ep-card{font:inherit;text-align:left;display:flex;flex-direction:column;gap:2px;margin-left:16px;padding:8px 10px;border:1px solid var(--gray-200);border-radius:8px;background:var(--white);cursor:pointer;font-size:13px;color:var(--gray-900)}.ep-card:hover{border-color:var(--brand-900)}.ep-c2{color:var(--gray-700);font-size:12.5px}.ep-card .pill{align-self:flex-start;margin-top:2px}@media(max-width:700px){.ep-st+.ep-st::before{display:none}.ep-st{width:88px}.ep-card{margin-left:0}}"
out = ("/* ช่องว่าง E2E + แผนส่งมอบ JO1 · สร้างโดย docs/e2e-gap/build.py */\n{\nconst st=document.createElement('style');st.textContent="
       + json.dumps(css + extra_css) + ";document.head.appendChild(st);\n}\nwindow.GAP_E2E=" + json.dumps(data, ensure_ascii=False) + ";\n" + js + paths_js)
open(os.path.join(ROOT, 'tools/hub/gap-e2e.js'), 'w').write(out)
print('cards', len(cards), '· full', sum('body' in c for c in cards), '· md', sum('md' in c for c in cards),
      '· scheduled', sum(bool(r.get('start')) for r in sch['rows']))
