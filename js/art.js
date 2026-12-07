/* 醫學插畫設計系統（Medical Illustration Design System）
   ─ 全部為本站原創 SVG 向量插畫：器官以漸層與高光表現立體感，標註、箭頭與動畫為獨立圖層，可編輯、可互動。
   ─ 色彩語言（全站一致，且一律搭配文字、箭頭樣式或圖例，不只靠顏色）：
       葡萄糖＝金黃　胰島素訊號＝青綠　升糖素＝紫　腸泌素＝綠　游離脂肪酸＝橄欖
       正常生理＝低飽和藍綠　病理異常＝珊瑚紅（另加 ! 標記）　藥物介入＝靛藍（另加「藥」標記）
       活化＝實心箭頭　抑制＝T 形端點 */
window.DM = window.DM || {};
(function () {
  const C = DM.C = {
    glucose: '#d99a0b', glucoseLight: '#f6c94c', insulin: '#0f9a8f', glucagon: '#7b5cc4', incretin: '#3f8f5a', ffa: '#8c7b2a',
    normal: '#5b9aa0', path: '#e0604f', drug: '#3f46b5', ink: 'var(--ink)', muted: 'var(--muted)'
  };

  /* 共用 defs：漸層、陰影、箭頭（活化／抑制）、葡萄糖分子符號 */
  DM.art = {};
  DM.art.defs = function (p) {
    const lg = (id, stops, x2, y2) => `<linearGradient id="${p}-${id}" x1="0" y1="0" x2="${x2 || 0}" y2="${y2 === undefined ? 1 : y2}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] !== undefined ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</linearGradient>`;
    const rg = (id, stops, cx, cy, r) => `<radialGradient id="${p}-${id}" cx="${cx || .4}" cy="${cy || .35}" r="${r || .75}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] !== undefined ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</radialGradient>`;
    const act = (id, col) => `<marker id="${p}-a-${id}" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1,1.5 L11,6 L1,10.5 L3.5,6z" fill="${col}"/></marker>`;
    const inh = (id, col) => `<marker id="${p}-i-${id}" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M6,0.5 V11.5" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/></marker>`;
    return `<defs>
      ${rg('liver', [[0, '#c9675c'], [.55, '#a3443b'], [1, '#6c2723']])}
      ${rg('kidney', [[0, '#c46a5e'], [.6, '#9b4239'], [1, '#62271f']])}
      ${rg('panc', [[0, '#f3d9a6'], [.6, '#dfb675'], [1, '#b98a46']])}
      ${rg('brain', [[0, '#f6d3cb'], [.6, '#e3aaa1'], [1, '#bf7d76']])}
      ${lg('muscle', [[0, '#d4625c'], [.5, '#a63a3c'], [1, '#7a2630']], 0, 1)}
      ${rg('fat', [[0, '#fff6d6'], [.7, '#f6e1a0'], [1, '#e2c36d']], .45, .4, .7)}
      ${lg('gut', [[0, '#f1b5a6'], [1, '#d48577']], 0, 1)}
      ${rg('vessel', [[0, '#fbe9e7'], [.8, '#f6d2cd'], [1, '#e9aea6']], .5, .5, .6)}
      ${lg('body', [[0, 'var(--panel)'], [1, 'var(--bg)']], 1, 1)}
      ${rg('islet', [[0, '#ffffff'], [1, '#f2ece1']], .5, .5, .6)}
      ${rg('glc', [[0, '#ffe28a'], [1, '#d99a0b']], .35, .3, .8)}
      <filter id="${p}-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="2.2" flood-color="#1b2a3a" flood-opacity=".22"/></filter>
      <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      ${act('glc', C.glucose)}${act('ins', C.insulin)}${act('gcg', C.glucagon)}${act('inc', C.incretin)}${act('ffa', C.ffa)}${act('path', C.path)}${act('drug', C.drug)}${act('ink', '#4a5f78')}
      ${inh('ins', C.insulin)}${inh('drug', C.drug)}${inh('path', C.path)}${inh('gcg', C.glucagon)}
      <symbol id="${p}-glcm" viewBox="-6 -6 12 12" overflow="visible"><path d="M0,-5 L4.33,-2.5 L4.33,2.5 L0,5 L-4.33,2.5 L-4.33,-2.5z" fill="url(#${p}-glc)" stroke="#8a5f00" stroke-width=".8"/></symbol>
    </defs>`;
  };

  /* 葡萄糖分子（六角形） */
  DM.art.glc = (p, x, y, s) => `<use href="#${p}-glcm" x="${x - 6 * (s || 1)}" y="${y - 6 * (s || 1)}" width="${12 * (s || 1)}" height="${12 * (s || 1)}"/>`;

  /* ---------- 器官插畫（以原點為中心，s 為縮放） ---------- */
  const T = (x, y, s, inner, extra) => `<g transform="translate(${x},${y}) scale(${s || 1})" ${extra || ''}>${inner}</g>`;

  DM.art.liver = (p, x, y, s, o) => T(x, y, s, `
    <path filter="url(#${p}-sh)" d="M-70,-10 C-66,-34 -30,-46 14,-44 C44,-43 70,-36 78,-24 C84,-15 74,-8 58,-4 C36,2 16,14 -2,30 C-18,44 -42,48 -58,36 C-72,25 -74,8 -70,-10Z" fill="url(#${p}-liver)" stroke="#5b201c" stroke-width="1.2"/>
    <path d="M6,-43 C4,-24 -2,-6 -6,16" stroke="#e7a59c" stroke-width="1.6" fill="none" opacity=".7"/>
    <path d="M-58,-22 C-40,-36 -10,-40 14,-38" stroke="#f0b3aa" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
    <ellipse cx="-18" cy="30" rx="9" ry="6" fill="#6f9a5a" stroke="#466b38" stroke-width="1" transform="rotate(-20 -18 30)"/>
    ${o && o.glycogen ? Array.from({ length: 9 }, (_, i) => `<circle cx="${-42 + (i % 5) * 14}" cy="${-14 + Math.floor(i / 5) * 14}" r="3.2" fill="#f2e7c9" stroke="#b28a3c" stroke-width=".7"/>`).join('') : ''}`);

  DM.art.kidney = (p, x, y, s, o) => T(x, y, s, `
    <path filter="url(#${p}-sh)" d="M4,-46 C-26,-48 -40,-20 -38,4 C-36,32 -18,50 6,46 C20,44 24,32 16,22 C8,12 8,-8 16,-18 C26,-30 22,-45 4,-46Z" fill="url(#${p}-kidney)" stroke="#4d1c17" stroke-width="1.2"/>
    <path d="M-24,-22 C-30,-6 -30,12 -22,28" stroke="#d98e83" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>
    ${[[-12, -26, -20], [-20, -6, 0], [-18, 16, 20], [-6, 32, 40]].map(a => `<path d="M${a[0]},${a[1]} l12,${a[0] < -15 ? 6 : 4} l-4,8z" fill="#7a2c25" opacity=".55" transform="rotate(${a[2]} ${a[0]} ${a[1]})"/>`).join('')}
    <path d="M12,-12 C2,-4 2,8 10,16 C14,10 18,4 24,2 C18,-2 16,-8 12,-12Z" fill="#f1ddc6" stroke="#b78f6c" stroke-width=".9"/>
    <path d="M22,4 C34,10 36,30 32,${o && o.ureter === false ? 30 : 60}" stroke="#e8d3b9" stroke-width="4" fill="none" stroke-linecap="round"/>`);

  DM.art.pancreas = (p, x, y, s) => T(x, y, s, `
    <path filter="url(#${p}-sh)" d="M-70,4 C-72,-14 -56,-22 -44,-14 C-28,-4 -6,-16 18,-18 C40,-20 62,-22 72,-12 C78,-4 72,6 60,8 C36,12 14,8 -6,16 C-22,22 -34,34 -50,30 C-62,27 -69,18 -70,4Z" fill="url(#${p}-panc)" stroke="#9c7238" stroke-width="1.1"/>
    ${Array.from({ length: 16 }, (_, i) => `<circle cx="${-56 + i * 8}" cy="${(i % 3) * 5 - 6 + (i < 4 ? 8 : 0)}" r="3.4" fill="#f7e6c2" opacity=".55"/>`).join('')}
    <path d="M-62,6 C-30,0 20,-6 66,-10" stroke="#c9a463" stroke-width="1.4" fill="none" stroke-dasharray="2 3"/>`);

  /* 胰島放大圖：β 細胞（青綠）在中央、α 細胞（紫）在周邊（人類胰島中兩者其實交錯分布，此為示意） */
  DM.art.islet = (p, x, y, s) => {
    const cells = [];
    for (let r = 0; r < 3; r++) {
      const n = [1, 6, 11][r], R = [0, 11, 22][r];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + r * .3;
        const isA = r === 2 && i % 2 === 0;
        cells.push(`<circle cx="${(Math.cos(a) * R).toFixed(1)}" cy="${(Math.sin(a) * R).toFixed(1)}" r="${r === 2 ? 6 : 6.4}" fill="${isA ? '#b6a2e6' : '#7fd1c7'}" stroke="${isA ? C.glucagon : C.insulin}" stroke-width="1.1"/>`);
      }
    }
    return T(x, y, s, `<circle r="34" fill="url(#${p}-islet)" stroke="#c9b48a" stroke-width="1.4" filter="url(#${p}-sh)"/>${cells.join('')}<path d="M-30,18 C-10,30 14,30 30,16" stroke="#d96b6b" stroke-width="1.6" fill="none" opacity=".7"/>`);
  };

  DM.art.brain = (p, x, y, s) => T(x, y, s, `
    <path filter="url(#${p}-sh)" d="M-46,6 C-52,-22 -30,-44 -2,-44 C26,-46 50,-30 50,-6 C52,10 42,20 30,22 C24,30 12,32 4,28 C-6,34 -24,32 -32,24 C-44,22 -48,16 -46,6Z" fill="url(#${p}-brain)" stroke="#9a5d58" stroke-width="1.2"/>
    <path d="M14,26 C22,34 36,36 44,26 C40,22 34,20 28,22" fill="#d99a92" stroke="#9a5d58" stroke-width="1"/>
    <path d="M6,26 C6,36 4,44 8,52" stroke="#d9a39b" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g fill="none" stroke="#a9665f" stroke-width="1.3" opacity=".75" stroke-linecap="round">
      <path d="M-36,-14 C-28,-22 -20,-12 -12,-20 C-4,-28 4,-18 12,-26"/><path d="M-40,2 C-30,-6 -22,4 -12,-4 C-2,-12 8,-2 18,-10 C26,-16 34,-8 40,-14"/>
      <path d="M-34,16 C-26,8 -16,18 -8,10 C0,4 10,14 20,8"/><path d="M-8,-40 C-12,-30 -6,-26 -10,-18"/><path d="M22,-34 C18,-26 26,-20 20,-12"/>
    </g>
    <ellipse cx="2" cy="10" rx="9" ry="6" fill="${C.normal}" opacity=".28"/>`);

  DM.art.muscle = (p, x, y, s) => T(x, y, s, `
    <path d="M-6,-60 C-4,-66 4,-66 6,-60 L5,-44 L-5,-44Z M-5,44 L5,44 L6,60 C4,66 -4,66 -6,60Z" fill="#efe3d0" stroke="#c4b294" stroke-width="1"/>
    <path filter="url(#${p}-sh)" d="M-5,-46 C-26,-30 -28,30 -5,46 L5,46 C28,30 26,-30 5,-46Z" fill="url(#${p}-muscle)" stroke="#5e1b23" stroke-width="1.2"/>
    <g stroke="#f2a6a0" stroke-width="1" opacity=".55" fill="none">${[-14, -7, 0, 7, 14].map(d => `<path d="M${d * .3},-44 C${d * 1.3},-20 ${d * 1.3},20 ${d * .3},44"/>`).join('')}</g>
    <path d="M-12,-26 C-16,-8 -16,8 -12,26" stroke="#ffd0cb" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`);

  DM.art.fat = (p, x, y, s) => {
    const pts = [[-20, -14, 13], [4, -18, 12], [24, -6, 11], [-24, 10, 11], [0, 4, 13], [20, 16, 11], [-6, 24, 10]];
    return T(x, y, s, `<g filter="url(#${p}-sh)">${pts.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="url(#${p}-fat)" stroke="#c3a252" stroke-width="1.1"/><path d="M${c[0] - c[2] * .7},${c[1] + c[2] * .55} q${c[2] * .3},${c[2] * .25} ${c[2] * .55},${c[2] * .3}" stroke="#7d6a2c" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}</g>
      <path d="M-34,-24 C-10,-34 20,-30 36,-22" stroke="#d96b6b" stroke-width="1.6" fill="none" opacity=".6"/>`);
  };

  DM.art.gut = (p, x, y, s) => {
    const loop = 'M-44,-26 C-20,-36 20,-36 44,-26 C56,-20 50,-8 38,-8 C16,-8 -16,-10 -38,-6 C-52,-3 -52,10 -38,12 C-16,15 16,12 38,14 C52,16 52,30 38,30 C16,32 -14,30 -40,32';
    return T(x, y, s, `<path d="M-58,-40 C-60,-50 -40,-52 -30,-46 L30,-46 C42,-50 60,-48 58,-36 L60,34 C62,46 46,48 38,44" fill="none" stroke="#c99e8e" stroke-width="9" stroke-linecap="round" opacity=".55"/>
      <path d="${loop}" fill="none" stroke="#9c5a4f" stroke-width="15" stroke-linecap="round" filter="url(#${p}-sh)"/>
      <path d="${loop}" fill="none" stroke="url(#${p}-gut)" stroke-width="12.5" stroke-linecap="round"/>
      <path d="${loop}" fill="none" stroke="#fbd8cf" stroke-width="3" stroke-linecap="round" opacity=".55" transform="translate(-1,-2.5)"/>`);
  };

  DM.art.bladder = (p, x, y, s) => T(x, y, s, `<path d="M-14,-10 C-16,-22 16,-22 14,-10 C18,4 10,16 0,16 C-10,16 -18,4 -14,-10Z" fill="#f3e3b0" stroke="#b9974a" stroke-width="1.2" filter="url(#${p}-sh)"/><path d="M-8,-6 C-6,4 6,4 8,-6" stroke="${C.glucose}" stroke-width="1.6" fill="none" opacity=".8"/>`);

  /* 人體輪廓（柔和、無性別特徵） */
  DM.art.body = p => `<g fill="url(#${p}-body)" stroke="var(--line)" stroke-width="2">
    <ellipse cx="210" cy="60" rx="50" ry="56"/>
    <path d="M186,112 C186,124 182,130 172,134 C130,144 112,158 106,190 L92,350 C90,370 110,372 112,352 L126,230 C128,300 126,360 130,392 C132,412 140,420 144,440 L150,590 L196,590 L204,452 L216,452 L224,590 L270,590 L276,440 C280,420 288,412 290,392 C294,360 292,300 294,230 L308,352 C310,372 330,370 328,350 L314,190 C308,158 290,144 248,134 C238,130 234,124 234,112Z"/></g>`;

  /* 器官依 id 繪製（用於人體圖與水池模型） */
  DM.art.organ = function (p, id, x, y, s, o) {
    switch (id) {
      case 'liver': return DM.art.liver(p, x, y, s, o);
      case 'kidney': return DM.art.kidney(p, x, y, s, o);
      case 'brain': return DM.art.brain(p, x, y, s);
      case 'muscle': return DM.art.muscle(p, x, y, s);
      case 'fat': return DM.art.fat(p, x, y, s);
      case 'gut': return DM.art.gut(p, x, y, s);
      case 'pancreas': return DM.art.pancreas(p, x, y, s);
      case 'islet': return DM.art.islet(p, x, y, s);
      case 'bladder': return DM.art.bladder(p, x, y, s);
    }
    return '';
  };

  /* 減少動畫：系統設定或使用者切換 */
  DM.reduceMotion = () => document.documentElement.dataset.motion === 'reduce' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 沿路徑移動的葡萄糖粒子（SMIL animateMotion；減少動畫時不產生） */
  DM.art.particles = function (p, pathId, n, dur, color) {
    if (DM.reduceMotion() || n <= 0) return '';
    return Array.from({ length: n }, (_, i) => `<g class="ptc"><use href="#${p}-glcm" x="-4" y="-4" width="8" height="8"${color ? ` style="filter:hue-rotate(0)"` : ''}/><animateMotion dur="${dur}s" begin="${(-i * dur / n).toFixed(2)}s" repeatCount="indefinite" rotate="0"><mpath href="#${pathId}"/></animateMotion></g>`).join('');
  };
})();
