/* Module 6：個人化臨床決策模擬器（教學用規則引擎）
   依 ADA Standards of Care 2026（第 6、9、10、11、13 節）與 KDIGO 2022 的原則整理；
   只產生「教學性分析」，不產生劑量與正式處方。 */
window.DM = window.DM || {};

DM.simDefaults = { age: 58, a1c: 8.4, fpg: 165, ppg: 230, bmi: 29.5, egfr: 72, uacr: 45, ascvd: true, hf: 'none', ckd: false, hypo: 'low', frail: false, steroid: false, catabolic: false, cost: 'normal', inject: 'ok', meds: ['metformin'] };

DM.simPresets = [
  { name: '冠心病＋肥胖', note: '58 歲，2 年前心肌梗塞', p: { age: 58, a1c: 8.4, fpg: 165, ppg: 230, bmi: 29.5, egfr: 72, uacr: 45, ascvd: true, hf: 'none', ckd: false, hypo: 'low', frail: false, steroid: false, catabolic: false, cost: 'normal', inject: 'ok', meds: ['metformin'] } },
  { name: '高齡、衰弱、CKD', note: '82 歲獨居，偶有頭暈', p: { age: 82, a1c: 7.8, fpg: 140, ppg: 210, bmi: 21.5, egfr: 35, uacr: 120, ascvd: false, hf: 'none', ckd: true, hypo: 'high', frail: true, steroid: false, catabolic: false, cost: 'normal', inject: 'avoid', meds: ['metformin', 'su'] } },
  { name: '新診斷、血糖極高', note: '45 歲，三個月瘦 6 公斤、口渴多尿', p: { age: 45, a1c: 11.6, fpg: 320, ppg: 410, bmi: 24.0, egfr: 98, uacr: 10, ascvd: false, hf: 'none', ckd: false, hypo: 'low', frail: false, steroid: false, catabolic: true, cost: 'normal', inject: 'ok', meds: [] } },
  { name: '心衰竭（HFrEF）', note: '68 歲，EF 32%', p: { age: 68, a1c: 7.1, fpg: 128, ppg: 180, bmi: 27.0, egfr: 55, uacr: 20, ascvd: true, hf: 'hfref', ckd: true, hypo: 'low', frail: false, steroid: false, catabolic: false, cost: 'normal', inject: 'ok', meds: ['metformin', 'dpp4i', 'tzd'] } },
  { name: '類固醇高血糖', note: '每天早上口服 prednisolone', p: { age: 63, a1c: 7.6, fpg: 112, ppg: 290, bmi: 25.5, egfr: 80, uacr: 15, ascvd: false, hf: 'none', ckd: false, hypo: 'low', frail: false, steroid: true, catabolic: false, cost: 'normal', inject: 'ok', meds: ['metformin'] } },
  { name: '經濟負擔重', note: '52 歲，自費能力有限', p: { age: 52, a1c: 8.9, fpg: 190, ppg: 250, bmi: 26.0, egfr: 88, uacr: 12, ascvd: false, hf: 'none', ckd: false, hypo: 'low', frail: false, steroid: false, catabolic: false, cost: 'high', inject: 'avoid', meds: ['metformin'] } }
];

DM.simulate = function (p) {
  const out = { problems: [], danger: [], priority: [], alt: [], avoid: [], monitor: [], refs: new Set(['g:ada26-9']) };
  const has = id => p.meds.includes(id);
  const ckd = p.ckd || p.egfr < 60 || p.uacr >= 30;
  const old = p.age >= 65;
  const fragile = p.frail || p.hypo === 'high' || p.age >= 80;
  const obese = p.bmi >= 27;
  const over = p.bmi >= 24;
  const hf = p.hf !== 'none';

  // 個人化目標
  let target = 7.0, why = '多數非懷孕成人';
  if (fragile && old) { target = 8.0; why = '高齡且衰弱或低血糖風險高（放寬目標，避免低血糖）'; out.refs.add('g:ada26-13'); }
  else if (old) { target = 7.5; why = '65 歲以上、功能良好者可在 7.0–7.5% 之間個人化'; out.refs.add('g:ada26-13'); }
  out.target = { v: target, why };
  const gap = +(p.a1c - target).toFixed(1);

  // 1. 最重要的臨床問題
  const severe = p.catabolic || p.a1c >= 10 || p.fpg >= 300 || p.ppg >= 300;
  if (severe) out.problems.push('顯著高血糖' + (p.catabolic ? '合併分解代謝症狀（體重減輕、多尿多喝）' : '') + '：可能有明顯胰島素缺乏與葡萄糖毒性。');
  if (hf) out.problems.push(`心衰竭（${p.hf === 'hfref' ? 'HFrEF' : 'HFmrEF／HFpEF'}）：治療目標是減少心衰竭住院與心血管死亡，與 HbA1c 無關。`);
  if (ckd) out.problems.push(`慢性腎臟病（eGFR ${p.egfr}、UACR ${p.uacr} mg/g）：腎臟保護是獨立的治療目標。`);
  if (p.ascvd) out.problems.push('已有動脈粥狀硬化心血管疾病（ASCVD）：降低主要心血管事件。');
  if (obese) out.problems.push(`肥胖（BMI ${p.bmi}，台灣成人 BMI ≥27 為肥胖）：體重是主要治療目標之一。`);
  else if (over) out.problems.push(`過重（BMI ${p.bmi}）。`);
  if (fragile) out.problems.push('低血糖與衰弱風險：安全性優先於嚴格控糖。');
  if (p.steroid) out.problems.push('類固醇相關高血糖：高峰常在下午到傍晚，空腹血糖可能低估問題。');
  if (gap > 0) out.problems.push(`HbA1c ${p.a1c}% 高於個人化目標 <${target.toFixed(1)}%（差 ${gap}%）。`);
  else out.problems.push(`HbA1c ${p.a1c}% 已在個人化目標 <${target.toFixed(1)}% 內；藥物選擇仍應考慮心腎保護與安全性。`);
  const ppgDom = p.ppg - p.fpg >= 90 && p.fpg < 140;
  const fpgDom = p.fpg >= 150 && p.ppg - p.fpg < 70;
  if (ppgDom) out.problems.push('型態以餐後高血糖為主（空腹接近目標、餐後明顯上升）。');
  if (fpgDom) out.problems.push('型態以空腹高血糖為主（反映肝臟葡萄糖產生增加）。');

  // 2. 需要優先排除的危險狀況
  if (severe) out.danger.push('高血糖危象：評估意識、脫水、酮體（血或尿）、陰離子間隙、血清滲透壓，排除 DKA／HHS。[[g:ada26-6]]');
  if ((p.catabolic && p.bmi < 25) || (p.age < 40 && severe)) out.danger.push('第一型糖尿病或 LADA 的可能：體型不胖、體重快速下降、年輕——考慮自體抗體（如 GAD）與 C-peptide。');
  if (p.catabolic && p.age >= 50) out.danger.push('50 歲以上新發或突然惡化的糖尿病合併體重減輕：需考慮胰臟疾病等繼發原因。');
  if (p.egfr < 30 && has('metformin')) out.danger.push(`eGFR ${p.egfr} <30 仍在使用 metformin：禁忌，應停用。`);
  if (fragile && (has('su') || has('insulin') || has('glinide'))) out.danger.push('高低血糖風險者正在使用 SU／glinide／胰島素：詢問低血糖事件（含夜間、無自覺），考慮減量或改藥（deintensification）。[[g:ada26-13]]');
  if (hf && has('tzd')) out.danger.push('心衰竭病人正在使用 TZD：會加重鈉水滯留與心衰竭，應停用。');
  if (p.egfr < 15) out.danger.push('eGFR <15：腎衰竭，多數口服藥受限，需與腎臟科共同照護。');
  if (!out.danger.length) out.danger.push('依目前輸入，沒有需要立即處理的危險訊號；仍應確認症狀、急性疾病與低血糖史。');

  // 3. 優先考量的藥物類別
  const pri = (drug, why, refs) => { out.priority.push({ drug, why }); (refs || []).forEach(r => out.refs.add(r)); };
  if (severe) pri('insulin', '有分解代謝症狀或 HbA1c ≥10%／血糖 ≥300 mg/dL 時，應考慮胰島素（通常先基礎胰島素），快速解除葡萄糖毒性；穩定後可重新評估簡化。{P}', ['g:ada26-9']);
  if (hf) pri('sglt2i', '心衰竭（不論 EF）降低心衰竭住院或心血管死亡，與 HbA1c 和 metformin 無關。{P}[[dapahf]][[emperorr]][[emperorp]][[deliver]]', ['dapahf', 'emperorr']);
  if (ckd && p.egfr >= 20) {
    if (!hf) pri('sglt2i', `CKD 且 eGFR ${p.egfr} ≥20：降低腎病進展與心血管事件，eGFR 低時降糖弱但腎保護仍在。{P}[[credence]][[dapackd]][[empakidney]]`, ['g:kdigo22', 'g:ada26-11']);
    if (!(p.frail && p.bmi < 23)) pri('glp1ra', '第二型糖尿病合併 CKD：semaglutide 在 FLOW 降低腎臟複合終點；需要額外降糖或體重控制時優先。{P}[[flow]]', ['g:ada26-11']);
    else out.alt.push('CKD 合併衰弱、體重偏低：semaglutide 有腎臟結果證據（FLOW），但食慾與體重下降可能不利營養狀態，需個別權衡。{U}[[flow]]');
  }
  if (p.ascvd && !out.priority.some(x => x.drug === 'glp1ra')) pri('glp1ra', '已有 ASCVD：選擇已證實降低 MACE 的藥物（liraglutide、semaglutide、dulaglutide）。同類不同藥結果不一致。{P}[[leader]][[sustain6]][[rewind]]', ['g:ada26-10']);
  if (p.ascvd && !out.priority.some(x => x.drug === 'sglt2i')) pri('sglt2i', '已有 ASCVD：empagliflozin、canagliflozin 降低 MACE；也降低心衰竭住院。{P}[[empareg]][[canvas]]', ['g:ada26-10']);
  if (obese && !out.priority.some(x => x.drug === 'glp1ra')) pri('glp1ra', '肥胖：GLP-1 RA 減重效果明確，降糖效力高。{P}[[step1]]', []);
  if (obese) pri('tirzepatide', '肥胖且需大幅降 HbA1c 與體重時，GIP/GLP-1 RA 效果最強之一；有 ASCVD 時，已證實降 MACE 的 GLP-1 RA 證據較直接。{P}[[surpass2]][[surpasscvot]]', []);
  if (!out.priority.length || (gap > 0 && !severe)) {
    if (p.egfr >= 45 && !has('metformin')) pri('metformin', '沒有禁忌時，便宜、有效、不增重、不低血糖，是常用的血糖控制背景藥。{P}[[ukpds34]]', []);
    if (fragile && !out.priority.length) pri('dpp4i', '高齡、低血糖風險高時，DPP-4i 低血糖少、耐受性好；linagliptin 在腎功能下降時不需調整劑量。{P}[[carmelina]]', []);
  }
  // 沒有強制性共病、但血糖未達標：依血糖型態、費用與安全性提供教學選項
  if (!out.priority.some(x => x.drug) && gap > 0 && !severe) {
    if (p.steroid) pri('insulin', '類固醇造成明顯的下午到傍晚高血糖時，常以早上中效胰島素（NPH）配合類固醇作用時間；口服藥對類固醇高血糖的證據有限。{U}', []);
    if (p.cost === 'high') {
      if (!hf) pri('tzd', '學名藥便宜、降糖效力高、低血糖少；需注意體重、水腫與骨折。{P}[[adopt]]', []);
      if (!fragile) pri('su', '學名藥便宜、效力高；選低血糖較少的 gliclazide 或 glimepiride，並做低血糖衛教。{P}[[carolina]]', []);
    } else if (!p.steroid) {
      pri('sglt2i', '加上作用部位不同（腎臟）、不增加低血糖與體重的藥物；同時具心腎保護。{P}[[empareg]]', []);
      if (ppgDom || p.inject === 'ok') pri('glp1ra', '降糖效力高並減重；需要較大幅降 HbA1c 時優先於 DPP-4i。{P}[[grade]]', []);
      else pri('dpp4i', '口服、耐受性佳、低血糖少；降糖效力中等。{P}[[tecos]]', []);
    }
  }
  if (gap >= 1.5 && !severe) out.priority.push({ drug: null, why: `HbA1c 高於目標 ≥1.5%：多數病人單一藥物不足，可考慮一開始就合併兩種作用互補的藥物。{P}[[verify]]` });

  // 4. 替代選擇
  const alt = (t) => out.alt.push(t);
  if (p.inject === 'avoid') alt('偏好不打針：口服 semaglutide（PIONEER 6、SOUL）、SGLT2i、DPP-4i、metformin、pioglitazone。[[soul]]');
  if (p.cost === 'high') alt('經濟負擔重：metformin、pioglitazone（無心衰竭）、gliclazide／glimepiride（注意低血糖）多為學名藥；SGLT2i、GLP-1 RA 的健保給付條件需查現行規定。[[g:nhi]]');
  if (ppgDom) alt('餐後高血糖為主：GLP-1 RA（短效型偏餐後）、DPP-4i、α-glucosidase inhibitor、glinide 或餐時胰島素。');
  if (fpgDom) alt('空腹高血糖為主：metformin、pioglitazone、SGLT2i、基礎胰島素（壓低肝臟葡萄糖產生）。');
  if (!hf && !fragile) alt('明顯胰島素阻抗或 MASLD：pioglitazone（低劑量可減少水腫與增重）。[[iris]]');
  if (p.steroid) alt('類固醇高血糖：早上中效胰島素（NPH）配合早上類固醇的作用時間，或加強下午餐後的控制；類固醇減量時同步下調。輕度者可用口服藥處理餐後高血糖。{U}');
  if (has('insulin') && p.a1c > target) alt('已用基礎胰島素仍未達標：優先加 GLP-1 RA 或固定比例複方，而不是一直加基礎量（避免 overbasalization）。[[lixilano]]');
  if (ckd && p.uacr >= 30 && p.egfr >= 25) alt('白蛋白尿持續 ≥30 mg/g、已用最大耐受 ACEi/ARB、鉀正常：可考慮 finerenone（非降血糖藥）。[[fidelio]][[figaro]]');
  if (!out.alt.length) alt('依共病、費用與病人偏好，從作用互補、低血糖風險低的藥物中選擇。');

  // 5. 應避免或謹慎
  const av = t => out.avoid.push(t);
  if (p.egfr < 30) av('Metformin：eGFR <30 禁用。');
  else if (p.egfr < 45) av('Metformin：eGFR 30–45 不建議新開始；已在使用者減量並追蹤。');
  if (p.egfr < 20) av('SGLT2i：eGFR <20 不建議新開始（降糖作用很小）；已在使用者可依 KDIGO 持續至透析。[[g:kdigo22]]');
  if (hf) av('TZD：心衰竭避免；saxagliptin、alogliptin 有心衰竭相關警語。[[savor]]');
  if (fragile) av('SU（尤其 glyburide）與複雜胰島素方案：低血糖風險高；若必須使用胰島素，選擇簡單的基礎胰島素方案。');
  if (fragile || p.age >= 75) av('SGLT2i：注意容積不足與姿勢性低血壓（老人、併用利尿劑），並教導 sick day rules。');
  if (p.frail && (obese || out.priority.some(x => x.drug === 'glp1ra' || x.drug === 'tirzepatide'))) av('衰弱或肌少症使用 GLP-1 RA／tirzepatide：食慾與體重下降可能包含瘦體組織流失，需評估營養、蛋白質攝取與阻力運動；長期影響證據不足。{U}');
  if (has('dpp4i') && out.priority.some(x => x.drug === 'glp1ra' || x.drug === 'tirzepatide')) av('目前使用 DPP-4i：若開始 GLP-1 RA 或 tirzepatide，應停用 DPP-4i（作用重疊）。');
  if (has('su') && out.priority.some(x => x.drug === 'insulin' || x.drug === 'glp1ra' || x.drug === 'tirzepatide')) av('目前使用 SU：加上胰島素或 GLP-1 類藥物時，考慮減量或停用以免低血糖。');
  if (has('glp1ra') && has('dpp4i')) av('目前同時使用 GLP-1 RA 與 DPP-4i：不建議合併，停用 DPP-4i。');
  if (has('su') && has('glinide')) av('SU 與 glinide 同時使用：作用重疊，二擇一。');
  if (!out.avoid.length) av('依目前輸入，沒有特別需要避免的藥物類別；仍需核對過敏史、懷孕計畫、MTC／MEN2 病史（GLP-1 類）等。');

  // 6. 監測重點
  const mo = t => out.monitor.push(t);
  mo('HbA1c：未達標或調整治療時每 3 個月一次；穩定達標可每 6 個月。[[g:ada26-6]]');
  mo('eGFR 與 UACR：至少每年；CKD 依分期增加頻率。[[g:ada26-11]]');
  const willUse = new Set(p.meds.concat(out.priority.map(x => x.drug).filter(Boolean)));
  if (willUse.has('metformin')) mo('Metformin：腸胃道耐受、長期使用檢查維生素 B12，依 eGFR 調整。');
  if (willUse.has('sglt2i')) mo('SGLT2i：生殖器衛生、容積狀態；開始後 eGFR 短暫下降屬預期；手術前停藥 3–4 天、急性疾病時暫停。');
  if (willUse.has('glp1ra') || willUse.has('tirzepatide')) mo('GLP-1 類：逐步調升劑量、腸胃道症狀、體重與營養狀態；已有視網膜病變者在血糖快速下降時追蹤眼底。');
  if (willUse.has('insulin') || willUse.has('su') || willUse.has('glinide')) mo('低血糖：自我血糖監測或 CGM；教導 15–15 法則與低血糖辨識；評估無自覺低血糖。');
  if (willUse.has('tzd')) mo('TZD：體重、水腫、心衰竭症狀、骨折風險。');
  if (p.steroid) mo('類固醇：監測下午與晚餐前後血糖；類固醇減量時同步調整藥物，避免夜間與隔天清晨低血糖。');
  mo('心血管風險因子：血壓、血脂（statin）、戒菸；足部、眼睛、牙齒與疫苗等共同照護項目。[[g:ada26-10]]');
  return out;
};
