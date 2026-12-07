/* 首頁插畫：學習階梯（主視覺）與研究脈絡時間軸的器官小圖示
   全部為本站原創 SVG，沿用 DM.art 的器官插畫；靜態圖，不使用動畫。
   四階段配色（CSS 變數）：--s1 正常生理、--s2 病理生理、--s3 藥物機轉、--s4 臨床治療 */
window.DM = window.DM || {};
(function () {
  const A = DM.art;
  let uid = 0;
  const tx = (x, y, t, o) => `<text x="${x}" y="${y}" text-anchor="${(o && o.a) || 'middle'}" font-size="${(o && o.s) || 15}" ${o && o.w ? `font-weight="${o.w}"` : ''} fill="${(o && o.c) || 'var(--ink)'}">${t}</text>`;

  DM.homeArt = {};

  /* 主視覺：四階學習階梯，每一階上方是該階段的代表圖示 */
  DM.homeArt.hero = function () {
    const p = 'hh' + (uid++);
    const steps = [
      { x: 16, top: 318, c: 'var(--s1)', n: '1', t: '正常生理' },
      { x: 142, top: 256, c: 'var(--s2)', n: '2', t: '病理生理' },
      { x: 268, top: 194, c: 'var(--s3)', n: '3', t: '藥物機轉' },
      { x: 394, top: 132, c: 'var(--s4)', n: '4', t: '個別化治療' }
    ];
    const W = 118, B = 392;
    const icon = [
      /* 1 血液水池：容器＋水面＋葡萄糖 */
      (cx, cy) => `<rect x="${cx - 40}" y="${cy - 30}" width="80" height="58" rx="14" fill="#fdf6e6" stroke="#c9a85a" stroke-width="1.8" filter="url(#${p}-sh)"/>
        <path d="M${cx - 38},${cy - 6} C${cx - 20},${cy - 12} ${cx},${cy} ${cx + 20},${cy - 8} S${cx + 38},${cy - 4} ${cx + 38},${cy - 6} V${cy + 16} Q${cx + 38},${cy + 26} ${cx + 28},${cy + 26} H${cx - 28} Q${cx - 38},${cy + 26} ${cx - 38},${cy + 16}Z" fill="${DM.C.glucoseLight}" opacity=".5"/>
        ${A.glc(p, cx - 18, cy + 10, 1.1)}${A.glc(p, cx + 2, cy + 4, 1.1)}${A.glc(p, cx + 20, cy + 12, 1.1)}
        <path d="M${cx - 62},${cy - 2} H${cx - 44}" stroke="${DM.C.glucose}" stroke-width="3" marker-end="url(#${p}-a-glc)"/><path d="M${cx + 44},${cy - 2} H${cx + 62}" stroke="${DM.C.glucose}" stroke-width="3" marker-end="url(#${p}-a-glc)"/>`,
      /* 2 器官：肝臟＋胰島 */
      (cx, cy) => `${A.liver(p, cx - 8, cy + 6, .5)}${A.islet(p, cx + 30, cy - 14, .52)}`,
      /* 3 藥物：膠囊＋錠劑 */
      (cx, cy) => `<g transform="translate(${cx - 6},${cy}) rotate(-32)" filter="url(#${p}-sh)"><rect x="-34" y="-13" width="68" height="26" rx="13" fill="#fff" stroke="#3f46b5" stroke-width="1.8"/><path d="M0,-13 H21 A13,13 0 0 1 21,13 H0Z" fill="#5a62cf"/><path d="M-26,-6 H-8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
        <g transform="translate(${cx + 30},${cy + 18})" filter="url(#${p}-sh)"><circle r="14" fill="#eef0ff" stroke="#3f46b5" stroke-width="1.6"/><path d="M-9,0 H9" stroke="#3f46b5" stroke-width="1.6"/></g>`,
      /* 4 病人：人形＋共病／器官保護的小徽章 */
      (cx, cy) => `<g filter="url(#${p}-sh)"><circle cx="${cx - 6}" cy="${cy - 20}" r="15" fill="#e9d2bf" stroke="#9a7a62" stroke-width="1.4"/>
        <path d="M${cx - 36},${cy + 30} C${cx - 36},${cy + 4} ${cx - 22},${cy - 2} ${cx - 6},${cy - 2} C${cx + 10},${cy - 2} ${cx + 24},${cy + 4} ${cx + 24},${cy + 30}Z" fill="#6f8fa8" stroke="#4d6b82" stroke-width="1.4"/></g>
        <g transform="translate(${cx + 30},${cy - 18})"><circle r="15" fill="#fff" stroke="var(--s4)" stroke-width="2"/><path d="M0,7 C-12,-1 -9,-11 -3,-9 C-1,-8 0,-6 0,-5 C0,-6 1,-8 3,-9 C9,-11 12,-1 0,7Z" fill="#e0604f"/></g>`
    ];
    return `<svg class="art homehero" viewBox="0 40 528 362" role="img" aria-label="四階學習階梯：正常生理、病理生理、藥物機轉、個別化治療">
      ${A.defs(p)}
      <path d="M44,286 C150,250 250,170 470,70" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="3 7" opacity=".7" marker-end="url(#${p}-a-ink)"/>
      ${steps.map((s, i) => `<g>
        <rect x="${s.x}" y="${s.top}" width="${W}" height="${B - s.top}" rx="10" fill="${s.c}" opacity=".13"/>
        <rect x="${s.x}" y="${s.top}" width="${W}" height="6" rx="3" fill="${s.c}"/>
        <circle cx="${s.x + 20}" cy="${s.top + 30}" r="12" fill="${s.c}"/>${tx(s.x + 20, s.top + 35, s.n, { s: 14, w: 700, c: '#fff' })}
        ${tx(s.x + 38, s.top + 36, s.t, { a: 'start', s: s.t.length > 4 ? 14.5 : 16, w: 700, c: s.c })}
        ${icon[i](s.x + W / 2, s.top - 44)}</g>`).join('')}
      <line x1="8" y1="${B}" x2="520" y2="${B}" stroke="var(--line)" stroke-width="2"/>
    </svg>`;
  };

  /* 時間軸用的器官小圖示（β、α 細胞都用胰島圖，另加文字區分） */
  const ICON = { beta: ['islet', .95], alpha: ['islet', .95], liver: ['liver', .62], muscle: ['muscle', .55], fat: ['fat', .95], gut: ['gut', .62], kidney: ['kidney', .72], brain: ['brain', .7] };
  DM.homeArt.organ = function (id) {
    const p = 'hi' + (uid++), o = ICON[id];
    return `<svg class="art hicon" viewBox="-50 -50 100 100" aria-hidden="true">${A.defs(p)}${A.organ(p, o[0], 0, 0, o[1])}</svg>`;
  };
  /* 「個別化治療」的小圖示：病人＋心臟、腎臟（器官保護）徽章 */
  DM.homeArt.patient = function () {
    const p = 'hp' + (uid++);
    return `<svg class="art hicon" viewBox="-50 -50 100 100" aria-hidden="true">${A.defs(p)}
      <circle cx="-8" cy="-18" r="14" fill="#e9d2bf" stroke="#9a7a62" stroke-width="1.4"/>
      <path d="M-36,34 C-36,8 -24,0 -8,0 C8,0 20,8 20,34Z" fill="#6f8fa8" stroke="#4d6b82" stroke-width="1.4"/>
      <g transform="translate(28,-20)"><circle r="14" fill="#fff" stroke="var(--s4)" stroke-width="2"/><path d="M0,7 C-12,-1 -9,-11 -3,-9 C-1,-8 0,-6 0,-5 C0,-6 1,-8 3,-9 C9,-11 12,-1 0,7Z" fill="#e0604f"/></g>
      ${A.kidney(p, 30, 18, .3)}</svg>`;
  };
})();
