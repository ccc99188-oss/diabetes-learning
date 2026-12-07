/* Module 4：合併治療規則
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
  'sglt2i+glp1ra': { v: 'useful', t: '作用部位完全不同（腎臟 vs 胰島／腸／腦），血糖與體重效果相加；SUSTAIN 9、DURATION-8 證實額外降糖。{P}[[sustain9]][[duration8]] 心腎方面：兩類各自有結果證據；AMPLITUDE-O、FLOW 等試驗中合併使用 SGLT2i 的子群結果方向一致，但沒有專為合併設計的心腎結果試驗。{U}[[amplitude]][[flow]]', w: ['容積不足：腸胃道流失＋滲透利尿，尤其老人或併用利尿劑', '費用與給付條件（請查現行健保規定）'] },
  'sglt2i+tirzepatide': { v: 'useful', t: '作用部位互補；合併時的心腎結果證據有限。{U}', w: ['容積不足', '費用與給付條件'] },
  'sglt2i+dpp4i': { v: 'caution', t: '有固定劑量複方。機轉上 DPP-4i 可抵消 SGLT2i 引起的升糖素上升 {H}；但臨床試驗中合併的 HbA1c 降幅小於兩者相加（less than additive）。原文提到複方可減少生殖道感染，目前證據有限。{U}', w: ['台灣健保對兩成分分開開立的合併使用有限制，複方也有給付條件；規定會修訂，請查現行版本 [[g:nhi]]', '心腎效益來自 SGLT2i，DPP-4i 不增加心腎保護'] },
  'sglt2i+tzd': { v: 'useful', t: '機轉互補；SGLT2i 的利尿作用理論上可減輕 TZD 水腫 {H}，但心衰竭病人仍應避免 TZD。', w: ['有心衰竭：不用 TZD'] },
  'sglt2i+insulin': { v: 'common', t: '可減少胰島素劑量與體重增加。{I}', w: ['開始 SGLT2i 時視血糖下調胰島素以免低血糖，但胰島素不可減太多——正常血糖酮酸中毒風險', '生病、禁食、手術前後依 sick day rules 暫停 SGLT2i'] },
  'sglt2i+su': { v: 'caution', t: '可用；SGLT2i 不增加低血糖，但會使 SU 的低血糖風險在血糖下降後顯現。', w: ['考慮降低 SU 劑量'] },
  'glp1ra+dpp4i': { v: 'avoid', t: '兩者走同一條路徑（GLP-1 受體）。GLP-1 RA 已提供遠高於生理的受體刺激，且本身抵抗 DPP-4 分解；再加 DPP-4i 預期額外效益很小，卻增加費用與藥物負擔。指引不建議合併；開始 GLP-1 RA 時應停用 DPP-4i。[[g:ada26-9]]', w: ['開始 GLP-1 RA 或 tirzepatide 時停用 DPP-4i'] },
  'tirzepatide+dpp4i': { v: 'avoid', t: '同為腸泌素路徑，重疊無互補。[[g:ada26-9]]', w: ['停用 DPP-4i'] },
  'glp1ra+tirzepatide': { v: 'avoid', t: '同受體重疊，不應合併。', w: ['二擇一'] },
  'glp1ra+insulin': { v: 'common', t: '基礎胰島素＋GLP-1 RA：降 HbA1c 效果好，且比加強胰島素（basal-bolus）有較少低血糖與體重增加；固定比例複方 iGlarLixi、IDegLira。{P}[[lixilano]] ADA 建議需要注射時多數情況先 GLP-1 RA，或在基礎胰島素之上加 GLP-1 RA。[[g:ada26-9]]', w: ['加上 GLP-1 RA 時可能需下調胰島素', 'Overbasalization 時優先加 GLP-1 RA 而不是繼續加基礎量'] },
  'tirzepatide+insulin': { v: 'common', t: 'SURPASS-5：glargine 背景下加 tirzepatide 明顯降低 HbA1c 與體重。{P}[[surpass5]]', w: ['開始時下調胰島素以免低血糖'] },
  'glp1ra+su': { v: 'caution', t: '可合併，但 SU 是低血糖主要來源。', w: ['開始 GLP-1 RA 時考慮降低或停用 SU'] },
  'tirzepatide+su': { v: 'caution', t: '同上。', w: ['降低或停用 SU'] },
  'dpp4i+su': { v: 'caution', t: '可合併；仿單提醒合併時低血糖增加，需降低 SU 劑量。', w: ['考慮降低 SU 劑量'] },
  'dpp4i+insulin': { v: 'caution', t: '可合併，額外降糖幅度有限；若可能，GLP-1 RA 是更強的腸泌素選項。', w: ['低血糖來自胰島素'] },
  'tzd+insulin': { v: 'caution', t: '可降低胰島素需要量，但水腫與心衰竭風險增加（仿單警語）。', w: ['監測水腫、體重快速增加、呼吸喘', '有心衰竭避免'] },
  'su+glinide': { v: 'avoid', t: '作用在同一個目標（SUR1），重疊而無互補，只增加低血糖風險。', w: ['二擇一'] },
  'su+insulin': { v: 'caution', t: '基礎胰島素＋SU 可行但低血糖增加；開始餐時胰島素時通常停用 SU。', w: ['嚴密監測低血糖'] },
  'glinide+insulin': { v: 'caution', t: '與餐時胰島素重疊；與基礎胰島素合併時低血糖增加。', w: ['使用餐時胰島素時停用 glinide'] },
  'agi+su': { v: 'caution', t: 'AGI 本身不低血糖，但合併 SU 發生低血糖時，蔗糖與澱粉分解被抑制。', w: ['低血糖處理必須用葡萄糖'] },
  'agi+insulin': { v: 'caution', t: '同上：低血糖時必須給葡萄糖。', w: ['低血糖處理必須用葡萄糖'] },
  'agi+glinide': { v: 'caution', t: '兩者皆以餐後為主；低血糖時給葡萄糖。', w: ['低血糖處理必須用葡萄糖'] },
  'glp1ra+agi': { v: 'caution', t: '兩者皆有腸胃道副作用。', w: ['腸胃道副作用相加'] },
  'metformin+agi': { v: 'caution', t: '可合併，但腸胃道副作用（腹瀉、脹氣）可能相加。', w: ['腸胃道副作用相加'] }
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
