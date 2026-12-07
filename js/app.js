/* 主程式：路由、學習深度、各模組畫面、進度／書籤／錯題／字卡、搜尋 */
{
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const view = $('#view');

  /* ---------- 儲存（localStorage 可能不可用） ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('dm-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dm-' + k, JSON.stringify(v)); } catch (e) { /* 無法儲存時只在本次瀏覽有效 */ } }
  };
  const S = {
    mode: store.get('mode', 'clin'),
    done: store.get('done', []),
    bm: store.get('bm', []),
    wrong: store.get('wrong', []),
    cards: store.get('cards', {}),
    sim: store.get('sim', null),
    combo: store.get('combo', ['metformin', 'sglt2i']),
    seen: store.get('seen', [])
  };
  const save = k => store.set(k, S[k]);

  /* ---------- 文字格式：跳脫 HTML，再轉換證據標記與文獻 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function fmt(t) {
    let h = esc(t);
    h = h.replace(/\{([DIHPU])\}/g, (m, k) => `<span class="ev ${DM.evidenceTypes[k].cls}" title="${DM.evidenceTypes[k].name}">${DM.evidenceTypes[k].name}</span>`);
    h = h.replace(/\[\[(g:)?([\w-]+)\]\]/g, (m, g, id) => {
      if (g) { const x = DM.guideById[id]; return x ? `<a class="ref" href="${x.url}" target="_blank" rel="noopener" title="${esc(x.name)}">${esc(x.org)}${x.year ? ' ' + x.year : ''}</a>` : ''; }
      const s = DM.studyById[id]; return s ? `<a class="ref" href="https://doi.org/${s.doi}" target="_blank" rel="noopener" title="${esc(s.name + '（' + s.journal + ' ' + s.year + '）：' + s.finding)}">${esc(s.name)}</a>` : '';
    });
    return h;
  }
  const plain = t => String(t || '').replace(/\{[DIHPU]\}/g, '').replace(/\[\[[^\]]+\]\]/g, '');
  /* 依學習深度選文字：民眾 L→S；醫學生 S→L；臨床 S＋C */
  function pick(o) {
    if (!o) return '';
    if (typeof o === 'string') return o;
    if (S.mode === 'lay') return o.L || o.S || o.C || '';
    if (S.mode === 'stu') return o.S || o.L || '';
    return [o.S || o.L, o.C].filter(Boolean).join(' ');
  }
  const atLeast = m => ({ lay: 0, stu: 1, clin: 2 })[S.mode] >= ({ lay: 0, stu: 1, clin: 2 })[m];

  /* ---------- 導覽 ---------- */
  const modules = [
    { id: 'physiology', n: 1, t: '正常血糖調控' },
    { id: 'octet', n: 2, t: '八重奏' },
    { id: 'drugs', n: 3, t: '藥物作用機轉' },
    { id: 'combo', n: 4, t: '合併治療探索器' },
    { id: 'sim', n: 5, t: '臨床決策模擬' }
  ];
  function renderNav(route) {
    const base = route.split('-')[0];
    const cur = base === 'drug' ? 'drugs' : base;
    const pct = Math.round(S.done.length / modules.length * 100);
    $('#nav').innerHTML = `<a href="#home" class="${cur === 'home' ? 'on' : ''}"><span class="num">⌂</span>首頁與學習路徑</a>
      <div class="navprog">學習進度 ${S.done.length}/${modules.length}<div class="bar"><i style="width:${pct}%"></i></div></div>
      <div class="grp">學習模組</div>
      ${modules.map(m => `<a href="#${m.id}" class="${cur === m.id ? 'on' : ''} ${S.done.includes(m.id) ? 'done' : ''}"><span class="num">${S.done.includes(m.id) ? '✓' : m.n}</span>${m.t}</a>`).join('')}
      <div class="grp">記憶與證據</div>
      <a href="#review" class="${cur === 'review' ? 'on' : ''}"><span class="num">↻</span>複習：測驗・字卡・錯題</a>
      <a href="#evidence" class="${cur === 'evidence' ? 'on' : ''}"><span class="num">§</span>指引與文獻</a>`;
  }
  function setMode(m) {
    S.mode = m; save('mode');
    document.body.dataset.mode = m;
    $$('.mode button').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === m));
  }

  /* ---------- 共用小元件 ---------- */
  const starBtn = (key, title, hash) => {
    const on = S.bm.some(b => b.key === key);
    return `<button type="button" class="star" data-bm="${esc(key)}" data-bt="${esc(title)}" data-bh="${esc(hash)}" aria-pressed="${on}">${on ? '★ 已加入書籤' : '☆ 加入書籤'}</button>`;
  };
  const doneBtn = id => `<div class="row" style="margin-top:28px"><button type="button" class="btn ${S.done.includes(id) ? 'ghost' : ''}" data-done="${id}">${S.done.includes(id) ? '✓ 已完成（點擊取消）' : '標記本模組為已完成'}</button></div>`;
  const evLegend = () => `<div class="legend">${Object.keys(DM.evidenceTypes).map(k => `<span class="ev ${DM.evidenceTypes[k].cls}">${DM.evidenceTypes[k].name}</span>`).join('')}</div>`;
  const flowLegend = (withDrug) => `<div class="legend">${Object.keys(DM.flowKinds).map(k => `<span><i style="background:${DM.flowKinds[k].color}"></i>${DM.flowKinds[k].name}</span>`).join('')}<span><i style="background:var(--path)"></i>病理異常</span>${withDrug ? '<span><i style="background:var(--drug)"></i>藥物介入後</span>' : ''}</div>`;
  const organChip = (id, pressed, attr) => { const o = DM.organById[id]; return `<button type="button" class="chip organ" ${attr}="${id}" aria-pressed="${!!pressed}" style="${pressed ? `background:${o.color};border-color:${o.color}` : `border-color:${o.color};color:${o.color}`}">${o.name}</button>`; };
  const drugLink = id => { const d = DM.drugById[id]; return `<a class="chip" href="#drug-${id}" style="text-decoration:none;color:var(--drug);border-color:var(--drug)">${esc(d.name)}</a>`; };
  const meter = (v, max, cls) => `<span class="meter ${cls || ''}" aria-label="${v}/${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span>`;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const markWrong = id => { if (!S.wrong.includes(id)) { S.wrong.push(id); save('wrong'); } };
  const clearWrong = id => { S.wrong = S.wrong.filter(x => x !== id); save('wrong'); };

  /* ---------- 首頁 ---------- */
  function vHome() {
    const due = allCards().filter(c => !S.cards[c.id] || S.cards[c.id].due <= today()).length;
    return `<section class="hero">
      <div>
        <h1>從致病機轉出發，<br>理解藥物如何互補</h1>
        <p class="lede">先看正常的血糖如何被調控，再看第二型糖尿病的八個致病缺陷，接著理解每一類藥修正了哪一個缺陷、哪些藥合在一起能互補，最後回到眼前這一位病人。</p>
        <ol class="path">
          <li><b>正常血糖調控</b>：空腹與餐後、胰島素與升糖素、腸泌素、腎臟再吸收。</li>
          <li><b>八重奏</b>：β、α、肝、肌、脂、腸、腎、腦，正常與異常並排比較。</li>
          <li><b>藥物機轉</b>：10 類藥物，統一 14 項學習架構，用藥前後動態比較。</li>
          <li><b>合併治療探索器</b>：選幾種藥，看已介入與未介入的缺陷、互補與重疊。</li>
          <li><b>臨床決策模擬</b>：調整病人條件，練習個人化的臨床推理。</li>
        </ol>
        <div class="row"><a class="btn" href="#physiology" style="text-decoration:none">開始學習</a><a class="btn ghost" href="#review" style="text-decoration:none">今天待複習字卡：${due} 張</a></div>
      </div>
      <div class="fig">${DM.bodyMap({ state: 'pf', id: 'home' })}</div>
    </section>
    <h2>三種學習深度</h2>
    <div class="grid3">${DM.modes.map(m => `<button type="button" class="card" data-setmode="${m.id}" style="text-align:left;${S.mode === m.id ? 'border-color:var(--teal);border-width:2px' : ''}"><h3>${m.name}模式${S.mode === m.id ? '（目前）' : ''}</h3><p>${{ lay: '白話與人體圖解，不需要醫學背景。', stu: '加入生理、病理生理與藥理名詞。', clin: '加入分子機轉、臨床決策、共病、安全性與實證。' }[m.id]}</p></button>`).join('')}</div>
    <h2>本站如何標示證據</h2>
    <p>同一句話是「藥物直接作用」、「間接生理效應」、「機轉假說」還是「已證實的臨床結果」，意義完全不同。本站在文字中用以下標籤區分，試驗名稱可直接點開原始文獻。</p>
    ${evLegend()}
    <div class="note">HbA1c 下降不等於死亡率下降（例如 ACCORD）；β 細胞功能改善不等於 β 細胞質量保存；同類藥物中單一試驗的結果不能直接外推到全類；動物實驗不等於人體臨床效益。</div>`;
  }

  /* ---------- Module 1 正常生理 ---------- */
  const topicOfOrgan = { beta: 'islet', alpha: 'islet', liver: 'liver', muscle: 'muscle', fat: 'fat', gut: 'incretin', kidney: 'kidney', brain: 'brain' };
  let physState = 'pf';
  function vPhys() {
    return `<h1>Module 1　正常血糖調控生理</h1>
    <p class="lede">先建立正常生理：血糖是由「流入」（腸道吸收、肝臟與腎臟釋放）與「流出」（肌肉、大腦、脂肪使用）共同決定，荷爾蒙調節每一個水龍頭。點選器官可跳到對應段落。</p>
    <div class="grid2">
      <div style="position:sticky;top:72px">
        <div class="row"><div class="seg" role="group" aria-label="狀態"><button type="button" data-phys="nf" aria-pressed="${physState === 'nf'}">空腹</button><button type="button" data-phys="pf" aria-pressed="${physState === 'pf'}">餐後</button></div>${starBtn('phys', 'Module 1 正常血糖調控', '#physiology')}</div>
        <div class="fig">${DM.bodyMap({ state: physState, id: 'phys' })}</div>
        ${flowLegend(false)}
        <p class="note">${physState === 'nf' ? '空腹：肝臟（與腎臟）釋放葡萄糖、升糖素較高、大腦持續用糖；胰島素維持在低基礎量。' : '餐後：腸道吸收葡萄糖、腸泌素放大胰島素分泌、升糖素下降、肝臟停止放糖、肌肉大量攝取。'}箭頭粗細為示意強度，不是測量值。</p>
      </div>
      <div>${DM.physTopics.map(t => `<section id="t-${t.id}" class="panel" style="margin-bottom:14px"><h3 style="margin-top:0">${t.title}</h3><p>${fmt(pick(t))}</p></section>`).join('')}
      ${atLeast('stu') ? `<h3>胰島素與升糖素對照</h3><div class="tbl"><table class="stack"><thead><tr><th>作用</th><th>胰島素</th><th>升糖素</th></tr></thead><tbody>
        <tr><td>分泌細胞</td><td>β 細胞</td><td>α 細胞</td></tr>
        <tr><td>刺激因素</td><td>血糖↑、腸泌素、胺基酸</td><td>血糖↓、胺基酸、交感神經</td></tr>
        <tr><td>肝臟</td><td>肝醣合成↑、糖質新生↓</td><td>肝醣分解↑、糖質新生↑、酮體生成↑</td></tr>
        <tr><td>肌肉</td><td>GLUT4 移位、葡萄糖攝取↑</td><td>（肌肉幾乎無升糖素受體）</td></tr>
        <tr><td>脂肪</td><td>脂肪分解↓、脂肪合成↑</td><td>作用有限</td></tr>
        <tr><td>淨效果</td><td>降血糖、儲存能量</td><td>升血糖、動用能量</td></tr></tbody></table></div>` : ''}
      </div>
    </div>${doneBtn('physiology')}`;
  }

  /* ---------- Module 2 八重奏 ---------- */
  let octSel = 'beta', octState = 'dp';
  function vOctet() {
    const o = DM.octetById[octSel], org = DM.organById[octSel];
    const sec = (title, obj, cls) => { const t = pick(obj); return t ? `<div class="${cls || ''}"><b>${title}</b><p style="margin:4px 0 0">${fmt(t)}</p></div>` : ''; };
    return `<h1>Module 2　第二型糖尿病八重奏</h1>
    <p class="lede">${fmt('DeFronzo 2009 年 Banting Lecture 提出 Ominous Octet：第二型糖尿病至少由八個器官／細胞的缺陷共同造成。[[g:banting]]')}</p>
    <p class="lede" style="margin-top:-8px">記憶口訣「<b>三少五多</b>」——三少：胰島素分泌、肌肉攝糖、腸泌素效應；五多：升糖素、肝臟產糖、脂肪分解、腎臟再吸收、腦部食慾失調。</p>
    <div class="chips" role="group" aria-label="選擇器官">${DM.octet.map(x => organChip(x.id, x.id === octSel, 'data-oct')).join('')}</div>
    <div class="row"><div class="seg" role="group" aria-label="狀態"><button type="button" data-octstate="df" aria-pressed="${octState === 'df'}">空腹</button><button type="button" data-octstate="dp" aria-pressed="${octState === 'dp'}">餐後</button></div><span class="note">左：正常；右：第二型糖尿病（紅色＝異常流向，虛線圈＝八重奏缺陷）</span></div>
    <div class="compare" style="margin:10px 0">
      <div class="fig" style="padding:0"><p style="margin:8px 12px 0;font-weight:700;color:var(--teal)">正常</p>${DM.bodyMap({ state: octState === 'df' ? 'nf' : 'pf', sel: octSel, id: 'on' })}</div>
      <div class="fig" style="padding:0"><p style="margin:8px 12px 0;font-weight:700;color:var(--path)">第二型糖尿病</p>${DM.bodyMap({ state: octState, sel: octSel, bad: DM.octet.map(x => x.id), id: 'od' })}</div>
    </div>
    ${flowLegend(false)}
    <section class="panel" style="border-top:5px solid ${org.color}">
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">${o.n}. ${o.title}</h2>${starBtn('oct-' + o.id, '八重奏：' + o.title, '#octet-' + o.id)}</div>
      <div class="compare" style="margin-top:12px">${sec('正常生理', o.normal, 'st-n')}${sec('糖尿病時的異常', o.defect, 'st-p')}</div>
      <div style="margin-top:12px">${sec('如何導致高血糖', o.toHyper)}${atLeast('stu') ? sec('與其他器官的交互影響', o.links) : ''}${sec('臨床表現', o.clinical)}</div>
      <div class="drugbox"><b>可介入的藥物</b><div class="chips">${o.drugs.map(id => { const c = DM.drugById[id].cover[o.id]; return `<a class="chip" href="#drug-${id}" style="text-decoration:none;color:var(--drug);border-color:var(--drug)">${esc(DM.drugById[id].name)}${c ? `<span class="ev ${DM.evidenceTypes[c[1]].cls}">${c[0] === 2 ? '主要' : '次要'}・${DM.evidenceTypes[c[1]].name}</span>` : ''}</a>`; }).join('')}</div></div>
      <b>必須記住的核心觀念</b><ul class="core">${o.core.filter((c, i) => S.mode !== 'lay' || i === 0).map(c => `<li>${fmt(c)}</li>`).join('')}</ul>
      ${recallBox('oct-' + o.id, o.recall)}
    </section>
    <h2>惡性循環</h2>
    <div class="cyc">${DM.cycle.map((c, i) => `<span class="n">${c.from}</span><span class="a">→</span>${i === DM.cycle.length - 1 ? `<span class="n">${c.to}</span>` : ''}`).join('')}</div>
    <p>${DM.cycle.map(c => `${c.from} → ${c.to}：${c.note}`).join('；')}。</p>
    <p class="note">${DM.cycle2}</p>
    <h2>八個缺陷一覽</h2>
    <div class="tbl"><table class="stack"><thead><tr><th>#</th><th>缺陷</th><th>方向</th><th>主要可介入藥物</th></tr></thead><tbody>${DM.octet.map(x => `<tr><td>${x.n}</td><td><a href="#octet-${x.id}">${x.title}</a></td><td>${['beta', 'muscle', 'gut'].includes(x.id) ? '少' : '多'}</td><td>${x.drugs.filter(id => (DM.drugById[id].cover[x.id] || [0])[0] === 2).map(id => DM.drugById[id].abbr).join('、')}</td></tr>`).join('')}</tbody></table></div>
    ${doneBtn('octet')}`;
  }
  function recallBox(id, r) {
    return `<div class="recall" data-recall="${id}"><b>主動回憶</b><p style="margin:4px 0">${fmt(r.q)}</p>
      <button type="button" class="btn small ghost" data-reveal>先想一想，再顯示答案</button>
      <div class="ans" hidden><p>${fmt(r.a)}</p><div class="row"><button type="button" class="btn small" data-rc="ok">我答對了</button><button type="button" class="btn small ghost" data-rc="no">沒想起來（加入錯題）</button></div></div></div>`;
  }

  /* ---------- Module 3 藥物 ---------- */
  function vDrugs() {
    return `<h1>Module 3　糖尿病藥物作用機轉</h1>
    <p class="lede">每一類藥都用同樣的 14 項架構學習。先看下表抓住輪廓，再點進各藥物頁看機轉動畫與細節。</p>
    <div class="tbl"><table class="stack"><thead><tr><th>藥物類別</th><th>主要作用器官</th><th>降 HbA1c</th><th>體重</th><th>低血糖</th><th>心腎結果</th></tr></thead><tbody>
    ${DM.drugOrder.map(id => { const d = DM.drugById[id]; return `<tr><td><a href="#drug-${id}"><b>${esc(d.name)}</b></a></td><td>${d.organs.map(o => `<span class="tag" style="color:${DM.organById[o].color};border-color:${DM.organById[o].color}">${DM.organById[o].name}</span>`).join('')}</td><td>${meter(d.a1c, 5)} ${DM.efficacyScale[d.a1c]}</td><td>${d.weight.t}</td><td>${meter(d.hypo.v, 2, 'hy')} ${['低', '中', '高'][d.hypo.v]}</td><td>${{ sglt2i: '心衰竭、CKD、部分 MACE {P}', glp1ra: '部分藥物 MACE、semaglutide CKD {P}', tirzepatide: 'MACE 不劣於 dulaglutide {P}', tzd: '中風次級預防訊號；心衰竭增加', dpp4i: '中性（saxagliptin 心衰竭訊號）', metformin: '早期小型證據 {U}', su: '中性', glinide: '無結果試驗', agi: '中性（前期族群）', insulin: '中性' }[id].replace(/\{([DIHPU])\}/g, '')}</td></tr>`; }).join('')}
    </tbody></table></div>
    <p class="note">降 HbA1c 分級依 ADA Standards 的效力分類（中等／高／非常高）整理；實際降幅取決於基準 HbA1c、病程與合併用藥。${fmt('[[g:ada26-9]]')}</p>
    <div class="grid3" style="margin-top:16px">${DM.drugOrder.map(id => { const d = DM.drugById[id]; return `<a class="card" href="#drug-${id}"><h3>${esc(d.name)}</h3><p>${esc(plain(pick(d.mech)).slice(0, 70))}…</p></a>`; }).join('')}</div>
    ${doneBtn('drugs')}`;
  }

  let drugAfter = true;
  function vDrug(id) {
    const d = DM.drugById[id];
    if (!d) return vDrugs();
    if (!S.seen.includes(id)) { S.seen.push(id); save('seen'); }
    const items = [];
    const add = (n, title, sub, html, lvl) => { if (atLeast(lvl || 'lay') && html) items.push(`<dt>${n}. ${title}${sub ? `<small>${sub}</small>` : ''}</dt><dd>${html}</dd>`); };
    add(1, '主要作用器官', 'Primary site', d.organs.map(o => `<span class="tag" style="color:${DM.organById[o].color};border-color:${DM.organById[o].color}">${DM.organById[o].name}</span>`).join(''));
    add(2, '作用受體、酵素或轉運蛋白', 'Target', fmt(pick(d.target)), 'stu');
    add(3, '分子與細胞作用機轉', 'Mechanism', fmt(pick(d.mech)));
    add(4, '改善哪些病理機轉', 'Octet', `<ul style="margin:0;padding-left:1.2em">${Object.keys(d.cover).map(k => `<li><a href="#octet-${k}">${DM.octetById[k].title}</a>：${esc(d.cover[k][2])} <span class="ev ${DM.evidenceTypes[d.cover[k][1]].cls}">${d.cover[k][0] === 2 ? '主要' : '次要'}・${DM.evidenceTypes[d.cover[k][1]].name}</span></li>`).join('')}</ul>`, 'stu');
    add(5, '對空腹及餐後血糖的影響', 'FPG / PPG', fmt(pick(d.glucose)));
    add(6, '降低 HbA1c 的能力', 'Efficacy', `${meter(d.a1c, 5)} ${fmt(d.a1cText)}`, 'stu');
    add(7, '體重影響', 'Weight', esc(d.weight.t));
    add(8, '低血糖風險', 'Hypoglycemia', `${meter(d.hypo.v, 2, 'hy')} ${esc(d.hypo.t)}`);
    add(9, '心臟與腎臟效益', 'Cardiorenal', fmt(pick(d.cardio)));
    add(10, '常見及嚴重不良反應', 'Adverse effects', `<b>常見</b><ul style="margin:4px 0 8px;padding-left:1.2em">${d.ae.common.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>${atLeast('stu') ? `<b>嚴重</b><ul style="margin:4px 0;padding-left:1.2em">${d.ae.serious.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>` : ''}`);
    add(11, '禁忌症及注意事項', 'Contraindications', `<ul style="margin:0;padding-left:1.2em">${d.contra.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`, 'stu');
    add(12, '適合使用的患者', 'Who benefits', fmt(pick(d.suited)));
    add(13, '重要臨床研究', 'Key trials', d.studies.length ? `<ul style="margin:0;padding-left:1.2em">${d.studies.map(s => { const x = DM.studyById[s]; return `<li><a href="https://doi.org/${x.doi}" target="_blank" rel="noopener"><b>${esc(x.name)}</b></a>（${esc(x.journal)} ${x.year}）：${esc(x.finding)}</li>`; }).join('')}</ul>` : '沒有大型結果試驗。', 'clin');
    const qs = DM.quiz.filter(q => q.tag === id && atLeast(q.lvl));
    add(14, '記憶口訣及自我測驗', 'Memory', `<div class="okbox"><b>口訣</b>：${fmt(d.mnemo)}</div>${qs.map(q => quizItem(q)).join('') || '<p class="note">本模式沒有對應題目，可切換學習深度。</p>'}`);
    const changed = Object.keys(d.fix);
    return `<p><a href="#drugs">← 所有藥物</a></p>
    <div class="row" style="justify-content:space-between"><div><h1 style="margin-bottom:4px">${esc(d.name)}</h1><p class="lede" style="margin:0">${esc(d.zh)}${atLeast('stu') ? '　｜　' + esc(d.examples) : ''}</p></div>${starBtn('drug-' + id, d.name, '#drug-' + id)}</div>
    <div class="grid2" style="margin-top:16px">
      <div style="position:sticky;top:72px">
        <div class="row"><div class="seg" role="group" aria-label="用藥前後"><button type="button" data-after="0" aria-pressed="${!drugAfter}">未用藥（糖尿病餐後）</button><button type="button" data-after="1" aria-pressed="${drugAfter}">用藥後</button></div></div>
        <div class="fig">${DM.bodyMap({ state: 'dp', drugs: drugAfter ? [id] : [], bad: Object.keys(d.cover).filter(k => d.cover[k][0] === 2), id: 'dg' })}</div>
        ${flowLegend(true)}
        ${DM.flowReadout('dp', drugAfter ? [id] : [], DM.flows.filter(f => changed.includes(f.id)).map(f => f.id))}
        <p class="note">虛線圈＝此藥主要作用的缺陷。流向強度為教學示意，用來比較方向，不代表實際測量值或療效大小。</p>
      </div>
      <dl class="dl">${items.join('')}</dl>
    </div>`;
  }

  /* ---------- Module 4 合併治療 ---------- */
  const pathwayGroups = [
    { ids: ['glp1ra', 'tirzepatide', 'dpp4i'], t: '腸泌素路徑' },
    { ids: ['su', 'glinide'], t: 'SUR1／K-ATP 促泌' }
  ];
  function vCombo() {
    const sel = S.combo.filter(id => DM.drugById[id]);
    const drugs = sel.map(id => DM.drugById[id]);
    let res = '';
    if (!sel.length) res = '<p class="panel">請至少選擇一種藥物。</p>';
    else {
      const rows = DM.octet.map(o => {
        const cells = drugs.map(d => { const c = d.cover[o.id]; return `<td class="c">${c ? `<span class="cov cov${c[0]}" title="${esc(d.name + '：' + c[2] + '（' + DM.evidenceTypes[c[1]].name + '）')}"></span>` : '<span class="cov cov0"></span>'}</td>`; }).join('');
        const direct = drugs.filter(d => (d.cover[o.id] || [0])[0] === 2);
        const ind = drugs.filter(d => (d.cover[o.id] || [0])[0] === 1);
        const st = direct.length ? `<b style="color:var(--drug)">已直接介入</b>${direct.length > 1 ? '（重疊）' : ''}` : ind.length ? '<span style="color:var(--teal)">僅次要／間接</span>' : '<span style="color:var(--path)">未介入</span>';
        return `<tr><td><a href="#octet-${o.id}">${o.title}</a></td>${cells}<td>${st}</td></tr>`;
      }).join('');
      const untouched = DM.octet.filter(o => !drugs.some(d => d.cover[o.id]));
      const overlap = DM.octet.filter(o => drugs.filter(d => (d.cover[o.id] || [0])[0] === 2).length > 1);
      const redund = pathwayGroups.map(g => ({ g, hit: sel.filter(id => g.ids.includes(id)) })).filter(x => x.hit.length > 1);
      const pairs = [];
      for (let i = 0; i < sel.length; i++) for (let j = i + 1; j < sel.length; j++) pairs.push([sel[i], sel[j]]);
      const hypoDrugs = sel.filter(id => ['su', 'glinide', 'insulin'].includes(id));
      const hypo = hypoDrugs.length >= 2 ? '高：同時使用兩種以上會增加低血糖的藥（' + hypoDrugs.map(id => DM.drugById[id].abbr).join('、') + '）。' : hypoDrugs.length === 1 ? `中至高：來自 ${DM.drugById[hypoDrugs[0]].name}；合併其他降糖藥使血糖下降後，原本的低血糖風險會更明顯，常需調降劑量。` : '低：所選藥物單用都不會造成低血糖，合併也通常維持低風險。';
      const gi = sel.filter(id => ['metformin', 'glp1ra', 'tirzepatide', 'agi'].includes(id));
      res = `<h2>機轉涵蓋：已介入與未介入</h2>
      <div class="tbl"><table><thead><tr><th>八重奏缺陷</th>${drugs.map(d => `<th class="c">${d.abbr}</th>`).join('')}<th>狀態</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="legend"><span><span class="cov cov2"></span> 主要／直接作用</span><span><span class="cov cov1"></span> 次要或間接</span><span><span class="cov cov0"></span> 無作用</span></div>
      <div class="note"><b>不能用涵蓋格數評分。</b>涵蓋缺陷的數量不等於降 HbA1c 幅度，更不等於心腎結果：SGLT2i 只作用在腎臟一格，卻有最一致的心衰竭與腎臟結果證據。</div>
      <div class="grid2" style="margin-top:14px">
        <div>
          <h3>互補</h3><p>${sel.length > 1 ? `所選藥物直接作用於：${DM.octet.filter(o => drugs.some(d => (d.cover[o.id] || [0])[0] === 2)).map(o => DM.organById[o.id].name).join('、')}。作用部位或分子機轉不同的組合，在機轉上互補；互補是理解藥理的工具，不代表療效相加。` : '再選一種藥物以比較互補性。'}</p>
          <h3>重疊</h3><p>${overlap.length ? overlap.map(o => o.title).join('、') + ' 有兩種以上藥物直接作用。' : '沒有直接作用的重疊。'}${redund.length ? `<span class="alert" style="display:block">${redund.map(x => `${x.hit.map(id => DM.drugById[id].abbr).join(' 與 ')} 走同一條${x.g.t}，屬於重疊而非互補。`).join('')}</span>` : ''}${overlap.length && !redund.length ? ' 作用機轉不同（例如 metformin 與 TZD 都作用於肝臟，但分子機轉不同），重疊不一定代表無效。' : ''}</p>
          <h3>尚未介入</h3><p>${untouched.length ? untouched.map(o => `<a href="#octet-${o.id}">${o.title}</a>`).join('、') : '八個缺陷都有至少一種藥物作用（這不代表治療一定足夠）。'}</p>
        </div>
        <div class="fig">${DM.bodyMap({ state: 'dp', drugs: sel, id: 'cb' })}${flowLegend(true)}</div>
      </div>
      <h2>兩兩組合評估</h2>
      ${pairs.length ? pairs.map(([a, b]) => { const p = DM.getPair(a, b); const v = p ? DM.verdicts[p.v] : null; return `<div class="verdict ${v ? v.cls : ''}" style="${v ? '' : 'border-color:var(--line);background:var(--panel)'}"><b class="vt">${esc(DM.drugById[a].name)} ＋ ${esc(DM.drugById[b].name)}　${v ? `｜${v.name}` : '｜本站未整理此組合'}</b>${p ? `<p style="margin:0 0 6px">${fmt(p.t)}</p><ul style="margin:0;padding-left:1.2em">${p.w.map(w => `<li>${fmt(w)}</li>`).join('')}</ul>` : '<p style="margin:0">沒有找到針對此組合的證據整理；以下只依各藥物本身特性列出注意事項，不預測合併後的實際療效。</p>'}</div>`; }).join('') : '<p class="note">選擇兩種以上藥物，會顯示每一對組合的證據與注意事項。</p>'}
      <div class="grid2">
        <div><h3>低血糖風險</h3><p>${hypo}</p>
        <h3>體重</h3><ul>${drugs.map(d => `<li>${esc(d.name)}：${esc(d.weight.t)}</li>`).join('')}</ul></div>
        <div><h3>常見不良反應</h3><ul>${drugs.map(d => `<li><b>${d.abbr}</b>：${esc(plain(d.ae.common[0]))}</li>`).join('')}</ul>${gi.length > 1 ? `<p class="alert">腸胃道副作用可能相加：${gi.map(id => DM.drugById[id].abbr).join('、')}。</p>` : ''}</div>
      </div>
      <h3>心腎保護實證（各藥物本身）</h3>
      <ul>${drugs.map(d => `<li><b>${esc(d.name)}</b>：${fmt(pick(d.cardio))}</li>`).join('')}</ul>
      <p class="note">上面是各藥物單獨的試驗證據。合併使用時的心腎效益多來自子群分析，沒有專門試驗時本站不推論「效益相加」。</p>`;
    }
    return `<h1>Module 4　藥物互補性與合併治療</h1>
    <p class="lede">選一種或多種藥物，看它們作用在哪些缺陷、哪裡互補、哪裡重疊，以及合併時要注意什麼。</p>
    <div class="panel"><b>快速範例</b><div class="chips">${DM.comboPresets.map((p, i) => `<button type="button" class="chip" data-cpreset="${i}">${p.name}</button>`).join('')}</div>
    <b>自行選擇</b><div class="chips">${DM.drugOrder.map(id => `<button type="button" class="chip" data-cdrug="${id}" aria-pressed="${sel.includes(id)}">${esc(DM.drugById[id].name)}</button>`).join('')}</div>
    <button type="button" class="btn small ghost" data-cclear>清除選擇</button></div>
    ${res}${doneBtn('combo')}`;
  }

  /* ---------- Module 5 臨床決策模擬 ---------- */
  function simForm(p) {
    const num = (id, label, step, min, max, unit) => `<label for="s-${id}">${label}<input id="s-${id}" type="number" step="${step}" min="${min}" max="${max}" value="${p[id]}" data-sim="${id}"> </label>`;
    const sel = (id, label, opts) => `<label for="s-${id}">${label}<select id="s-${id}" data-sim="${id}">${opts.map(o => `<option value="${o[0]}" ${p[id] === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
    const chk = (id, label) => `<label><input type="checkbox" data-sim="${id}" ${p[id] ? 'checked' : ''}>${label}</label>`;
    return `<div class="form">${num('age', '年齡（歲）', 1, 18, 100)}${num('a1c', 'HbA1c（%）', 0.1, 4, 18)}${num('fpg', '空腹血糖（mg/dL）', 1, 40, 600)}${num('ppg', '餐後血糖（mg/dL）', 1, 40, 700)}${num('bmi', 'BMI（kg/m²）', 0.1, 14, 60)}${num('egfr', 'eGFR（mL/min/1.73m²）', 1, 5, 140)}${num('uacr', 'UACR（mg/g）', 1, 0, 5000)}
      ${sel('hf', '心衰竭', [['none', '無'], ['hfref', 'HFrEF（EF ≤40%）'], ['hfpef', 'HFmrEF／HFpEF（EF >40%）']])}
      ${sel('hypo', '低血糖風險', [['low', '低'], ['high', '高（曾嚴重低血糖、獨居、認知障礙等）']])}
      ${sel('cost', '經濟與治療負擔', [['normal', '可接受'], ['high', '負擔重']])}
      ${sel('inject', '病人偏好', [['ok', '可接受注射'], ['avoid', '希望避免注射']])}</div>
      <div class="checks">${chk('ascvd', '已有 ASCVD')}${chk('ckd', '已診斷 CKD')}${chk('frail', '衰弱或肌少症')}${chk('steroid', '使用全身性類固醇')}${chk('catabolic', '多尿多喝、體重快速下降')}</div>
      <fieldset><legend>目前使用藥物</legend><div class="checks">${DM.drugOrder.map(id => `<label><input type="checkbox" data-simmed="${id}" ${p.meds.includes(id) ? 'checked' : ''}>${esc(DM.drugById[id].name)}</label>`).join('')}</div></fieldset>`;
  }
  function simResult(p) {
    const r = DM.simulate(p);
    const li = a => a.map(x => `<li>${fmt(x)}</li>`).join('');
    return `<h2 style="margin-top:0">教學分析</h2>
    <p class="okbox">個人化 HbA1c 目標（教學示例）：<b>&lt;${r.target.v.toFixed(1)}%</b>——${esc(r.target.why)}</p>
    <h3>此病人最重要的臨床問題</h3><ol>${li(r.problems)}</ol>
    <h3>需要優先排除的危險狀況</h3><ul class="${r.danger.length ? '' : ''}">${r.danger.map(x => `<li class="alert" style="list-style:none;margin-left:-1.2em">${fmt(x)}</li>`).join('')}</ul>
    <h3>優先考量的藥物類別及理由</h3>${r.priority.map(x => `<div class="drugbox">${x.drug ? `<b><a href="#drug-${x.drug}">${esc(DM.drugById[x.drug].name)}</a></b>：` : '<b>策略</b>：'}${fmt(x.why)}</div>`).join('') || '<p>沒有特別優先的類別。</p>'}
    <h3>可能的替代選擇</h3><ul>${li(r.alt)}</ul>
    <h3>應避免或謹慎使用</h3><ul>${li(r.avoid)}</ul>
    <h3>不良反應及治療監測重點</h3><ul>${li(r.monitor)}</ul>
    <h3>相關臨床研究及指引</h3><ul>${Array.from(r.refs).map(k => k.startsWith('g:') ? DM.guideById[k.slice(2)] : null).filter(Boolean).map(g => `<li><a href="${g.url}" target="_blank" rel="noopener">${esc(g.name)}</a></li>`).join('')}</ul>`;
  }
  function vSim() {
    const p = Object.assign({}, DM.simDefaults, S.sim || {});
    return `<h1>Module 5　個人化臨床決策模擬器</h1>
    <p class="alert"><b>醫學教育模擬，不是處方工具。</b>規則依 ADA Standards of Care 2026、KDIGO 2022 的原則整理，只用少數數值無法代表完整的臨床評估；不提供劑量，不能取代醫師診療。</p>
    <div class="panel"><b>虛擬病例</b><div class="chips">${DM.simPresets.map((c, i) => `<button type="button" class="chip" data-spreset="${i}" title="${esc(c.note)}">${c.name}</button>`).join('')}</div><span class="note">病例為教學用虛構資料。</span></div>
    <div class="grid2" style="margin-top:16px"><div id="simform">${simForm(p)}</div><div id="simres" class="panel" aria-live="polite">${simResult(p)}</div></div>
    ${doneBtn('sim')}`;
  }
  function readSim() {
    const p = Object.assign({}, DM.simDefaults, S.sim || {});
    $$('[data-sim]').forEach(el => { const k = el.dataset.sim; p[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? DM.simDefaults[k] : +el.value) : el.value; });
    p.meds = $$('[data-simmed]').filter(el => el.checked).map(el => el.dataset.simmed);
    return p;
  }

  /* ---------- 複習：測驗、字卡、錯題、書籤 ---------- */
  function quizItem(q) {
    return `<div class="quiz panel" data-q="${q.id}" style="margin:10px 0"><p style="margin:0 0 6px"><b>${fmt(q.q)}</b></p>${q.o.map((o, i) => `<button type="button" class="opt" data-opt="${i}">${String.fromCharCode(65 + i)}. ${fmt(o)}</button>`).join('')}<div class="ans" hidden></div></div>`;
  }
  function allCards() {
    const c = DM.octet.map(o => ({ id: 'oct-' + o.id, f: o.recall.q, b: o.recall.a, src: '#octet-' + o.id }));
    DM.drugs.forEach(d => c.push({ id: 'mn-' + d.id, f: d.name + '：記憶口訣是什麼？', b: d.mnemo, src: '#drug-' + d.id }));
    DM.extraCards.forEach(x => c.push({ id: x.id, f: x.f, b: x.b, src: '' }));
    return c;
  }
  let revTab = 'quiz', quizSet = null, quizTag = 'all', cardIdx = 0, cardFlip = false;
  function vReview() {
    const tabs = [['quiz', '測驗'], ['cards', '字卡（間隔複習）'], ['wrong', `錯題回顧（${S.wrong.length}）`], ['bm', `書籤（${S.bm.length}）`], ['prog', '學習進度']];
    let body = '';
    if (revTab === 'quiz') {
      const pool = DM.quiz.filter(q => atLeast(q.lvl) && (quizTag === 'all' || q.tag === quizTag));
      if (!quizSet || quizSet.tag !== quizTag || quizSet.mode !== S.mode) quizSet = { tag: quizTag, mode: S.mode, ids: shuffle(pool.map(q => q.id)).slice(0, 8) };
      const tags = [['all', '全部'], ['physiology', '生理'], ['octet', '八重奏'], ['combo', '合併治療'], ['clinical', '臨床']].concat(DM.drugOrder.map(id => [id, DM.drugById[id].abbr]));
      body = `<div class="chips">${tags.map(t => `<button type="button" class="chip" data-qtag="${t[0]}" aria-pressed="${quizTag === t[0]}">${t[1]}</button>`).join('')}</div>
      <p class="note">題目依目前學習深度（${DM.modes.find(m => m.id === S.mode).name}）篩選，答錯會自動加入錯題回顧。共 ${pool.length} 題，本輪 ${quizSet.ids.length} 題。</p>
      ${quizSet.ids.map(id => quizItem(DM.quiz.find(q => q.id === id))).join('') || '<p>此分類在目前模式沒有題目。</p>'}
      <button type="button" class="btn" data-newquiz>換一組題目</button>`;
    } else if (revTab === 'cards') {
      const cards = allCards();
      const due = cards.filter(c => !S.cards[c.id] || S.cards[c.id].due <= today());
      const c = due[cardIdx % Math.max(due.length, 1)];
      body = due.length ? `<p class="note">今天待複習 ${due.length} 張（共 ${cards.length} 張）。採 5 格間隔複習：記得就延後（1、3、7、14 天），忘記就回到第 1 格。點卡片翻面。</p>
        <div class="flash" data-flip tabindex="0" role="button" aria-label="翻面"><div>${fmt(c.f)}${cardFlip ? `<div class="back">${fmt(c.b)}${c.src ? `<p style="margin:8px 0 0"><a href="${c.src}">回到內容</a></p>` : ''}</div>` : '<p class="note" style="margin-top:12px">（點擊或按空白鍵翻面）</p>'}</div></div>
        <div class="row" style="margin-top:12px;justify-content:center"><button type="button" class="btn ghost" data-card="no" data-cid="${c.id}">忘記了</button><button type="button" class="btn" data-card="ok" data-cid="${c.id}">記得</button></div>
        <p class="note" style="text-align:center">目前在第 ${(S.cards[c.id] || { box: 1 }).box} 格</p>` : `<p class="okbox">今天的字卡都複習完了。明天再來，或<button type="button" class="btn small ghost" data-cardreset>重設所有字卡</button></p>`;
    } else if (revTab === 'wrong') {
      const qs = S.wrong.map(id => DM.quiz.find(q => q.id === id)).filter(Boolean);
      const rc = S.wrong.filter(id => id.startsWith('oct-')).map(id => DM.octetById[id.slice(4)]).filter(Boolean);
      body = (qs.length || rc.length) ? `<p class="note">再答對一次就會從錯題中移除。</p>${qs.map(quizItem).join('')}${rc.map(o => recallBox('oct-' + o.id, o.recall)).join('')}` : '<p class="okbox">目前沒有錯題。</p>';
    } else if (revTab === 'bm') {
      body = S.bm.length ? `<ul>${S.bm.map(b => `<li><a href="${esc(b.hash)}">${esc(b.title)}</a> <button type="button" class="star" data-bm="${esc(b.key)}" data-bt="${esc(b.title)}" data-bh="${esc(b.hash)}" aria-pressed="true">移除</button></li>`).join('')}</ul>` : '<p class="note">在各頁按「加入書籤」，會出現在這裡。</p>';
    } else {
      const learned = Object.values(S.cards).filter(c => c.box >= 3).length;
      body = `<div class="tbl"><table><thead><tr><th>項目</th><th>進度</th></tr></thead><tbody>
        ${modules.map(m => `<tr><td><a href="#${m.id}">Module ${m.n}　${m.t}</a></td><td>${S.done.includes(m.id) ? '✓ 已完成' : '未完成'}</td></tr>`).join('')}
        <tr><td>已瀏覽的藥物頁</td><td>${S.seen.length}/${DM.drugs.length}</td></tr>
        <tr><td>字卡進入第 3 格以上</td><td>${learned}/${allCards().length}</td></tr>
        <tr><td>錯題</td><td>${S.wrong.length}</td></tr></tbody></table></div>
        <button type="button" class="btn ghost" data-resetall>清除所有學習紀錄</button><span class="note">　紀錄只存在這個瀏覽器。</span>`;
    }
    return `<h1>複習與記憶訓練</h1><p class="lede">用主動回憶與間隔複習把理解變成長期記憶。</p>
      <div class="seg" role="tablist">${tabs.map(t => `<button type="button" role="tab" data-rtab="${t[0]}" aria-pressed="${revTab === t[0]}">${t[1]}</button>`).join('')}</div>
      <div style="margin-top:14px">${body}</div>`;
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 指引與文獻 ---------- */
  let evDrug = 'all';
  function vEvidence() {
    const list = DM.studies.filter(s => evDrug === 'all' || s.drug === evDrug);
    const opts = [['all', '全部']].concat(DM.drugOrder.map(id => [id, DM.drugById[id].abbr]), [['combo', '合併'], ['other', '其他']]);
    const typeName = { cvot: '心血管', renal: '腎臟', hf: '心衰竭', glyc: '血糖', obes: '體重', strategy: '治療策略' };
    return `<h1>指引與文獻</h1>
    <p class="lede">原文是學習架構，不是唯一證據來源。重要建議依下列指引與原始試驗整理；DOI 於 2026-12-07 以 Crossref 核對題名與年份。HR 為主要終點點估計，細節請讀原文。</p>
    ${evLegend()}
    <h2>指引、仿單與給付</h2><ul>${DM.guidelines.map(g => `<li><a href="${g.url}" target="_blank" rel="noopener">${esc(g.name)}</a>${g.year ? `（${g.year}）` : ''}</li>`).join('')}</ul>
    <p class="note">原始文章：${esc(DM.source.authors)}。〈${esc(DM.source.title)}〉。${esc(DM.source.journal)} ${DM.source.year};${esc(DM.source.vol)}。<a href="${DM.source.url}" target="_blank" rel="noopener">PDF</a>。原文中的健保規定（例如 SGLT2i 與 DPP-4i 不可合併）是 2022 年的狀態，請查健保署現行公告。</p>
    <h2>臨床試驗（${list.length}）</h2>
    <div class="chips">${opts.map(o => `<button type="button" class="chip" data-evd="${o[0]}" aria-pressed="${evDrug === o[0]}">${o[1]}</button>`).join('')}</div>
    <div class="tbl"><table class="stack"><thead><tr><th>試驗</th><th>年份</th><th>類型</th><th>族群</th><th>結果</th></tr></thead><tbody>${list.map(s => `<tr id="s-${s.id}"><td><a href="https://doi.org/${s.doi}" target="_blank" rel="noopener"><b>${esc(s.name)}</b></a><br><small>${esc(s.journal)}</small></td><td>${s.year}</td><td>${typeName[s.type]}</td><td>${esc(s.pop)}</td><td>${esc(s.finding)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  /* ---------- 路由 ---------- */
  function route() {
    const h = (location.hash || '#home').slice(1);
    let html;
    if (h.startsWith('octet-') && DM.octetById[h.slice(6)]) { octSel = h.slice(6); html = vOctet(); }
    else if (h.startsWith('drug-')) html = vDrug(h.slice(5));
    else html = ({ home: vHome, physiology: vPhys, octet: vOctet, drugs: vDrugs, combo: vCombo, sim: vSim, review: vReview, evidence: vEvidence }[h] || vHome)();
    view.innerHTML = html;
    renderNav(h);
    document.title = '糖尿病機轉與用藥學習站';
    return h;
  }
  function rerender() { const y = window.scrollY; route(); window.scrollTo(0, y); }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); view.focus({ preventScroll: true }); });

  /* ---------- 事件 ---------- */
  $$('.mode button').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.mode); rerender(); }));
  view.addEventListener('click', e => {
    const t = e.target.closest('button, [data-organ], [data-flip]');
    if (!t) return;
    const d = t.dataset;
    if (d.setmode) { setMode(d.setmode); rerender(); }
    else if (d.organ) {
      const h = (location.hash || '#home').slice(1);
      if (h === 'physiology') { const el = $('#t-' + topicOfOrgan[d.organ]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else location.hash = 'octet-' + d.organ;
    }
    else if (d.phys) { physState = d.phys; rerender(); }
    else if (d.oct) { location.hash = 'octet-' + d.oct; }
    else if (d.octstate) { octState = d.octstate; rerender(); }
    else if (d.after) { drugAfter = d.after === '1'; rerender(); }
    else if (d.bm) {
      if (S.bm.some(b => b.key === d.bm)) S.bm = S.bm.filter(b => b.key !== d.bm);
      else S.bm.push({ key: d.bm, title: d.bt, hash: d.bh });
      save('bm'); rerender();
    }
    else if (d.done) { S.done = S.done.includes(d.done) ? S.done.filter(x => x !== d.done) : S.done.concat(d.done); save('done'); rerender(); }
    else if (t.hasAttribute('data-reveal')) { const box = t.closest('[data-recall]'); box.querySelector('.ans').hidden = false; t.hidden = true; }
    else if (d.rc) { const id = t.closest('[data-recall]').dataset.recall; if (d.rc === 'no') markWrong(id); else clearWrong(id); t.closest('.ans').innerHTML = `<p class="note">${d.rc === 'no' ? '已加入錯題回顧。' : '很好！'}</p>`; }
    else if (d.opt !== undefined) {
      const box = t.closest('[data-q]'); if (box.dataset.answered) return;
      const q = DM.quiz.find(x => x.id === box.dataset.q); const i = +d.opt;
      box.dataset.answered = '1';
      $$('.opt', box).forEach((b, k) => { if (k === q.a) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); b.setAttribute('aria-disabled', 'true'); });
      const ok = i === q.a; if (ok) clearWrong(q.id); else markWrong(q.id);
      const a = box.querySelector('.ans'); a.hidden = false; a.innerHTML = `<p style="margin:8px 0 0"><b style="color:${ok ? '#1d6b37' : 'var(--path)'}">${ok ? '答對了。' : '答錯了，已加入錯題回顧。'}</b>${fmt(q.e)}</p>`;
    }
    else if (d.cdrug) { S.combo = S.combo.includes(d.cdrug) ? S.combo.filter(x => x !== d.cdrug) : S.combo.concat(d.cdrug); S.combo.sort((a, b) => DM.drugOrder.indexOf(a) - DM.drugOrder.indexOf(b)); save('combo'); rerender(); }
    else if (d.cpreset !== undefined) { S.combo = DM.comboPresets[+d.cpreset].ids.slice(); save('combo'); rerender(); }
    else if (t.hasAttribute('data-cclear')) { S.combo = []; save('combo'); rerender(); }
    else if (d.spreset !== undefined) { S.sim = Object.assign({}, DM.simPresets[+d.spreset].p); save('sim'); rerender(); }
    else if (d.rtab) { revTab = d.rtab; cardFlip = false; rerender(); }
    else if (d.qtag) { quizTag = d.qtag; quizSet = null; rerender(); }
    else if (t.hasAttribute('data-newquiz')) { quizSet = null; rerender(); }
    else if (t.hasAttribute('data-flip')) { cardFlip = !cardFlip; rerender(); }
    else if (d.card) {
      const c = S.cards[d.cid] || { box: 1 };
      if (d.card === 'ok') { c.box = Math.min(5, c.box + 1); c.due = addDays([0, 1, 3, 7, 14, 30][c.box - 1] || 1); }
      else { c.box = 1; c.due = addDays(0); markWrongCard(d.cid); }
      S.cards[d.cid] = c; save('cards'); cardFlip = false; cardIdx = d.card === 'ok' ? cardIdx : cardIdx + 1; rerender();
    }
    else if (t.hasAttribute('data-cardreset')) { S.cards = {}; save('cards'); rerender(); }
    else if (t.hasAttribute('data-resetall')) {
      if (t.dataset.confirm) { S.done = []; S.bm = []; S.wrong = []; S.cards = {}; S.seen = []; ['done', 'bm', 'wrong', 'cards', 'seen'].forEach(save); rerender(); }
      else { t.dataset.confirm = '1'; t.textContent = '再按一次確認清除'; }
    }
    else if (d.evd) { evDrug = d.evd; rerender(); }
  });
  function markWrongCard(id) { if (id.startsWith('oct-')) markWrong(id); }
  view.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-organ],[data-flip]')) { e.preventDefault(); e.target.click(); }
  });
  view.addEventListener('input', e => {
    if (e.target.matches('[data-sim],[data-simmed]')) { S.sim = readSim(); save('sim'); $('#simres').innerHTML = simResult(S.sim); }
  });

  /* ---------- 搜尋 ---------- */
  const index = [];
  DM.physTopics.forEach(t => index.push({ t: t.title, s: 'Module 1 正常生理', h: '#physiology', x: plain([t.L, t.S, t.C].join(' ')) }));
  DM.octet.forEach(o => index.push({ t: o.title, s: 'Module 2 八重奏', h: '#octet-' + o.id, x: plain(JSON.stringify(o)) }));
  DM.drugs.forEach(d => index.push({ t: d.name + '（' + d.zh + '）', s: 'Module 3 藥物', h: '#drug-' + d.id, x: plain(JSON.stringify(d)) }));
  DM.studies.forEach(s => index.push({ t: s.name + '（' + s.year + '）', s: '臨床試驗', h: '#evidence', x: s.pop + s.finding + s.journal }));
  DM.guidelines.forEach(g => index.push({ t: g.name, s: '指引', h: '#evidence', x: g.org }));
  index.push({ t: '合併治療探索器', s: 'Module 4', h: '#combo', x: '合併 互補 重疊 combination' }, { t: '臨床決策模擬器', s: 'Module 5', h: '#sim', x: '病例 模擬 個人化 決策' }, { t: '測驗、字卡、錯題、書籤', s: '複習', h: '#review', x: 'quiz flashcard 錯題 書籤 進度' });
  const sBox = $('#search'), sIn = $('#search-input'), sRes = $('#search-results');
  function openSearch() { sBox.hidden = false; sIn.value = ''; sRes.innerHTML = ''; sIn.focus(); }
  function closeSearch() { sBox.hidden = true; }
  $('#open-search').addEventListener('click', openSearch);
  sBox.addEventListener('click', e => { if (e.target === sBox) closeSearch(); if (e.target.closest('a')) closeSearch(); });
  sIn.addEventListener('input', () => {
    const q = sIn.value.trim().toLowerCase();
    if (!q) { sRes.innerHTML = ''; return; }
    const hits = index.map(it => { const tt = it.t.toLowerCase(), xx = it.x.toLowerCase(); const sc = tt.includes(q) ? 2 : xx.includes(q) ? 1 : 0; return { it, sc }; }).filter(r => r.sc).sort((a, b) => b.sc - a.sc).slice(0, 12);
    sRes.innerHTML = hits.length ? hits.map(r => { const x = r.it.x; const i = x.toLowerCase().indexOf(q); const snip = i >= 0 ? x.slice(Math.max(0, i - 20), i + 40) : ''; return `<li><a href="${r.it.h}">${esc(r.it.t)}<small>${esc(r.it.s)}${snip ? '・…' + esc(snip) + '…' : ''}</small></a></li>`; }).join('') : '<li class="note" style="padding:8px">找不到相符的內容。</li>';
  });
  sIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = sRes.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); closeSearch(); } } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !sBox.hidden) closeSearch();
    if (e.key === '/' && sBox.hidden && !e.target.matches('input,textarea,select')) { e.preventDefault(); openSearch(); }
  });

  setMode(S.mode);
  route();
}
