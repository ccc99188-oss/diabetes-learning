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
    seen: store.get('seen', []),
    pool: store.get('pool', null)
  };
  const save = k => store.set(k, S[k]);

  /* ---------- 文字格式：跳脫 HTML，再轉換證據標記與文獻 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function fmt(t) {
    let h = esc(t);
    h = h.replace(/\{([DIHPU])\}/g, (m, k) => `<span class="ev ${DM.evidenceTypes[k].cls}" title="${DM.evidenceTypes[k].name}">${DM.evidenceTypes[k].name}</span>`);
    h = h.replace(/\[\[(g:)?([\w-]+)\]\]/g, (m, g, id) => {
      if (g) { const x = DM.guideById[id]; return x ? `<a class="ref" href="${x.url}" target="_blank" rel="noopener" title="${esc(x.name)}">${esc(x.org)}${x.year ? ' ' + x.year : ''}</a><wbr>` : ''; }
      const s = DM.studyById[id]; return s ? `<a class="ref" href="https://doi.org/${s.doi}" target="_blank" rel="noopener" title="${esc(s.name + '（' + s.journal + ' ' + s.year + '）：' + s.finding)}">${esc(s.name)}</a><wbr>` : '';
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
    { id: 'physiology', n: 1, t: '正常生理與水池模型' },
    { id: 'pool', n: 2, t: '血糖水池模擬器' },
    { id: 'octet', n: 3, t: '八重奏' },
    { id: 'drugs', n: 4, t: '藥物作用機轉' },
    { id: 'combo', n: 5, t: '合併治療探索器' },
    { id: 'sim', n: 6, t: '臨床決策模擬' }
  ];
  function renderNav(route) {
    const base = route.split('-')[0];
    const cur = base === 'drug' ? 'drugs' : base === 'learn' ? 'octet' : base;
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
    const ic = ids => `<span class="hicons">${ids.map(id => `<span class="hic">${DM.homeArt.organ(id)}<small>${DM.organById[id].name}</small></span>`).join('')}</span>`;
    const tl = [
      { y: '1988', t: '三重奏', en: 'Triumvirate', d: '胰島素阻抗加上 β 細胞功能不足。', ids: ['beta', 'muscle', 'liver'], ref: '[[g:triumvirate]]' },
      { y: '', t: '四重奏', en: 'Quartet', d: '加入脂肪組織。', ids: ['fat'], plus: true },
      { y: '2009', t: '八重奏', en: 'Ominous Octet', d: '再納入腸道、α 細胞、腎臟與大腦。', ids: ['gut', 'alpha', 'kidney', 'brain'], plus: true, ref: '[[g:banting]]' },
      { y: '現在', t: '個別化治療', en: 'Patient-centred care', d: '從疾病機轉走向以病人為中心的個別化治療。', ref: '[[g:adaeasd22]]' }
    ];
    const mod = id => modules.find(m => m.id === id);
    const stages = [
      { k: 1, t: '正常生理', d: '理解血糖原本如何維持平衡。', mods: [['physiology', '水池模型、器官分工、胰島素與升糖素'], ['pool', '動手調整流入與流出；之後各階段都可回來切換疾病與藥物情境']] },
      { k: 2, t: '病理生理', d: '理解正常的血糖調控如何失衡，循序認識三重奏、四重奏與八重奏。', mods: [['octet', '從臨床問題出發，深入分子機轉與器官間的惡性循環']] },
      { k: 3, t: '藥物作用機轉', d: '理解各類降血糖藥物如何改善不同的病理生理異常，以及如何互相補足。', mods: [['drugs', '10 類藥物，統一的學習架構'], ['combo', '選幾種藥，看互補與重疊']] },
      { k: 4, t: '個別化治療', d: '結合療效、共病、器官保護、低血糖風險、安全性與病人需求，理解臨床選藥的思考方式。', mods: [['sim', '調整病人條件，練習臨床推理'], ['evidence', '指引與臨床試驗原始文獻']] }
    ];
    const link = (id, note) => { const m = mod(id); const done = m && S.done.includes(id); return `<a class="hmod" href="#${id}"><span class="hmn">${m ? 'Module ' + m.n : '參考'}</span><b>${m ? m.t : '指引與文獻'}${done ? '<span class="hdone">✓ 已完成</span>' : ''}</b><small>${note}</small></a>`; };
    return `<section class="hhero">
      <div class="hhero-t">
        <p class="hkicker">以疾病機轉為核心的糖尿病學習平台</p>
        <h1>從理解血糖，<br>到理解治療</h1>
        <p class="hsub">循著糖尿病研究發展的脈絡，從正常生理到疾病機轉，從藥理學到個別化治療。</p>
        <p class="htag">不只是記住有哪些藥物，而是理解<b>為什麼需要</b>這些藥物。</p>
        <div class="row"><a class="btn" href="#physiology" style="text-decoration:none">開始學習</a><button type="button" class="btn ghost" data-homego="home-path">探索學習路徑</button></div>
      </div>
      <div class="hhero-f">${DM.homeArt.hero()}</div>
    </section>

    <section class="hsec hwhy">
      <h2>為什麼製作這個網站？</h2>
      <div class="hwhy-b">
        <p>學習糖尿病就像學習數學：後面的知識建立在前面的基礎上。如果中間有一段沒有接上，直接面對八大致病機轉與各類降血糖藥物，難免感到困惑。</p>
        <p>這裡不是單純羅列醫學知識，而是<b>重新安排知識被理解的順序</b>，讓複雜的內容一步步串連起來。</p>
      </div>
    </section>

    <section class="hsec">
      <h2>糖尿病研究的發展脈絡</h2>
      <p class="hlede">本站的病理生理章節依照這條脈絡展開。</p>
      <ol class="htl">${tl.map((x, i) => `<li class="${i === 3 ? 'now' : ''}">
        <span class="hdot" aria-hidden="true"></span>
        <p class="hyr">${x.y || '&nbsp;'}</p>
        <h3>${x.t}<small>${x.en}</small></h3>
        ${x.ids ? `${x.plus ? '<span class="hplus">＋</span>' : ''}${ic(x.ids)}` : `<span class="hicons"><span class="hic">${DM.homeArt.patient()}<small>病人整體</small></span></span>`}
        <p class="hd">${fmt(x.d + (x.ref ? ' ' + x.ref : ''))}</p></li>`).join('')}</ol>
      <p class="note">八重奏是經典的致病機轉教學模型（DeFronzo），不是第二型糖尿病所有致病機轉的完整清單。各項機轉的內容在 <a href="#octet">Module 3</a> 說明。</p>
    </section>

    <section class="hsec" id="home-path">
      <h2>四個學習階段</h2>
      <p class="hlede">依序學習效果最好；已經熟悉的階段也可以直接跳過。</p>
      <div class="hstages">${stages.map(x => `<article class="hstage hs${x.k}">
        <p class="hsn">第 ${'一二三四'[x.k - 1]} 階段</p>
        <h3>${x.t}</h3>
        <p class="hsd">${x.d}</p>
        <div class="hmods">${x.mods.map(m => link(m[0], m[1])).join('')}</div>
      </article>`).join('')}</div>
      <p class="hrev"><a class="btn small ghost" href="#review" style="text-decoration:none">↻ 複習：測驗、字卡與錯題（今天待複習 ${due} 張）</a></p>
    </section>

    <section class="hsec">
      <h2>開始前：選擇閱讀深度</h2>
      <p class="hlede">每一章都是同一份內容，可逐層展開；這裡選的是預設展開到哪一層。</p>
      <div class="grid3">${DM.modes.map(m => `<button type="button" class="card" data-setmode="${m.id}" style="text-align:left;${S.mode === m.id ? 'border-color:var(--teal);border-width:2px' : ''}"><h3>${m.name}模式${S.mode === m.id ? '（目前）' : ''}</h3><p>${{ lay: '直覺理解：白話、比喻與流程圖。', stu: '醫學理解：再展開器官生理、受體、酵素與訊息傳遞。', clin: '臨床理解：再展開用藥選擇、共病、實證與治療限制。' }[m.id]}</p></button>`).join('')}</div>
      <details class="deep" style="margin-top:18px"><summary>本站如何標示證據</summary><div class="deepb">
        <p>同一句話是「藥物直接作用」、「間接生理效應」、「機轉假說」還是「已證實的臨床結果」，意義完全不同。本站在文字中用以下標籤區分，試驗名稱可直接點開原始文獻。</p>
        ${evLegend()}
        <p class="note">HbA1c 下降不等於死亡率下降（例如 ACCORD）；β 細胞功能改善不等於 β 細胞質量保存；同類藥物中單一試驗的結果不能直接外推到全類；動物實驗不等於人體臨床效益。</p></div></details>
    </section>`;
  }

  /* ---------- Module 1 正常生理：以血糖動態水池為主軸 ---------- */
  const lessonOfOrgan = { beta: 'islet', alpha: 'islet', liver: 'liver', muscle: 'muscle', fat: 'fat', gut: 'incretin', kidney: 'kidney', brain: 'brain' };
  let physState = 'pf';
  const openLessons = new Set();
  /* 三層文字：第一層一定顯示；第二、三層用 details，依學習深度預設展開 */
  function layered(o) {
    if (!o) return '';
    if (typeof o === 'string') return `<p>${fmt(o)}</p>`;
    const first = o.L || o.S, second = o.L && o.S ? o.S : '', third = o.C || '';
    return `<p>${fmt(first)}</p>${second ? `<details class="lay2" ${atLeast('stu') ? 'open' : ''}><summary>醫學理解</summary><p>${fmt(second)}</p></details>` : ''}${third ? `<details class="lay3" ${atLeast('clin') ? 'open' : ''}><summary>臨床理解</summary><p>${fmt(third)}</p></details>` : ''}`;
  }
  const stageCls = { n: 'st-n', p: 'st-p', d: 'st-d', c: 'okbox' };
  const stageStrip = st => `<div class="stages">${st.map((s, i) => `<div class="${stageCls[s[2]]}"><b>${esc(s[0])}</b><p>${fmt(s[1])}</p></div>${i < st.length - 1 ? '<span class="sarr" aria-hidden="true">→</span>' : ''}`).join('')}</div>`;
  function confTable(c) {
    return `<div class="conf"><h4>${esc(c.t)}</h4><div class="tbl"><table><thead><tr><th></th><th>${esc(c.a)}</th><th>${esc(c.b)}</th></tr></thead><tbody>${c.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div><p class="note">${fmt(c.key)}</p></div>`;
  }
  function chainBlock(ch) {
    return `<div class="chain" data-chain="${ch.id}"><b>推理鏈：${esc(ch.title)}</b><span class="note" style="border:0;padding:0">　從生理推到臨床，一題一題往下</span>
      ${ch.levels.map((l, i) => `<div class="lv" data-lv="${i}" ${i > 0 ? 'hidden' : ''}><p style="margin:8px 0 4px"><span class="tag">${esc(l.lv)}</span> ${fmt(l.q)}</p>
        <button type="button" class="btn small ghost" data-chrev>先想一想，再看答案</button>
        <div class="ans" hidden><p>${fmt(l.a)}</p><p class="note">錯題解析：${fmt(l.why)}</p><div class="row"><button type="button" class="btn small" data-ch="ok">我答對了</button><button type="button" class="btn small ghost" data-ch="no">沒答出（加入錯題）</button></div></div></div>`).join('')}</div>`;
  }
  function lessonBlock(l, inO3) {
    const steps = DM.stepLabels.map(([k, t], i) => l.steps[k] ? `<li><b class="sn">${i + 1}</b><div><b>${t}</b>${layered(l.steps[k])}</div></li>` : '').join('');
    return `<details class="lesson" id="L-${l.id}" data-lesson="${l.id}" ${openLessons.has(l.id) ? 'open' : ''}>
      <summary><span class="ltitle">${esc(l.title)}</span><span class="lone">${esc(l.oneLine)}</span></summary>
      <div class="lbody">
        <div class="row" style="justify-content:space-between">${l.organs.map(o => `<span class="tag" style="color:${DM.organById[o].color};border-color:${DM.organById[o].color}">${DM.organById[o].name}</span>`).join('')}${starBtn('L-' + l.id, '概念課：' + l.title, '#learn-' + l.id)}</div>
        <h4>正常 → 異常 → 藥物介入</h4>${stageStrip(l.stages)}
        <div class="grid2" style="margin-top:14px">
          <div class="lsticky">${DM.stepFig(l.diagram)}</div>
          <div><h4 style="margin-top:0">十二步因果鏈</h4><ol class="steps">${steps}</ol></div>
        </div>
        <h4>易混淆概念</h4>${l.confuse.map(id => confTable(DM.confById[id])).join('')}
        ${chainBlock(DM.chainById[l.chain])}
        ${inO3 ? '' : `<p class="row" style="margin-top:12px">${l.octet.map(o => `<a class="btn small ghost" href="#octet-${o}" style="text-decoration:none">看八重奏：${DM.octetById[o].title}</a>`).join('')}<a class="btn small ghost" href="#pool" style="text-decoration:none">到水池模擬器試試</a></p>`}
      </div></details>`;
  }
  /* Module 1 只回答「正常人體如何維持血糖」：五節、約 5–10 分鐘；分子機轉、病理與藥物移到 Module 3 */
  let m1Sel = null, m1Timer = null;
  const m1Name = { gut: '腸道', liver: '肝臟', kidney: '腎臟', muscle: '骨骼肌', brain: '大腦', fat: '脂肪組織', pancreas: '胰臟（β、α 細胞）' };
  const m1Col = id => id === 'pancreas' ? '#b98a46' : DM.organById[id].color;
  const m1Of = id => (id === 'beta' || id === 'alpha') ? 'pancreas' : id;
  function m1Cards() {
    return DM.m1.organs.map(o => `<button type="button" class="m1card${m1Sel === o.id ? ' sel' : ''}" data-m1o="${o.id}" aria-pressed="${m1Sel === o.id}" style="--oc:${m1Col(o.id)}"><span class="m1ct"><b>${m1Name[o.id]}</b><span class="m1role r${['流入', '雙向', '流出', '控制'].indexOf(o.role)}">${o.role}</span></span><span class="m1cx">${esc(o.t)}</span></button>`).join('');
  }
  function m1Mode() {
    const m = DM.m1.modes[physState];
    return `<div class="m1banner m1-${physState}"><b>${physState === 'nf' ? '🌙' : '🍚'} ${m.name}</b><span>${m.when}</span><span>${m.goal}</span></div>
      <ol class="causal">${m.steps.map(x => `<li><b>${x[0]}</b>：${fmt(x[1])}</li>`).join('')}</ol>
      <p class="note">${physState === 'nf' ? '切到「餐後」，看哪些箭頭變粗、哪些變細。' : '同一個肝臟：空腹時是流入，餐後變成流出（儲存）。'}</p>`;
  }
  function m1Refresh(what) {
    if (what !== 'mode') { const f = $('#m1-org'); if (f) f.innerHTML = DM.m1fig.organ(m1Sel); const c = $('#m1-cards'); if (c) c.innerHTML = m1Cards(); }
    if (what !== 'org') {
      const f = $('#m1-bm'); if (f) f.innerHTML = DM.bodyMap({ state: physState, id: 'phys' });
      const m = $('#m1-mode'); if (m) m.innerHTML = m1Mode();
      $$('[data-phys]').forEach(b => b.setAttribute('aria-pressed', b.dataset.phys === physState));
    }
  }
  function m1Stop() { clearInterval(m1Timer); m1Timer = null; const b = $('[data-m1auto]'); if (b) { b.textContent = '▶ 自動切換'; b.setAttribute('aria-pressed', 'false'); } }
  function m1Play() {
    if (m1Timer) { m1Stop(); return; }
    const b = $('[data-m1auto]'); if (b) { b.textContent = '❚❚ 停止切換'; b.setAttribute('aria-pressed', 'true'); }
    m1Timer = setInterval(() => { if (!$('#m1-mode')) { m1Stop(); return; } physState = physState === 'nf' ? 'pf' : 'nf'; m1Refresh('mode'); }, 4500);
    physState = physState === 'nf' ? 'pf' : 'nf'; m1Refresh('mode');
  }
  function vPhys() {
    const P = DM.pool;
    const eq = DM.poolEquilibrium({ base: {}, meal: false, drugs: [] });
    const sec = (n, t, q, inner) => `<section class="m1sec" id="m1-s${n}"><h2><span class="o3num">1.${n}</span>${t}</h2><p class="m1q"><b>核心問題</b>${q}</p>${inner}</section>`;
    const deep = (t, inner) => `<details class="deep"><summary>深入了解：${t}</summary><div class="deepb">${inner}</div></details>`;
    const s1 = `<div class="grid2">
        <div><div class="fig">${DM.poolSvg(eq.L, eq.f, { id: 'phys' })}</div><p class="note">正常空腹時的水池（示意）。箭頭粗細是概念上的相對流量，不是測量值。</p></div>
        <div><ul class="m1parts">${DM.m1.parts.map(x => `<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul>
          <div class="okbox"><b>血糖穩定 ≠ 葡萄糖停止流動</b>${layered(P.stable)}</div></div>
      </div>
      <div class="grid3" style="margin-top:14px">${P.balance.map(b => `<div class="card bal-${b.k}"><h3 style="margin-top:0">${b.t}</h3><p><b>${b.r}</b></p><p class="note">${b.e}</p></div>`).join('')}</div>
      ${deep('水池各部分的醫學對照、三個常被混在一起的量、比喻的限制', `
        <div class="tbl"><table><thead><tr><th>水池</th><th>人體</th></tr></thead><tbody>${P.parts.map(x => `<tr><td><b>${x.k}</b></td><td>${esc(x.real)}<br><small class="muted">${esc(x.note)}</small></td></tr>`).join('')}</tbody></table></div>
        <div class="tbl"><table class="stack"><thead><tr><th>量</th><th>定義</th><th>臨床上</th><th>水池比喻</th></tr></thead><tbody>${P.cav.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div>
        <div class="tbl"><table class="stack"><thead><tr><th>比喻</th><th>真正的機轉</th><th>比喻的限制</th></tr></thead><tbody>${DM.metaphors.map(m => `<tr><td><b>${esc(m.m)}</b></td><td>${esc(m.real)}</td><td>${esc(m.limit)}</td></tr>`).join('')}</tbody></table></div>`)}
      <p><a class="btn small ghost" href="#pool" style="text-decoration:none">到 Module 2 水池模擬器自己切換看看 →</a></p>`;
    const s2 = `<div class="fig m1orgfig" id="m1-org">${DM.m1fig.organ(m1Sel)}</div>
      <p class="note">點選器官或下方卡片，圖中只亮出它的流向；再點一次回到全部。</p>
      <div class="m1cards" id="m1-cards">${m1Cards()}</div>
      ${deep('各器官「需不需要胰島素」對照表', `<div class="tbl"><table class="stack"><thead><tr><th>器官</th><th>角色</th><th>做什麼</th><th>需要胰島素嗎？</th></tr></thead><tbody>${DM.organRoles.map(r => { const o = DM.organById[r.id]; return `<tr><td><b style="color:${o.color}">${o.name}</b></td><td>${r.role}</td><td>${esc(r.text)}</td><td>${esc(r.ins)}</td></tr>`; }).join('')}</tbody></table></div>
        <p class="note">肝臟與腎臟都是雙向的；大腦是關不掉的出水口；肌肉存的糖不能放回血中；脂肪用糖不多，影響力主要來自脂肪酸。</p>`)}`;
    const s3 = `<div class="grid2 m1horm"><div class="fig">${DM.m1fig.hormone('ins')}</div><div class="fig">${DM.m1fig.hormone('gcg')}</div></div>
      <ul class="m1key">
        <li><b style="color:var(--teal)">胰島素</b>＝<b>關流入＋開流出</b>：肝臟停止放糖，肌肉、脂肪吸收並儲存，水位下降。</li>
        <li><b style="color:#7b5cc4">升糖素</b>＝<b>開肝臟的流入</b>：肝臟放出存糖、製造新糖，水位上升。</li>
        <li>兩者是一對：肝臟該放糖還是存糖，看的是<b>兩者的比例</b>，不是單一荷爾蒙的量。</li>
      </ul>
      ${deep('胰島素與升糖素的完整對照', `<div class="tbl"><table class="stack"><thead><tr><th>作用</th><th>胰島素</th><th>升糖素</th></tr></thead><tbody>
        <tr><td>水池中的角色</td><td>關流入、開流出（降水位）</td><td>開肝臟流入（升水位）</td></tr>
        <tr><td>分泌細胞</td><td>胰島 β 細胞</td><td>胰島 α 細胞</td></tr>
        <tr><td>什麼會讓它增加</td><td>血糖上升、進食時腸道的訊號、胺基酸</td><td>血糖下降、胺基酸、交感神經</td></tr>
        <tr><td>肝臟</td><td>存糖↑、製造新糖↓</td><td>放出存糖↑、製造新糖↑、酮體↑</td></tr>
        <tr><td>肌肉</td><td>吸收葡萄糖↑</td><td>幾乎不受影響</td></tr>
        <tr><td>脂肪</td><td>釋放脂肪酸↓、儲存脂肪↑</td><td>作用有限</td></tr></tbody></table></div>
        <p class="note">受體、訊息傳遞與 GLUT4 等分子細節，放在 <a href="#learn-muscle">Module 3「3.4 深入分子機轉」</a>。</p>`)}`;
    const s4 = `<div class="row"><div class="seg" role="group" aria-label="代謝模式"><button type="button" data-phys="nf" aria-pressed="${physState === 'nf'}">🌙 空腹：能源供應</button><button type="button" data-phys="pf" aria-pressed="${physState === 'pf'}">🍚 餐後：利用儲存</button></div><button type="button" class="btn small ghost" data-m1auto aria-pressed="false">▶ 自動切換</button>${starBtn('phys', 'Module 1 正常血糖生理', '#physiology')}</div>
      <div class="grid2" style="margin-top:10px">
        <div><div class="fig" id="m1-bm">${DM.bodyMap({ state: physState, id: 'phys' })}</div>${flowLegend(false)}<p class="note" id="m1-tip" aria-live="polite">點選器官，可看它在這個模式下的角色。箭頭粗細為示意強度，不是測量值。</p></div>
        <div id="m1-mode" aria-live="polite">${m1Mode()}</div>
      </div>`;
    const s5 = `<p>先不看上面的內容，自己說出答案再展開。沒想起來的題目會進入「複習 → 錯題回顧」。</p>${DM.m1.recall.map(r => recallBox(r.id, r)).join('')}`;
    return `<h1>Module 1　正常血糖生理：水池模型</h1>
    <p class="lede">這一章只回答一個問題：<b>正常人體如何把血糖維持在穩定範圍？</b>五個小節，約 5–10 分鐘。第二型糖尿病哪裡失常、分子機轉與藥物，放在 <a href="#octet">Module 3 八重奏</a>與 Module 4 藥物。</p>
    <nav class="o3nav m1nav" aria-label="本章段落">${[['1', '水池模型'], ['2', '器官分工'], ['3', '胰島素與升糖素'], ['4', '空腹與餐後'], ['5', '主動回憶']].map(x => `<button type="button" class="chip" data-m1go="m1-s${x[0]}">1.${x[0]} ${x[1]}</button>`).join('')}</nav>
    ${sec(1, '血糖是一個動態水池', '血糖值為什麼能維持穩定？', s1)}
    ${sec(2, '器官的基本分工', '每個器官在水池裡負責流入、流出，還是控制？', s2)}
    ${sec(3, '胰島素與升糖素', '誰把水位往下拉、誰往上推？', s3)}
    ${sec(4, '空腹與餐後：兩種代謝模式', '同一個水池，為什麼空腹與餐後的流向完全不同？', s4)}
    ${sec(5, '五題基礎主動回憶', '能不能不看資料，用水池模型解釋正常血糖？', s5)}
    <div class="panel"><b>下一步</b><p style="margin:6px 0 0">正常的水池懂了，接著看 <a href="#octet">Module 3：第二型糖尿病時，這個水池的哪些水龍頭失常、為什麼彼此牽連</a>。</p></div>
    ${doneBtn('physiology')}`;
  }

  /* ---------- Module 2 血糖水池模擬器 ---------- */
  const poolShort = { metformin: 'Metformin', sglt2i: 'SGLT2i', glp1ra: 'GLP-1 RA', tirzepatide: 'Tirzepatide', dpp4i: 'DPP-4i', tzd: 'Pioglitazone', su: 'SU', glinide: 'Glinide', agi: 'AGI', insulin: '基礎胰島素' };
  const poolDefault = () => ({ sc: 't2', meal: false, base: Object.assign({}, DM.poolScenarios.find(s => s.id === 't2').p), drugs: [] });
  let poolAnim = { tr: null, i: 0, playing: false, raf: 0, L: null };
  function poolState() { if (!S.pool || !S.pool.base) S.pool = poolDefault(); return S.pool; }
  function poolReadout(f) {
    const seg = (parts, tot) => parts.map(([t, v, c]) => v > 0.01 ? `<i style="width:${(v / tot * 100).toFixed(1)}%;background:${c}" title="${t}"></i>` : '').join('');
    const oc = id => DM.organById[id].color;
    const ins = [['腸道', f.gut, oc('gut')], ['肝臟', f.liverOut, oc('liver')], ['腎臟', f.kid, oc('kidney')]];
    const outs = [['大腦', f.brain, oc('brain')], ['肌肉', f.muscle, oc('muscle')], ['脂肪', f.fat, oc('fat')], ['肝臟儲存', f.store, oc('liver')], ['尿糖', f.urine, 'var(--teal)']];
    const mx = Math.max(f.in, f.out, 0.01) * 1.05;
    const d = f.in - f.out;
    const trend = d > 0.04 ? ['up', '流入 ＞ 流出：水位上升'] : d < -0.04 ? ['down', '流入 ＜ 流出：水位下降'] : ['eq', '流入 ≈ 流出：動態平衡'];
    return `<div class="ro"><span>流入</span><div class="sbar" style="width:${(f.in / mx * 100).toFixed(1)}%">${seg(ins, f.in)}</div></div>
      <div class="ro"><span>流出</span><div class="sbar" style="width:${(f.out / mx * 100).toFixed(1)}%">${seg(outs, f.out)}</div></div>
      <p class="trend t-${trend[0]}">${trend[1]}</p>
      <div class="legend">${ins.concat(outs).map(x => `<span><i style="background:${x[2]}"></i>${x[0]}</span>`).join('')}</div>`;
  }
  function poolLevelText(L) {
    const z = L < 0.55 ? ['低（低血糖範圍）', 'var(--warn)', '流出持續大於流入，大腦最先受影響。'] : L < 1.25 ? ['正常範圍', 'var(--teal)', ''] : L < 1.5 ? ['偏高', '#9a7a00', ''] : ['高', 'var(--path)', '在較高的水位重新平衡。'];
    return `<span class="lvtag" style="--c:${z[1]}">水位：${z[0]}</span>${z[2] ? `<span class="lvd">${z[2]}</span>` : ''}`;
  }
  function poolDraw() {
    const a = poolAnim; if (!a.tr) return;
    const t = a.tr[Math.min(a.i, a.tr.length - 1)];
    const fig = $('#pool-fig'); if (!fig) { stopPool(); return; }
    if (!a.drawn || !fig.firstElementChild) { fig.innerHTML = DM.poolSvg(t.L, t.f, { id: 'sim', final: a.tr[a.tr.length - 1].f, st: poolState() }); a.drawn = true; }
    else DM.poolUpdate(fig.firstElementChild, t.L, t.f);
    $('#pool-trace').innerHTML = DM.poolTrace(a.tr, a.i);
    $('#pool-ro').innerHTML = poolReadout(t.f);
    $('#pool-lv').innerHTML = poolLevelText(t.L);
    const pb = $('[data-pa="play"]'); if (pb) pb.textContent = a.playing ? '❚❚ 暫停' : (a.i >= a.tr.length - 1 ? '▶ 已到平衡' : '▶ 繼續');
  }
  function stopPool() { poolAnim.playing = false; cancelAnimationFrame(poolAnim.raf); }
  function poolStart(fromL) {
    stopPool();
    const st = poolState();
    const L0 = fromL != null ? fromL : (poolAnim.L != null ? poolAnim.L : 1);
    const full = DM.poolRun(st, L0, 600);
    let end = full.length - 1;
    for (let i = 20; i < full.length; i++) if (Math.abs(full[i].L - full[i - 10].L) < 0.002) { end = i; break; }
    poolAnim.tr = full.slice(0, Math.max(end + 1, 40));
    poolAnim.i = 0; poolAnim.drawn = false;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { poolAnim.i = poolAnim.tr.length - 1; poolAnim.playing = false; poolAnim.L = poolAnim.tr[poolAnim.i].L; poolDraw(); return; }
    poolAnim.playing = true;
    let last = 0;
    const tick = ts => {
      if (!poolAnim.playing) return;
      if (ts - last > 33) { last = ts; poolAnim.i++; poolAnim.L = poolAnim.tr[Math.min(poolAnim.i, poolAnim.tr.length - 1)].L; poolDraw(); }
      if (poolAnim.i >= poolAnim.tr.length - 1) { poolAnim.playing = false; poolDraw(); return; }
      poolAnim.raf = requestAnimationFrame(tick);
    };
    poolDraw();
    poolAnim.raf = requestAnimationFrame(tick);
  }
  /* 「試試看」任務：題目文字沿用原本的五題，每一步只是把模擬器設成對應的起點 */
  const poolTasks = [
    { w: 1, q: '「正常空腹」→「正常餐後」：哪些流入變大？哪些流出變大？肝臟的方向怎麼變？', steps: [['正常空腹', { sc: 'nf' }], ['正常餐後', { sc: 'pf' }]] },
    { w: 1, q: '「運動時」：肌肉流出變大，為什麼水位沒有掉下去？（看肝臟與控制系統）再加上基礎胰島素會怎樣？「正常空腹」加上 SU 呢？', steps: [['運動時', { sc: 'ex' }], ['運動時＋基礎胰島素', { sc: 'ex', drugs: ['insulin'] }], ['正常空腹＋SU', { sc: 'nf', drugs: ['su'] }]] },
    { w: 3, q: '「胰島素阻抗（代償期）」：把「胰島素分泌能力」拉回 1，代表 β 細胞失去代償，水位怎麼變？', steps: [['胰島素阻抗（代償期）', { sc: 'ir' }], ['胰島素分泌能力拉回 1', { sc: 'ir', set: { beta: 1 } }]] },
    { w: 4, q: '「第二型糖尿病」只加 SGLT2i：尿糖流出變大，但肝臟流入發生什麼事？再加 metformin 呢？', steps: [['第二型糖尿病＋SGLT2i', { sc: 't2', drugs: ['sglt2i'] }], ['再加 Metformin', { sc: 't2', drugs: ['sglt2i', 'metformin'] }]] },
    { w: 4, q: '「第二型糖尿病」加 metformin＋SGLT2i＋GLP-1 RA，切到「進食中」：還剩哪些病理問題？', steps: [['三種藥＋進食中', { sc: 't2', meal: true, drugs: ['metformin', 'sglt2i', 'glp1ra'] }]] }
  ];
  const poolWhen = { 1: ['讀完 Module 1 可做', 'w1'], 3: ['讀完 Module 3 後', 'w3'], 4: ['讀完 Module 4 後', 'w4'] };
  let poolTask = null, poolStep = null, poolMode = 'guide';
  function poolApply(cfg) {
    const sc = DM.poolScenarios.find(x => x.id === cfg.sc);
    S.pool = { sc: cfg.set ? 'custom' : sc.id, meal: cfg.meal !== undefined ? cfg.meal : sc.meal, base: Object.assign({}, sc.p, cfg.set || {}), drugs: (cfg.drugs || []).slice() };
    save('pool');
  }
  function poolDefects() {
    const defects = DM.poolDefects(poolState());
    return `<h3>仍存在的病理問題</h3>${defects.length ? `<ul class="defects">${defects.map(x => `<li class="${x.fixed ? 'fx' : ''}">${x.fixed ? '◐ 已有藥物介入：' : '● 仍存在：'}${esc(x.t)}</li>`).join('')}</ul><p class="note">「已介入」只表示有藥物作用在這個環節，不代表問題被完全矯正。</p>` : '<p class="note">目前參數接近正常生理。</p>'}`;
  }
  /* 圖上方固定顯示目前的設定 */
  function poolNow() {
    const st = poolState(), sc = DM.poolScenarios.find(x => x.id === st.sc);
    return `<b>目前</b>：${esc(sc ? sc.name : '自訂參數')}・${st.meal ? '進食中' : '空腹'}・用藥：${st.drugs.length ? st.drugs.map(id => poolShort[id]).join('、') : '無'}`;
  }
  function poolSide() {
    const st = poolState();
    const sc = DM.poolScenarios.find(s => s.id === st.sc);
    const slider = p => { const v = st.base[p.id] !== undefined ? st.base[p.id] : DM.poolNormal[p.id]; const dis = p.id === 'gut' && !st.meal; return `<label class="sl"><span>${p.name}${dis ? '（空腹時無）' : ''}</span><input type="range" min="0" max="3" step="0.05" value="${v}" data-pp="${p.id}" ${dis ? 'disabled' : ''} aria-label="${p.name}"><output>${v.toFixed(2)}</output></label>`; };
    const grp = (g, t) => `<details class="sgrp"><summary>${t}</summary>${DM.poolParams.filter(p => p.grp === g).map(slider).join('')}</details>`;
    const note = `<div class="okbox"><b>${esc(sc ? sc.name : '自訂')}</b>${st.meal ? '（進食中）' : '（空腹）'}：${fmt(sc ? sc.note : '已自行調整參數。')}</div>`;
    const taps = st.drugs.length ? `<ul class="taps">${st.drugs.map(id => { const d = DM.poolDrugs[id]; return `<li><b style="color:var(--drug)">${poolShort[id]}</b>：${esc(d.where)}（${esc(d.how)}）。${fmt(d.note)}</li>`; }).join('')}</ul>` : '';
    const modeSeg = `<div class="seg pmode" role="group" aria-label="操作方式"><button type="button" data-pmode="guide" aria-pressed="${poolMode === 'guide'}">引導練習</button><button type="button" data-pmode="free" aria-pressed="${poolMode === 'free'}">自由操作</button></div>`;
    if (poolMode === 'guide') {
      const tk = poolTask !== null ? poolTasks[poolTask] : null;
      return `${modeSeg}
      <div class="pside-b"><p class="plh">選一個任務</p>
        <div class="chips">${poolTasks.map((x, i) => `<button type="button" class="chip" data-ptask="${i}" aria-pressed="${poolTask === i}">任務 ${i + 1}<small class="pw ${poolWhen[x.w][1]}">${x.w === 1 ? 'M1' : 'M' + x.w}</small></button>`).join('')}</div>
        ${tk ? `<p class="ptq"><span class="pwt ${poolWhen[tk.w][1]}">${poolWhen[tk.w][0]}</span>${esc(tk.q)}</p>
          <p class="plh" style="margin-top:4px">按步驟設定，再看圖回答</p>
          <div class="chips">${tk.steps.map((x, k) => `<button type="button" class="chip drugc" data-pstep="${k}" aria-pressed="${poolStep === k}">${k + 1}. ${esc(x[0])}</button>`).join('')}</div>` : '<p class="note" style="margin:4px 0 0">任務旁的 M1、M3、M4 表示讀完哪個模組後適合做。</p>'}</div>
      ${tk && poolStep !== null ? `<div class="pside-b">${note}${taps}</div>` : ''}
      <p class="note" style="margin:0">想自己換情境、給藥，切到「自由操作」。</p>`;
    }
    return `${modeSeg}
      <div class="pside-b"><p class="plh">① 選一個人</p>
        <div class="chips">${DM.poolScenarios.map(s => `<button type="button" class="chip" data-psc="${s.id}" aria-pressed="${st.sc === s.id}">${s.name}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="進食狀態"><button type="button" data-pmeal="0" aria-pressed="${!st.meal}">空腹</button><button type="button" data-pmeal="1" aria-pressed="${st.meal}">進食中</button></div>
        ${note}
        <p class="note" style="margin:6px 0 0">換一個人時，藥物會自動清空。</p></div>
      <div class="pside-b"><div class="row" style="justify-content:space-between;align-items:center"><p class="plh" style="margin:0">② 給藥（可複選）</p>${st.drugs.length ? '<button type="button" class="btn small ghost" data-pa="cleard">清除藥物</button>' : ''}</div>
        <div class="chips">${DM.drugOrder.map(id => `<button type="button" class="chip" data-pd="${id}" aria-pressed="${st.drugs.includes(id)}">${poolShort[id]}</button>`).join('')}</div>
        ${taps || '<p class="note" style="margin:4px 0 0">選擇藥物，看它轉動哪一個水龍頭。</p>'}</div>
      <details class="pside-b padv"><summary>進階：自己調參數</summary>${grp('in', '流入端')}${grp('out', '流出端')}${grp('ctl', '控制系統')}
        <button type="button" class="btn small ghost" data-pa="resetp">參數回到此情境預設</button></details>`;
  }
  function vPool() {
    const st = poolState();
    return `<h1>Module 2　血糖動態水池模擬器</h1>
    <p class="alert"><b>定性的教學模型。</b>水位與流量都是無單位的示意值，公式只為了呈現方向與因果，不是人體血糖預測工具，也不是處方或劑量計算器；藥物效果的大小不代表真實療效比較。</p>
    <p class="okbox"><b>第一次來？</b>先在右側「引導練習」做任務 1、2（正常生理）。任務 3 和第二型糖尿病情境適合讀完 <a href="#octet">Module 3</a> 再回來；任務 4、5 和給藥適合讀完 <a href="#drugs">Module 4</a> 再回來。</p>
    <p>${starBtn('pool', '血糖水池模擬器', '#pool')}</p>
    <div class="pool2">
      <div class="poolmain">
        <p id="pool-now" class="poolnow" aria-live="polite">${poolNow()}</p>
        <div class="fig" id="pool-fig"></div>
        <div class="poolstat">
          <p id="pool-lv" class="poollv" aria-live="polite"></p>
          <div class="fig" id="pool-trace"></div>
          <div class="row"><button type="button" class="btn small" data-pa="play">❚❚ 暫停</button><button type="button" class="btn small ghost" data-pa="step">逐步 ▶</button><button type="button" class="btn small ghost" data-pa="replay">↺ 重播</button><button type="button" class="btn small ghost" data-pa="from1">從正常水位開始</button></div>
          <div id="pool-ro"></div>
          <div id="pool-def">${poolDefects()}</div>
        </div>
      </div>
      <aside class="poolside" id="pool-side" aria-label="模擬器設定">${poolSide()}</aside>
    </div>
    <p class="note">模型中刻意保留的生理：胰島素分泌隨水位上升（負回饋）、腸泌素只在進食時放大分泌、大腦用糖不靠胰島素、超過腎閾值才有尿糖、SGLT2i 引起代償性肝臟產糖。沒有放進模型的：體重變化、長期 β 細胞功能變化、心腎保護、個體差異。</p>
    ${doneBtn('pool')}`;
  }

  /* ---------- Module 3 八重奏：畫面在 js/octet.js（DM.o3.page） ---------- */
  let octSel = 'beta', octState = 'dp', octDrug = null;
  const octDrugOf = o => (octDrug && o.drugs.includes(octDrug)) ? octDrug : (o.drugs.find(id => (DM.drugById[id].cover[o.id] || [0])[0] === 2) || o.drugs[0]);
  function recallBox(id, r) {
    return `<div class="recall" data-recall="${id}"><b>主動回憶</b><p style="margin:4px 0">${fmt(r.q)}</p>
      <button type="button" class="btn small ghost" data-reveal>先想一想，再顯示答案</button>
      <div class="ans" hidden><p>${fmt(r.a)}</p><div class="row"><button type="button" class="btn small" data-rc="ok">我答對了</button><button type="button" class="btn small ghost" data-rc="no">沒想起來（加入錯題）</button></div></div></div>`;
  }

  /* ---------- Module 4 藥物 ---------- */
  function vDrugs() {
    return `<h1>Module 4　糖尿病藥物作用機轉</h1>
    <p class="lede">每一類藥都用同樣的 14 項架構學習。先看下表抓住輪廓，再點進各藥物頁看機轉動畫與細節。</p>
    <div class="tbl"><table class="stack"><thead><tr><th>藥物類別</th><th>主要作用器官</th><th>降 HbA1c</th><th>體重</th><th>低血糖</th><th>心腎結果</th></tr></thead><tbody>
    ${DM.drugOrder.map(id => { const d = DM.drugById[id]; return `<tr><td><a href="#drug-${id}"><b>${esc(d.name)}</b></a></td><td>${d.organs.map(o => `<span class="tag" style="color:${DM.organById[o].color};border-color:${DM.organById[o].color}">${DM.organById[o].name}</span>`).join('')}</td><td>${meter(d.a1c, 5)} ${DM.efficacyScale[d.a1c]}</td><td>${d.weight.t}</td><td>${meter(d.hypo.v, 2, 'hy')} ${['低', '中', '高'][d.hypo.v]}</td><td>${{ sglt2i: '心衰竭、CKD、部分 MACE {P}', glp1ra: '部分藥物 MACE、semaglutide CKD {P}', tirzepatide: 'MACE 不劣於 dulaglutide {P}', tzd: '中風次級預防訊號；心衰竭增加', dpp4i: '中性（saxagliptin 心衰竭訊號）', metformin: '早期小型證據 {U}', su: '中性', glinide: '無結果試驗', agi: '中性（前期族群）', insulin: '中性' }[id].replace(/\{([DIHPU])\}/g, '')}</td></tr>`; }).join('')}
    </tbody></table></div>
    <p class="note">降 HbA1c 分級依 ADA Standards 的效力分類（中等／高／非常高）整理；實際降幅取決於基準 HbA1c、病程與合併用藥。${fmt('[[g:ada26-9]]')}</p>
    <div class="grid3" style="margin-top:16px">${DM.drugOrder.map(id => { const d = DM.drugById[id]; return `<a class="card" href="#drug-${id}"><h3>${esc(d.name)}</h3><p>${esc(plain(pick(d.mech)).slice(0, 70))}…</p></a>`; }).join('')}</div>
    ${doneBtn('drugs')}`;
  }

  let drugView = 'r', drugFig = false;
  const drugOpen = {};
  document.addEventListener('toggle', e => { if (e.target.id === 'dg-fold') { drugFig = e.target.open; const h = e.target.querySelector('.dgfold-hint'); if (h) h.textContent = drugFig ? '收合' : '看動畫'; } else if (e.target.dataset && e.target.dataset.dfold) { drugOpen[e.target.dataset.dfold] = e.target.open; e.target.querySelector('.dgfold-hint').textContent = e.target.open ? '收合' : '展開'; } }, true);
  function vDrug(id) {
    const d = DM.drugById[id];
    if (!d) return vDrugs();
    if (!S.seen.includes(id)) { S.seen.push(id); save('seen'); }
    const items = [];
    const add = (n, title, sub, html, lvl) => { if (atLeast(lvl || 'lay') && html) items.push(`<dt>${n}. ${title}${sub ? `<small>${sub}</small>` : ''}</dt><dd>${html}</dd>`); };
    const folds = [];
    const fold = (n, title, info, html) => folds.push(`<details class="dgfold" data-dfold="${n}"${drugOpen[n] ? ' open' : ''}><summary><b>${n}. ${title}</b><span class="dgfold-info">${info}</span><span class="dgfold-hint">${drugOpen[n] ? '收合' : '展開'}</span></summary><div class="dgbody">${html}</div></details>`);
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
    fold(14, '記憶口訣及自我測驗', qs.length ? `口訣＋${qs.length} 題` : '口訣', `<div class="okbox"><b>口訣</b>：${fmt(d.mnemo)}</div>${qs.map(q => quizItem(q)).join('') || '<p class="note">本模式沒有對應題目，可切換學習深度。</p>'}`);
    { const V = DM.vghtc, vs = V.items[id] || [];
      fold(15, '台中榮總品項', '商品名與劑量', `${vs.length ? `<ul style="margin:0;padding-left:1.2em">${vs.map(([k, t]) => `<li><b>${esc(k)}</b>：${esc(t)}</li>`).join('')}</ul>` : '<p style="margin:0">台中榮總未收載。</p>'}
        <p class="note" style="margin-top:6px">依<a href="${V.url}" target="_blank" rel="noopener">臺中榮總藥品手冊查詢系統</a>整理（${V.asOf}），品項與供貨會變動，開立前請查院內藥品資料；其他醫院請依自己的處方集。</p>`); }
    { const N = DM.nhi, rs = (N.common && !['glp1ra', 'tirzepatide'].includes(id) ? [N.common] : []).concat(N.rules[id] || []);
      fold(16, '健保給付規定', '第 5 節 5.1', `${rs.length ? `<ul style="margin:0;padding-left:1.2em">${rs.map(r => `<li><b>${esc(r.c)}</b>${r.d ? `<small class="note" style="border:0;padding:0">（${esc(r.d)}）</small>` : ''}：${esc(r.t)}</li>`).join('')}</ul>` : ''}${N.none[id] ? `<p style="margin:4px 0">${esc(N.none[id])}</p>` : ''}
        <p class="note" style="margin-top:6px">整理自 <a href="${N.url}" target="_blank" rel="noopener">${esc(N.asOf)}</a>，括號內是條文修訂日期。規定會修訂，開立前請以健保署現行公告與院內規定為準。其他適應症（例如 SGLT2 抑制劑用於心衰竭、慢性腎病）的給付不在 5.1，這裡未列入。</p>`); }
    const changed = Object.keys(d.fix);
    return `<p><a href="#drugs">← 所有藥物</a></p>
    <div class="row" style="justify-content:space-between"><div><h1 style="margin-bottom:4px">${esc(d.name)}</h1><p class="lede" style="margin:0">${esc(d.zh)}${atLeast('stu') ? '　｜　' + esc(d.examples) : ''}</p></div>${starBtn('drug-' + id, d.name, '#drug-' + id)}</div>
    ${DM.poolDrugs[id] ? `<div class="drugbox" style="margin-top:14px"><b>在血糖水池中的位置</b>：${esc(DM.poolDrugs[id].where)}——${esc(DM.poolDrugs[id].how)}。${fmt(DM.poolDrugs[id].note)}　<a href="#pool-${id}">在水池模擬器中開啟 →</a></div>` : ''}
    <details class="dgfold" id="dg-fold"${drugFig ? ' open' : ''}>
      <summary><b>全身流向動畫</b><span>主要作用：${d.organs.map(o => `<span style="color:${DM.organById[o].color}">${DM.organById[o].name}</span>`).join('、')}</span><span class="dgfold-hint">${drugFig ? '收合' : '看動畫'}</span></summary>
      <div class="dgfig">
        <div class="row"><div class="seg" role="group" aria-label="三階段比較"><button type="button" data-after="n" aria-pressed="${drugView === 'n'}">① 正常餐後</button><button type="button" data-after="d" aria-pressed="${drugView === 'd'}">② 糖尿病餐後</button><button type="button" data-after="r" aria-pressed="${drugView === 'r'}">③ 用藥後</button></div></div>
        <div class="fig">${drugView === 'n' ? DM.bodyMap({ state: 'pf', id: 'dg' }) : DM.bodyMap({ state: 'dp', drugs: drugView === 'r' ? [id] : [], bad: Object.keys(d.cover).filter(k => d.cover[k][0] === 2), octet: drugView === 'd', id: 'dg' })}</div>
        ${flowLegend(true)}
        ${DM.flowReadout(drugView === 'n' ? 'pf' : 'dp', drugView === 'r' ? [id] : [], DM.flows.filter(f => changed.includes(f.id)).map(f => f.id))}
        <p class="note">虛線圈＝此藥主要作用的缺陷。流向強度為教學示意，用來比較方向，不代表實際測量值或療效大小。</p>
      </div>
    </details>
    <dl class="dl" style="margin-top:16px">${items.join('')}</dl>
    ${folds.join('')}`;
  }

  /* ---------- Module 5 合併治療 ---------- */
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
      const overlap = DM.octet.filter(o => drugs.filter(d => (d.cover[o.id] || [0])[0] === 2).length > 1);
      const redund = pathwayGroups.map(g => ({ g, hit: sel.filter(id => g.ids.includes(id)) })).filter(x => x.hit.length > 1);
      const pairs = [];
      for (let i = 0; i < sel.length; i++) for (let j = i + 1; j < sel.length; j++) pairs.push([sel[i], sel[j]]);
      const hypoDrugs = sel.filter(id => ['su', 'glinide', 'insulin'].includes(id));
      const hypo = hypoDrugs.length >= 2 ? '高：同時使用兩種以上會增加低血糖的藥（' + hypoDrugs.map(id => DM.drugById[id].abbr).join('、') + '）。' : hypoDrugs.length === 1 ? `中至高：來自 ${DM.drugById[hypoDrugs[0]].name}；合併其他降糖藥使血糖下降後，原本的低血糖風險會更明顯，常需調降劑量。` : '低：所選藥物單用都不會造成低血糖，合併也通常維持低風險。';
      const gi = sel.filter(id => ['metformin', 'glp1ra', 'tirzepatide', 'agi'].includes(id));
      const lens = [['減少流入', ['metformin', 'agi']], ['增加流出', ['sglt2i']], ['補強控制訊號（胰島素↑／升糖素↓）', ['glp1ra', 'tirzepatide', 'dpp4i', 'su', 'glinide', 'insulin']], ['提高組織對胰島素的反應', ['tzd']]];
      const order = { avoid: 0, caution: 1, useful: 2, common: 3 };
      const P = pairs.map(([a, b]) => ({ a, b, key: DM.pairKey(a, b), p: DM.getPair(a, b) })).sort((x, y) => (x.p ? order[x.p.v] : -1) - (y.p ? order[y.p.v] : -1));
      const nhi = DM.comboNhi(sel), ban = { 'glp1ra+sglt2i': '健保：不得併用', 'glp1ra+dpp4i': '健保：不得併用', 'sglt2i+dpp4i': '健保：二擇一' };
      const banOf = x => ban[x.a + '+' + x.b] || ban[x.b + '+' + x.a] || '';
      const fdc = P.filter(x => DM.vghFdc[x.key]);
      const kName = { no: '不得併用', one: '二擇一', cond: '給付條件', info: '提醒' };
      res = `<h2>結論：這樣合併好不好</h2>
      ${P.length ? P.map(x => { const v = x.p ? DM.verdicts[x.p.v] : null, bn = banOf(x); return `<div class="verdict ${v ? v.cls : ''}" style="${v ? '' : 'border-color:var(--line);background:var(--panel)'}"><b class="vt">${esc(DM.drugById[x.a].name)} ＋ ${esc(DM.drugById[x.b].name)}</b><div class="vtags"><span class="vtag">${v ? v.name : '本站未整理此組合'}</span>${bn ? `<span class="vtag vban">${bn}</span>` : ''}</div>${x.p ? `<p style="margin:0 0 6px">${fmt(x.p.t)}</p><ul style="margin:0;padding-left:1.2em">${x.p.w.map(w => `<li>${fmt(w)}</li>`).join('')}</ul>` : ''}</div>`; }).join('') : '<p class="note">再選一種藥物，就會顯示這對組合的證據與注意事項。</p>'}
      ${P.length > 1 ? '<p class="note">選三種以上藥物時，這裡逐對列出，最需要注意的排在前面；本站沒有整理三種藥一起用的證據。</p>' : ''}
      <p><b>低血糖風險</b>　${hypo}</p>
      ${gi.length > 1 ? `<p class="alert">腸胃道副作用可能相加：${gi.map(id => DM.drugById[id].abbr).join('、')}。</p>` : ''}
      <h2>健保給付與台中榮總複方</h2>
      <div class="grid2 cbnhi"><div><h3>健保給付規定</h3>${nhi.length ? `<ul>${nhi.map(n => `<li><span class="vtag nh-${n.k}">${kName[n.k]}</span> ${esc(n.t)}<small class="muted">（${esc(n.c)}）</small></li>`).join('')}</ul>` : '<p>所選藥物在 5.1 節沒有針對合併使用的限制。</p>'}
        <p class="note">整理自 <a href="${DM.nhi.url}" target="_blank" rel="noopener">${esc(DM.nhi.asOf)}</a>。規定會修訂，開立前請查現行公告；SGLT2i 用於心衰竭、慢性腎病的給付不在 5.1，這裡未列入。</p></div>
      <div><h3>台中榮總有的複方</h3>${fdc.length ? `<ul>${fdc.map(x => DM.vghFdc[x.key].map(t => `<li>${esc(t)}</li>`).join('')).join('')}</ul>` : `<p>${P.length ? '所選藥物沒有對應的固定劑量複方。' : '選兩種以上藥物，會列出對應的複方。'}</p>`}
        <p class="note">依<a href="${DM.vghtc.url}" target="_blank" rel="noopener">臺中榮總藥品手冊查詢系統</a>整理（${DM.vghtc.asOf}），品項與供貨會變動。</p></div></div>
      <h2>機轉互補：介入了哪些缺陷</h2>
      <p>${lens.map(([t, ids]) => { const hit = sel.filter(id => ids.includes(id)); return hit.length ? `<b>${t}</b>：<span style="color:var(--drug);font-weight:700">${hit.map(id => esc(DM.drugById[id].abbr)).join('、')}</span>` : ''; }).filter(Boolean).join('　｜　')}</p>
      ${redund.length ? `<p class="alert">${redund.map(x => `${x.hit.map(id => DM.drugById[id].abbr).join('、')} 走同一條${x.g.t}，屬於重疊而非互補。`).join('')}</p>` : ''}
      <div class="tbl"><table><thead><tr><th>八重奏缺陷</th>${drugs.map(d => `<th class="c">${d.abbr}</th>`).join('')}<th>狀態</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="legend"><span><span class="cov cov2"></span> 主要／直接作用</span><span><span class="cov cov1"></span> 次要或間接</span><span><span class="cov cov0"></span> 無作用</span></div>
      <div class="note"><b>不能用涵蓋格數評分。</b>涵蓋缺陷的數量不等於降 HbA1c 幅度，更不等於心腎結果：SGLT2i 只作用在腎臟一格，卻有最一致的心衰竭與腎臟結果證據。${overlap.length && !redund.length ? '重疊也不一定代表無效：例如 metformin 與 TZD 都作用於肝臟，但分子機轉不同。' : ''}</div>
      <p><a class="btn small" href="#pool-combo" style="text-decoration:none">把這個組合放進水池模擬器 →</a></p>
      <details class="dgfold" data-dfold="combo"${drugOpen.combo ? ' open' : ''}><summary><b>各藥物單獨的資料</b><span class="dgfold-info">體重、不良反應、心腎實證</span><span class="dgfold-hint">${drugOpen.combo ? '收合' : '展開'}</span></summary><div class="dgbody">
        <div class="grid2"><div><h3>體重</h3><ul>${drugs.map(d => `<li>${esc(d.name)}：${esc(d.weight.t)}</li>`).join('')}</ul></div>
        <div><h3>常見不良反應</h3><ul>${drugs.map(d => `<li><b>${d.abbr}</b>：${esc(plain(d.ae.common[0]))}</li>`).join('')}</ul></div></div>
        <h3>心腎保護實證</h3><ul>${drugs.map(d => `<li><b>${esc(d.name)}</b>：${fmt(pick(d.cardio))}</li>`).join('')}</ul>
        <p class="note">這些是各藥物單獨的試驗證據。合併使用時的心腎效益多來自子群分析，沒有專門試驗時本站不推論「效益相加」。</p>
        <p>${drugs.map(d => `<a href="#drug-${d.id}">${esc(d.name)} →</a>`).join('　')}</p></div></details>`;
    }
    return `<h1>Module 5　藥物互補性與合併治療</h1>
    <p class="lede">選兩種以上藥物，看這樣合併好不好、要注意什麼、健保怎麼給付，以及機轉上哪裡互補、哪裡重疊。</p>
    <div class="panel"><b>快速範例</b><div class="chips cpre">${DM.comboPresets.map((p, i) => `<button type="button" class="chip" data-cpreset="${i}">${p.name}</button>`).join('')}</div>
    <b>自行選擇</b><div class="chips">${DM.drugOrder.map(id => `<button type="button" class="chip" data-cdrug="${id}" aria-pressed="${sel.includes(id)}" title="${esc(DM.drugById[id].name)}">${id === 'insulin' ? '胰島素' : esc(poolShort[id])}</button>`).join('')}</div>
    <button type="button" class="btn small ghost" data-cclear>清除選擇</button></div>
    ${res}${doneBtn('combo')}`;
  }

  /* ---------- Module 6 臨床決策模擬 ---------- */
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
    return `<h1>Module 6　個人化臨床決策模擬器</h1>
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
    DM.m1.recall.forEach(r => c.push({ id: r.id, f: r.q, b: r.a, src: '#physiology' }));
    DM.chains.forEach(ch => ch.levels.forEach((l, i) => c.push({ id: ch.id + '-' + i, f: l.q, b: l.a + '\n（' + l.why + '）', src: '#learn-' + ch.lesson })));
    DM.biCards.forEach(x => { c.push({ id: x.id + '-a', f: x.a, b: x.b, src: '' }); c.push({ id: x.id + '-b', f: x.b + '　→　這是什麼？', b: x.a, src: '' }); });
    return c;
  }
  let revTab = 'quiz', quizSet = null, quizTag = 'all', cardIdx = 0, cardFlip = false;
  function vReview() {
    const tabs = [['quiz', '測驗'], ['chain', '推理鏈'], ['conf', '易混淆比較'], ['cards', '字卡（間隔複習）'], ['wrong', `錯題回顧（${S.wrong.length}）`], ['bm', `書籤（${S.bm.length}）`], ['prog', '學習進度']];
    let body = '';
    if (revTab === 'quiz') {
      const pool = DM.quiz.filter(q => atLeast(q.lvl) && (quizTag === 'all' || q.tag === quizTag));
      if (!quizSet || quizSet.tag !== quizTag || quizSet.mode !== S.mode) quizSet = { tag: quizTag, mode: S.mode, ids: shuffle(pool.map(q => q.id)).slice(0, 8) };
      const tags = [['all', '全部'], ['physiology', '生理'], ['octet', '八重奏'], ['combo', '合併治療'], ['clinical', '臨床']].concat(DM.drugOrder.map(id => [id, DM.drugById[id].abbr]));
      body = `<div class="chips">${tags.map(t => `<button type="button" class="chip" data-qtag="${t[0]}" aria-pressed="${quizTag === t[0]}">${t[1]}</button>`).join('')}</div>
      <p class="note">題目依目前學習深度（${DM.modes.find(m => m.id === S.mode).name}）篩選，答錯會自動加入錯題回顧。共 ${pool.length} 題，本輪 ${quizSet.ids.length} 題。</p>
      ${quizSet.ids.map(id => quizItem(DM.quiz.find(q => q.id === id))).join('') || '<p>此分類在目前模式沒有題目。</p>'}
      <button type="button" class="btn" data-newquiz>換一組題目</button>`;
    } else if (revTab === 'chain') {
      body = `<p class="note">每條推理鏈從正常生理開始，逐步推到機轉、藥物與臨床。答不出來的那一層會加入錯題回顧與字卡。</p>${DM.chains.map(chainBlock).join('')}`;
    } else if (revTab === 'conf') {
      body = DM.confusables.map(confTable).join('');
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
      const cl = S.wrong.filter(id => id.startsWith('ch-')).map(id => { const k = id.lastIndexOf('-'); const ch = DM.chainById[id.slice(0, k)]; return ch ? { ch, i: +id.slice(k + 1), id } : null; }).filter(x => x && x.ch.levels[x.i]);
      const o3w = S.wrong.filter(id => id.startsWith('o3-')).length;
      const m1w = S.wrong.map(id => DM.m1.recall.find(r => r.id === id)).filter(Boolean);
      body = (o3w ? `<p class="okbox">Module 3 八重奏有 ${o3w} 題錯題：<a href="#octet">到八重奏「記憶與臨床推理 → 錯題復習」練習</a></p>` : '') + ((qs.length || rc.length || cl.length || m1w.length) ? `<p class="note">再答對一次就會從錯題中移除。</p>${qs.map(quizItem).join('')}${m1w.map(r => recallBox(r.id, { q: '［Module 1］' + r.q, a: r.a })).join('')}${rc.map(o => recallBox('oct-' + o.id, o.recall)).join('')}${cl.map(x => { const l = x.ch.levels[x.i]; return recallBox(x.id, { q: `［推理鏈：${x.ch.title}・${l.lv}］${l.q}`, a: l.a + '　錯題解析：' + l.why }); }).join('')}` : (o3w ? '' : '<p class="okbox">目前沒有錯題。</p>'));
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
    <h2>生理學與病理生理綜論（${DM.reviews.length}）</h2>
    <p class="note">Module 1、2 的生理機轉主要依據以下綜論；它們說明機轉，不等於臨床結果證據。</p>
    <div class="tbl"><table class="stack"><thead><tr><th>文獻</th><th>年份</th><th>內容</th></tr></thead><tbody>${DM.reviews.map(s => `<tr><td><a href="https://doi.org/${s.doi}" target="_blank" rel="noopener"><b>${esc(s.name)}</b></a><br><small>${esc(s.journal)}</small></td><td>${s.year}</td><td>${esc(s.finding)}</td></tr>`).join('')}</tbody></table></div>
    <h2>臨床試驗（${list.length}）</h2>
    <div class="chips">${opts.map(o => `<button type="button" class="chip" data-evd="${o[0]}" aria-pressed="${evDrug === o[0]}">${o[1]}</button>`).join('')}</div>
    <div class="tbl"><table class="stack"><thead><tr><th>試驗</th><th>年份</th><th>類型</th><th>族群</th><th>結果</th></tr></thead><tbody>${list.map(s => `<tr id="s-${s.id}"><td><a href="https://doi.org/${s.doi}" target="_blank" rel="noopener"><b>${esc(s.name)}</b></a><br><small>${esc(s.journal)}</small></td><td>${s.year}</td><td>${typeName[s.type]}</td><td>${esc(s.pop)}</td><td>${esc(s.finding)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  /* ---------- 路由 ---------- */
  function route() {
    const h = (location.hash || '#home').slice(1);
    let html;
    if (h !== 'pool' && !h.startsWith('pool-')) stopPool();
    let after = null;
    if (h.startsWith('octet-') && DM.octetById[h.slice(6)]) { octSel = h.slice(6); DM.o3.select(octSel); html = DM.o3.page(); after = () => DM.o3.after(true); }
    else if (h.startsWith('learn-') && DM.lessonById[h.slice(6)]) {
      /* 七堂概念課已移到 Module 3「3.4 深入分子機轉」 */
      const lid = h.slice(6); openLessons.add(lid);
      DM.o3.select(Object.keys(DM.lessonOfOctet).find(k => DM.lessonOfOctet[k] === lid));
      html = DM.o3.page(); after = () => setTimeout(() => { const el = $('#L-' + lid); if (el) { el.open = true; el.scrollIntoView({ block: 'start' }); } }, 0);
    }
    else if (h === 'pool' || h.startsWith('pool-')) {
      const k = h.slice(5);
      if (k) poolMode = 'free';
      if (k === 'combo') { S.pool = Object.assign(poolState(), { drugs: S.combo.slice() }); save('pool'); }
      else if (DM.poolDrugs[k]) { S.pool = Object.assign(poolDefault(), { drugs: [k] }); save('pool'); }
      html = vPool(); after = () => poolStart(poolAnim.L != null ? poolAnim.L : 1);
    }
    else if (h.startsWith('drug-')) html = vDrug(h.slice(5));
    else html = ({ home: vHome, physiology: vPhys, pool: vPool, octet: () => DM.o3.page(), drugs: vDrugs, combo: vCombo, sim: vSim, review: vReview, evidence: vEvidence }[h] || vHome)();
    view.innerHTML = html;
    renderNav(h);
    if (after) after();
    document.title = '糖尿病機轉與用藥學習站';
    return h;
  }
  function rerender() { const y = window.scrollY; route(); window.scrollTo(0, y); }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); view.focus({ preventScroll: true }); });

  /* ---------- 事件 ---------- */
  $$('.mode button').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.mode); rerender(); }));
  view.addEventListener('click', e => {
    const t = e.target.closest('button, [data-organ], [data-flip], [data-m1o]');
    if (!t) return;
    const d = t.dataset;
    if (d.sf) {
      const fig = t.closest('[data-sfid]'); const id = fig.dataset.sfid; const n = DM.diagrams[id].steps.length;
      let st = DM.stepFigState[id] || 0;
      const redraw = () => { DM.stepFigState[id] = st; const cur = $(`[data-sfid="${id}"]`, view); if (cur) cur.outerHTML = DM.stepFig(id); };
      const stopSf = () => { clearInterval(DM.sfTimer); DM.sfPlaying = null; };
      if (d.sf === 'prev') { stopSf(); st = Math.max(0, st - 1); }
      else if (d.sf === 'next') { stopSf(); st = Math.min(n - 1, st + 1); }
      else if (d.sf === 'reset') { stopSf(); st = 0; }
      else if (d.sf === 'go') { stopSf(); st = +d.sfi; }
      else if (d.sf === 'play') {
        if (DM.sfPlaying === id) stopSf();
        else {
          stopSf(); if (st >= n - 1) st = 0; DM.sfPlaying = id;
          DM.sfTimer = setInterval(() => { if (!$(`[data-sfid="${id}"]`, view)) { stopSf(); return; } st = DM.stepFigState[id] || 0; if (st >= n - 1) { stopSf(); redraw(); return; } st++; redraw(); }, 2600);
        }
      }
      redraw(); return;
    }
    if (t.hasAttribute('data-chrev')) { const lv = t.closest('.lv'); lv.querySelector('.ans').hidden = false; t.hidden = true; return; }
    if (d.ch) {
      const lv = t.closest('.lv'), box = t.closest('[data-chain]'); const id = box.dataset.chain + '-' + lv.dataset.lv;
      if (d.ch === 'no') markWrong(id); else clearWrong(id);
      t.parentElement.innerHTML = `<span class="note">${d.ch === 'no' ? '已加入錯題回顧，字卡也會出現這一題。' : '很好！'}</span>`;
      const nx = box.querySelector(`.lv[data-lv="${+lv.dataset.lv + 1}"]`); if (nx) nx.hidden = false; else box.insertAdjacentHTML('beforeend', '<p class="okbox" style="margin-top:8px">這條推理鏈完成了。試著不看畫面，從第一題一路講到最後一題。</p>');
      return;
    }
    if (d.pmode) { poolMode = d.pmode; const side = $('#pool-side'); if (side) side.innerHTML = poolSide(); return; }
    if (d.ptask !== undefined) { poolTask = poolTask === +d.ptask ? null : +d.ptask; poolStep = null; const side = $('#pool-side'); if (side) side.innerHTML = poolSide(); return; }
    if (d.pstep !== undefined) { poolStep = +d.pstep; poolApply(poolTasks[poolTask].steps[poolStep][1]); refreshPool(true); if (matchMedia('(max-width:1180px)').matches) { const f = $('#pool-fig'); if (f) f.scrollIntoView({ behavior: DM.reduceMotion() ? 'auto' : 'smooth', block: 'start' }); } return; }
    if (d.psc) { poolStep = null; const sc = DM.poolScenarios.find(x => x.id === d.psc); S.pool = { sc: sc.id, meal: sc.meal, base: Object.assign({}, sc.p), drugs: [] }; save('pool'); $$('[data-pmeal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pmeal === (sc.meal ? '1' : '0'))); refreshPool(); return; }
    if (d.pmeal) { poolStep = null; poolState().meal = d.pmeal === '1'; save('pool'); $$('[data-pmeal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pmeal === d.pmeal)); refreshPool(); return; }
    if (d.pd) { poolStep = null; const st = poolState(); st.drugs = st.drugs.includes(d.pd) ? st.drugs.filter(x => x !== d.pd) : st.drugs.concat(d.pd); save('pool'); refreshPool(); return; }
    if (d.pa) {
      const a = poolAnim;
      if (d.pa === 'play') { if (a.playing) { stopPool(); poolDraw(); } else if (a.tr && a.i < a.tr.length - 1) { a.playing = true; let last = 0; const tick = ts => { if (!a.playing) return; if (ts - last > 33) { last = ts; a.i++; a.L = a.tr[Math.min(a.i, a.tr.length - 1)].L; poolDraw(); } if (a.i >= a.tr.length - 1) { a.playing = false; poolDraw(); return; } a.raf = requestAnimationFrame(tick); }; a.raf = requestAnimationFrame(tick); poolDraw(); } }
      else if (d.pa === 'step') { stopPool(); if (a.tr) { a.i = Math.min(a.tr.length - 1, a.i + 8); a.L = a.tr[a.i].L; } poolDraw(); }
      else if (d.pa === 'replay') { if (a.tr) poolStart(a.tr[0].L); }
      else if (d.pa === 'from1') poolStart(1);
      else if (d.pa === 'cleard') { poolState().drugs = []; save('pool'); refreshPool(); }
      else if (d.pa === 'resetp') { const st = poolState(); const sc = DM.poolScenarios.find(x => x.id === st.sc); st.base = Object.assign({}, sc ? sc.p : {}); save('pool'); refreshPool(); }
      return;
    }
    if (d.setmode) { setMode(d.setmode); rerender(); }
    else if (d.organ) {
      const h = (location.hash || '#home').slice(1);
      if (h === 'physiology') { const o = DM.m1.organs.find(x => x.id === m1Of(d.organ)); const tip = $('#m1-tip'); if (o && tip) tip.innerHTML = `<b style="color:${m1Col(o.id)}">${m1Name[o.id]}・${o.role}</b>：${esc(o.t)}`; }
      else location.hash = 'octet-' + d.organ;
    }
    else if (d.phys) { m1Stop(); physState = d.phys; m1Refresh('mode'); }
    else if (d.m1o) { m1Sel = m1Sel === d.m1o ? null : d.m1o; m1Refresh('org'); }
    else if (t.hasAttribute('data-m1auto')) m1Play();
    else if (d.homego) { const el = $('#' + d.homego); if (el) el.scrollIntoView({ behavior: DM.reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
    else if (d.m1go) { const el = $('#' + d.m1go); if (el) el.scrollIntoView({ behavior: DM.reduceMotion() ? 'auto' : 'smooth', block: 'start' }); }
    else if (d.oct) { location.hash = 'octet-' + d.oct; }
    else if (d.octstate) { octState = d.octstate; rerender(); }
    else if (d.after) { drugView = d.after; rerender(); }
    else if (d.octdrug) { octDrug = d.octdrug; rerender(); }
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
  function refreshPool(fromStart) {
    const side = $('#pool-side'); if (side) side.innerHTML = poolSide();
    const df = $('#pool-def'); if (df) df.innerHTML = poolDefects();
    const nw = $('#pool-now'); if (nw) nw.innerHTML = poolNow();
    poolStart(fromStart ? 1 : poolAnim.L);
  }
  view.addEventListener('toggle', e => { const l = e.target.dataset && e.target.dataset.lesson; if (l) { if (e.target.open) openLessons.add(l); else openLessons.delete(l); } }, true);
  function markWrongCard(id) { if (id.startsWith('oct-') || id.startsWith('ch-') || id.startsWith('m1-')) markWrong(id); }
  view.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-organ],[data-flip],g[data-m1o]')) { e.preventDefault(); e.target.click(); }
  });
  view.addEventListener('input', e => {
    if (e.target.matches('[data-pp]')) {
      const st = poolState(); st.base[e.target.dataset.pp] = +e.target.value; st.sc = 'custom'; save('pool');
      e.target.nextElementSibling.textContent = (+e.target.value).toFixed(2);
      $$('[data-psc]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      poolStep = null;
      clearTimeout(DM.ppT); DM.ppT = setTimeout(() => { poolStart(poolAnim.L); const df = $('#pool-def'); if (df) df.innerHTML = poolDefects(); const nw = $('#pool-now'); if (nw) nw.innerHTML = poolNow(); }, 120);
      return;
    }
    if (e.target.matches('[data-sim],[data-simmed]')) { S.sim = readSim(); save('sim'); $('#simres').innerHTML = simResult(S.sim); }
  });

  /* ---------- 搜尋 ---------- */
  const index = [];
  /* 搜尋用文字：只取資料裡的字串值，不露出 JSON 的鍵名與符號 */
  const flat = o => { const out = []; const walk = v => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(o); return out.join(' '); };
  DM.lessons.forEach(l => index.push({ t: l.title, s: 'Module 3 分子機轉概念課', h: '#learn-' + l.id, x: plain(l.oneLine + ' ' + flat(l.steps) + ' ' + flat(l.stages)) }));
  DM.metaphors.forEach(m => index.push({ t: m.m, s: '比喻系統', h: '#physiology', x: m.real + m.limit }));
  DM.confusables.forEach(c => index.push({ t: c.t, s: '易混淆比較', h: '#review', x: plain(flat(c)) }));
  DM.chains.forEach(c => index.push({ t: '推理鏈：' + c.title, s: '複習', h: '#learn-' + c.lesson, x: plain(flat(c.levels)) }));
  index.push({ t: '血糖動態水池模擬器', s: 'Module 2', h: '#pool', x: '水池 流入 流出 平衡 模擬 空腹 餐後 運動 類固醇 胰島素阻抗' });
  DM.octet.forEach(o => index.push({ t: o.title, s: 'Module 3 八重奏', h: '#octet-' + o.id, x: plain(flat(o)) }));
  DM.drugs.forEach(d => index.push({ t: d.name + '（' + d.zh + '）', s: 'Module 4 藥物', h: '#drug-' + d.id, x: plain(flat(d)) }));
  DM.studies.forEach(s => index.push({ t: s.name + '（' + s.year + '）', s: '臨床試驗', h: '#evidence', x: s.pop + s.finding + s.journal }));
  DM.guidelines.forEach(g => index.push({ t: g.name, s: '指引', h: '#evidence', x: g.org }));
  index.push({ t: '合併治療探索器', s: 'Module 5', h: '#combo', x: '合併 互補 重疊 combination' }, { t: '臨床決策模擬器', s: 'Module 6', h: '#sim', x: '病例 模擬 個人化 決策' }, { t: '測驗、字卡、錯題、書籤', s: '複習', h: '#review', x: 'quiz flashcard 錯題 書籤 進度' });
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

  /* ---------- 圖解工具列：隱藏標籤（主動回想）、暫停動畫、全螢幕、點選說明；全站減少動畫 ---------- */
  const motionBtn = $('#motion-btn');
  function applyMotion(on) {
    if (on) document.documentElement.dataset.motion = 'reduce'; else delete document.documentElement.dataset.motion;
    if (motionBtn) { motionBtn.setAttribute('aria-pressed', on); motionBtn.querySelector('span').textContent = on ? '動畫已減少' : '減少動畫'; }
  }
  applyMotion(localStorage.getItem('dm-motion') === '1');
  if (motionBtn) motionBtn.addEventListener('click', () => { const on = motionBtn.getAttribute('aria-pressed') !== 'true'; localStorage.setItem('dm-motion', on ? '1' : '0'); applyMotion(on); rerender(); });
  function enhanceFigs() {
    $$('.fig', view).forEach(fig => {
      if (fig.dataset.fb || !fig.querySelector('svg') || fig.closest('.figbar, .nofb')) return;
      if (!fig.querySelector('svg.art, svg.molfig, .stepfig svg') && !fig.closest('.stepfig')) return;
      fig.dataset.fb = '1';
      if (!fig.parentElement.classList.contains('figwrap')) { const w = document.createElement('div'); w.className = 'figwrap'; fig.parentNode.insertBefore(w, fig); w.appendChild(fig); }
      fig.insertAdjacentHTML('beforebegin', `<div class="figbar" role="toolbar" aria-label="圖解工具">
        <button type="button" class="fbb" data-fb="lab" aria-pressed="false" title="隱藏文字標籤，用來自我測驗">隱藏標籤</button>
        <button type="button" class="fbb" data-fb="pause" aria-pressed="false" title="暫停／繼續動畫">❚❚ 暫停動畫</button>
        <button type="button" class="fbb" data-fb="full" title="全螢幕檢視">⛶ 全螢幕</button></div>`);
      fig.insertAdjacentHTML('afterend', '<p class="figinfo" aria-live="polite" hidden></p>');
    });
  }
  new MutationObserver(() => { clearTimeout(DM.fbT); DM.fbT = setTimeout(enhanceFigs, 30); }).observe(view, { childList: true, subtree: true });
  view.addEventListener('click', e => {
    const b = e.target.closest('[data-fb]');
    if (b && b.classList.contains('fbb')) {
      const bar = b.closest('.figbar'); const fig = bar.nextElementSibling; if (!fig) return;
      const k = b.dataset.fb;
      if (k === 'lab') { const on = !fig.classList.contains('nolab'); fig.classList.toggle('nolab', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '顯示標籤' : '隱藏標籤'; }
      else if (k === 'pause') { const on = b.getAttribute('aria-pressed') !== 'true'; fig.classList.toggle('paused', on); fig.querySelectorAll('svg').forEach(sv => { try { on ? sv.pauseAnimations() : sv.unpauseAnimations(); } catch (_) {} }); b.setAttribute('aria-pressed', on); b.textContent = on ? '▶ 繼續動畫' : '❚❚ 暫停動畫'; }
      else if (k === 'full') { const tgt = fig.closest('.stepfig') || fig; if (document.fullscreenElement) document.exitFullscreen(); else if (tgt.requestFullscreen) tgt.requestFullscreen().catch(() => {}); }
      return;
    }
    const inf = e.target.closest('[data-info]');
    if (inf && inf.closest('.fig')) {
      const fig = inf.closest('.fig'); let out = fig.nextElementSibling;
      if (!out || !out.classList.contains('figinfo')) return;
      out.hidden = false; out.textContent = inf.getAttribute('data-info');
    }
  });

  DM.ui = { fmt, pick, esc, S, save, markWrong, clearWrong, starBtn, recallBox, doneBtn, atLeast, lessonBlock, layered, rerender: () => rerender() };
  setMode(S.mode);
  route();
  enhanceFigs();
}
