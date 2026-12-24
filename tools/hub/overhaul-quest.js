/* แผนที่เควส Overhaul · สร้างโดย docs/overhaul-quest/assemble.py */
{const st=document.createElement('style');st.textContent=".qs-top{background:var(--white);border:1px solid var(--gray-200);border-radius:16px;padding:16px 18px;box-shadow:var(--shadow-xs)}\n.qs-big{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:8px}.qs-big b{font-size:44px;line-height:1;color:var(--brand-900);font-variant-numeric:tabular-nums}.qs-big span{color:var(--gray-600);font-size:14px}\n.qs-xp{display:flex;height:14px;border-radius:99px;background:var(--gray-200);overflow:hidden}.qs-xp i{display:block;height:100%}\n.qs-stats{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}\n.qs-stat{font:inherit;display:flex;align-items:center;gap:6px;background:var(--white);border:1px solid var(--gray-300);border-radius:99px;padding:4px 12px 4px 10px;cursor:pointer;min-height:36px;font-size:13px}\n.qs-stat i{width:10px;height:10px;border-radius:50%;background:var(--c)}.qs-stat b{font-variant-numeric:tabular-nums}.qs-stat.on{background:var(--c);color:#fff;border-color:var(--c)}.qs-stat.on i{background:#fff}\n.qs-note{font-size:12.5px;color:var(--gray-600);margin:8px 0 0}\n.qs-ppl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:12px}\n.qs-p{font:inherit;display:flex;align-items:center;gap:6px;background:var(--white);border:1px solid var(--gray-300);border-radius:99px;padding:3px 12px 3px 4px;cursor:pointer;min-height:36px;font-size:13px}.qs-p small{color:var(--gray-600)}.qs-p.on{background:var(--brand-50);outline:2px solid var(--brand-900)}\n.qs-av{position:relative;width:26px;height:26px;border-radius:50%;background:var(--brand-100);display:inline-grid;place-items:center;overflow:hidden;border:2px solid var(--success-700);flex:none}.qs-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.qs-av b{font-size:11px;color:var(--brand-900)}.qs-avs{display:inline-flex;gap:2px}.qs-noas{font-size:11px;color:var(--error-600);font-weight:600}\n.qs-flow{position:relative;display:flex;gap:10px;overflow-x:auto;padding:6px 2px 14px;align-items:flex-start}\n.qs-fi{position:relative;display:flex;gap:10px;width:max-content;align-items:flex-start}.qs-line{position:absolute;left:0;right:0;top:27px;height:3px;background:var(--gray-300)}.qs-flow:focus-visible{outline:2px solid var(--brand-900);outline-offset:2px}\n.qs-col{position:relative;flex:0 0 236px;display:flex;flex-direction:column;gap:8px}\n.qs-step{background:var(--white);border:1px solid var(--gray-200);border-radius:12px;padding:8px 10px;display:grid;gap:4px;box-shadow:var(--shadow-xs)}\n.qs-dot{width:24px;height:24px;border-radius:50%;background:var(--brand-900);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700}.qs-step{grid-template-columns:auto 1fr}.qs-step b{font-size:14px;align-self:center}.qs-sb,.qs-step small{grid-column:1/-1}\n.qs-sb{height:6px;border-radius:99px;background:var(--gray-200);overflow:hidden}.qs-sb i{display:block;height:100%;background:var(--success-700)}.qs-step small{color:var(--gray-600);font-size:12px}.qs-step u{color:var(--error-600);text-decoration:none;font-weight:600}\n.qs-cards{display:flex;flex-direction:column;gap:6px}\n.qs-c{background:var(--bg);border:1px solid var(--c);border-left-width:5px;border-radius:8px;padding:7px 9px;display:grid;gap:2px;font-size:13px}.qs-c.k-nocard{border-style:dashed;border-left-style:solid}\n.qs-ct{display:flex;justify-content:space-between;align-items:center;gap:6px}.qs-pill{font-size:11px;font-weight:600;color:var(--c)}\n.qs-c b{font-weight:600;line-height:1.35}.qs-c small{color:var(--gray-600);font-size:12px}.qs-c em{font-style:normal;font-size:12px;font-weight:600;color:var(--gray-900)}.qs-c em.nd{color:var(--gray-500);font-weight:400}.qs-nc{color:var(--error-600);font-weight:600}\n.qs-dn{background:var(--white);border:1px solid var(--gray-200);border-radius:8px;padding:6px 9px;font-size:12px}.qs-dn summary{cursor:pointer;color:var(--success-700);font-weight:600}.qs-d1{padding:3px 0;border-top:1px solid var(--gray-100);margin-top:3px;color:var(--gray-700)}.qs-emp{font-size:12px}\n.qs-cal{display:flex;flex-direction:column;gap:6px}\n.qs-w{display:grid;grid-template-columns:150px 1fr;gap:10px;background:var(--white);border:1px solid var(--gray-200);border-radius:10px;padding:8px 10px}.qs-w.now{border-color:var(--brand-900);background:var(--brand-50)}\n.qs-wh{display:flex;flex-direction:column;gap:2px}.qs-wh b{font-size:13px}.qs-wh small{color:var(--gray-600);font-size:12px}.qs-today{font-size:11px;background:var(--brand-900);color:#fff;border-radius:99px;padding:0 8px;width:max-content}\n.qs-wb{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}\n.qs-ms{flex:1 0 100%;font-size:13px;font-weight:700;padding:4px 10px;border-radius:6px;background:var(--warning-50);color:var(--warning-700);border:1px solid var(--warning-200)}.qs-ms.end{background:var(--brand-100);color:var(--brand-950);border-color:var(--brand-200)}.qs-ms.maybe{font-weight:500;opacity:.8;border-style:dashed}\n.qs-ph{flex:1 0 100%;font-size:12px;color:var(--c);display:flex;align-items:center;gap:6px}.qs-ph::before{content:\"\";flex:none;width:18px;height:6px;border-radius:3px;background:var(--c)}\n.qs-ch{display:grid;grid-template-columns:auto 1fr auto;column-gap:8px;align-items:center;background:var(--bg);border:1px solid var(--c);border-left-width:4px;border-radius:8px;padding:4px 8px;font-size:12.5px;min-width:260px;max-width:100%}\n.qs-ch u{text-decoration:none;font-weight:700;color:var(--c);grid-row:1/3}.qs-ch small{grid-column:2;color:var(--gray-600);font-size:11.5px}.qs-ch .qs-av{grid-column:3;grid-row:1/3}\n.qs-nd{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px}\n.qs-e2e{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.qs-e{background:#fff;border:1px solid var(--gray-200);border-left-width:4px;border-radius:8px;padding:8px 10px;display:grid;gap:2px;font-size:13px}.qs-e span{font-weight:600;font-size:12px}.qs-e.no{border-left-color:var(--error-600)}.qs-e.no span{color:var(--error-600)}.qs-e.mid{border-left-color:var(--warning-600)}.qs-e.mid span{color:var(--warning-700)}.qs-e.ok{border-left-color:var(--success-700)}.qs-e.ok span{color:var(--success-700)}.qs-e small{color:var(--gray-600);font-size:12px}\n.qs-oq{margin-top:12px}.qs-oq summary{cursor:pointer;font-weight:600}.qs-oq ul{margin-top:8px;padding-left:20px}\n@media(max-width:640px){.qs-w{grid-template-columns:1fr}.qs-big b{font-size:34px}.qs-ch{min-width:0;width:100%}}\n\n.qs-mc{background:var(--white);border:1px solid var(--gray-200);border-radius:14px;padding:12px}\n.qs-mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.qs-mh>div{text-align:center}.qs-mh b{font-size:20px;display:block}.qs-mh small{color:var(--gray-600)}\n.qs-nav{font:inherit;font-size:22px;width:44px;height:44px;border-radius:10px;border:1px solid var(--gray-300);background:#fff;cursor:pointer}.qs-nav:disabled{opacity:.35;cursor:default}\n.qs-pl{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;margin-bottom:8px}.qs-pl span{color:var(--gray-700);display:flex;align-items:center;gap:6px}.qs-pl span::before{content:\"\";width:18px;height:6px;border-radius:3px;background:var(--c)}.qs-pl small{color:var(--gray-500)}\n.qs-dw,.qs-dg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.qs-dw span{text-align:center;font-size:12px;font-weight:600;color:var(--gray-500);padding:2px 0}\n.qs-dc{min-height:128px;background:var(--white);border:1px solid var(--gray-200);border-radius:8px;padding:4px 5px;display:flex;flex-direction:column;gap:3px;cursor:pointer;overflow:hidden}.qs-dc.empty{border:0;background:none;cursor:default}\n.qs-dc.off{background:var(--gray-50)}.qs-dc.today{outline:2px solid var(--brand-900)}.qs-dc.sel{background:var(--brand-50);border-color:var(--brand-900)}.qs-dc:hover:not(.empty){border-color:var(--brand-200)}\n.qs-dn1{display:flex;align-items:center;gap:4px}.qs-dn1 b{font-size:14px}.qs-wl{display:none;color:var(--gray-500)}.qs-cn{margin-left:auto;background:var(--brand-900);color:#fff;border-radius:99px;font-size:11px;font-weight:700;padding:0 7px}\n.qs-pb{display:flex;flex-direction:column;gap:2px}.qs-pb i{display:block;height:4px;border-radius:2px}\n.qs-mf{font-size:11px;font-weight:700;background:var(--warning-50);color:var(--warning-700);border:1px solid var(--warning-200);border-radius:5px;padding:1px 4px}.qs-mf.end{background:var(--brand-100);color:var(--brand-950);border-color:var(--brand-200)}.qs-mf.maybe{font-weight:500;border-style:dashed}\n.qs-cc{font-size:11px;line-height:1.3;background:var(--bg);border-left:3px solid var(--c);border-radius:4px;padding:1px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qs-cc u{text-decoration:none;font-weight:700;color:var(--c)}\n.qs-more{font-size:11px;color:var(--brand-900);font-weight:600}\n.qs-dd{margin-top:12px;border-top:1px solid var(--gray-200);padding-top:10px}.qs-dd h3{margin-bottom:8px}\n@media(max-width:760px){.qs-dw{display:none}.qs-dg{display:flex;flex-direction:column}.qs-dc.empty,.qs-dc.blank{display:none}.qs-dc{min-height:0}.qs-wl{display:inline}}\n.qs-cat{font-size:12px;font-weight:700;color:var(--gray-700);border-bottom:2px solid var(--gray-300);margin-top:6px;padding-bottom:2px}\n.qs-d1 small{color:var(--gray-500)}\n\n.qs-pr{font-size:10.5px;font-weight:700;border-radius:4px;padding:0 5px;color:#fff;background:var(--gray-500);white-space:nowrap}.qs-pr.p0{background:var(--error-600)}.qs-pr.p1{background:#B54708}.qs-pr.p3{background:#475467}.qs-pr.p2{background:var(--info-600)}\n.qs-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}.qs-dv{background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:12px 14px;display:grid;gap:6px}\n.qs-dvh{display:flex;gap:8px;align-items:center;font-weight:600}.qs-dvh .qs-pr{font-size:13px;padding:1px 8px}.qs-dvp{display:flex;align-items:baseline;gap:8px}.qs-dvp b{font-size:30px;color:var(--brand-900)}.qs-dvp small{color:var(--gray-600)}\n.qs-dv ul{list-style:none;margin:0;padding:0;font-size:12.5px;color:var(--gray-700);display:grid;gap:2px}.qs-bad{color:var(--error-600);font-weight:700}\n\n.qs-help{background:var(--info-50);border:1px solid var(--info-200);border-radius:10px;padding:8px 12px;font-size:13px;color:var(--gray-700)}\n.qs-big{display:flex;flex-wrap:wrap;gap:8px 28px;align-items:flex-end}.qs-big>div{display:flex;flex-direction:column}.qs-big b{font-size:30px;line-height:1.1;color:var(--gray-900)}.qs-big b.g{color:var(--gray-600);font-size:22px}.qs-big span{font-size:12px;color:var(--gray-600);max-width:200px}\n.qs-dv.ok{border-top:5px solid var(--success-700)}.qs-dv.mid{border-top:5px solid var(--warning-600)}.qs-dv.no{border-top:5px solid var(--error-600)}\n.qs-rag{font-weight:700;font-size:14px}.qs-rag.ok{color:var(--success-700)}.qs-rag.mid{color:var(--warning-700)}.qs-rag.no{color:var(--error-600)}.qs-dv small{color:var(--gray-600)}\n.qs-set{margin-top:10px;background:#fff;border:1px solid var(--gray-200);border-radius:10px;padding:8px 12px}.qs-set summary{cursor:pointer;font-weight:600;font-size:13px}.qs-sg{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px}.qs-sg label{display:flex;flex-direction:column;font-size:13px;gap:3px}.qs-sg input{width:84px;font:inherit;padding:4px 6px;border:1px solid var(--gray-300);border-radius:6px}.qs-sg small{color:var(--gray-600);font-size:11.5px}\n.qs-ld{display:grid;gap:3px;background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:10px}.qs-lr{display:grid;grid-template-columns:120px 1fr 110px 180px;gap:8px;align-items:center;font-size:12.5px}.qs-lb{position:relative;height:14px;background:var(--gray-100);border-radius:4px}.qs-lb i{display:block;height:100%;border-radius:4px}.qs-lb i.ok{background:var(--success-700)}.qs-lb i.mid{background:var(--warning-600)}.qs-lb i.no{background:var(--error-600)}.qs-lb u{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--gray-900)}.qs-lr b.no{color:var(--error-600)}.qs-lr b.mid{color:var(--warning-700)}.qs-lr small{color:var(--gray-600)}\n.qs-rk{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.qs-rk>div{background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:10px 14px}.qs-rk h3{margin-bottom:6px}.qs-rk ol{margin:0;padding-left:20px;display:grid;gap:6px;font-size:13.5px}.qs-rk small{display:block;color:var(--gray-600)}\n.qs-tor{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px}.qs-tr{background:#fff;border:1px solid var(--gray-200);border-left:5px solid var(--c);border-radius:8px;padding:6px 10px;display:grid;gap:1px;font-size:13px}.qs-tr span{font-weight:700;font-size:12px;color:var(--c)}.qs-tr small{color:var(--gray-600);font-size:12px}\n.qs-par{color:var(--gray-600);font-size:11.5px}.qs-c em i{font-weight:400;color:var(--gray-500)}.qs-hl{font-size:10px;color:var(--error-600)}\n@media(max-width:760px){.qs-lr{grid-template-columns:1fr 1fr}.qs-lb{grid-column:1/-1}}\n\n.qs-tg{display:inline-flex;border:1px solid var(--gray-300);border-radius:10px;overflow:hidden;margin-bottom:10px}.qs-tg button{font:inherit;border:0;background:#fff;padding:8px 16px;cursor:pointer;min-height:40px;font-size:14px}.qs-tg button.on{background:var(--brand-900);color:#fff;font-weight:600}\n.qs-wl2{font-weight:700}.qs-wl2.ok{color:var(--success-700)}.qs-wl2.mid{color:var(--warning-700)}.qs-wl2.no{color:var(--error-600)}\n.qs-ch{grid-template-columns:auto 1fr auto}.qs-ch u{min-width:76px}\n\n.qs-lg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;margin:4px 0;color:var(--gray-700)}.qs-lg span{display:inline-flex;align-items:center;gap:5px}.qs-lg i{display:inline-block;width:12px;height:12px;border-radius:50%}\n.qs-rail{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}\n.qs-rl{display:none}\n.qs-st{font:inherit;text-align:left;background:#fff;border:1px solid var(--gray-200);border-radius:12px;padding:10px;display:grid;gap:5px;cursor:pointer;box-shadow:var(--shadow-xs)}.qs-st:hover{border-color:var(--brand-900)}.qs-st:focus-visible{outline:2px solid var(--brand-900)}\n.qs-sc{width:34px;height:34px;border-radius:50%;color:#fff;font-weight:700;display:grid;place-items:center;font-size:15px}.qs-sc.sm{display:inline-grid;width:22px;height:22px;font-size:12px;vertical-align:middle}\n.qs-st b{font-size:14px}.qs-sbar{display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--gray-200)}.qs-sbar i{display:block;height:100%}.qs-st small{font-size:12px;color:var(--gray-700);line-height:1.5}.qs-st small u{text-decoration:none;color:var(--error-600);font-weight:700}.qs-st em{font-style:normal;font-size:12px;font-weight:700}\n@media(min-width:1100px){.qs-rail{grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}.qs-rl{display:block;position:absolute;left:4%;right:4%;top:27px;height:4px;background:var(--gray-300);border-radius:2px}.qs-st{position:relative;z-index:1;padding:8px}.qs-st small{font-size:11px}}\n.qs-tw{overflow-x:auto;background:#fff;border:1px solid var(--gray-200);border-radius:12px}.qs-tb{border-collapse:collapse;width:100%;font-size:13px;min-width:900px}.qs-tb th,.qs-tb td{padding:6px 8px;border-bottom:1px solid var(--gray-100);text-align:center;white-space:nowrap}.qs-tb thead th{background:var(--gray-50);font-size:12px;color:var(--gray-700);position:sticky;top:0}.qs-tb tbody th{text-align:left;font-weight:600}.qs-tb tbody tr[data-go]{cursor:pointer}.qs-tb tbody tr[data-go]:hover{background:var(--brand-50)}.qs-tb td.n{font-variant-numeric:tabular-nums}.qs-tb td.ok{color:var(--success-700);font-weight:700}.qs-tb td.bad{color:var(--error-600);font-weight:700;background:var(--error-50,#FEF3F2)}.qs-tb tr.tot th,.qs-tb tr.tot td{font-weight:700;border-top:2px solid var(--gray-300);background:var(--gray-50)}\n.qs-col.hl .qs-step{outline:3px solid var(--brand-900);outline-offset:2px}\n.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}\n\n.qs-ec td.ec{white-space:normal;text-align:left;min-width:110px}.qs-ec td.na{color:var(--gray-400);text-align:center}.qs-ec td.no{color:#D92D20;font-weight:700;background:#FEF3F2;font-size:12px;text-align:center}\n.ecb{display:inline-flex;align-items:center;gap:4px;border:1.5px solid;border-radius:99px;padding:1px 7px;margin:2px;font-size:11px}.ecb i{width:8px;height:8px;border-radius:50%}\n\n.qs-gh{font-size:12px;font-weight:700;margin:8px 0 2px;padding-bottom:2px;border-bottom:2px solid}.qs-gh.g-doing{color:#B54708}.qs-gh.g-todo{color:#475467}.qs-gh.g-nocard{color:#D92D20}.qs-gh.g-pending{color:#667085}\n\n.qs-qw{max-height:520px;overflow:auto}.qs-q tbody th{white-space:normal;text-align:left;min-width:260px;font-weight:600}.qs-q small{font-weight:400;color:var(--gray-600)}.qs-q td{text-align:left}\n\n.qs-ms.freeze,.qs-mf.freeze{background:#EEF4FF;color:#3538CD;border-color:#C7D7FE}.qs-ms.uat,.qs-mf.uat{background:#F4F3FF;color:#5925DC;border-color:#D9D6FE}.qs-ms.ntf,.qs-mf.ntf{background:#FFF4ED;color:#B93815;border-color:#F9DBAF}.qs-ms.cmt,.qs-mf.cmt{background:#ECFDF3;color:#067647;border-color:#ABEFC6}\n.qs-kd{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px;margin:6px 0}.qs-kr{display:flex;gap:8px;align-items:baseline;background:#fff;border:1px solid var(--gray-200);border-left:5px solid var(--gray-400);border-radius:8px;padding:6px 10px;font-size:13px}.qs-kr b{white-space:nowrap}.qs-kr.k-ship{border-left-color:#B54708}.qs-kr.k-freeze{border-left-color:#3538CD}.qs-kr.k-uat{border-left-color:#5925DC}.qs-kr.k-ntf{border-left-color:#B93815}.qs-kr.k-cmt{border-left-color:#067647}.qs-kr.k-end{border-left-color:#1D2939}\n\n.qs-who{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--gray-700)}.qs-who .qs-av{grid-column:auto;grid-row:auto;width:22px;height:22px;font-size:11px}.qs-who .qs-av img{width:100%;height:100%;object-fit:cover}\n\n.qs-lanes{display:grid;gap:14px}.qs-lane{background:var(--white);border:1px solid var(--gray-200);border-radius:12px;padding:12px 14px;box-shadow:var(--shadow-xs)}\n.qs-lh{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap}.qs-lh>div:nth-child(2){display:grid}.qs-lh b{font-size:15px}.qs-lh small{color:var(--gray-600);font-size:12px}.qs-lh u{color:var(--error-600);text-decoration:none;font-weight:600}.qs-lh .qs-sb{width:120px;margin-left:auto}\n.qs-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;align-items:start}\n.qs-pw{position:relative}.qs-rk{position:absolute;left:-6px;top:-6px;z-index:1;min-width:22px;height:22px;border-radius:99px;background:var(--gray-900);color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;padding:0 5px;box-shadow:0 0 0 2px #fff}\n.qs-dn2{margin-top:10px;border-top:1px dashed var(--gray-200);padding-top:8px}.qs-dn2 summary{cursor:pointer;color:var(--success-700);font-weight:600;font-size:13px;margin-bottom:8px}\n.qs-dcard{background:#F6FEF9;border:1px solid #ABEFC6;border-radius:8px;padding:8px 10px;display:grid;gap:3px}.qs-dcard em{font-style:normal;color:var(--success-700);font-size:12px;font-weight:600}.qs-dcard em i{font-style:normal;font-weight:400;color:var(--gray-600)}\n.qs-sortnote{margin:0 0 12px}\n/* E2E \u0e40\u0e1b\u0e47\u0e19\u0e04\u0e2d\u0e25\u0e31\u0e21\u0e19\u0e4c\u0e15\u0e32\u0e21\u0e02\u0e31\u0e49\u0e19: \u0e40\u0e25\u0e37\u0e48\u0e2d\u0e19\u0e0b\u0e49\u0e32\u0e22-\u0e02\u0e27\u0e32 \u00b7 \u0e43\u0e19\u0e04\u0e2d\u0e25\u0e31\u0e21\u0e19\u0e4c\u0e40\u0e25\u0e37\u0e48\u0e2d\u0e19\u0e02\u0e36\u0e49\u0e19-\u0e25\u0e07 \u0e08\u0e36\u0e07\u0e44\u0e21\u0e48\u0e21\u0e35\u0e17\u0e35\u0e48\u0e27\u0e48\u0e32\u0e07\u0e17\u0e49\u0e32\u0e22\u0e2b\u0e19\u0e49\u0e32 */\n.qs-lanes{display:flex;gap:12px;overflow-x:auto;align-items:flex-start;padding:4px 2px 12px}\n.qs-lane{flex:0 0 272px;max-height:78vh;display:flex;flex-direction:column;padding:10px}\n.qs-lh{flex:0 0 auto;position:sticky;top:0;background:var(--white)}.qs-lh .qs-sb{width:100%;margin-left:0}\n.qs-lane>.qs-lg,.qs-lane>.qs-dn2{overflow-y:auto}\n.qs-lane>.qs-lg{grid-template-columns:1fr;padding-left:8px;padding-top:6px}\n.qs-dn2 .qs-lg{grid-template-columns:1fr}\n.qs-lane>.qs-dn2{flex:1 1 auto;min-height:0}\n.qs-lane{overflow-y:auto;display:block}.qs-lane>.qs-lg,.qs-lane>.qs-dn2{overflow:visible}\n.qs-lh{z-index:2;padding-bottom:6px}\n.qs-dcard em{display:block}.qs-dcard em i{display:inline;margin:0;padding:0;background:none;border:0}\n/* \u0e04\u0e2d\u0e25\u0e31\u0e21\u0e19\u0e4c\u0e1b\u0e25\u0e48\u0e2d\u0e22\u0e22\u0e32\u0e27 \u0e44\u0e21\u0e48 scroll \u0e43\u0e19\u0e04\u0e2d\u0e25\u0e31\u0e21\u0e19\u0e4c */\n.qs-lane{max-height:none;overflow:visible}.qs-lh{position:static}\n.qs-ep{display:block;font-size:11px;font-weight:600;color:var(--brand-900);background:var(--brand-50,#F4EBFF);border-radius:6px;padding:1px 6px;margin-bottom:4px;width:max-content;max-width:100%}.qs-ep u{text-decoration:none;font-weight:400;color:var(--gray-600);margin-left:4px}\n.qs-rj{display:inline-block;font-size:11px;font-weight:600;color:#B42318;background:#FEF3F2;border:1px solid #FECDCA;border-radius:6px;padding:0 6px;margin:2px 0}\n.qs-ph2{display:inline-block;font-size:11px;font-weight:600;border-radius:6px;padding:0 6px;border:1px solid var(--gray-300);background:#fff;color:var(--gray-700)}\n.ph-dev{background:#FFFAEB;color:#B54708;border-color:#FEDF89}.ph-review,.ph-rtest{background:#EEF4FF;color:#3538CD;border-color:#C7D7FE}.ph-testing,.ph-uat,.ph-deploy{background:#F4EBFF;color:#6941C6;border-color:#D6BBFB}.ph-backlog{background:#F2F4F7;color:#475467}.ph-defect{background:#FEF3F2;color:#B42318;border-color:#FECDCA}\n.qs-rm{display:grid;gap:12px}.qs-rr{background:var(--white);border:1px solid var(--gray-200);border-left:5px solid var(--c);border-radius:12px;padding:10px 14px}.qs-rh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}.qs-rh small{color:var(--gray-600)}\n.qs-rs{display:grid;grid-template-columns:120px 76px 1fr;gap:10px;align-items:start;padding:6px 8px;border-top:1px solid var(--gray-100)}.qs-rs.past{opacity:.55}.qs-rd{font-weight:700;font-variant-numeric:tabular-nums}.qs-rk2{font-size:12px;font-weight:700;color:var(--c);background:var(--bg);border-radius:6px;padding:0 6px;text-align:center;width:max-content}.qs-rt{font-size:14px}\n@media(max-width:640px){.qs-rs{grid-template-columns:1fr}}\n";document.head.appendChild(st);}
window.OV_QUEST={
"updated": "2026-12-23",
"stages": [
{
"name": "วางแผน",
"icon": "🗺️"
},
{
"name": "PO",
"icon": "📜"
},
{
"name": "นัดหมาย",
"icon": "📅"
},
{
"name": "ส่งรถ/ติดตาม",
"icon": "🚚"
},
{
"name": "ปิดงาน",
"icon": "🏁"
},
{
"name": "อนุมัติ",
"icon": "✅"
},
{
"name": "ประกัน/ติดตามหลัง",
"icon": "🛡️"
},
{
"name": "อู่",
"icon": "🔧"
},
{
"name": "รายงาน/เอกสาร",
"icon": "📄"
},
{
"name": "ทดสอบ/ส่งมอบ",
"icon": "👑"
}
],
"items": [
{
"id": "MTD-208",
"stage": "นัดหมาย",
"title": "alert before warranty expired",
"src": "flo",
"flo": "MTD-208",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-19",
"done": "2026-11-26"
},
{
"id": "MTD-5",
"stage": "นัดหมาย",
"title": "Notification flow",
"src": "flo",
"flo": "MTD-5",
"state": "done",
"who": [
"V"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-249",
"stage": "นัดหมาย",
"title": "vehicle owner can view overhaul vehicle page (read-only)",
"src": "flo",
"flo": "MTD-249",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-26"
},
{
"id": "MTD-35",
"stage": "รายงาน/เอกสาร",
"title": "ระดับยานพาหนะ",
"src": "flo",
"flo": "MTD-35",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-34",
"stage": "รายงาน/เอกสาร",
"title": "ระดับแผน",
"src": "flo",
"flo": "MTD-34",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-265",
"stage": "ส่งรถ/ติดตาม",
"title": "Overhaul ยานพาหนะที่ Overhaul — ตัวกรองปีงบประมาณ",
"src": "flo",
"flo": "MTD-265",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-20",
"done": "2026-11-26"
},
{
"id": "MTD-2",
"stage": "PO",
"title": "เปลี่ยนการแสดงผลความคืบหน้า PO จากจำนวน completed เป็น progress bar…",
"src": "flo",
"flo": "MTD-2",
"state": "done",
"who": [
"P"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-3",
"stage": "ส่งรถ/ติดตาม",
"title": "เพิ่ม Tab “ยานพาหนะที่ Overhaul”",
"src": "flo",
"flo": "MTD-3",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-17",
"stage": "รายงาน/เอกสาร",
"title": "ออกรายงานแผน Overhaul และยานพาหนะที่ Overhaul เป็น Excel",
"src": "flo",
"flo": "MTD-17",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-24",
"stage": "ส่งรถ/ติดตาม",
"title": "Create-overhaul-plan",
"src": "flo",
"flo": "MTD-24",
"state": "done",
"who": [
"P"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-248",
"stage": "ส่งรถ/ติดตาม",
"title": "Overhaul จัดการ Overhaul > ยานพาหนะที่ Overhaul",
"src": "flo",
"flo": "MTD-248",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-19",
"done": "2026-11-26"
},
{
"id": "MTD-79",
"stage": "ปิดงาน",
"title": "submit-close-job — กดปิดงานหรือย้อนกลับ",
"src": "flo",
"flo": "MTD-79",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-78",
"stage": "ปิดงาน",
"title": "set-warranty — ตั้งการรับประกันงานซ่อม",
"src": "flo",
"flo": "MTD-78",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-77",
"stage": "ปิดงาน",
"title": "enter-close-costs — ค่าแรง ค่าใช้จ่ายอื่น และตารางสรุป",
"src": "flo",
"flo": "MTD-77",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-76",
"stage": "ปิดงาน",
"title": "edit-part-rows — แก้จำนวน แก้ไขฟอร์ม และลบแถว",
"src": "flo",
"flo": "MTD-76",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-75",
"stage": "ปิดงาน",
"title": "add-machine-parts — เพิ่มอะไหล่หมวดเครื่องจักรกล",
"src": "flo",
"flo": "MTD-75",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-74",
"stage": "ปิดงาน",
"title": "add-body-parts — เพิ่มอะไหล่หมวดตัวรถ",
"src": "flo",
"flo": "MTD-74",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-25",
"stage": "ปิดงาน",
"title": "Overhaul หน้าปิดงาน-เพิ่มอะไหล่",
"src": "flo",
"flo": "MTD-25",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-73",
"stage": "ปิดงาน",
"title": "see-close-job — เปิดหน้าปิดงาน เห็นข้อมูลรถ ป้าย และแถบขั้นตอน",
"src": "flo",
"flo": "MTD-73",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-26",
"stage": "อนุมัติ",
"title": "Overhaul หน้ายืนยันการส่งอนุมัติงาน",
"src": "flo",
"flo": "MTD-26",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-11-16",
"done": "2026-11-26"
},
{
"id": "MTD-250",
"stage": "อนุมัติ",
"title": "Overhaul หน้าอนุมัติปิดงาน (ผู้อนุมัติ)",
"src": "flo",
"flo": "MTD-250",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-11-20",
"done": "2026-11-26"
},
{
"id": "MTD-27",
"stage": "นัดหมาย",
"title": "จัดการนัดหมาย",
"src": "flo",
"flo": "MTD-27",
"state": "done",
"who": [
"P"
],
"cr": false,
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-28",
"stage": "อู่",
"title": "อู่/ศูนย์บริการ",
"src": "flo",
"flo": "MTD-28",
"state": "done",
"who": [
"P"
],
"cr": false,
"covers": [
"ทะเบียนอู่/ศูนย์บริการ (สร้าง แก้ แสดง)",
"ประเภทและยี่ห้อรถ/เครื่องมือกลที่อู่รับซ",
"ที่อยู่อู่พร้อมรหัสไปรษณีย์",
"พิกัดอู่และเปิดนำทาง Google Maps",
"เบอร์โทรหลักของอู่"
],
"dl": null,
"started": "2026-11-18",
"done": "2026-11-26"
},
{
"id": "MTD-798",
"stage": "อู่",
"title": "นำรายชื่ออู่ ร้าน และบริษัทที่ กบค. ใช้ประจำ 49 ราย เข้าระบบ",
"src": "flo",
"flo": "MTD-798",
"state": "done",
"who": [],
"cr": false,
"dl": null,
"started": "2026-11-30",
"done": "2026-12-09"
},
{
"id": "MTD-799",
"stage": "อู่",
"title": "ช่องผู้รับจ้างเลือกจากข้อมูลอู่/ศูนย์บริการ (บำรุงรักษาตามวาระ ·…",
"src": "flo",
"flo": "MTD-799",
"state": "done",
"who": [
"P"
],
"cr": false,
"dl": null,
"started": "2026-11-30",
"done": "2026-12-17"
},
{
"id": "MTD-974",
"stage": "ส่งรถ/ติดตาม",
"title": "ปิดปุ่มปฏิเสธ",
"src": "flo",
"flo": "MTD-974",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-12-11",
"done": "2026-12-18"
},
{
"id": "MTD-863",
"stage": "ส่งรถ/ติดตาม",
"title": "ผู้เกี่ยวข้องได้รับแจ้งเตือนงาน Overhaul ในระบบจริงครบตามต้นแบบ…",
"src": "flo",
"flo": "MTD-863",
"state": "doing",
"who": [
"V"
],
"cr": false,
"covers": [
"แจ้งเจ้าของรถเมื่อซ่อมเสร็จและตรวจผ่าน",
"แจ้งผู้รับมอบเมื่อคืนรถตามนัด",
"เปิดใช้แจ้งเตือนประกันใกล้หมด"
],
"due": "2027-01-05",
"dl": "D1",
"rank": 8
},
{
"id": "MTD-858",
"stage": "ส่งรถ/ติดตาม",
"title": "กบค. ส่งคำขอเซ็นลงนามรับมอบยานพาหนะ…",
"src": "flo",
"flo": "MTD-858",
"state": "doing",
"who": [
"K"
],
"cr": false,
"due": "2027-01-05",
"dl": "D1",
"rank": 9
},
{
"id": "MTD-788",
"stage": "ส่งรถ/ติดตาม",
"title": "กบค. เบิกอะไหล่ที่ขั้น 3 ผ่านกล่องเบิก 3 ขั้น (เลือก · ตรวจสอบ ·…",
"src": "flo",
"flo": "MTD-788",
"state": "done",
"who": [
"P"
],
"cr": false,
"covers": [
"ติดตามสถานะใบจองอะไหล่ Smart Inventory"
],
"dl": null,
"started": "2026-11-30",
"done": "2026-12-14"
},
{
"id": "MTD-789",
"stage": "ส่งรถ/ติดตาม",
"title": "กบค. จัดการคลังสำรอง: รายการ เพิ่ม แก้ไข ดูรายละเอียด และลบ",
"src": "flo",
"flo": "MTD-789",
"state": "done",
"who": [
"V"
],
"cr": false,
"dl": null,
"started": "2026-12-01",
"done": "2026-12-14"
},
{
"id": "MTD-790",
"stage": "ปิดงาน",
"title": "กบค. ระบุหมวดและราคาอะไหล่ที่เบิกจาก Smart Inventory ก่อนปิดงาน",
"src": "flo",
"flo": "MTD-790",
"state": "done",
"who": [
"P"
],
"cr": false,
"dl": null,
"started": "2026-12-03",
"done": "2026-12-14"
},
{
"id": "MTD-791",
"stage": "ปิดงาน",
"title": "กบค. ปิดงานขั้น 6 ตามลำดับใหม่ พร้อมค่าใช้จ่ายรายคันและแจ้งเตือนประกัน",
"src": "flo",
"flo": "MTD-791",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-12-02",
"done": "2026-12-14"
},
{
"id": "MTD-793",
"stage": "ส่งรถ/ติดตาม",
"title": "กบค. ตรวจรับยานพาหนะขั้น 2 ด้วยวันที่ตรวจรับ และไปขั้น 3 เมื่อเซ็นครบ",
"src": "flo",
"flo": "MTD-793",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-12-01",
"done": "2026-12-14"
},
{
"id": "MTD-794",
"stage": "วางแผน",
"title": "กบค. สร้างและดูแผนด้วยวงเงินงบประมาณ…",
"src": "flo",
"flo": "MTD-794",
"state": "done",
"who": [
"K"
],
"cr": false,
"dl": null,
"started": "2026-12-01",
"done": "2026-12-14"
},
{
"id": "MTD-795",
"stage": "รายงาน/เอกสาร",
"title": "ผู้บริหารดู Dashboard Overhaul ด้วยคำและตัวเลขที่ปรับใหม่",
"src": "flo",
"flo": "MTD-795",
"state": "done",
"who": [
"K"
],
"cr": false,
"covers": [
"Dashboard งาน Overhaul ของรถและเครื่องมื"
],
"dl": null,
"started": "2026-12-01",
"done": "2026-12-14"
},
{
"id": "MTD-796",
"stage": "ส่งรถ/ติดตาม",
"title": "ปิดปุ่มหลักทุกฟอร์ม Overhaul เมื่อช่องบังคับยังไม่ครบ…",
"src": "flo",
"flo": "MTD-796",
"state": "done",
"who": [
"V"
],
"cr": false,
"dl": null,
"started": "2026-12-01",
"done": "2026-12-14"
},
{
"id": "MTD-827",
"stage": "ส่งรถ/ติดตาม",
"title": "กบค. เห็นการเบิก ยกเลิกเบิก และรับคืนอะไหล่จากงาน Overhaul…",
"src": "flo",
"flo": "MTD-827",
"state": "todo",
"who": [],
"cr": false,
"due": "2027-01-06",
"dl": "D1",
"rank": 11
},
{
"id": "MTD-857",
"stage": "ส่งรถ/ติดตาม",
"title": "ผู้เกี่ยวข้องได้รับแจ้งเตือนทุกจุดที่ต้องดำเนินการต่อในงาน Overhaul…",
"src": "flo",
"flo": "MTD-857",
"state": "todo",
"who": [],
"cr": false,
"due": "2027-01-06",
"dl": "D1",
"rank": 12
},
{
"id": "MTD-792",
"stage": "ปิดงาน",
"title": "กบค. แก้ขั้นปิดงานหลังผู้อนุมัติส่งกลับ แล้วส่งอนุมัติใหม่",
"src": "flo",
"flo": "MTD-792",
"state": "todo",
"who": [],
"cr": false,
"due": "2027-01-07",
"dl": "D1",
"rank": 14
},
{
"id": "MTD-1135",
"stage": "วางแผน",
"title": "ผู้ที่ กบค. เลือกเปิดแจ้งเตือนแล้วดูหน้าแผนได้อย่างเดียว",
"src": "flo",
"flo": "MTD-1135",
"state": "todo",
"who": [
"V"
],
"cr": true,
"due": "2027-01-07",
"dl": "D1",
"rank": 15
},
{
"id": "MTD-539",
"stage": "PO",
"title": "01-Purchase Order[สร้าง+แก้ไข]/Modal เพิ่มยานพาหนะ : Wording ไม่ตรงกัน",
"src": "flo",
"flo": "MTD-539",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-12-21",
"done": "2026-12-22"
},
{
"id": "MTD-699",
"stage": "PO",
"title": "02-Purchase Order[สร้าง+แก้ไข]/Modal เพิ่มยานพาหนะ/ตัวกรอง :…",
"src": "flo",
"flo": "MTD-699",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": "2026-12-21",
"done": "2026-12-22"
},
{
"id": "MTD-700",
"stage": "PO",
"title": "03-Purchase Order[สร้าง+แก้ไข]/Modal เพิ่มยานพาหนะ/ตัวกรอง : Badge…",
"src": "flo",
"flo": "MTD-700",
"state": "todo",
"who": [
"Y"
],
"cr": false,
"due": "2027-01-08",
"dl": "D1",
"rank": 17
},
{
"id": "MTD-701",
"stage": "PO",
"title": "04-รายละเอียดแผน/ตารางรายการ Purchase Order : การ แสดง column…",
"src": "flo",
"flo": "MTD-701",
"state": "todo",
"who": [
"Y"
],
"cr": false,
"due": "2027-01-08",
"dl": "D1",
"rank": 18
},
{
"id": "MTD-704",
"stage": "PO",
"title": "05-Purchase Order[สร้าง+แก้ไข]/Toast การเพิ่มยานพาหนะ",
"src": "flo",
"flo": "MTD-704",
"state": "todo",
"who": [
"Y"
],
"cr": false,
"due": "2027-01-11",
"dl": "D1",
"rank": 23
},
{
"id": "MTD-538",
"stage": "PO",
"title": "00-All Screen, Modal, Toast ใช้คำว่า \"รถ\" หรือ \"ยานพาหนะ\" : Wording…",
"src": "flo",
"flo": "MTD-538",
"state": "todo",
"who": [
"Y"
],
"cr": false,
"due": "2027-01-12",
"dl": "D1",
"rank": 24
},
{
"id": "MTD-92",
"stage": "PO",
"title": "คืนการจำกัดขอบเขตแผน Overhaul ตาม role และให้ PO detail…",
"src": "flo",
"flo": "MTD-92",
"state": "done",
"who": [
"T"
],
"cr": false,
"dl": null,
"started": "2026-11-17",
"done": "2026-11-23"
},
{
"id": "MTD-1228",
"stage": "ส่งรถ/ติดตาม",
"title": "Integration คลังสำรอง: ค้นและเลือกอะไหล่จากคลังสำรองของ Overhaul…",
"src": "flo",
"flo": "MTD-1228",
"state": "doing",
"who": [
"T"
],
"cr": false,
"due": "2027-01-12",
"dl": "D1",
"rank": 25
},
{
"id": "MTD-55",
"stage": "รายงาน/เอกสาร",
"title": "BE: API GET /overhaul/dashboard/plans + กติกาคำนวณ (ขั้นตอน,…",
"src": "flo",
"flo": "MTD-55",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-16"
},
{
"id": "MTD-58",
"stage": "รายงาน/เอกสาร",
"title": "FE: donut รถในแผน, กราฟรถค้างขั้นตอนไหน, ซื้อใหม่เทียบ Overhaul",
"src": "flo",
"flo": "MTD-58",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-19"
},
{
"id": "MTD-64",
"stage": "รายงาน/เอกสาร",
"title": "BE: API GET /overhaul/dashboard/vehicles (ค้นหา, กรองแผน, แบ่งหน้า,…",
"src": "flo",
"flo": "MTD-64",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-16"
},
{
"id": "MTD-66",
"stage": "รายงาน/เอกสาร",
"title": "FE: การ์ดสรุป 6 ใบ + ยี่ห้อ Overhaul บ่อยสุด 3 อันดับ",
"src": "flo",
"flo": "MTD-66",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-16"
},
{
"id": "MTD-67",
"stage": "รายงาน/เอกสาร",
"title": "FE: ตารางรถที่ Overhaul + สีสถานะ + แบ่งหน้า 10 คัน + ลิงก์ทะเบียน",
"src": "flo",
"flo": "MTD-67",
"state": "done",
"who": [
"Y"
],
"cr": false,
"dl": null,
"started": null,
"done": "2026-11-16"
},
{
"id": "TC-sprint",
"stage": "ทดสอบ/ส่งมอบ",
"title": "เขียน TC + Execute test รายสปรินต์ (14 ใบ ปิดแล้ว)",
"src": "test",
"flo": null,
"state": "done",
"who": [],
"cat": "ทดสอบ",
"n": 14,
"dl": null
},
{
"id": "MTD-1052",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Integration test env. (Pass with condition)",
"src": "test",
"flo": "MTD-1052",
"state": "done",
"who": [
"U"
],
"cat": "ทดสอบ",
"dl": null,
"started": "2026-12-15",
"done": "2026-12-22"
},
{
"id": "MTD-1054",
"stage": "ทดสอบ/ส่งมอบ",
"title": "เตรียมข้อมูลทดสอบ UAT",
"src": "test",
"flo": "MTD-1054",
"state": "todo",
"who": [],
"cat": "ทดสอบ",
"due": "2027-01-15",
"dl": "D1",
"rank": 37
},
{
"id": "MTD-1055",
"stage": "ทดสอบ/ส่งมอบ",
"title": "เอกสาร Warranty 1 ปี",
"src": "test",
"flo": "MTD-1055",
"state": "todo",
"who": [],
"cat": "Deploy/ติดตั้ง",
"due": "2027-05-06",
"dl": "D3",
"rank": 71
},
{
"id": "MTD-1056",
"stage": "ทดสอบ/ส่งมอบ",
"title": "แผนดำเนินงานและ Timeline",
"src": "test",
"flo": "MTD-1056",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-05",
"dl": "D2",
"rank": 52
},
{
"id": "MTD-1057",
"stage": "ทดสอบ/ส่งมอบ",
"title": "รายละเอียดบุคลากรและ Man-day",
"src": "test",
"flo": "MTD-1057",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-05",
"dl": "D2",
"rank": 53
},
{
"id": "MTD-1058",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Deployment Plan / Phasing Plan",
"src": "test",
"flo": "MTD-1058",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-09",
"dl": "D2",
"rank": 60
},
{
"id": "MTD-1059",
"stage": "ทดสอบ/ส่งมอบ",
"title": "แผน Implementation รายฟังก์ชัน",
"src": "test",
"flo": "MTD-1059",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-09",
"dl": "D2",
"rank": 61
},
{
"id": "MTD-1060",
"stage": "ทดสอบ/ส่งมอบ",
"title": "นัดอบรมผู้พัฒนา (KT Source Code)",
"src": "test",
"flo": "MTD-1060",
"state": "todo",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-10",
"dl": "D2",
"rank": 62
},
{
"id": "MTD-1061",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Requirement Specification",
"src": "test",
"flo": "MTD-1061",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-05",
"dl": "D2",
"rank": 54
},
{
"id": "MTD-1062",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Business Flow / User Flow",
"src": "test",
"flo": "MTD-1062",
"state": "todo",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-05",
"dl": "D2",
"rank": 55
},
{
"id": "MTD-1063",
"stage": "ทดสอบ/ส่งมอบ",
"title": "คู่มือผู้ใช้ (User Manual)",
"src": "test",
"flo": "MTD-1063",
"state": "todo",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-10",
"dl": "D2",
"rank": 63
},
{
"id": "MTD-1064",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Figma Hi-Fi / Design System",
"src": "test",
"flo": "MTD-1064",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-02-05",
"dl": "D2",
"rank": 56
},
{
"id": "MTD-1065",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Source Code ใน Git กฟภ.",
"src": "test",
"flo": "MTD-1065",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-22"
},
{
"id": "MTD-1066",
"stage": "ทดสอบ/ส่งมอบ",
"title": "System Architecture",
"src": "test",
"flo": "MTD-1066",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1067",
"stage": "ทดสอบ/ส่งมอบ",
"title": "API Specification",
"src": "test",
"flo": "MTD-1067",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1068",
"stage": "ทดสอบ/ส่งมอบ",
"title": "ER Diagram + Data Dictionary",
"src": "test",
"flo": "MTD-1068",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1069",
"stage": "ทดสอบ/ส่งมอบ",
"title": "API Collection (Postman)",
"src": "test",
"flo": "MTD-1069",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1070",
"stage": "ทดสอบ/ส่งมอบ",
"title": "อบรมผู้พัฒนา: อธิบาย Source Code",
"src": "test",
"flo": "MTD-1070",
"state": "todo",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-11",
"dl": "D2",
"rank": 64
},
{
"id": "MTD-1071",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Unit Test (รายงานรวม)",
"src": "test",
"flo": "MTD-1071",
"state": "done",
"who": [
"K"
],
"cat": "รายงานทดสอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1072",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Installation Plan",
"src": "test",
"flo": "MTD-1072",
"state": "done",
"who": [
"K"
],
"cat": "Deploy/ติดตั้ง",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1073",
"stage": "ทดสอบ/ส่งมอบ",
"title": "คู่มือติดตั้ง + คู่มือผู้ดูแลระบบ",
"src": "test",
"flo": "MTD-1073",
"state": "done",
"who": [
"K"
],
"cat": "เอกสารส่งมอบ",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1074",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Server Environment Configuration",
"src": "test",
"flo": "MTD-1074",
"state": "done",
"who": [
"K"
],
"cat": "Deploy/ติดตั้ง",
"dl": null,
"started": "2026-12-14",
"done": "2026-12-16"
},
{
"id": "MTD-1075",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Fortify SCA (Source Code)",
"src": "test",
"flo": "MTD-1075",
"state": "todo",
"who": [],
"cat": "Security scan",
"due": "2027-02-08",
"dl": "D2",
"rank": 57
},
{
"id": "MTD-1076",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Black Duck (Library)",
"src": "test",
"flo": "MTD-1076",
"state": "todo",
"who": [],
"cat": "Security scan",
"due": "2027-02-08",
"dl": "D2",
"rank": 58
},
{
"id": "MTD-1077",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Fortify WebInspect (Web App)",
"src": "test",
"flo": "MTD-1077",
"state": "todo",
"who": [],
"cat": "Security scan",
"due": "2027-02-08",
"dl": "D2",
"rank": 59
},
{
"id": "MTD-1078",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Test Plan",
"src": "test",
"flo": "MTD-1078",
"state": "todo",
"who": [],
"cat": "เอกสารแผน",
"due": "2027-01-08",
"dl": "D1",
"rank": 19
},
{
"id": "MTD-1079",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Test Case Matrix",
"src": "test",
"flo": "MTD-1079",
"state": "todo",
"who": [],
"cat": "รายงานทดสอบ",
"due": "2027-01-08",
"dl": "D1",
"rank": 20
},
{
"id": "MTD-1080",
"stage": "ทดสอบ/ส่งมอบ",
"title": "รายงานผล Functional/Unit/SIT/UAT",
"src": "test",
"flo": "MTD-1080",
"state": "todo",
"who": [],
"cat": "รายงานทดสอบ",
"due": "2027-02-12",
"dl": "D2",
"rank": 66
},
{
"id": "MTD-1081",
"stage": "ทดสอบ/ส่งมอบ",
"title": "UAT บน UAT odds + กฟภ. ลงนาม",
"src": "test",
"flo": "MTD-1081",
"state": "todo",
"who": [],
"cat": "ทดสอบ",
"due": "2027-02-11",
"dl": "D2",
"rank": 65
},
{
"id": "MTD-1082",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Non-Functional / Load Test",
"src": "test",
"flo": "MTD-1082",
"state": "todo",
"who": [],
"cat": "ทดสอบ",
"due": "2027-01-15",
"dl": "D1",
"rank": 38
},
{
"id": "X-1",
"stage": "ทดสอบ/ส่งมอบ",
"title": "เขียน TC ที่ยังไม่มี (อู่ เบิกอะไหล่ SI HR)",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "ทดสอบ",
"parent": "MTD-1079",
"partial": true,
"due": "2027-01-15",
"dl": "D1",
"rank": 39
},
{
"id": "X-2",
"stage": "ทดสอบ/ส่งมอบ",
"title": "TC ผู้รับแจ้งเตือนนอกแผน 12 ข้อ",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "ทดสอบ",
"parent": "MTD-258",
"partial": true,
"due": "2027-01-15",
"dl": "D1",
"rank": 40
},
{
"id": "X-3",
"stage": "ทดสอบ/ส่งมอบ",
"title": "รัน TC ที่ค้าง ~260 ข้อ",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "ทดสอบ",
"parent": "MTD-1080",
"partial": true,
"due": "2027-01-28",
"dl": "D1",
"rank": 51
},
{
"id": "X-4",
"stage": "ทดสอบ/ส่งมอบ",
"title": "ทดสอบ 5 ผลลัพธ์ของระบบภายนอก (SI · HR)",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "ทดสอบ",
"due": "2027-01-22",
"dl": "D1",
"rank": 49
},
{
"id": "X-5",
"stage": "ทดสอบ/ส่งมอบ",
"title": "PVT หลัง Go-Live (ถ้า กฟภ. กำหนด)",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "ทดสอบ",
"due": "2027-05-13",
"dl": "D4",
"rank": 72
},
{
"id": "X-6",
"stage": "ทดสอบ/ส่งมอบ",
"title": "ชุดส่งมอบ: Hard copy 1 ชุด + Thumb drive 5 อัน + Git",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-12",
"dl": "D2",
"rank": 67
},
{
"id": "X-7",
"stage": "ทดสอบ/ส่งมอบ",
"title": "Time Sheet ส่งพร้อมงานต่อ JO",
"src": "test",
"flo": null,
"state": "nocard",
"who": [],
"cat": "เอกสารส่งมอบ",
"due": "2027-02-12",
"dl": "D2",
"rank": 68
},
{
"id": "v3-B2",
"stage": "ส่งรถ/ติดตาม",
"title": "ใบเบิกที่ Smart Inventory ปฏิเสธ",
"src": "review",
"flo": "MTD-1233",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "B2",
"md": null,
"due": "2026-12-28",
"dl": "D1",
"rank": 1
},
{
"id": "v3-D1",
"stage": "นัดหมาย",
"title": "เลือกผู้ส่ง/รับมอบ/อนุมัติ กรองตามหน่วยงาน + หน่วยงานไม่มีผู้ส่งมอบ",
"src": "review",
"flo": "MTD-1237",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "D1 · P2",
"md": null,
"due": "2027-01-14",
"dl": "D1",
"rank": 33
},
{
"id": "v3-B1",
"stage": "นัดหมาย",
"title": "แก้ข้อมูลไม่ได้หลังผู้ลงนามปฏิเสธ",
"src": "review",
"flo": "MTD-1240",
"state": "todo",
"who": [
"D"
],
"cr": false,
"defect": true,
"pending": false,
"code": "B1",
"md": null,
"due": "2026-12-28",
"dl": "D1",
"rank": 2
},
{
"id": "v3-A9",
"stage": "PO",
"title": "วันเริ่มสัญญา PO + จำนวนวัน",
"src": "review",
"flo": "MTD-1234",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A9",
"md": null,
"due": "2026-12-29",
"dl": "D1",
"rank": 3
},
{
"id": "v3-A4",
"stage": "ปิดงาน",
"title": "ราคาประเมินเทียบค่าใช้จ่ายจริง (%) + อะไหล่ SI แยกจากซื้อเอง ตอนปิดงาน",
"src": "review",
"flo": "MTD-1242",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A4 · D3",
"md": null,
"covers": [
"เทียบค่าใช้จ่าย Overhaul กับราคารถรายคัน"
],
"due": "2027-01-15",
"dl": "D1",
"rank": 41
},
{
"id": "v3-A7",
"stage": "นัดหมาย",
"title": "เห็นวันที่หน่วยงานเลือกที่ขั้น 1 และ 5",
"src": "review",
"flo": "MTD-1246",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A7",
"md": null,
"covers": [
"กบค. เห็นวันที่หน่วยงานเลือกตอนตอบรับนัด"
],
"due": "2026-12-30",
"dl": "D1",
"rank": 4
},
{
"id": "v3-A10",
"stage": "วางแผน",
"title": "กรองประเภทยานพาหนะหลายค่า",
"src": "review",
"flo": "MTD-1247",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A10",
"md": null,
"due": "2027-01-04",
"dl": "D1",
"rank": 5
},
{
"id": "v3-A8",
"stage": "นัดหมาย",
"title": "กรอกเบอร์โทรผู้ลงนามเอง",
"src": "review",
"flo": "MTD-1235",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A8",
"md": null,
"due": "2027-01-05",
"dl": "D1",
"rank": 6
},
{
"id": "v3-A11",
"stage": "ปิดงาน",
"title": "รูปก่อน/หลัง Overhaul ที่ขั้น 6",
"src": "review",
"flo": "MTD-1238",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A11",
"md": null,
"covers": [
"แนบภาพรถ/เครื่องมือกล ก่อน-หลัง Overhaul"
],
"due": "2027-01-05",
"dl": "D1",
"rank": 7
},
{
"id": "v3-A5",
"stage": "ปิดงาน",
"title": "ดูรายละเอียดบันทึกติดตามที่ขั้น 7",
"src": "review",
"flo": "MTD-1244",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A5",
"md": null,
"due": "2027-01-06",
"dl": "D1",
"rank": 10
},
{
"id": "v3-E1",
"stage": "วางแผน",
"title": "เมนู 'จัดการงาน' ในแท็บยานพาหนะ",
"src": "review",
"flo": "MTD-1245",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "E1",
"md": null,
"due": "2027-01-07",
"dl": "D1",
"rank": 13
},
{
"id": "v3-A1",
"stage": "อู่",
"title": "คะแนนประเมินอู่ในรายการอู่",
"src": "review",
"flo": "MTD-1232",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A1",
"md": null,
"covers": [
"คะแนนเฉลี่ยอู่จากประวัติประเมิน"
],
"due": "2027-01-08",
"dl": "D1",
"rank": 16
},
{
"id": "v3-A3",
"stage": "ปิดงาน",
"title": "ประวัติประเมินอู่ + ลิงก์จากขั้น 7",
"src": "review",
"flo": "MTD-1236",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A3",
"md": null,
"due": "2027-01-11",
"dl": "D1",
"rank": 21
},
{
"id": "v3-A2",
"stage": "อู่",
"title": "Vendor ID ช่องแยก + ค้นหาได้",
"src": "review",
"flo": "MTD-1239",
"state": "proto",
"who": [
"D"
],
"cr": true,
"defect": false,
"pending": false,
"code": "A2",
"md": null,
"due": "2027-01-11",
"dl": "D1",
"rank": 22
},
{
"id": "v3-B3",
"stage": "ส่งรถ/ติดตาม",
"title": "ปุ่ม 'ถัดไป' ค้างหลังกด",
"src": "review",
"flo": "MTD-1243",
"state": "todo",
"who": [
"D"
],
"cr": false,
"defect": true,
"pending": false,
"code": "B3",
"md": null,
"due": "2027-01-12",
"dl": "D1",
"rank": 26
},
{
"id": "v3-B4",
"stage": "PO",
"title": "ทูลทิปอู่แสดงไม่ถูก",
"src": "review",
"flo": "MTD-1241",
"state": "todo",
"who": [
"D"
],
"cr": false,
"defect": true,
"pending": false,
"code": "B4",
"md": null,
"due": "2027-01-13",
"dl": "D1",
"rank": 29
},
{
"id": "v3-A6",
"stage": "นัดหมาย",
"title": "แม่แบบรายการตรวจรับตามประเภท/ยี่ห้อ/รุ่น",
"src": "review",
"flo": null,
"state": "proto",
"who": [],
"cr": true,
"defect": false,
"pending": true,
"code": "A6",
"md": null,
"dl": "W",
"rank": 73
},
{
"id": "v3-P1",
"stage": "ปิดงาน",
"title": "สูตรความคุ้มค่าซื้อรถใหม่ (30% vs 50%)",
"src": "review",
"flo": null,
"state": "nocard",
"who": [],
"cr": false,
"defect": false,
"pending": true,
"code": "P1",
"md": null,
"dl": "W",
"rank": 74
},
{
"id": "v3-N-01",
"stage": "ส่งรถ/ติดตาม",
"title": "เชื่อม Safety Inspection เป็นสถานะวาระตรวจ",
"src": "review",
"flo": null,
"state": "nocard",
"who": [],
"cr": false,
"defect": false,
"pending": true,
"code": "N-01",
"md": null,
"dl": "W",
"rank": 75
},
{
"id": "v3-N-04/05",
"stage": "ประกัน/ติดตามหลัง",
"title": "กรย. ไม่รับเตือนประกัน แต่ดู Dashboard อ่านอย่างเดียว",
"src": "review",
"flo": null,
"state": "nocard",
"who": [],
"cr": false,
"defect": false,
"pending": true,
"code": "N-04/05",
"md": null,
"parent": "MTD-863",
"partial": true,
"dl": "W",
"rank": 76
},
{
"id": "v3-N-09",
"stage": "ส่งรถ/ติดตาม",
"title": "แจ้งเตือน 'กบค.' ส่งถึงคนที่สร้างแผน",
"src": "review",
"flo": null,
"state": "nocard",
"who": [],
"cr": false,
"defect": false,
"pending": true,
"code": "N-09",
"md": null,
"parent": "MTD-863",
"partial": false,
"dl": "W",
"rank": 77
},
{
"id": "v3-N-10",
"stage": "วางแผน",
"title": "สิทธิ์จัดการแผน กลุ่ม upper dept",
"src": "review",
"flo": null,
"state": "nocard",
"who": [],
"cr": false,
"defect": false,
"pending": true,
"code": "N-10",
"md": null,
"parent": "MTD-92",
"partial": false,
"dl": "W",
"rank": 78
},
{
"id": "OH-01",
"stage": "วางแผน",
"title": "เกณฑ์คัดรถเข้าแผนและกันรถไม่พร้อม",
"src": "gap",
"flo": null,
"parent": "MTD-24",
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 10.0,
"jo": "7.4.1",
"note": "เลือกรถเข้าแผนมีแล้ว (MTD-24 Done) JO1 ผ่านด้วยดุลยพินิจ กบค. · เกณฑ์อัตโนมัติ P2 รอ กฟภ. ตอบ (OQ#5-6)",
"partial": false,
"dl": "W",
"rank": 79
},
{
"id": "OH-02",
"stage": "วางแผน",
"title": "รายการตรวจรายคันของรถในแผน",
"src": "gap",
"flo": null,
"parent": null,
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 9.0,
"jo": "7.4.1",
"note": "ไม่มีรายการตรวจรายคัน มีแต่รายการรับมอบ 13 ข้อขั้น 2 · P0 รอบ 1 · มี MTD-793 ใกล้เคียงแต่ไม่ครอบ",
"due": "2027-01-12",
"dl": "D1",
"rank": 27
},
{
"id": "OH-03",
"stage": "วางแผน",
"title": "ภาพ เอกสาร เครื่องมือกลของรถในแผน",
"src": "gap",
"flo": null,
"parent": "MTD-24",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 6.0,
"jo": "7.4.1",
"note": "ขาด Serial หมายเลขเครน ชั่วโมงสะสม ภาพรถในแผน · ดึงจากทะเบียนเครื่องมือกล (MTD-711, MTD-626 ใกล้เคียง) · lean เสนอย้าย CR เฉพาะอ่าน VMMS",
"partial": true,
"due": "2027-01-12",
"dl": "D1",
"rank": 28
},
{
"id": "OH-04",
"stage": "PO",
"title": "ล็อกแก้แผนและ PO หลังเริ่มงาน",
"src": "gap",
"flo": null,
"parent": "MTD-708",
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 11.0,
"jo": "7.4.1",
"note": "ไม่ใช่ข้อตรวจรับ P2 · มี MTD-794/90/708 ใกล้เคียง",
"partial": true,
"dl": "W",
"rank": 80
},
{
"id": "OH-08",
"stage": "นัดหมาย",
"title": "เตือนเมื่อหน่วยงานไม่ตอบนัดเกินกำหนด",
"src": "gap",
"flo": null,
"parent": null,
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 4.5,
"jo": "7.4.2",
"note": "ส่วนเสริม P2 · 7.4.2(7) ผ่านด้วย OH-07/OH-18 · ไม่อยู่บนบอร์ด",
"why": "ตัดสินแล้วว่าไม่ทำ · ดู MTD-857",
"dl": "W",
"rank": 81
},
{
"id": "OH-10",
"stage": "ส่งรถ/ติดตาม",
"title": "ประเมินสภาพและวิเคราะห์อาการก่อนซ่อม",
"src": "gap",
"flo": null,
"parent": "MTD-793",
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 0.5,
"jo": "7.4.2",
"note": "ตอนนี้ใช้ขั้น 2 ตรวจรับ 13 ข้อแทน · ต้องถาม กฟภ. เลือก ก) 0 MD ข) ช่องสรุปสภาพ ~2 MD ค) รายการเครน/บูม ~4-5 MD · ไม่มีการ์ดจริง",
"partial": true,
"dl": "W",
"rank": 82
},
{
"id": "OH-11",
"stage": "ส่งรถ/ติดตาม",
"title": "ผู้ลงนามไม่ตอบ เตือนซ้ำ เปลี่ยนผู้ลงนาม",
"src": "gap",
"flo": null,
"parent": "MTD-858",
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 8,
"jo": "7.4.2",
"note": "ช่วยงานค้าง ไม่ใช่ข้อตรวจรับตรง P2 · MTD-858/1083 ใกล้เคียง · การ์ดใน FLO: MTD-858, MTD-1083",
"partial": true,
"dl": "W",
"rank": 83
},
{
"id": "OH-12",
"stage": "ส่งรถ/ติดตาม",
"title": "บันทึกรายการซ่อมรถและเครื่องมือกล",
"src": "gap",
"flo": null,
"parent": "MTD-791",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 11.0,
"jo": "7.4.2",
"note": "เพิ่มหมวดและต้นทุนแยกตัวรถ/เครื่องมือกล · MTD-91/791 Done เป็นฐาน · P0",
"partial": true,
"due": "2027-01-13",
"dl": "D1",
"rank": 30
},
{
"id": "OH-14",
"stage": "ส่งรถ/ติดตาม",
"title": "ยกเลิกหรือแก้ใบเบิกหลังจองแล้ว",
"src": "gap",
"flo": null,
"parent": "MTD-788",
"state": "nocard",
"who": [],
"pending": true,
"round": 2,
"md": 9.5,
"jo": "7.4.2",
"note": "ต่อจาก OH-13 · MTD-788/827 ครอบบางส่วน · MTD-827 ยัง To do · การ์ดใน FLO: MTD-788, MTD-827",
"why": "พักไว้ (API ยังไม่รองรับ) · ดู MTD-788",
"dl": "W",
"rank": 84
},
{
"id": "OH-15",
"stage": "ส่งรถ/ติดตาม",
"title": "ตรวจความปลอดภัยไม่ผ่าน ส่งกลับซ่อมต่อ",
"src": "gap",
"flo": null,
"parent": null,
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 5.5,
"jo": "7.4.2",
"note": "ทางปฏิเสธของ 7.4.2(4) · MTD-93 Done เป็นฐาน · P0",
"due": "2027-01-14",
"dl": "D1",
"rank": 34
},
{
"id": "OH-16",
"stage": "ส่งรถ/ติดตาม",
"title": "บันทึกผลตรวจความปลอดภัยและออกใบรับรอง",
"src": "gap",
"flo": null,
"parent": "MTD-613",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 14.0,
"jo": "7.4.2",
"note": "แนบไฟล์ได้ แต่ยังไม่ออกใบรับรอง · รอแบบจาก กฟภ. (MTD-93, MTD-624 ใกล้เคียง)",
"partial": false,
"due": "2027-01-15",
"dl": "D1",
"rank": 42
},
{
"id": "OH-19",
"stage": "ประกัน/ติดตามหลัง",
"title": "ประกันเริ่มต้น 180 วัน",
"src": "gap",
"flo": null,
"parent": "MTD-791",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 2.5,
"jo": "7.4.2",
"note": "ยังไม่ตั้งค่าเริ่มต้น 180 วัน (กัน 0 วันทำแล้ว 17/12) · MTD-791 Ready to test · การ์ดใน FLO: MTD-791",
"partial": true,
"due": "2027-01-18",
"dl": "D1",
"rank": 44
},
{
"id": "OH-22",
"stage": "ส่งรถ/ติดตาม",
"title": "ยกเลิกงานรายคันกลางทาง",
"src": "gap",
"flo": null,
"parent": null,
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 14.0,
"jo": "7.4.1",
"note": "JO1 7.4.1 มีคำว่ายกเลิกแผน · ต้องรอเจ้าของงานตอบเงื่อนไขคืนอะไหล่/PO · งานใหญ่ ไม่มีการ์ด",
"dl": "W",
"rank": 85
},
{
"id": "OH-26",
"stage": "ประกัน/ติดตามหลัง",
"title": "ติดตามการใช้งานรถหลัง Overhaul",
"src": "gap",
"flo": null,
"parent": null,
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 10.0,
"jo": "7.4.1",
"note": "ยังไม่มีฟังก์ชัน · ต้องได้นิยามคำว่าติดตามจาก กฟภ. (ค้างตั้งแต่ 18/12) · P0 รอบ 1 · ไม่มีการ์ด",
"due": "2027-01-18",
"dl": "D1",
"rank": 45
},
{
"id": "OH-29",
"stage": "อนุมัติ",
"title": "สิทธิ์และขอบเขตข้อมูลตามบทบาท",
"src": "gap",
"flo": null,
"parent": "MTD-92",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 7.0,
"jo": "7.7",
"note": "บางปุ่มยังเป็น admin-super · ตรวจที่ server (TECH-04) · MTD-92 Done · รอตัดสินว่าต้องแยกสิทธิ์บันทึกไหม · การ์ดใน FLO: MTD-92, MTD-805, MTD-564",
"partial": true,
"due": "2027-01-19",
"dl": "D1",
"rank": 46
},
{
"id": "OH-30",
"stage": "ส่งรถ/ติดตาม",
"title": "แจ้งเตือนส่งไม่สำเร็จ ครบ 5 ผลลัพธ์",
"src": "gap",
"flo": null,
"parent": "MTD-863",
"state": "nocard",
"who": [],
"pending": true,
"round": 1,
"md": 7.5,
"jo": "7.4.2",
"note": "ผลส่งแจ้งเตือนยังไม่ครบ 5 ผล (ฝั่งระบบ TECH-01 รองรับแล้ว) · P2 · MTD-863/857 ครอบบางส่วน · การ์ดใน FLO: MTD-863, MTD-857",
"partial": true,
"dl": "W",
"rank": 86
},
{
"id": "OH-32",
"stage": "รายงาน/เอกสาร",
"title": "ค้นหาและกรองตามช่องที่ JO1 กำหนด",
"src": "gap",
"flo": null,
"parent": "MTD-1247",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 5.0,
"jo": "7.4.2",
"note": "ขาดรหัสทรัพย์สิน เลขตัวถัง ประเภท/ยี่ห้อเครื่องมือกล · MTD-265/340 Done เป็นฐาน",
"partial": true,
"due": "2027-01-20",
"dl": "D1",
"rank": 47
},
{
"id": "OH-33",
"stage": "รายงาน/เอกสาร",
"title": "ส่งออก PDF",
"src": "gap",
"flo": null,
"parent": null,
"state": "done",
"who": [],
"pending": false,
"round": 1,
"md": 6.0,
"jo": "7.4.2",
"note": "JO1 เขียน Excel หรือ PDF · Excel มีแล้ว (MTD-17 Done) · PDF เป็นส่วนเสริม · ต้องรัน TC ดาวน์โหลด 10 ข้อ",
"dl": null
},
{
"id": "OH-34",
"stage": "รายงาน/เอกสาร",
"title": "รายงานและแบบฟอร์มตามแบบ กฟภ.",
"src": "gap",
"flo": null,
"parent": "MTD-17",
"state": "nocard",
"who": [],
"pending": false,
"round": 2,
"md": 9.0,
"jo": "7.4.2",
"note": "ยังไม่ได้แบบฟอร์มจาก กฟภ. (ขอภายใน 18/12) · Excel มี แบบฟอร์มไม่มี · ไม่มีการ์ด · lean เสนอย้าย CR บางส่วน",
"partial": true,
"due": "2027-02-01",
"dl": "D3",
"rank": 69
},
{
"id": "7.4.1-5",
"stage": "วางแผน",
"title": "แสดงประวัติซ่อมบำรุงของรถในแผน",
"src": "gap",
"flo": null,
"parent": "MTD-24",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 4.0,
"jo": "7.4.1",
"note": "observed: เมนูรถ -> แท็บประวัติซ่อม (MTD-248) · ยังไม่มีการ์ดตรวจรับ JO-40 · ต้องซ้อมและรัน TC MTD-18 ข้อดูข้อมูลซ่อม 1 ข้อ · การ์ดร่าง JO-40",
"partial": true,
"due": "2027-01-21",
"dl": "D1",
"rank": 48
},
{
"id": "7.5-1",
"stage": "อู่",
"title": "ชื่อทางการค้า/ชื่อจดทะเบียนอู่",
"src": "gap",
"flo": null,
"parent": "MTD-28",
"state": "nocard",
"who": [],
"pending": false,
"round": 1,
"md": 0.5,
"jo": "7.5",
"note": "ค้นชื่อได้ · ต้องเขียน TC เพิ่ม · การ์ดร่าง JO-45",
"partial": true,
"due": "2027-01-22",
"dl": "D1",
"rank": 50
},
{
"id": "7.5-6",
"stage": "อู่",
"title": "อีเมลอู่รับใบนัดและผลประเมินราคา",
"src": "gap",
"flo": null,
"parent": "MTD-28",
"state": "nocard",
"who": [],
"pending": false,
"round": 2,
"md": 8.5,
"jo": "7.5",
"note": "แสดงอีเมลในรายละเอียด (observed) · ส่งอีเมลจริง pending · MD นับที่ 7.5-7 · การ์ดร่าง RP-30",
"partial": true,
"due": "2027-03-11",
"dl": "D3",
"rank": 70
},
{
"id": "MTD-942",
"stage": "อู่",
"title": "ฟอร์มประเมินที่เกิดตอนปิดงาน Overhaul (1)",
"src": "flo",
"flo": "MTD-942",
"state": "doing",
"who": [],
"cr": false,
"covers": [
"ประเมินความพึงพอใจ/ผู้รับจ้าง เตือนซ้ำ"
],
"due": "2027-01-13",
"dl": "D1",
"rank": 31
},
{
"id": "MTD-943",
"stage": "อู่",
"title": "ฟอร์มประเมินที่เกิดตอนปิดงาน Overhaul (2)",
"src": "flo",
"flo": "MTD-943",
"state": "doing",
"who": [],
"cr": false,
"due": "2027-01-13",
"dl": "D1",
"rank": 32
},
{
"id": "MTD-446",
"stage": "PO",
"title": "กบค. กรอกเลขที่สัญญาบน PO Overhaul",
"src": "flo",
"flo": "MTD-446",
"state": "doing",
"who": [],
"cr": false,
"due": "2027-01-14",
"dl": "D1",
"rank": 35
},
{
"id": "MTD-194",
"stage": "อนุมัติ",
"title": "หัวหน้าปฏิเสธการอนุมัติ",
"src": "flo",
"flo": "MTD-194",
"state": "todo",
"who": [],
"cr": false,
"due": "2027-01-14",
"dl": "D1",
"rank": 36
},
{
"id": "MTD-828",
"stage": "อนุมัติ",
"title": "เพิ่มสถานะ ปฏิเสธการอนุมัติปิดงาน",
"src": "flo",
"flo": "MTD-828",
"state": "todo",
"who": [],
"cr": false,
"due": "2027-01-15",
"dl": "D1",
"rank": 43
}
],
"open_questions": [
"อยู่ UC ไหนของ JO1 (OQ-01 epic MTD-1231 ห้ามเดา) และ MTD-1135 ย้ายมา epic นี้ไหม",
"ทุกการ์ดอยู่คอลัมน์ Backlog (สถานะ FLO = in_progress) และไม่มีใครใส่ estimate · ผู้รับผิดชอบเป็นเจ้าของงานคนเดียว ยังไม่ได้มอบหมาย dev",
"คะแนนอู่ A1/A3: ที่มา/นับครั้งต่อ PO หรือต่อคัน/ต้องมี endpoint ตามอู่/พฤติกรรมเมื่อ flag MTD-1005 ปิด",
"A2: Vendor ID เป็นตัวเดียวกับ vendor_id ของ Login Vendor ไหม และห้ามซ้ำไหม",
"B2: ทีม SPIMS รับ Idempotency-Key ซ้ำไหม",
"D1: ผู้รับมอบขั้น 5 กรองไหม (OQ-02) · 'หน่วยงานดูทะเบียน' = สังกัดรถหรือเขต/จังหวัด (OQ-04) · ต้องแก้ AC ใน MTD-1137/1145 ก่อน build · ต้นแบบขาดจอ HR 5 ผลลัพธ์",
"P1 สูตรความคุ้มค่า 30% หรือ 50% ต้องถาม กฟภ.",
"A6 รอ dev ประเมิน effort และต้องเช็กซ้ำกับ MTD-1171",
"B3/B4 ต้องให้ QA ทำซ้ำบน UAT (ขั้น/หน้าที่เกิด)",
"A3: AC-04 ขัดกับคำตอบ 'อู่ที่ลบแล้วยังดูประวัติได้' ต้องเคลียร์กับ dev",
"D3 AC-06 (ลบแถวซื้อเองเข้าคลังสำรอง) มติแล้วแต่ต้นแบบยังไม่ทำ",
"มติทั้งหมดเป็นของเจ้าของงาน ยังไม่มีการยืนยันจาก กฟภ. · ราคาไม่รวม VAT (A4) ยังไม่มีเอกสาร",
"ภาพรีวิว 18 ภาพ: ไม่ได้เปิดดูภาพ เลขภาพจริงยังไม่ได้เติมในร่าง (อ้างด้วยรหัส A1-E1)",
"กำหนดส่ง (ข้อเสนอ ยังไม่ยืนยัน PM): รอบ 1 29/01/2570 (ลำดับ 1-11), รอบ 2 ก่อน 06/05/2570 (A1 A3 A2)"
],
"deliveries": [
{
"id": "D1",
"d": "2027-01-29",
"t": "ส่งมอบ 29 ม.ค.",
"p": "P0"
},
{
"id": "D2",
"d": "2027-02-15",
"t": "ส่งมอบพร้อมเอกสาร 15 ก.พ.",
"p": "P1"
},
{
"id": "D3",
"d": "2027-05-06",
"t": "ส่งมอบรอบ 2 · 6 พ.ค.",
"p": "P2"
},
{
"id": "D4",
"d": "2027-05-13",
"t": "หลังส่งมอบ · สิ้นสุดสัญญา 13 พ.ค.",
"p": "P3"
}
],
"milestones": [
{
"d": "2027-01-15",
"t": "Code freeze รอบ 29 ม.ค. (ร่าง) · ส่งหนังสือนัดกรรมการตรวจรับ",
"k": "freeze"
},
{
"d": "2027-01-18",
"t": "เริ่ม UAT กับ กฟภ. รอบ 29 ม.ค. (ร่าง)",
"k": "uat"
},
{
"d": "2027-01-22",
"t": "แจ้งกำหนดส่งมอบ กฟภ. ล่วงหน้า 5 วันทำการ · UAT ลงนาม (ร่าง)",
"k": "ntf"
},
{
"d": "2027-01-29",
"t": "ส่งมอบ 29 ม.ค.",
"k": "ship"
},
{
"d": "2027-02-02",
"t": "กรรมการตรวจรับ รอบ 29 ม.ค. (ร่าง · ต้องนัดกับ กฟภ.)",
"k": "cmt"
},
{
"d": "2027-02-05",
"t": "Code freeze รอบ 15 ก.พ. (ร่าง) = 1.1.0-rc.3 · แจ้งส่งมอบ 5 วันทำการ · นัดกรรมการ",
"k": "freeze"
},
{
"d": "2027-02-08",
"t": "เริ่ม UAT รอบ 15 ก.พ. (ร่าง) ถึง 11 ก.พ. ลงนาม",
"k": "uat"
},
{
"d": "2027-02-16",
"t": "กรรมการตรวจรับ รอบ 15 ก.พ. (ร่าง · ต้องนัดกับ กฟภ.)",
"k": "cmt"
},
{
"d": "2027-04-22",
"t": "Code freeze รอบ 6 พ.ค. (ร่าง) · ส่งหนังสือนัดกรรมการ",
"k": "freeze"
},
{
"d": "2027-04-26",
"t": "เริ่ม UAT รอบ 6 พ.ค. (ร่าง) ถึง 30 เม.ย.",
"k": "uat"
},
{
"d": "2027-04-27",
"t": "แจ้งกำหนดส่งมอบ กฟภ. ล่วงหน้า 5 วันทำการ (ร่าง)",
"k": "ntf"
},
{
"d": "2027-05-11",
"t": "กรรมการตรวจรับ รอบ 6 พ.ค. (ร่าง · ต้องนัดกับ กฟภ.)",
"k": "cmt"
},
{
"d": "2027-02-15",
"t": "ส่งมอบ 1.1.0 พร้อมเอกสาร (จันทร์ · tag 1.1.0 ศ. 12 ก.พ.)",
"k": "ship"
},
{
"d": "2027-05-06",
"t": "ส่งมอบรอบ 2",
"k": "ship"
},
{
"d": "2027-05-13",
"t": "สิ้นสุดสัญญา",
"k": "end"
}
],
"phases": [
{
"id": "cr",
"t": "ทำการ์ดจากรีวิวลูกค้า (v3)",
"s": "2026-12-28",
"e": "2027-01-16",
"c": "#A80689",
"src": "ร่าง"
},
{
"id": "r1",
"t": "ทำข้อที่ขาดตาม JO1 รอบ 1",
"s": "2027-01-05",
"e": "2027-01-22",
"c": "#3538CD",
"src": "ร่าง"
},
{
"id": "perf",
"t": "Performance/Load test",
"s": "2027-01-13",
"e": "2027-01-15",
"c": "#B54708",
"src": "schedule.json"
},
{
"id": "uat1",
"t": "SIT + UAT รอบ 1",
"s": "2027-01-22",
"e": "2027-01-28",
"c": "#067647",
"src": "ร่าง"
},
{
"id": "doc",
"t": "จัดทำเอกสารส่งมอบ + Security scan",
"s": "2027-01-25",
"e": "2027-02-12",
"c": "#0E9384",
"src": "ร่าง"
},
{
"id": "uat15",
"t": "SIT + UAT ก่อนส่ง 15 ก.พ.",
"s": "2027-02-01",
"e": "2027-02-11",
"c": "#067647",
"src": "ร่าง"
},
{
"id": "r2",
"t": "ทำข้อรอบ 2",
"s": "2027-02-15",
"e": "2027-04-24",
"c": "#6172F3",
"src": "ร่าง"
},
{
"id": "sit2",
"t": "SIT รอบ 2",
"s": "2027-04-26",
"e": "2027-04-28",
"c": "#B54708",
"src": "schedule.json"
},
{
"id": "uat2",
"t": "UAT รอบ 2",
"s": "2027-04-29",
"e": "2027-05-03",
"c": "#067647",
"src": "schedule.json"
}
]
};
{
const D=window.OV_QUEST, root=document.getElementById('qs-root');
if(root&&D){
const CD=JSON.parse(document.getElementById('card-data').textContent), PEOPLE=CD.people, NICK=CD.nick||{}, AV=CD.avatar||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST={done:['เสร็จแล้ว','#067647','#ECFDF3',1],deploy:['รอทดสอบ','#3538CD','#EEF4FF',.8],doing:['กำลังทำ','#B54708','#FFFAEB',.5],proto:['ต้นแบบเสร็จ · ยังไม่เข้า dev','#A80689','#FFF5FD',.25],todo:['เป็นการ์ดแล้ว · รอทำ','#475467','#F2F4F7',0],nocard:['ยังไม่เป็นการ์ด','#D92D20','#FEF3F2',0],pending:['รอตัดสิน/รอลูกค้า','#667085','#fff',null]};
const ORDER=['doing','deploy','proto','todo','nocard','pending','done'];
D.items.forEach(i=>{i.k=i.pending?'pending':(i.state==='off'?'todo':i.state)});
const MON=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'], WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
const pd=iso=>{const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10), add=(s,n)=>iso(new Date(pd(s).getTime()+n*864e5));
const TODAY=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'});
const fs=s=>{const d=pd(s);return d.getUTCDate()+' '+MON[d.getUTCMonth()]};
const fd=s=>fs(s)+' '+(pd(s).getUTCFullYear()+543);
const nm=l=>NICK[l]||(PEOPLE[l]||l).split(' ')[0];
const HOLS=new Set(['2026-12-31','2027-01-01','2027-04-06','2027-04-13','2027-04-14','2027-04-15','2027-05-03','2027-05-04']);
const isOff=s=>{const w=pd(s).getUTCDay();return w===0||w===6||HOLS.has(s)};
const prevWork=s=>{while(isOff(s))s=add(s,-1);return s};
const DLN={D1:['P0','ส่ง 29 ม.ค.'],D2:['P1','ส่ง 15 ก.พ.'],D3:['P2','ส่ง 6 พ.ค.'],D4:['P3','ถึง 13 พ.ค.'],W:['—','รอตัดสิน']};
let cmode='w',selWho='',selState='',cm=0,selDay='',util=50,team=12,mdDef={nocard:4,todo:3,proto:2,doing:2,deploy:1};
const est=i=>i.md!=null?i.md:(mdDef[i.k]!=null?mdDef[i.k]:2);
const score=a=>{const c=a.filter(i=>ST[i.k][3]!==null&&!i.defect);return c.length?c.reduce((s,i)=>s+ST[i.k][3],0)/c.length*100:0};
const av1=l=>{const src=AV[l];return '<span class="qs-av" title="'+esc(PEOPLE[l]||l)+' · ผู้รับผิดชอบในการ์ด FLO">'+(src?'<img src="'+esc(src)+'" alt="" onerror="this.remove()">':'')+'<b>'+esc(nm(l)[0])+'</b></span>'};
const hasW=i=>i.who&&i.who.length;
const avs=i=>hasW(i)?'<span class="qs-avs">'+i.who.map(av1).join('')+'</span>':'<span class="qs-noas">'+(i.flo?'การ์ดยังไม่มี assignee':'ยังไม่มีผู้รับ')+'</span>';
const floA=k=>'<a target="_blank" rel="noopener" href="https://flo.odt.co.th/products/205/items/'+esc(k.replace('MTD-',''))+'">'+esc(k)+'</a>';
const link=i=>i.flo?floA(i.flo):(i.parent?'<span class="qs-nc">'+(i.partial?'การ์ดครอบแค่บางส่วน':'ยังไม่มีการ์ดของตัวเอง')+'</span> <span class="qs-par">('+(i.partial?'ดู ':'การ์ดใกล้เคียง ')+floA(i.parent)+')</span>':'<span class="qs-nc">ไม่มีการ์ด</span>');
const vis=i=>(!selState||i.k===selState)&&(!selWho||(selWho==='_none'?!hasW(i):(i.who||[]).includes(selWho)));
const prb=i=>i.dl&&i.dl!=='W'?'<span class="qs-pr p'+DLN[i.dl][0].slice(1)+'" title="'+DLN[i.dl][0]+' · '+DLN[i.dl][1]+(i.rank?' · ลำดับที่ '+i.rank:'')+'">'+DLN[i.dl][0]+(i.rank?' #'+i.rank:'')+'</span>':'';
const GK=k=>(k==='deploy'||k==='proto')?'doing':k;
const MI=k=>({ship:'🚩',end:'🏁',freeze:'🧊',uat:'🧪',ntf:'📣',cmt:'👥'}[k]||'🚩');
const card=i=>'<div class="qs-c k-'+GK(i.k)+'" style="--c:'+ST[GK(i.k)][1]+';--bg:'+ST[GK(i.k)][2]+'"><div class="qs-ct"><span class="qs-pill">'+ST[i.k][0]+(i.defect?' · Defect':'')+'</span>'+prb(i)+avs(i)+'</div><b>'+esc(i.title)+'</b><small>'+link(i)+(i.cat?' · '+esc(i.cat):'')+(i.code?' · รีวิว '+esc(i.code):'')+(i.jo?' · JO1 '+esc(i.jo):'')+(i.md?' · '+i.md+' MD':'')+'</small>'+(i.covers&&i.covers.length?'<small class="qs-par">ครอบคลุมข้อ: '+i.covers.map(esc).join(' · ')+'</small>':'')+(i.why?'<small class="qs-par">'+esc(i.why)+'</small>':'')+(i.due?'<em>เสร็จภายใน '+fs(i.due)+' <i>(ร่าง)</i></em>':(i.k==='pending'?'<em class="nd">ยังไม่กำหนดวัน</em>':''))+'</div>';
const open=()=>D.items.filter(i=>i.k!=='done'&&i.k!=='pending');
function capDay(){return team*util/100}
function forecast(){ // คิวต่อกันตามลำดับ P0>P1>P2>P3 ใช้กำลังรวม
 const res={};let cum=0;const o=open();
 D.deliveries.forEach(dv=>{const a=o.filter(i=>i.dl===dv.id);const md=a.reduce((s,i)=>s+est(i),0);cum+=md;res[dv.id]={a,md,known:a.reduce((s,i)=>s+(i.md!=null?i.md:0),0),unk:a.filter(i=>i.md==null).length,cum}});
 const fin=m=>{let need=m,d=TODAY,n=0;if(need<=0)return TODAY;while(need>0&&n<500){d=add(d,1);n++;if(!isOff(d))need-=capDay()}return d};
 D.deliveries.forEach(dv=>{const r=res[dv.id];r.fast=fin(r.cum*.7);r.exp=fin(r.cum);r.slow=fin(r.cum*1.3);r.dead=prevWork(dv.d);r.rag=r.slow<=r.dead?'g':(r.exp<=r.dead?'a':'r')});
 return res}
function weekRows(){const rows=[];const o=open().filter(i=>i.due);for(let w='2026-12-28';w<='2027-05-10';w=add(w,7)){const e=add(w,6),its=o.filter(i=>i.due>=w&&i.due<=e),md=its.reduce((s,i)=>s+est(i),0),wdn=[0,1,2,3,4].filter(k=>!isOff(add(w,k))).length;rows.push({w,e,n:its.length,md,cap:capDay()*wdn,unk:its.filter(i=>i.md==null).length})}return rows}
function render(){
 const keep={sc:(root.querySelector('.qs-flow')||{}).scrollLeft||0,open:[...root.querySelectorAll('details[data-k]')].filter(d=>d.open).map(d=>d.dataset.k),foc:document.activeElement&&root.contains(document.activeElement)?document.activeElement.getAttribute('data-f'):null};
 const all=D.items,scope=all.filter(i=>i.k!=='pending'&&!i.defect),P=Math.round(score(all)),cnt={};ORDER.forEach(k=>cnt[k]=all.filter(i=>i.k===k).length);
 const fc=forecast(),o=open(),noas=o.filter(i=>!hasW(i)).length,wk=weekRows(),peak=wk.slice().sort((a,b)=>b.md/(b.cap||1)-a.md/(a.cap||1))[0];
 let h='<div class="qs-help"><b>อ่านหน้านี้ยังไง</b> ① สรุปว่าส่งทันไหม ② เส้นทาง E2E = คอลัมน์ตามขั้นของ flow ใต้ขั้นคือการ์ด (กรอบประแดง = ยังไม่เป็นการ์ด) ③ ปฏิทิน = งานต้องเสร็จวันไหน · <b>P0</b> ส่ง 29 ม.ค. · <b>P1</b> ส่ง 15 ก.พ. พร้อมเอกสาร · <b>P2</b> ส่ง 6 พ.ค. · <b>P3</b> หลังส่งมอบ · วันที่ที่มี "(ร่าง)" เป็นข้อเสนอของ Claude ทีมต้องยืนยัน</div>';
 // ---- สรุป PM
 h+='<div class="sec-head"><h2>สรุปสำหรับ PM</h2><span class="muted">ข้อมูล ณ '+fd(D.updated)+' · วันนี้ '+fd(TODAY)+'</span></div><div class="qs-top"><div class="qs-big"><div><b>เสร็จแล้ว '+cnt.done+'</b><span>ใบ</span></div><div><b>เหลือ '+o.length+'</b><span>ใบ</span></div><div><b class="g">รอตัดสิน '+cnt.pending+'</b><span>ไม่นับในเหลือ</span></div><div><b class="g">'+P+'%</b><span>ถ่วงน้ำหนักสถานะ (นับตามจำนวนใบ ไม่ใช่ตามขนาดงาน)</span></div></div>'
 +'<div class="qs-xp" role="img" aria-label="สัดส่วนสถานะ">'+['done','deploy','doing','proto','todo','nocard'].map(k=>{const n=scope.filter(i=>i.k===k).length;return n?'<i style="width:'+(n/scope.length*100)+'%;background:'+ST[k][1]+'" title="'+ST[k][0]+' '+n+'"></i>':''}).join('')+'</div>'
 +'<div class="qs-stats">'+ORDER.map(k=>'<button type="button" data-f="st'+k+'" aria-pressed="'+(selState===k)+'" class="qs-stat'+(selState===k?' on':'')+'" data-st="'+k+'" style="--c:'+ST[k][1]+'"><i></i><b>'+cnt[k]+'</b><span>'+ST[k][0]+'</span></button>').join('')+'</div></div>';
 h+='<div class="qs-dl">'+D.deliveries.map(dv=>{const r=fc[dv.id],left=Math.round((pd(dv.d)-pd(TODAY))/864e5),rg={g:['เขียว · น่าจะทัน','ok'],a:['เหลือง · เสี่ยง','mid'],r:['แดง · คาดว่าไม่ทัน','no']}[r.rag],nc=r.a.filter(i=>i.k==='nocard').length,na=r.a.filter(i=>!hasW(i)).length;
  return '<div class="qs-dv '+rg[1]+'"><div class="qs-dvh"><b class="qs-pr p'+dv.p.slice(1)+'">'+dv.p+'</b><span>'+esc(dv.t)+'</span></div><div class="qs-rag '+rg[1]+'">'+rg[0]+'</div><ul><li>กำหนดส่ง <b>'+fd(dv.d)+'</b> · อีก '+left+' วัน'+(isOff(dv.d)?' <span class="qs-bad">(ตรงวันหยุด → ต้องเสร็จ '+WD[pd(r.dead).getUTCDay()]+'. '+fs(r.dead)+')</span>':'')+'</li><li>เหลือ <b>'+r.a.length+' ใบ</b> · ยังไม่เป็นการ์ด '+nc+' · ยังไม่มีผู้รับ '+na+'</li><li>ขนาดงาน <b>'+Math.round(r.known)+' MD</b> ที่ประเมินแล้ว + <b>'+Math.round(r.md-r.known)+' MD</b> ประเมินหยาบ ('+r.unk+' ใบไม่มี MD)</li><li>คาดเสร็จ <b>'+fs(r.exp)+'</b> <small>(เร็วสุด '+fs(r.fast)+' · ช้าสุด '+fs(r.slow)+' · คิวต่อจากรอบก่อนหน้า)</small></li></ul></div>'}).join('')+'</div>';
 h+='<details class="qs-set" data-k="set"><summary>ตั้งค่าสมมติของการพยากรณ์ (แก้ได้)</summary><div class="qs-sg"><label>คนที่ลง Overhaul <input type="number" min="1" max="30" value="'+team+'" data-set="team"> คน<small>Dev 8 + QA 2 + BA 2</small></label><label>ใช้เวลากับ Overhaul จริง <input type="number" min="10" max="100" step="5" value="'+util+'" data-set="util"> %<small>JO1 ยังมีงานซ่อม/บำรุงรักษาด้วย</small></label><label>MD เริ่มต้นเมื่อยังไม่มีประมาณการ ไม่มีการ์ด <input type="number" min="0" step=".5" value="'+mdDef.nocard+'" data-set="nocard"><small>รอทำ '+mdDef.todo+' · ต้นแบบ '+mdDef.proto+' · กำลังทำ '+mdDef.doing+'</small></label></div><p class="qs-note">กำลังรวม = '+capDay().toFixed(1)+' MD/วันทำงาน · ข้ามเสาร์-อาทิตย์และวันหยุดที่ Hub รู้ · ตัวเลข MD ประเมินหยาบเป็นค่าสมมติ ไม่ใช่ประมาณการของทีม</p></details>';
 // ---- ภาระต่อสัปดาห์
 const mx=Math.max.apply(null,wk.map(r=>Math.max(r.md,r.cap)))||1;
 h+='<div class="sec-head"><h2>ภาระรายสัปดาห์เทียบกำลังคน</h2><span class="muted">แท่ง = MD ที่ครบกำหนดสัปดาห์นั้น · เส้นดำ = กำลังที่มี · แดง = เกินกำลัง</span></div><div class="qs-ld">'+wk.filter(r=>r.n||r.w<='2027-02-15').map(r=>{const q=r.cap?r.md/r.cap:0,c=q>1.3?'no':q>1?'mid':'ok';return '<div class="qs-lr"><span>'+fs(r.w)+'–'+fs(r.e)+'</span><div class="qs-lb"><i class="'+c+'" style="width:'+(r.md/mx*100)+'%"></i><u style="left:'+(r.cap/mx*100)+'%"></u></div><b class="'+c+'">'+Math.round(r.md)+' / '+Math.round(r.cap)+' MD</b><small>'+r.n+' ใบ'+(r.unk?' · '+r.unk+' ใบ MD ประเมินหยาบ':'')+'</small></div>'}).join('')+'</div>';
 // ---- ความเสี่ยง + ต้องตัดสินใจ
 const dear=o.filter(i=>(i.who||[]).includes('D')).length,p1=fc.D2,w=cnt.pending;
 h+='<div class="sec-head"><h2>ความเสี่ยง และต้องตัดสินใจสัปดาห์นี้</h2><span class="muted">สรุปโดย senior PM agent 23/12 · ตัวเลขคำนวณสดจากข้อมูล</span></div><div class="qs-rk"><div><h3>ต้องตัดสินใจ/ลงมือก่อน</h3><ol>'
 +'<li><b>มอบหมายคน + สร้างการ์ด</b> งานที่เหลือ '+noas+'/'+o.length+' ใบยังไม่มีผู้รับ · '+o.filter(i=>i.k==='nocard').length+' ใบยังไม่เป็นการ์ด <small>ขอบเขต: PM/BA · เสนอเสร็จ 28 ธ.ค.</small></li>'
 +'<li><b>ให้ dev ประเมิน MD</b> '+o.filter(i=>i.md==null).length+' ใบยังไม่มีประมาณการ (P1 ไม่มีเลยสักใบ) <small>เสนอ 30 ธ.ค.</small></li>'
 +'<li><b>ตัดขอบเขต P0</b> สัปดาห์ '+fs(peak.w)+' หนักสุด '+Math.round(peak.md)+' MD เทียบกำลัง '+Math.round(peak.cap)+' → เลื่อนอะไรไป P1/P2 <small>เสนอ 4 ม.ค.</small></li>'
 +'<li><b>ยืนยันกำหนดส่งกับ กฟภ.</b> ส่งมอบ <b>จันทร์ 15 ก.พ.</b> (เดิม 15 ก.พ. เป็นวันอาทิตย์) ต้องแจ้งล่วงหน้า 5 วันทำการ → <b>22 ม.ค.</b> (ถ้ายังส่ง 29 ม.ค.) · <b>5 ก.พ.</b> (ส่ง 15 ก.พ. · ช้าสุด 8 ก.พ.)</li>'
 +'<li><b>ขอสิทธิ์เครื่องสแกน Security</b> (Fortify SCA · Black Duck · WebInspect) จาก กฟภ. ก่อน 25 ม.ค.</li></ol></div><div><h3>ความเสี่ยงที่ทำให้ไม่ทัน</h3><ol>'
 +'<li><b>P0 เกินกำลัง</b> เหลือ '+fc.D1.a.length+' ใบ ≈ '+Math.round(fc.D1.md)+' MD เทียบกำลัง ~'+Math.round(capDay()*5)+' MD/สัปดาห์ และ SIT/UAT เหลือ 22–28 ม.ค.</li>'
 +'<li><b>คอขวดที่คน</b> Dear ถือ '+dear+' ใบ (เจ้าของการ์ดรีวิว v3 ทั้งหมด) ส่วน dev ยังไม่ถูกมอบหมาย</li>'
 +'<li><b>P1 วันอาทิตย์ + เอกสาร</b> '+p1.a.length+' ใบ ยังไม่มีประมาณการ '+p1.unk+' ใบ · KT, รายงานทดสอบ, Hard copy/Thumb drive/Time Sheet ยังไม่เสร็จ</li>'
 +'<li><b>รอ กฟภ.</b> '+w+' ใบรอตัดสิน · สิทธิ์ Security · กำหนดส่ง 15 ก.พ. ยังเป็นข้อเสนอ</li>'
 +'<li><b>ค่าปรับ</b> ส่งช้า 0.20%/วันของวงเงิน JO (ข้อ 13.2) · แก้ defect เกิน 72 ชม. ปรับ 1,500 บาท/ชม.</li></ol></div></div>';
 // ---- กรองคน
 const pc={};all.forEach(i=>{if(i.k==='done')return;(i.who||[]).forEach(l=>pc[l]=(pc[l]||0)+1)});const none=all.filter(i=>i.k!=='done'&&i.k!=='pending'&&!hasW(i)).length;
 h+='<div class="qs-ppl"><span class="muted">กรองตามผู้รับผิดชอบใน FLO:</span>'+Object.keys(pc).sort((a,b)=>pc[b]-pc[a]).map(l=>'<button type="button" data-f="w'+l+'" aria-pressed="'+(selWho===l)+'" class="qs-p'+(selWho===l?' on':'')+'" data-who="'+l+'">'+av1(l)+'<b>'+esc(nm(l))+'</b><small>ค้าง '+pc[l]+'</small></button>').join('')+'<button type="button" data-f="wnone" aria-pressed="'+(selWho==='_none')+'" class="qs-p'+(selWho==='_none'?' on':'')+'" data-who="_none"><b>ยังไม่มีผู้รับ</b><small>'+none+'</small></button></div><p class="qs-note">ผู้รับผิดชอบดึงจากช่อง assignee ของการ์ดใน FLO ตามจริง · รายการที่ยังไม่เป็นการ์ดจึงไม่มีชื่อ · ผู้รับใน FLO อาจเป็นเจ้าของการ์ด ไม่ใช่คนลงมือทำ</p>';

 // ---- แผนที่เส้นทาง + ตารางรายขั้น
 const SG=D.stages.map((s,ix)=>{const a=all.filter(i=>i.stage===s.name),c={};ORDER.forEach(k=>c[k]=a.filter(i=>i.k===k).length);const op=a.filter(i=>i.k!=='done'&&i.k!=='pending');const health=(c.nocard>0)?'r':(op.length>0?'y':'g');const dl={};['D1','D2','D3','D4'].forEach(d=>dl[d]=op.filter(i=>i.dl===d).length);const last=op.map(i=>i.due).filter(Boolean).sort().pop();return {s,ix,a,c,op,health,dl,last,noas:op.filter(i=>!hasW(i)).length,md:Math.round(op.reduce((t,i)=>t+est(i),0))}});
 const HL={g:['ครบแล้ว','#067647'],y:['ยังไม่เสร็จ แต่เป็นการ์ดครบแล้ว','#B54708'],r:['มีรายการยังไม่เป็นการ์ด','#D92D20']};
 h+='<div class="sec-head"><h2>ภาพรวมเส้นทาง E2E: แต่ละขั้นอยู่ตรงไหน</h2><span class="muted">กดแถวเพื่อเลื่อนไปดูการ์ดของขั้นนั้น</span></div>'
 +'<div class="qs-tw"><table class="qs-tb"><caption class="sr-only">ตารางรายขั้นของเส้นทาง E2E</caption><thead><tr><th scope="col">ขั้น</th><th scope="col">เสร็จ</th><th scope="col">กำลังทำ/รอทดสอบ</th><th scope="col">ต้นแบบเสร็จ</th><th scope="col">เป็นการ์ดแล้ว รอทำ</th><th scope="col">ยังไม่มีการ์ด</th><th scope="col">รอตัดสิน</th><th scope="col">ไม่มีผู้รับ</th><th scope="col">ต้อง P0</th><th scope="col">ต้อง P1</th><th scope="col">ต้อง P2+</th><th scope="col">MD เหลือ*</th><th scope="col">งานสุดท้ายครบ</th></tr></thead><tbody>'
 +SG.map(g=>'<tr data-go="'+g.ix+'"><th scope="row"><span class="qs-sc sm" style="background:'+HL[g.health][1]+'">'+(g.ix+1)+'</span> '+esc(g.s.name)+'</th><td class="n ok">'+g.c.done+'</td><td class="n">'+(g.c.doing+g.c.deploy)+'</td><td class="n">'+g.c.proto+'</td><td class="n">'+g.c.todo+'</td><td class="n'+(g.c.nocard?' bad':'')+'">'+g.c.nocard+'</td><td class="n">'+g.c.pending+'</td><td class="n'+(g.noas?' bad':'')+'">'+g.noas+'</td><td class="n">'+g.dl.D1+'</td><td class="n">'+g.dl.D2+'</td><td class="n">'+(g.dl.D3+g.dl.D4)+'</td><td class="n">'+g.md+'</td><td class="n">'+(g.last?fs(g.last):'—')+'</td></tr>').join('')
 +'<tr class="tot"><th scope="row">รวม</th>'+['done',null,'proto','todo','nocard','pending'].map(k=>'<td class="n">'+(k?SG.reduce((t,g)=>t+g.c[k],0):SG.reduce((t,g)=>t+g.c.doing+g.c.deploy,0))+'</td>').join('')+'<td class="n">'+SG.reduce((t,g)=>t+g.noas,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D1,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D2,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.dl.D3+g.dl.D4,0)+'</td><td class="n">'+SG.reduce((t,g)=>t+g.md,0)+'</td><td></td></tr></tbody></table></div><p class="qs-note">* MD เหลือ รวมค่าประเมินหยาบของงานที่ยังไม่มีประมาณการ · "ต้อง P0/P1/P2+" = จำนวนใบที่ยังไม่เสร็จและต้องส่งรอบนั้น</p>';


 // ---- คิวงานเรียงตามความสำคัญ
 const QL=all.filter(i=>i.rank&&i.k!=='done'&&vis(i)).sort((x,y)=>x.rank-y.rank);
 h+='<div class="sec-head"><h2>คิวงานเรียงตามความสำคัญ (บนลงล่าง)</h2><span class="muted">เรียงตามรอบส่ง P0 → P1 → P2 → P3 แล้วตามวันที่ต้องเสร็จ แล้วตามลำดับจากรีวิว · งานที่รอตัดสินไม่อยู่ในคิว</span></div>'
 +'<div class="qs-tw qs-qw"><table class="qs-tb qs-q"><thead><tr><th>#</th><th>P</th><th>งาน</th><th>ขั้น</th><th>สถานะ</th><th>ผู้รับ</th><th>เสร็จภายใน (ร่าง)</th></tr></thead><tbody>'
 +QL.map(i=>'<tr><td class="n">'+i.rank+'</td><td>'+prb(i).replace(/ #\d+/,'')+'</td><th scope="row">'+esc(i.title)+'<small> '+(i.flo?floA(i.flo):'ยังไม่มีการ์ด')+'</small></th><td>'+esc(i.stage)+'</td><td><span class="qs-pill" style="--c:'+ST[GK(i.k)][1]+'">'+ST[i.k][0]+'</span></td><td>'+(hasW(i)?i.who.map(nm).join(', '):'<span class="qs-nc">ไม่มีผู้รับ</span>')+'</td><td>'+(i.due?fs(i.due):'—')+'</td></tr>').join('')
 +'</tbody></table></div>';
 // ---- เคสนอกเส้นหลัก
 const CT=[['ปฏิเสธ / ไม่ผ่าน',/ปฏิเสธ|ไม่อนุมัติ|ไม่ผ่าน/],['ยกเลิก',/ยกเลิก/],['ส่งกลับแก้',/ส่งกลับ|ตีกลับ|ส่งซ่อมต่อ|แก้.*หลัง/],['ระบบนอกล้ม/ช้า',/Smart Inventory|SAP|VMMS|ระบบนอก|ล่ม|ล้มเหลว|PEA Life|HR/],['เกินกำหนด/หมดอายุ',/เกินกำหนด|หมดอายุ|ล่าช้า|ไม่มีใครรับ|ค้างนาน/]];
 const AP={'วางแผน':[1,3],'PO':[0,1,3],'นัดหมาย':[0,1,2,4],'ส่งรถ/ติดตาม':[0,1,2,3,4],'ปิดงาน':[1,2,3],'อนุมัติ':[0,2,4],'ประกัน/ติดตามหลัง':[0,4],'อู่':[1,2,4],'รายงาน/เอกสาร':[3],'ทดสอบ/ส่งมอบ':[0,3]};
 const cell=(sn,ci)=>{if(!(AP[sn]||[]).includes(ci))return '<td class="ec na">–</td>';const m=all.filter(i=>i.stage===sn&&CT[ci][1].test(i.title));
  if(!m.length)return '<td class="ec no" title="ยังไม่มีเคสนี้ใน FLO/รีวิว">ยังไม่มีเคส</td>';
  return '<td class="ec">'+m.map(i=>'<span class="ecb" style="border-color:'+ST[i.k][1]+'" title="'+esc(i.title)+' · '+ST[i.k][0]+'"><i style="background:'+ST[i.k][1]+'"></i>'+esc(i.flo||i.id)+'</span>').join('')+'</td>'};
 h+='<div class="sec-head"><h2>เคสนอกเส้นหลัก: ปฏิเสธ · ยกเลิก · ส่งกลับ · ระบบล้ม</h2><span class="muted">เส้นหลักคือกรณีปกติ ตารางนี้ดูว่ากรณีผิดปกติของแต่ละขั้นมีเคสหรือยัง</span></div>'
 +'<div class="qs-tw"><table class="qs-tb qs-ec"><caption class="sr-only">เคสนอกเส้นหลักรายขั้น</caption><thead><tr><th scope="col">ขั้น</th>'+CT.map(c=>'<th scope="col">'+c[0]+'</th>').join('')+'</tr></thead><tbody>'
 +D.stages.map((st,ix)=>'<tr data-go="'+ix+'"><th scope="row"><span class="qs-sc sm" style="background:'+HL[SG[ix].health][1]+'">'+(ix+1)+'</span> '+esc(st.name)+'</th>'+CT.map((c,ci)=>cell(st.name,ci)).join('')+'</tr>').join('')
 +'</tbody></table></div><p class="qs-note">แดง "ยังไม่มีเคส" = ขั้นนี้ควรมีกรณีนี้ แต่ยังไม่พบการ์ดหรือรายการรีวิวที่พูดถึง · "–" = ไม่เกี่ยวกับขั้นนั้น · การจับคู่ดูจากคำในชื่อการ์ด และการเลือกว่าขั้นไหนควรมีกรณีไหนเป็นร่างของ Claude รอ BA/PO ยืนยัน</p>';
 // ---- flow
 h+='<div class="sec-head"><h2>เส้นทาง E2E ของ Overhaul</h2><span class="muted">เลื่อนซ้าย-ขวา · แต่ละขั้นแบ่งเป็น 3 กลุ่ม: <b>กำลังทำ</b> (ส้ม) · <b>มีการ์ดแล้วยังไม่ทำ</b> (เทา) · <b>ยังไม่มีการ์ด</b> (แดง เส้นประ)</span></div><div class="qs-flow" tabindex="0" role="region" aria-label="เส้นทาง E2E เลื่อนแนวนอนได้"><div class="qs-fi"><div class="qs-line"></div>';
 const CATS=['ทดสอบ','Security scan','รายงานทดสอบ','เอกสารแผน','เอกสารส่งมอบ','Deploy/ติดตั้ง'],cntk=(a,k)=>a.filter(i=>i.k===k).length;
 D.stages.forEach((s,ix)=>{const a=all.filter(i=>i.stage===s.name),p=Math.round(score(a)),op=a.filter(i=>i.k!=='done'&&vis(i)),dn=a.filter(i=>i.k==='done'&&vis(i)),srt=l=>l.slice().sort((x,y)=>(x.rank||999)-(y.rank||999));
  const body=s.name==='ทดสอบ/ส่งมอบ'?CATS.map(cat=>{const g=op.filter(i=>i.cat===cat);return g.length?'<div class="qs-cat">'+cat+' ('+g.length+')</div>'+srt(g).map(card).join(''):''}).join(''):[['doing','กำลังทำ / ต้นแบบเสร็จ / รอทดสอบ',['doing','deploy','proto']],['todo','มีการ์ดแล้ว · ยังไม่ทำ',['todo']],['nocard','ยังไม่มีการ์ด',['nocard']],['pending','รอตัดสิน',['pending']]].map(([g,t,ks])=>{const l=srt(op.filter(i=>ks.includes(i.k)));return l.length?'<div class="qs-gh g-'+g+'">'+t+' ('+l.length+')</div>'+l.map(card).join(''):''}).join('');
  h+='<div class="qs-col" data-ix="'+ix+'"><div class="qs-step"><span class="qs-dot" style="background:'+HL[SG[ix].health][1]+'" title="'+HL[SG[ix].health][0]+'">'+(ix+1)+'</span><b>'+esc(s.name)+'</b><div class="qs-sb"><i style="width:'+p+'%"></i></div><small>เสร็จ '+cntk(a,'done')+'/'+a.length+' ใบ'+(cntk(a,'nocard')?' · <u>ยังไม่เป็นการ์ด '+cntk(a,'nocard')+'</u>':'')+'</small></div><div class="qs-cards">'+body
  +(dn.length?'<details class="qs-dn" data-k="dn'+ix+'"><summary>เสร็จแล้ว '+dn.length+' ใบ</summary>'+dn.map(i=>'<div class="qs-d1">'+(i.flo?floA(i.flo):'')+' '+esc(i.title)+(hasW(i)?' <small>('+i.who.map(nm).join(', ')+')</small>':'')+'</div>').join('')+'</details>':'')
  +(!op.length&&!dn.length?'<p class="muted qs-emp">ไม่มีตามตัวกรอง</p>':'')+'</div></div>'});
 h+='</div></div>';
 // ---- วันสำคัญ
 h+='<div class="sec-head"><h2>วันสำคัญที่ต้องปักหมุด</h2><span class="muted">Code freeze · UAT · แจ้งส่งมอบ · ส่งมอบ · นัดกรรมการตรวจรับ · วันที่ (ร่าง) ถอยหลังจากวันส่ง ต้องยืนยันกับ กฟภ.</span></div><div class="qs-kd">'
 +D.milestones.slice().sort((a,b)=>a.d<b.d?-1:1).filter(m=>m.d>=TODAY).map(m=>'<div class="qs-kr k-'+m.k+'"><b>'+fs(m.d)+'</b><span>'+MI(m.k)+' '+esc(m.t)+'</span></div>').join('')+'</div>';
 // ---- calendar
 h+='<div class="sec-head"><h2>ปฏิทิน: งานไหนต้องเสร็จเมื่อไร</h2><span class="muted">สลับรายสัปดาห์/รายเดือนได้ · วันที่เป็นร่าง ถอยหลังจากวันส่ง</span></div>'+cal();
 h+='<div class="sec-head"><h2>ยังไม่กำหนดวัน</h2><span class="muted">รอตัดสินหรือรอลูกค้าตอบ จึงยังวางลงปฏิทินไม่ได้</span></div><div class="qs-nd">'+all.filter(i=>!i.due&&i.k!=='done'&&vis(i)).map(card).join('')+'</div>';
 // ---- TOR checklist
 const by={};all.forEach(i=>by[i.id]=i);
 const ROWS=[['ส่งมอบพร้อม Source Code ใน Git','MTD-1065'],['ชุดส่งมอบ: Hard copy 1 + Thumb drive 5 + Git','X-6'],['Time Sheet ต่อ JO','X-7'],['คู่มือติดตั้ง + ผู้ดูแลระบบ','MTD-1073'],['คู่มือผู้ใช้','MTD-1063'],['เอกสารผู้พัฒนา: Architecture','MTD-1066'],['เอกสารผู้พัฒนา: API','MTD-1067'],['เอกสารผู้พัฒนา: ER + Data Dictionary','MTD-1068'],['เอกสารผู้พัฒนา: Business/User Flow','MTD-1062'],['เอกสารผู้พัฒนา: Design System/UI','MTD-1064'],['อบรมผู้พัฒนา (KT)','MTD-1070'],['Requirement Specification','MTD-1061'],['แผนดำเนินงาน + บุคลากร','MTD-1056,MTD-1057'],['Test Plan + Test Case Matrix','MTD-1078,MTD-1079'],['รายงาน Unit Test','MTD-1071'],['รายงาน Functional/SIT/UAT','MTD-1080'],['Performance / Load test','MTD-1082'],['Security scan (3 เครื่องมือ)','MTD-1075,MTD-1076,MTD-1077'],['UAT กฟภ. ลงนาม','MTD-1081'],['Deployment/Phasing Plan','MTD-1058'],['Installation Plan','MTD-1072']];
 h+='<div class="sec-head"><h2>เช็กลิสต์ส่งมอบตาม TOR</h2><span class="muted">สถานะดึงจากการ์ดจริง · ต้องแจ้ง กฟภ. ล่วงหน้า 5 วันทำการ · แก้งานที่ถูกแจ้งภายใน 15 วัน</span></div><div class="qs-tor">'+ROWS.map(([t,ids])=>{const l=ids.split(',').map(x=>by[x]).filter(Boolean),st=l.every(i=>i.k==='done')?'done':(l.some(i=>i.k==='doing')?'doing':(l.every(i=>i.k==='nocard')?'nocard':'todo')),due=l.map(i=>i.due).filter(Boolean).sort().pop();return '<div class="qs-tr" style="--c:'+ST[st][1]+'"><b>'+esc(t)+'</b><span>'+ST[st][0]+'</span><small>'+l.map(i=>i.flo?floA(i.flo):'ไม่มีการ์ด').join(' ')+(due&&st!=='done'?' · เสร็จภายใน '+fs(due)+' (ร่าง)':'')+'</small></div>'}).join('')+'</div>';
 h+='<details class="qs-oq" data-k="oq"><summary>คำถามที่ยังค้าง ('+D.open_questions.length+')</summary><ul>'+D.open_questions.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ul></details>';
 h+='<p class="qs-note">ที่มา: FLO (การ์ด Overhaul + เอกสาร/ทดสอบ MTD-1052–1082 ดึง 23/12) · รีวิวกับ กฟภ. 18/12 · ใบสั่งงาน JO1 ข้อ 7.4/7.5 · แถว "ต่อจากการ์ด X" คือข้อใน JO1 ที่การ์ดเดิมยังไม่ครอบ จึงยังนับเป็นงานที่ยังไม่มีการ์ดของตัวเอง · วันหยุดที่ Hub รู้: ปีใหม่ จักรี สงกรานต์ แรงงาน(ชดเชย) ฉัตรมงคล (ไม่รวมมาฆบูชา/วิสาขบูชา — ตรวจกับประกาศอีกครั้ง) · <b>วันครบกำหนดทุกใบเป็นร่างของ Claude รอทีมยืนยัน</b></p>';
 root.innerHTML=h;
 const fl=root.querySelector('.qs-flow');if(fl)fl.scrollLeft=keep.sc;keep.open.forEach(k=>{const d=root.querySelector('details[data-k="'+k+'"]');if(d)d.open=true});
 if(keep.foc){const f=root.querySelector('[data-f="'+keep.foc+'"]');if(f)f.focus()}
}
function calW(){
 const items=D.items.filter(i=>i.due&&i.k!=='done'&&vis(i));let h='<div class="qs-cal">';
 for(let w='2026-12-21';w<='2027-05-16';w=add(w,7)){const e=add(w,6),its=items.filter(i=>i.due>=w&&i.due<=e).sort((x,y)=>x.due<y.due?-1:(x.due>y.due?1:(x.rank||999)-(y.rank||999)));
  const md=its.reduce((s,i)=>s+est(i),0),cap=capDay()*[0,1,2,3,4].filter(k=>!isOff(add(w,k))).length,q=cap?md/cap:0,c=q>1.3?'no':q>1?'mid':'ok';
  const ph=D.phases.filter(p=>p.s<=e&&p.e>=w),ms=D.milestones.filter(m=>m.d>=w&&m.d<=e),now=TODAY>=w&&TODAY<=e;
  h+='<div class="qs-w'+(now?' now':'')+'"><div class="qs-wh"><b>'+fs(w)+' – '+fs(e)+'</b>'+(now?'<span class="qs-today">สัปดาห์นี้</span>':'')+'<small>'+(its.length?its.length+' งานต้องเสร็จ':'ไม่มีงานครบกำหนด')+'</small>'+(its.length?'<small class="qs-wl2 '+c+'">'+Math.round(md)+' / '+Math.round(cap)+' MD'+(q>1?' · เกินกำลัง':'')+'</small>':'')+'</div><div class="qs-wb">'
  +ms.map(m=>'<div class="qs-ms '+m.k+'">'+MI(m.k)+' '+fs(m.d)+' · '+esc(m.t)+'</div>').join('')
  +ph.map(p=>'<span class="qs-ph" style="--c:'+p.c+'">'+esc(p.t)+'</span>').join('')
  +its.map(i=>'<div class="qs-ch" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'"><u>'+WD[pd(i.due).getUTCDay()]+' '+fs(i.due)+'</u><span>'+esc(i.title)+'</span><small>'+esc(i.flo||'ยังไม่มีการ์ด')+' · '+esc(i.stage)+' · '+ST[i.k][0]+' '+prb(i)+'</small>'+avs(i)+'</div>').join('')
  +'</div></div>'}
 return h+'</div><p class="qs-note">วันที่ครบกำหนดเป็นร่าง · MD เทียบกำลังตามค่าสมมติด้านบน (ประเมินหยาบถ้าไม่มี MD) · วันหยุดนับตามที่ Hub รู้</p>'}
function cal(){
 return '<div class="qs-tg" role="group" aria-label="มุมมองปฏิทิน"><button type="button" data-cmode="w" aria-pressed="'+(cmode==='w')+'" class="'+(cmode==='w'?'on':'')+'">รายสัปดาห์</button><button type="button" data-cmode="m" aria-pressed="'+(cmode==='m')+'" class="'+(cmode==='m'?'on':'')+'">รายเดือน</button></div>'+(cmode==='w'?calW():calM())}
function calM(){
 const y=2026+Math.floor((11+cm)/12),mo=(11+cm)%12,first=new Date(Date.UTC(y,mo,1)),dim=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
 const mk=d=>y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 const items=D.items.filter(i=>i.due&&i.k!=='done'&&vis(i)),inM=items.filter(i=>i.due.slice(0,7)===mk(1).slice(0,7));
 let h='<div class="qs-mc"><div class="qs-mh"><button type="button" class="qs-nav" data-cm="-1" '+(cm<=0?'disabled':'')+' aria-label="เดือนก่อน">‹</button><div><b>'+MON[mo]+' '+(y+543)+'</b><small>'+inM.length+' งานต้องเสร็จในเดือนนี้</small></div><button type="button" class="qs-nav" data-cm="1" '+(cm>=5?'disabled':'')+' aria-label="เดือนถัดไป">›</button></div>';
 h+='<div class="qs-pl">'+D.phases.filter(p=>p.s<=mk(dim)&&p.e>=mk(1)).map(p=>'<span style="--c:'+p.c+'">'+esc(p.t)+' <small>'+fs(p.s)+'–'+fs(p.e)+'</small></span>').join('')+'</div>';
 h+='<div class="qs-dw">'+WD.map(d=>'<span>'+d+'</span>').join('')+'</div><div class="qs-dg">'+'<div class="qs-dc empty"></div>'.repeat(first.getUTCDay());
 for(let d=1;d<=dim;d++){const s=mk(d),dow=pd(s).getUTCDay(),its=items.filter(i=>i.due===s),ms=D.milestones.filter(m=>m.d===s),pp=D.phases.filter(p=>p.s<=s&&p.e>=s);
  h+='<div class="qs-dc'+(isOff(s)?' off':'')+(s===TODAY?' today':'')+(selDay===s?' sel':'')+(its.length||ms.length?'':' blank')+'" data-day="'+s+'" tabindex="'+(its.length?0:-1)+'" role="button" aria-label="'+d+' '+MON[mo]+' มี '+its.length+' งานต้องเสร็จ"><div class="qs-dn1"><b>'+d+'</b><small class="qs-wl">'+WD[dow]+'</small>'+(HOLS.has(s)?'<small class="qs-hl">หยุด</small>':'')+(its.length?'<span class="qs-cn">'+its.length+'</span>':'')+'</div><div class="qs-pb">'+pp.map(p=>'<i style="background:'+p.c+'" title="'+esc(p.t)+'"></i>').join('')+'</div>'
  +ms.map(m=>'<div class="qs-mf '+m.k+'">'+MI(m.k)+' '+esc(m.t)+'</div>').join('')
  +its.slice(0,4).map(i=>'<div class="qs-cc" style="--c:'+ST[i.k][1]+';--bg:'+ST[i.k][2]+'" title="'+esc(i.title)+'"><u>'+esc(i.flo?i.flo.replace('MTD-',''):'—')+'</u> '+esc(i.title)+'</div>').join('')+(its.length>4?'<div class="qs-more">+ อีก '+(its.length-4)+' งาน</div>':'')+'</div>'}
 h+='</div>';
 if(selDay){const its=items.filter(i=>i.due===selDay);h+='<div class="qs-dd"><h3>ต้องเสร็จวันที่ '+fd(selDay)+' ('+its.length+' งาน)</h3><div class="qs-nd">'+(its.map(card).join('')||'<p class="muted">ไม่มีงานครบกำหนดวันนี้</p>')+'</div></div>'}
 else h+='<p class="qs-note">กดวันที่เพื่อดูรายละเอียดงานของวันนั้น · แถบสีบนหัวเซลล์ = ช่วงงาน (ร่าง) · 🚩 = วันส่งมอบ · เทา = เสาร์-อาทิตย์/วันหยุด</p>';
 return h+'</div>'}
const dayPick=e=>{const c=e.target.closest('[data-day]');if(!c)return false;selDay=selDay===c.dataset.day?'':c.dataset.day;render();return true};
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-day]')){e.preventDefault();const d=e.target.dataset.day;dayPick(e);const n=root.querySelector('[data-day="'+d+'"]');if(n)n.focus()}});
root.addEventListener('change',e=>{const k=e.target.dataset.set;if(!k)return;const v=Number(e.target.value);if(k==='team')team=Math.max(1,v||1);else if(k==='util')util=Math.min(100,Math.max(5,v||5));else if(k==='nocard')mdDef.nocard=Math.max(0,v||0);render()});
root.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){const c=root.querySelector('.qs-col[data-ix="'+go.dataset.go+'"]');if(c){c.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});const fl=root.querySelector('.qs-flow');if(fl)fl.scrollIntoView({behavior:'smooth',block:'start'});c.classList.add('hl');setTimeout(()=>c.classList.remove('hl'),1800)}return}
 if(dayPick(e))return;const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cmode){cmode=b.dataset.cmode;selDay=''}
 else if(b.dataset.cm){cm=Math.max(0,Math.min(5,cm+Number(b.dataset.cm)));selDay=''}
 else if(b.dataset.who)selWho=selWho===b.dataset.who?'':b.dataset.who;
 else if(b.dataset.st)selState=selState===b.dataset.st?'':b.dataset.st;else return;
 render()});
render();
}}
