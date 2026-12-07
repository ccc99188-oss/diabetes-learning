/* 血糖動態水池模擬器：定性教學模型
   水位 L 為無單位示意值（不是 mg/dL）；流量為示意單位。
   公式是為了呈現「方向與因果」而設計的簡化模型，不是生理定量模型，不能預測個人血糖或藥物療效。 */
window.DM = window.DM || {};
(function () {
  /* 可調參數（0–3） */
  DM.poolParams = [
    { id: 'gut', name: '腸道葡萄糖吸收', grp: 'in', organ: 'gut' },
    { id: 'liver', name: '肝臟葡萄糖生成（基礎驅動）', grp: 'in', organ: 'liver' },
    { id: 'kgng', name: '腎臟葡萄糖生成', grp: 'in', organ: 'kidney' },
    { id: 'brain', name: '大腦葡萄糖利用', grp: 'out', organ: 'brain' },
    { id: 'muscle', name: '肌肉葡萄糖攝取能力', grp: 'out', organ: 'muscle' },
    { id: 'fat', name: '脂肪組織葡萄糖攝取能力', grp: 'out', organ: 'fat' },
    { id: 'store', name: '肝臟葡萄糖儲存能力', grp: 'out', organ: 'liver' },
    { id: 'reab', name: '腎臟葡萄糖再吸收能力（決定腎閾值）', grp: 'out', organ: 'kidney' },
    { id: 'beta', name: '胰島素分泌能力（β 細胞）', grp: 'ctl', organ: 'beta' },
    { id: 'sens', name: '胰島素作用（組織敏感度）', grp: 'ctl', organ: 'muscle' },
    { id: 'gcg', name: '升糖素相關作用', grp: 'ctl', organ: 'alpha' },
    { id: 'inc', name: '腸泌素作用', grp: 'ctl', organ: 'gut' }
  ];
  const N = { gut: 1, liver: 1.5, kgng: 0.4, brain: 1, muscle: 1, fat: 1, store: 1, reab: 1.8, beta: 1, sens: 1, gcg: 1, inc: 1 };
  DM.poolNormal = N;
  const MEAL = 2.4;

  /* 情境：meal＝是否進食中；note 說明這個情境教什麼 */
  DM.poolScenarios = [
    { id: 'nf', name: '正常空腹', meal: false, p: {}, note: '流入只剩肝臟與腎臟產糖，剛好等於大腦與其他組織的用量。胰島素低、升糖素相對高。' },
    { id: 'pf', name: '正常餐後', meal: true, p: {}, note: '腸道流入大增 → 血糖上升 → 胰島素（加上腸泌素）上升：肝臟停止產糖，肌肉與肝臟大量攝取。水位只升一點就重新平衡。' },
    { id: 'ex', name: '運動時', meal: false, p: { muscle: 2.6, beta: 0.6, gcg: 1.7, liver: 1.9 }, note: '肌肉收縮不靠胰島素就大量攝取；同時胰島素分泌下降、升糖素與兒茶酚胺上升，肝臟產糖增加來補。流量都變大，水位卻大致不變。' },
    { id: 'ir', name: '胰島素阻抗（代償期）', meal: false, p: { sens: 0.5, beta: 1.9, liver: 1.6 }, note: '組織對胰島素反應變差，但 β 細胞多分泌來代償：水位只略升，代價是長期高胰島素。可試著把「胰島素分泌能力」調回 1，看看失去代償會怎樣。' },
    { id: 'bd', name: 'β 細胞功能下降', meal: false, p: { beta: 0.45 }, note: '控制訊號不足：肝臟產糖抑制不夠、組織攝取變少。開啟「進食中」可看到餐後水位上升特別明顯。' },
    { id: 't2', name: '第二型糖尿病', meal: false, p: { sens: 0.5, beta: 0.6, gcg: 1.5, liver: 2.0, kgng: 0.55, reab: 2.2, inc: 0.5 }, note: '多個缺陷同時存在：阻抗、β 細胞不足、升糖素過多、腎臟回收增加、腸泌素效應下降。水位在較高的位置重新平衡。' },
    { id: 'st', name: '類固醇誘發高血糖', meal: false, p: { liver: 2.2, sens: 0.55, beta: 0.8 }, note: '類固醇作用期間：肝臟糖質新生增加（流入↑）、周邊胰島素阻抗（流出↓）、β 細胞分泌受抑制（控制↓）。[[hwang14]]' }
  ];

  /* 藥物在模型中的作用：只表達「方向」，大小為示意 */
  DM.poolDrugs = {
    metformin: { where: '流入端：肝臟產糖', how: '減少流入', note: '降低肝臟葡萄糖生成（主要）{D}；對周邊敏感度的作用較小 {I}。', mod: p => { p.liver *= 0.66; p.sens *= 1.05; }, fixes: ['liver'] },
    sglt2i: { where: '流出端：尿糖（腎臟回收裝置）', how: '增加流出', note: '降低腎閾值、增加尿糖 {D}；代償性升糖素與肝臟產糖上升 {I}[[merovci14]]。', mod: p => { p.reab *= 0.3; p.gcg *= 1.08; p.liver *= 1.03; }, fixes: ['reab'] },
    glp1ra: { where: '控制系統：胰島素↑、升糖素↓；流入端：胃排空變慢', how: '補強控制訊號＋延緩流入', note: '葡萄糖依賴性放大胰島素分泌、抑制升糖素 {D}；延緩胃排空 {D}；減重後的敏感度改善未放進模型。', mod: (p, x) => { x.pharmInc += 1.2; x.gcgSupp += 0.3; p.gut *= 0.85; }, fixes: ['inc', 'gcg', 'beta'] },
    tirzepatide: { where: '控制系統（GIP＋GLP-1）；流入端：胃排空', how: '補強控制訊號＋延緩流入', note: '同 GLP-1 RA，並有 GIP 促效 {D}；模型中稍強，不代表精確的療效比較。', mod: (p, x) => { x.pharmInc += 1.6; x.gcgSupp += 0.35; p.gut *= 0.82; p.sens *= 1.08; }, fixes: ['inc', 'gcg', 'beta'] },
    dpp4i: { where: '控制系統：延長自己的腸泌素', how: '補強控制訊號（溫和）', note: '只在進食分泌腸泌素時才有作用；幅度小於 GLP-1 RA {D}。', mod: (p, x) => { x.endoInc *= 1.8; x.gcgSupp += 0.12; }, fixes: ['inc', 'gcg'] },
    su: { where: '控制系統：直接促進胰島素分泌', how: '增加胰島素（不受血糖限制）', note: '關閉 K-ATP，不論水位高低都促進分泌 {D}；需要殘存 β 細胞功能。試著在「正常空腹」加上 SU，觀察低血糖。', mod: (p, x) => { x.suSec += 0.7; }, fixes: ['beta'] },
    glinide: { where: '控制系統：餐時促進胰島素分泌', how: '增加胰島素（短效、隨餐）', note: '作用點同 SU，但短效、隨餐服用；模型中只在進食中作用 {D}。', mod: (p, x) => { x.glinSec += 0.5; }, fixes: ['beta'] },
    tzd: { where: '控制系統：提高組織對胰島素的反應', how: '讓同樣的胰島素更有效', note: 'PPAR-γ 活化，主要經脂肪組織提高肝、肌胰島素敏感度 {D}{I}。', mod: p => { p.sens *= 1.45; }, fixes: ['sens'] },
    agi: { where: '流入端：腸道碳水化合物分解', how: '延緩流入', note: '延緩雙醣與多醣分解，把餐後流入「攤平」{D}；只在進食時有作用。', mod: p => { p.gut *= 0.7; }, fixes: [] },
    insulin: { where: '控制系統：直接補充胰島素（基礎）', how: '外加胰島素（不受回饋控制）', note: '不需要 β 細胞，也不會因水位下降而自動減少 {D}；過量時低血糖。', mod: (p, x) => { x.exoIns += 0.8; }, fixes: ['beta'] }
  };

  /* 依目前水位計算各流量 */
  function flows(L, p, x, meal) {
    const g = Math.max(0, L - 0.55);
    const endo = meal ? p.inc * x.endoInc * 0.9 : 0;
    const amp = 1 + endo + x.pharmInc;
    let insSec = p.beta * (0.1 + 1.3 * g * amp) + x.suSec * Math.min(1, p.beta) + (meal ? x.glinSec * Math.min(1, p.beta) : 0);
    const insEff = (insSec + x.exoIns) * p.sens;
    const gsupp = Math.min(0.8, x.gcgSupp * Math.min(1, g * 1.5));
    const gcgEff = p.gcg * Math.max(0.2, 1 - 0.45 * g) / (1 + 0.5 * (insSec + x.exoIns)) * (1 - gsupp);
    const gut = meal ? MEAL * p.gut : 0;
    const liverOut = p.liver * (0.3 + 0.9 * gcgEff) / (1 + 1.3 * insEff);
    const kid = p.kgng / (1 + 0.6 * insEff);
    const brain = p.brain * Math.min(1, L / 0.45);
    const muscle = p.muscle * (0.18 + insEff) * L * 0.45;
    const fat = p.fat * (0.04 + insEff) * L * 0.12;
    const store = p.store * insEff * L * 0.35;
    const T = 0.55 + 0.68 * p.reab;
    const urine = 2.2 * Math.max(0, L - T);
    return { gut, liverOut, kid, brain, muscle, fat, store, urine, T, insSec: insSec + x.exoIns, insEff, gcgEff, amp, in: gut + liverOut + kid, out: brain + muscle + fat + store + urine };
  }

  function effective(st) {
    const p = Object.assign({}, N, st.base);
    const x = { pharmInc: 0, gcgSupp: 0, endoInc: 1, suSec: 0, glinSec: 0, exoIns: 0 };
    st.drugs.forEach(id => { const d = DM.poolDrugs[id]; if (d) d.mod(p, x); });
    return { p, x };
  }
  DM.poolEffective = effective;

  /* 由水位 L0 開始積分，回傳軌跡 */
  DM.poolRun = function (st, L0, steps) {
    const { p, x } = effective(st);
    const tr = [];
    let L = L0;
    for (let i = 0; i < (steps || 240); i++) {
      const f = flows(L, p, x, st.meal);
      tr.push({ L, f });
      L = Math.max(0.15, L + (f.in - f.out) * 0.06);
    }
    return tr;
  };
  DM.poolEquilibrium = function (st) {
    const tr = DM.poolRun(st, 1, 900);
    return tr[tr.length - 1];
  };

  /* 仍存在的病理問題：與正常值比較 */
  DM.poolDefects = function (st) {
    const b = Object.assign({}, N, st.base);
    const list = [];
    const fixed = new Set();
    st.drugs.forEach(id => (DM.poolDrugs[id] ? DM.poolDrugs[id].fixes : []).forEach(k => fixed.add(k)));
    if (b.sens < 0.8) list.push(['sens', '胰島素阻抗（組織反應不足）']);
    if (b.beta < 0.8) list.push(['beta', 'β 細胞胰島素分泌不足']);
    if (b.gcg > 1.2) list.push(['gcg', '升糖素過多']);
    if (b.liver > 1.65) list.push(['liver', '肝臟產糖驅動過強']);
    if (b.kgng > 0.48) list.push(['kgng', '腎臟產糖增加']);
    if (b.reab > 2.0) list.push(['reab', '腎臟回收能力上調']);
    if (b.inc < 0.8) list.push(['inc', '腸泌素效應下降']);
    if (b.muscle < 0.7) list.push(['muscle', '肌肉攝取容量下降（如肌少症）']);
    return list.map(([k, t]) => ({ k, t, fixed: fixed.has(k) || (k === 'sens' && fixed.has('sens')) }));
  };

  /* ---------- SVG：血糖動態平衡系統圖（醫學插畫版） ----------
     中央＝循環血液（血管環＋血糖量尺），左＝流入器官，右＝流出器官，上＝胰島；
     閥門＝受荷爾蒙調控的環節（青綠＝胰島素、紫＝升糖素、灰＝不受胰島素調控、藍＝腎臟回收）。 */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LMAX = 3;
  const G = { y0: 200, h: 118 };
  const gy = v => G.y0 + G.h - Math.min(v, LMAX) / LMAX * G.h;
  const PIPES = {
    gut: { d: 'M138,135 C205,135 228,192 272,214', side: 'in' },
    liverOut: { d: 'M140,262 L264,262', side: 'in' },
    kid: { d: 'M124,384 C205,384 228,330 274,316', side: 'in' },
    brain: { d: 'M424,198 C470,150 520,100 588,100', side: 'out' },
    muscle: { d: 'M450,236 C500,210 540,195 600,195', side: 'out' },
    fat: { d: 'M456,280 C510,286 545,292 598,292', side: 'out' },
    store: { d: 'M440,322 C495,352 540,372 606,372', side: 'out' },
    urine: { d: 'M398,354 C445,412 520,440 610,440', side: 'out' }
  };
  const wOf = v => (2 + Math.min(v, 3.5) * 4.2).toFixed(1);
  const levelName = L => L < 0.55 ? ['低', '#c47f00'] : L < 1.25 ? ['正常範圍', '#2d7f86'] : L < 1.5 ? ['偏高', '#b0841a'] : ['高', '#d4503f'];
  function valve(x, y, col, kind, k, tip) {
    const sym = kind === 'inh' ? `<path d="M${x - 4},${y - 3.5} H${x + 4} M${x},${y - 3.5} V${y + 4}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>` : kind === 'none' ? `<path d="M${x - 3.5},${y} H${x + 3.5}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>` : `<path d="M${x - 3},${y - 4} L${x + 3.5},${y} L${x - 3},${y + 4}" stroke="${col}" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`;
    return `<g class="valve" data-info="${esc(tip)}"><title>${esc(tip)}</title><circle cx="${x}" cy="${y}" r="10" fill="var(--bg)" stroke="${col}" stroke-width="2.4"/><circle class="vfill" data-vk="${k}" cx="${x}" cy="${y}" r="8" fill="${col}" opacity=".15"/>${sym}</g>`;
  }

  /* 病理（珊瑚色「!」）與藥物作用點（靛藍「藥」）標記位置 */
  const SITE = { gut: [118, 104], liver: [126, 232], kgng: [112, 352], islet: [420, 40], muscle: [666, 168], fat: [676, 264], store: [676, 350], reab: [586, 420] };
  const DEF_SITE = { sens: ['muscle', 'fat'], beta: ['islet'], gcg: ['islet'], inc: ['islet'], liver: ['liver'], kgng: ['kgng'], reab: ['reab'], muscle: ['muscle'] };
  const DRUG_SITE = { metformin: ['liver'], sglt2i: ['reab'], glp1ra: ['islet', 'gut'], tirzepatide: ['islet', 'gut'], dpp4i: ['islet'], su: ['islet'], glinide: ['islet'], insulin: ['islet'], tzd: ['muscle', 'fat'], agi: ['gut'] };
  function poolMarks(st) {
    if (!st) return '';
    const def = {}, drg = {};
    DM.poolDefects(st).forEach(d => (DEF_SITE[d.k] || []).forEach(s => { (def[s] = def[s] || []).push(d); }));
    st.drugs.forEach(id => (DRUG_SITE[id] || []).forEach(s => { (drg[s] = drg[s] || []).push((DM.drugById && DM.drugById[id] && DM.drugById[id].abbr) || id); }));
    let o = '';
    Object.keys(SITE).forEach(k => {
      const [x, y] = SITE[k];
      if (def[k]) {
        const allFixed = def[k].every(d => d.fixed);
        const tip = '病理環節：' + def[k].map(d => d.t + (d.fixed ? '（已有藥物介入）' : '')).join('；');
        o += `<g class="mk mk-path" data-info="${esc(tip)}"><title>${esc(tip)}</title><circle cx="${x}" cy="${y}" r="8.5" fill="${allFixed ? 'var(--bg)' : 'var(--path)'}" stroke="var(--path)" stroke-width="2" ${allFixed ? 'stroke-dasharray="3 2"' : ''}/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${allFixed ? 'var(--path)' : '#fff'}">!</text></g>`;
      }
      if (drg[k]) {
        const dx = def[k] ? x + 22 : x, tip = '藥物作用點：' + drg[k].join('、');
        o += `<g class="mk mk-drug" data-info="${esc(tip)}"><title>${esc(tip)}</title><rect x="${dx - 10}" y="${y - 9}" width="20" height="18" rx="5" fill="var(--drug)"/><text x="${dx}" y="${y + 4.5}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">藥</text></g>`;
      }
    });
    return `<g class="marks">${o}</g>`;
  }
  DM.poolSvg = function (L, f, opt) {
    opt = opt || {};
    const p = 'pl' + (opt.id || 'x');
    const A = DM.art, C = DM.C;
    const pfin = opt.final || f;
    const pipe = (k, v) => {
      const P = PIPES[k];
      const n = Math.min(6, Math.round(pfin[k] * 1.6));
      const dur = Math.max(1.6, 4.2 - pfin[k] * 0.9);
      return `<g class="pipe"><path d="${P.d}" stroke="#f3e6c4" stroke-width="${(+wOf(3.5) + 4).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".55"/>
        <path id="${p}-p-${k}" data-k="${k}" class="pw" d="${P.d}" stroke="${C.glucose}" stroke-width="${wOf(v)}" fill="none" stroke-linecap="round" marker-end="url(#${p}-a-glc)" opacity="${v > 0.02 ? .9 : .15}"/>
        ${v > 0.02 || pfin[k] > 0.02 ? A.particles(p, `${p}-p-${k}`, n, dur) : ''}</g>`;
    };
    const lab = (x, y, t, sub, anchor) => `<text class="pl" x="${x}" y="${y}" text-anchor="${anchor || 'middle'}">${t}</text>${sub ? `<text class="ps" x="${x}" y="${y + 14}" text-anchor="${anchor || 'middle'}">${sub}</text>` : ''}`;
    const [ln, lc] = levelName(L);
    const bar = (y, t, k, v, col) => `<g><text class="ps" x="440" y="${y + 9}">${t}</text><rect x="506" y="${y}" width="90" height="10" rx="5" fill="var(--line)"/><rect data-bk="${k}" x="506" y="${y}" width="${Math.min(90, v * 36).toFixed(1)}" height="10" rx="5" fill="${col}"/></g>`;
    const ringPath = `M360,${265 - 80} a80,80 0 1,1 -0.1,0`;
    return `<svg class="poolsvg art" viewBox="0 0 720 548" role="img" aria-label="血糖動態平衡系統圖：水位 ${ln}（示意）">${A.defs(p)}
      <g class="panc">${A.pancreas(p, 296, 64, .46)}${A.islet(p, 382, 56, .68)}<path d="M330,62 L360,52" stroke="#c9b48a" stroke-dasharray="3 3"/>${lab(382, 104, '胰島', 'β 細胞：胰島素｜α 細胞：升糖素')}</g>
      ${bar(26, '胰島素作用', 'ins', f.insEff, C.insulin)}${bar(46, '升糖素作用', 'gcg', f.gcgEff * 1.6, C.glucagon)}${bar(66, '腸泌素放大', 'inc', (f.amp - 1) * 1.4, C.incretin)}
      <text class="ph" x="88" y="70" text-anchor="middle">流入</text><text class="ph" x="668" y="40" text-anchor="middle">流出</text>
      ${A.gut(p, 84, 136, .56)}${lab(84, 172, '小腸吸收', '只在進食時')}
      ${A.liver(p, 84, 262, .56)}${lab(84, 300, '肝臟產糖', '肝醣分解＋糖質新生')}
      ${A.kidney(p, 84, 380, .5, { ureter: false })}${lab(84, 418, '腎臟產糖', '糖質新生')}
      ${A.brain(p, 640, 98, .5)}${lab(640, 136, '大腦', '不靠胰島素')}
      ${A.muscle(p, 640, 194, .44)}${lab(640, 240, '骨骼肌', '')}
      ${A.fat(p, 640, 290, .6)}${lab(640, 324, '脂肪', '')}
      ${A.liver(p, 642, 372, .34, { glycogen: true })}${lab(642, 398, '肝臟儲存', '肝醣')}
      ${A.bladder(p, 640, 440, .7)}${lab(640, 468, '尿糖', '超過腎閾值')}
      ${Object.keys(PIPES).map(k => pipe(k, f[k])).join('')}
      <g class="vessel"><circle cx="360" cy="265" r="98" fill="url(#${p}-vessel)" stroke="#c9534a" stroke-width="5" filter="url(#${p}-sh)"/><circle cx="360" cy="265" r="80" fill="none" stroke="#efb8b0" stroke-width="12" opacity=".55"/>
        <path id="${p}-ring" d="${ringPath}" fill="none"/>${A.particles(p, p + '-ring', Math.max(2, Math.min(9, Math.round(L * 3))), 7)}
        <text class="hubt" x="360" y="156" text-anchor="middle">循環血液</text>
        <rect x="343" y="${G.y0}" width="34" height="${G.h}" rx="17" fill="var(--bg)" stroke="#9aa9b6" stroke-width="1.5"/>
        <clipPath id="${p}-gclip"><rect x="343" y="${G.y0}" width="34" height="${G.h}" rx="17"/></clipPath>
        <rect class="glev" clip-path="url(#${p}-gclip)" x="343" y="${gy(L).toFixed(1)}" width="34" height="${(G.y0 + G.h - gy(L)).toFixed(1)}" fill="url(#${p}-glc)" opacity=".85"/>
        ${[[0, .55, '#c47f00'], [.55, 1.25, C.normal], [1.25, 1.5, '#c9a227'], [1.5, LMAX, C.path]].map(z => `<rect x="335" y="${gy(z[1]).toFixed(1)}" width="5" height="${(gy(z[0]) - gy(z[1])).toFixed(1)}" fill="${z[2]}"/>`).join('')}
        <path class="thr" d="M340,${gy(f.T).toFixed(1)} h44" stroke="${C.normal}" stroke-dasharray="4 3" stroke-width="1.6"/><text class="ps thrt" x="388" y="${(gy(f.T) + 4).toFixed(1)}">腎閾值</text>
        <text class="lvt" x="360" y="335" text-anchor="middle" fill="${lc}">${ln}</text></g>
      ${valve(178, 262, C.insulin, 'inh', 'insH', '胰島素抑制肝臟產糖（T 形＝抑制）')}${valve(208, 262, C.glucagon, 'act', 'gcgH', '升糖素促進肝臟產糖（箭頭＝活化）')}
      ${valve(166, 384, C.insulin, 'inh', 'insK', '胰島素抑制腎臟產糖')}
      ${valve(560, 100, '#8796a5', 'none', 'none', '大腦用糖幾乎不受胰島素調控')}
      ${valve(562, 195, C.insulin, 'act', 'insM', '胰島素使肌肉 GLUT4 移位、攝取增加（運動可不靠胰島素）')}
      ${valve(562, 292, C.insulin, 'act', 'insF', '胰島素促進脂肪攝取葡萄糖')}
      ${valve(562, 372, C.insulin, 'act', 'insS', '胰島素促進肝臟攝取並合成肝醣')}
      ${valve(562, 440, '#3f6e9e', 'act', 'urine', '腎臟回收（SGLT2）決定腎閾值；超過才有尿糖')}
      <g class="lgd" transform="translate(12,496)"><circle cx="6" cy="0" r="4" fill="${C.glucose}"/><text class="ps" x="14" y="4">葡萄糖（粒子＝流向）</text>
        <path d="M150,0 h22" stroke="${C.glucose}" stroke-width="5" stroke-linecap="round"/><text class="ps" x="178" y="4">管線越粗＝流量越大</text>
        ${valve(310, 0, C.insulin, 'act', 'lg', '圖例：箭頭＝促進')}<text class="ps" x="324" y="4">箭頭＝促進</text>
        ${valve(404, 0, C.insulin, 'inh', 'lg', '圖例：T 形＝抑制')}<text class="ps" x="418" y="4">T 形＝抑制</text>
        ${valve(498, 0, '#8796a5', 'none', 'lg', '圖例：不受胰島素調控')}<text class="ps" x="512" y="4">不受胰島素調控</text>
        <rect x="610" y="-5" width="10" height="10" rx="2" fill="${C.insulin}"/><text class="ps" x="624" y="4">胰島素</text>
        <rect x="610" y="9" width="10" height="10" rx="2" fill="${C.glucagon}"/><text class="ps" x="624" y="18">升糖素</text></g>
      ${opt.st ? poolMarks(opt.st) : ''}
      <g class="lgd" transform="translate(12,518)"><circle cx="6" cy="0" r="7" fill="var(--path)"/><text x="6" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">!</text><text class="ps" x="18" y="4">病理環節（虛線＝已有藥物介入）</text>
        <rect x="226" y="-8" width="16" height="16" rx="4" fill="var(--drug)"/><text x="234" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">藥</text><text class="ps" x="248" y="4">藥物作用點</text></g>
      <text class="ps" x="12" y="542">示意圖：管線粗細與粒子數代表概念上的相對流量，不是測量值；器官大小非實際比例。</text>
    </svg>`;
  };
  /* 動畫期間只更新會變的屬性，粒子動畫不中斷 */
  DM.poolUpdate = function (svg, L, f) {
    if (!svg) return;
    svg.querySelectorAll('.pw').forEach(el => { const v = f[el.dataset.k]; el.setAttribute('stroke-width', wOf(v)); el.setAttribute('opacity', v > 0.02 ? .9 : .15); });
    const set = (k, v) => { const el = svg.querySelector(`[data-bk="${k}"]`); if (el) el.setAttribute('width', Math.min(90, v * 36).toFixed(1)); };
    set('ins', f.insEff); set('gcg', f.gcgEff * 1.6); set('inc', (f.amp - 1) * 1.4);
    const vf = { insH: f.insEff, insK: f.insEff, insM: f.insEff, insF: f.insEff, insS: f.insEff, gcgH: f.gcgEff * 1.6, urine: f.urine > 0.02 ? 1.5 : 0.3, none: 0.4 };
    svg.querySelectorAll('.vfill').forEach(el => vf[el.dataset.vk] != null && el.setAttribute('opacity', (0.1 + Math.min(1, vf[el.dataset.vk] / 2.2) * 0.75).toFixed(2)));
    const gl = svg.querySelector('.glev'); if (gl) { gl.setAttribute('y', gy(L).toFixed(1)); gl.setAttribute('height', (G.y0 + G.h - gy(L)).toFixed(1)); }
    const th = svg.querySelector('.thr'); if (th) th.setAttribute('d', `M340,${gy(f.T).toFixed(1)} h44`);
    const tt = svg.querySelector('.thrt'); if (tt) tt.setAttribute('y', (gy(f.T) + 4).toFixed(1));
    const lv = svg.querySelector('.lvt'); if (lv) { const [n, c] = levelName(L); lv.textContent = n; lv.setAttribute('fill', c); }
  };

  /* 時間軌跡小圖 */
  DM.poolTrace = function (tr, upto) {
    const W = 640, H = 150, n = tr.length;
    const xy = (i, v) => [(i / (n - 1) * (W - 20) + 10).toFixed(1), (H - 10 - Math.min(v, LMAX) / LMAX * (H - 20)).toFixed(1)];
    const pts = tr.slice(0, upto + 1).map((t, i) => xy(i, t.L).join(',')).join(' ');
    const band = (a, b, col, lab) => { const y1 = +xy(0, b)[1], y0 = +xy(0, a)[1]; return `<rect x="10" y="${y1}" width="${W - 20}" height="${y0 - y1}" fill="${col}" opacity=".13"/><text x="${W - 14}" y="${((y0 + y1) / 2 + 4).toFixed(1)}" text-anchor="end" class="pz" fill="${col}" font-weight="700">${lab}</text>`; };
    return `<svg viewBox="0 0 ${W} ${H}" class="trace" role="img" aria-label="水位隨時間變化（示意）">${band(0, 0.55, '#c47f00', '低')}${band(0.55, 1.25, '#2d7f86', '正常')}${band(1.25, 1.5, '#b0841a', '偏高')}${band(1.5, LMAX, '#d4503f', '高')}<polyline points="${pts}" fill="none" stroke="var(--navy)" stroke-width="2.5"/><text x="14" y="16" class="pz">水位隨時間（示意時間軸）</text></svg>`;
  };
})();
