/* 人體血糖流向圖（醫學插畫版）
   state：nf 正常空腹｜pf 正常餐後｜df 糖尿病空腹｜dp 糖尿病餐後
   drugs：要疊加的藥物 id；bad：標為異常的器官；sel：強調的器官；octet：顯示八重奏編號；tags：器官旁標示的藥物 {organ:[drugId]}
   葡萄糖流向一律金黃色（粗細＝概念上的相對流量）；異常以珊瑚紅外暈＋「!」，藥物改變以靛藍外暈＋「藥」標示。 */
(function () {
  const N = {
    brain: { x: 210, y: 58, r: 34 },
    liver: { x: 158, y: 206, r: 40 },
    beta: { x: 340, y: 176, r: 14 },
    alpha: { x: 362, y: 198, r: 11 },
    pancreas: { x: 262, y: 238, r: 26 },
    hub: { x: 210, y: 318, r: 36 },
    kidney: { x: 318, y: 316, r: 26 },
    fat: { x: 130, y: 392, r: 26 },
    gut: { x: 210, y: 422, r: 38 },
    muscle: { x: 252, y: 528, r: 30 },
    out: { x: 206, y: 500, r: 11 }
  };
  const normalOf = { df: 'nf', dp: 'pf', nf: 'nf', pf: 'pf' };

  function flowValues(state, drugs) {
    const res = {};
    DM.flows.forEach(f => {
      const base = f[state];
      const norm = f[normalOf[state]];
      let v = base;
      let changed = false;
      if (drugs && drugs.length && (state === 'df' || state === 'dp')) {
        drugs.forEach(id => {
          const d = DM.drugById[id];
          const fx = d && d.fix && d.fix[f.id];
          if (fx === undefined) return;
          if (typeof fx === 'number') { v = v + (norm - v) * fx; }
          else if (fx.mul !== undefined) { v = v * fx.mul; if (v === 0 && fx.mul > 1) v = 0.4 * fx.mul; }
          changed = true;
        });
      }
      const abnormal = (state === 'df' || state === 'dp') && Math.abs(v - norm) > 0.45;
      res[f.id] = { v: Math.max(0, Math.min(3.6, v)), base, norm, changed, abnormal };
    });
    return res;
  }

  function edge(a, b, bend) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    const x1 = a.x + ux * (a.r + 3), y1 = a.y + uy * (a.r + 3);
    const x2 = b.x - ux * (b.r + 7), y2 = b.y - uy * (b.r + 7);
    const mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
    return { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, mx: (x1 + 2 * mx + x2) / 4, my: (y1 + 2 * my + y2) / 4 };
  }
  const bends = { hgp: 10, meal: 0, reab: -10, urine: 14, mus: 16, brn: 0, fatu: -12, ins: -34, ins2: 34, gcg: -52, inc: -60, inc2: 110, ffa1: 16, ffa2: 40 };
  const kindCol = () => ({ glucose: DM.C.glucose, insulin: DM.C.insulin, glucagon: DM.C.glucagon, incretin: DM.C.incretin, ffa: DM.C.ffa, urine: DM.C.glucose });
  const isG0 = f => f.kind === 'glucose' || f.kind === 'urine';
  const kindMk = { glucose: 'glc', urine: 'glc', insulin: 'ins', glucagon: 'gcg', incretin: 'inc', ffa: 'ffa' };

  const organLabel = { brain: [0, -40, '大腦'], liver: [-44, -34, '肝臟'], beta: [-22, -14, 'β'], alpha: [16, 10, 'α'], kidney: [30, -24, '腎臟'], fat: [-6, 36, '脂肪'], gut: [0, 50, '小腸'], muscle: [42, 0, '骨骼肌'] };

  DM.bodyMap = function (opt) {
    opt = opt || {};
    const state = opt.state || 'pf';
    const drugs = opt.drugs || [];
    const vals = flowValues(state, drugs);
    const bad = opt.bad || [];
    const sel = opt.sel || null;
    const p = 'bm' + (opt.id || 'x');
    const isDM = state === 'df' || state === 'dp';
    const KC = kindCol();
    const A = DM.art;

    const anat = `${A.body(p)}
      ${A.brain(p, N.brain.x, N.brain.y + 2, .74)}
      ${A.liver(p, N.liver.x, N.liver.y, .66, { glycogen: state === 'pf' })}
      ${A.pancreas(p, N.pancreas.x, N.pancreas.y, .5)}
      <path d="M290,230 L326,190 M296,244 L352,212" stroke="#c9b48a" stroke-width="1" stroke-dasharray="3 3"/>
      ${A.islet(p, 350, 188, .78)}
      ${A.kidney(p, N.kidney.x, N.kidney.y, .55)}<g opacity=".35">${A.kidney(p, 102, 316, .5, { ureter: false })}</g>
      ${A.fat(p, N.fat.x, N.fat.y, .72)}
      ${A.gut(p, N.gut.x, N.gut.y, .72)}
      ${A.muscle(p, N.muscle.x, N.muscle.y, .62)}
      ${A.bladder(p, N.out.x, N.out.y, .72)}`;

    const flows = DM.flows.map(f => {
      const val = vals[f.id];
      if (val.v < 0.05) return '';
      const e = edge(N[f.from], N[f.to], bends[f.id] || 0);
      const col = KC[f.kind];
      const w = (isG0(f) ? 1.6 + val.v * 2.6 : 1.1 + val.v * 1.5).toFixed(1);
      const isG = f.kind === 'glucose' || f.kind === 'urine';
      const pid = `${p}-f-${f.id}`;
      const halo = val.changed ? `<path d="${e.d}" stroke="${DM.C.drug}" stroke-width="${(+w + 7).toFixed(1)}" opacity=".18" fill="none" stroke-linecap="round"/>` : val.abnormal ? `<path d="${e.d}" stroke="${DM.C.path}" stroke-width="${(+w + 7).toFixed(1)}" opacity=".2" fill="none" stroke-linecap="round"/>` : '';
      const badge = val.changed ? `<g class="bdg"><circle cx="${e.mx.toFixed(1)}" cy="${e.my.toFixed(1)}" r="7.5" fill="${DM.C.drug}"/><text x="${e.mx.toFixed(1)}" y="${(e.my + 3.5).toFixed(1)}" text-anchor="middle" class="bdt">藥</text></g>` : val.abnormal && isG0(f) ? `<g class="bdg"><circle cx="${e.mx.toFixed(1)}" cy="${e.my.toFixed(1)}" r="7" fill="${DM.C.path}"/><text x="${e.mx.toFixed(1)}" y="${(e.my + 3.5).toFixed(1)}" text-anchor="middle" class="bdt">!</text></g>` : '';
      const n = isG ? Math.max(1, Math.round(val.v * 1.4)) : 0;
      return `<g class="fl"><title>${f.label}${val.abnormal ? '（異常）' : ''}${val.changed ? '（藥物改變）' : ''}</title>${halo}<path id="${pid}" d="${e.d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"${isG ? '' : ' stroke-dasharray="6 5"'} marker-end="url(#${p}-a-${kindMk[f.kind]})" opacity="${isG ? .9 : .85}"/>${isG ? A.particles(p, pid, n, 2.8) : ''}${badge}</g>`;
    }).join('');

    const hubSt = isDM ? (drugs.length ? '用藥後' : '偏高') : (state === 'pf' ? '餐後' : '空腹');
    const hubCol = isDM && !drugs.length ? DM.C.path : (drugs.length ? DM.C.drug : DM.C.normal);
    const ring = `M${N.hub.x},${N.hub.y - 26} a26,26 0 1,1 -0.1,0`;
    const hub = `<g class="hub"><circle cx="${N.hub.x}" cy="${N.hub.y}" r="${N.hub.r}" fill="url(#${p}-vessel)" stroke="#c9534a" stroke-width="3" filter="url(#${p}-sh)"/>
      <circle cx="${N.hub.x}" cy="${N.hub.y}" r="26" fill="none" stroke="#e9aea6" stroke-width="7" opacity=".7"/><path id="${p}-ring" d="${ring}" fill="none" stroke="none"/>
      ${A.particles(p, p + '-ring', isDM && !drugs.length ? 7 : 4, 5)}
      <text x="${N.hub.x}" y="${N.hub.y - 2}" text-anchor="middle" class="hubt">血糖</text><text x="${N.hub.x}" y="${N.hub.y + 13}" text-anchor="middle" class="hubs" fill="${hubCol}">${hubSt}</text></g>`;

    const hits = DM.organs.map(o => {
      const n = N[o.id], lp = organLabel[o.id];
      const isBad = bad.includes(o.id), isSel = sel === o.id;
      const num = opt.octet && isBad ? (DM.octetById[o.id] || {}).n : null;
      const tags = opt.tags && opt.tags[o.id] ? opt.tags[o.id] : [];
      return `<g class="org${isBad ? ' bad' : ''}${isSel ? ' sel' : ''}" data-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}${isBad ? '（第二型糖尿病缺陷）' : ''}">
        <circle class="hit" cx="${n.x}" cy="${n.y}" r="${n.r + 6}"/>
        ${isBad ? `<circle class="ring" cx="${n.x}" cy="${n.y}" r="${n.r + 8}"/>` : ''}${isSel ? `<circle class="selr" cx="${n.x}" cy="${n.y}" r="${n.r + 12}"/>` : ''}
        <text class="lbl" x="${n.x + lp[0]}" y="${n.y + lp[1]}" text-anchor="middle">${lp[2]}</text>
        ${num ? (() => { const d = { liver: [-.8, .8], muscle: [.9, -.6] }[o.id] || [-.8, -.8]; const bx = n.x + n.r * d[0], by = n.y + n.r * d[1]; return `<g><circle cx="${bx}" cy="${by}" r="9" fill="${DM.C.path}" stroke="#fff" stroke-width="1.5"/><text x="${bx}" y="${by + 4}" text-anchor="middle" class="bdt">${num}</text></g>`; })() : ''}
        ${tags.map((id, i) => `<g class="dtag"><rect x="${n.x + n.r * .5}" y="${n.y + n.r * .3 + i * 15}" width="${DM.drugById[id].abbr.length * 7 + 10}" height="13" rx="6.5" fill="${DM.C.drug}"/><text x="${n.x + n.r * .5 + 5}" y="${n.y + n.r * .3 + i * 15 + 10}" class="dtt">${DM.drugById[id].abbr}</text></g>`).join('')}
      </g>`;
    }).join('');
    const urineLbl = vals.urine.v > 0.05 ? `<text class="lbl" x="${N.out.x + 26}" y="${N.out.y + 4}">尿糖</text>` : '';
    return `<svg class="bm art" viewBox="0 0 420 600" role="img" aria-label="人體血糖流向圖（${({ nf: '正常空腹', pf: '正常餐後', df: '第二型糖尿病空腹', dp: '第二型糖尿病餐後' })[state]}）">${A.defs(p)}${anat}${flows}${hub}${hits}${urineLbl}</svg>`;
  };

  DM.flowValues = flowValues;

  /* HTML 讀數：各流向強度（示意） */
  DM.flowReadout = function (state, drugs, filter) {
    const vals = flowValues(state, drugs);
    const KC = kindCol();
    const rows = DM.flows.filter(f => !filter || filter.includes(f.id)).map(f => {
      const v = vals[f.id];
      const col = v.changed ? DM.C.drug : (v.abnormal ? DM.C.path : KC[f.kind]);
      const pct = Math.min(100, v.v / 3.6 * 100), np = Math.min(100, v.norm / 3.6 * 100);
      return `<tr><td>${f.label}${v.changed ? ' <span class="mini drug">藥</span>' : v.abnormal ? ' <span class="mini path">!</span>' : ''}</td><td style="width:45%"><div style="position:relative;height:12px;background:var(--line);border-radius:3px"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;background:${col};border-radius:3px"></i><i title="正常" style="position:absolute;left:${np}%;top:-3px;bottom:-3px;width:2px;background:var(--ink)"></i></div></td></tr>`;
    }).join('');
    return `<div class="tbl"><table><thead><tr><th>流向（示意強度）</th><th>目前　｜黑線＝正常</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
})();
