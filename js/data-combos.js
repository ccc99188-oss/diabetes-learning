/* Module 5：合併治療規則
   verdict：common 常用且有依據｜useful 機轉互補、可考慮｜caution 可用但需注意｜avoid 不建議
   原則：不依「涵蓋的機轉數量」評優劣；沒有合併療效證據時不預測實際療效。 */
window.DM = window.DM || {};

DM.verdicts = {
  common: { name: '常用、有證據', cls: 'v-common' },
  useful: { name: '機轉互補、可考慮', cls: 'v-useful' },
  caution: { name: '可用但需注意', cls: 'v-caution' },
  avoid: { name: '通常不建議', cls: 'v-avoid' }
};

DM.pairs = {
  'metformin+sglt2i': { v: 'common', t: '肝臟（HGP↓）＋腎臟（尿糖↑）作用部位不同、機轉互補；兩者單用都不增加低血糖。多數 SGLT2i 心腎結果試驗的受試者以 metformin 為背景治療，心腎效益在此背景下被證實。{P}[[empareg]][[dapackd]]', w: ['兩者都可能造成腸胃不適或容積不足的情況下需注意脫水', '都需定期追蹤 eGFR：metformin 依 eGFR 調整；SGLT2i 開始時 eGFR 短暫下降屬預期'] },
  'metformin+dpp4i': { v: 'common', t: '常見固定劑量複方。VERIFY：新診斷病人一開始就合併 vildagliptin＋metformin，比逐步加藥有更好的血糖持久性。{P}[[verify]] 此結果是血糖持久性，不是心血管或死亡終點。', w: ['低血糖風險低', '無心腎保護；有 ASCVD／HF／CKD 時應優先考慮有結果證據的藥物'] },
  'metformin+glp1ra': { v: 'common', t: '肝臟作用加上胰島、腸道、腦部作用，降 HbA1c 與體重效果明顯。GLP-1 RA 心血管試驗多數受試者有使用 metformin。{P}[[leader]][[sustain6]]', w: ['腸胃道副作用可能相加：GLP-1 RA 逐步調升劑量', '低血糖風險低'] },
  'metformin+tirzepatide': { v: 'common', t: 'SURPASS-2 即為 metformin 背景下比較 tirzepatide 與 semaglutide。{P}[[surpass2]]', w: ['腸胃道副作用可能相加'] },
  'metformin+tzd': { v: 'useful', t: '兩種胰島素增敏劑作用部位互補：metformin 以肝臟為主，pioglitazone 以肌肉、脂肪、肝臟為主；便宜、低血糖風險低。{D}', w: ['TZD 的體重增加、水腫、骨折不會因合併而消失', '有心衰竭或高心衰竭風險者避免 TZD'] },
  'metformin+su': { v: 'caution', t: '傳統常用、便宜（如 glimepiride／metformin 複方）。GRADE 中 glimepiride 的血糖持久性不如 glargine 或 liraglutide。{P}[[grade]]', w: ['低血糖與體重增加來自 SU', '老人與腎功能差者謹慎'] },
  'metformin+insulin': { v: 'common', t: '開始基礎胰島素時通常保留 metformin，可減少胰島素需要量與體重增加。{I}', w: ['低血糖來自胰島素', '仍需依 eGFR 調整 metformin'] },
  'sglt2i+glp1ra': { v: 'useful', t: '作用部位完全不同（腎臟 vs 胰島／腸／腦），血糖與體重效果相加；SUSTAIN 9、DURATION-8 證實額外降糖。{P}[[sustain9]][[duration8]] 心腎方面：兩類各自有結果證據；AMPLITUDE-O、FLOW 等試驗中合併使用 SGLT2i 的子群結果方向一致，但沒有專為合併設計的心腎結果試驗。{U}[[amplitude]][[flow]]', w: ['容積不足：腸胃道流失＋滲透利尿，尤其老人或併用利尿劑'] },
  'sglt2i+tirzepatide': { v: 'useful', t: '作用部位互補；合併時的心腎結果證據有限。{U}', w: ['容積不足：腸胃道流失＋滲透利尿'] },
  'sglt2i+dpp4i': { v: 'caution', t: '有固定劑量複方。機轉上 DPP-4i 可抵消 SGLT2i 引起的升糖素上升 {H}；但臨床試驗中合併的 HbA1c 降幅小於兩者相加（less than additive）。原文提到複方可減少生殖道感染，目前證據有限。{U}', w: ['心腎效益來自 SGLT2i，DPP-4i 不增加心腎保護'] },
  'sglt2i+tzd': { v: 'useful', t: '機轉互補；SGLT2i 的利尿作用理論上可減輕 TZD 水腫 {H}，但心衰竭病人仍應避免 TZD。', w: ['有心衰竭：不用 TZD'] },
  'sglt2i+insulin': { v: 'common', t: '可減少胰島素劑量與體重增加。{I}', w: ['開始 SGLT2i 時視血糖下調胰島素以免低血糖，但胰島素不可減太多——正常血糖酮酸中毒風險', '生病、禁食、手術前後依 sick day rules 暫停 SGLT2i'] },
  'sglt2i+su': { v: 'caution', t: '可用；SGLT2i 不增加低血糖，但會使 SU 的低血糖風險在血糖下降後顯現。', w: ['考慮降低 SU 劑量'] },
  'glp1ra+dpp4i': { v: 'avoid', t: '兩者走同一條路徑（GLP-1 受體）。GLP-1 RA 已提供遠高於生理的受體刺激，且本身抵抗 DPP-4 分解；再加 DPP-4i 預期額外效益很小，卻增加費用與藥物負擔。指引不建議合併；開始 GLP-1 RA 時應停用 DPP-4i。[[g:ada26-9]]', w: ['開始 GLP-1 RA 或 tirzepatide 時停用 DPP-4i'] },
  'tirzepatide+dpp4i': { v: 'avoid', t: '同為腸泌素路徑，重疊無互補。[[g:ada26-9]]', w: ['停用 DPP-4i'] },
  'glp1ra+tirzepatide': { v: 'avoid', t: '同受體重疊，不應合併。', w: ['二擇一'] },
  'glp1ra+insulin': { v: 'common', t: '基礎胰島素＋GLP-1 RA：降 HbA1c 效果好，且比加強胰島素（basal-bolus）有較少低血糖與體重增加；固定比例複方 iGlarLixi、IDegLira。{P}[[lixilano]] ADA 建議需要注射時多數情況先 GLP-1 RA，或在基礎胰島素之上加 GLP-1 RA。[[g:ada26-9]]', w: ['加上 GLP-1 RA 時可能需下調胰島素', 'Overbasalization 時優先加 GLP-1 RA 而不是繼續加基礎量'] },
  'tirzepatide+insulin': { v: 'common', t: 'SURPASS-5：glargine 背景下加 tirzepatide 明顯降低 HbA1c 與體重。{P}[[surpass5]]', w: ['開始時下調胰島素以免低血糖'] },
  'glp1ra+su': { v: 'caution', t: '可合併，但 SU 是低血糖主要來源。', w: ['開始 GLP-1 RA 時考慮降低或停用 SU'] },
  'tirzepatide+su': { v: 'caution', t: '可合併，但 SU 是低血糖主要來源。', w: ['開始 tirzepatide 時考慮降低或停用 SU'] },
  'dpp4i+su': { v: 'caution', t: '可合併；仿單提醒合併時低血糖增加，需降低 SU 劑量。', w: ['考慮降低 SU 劑量'] },
  'dpp4i+insulin': { v: 'caution', t: '可合併，額外降糖幅度有限；若可能，GLP-1 RA 是更強的腸泌素選項。', w: ['低血糖來自胰島素'] },
  'tzd+insulin': { v: 'caution', t: '可降低胰島素需要量，但水腫與心衰竭風險增加（仿單警語）。', w: ['監測水腫、體重快速增加、呼吸喘', '有心衰竭避免'] },
  'su+glinide': { v: 'avoid', t: '作用在同一個目標（SUR1），重疊而無互補，只增加低血糖風險。', w: ['二擇一'] },
  'su+insulin': { v: 'caution', t: '基礎胰島素＋SU 可行但低血糖增加；開始餐時胰島素時通常停用 SU。', w: ['嚴密監測低血糖'] },
  'glinide+insulin': { v: 'caution', t: '與餐時胰島素重疊；與基礎胰島素合併時低血糖增加。', w: ['使用餐時胰島素時停用 glinide'] },
  'agi+su': { v: 'caution', t: 'AGI 本身不低血糖，但合併 SU 發生低血糖時，蔗糖與澱粉分解被抑制。', w: ['低血糖處理必須用葡萄糖'] },
  'agi+insulin': { v: 'caution', t: 'AGI 本身不低血糖，但合併胰島素發生低血糖時，蔗糖與澱粉分解被抑制，必須給葡萄糖。', w: ['低血糖處理必須用葡萄糖'] },
  'agi+glinide': { v: 'caution', t: '兩者皆以餐後為主；低血糖時給葡萄糖。', w: ['低血糖處理必須用葡萄糖'] },
  'glp1ra+agi': { v: 'caution', t: '兩者皆有腸胃道副作用。', w: ['腸胃道副作用相加'] },
  'metformin+agi': { v: 'caution', t: '可合併，但腸胃道副作用（腹瀉、脹氣）可能相加。', w: ['腸胃道副作用相加'] },

  /* 以下 14 組 2026-12-11 由 Claude 依 PubMed 摘要新增，判定等級比照既有相近組合；使用者同日同意公開 */
  'metformin+glinide': { v: 'caution', t: 'Metformin 主要降空腹血糖，glinide 主要降餐後血糖，作用互補。隨機試驗中合併的 HbA1c 降幅大於任一單藥。{P}[[horton00]][[moses99]]', w: ['低血糖與體重增加來自 glinide', '隨餐服用，沒吃就不吃藥'] },
  'sglt2i+glinide': { v: 'caution', t: '作用部位不同（腎臟 vs β 細胞）。日本 52 週試驗中，glinide 加 empagliflozin 可降 HbA1c，低血糖比加在 SU 上少。[[araki15]]', w: ['低血糖來自 glinide，加上 SGLT2i 時考慮降低 glinide 劑量', '隨餐服用 glinide，沒吃就不吃藥'] },
  'sglt2i+agi': { v: 'useful', t: '都不靠胰島素作用：一個增加尿糖，一個延緩腸道吸收；單用都不增加低血糖。日本 52 週試驗中，AGI 加 empagliflozin 可降 HbA1c。[[araki15]]', w: ['AGI 引起腹瀉時，要留意 SGLT2i 的容積不足'] },
  'glp1ra+tzd': { v: 'useful', t: '作用互補（腸泌素 vs 胰島素增敏）。在 metformin＋TZD 上加 GLP-1 RA，HbA1c 比安慰劑多降約 1%。{P}[[lead4]][[award1]] LEAD-4 中加上 liraglutide 的病人體重下降，安慰劑組則增加。', w: ['有心衰竭或高心衰竭風險者避免 TZD', 'TZD 的水腫、骨折風險仍在'] },
  'glp1ra+glinide': { v: 'caution', t: '日本 52 週試驗納入以 glinide 為背景的病人，加 liraglutide 可降 HbA1c，低血糖少見（日本劑量 0.9 mg）。[[kaku16]]', w: ['低血糖來自 glinide，開始 GLP-1 RA 時考慮降低或停用', '食慾下降、進食不規律時，glinide 更容易造成低血糖'] },
  'tirzepatide+tzd': { v: 'useful', t: '作用互補（腸泌素 vs 胰島素增敏）。SURPASS J-combo 納入以 TZD 為背景的病人，但沒有安慰劑對照，合併的額外效果證據有限。{U}[[surpassjc]]', w: ['有心衰竭或高心衰竭風險者避免 TZD', 'TZD 的水腫、骨折風險仍在'] },
  'tirzepatide+glinide': { v: 'caution', t: 'SURPASS J-combo 納入以 glinide 為背景的病人，但沒有安慰劑對照。{U}[[surpassjc]]', w: ['低血糖來自 glinide，開始 tirzepatide 時考慮降低或停用', '食慾下降、進食不規律時，glinide 更容易造成低血糖'] },
  'tirzepatide+agi': { v: 'caution', t: '兩者都有腸胃道副作用。SURPASS J-combo 納入以 AGI 為背景的病人，但沒有安慰劑對照。{U}[[surpassjc]]', w: ['腸胃道副作用可能相加'] },
  'dpp4i+tzd': { v: 'useful', t: '作用互補（腸泌素 vs 胰島素增敏），有固定劑量複方。Pioglitazone 加 sitagliptin，HbA1c 比安慰劑多降 0.70%，低血糖沒有增加；alogliptin＋pioglitazone 起始合併優於任一單藥。{P}[[rosen06]][[rosen10]]', w: ['有心衰竭避免 TZD', 'Saxagliptin 在 SAVOR-TIMI 53 中心衰竭住院增加，心衰竭高風險者避免這個組合 [[savor]]'] },
  'dpp4i+glinide': { v: 'caution', t: '可合併。Sitagliptin 加 repaglinide 的 52 週研究（無對照組）HbA1c 下降 0.50%，低血糖 5%、無嚴重低血糖。[[kawamori16]]', w: ['低血糖來自 glinide', '隨餐服用，沒吃就不吃藥'] },
  'dpp4i+agi': { v: 'useful', t: '都以餐後血糖為主，但機轉不同。AGI（voglibose）加 alogliptin，HbA1c 比安慰劑多降約 1%，低血糖沒有增加。{P}[[seinoy11]] 加 linagliptin 的 52 週研究結果相近。[[inagaki13]]', w: ['腹脹、腹瀉來自 AGI', '沒有心腎保護'] },
  'tzd+su': { v: 'caution', t: '胰島素增敏＋促進分泌。SU 加 pioglitazone 30 mg，HbA1c 比安慰劑多降 1.3%。{P}[[kipnes01]]', w: ['兩者都會增加體重', '低血糖來自 SU，血糖下降後考慮降低 SU 劑量', '有心衰竭避免 TZD'] },
  'tzd+glinide': { v: 'caution', t: '胰島素增敏＋餐時促進分泌。Repaglinide＋pioglitazone 24 週 HbA1c −1.76%，優於任一單藥（開放標籤）。{P}[[jovanovic04]]', w: ['兩者都會增加體重', '低血糖來自 glinide', '有心衰竭避免 TZD'] },
  'tzd+agi': { v: 'caution', t: '機轉不同，但證據很少：只有 20 人、沒有對照組的日本研究，AGI 加 pioglitazone 後 HbA1c 7.8% → 7.1%。{U}[[seino03]]', w: ['有心衰竭避免 TZD', '腹脹、腹瀉來自 AGI'] }
};

DM.pairKey = (a, b) => {
  const o = DM.drugOrder;
  return o.indexOf(a) < o.indexOf(b) ? a + '+' + b : b + '+' + a;
};
DM.getPair = (a, b) => DM.pairs[DM.pairKey(a, b)] || DM.pairs[a + '+' + b] || DM.pairs[b + '+' + a] || null;

DM.comboPresets = [
  { name: 'Metformin + SGLT2i', ids: ['metformin', 'sglt2i'] },
  { name: 'Metformin + DPP-4i', ids: ['metformin', 'dpp4i'] },
  { name: 'Metformin + GLP-1 RA', ids: ['metformin', 'glp1ra'] },
  { name: 'SGLT2i + GLP-1 RA', ids: ['sglt2i', 'glp1ra'] },
  { name: 'Metformin + Pioglitazone', ids: ['metformin', 'tzd'] },
  { name: 'Basal insulin + GLP-1 RA', ids: ['insulin', 'glp1ra'] },
  { name: 'GLP-1 RA + DPP-4i（為何不建議）', ids: ['glp1ra', 'dpp4i'] }
];

/* 健保：依 DM.nhi（健保署第 5 節 5.1）整理成組合層級。k：no 不得併用／one 二擇一／cond 有條件／info 提醒 */
DM.comboNhi = sel => {
  const h = id => sel.includes(id), out = [], add = (k, t, c) => out.push({ k, t, c });
  if (h('glp1ra') && h('sglt2i')) add('no', 'GLP-1 RA 不得與 SGLT2i 併用。', '5.1.3');
  if (h('glp1ra') && h('dpp4i')) add('no', 'GLP-1 RA 不得與 DPP-4i 併用。', '5.1.3');
  if (h('sglt2i') && h('dpp4i')) add('one', 'SGLT2i 與 DPP-4i 及其複方宜二種擇一種使用。兩者的複方另有給付條件：已用過最大耐受劑量 metformin，且併用其中一個成分至少 6 個月，HbA1c 仍高於 7.5%；每日限 1 粒。', '5.1 第 2 點(2)、5.1.6–5.1.8');
  const step = ['sglt2i', 'dpp4i', 'tzd'].filter(h);
  if (step.length) add('cond', step.map(id => DM.drugById[id].abbr).join('、') + '：限用於已用過最大耐受劑量 metformin 仍控制不佳的第二型糖尿病。', '5.1 第 2 點(2)');
  if (h('glp1ra')) {
    add('cond', 'GLP-1 RA（liraglutide、dulaglutide、lixisenatide、semaglutide）：已用過最大耐受劑量 metformin 及／或 SU，且併用 SGLT2i、DPP-4i、兩者複方或胰島素其中一種滿 6 個月，HbA1c 仍高於 8.5%。曾發生重大心血管事件者，metformin 用到最大耐受劑量仍控制不佳，即可考慮使用 liraglutide、dulaglutide 或 semaglutide。', '5.1.3.2');
    if (h('insulin')) add('cond', 'GLP-1 RA 可與基礎胰島素併用（exenatide 除外）。Glargine＋lixisenatide 複方（Soliqua）的門檻是 HbA1c 高於 8.0%；先前用的若是胰島素，每日劑量須少於 60 單位。', '5.1.3.2、5.1.3.3');
  }
  if (h('tirzepatide')) add('info', 'Tirzepatide：5.1 節沒有給付條文，請查健保署現行公告。', '5.1');
  if (sel.filter(id => !['glp1ra', 'tirzepatide', 'insulin'].includes(id)).length >= 3) add('info', '使用三種口服降血糖藥仍控制不佳者，宜考慮給予胰島素治療。', '5.1 第 2 點(3)');
  return out;
};
/* 台中榮總有的固定劑量複方（來源同 DM.vghtc） */
DM.vghFdc = {
  'metformin+sglt2i': ['Jardiance Duo 恩美糖膜衣錠 12.5/850 mg（empagliflozin／metformin）', 'Xigduo XR 釋多糖持續藥效膜衣錠 10/1000 mg（dapagliflozin／metformin）'],
  'metformin+dpp4i': ['Janumet 捷糖穩膜衣錠 50/500 mg（sitagliptin／metformin）', 'Galvus Met 高糖優美膜衣錠 50/850 mg（vildagliptin／metformin）', 'Vildamet 複維醣膜衣錠 50/500 mg（vildagliptin／metformin）', 'Trajenta Duo 糖倍平膜衣錠 2.5/850 mg（linagliptin／metformin）'],
  'metformin+tzd': ['Actosmet 愛妥蜜膜衣錠 15/850 mg（pioglitazone／metformin）'],
  'metformin+su': ['Glucomet 克醣美錠 5/500 mg（glyburide／metformin）', 'Amamet 愛糖降膜衣錠 2/500 mg（glimepiride／metformin）', 'AmaryL M 美爾胰膜衣錠 2/500 mg（glimepiride／metformin）'],
  'sglt2i+dpp4i': ['Glyxambi 糖順平膜衣錠 25/5 mg（empagliflozin／linagliptin）', 'Qtern 控糖穩膜衣錠 5/10 mg（saxagliptin／dapagliflozin）'],
  'dpp4i+tzd': ['Oseni 歐欣尼膜衣錠 25/30 mg（alogliptin／pioglitazone）'],
  'glp1ra+insulin': ['Soliqua 爽胰達注射劑（insulin glargine 100 U＋lixisenatide 50 mcg/mL）']
};
