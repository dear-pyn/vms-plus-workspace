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
data = {'updated': sys.argv[1] if len(sys.argv) > 1 else '2026-12-14', 'cards': cards,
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
  const N = {overhaul:'Overhaul',repair:'งานซ่อม',maintenance:'บำรุงรักษาตามวาระ',safety:'ปจ.2 Safety inspection'};
  if (ph) (D.paths||[]).forEach(p=>{ const c=document.createElement('details'); c.className='card gp-path';
    const s=document.createElement('summary'); s.textContent=N[p.domain]+' · เส้นทาง E2E ('+p.lines.length+' เส้น)'; c.appendChild(s);
    p.lines.forEach(t=>{ const x=document.createElement('p'); x.textContent=t; c.appendChild(x); }); ph.appendChild(c); });
  const u = document.getElementById('gp-upd'); if (u) u.textContent = 'อัปเดต ' + D.updated + ' · ' + D.cards.length + ' การ์ด';
}
"""
extra_css = ".gp-path{padding:12px 20px;display:flex;flex-direction:column;gap:6px;font-size:13.5px;margin-top:8px}.gp-path summary{cursor:pointer;font-weight:600}.gp-path p{margin:0;line-height:1.6}.gp-jh{font-size:14px;font-weight:600;color:var(--gray-700);margin:16px 0 4px}"
out = ("/* ช่องว่าง E2E + แผนส่งมอบ JO1 · สร้างโดย docs/e2e-gap/build.py */\n{\nconst st=document.createElement('style');st.textContent="
       + json.dumps(css + extra_css) + ";document.head.appendChild(st);\n}\nwindow.GAP_E2E=" + json.dumps(data, ensure_ascii=False) + ";\n" + js + paths_js)
open(os.path.join(ROOT, 'tools/hub/gap-e2e.js'), 'w').write(out)
print('cards', len(cards), '· full', sum('body' in c for c in cards), '· md', sum('md' in c for c in cards),
      '· scheduled', sum(bool(r.get('start')) for r in sch['rows']))
