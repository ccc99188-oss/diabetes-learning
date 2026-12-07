/* 人體血糖流向圖（SVG 字串產生器）
   state：nf 正常空腹｜pf 正常餐後｜df 糖尿病空腹｜dp 糖尿病餐後
   drugs：要疊加的藥物 id 陣列（只在 df/dp 有意義） */
(function () {
  const N = {
    brain: { x: 210, y: 64, r: 40 },
    liver: { x: 118, y: 198, r: 48 },
    beta: { x: 290, y: 212, r: 21 },
    alpha: { x: 340, y: 212, r: 17 },
    hub: { x: 210, y: 300, r: 42 },
    fat: { x: 100, y: 366, r: 38 },
    kidney: { x: 330, y: 330, r: 30 },
    gut: { x: 210, y: 438, r: 46 },
    muscle: { x: 272, y: 532, r: 40 },
    out: { x: 372, y: 440, r: 10 }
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
    const x1 = a.x + ux * (a.r + 4), y1 = a.y + uy * (a.r + 4);
    const x2 = b.x - ux * (b.r + 8), y2 = b.y - uy * (b.r + 8);
    const mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  const bends = { hgp: 14, meal: 0, reab: -14, urine: 10, mus: 12, brn: 0, fatu: -12, ins: -30, ins2: 40, gcg: -46, inc: -60, inc2: 120, ffa1: 18, ffa2: 40 };

  function organShape(o, n) {
    const c = o.color;
    switch (o.id) {
      case 'brain': return `<ellipse class="shape" cx="${n.x}" cy="${n.y}" rx="44" ry="31" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="2"/><path d="M${n.x - 30},${n.y - 4} q10,-14 20,0 t20,0 t20,0 M${n.x - 26},${n.y + 12} q10,-10 20,0 t20,0 t14,0" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="1.6"/>`;
      case 'liver': return `<path class="shape" d="M${n.x - 58},${n.y - 10} q10,-34 70,-30 q44,4 44,20 q-6,30 -60,46 q-46,10 -54,-36z" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="2"/>`;
      case 'beta': case 'alpha': return `<circle class="shape" cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="2"/>`;
      case 'fat': return `<g class="shape" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="2">${[[-18, -10], [8, -14], [-6, 10], [20, 8], [-26, 12]].map(p => `<circle cx="${n.x + p[0]}" cy="${n.y + p[1]}" r="14"/>`).join('')}</g>`;
      case 'kidney': return `<path class="shape" d="M${n.x + 6},${n.y - 30} q-34,-2 -32,30 q2,32 32,30 q10,-2 8,-14 q-12,-16 0,-32 q4,-12 -8,-14z" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="2"/>`;
      case 'gut': return `<g class="shape"><rect x="${n.x - 58}" y="${n.y - 36}" width="116" height="72" rx="30" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="2"/><path d="M${n.x - 40},${n.y - 14} h70 q10,0 10,10 t-10,10 h-60 q-10,0 -10,10 t10,10 h60" fill="none" stroke="${c}" stroke-opacity=".7" stroke-width="2"/></g>`;
      case 'muscle': return `<g class="shape"><ellipse cx="${n.x}" cy="${n.y}" rx="28" ry="46" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="2"/><path d="M${n.x - 12},${n.y - 36} v72 M${n.x},${n.y - 42} v84 M${n.x + 12},${n.y - 36} v72" stroke="${c}" stroke-opacity=".45" stroke-width="1.4"/></g>`;
    }
    return '';
  }

  const labelPos = {
    brain: [0, -42, '大腦'], liver: [-6, -42, '肝臟'], beta: [-4, 40, 'β 細胞'], alpha: [16, 36, 'α'],
    fat: [0, 46, '脂肪'], kidney: [24, -36, '腎臟'], gut: [0, 56, '腸道'], muscle: [56, 4, '骨骼肌']
  };

  DM.bodyMap = function (opt) {
    opt = opt || {};
    const state = opt.state || 'pf';
    const drugs = opt.drugs || [];
    const vals = flowValues(state, drugs);
    const bad = opt.bad || [];
    const sel = opt.sel || null;
    const pid = opt.id || 'bm';
    const isDM = state === 'df' || state === 'dp';
    const colorFor = (f, val) => val.changed ? 'var(--drug)' : (val.abnormal ? 'var(--path)' : DM.flowKinds[f.kind].color);
    const markers = ['glucose', 'insulin', 'glucagon', 'incretin', 'ffa', 'urine'].map(k =>
      `<marker id="${pid}-m-${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${DM.flowKinds[k].color}"/></marker>`).join('') +
      `<marker id="${pid}-m-path" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--path)"/></marker>` +
      `<marker id="${pid}-m-drug" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--drug)"/></marker>`;

    const body = `<g fill="var(--panel)" stroke="var(--line)" stroke-width="2">
      <circle cx="210" cy="64" r="56"/>
      <path d="M186,116 h48 v14 q70,4 102,26 q22,18 24,60 l8,170 q2,18 -14,18 q-14,0 -16,-18 l-12,-150 q-4,140 -6,184 q-2,20 -10,30 l-6,130 h-56 l-6,-150 h-8 l-6,150 h-56 l-6,-130 q-8,-10 -10,-30 q-2,-44 -6,-184 l-12,150 q-2,18 -16,18 q-16,0 -14,-18 l8,-170 q2,-42 24,-60 q32,-22 102,-26z"/>
    </g>
    <ellipse cx="315" cy="212" rx="64" ry="30" fill="none" stroke="#c48a1c" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text class="sub" x="315" y="176" text-anchor="middle">胰臟（胰島）</text>`;

    const flows = DM.flows.map(f => {
      const val = vals[f.id];
      if (val.v < 0.05) return '';
      const a = N[f.from], b = N[f.to];
      const col = colorFor(f, val);
      const mk = val.changed ? 'drug' : (val.abnormal ? 'path' : f.kind);
      const w = (1.4 + val.v * 2.4).toFixed(1);
      const dash = f.kind === 'glucose' || f.kind === 'urine' ? '' : ' stroke-dasharray="7 5"';
      return `<path class="flow${opt.anim === false || f.kind !== 'glucose' ? '' : ' anim'}" d="${edge(a, b, bends[f.id] || 0)}" stroke="${col}" stroke-width="${w}"${f.kind === 'glucose' ? '' : dash} marker-end="url(#${pid}-m-${mk})" opacity=".9"><title>${f.label}</title></path>`;
    }).join('');

    const organs = DM.organs.map(o => {
      const n = N[o.id];
      const lp = labelPos[o.id];
      const cls = 'org' + (bad.includes(o.id) ? ' bad' : '') + (sel === o.id ? ' sel' : '');
      return `<g class="${cls}" data-organ="${o.id}" tabindex="0" role="button" aria-label="${o.name}">${organShape(o, n)}${bad.includes(o.id) ? `<circle class="ring" cx="${n.x}" cy="${n.y}" r="${n.r + 12}"/>` : ''}<text class="lbl" x="${n.x + lp[0]}" y="${n.y + lp[1]}" text-anchor="middle" fill="${o.color}">${lp[2]}</text></g>`;
    }).join('');

    const hubTxt = isDM ? (drugs.length ? '血糖（用藥後）' : '血糖偏高') : '血糖';
    const hubCol = isDM && !drugs.length ? 'var(--path)' : (drugs.length ? 'var(--drug)' : 'var(--teal)');
    const hub = `<g><circle cx="${N.hub.x}" cy="${N.hub.y}" r="${N.hub.r}" fill="var(--bg)" stroke="${hubCol}" stroke-width="3"/><circle cx="${N.hub.x}" cy="${N.hub.y}" r="${N.hub.r - 8}" fill="${hubCol}" fill-opacity=".12"/><text x="${N.hub.x}" y="${N.hub.y - 4}" text-anchor="middle" style="font-size:13px;font-weight:700" fill="${hubCol}">血液</text><text x="${N.hub.x}" y="${N.hub.y + 14}" text-anchor="middle" style="font-size:12px" fill="${hubCol}">${hubTxt}</text></g>`;
    const out = vals.urine.v > 0.05 ? `<text class="sub" x="${N.out.x}" y="${N.out.y + 22}" text-anchor="middle">尿</text>` : '';
    return `<svg class="bm" viewBox="0 0 420 600" role="img" aria-label="人體血糖流向示意圖"><defs>${markers}</defs>${body}${flows}${hub}${organs}${out}</svg>`;
  };

  DM.flowValues = flowValues;

  /* HTML 讀數：各流向強度（示意） */
  DM.flowReadout = function (state, drugs, filter) {
    const vals = flowValues(state, drugs);
    const rows = DM.flows.filter(f => !filter || filter.includes(f.id)).map(f => {
      const v = vals[f.id];
      const col = v.changed ? 'var(--drug)' : (v.abnormal ? 'var(--path)' : DM.flowKinds[f.kind].color);
      const pct = Math.min(100, v.v / 3.6 * 100), np = Math.min(100, v.norm / 3.6 * 100);
      return `<tr><td>${f.label}</td><td style="width:45%"><div style="position:relative;height:12px;background:var(--line);border-radius:3px"><i style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;background:${col};border-radius:3px"></i><i title="正常值" style="position:absolute;top:-3px;bottom:-3px;left:calc(${np}% - 1px);width:2px;background:var(--ink)"></i></div></td></tr>`;
    }).join('');
    return `<div class="tbl"><table><thead><tr><th>流向（示意強度）</th><th>目前　｜黑線＝正常</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
})();
