/* Module 3　第二型糖尿病八重奏（重構版）
   ─ 主圖：同一張人體構圖，切換 三重奏／四重奏／八重奏 × 正常／病理／交互作用／藥物，另有記憶模式
   ─ 八項缺陷：正常｜異常｜藥物 三格並排比較圖（原創 SVG 細胞插畫）＋四階段教學
   ─ 因果網絡：可逐步播放、暫停、重播；實線＝強實證、虛線＝間接效應、點線＝假說
   ─ Pathophysiology Lab：定性模型，不計分、不預測血糖或療效
   ─ 記憶與臨床推理：空白人體圖、配對、正常／異常辨識、因果排序、機轉⇄藥物、病例、錯題復習
   依賴 app.js 提供的 DM.ui（fmt、pick、esc、S、markWrong…）。 */
(function () {
  const M = DM.o3, A = DM.art, C = DM.C;
  const IDS = ['beta', 'alpha', 'liver', 'muscle', 'fat', 'gut', 'kidney', 'brain'];
  const NUM = ['', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
  const ORDER = ['beta', 'liver', 'muscle', 'fat', 'alpha', 'gut', 'kidney', 'brain'];
  const SECOF = { 3: '3.1', 4: '3.2', 8: '3.3' };
  const stageOf = id => M.stages.find(x => x.ids.includes(id));
  const ui = () => DM.ui;
  const esc = s => ui().esc(s);
  let uid = 0;
  const P = k => 'o3' + k + (++uid);

  /* ---------- 狀態（存在 localStorage，與其他模組分開） ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem('dm-o3') || 'null') || {}; } catch (e) { return {}; } };
  const st = Object.assign({ stage: 3, view: 'p', drug: 'metformin', sel: 'beta', tab: 'n', mdrug: {}, mem: false, rev: [], chain: 'ffa', lab: { def: ['liver', 'muscle'], drugs: [] }, qtab: 'blank' }, load());
  const persist = () => { try { localStorage.setItem('dm-o3', JSON.stringify({ stage: st.stage, view: st.view, drug: st.drug, sel: st.sel, tab: st.tab, mdrug: st.mdrug, chain: st.chain, lab: st.lab, qtab: st.qtab })); } catch (e) { /* 無法儲存時只在本次有效 */ } };
  if (!M.chains.find(c => c.id === st.chain)) st.chain = 'ffa';
  const net = { i: null, playing: false, timer: null };
  let newIds = [];

  const stageIds = s => M.stages.filter(x => x.id <= s).reduce((a, x) => a.concat(x.ids), []);
  const drugsOf = id => DM.octetById[id].drugs;
  const coverOf = (drug, id) => (DM.drugById[drug].cover || {})[id];

  /* ---------- 小工具 ---------- */
  const wlen = s => Array.from(s).reduce((n, c) => n + (c.charCodeAt(0) < 0x2e80 ? .56 : 1), 0);
  function wrap(s, max) {
    const out = []; let cur = '';
    Array.from(String(s)).forEach(c => { if (wlen(cur + c) > max) { out.push(cur); cur = c.trim() ? c : ''; } else cur += c; });
    if (cur) out.push(cur);
    return out;
  }
  const tx = (x, y, s, cls, o) => `<text x="${x}" y="${y}" class="${cls || 'tl'}"${o && o.a ? ` text-anchor="${o.a}"` : ''}${o && o.f ? ` fill="${o.f}"` : ''}${o && o.w ? ` font-weight="${o.w}"` : ''}>${esc(s)}</text>`;
  const ar = (p, d, col, mk, w, dash, extra) => `<path d="${d}" stroke="${col}" stroke-width="${w || 2}" fill="none" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#${p}-a-${mk})"${extra || ''}/>`;
  const tb = (p, d, col, mk, w, dash) => `<path d="${d}" stroke="${col}" stroke-width="${w || 2}" fill="none" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#${p}-i-${mk})"/>`;
  const bang = (x, y, r) => `<g class="bang"><circle cx="${x}" cy="${y}" r="${r || 7}" fill="${C.path}" stroke="#fff" stroke-width="1.2"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" class="bdt">!</text></g>`;
  const pill = (x, y, label, anchor) => { const w = wlen(label) * 11 + 30; const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return `<g class="dpill"><rect x="${x0}" y="${y - 11}" width="${w}" height="20" rx="10" fill="${C.drug}"/><text x="${x0 + 9}" y="${y + 3.5}" class="pt">藥</text><text x="${x0 + 25}" y="${y + 3.5}" class="pt2">${esc(label)}</text></g>`; };
  const hex = (p, x, y, s) => A.glc(p, x, y, s || 1);
  const dots = (pts, r, fill, stroke) => pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${fill}" stroke="${stroke || 'none'}"/>`).join('');
  const disc = (y, w, s) => `<text x="${w - 8}" y="${y}" text-anchor="end" class="disc">${s || '示意圖，非比例'}</text>`;
  const abbr = id => DM.drugById[id].abbr;
  const dname = id => DM.drugById[id].name;

  /* ======================================================================
     1. 人體主圖
     ====================================================================== */
  /* 人體座標（與 bodyMap 相同的 420×600 構圖） */
  const B = {
    brain: [210, 60], liver: [158, 206], pancreas: [262, 238], islet: [326, 146], beta: [324, 140], alpha: [346, 160],
    kidney: [318, 316], fat: [130, 392], gut: [210, 422], muscle: [252, 528], hub: [210, 318], bladder: [206, 506]
  };
  const anchor = { brain: [172, 54], liver: [118, 200], fat: [108, 392], gut: [168, 440], beta: [322, 138], alpha: [348, 160], kidney: [334, 312], muscle: [268, 520] };
  /* 寬版說明框位置（寬版 viewBox 780，人體平移 +180） */
  const CO = { brain: ['L', 30], liver: ['L', 150], fat: ['L', 344], gut: ['L', 470], beta: ['R', 34], alpha: ['R', 132], kidney: ['R', 280], muscle: ['R', 470] };
  const COW = 200, DX = 180;

  function flowSet(ids, view, drug) {
    const abn = { hgp: ids.includes('liver'), reab: ids.includes('kidney'), mus: ids.includes('muscle'), urine: false };
    const base = { hgp: 3.4, meal: 4.6, reab: 3, mus: 5.2, brn: 3, fatu: 2.2, urine: 0 };
    const v = Object.assign({}, base), mark = {};
    if (view === 'n') return { v, mark };
    if (abn.hgp) { v.hgp = 7.4; mark.hgp = 'p'; }
    if (abn.reab) { v.reab = 5.4; mark.reab = 'p'; v.urine = 1.4; }
    if (abn.mus) { v.mus = 2.2; mark.mus = 'p'; }
    if (view === 'd' && drug) {
      const cv = k => { const c = coverOf(drug, k); return c ? c[0] : 0; };
      if (abn.hgp && cv('liver')) { v.hgp = cv('liver') === 2 ? 4.6 : 6; mark.hgp = 'd'; }
      if (abn.mus && cv('muscle')) { v.mus = cv('muscle') === 2 ? 4 : 3; mark.mus = 'd'; }
      if (drug === 'sglt2i') { v.reab = 2.2; v.urine = 6; mark.reab = 'd'; mark.urine = 'd'; if (ids.includes('liver')) { v.hgp += .8; } }
    }
    return { v, mark };
  }

  function bodyLayer(p, o) {
    const ids = stageIds(o.stage);
    const dim = id => ids.includes(id) ? '' : ' opacity=".32"';
    const { v, mark } = flowSet(ids, o.view, o.drug);
    const fl = [
      ['hgp', 'M176,232 Q196,262 198,290', '肝臟釋放葡萄糖'], ['meal', 'M210,390 L210,354', '腸道吸收葡萄糖'], ['reab', 'M294,316 L248,318', '腎臟再吸收葡萄糖'],
      ['mus', 'M222,350 Q240,420 248,494', '肌肉攝取葡萄糖'], ['brn', 'M214,286 Q222,180 214,104', '大腦用糖（不需胰島素）'], ['fatu', 'M186,336 Q160,356 148,372', '脂肪攝取葡萄糖'], ['urine', 'M310,344 Q290,450 222,500', '尿糖排出']
    ].map(f => {
      const w = v[f[0]]; if (w < .2) return '';
      const id = `${p}-fl-${f[0]}`, mk = mark[f[0]];
      const halo = mk ? `<path d="${f[1]}" stroke="${mk === 'd' ? C.drug : C.path}" stroke-width="${w + 8}" opacity=".2" fill="none" stroke-linecap="round"/>` : '';
      return `<g class="fl" data-info="${esc(f[2])}${mk === 'p' ? '：第二型糖尿病時異常' : mk === 'd' ? '：藥物介入後改變' : ''}"><title>${esc(f[2])}</title>${halo}<path id="${id}" d="${f[1]}" stroke="${C.glucose}" stroke-width="${w}" fill="none" stroke-linecap="round" marker-end="url(#${p}-a-glc)" opacity=".88"/>${A.particles(p, id, Math.max(1, Math.round(w / 2.2)), 3)}</g>`;
    }).join('');
    const hubSt = o.view === 'n' ? '正常範圍' : o.view === 'd' ? '藥物介入' : '偏高';
    const hubCol = o.view === 'n' ? C.normal : o.view === 'd' ? C.drug : C.path;
    const net = o.view === 'x' ? bodyEdges(p, ids) : '';
    return `${A.body(p)}
      <g${dim('brain')}>${A.brain(p, B.brain[0], B.brain[1] + 2, .74)}</g>
      <g${dim('liver')}>${A.liver(p, B.liver[0], B.liver[1], .66, { glycogen: o.view === 'n' })}</g>
      <g${ids.includes('beta') || ids.includes('alpha') ? '' : ' opacity=".32"'}>${A.pancreas(p, B.pancreas[0], B.pancreas[1], .5)}
        <path d="M292,228 L306,170 M300,242 L344,176" stroke="#c9b48a" stroke-width="1" stroke-dasharray="3 3"/>
        ${A.islet(p, B.islet[0], B.islet[1], .85)}${ids.includes('alpha') ? `<circle cx="${B.islet[0]}" cy="${B.islet[1]}" r="23" fill="none" stroke="${C.glucagon}" stroke-width="1.2" stroke-dasharray="2 3" opacity=".8"/>` : ''}</g>
      <g${dim('kidney')}>${A.kidney(p, B.kidney[0], B.kidney[1], .55)}</g><g opacity=".3">${A.kidney(p, 102, 316, .5, { ureter: false })}</g>
      <g${dim('fat')}>${A.fat(p, B.fat[0], B.fat[1], .72)}</g>
      <g${dim('gut')}>${A.gut(p, B.gut[0], B.gut[1], .72)}</g>
      <g${dim('muscle')}>${A.muscle(p, B.muscle[0], B.muscle[1], .62)}</g>
      ${A.bladder(p, B.bladder[0], B.bladder[1], .72)}
      ${fl}
      <g class="hub" data-info="血中葡萄糖：${hubSt}"><circle cx="${B.hub[0]}" cy="${B.hub[1]}" r="32" fill="url(#${p}-vessel)" stroke="#c9534a" stroke-width="3" filter="url(#${p}-sh)"/><circle cx="${B.hub[0]}" cy="${B.hub[1]}" r="23" fill="none" stroke="#e9aea6" stroke-width="6" opacity=".7"/>
        <text x="${B.hub[0]}" y="${B.hub[1] - 2}" text-anchor="middle" class="hubt">血糖</text><text x="${B.hub[0]}" y="${B.hub[1] + 13}" text-anchor="middle" class="hubs" fill="${hubCol}">${hubSt}</text></g>
      ${net}`;
  }

  /* 人體上的器官交互作用箭頭 */
  const BE = { fat: [130, 392], liver: [158, 206], muscle: [252, 528], beta: [318, 134], alpha: [350, 166], gut: [210, 430], hub: [210, 318], kidney: [318, 316], brain: [210, 66] };
  const bendBE = { e2: -40, e3: 50, e4: -60, e5: 18, e6: -20, e7: -26, e8: -26, e9: 30, e10: 70, e11: 70, e12: -40, e13: 0, e14: 30, e15: -40, e16: 80, e17: 0, e18: 60, e19: -30 };
  const kindCol = k => ({ ffa: C.ffa, glc: C.path, ins: C.insulin, gcg: C.glucagon, inc: C.incretin, wt: '#8a5a7a' }[k]);
  const kindMk = k => ({ ffa: 'ffa', glc: 'path', ins: 'ins', gcg: 'gcg', inc: 'inc', wt: 'ink' }[k]);
  function curve(a, b, ra, rb, bend) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const x1 = a[0] + ux * ra, y1 = a[1] + uy * ra, x2 = b[0] - ux * rb, y2 = b[1] - uy * rb;
    const mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
    return { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, lx: (x1 + 2 * mx + x2) / 4, ly: (y1 + 2 * my + y2) / 4 };
  }
  function bodyEdges(p, ids) {
    return M.edges.filter(e => e.id !== 'e1').map(e => {
      const a = e.a === 'ffa' ? 'fat' : e.a, b = e.b;
      const inStage = [a, b].every(x => x === 'hub' || ids.includes(x));
      if (!inStage) return '';
      const c = curve(BE[a], BE[b], a === 'hub' ? 34 : 22, b === 'hub' ? 38 : 24, bendBE[e.id] || 0);
      return `<g class="bedge" data-info="${esc(e.lab + '：' + e.info + '（' + M.evStyle[e.ev].name + '）')}"><title>${esc(e.lab)}</title><path d="${c.d}" stroke="transparent" stroke-width="12" fill="none"/><path class="ln" d="${c.d}" stroke="${kindCol(e.kind)}" stroke-width="2.4" fill="none"${M.evStyle[e.ev].dash ? ` stroke-dasharray="${M.evStyle[e.ev].dash}"` : ''} marker-end="url(#${p}-a-${kindMk(e.kind)})" opacity=".9"/></g>`;
    }).join('');
  }

  /* 說明框內容 */
  function coContent(id, o) {
    const m = M.mech[id];
    if (o.view === 'n') return { col: C.normal, title: `${m.name}`, lines: m.cN, tag: null, faded: o.focus && !o.focus.includes(id) };
    if (o.view === 'd') {
      const c = coverOf(o.drug, id);
      if (!c) return { col: '#9aa7b4', title: `${m.name} ${m.dir}`, lines: ['此藥沒有直接作用', '仍維持異常'], tag: 'none', faded: true };
      const note = m.drugNote[o.drug] || c[2];
      return { col: C.drug, title: `${m.name} ${m.dir}`, lines: [`藥｜${c[0] === 2 ? '主要' : '次要'}・${DM.evidenceTypes[c[1]].name}`].concat(wrap(note, 15)).slice(0, 3), tag: 'drug', lvl: c[0] };
    }
    return { col: C.path, title: `${m.name} ${m.dir}`, lines: m.cP, tag: 'bad', faded: o.view === 'x' || (o.focus && !o.focus.includes(id)) };
  }
  function callout(p, id, o) {
    const m = M.mech[id], pos = CO[id], x = pos[0] === 'L' ? 12 : 780 - 12 - COW, y = pos[1];
    const c = coContent(id, o);
    const hidden = o.mem && !st.rev.includes(id);
    const lines = hidden ? ['？　點一下揭示'] : c.lines;
    const h = 34 + lines.length * 16 + 4;
    const ax = (anchor[id][0] + DX), ay = anchor[id][1];
    const ex = pos[0] === 'L' ? x + COW : x, ey = y + 20;
    const kx = pos[0] === 'L' ? ex + 14 : ex - 14;
    const lead = `<path d="M${ex},${ey} L${kx},${ey} L${ax},${ay}" fill="none" stroke="${c.col}" stroke-width="1.3" opacity="${c.faded ? .45 : .9}"/><circle cx="${ax}" cy="${ay}" r="3.2" fill="${c.col}"/>`;
    const sel = st.sel === id ? ` stroke-width="3"` : ` stroke-width="1.6"`;
    const mark = c.tag === 'bad' && !hidden ? '! ' : '';
    return `<g class="co${newIds.includes(id) ? ' o3new' : ''}${c.faded ? ' faded' : ''}" data-o3="co" data-o3v="${id}" tabindex="0" role="button" aria-label="${esc(NUM[m.n] + m.name + '：' + c.lines.join('，'))}">
      ${lead}<rect x="${x}" y="${y}" width="${COW}" height="${h}" rx="10" fill="var(--bg)" stroke="${c.col}"${sel}/>
      <rect x="${x}" y="${y}" width="6" height="${h}" rx="3" fill="${c.col}"/>
      <circle cx="${x + 22}" cy="${y + 19}" r="11" fill="${c.col}"/><text x="${x + 22}" y="${y + 23.5}" text-anchor="middle" class="cnum">${m.n}</text>
      <text x="${x + 39}" y="${y + 24}" class="ct">${hidden ? '？' : esc(c.title)}</text>
      ${lines.map((l, i) => `<text x="${x + 14}" y="${y + 44 + i * 16}" class="cx"${i === 0 && c.tag === 'drug' ? ` fill="${C.drug}" font-weight="700"` : ''}>${i === 0 && mark ? `<tspan fill="${C.path}" font-weight="700">${mark}</tspan>` : ''}${esc(l)}</text>`).join('')}
    </g>`;
  }

  function mainFigWide(o) {
    const p = P('w'), ids = stageIds(o.stage);
    return `<svg class="o3 o3w art" viewBox="0 0 780 640" role="img" aria-label="第二型糖尿病${M.stages.find(s => s.id === o.stage).name}：${({ n: '正常生理', p: '病理異常', x: '器官交互作用', d: '藥物介入' })[o.view]}">${A.defs(p)}
      <g transform="translate(${DX},0)">${bodyLayer(p, o)}</g>
      ${ids.map(id => callout(p, id, o)).join('')}
      ${o.stage < 8 ? `<text x="390" y="626" text-anchor="middle" class="hint">${o.stage === 3 ? '淡色器官尚未加入模型 → 下一步：四重奏加入脂肪組織' : '下一步：八重奏加入 α 細胞、腸泌素、腎臟、大腦'}</text>` : ''}
      ${disc(636, 780)}</svg>`;
  }
  function mainFigNarrow(o) {
    const p = P('n'), ids = stageIds(o.stage);
    const off = { brain: [-44, -18], liver: [-46, -26], beta: [-26, -22], alpha: [26, -6], kidney: [34, -12], fat: [-38, 6], gut: [44, 10], muscle: [-40, 0] };
    const badges = ids.map(id => {
      const c = coContent(id, o), a = B[id === 'beta' || id === 'alpha' ? id : id], m = M.mech[id];
      const bx = a[0] + off[id][0], by = a[1] + off[id][1];
      return `<g class="nb${newIds.includes(id) ? ' o3new' : ''}" data-o3="co" data-o3v="${id}" tabindex="0" role="button" aria-label="${esc(m.n + ' ' + m.name)}"><circle cx="${bx}" cy="${by}" r="${st.sel === id ? 15 : 13}" fill="${c.col}" stroke="#fff" stroke-width="2"/><text x="${bx}" y="${by + 4.5}" text-anchor="middle" class="cnum">${m.n}</text></g>`;
    }).join('');
    return `<svg class="o3 o3n art" viewBox="0 0 420 610" role="img" aria-label="第二型糖尿病八重奏人體圖（手機版）">${A.defs(p)}${bodyLayer(p, o)}${badges}${disc(606, 420)}</svg>`;
  }
  function cardsNarrow(o) {
    return `<div class="o3cards">${stageIds(o.stage).map(id => {
      const c = coContent(id, o), m = M.mech[id], hidden = o.mem && !st.rev.includes(id);
      return `<button type="button" class="o3card${c.faded ? ' faded' : ''}${st.sel === id ? ' on' : ''}" data-o3="co" data-o3v="${id}" style="border-left-color:${c.col}"><span class="n" style="background:${c.col}">${m.n}</span><b>${hidden ? '？' : esc(c.title)}</b><small>${hidden ? '點一下揭示' : esc(c.lines.join(' '))}</small></button>`;
    }).join('')}</div>`;
  }

  /* ======================================================================
     2. 三格並排比較圖（正常｜異常｜藥物）
     ====================================================================== */
  const W = 320, H = 262;
  const svgWrap = (p, inner, label, cap, col) => `<svg class="o3 o3s art" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label + '。' + cap)}">${A.defs(p)}${inner}<line x1="10" y1="216" x2="${W - 10}" y2="216" stroke="var(--line)"/>${wrap(cap, 23.5).slice(0, 2).map((l, i) => `<text x="12" y="${232 + i * 15}" class="cap" fill="${col}">${esc(l)}</text>`).join('')}${disc(H - 2, W)}</svg>`;
  const memb = (cx, cy, rx, ry, fill, stroke) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 4}" ry="${ry - 4}" fill="none" stroke="${stroke}" stroke-width=".8" opacity=".45"/>`;
  const nucleus = (x, y, rx, ry, col) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col || '#d9d2e6'}" stroke="#8a7fa3" stroke-width="1"/><circle cx="${x + rx * .25}" cy="${y - ry * .2}" r="${Math.min(rx, ry) * .3}" fill="#9d8fb8" opacity=".7"/>`;
  const mito = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r || 0})"><ellipse rx="13" ry="6.5" fill="#f4c7a8" stroke="#b5714b" stroke-width="1"/><path d="M-8,0 q2,-5 4,0 q2,5 4,0 q2,-5 4,0 q2,5 4,0" stroke="#b5714b" stroke-width=".9" fill="none"/></g>`;
  const rec = (x, y, col, rot) => `<g transform="translate(${x},${y}) rotate(${rot || 0})"><path d="M-5,-12 L-5,-2 M5,-12 L5,-2 M-5,-2 L0,4 L5,-2 M0,4 L0,12" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const ffaMol = (x, y, s, col) => `<g transform="translate(${x},${y}) scale(${s || 1})"><path d="M0,0 l5,-4 l5,4 l5,-4 l5,4 l5,-4 l5,4" stroke="${col || C.ffa}" stroke-width="1.8" fill="none" stroke-linejoin="round"/><circle cx="32" cy="-1" r="2.6" fill="${col || C.ffa}"/></g>`;
  const granule = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${C.insulin}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.4" fill="${C.insulin}"/>`;

  const scenes = {
    beta(p, s, drug) {
      const gN = s === 'n' ? 9 : s === 'p' ? 3 : 6, eN = s === 'n' ? 5 : s === 'p' ? 1 : 4;
      const gpos = [[140, 80], [154, 94], [138, 102], [158, 116], [142, 126], [160, 136], [126, 92], [128, 114], [146, 146]].slice(0, gN);
      const inc = ['glp1ra', 'tirzepatide', 'dpp4i'].includes(drug), kat = ['su', 'glinide'].includes(drug);
      let curve = 'M214,150 L232,150 L238,68 L246,120 L262,112 L284,98 L310,88', ghost = '';
      if (s === 'p') { ghost = curve; curve = 'M214,150 L238,150 L250,140 L272,128 L292,118 L310,110'; }
      if (s === 'd') { ghost = 'M214,150 L238,150 L250,140 L272,128 L292,118 L310,110'; curve = kat ? 'M214,128 L232,126 L240,96 L252,112 L272,104 L292,98 L310,94' : drug === 'insulin' ? 'M214,118 L310,118' : inc ? 'M214,150 L234,150 L240,92 L250,124 L268,112 L290,102 L310,96' : 'M214,150 L236,150 L246,124 L262,122 L284,112 L310,104'; }
      const stress = s === 'p' ? `<g>${tx(30, 190, '糖毒性', 'tl', { f: C.path, w: 700 })}${tx(84, 190, '脂毒性', 'tl', { f: C.path, w: 700 })}${tx(30, 206, 'IAPP 類澱粉・ER 壓力', 'tl', { f: C.path })}<path d="M58,160 q4,-6 8,0 q4,6 8,0 q4,-6 8,0" stroke="${C.path}" stroke-width="1.6" fill="none"/><path d="M60,168 q4,-6 8,0 q4,6 8,0 q4,-6 8,0" stroke="${C.path}" stroke-width="1.6" fill="none" opacity=".7"/>${bang(176, 60)}</g>` : '';
      const dmark = s === 'd' ? (kat ? `${pill(46, 24, abbr(drug), 'middle')}<path d="M66,30 L100,48" stroke="${C.drug}" stroke-width="2"/><g transform="translate(112,52)"><rect x="-10" y="-5" width="8" height="12" rx="2" fill="${C.drug}"/><rect x="2" y="-5" width="8" height="12" rx="2" fill="${C.drug}"/></g>${tx(150, 52, 'K-ATP 關閉', 'tl', { f: C.drug, w: 700 })}${tx(176, 192, '低血糖風險', 'tl', { f: C.drug, w: 700 })}`
        : inc ? `${pill(150, 30, abbr(drug), 'middle')}<path d="M162,50 l0,-4 l5,0 l0,8 l5,0 l0,-8 l5,0 l0,8 l5,0 l0,-8" stroke="${C.insulin}" stroke-width="1.8" fill="none"/>${ar(p, 'M160,41 L170,52', C.drug, 'drug', 2)}${tx(150, 192, '葡萄糖依賴性', 'tl', { f: C.drug, w: 700 })}`
          : drug === 'insulin' ? `${pill(200, 192, '外源胰島素', 'middle')}`
            : `${pill(108, 30, abbr(drug), 'middle')}`) : '';
      return `${memb(100, 112, 82, 64, '#e2f4f0', C.insulin)}${nucleus(78, 118, 21, 16)}${mito(104, 150, -10)}${mito(70, 82, 20)}
        ${hex(p, 14, 62)}${hex(p, 26, 84)}${hex(p, 12, 102)}${ar(p, 'M24,96 L40,104', C.glucose, 'glc', 2.2)}
        <g transform="translate(22,112)"><rect x="-3" y="-7" width="6" height="14" rx="2" fill="${C.glucose}" opacity=".8"/></g>
        ${gpos.map(q => granule(q[0], q[1])).join('')}
        ${ar(p, 'M176,108 L198,108', C.insulin, 'ins', 2.2)}${dots(Array.from({ length: eN }, (_, i) => [204 + (i % 2) * 8, 92 + i * 7]), 3, C.insulin)}
        ${tx(100, 40, 'β 細胞', 'tl', { a: 'middle', w: 700 })}${tx(14, 50, '葡萄糖', 'tl')}
        <g><path d="M214,150 L312,150 M214,150 L214,50" stroke="var(--muted)" stroke-width="1"/>${tx(262, 166, '時間 →', 'tl', { a: 'middle' })}${tx(218, 46, '胰島素分泌', 'tl')}
          ${ghost ? `<path d="${ghost}" stroke="#9aa7b4" stroke-width="1.4" fill="none" stroke-dasharray="3 3"/>` : ''}<path d="${curve}" stroke="${s === 'n' ? C.normal : s === 'p' ? C.path : C.drug}" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
          ${s === 'n' ? `${tx(244, 64, '第一相', 'tl')}${tx(268, 132, '第二相', 'tl')}` : s === 'p' ? `${tx(252, 66, '第一相消失', 'tl', { f: C.path, w: 700 })}` : ''}</g>
        ${stress}${dmark}`;
    },
    alpha(p, s, drug) {
      const gc = s === 'n' ? 1 : s === 'p' ? 5 : 2, gw = s === 'n' ? 1.6 : s === 'p' ? 5 : 2.6;
      return `${hex(p, 22, 34)}${hex(p, 36, 46)}${tx(46, 38, '餐後：血糖上升', 'tl')}
        ${memb(82, 120, 54, 46, '#e2f4f0', C.insulin)}${nucleus(70, 128, 15, 12)}${[[96, 100], [108, 118], [94, 138], [112, 140]].map(q => granule(q[0], q[1])).join('')}${tx(82, 68, 'β 細胞', 'tl', { a: 'middle', w: 700 })}
        ${memb(196, 118, 46, 40, '#efe8fb', C.glucagon)}${nucleus(186, 124, 13, 10)}${dots([[206, 104], [214, 120], [200, 136], [218, 136], [210, 100]].slice(0, s === 'n' ? 2 : 5), 3.4, C.glucagon)}${tx(196, 70, 'α 細胞', 'tl', { a: 'middle', w: 700 })}
        ${s === 'p' ? tb(p, 'M138,116 L148,116', C.insulin, 'ins', 2.4, '3 3') + bang(143, 100) : tb(p, 'M138,116 L148,116', C.insulin, 'ins', 3)}
        ${tx(143, 178, '胰島素旁分泌抑制', 'tl', { a: 'middle' })}${s === 'p' ? tx(143, 194, '（減弱）', 'tl', { a: 'middle', f: C.path, w: 700 }) : ''}
        ${ar(p, 'M236,138 Q262,156 276,170', C.glucagon, 'gcg', gw)}${dots(Array.from({ length: gc }, (_, i) => [246 + i * 6, 142 + i * 6]), 2.8, C.glucagon)}
        ${A.liver(p, 290, 184, .3)}${tx(290, 210, s === 'p' ? '肝臟產糖↑' : '肝臟產糖', 'tl', { a: 'middle', f: s === 'p' ? C.path : undefined, w: 700 })}
        ${s === 'n' ? tx(248, 98, '升糖素↓', 'tl', { f: C.glucagon, w: 700 }) : s === 'p' ? tx(248, 92, '升糖素', 'tl', { f: C.path, w: 700 }) + tx(248, 107, '未被抑制', 'tl', { f: C.path, w: 700 }) : `${pill(262, 40, abbr(drug), 'middle')}${tb(p, 'M244,52 L222,76', C.drug, 'drug', 2.4)}${tx(248, 98, '升糖素↓', 'tl', { f: C.drug, w: 700 })}`}`;
    },
    liver(p, s, drug) {
      const out = s === 'n' ? 1 : s === 'p' ? 4 : 2;
      const res = s === 'p' || (s === 'd' && !['tzd', 'insulin'].includes(drug));
      const gcgW = s === 'p' || (s === 'd' && ['metformin', 'tzd', 'insulin'].includes(drug)) ? 4.4 : s === 'd' ? 2 : 1.8;
      return `<rect x="236" y="20" width="40" height="190" rx="18" fill="#f6d2cd" stroke="#c9534a" stroke-width="1.6"/>${tx(256, 14, '肝竇／血液', 'tl', { a: 'middle' })}
        <path d="M40,60 L120,36 L206,60 L214,150 L130,184 L44,156 Z" fill="#f4d7cf" stroke="#a3443b" stroke-width="2.2" stroke-linejoin="round"/>
        ${nucleus(76, 134, 18, 14)}${mito(178, 160, 15)}
        <g>${[[70, 66], [86, 62]].map(q => `<g transform="translate(${q[0]},${q[1]})">${Array.from({ length: 6 }, (_, i) => `<circle cx="${(Math.cos(i) * 5).toFixed(1)}" cy="${(Math.sin(i) * 5).toFixed(1)}" r="2.4" fill="#f2e7c9" stroke="#b28a3c" stroke-width=".6"/>`).join('')}</g>`).join('')}${tx(100, 70, '肝醣', 'tl')}</g>
        <rect x="120" y="76" width="74" height="40" rx="8" fill="${s === 'p' ? '#fde3dd' : '#fff6e3'}" stroke="${s === 'p' ? C.path : C.glucose}" stroke-width="1.4"/>${tx(157, 93, '糖質新生', 'tl', { a: 'middle', w: 700 })}${tx(157, 108, 'PEPCK・G6Pase', 'tl', { a: 'middle' })}
        ${ar(p, 'M196,96 L232,96', C.glucose, 'glc', 1.6 + out)}${Array.from({ length: out }, (_, i) => hex(p, 248 + (i % 2) * 14, 60 + i * 26)).join('')}
        ${rec(40, 98, C.insulin, -90)}<circle cx="24" cy="98" r="4" fill="${C.insulin}"/>${tx(8, 82, '胰島素', 'tl', { f: C.insulin, w: 700 })}
        ${tb(p, 'M54,98 Q90,96 118,96', C.insulin, 'ins', 2.4, res ? '4 3' : '')}${res ? bang(86, 112) : ''}
        ${rec(130, 190, C.glucagon, 160)}${tx(148, 206, '升糖素受體', 'tl', { f: C.glucagon })}${ar(p, 'M134,178 L150,120', C.glucagon, 'gcg', gcgW)}
        ${s === 'p' || (s === 'd' && drug !== 'tzd') ? `${ffaMol(14, 184, .8)}${ar(p, 'M44,180 L72,168', C.ffa, 'ffa', 2)}${tx(8, 204, 'FFA 流入', 'tl', { f: C.ffa, w: 700 })}${dots([[100, 162], [116, 168], [86, 166]], 6, '#fbeaa8', '#c3a252')}` : ''}
        ${s === 'p' ? tx(120, 30, '胰島素阻抗＋升糖素↑ → 產糖↑', 'tl', { a: 'middle', f: C.path, w: 700 }) : s === 'n' ? tx(120, 30, '餐後：胰島素抑制糖質新生', 'tl', { a: 'middle' }) : ''}
        ${s === 'd' ? (drug === 'metformin' ? `${pill(150, 30, 'MET', 'middle')}${tb(p, 'M150,42 L156,72', C.drug, 'drug', 2.4)}` : drug === 'tzd' ? `${pill(54, 30, 'TZD', 'middle')}` : drug === 'insulin' ? `${pill(60, 30, '外源胰島素', 'middle')}` : `${pill(150, 30, abbr(drug), 'middle')}${tb(p, 'M150,42 L142,170', C.drug, 'drug', 2, '4 3')}`) : ''}`;
    },
    muscle(p, s, drug) {
      const mem = s === 'n' ? 4 : s === 'p' ? 1 : 3, slots = [130, 166, 202, 238];
      const glut = (x, y, on) => `<g transform="translate(${x},${y})"><rect x="-7" y="-9" width="6" height="18" rx="2" fill="${C.glucose}" stroke="#8a5f00" stroke-width=".8"/><rect x="1" y="-9" width="6" height="18" rx="2" fill="${C.glucose}" stroke="#8a5f00" stroke-width=".8"/>${on ? '' : `<circle r="13" fill="none" stroke="#c4a35a" stroke-width="1.2"/>`}</g>`;
      return `<rect x="14" y="70" width="292" height="120" rx="22" fill="#f6d5d1" stroke="#a63a3c" stroke-width="2"/>
        <g stroke="#e9a8a2" stroke-width="1" opacity=".7">${Array.from({ length: 22 }, (_, i) => `<line x1="${28 + i * 13}" y1="${74}" x2="${28 + i * 13}" y2="${186}"/>`).join('')}</g>
        <line x1="30" y1="70" x2="292" y2="70" stroke="#7a2630" stroke-width="3"/>${tx(160, 210, '骨骼肌細胞', 'tl', { a: 'middle', w: 700 })}
        ${rec(52, 58, C.insulin)}<circle cx="52" cy="40" r="4" fill="${C.insulin}"/>${tx(64, 40, '胰島素', 'tl', { f: C.insulin, w: 700 })}
        <g>${tx(30, 104, 'IRS-1', 'tl', { w: 700 })}${tx(30, 128, 'PI3K', 'tl', { w: 700 })}${tx(30, 152, 'Akt', 'tl', { w: 700 })}
          ${ar(p, 'M44,108 L44,116', C.insulin, 'ins', 1.8, s === 'p' ? '2 2' : '')}${ar(p, 'M44,132 L44,140', C.insulin, 'ins', 1.8, s === 'p' ? '2 2' : '')}${ar(p, `M62,148 Q100,130 122,${mem > 1 ? 86 : 132}`, C.insulin, 'ins', 1.8, s === 'p' ? '3 3' : '')}</g>
        ${slots.map((x, i) => i < mem ? glut(x, 70, true) : glut(x, 140, false)).join('')}
        ${slots.slice(0, mem).map((x, i) => `${hex(p, x, 40 - (i % 2) * 8)}${ar(p, `M${x},${50 - (i % 2) * 8} L${x},${60}`, C.glucose, 'glc', 1.6)}`).join('')}
        ${mem < 4 ? tx(214, 172, 'GLUT4 停在囊泡', 'tl', { a: 'middle' }) : tx(214, 172, 'GLUT4 移到細胞膜', 'tl', { a: 'middle' })}
        ${s === 'p' ? `${dots([[96, 166], [112, 158], [86, 154]], 7, '#fbeaa8', '#c3a252')}${tx(80, 184, 'DAG／ceramide', 'tl', { f: C.path, w: 700 })}${tb(p, 'M84,148 Q70,128 58,112', C.path, 'path', 2)}${bang(30, 84)}` : ''}
        ${s === 'd' ? `${pill(306, 22, abbr(drug), 'end')}` : ''}`;
    },
    fat(p, s, drug) {
      const cell = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="#c3a252" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="url(#${p}-fat)"/><path d="M${x + r * .55},${y + r * .62} a${r * .3},${r * .18} -30 0 0 ${r * .34},${-r * .3}" fill="#c7b9d9" stroke="#8a7fa3" stroke-width=".9"/>`;
      const cells = s === 'p' ? cell(104, 118, 66) : (s === 'd' && drug === 'tzd') ? [[62, 92, 28], [118, 82, 30], [80, 148, 30], [138, 140, 28], [174, 100, 24]].map(c => cell(...c)).join('') : cell(80, 110, 44) + cell(162, 124, 38);
      const ffaN = s === 'p' ? 3 : s === 'd' ? 1 : 0;
      const insRes = s === 'p' || (s === 'd' && !['tzd', 'insulin'].includes(drug));
      const mac = s === 'p' ? `${[[44, 192], [60, 202], [30, 206]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="9" ry="7" fill="#d9c6e3" stroke="#7b5c8f" stroke-width="1"/><circle cx="${q[0] - 2}" cy="${q[1]}" r="2.6" fill="#7b5c8f"/>`).join('')}${tx(74, 208, '巨噬細胞・發炎', 'tl', { f: C.path })}` : '';
      return `${cells}${mac}
        ${tx(30, 28, '胰島素', 'tl', { f: C.insulin, w: 700 })}<circle cx="22" cy="24" r="4" fill="${C.insulin}"/>${tb(p, 'M46,34 Q70,44 82,62', C.insulin, 'ins', 2.4, insRes ? '4 3' : '')}${insRes ? bang(62, 40) : ''}
        ${tx(90, 72, 'ATGL／HSL', 'tl', { w: 700 })}
        ${ffaN ? [['肝臟', 70], ['肌肉', 118], ['β 細胞', 166]].slice(0, ffaN).map((t, i) => `${ar(p, `M${s === 'p' ? 172 : 206},${t[1] + 6} L240,${t[1] + 6}`, C.ffa, 'ffa', s === 'p' ? 2.6 : 1.6)}${ffaMol(196, t[1] - 4, .6)}${tx(248, t[1] + 10, '→ ' + t[0], 'tl', { f: C.ffa, w: 700 })}`).join('') : `${tx(214, 116, 'FFA 釋放↓', 'tl', { f: C.normal, w: 700 })}`}
        ${s === 'p' ? tx(250, 40, 'FFA↑（脂毒性）', 'tl', { a: 'middle', f: C.path, w: 700 }) : ''}
        ${s === 'd' ? `${pill(300, 30, abbr(drug), 'end')}` : ''}`;
    },
    gut(p, s, drug) {
      const bars = { n: [58, 22], p: [30, 21], d: { glp1ra: [52, 21], tirzepatide: [55, 21], dpp4i: [40, 21], agi: [30, 20], metformin: [33, 21] }[drug] || [33, 21] }[s];
      const vil = Array.from({ length: 9 }, (_, i) => `M${12 + i * 26},86 C${12 + i * 26},56 ${32 + i * 26},56 ${32 + i * 26},86`).join(' ');
      return `<path d="M4,86 ${vil.replace(/M/g, 'L').replace(/^L/, 'M')} L248,86 L248,100 L4,100Z" fill="#f6cfc4" stroke="#b46a5c" stroke-width="1.4"/>
        ${tx(10, 22, '腸腔：食物', 'tl')}${hex(p, 92, 22)}${hex(p, 112, 30)}${hex(p, 132, 20)}
        <ellipse cx="70" cy="74" rx="8" ry="11" fill="#bfe3c9" stroke="${C.incretin}" stroke-width="1.4"/>${tx(64, 116, 'K 細胞', 'tl')}
        <ellipse cx="200" cy="74" rx="8" ry="11" fill="#9fd3ae" stroke="${C.incretin}" stroke-width="1.4"/>${tx(190, 116, 'L 細胞', 'tl')}
        ${ar(p, 'M70,90 Q120,130 250,142', C.incretin, 'inc', s === 'p' ? 2.4 : 2.4, '6 4')}${tx(112, 136, 'GIP', 'tl', { f: C.incretin, w: 700 })}
        ${ar(p, 'M200,90 Q226,118 252,130', C.incretin, 'inc', s === 'd' && ['glp1ra', 'tirzepatide'].includes(drug) ? 4 : 2.4)}${tx(246, 110, 'GLP-1', 'tl', { f: C.incretin, w: 700 })}
        ${memb(282, 150, 30, 26, '#e2f4f0', C.insulin)}${tx(282, 192, 'β 細胞', 'tl', { a: 'middle', w: 700 })}
        ${s === 'p' ? `${bang(258, 142)}${tx(282, 208, 'GIP 反應↓', 'tl', { a: 'middle', f: C.path, w: 700 })}${tx(316, 46, 'GLP-1 分泌：正常或輕度↓', 'tl', { a: 'end' })}` : ''}
        <g><path d="M16,198 L132,198 M16,198 L16,136" stroke="var(--muted)" stroke-width="1"/>${tx(20, 136, '胰島素反應', 'tl')}
          <rect x="30" y="${198 - bars[0]}" width="30" height="${bars[0]}" rx="3" fill="${s === 'n' ? C.normal : s === 'p' ? C.path : C.drug}"/><rect x="82" y="${198 - bars[1]}" width="30" height="${bars[1]}" rx="3" fill="#9aa7b4"/>
          ${tx(45, 211, '口服', 'tl', { a: 'middle' })}${tx(97, 211, '靜脈', 'tl', { a: 'middle' })}${tx(140, 192, s === 'n' ? '差距＝腸泌素效應' : s === 'p' ? '差距縮小' : '', 'tl')}</g>
        ${s === 'd' ? `${pill(310, 26, abbr(drug), 'end')}${drug === 'dpp4i' ? `${tb(p, 'M262,38 L230,106', C.drug, 'drug', 2.2)}${tx(316, 84, 'DPP-4 分解↓', 'tl', { a: 'end', f: C.drug, w: 700 })}` : drug === 'agi' ? `${tb(p, 'M262,38 L140,28', C.drug, 'drug', 2.2)}` : ['glp1ra', 'tirzepatide'].includes(drug) ? `${ar(p, 'M290,38 L284,118', C.drug, 'drug', 2.2)}` : ''}` : ''}`;
    },
    kidney(p, s, drug) {
      const sg = (y, bad) => `<g transform="translate(96,${y})"><rect x="-7" y="-9" width="14" height="18" rx="4" fill="${bad ? '#f6b4a8' : '#9cd3cc'}" stroke="${bad ? C.path : C.insulin}" stroke-width="1.2"/>${tx(10, 4, 'SGLT2', 'tl', { w: 700 })}</g>`;
      const blocked = s === 'd' && drug === 'sglt2i';
      const ys = s === 'p' ? [60, 100, 140] : [70, 120];
      const urineN = blocked ? 4 : 0;
      return `<rect x="20" y="30" width="60" height="148" rx="12" fill="#fdf5e2" stroke="#c9a463" stroke-width="1.2"/>${tx(50, 24, '小管腔', 'tl', { a: 'middle' })}
        <rect x="88" y="30" width="104" height="148" fill="#f3dcd6" stroke="#9b4239" stroke-width="1.6"/>
        <path d="M88,30 ${Array.from({ length: 15 }, (_, i) => `L${i % 2 ? 84 : 88},${30 + i * 10}`).join(' ')} L88,178" stroke="#9b4239" stroke-width="1.2" fill="none"/>${tx(140, 24, '近端小管細胞', 'tl', { a: 'middle', w: 700 })}
        <rect x="206" y="30" width="34" height="148" rx="14" fill="#f6d2cd" stroke="#c9534a" stroke-width="1.4"/>${tx(223, 24, '血液', 'tl', { a: 'middle' })}
        ${ys.map((y, i) => sg(y, s === 'p' && i === 2)).join('')}
        ${[90, 150].map(y => `<g transform="translate(190,${y})"><rect x="-6" y="-8" width="12" height="16" rx="3" fill="${C.glucose}" opacity=".85"/></g>`).join('')}${tx(176, 172, 'GLUT2', 'tl', { a: 'middle' })}
        ${[[40, 60], [58, 84], [40, 110], [60, 136]].map(q => hex(p, q[0], q[1])).join('')}
        ${blocked ? ys.map(y => tb(p, `M124,${y - 20} L104,${y - 6}`, C.drug, 'drug', 2.2)).join('') + `${pill(150, 200, 'SGLT2i', 'middle')}` : `${ar(p, 'M66,92 L84,92', C.glucose, 'glc', 2)}${ar(p, 'M112,108 Q150,112 180,104', C.glucose, 'glc', 2)}${ar(p, 'M196,104 L212,104', C.glucose, 'glc', 2)}`}
        ${ar(p, 'M50,180 L50,196', C.glucose, 'glc', blocked ? 4 : 1.4, blocked ? '' : '3 3')}${Array.from({ length: urineN }, (_, i) => hex(p, 26 + i * 12, 205, .85)).join('')}${tx(76, 198, blocked ? '尿糖↑' : s === 'p' ? '高血糖下仍少排出' : '尿糖≈0', 'tl', { f: blocked ? C.drug : s === 'p' ? C.path : undefined, w: 700 })}
        <g transform="translate(262,40)"><path d="M0,0 L0,140" stroke="var(--muted)" stroke-width="1.2"/>${tx(-4, -8, '腎閾值', 'tl')}
          <path d="M-6,80 L6,80" stroke="#9aa7b4" stroke-width="2"/>${tx(10, 84, '正常', 'tl')}
          ${s === 'p' ? `<path d="M-8,40 L8,40" stroke="${C.path}" stroke-width="3"/>${tx(10, 44, '上調', 'tl', { f: C.path, w: 700 })}` : ''}${s === 'd' && blocked ? `<path d="M-8,122 L8,122" stroke="${C.drug}" stroke-width="3"/>${tx(10, 126, '下降', 'tl', { f: C.drug, w: 700 })}` : ''}</g>
        ${s === 'p' ? tx(98, 166, '（表現↑）', 'tl', { f: C.path, w: 700 }) : ''}`;
    },
    brain(p, s, drug) {
      const res = s === 'p';
      const sig = [['胰島素', C.insulin, 70], ['leptin', '#b08a2e', 100], ['GLP-1', C.incretin, 130]];
      return `${A.brain(p, 110, 96, 1.25)}<ellipse cx="113" cy="110" rx="14" ry="9" fill="${res ? C.path : C.normal}" opacity=".55"/>${tx(84, 150, '下視丘', 'tl', { w: 700 })}
        ${sig.map(q => `${ar(p, `M262,${q[2]} Q190,${q[2]} 130,110`, q[1], q[1] === C.insulin ? 'ins' : q[1] === C.incretin ? 'inc' : 'ffa', s === 'd' && q[0] === 'GLP-1' ? 3.4 : 2, res && q[0] !== 'GLP-1' ? '4 4' : '')}${tx(268, q[2] + 4, q[0], 'tl', { f: q[1], w: 700 })}`).join('')}
        ${res ? `${bang(150, 96)}${tx(14, 26, '中樞胰島素／leptin 阻抗', 'tl', { f: C.path, w: 700 })}${ar(p, 'M110,160 Q110,190 150,200', C.path, 'path', 2.4)}${tx(156, 204, '食慾↑ → 體重↑ → 阻抗↑', 'tl', { f: C.path, w: 700 })}`
          : s === 'n' ? `${ar(p, 'M110,160 Q110,190 150,200', C.normal, 'ink', 2.4)}${tx(156, 204, '飽足 → 進食↓', 'tl', { f: C.normal, w: 700 })}`
            : `${pill(300, 30, abbr(drug), 'end')}${ar(p, 'M110,160 Q110,190 150,200', C.drug, 'drug', 2.4)}${tx(156, 204, '飽足↑ 食慾↓ → 體重↓', 'tl', { f: C.drug, w: 700 })}`}`;
    }
  };
  function scene(id, s, drug) {
    const p = P('s');
    const m = M.mech[id];
    const lab = `${m.name}：${({ n: '正常生理', p: '第二型糖尿病', d: '藥物介入 ' + (drug ? abbr(drug) : '') })[s]}`;
    const cap = s === 'n' ? m.cN.join('；') : s === 'p' ? '異常：' + m.cP.join('；') : `${abbr(drug)}：${m.drugNote[drug] || (coverOf(drug, id) || ['', '', '此藥不直接作用於這個缺陷'])[2]}`;
    return svgWrap(p, scenes[id](p, s, drug), lab, cap, s === 'n' ? '#2f6f75' : s === 'p' ? C.path : C.drug);
  }

  /* ======================================================================
     3. 器官間因果網絡
     ====================================================================== */
  const WB = { e1: 0, e2: 20, e3: 0, e4: -90, e5: 0, e6: 22, e7: 120, e8: 80, e9: 22, e10: 0, e11: 0, e12: 0, e13: 0, e14: 0, e15: 0, e16: 0, e17: 0, e18: 80, e19: -90 };
  const WP = { brain: [100, 80], gut: [100, 250], fat: [100, 430], beta: [330, 150], alpha: [330, 300], ffa: [330, 440], liver: [560, 200], muscle: [560, 420], hub: [720, 300], kidney: [720, 460] };
  const LAY = {
    wide: { w: 800, h: 560, pos: WP, bend: WB },
    narrow: { w: 430, h: 790, pos: Object.fromEntries(Object.keys(WP).map(k => [k, [WP[k][1] * .76 + 10, WP[k][0] * .96 - 26]])), bend: Object.assign(Object.fromEntries(Object.keys(WB).map(k => [k, -WB[k] * .8])), { e7: 80, e8: -36 }) }
  };
  function nodeArt(p, id, x, y) {
    const a = M.nodes[id].art;
    const plate = `<circle cx="${x}" cy="${y}" r="33" fill="var(--panel)" stroke="var(--line)" stroke-width="1.4"/>`;
    const art = a === 'brain' ? A.brain(p, x, y + 2, .56) : a === 'gut' ? A.gut(p, x, y, .44) : a === 'fat' ? A.fat(p, x, y, .62) : a === 'liver' ? A.liver(p, x + 2, y, .38) : a === 'muscle' ? A.muscle(p, x, y, .42) : a === 'kidney' ? A.kidney(p, x - 2, y, .5)
      : a === 'isletb' || a === 'isleta' ? `${A.islet(p, x, y, .8)}<circle cx="${x}" cy="${y}" r="${a === 'isleta' ? 24 : 10}" fill="none" stroke="${a === 'isleta' ? C.glucagon : C.insulin}" stroke-width="2.4"/>`
        : a === 'ffa' ? `${ffaMol(x - 20, y - 6, 1)}${ffaMol(x - 16, y + 10, .9)}`
          : `<circle cx="${x}" cy="${y}" r="28" fill="url(#${p}-vessel)" stroke="#c9534a" stroke-width="2.6"/>${hex(p, x - 9, y - 6)}${hex(p, x + 8, y - 4)}${hex(p, x, y + 9)}${hex(p, x - 12, y + 10, .8)}${hex(p, x + 13, y + 11, .8)}`;
    return `${plate}${art}`;
  }
  function netSvg(lay, chain, upto) {
    const L = LAY[lay], p = P('net'), pos = L.pos, steps = chain.steps;
    const shown = id => { const k = steps.indexOf(id); return k >= 0 && k <= upto; };
    const edges = M.edges.map(e => {
      const k = steps.indexOf(e.id); const inCh = k >= 0;
      const c = curve(pos[e.a], pos[e.b], 36, 40, (L.bend[e.id] || 0));
      const op = !inCh ? .07 : shown(e.id) ? 1 : .16, cur = inCh && k === upto && net.i !== null;
      const col = kindCol(e.kind), id = `${p}-${e.id}`;
      const lbl = (chain.id === 'all' ? cur : shown(e.id)) ? `<g class="elab"><rect x="${(c.lx - wlen(e.lab) * 6 - 6).toFixed(1)}" y="${(c.ly - 10).toFixed(1)}" width="${(wlen(e.lab) * 12 + 12).toFixed(1)}" height="19" rx="9.5" fill="var(--bg)" stroke="${col}" stroke-width="1"/><text x="${c.lx.toFixed(1)}" y="${(c.ly + 4).toFixed(1)}" text-anchor="middle" class="tl" fill="${col}" font-weight="700">${esc(e.lab)}</text></g>` : '';
      return `<g class="nedge${cur ? ' cur' : ''}" opacity="${op}" data-o3="edge" data-o3v="${e.id}" data-info="${esc(e.lab + '：' + e.info + '（' + M.evStyle[e.ev].name + '）')}"><title>${esc(e.lab)}</title><path d="${c.d}" stroke="transparent" stroke-width="14" fill="none"/>
        <path id="${id}" class="ln" d="${c.d}" stroke="${col}" stroke-width="${cur ? 4 : 2.6}" fill="none"${M.evStyle[e.ev].dash ? ` stroke-dasharray="${M.evStyle[e.ev].dash}"` : ''} marker-end="url(#${p}-a-${kindMk(e.kind)})"/>
        ${cur ? `<path class="sweep" d="${c.d}" stroke="${col}" stroke-width="7" fill="none" opacity=".22" stroke-linecap="round"/>${DM.reduceMotion() ? '' : `<circle r="5" fill="${col}"><animateMotion dur="1.4s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`}` : ''}${lbl}</g>`;
    });
    const used = new Set(); steps.forEach(s => { const e = M.edges.find(x => x.id === s); used.add(e.a); used.add(e.b); });
    const nodes = Object.keys(M.nodes).map(id => {
      const [x, y] = pos[id], n = M.nodes[id];
      return `<g class="nnode" opacity="${chain.id === 'all' || used.has(id) ? 1 : .3}">${nodeArt(p, id, x, y)}<text x="${x}" y="${y + 50}" text-anchor="middle" class="nl">${esc(n.name)}</text><text x="${x}" y="${y + 64}" text-anchor="middle" class="ns">${esc(n.sub)}</text></g>`;
    }).join('');
    return `<svg class="o3 o3net-${lay} art" viewBox="0 0 ${L.w} ${L.h}" role="img" aria-label="器官間因果網絡：${esc(chain.name)}">${A.defs(p)}${nodes}${edges.join('')}${disc(L.h - 6, L.w)}</svg>`;
  }
  function netInner() {
    const ch = M.chains.find(c => c.id === st.chain) || M.chains[0];
    const upto = net.i === null ? ch.steps.length - 1 : net.i;
    const e = net.i === null ? null : M.edges.find(x => x.id === ch.steps[net.i]);
    const evc = { S: 'ev-p', I: 'ev-i', H: 'ev-h' };
    const desc = ch.desc === 'tox0' ? M.tox[0] : ch.desc === 'tox1' ? M.tox[1] : M.chainDesc[ch.desc];
    const step = e ? `<b>${net.i + 1}／${ch.steps.length}　${esc(M.nodes[e.a].name)} → ${esc(M.nodes[e.b].name)}：${esc(e.lab)}</b> <span class="ev ${evc[e.ev]}">${M.evStyle[e.ev].name}</span><br>${esc(e.info)}${net.i === ch.steps.length - 1 ? `<br><b>小結：</b>${esc(ch.sum)}${ch.loop ? '　<b style="color:var(--path)">↻ 回到起點，形成惡性循環</b>' : ''}` : ''}`
      : `<b>小結：</b>${esc(ch.sum)}<br><span class="muted">按「▶ 播放」逐步顯示因果箭頭，或點選任一箭頭看說明。</span>`;
    return `<div class="o3net2">
      <div class="fig o3netfig">${netSvg('wide', ch, upto)}${netSvg('narrow', ch, upto)}</div>
      <aside class="o3netside">
        <div class="o3chs" role="group" aria-label="故事線">${M.chains.map(c => `<button type="button" class="o3ch${c.id === ch.id ? ' on' : ''}" data-o3="chain" data-o3v="${c.id}" aria-pressed="${c.id === ch.id}"><b>${esc(c.name)}</b><small>${esc(c.sub)}・${c.sec}</small></button>`).join('')}</div>
        <div class="o3chd">${ui().layered(desc)}</div>
        <div class="row o3netbtn"><button type="button" class="btn small" data-o3="netplay">${net.playing ? '❚❚ 暫停' : '▶ 播放'}</button><button type="button" class="btn small ghost" data-o3="netstep" data-o3v="-1">◀ 上一步</button><button type="button" class="btn small ghost" data-o3="netstep" data-o3v="1">下一步 ▶</button><button type="button" class="btn small ghost" data-o3="netreplay">↺</button></div>
        <p class="o3step" aria-live="polite">${step}</p>
      </aside></div>`;
  }
  function netStop() { clearInterval(net.timer); net.timer = null; net.playing = false; }
  function netRefresh() { const w = document.getElementById('o3-netw'); if (w) w.innerHTML = netInner(); const b = document.querySelector('[data-o3="netplay"]'); if (b) b.textContent = net.playing ? '❚❚ 暫停' : '▶ 播放'; }
  function netPlay() {
    const ch = M.chains.find(c => c.id === st.chain);
    if (net.playing) { netStop(); netRefresh(); return; }
    if (net.i === null || net.i >= ch.steps.length - 1) net.i = 0;
    net.playing = true; netRefresh();
    net.timer = setInterval(() => {
      if (!document.getElementById('o3-netw')) { netStop(); return; }
      if (net.i >= ch.steps.length - 1) { netStop(); netRefresh(); return; }
      net.i++; netRefresh();
    }, DM.reduceMotion() ? 3600 : 2600);
  }

  /* ======================================================================
     4. Pathophysiology Lab（定性）
     ====================================================================== */
  function labModel(def, drugs) {
    const has = k => def.includes(k);
    const ch = {};
    const mk = (key, dir, reasons) => { ch[key] = { dir: reasons.length ? dir : 0, reasons, drug: null, extra: [] }; };
    mk('hgp', 1, ['liver', 'alpha', 'fat', 'beta'].filter(has));
    mk('reab', 1, ['kidney'].filter(has));
    mk('mus', -1, ['muscle', 'fat', 'beta'].filter(has));
    mk('ffa', 1, ['fat', 'beta'].filter(has));
    mk('ins', -1, ['beta'].filter(has));
    mk('inc', -1, ['gut'].filter(has));
    mk('gcg', 1, ['alpha'].filter(has));
    mk('app', 1, ['brain'].filter(has));
    mk('urine', 0, []);
    if (!has('beta') && ['liver', 'muscle', 'fat'].some(has)) { ch.ins.dir = 1; ch.ins.comp = true; }
    if (has('kidney')) { ch.urine.dir = -1; ch.urine.reasons = ['kidney']; }
    drugs.forEach(d => {
      Object.keys(ch).forEach(k => {
        const c = ch[k]; if (!c.reasons.length) return;
        if (d === 'sglt2i' && ['hgp', 'gcg', 'ffa'].includes(k)) return;
        const lv = Math.max(0, ...c.reasons.map(r => (coverOf(d, r) || [0])[0]));
        if (lv) { c.drug = c.drug ? c.drug : []; c.drug.push([d, lv]); }
      });
      if (d === 'sglt2i') { ch.urine.dir = 1; ch.urine.drugOnly = true; ch.urine.drug = [[d, 2]]; ch.hgp.extra.push('SGLT2i：升糖素與肝臟產糖代償性↑'); ch.gcg.extra.push('SGLT2i：升糖素代償性↑'); }
      if (d === 'su' || d === 'glinide') ch.ins.extra.push(abbr(d) + '：不依血糖刺激分泌（低血糖風險）');
      if (d === 'insulin') ch.ins.extra.push('外源胰島素補充（低血糖、體重↑）');
    });
    const ir = ['liver', 'muscle', 'fat'].some(has);
    let bg;
    if (!def.length) bg = { k: 'n', t: '平衡', d: '流入與流出由胰島素與升糖素即時調整，血糖維持在狹窄範圍。' };
    else if (!has('beta')) bg = { k: 'c', t: '代償中', d: ir ? 'β 細胞若能增加分泌（高胰島素血症）代償，血糖可能仍接近正常：這是胰島素阻抗的代償期。加上「β 細胞」缺陷，看看會發生什麼。' : (has('kidney') && def.length === 1 ? '腎臟再吸收增加本身不會引起高血糖，主要是「維持」已存在的高血糖。' : '單一調控缺陷時，正常的 β 細胞仍可部分代償；高血糖需要 β 細胞代償失敗。') };
    else bg = { k: 'h', t: '傾向高血糖', d: def.length > 1 ? '胰島素阻抗或其他缺陷加上 β 細胞無法代償 → 流入無法被壓低、流出無法增加。' : '胰島素分泌不足本身即造成流入抑制不足、流出下降。' };
    const edges = M.edges.filter(e => e.need.every(has));
    return { ch, bg, edges };
  }
  const chName = { hgp: '肝臟產糖', reab: '腎臟再吸收', mus: '肌肉攝糖', ffa: '脂肪酸 FFA', ins: '胰島素作用', inc: '腸泌素效應', gcg: '升糖素', app: '食慾／體重', urine: '尿糖排出' };
  const dirWord = (c, k) => k === 'ins' && c.comp ? '代償性↑' : c.dir > 0 ? '增加' : c.dir < 0 ? (k === 'urine' ? '受限' : k === 'ins' ? '相對不足' : '減少') : '正常';
  function labSvg(def, drugs, compact) {
    const p = P('lab'), m = labModel(def, drugs), ch = m.ch;
    const col = c => c.drug || c.drugOnly ? C.drug : c.dir ? C.path : C.glucose;
    const wd = c => c.dir > 0 ? 9 : c.dir < 0 ? 2.4 : 5;
    const lane = (k, d, lx, ly, anchorEnd, isG) => {
      const c = ch[k]; const w = k === 'urine' ? (c.drugOnly ? 9 : 1.6) : c.drug && c.dir && !c.drugOnly ? (c.dir > 0 ? 6.5 : 3.6) : wd(c);
      const id = `${p}-${k}`;
      const halo = c.dir ? `<path d="${d}" stroke="${c.drug ? C.drug : C.path}" stroke-width="${w + 9}" opacity=".18" fill="none" stroke-linecap="round"${c.drug && !c.drugOnly ? ' stroke-dasharray="6 4"' : ''}/>` : '';
      const s = k === 'urine' && !c.drugOnly ? (c.dir < 0 ? '受限（閾值上調）' : '≈0（低於腎閾值）') : c.drug && !c.drugOnly ? `${dirWord(c, k)}・藥：部分改善` : c.drugOnly ? '藥物增加尿糖' : dirWord(c, k);
      return `<g data-lk="${k}" data-info="${esc(chName[k] + '：' + s + (c.reasons.length ? '（來源：' + c.reasons.map(r => M.mech[r].short).join('、') + '）' : ''))}">${halo}<path id="${id}" d="${d}" stroke="${isG === false ? col(c) : C.glucose}" stroke-width="${w}" fill="none" stroke-linecap="round"${k === 'urine' && !c.drugOnly ? ' stroke-dasharray="4 4"' : ''} marker-end="url(#${p}-a-${isG === false ? (c.drug ? 'drug' : c.dir ? 'path' : 'ink') : 'glc'})"/>${isG !== false && !compact && !(k === 'urine' && !c.drugOnly) ? A.particles(p, id, c.dir > 0 ? 3 : c.dir < 0 ? 1 : 2, 2.6) : ''}
        ${tx(lx, ly, chName[k], 'tl', { a: anchorEnd ? 'end' : 'start', w: 700 })}${tx(lx, ly + 15, (c.dir || c.drugOnly ? (c.drug && !c.drugOnly ? '' : c.dir > 0 ? '↑ ' : '↓ ') : '') + s, 'tl', { a: anchorEnd ? 'end' : 'start', f: c.drug || c.drugOnly ? C.drug : c.dir ? C.path : 'var(--muted)', w: c.dir ? 700 : 400 })}</g>`;
    };
    const bgc = m.bg.k === 'h' ? C.path : m.bg.k === 'c' ? '#b07a12' : C.normal;
    return `<svg class="o3 o3lab art" viewBox="0 0 440 420" role="img" aria-label="Pathophysiology Lab 定性模型">${A.defs(p)}
      ${A.liver(p, 56, 120, .44)}${A.gut(p, 56, 214, .4)}${A.kidney(p, 50, 306, .44)}
      ${A.muscle(p, 392, 130, .44)}${A.brain(p, 392, 222, .44)}${A.bladder(p, 220, 384, .8)}${A.fat(p, 392, 316, .5)}
      ${lane('hgp', 'M92,132 Q150,150 176,186', 96, 100)}
      <g data-info="腸道吸收（示意固定的進食量）"><path id="${p}-meal" d="M92,214 L170,214" stroke="${C.glucose}" stroke-width="5" fill="none" stroke-linecap="round" marker-end="url(#${p}-a-glc)"/>${tx(96, 244, '腸道吸收', 'tl', { w: 700 })}${tx(96, 258, '（示意進食）', 'tl', { f: 'var(--muted)' })}</g>
      ${lane('reab', 'M84,300 Q150,280 178,244', 74, 340)}
      ${lane('mus', 'M262,190 Q320,150 360,140', 304, 104, false)}
      <g data-info="大腦用糖不需要胰島素"><path d="M268,216 L350,220" stroke="${C.glucose}" stroke-width="4" fill="none" marker-end="url(#${p}-a-glc)"/>${tx(296, 250, '大腦用糖', 'tl', { w: 700 })}</g>
      ${lane('urine', 'M220,262 L220,354', 232, 304)}
      ${(() => { const c = ch.ffa; const on = c.dir > 0; const cc = c.drug ? C.drug : on ? C.path : 'var(--muted)'; return `<g data-lk="ffa" data-info="${esc('游離脂肪酸：' + dirWord(c, 'ffa') + (c.reasons.length ? '（來源：' + c.reasons.map(r => M.mech[r].short).join('、') + '）' : ''))}"><rect x="300" y="352" width="132" height="40" rx="8" fill="var(--bg)" stroke="${C.ffa}" stroke-width="1.4"/>${ffaMol(308, 368, .7)}<text x="340" y="368" class="tl" font-weight="700" fill="${C.ffa}">脂肪酸 FFA</text><text x="308" y="385" class="tl" font-weight="700" fill="${cc}">${on ? (c.drug ? '↑ 藥：部分改善' : '↑ → 肝・肌・β') : '正常'}</text></g>${on ? `${ffaMol(70, 158, .6)}<text x="96" y="162" class="tl" fill="${C.ffa}" font-weight="700">FFA</text>${ffaMol(352, 168, .6)}<text x="378" y="172" class="tl" fill="${C.ffa}" font-weight="700">FFA</text>` : ''}`; })()}
      <g><circle cx="220" cy="214" r="48" fill="url(#${p}-vessel)" stroke="#c9534a" stroke-width="3" filter="url(#${p}-sh)"/>
        <text x="220" y="206" text-anchor="middle" class="hubt">血糖</text><text x="220" y="226" text-anchor="middle" class="hubs" fill="${bgc}" font-weight="700">${m.bg.t}</text></g>
      <g transform="translate(126,22)">${['ins', 'gcg', 'inc', 'app'].map((k, i) => { const c = ch[k]; const cc = c.drug ? C.drug : c.dir || c.comp ? C.path : C.normal; const hue = { ins: C.insulin, gcg: C.glucagon, inc: C.incretin, app: '#8a5a7a' }[k]; return `<g transform="translate(${i * 70},0)" data-lk="${k}" data-info="${esc(chName[k] + '：' + dirWord(c, k) + (c.extra.length ? '；' + c.extra.join('；') : ''))}"><rect x="-4" y="-14" width="66" height="44" rx="8" fill="var(--bg)" stroke="${hue}" stroke-width="1.4"/><text x="29" y="2" text-anchor="middle" class="tl" fill="${hue}" font-weight="700">${{ ins: '胰島素', gcg: '升糖素', inc: '腸泌素', app: '食慾' }[k]}</text><text x="29" y="20" text-anchor="middle" class="tl" fill="${cc}" font-weight="700">${c.dir > 0 || c.comp ? '↑' : c.dir < 0 ? '↓' : '－'}${c.drug ? ' 藥' : ''}</text></g>`; }).join('')}</g>
      ${disc(416, 440, '定性示意，不代表數值')}</svg>`;
  }
  function labOut(def, drugs) {
    const m = labModel(def, drugs), ch = m.ch;
    const li = (k) => { const c = ch[k]; return `<li><b>${chName[k]}：${dirWord(c, k)}</b>${c.reasons.length ? `　← ${c.reasons.map(r => `${NUM[M.mech[r].n]}${M.mech[r].short}`).join('、')}` : ''}${c.drug && !c.drugOnly ? `<br><span style="color:var(--drug)">藥物介入：${c.drug.map(x => `${abbr(x[0])}（${x[1] === 2 ? '主要' : '次要／間接'}）`).join('、')}</span>` : ''}${c.extra.length ? `<br><span style="color:var(--drug)">${c.extra.map(esc).join('；')}</span>` : ''}</li>`; };
    const grp = [
      ['葡萄糖流入增加', ['hgp', 'reab'].filter(k => ch[k].dir > 0)],
      ['葡萄糖利用下降', ['mus', 'ffa'].filter(k => ch[k].dir)],
      ['尿糖排泄受到限制', ['urine'].filter(k => ch[k].dir < 0 || ch[k].drugOnly)],
      ['內分泌訊號異常', ['ins', 'gcg', 'inc', 'app'].filter(k => ch[k].dir || ch[k].comp)]
    ];
    const untreated = def.filter(d => !drugs.some(g => coverOf(g, d)));
    const hitK = Object.keys(ch).filter(k => ch[k].drug && !ch[k].drugOnly);
    const hit = hitK.map(k => `${chName[k]}（${ch[k].drug.map(x => abbr(x[0])).join('、')}）`).concat(ch.urine.drugOnly ? [`尿糖排出（${abbr('sglt2i')} 增加）`] : []);
    let extras = [...new Set([].concat(...Object.keys(ch).map(k => ch[k].extra)))];
    if (extras.includes('SGLT2i：升糖素與肝臟產糖代償性↑')) extras = extras.filter(x => x !== 'SGLT2i：升糖素代償性↑');
    const chg = labChg ? `<p class="o3chg">剛才：${esc(labChg.act)} → ${labChg.keys.length ? esc(labChg.keys.map(k => chName[k]).join('、')) + ' 有變化' : '圖上沒有變化'}${labChg.bg ? `；血糖狀態：${esc(labChg.bg)}` : ''}</p>` : '';
    const items = grp.filter(g => g[1].length).map(g => `<div><h4>${g[0]}</h4><ul>${g[1].map(li).join('')}</ul></div>`).join('')
      + (m.edges.length ? `<div><h4>器官間的交互影響</h4><ul>${m.edges.map(e => `<li><b>${esc(M.nodes[e.a].name)} → ${esc(M.nodes[e.b].name)}</b>：${esc(e.lab)} <span class="ev ${({ S: 'ev-p', I: 'ev-i', H: 'ev-h' })[e.ev]}">${M.evStyle[e.ev].name}</span></li>`).join('')}</ul></div>` : '')
      + (drugs.length ? `<div><h4>各藥作用在目前開啟的哪些缺陷</h4><p>${drugs.map(d => `<b>${esc(dname(d))}</b>：${Object.keys(DM.drugById[d].cover).filter(k => def.includes(k)).map(k => `${M.mech[k].short}（${DM.drugById[d].cover[k][0] === 2 ? '主要' : '次要'}）`).join('、') || '對目前開啟的缺陷沒有直接作用'}`).join('<br>')}</p></div>` : '');
    return `<div class="o3labsum">${chg}
        <p><b>藥物介入的環節：</b>${drugs.length ? (hit.length ? esc(hit.join('、')) : '對目前開啟的缺陷沒有直接作用') : '尚未加入藥物'}</p>
        ${extras.length ? `<p><b>需注意的代償或風險：</b>${esc(extras.join('；'))}</p>` : ''}
        ${drugs.length && def.length ? `<p><b>仍未被藥物介入的缺陷：</b>${untreated.length ? esc(untreated.map(d => M.mech[d].short).join('、')) : '沒有（不代表已經足夠）'}</p>` : ''}
      </div>
      ${items ? `<details class="deep"><summary>展開逐項說明</summary><div class="deepb o3labout">${items}</div></details>` : ''}
      <p class="note">藥物介入只代表作用在這個環節、部分改善，不代表恢復正常；作用的機轉越多，不等於臨床療效越好，療效、低血糖、體重與心腎結局要看臨床試驗。本模型不預測血糖下降幅度。</p>`;
  }


  /* ======================================================================
     5. 記憶與臨床推理
     ====================================================================== */
  const Q = { blank: {}, blankChk: false, match: {}, matchChk: false, tf: {}, order: {}, orderChk: {}, dmIdx: 0, dmSel: [], dmChk: false, cs: {}, gen: {} };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LET = 'ABCDEFGH';
  const blankOrder = shuffle(IDS);
  const matchOpts = shuffle(IDS);
  M.orders.forEach(o => { Q.order[o.id] = shuffle(o.s.map((_, i) => i)); });
  const dmItems = IDS.map(id => ['m', id]).concat(DM.drugOrder.map(id => ['d', id]));
  const wr = id => ui().S.wrong.includes(id);
  const mark = (id, ok) => { if (ok && st.qtab === 'wrong' && wr(id)) Q.msg = '答對了，這題已從錯題中移除。'; ok ? ui().clearWrong(id) : ui().markWrong(id); };

  function blankSvg() {
    const p = P('bk'), o = { stage: 8, view: 'n', drug: null };
    const off = { brain: [-44, -18], liver: [-46, -26], beta: [-26, -22], alpha: [26, -6], kidney: [34, -12], fat: [-38, 6], gut: [44, 10], muscle: [-40, 0] };
    const marks = IDS.map(id => { const a = B[id], L = LET[blankOrder.indexOf(id)], x = a[0] + off[id][0], y = a[1] + off[id][1]; const ans = Q.blank[L]; const ok = Q.blankChk ? ans === id : null; return `<g><circle cx="${x}" cy="${y}" r="13" fill="${ok === null ? '#4a5f78' : ok ? '#1d6b37' : C.path}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="cnum">${L}</text></g>`; }).join('');
    return `<svg class="o3 art" viewBox="0 0 420 610" role="img" aria-label="空白人體圖">${A.defs(p)}${bodyLayer(p, o).replace(/<text[^>]*class="hub[ts]"[^>]*>[^<]*<\/text>/g, '')}${marks}${disc(606, 420)}</svg>`;
  }
  function qBlank() {
    return `<p>人體圖上 A–H 各代表八重奏的哪一項缺陷？（α、β 細胞都在胰島放大圖中）</p>
      <div class="o3q2"><div class="fig">${blankSvg()}</div><div>${LET.split('').map(L => { const ans = Q.blank[L], id = blankOrder[LET.indexOf(L)]; const ok = Q.blankChk ? ans === id : null; return `<label class="o3sel${ok === null ? '' : ok ? ' ok' : ' no'}"><b>${L}</b><select data-o3sel="blank" data-o3v="${L}"><option value="">選擇缺陷…</option>${IDS.map(x => `<option value="${x}"${ans === x ? ' selected' : ''}>${NUM[M.mech[x].n]} ${esc(M.mech[x].name)} ${M.mech[x].dir}</option>`).join('')}</select>${ok === false ? `<small>正解：${esc(M.mech[id].name)}（${esc(M.mech[id].place)}）</small>` : ''}</label>`; }).join('')}
      <div class="row"><button type="button" class="btn small" data-o3="qchk" data-o3v="blank">檢查答案</button><button type="button" class="btn small ghost" data-o3="qreset" data-o3v="blank">重做</button></div></div></div>`;
  }
  function qMatch() {
    return `<p>每個部位的缺陷，<b>如何造成高血糖</b>？選出正確的因果說明。</p>${IDS.map(id => { const ans = Q.match[id]; const ok = Q.matchChk ? ans === id : null; return `<label class="o3sel wide${ok === null ? '' : ok ? ' ok' : ' no'}"><b>${esc(M.mech[id].place)}</b><select data-o3sel="match" data-o3v="${id}"><option value="">選擇…</option>${matchOpts.map(x => `<option value="${x}"${ans === x ? ' selected' : ''}>${esc(M.match[x])}</option>`).join('')}</select>${ok === false ? `<small>正解：${esc(M.match[id])}</small>` : ''}</label>`; }).join('')}
      <div class="row"><button type="button" class="btn small" data-o3="qchk" data-o3v="match">檢查答案</button><button type="button" class="btn small ghost" data-o3="qreset" data-o3v="match">重做</button></div>`;
  }
  const tfItem = t => { const a = Q.tf[t.id]; return `<div class="o3tf${a ? (a === t.a ? ' ok' : ' no') : ''}"><p>${esc(t.s)}</p><div class="row"><button type="button" class="btn small ${a === 'n' ? '' : 'ghost'}" data-o3="tf" data-o3v="${t.id}" data-o3a="n"${a ? ' disabled' : ''}>正常生理</button><button type="button" class="btn small ${a === 'p' ? '' : 'ghost'}" data-o3="tf" data-o3v="${t.id}" data-o3a="p"${a ? ' disabled' : ''}>第二型糖尿病異常</button></div>${a ? `<p class="note"><b>${a === t.a ? '答對。' : '答錯，已加入錯題。'}</b>${esc(t.e)}</p>` : ''}</div>`; };
  const orderItem = o => { const cur = Q.order[o.id], chk = Q.orderChk[o.id]; const ok = chk ? cur.every((v, i) => v === i) : null; return `<div class="o3ord${ok === null ? '' : ok ? ' ok' : ' no'}"><b>${esc(o.t)}</b><ol>${cur.map((v, i) => `<li><span>${esc(o.s[v])}</span><span class="mv"><button type="button" class="fbb" data-o3="omv" data-o3v="${o.id}" data-o3a="${i},-1"${i === 0 ? ' disabled' : ''} aria-label="上移">▲</button><button type="button" class="fbb" data-o3="omv" data-o3v="${o.id}" data-o3a="${i},1"${i === cur.length - 1 ? ' disabled' : ''} aria-label="下移">▼</button></span></li>`).join('')}</ol><div class="row"><button type="button" class="btn small" data-o3="ochk" data-o3v="${o.id}">檢查順序</button>${ok === false ? `<span class="note">還不對：${o.s.map((s, i) => `${i + 1}. ${esc(s)}`).join(' → ')}</span>` : ok ? '<span class="note">順序正確。試著不看畫面，把每一步的「為什麼」講出來。</span>' : ''}</div></div>`; };
  function dmItem(it) {
    const [k, id] = it;
    const opts = k === 'm' ? DM.drugOrder : IDS;
    const ans = k === 'm' ? DM.drugOrder.filter(d => (coverOf(d, id) || [0])[0] === 2) : Object.keys(DM.drugById[id].cover).filter(m => DM.drugById[id].cover[m][0] === 2);
    const q = k === 'm' ? `哪些藥物對「${NUM[M.mech[id].n]}${M.mech[id].name} ${M.mech[id].dir}」有<b>主要</b>作用？（可複選）` : `「${esc(dname(id))}」主要作用在哪些缺陷？（可複選）`;
    const sel = Q.dmSel, chk = Q.dmChk;
    const ok = chk ? ans.length === sel.length && ans.every(a => sel.includes(a)) : null;
    const sec = k === 'm' ? DM.drugOrder.filter(d => (coverOf(d, id) || [0])[0] === 1) : Object.keys(DM.drugById[id].cover).filter(m => DM.drugById[id].cover[m][0] === 1);
    return `<div class="o3dm"><p>${q}</p><div class="chips">${opts.map(o => `<button type="button" class="chip drugc${chk ? (ans.includes(o) ? ' right' : sel.includes(o) ? ' wrongc' : '') : ''}" data-o3="dmpick" data-o3v="${o}" aria-pressed="${sel.includes(o)}"${chk ? ' disabled' : ''}>${k === 'm' ? esc(abbr(o)) : NUM[M.mech[o].n] + esc(M.mech[o].short)}</button>`).join('')}</div>
      ${chk ? `<p class="${ok ? 'okbox' : 'note'}"><b>${ok ? '答對。' : '還不完整，已加入錯題。'}</b>主要：${ans.map(a => k === 'm' ? esc(abbr(a)) : esc(M.mech[a].short)).join('、') || '無'}${sec.length ? `；次要或間接：${sec.map(a => k === 'm' ? esc(abbr(a)) : esc(M.mech[a].short)).join('、')}` : ''}。${k === 'd' ? '一種藥作用的機轉多，不代表療效較好。' : ''}</p>` : ''}
      <div class="row"><button type="button" class="btn small" data-o3="dmchk"${chk ? ' disabled' : ''}>檢查</button><button type="button" class="btn small ghost" data-o3="dmnext">下一題（${Q.dmIdx + 1}／${dmItems.length}）</button></div></div>`;
  }
  const csItem = (c, qi) => { const q = c.qs[qi], key = c.id + '-' + qi, a = Q.cs[key]; return `<div class="quiz o3cs"><p><b>Q${qi + 1}.</b> ${esc(q.q)}</p>${q.o.map((o, i) => `<button type="button" class="opt${a !== undefined ? (i === q.a ? ' right' : i === a ? ' wrong' : '') : ''}" data-o3="cs" data-o3v="${key}" data-o3a="${i}"${a !== undefined ? ' aria-disabled="true"' : ''}>${esc(o)}</button>`).join('')}${a !== undefined ? `<p class="note"><b>${a === q.a ? '答對。' : '答錯，已加入錯題。'}</b>${esc(q.e)}</p>` : ''}</div>`; };
  function qWrong() {
    const ids = ui().S.wrong.filter(x => x.startsWith('o3-'));
    const msg = Q.msg ? `<p class="okbox" role="status">${Q.msg}</p>` : ''; Q.msg = '';
    if (!ids.length) return msg + '<p class="okbox">目前沒有 Module 3 的錯題。完成上面的練習後，答錯的題目會集中在這裡。</p>';
    return msg + `<p class="note">再答對一次就會從錯題中移除。也會出現在「複習 → 錯題回顧」的總數中。</p>` + ids.map(w => {
      const [, kind, a, b] = w.split('-');
      if (kind === 'tf') { const t = M.tf.find(x => x.id === a); if (!t) return ''; return tfItem(t); }
      if (kind === 'or') { const o = M.orders.find(x => x.id === a); if (!o) return ''; return orderItem(o); }
      if (kind === 'cs') { const c = M.cases.find(x => x.id === a); if (!c) return ''; return `<div class="panel"><p class="note">${esc(c.t)}</p>${csItem(c, +b)}</div>`; }
      if (kind === 'blank' || kind === 'match' || kind === 'dm') {
        const id = kind === 'dm' ? b : a;
        let g = Q.gen[w];
        if (!g) {
          if (kind === 'dm' && a === 'd') { const ms = Object.keys(DM.drugById[id].cover).filter(m => DM.drugById[id].cover[m][0] === 2); const cor = ms[0]; const others = shuffle(IDS.filter(x => !ms.includes(x))).slice(0, 3); const o = shuffle([cor].concat(others)); g = { q: `「${dname(id)}」主要作用在下列哪一項缺陷？`, o: o.map(x => M.mech[x].name + ' ' + M.mech[x].dir), a: o.indexOf(cor), e: `主要作用：${ms.map(x => M.mech[x].short).join('、')}。` }; }
          else if (kind === 'dm') { const ds = DM.drugOrder.filter(d => (coverOf(d, id) || [0])[0] === 2); const cor = ds[0]; const others = shuffle(DM.drugOrder.filter(x => !ds.includes(x))).slice(0, 3); const o = shuffle([cor].concat(others)); g = { q: `下列哪一類藥對「${M.mech[id].name} ${M.mech[id].dir}」有主要作用？`, o: o.map(dname), a: o.indexOf(cor), e: `主要作用的藥物：${ds.map(abbr).join('、')}。` }; }
          else { const others = shuffle(IDS.filter(x => x !== id)).slice(0, 3); const o = shuffle([id].concat(others)); g = kind === 'blank' ? { q: `位於「${M.mech[id].place}」的八重奏缺陷是？`, o: o.map(x => M.mech[x].name + ' ' + M.mech[x].dir), a: o.indexOf(id), e: M.mech[id].cP.join('；') } : { q: `「${M.mech[id].place}」的缺陷如何造成高血糖？`, o: o.map(x => M.match[x]), a: o.indexOf(id), e: M.match[id] }; }
          Q.gen[w] = g;
        }
        const a2 = Q.cs[w];
        return `<div class="quiz o3cs"><p>${esc(g.q)}</p>${g.o.map((o, i) => `<button type="button" class="opt${a2 !== undefined ? (i === g.a ? ' right' : i === a2 ? ' wrong' : '') : ''}" data-o3="gen" data-o3v="${w}" data-o3a="${i}">${esc(o)}</button>`).join('')}${a2 !== undefined ? `<p class="note"><b>${a2 === g.a ? '答對，已移除。' : '再想一想。'}</b>${esc(g.e)}</p>` : ''}</div>`;
      }
      return '';
    }).join('');
  }
  const qTabs = [['blank', '空白人體圖'], ['match', '器官⇄機轉配對'], ['tf', '正常或異常'], ['order', '因果排序'], ['dm', '機轉⇄藥物'], ['case', '臨床病例'], ['wrong', '錯題復習']];
  function quizInner() {
    const t = st.qtab, nW = ui().S.wrong.filter(x => x.startsWith('o3-')).length;
    const body = t === 'blank' ? qBlank() : t === 'match' ? qMatch() : t === 'tf' ? M.tf.map(tfItem).join('') : t === 'order' ? M.orders.map(orderItem).join('') : t === 'dm' ? dmItem(dmItems[Q.dmIdx]) : t === 'case' ? M.cases.map(c => `<div class="panel o3case"><b>病例</b><p>${esc(c.t)}</p>${c.qs.map((_, i) => csItem(c, i)).join('')}</div>`).join('') : qWrong();
    return `<div class="seg o3tabs" role="tablist">${qTabs.map(x => `<button type="button" role="tab" data-o3="qtab" data-o3v="${x[0]}" aria-pressed="${t === x[0]}">${x[1]}${x[0] === 'wrong' && nW ? `（${nW}）` : ''}</button>`).join('')}</div><div class="o3qbody">${body}</div>`;
  }

  /* ======================================================================
     6. 頁面
     ====================================================================== */
  /* 3.1–3.3：每一階段一節。左圖右重點，下方是該階段新加入角色的「正常｜第二型糖尿病」對照卡 */
  function figInner(k) {
    const o = { stage: k, view: st.view === 'n' ? 'n' : 'p', drug: null, mem: false, focus: M.stages.find(x => x.id === k).ids };
    return `${mainFigWide(o)}${mainFigNarrow(o)}`;
  }
  function mechCard(id) {
    const m = M.mech[id];
    return `<article class="o3mc${st.sel === id ? ' on' : ''}" id="o3c-${id}" style="--oc:${DM.organById[id].color}">
      <h3><span class="o3mcn">${NUM[m.n]}</span>${esc(m.name)} ${m.dir}<small>${esc(m.place)}</small></h3>
      <div class="compare3 o3cmp o3mc2">
        <div class="fig stage-n" style="padding:0"><p class="stg"><span class="stn">1</span>正常生理</p>${scene(id, 'n')}</div>
        <div class="fig stage-p" style="padding:0"><p class="stg"><span class="stn">2</span>第二型糖尿病</p>${scene(id, 'p')}</div>
      </div>
      <p class="o3mcl"><b>對血糖的影響：</b>${esc(m.result.bg)}</p>
      <button type="button" class="btn small ghost" data-o3="deep" data-o3v="${id}">3.4 看分子機轉 →</button>
    </article>`;
  }
  function stageSec(k) {
    const sg = M.stages.find(x => x.id === k);
    const done = M.stages.filter(x => x.id < k).reduce((a, x) => a.concat(x.ids), []);
    const prog = `<div class="o3prog" role="img" aria-label="模型進度：${esc(sg.name)}，新加入 ${sg.ids.map(id => M.mech[id].place).join('、')}">${M.stages.map(g => `<div class="o3pgrp${g.id === k ? ' cur' : ''}"><span class="o3pgl">${SECOF[g.id]} ${g.name}</span><div class="o3picons">${g.ids.map(id => `<span class="o3pi ${sg.ids.includes(id) ? 'new' : done.includes(id) ? 'prev' : 'later'}" title="${esc(M.mech[id].place)}">${DM.homeArt.organ(id)}<small>${esc(DM.organById[id].name)}</small></span>`).join('')}</div></div>`).join('<span class="o3parr" aria-hidden="true">→</span>')}</div>`;
    const inner = `<div class="nofb"><p class="note" style="border:0;padding:0;margin-top:-6px">${esc(sg.src)}</p>
      ${prog}
      <div class="o3stage2"><ul class="o3pts">${sg.pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="okbox" style="margin:0"><b>關鍵：</b>${esc(sg.key)}</p></div>
      <div class="o3mcs">${sg.ids.map(mechCard).join('')}</div></div>`;
    return inner;
  }
  /* 3.4：選一個缺陷，只看一條「細胞 → 分子」的線：逐步分子圖 → 正常｜失常兩欄 → 其餘收合 */
  function detailInner() {
    const id = st.sel, m = M.mech[id], o = DM.octetById[id], pick = ui().pick, fmt = ui().fmt, lay = ui().layered;
    const l = DM.lessonById[DM.lessonOfOctet[id]];
    const hint = { beta: '代償與衰退、K-ATP、cAMP', liver: '肝醣分解、糖質新生', muscle: '胰島素受體、IRS、PI3K、Akt、GLUT4', fat: '脂肪分解、FFA', alpha: '升糖素', gut: 'GLP-1、GIP、DPP-4', kidney: 'SGLT2、腎閾值', brain: '中樞食慾調控' };
    const deep = (t2, inner, attrs) => `<details class="deep" ${attrs || ''}><summary>${t2}</summary><div class="deepb">${inner}</div></details>`;
    const stepLi = (k, i) => l.steps[k] ? `<li><b class="sn">${i + 1}</b><div><b>${DM.stepLabels[i][1]}</b>${lay(l.steps[k])}</div></li>` : '';
    const keys = DM.stepLabels.map(x => x[0]);
    const steps = `<ol class="steps">${keys.slice(0, 7).map((k, i) => stepLi(k, i)).join('')}</ol>
      ${deep('第 8–12 步：藥物、臨床限制與病例', `<ol class="steps" start="8">${keys.slice(7).map((k, i) => stepLi(k, i + 7)).join('')}</ol><p class="note">藥物的完整比較在 3.6 與 Module 4。</p>`)}`;
    return `<div class="o3pick2" role="group" aria-label="選擇缺陷">${M.stages.map(sg => `<div class="o3pg"><span class="o3gl">${SECOF[sg.id]} ${sg.name}</span>${sg.ids.map(x => `<button type="button" class="chip organ" data-o3="sel" data-o3v="${x}" aria-pressed="${x === id}" style="${x === id ? `background:${DM.organById[x].color};border-color:${DM.organById[x].color};color:#fff` : `border-color:${DM.organById[x].color};color:${DM.organById[x].color}`}">${NUM[M.mech[x].n]} ${esc(M.mech[x].short)}<small>${esc(hint[x])}</small></button>`).join('')}</div>`).join('')}</div>
      <section class="panel o3det" style="border-top:5px solid ${DM.organById[id].color}">
        <div class="row" style="justify-content:space-between"><h3 style="margin:0">${NUM[m.n]} ${esc(m.name)} ${m.dir}　<small class="note" style="border:0;padding:0">${esc(m.place)}・${SECOF[stageOf(id).id]} ${stageOf(id).name}</small></h3>${ui().starBtn('oct-' + id, '八重奏：' + o.title, '#octet-' + id)}</div>
        <div class="o3molfig">${DM.stepFig(l.diagram)}</div>
        <div class="o3nvp">
          <div class="st-n o3box"><b>正常：為什麼需要、怎麼運作</b><p>${esc(m.need)}</p>${lay(m.normal)}</div>
          <div class="st-p o3box"><b>第二型糖尿病：哪裡出錯</b>${lay(m.defect)}<p class="o3pit"><b>常見誤解：</b>${esc(m.pitfall)}</p></div>
        </div>
        ${deep('調控的荷爾蒙與參與的受體、酵素', `<p><b>荷爾蒙與神經調控：</b>${esc(m.reg)}</p><p><b>相關細胞、受體與酵素：</b>${esc(m.players)}</p>`)}
        ${deep(`完整推理：${esc(l.title)}（十二步）`, steps, `id="L-${l.id}" data-lesson="${l.id}"`)}
        <div class="row" style="margin-top:10px"><button type="button" class="btn small" data-o3="selnext">下一項：${esc(M.mech[ORDER[(ORDER.indexOf(id) + 1) % 8]].short)} →</button></div>
      </section>`;
  }
  /* ---------- 3.6 藥物介入地圖（可點列／欄） ---------- */
  const msel = { k: null, id: null };
  function mapInner() {
    const dcols = DM.drugOrder, on = msel.k;
    const hit = (d, id) => on === 'm' ? id === msel.id : on === 'd' ? d === msel.id : false;
    const rows = M.stages.map(sg => `<tr class="o3mgrp"><th colspan="${dcols.length + 1}">${esc(sg.name)}</th></tr>` + sg.ids.map(id => { const m = M.mech[id]; const rs = on === 'm' && msel.id === id; return `<tr class="${rs ? 'sel' : ''}"><th scope="row"><button type="button" class="o3mbtn" data-o3="mrow" data-o3v="${id}" aria-pressed="${rs}">${NUM[m.n]} ${esc(m.short)}</button></th>${dcols.map(d => { const c = coverOf(d, id); const h = hit(d, id); return `<td class="c${on ? (h && c ? ' hi' : ' dim') : ''}${on === 'd' && d === msel.id ? ' col' : ''}">${c ? (c[0] === 2 ? '<b title="主要作用">●</b>' : '<span title="次要／間接">○</span>') : ''}</td>`; }).join('')}</tr>`; }).join('')).join('');
    let info = '<p class="note" style="margin:0">尚未選擇。點左邊的缺陷名稱或上方的藥名。</p>';
    if (on === 'm') {
      const m = M.mech[msel.id]; const by = lv => dcols.filter(d => (coverOf(d, msel.id) || [0])[0] === lv).map(abbr).join('、') || '無';
      info = `<p style="margin:0"><b>${NUM[m.n]} ${esc(m.name)} ${esc(m.dir)}</b><br>主要作用：${esc(by(2))}<br>次要／間接：${esc(by(1))}</p>`;
    } else if (on === 'd') {
      const cv = DM.drugById[msel.id].cover; const by = lv => ORDER.filter(k => cv[k] && cv[k][0] === lv).map(k => NUM[M.mech[k].n] + M.mech[k].short).join('、') || '無';
      info = `<p style="margin:0"><b>${esc(dname(msel.id))}</b><br>主要作用：${by(2)}<br>次要／間接：${by(1)}</p>
        <div class="row" style="margin-top:8px"><button type="button" class="btn small" data-o3="mlab" data-o3v="${msel.id}">到 Lab 試試：八重奏＋${esc(abbr(msel.id))} →</button><a class="btn small ghost" href="#drug-${msel.id}">Module 4 看這類藥</a></div>`;
    }
    return `<div class="tbl o3dmap${on ? ' on' : ''}"><table><thead><tr><th>缺陷</th>${dcols.map(d => `<th><button type="button" class="o3mbtn" data-o3="mcol" data-o3v="${d}" aria-pressed="${on === 'd' && msel.id === d}">${esc(abbr(d))}</button></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="o3minfo">${info}</div>
      <p class="note" style="margin-top:6px">● 主要作用　○ 次要或間接作用</p>`;
  }
  function labInner() {
    const def = st.lab.def, drugs = st.lab.drugs, m = labModel(def, drugs);
    const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
    const cur = M.labScen.find(x => same(x.def, def) && same(x.drugs, drugs));
    return `<div class="o3lab2">
      <div class="o3labmain">
        <div class="fig">${labSvg(def, drugs)}</div>
        <div class="legend"><span><i style="background:${C.glucose}"></i>葡萄糖流向（粗＝增加、細＝減少）</span><span><i style="background:${C.path}"></i>異常＋↑↓</span><span><i style="background:${C.drug}"></i>藥物介入（虛線外暈）</span><span><i style="background:${C.ffa}"></i>FFA</span></div>
        ${labOut(def, drugs)}
      </div>
      <aside class="o3labside" aria-label="Lab 設定">
        <div><p class="o3lh">情境範例</p>
          <div class="chips">${M.labScen.map((x, i) => `<button type="button" class="chip" data-o3="lscen" data-o3v="${x.id}" aria-pressed="${cur === x}">${i + 1}. ${esc(x.name)}</button>`).join('')}</div>
          ${cur ? `<p class="o3scent">${esc(cur.t)}</p>` : ''}</div>
        <div class="o3bg o3bg-${m.bg.k}"><b>未用藥時的血糖狀態：${m.bg.t}</b><br>${esc(m.bg.d)}${drugs.length ? '<br><b>加入藥物後：</b>只標示被介入的環節與代償，本模型不判斷血糖是否回到正常。' : ''}</div>
        <div><p class="o3lh">病理缺陷（可複選）</p>
          <div class="chips">${IDS.map(id => `<button type="button" class="chip o3def" data-o3="ldef" data-o3v="${id}" aria-pressed="${def.includes(id)}">${NUM[M.mech[id].n]} ${esc(M.mech[id].short)}</button>`).join('')}</div>
          <p class="o3pre">快速設定：${[['3', '三重奏'], ['4', '四重奏'], ['8', '八重奏'], ['0', '全部關閉']].map(x => `<button type="button" class="btn small ghost" data-o3="lpre" data-o3v="${x[0]}">${x[1]}</button>`).join('')}</p></div>
        <div><p class="o3lh">加入藥物（可複選）</p>
          <div class="chips">${DM.drugOrder.map(id => `<button type="button" class="chip drugc" data-o3="ldrug" data-o3v="${id}" aria-pressed="${drugs.includes(id)}">${esc(abbr(id))}</button>`).join('')}</div></div>
      </aside></div>`;
  }
  /* 記錄每次操作前後的差異：摘要顯示「剛才」，圖上閃一下有變化的環節 */
  let labChg = null;
  const labSig = c => JSON.stringify([c.dir, !!c.comp, (c.drug || []).map(x => x[0] + x[1]), !!c.drugOnly, c.extra]);
  function labDo(act, fn) {
    const a = labModel(st.lab.def, st.lab.drugs);
    fn();
    const b = labModel(st.lab.def, st.lab.drugs);
    const keys = Object.keys(b.ch).filter(k => labSig(a.ch[k]) !== labSig(b.ch[k]));
    labChg = { act, keys, bg: a.bg.t !== b.bg.t ? `${a.bg.t} → ${b.bg.t}` : '' };
    persist(); refLab();
    const cls = DM.reduceMotion() ? 'flr' : 'fl';
    document.querySelectorAll('#o3-lab [data-lk]').forEach(g => { if (keys.includes(g.dataset.lk)) g.classList.add(cls); });
  }


  function page() {
    const sec = (n, id, t, inner, q) => `<section class="o3sec" id="${id}"><h2><span class="o3num">${n}</span>${t}</h2>${q ? `<p class="m1q"><b>核心問題</b>${q}</p>` : ''}${inner}</section>`;
    const deep = (t, inner, open) => `<details class="deep"${open ? ' open' : ''}><summary>${t}</summary><div class="deepb">${inner}</div></details>`;
    const navs = [['o3-s0', '開場'], ['o3-s31', '3.1 三重奏'], ['o3-s32', '3.2 四重奏'], ['o3-s33', '3.3 八重奏'], ['o3-s3', '3.4 分子機轉'], ['o3-s4', '3.5 惡性循環'], ['o3-s5', '3.6 藥物地圖・Lab'], ['o3-s6', '3.7 臨床推理']];
    const s0 = `<div class="m1recap"><b>Module 1 回顧</b>
        <ul><li>血糖是動態水池：<b>流入＝流出</b>時水位穩定。</li><li>空腹靠肝臟（與腎臟）放糖；餐後腸道流入，肌肉與肝臟吸收、儲存。</li><li>胰島素＝關流入＋開流出；升糖素＝開肝臟的流入。</li></ul>
        <a href="#physiology">忘了？回 Module 1（5–10 分鐘）→</a></div>
      <p>第二型糖尿病把這個水池的哪幾個水龍頭弄壞了？先帶著三個臨床問題往下讀：</p>
      <div class="o3clin">${M.clinQ.map((c, i) => `<div class="card"><p class="o3cq"><span class="o3num">Q${i + 1}</span>${esc(c.q)}</p><p class="note" style="border:0;padding:0">${esc(c.hint)}</p><p class="o3clue">線索在：${c.go.map(g => esc(g[2])).join('・')}</p></div>`).join('')}</div>
      <p class="note">讀完 3.1–3.5，在 3.5 最後回來作答。</p>
      ${deep('深入了解：為什麼糖尿病的血糖不會無限上升？', ui().layered(DM.pool.higher))}
      ${deep('閱讀前須知：這個模型的限制', `<ul>${M.cautions.map(c => `<li>${c}</li>`).join('')}</ul>`)}`;
    const s3 = `<div id="o3-detail">${detailInner()}</div>`;
    const s4 = `<p>八項缺陷彼此牽連，形成三個惡性循環。選一條，按「▶ 播放」逐步看因果箭頭。</p>
      <div id="o3-netw">${netInner()}</div>
      <div class="legend"><span><i style="background:${C.ffa}"></i>脂肪酸</span><span><i style="background:${C.path}"></i>高血糖</span><span><i style="background:${C.insulin}"></i>胰島素</span><span><i style="background:${C.glucagon}"></i>升糖素</span><span><i style="background:${C.incretin}"></i>腸泌素</span><span><i style="background:#8a5a7a"></i>體重／中樞</span><span><svg width="28" height="8"><path d="M1,4 H27" stroke="var(--ink)" stroke-width="2.4"/></svg>強實證</span><span><svg width="28" height="8"><path d="M1,4 H27" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="9 6"/></svg>間接</span><span><svg width="28" height="8"><path d="M1,4 H27" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round"/></svg>假說</span></div>
      <h3>回到開場的三個臨床問題</h3>
      <p class="note" style="margin-top:0">先用 3.1–3.5 的內容自己回答，再展開對照。</p>
      ${M.clinA.map((x, i) => `<details class="deep"><summary>Q${i + 1}　${esc(M.clinQ[i].q)}</summary><div class="deepb"><p>${esc(x)}</p></div></details>`).join('')}`;

    const s5 = `<p>點一列缺陷，看哪些藥能介入；點一欄藥物，看它作用在哪裡。</p>
      <div id="o3-map">${mapInner()}</div>
      <p class="note">這張圖只回答「作用在哪裡」；機轉互補不代表療效相加。各藥的詳細藥理、禁忌、副作用與臨床試驗，請到 <a href="#drugs">Module 4 藥物機轉</a>。</p>
      <h3 id="o3-labsec">動手試：Pathophysiology Lab</h3>
      <p class="note">自己開關缺陷、加入藥物，觀察流入、流出與訊號如何連動。定性教學模型：不計分、不預測真實血糖或藥物療效。</p>
      <div id="o3-lab">${labInner()}</div>`;
    const self = ['不看任何資料，說出三重奏的三個角色，以及為什麼「胰島素阻抗」之外還需要「β 細胞無法代償」才會高血糖。', '說明脂肪細胞為什麼是四重奏的「第四位」：FFA 分別對肝、肌、β 細胞做了什麼？', '說出八重奏多出的四項，並各用一句話說明它如何造成或維持高血糖。', '用「糖毒性」解釋：為什麼高血糖本身會讓高血糖更難控制？', '解釋為什麼 SGLT2i 與 GLP-1 RA 在機轉上互補（提示：升糖素與肝臟產糖的代償）。'];
    return `<h1>Module 3　第二型糖尿病八重奏</h1>
      <p class="lede">${ui().fmt('這一章回答：第二型糖尿病患者的血糖調控系統為什麼失常？從三個臨床問題出發，沿著模型的擴展（三重奏 → 四重奏 → 八重奏）深入到分子機轉與器官間的惡性循環。理論基礎是 DeFronzo 2009 年 Banting Lecture〈From the triumvirate to the ominous octet〉。[[g:banting]]')}</p>
      <nav class="o3nav" aria-label="本章段落">${navs.map(n => `<button type="button" class="chip" data-o3="go" data-o3v="${n[0]}">${n[1]}</button>`).join('')}</nav>
      ${sec('開場', 'o3-s0', '三個臨床問題', s0)}
      <p class="note">3.1–3.3 依模型擴展的順序（理論發展的順序，不是病人發病的順序）；圓圈編號沿用 DeFronzo 八重奏的原始編號。</p>
      ${M.stages.map(sg => sec(SECOF[sg.id], 'o3-s' + { 3: 31, 4: 32, 8: 33 }[sg.id], sg.name + (sg.id === 3 ? '：肝臟、肌肉與 β 細胞' : sg.id === 4 ? '：加入脂肪組織' : '：再加入 α 細胞、腸道、腎臟與大腦'), stageSec(sg.id), sg.q)).join('')}
      ${sec('3.4', 'o3-s3', '深入分子機轉', s3, '每一項缺陷在細胞與分子層次發生了什麼？依 3.1–3.3 的順序選一項：先看分子機轉逐步圖，再對照正常與失常；其餘內容都收在下方，需要時再展開。')}
      ${sec('3.5', 'o3-s4', '三個惡性循環', s4, '為什麼說這不是八個獨立的問題？')}
      ${sec('3.6', 'o3-s5', '藥物介入地圖', s5, '每一類藥作用在哪一項缺陷？')}
      ${sec('3.7', 'o3-s6', '臨床推理與記憶訓練', `<div id="o3-quiz">${quizInner()}</div><h3>閉卷自我檢核</h3><ol class="tries">${self.map(x => `<li>${x}</li>`).join('')}</ol>`, '能不能從病人的表現，推回是哪一項缺陷、為什麼？答錯的題目會進入錯題復習。')}
      ${ui().doneBtn('octet')}`;
  }

  /* ---------- 局部更新 ---------- */
  const ref = (id, fn) => { const el = document.getElementById(id); if (el) el.innerHTML = fn(); };
  const refMain = () => {
    [3, 4, 8].forEach(k => ref('o3-f' + k, () => figInner(k)));
    document.querySelectorAll('.o3mc').forEach(c => c.classList.toggle('on', c.id === 'o3c-' + st.sel));
    document.querySelectorAll('[data-o3="view"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o3v === (st.view === 'n' ? 'n' : 'p')));
  };
  const goTo = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: DM.reduceMotion() ? 'auto' : 'smooth', block: 'start' }); };
  const refDet = () => ref('o3-detail', detailInner);
  const refLab = () => ref('o3-lab', labInner);
  const refQuiz = () => ref('o3-quiz', quizInner);
  const refMap = () => ref('o3-map', mapInner);
  let growT = null;

  function onClick(e) {
    const t = e.target.closest('[data-o3]'); if (!t || !document.getElementById('o3-s0')) return;
    const a = t.dataset.o3, v = t.dataset.o3v;
    if (a === 'view') { st.view = v; persist(); refMain(); }
    else if (a === 'co') { st.sel = v; persist(); refMain(); refDet(); goTo('o3c-' + v); }
    else if (a === 'deep') { st.sel = v; st.tab = 'n'; persist(); refMain(); refDet(); goTo('o3-s3'); }
    else if (a === 'sel') { st.sel = v; persist(); refDet(); refMain(); }
    else if (a === 'selnext') { st.sel = ORDER[(ORDER.indexOf(st.sel) + 1) % 8]; st.tab = 'n'; persist(); refDet(); refMain(); goTo('o3-s3'); }
    else if (a === 'tab') { st.tab = v; persist(); refDet(); }
    else if (a === 'tabnext') { st.tab = 'p'; persist(); refDet(); }
    else if (a === 'mdrug') { st.mdrug[st.sel] = v; persist(); refDet(); }
    else if (a === 'chain') { st.chain = v; netStop(); net.i = null; persist(); netRefresh(); }
    else if (a === 'netplay') netPlay();
    else if (a === 'netstep') { netStop(); const ch = M.chains.find(c => c.id === st.chain); const cur = net.i === null ? (+v > 0 ? -1 : ch.steps.length) : net.i; net.i = Math.max(0, Math.min(ch.steps.length - 1, cur + +v)); netRefresh(); }
    else if (a === 'netreplay') { netStop(); net.i = null; netPlay(); }
    else if (a === 'edge') { const ch = M.chains.find(c => c.id === st.chain); const k = ch.steps.indexOf(v); const ed = M.edges.find(x => x.id === v); if (k >= 0) { netStop(); net.i = k; netRefresh(); } else { const p = document.querySelector('.o3step'); if (p) p.innerHTML = `<b>${esc(ed.lab)}</b>（不在目前故事線）<br>${esc(ed.info)}`; } }
    else if (a === 'ldef') { const on = st.lab.def.includes(v); labDo(`${on ? '關閉' : '開啟'}缺陷 ${NUM[M.mech[v].n]}${M.mech[v].short}`, () => { st.lab.def = on ? st.lab.def.filter(x => x !== v) : st.lab.def.concat(v); }); }
    else if (a === 'ldrug') { const on = st.lab.drugs.includes(v); labDo(`${on ? '移除' : '加入'} ${dname(v)}`, () => { st.lab.drugs = on ? st.lab.drugs.filter(x => x !== v) : st.lab.drugs.concat(v); }); }
    else if (a === 'lpre') { labDo('快速設定：' + ({ 3: '三重奏', 4: '四重奏', 8: '八重奏', 0: '全部關閉' })[v], () => { st.lab.def = v === '0' ? [] : stageIds(+v); }); }
    else if (a === 'lscen') { const x = M.labScen.find(y => y.id === v); labDo('情境：' + x.name, () => { st.lab.def = x.def.slice(); st.lab.drugs = x.drugs.slice(); }); }
    else if (a === 'mrow' || a === 'mcol') { const k = a === 'mrow' ? 'm' : 'd'; if (msel.k === k && msel.id === v) { msel.k = null; msel.id = null; } else { msel.k = k; msel.id = v; } refMap(); }
    else if (a === 'mlab') { labDo('從地圖帶入：八重奏＋' + dname(v), () => { st.lab.def = stageIds(8); st.lab.drugs = [v]; }); goTo('o3-labsec'); }
    else if (a === 'go') { const el = document.getElementById(v); if (el) el.scrollIntoView({ behavior: DM.reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
    else if (a === 'qtab') { st.qtab = v; if (v === 'wrong') { ui().S.wrong.filter(x => x.startsWith('o3-')).forEach(w => { const [, k, x, y] = w.split('-'); if (k === 'tf') delete Q.tf[x]; if (k === 'cs') delete Q.cs[x + '-' + y]; if (k === 'or') Q.orderChk[x] = false; delete Q.cs[w]; }); } persist(); refQuiz(); }
    else if (a === 'qchk') {
      if (v === 'blank') { Q.blankChk = true; LET.split('').forEach(L => { const id = blankOrder[LET.indexOf(L)]; mark('o3-blank-' + id, Q.blank[L] === id); }); }
      else { Q.matchChk = true; IDS.forEach(id => mark('o3-match-' + id, Q.match[id] === id)); }
      refQuiz();
    }
    else if (a === 'qreset') { if (v === 'blank') { Q.blank = {}; Q.blankChk = false; } else { Q.match = {}; Q.matchChk = false; } refQuiz(); }
    else if (a === 'tf') { const tq = M.tf.find(x => x.id === v); Q.tf[v] = t.dataset.o3a; mark('o3-tf-' + v, t.dataset.o3a === tq.a); refQuiz(); }
    else if (a === 'omv') { const [i, d] = t.dataset.o3a.split(',').map(Number); const arr = Q.order[v]; [arr[i], arr[i + d]] = [arr[i + d], arr[i]]; Q.orderChk[v] = false; refQuiz(); }
    else if (a === 'ochk') { Q.orderChk[v] = true; mark('o3-or-' + v, Q.order[v].every((x, i) => x === i)); refQuiz(); }
    else if (a === 'dmpick') { Q.dmSel = Q.dmSel.includes(v) ? Q.dmSel.filter(x => x !== v) : Q.dmSel.concat(v); refQuiz(); }
    else if (a === 'dmchk') {
      const [k, id] = dmItems[Q.dmIdx]; const ans = k === 'm' ? DM.drugOrder.filter(d => (coverOf(d, id) || [0])[0] === 2) : Object.keys(DM.drugById[id].cover).filter(m => DM.drugById[id].cover[m][0] === 2);
      Q.dmChk = true; mark(`o3-dm-${k}-${id}`, ans.length === Q.dmSel.length && ans.every(x => Q.dmSel.includes(x))); refQuiz();
    }
    else if (a === 'dmnext') { Q.dmIdx = (Q.dmIdx + 1) % dmItems.length; Q.dmSel = []; Q.dmChk = false; refQuiz(); }
    else if (a === 'cs') { if (Q.cs[v] !== undefined) return; const [cid, qi] = v.split('-'); const q = M.cases.find(c => c.id === cid).qs[+qi]; Q.cs[v] = +t.dataset.o3a; mark(`o3-cs-${cid}-${qi}`, +t.dataset.o3a === q.a); refQuiz(); }
    else if (a === 'gen') { const g = Q.gen[v]; Q.cs[v] = +t.dataset.o3a; if (+t.dataset.o3a === g.a) { Q.msg = '答對了，這題已從錯題中移除。'; ui().clearWrong(v); } refQuiz(); if (+t.dataset.o3a !== g.a) { delete Q.cs[v]; } }
  }
  function onChange(e) {
    const s = e.target.closest('[data-o3sel]'); if (!s) return;
    if (s.dataset.o3sel === 'blank') { Q.blank[s.dataset.o3v] = s.value; Q.blankChk = false; }
    else { Q.match[s.dataset.o3v] = s.value; Q.matchChk = false; }
  }
  function onKey(e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-o3]')) { e.preventDefault(); onClick({ target: e.target }); }
  }
  let bound = false;
  M.page = function () {
    if (!bound) { const v = document.getElementById('view'); v.addEventListener('click', onClick); v.addEventListener('change', onChange); v.addEventListener('keydown', onKey); bound = true; }
    netStop(); net.i = null; clearInterval(growT);
    return page();
  };
  M.select = id => { if (M.mech[id]) { st.sel = id; persist(); } };
  M.after = deep => { if (deep) setTimeout(() => { const d = document.getElementById('o3c-' + st.sel); if (d) d.scrollIntoView({ block: 'start' }); }, 0); };
  M.labSvg = labSvg;
  M.scene = scene;
})();
