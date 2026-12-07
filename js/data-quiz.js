/* 測驗題庫與字卡。題目只考本站資料中有來源的內容。
   tag：physiology / octet / 藥物 id / combo / clinical；lvl：最低適用模式 */
window.DM = window.DM || {};

DM.quiz = [
  { id: 'q1', tag: 'physiology', lvl: 'lay', q: '空腹（一晚沒吃東西）時，血糖主要從哪裡來？', o: ['腸道吸收', '肝臟釋放', '肌肉釋放', '腎臟過濾'], a: 1, e: '空腹時血糖主要來自肝臟的肝醣分解與糖質新生；肌肉缺乏 G6Pase，不能把葡萄糖釋放回血液。' },
  { id: 'q2', tag: 'physiology', lvl: 'stu', q: '餐後胰島素刺激的葡萄糖攝取，在 clamp 研究中主要由哪個組織負責？', o: ['大腦', '脂肪', '骨骼肌', '紅血球'], a: 2, e: 'Clamp 條件下骨骼肌處理約 80% 以上胰島素刺激的葡萄糖；真實進食時比例較低（約三分之一），需區分實驗條件與生理狀態。' },
  { id: 'q3', tag: 'physiology', lvl: 'stu', q: '腎臟近端小管中，哪個轉運蛋白負責大部分（約 90%）葡萄糖再吸收？', o: ['SGLT1', 'SGLT2', 'GLUT4', 'GLUT2'], a: 1, e: 'S1/S2 段 SGLT2 高容量、低親和力，負責約 90%；S3 段 SGLT1 約 10%。' },
  { id: 'q4', tag: 'physiology', lvl: 'stu', q: '腸泌素效應（incretin effect）指的是？', o: ['腸道吸收葡萄糖速度變快', '口服葡萄糖比等血糖的靜脈葡萄糖引起更多胰島素分泌', '腸道直接分泌胰島素', 'GLP-1 增加胃排空'], a: 1, e: '口服與靜脈葡萄糖在血糖相同時，胰島素反應的差異來自 GLP-1 與 GIP，健康人中約佔 50–70%。' },
  { id: 'q5', tag: 'physiology', lvl: 'clin', q: '關於 β 細胞的胰島素分泌，下列何者正確？', o: ['SU 的作用依賴血糖高低', 'GLP-1 經 cAMP 放大葡萄糖已啟動的分泌', 'K-ATP 通道開啟會引起胰島素分泌', '第二型糖尿病最先消失的是第二相分泌'], a: 1, e: 'ATP/ADP 上升使 K-ATP 關閉 → 去極化 → Ca²⁺ 流入。SU 直接關閉 K-ATP（不依賴血糖）；最早消失的是第一相。' },
  { id: 'q6', tag: 'octet', lvl: 'lay', q: '「三少五多」中的「三少」是哪三項？', o: ['胰島素分泌、肌肉攝糖、腸泌素效應', '升糖素、肝臟產糖、脂肪分解', '腎臟再吸收、大腦食慾、胰島素', '肝臟、腎臟、大腦'], a: 0, e: '三少：β 細胞胰島素分泌↓、肌肉葡萄糖攝取↓、腸泌素效應↓。五多：升糖素↑、肝臟產糖↑、脂肪分解↑、腎臟再吸收↑、大腦食慾調控異常。' },
  { id: 'q7', tag: 'octet', lvl: 'stu', q: '病人早上空腹血糖高，最主要反映哪個缺陷？', o: ['肌肉葡萄糖攝取下降', '肝臟葡萄糖生成增加', '腸泌素效應下降', '大腦食慾異常'], a: 1, e: '空腹血糖與肝臟葡萄糖產生（HGP）速率高度相關。' },
  { id: 'q8', tag: 'octet', lvl: 'stu', q: '游離脂肪酸（FFA）升高造成高血糖的主要途徑不包括？', o: ['推動肝臟糖質新生', '干擾肌肉胰島素訊號', 'β 細胞脂毒性', '直接增加腎臟 SGLT2 表現'], a: 3, e: 'FFA 經肝、肌、β 細胞三條路徑惡化血糖；增加 SGLT2 表現不是 FFA 的已知主要作用。' },
  { id: 'q9', tag: 'octet', lvl: 'clin', q: '關於「β 細胞保護」，下列敘述何者最嚴謹？', o: ['DPP-4i 已證實能保存人類 β 細胞質量', 'HOMA-B 改善等同 β 細胞質量增加', '人體證據多為 β 細胞功能指標改善，質量保存多來自動物研究', 'SU 可保護 β 細胞'], a: 2, e: '功能 ≠ 質量。人體難以直接測量 β 細胞質量，動物研究不可直接等同人體臨床效益。' },
  { id: 'q10', tag: 'metformin', lvl: 'stu', q: 'Metformin 的主要降血糖機轉是？', o: ['刺激胰島素分泌', '降低肝臟葡萄糖生成', '抑制腎臟葡萄糖再吸收', '延緩胃排空'], a: 1, e: '主要是降低 HGP；不刺激胰島素分泌，因此單用不造成低血糖。' },
  { id: 'q11', tag: 'metformin', lvl: 'clin', q: 'eGFR 38 mL/min/1.73m² 的新診斷病人，關於 metformin 何者正確？', o: ['可以正常劑量開始', '不建議開始使用', '絕對禁用且應立即停藥（已在使用者）', '只能用 XR 劑型'], a: 1, e: 'eGFR 30–45 不建議開始；已在使用者評估風險並減量；eGFR <30 禁用（FDA 仿單）。' },
  { id: 'q12', tag: 'metformin', lvl: 'lay', q: '長期吃 metformin 要定期注意哪種維生素？', o: ['維生素 C', '維生素 B12', '維生素 D', '維生素 K'], a: 1, e: '長期使用可能造成 B12 缺乏，可能加重周邊神經病變。' },
  { id: 'q13', tag: 'sglt2i', lvl: 'stu', q: 'SGLT2 抑制劑最常見的感染副作用是？', o: ['肺炎', '生殖器黴菌感染', '蜂窩性組織炎', '腸胃炎'], a: 1, e: '尿糖增加使生殖器黴菌感染增加，女性較多。' },
  { id: 'q14', tag: 'sglt2i', lvl: 'clin', q: '使用 empagliflozin 的病人預定下週接受腹部手術，建議？', o: ['照常使用', '術前至少 3 天停藥', '手術當天早上停即可', '改成加倍劑量'], a: 1, e: 'FDA 仿單：canagliflozin、dapagliflozin、empagliflozin 術前至少 3 天停藥，ertugliflozin 至少 4 天，以降低正常血糖酮酸中毒風險。' },
  { id: 'q15', tag: 'sglt2i', lvl: 'clin', q: '哪項 SGLT2i 試驗的主要 MACE 終點未顯示降低（僅不劣性）？', o: ['EMPA-REG OUTCOME', 'CANVAS', 'DECLARE-TIMI 58', 'CREDENCE'], a: 2, e: 'DECLARE 的 MACE 未降低（HR 0.93），但心血管死亡或心衰竭住院下降；VERTIS CV 也只達不劣性。同類藥結果不一定相同。' },
  { id: 'q16', tag: 'sglt2i', lvl: 'clin', q: 'SGLT2i 開始使用後 eGFR 下降 4 mL/min，最適當的處置是？', o: ['立即停藥', '屬預期的血行動力學變化，繼續使用並追蹤', '加倍劑量', '改用 SU'], a: 1, e: '管腎小球回饋恢復造成早期 eGFR 短暫下降，與長期腎保護一致；應排除容積不足等其他原因。' },
  { id: 'q17', tag: 'glp1ra', lvl: 'stu', q: 'GLP-1 RA 單用低血糖風險低的原因是？', o: ['不影響胰島素', '其胰島素刺激與升糖素抑制都是葡萄糖依賴性', '只作用在腎臟', '會增加升糖素'], a: 1, e: 'GLP-1R 經 cAMP 放大由葡萄糖啟動的分泌；血糖低時作用減弱。' },
  { id: 'q18', tag: 'glp1ra', lvl: 'clin', q: '下列哪個 GLP-1 RA 心血管結果試驗未顯示 MACE 降低？', o: ['LEADER', 'SUSTAIN-6', 'REWIND', 'ELIXA'], a: 3, e: 'ELIXA（lixisenatide）中性；EXSCEL 也未達優越。不能把單一藥物結果外推到全類。' },
  { id: 'q19', tag: 'glp1ra', lvl: 'clin', q: 'GLP-1 RA 的禁忌症是？', o: ['第二型糖尿病合併 CKD', '甲狀腺髓質癌或 MEN2 病史', 'BMI >30', '曾有心肌梗塞'], a: 1, e: '本人或家族 MTC／MEN2 禁用（囓齒類 C 細胞腫瘤的發現，人體風險不確定）。' },
  { id: 'q20', tag: 'glp1ra', lvl: 'clin', q: '第二型糖尿病合併 CKD，哪個試驗證實 semaglutide 降低腎臟複合終點？', o: ['FLOW', 'SELECT', 'SUSTAIN-6', 'PIONEER 6'], a: 0, e: 'FLOW（2024）主要腎臟複合終點 HR 0.76。SELECT 是無糖尿病的肥胖族群。' },
  { id: 'q21', tag: 'tirzepatide', lvl: 'clin', q: 'SURPASS-CVOT 的設計重點是？', o: ['tirzepatide 對安慰劑優越', '以 dulaglutide 為對照的 MACE 不劣性試驗', '腎臟結果試驗', '只納入無糖尿病者'], a: 1, e: '對照組本身有心血管效益，因此「不劣性」意義與「對安慰劑優越」不同。' },
  { id: 'q22', tag: 'tzd', lvl: 'stu', q: 'Pioglitazone 禁用於？', o: ['脂肪肝', 'NYHA III–IV 心衰竭', '曾中風', 'CKD stage 3'], a: 1, e: 'TZD 造成鈉水滯留，心衰竭（尤其 NYHA III–IV）禁用。' },
  { id: 'q23', tag: 'tzd', lvl: 'stu', q: 'TZD 作用的受體是？', o: ['GLP-1R', 'PPAR-γ', 'SUR1', 'Insulin receptor'], a: 1, e: 'PPAR-γ 核受體，調控脂肪細胞分化與脂肪儲存，作用需數週。' },
  { id: 'q24', tag: 'dpp4i', lvl: 'clin', q: '哪個 DPP-4i 在試驗中有心衰竭住院增加的訊號？', o: ['Sitagliptin', 'Linagliptin', 'Saxagliptin', 'Vildagliptin'], a: 2, e: 'SAVOR-TIMI 53：saxagliptin 心衰竭住院 HR 1.27；TECOS（sitagliptin）未增加。' },
  { id: 'q25', tag: 'dpp4i', lvl: 'stu', q: '腎功能不全時不需調整劑量的 DPP-4i 是？', o: ['Sitagliptin', 'Linagliptin', 'Saxagliptin', 'Alogliptin'], a: 1, e: 'Linagliptin 主要經膽道排除。' },
  { id: 'q26', tag: 'su', lvl: 'stu', q: '老人應避免的 SU 是？', o: ['Gliclazide', 'Glipizide', 'Glyburide（glibenclamide）', 'Glimepiride'], a: 2, e: 'Glyburide 作用長、低血糖風險最高，Beers criteria 建議老人避免。' },
  { id: 'q27', tag: 'agi', lvl: 'lay', q: '吃 acarbose 又合併其他藥的人發生低血糖，應該吃什麼？', o: ['方糖（蔗糖）', '白飯', '葡萄糖', '餅乾'], a: 2, e: 'Acarbose 抑制雙醣與澱粉分解，蔗糖、澱粉吸收慢；要用葡萄糖。' },
  { id: 'q28', tag: 'insulin', lvl: 'clin', q: '哪個情況最提示 overbasalization？', o: ['基礎胰島素 0.2 U/kg/day', '基礎胰島素 0.7 U/kg/day、睡前到早上血糖落差大、夜間低血糖', '空腹血糖 110 mg/dL', '餐後血糖 160 mg/dL'], a: 1, e: '基礎劑量 >0.5 U/kg/day、bedtime–AM 差大、低血糖或高變異——應加 GLP-1 RA 或餐時胰島素。' },
  { id: 'q29', tag: 'insulin', lvl: 'stu', q: '下列何者是一開始就應考慮胰島素的情況？', o: ['HbA1c 7.2% 無症狀', '多尿多喝、體重快速下降、血糖 350 mg/dL', 'BMI 32', 'eGFR 55'], a: 1, e: '分解代謝症狀或 HbA1c ≥10%、血糖 ≥300 mg/dL 時應考慮胰島素；也要排除 DKA／HHS 與第一型糖尿病。' },
  { id: 'q30', tag: 'combo', lvl: 'stu', q: '為什麼不建議 GLP-1 RA 合併 DPP-4i？', o: ['兩者會產生毒性代謝物', '兩者作用路徑重疊，額外效益很小', 'DPP-4i 會讓 GLP-1 RA 失效', '會造成乳酸中毒'], a: 1, e: 'GLP-1 RA 已提供藥理濃度的受體刺激並抵抗 DPP-4 分解，加 DPP-4i 只增加費用與藥物負擔。' },
  { id: 'q31', tag: 'combo', lvl: 'clin', q: 'SGLT2i＋DPP-4i 合併時，HbA1c 降幅通常？', o: ['等於兩者相加', '大於兩者相加', '小於兩者相加', '比單用任一藥都差'], a: 2, e: '臨床試驗觀察到 less than additive；機轉互補（DPP-4i 抵消升糖素上升）不保證療效相加。' },
  { id: 'q32', tag: 'combo', lvl: 'clin', q: '「Drug A 涵蓋 6 個八重奏缺陷，Drug B 只涵蓋 1 個，所以 A 一定比較好」這個推論的問題是？', o: ['沒有問題', '涵蓋機轉數量不等於降糖幅度或心腎結果；需看臨床結果證據', 'B 一定比較好', '八重奏不重要'], a: 1, e: 'SGLT2i 只作用在腎臟，卻有最一致的心衰竭與腎臟結果證據。' },
  { id: 'q33', tag: 'clinical', lvl: 'clin', q: 'ACCORD 試驗告訴我們什麼？', o: ['HbA1c 越低越好', '高心血管風險病人強化控糖至 <6% 增加死亡', 'Metformin 降低死亡', 'SGLT2i 降低心衰竭'], a: 1, e: 'HbA1c 下降不等於死亡率下降；目標需個人化。' },
  { id: 'q34', tag: 'clinical', lvl: 'clin', q: 'HFrEF 合併第二型糖尿病、HbA1c 6.9%，SGLT2i？', o: ['HbA1c 已達標，不需要', '建議使用，與 HbA1c 無關', '只在 HbA1c >8% 時用', '禁忌'], a: 1, e: 'SGLT2i 用於心衰竭是為了心衰竭結果（DAPA-HF、EMPEROR-Reduced），與 HbA1c 無關。' },
  { id: 'q35', tag: 'clinical', lvl: 'stu', q: '使用類固醇（早上 prednisolone）的病人，高血糖最常出現在？', o: ['清晨空腹', '下午到傍晚的餐後', '半夜', '全天平均升高'], a: 1, e: '早上口服中效類固醇的高血糖高峰多在下午到傍晚，空腹血糖可能正常；監測與治療時間要配合（例如早上 NPH）。' }
];

/* 字卡：自動從八重奏主動回憶題與藥物口訣產生，另加以下重點卡 */
DM.extraCards = [
  { id: 'c-octet', f: '八重奏（Ominous Octet）的八個器官／細胞？', b: 'β 細胞、α 細胞、肝臟、骨骼肌、脂肪、腸道、腎臟、大腦。口訣「三少五多」。' },
  { id: 'c-hypo1515', f: '清醒病人低血糖的 15–15 法則？', b: '血糖 <70 mg/dL：吃 15–20 g 葡萄糖（或等量速效碳水），15 分鐘後再測；仍低就重複；恢復後吃正餐或點心。[[g:ada26-6]]' },
  { id: 'c-a1c-older', f: '老年人 HbA1c 目標的個人化原則？', b: '健康、認知功能好者可較嚴格；多重慢性病、認知或功能受損者可放寬（如 <8.0%）；末期或極複雜者避免依賴 HbA1c，以避免低血糖與症狀為主。[[g:ada26-13]]' },
  { id: 'c-egfr', f: 'Metformin 與 SGLT2i 的 eGFR 關鍵數字？', b: 'Metformin：<30 禁用、30–45 不新開始。SGLT2i（心腎保護）：≥20 可開始，可持續使用。[[g:kdigo22]]' },
  { id: 'c-func-mass', f: '「β 細胞功能改善」與「β 細胞質量保存」的差別？', b: '功能指標（HOMA-B、disposition index）可在人體測量並可逆；質量人體難以直接測量，證據多來自動物與屍檢，兩者不可等同。' },
  { id: 'c-class', f: '為什麼不能把單一藥物的結果外推到全類？', b: '例：GLP-1 RA 中 ELIXA、EXSCEL 未證實心血管效益；SGLT2i 中 DECLARE、VERTIS CV 的 MACE 未降低；DPP-4i 中只有 saxagliptin 有心衰竭訊號。' }
];
