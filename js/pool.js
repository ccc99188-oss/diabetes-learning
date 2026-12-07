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

  /* ---------- SVG：水池 ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LMAX = 3;
  DM.poolSvg = function (L, f, opt) {
    opt = opt || {};
    const tank = { x: 250, y: 70, w: 140, h: 270 };
    const ly = v => tank.y + tank.h - Math.min(v, LMAX) / LMAX * tank.h;
    const oc = id => DM.organById[id].color;
    const wOf = v => (2.5 + Math.min(v, 3.5) * 4.5).toFixed(1);
    const ins = [['gut', '腸道吸收', f.gut, oc('gut'), 110], ['liver', '肝臟產糖', f.liverOut, oc('liver'), 200], ['kidney', '腎臟產糖', f.kid, oc('kidney'), 290]];
    const outs = [['brain', '大腦', f.brain, oc('brain'), 96], ['muscle', '肌肉', f.muscle, oc('muscle'), 152], ['fat', '脂肪', f.fat, oc('fat'), 208], ['liver', '肝臟儲存', f.store, oc('liver'), 264], ['kidney', '尿糖', f.urine, 'var(--teal)', 320]];
    const pipeIn = ins.map(([id, t, v, c, y]) => `<g><rect x="20" y="${y - 20}" width="120" height="40" rx="10" fill="${c}" fill-opacity=".14" stroke="${c}"/><text x="80" y="${y + 5}" text-anchor="middle" class="pl">${t}</text>${v > 0.02 ? `<path d="M140,${y} H${tank.x}" stroke="var(--teal)" stroke-width="${wOf(v)}" class="pf${opt.paused ? ' paused' : ''}" marker-end="url(#pm)"/>` : `<path d="M140,${y} H${tank.x}" stroke="var(--line)" stroke-width="2" stroke-dasharray="3 4"/>`}</g>`).join('');
    const pipeOut = outs.map(([id, t, v, c, y]) => `<g><rect x="${tank.x + tank.w + 100}" y="${y - 19}" width="110" height="38" rx="10" fill="${c}" fill-opacity=".14" stroke="${c}"/><text x="${tank.x + tank.w + 155}" y="${y + 5}" text-anchor="middle" class="pl">${t}</text>${v > 0.02 ? `<path d="M${tank.x + tank.w},${y} H${tank.x + tank.w + 96}" stroke="var(--teal)" stroke-width="${wOf(v)}" class="pf${opt.paused ? ' paused' : ''}" marker-end="url(#pm)"/>` : `<path d="M${tank.x + tank.w},${y} H${tank.x + tank.w + 96}" stroke="var(--line)" stroke-width="2" stroke-dasharray="3 4"/>`}</g>`).join('');
    const zone = (a, b, col, t) => `<rect x="${tank.x + 3}" y="${ly(b)}" width="6" height="${ly(a) - ly(b)}" fill="${col}" opacity=".85"/><text x="${tank.x + 14}" y="${(ly(a) + ly(b)) / 2 + 4}" class="pz">${t}</text>`;
    const wcol = L < 0.55 ? 'var(--warn)' : L > 1.5 ? 'var(--path)' : 'var(--teal)';
    const bar = (x, lbl, v, col) => `<g><text x="${x}" y="22" class="pz" text-anchor="middle">${lbl}</text><rect x="${x - 40}" y="30" width="80" height="10" rx="5" fill="var(--line)"/><rect x="${x - 40}" y="30" width="${Math.min(80, v / 2.5 * 80).toFixed(1)}" height="10" rx="5" fill="${col}"/></g>`;
    return `<svg class="poolsvg" viewBox="0 0 640 370" role="img" aria-label="血糖動態水池示意圖：水位 ${L.toFixed(2)}（示意單位）">
      <defs><marker id="pm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--teal)"/></marker></defs>
      ${bar(200, '胰島素（作用）', f.insEff, '#c48a1c')}${bar(320, '升糖素', f.gcgEff * 1.6, '#b8643a')}${bar(440, '腸泌素放大', (f.amp - 1) * 1.2, '#4f8463')}
      <text x="80" y="66" text-anchor="middle" class="ph">流入</text><text x="${tank.x + tank.w + 155}" y="66" text-anchor="middle" class="ph">流出</text>
      <rect x="${tank.x}" y="${tank.y}" width="${tank.w}" height="${tank.h}" rx="6" fill="var(--panel)" stroke="var(--navy)" stroke-width="2"/>
      <rect x="${tank.x + 2}" y="${ly(L)}" width="${tank.w - 4}" height="${tank.y + tank.h - ly(L) - 2}" fill="${wcol}" fill-opacity=".28"/>
      <path d="M${tank.x + 2},${ly(L)} h${tank.w - 4}" stroke="${wcol}" stroke-width="3"/>
      ${zone(0, 0.55, 'var(--warn)', '低')}${zone(0.55, 1.25, 'var(--teal)', '正常')}${zone(1.25, 1.5, '#c9a227', '偏高')}${zone(1.5, LMAX, 'var(--path)', '高')}
      <path d="M${tank.x},${ly(f.T)} h${tank.w}" stroke="var(--teal)" stroke-dasharray="6 4" stroke-width="1.5"/><text x="${tank.x + tank.w - 4}" y="${ly(f.T) - 4}" text-anchor="end" class="pz">腎閾值</text>
      <text x="${tank.x + tank.w / 2}" y="${tank.y + tank.h + 22}" text-anchor="middle" class="ph">血糖水位（示意）</text>
      ${pipeIn}${pipeOut}
    </svg>`;
  };

  /* 時間軌跡小圖 */
  DM.poolTrace = function (tr, upto) {
    const W = 640, H = 120, n = tr.length;
    const xy = (i, v) => [(i / (n - 1) * (W - 20) + 10).toFixed(1), (H - 10 - Math.min(v, LMAX) / LMAX * (H - 20)).toFixed(1)];
    const pts = tr.slice(0, upto + 1).map((t, i) => xy(i, t.L).join(',')).join(' ');
    const band = (a, b, col) => `<rect x="10" y="${xy(0, b)[1]}" width="${W - 20}" height="${xy(0, a)[1] - xy(0, b)[1]}" fill="${col}" opacity=".08"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="trace" role="img" aria-label="水位隨時間變化（示意）">${band(0.55, 1.25, 'var(--teal)')}${band(1.5, LMAX, 'var(--path)')}<polyline points="${pts}" fill="none" stroke="var(--navy)" stroke-width="2.5"/><text x="14" y="16" class="pz">水位隨時間（示意時間軸）</text></svg>`;
  };
})();
