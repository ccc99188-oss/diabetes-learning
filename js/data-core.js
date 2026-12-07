/* 共用醫學知識：器官、正常生理、八重奏、血糖流向
   文字三層：L 民眾、S 醫學生、C 臨床醫師（缺的層級會往下沿用）。
   證據標記：{D} 直接藥理作用 {I} 間接生理效應 {H} 機轉假說 {P} 已證實臨床結果 {U} 證據不確定
   文獻：[[studyId]] 或 [[g:guidelineId]] */
window.DM = window.DM || {};

DM.modes = [
  { id: 'lay', name: '民眾', hint: '白話與圖解' },
  { id: 'stu', name: '醫學生', hint: '生理、病理、藥理' },
  { id: 'clin', name: '臨床醫師', hint: '分子機轉與決策' }
];

DM.evidenceTypes = {
  D: { name: '直接藥理作用', cls: 'ev-d' },
  I: { name: '間接生理效應', cls: 'ev-i' },
  H: { name: '機轉假說', cls: 'ev-h' },
  P: { name: '已證實臨床結果', cls: 'ev-p' },
  U: { name: '證據不確定', cls: 'ev-u' }
};

/* 全站一致的器官色彩 */
DM.organs = [
  { id: 'brain', name: '大腦', en: 'Brain', color: '#5f7487', short: '腦' },
  { id: 'beta', name: 'β 細胞', en: 'β-cell', color: '#0f9a8f', short: 'β' },
  { id: 'alpha', name: 'α 細胞', en: 'α-cell', color: '#7b5cc4', short: 'α' },
  { id: 'liver', name: '肝臟', en: 'Liver', color: '#8a3b3b', short: '肝' },
  { id: 'muscle', name: '骨骼肌', en: 'Skeletal muscle', color: '#b0566a', short: '肌' },
  { id: 'fat', name: '脂肪組織', en: 'Adipose tissue', color: '#9a8a3c', short: '脂' },
  { id: 'gut', name: '腸道', en: 'Gut', color: '#4f8463', short: '腸' },
  { id: 'kidney', name: '腎臟', en: 'Kidney', color: '#3f6e9e', short: '腎' }
];
DM.organById = {};
DM.organs.forEach(o => { DM.organById[o.id] = o; });

/* ---------- Module 1：正常生理主題 ---------- */
DM.physTopics = [
  {
    id: 'overview', title: '空腹與餐後：兩種狀態',
    L: '血糖像一個水池：有水流進來（吃東西、肝臟釋放），也有水流出去（肌肉、大腦、脂肪使用）。身體用荷爾蒙調整水龍頭，讓水位維持在差不多的高度。空腹時靠肝臟放糖；吃飯後靠胰島素把糖送進肌肉和肝臟。',
    S: '空腹（post-absorptive）時，血糖約 70–99 mg/dL，主要來源是肝臟的葡萄糖產生（hepatic glucose production, HGP），約 2 mg/kg/min；大腦以不依賴胰島素的方式持續用糖。餐後胰島素上升、升糖素下降：抑制 HGP、促進肌肉與脂肪攝取葡萄糖，肝臟轉為儲存肝醣，使血糖在 2–3 小時內回到基準。',
    C: '空腹狀態下約 50% 葡萄糖由大腦等非胰島素依賴組織利用；隔夜空腹時 HGP 中肝醣分解與糖質新生約各半，空腹越久糖質新生比例越高。空腹血糖主要由「HGP 速率」決定，而 HGP 對門靜脈胰島素／升糖素比值極敏感。餐後血糖則取決於腸道吸收速率、胃排空、第一相胰島素分泌、HGP 抑制程度與周邊（主要是肌肉）葡萄糖處置。[[g:banting]]'
  },
  {
    id: 'hormones', title: '胰島素與升糖素：一對拮抗荷爾蒙',
    L: '胰島素是「存糖鑰匙」：讓糖進入細胞、叫肝臟先別放糖。升糖素是「放糖信號」：餓的時候叫肝臟把存的糖放出來。',
    S: '胰島素（β 細胞分泌）：↑肌肉／脂肪 GLUT4 葡萄糖攝取、↑肝醣合成、↓糖質新生與肝醣分解、↓脂肪分解、↑蛋白質合成。升糖素（α 細胞分泌）：經肝臟 glucagon receptor（Gs–cAMP–PKA）↑肝醣分解與糖質新生、↑酮體生成。兩者以「比值」共同決定肝臟輸出。',
    C: '胰島素經 insulin receptor（酪胺酸激酶）→ IRS → PI3K → Akt：Akt 促使 GLUT4 囊泡移位（AS160/TBC1D4）、磷酸化 FOXO1 抑制 PEPCK/G6Pase 轉錄、活化肝醣合成酶。脂肪細胞中胰島素抑制 HSL/ATGL，是對胰島素最敏感的作用之一（低濃度即可抑制脂肪分解）。β 細胞分泌的胰島素經門靜脈先到肝臟，肝臟清除約 50%，因此門靜脈濃度遠高於周邊——這是外源性皮下胰島素無法完全模擬的生理特點。'
  },
  {
    id: 'islet', title: '胰臟 α 與 β 細胞',
    L: '胰臟裡有一小群一小群的細胞（胰島）。β 細胞負責做胰島素，α 細胞負責做升糖素，它們會互相影響。',
    S: 'β 細胞葡萄糖感應：GLUT（人類主要 GLUT1）→ glucokinase 磷酸化 → 粒線體 ATP ↑ → ATP/ADP 比值 ↑ → K-ATP 通道（SUR1/Kir6.2）關閉 → 膜去極化 → 電壓門控 Ca²⁺ 通道開啟 → 胰島素顆粒胞吐。胰島素分泌有第一相（快速、數分鐘）與第二相（持續）。β 細胞分泌的胰島素、Zn²⁺、GABA 等以旁分泌方式抑制 α 細胞。',
    C: '腸泌素經 GLP-1R/GIPR（Gs）→ cAMP → PKA 與 Epac2 放大「已由葡萄糖啟動」的分泌（glucose-dependent），這是 GLP-1 RA 單用低血糖風險低的分子基礎；SU 則直接關閉 K-ATP，繞過葡萄糖感應。第二型糖尿病最早消失的通常是第一相分泌。'
  },
  {
    id: 'liver', title: '肝臟：肝醣分解與糖質新生',
    L: '肝臟像倉庫：吃飽時把糖存起來（肝醣），餓的時候放出來；也能用胺基酸、乳酸等原料自己做糖。',
    S: '肝醣分解（glycogenolysis）：肝醣磷酸化酶 → G1P → G6P → G6Pase → 葡萄糖釋出。糖質新生（gluconeogenesis）：以乳酸（Cori cycle）、丙胺酸（glucose–alanine cycle）、甘油為原料，關鍵酶 PEPCK、FBPase、G6Pase。腎臟也可進行糖質新生，在長時間空腹時佔比上升。',
    C: '游離脂肪酸 β 氧化提供 ATP 與 acetyl-CoA（活化 pyruvate carboxylase），因此脂肪分解增加會直接推動糖質新生——這是脂肪組織胰島素阻抗與肝臟高血糖之間的連結。Metformin 的降 HGP 作用與粒線體氧化還原狀態（如抑制 mGPD／complex I 的假說）有關，詳細分子機轉仍有爭議。'
  },
  {
    id: 'muscle', title: '骨骼肌與 GLUT4',
    L: '肌肉是吃飯後最主要的「用糖大戶」。胰島素像一把鑰匙，打開肌肉細胞的門（GLUT4），讓糖進去；運動時肌肉不用鑰匙也能開門。',
    S: '在高胰島素正常血糖鉗夾（clamp）下，骨骼肌約處理 80% 以上胰島素刺激的葡萄糖。GLUT4 平時存在細胞內囊泡，胰島素訊號使其移到細胞膜；運動收縮經 AMPK 與 Ca²⁺ 路徑可「不依賴胰島素」地讓 GLUT4 移位——這是運動降血糖的生理基礎。',
    C: '真實餐後狀態下，肌肉約處理三分之一的口服葡萄糖，其餘由肝臟與非胰島素依賴組織分擔；clamp 數據不可直接等同進食生理。肌肉量本身是葡萄糖處置的容量，因此肌少症會降低葡萄糖處置能力。'
  },
  {
    id: 'fat', title: '脂肪組織與游離脂肪酸',
    L: '脂肪不只是囤積，它會釋放脂肪酸和各種信號。脂肪細胞「不聽胰島素的話」時，會一直放出脂肪酸，讓肝臟和肌肉也變得不聽話。',
    S: '胰島素抑制脂肪分解（HSL/ATGL），降低血中游離脂肪酸（FFA）。FFA 升高：在肌肉干擾胰島素訊號（Randle 循環、DAG–PKCθ），在肝臟促進糖質新生與脂肪堆積，在 β 細胞造成脂毒性。脂肪組織也分泌 adiponectin（增敏）、leptin、發炎細胞激素（TNF-α、IL-6）。',
    C: '內臟脂肪與異位脂肪（肝臟、胰臟、肌肉內）比總脂肪量更能預測胰島素阻抗。PPAR-γ 活化促進脂肪細胞分化、把脂肪「放回」皮下儲存並提高 adiponectin——這是 TZD 降低異位脂肪的機轉基礎，也解釋為何體重上升但胰島素敏感度改善。'
  },
  {
    id: 'incretin', title: 'GLP-1、GIP 與腸泌素效應',
    L: '吃東西時，腸道會先送信給胰臟：「糖要來了，先準備胰島素！」這封信就是腸泌素。同樣的糖用吃的，比直接打進血管，引起更多胰島素分泌。',
    S: '腸泌素效應（incretin effect）：口服葡萄糖引起的胰島素反應顯著大於等血糖曲線的靜脈葡萄糖，健康人中腸泌素貢獻約 50–70% 的餐後胰島素反應。GIP 由十二指腸／近端空腸 K 細胞分泌；GLP-1 由遠端迴腸與結腸 L 細胞分泌。GLP-1：↑葡萄糖依賴性胰島素分泌、↓升糖素、延緩胃排空、↑飽足感。兩者皆被 DPP-4 快速分解（活性 GLP-1 半衰期約 1–2 分鐘）。',
    C: '第二型糖尿病中 GIP 的促胰島素作用顯著減弱，GLP-1 的作用相對保留（藥理濃度仍有效）——這是早期藥物發展以 GLP-1 為主的原因。GIP 的角色較複雜：在低血糖時可刺激升糖素，且脂肪細胞有 GIPR；tirzepatide 的 GIP 促效為何能加成療效，目前仍有多種假說。{U}'
  },
  {
    id: 'kidney', title: '腎臟：葡萄糖過濾與再吸收',
    L: '腎臟每天會先把血裡的糖過濾出來，再幾乎全部「撿回來」，所以正常尿裡沒有糖。撿回來的工具叫 SGLT2。',
    S: '正常每日過濾約 160–180 g 葡萄糖，近端小管幾乎全部再吸收：S1/S2 段的 SGLT2（高容量、低親和力）約負責 90%，S3 段的 SGLT1 約 10%。血糖超過腎閾值（約 180 mg/dL）時，再吸收飽和而出現糖尿。腎臟也進行糖質新生，空腹時約佔全身葡萄糖產生的 20%。',
    C: '再吸收與 Na⁺ 偶聯（SGLT2 1:1），因此抑制 SGLT2 同時增加遠端 Na⁺ 傳送 → 緻密斑感受 → 管腎小球回饋（TGF）恢復入球小動脈收縮 → 降低腎絲球內壓。這是 SGLT2i 腎保護的主要假說之一，也是開始用藥時 eGFR 短暫下降的原因。{H}'
  },
  {
    id: 'brain', title: '中樞神經系統與食慾調控',
    L: '大腦幾乎只用糖當燃料，而且一直需要。大腦也負責「餓」和「飽」的感覺，和體重有關。',
    S: '大腦每天約使用 100–120 g 葡萄糖，主要經 GLUT1/GLUT3，不依賴胰島素。下視丘弓狀核整合 leptin、胰島素、GLP-1、ghrelin 等訊號：POMC 神經元（飽足）與 AgRP/NPY 神經元（飢餓）。後腦（area postrema、NTS）也接受 GLP-1 訊號，與飽足感及噁心有關。',
    C: '大腦會感測血糖並啟動反調節（升糖素、腎上腺素、皮質醇、生長激素）。反覆低血糖會讓反調節閾值下移，造成無自覺低血糖（hypoglycemia unawareness）——這是 SU 與胰島素治療的重要安全議題。'
  }
];

/* ---------- 血糖流向圖：節點與流向 ----------
   數值 0–3 代表示意強度（非定量）。nf/pf：正常空腹/餐後；df/dp：糖尿病空腹/餐後 */
DM.flowKinds = {
  glucose: { name: '葡萄糖', color: '#d99a0b' },
  insulin: { name: '胰島素', color: '#0f9a8f' },
  glucagon: { name: '升糖素', color: '#7b5cc4' },
  incretin: { name: '腸泌素 GLP-1／GIP', color: '#3f8f5a' },
  ffa: { name: '游離脂肪酸', color: '#8c7b2a' },
  urine: { name: '尿糖（葡萄糖排出）', color: '#d99a0b' }
};
DM.flows = [
  { id: 'hgp', from: 'liver', to: 'hub', kind: 'glucose', label: '肝臟釋放葡萄糖', nf: 2, pf: 0.6, df: 3, dp: 2, defect: 'liver' },
  { id: 'meal', from: 'gut', to: 'hub', kind: 'glucose', label: '腸道吸收', nf: 0, pf: 3, df: 0, dp: 3, defect: null },
  { id: 'reab', from: 'kidney', to: 'hub', kind: 'glucose', label: '腎臟再吸收葡萄糖', nf: 1.6, pf: 1.8, df: 2.4, dp: 2.6, defect: 'kidney' },
  { id: 'urine', from: 'kidney', to: 'out', kind: 'urine', label: '尿糖排出', nf: 0, pf: 0, df: 0.3, dp: 0.6, defect: null },
  { id: 'mus', from: 'hub', to: 'muscle', kind: 'glucose', label: '肌肉攝取葡萄糖', nf: 0.8, pf: 2.6, df: 0.7, dp: 1.0, defect: 'muscle' },
  { id: 'brn', from: 'hub', to: 'brain', kind: 'glucose', label: '大腦用糖（不依賴胰島素）', nf: 1.6, pf: 1.6, df: 1.6, dp: 1.6, defect: null },
  { id: 'fatu', from: 'hub', to: 'fat', kind: 'glucose', label: '脂肪攝取葡萄糖', nf: 0.3, pf: 0.8, df: 0.3, dp: 0.4, defect: null },
  { id: 'ins', from: 'beta', to: 'liver', kind: 'insulin', label: '胰島素（門靜脈到肝）', nf: 0.8, pf: 2.8, df: 1.0, dp: 1.3, defect: 'beta' },
  { id: 'ins2', from: 'beta', to: 'muscle', kind: 'insulin', label: '胰島素到肌肉', nf: 0.5, pf: 2.2, df: 0.9, dp: 1.2, defect: 'beta' },
  { id: 'gcg', from: 'alpha', to: 'liver', kind: 'glucagon', label: '升糖素', nf: 1.6, pf: 0.4, df: 2.4, dp: 2.0, defect: 'alpha' },
  { id: 'inc', from: 'gut', to: 'beta', kind: 'incretin', label: '腸泌素刺激胰島素', nf: 0, pf: 2.4, df: 0, dp: 0.9, defect: 'gut' },
  { id: 'inc2', from: 'gut', to: 'brain', kind: 'incretin', label: 'GLP-1 飽足訊號', nf: 0, pf: 1.4, df: 0, dp: 0.6, defect: 'brain' },
  { id: 'ffa1', from: 'fat', to: 'liver', kind: 'ffa', label: '脂肪酸流向肝臟', nf: 1.0, pf: 0.3, df: 2.4, dp: 1.8, defect: 'fat' },
  { id: 'ffa2', from: 'fat', to: 'muscle', kind: 'ffa', label: '脂肪酸流向肌肉', nf: 0.8, pf: 0.2, df: 2.0, dp: 1.6, defect: 'fat' }
];

/* ---------- Module 2：八重奏 ---------- */
DM.octet = [
  {
    id: 'beta', n: 1, title: 'β 細胞胰島素分泌下降',
    normal: { L: '血糖一升高，β 細胞馬上分泌胰島素，量剛好。', S: '葡萄糖刺激的胰島素分泌有第一相與第二相，分泌量隨胰島素敏感度代償性調整（disposition index 維持）。' },
    defect: { L: 'β 細胞累了、變少了，胰島素做得不夠，也做得太慢。', S: '第一相分泌最早消失；在胰島素阻抗下 β 細胞無法持續代償，disposition index 下降。被診斷時 β 細胞功能可能已明顯下降（UKPDS 資料推估約剩一半）。', C: '機轉包括葡萄糖毒性、脂毒性、胰島類澱粉（IAPP）沉積、內質網壓力、發炎與遺傳易感性。要區分「β 細胞功能」（分泌能力，可部分恢復，例如降低葡萄糖毒性後）與「β 細胞質量」（人體難以直接測量，多數證據來自屍檢與動物）。{U}' },
    toHyper: { L: '胰島素不夠，糖就留在血裡。', S: '肝臟 HGP 抑制不足（空腹高血糖）、肌肉攝取不足（餐後高血糖）。' },
    links: { L: '血糖越高，β 細胞越累（糖毒性）。', S: '與肝臟（HGP 抑制不足）、肌肉、脂肪（脂毒性回饋）、α 細胞（旁分泌抑制減少）互相影響；高血糖本身又傷害 β 細胞，形成惡性循環。' },
    drugs: ['su', 'glinide', 'glp1ra', 'tirzepatide', 'dpp4i', 'tzd', 'insulin'],
    clinical: { L: '血糖慢慢越來越難控制，藥越吃越多。', S: '病程進展、需逐步加藥；嚴重缺乏時出現體重下降與三多症狀。', C: '「繼發性治療失敗」多反映 β 細胞功能持續下降。消瘦、體重快速下降、酮症要想到第一型糖尿病／LADA、胰臟疾病（如胰臟癌新發糖尿病）。' },
    core: ['第二型糖尿病是「胰島素阻抗＋β 細胞無法代償」，兩者缺一不會發病。', 'β 細胞功能改善 ≠ β 細胞質量保存；人體證據以前者為主。', 'GLP-1 作用是葡萄糖依賴性；SU 不是。'],
    recall: { q: '為什麼 SU 比 GLP-1 RA 容易低血糖？', a: 'SU 直接關閉 K-ATP 通道，不論血糖高低都促進胰島素分泌；GLP-1 經 cAMP 放大「葡萄糖已啟動」的分泌，血糖低時作用減弱。' }
  },
  {
    id: 'alpha', n: 2, title: 'α 細胞升糖素分泌異常',
    normal: { L: '吃飯後升糖素會降下來，讓肝臟停止放糖。', S: '餐後高血糖與胰島內胰島素旁分泌抑制 α 細胞；空腹與低血糖時升糖素上升。' },
    defect: { L: '吃飯後升糖素還是很高，肝臟繼續放糖。', S: '空腹升糖素偏高，餐後升糖素不被抑制甚至上升（paradoxical hyperglucagonemia）。', C: '原因包括 α 細胞對胰島素阻抗、胰島內胰島素訊號減弱；腸道來源的升糖素也被提出。{H} 低血糖時的升糖素反應反而可能受損，增加胰島素治療者的低血糖風險。' },
    toHyper: { L: '肝臟一直被叫去放糖。', S: '升糖素/胰島素比值上升 → HGP 增加，空腹與餐後都受影響。' },
    links: { S: '與肝臟直接相連；SGLT2i 會使升糖素上升（代償性），與 DPP-4i、GLP-1 RA 合併時在機轉上互補。{H}' },
    drugs: ['glp1ra', 'tirzepatide', 'dpp4i'],
    clinical: { S: '空腹高血糖與餐後高血糖都會受影響。', C: '升糖素受體拮抗劑曾在研究中降糖，但有肝酵素上升、LDL 上升等問題，目前未上市。' },
    core: ['第二型糖尿病不只是缺胰島素，還有「升糖素太多」。', 'GLP-1 對升糖素的抑制也是葡萄糖依賴性。'],
    recall: { q: '哪兩類藥能降低餐後不適當的升糖素分泌？', a: 'GLP-1 RA（含 tirzepatide）與 DPP-4 抑制劑。' }
  },
  {
    id: 'liver', n: 3, title: '肝臟葡萄糖生成增加',
    normal: { L: '空腹時肝臟放出剛好的糖；吃飽後就停。', S: '空腹 HGP 約 2 mg/kg/min；胰島素上升可快速抑制 HGP。' },
    defect: { L: '肝臟不聽胰島素的話，晚上和空腹時放出太多糖。', S: '肝臟胰島素阻抗＋升糖素過多＋FFA 流入 → 糖質新生增加，空腹 HGP 與空腹血糖成正相關。', C: '肝臟脂肪堆積（MASLD）與肝臟胰島素阻抗密切相關；「選擇性胰島素阻抗」使抑制糖質新生的作用受損，但促脂質新生的作用仍保留，同時造成高血糖與高三酸甘油酯。{H}' },
    toHyper: { L: '早上空腹血糖高，多半是肝臟的問題。', S: '空腹高血糖的主因是 HGP 增加。' },
    links: { S: '受 β 細胞（胰島素不足）、α 細胞（升糖素過多）、脂肪（FFA）驅動；高血糖再惡化 β 細胞功能。' },
    drugs: ['metformin', 'tzd', 'insulin', 'glp1ra', 'tirzepatide', 'dpp4i'],
    clinical: { L: '早上空腹血糖偏高。', S: '空腹血糖高、常合併脂肪肝。', C: 'MASLD／MASH 合併第二型糖尿病時，pioglitazone 與 GLP-1 RA 有組織學改善的證據；是否降低肝臟結局仍在研究中。{U}' },
    core: ['空腹血糖 ≈ 肝臟輸出糖的速度。', 'Metformin 與基礎胰島素主要壓低 HGP。'],
    recall: { q: '病人早上空腹血糖高、餐後還好，最主要的病理機轉是什麼？', a: '肝臟葡萄糖生成（HGP）增加，來自肝臟胰島素阻抗與升糖素過多。' }
  },
  {
    id: 'muscle', n: 4, title: '骨骼肌葡萄糖攝取下降',
    normal: { L: '吃飯後，肌肉把大部分的糖收進去。', S: '胰島素 → IRS-1/PI3K/Akt → GLUT4 移位 → 葡萄糖攝取與肝醣合成。' },
    defect: { L: '肌肉的門鎖卡住了，鑰匙（胰島素）不好用。', S: '肌肉胰島素阻抗：IRS-1 酪胺酸磷酸化減少、GLUT4 移位與肝醣合成下降。', C: '肌肉內脂質中間產物（DAG、ceramide）活化 PKC 導致 IRS-1 絲胺酸磷酸化；粒線體功能異常的角色仍有爭議。{H} 運動經 AMPK 路徑可部分繞過缺陷。' },
    toHyper: { S: '主要導致餐後高血糖（周邊葡萄糖處置不足）。' },
    links: { S: '脂肪 FFA 增加加重肌肉阻抗；肌少症降低處置容量；β 細胞需分泌更多胰島素代償。' },
    drugs: ['tzd', 'insulin', 'metformin', 'glp1ra', 'tirzepatide', 'sglt2i'],
    clinical: { L: '餐後血糖高；肚子胖、少運動時更明顯。', S: '黑色棘皮症、腹部肥胖是胰島素阻抗的臨床線索。', C: '老年糖尿病常同時有肌少症；強力減重藥物可能同時減少瘦體組織，需搭配阻力運動與足夠蛋白質。{U}' },
    core: ['運動讓肌肉不靠胰島素也能吸收糖。', 'Pioglitazone 是直接改善肌肉胰島素敏感度最明確的口服藥。'],
    recall: { q: '為什麼運動能降低血糖，即使有胰島素阻抗？', a: '肌肉收縮經 AMPK 與鈣離子路徑讓 GLUT4 移位，不依賴胰島素訊號。' }
  },
  {
    id: 'fat', n: 5, title: '脂肪組織脂肪分解增加',
    normal: { L: '吃飽後脂肪細胞會把脂肪存好，不亂放。', S: '胰島素抑制 HSL/ATGL，餐後 FFA 下降。' },
    defect: { L: '脂肪細胞一直往外放脂肪酸，害肝臟和肌肉也變得不聽胰島素的話。', S: '脂肪組織胰島素阻抗 → 脂肪分解持續 → 血中 FFA 升高（脂毒性）。', C: '脂肪細胞肥大、缺氧、巨噬細胞浸潤與發炎，adiponectin 下降。脂毒性影響肝臟（糖質新生、脂肪肝）、肌肉（胰島素訊號）、β 細胞（分泌功能）。' },
    toHyper: { S: 'FFA 推動肝臟糖質新生，並降低肌肉葡萄糖攝取。' },
    links: { S: '是四重奏中「第四位」：連結肝臟、肌肉與 β 細胞的共同上游。' },
    drugs: ['tzd', 'insulin', 'tirzepatide'],
    clinical: { S: '內臟肥胖、高三酸甘油酯、低 HDL、脂肪肝。', C: '腰圍與內臟脂肪比 BMI 更能反映代謝風險；亞洲人在較低 BMI 即有較高風險。' },
    core: ['脂肪分解增加是肝、肌、β 細胞問題的共同上游（脂毒性）。', 'TZD 是少數直接抑制脂肪分解、重分配脂肪的口服藥。'],
    recall: { q: 'FFA 升高如何讓空腹血糖上升？', a: 'FFA 進入肝臟 β 氧化，提供能量與 acetyl-CoA，推動糖質新生，增加 HGP。' }
  },
  {
    id: 'gut', n: 6, title: '腸泌素效應下降',
    normal: { L: '吃東西時腸道會先通知胰臟準備胰島素。', S: '口服葡萄糖的胰島素反應約 50–70% 來自 GLP-1、GIP。' },
    defect: { L: '腸道的「預告信」效果變差了。', S: '第二型糖尿病腸泌素效應明顯降低：主要是 β 細胞對 GIP 反應減弱，GLP-1 分泌可能正常或輕度下降。', C: 'GLP-1 在藥理濃度下仍能有效刺激胰島素並抑制升糖素，這是 GLP-1 RA 的治療基礎。腸道菌相、膽酸等其他腸道因素也被研究中。{H}' },
    toHyper: { S: '餐後胰島素反應延遲且不足 → 餐後高血糖。' },
    links: { S: '直接影響 β 細胞（胰島素）、α 細胞（升糖素）與大腦（飽足）。' },
    drugs: ['glp1ra', 'tirzepatide', 'dpp4i', 'agi', 'metformin'],
    clinical: { S: '餐後高血糖明顯。' },
    core: ['DPP-4i 提高「自己的」腸泌素約 2–3 倍；GLP-1 RA 給的是藥理濃度，作用更強。', 'α-glucosidase inhibitor 作用在碳水化合物吸收，不是直接修正腸泌素缺陷。'],
    recall: { q: '腸泌素效應的定義是什麼？', a: '同樣的血糖曲線下，口服葡萄糖比靜脈葡萄糖引起更多胰島素分泌，差異來自腸道分泌的 GLP-1 與 GIP。' }
  },
  {
    id: 'kidney', n: 7, title: '腎臟葡萄糖再吸收增加',
    normal: { L: '腎臟把過濾出來的糖全部撿回來，所以尿裡沒糖。', S: 'SGLT2 約再吸收 90% 過濾的葡萄糖，腎閾值約 180 mg/dL。' },
    defect: { L: '腎臟撿糖撿太多，讓血糖降不下來。', S: '糖尿病時 SGLT2 表現與最大再吸收量（TmG）上升，腎閾值上調。', C: '這原本是「保存能量」的適應，在高血糖時反而維持高血糖。此缺陷不是高血糖的起因，而是維持者。' },
    toHyper: { S: '本應從尿排出的葡萄糖被留在血中。' },
    links: { S: 'SGLT2 抑制減少葡萄糖毒性，間接改善 β 細胞功能與肌肉胰島素敏感度；但會代償性增加升糖素與 HGP。{I}' },
    drugs: ['sglt2i'],
    clinical: { S: '一般沒有症狀。', C: 'SGLT2i 的心腎保護遠超過其降糖作用；在 eGFR 下降時降糖效果減弱，但心腎效益仍保留。{P}[[dapackd]][[empakidney]]' },
    core: ['SGLT2i 的降糖幅度取決於過濾量：eGFR 低時降糖弱，但心腎保護仍在。', 'SGLT2i 是唯一主要作用在腎臟的降血糖藥。'],
    recall: { q: '為什麼 eGFR 降低時 SGLT2i 降血糖效果變差，卻仍建議用於 CKD？', a: '降糖作用取決於過濾的葡萄糖量；心腎保護主要經血行動力學（管腎小球回饋）等非降糖機轉，並有 DAPA-CKD、EMPA-KIDNEY 等結果研究支持。' }
  },
  {
    id: 'brain', n: 8, title: '腦部代謝及食慾調控異常',
    normal: { L: '吃飽了，大腦就說「飽了」。', S: '下視丘整合 leptin、胰島素、GLP-1 等訊號調節食慾與能量消耗。' },
    defect: { L: '大腦接收「飽了」的訊號變差，容易吃多、變胖。', S: '中樞胰島素／leptin 阻抗，食慾調控異常 → 體重增加 → 胰島素阻抗加重。', C: 'DeFronzo 提出的「神經傳導物質失調」包括多巴胺張力等，人體證據多為間接（影像、介入研究）。{H} Bromocriptine-QR 據此設計，但台灣未上市。' },
    toHyper: { S: '經由體重增加與交感張力等途徑間接造成高血糖。' },
    links: { S: '體重上升 → 脂肪、肌肉、肝臟阻抗都加重。' },
    drugs: ['glp1ra', 'tirzepatide'],
    clinical: { L: '很難控制食量、體重越來越重。', S: '肥胖與暴食傾向。' },
    core: ['GLP-1 RA 與 tirzepatide 經中樞作用降低食慾，是主要減重機轉。', '腦部異常的機轉證據最不完整。'],
    recall: { q: '八重奏中哪一個缺陷的人體證據最不完整？為什麼仍值得治療？', a: '大腦（神經傳導物質失調）；證據多間接，但食慾與體重控制直接影響胰島素阻抗，GLP-1 類藥物有明確減重結果。' }
  }
];
DM.octetById = {};
DM.octet.forEach(o => { DM.octetById[o.id] = o; });

/* 惡性循環：節點與箭頭（用於 Module 2 循環圖） */
DM.cycle = [
  { from: '胰島素阻抗', to: 'β 細胞代償性過勞', note: '需要分泌更多胰島素' },
  { from: 'β 細胞代償性過勞', to: '胰島素相對不足', note: '第一相分泌先消失' },
  { from: '胰島素相對不足', to: '高血糖', note: 'HGP↑、周邊攝取↓' },
  { from: '高血糖', to: '葡萄糖毒性', note: '高血糖本身損傷 β 細胞並加重阻抗' },
  { from: '葡萄糖毒性', to: '胰島素阻抗', note: '形成惡性循環' }
];
DM.cycle2 = '脂肪分解 ↑ → FFA ↑（脂毒性）同時加重肝、肌阻抗與 β 細胞功能異常；升糖素過多與腎臟再吸收增加則「維持」高血糖。';
