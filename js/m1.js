/* Module 1 專用插畫（器官層次，不含細胞與分子細節）
   ─ organFig：七個器官在血糖水池中的分工（流入／流出／控制），寬版與手機直式兩種構圖
   ─ hormoneFig：胰島素與升糖素的直覺圖（誰分泌、作用在哪、水位往哪走）
   全部為本站原創 SVG，沿用 DM.art 的器官插畫與色彩語言。 */
window.DM = window.DM || {};
(function () {
  const C = DM.C, A = DM.art;
  let uid = 0;
  const ar = (p, x1, y1, x2, y2, col, mk, o) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${col}" stroke-width="${(o && o.w) || 3.2}" fill="none" stroke-linecap="round" ${o && o.dash ? `stroke-dasharray="${o.dash}"` : ''} marker-end="url(#${p}-${mk})" ${o && o.id ? `id="${o.id}"` : ''}/>`;
  const tx = (x, y, t, o) => `<text x="${x}" y="${y}" text-anchor="${(o && o.a) || 'middle'}" font-size="${(o && o.s) || 13}" ${o && o.w ? `font-weight="${o.w}"` : ''} fill="${(o && o.c) || 'var(--ink)'}" ${o && o.cls ? `class="${o.cls}"` : ''}>${t}</text>`;
  const roleCol = { '流入': C.glucose, '雙向': '#b07a12', '流出': C.normal, '控制': C.insulin };
  const NAME = { gut: '腸道', liver: '肝臟', kidney: '腎臟', muscle: '骨骼肌', brain: '大腦', fat: '脂肪組織', pancreas: '胰臟' };

  /* 血液水池：圓角容器＋水面＋葡萄糖分子 */
  function pool(p, x, y, w, h) {
    const lv = y + h * .38;
    const glc = [[.2, .62], [.38, .8], [.55, .58], [.72, .78], [.86, .6], [.3, .5]].map(g => A.glc(p, (x + w * g[0]).toFixed(0), (y + h * g[1]).toFixed(0), 1.15)).join('');
    return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fdf6e6" stroke="#c9a85a" stroke-width="2" filter="url(#${p}-sh)"/>
      <path d="M${x + 2},${lv} C${x + w * .25},${lv - 6} ${x + w * .5},${lv + 6} ${x + w * .75},${lv - 4} S${x + w - 2},${lv + 2} ${x + w - 2},${lv} V${y + h - 18} Q${x + w - 2},${y + h - 2} ${x + w - 18},${y + h - 2} H${x + 18} Q${x + 2},${y + h - 2} ${x + 2},${y + h - 18}Z" fill="${C.glucoseLight}" opacity=".45"/>
      ${glc}
      ${tx(x + w / 2, y + 22, '血液中的葡萄糖', { w: 700, s: 14 })}${tx(x + w / 2, y + 38, '（水池；水位＝血糖濃度）', { s: 11.5, c: 'var(--muted)' })}</g>`;
  }
  function organ(p, id, x, y, s, lab, sel) {
    const role = (DM.m1.organs.find(o => o.id === id) || {}).role;
    const col = roleCol[role] || C.normal;
    return `<g class="m1o${sel === id ? ' sel' : ''}" data-m1o="${id}" tabindex="0" role="button" aria-label="${NAME[id]}（${role}）" aria-pressed="${sel === id}">
      <rect class="hit" x="${x - 58}" y="${y - 50}" width="116" height="${lab[1] + 72}" rx="14" fill="transparent"/>
      ${sel === id ? `<rect x="${x - 58}" y="${y - 50}" width="116" height="${lab[1] + 72}" rx="14" fill="${col}" opacity=".1" stroke="${col}" stroke-width="2"/>` : ''}
      ${A.organ(p, id, x, y, s)}
      ${tx(x, y + lab[1], NAME[id], { w: 700, s: 13.5 })}
      <g transform="translate(${x},${y + lab[1] + 16})"><rect x="-21" y="-11" width="42" height="17" rx="8.5" fill="${col}"/>${tx(0, 2, role, { s: 11, c: '#fff', w: 700 })}</g></g>`;
  }

  /* 器官分工圖：L = 版面，sel = 目前選取的器官 */
  const LAYOUT = {
    wide: {
      W: 760, H: 440, pool: [290, 180, 180, 110],
      org: { gut: [110, 92, .62, 50], liver: [110, 236, .62, 50], kidney: [110, 372, .55, 44], brain: [650, 92, .62, 46], muscle: [650, 232, .5, 46], fat: [650, 372, .78, 44], pancreas: [380, 62, .62, 32] },
      heads: [[110, 26, '流入端', C.glucose], [650, 26, '流出端', C.normal]],
      arrows: [
        ['gut', 170, 112, 290, 196, 'a-glc', '吸收', 226, 140],
        ['liver', 178, 226, 290, 226, 'a-glc', '放糖', 234, 218],
        ['liver', 290, 250, 178, 250, 'a-glc', '儲存', 234, 266, '6 5'],
        ['kidney', 160, 356, 290, 276, 'a-glc', '回收・造糖', 236, 336],
        ['brain', 470, 196, 596, 112, 'a-glc', '持續用糖', 520, 136],
        ['muscle', 470, 232, 616, 232, 'a-glc', '吸收・儲存', 543, 224],
        ['fat', 470, 270, 610, 352, 'a-glc', '少量用糖', 552, 326]
      ],
      sig: [[362, 118, 362, 178, 'a-ins', C.insulin, '胰島素', 352, 'end'], [398, 118, 398, 178, 'a-gcg', C.glucagon, '升糖素', 408, 'start']]
    },
    narrow: {
      W: 380, H: 560, pool: [130, 220, 200, 104],
      org: { gut: [68, 86, .5, 46], liver: [190, 86, .5, 46], kidney: [312, 86, .46, 44], pancreas: [62, 272, .4, 30], brain: [68, 438, .5, 44], muscle: [190, 436, .42, 46], fat: [312, 438, .66, 44] },
      heads: [[190, 22, '流入端（上）→ 水池 → 流出端（下）', 'var(--muted)']],
      arrows: [
        ['gut', 90, 166, 160, 222, 'a-glc', '', 0, 0],
        ['liver', 184, 168, 200, 222, 'a-glc', '', 0, 0],
        ['liver', 232, 222, 216, 168, 'a-glc', '', 0, 0, '5 4'],
        ['kidney', 300, 166, 290, 222, 'a-glc', '', 0, 0],
        ['brain', 170, 324, 92, 384, 'a-glc', '', 0, 0],
        ['muscle', 228, 324, 206, 384, 'a-glc', '', 0, 0],
        ['fat', 300, 324, 304, 384, 'a-glc', '', 0, 0]
      ],
      sig: [[96, 262, 130, 254, 'a-ins', C.insulin, '', 0], [96, 286, 130, 292, 'a-gcg', C.glucagon, '', 0]]
    }
  };
  function organSvg(kind, sel) {
    const L = LAYOUT[kind], p = 'm1o' + kind + (uid++);
    const [px, py, pw, ph] = L.pool;
    const arrows = L.arrows.map((a, i) => {
      const on = !sel || sel === a[0];
      const id = `${p}-f${i}`;
      return `<g opacity="${on ? 1 : .22}">${ar(p, a[1], a[2], a[3], a[4], C.glucose, a[5], { w: 3.6, dash: a[9], id })}${a[6] ? tx(a[7], a[8], a[6], { s: 12, c: '#8a5f00', w: 700 }) : ''}${on && !a[9] ? A.particles(p, id, 2, 3.2) : ''}</g>`;
    }).join('');
    const sig = L.sig.map(s => `<g opacity="${!sel || sel === 'pancreas' ? 1 : .25}">${ar(p, s[0], s[1], s[2], s[3], s[5], s[4], { w: 2.6, dash: '7 5' })}${s[6] ? tx(s[7], (s[1] + s[3]) / 2 + 4, s[6], { s: 12, c: s[5], w: 700, a: s[8] }) : ''}</g>`).join('');
    const orgs = Object.keys(L.org).map(id => { const o = L.org[id]; return organ(p, id, o[0], o[1], o[2], [0, o[3]], sel); }).join('');
    const heads = L.heads.map(h => tx(h[0], h[1], h[2], { w: 700, s: 13, c: h[3] })).join('');
    return `<svg class="${kind === 'wide' ? 'o3w' : 'o3n'} m1org" viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="七個器官在血糖水池中的分工：腸道、肝臟、腎臟為流入端，大腦、肌肉、脂肪為流出端，胰臟分泌胰島素與升糖素控制流量">
      ${A.defs(p)}${heads}${pool(p, px, py, pw, ph)}${arrows}${sig}${orgs}
      ${kind === 'narrow' ? tx(62, 334, '胰島素／升糖素', { s: 10.5, c: 'var(--muted)' }) : ''}
    </svg>`;
  }
  DM.m1fig = {};
  DM.m1fig.organ = sel => organSvg('wide', sel) + organSvg('narrow', sel);

  /* 胰島素與升糖素：兩張並排的小圖（手機上自動上下排） */
  DM.m1fig.hormone = function (which) {
    const p = 'm1h' + which + (uid++);
    const W = 340, H = 300;
    const head = (t, col) => `<rect x="0" y="0" width="${W}" height="34" fill="${col}" opacity=".12"/>${tx(14, 23, t, { a: 'start', w: 700, s: 15, c: col })}`;
    const gauge = (x, y, up) => `<g transform="translate(${x},${y})"><rect x="-26" y="-34" width="52" height="68" rx="10" fill="#fdf6e6" stroke="#c9a85a" stroke-width="1.6"/>
      <rect x="-24" y="${up ? -12 : 10}" width="48" height="${up ? 44 : 22}" rx="6" fill="${C.glucoseLight}" opacity=".7"/>
      <path d="M0,${up ? 6 : -18} V${up ? -22 : 4}" stroke="${up ? C.path : C.normal}" stroke-width="4" marker-end="url(#${p}-a-${up ? 'path' : 'ink'})"/>
      ${tx(0, 52, up ? '血糖↑' : '血糖↓', { w: 700, s: 13, c: up ? C.path : C.normal })}</g>`;
    if (which === 'ins') {
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="胰島素：β 細胞分泌，讓肝臟停止放糖、讓肌肉與脂肪吸收與儲存葡萄糖，血糖下降">${A.defs(p)}
        ${head('胰島素：讓血糖下降', C.insulin)}
        ${tx(14, 56, '什麼時候多：餐後血糖上升時', { a: 'start', s: 12, c: 'var(--muted)' })}
        ${A.islet(p, 70, 104, .8)}${tx(70, 148, 'β 細胞', { w: 700, s: 13, c: C.insulin })}
        ${gauge(290, 96, false)}
        ${ar(p, 70, 156, 66, 196, C.insulin, 'a-ins', { w: 2.8 })}${ar(p, 96, 134, 166, 196, C.insulin, 'a-ins', { w: 2.8 })}${ar(p, 104, 120, 262, 200, C.insulin, 'a-ins', { w: 2.8 })}
        ${A.liver(p, 66, 228, .46)}${A.muscle(p, 172, 232, .36)}${A.fat(p, 272, 232, .62)}
        ${tx(66, 268, '肝臟', { w: 700 })}${tx(66, 285, '關流入：停止放糖', { s: 11.5, c: C.insulin })}
        ${tx(172, 268, '肌肉', { w: 700 })}${tx(172, 285, '開流出：吸收糖', { s: 11.5, c: C.insulin })}
        ${tx(272, 268, '脂肪', { w: 700 })}${tx(272, 285, '儲存、少放脂肪酸', { s: 11.5, c: C.insulin })}
      </svg>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="升糖素：α 細胞分泌，讓肝臟放出儲存的糖並製造新的糖，血糖上升">${A.defs(p)}
      ${head('升糖素：讓血糖上升', C.glucagon)}
      ${tx(14, 56, '什麼時候多：空腹、血糖偏低時', { a: 'start', s: 12, c: 'var(--muted)' })}
      ${A.islet(p, 70, 104, .8)}${tx(70, 148, 'α 細胞', { w: 700, s: 13, c: C.glucagon })}
      ${gauge(290, 96, true)}
      ${ar(p, 92, 140, 132, 186, C.glucagon, 'a-gcg', { w: 3 })}
      ${A.liver(p, 160, 224, .62)}
      <path id="${p}-out" d="M206,214 C228,186 244,140 258,112" stroke="${C.glucose}" stroke-width="3.4" fill="none" marker-end="url(#${p}-a-glc)"/>
      ${A.particles(p, p + '-out', 3, 2.6)}
      ${tx(160, 274, '肝臟', { w: 700 })}${tx(160, 291, '開流入：放出存糖、製造新糖', { s: 11.5, c: C.glucagon })}
      ${tx(300, 236, '肌肉、脂肪', { s: 11, c: 'var(--muted)' })}${tx(300, 251, '幾乎不受影響', { s: 11, c: 'var(--muted)' })}
    </svg>`;
  };
})();
