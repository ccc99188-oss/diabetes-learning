/* 文獻與指引資料庫
   每一筆 DOI 已於 2026-12-07 用 Crossref API 核對題名與年份。
   HR 等數值為主要終點的點估計，請以原文為準。 */
window.DM = window.DM || {};

DM.source = {
  title: '以清宮劇延禧攻略人物角色詮釋糖尿病用藥',
  authors: '蔡崇煌、陳幸吟、曾立年、黃素雲、林正介、周思源、杜思德',
  journal: '台灣醫界', year: 2022, vol: '65(3):167–174',
  url: 'https://www.tma.tw/ltk/111650306.pdf'
};

DM.guidelines = [
  { id: 'ada26-9', name: 'ADA Standards of Care in Diabetes—2026：9. Pharmacologic Approaches to Glycemic Treatment', year: 2026, org: 'ADA', url: 'https://doi.org/10.2337/dc26-S009' },
  { id: 'ada26-6', name: 'ADA Standards of Care in Diabetes—2026：6. Glycemic Goals, Hypoglycemia, and Hyperglycemic Crises', year: 2026, org: 'ADA', url: 'https://doi.org/10.2337/dc26-S006' },
  { id: 'ada26-10', name: 'ADA Standards of Care in Diabetes—2026：10. Cardiovascular Disease and Risk Management', year: 2026, org: 'ADA', url: 'https://doi.org/10.2337/dc26-S010' },
  { id: 'ada26-11', name: 'ADA Standards of Care in Diabetes—2026：11. Chronic Kidney Disease and Risk Management', year: 2026, org: 'ADA', url: 'https://doi.org/10.2337/dc26-S011' },
  { id: 'ada26-13', name: 'ADA Standards of Care in Diabetes—2026：13. Older Adults', year: 2026, org: 'ADA', url: 'https://doi.org/10.2337/dc26-S013' },
  { id: 'adaeasd22', name: 'Management of Hyperglycemia in Type 2 Diabetes, 2022. ADA/EASD Consensus Report', year: 2022, org: 'ADA/EASD', url: 'https://doi.org/10.2337/dci22-0034' },
  { id: 'kdigo22', name: 'KDIGO 2022 Clinical Practice Guideline for Diabetes Management in CKD', year: 2022, org: 'KDIGO', url: 'https://doi.org/10.1016/j.kint.2022.06.008' },
  { id: 'twda', name: '中華民國糖尿病學會：第二型糖尿病臨床照護指引（請至學會網站取得最新版）', year: null, org: '中華民國糖尿病學會', url: 'https://www.endo-dm.org.tw/' },
  { id: 'nhi', name: '衛福部中央健康保險署：藥品給付規定（第 5 節 激素及影響內分泌機轉藥物）——給付條件常修訂，請以現行公告為準', year: null, org: '健保署', url: 'https://www.nhi.gov.tw/' },
  { id: 'dailymed', name: 'FDA 核准仿單（DailyMed）', year: null, org: 'FDA/NLM', url: 'https://dailymed.nlm.nih.gov/dailymed/' },
  { id: 'tfda', name: '衛福部食品藥物管理署（TFDA）：西藥許可證與仿單查詢', year: null, org: 'TFDA', url: 'https://www.fda.gov.tw/' },
  { id: 'banting', name: 'DeFronzo RA. From the triumvirate to the ominous octet (Banting Lecture). Diabetes', year: 2009, org: '原始文獻', url: 'https://doi.org/10.2337/db09-9028' },
  { id: 'triumvirate', name: 'DeFronzo RA. The triumvirate: β-cell, muscle, liver (Lilly Lecture 1987). Diabetes', year: 1988, org: '原始文獻', url: 'https://doi.org/10.2337/diab.37.6.667' }
];

/* type: cvot 心血管結果；renal 腎臟；hf 心衰竭；glyc 血糖；obes 體重；strategy 策略 */
DM.studies = [
  // Metformin / SU / insulin
  { id: 'ukpds34', name: 'UKPDS 34', year: 1998, journal: 'Lancet', doi: '10.1016/S0140-6736(98)07037-8', drug: 'metformin', type: 'cvot', pop: '新診斷、過重的第二型糖尿病（metformin 組 342 人）', finding: '相較傳統治療，任何糖尿病相關終點 RR 0.68、全因死亡 RR 0.64。樣本小、開放標籤，屬早期證據。' },
  { id: 'ukpds33', name: 'UKPDS 33', year: 1998, journal: 'Lancet', doi: '10.1016/S0140-6736(98)07019-6', drug: 'su', type: 'glyc', pop: '新診斷第二型糖尿病', finding: 'SU 或胰島素強化控糖使微血管終點下降約 25%；大血管與死亡在試驗期內未顯著下降。' },
  { id: 'accord', name: 'ACCORD', year: 2008, journal: 'NEJM', doi: '10.1056/NEJMoa0802743', drug: null, type: 'strategy', pop: '高心血管風險的第二型糖尿病', finding: '目標 HbA1c <6.0% 的強化組全因死亡增加（HR 1.22）。說明「HbA1c 下降」不等於「死亡率下降」。' },
  { id: 'grade', name: 'GRADE（血糖結果）', year: 2022, journal: 'NEJM', doi: '10.1056/NEJMoa2200433', drug: null, type: 'glyc', pop: 'Metformin 治療中的第二型糖尿病，加上第二種藥', finding: 'Glargine 與 liraglutide 維持 HbA1c 達標的效果優於 glimepiride 與 sitagliptin，但差異不大。' },
  { id: 'grade2', name: 'GRADE（微血管與心血管結果）', year: 2022, journal: 'NEJM', doi: '10.1056/NEJMoa2200436', drug: null, type: 'cvot', pop: '同上', finding: '四組間微血管、大血管結果大致無差異；liraglutide 組任何心血管疾病略少（探索性）。' },
  { id: 'verify', name: 'VERIFY', year: 2019, journal: 'Lancet', doi: '10.1016/S0140-6736(19)32131-2', drug: 'dpp4i', type: 'strategy', pop: '新診斷、HbA1c 6.5–7.5% 的第二型糖尿病', finding: '一開始就合併 vildagliptin＋metformin，相較先單用 metformin，初次治療失敗風險 HR 0.51（5 年）。是血糖持久性的結果，不是心血管終點。' },
  { id: 'origin', name: 'ORIGIN', year: 2012, journal: 'NEJM', doi: '10.1056/NEJMoa1203858', drug: 'insulin', type: 'cvot', pop: '心血管高風險、糖尿病前期或早期糖尿病', finding: 'Insulin glargine 對心血管結果中性（HR 約 1.02），低血糖與體重增加較多。' },
  { id: 'devote', name: 'DEVOTE', year: 2017, journal: 'NEJM', doi: '10.1056/NEJMoa1615692', drug: 'insulin', type: 'cvot', pop: '心血管高風險第二型糖尿病', finding: 'Degludec 對 glargine U100 心血管不劣性；嚴重低血糖較少。' },
  { id: 'carolina', name: 'CAROLINA', year: 2019, journal: 'JAMA', doi: '10.1001/jama.2019.13772', drug: 'su', type: 'cvot', pop: '心血管風險上升的早期第二型糖尿病', finding: 'Linagliptin 與 glimepiride 心血管結果相當（HR 0.98）；glimepiride 低血糖明顯較多。' },
  // TZD
  { id: 'nissen07', name: 'Nissen & Wolski 統合分析', year: 2007, journal: 'NEJM', doi: '10.1056/NEJMoa072761', drug: 'tzd', type: 'cvot', pop: 'Rosiglitazone 試驗統合', finding: '心肌梗塞 OR 1.43。之後 FDA 曾限制 rosiglitazone 使用。' },
  { id: 'record', name: 'RECORD', year: 2009, journal: 'Lancet', doi: '10.1016/S0140-6736(09)60953-3', drug: 'tzd', type: 'cvot', pop: 'Rosiglitazone 合併口服藥', finding: '心血管死亡或住院不劣性，但心衰竭增加；FDA 於 2013 年後解除部分限制。' },
  { id: 'proactive', name: 'PROactive', year: 2005, journal: 'Lancet', doi: '10.1016/S0140-6736(05)67528-9', drug: 'tzd', type: 'cvot', pop: '已有大血管疾病的第二型糖尿病', finding: 'Pioglitazone 主要複合終點未達顯著（HR 0.90）；次要終點（死亡、MI、中風）HR 0.84；心衰竭增加。' },
  { id: 'iris', name: 'IRIS', year: 2016, journal: 'NEJM', doi: '10.1056/NEJMoa1506930', drug: 'tzd', type: 'cvot', pop: '近期缺血性中風／TIA，有胰島素阻抗、無糖尿病', finding: 'Pioglitazone 使中風或 MI HR 0.76；體重增加、水腫、骨折增加。族群不是糖尿病病人。' },
  { id: 'adopt', name: 'ADOPT', year: 2006, journal: 'NEJM', doi: '10.1056/NEJMoa066224', drug: 'tzd', type: 'glyc', pop: '新診斷第二型糖尿病單一藥物治療', finding: 'Rosiglitazone 單藥治療失敗的累積發生率低於 metformin、glyburide（血糖持久性），但體重增加、水腫、女性骨折較多。' },
  // DPP-4i
  { id: 'savor', name: 'SAVOR-TIMI 53', year: 2013, journal: 'NEJM', doi: '10.1056/NEJMoa1307684', drug: 'dpp4i', type: 'cvot', pop: '心血管高風險', finding: 'Saxagliptin MACE 中性（HR 1.00），但心衰竭住院增加（HR 1.27）。' },
  { id: 'examine', name: 'EXAMINE', year: 2013, journal: 'NEJM', doi: '10.1056/NEJMoa1305889', drug: 'dpp4i', type: 'cvot', pop: '近期急性冠心症', finding: 'Alogliptin MACE 不劣性（HR 0.96）。' },
  { id: 'tecos', name: 'TECOS', year: 2015, journal: 'NEJM', doi: '10.1056/NEJMoa1501352', drug: 'dpp4i', type: 'cvot', pop: '已有心血管疾病', finding: 'Sitagliptin 心血管結果中性（HR 0.98），心衰竭住院無增加。' },
  { id: 'carmelina', name: 'CARMELINA', year: 2019, journal: 'JAMA', doi: '10.1001/jama.2018.18269', drug: 'dpp4i', type: 'cvot', pop: '心血管與腎臟高風險', finding: 'Linagliptin 心血管（HR 1.02）與腎臟結果中性。' },
  // SGLT2i
  { id: 'empareg', name: 'EMPA-REG OUTCOME', year: 2015, journal: 'NEJM', doi: '10.1056/NEJMoa1504720', drug: 'sglt2i', type: 'cvot', pop: '已有心血管疾病', finding: 'Empagliflozin MACE HR 0.86；心血管死亡降低 38%，心衰竭住院降低 35%。' },
  { id: 'canvas', name: 'CANVAS Program', year: 2017, journal: 'NEJM', doi: '10.1056/NEJMoa1611925', drug: 'sglt2i', type: 'cvot', pop: '心血管高風險', finding: 'Canagliflozin MACE HR 0.86；截肢風險增加的訊號（後續研究未一致重現）。' },
  { id: 'declare', name: 'DECLARE-TIMI 58', year: 2019, journal: 'NEJM', doi: '10.1056/NEJMoa1812389', drug: 'sglt2i', type: 'cvot', pop: '多數為無心血管疾病的高風險者', finding: 'Dapagliflozin MACE 不劣性（HR 0.93，未降低）；心血管死亡或心衰竭住院 HR 0.83。' },
  { id: 'vertis', name: 'VERTIS CV', year: 2020, journal: 'NEJM', doi: '10.1056/NEJMoa2004967', drug: 'sglt2i', type: 'cvot', pop: '已有動脈粥狀硬化疾病', finding: 'Ertugliflozin MACE 不劣性（HR 0.97），未證實優越。提醒：同類藥的結果不一定相同。' },
  { id: 'credence', name: 'CREDENCE', year: 2019, journal: 'NEJM', doi: '10.1056/NEJMoa1811744', drug: 'sglt2i', type: 'renal', pop: '第二型糖尿病＋蛋白尿腎病（eGFR 30–<90，UACR >300）', finding: 'Canagliflozin 腎臟複合終點 HR 0.70；因明顯有效而提前終止。' },
  { id: 'dapackd', name: 'DAPA-CKD', year: 2020, journal: 'NEJM', doi: '10.1056/NEJMoa2024816', drug: 'sglt2i', type: 'renal', pop: 'CKD（eGFR 25–75，含約 1/3 非糖尿病）', finding: 'Dapagliflozin 主要腎臟／死亡複合終點 HR 0.61；糖尿病與非糖尿病一致。' },
  { id: 'empakidney', name: 'EMPA-KIDNEY', year: 2023, journal: 'NEJM', doi: '10.1056/NEJMoa2204233', drug: 'sglt2i', type: 'renal', pop: 'CKD（eGFR 20–<45，或 45–<90 且 UACR ≥200）', finding: 'Empagliflozin 腎病進展或心血管死亡 HR 0.72。' },
  { id: 'dapahf', name: 'DAPA-HF', year: 2019, journal: 'NEJM', doi: '10.1056/NEJMoa1911303', drug: 'sglt2i', type: 'hf', pop: 'HFrEF（EF ≤40%），有無糖尿病皆納入', finding: 'Dapagliflozin 心衰竭惡化或心血管死亡 HR 0.74。' },
  { id: 'emperorr', name: 'EMPEROR-Reduced', year: 2020, journal: 'NEJM', doi: '10.1056/NEJMoa2022190', drug: 'sglt2i', type: 'hf', pop: 'HFrEF（EF ≤40%）', finding: 'Empagliflozin 心血管死亡或心衰竭住院 HR 0.75。' },
  { id: 'emperorp', name: 'EMPEROR-Preserved', year: 2021, journal: 'NEJM', doi: '10.1056/NEJMoa2107038', drug: 'sglt2i', type: 'hf', pop: 'HFpEF（EF >40%）', finding: 'Empagliflozin 主要終點 HR 0.79，主要來自心衰竭住院下降。' },
  { id: 'deliver', name: 'DELIVER', year: 2022, journal: 'NEJM', doi: '10.1056/NEJMoa2206286', drug: 'sglt2i', type: 'hf', pop: 'HFmrEF／HFpEF（EF >40%）', finding: 'Dapagliflozin 心衰竭惡化或心血管死亡 HR 0.82。' },
  // GLP-1 RA
  { id: 'elixa', name: 'ELIXA', year: 2015, journal: 'NEJM', doi: '10.1056/NEJMoa1509225', drug: 'glp1ra', type: 'cvot', pop: '近期急性冠心症', finding: 'Lixisenatide（短效）心血管中性（HR 1.02）。' },
  { id: 'leader', name: 'LEADER', year: 2016, journal: 'NEJM', doi: '10.1056/NEJMoa1603827', drug: 'glp1ra', type: 'cvot', pop: '心血管高風險', finding: 'Liraglutide MACE HR 0.87；心血管死亡下降。' },
  { id: 'sustain6', name: 'SUSTAIN-6', year: 2016, journal: 'NEJM', doi: '10.1056/NEJMoa1607141', drug: 'glp1ra', type: 'cvot', pop: '心血管高風險', finding: '皮下 semaglutide MACE HR 0.74（主要是非致死性中風下降）；視網膜病變併發症增加的訊號。' },
  { id: 'exscel', name: 'EXSCEL', year: 2017, journal: 'NEJM', doi: '10.1056/NEJMoa1612917', drug: 'glp1ra', type: 'cvot', pop: '有或無心血管疾病', finding: 'Exenatide 每週一次 MACE HR 0.91，未達優越性。' },
  { id: 'harmony', name: 'Harmony Outcomes', year: 2018, journal: 'Lancet', doi: '10.1016/S0140-6736(18)32261-X', drug: 'glp1ra', type: 'cvot', pop: '已有心血管疾病', finding: 'Albiglutide MACE HR 0.78（此藥已下市）。' },
  { id: 'rewind', name: 'REWIND', year: 2019, journal: 'Lancet', doi: '10.1016/S0140-6736(19)31149-3', drug: 'glp1ra', type: 'cvot', pop: '約 69% 無已知心血管疾病', finding: 'Dulaglutide MACE HR 0.88，族群以初級預防為主。' },
  { id: 'pioneer6', name: 'PIONEER 6', year: 2019, journal: 'NEJM', doi: '10.1056/NEJMoa1901118', drug: 'glp1ra', type: 'cvot', pop: '心血管高風險', finding: '口服 semaglutide MACE 不劣性（HR 0.79，未達優越）。' },
  { id: 'amplitude', name: 'AMPLITUDE-O', year: 2021, journal: 'NEJM', doi: '10.1056/NEJMoa2108269', drug: 'glp1ra', type: 'cvot', pop: '心血管疾病或 CKD', finding: 'Efpeglenatide MACE HR 0.73；約 15% 受試者同時使用 SGLT2i，子群結果方向一致。' },
  { id: 'soul', name: 'SOUL', year: 2025, journal: 'NEJM', doi: '10.1056/NEJMoa2501006', drug: 'glp1ra', type: 'cvot', pop: '心血管疾病及／或 CKD 的高風險第二型糖尿病', finding: '口服 semaglutide MACE HR 約 0.86。' },
  { id: 'flow', name: 'FLOW', year: 2024, journal: 'NEJM', doi: '10.1056/NEJMoa2403347', drug: 'glp1ra', type: 'renal', pop: '第二型糖尿病＋CKD', finding: '皮下 semaglutide 1 mg 主要腎臟複合終點 HR 0.76；也降低 MACE 與全因死亡。' },
  { id: 'select', name: 'SELECT', year: 2023, journal: 'NEJM', doi: '10.1056/NEJMoa2307563', drug: 'glp1ra', type: 'cvot', pop: '已有心血管疾病、肥胖、無糖尿病', finding: 'Semaglutide 2.4 mg MACE HR 0.80。族群不是糖尿病病人，外推需謹慎。' },
  { id: 'step1', name: 'STEP 1', year: 2021, journal: 'NEJM', doi: '10.1056/NEJMoa2032183', drug: 'glp1ra', type: 'obes', pop: '過重或肥胖、無糖尿病', finding: 'Semaglutide 2.4 mg 68 週體重平均下降約 14.9%（安慰劑約 2.4%）。' },
  { id: 'sustain9', name: 'SUSTAIN 9', year: 2019, journal: 'Lancet Diabetes Endocrinol', doi: '10.1016/S2213-8587(19)30066-X', drug: 'combo', type: 'glyc', pop: '已用 SGLT2i 的第二型糖尿病', finding: '加上 semaglutide 比安慰劑額外降低 HbA1c 與體重。' },
  { id: 'duration8', name: 'DURATION-8', year: 2016, journal: 'Lancet Diabetes Endocrinol', doi: '10.1016/S2213-8587(16)30267-4', drug: 'combo', type: 'glyc', pop: 'Metformin 控制不佳', finding: 'Exenatide 每週一次＋dapagliflozin 合併，HbA1c 降幅大於任一單藥。' },
  { id: 'lixilano', name: 'LixiLan-O', year: 2016, journal: 'Diabetes Care', doi: '10.2337/dc16-0917', drug: 'combo', type: 'glyc', pop: '口服藥控制不佳', finding: 'Glargine＋lixisenatide 固定比例複方（iGlarLixi）降 HbA1c 優於單用 glargine 或 lixisenatide，且未增加體重。' },
  // Tirzepatide
  { id: 'surpass1', name: 'SURPASS-1', year: 2021, journal: 'Lancet', doi: '10.1016/S0140-6736(21)01324-6', drug: 'tirzepatide', type: 'glyc', pop: '只靠飲食運動的第二型糖尿病', finding: 'Tirzepatide 單藥 40 週 HbA1c 降約 1.9–2.1%，體重降 7–9.5 kg。' },
  { id: 'surpass2', name: 'SURPASS-2', year: 2021, journal: 'NEJM', doi: '10.1056/NEJMoa2107519', drug: 'tirzepatide', type: 'glyc', pop: 'Metformin 治療中', finding: 'Tirzepatide 各劑量 HbA1c 降幅（約 2.0–2.3%）優於 semaglutide 1 mg（約 1.9%）。' },
  { id: 'surpass5', name: 'SURPASS-5', year: 2022, journal: 'JAMA', doi: '10.1001/jama.2022.0078', drug: 'combo', type: 'glyc', pop: '已用 glargine（±metformin）', finding: '加上 tirzepatide 明顯降低 HbA1c 與體重。' },
  { id: 'surmount1', name: 'SURMOUNT-1', year: 2022, journal: 'NEJM', doi: '10.1056/NEJMoa2206038', drug: 'tirzepatide', type: 'obes', pop: '肥胖、無糖尿病', finding: '72 週體重平均下降約 15–21%（依劑量）。' },
  { id: 'surpasscvot', name: 'SURPASS-CVOT', year: 2025, journal: 'NEJM', doi: '10.1056/NEJMoa2505928', drug: 'tirzepatide', type: 'cvot', pop: '已有動脈粥狀硬化疾病的第二型糖尿病', finding: '以 dulaglutide 為對照，tirzepatide MACE 達不劣性（HR 約 0.92）。對照組是有心血管效益的藥，不是安慰劑。' },
  // AGI
  { id: 'stopniddm', name: 'STOP-NIDDM', year: 2002, journal: 'Lancet', doi: '10.1016/S0140-6736(02)08905-5', drug: 'agi', type: 'glyc', pop: '葡萄糖耐受不良（糖尿病前期）', finding: 'Acarbose 使進展為糖尿病的風險下降約 25%；因腸胃副作用停藥率高。' },
  { id: 'ace', name: 'ACE', year: 2017, journal: 'Lancet Diabetes Endocrinol', doi: '10.1016/S2213-8587(17)30309-1', drug: 'agi', type: 'cvot', pop: '中國冠心病＋葡萄糖耐受不良', finding: 'Acarbose MACE 中性（HR 0.98）；新發生糖尿病減少（HR 0.82）。' },
  // 合併治療（2026-12-11 新增，依 PubMed 摘要核對）
  { id: 'moses99', name: 'Moses 1999', year: 1999, journal: 'Diabetes Care', doi: '10.2337/diacare.22.1.119', drug: 'combo', type: 'glyc', pop: 'Metformin 控制不佳的第二型糖尿病（83 人）', finding: 'Metformin 加上 repaglinide：HbA1c 8.3% → 6.9%，優於任一單藥；體重增加約 3 kg。' },
  { id: 'horton00', name: 'Horton 2000', year: 2000, journal: 'Diabetes Care', doi: '10.2337/diacare.23.11.1660', drug: 'combo', type: 'glyc', pop: '飲食控制不佳的第二型糖尿病（701 人）', finding: '24 週 HbA1c：nateglinide −0.5%、metformin −0.8%、兩者合併 −1.4%（安慰劑 +0.5%）。' },
  { id: 'kipnes01', name: 'Kipnes 2001', year: 2001, journal: 'Am J Med', doi: '10.1016/s0002-9343(01)00713-6', drug: 'combo', type: 'glyc', pop: 'SU 控制不佳的第二型糖尿病（560 人）', finding: 'SU 加上 pioglitazone 30 mg，16 週 HbA1c 比安慰劑多降 1.3%。' },
  { id: 'jovanovic04', name: 'Jovanovic 2004', year: 2004, journal: 'Diabetes Res Clin Pract', doi: '10.1016/j.diabres.2003.09.004', drug: 'combo', type: 'glyc', pop: '口服單藥失敗的第二型糖尿病（246 人，開放標籤）', finding: 'Repaglinide＋pioglitazone 24 週 HbA1c −1.76%，優於任一單藥；輕度低血糖 5%。' },
  { id: 'seino03', name: 'Seino H 2003', year: 2003, journal: 'Curr Med Res Opin', doi: '10.1185/030079903125002423', drug: 'combo', type: 'glyc', pop: 'AGI（或 AGI＋SU）控制不佳的日本病人（20 人，無對照組）', finding: '加上 pioglitazone 30 mg，16 週 HbA1c 7.8% → 7.1%；有水腫、低血糖等輕度不良反應。' },
  { id: 'rosen06', name: 'Rosenstock 2006', year: 2006, journal: 'Clin Ther', doi: '10.1016/j.clinthera.2006.10.007', drug: 'combo', type: 'glyc', pop: 'Pioglitazone 控制不佳的第二型糖尿病（353 人）', finding: '加上 sitagliptin，24 週 HbA1c 比安慰劑多降 0.70%；低血糖沒有增加。' },
  { id: 'rosen10', name: 'Rosenstock 2010', year: 2010, journal: 'Diabetes Care', doi: '10.2337/dc10-0159', drug: 'combo', type: 'glyc', pop: '未用過藥的第二型糖尿病（655 人）', finding: 'Alogliptin 25 mg＋pioglitazone 30 mg，26 週 HbA1c −1.7%；單用分別為 −1.0%、−1.2%。' },
  { id: 'lead4', name: 'LEAD-4', year: 2009, journal: 'Diabetes Care', doi: '10.2337/dc08-2124', drug: 'combo', type: 'glyc', pop: 'Metformin＋rosiglitazone 背景治療（533 人）', finding: '加上 liraglutide：HbA1c −1.5%（安慰劑 −0.5%），體重下降 1–2 kg（安慰劑增加 0.6 kg）。' },
  { id: 'award1', name: 'AWARD-1', year: 2014, journal: 'Diabetes Care', doi: '10.2337/dc13-2760', drug: 'combo', type: 'glyc', pop: 'Metformin＋pioglitazone 背景治療', finding: '加上 dulaglutide 1.5 mg，26 週 HbA1c −1.51%（安慰劑 −0.46%）；沒有嚴重低血糖。' },
  { id: 'seinoy11', name: 'Seino Y 2011', year: 2011, journal: 'Curr Med Res Opin', doi: '10.1185/03007995.2011.614936', drug: 'combo', type: 'glyc', pop: 'Voglibose 控制不佳的日本病人', finding: '加上 alogliptin 25 mg，12 週 HbA1c −0.93%（安慰劑 +0.06%）；低血糖沒有增加。' },
  { id: 'inagaki13', name: 'Inagaki 2013', year: 2013, journal: 'Diabetes Obes Metab', doi: '10.1111/dom.12110', drug: 'combo', type: 'glyc', pop: '日本病人，單一口服藥加 linagliptin（618 人，52 週，開放標籤）', finding: '各背景藥物組 HbA1c 下降 0.7–0.9%；除了 SU 組，低血糖少見。' },
  { id: 'kawamori16', name: 'Kawamori 2016', year: 2016, journal: 'J Diabetes Investig', doi: '10.1111/jdi.12384', drug: 'combo', type: 'glyc', pop: 'Sitagliptin 控制不佳的日本病人（100 人，無對照組，52 週）', finding: '加上 repaglinide，HbA1c −0.50%；低血糖 5%，無嚴重低血糖。' },
  { id: 'araki15', name: 'Araki 2015', year: 2015, journal: 'Diabetes Obes Metab', doi: '10.1111/dom.12464', drug: 'combo', type: 'glyc', pop: '日本病人，單一口服藥加 empagliflozin（52 週）', finding: '各背景藥物組 HbA1c 下降 0.77–1.00%；低血糖在 SU 組 4.4–6.6%，其他背景藥物 0–2.9%。' },
  { id: 'kaku16', name: 'Kaku 2016', year: 2016, journal: 'J Diabetes Investig', doi: '10.1111/jdi.12367', drug: 'combo', type: 'glyc', pop: '日本病人，單一口服藥（glinide、metformin、AGI 或 TZD）加 liraglutide 0.9 mg（52 週，開放標籤）', finding: 'HbA1c 比再加一種口服藥多降 0.27%；低血糖少見。' },
  { id: 'surpassjc', name: 'SURPASS J-combo', year: 2022, journal: 'Lancet Diabetes Endocrinol', doi: '10.1016/S2213-8587(22)00187-5', drug: 'combo', type: 'glyc', pop: '日本病人，單一口服藥（SU、metformin、AGI、TZD、glinide 或 SGLT2i）加 tirzepatide（443 人，52 週，開放標籤）', finding: '主要評估安全性；常見噁心、便秘、腹瀉。各劑量組都是 tirzepatide，沒有安慰劑對照。' },
  // Finerenone（非降血糖藥，CKD 常見合併）
  { id: 'fidelio', name: 'FIDELIO-DKD', year: 2020, journal: 'NEJM', doi: '10.1056/NEJMoa2025845', drug: 'other', type: 'renal', pop: '第二型糖尿病＋CKD，已用最大耐受 RAS 阻斷', finding: 'Finerenone 腎臟複合終點 HR 0.82。非降血糖藥。' },
  { id: 'figaro', name: 'FIGARO-DKD', year: 2021, journal: 'NEJM', doi: '10.1056/NEJMoa2110956', drug: 'other', type: 'cvot', pop: '同上，較早期 CKD', finding: 'Finerenone 心血管複合終點 HR 0.87，主要來自心衰竭住院下降。' }
];

DM.studyById = {};
DM.studies.forEach(s => { DM.studyById[s.id] = s; });
DM.guideById = {};
DM.guidelines.forEach(g => { DM.guideById[g.id] = g; });

/* 生理學與病理生理綜論（2026-12-07 以 Crossref 核對 DOI、題名、年份）：用 [[id]] 引用，列在「指引與文獻」的生理學區 */
DM.reviews = [
  { id: 'wasserman09', name: 'Wasserman 2009', year: 2009, journal: 'Am J Physiol Endocrinol Metab', doi: '10.1152/ajpendo.90563.2008', finding: 'Four grams of glucose：血液中只有約 4 g 葡萄糖，靠流入與流出持續交換維持濃度。' },
  { id: 'gerich10', name: 'Gerich 2010', year: 2010, journal: 'Diabet Med', doi: '10.1111/j.1464-5491.2009.02894.x', finding: '腎臟在葡萄糖恆定中的角色：糖質新生、利用、過濾與再吸收；糖尿病時腎臟產糖與再吸收都增加。' },
  { id: 'rizza10', name: 'Rizza 2010', year: 2010, journal: 'Diabetes', doi: '10.2337/db10-1032', finding: '第二型糖尿病空腹與餐後高血糖的成因：內源性葡萄糖生成抑制不足、胰島素分泌與作用缺陷。' },
  { id: 'petersen18', name: 'Petersen & Shulman 2018', year: 2018, journal: 'Physiol Rev', doi: '10.1152/physrev.00063.2017', finding: '胰島素作用與胰島素阻抗機轉：肝臟、肌肉、脂肪組織的訊息傳遞與脂質中間產物。' },
  { id: 'richter13', name: 'Richter & Hargreaves 2013', year: 2013, journal: 'Physiol Rev', doi: '10.1152/physrev.00038.2012', finding: '運動、GLUT4 與骨骼肌葡萄糖攝取：肌肉收縮可不依賴胰島素使 GLUT4 移位。' },
  { id: 'rorsman18', name: 'Rorsman & Ashcroft 2018', year: 2018, journal: 'Physiol Rev', doi: '10.1152/physrev.00008.2017', finding: 'β 細胞電生理與胰島素分泌：葡萄糖代謝 → K-ATP 關閉 → 去極化 → Ca²⁺ → 胞吐。' },
  { id: 'gromada18', name: 'Gromada 2018', year: 2018, journal: 'Nat Rev Endocrinol', doi: '10.1038/s41574-018-0097-y', finding: '糖尿病中的 α 細胞：升糖素分泌調控與高升糖素血症。' },
  { id: 'unger12', name: 'Unger & Cherrington 2012', year: 2012, journal: 'J Clin Invest', doi: '10.1172/JCI60016', finding: '以升糖素為中心重新理解糖尿病（觀點文章，屬理論架構）。' },
  { id: 'nauck18', name: 'Nauck & Meier 2018', year: 2018, journal: 'Diabetes Obes Metab', doi: '10.1111/dom.13129', finding: '腸泌素在健康與疾病中的角色：腸泌素效應、第二型糖尿病中 GIP 作用減弱。' },
  { id: 'holst07', name: 'Holst 2007', year: 2007, journal: 'Physiol Rev', doi: '10.1152/physrev.00034.2006', finding: 'GLP-1 生理：分泌、DPP-4 快速降解、對胰島素、升糖素、胃排空與食慾的作用。' },
  { id: 'rena17', name: 'Rena 2017', year: 2017, journal: 'Diabetologia', doi: '10.1007/s00125-017-4342-z', finding: 'Metformin 作用機轉：主要降低肝臟葡萄糖生成，分子機轉仍有多種假說；腸道作用也受重視。' },
  { id: 'merovci14', name: 'Merovci 2014', year: 2014, journal: 'J Clin Invest', doi: '10.1172/JCI70704', finding: 'Dapagliflozin 降低血糖後改善肌肉胰島素敏感度，但內源性葡萄糖生成與升糖素代償性上升。' },
  { id: 'ferrannini14', name: 'Ferrannini 2014', year: 2014, journal: 'J Clin Invest', doi: '10.1172/JCI72227', finding: 'Empagliflozin 的代謝反應：尿糖增加、內源性葡萄糖生成上升、能量來源轉向脂肪。' },
  { id: 'mergenthaler13', name: 'Mergenthaler 2013', year: 2013, journal: 'Trends Neurosci', doi: '10.1016/j.tins.2013.07.001', finding: '大腦的葡萄糖使用：主要經 GLUT1／GLUT3，不依賴胰島素。' },
  { id: 'hwang14', name: 'Hwang & Weiss 2014', year: 2014, journal: 'Diabetes Metab Res Rev', doi: '10.1002/dmrr.2486', finding: '類固醇誘發糖尿病：肝臟糖質新生增加、周邊胰島素阻抗、β 細胞分泌受抑制；臨床處理原則。' }
];
DM.reviews.forEach(s => { DM.studyById[s.id] = s; });
