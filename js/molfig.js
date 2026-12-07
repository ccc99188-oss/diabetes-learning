/* 分子與細胞層級插畫（逐步圖解的客製渲染）
   ─ 全部為本站原創 SVG：脂雙層膜、受體、轉運蛋白、囊泡皆為向量圖形；標註為獨立文字層，可隱藏做主動回想。
   ─ 由 diagrams.js 的 DM.renderDiagram 呼叫：若 DM.molFig[id] 存在，就用它取代方塊節點圖；步驟數與說明文字沿用 diagrams.js。
   ─ 色彩語言同 art.js：葡萄糖金黃、胰島素青綠、正常結構低飽和藍綠、病理珊瑚紅（加 !）、藥物靛藍（加「藥」）、抑制＝T 形、活化＝箭頭。 */
window.DM = window.DM || {};
(function () {
  const C = DM.C;
  const A = DM.art;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const g = (on, hi, inner, cls) => on ? `<g class="dg-el ${hi ? 'hi' : ''} ${cls || ''}">${inner}</g>` : '';
  const T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" class="${o.cls || 'ml'}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.fill ? ` fill="${o.fill}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.fs ? ` font-size="${o.fs}"` : ''}>${esc(t)}</text>`; };
  const SUB = (x, y, t, a) => T(x, y, t, { cls: 'ms', a });
  const badgeBad = (x, y, tip) => `<g class="mk-path"><title>${esc(tip || '病理改變')}</title><circle cx="${x}" cy="${y}" r="8" fill="var(--path)"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">!</text></g>`;
  const badgeDrug = (x, y, tip) => `<g class="mk-drug"><title>${esc(tip || '藥物作用點')}</title><rect x="${x - 10}" y="${y - 9}" width="20" height="18" rx="5" fill="var(--drug)"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">藥</text></g>`;
  const P = (x, y) => `<g><circle cx="${x}" cy="${y}" r="5.6" fill="#4a5f78" stroke="#fff" stroke-width="1"/><text x="${x}" y="${y + 3.2}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">P</text></g>`;
  const arrow = (d, col, mk, o) => { o = o || {}; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${o.w || 2.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linecap="round" marker-end="url(#${mk})"${o.cls ? ` class="${o.cls}"` : ''}${o.id ? ` id="${o.id}"` : ''}/>`; };
  const legend = (x, y, items) => {
    let cx = x; const out = [];
    items.forEach(it => { out.push(`<g transform="translate(${cx},${y})">${it[0]}<text x="18" y="4" class="ms">${esc(it[1])}</text></g>`); cx += 26 + it[1].length * 11.5; });
    return `<g class="lgd">${out.join('')}</g>`;
  };

  /* 脂雙層膜：沿水平（dir='h'，y 固定）或垂直（dir='v'，x 固定）排列磷脂；gaps 為蛋白質所在的空位 */
  function bilayer(dir, c, a0, a1, gaps) {
    gaps = gaps || [];
    const free = v => gaps.every(gp => Math.abs(v - gp[0]) > gp[1]);
    let o = '';
    for (let v = a0; v <= a1; v += 8) {
      if (!free(v)) continue;
      if (dir === 'h') o += `<circle cx="${v}" cy="${c - 15}" r="3.4" class="lipid-h"/><path d="M${v - 1.4},${c - 12} v9 M${v + 1.4},${c - 12} v9 M${v - 1.4},${c + 3} v9 M${v + 1.4},${c + 3} v9" class="lipid-t"/><circle cx="${v}" cy="${c + 15}" r="3.4" class="lipid-h"/>`;
      else o += `<circle cx="${c - 15}" cy="${v}" r="3.4" class="lipid-h"/><path d="M${c - 12},${v - 1.4} h9 M${c - 12},${v + 1.4} h9 M${c + 3},${v - 1.4} h9 M${c + 3},${v + 1.4} h9" class="lipid-t"/><circle cx="${c + 15}" cy="${v}" r="3.4" class="lipid-h"/>`;
    }
    return `<g class="bilayer">${o}</g>`;
  }
  /* 跨膜轉運蛋白（水平膜）：兩束螺旋＋中央通道 */
  const transporterH = (x, y, fill, stroke, lab) => `<g><rect x="${x - 11}" y="${y - 22}" width="9" height="44" rx="4.5" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/><rect x="${x + 2}" y="${y - 22}" width="9" height="44" rx="4.5" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>${lab ? `<title>${esc(lab)}</title>` : ''}</g>`;
  /* 跨膜轉運蛋白（垂直膜） */
  const transporterV = (x, y, fill, stroke, lab, big) => { const h = big ? 30 : 24; return `<g><rect x="${x - 22}" y="${y - h / 2 - 1}" width="44" height="${h / 2 - 1}" rx="${h / 4}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/><rect x="${x - 22}" y="${y + 2}" width="44" height="${h / 2 - 1}" rx="${h / 4}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>${lab ? `<title>${esc(lab)}</title>` : ''}</g>`; };
  const na = (x, y) => `<g><circle cx="${x}" cy="${y}" r="5" fill="#7fa7d6" stroke="#3f6e9e" stroke-width="1"/><text x="${x}" y="${y + 2.6}" text-anchor="middle" font-size="6" font-weight="700" fill="#fff">Na</text></g>`;
  const kion = (x, y) => `<g><circle cx="${x}" cy="${y}" r="5" fill="#b9a3dd" stroke="#6b56a3" stroke-width="1"/><text x="${x}" y="${y + 2.6}" text-anchor="middle" font-size="6.5" font-weight="700" fill="#fff">K</text></g>`;

  DM.molFig = {};

  /* ===================== 標竿圖 3：胰島素訊號與 GLUT4 移位 =====================
     步驟（與 diagrams.js D.glut4.steps 對應）：0 受體結合　1 訊號傳遞　2 GLUT4 移位　3 葡萄糖進入→肝醣　4 胰島素阻抗　5 運動（不靠胰島素） */
  DM.molFig.glut4 = function (step) {
    const p = 'mf-g4-' + (DM._mfn = (DM._mfn || 0) + 1);
    const s = step, MEM = 134;
    const slots = [320, 380, 440];
    const resist = s >= 4, exer = s >= 5;
    const nIns = !resist || exer ? 3 : 1;                 // 膜上 GLUT4 數
    const onMem = s >= 2 ? slots.slice(0, nIns) : [];
    const inVes = slots.filter(x => !onMem.includes(x));
    const anim = !DM.reduceMotion();
    const hi = k => ({ 0: ['rec'], 1: ['sig'], 2: ['trans'], 3: ['glc'], 4: ['path'], 5: ['ex'] }[s] || []).includes(k);
    const insCol = C.insulin;
    let o = '';
    // 背景：細胞外／細胞內
    o += `<rect x="0" y="0" width="680" height="${MEM - 18}" fill="#eef5f7"/><rect x="0" y="${MEM + 18}" width="680" height="${404 - MEM - 18}" fill="#fbf4ef"/>`;
    o += T(12, 20, '細胞外（組織間液）', { cls: 'mh' }) + T(12, 206, '細胞內', { cls: 'mh' });
    o += bilayer('h', MEM, 4, 676, [[125, 26]].concat(onMem.map(x => [x, 13])));
    o += T(672, MEM + 34, '細胞膜（脂雙層）', { cls: 'ms', a: 'end' });
    // 葡萄糖（細胞外）
    const outsideG = [[270, 46], [300, 78], [352, 40], [410, 74], [462, 44], [498, 82], [540, 58], [585, 86]];
    o += g(true, hi('glc'), outsideG.map(q => A.glc(p, q[0], q[1], 1.15)).join('') + T(600, 46, '葡萄糖', { fill: '#8a5f00', w: 700 }), '');
    // 胰島素受體 α2β2（x=125）
    const rx = 125;
    const rec = `
      <path d="M${rx - 22},${MEM - 20} C${rx - 32},${MEM - 50} ${rx - 26},${MEM - 74} ${rx - 12},${MEM - 76} C${rx - 4},${MEM - 70} ${rx - 6},${MEM - 44} ${rx - 6},${MEM - 20}Z" fill="#9fd3cd" stroke="${insCol}" stroke-width="1.4"/>
      <path d="M${rx + 22},${MEM - 20} C${rx + 32},${MEM - 50} ${rx + 26},${MEM - 74} ${rx + 12},${MEM - 76} C${rx + 4},${MEM - 70} ${rx + 6},${MEM - 44} ${rx + 6},${MEM - 20}Z" fill="#9fd3cd" stroke="${insCol}" stroke-width="1.4"/>
      <path d="M${rx - 6},${MEM - 36} H${rx + 6}" stroke="${insCol}" stroke-width="1.6" stroke-dasharray="2 2"/>
      <rect x="${rx - 16}" y="${MEM - 22}" width="9" height="46" rx="4" fill="#3fa89e" stroke="#0b6f67" stroke-width="1.2"/>
      <rect x="${rx + 7}" y="${MEM - 22}" width="9" height="46" rx="4" fill="#3fa89e" stroke="#0b6f67" stroke-width="1.2"/>
      <rect x="${rx - 24}" y="${MEM + 24}" width="18" height="24" rx="7" fill="#3fa89e" stroke="#0b6f67" stroke-width="1.2"/>
      <rect x="${rx + 6}" y="${MEM + 24}" width="18" height="24" rx="7" fill="#3fa89e" stroke="#0b6f67" stroke-width="1.2"/>
      ${P(rx - 30, MEM + 40)}${P(rx + 30, MEM + 40)}
      <path d="M${rx - 18},${MEM - 92} c-6,-8 2,-16 10,-12 c4,-8 16,-6 16,2 c8,-2 12,8 6,12 c4,8 -6,14 -12,10 c-6,6 -16,2 -14,-4 c-8,0 -10,-6 -6,-8z" fill="${insCol}" stroke="#08665f" stroke-width="1.2" transform="translate(4 ${6})">${anim && s === 0 ? `<animateTransform attributeName="transform" type="translate" from="4 -40" to="4 6" dur="1.2s" fill="freeze"/>` : ''}</path>
      ${T(rx - 34, MEM - 70, '胰島素受體', { a: 'end' })}${SUB(rx - 34, MEM - 56, 'α₂β₂ 酪胺酸激酶', 'end')}
      ${T(rx + 30, MEM - 96, '胰島素', { fill: insCol })}${SUB(rx + 30, MEM - 82, '結合 α 次單元', '')}
      ${SUB(rx + 40, MEM + 44, 'β 次單元自體磷酸化', '')}`;
    o += g(true, hi('rec'), rec);
    // 訊號鏈：IRS-1 → PI3K → Akt → AS160
    const chain = [['IRS-1', 222], ['PI3K', 270], ['Akt', 318], ['AS160', 366]];
    const blob = (lab, y, bad) => `<ellipse cx="${rx}" cy="${y}" rx="32" ry="15" fill="${bad ? '#fde3df' : '#d6efec'}" stroke="${bad ? 'var(--path)' : insCol}" stroke-width="1.6"${bad ? ' stroke-dasharray="4 3"' : ''}/><text x="${rx}" y="${y + 5}" text-anchor="middle" class="ml">${lab}</text>`;
    let sig = arrow(`M${rx},${MEM + 50} V${chain[0][1] - 18}`, insCol, `${p}-a-ins`);
    chain.forEach((c, i) => {
      sig += blob(c[0], c[1], resist && !exer && i < 3 && i !== 1);
      if (i < chain.length - 1) sig += arrow(`M${rx},${c[1] + 16} V${chain[i + 1][1] - 18}`, insCol, `${p}-a-ins`, { w: resist && !exer ? 1.4 : 2.2, dash: resist && !exer ? '4 4' : '' });
    });
    sig += (resist ? '' : P(rx + 32, 212)) + SUB(rx + 40, MEM + 74 + 70, 'PIP₃', '') ;
    sig += arrow(`M${rx + 34},366 H${slots[0] - 22}`, insCol, `${p}-a-ins`, { w: resist && !exer ? 1.4 : 2.2 }) + SUB(210, 358, '解除 Rab 煞車', 'middle');
    o += g(s >= 1, hi('sig'), sig);
    // GLUT4：囊泡（細胞內）與膜上
    const vesicle = (x, ghost) => `<g${ghost ? ' opacity=".35"' : ''}><circle cx="${x}" cy="366" r="17" fill="#eef6f6" stroke="#7aa5aa" stroke-width="3"${ghost ? ' stroke-dasharray="4 3"' : ''}/><rect x="${x - 6}" y="352" width="5" height="12" rx="2" fill="${C.normal}"/><rect x="${x + 1}" y="352" width="5" height="12" rx="2" fill="${C.normal}"/></g>`;
    let tr = slots.map(x => vesicle(x, onMem.includes(x))).join('');
    tr += SUB(380, 400, 'GLUT4 儲存囊泡（平時留在細胞內）', 'middle');
    if (s >= 2) {
      onMem.forEach(x => { tr += arrow(`M${x},346 V${MEM + 64}`, exer ? '#4a5f78' : insCol, exer ? `${p}-a-ink` : `${p}-a-ins`, { dash: '6 4' }); });
      tr += T(452, 262, 'GLUT4 移位', { fill: exer ? '#4a5f78' : insCol }) + SUB(452, 276, '囊泡與細胞膜融合', '');
    }
    tr += onMem.map(x => `<g>${transporterH(x, MEM, C.normal, '#2f6f75', 'GLUT4')}${anim && s === 2 ? `<animateTransform attributeName="transform" type="translate" from="0 232" to="0 0" dur="1.4s" fill="freeze"/>` : ''}</g>`).join('');
    if (onMem.length && (!resist || exer)) tr += T(slots[slots.length - 1] + 18, MEM - 28, 'GLUT4（膜上）', { fill: '#2f6f75' });
    o += g(true, hi('trans'), tr);
    // 葡萄糖進入 → 己醣激酶 → 肝醣
    let gl = '';
    if (s >= 3) {
      onMem.forEach((x, i) => {
        const id = `${p}-gp${i}`;
        gl += `<path id="${id}" d="M${x},${MEM - 70} V${MEM + 26} Q${x},${MEM + 50} ${x + 24},${MEM + 50} H516" fill="none" stroke="${C.glucose}" stroke-width="${resist && !exer ? 2.2 : 3.4}" opacity=".55" marker-end="url(#${p}-a-glc)"/>`;
        gl += A.particles(p, id, exer ? 4 : resist ? 2 : 3, 3.2);
      });
      gl += `<ellipse cx="540" cy="${MEM + 50}" rx="22" ry="14" fill="#fff3d6" stroke="${C.glucose}" stroke-width="1.6"/><text x="540" y="${MEM + 55}" text-anchor="middle" class="ml" font-size="12">HK II</text>`;
      gl += SUB(540, MEM + 80, '磷酸化 → G6P', 'middle');
      gl += arrow(`M562,${MEM + 56} Q598,${MEM + 64} 600,${MEM + 92}`, C.glucose, `${p}-a-glc`);
      const ros = Array.from({ length: 19 }, (_, i) => { const a = i * 2.4, r = 4 + i * 1.25; return `<circle cx="${(600 + Math.cos(a) * r).toFixed(1)}" cy="${(MEM + 124 + Math.sin(a) * r).toFixed(1)}" r="4" fill="#f6e7c1" stroke="#b28a3c" stroke-width=".8"/>`; }).join('');
      gl += ros + T(600, MEM + 170, '肝醣（肌肉自用）', { a: 'middle' }) + SUB(600, MEM + 184, '無 G6Pase，不放回血中', 'middle');
    }
    o += g(s >= 3, hi('glc'), gl);
    // 病理：肌肉內脂質 → 抑制 IRS-1、Akt
    if (resist) {
      let pa = `<path d="M225,250 c14,0 22,12 22,22 c0,14 -10,22 -22,22 c-12,0 -22,-8 -22,-22 c0,-10 8,-22 22,-22z" fill="#f7e9a8" stroke="var(--path)" stroke-width="1.6"/><text x="225" y="277" text-anchor="middle" class="ms" fill="#8a6a00">脂質</text>`;
      pa += `<path d="M205,262 L${rx + 36},226" stroke="var(--path)" stroke-width="2.2" marker-end="url(#${p}-i-path)"/><path d="M205,282 L${rx + 36},314" stroke="var(--path)" stroke-width="2.2" marker-end="url(#${p}-i-path)"/>`;
      pa += SUB(225, 310, 'DAG→PKCθ', 'middle') + SUB(225, 323, 'ceramide', 'middle');
      pa += badgeBad(rx + 46, 206, '胰島素阻抗：受體後訊號減弱');
      if (!exer) pa += slots.slice(nIns).map(x => `<g><rect x="${x - 11}" y="${MEM - 22}" width="22" height="44" rx="6" fill="none" stroke="var(--path)" stroke-dasharray="3 3"/></g>`).join('') + badgeBad(410, MEM - 34, '膜上 GLUT4 減少') + T(422, MEM - 30, '膜上 GLUT4 減少', { fill: 'var(--path)', fs: 12 });
      o += g(true, hi('path'), pa);
    }
    // 運動：肌肉收縮 → AMPK、Ca²⁺ → GLUT4 移位
    if (exer) {
      let ex = '';
      for (let i = 0; i < 5; i++) ex += `<rect x="${572 + i * 18}" y="356" width="12" height="26" rx="2" fill="${i % 2 ? '#e7a0a0' : '#c75a5a'}" opacity=".85"/>`;
      ex += `<path d="M566,352 H662 M566,386 H662" stroke="#7a2630" stroke-width="2"/>${T(614, 404, '肌肉收縮', { a: 'middle' })}`;
      ex += `<ellipse cx="514" cy="369" rx="26" ry="14" fill="#e3e8ef" stroke="#4a5f78" stroke-width="1.6"/><text x="514" y="374" text-anchor="middle" class="ml" font-size="12">AMPK</text>`;
      ex += `<circle cx="548" cy="336" r="5" fill="#cfd6e0" stroke="#4a5f78"/><text x="558" y="340" class="ms">Ca²⁺</text>`;
      ex += arrow('M564,369 H544', '#4a5f78', `${p}-a-ink`) + arrow('M488,369 H460', '#4a5f78', `${p}-a-ink`);
      ex += T(452, 312, '不需胰島素', { fill: '#4a5f78' });
      o += g(true, hi('ex'), ex);
    }
    const lg = legend(12, 424, [
      [A.glc(p, 6, 0, 1.1), '葡萄糖'],
      [`<path d="M0,0 H14" stroke="${insCol}" stroke-width="2.2" marker-end="url(#${p}-a-ins)"/>`, '胰島素訊號（活化）'],
      [`<path d="M0,0 H12" stroke="var(--path)" stroke-width="2.2" marker-end="url(#${p}-i-path)"/>`, '抑制'],
      [`<path d="M0,0 H14" stroke="#4a5f78" stroke-width="2.2" marker-end="url(#${p}-a-ink)"/>`, '收縮訊號'],
      [P(6, 0), '磷酸化'],
      [badgeBad(6, 0), '病理']
    ]);
    return `<svg viewBox="0 0 680 452" class="art molfig" role="img" aria-label="胰島素訊號與 GLUT4 移位分子示意圖，第 ${s + 1} 步">${A.defs(p)}${o}${lg}<text x="12" y="446" class="ps">示意圖：分子大小與數量非實際比例；GLUT4 移位另涉及 Rab GTPase 等步驟，此處簡化。</text></svg>`;
  };

  /* ===================== 標竿圖 4：腎臟葡萄糖處理與 SGLT2 =====================
     步驟（對應 D.kidney.steps）：0 過濾＋S1/S2 SGLT2 回收　1 S3 SGLT1　2 腎閾值　3 皮質糖質新生／髓質用糖　4 第二型糖尿病　5 SGLT2i */
  DM.molFig.kidney = function (step) {
    const p = 'mf-kd-' + (DM._mfn = (DM._mfn || 0) + 1);
    const s = step, t2 = s >= 4, drug = s >= 5;
    const anim = !DM.reduceMotion();
    const hi = k => ({ 0: ['filt', 'sglt2'], 1: ['sglt1'], 2: ['thr'], 3: ['gng'], 4: ['path'], 5: ['drug'] }[s] || []).includes(k);
    let o = '';
    // ---------- 左：腎元示意 ----------
    o += `<rect x="6" y="34" width="330" height="214" rx="10" fill="#fbefec"/><rect x="6" y="248" width="330" height="176" rx="10" fill="#f3e2dd"/>`;
    o += T(14, 52, '皮質', { cls: 'mh' }) + T(14, 266, '髓質', { cls: 'mh' });
    // 血管：入球小動脈 → 腎絲球 → 管周微血管
    const vessel = `<path d="M10,104 H48" stroke="#c9534a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="72" cy="104" r="28" fill="#fff" stroke="#b9a6a0" stroke-width="3"/>
      ${[[-8, -8], [6, -10], [10, 4], [-4, 8], [-12, 4], [2, -1]].map(q => `<circle cx="${72 + q[0]}" cy="${104 + q[1]}" r="7" fill="none" stroke="#c9534a" stroke-width="3"/>`).join('')}
      <path d="M86,124 C96,150 110,160 130,162 H290" stroke="#c9534a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
      ${SUB(10, 94, '動脈血', '')}${T(72, 150, '腎絲球', { a: 'middle', fs: 12 })}`;
    o += g(true, hi('filt'), vessel);
    // 腎小管：近曲小管 S1/S2 → S3 → 亨利氏環 → 集尿管
    const tub = 'M98,110 C112,92 124,130 140,112 C156,94 168,132 184,114 C200,96 212,132 228,114 C244,96 256,130 272,112 C282,104 292,108 300,120 V236 V372 C300,392 268,392 268,372 V262 C268,248 260,244 246,244 H210 V412';
    o += `<path d="${tub}" fill="none" stroke="#e8c9a8" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="${tub}" fill="none" stroke="#fff8ee" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
    o += g(true, hi('sglt2'), `<rect x="128" y="88" width="152" height="46" rx="8" fill="none" stroke="${C.normal}" stroke-width="1.6" stroke-dasharray="5 3"/>${T(204, 80, 'S1/S2：SGLT2', { a: 'middle', fill: '#2f6f75' })}`);
    o += g(true, hi('sglt1'), `<rect x="290" y="150" width="20" height="74" rx="6" fill="none" stroke="${C.normal}" stroke-width="1.6" stroke-dasharray="5 3"/>${T(316, 182, 'S3', { fill: '#2f6f75', fs: 12 })}${SUB(316, 196, 'SGLT1', '')}`);
    o += T(176, 418, '尿液', { a: 'end', fs: 12 }) + `<path d="M204,420 q6,10 0,14 q-6,-4 0,-14z" fill="#f3d36b" opacity="${s >= 2 && (s === 2 || drug) ? 1 : .35}"/>`;
    // 葡萄糖粒子：過濾進入小管，S1/S2 回收到管周微血管
    const fid = `${p}-filt`;
    o += `<path id="${fid}" d="M70,104 C86,96 94,104 98,110 C112,92 124,130 140,112 C156,94 168,132 184,114 C200,96 212,132 228,114" fill="none"/>`;
    o += A.particles(p, fid, 4, 3.6);
    const reab = [150, 196, 242].map((x, i) => { const id = `${p}-rb${i}`; return `<path id="${id}" d="M${x},118 V156" fill="none" stroke="${C.glucose}" stroke-width="${drug ? 1.4 : t2 ? 3.6 : 2.6}" marker-end="url(#${p}-a-glc)" opacity="${drug ? .45 : .9}"/>${A.particles(p, id, drug ? 1 : 2, 1.8)}`; }).join('');
    o += g(true, hi('sglt2'), reab + (s === 0 ? '' : '') + SUB(196, 182, '回收到管周微血管（約 90%）', 'middle'));
    // 尿糖流：腎閾值以上或 SGLT2i
    const urineOn = s === 2 || drug;
    if (urineOn) {
      const uid = `${p}-ur`;
      o += `<path id="${uid}" d="M300,124 V372 C300,392 268,392 268,372 V262 C268,248 260,244 246,244 H210 V410" fill="none" stroke="${C.glucose}" stroke-width="${drug ? 3.4 : 2}" opacity=".6" stroke-dasharray="2 5"/>` + A.particles(p, uid, drug ? 5 : 2, 6);
      o += g(true, hi(drug ? 'drug' : 'thr'), T(176, 404, drug ? '尿糖↑' : '尿糖出現', { a: 'end', fill: '#8a5f00', fs: 12 }));
    } else if (s >= 1) o += SUB(176, 404, '正常幾乎無糖', 'end');
    // 皮質糖質新生、髓質用糖
    if (s >= 3) {
      let gn = `${A.glc(p, 112, 208, 1.3)}${arrow('M112,198 V172', C.glucose, `${p}-a-glc`, { w: t2 ? 3.4 : 2.2 })}${T(126, 206, '皮質：糖質新生', { fs: 12 })}${SUB(126, 220, '新的糖（流入）', '')}`;
      gn += `<path d="M30,300 C80,290 140,310 190,300" stroke="#c9534a" stroke-width="4" fill="none" opacity=".6"/>${arrow('M110,304 V330', C.glucose, `${p}-a-glc`)}`;
      gn += `<rect x="86" y="334" width="48" height="30" rx="8" fill="#f6d6cf" stroke="#b56b60"/><circle cx="110" cy="349" r="5" fill="#b56b60"/>${T(20, 388, '髓質：用糖', { fs: 12 })}${SUB(20, 402, '（無氧糖解，流出）', '')}`;
      if (t2) gn += badgeBad(104, 184, '腎臟糖質新生增加');
      o += g(true, hi('gng') || (t2 && hi('path')), gn);
    }
    // 放大鏡連接線
    o += `<circle cx="196" cy="112" r="30" fill="none" stroke="#4a5f78" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M222,98 L360,44" stroke="#4a5f78" stroke-width="1" stroke-dasharray="3 3"/>`;
    // ---------- 右上：近端小管細胞放大 ----------
    const ZX = 360, ZY = 40, ZW = 312, ZH = 248;
    const AP = 462, BL = 604;
    o += `<rect x="${ZX}" y="${ZY}" width="${ZW}" height="${ZH}" rx="12" fill="var(--bg)" stroke="#4a5f78" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    o += `<rect x="${ZX + 1}" y="${ZY + 1}" width="${AP - ZX - 16}" height="${ZH - 2}" fill="#fff8ee"/><rect x="${AP + 15}" y="${ZY + 1}" width="${BL - AP - 30}" height="${ZH - 2}" fill="#fbeee8"/><rect x="${BL + 15}" y="${ZY + 1}" width="${ZX + ZW - BL - 16}" height="${ZH - 2}" fill="#f9dcd6"/>`;
    // 刷狀緣
    for (let y = ZY + 8; y < ZY + ZH - 6; y += 10) o += `<path d="M${AP - 22},${y} h-12" stroke="#d9b892" stroke-width="3.5" stroke-linecap="round"/>`;
    o += bilayer('v', AP, ZY + 4, ZY + ZH - 4, [[100, 18]].concat(t2 ? [[156, 18]] : [], s >= 1 ? [[206, 18]] : [])) + bilayer('v', BL, ZY + 4, ZY + ZH - 4, [[100, 20], [200, 22]]);
    o += `<ellipse cx="${(AP + BL) / 2 + 10}" cy="${ZY + 228}" rx="24" ry="11" fill="#e8c5c0" stroke="#b56b60"/>`;
    o += T(ZX + 8, ZY + 18, '小管腔', { cls: 'mh', fs: 12 }) + T((AP + BL) / 2, ZY + 18, '近端小管細胞', { cls: 'mh', a: 'middle', fs: 12 }) + T(ZX + ZW - 6, ZY + 18, '血液側', { cls: 'mh', a: 'end', fs: 12 });
    // 頂端：SGLT2（Na⁺：葡萄糖＝1：1），T2D 時多一個
    let ap = `<g>${transporterV(AP, 100, '#8cc0c4', '#2f6f75', 'SGLT2')}</g>${T(AP + 26, 78, 'SGLT2', { fill: '#2f6f75', fs: 12 })}`;
    ap += `${na(AP - 34, 94)}${A.glc(p, AP - 34, 108, 1.1)}`;
    if (t2) ap += `<g>${transporterV(AP, 156, '#f2b9ae', 'var(--path)', 'SGLT2（表現上調）')}</g>${badgeBad(AP + 32, 146, 'SGLT2 表現與回收上限增加')}`;
    o += g(true, hi('sglt2') || (t2 && hi('path')), ap);
    o += g(s >= 1, hi('sglt1'), `<g>${transporterV(AP, 206, '#b9d3d6', '#2f6f75', 'SGLT1（S3 段）')}</g>${T(AP + 26, 212, 'SGLT1', { fill: '#2f6f75', fs: 12 })}${SUB(AP + 66, 212, '（S3）', '')}`);
    // 基底側：GLUT2 與 Na⁺/K⁺-ATPase
    let bl = `<g>${transporterV(BL, 100, '#e4d8a6', '#8a6a00', 'GLUT2（被動擴散）')}</g>${T(BL - 26, 78, 'GLUT2', { a: 'end', fill: '#8a6a00', fs: 12 })}`;
    bl += `<g><ellipse cx="${BL}" cy="200" rx="22" ry="18" fill="#cfd6e0" stroke="#4a5f78" stroke-width="1.2"/><text x="${BL}" y="204" text-anchor="middle" font-size="9" font-weight="700" fill="#33475b">ATP</text><title>Na⁺/K⁺-ATPase</title></g>${SUB(BL + 38, 228, 'Na⁺/K⁺-', 'middle')}${SUB(BL + 38, 241, 'ATPase', 'middle')}`;
    bl += `${na(BL + 36, 190)}${kion(BL - 36, 186)}`;
    o += g(true, hi('sglt2'), bl);
    // 細胞內路徑：葡萄糖 SGLT2 → GLUT2；Na⁺ → ATPase
    const cid = `${p}-cell`;
    o += `<path id="${cid}" d="M${AP - 40},100 H${BL + 42}" fill="none" stroke="${C.glucose}" stroke-width="${drug ? 1.2 : t2 ? 3.6 : 2.6}" opacity="${drug ? .35 : .8}" marker-end="url(#${p}-a-glc)"/>` + A.particles(p, cid, drug ? 1 : t2 ? 4 : 3, 3);
    o += `<path d="M${AP + 24},110 C${AP + 34},180 ${BL - 90},200 ${BL - 26},200" fill="none" stroke="#3f6e9e" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#${p}-a-ink)"/>`;
    o += SUB(AP + 24, 236, 'Na⁺ 梯度提供動力', '');
    // 藥物：SGLT2i
    if (drug) {
      let dr = `<g><rect x="${AP - 76}" y="122" width="36" height="16" rx="8" fill="var(--drug)"/><text x="${AP - 58}" y="133.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">SGLT2i</text></g>`;
      dr += `<path d="M${AP - 40},126 L${AP - 25},108" stroke="var(--drug)" stroke-width="2.4" marker-end="url(#${p}-i-drug)"/>`;
      if (t2) dr += `<path d="M${AP - 40},134 L${AP - 25},150" stroke="var(--drug)" stroke-width="2.4" marker-end="url(#${p}-i-drug)"/>`;
      dr += badgeDrug(AP - 58, 160, 'SGLT2i：從管腔側阻斷 SGLT2');
      dr += arrow(`M${AP - 80},144 V${ZY + ZH - 30}`, C.glucose, `${p}-a-glc`, { w: 3.2 }) + T(ZX + 8, ZY + ZH - 12, '糖留在尿中', { fill: '#8a5f00', fs: 12 });
      o += g(true, hi('drug'), dr);
    }
    // ---------- 右下：腎閾值示意曲線 ----------
    const GX = 392, GY = 300, GW = 270, GH = 112;
    let gr = `<rect x="${ZX}" y="${GY - 6}" width="${ZW}" height="${GH + 24}" rx="10" fill="var(--bg)" stroke="var(--line)"/>`;
    gr += `<path d="M${GX},${GY + 4} V${GY + GH - 14} H${GX + GW}" stroke="#4a5f78" stroke-width="1.4" fill="none" marker-end="url(#${p}-a-ink)"/>`;
    gr += SUB(GX + 150, GY + GH + 2, '血糖 →', 'end') + SUB(GX + 6, GY + 14, '尿糖排出', '');
    const PW = 150;
    gr = gr.replace(`H${GX + GW}"`, `H${GX + PW}"`);
    const curve = (thx, col, dash, w) => `<path d="M${GX},${GY + GH - 14} H${thx} L${thx + 46},${GY + 24}" stroke="${col}" stroke-width="${w || 2.6}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const NX = GX + 56;
    gr += curve(NX, C.normal) + `<path d="M${NX},${GY + GH - 18} v8" stroke="${C.normal}" stroke-width="2"/>` + SUB(NX, GY + GH + 2, '約 180 mg/dL', 'middle');
    const key = (y, col, dash, t) => `<path d="M${GX + 166},${y - 4} h18" stroke="${col}" stroke-width="2.6"${dash ? ` stroke-dasharray="${dash}"` : ''}/><text x="${GX + 190}" y="${y}" font-size="11" font-weight="700" fill="${col}">${t}</text>`;
    gr += key(GY + 28, C.normal, '', '正常');
    if (t2) gr += curve(NX + 28, 'var(--path)', '6 3') + key(GY + 50, 'var(--path)', '6 3', '糖尿病：閾值右移');
    if (drug) gr += curve(GX + 16, 'var(--drug)', '', 2.8) + key(GY + 72, 'var(--drug)', '', 'SGLT2i：閾值左移');
    o += g(s >= 2, hi('thr') || (t2 && hi('path')) || (drug && hi('drug')), gr);
    const lg = legend(12, 438, [
      [A.glc(p, 6, 0, 1.1), '葡萄糖'],
      [na(6, 0), 'Na⁺'],
      [`<path d="M0,0 H14" stroke="${C.glucose}" stroke-width="2.6" marker-end="url(#${p}-a-glc)"/>`, '葡萄糖流向'],
      [`<path d="M0,0 H12" stroke="var(--drug)" stroke-width="2.4" marker-end="url(#${p}-i-drug)"/>`, '藥物抑制'],
      [badgeBad(6, 0), '病理'],
      [badgeDrug(6, 0), '藥物']
    ]);
    return `<svg viewBox="0 0 680 466" class="art molfig" role="img" aria-label="腎臟葡萄糖處理與 SGLT2 分子示意圖，第 ${s + 1} 步">${A.defs(p)}${o}${lg}<text x="12" y="460" class="ps">示意圖：腎元與細胞非實際比例；數值（約 90%、180 mg/dL）為教科書常用近似值，個人差異大。</text></svg>`;
  };
  /* ===================== β 細胞：葡萄糖刺激胰島素分泌 =====================
     步驟（對應 D.islet.steps）：0 葡萄糖進入＋glucokinase　1 ATP↑　2 K-ATP 關閉→去極化　3 Ca²⁺→顆粒胞吐　4 旁分泌抑制 α 細胞　5 GLP-1R→cAMP 放大　6 SU／glinide */
  DM.molFig.islet = function (step) {
    const p = 'mf-is-' + (DM._mfn = (DM._mfn || 0) + 1);
    const s = step;
    const anim = !DM.reduceMotion();
    const hi = k => ({ 0: 'glc', 1: 'atp', 2: 'katp', 3: 'ca', 4: 'alpha', 5: 'glp', 6: 'su' }[s]) === k;
    const X0 = 40, Y0 = 70, X1 = 540, Y1 = 380;
    const closed = s >= 2, dep = s >= 2;
    let o = '';
    // 細胞與脂雙層膜（兩層磷脂頭以點狀線表示）
    o += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="44" fill="#f3faf9"/>`;
    o += `<rect x="${X0 - 4}" y="${Y0 - 4}" width="${X1 - X0 + 8}" height="${Y1 - Y0 + 8}" rx="48" fill="none" stroke="#9cc3c7" stroke-width="6" stroke-dasharray="0.1 8" stroke-linecap="round"/>`;
    o += `<rect x="${X0 + 4}" y="${Y0 + 4}" width="${X1 - X0 - 8}" height="${Y1 - Y0 - 8}" rx="40" fill="none" stroke="#9cc3c7" stroke-width="6" stroke-dasharray="0.1 8" stroke-linecap="round"/>`;
    o += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="44" fill="none" stroke="#d8c9ad" stroke-width="2"/>`;
    o += T(X0 + 30, Y1 - 18, 'β 細胞', { cls: 'mh', fill: '#0b6f67' });
    o += T(12, 20, '血液／組織間液', { cls: 'mh' });
    // 膜電位符號
    const sign = dep ? '+' : '−', sc = dep ? 'var(--path)' : '#4a5f78';
    o += g(true, hi('katp'), [[210, Y0 + 20], [420, Y0 + 20], [X1 - 20, 300], [250, Y1 - 18]].map(q => `<text x="${q[0]}" y="${q[1] + 4}" text-anchor="middle" font-size="14" font-weight="800" fill="${sc}">${sign}</text>`).join('') + T(450, 132, dep ? '膜去極化（內側變正）' : '靜止膜電位（內側為負）', { fill: sc, fs: 11.5, a: 'middle' }));
    // 葡萄糖 → GLUT → glucokinase
    let gl = [[64, 26], [96, 42], [140, 24]].map(q => A.glc(p, q[0], q[1], 1.2)).join('');
    gl += `<g>${'' }<rect x="${120 - 11}" y="${Y0 - 20}" width="9" height="40" rx="4.5" fill="#e4d8a6" stroke="#8a6a00" stroke-width="1.2"/><rect x="${120 + 2}" y="${Y0 - 20}" width="9" height="40" rx="4.5" fill="#e4d8a6" stroke="#8a6a00" stroke-width="1.2"/><title>葡萄糖轉運蛋白（人類以 GLUT1 為主）</title></g>`;
    gl += SUB(12, 62, 'GLUT1／2', '');
    const gid = `${p}-g`;
    gl += `<path id="${gid}" d="M120,30 V118" fill="none" stroke="${C.glucose}" stroke-width="2.6" opacity=".6" marker-end="url(#${p}-a-glc)"/>` + A.particles(p, gid, 3, 2.6);
    gl += `<ellipse cx="120" cy="136" rx="50" ry="16" fill="#fff3d6" stroke="${C.glucose}" stroke-width="1.6"/><text x="120" y="140.5" text-anchor="middle" class="ml" font-size="12">Glucokinase</text>${SUB(120, 166, '葡萄糖感測器', 'middle')}`;
    o += g(true, hi('glc'), gl);
    // 粒線體 → ATP
    if (s >= 1) {
      let at = arrow('M120,172 C120,190 124,196 128,204', C.glucose, `${p}-a-glc`);
      at += `<g><path d="M86,226 C86,206 124,202 160,206 C196,210 200,240 178,248 C150,258 90,254 86,226Z" fill="#f4c7b8" stroke="#b5654f" stroke-width="1.4"/><path d="M100,228 q8,-14 16,0 q8,14 16,0 q8,-14 16,0 q8,14 16,0" fill="none" stroke="#b5654f" stroke-width="1.2"/></g>${SUB(140, 272, '粒線體氧化代謝', 'middle')}`;
      at += arrow('M184,220 H214', '#4a5f78', `${p}-a-ink`);
      at += `<g><circle cx="232" cy="220" r="15" fill="#e3e8ef" stroke="#4a5f78" stroke-width="1.4"/><text x="232" y="224" text-anchor="middle" font-size="10" font-weight="800" fill="#33475b">ATP</text></g>${T(254, 224, 'ATP/ADP↑', { fill: '#33475b', fs: 12 })}`;
      o += g(true, hi('atp'), at);
    }
    // K-ATP 通道（Kir6.2 孔道＋SUR1）
    const kx = 330;
    let kc = `<g><title>K-ATP 通道：Kir6.2 孔道＋SUR1 調節次單元</title>
      <rect x="${kx - 34}" y="${Y0 - 18}" width="18" height="38" rx="8" fill="#c9d7e8" stroke="#4a5f78" stroke-width="1.2"/><rect x="${kx + 16}" y="${Y0 - 18}" width="18" height="38" rx="8" fill="#c9d7e8" stroke="#4a5f78" stroke-width="1.2"/>
      <rect x="${kx - 14}" y="${Y0 - 20}" width="10" height="42" rx="4" fill="#9fb3cc" stroke="#33475b"/><rect x="${kx + 4}" y="${Y0 - 20}" width="10" height="42" rx="4" fill="#9fb3cc" stroke="#33475b"/>
      ${closed ? `<rect x="${kx - 5}" y="${Y0 - 6}" width="10" height="12" rx="3" fill="#33475b"/>` : ''}</g>`;
    kc += T(kx - 42, 30, 'K-ATP 通道', { a: 'end', fill: '#33475b', fs: 12.5 }) + SUB(kx - 42, 44, 'Kir6.2／SUR1', 'end');
    if (!closed) {
      const kid = `${p}-k`;
      kc += `<path id="${kid}" d="M${kx},${Y0 + 26} V${Y0 - 50}" fill="none" stroke="#6b56a3" stroke-width="1.6" stroke-dasharray="3 3" marker-end="url(#${p}-a-gcg)"/>`;
      kc += anim ? [0, 1].map(i => `<g>${kion(0, 0)}<animateMotion dur="2.2s" begin="${-i * 1.1}s" repeatCount="indefinite"><mpath href="#${kid}"/></animateMotion></g>`).join('') : kion(kx + 12, Y0 - 34);
      kc += SUB(kx + 14, Y0 - 52, 'K⁺ 外流（開啟）', '');
    } else {
      kc += kion(kx - 10, Y0 + 34) + kion(kx + 8, Y0 + 40) + SUB(kx + 22, Y0 + 40, 'K⁺ 出不去', '');
      kc += `<path d="M246,206 C270,170 300,130 ${kx - 6},${Y0 + 26}" fill="none" stroke="#4a5f78" stroke-width="2.2" marker-end="url(#${p}-i-path)"/>` + SUB(262, 160, 'ATP 關閉通道', 'end');
    }
    o += g(true, hi('katp'), kc);
    // 電壓門控鈣通道（右側膜）
    if (s >= 3) {
      let ca = `<g><title>電壓門控鈣通道（L 型等）</title><rect x="${X1 - 20}" y="166" width="40" height="11" rx="5" fill="#d9e6c8" stroke="#55703a"/><rect x="${X1 - 20}" y="181" width="40" height="11" rx="5" fill="#d9e6c8" stroke="#55703a"/></g>`;
      ca += T(X1 + 26, 156, '電壓門控', { fs: 12, fill: '#55703a' }) + T(X1 + 26, 171, 'Ca²⁺ 通道', { fs: 12, fill: '#55703a' });
      const cid = `${p}-ca`;
      ca += `<path id="${cid}" d="M${X1 + 40},180 H${X1 - 40} Q${X1 - 64},184 ${X1 - 76},226" fill="none" stroke="#55703a" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#${p}-a-inc)"/>`;
      ca += anim ? [0, 1, 2].map(i => `<g><circle r="4.5" fill="#9ccf7a" stroke="#55703a"/><animateMotion dur="2.4s" begin="${-i * 0.8}s" repeatCount="indefinite"><mpath href="#${cid}"/></animateMotion></g>`).join('') : `<circle cx="${X1 - 30}" cy="180" r="4.5" fill="#9ccf7a" stroke="#55703a"/>`;
      ca += SUB(X1 - 70, 200, 'Ca²⁺ 流入', 'end');
      o += g(true, hi('ca'), ca);
    }
    // 胰島素顆粒與胞吐
    const gran = [[400, 250], [428, 262], [456, 248], [386, 280], [416, 292], [446, 284], [472, 300], [430, 322]];
    let gr = gran.map(q => `<g><circle cx="${q[0]}" cy="${q[1]}" r="10" fill="#e8f4f2" stroke="#7aa5aa" stroke-width="1.4"/><circle cx="${q[0]}" cy="${q[1]}" r="4.6" fill="${C.insulin}"/></g>`).join('');
    gr += T(490, 332, '胰島素顆粒', { fs: 12 });
    if (s >= 3) {
      gr += `<path d="M386,${Y1 - 2} q14,-22 28,0" fill="#e8f4f2" stroke="#7aa5aa" stroke-width="1.4"/><circle cx="400" cy="${Y1 - 8}" r="4.6" fill="${C.insulin}"/>`;
      const iid = `${p}-ins`;
      gr += `<path id="${iid}" d="M400,${Y1 - 6} V${Y1 + 42}" fill="none" stroke="${C.insulin}" stroke-width="2.2" marker-end="url(#${p}-a-ins)"/>`;
      gr += anim ? [0, 1, 2].map(i => `<g><circle r="4" fill="${C.insulin}"/><animateMotion dur="2s" begin="${-i * 0.66}s" repeatCount="indefinite"><mpath href="#${iid}"/></animateMotion></g>`).join('') : '';
      gr += T(392, Y1 + 34, '胰島素 → 門靜脈 → 肝臟', { fill: C.insulin, fs: 12, a: 'end' });
      gr += SUB(214, Y1 - 32, '胞吐：第一相（快）＋第二相（持續）', '');
    }
    o += g(true, hi('ca'), gr);
    // α 細胞旁分泌抑制
    if (s >= 4) {
      let al = `<g filter="url(#${p}-sh)"><ellipse cx="618" cy="300" rx="46" ry="38" fill="#e7defa" stroke="${C.glucagon}" stroke-width="1.6"/><circle cx="618" cy="300" r="12" fill="#b9a3dd"/></g>${T(618, 244, 'α 細胞', { a: 'middle', fill: C.glucagon })}${SUB(618, 258, '升糖素分泌↓', 'middle')}`;
      al += `<path d="M418,${Y1 + 14} H598 Q618,${Y1 + 14} 618,${Y1 - 30}" fill="none" stroke="${C.insulin}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#${p}-i-ins)"/>`;
      al += SUB(520, Y1 + 32, '旁分泌抑制', 'middle');
      o += g(true, hi('alpha'), al);
    }
    // GLP-1 受體（左側膜，7 次跨膜）→ cAMP 放大
    if (s >= 5) {
      const ry = 300;
      let gp = `<g><title>GLP-1 受體（G 蛋白偶聯受體，7 次跨膜）</title>${Array.from({ length: 7 }, (_, i) => `<rect x="${X0 - 12}" y="${ry - 30 + i * 9}" width="24" height="6" rx="3" fill="#bfe0c9" stroke="${C.incretin}"/>`).join('')}</g>`;
      gp += `<path d="M6,${ry - 8} c6,-10 16,-6 18,2 c4,8 -6,14 -12,10 c-6,-2 -8,-8 -6,-12z" fill="${C.incretin}"/>${T(8, ry - 40, 'GLP-1／GIP', { fill: C.incretin, fs: 12 })}`;
      gp += arrow(`M${X0 + 14},${ry} C${X0 + 60},${ry} ${X0 + 80},${ry + 20} ${X0 + 92},${ry + 24}`, C.incretin, `${p}-a-inc`);
      gp += `<ellipse cx="${X0 + 120}" cy="${ry + 30}" rx="28" ry="14" fill="#dff1e3" stroke="${C.incretin}" stroke-width="1.4"/><text x="${X0 + 120}" y="${ry + 34}" text-anchor="middle" class="ml" font-size="12">cAMP</text>${SUB(X0 + 120, ry + 58, 'PKA、Epac2', 'middle')}`;
      gp += arrow(`M${X0 + 150},${ry + 26} C${X0 + 220},${ry + 10} ${X0 + 280},${ry - 10} 372,${ry - 14}`, C.incretin, `${p}-a-inc`, { w: 2.6 });
      gp += T(300, ry - 30, '放大分泌（需先有葡萄糖）', { fill: C.incretin, fs: 11.5, a: 'middle' });
      o += g(true, hi('glp'), gp);
    }
    // SU／glinide：直接結合 SUR1
    if (s >= 6) {
      let su = `<g><rect x="${kx + 44}" y="14" width="40" height="16" rx="8" fill="var(--drug)"/><text x="${kx + 64}" y="25.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">SU</text></g>`;
      su += `<path d="M${kx + 48},30 L${kx + 30},${Y0 - 20}" stroke="var(--drug)" stroke-width="2.4" marker-end="url(#${p}-i-drug)"/>`;
      su += badgeDrug(kx + 98, 22, 'SU／glinide：結合 SUR1，直接關閉 K-ATP');
      su += T(kx + 114, 26, '結合 SUR1、直接關閉', { fill: 'var(--drug)', fs: 12 }) + SUB(kx + 114, 40, '不經葡萄糖感測 → 低血糖風險', '');
      o += g(true, hi('su'), su);
    }
    const lg = legend(12, 446, [
      [A.glc(p, 6, 0, 1.1), '葡萄糖'],
      [kion(6, 0), 'K⁺'],
      [`<circle cx="6" cy="0" r="4.5" fill="#9ccf7a" stroke="#55703a"/>`, 'Ca²⁺'],
      [`<circle cx="6" cy="0" r="4.6" fill="${C.insulin}"/>`, '胰島素'],
      [`<path d="M0,0 H12" stroke="#4a5f78" stroke-width="2.2" marker-end="url(#${p}-i-path)"/>`, '抑制'],
      [badgeDrug(6, 0), '藥物']
    ]);
    return `<svg viewBox="0 0 680 474" class="art molfig" role="img" aria-label="β 細胞葡萄糖刺激胰島素分泌分子示意圖，第 ${s + 1} 步">${A.defs(p)}${o}${lg}<text x="12" y="468" class="ps">示意圖：結構非實際比例；人類 β 細胞的葡萄糖轉運以 GLUT1 為主（齧齒類為 GLUT2）。</text></svg>`;
  };
})();
