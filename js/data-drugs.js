/* Module 4：藥物資料（統一 14 項學習架構）
   cover：對八重奏的作用 { 缺陷id: [強度 2 主要／1 次要, 證據類型, 說明] }
   fix：流向圖中「用藥後」向正常值恢復的比例（示意） */
window.DM = window.DM || {};

DM.efficacyScale = { 1: '中等偏低', 2: '中等', 3: '高', 4: '非常高', 5: '最高（可調整劑量）' };

DM.drugs = [
  {
    id: 'metformin', name: 'Metformin', zh: '雙胍類（Biguanide）', abbr: 'MET', examples: 'Metformin IR／XR',
    organs: ['liver', 'gut'],
    target: { S: '確切分子標的仍未完全確定', C: '主流假說：抑制粒線體 complex I 或 mitochondrial glycerophosphate dehydrogenase（mGPD）→ 改變肝細胞能量與氧化還原狀態；AMPK 活化是部分但非必要的路徑。腸道作用：增加腸道葡萄糖利用、GLP-1 分泌、改變膽酸與菌相。{H}' },
    mech: { L: '主要讓肝臟少放一點糖。', S: '降低肝臟糖質新生（HGP）是主要降糖機轉 {D}；對肌肉胰島素敏感度的改善較小 {I}。不刺激胰島素分泌。', C: '高濃度 metformin 集中在門靜脈與腸壁；腸道作用可能解釋 XR 劑型與 delayed-release 劑型的療效。{H} 單用不造成低血糖，因為不增加胰島素分泌。' },
    cover: { liver: [2, 'D', '降低 HGP'], gut: [1, 'H', '腸道葡萄糖利用、GLP-1 分泌增加（機轉研究）'], muscle: [1, 'I', '降低葡萄糖毒性後的輕度改善'] },
    glucose: { L: '主要降空腹血糖。', S: '以空腹血糖下降為主，餐後亦有改善。' },
    a1c: 3, a1cText: '高（ADA 分級）；臨床試驗中單藥約 1–1.5%，依基準 HbA1c 而異',
    weight: { v: -1, t: '中性至輕度下降' },
    hypo: { v: 0, t: '單用低（不刺激胰島素分泌）' },
    cardio: { L: '可能對心血管有幫助，但證據比新藥少。', S: 'UKPDS 34 在過重病人觀察到死亡下降，但樣本小、開放標籤。{U}[[ukpds34]]', C: '沒有現代大型安慰劑對照心血管結果試驗；多數 SGLT2i／GLP-1 RA 心血管試驗的受試者以 metformin 為背景治療。心衰竭與 CKD 本身沒有直接保護證據。' },
    ae: { common: ['腸胃道：腹瀉、噁心、腹脹、金屬味（約 20–30%，從小劑量開始、隨餐、用 XR 可減少）', '長期使用：維生素 B12 缺乏（可能加重周邊神經病變）'], serious: ['乳酸中毒：罕見，多發生在腎衰竭、組織缺氧、敗血症、休克、嚴重肝病或大量飲酒時'] },
    contra: ['eGFR <30：禁用', 'eGFR 30–45：不建議開始使用；已在使用者評估減量', '使用含碘顯影劑：依 eGFR 與檢查型態，檢查前後暫停並追蹤腎功能（依仿單）', '急性缺氧、休克、敗血症、嚴重肝病、酗酒時停用'],
    suited: { L: '大多數第二型糖尿病病人的基礎藥。', S: '多數第二型糖尿病的初始治療選項之一：便宜、有效、不增重、不低血糖。', C: '有 ASCVD、HF、CKD 的病人，SGLT2i／GLP-1 RA 的使用應獨立於 metformin 與 HbA1c；metformin 仍常作為血糖控制的背景藥。[[g:ada26-9]]' },
    studies: ['ukpds34', 'verify', 'grade'],
    mnemo: '「肝門少放糖」：Metformin 主要讓肝臟少放糖；記住 3 件事——腸胃道、B12、腎功能。',
    fix: { hgp: 0.6, mus: 0.2 }
  },
  {
    id: 'glp1ra', name: 'GLP-1 受體促效劑', zh: 'GLP-1 receptor agonist（GLP-1 RA）', abbr: 'GLP1', examples: 'Liraglutide、dulaglutide、semaglutide（皮下／口服）、lixisenatide、exenatide',
    organs: ['beta', 'alpha', 'gut', 'brain', 'liver'],
    target: { S: 'GLP-1 受體（GLP-1R，G 蛋白偶聯受體）', C: 'GLP-1R → Gs → cAMP → PKA／Epac2；在 β 細胞放大葡萄糖刺激的胰島素分泌。藥物經結構修飾抵抗 DPP-4 分解並延長半衰期（白蛋白結合、Fc 融合等）。' },
    mech: { L: '模仿腸道的「飽了、糖要來了」信號：讓胰臟在血糖高時多做胰島素、少放升糖素，胃排空變慢，比較不餓。', S: '葡萄糖依賴性促進胰島素分泌、抑制升糖素 {D}；延緩胃排空（短效型較明顯）{D}；作用於下視丘與後腦降低食慾 {D}；體重下降後胰島素敏感度改善 {I}。', C: '肝臟 HGP 下降主要是胰島素↑升糖素↓的結果 {I}。心血管效益的機轉仍不清楚：抗動脈粥狀硬化、抗發炎、降血壓、體重與血脂改善等皆為假說 {H}；心血管結果本身則由試驗證實 {P}。' },
    cover: { beta: [2, 'D', '葡萄糖依賴性胰島素分泌'], alpha: [2, 'D', '抑制升糖素（葡萄糖依賴性）'], gut: [2, 'D', '以藥理濃度取代減弱的腸泌素效應；延緩胃排空'], brain: [2, 'D', '降低食慾、增加飽足感'], liver: [1, 'I', '經荷爾蒙改變降低 HGP'], muscle: [1, 'I', '體重下降後胰島素敏感度改善'] },
    glucose: { L: '空腹和飯後血糖都會下降。', S: '空腹與餐後皆降；短效型（lixisenatide、exenatide BID）以餐後為主，長效型以空腹為主。' },
    a1c: 4, a1cText: '高至非常高（semaglutide 屬非常高；ADA 分級）',
    weight: { v: -2, t: '明顯下降（依藥物與劑量）' },
    hypo: { v: 0, t: '單用低；與 SU 或胰島素合併時上升' },
    cardio: { L: '部分藥物已證實能減少心臟病發作或中風。', S: 'Liraglutide、semaglutide、dulaglutide 降低 MACE；semaglutide 在 CKD 降低腎臟事件（FLOW）。{P}[[leader]][[sustain6]][[rewind]][[flow]]', C: '同類並不一致：lixisenatide（ELIXA）、exenatide（EXSCEL）未證實優越 [[elixa]][[exscel]]，不可把單一藥物結果外推全類。腎臟效益除 FLOW 外，多來自次要終點。SELECT 族群為無糖尿病者。[[select]][[soul]]' },
    ae: { common: ['噁心、嘔吐、腹瀉、便秘（劑量相關，逐步調升可減少）', '食慾下降'], serious: ['膽囊疾病（膽結石）', '急性胰臟炎（因果關係不明確；有胰臟炎病史謹慎）', '快速改善血糖時糖尿病視網膜病變惡化的訊號（SUSTAIN-6）', '胃排空延遲：麻醉／內視鏡前吸入性風險，術前停藥建議各學會意見不一 {U}'] },
    contra: ['本人或家族有甲狀腺髓質癌（MTC）或 MEN2：禁用（囓齒類 C 細胞腫瘤的發現，人體風險不確定 {U}）', '嚴重胃輕癱', '懷孕時不使用', '與 DPP-4i 合併：不建議'],
    suited: { L: '有心臟病、腎臟病，或需要減重的病人。', S: '已有 ASCVD 或高風險、需要減重、想避免低血糖、需要加強治療但想延後胰島素者。', C: '有 ASCVD 選擇已證實心血管效益者；第二型糖尿病合併 CKD 可考慮 semaglutide（FLOW）。需要注射時，ADA 建議先 GLP-1 RA 再考慮胰島素。[[g:ada26-9]]' },
    studies: ['leader', 'sustain6', 'rewind', 'pioneer6', 'soul', 'flow', 'elixa', 'exscel', 'amplitude', 'select', 'step1'],
    mnemo: '「看糖給胰島素、壓升糖素、胃慢、腦飽」——GLP-1 的四個動作；副作用記「吐、膽、胰、眼」。',
    fix: { ins: 0.7, ins2: 0.6, gcg: 0.7, inc: 0.9, inc2: 0.9, hgp: 0.4, meal: { mul: 0.85 } }
  },
  {
    id: 'tirzepatide', name: 'Tirzepatide（GIP／GLP-1 雙重促效劑）', zh: 'Dual GIP/GLP-1 receptor agonist', abbr: 'GIP/GLP1', examples: 'Tirzepatide（每週一次皮下注射）',
    organs: ['beta', 'alpha', 'gut', 'brain', 'liver', 'fat'],
    target: { S: 'GIP 受體與 GLP-1 受體', C: '單一胜肽同時作用於 GIPR 與 GLP-1R，對 GIPR 的親和力較高，對 GLP-1R 呈偏向性訊號（偏 cAMP、較少 β-arrestin 募集）。GIP 成分如何加成療效仍有爭議，甚至有研究提出 GIPR 拮抗也能減重。{U}' },
    mech: { L: '同時模仿兩種腸道信號，降血糖和減重效果比單一信號強。', S: '具 GLP-1 RA 的所有作用 {D}，加上 GIP 受體促效：胰島素分泌、脂肪組織的脂質處理 {H}。', C: 'Clamp 研究顯示胰島素敏感度改善，部分與體重無關 {H}。降 HbA1c 與體重的幅度在 SURPASS-2 中優於 semaglutide 1 mg {P}[[surpass2]]。' },
    cover: { beta: [2, 'D', 'GIP＋GLP-1 葡萄糖依賴性胰島素分泌'], alpha: [2, 'D', '整體降低升糖素'], gut: [2, 'D', '取代腸泌素效應'], brain: [2, 'D', '降低食慾'], liver: [1, 'I', 'HGP 與肝脂肪下降'], fat: [1, 'H', '脂肪組織 GIPR 作用（機轉研究）'], muscle: [1, 'I', '胰島素敏感度改善'] },
    glucose: { S: '空腹與餐後皆明顯下降。' },
    a1c: 4, a1cText: '非常高（ADA 分級）；SURPASS 試驗約 2.0–2.4%',
    weight: { v: -2, t: '非常明顯下降（SURMOUNT-1 約 15–21%，非糖尿病族群）' },
    hypo: { v: 0, t: '單用低；與 SU 或胰島素合併時需減少後者劑量' },
    cardio: { L: '心血管研究顯示和另一種有效的針劑一樣好。', S: 'SURPASS-CVOT：以 dulaglutide 為對照，MACE 不劣性。{P}[[surpasscvot]]', C: '對照組本身有心血管效益，因此不劣性的意義與「對安慰劑優越」不同；專門的腎臟結果試驗仍在進行或發表中，應查閱最新資料。{U}' },
    ae: { common: ['噁心、腹瀉、嘔吐、便秘（逐步調升劑量）', '食慾下降'], serious: ['膽囊疾病、胰臟炎（同 GLP-1 RA 類別警語）', '可能影響口服避孕藥吸收（調升劑量期間）'] },
    contra: ['MTC 或 MEN2 病史：禁用', '懷孕不使用', '不與 GLP-1 RA 或 DPP-4i 合併（作用重疊）'],
    suited: { S: '需要大幅降 HbA1c 與體重的病人。', C: 'ADA 將 GIP/GLP-1 RA 列為減重與血糖效果「非常高」的選項；有 ASCVD 時，已證實降低 MACE 的 GLP-1 RA 證據較直接。台灣給付條件請查現行規定。[[g:ada26-9]][[g:nhi]]' },
    studies: ['surpass1', 'surpass2', 'surpass5', 'surmount1', 'surpasscvot'],
    mnemo: '「雙鑰匙」：GIP＋GLP-1 兩把鑰匙，降 A1c 和體重都是目前最強的一級。',
    fix: { ins: 0.8, ins2: 0.7, gcg: 0.7, inc: 1, inc2: 1, hgp: 0.5, ffa1: 0.3, ffa2: 0.3, mus: 0.3, meal: { mul: 0.85 } }
  },
  {
    id: 'tzd', name: 'Thiazolidinedione（TZD）', zh: '胰島素增敏劑', abbr: 'TZD', examples: 'Pioglitazone（台灣主要使用）；rosiglitazone',
    organs: ['muscle', 'fat', 'liver'],
    target: { S: '核受體 PPAR-γ（peroxisome proliferator-activated receptor-γ）', C: 'PPAR-γ 與 RXR 形成異二聚體調控基因轉錄：脂肪細胞分化、脂肪酸攝取與儲存（皮下）、adiponectin ↑；作用需數週才完全出現。Pioglitazone 也有部分 PPAR-α 活性（三酸甘油酯↓）。' },
    mech: { L: '讓身體對胰島素比較「敏感」，脂肪乖乖存在皮下，不跑到肝臟和肌肉。', S: '改善肌肉、肝臟、脂肪的胰島素敏感度 {D}；抑制脂肪分解、降低 FFA {D}；把異位脂肪重新分配到皮下 {D}。', C: 'β 細胞功能的保存：ADOPT 顯示單藥治療的血糖持久性較好 [[adopt]]，可能與降低脂毒性有關 {H}；但「β 細胞質量保存」在人體未被證實 {U}。腎臟遠端小管鈉滯留（ENaC）→ 水腫。' },
    cover: { muscle: [2, 'D', '肌肉胰島素敏感度↑'], fat: [2, 'D', '抑制脂肪分解、脂肪重分配'], liver: [2, 'D', '肝臟胰島素敏感度↑、肝脂肪↓'], beta: [1, 'H', '降低脂毒性，可能保存 β 細胞功能'] },
    glucose: { S: '空腹與餐後皆降；起效慢（數週）。' },
    a1c: 3, a1cText: '高（ADA 分級）；約 1.0–1.5%',
    weight: { v: 1, t: '增加（脂肪重分配與水分滯留）' },
    hypo: { v: 0, t: '單用低' },
    cardio: { L: '可能減少中風，但會讓心衰竭惡化。', S: 'PROactive 主要終點未達顯著，次要終點下降；IRIS（非糖尿病、有胰島素阻抗的中風病人）降低中風或 MI。{P}[[proactive]][[iris]]', C: '心衰竭風險增加是類別效應。Rosiglitazone 的心肌梗塞爭議（Nissen 2007）與 RECORD 結果顯示同類藥物不能直接外推。[[nissen07]][[record]] 在 MASH 有組織學改善證據。' },
    ae: { common: ['體重增加', '水腫（與胰島素合併更明顯）'], serious: ['心衰竭惡化', '骨折（女性較明顯，多在遠端肢體）', '膀胱癌：pioglitazone 早期訊號，後續研究不一致 {U}', '黃斑部水腫（罕見）'] },
    contra: ['NYHA III–IV 心衰竭：禁用', '有心衰竭症狀者不建議', '活動性肝病', '膀胱癌病史或不明血尿：謹慎'],
    suited: { S: '明顯胰島素阻抗、脂肪肝、經濟考量（便宜）、低血糖風險高者。', C: '合併 MASLD/MASH 或曾中風／TIA 的胰島素阻抗病人可考慮；低劑量（例如 15 mg）可減少水腫與增重，降糖效果仍保留一部分。避免於心衰竭。' },
    studies: ['proactive', 'iris', 'adopt', 'nissen07', 'record'],
    mnemo: '「增敏三增一禁」：增重、增水（水腫）、增骨折；心衰竭禁用。',
    fix: { mus: 0.6, ffa1: 0.7, ffa2: 0.7, hgp: 0.4 }
  },
  {
    id: 'dpp4i', name: 'DPP-4 抑制劑', zh: 'Dipeptidyl peptidase-4 inhibitor（DPP-4i）', abbr: 'DPP4', examples: 'Sitagliptin、linagliptin、saxagliptin、vildagliptin、alogliptin',
    organs: ['beta', 'alpha', 'gut'],
    target: { S: 'DPP-4 酵素（分解 GLP-1、GIP 的蛋白酶）', C: '抑制 DPP-4 使內生性活性 GLP-1 與 GIP 約上升 2–3 倍（生理範圍內）；DPP-4 也作用於其他胜肽（如 SDF-1、substance P），臨床意義不明。{U}' },
    mech: { L: '擋住分解腸泌素的酵素，讓自己身體做的腸泌素多活一下。', S: '提高內生性腸泌素 → 葡萄糖依賴性胰島素分泌 ↑、升糖素 ↓ {D}。不明顯延緩胃排空、不減重。', C: '與 GLP-1 RA 相比，作用強度受限於內生性分泌量，因此降糖較弱、不影響食慾與體重。β 細胞功能指標（HOMA-B 等）改善的統合分析存在，但「β 細胞保護」在人體並未以質量或長期結果證實。{U}' },
    cover: { beta: [2, 'D', '葡萄糖依賴性胰島素分泌'], alpha: [2, 'D', '降低升糖素'], gut: [2, 'D', '恢復內生性腸泌素濃度'], liver: [1, 'I', '經荷爾蒙改變降低 HGP'] },
    glucose: { S: '以餐後為主，空腹也有改善。' },
    a1c: 2, a1cText: '中等（ADA 分級）；約 0.5–0.8%',
    weight: { v: 0, t: '中性' },
    hypo: { v: 0, t: '單用低；與 SU 合併時需減少 SU 劑量' },
    cardio: { L: '對心臟安全，但沒有額外保護。', S: '四個大型心血管試驗皆為中性。{P}[[tecos]][[carmelina]][[examine]]', C: 'Saxagliptin 在 SAVOR 有心衰竭住院增加 [[savor]]；alogliptin 也有警語——同類不同藥，安全性要分開看。' },
    ae: { common: ['耐受性良好；鼻咽炎、頭痛'], serious: ['大皰性類天皰瘡（bullous pemphigoid）', '急性胰臟炎（罕見）', '關節痛（FDA 警語）', 'Saxagliptin／alogliptin：心衰竭相關警語'] },
    contra: ['不與 GLP-1 RA／tirzepatide 合併', '胰臟炎病史謹慎', '腎功能下降需依藥物調整劑量（linagliptin 不需調整）'],
    suited: { L: '年紀大、腎功能不好、怕低血糖的病人。', S: '老年人、CKD、低血糖風險高、無法使用注射的人。', C: '降糖效力中等，無心腎保護；若病人有 ASCVD／HF／CKD，應優先考慮有結果證據的藥物，DPP-4i 作為血糖控制的補充。VERIFY 顯示早期合併可提高血糖持久性。[[verify]]' },
    studies: ['tecos', 'carmelina', 'savor', 'examine', 'carolina', 'verify'],
    mnemo: '「擋酵素、留自家腸泌素」：體重不動、低血糖少、心臟中性；腎差選 linagliptin 不用調。',
    fix: { ins: 0.4, ins2: 0.35, gcg: 0.4, inc: 0.6, hgp: 0.2 }
  },
  {
    id: 'sglt2i', name: 'SGLT2 抑制劑', zh: 'Sodium–glucose cotransporter 2 inhibitor（SGLT2i）', abbr: 'SGLT2', examples: 'Empagliflozin、dapagliflozin、canagliflozin、ertugliflozin',
    organs: ['kidney'],
    target: { S: '腎臟近端小管 SGLT2（鈉–葡萄糖共同轉運蛋白 2）', C: 'S1/S2 段 SGLT2；sotagliflozin 另有 SGLT1 抑制（腸道）。' },
    mech: { L: '讓腎臟少撿一點糖，多的糖從尿排掉；也會帶走一些鹽和水。', S: '抑制葡萄糖與鈉再吸收 → 尿糖（每天約 60–80 g）{D}；滲透性利尿、輕度降血壓 {D}；熱量流失 → 體重下降 {I}；降低葡萄糖毒性後 β 細胞功能與胰島素敏感度改善 {I}。', C: '心腎保護機轉多為假說：恢復管腎小球回饋、降低腎絲球內壓 {H}、利鈉與容積調節 {H}、酮體作為心肌燃料 {H}、紅血球生成 ↑、降低腎臟耗氧 {H}。不依賴胰島素，因此 β 細胞衰竭時仍有作用。代償性升糖素↑與 HGP↑會抵消部分降糖效果。' },
    cover: { kidney: [2, 'D', '抑制葡萄糖再吸收'], beta: [1, 'I', '降低葡萄糖毒性後功能改善'], muscle: [1, 'I', '降低葡萄糖毒性後敏感度改善'] },
    glucose: { S: '空腹與餐後皆降；降糖幅度與血糖和 eGFR 成正比。' },
    a1c: 2, a1cText: '中等至高（ADA 分級）；約 0.5–1.0%，eGFR <45 時降糖明顯減弱',
    weight: { v: -1, t: '輕度下降（約 2–3 kg）' },
    hypo: { v: 0, t: '單用低' },
    cardio: { L: '已證實能保護心臟和腎臟，即使沒有糖尿病也有效。', S: '降低心衰竭住院、腎病進展；部分藥物降低 MACE 與心血管死亡。{P}[[empareg]][[canvas]][[credence]][[dapahf]][[dapackd]][[empakidney]]', C: 'MACE 結果不一致（DECLARE 未降低 MACE、VERTIS CV 不劣性）[[declare]][[vertis]]；心衰竭住院與腎臟結果則各藥一致性高。HF 效益（HFrEF 與 HFpEF）及 CKD 效益在無糖尿病者也成立。[[emperorp]][[deliver]]' },
    ae: { common: ['生殖器黴菌感染（女性較多）', '頻尿、多尿', '容積不足、姿勢性低血壓（老人、併用利尿劑）', '開始時 eGFR 短暫下降（約 3–5 mL/min，可預期）'], serious: ['酮酸中毒，常為正常血糖型（euglycemic DKA）：手術、急性疾病、禁食、極低碳水飲食、胰島素減量過多時', 'Fournier 壞疽（極罕見）', '截肢訊號：canagliflozin（CANVAS），其他研究不一致 {U}'] },
    contra: ['第一型糖尿病（非核准適應症，DKA 風險）', '術前停藥：canagliflozin、dapagliflozin、empagliflozin 至少 3 天，ertugliflozin 至少 4 天（FDA 仿單）', '急性疾病不能進食時暫停（sick day rules）', 'eGFR 低時：降糖效果下降；以心腎保護為目的時，指引建議 eGFR ≥20 可開始使用'],
    suited: { L: '有心衰竭、腎臟病或心血管疾病的病人。', S: 'HF（不論 EF）、CKD（eGFR ≥20）、ASCVD 或高風險。', C: 'HF 與 CKD 病人建議使用，與 HbA1c 和 metformin 無關；CKD 依 KDIGO／ADA，eGFR ≥20 開始，可持續用到透析或移植。[[g:kdigo22]][[g:ada26-11]]' },
    studies: ['empareg', 'canvas', 'declare', 'vertis', 'credence', 'dapackd', 'empakidney', 'dapahf', 'emperorr', 'emperorp', 'deliver'],
    mnemo: '「糖從尿走，心腎得救」；副作用記「黴、水、酮」：生殖器黴菌、脫水、酮酸中毒。',
    fix: { reab: { mul: 0.5 }, urine: { mul: 3.5 }, mus: 0.15 }
  },
  {
    id: 'su', name: 'Sulfonylurea（SU）', zh: '磺醯尿素類', abbr: 'SU', examples: 'Gliclazide、glimepiride、glipizide；glyburide（glibenclamide）',
    organs: ['beta'],
    target: { S: 'β 細胞 K-ATP 通道的 SUR1 次單元', C: '結合 SUR1 → 關閉 K-ATP → 去極化 → Ca²⁺ 流入 → 胰島素釋放；與血糖高低無關。' },
    mech: { L: '強迫胰臟擠出胰島素，不管血糖高不高。', S: '刺激胰島素分泌（非葡萄糖依賴性）{D}。', C: '長期可能加速 β 細胞功能衰退的看法來自 ADOPT 等血糖持久性資料 {H}[[adopt]]；不同 SU 在心臟 SUR2 的選擇性不同。{H}' },
    cover: { beta: [2, 'D', '直接刺激胰島素分泌'] },
    glucose: { S: '空腹與餐後皆降。' },
    a1c: 3, a1cText: '高（ADA 分級）；約 1.0–1.5%，但效果持久性較差',
    weight: { v: 1, t: '增加（約 2 kg）' },
    hypo: { v: 2, t: '高；glyburide 最高，gliclazide 較低' },
    cardio: { L: '沒有心臟保護效果。', S: 'CAROLINA：glimepiride 與 linagliptin 心血管結果相當。[[carolina]]', C: 'UKPDS 33 證實強化控糖降低微血管併發症 [[ukpds33]]；無心腎保護證據。' },
    ae: { common: ['低血糖', '體重增加'], serious: ['嚴重或持續性低血糖（老人、腎功能差、進食不規律、長效藥物）', 'G6PD 缺乏者溶血（罕見）'] },
    contra: ['老人避免 glyburide（Beers criteria）', '腎功能不良時優先避免長效或腎排泄者', '進食不規律、獨居、衰弱者謹慎', '不與 glinide 合併'],
    suited: { L: '需要便宜又有效的藥時。', S: '經濟考量、需要較快降糖時；需搭配低血糖衛教。', C: '若需使用，選擇低血糖較少的 gliclazide MR 或 glimepiride，低劑量開始；開始餐前胰島素時通常停用。' },
    studies: ['ukpds33', 'carolina', 'adopt', 'grade'],
    mnemo: '「不看糖硬擠」：便宜有效，但低血糖、增重、效果不持久。',
    fix: { ins: 0.6, ins2: 0.5 }
  },
  {
    id: 'glinide', name: 'Glinide（Meglitinide）', zh: '格列奈類', abbr: 'GLN', examples: 'Repaglinide、nateglinide、mitiglinide',
    organs: ['beta'],
    target: { S: 'β 細胞 K-ATP 通道 SUR1（結合位置與 SU 不同）', C: '結合快、解離快，作用時間短（約 2–4 小時）。' },
    mech: { L: '吃飯前吃，讓胰臟在飯後短時間多做胰島素。', S: '短效刺激胰島素分泌，主要降餐後血糖 {D}。', C: 'Repaglinide 主要經肝臟 CYP2C8／3A4 代謝；與 gemfibrozil（CYP2C8 抑制）合併禁忌。' },
    cover: { beta: [2, 'D', '短效刺激胰島素分泌（餐時）'] },
    glucose: { S: '以餐後為主。' },
    a1c: 2, a1cText: '中等；約 0.5–1.0%',
    weight: { v: 1, t: '輕度增加' },
    hypo: { v: 1, t: '中等（低於 SU）' },
    cardio: { S: '無心血管結果試驗證實效益。' },
    ae: { common: ['低血糖', '體重增加'], serious: ['Repaglinide＋gemfibrozil：嚴重低血糖'] },
    contra: ['不與 SU 合併', '沒進食就不吃（skip a meal, skip a dose）', '每日多次服藥影響遵從性'],
    suited: { S: '餐後高血糖、進食時間不規律、腎功能差（repaglinide）者。', C: '每天需服藥 2–4 次；在多數治療路徑中屬較後線。' },
    studies: [],
    mnemo: '「餐時短打」：吃飯才吃、不吃飯就不吃。',
    fix: { ins: 0.35, ins2: 0.3 }
  },
  {
    id: 'agi', name: 'α-Glucosidase inhibitor', zh: 'α-葡萄糖苷酶抑制劑', abbr: 'AGI', examples: 'Acarbose、miglitol',
    organs: ['gut'],
    target: { S: '小腸刷狀緣 α-葡萄糖苷酶（分解雙醣、寡醣）', C: 'Acarbose 為假寡醣，競爭性抑制 α-glucosidase 與胰 α-amylase，幾乎不被吸收。' },
    mech: { L: '讓澱粉和糖在腸道分解變慢，飯後血糖比較不會衝高。', S: '延緩碳水化合物消化與吸收 → 降低餐後血糖高峰 {D}。', C: '碳水化合物延遲到遠端小腸，可能增加 GLP-1 分泌 {H}。此藥不在八重奏的核心缺陷上作用，而是降低「進入」血液的速率。' },
    cover: { gut: [1, 'D', '延緩碳水化合物吸收（非直接修正腸泌素缺陷）'] },
    glucose: { S: '以餐後為主。' },
    a1c: 1, a1cText: '中等偏低；約 0.5–0.8%，高碳水飲食時可能較明顯 {U}',
    weight: { v: 0, t: '中性至輕度下降' },
    hypo: { v: 0, t: '單用低' },
    cardio: { S: 'ACE：心血管中性；STOP-NIDDM 與 ACE 顯示減少糖尿病發生。[[ace]][[stopniddm]]', C: '主要研究在糖尿病前期族群；第二型糖尿病心血管結果證據不足。非 ADA 主要建議藥物。' },
    ae: { common: ['脹氣、腹脹、腹瀉（未吸收碳水化合物發酵）'], serious: ['肝酵素上升（罕見，高劑量）'] },
    contra: ['發炎性腸道疾病、腸阻塞風險、嚴重腎功能不良', '合併 SU／胰島素發生低血糖時：要用葡萄糖（單醣），蔗糖與澱粉效果差'],
    suited: { S: '餐後高血糖明顯、以米飯麵食為主食的病人，作為附加藥。' },
    studies: ['stopniddm', 'ace'],
    mnemo: '「腸道剪刀變鈍」：碳水慢慢吸；低血糖一定給葡萄糖。',
    fix: { meal: { mul: 0.7 } }
  },
  {
    id: 'insulin', name: 'Insulin', zh: '胰島素（基礎／餐時／預混）', abbr: 'INS', examples: '基礎：glargine U100/U300、degludec、detemir、NPH；餐時：aspart、lispro、glulisine、regular',
    organs: ['liver', 'muscle', 'fat'],
    target: { S: '胰島素受體（酪胺酸激酶）', C: '外源性皮下胰島素先進入周邊循環，無法重現門靜脈對肝臟的高濃度梯度，因此達到相同 HGP 抑制需要較高周邊濃度——與體重增加和低血糖風險相關。' },
    mech: { L: '直接補充身體不夠的胰島素。', S: '補充／取代胰島素：抑制 HGP（基礎）{D}、促進周邊葡萄糖攝取（餐時）{D}、抑制脂肪分解 {D}。', C: '新診斷且血糖極高時，短期強化胰島素治療可解除葡萄糖毒性、改善 β 細胞功能（β-cell rest），部分病人可暫時不需藥物；長期效果與質量保存不確定。{U}' },
    cover: { liver: [2, 'D', '抑制 HGP'], muscle: [2, 'D', '以劑量克服阻抗、促進攝取'], fat: [2, 'D', '抑制脂肪分解'], beta: [1, 'I', '補充不足；降低葡萄糖毒性'] },
    glucose: { S: '基礎胰島素主要降空腹；餐時胰島素降餐後。' },
    a1c: 5, a1cText: '最高（劑量可持續調整）',
    weight: { v: 2, t: '增加' },
    hypo: { v: 2, t: '高（依劑量與方案；新型基礎胰島素較低）' },
    cardio: { S: 'ORIGIN：glargine 心血管中性；DEVOTE：degludec 不劣於 glargine、嚴重低血糖較少。[[origin]][[devote]]', C: '無心腎保護證據；需以 GLP-1 RA、SGLT2i 等藥補足心腎保護。' },
    ae: { common: ['低血糖', '體重增加', '注射部位脂肪增生（需輪換部位）'], serious: ['嚴重低血糖、無自覺低血糖', '與 TZD 合併：水腫、心衰竭風險'] },
    contra: ['過度基礎胰島素化（overbasalization）：基礎劑量 >0.5 U/kg/day、睡前到早上血糖差大、低血糖、血糖變異大時，應改加 GLP-1 RA 或餐時胰島素，而非繼續加量', '低血糖風險高、獨居、認知障礙者需簡化方案與照護者衛教'],
    suited: { L: '血糖很高、有明顯症狀，或其他藥都不夠時。', S: '分解代謝症狀、HbA1c ≥10% 或血糖 ≥300 mg/dL、DKA/HHS、懷孕、其他藥物無法達標。', C: '有分解代謝症狀或血糖極高時應考慮胰島素；之後可依情況調整。需要注射時，多數情況先考慮 GLP-1 RA。基礎胰島素＋GLP-1 RA（含固定比例複方）可減少體重增加與低血糖。[[g:ada26-9]]' },
    studies: ['origin', 'devote', 'grade', 'lixilano', 'surpass5'],
    mnemo: '胰島素 3R：Rescue（救急）、Reinforce（強化）、Replace（取代 β 細胞）；基礎量 >0.5 U/kg 要想到 overbasalization。',
    fix: { hgp: 0.7, mus: 0.6, ffa1: 0.6, ffa2: 0.6, ins: 0.6, ins2: 0.6 }
  }
];
DM.drugById = {};
DM.drugs.forEach(d => { DM.drugById[d.id] = d; });
DM.drugOrder = ['metformin', 'sglt2i', 'glp1ra', 'tirzepatide', 'dpp4i', 'tzd', 'su', 'glinide', 'agi', 'insulin'];

/* ---------- 健保給付規定（藥品給付規定 第 5 節 5.1 糖尿病用藥） ----------
   依健保署第 5 節 PDF 逐條整理（檔案產生日期 2026/8/21；5.1 最近一次修訂 114/6/1）。
   只摘錄 5.1 的條文；其他適應症（例如 SGLT2 抑制劑用於心衰竭、慢性腎病）的給付不在本節。 */
DM.nhi = {
  asOf: '健保署「藥品給付規定」第 5 節（檔案日期 2026/8/21；5.1 最近修訂 114/6/1）',
  url: 'https://www.nhi.gov.tw/ch/dl-42511-66ac909b574f4f5c9c1c96042873cab4-1.pdf',
  common: { c: '5.1 第 2 點(1)、(3)', d: '105/5/1、114/6/1', t: '原則上第二型糖尿病應優先使用 metformin，或考慮早期開始使用胰島素；除過敏、禁忌症、不能耐受或仍無法理想控制血糖的情形下，才可使用其他類口服降血糖藥物。使用三種口服降血糖藥物仍無法理想控制血糖者，宜考慮給予胰島素治療。' },
  rules: {
    metformin: [],
    su: [],
    glinide: [],
    agi: [{ c: '5.1.1', d: '86/1/1、87/4/1、89/6/1、91/7/1、98/12/1', t: 'Acarbose（如 Glucobay）、miglitol（如 Diaban）：限用於非胰島素依賴型糖尿病之治療。' }],
    tzd: [{ c: '5.1 第 2 點(2)', d: '105/5/1、114/6/1', t: 'TZD 製劑限用於已接受過最大耐受劑量的 metformin 仍無法理想控制血糖之第二型糖尿病病人。' }],
    dpp4i: [
      { c: '5.1 第 2 點(2)', d: '105/5/1、114/6/1', t: 'DPP-4 抑制劑及其複方限用於已接受過最大耐受劑量的 metformin 仍無法理想控制血糖之第二型糖尿病病人；SGLT-2 抑制劑與 DPP-4 抑制劑及其複方製劑宜二種擇一種使用。' },
      { c: '5.1.6–5.1.8', d: '108/1/1–109/5/1', t: 'SGLT-2 抑制劑＋DPP-4 抑制劑複方（empagliflozin＋linagliptin，如 Glyxambi；dapagliflozin＋saxagliptin，如 Qtern；ertugliflozin＋sitagliptin，如 Steglujan）：每日限處方 1 粒；限用於已接受過最大耐受劑量的 metformin，且併用其中一個成分治療至少 6 個月，HbA1c 仍高於 7.5% 者。' },
      { c: '5.1.3.2 第 4 點', d: '109/5/1', t: 'GLP-1 受體促效劑不得與 DPP-4 抑制劑併用。' }
    ],
    sglt2i: [
      { c: '5.1 第 2 點(2)', d: '105/5/1、114/6/1', t: 'SGLT-2 抑制劑及其複方限用於已接受過最大耐受劑量的 metformin 仍無法理想控制血糖之第二型糖尿病病人；SGLT-2 抑制劑與 DPP-4 抑制劑及其複方製劑宜二種擇一種使用。' },
      { c: '5.1.5', d: '105/5/1、107/3/1、108/7/1', t: 'Dapagliflozin（如 Forxiga）、empagliflozin（如 Jardiance）、canagliflozin（如 Canaglu）、ertugliflozin（如 Steglatro）每日最多處方 1 粒；empagliflozin／metformin 複方（如 Jardiance Duo）每日最多 2 粒；dapagliflozin／metformin 複方（如 Xigduo XR）每日最多 1 粒。' },
      { c: '5.1.6–5.1.8', d: '108/1/1–109/5/1', t: 'SGLT-2 抑制劑＋DPP-4 抑制劑複方（如 Glyxambi、Qtern、Steglujan）：每日限處方 1 粒；限用於已接受過最大耐受劑量的 metformin，且併用其中一個成分治療至少 6 個月，HbA1c 仍高於 7.5% 者。' },
      { c: '5.1.3.2 第 4 點', d: '109/5/1', t: 'GLP-1 受體促效劑不得與 SGLT-2 抑制劑併用。' }
    ],
    glp1ra: [
      { c: '5.1.3.2 第 1 點', d: '109/5/1', t: 'Liraglutide（如 Victoza）、dulaglutide（如 Trulicity）、lixisenatide（如 Lyxumia）、semaglutide（如 Ozempic）：限用於已接受過最大耐受劑量的 metformin 及／或 sulfonylurea，且併用下列其中一種持續 6 個月之後，HbA1c 仍高於 8.5% 的第二型糖尿病病人：SGLT-2 抑制劑、DPP-4 抑制劑、SGLT-2＋DPP-4 複方、insulin。' },
      { c: '5.1.3.2 第 2 點', d: '', t: '已接受前述口服降血糖藥物及／或基礎胰島素治療仍未達理想血糖控制時，與口服降血糖藥物及／或基礎胰島素併用。' },
      { c: '5.1.3.2 第 3 點', d: '109/12/1', t: '發生重大心血管事件（如心肌梗塞、接受冠狀動脈或其他動脈血管再通術、動脈硬化相關之缺血性腦中風）的病人，接受過最大耐受劑量的 metformin 後仍無法理想控制血糖者，可考慮不須使用其他口服降血糖藥品，而考慮使用 liraglutide、dulaglutide 或 semaglutide。' },
      { c: '5.1.3.2 第 4、5 點', d: '109/5/1、109/8/1', t: '不得與 DPP-4 抑制劑、SGLT-2 抑制劑併用。109 年 5 月 1 日前已依生效前之給付規定使用本類藥物的病人，得繼續使用原藥物至醫師更新處方內容。' },
      { c: '5.1.3.1', d: '100/5/1、105/5/1、107/4/1', t: 'Exenatide（如 Byetta）：限用於已接受過最大耐受劑量的 metformin 及／或 sulfonylurea 仍無法理想控制血糖之第二型糖尿病患者；不得與 insulin、DPP-4 抑制劑、SGLT-2 抑制劑併用。' },
      { c: '5.1.3.3', d: '108/7/1、110/7/1', t: 'Lixisenatide＋insulin glargine 複方（如 Soliqua）：限用於已接受過最大耐受劑量的 metformin 及／或 sulfonylurea，且併用 SGLT-2 抑制劑、DPP-4 抑制劑、SGLT-2＋DPP-4 複方或 insulin（每日劑量少於 60 單位）其中一種持續 6 個月之後，HbA1c 仍高於 8.0% 的第二型糖尿病成人病人；不得與 DPP-4 抑制劑、SGLT-2 抑制劑併用。' }
    ],
    tirzepatide: [],
    insulin: [
      { c: '5.1 第 1 點(1)', d: '105/5/1', t: '給付的藥品種類包括各廠牌短、中、長效、速效或預混型胰島素。' },
      { c: '5.1.3.3', d: '108/7/1、110/7/1', t: '含 lixisenatide 及 insulin glargine 的複方（如 Soliqua）另有條件，見 GLP-1 受體促效劑頁。' }
    ]
  },
  none: { tirzepatide: '本版 5.1 節沒有 tirzepatide 的給付條文；是否給付、條件為何，請查健保署現行公告與藥品給付項目。' }
};

/* ---------- 台中榮總品項 ----------
   依臺中榮總藥品手冊查詢系統整理（2026-12-10，藥理分類 682xxx Anti-DM 52 筆、682008 Insulins 20 筆）。
   比照 insomnia-oncall：公開網站不放藥碼、不放缺藥標記；已標「停用」的品項不列。 */
DM.vghtc = {
  asOf: '2026-12-10',
  url: 'https://www3.vghtc.gov.tw:8443/pharmacyHandbook/#/handbook/search',
  items: {
    metformin: [
      ['單方', 'Glucophage 庫魯化錠 500 mg；C.T.L. XR 驅糖樂持續錠 500 mg；Glucomin X.R. 立克醣緩釋錠 500 mg'],
      ['含 metformin 的複方', 'Janumet、Galvus Met、Vildamet、Trajenta Duo（DPP-4i）；Jardiance Duo、Xigduo XR（SGLT2i）；Actosmet（pioglitazone）；Glucomet、Amamet、AmaryL M（SU）——品項見各類藥物頁']
    ],
    su: [
      ['單方', 'AmaryL 瑪爾胰錠 2 mg、GlimaryL 革理蔓錠 2 mg（glimepiride）；Diamicron MR 岱蜜克龍持續性藥效錠 60 mg（gliclazide）；Minidiab 滅糖尿錠 5 mg（glipizide）；Gliben 固利康錠 5 mg（glibenclamide）'],
      ['複方', 'Glucomet 克醣美錠 5/500 mg（glyburide／metformin）；Amamet 愛糖降膜衣錠 2/500 mg、AmaryL M 美爾胰膜衣錠 2/500 mg（glimepiride／metformin）']
    ],
    glinide: [
      ['單方', 'Repaglinide 柔醣錠 1 mg'],
      ['未收載', 'Nateglinide、mitiglinide']
    ],
    agi: [
      ['單方', 'Glucobay 醣祿錠 50 mg、100 mg（acarbose）；Diaban 抑醣錠 100 mg（miglitol）']
    ],
    tzd: [
      ['單方', 'Actos 愛妥糖錠 30 mg（pioglitazone）'],
      ['複方', 'Actosmet 愛妥蜜膜衣錠 15/850 mg（pioglitazone／metformin）；Oseni 歐欣尼膜衣錠 25/30 mg（alogliptin／pioglitazone）']
    ],
    dpp4i: [
      ['單方', 'Januvia 佳糖維膜衣錠 100 mg（sitagliptin）；Trajenta 糖漸平膜衣錠 5 mg（linagliptin）；Galvus 高糖優適錠 50 mg（vildagliptin）；Onglyza 昂格莎膜衣錠 2.5 mg、5 mg（saxagliptin）；Nesina 耐釋糖膜衣錠 25 mg（alogliptin）'],
      ['＋metformin', 'Janumet 捷糖穩膜衣錠 50/500 mg；Galvus Met 高糖優美膜衣錠 50/850 mg；Vildamet 複維醣膜衣錠 50/500 mg；Trajenta Duo 糖倍平膜衣錠 2.5/850 mg'],
      ['＋SGLT2i／TZD', 'Glyxambi 糖順平膜衣錠 25/5 mg（empagliflozin／linagliptin）；Qtern 控糖穩膜衣錠 5/10 mg（saxagliptin／dapagliflozin）；Oseni 歐欣尼膜衣錠 25/30 mg（alogliptin／pioglitazone）']
    ],
    sglt2i: [
      ['單方', 'Forxiga 福適佳膜衣錠 10 mg（dapagliflozin）；Jardiance 恩排糖膜衣錠 10 mg、25 mg（empagliflozin）；Canaglu 可拿糖膜衣錠 100 mg（canagliflozin）'],
      ['＋metformin', 'Jardiance Duo 恩美糖膜衣錠 12.5/850 mg；Xigduo XR 釋多糖持續藥效膜衣錠 10/1000 mg'],
      ['＋DPP-4i', 'Glyxambi 糖順平膜衣錠 25/5 mg；Qtern 控糖穩膜衣錠 5/10 mg'],
      ['未收載', 'Ertugliflozin（Steglatro、Steglujan）']
    ],
    glp1ra: [
      ['注射', 'Ozempic 胰妥讚注射劑 4 mg/3 mL（semaglutide，每週一次）；Trulicity 易週糖注射劑 1.5 mg/0.5 mL（dulaglutide）；Victoza 胰妥善注射液 18 mg/3 mL（liraglutide）'],
      ['口服', 'Rybelsus 瑞倍適錠 3 mg、7 mg、14 mg（semaglutide）'],
      ['＋基礎胰島素', 'Soliqua 爽胰達注射劑（insulin glargine 100 U＋lixisenatide 50 mcg/mL）'],
      ['減重劑型', 'Saxenda 善纖達注射液 18 mg/3 mL（liraglutide）；Wegovy 週纖達諾特筆 1 mg、1.7 mg、2.4 mg（semaglutide）'],
      ['未收載', 'Exenatide、lixisenatide 單方']
    ],
    tirzepatide: [
      ['注射', 'Mounjaro 猛健樂筆 2.5 mg、5 mg、10 mg/0.6 mL']
    ],
    insulin: [
      ['基礎', 'Toujeo 糖德仕注射劑 450 U/1.5 mL（glargine U300）；Tresiba 諾胰保諾特筆（degludec）；Levemir 瑞和密爾諾易筆（detemir）；Insulatard HM 因速來達胰島素注射液（NPH）。Lantus（glargine U100）已標示停用'],
      ['餐時', 'NovoRapid 諾和瑞諾易筆（aspart）；Actrapid HM 愛速基因人體胰島素（regular）；Gensulin R（regular，專案品項）。Lispro 單方、glulisine 未收載'],
      ['預混', 'Humulin 70/30 優泌林-混合型；Humalog Mix 25、Mix 50 優泌樂筆-混合型（lispro）；NovoMix 30、50 諾和密斯諾易筆（aspart）；Ryzodeg 70/30 諾胰得諾特筆（degludec／aspart）'],
      ['＋GLP-1 RA', 'Soliqua 爽胰達注射劑（glargine／lixisenatide）']
    ]
  }
};
