/* 逐步機轉圖解：資料驅動的節點－箭頭圖，每一步揭露或強調部分元件
   節點 kind：organ（帶器官色）、mol（分子）、enz（酵素／轉運蛋白）、hor（荷爾蒙）、drug（藥物）、bad（病理）、note
   箭頭 k：flow（物質流向）、hor（荷爾蒙訊號）、inh（抑制 ⊣）、drug（藥物作用）、bad（病理） ；w：相對粗細（概念上，不是測量值）
   步驟：show 新出現、hi 強調、bad 標為異常、drug 標為藥物、x 在箭頭上打叉、hide 隱藏、w 改變箭頭粗細 */
window.DM = window.DM || {};
(function () {
  const C = { flow: '#d99a0b', hor: '#0f9a8f', inh: 'var(--path)', drug: 'var(--drug)', bad: 'var(--path)', gcg: '#7b5cc4', inc: '#3f8f5a', ffa: '#8c7b2a' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 圖解資料 ---------- */
  const D = {};

  D.liver = {
    title: '肝臟：肝醣分解 vs 糖質新生', w: 640, h: 380,
    nodes: [
      { id: 'cell', x: 20, y: 40, w: 470, h: 320, kind: 'frame', label: '肝細胞', org: 'liver' },
      { id: 'gly', x: 50, y: 80, w: 110, h: 40, kind: 'mol', label: '肝醣（庫存）' },
      { id: 'g1p', x: 50, y: 160, w: 110, h: 34, kind: 'mol', label: 'G1P' },
      { id: 'sub', x: 300, y: 70, w: 170, h: 52, kind: 'mol', label: '乳酸・丙胺酸・甘油', sub: '（原料，來自肌肉與脂肪）' },
      { id: 'pep', x: 320, y: 160, w: 130, h: 34, kind: 'enz', label: 'PEPCK 等酵素' },
      { id: 'g6p', x: 190, y: 230, w: 110, h: 36, kind: 'mol', label: 'G6P' },
      { id: 'g6pase', x: 190, y: 300, w: 110, h: 34, kind: 'enz', label: 'G6Pase' },
      { id: 'blood', x: 520, y: 290, w: 100, h: 54, kind: 'organ', label: '血液', sub: '葡萄糖', org: 'hub' },
      { id: 'ins', x: 520, y: 40, w: 100, h: 34, kind: 'hor', label: '胰島素', color: C.hor },
      { id: 'gcg', x: 520, y: 120, w: 100, h: 34, kind: 'hor', label: '升糖素', color: C.gcg },
      { id: 'met', x: 520, y: 200, w: 100, h: 34, kind: 'drug', label: 'Metformin' }
    ],
    edges: [
      { id: 'e1', from: 'gly', to: 'g1p', k: 'flow', label: '肝醣分解' },
      { id: 'e2', from: 'g1p', to: 'g6p', k: 'flow' },
      { id: 'e3', from: 'sub', to: 'pep', k: 'flow', label: '糖質新生' },
      { id: 'e4', from: 'pep', to: 'g6p', k: 'flow' },
      { id: 'e5', from: 'g6p', to: 'g6pase', k: 'flow' },
      { id: 'e6', from: 'g6pase', to: 'blood', k: 'flow', label: '釋出', w: 2 },
      { id: 'e7', from: 'blood', to: 'g6p', k: 'flow', label: '餐後攝取→存成肝醣', via: [[400, 255]] },
      { id: 'e8', from: 'g6p', to: 'gly', k: 'flow', label: '肝醣合成', via: [[36, 248], [36, 100]] },
      { id: 'gcgA', from: 'gcg', to: 'pep', k: 'hor', color: C.gcg },
      { id: 'gcgB', from: 'gcg', to: 'e1', k: 'hor', color: C.gcg, via: [[505, 60], [200, 60], [200, 140]], toPt: [112, 140] },
      { id: 'insA', from: 'ins', to: 'pep', k: 'inh', via: [[490, 57], [490, 170]], toPt: [454, 170] },
      { id: 'metA', from: 'met', to: 'pep', k: 'drug', via: [[470, 217], [470, 188]], toPt: [454, 188] }
    ],
    steps: [
      { show: ['cell', 'gly', 'g1p', 'g6p', 'g6pase', 'blood', 'e1', 'e2', 'e5', 'e6'], hi: ['gly', 'e1'], cap: '空腹早期：先動用庫存。肝醣 → G1P → G6P → G6Pase 去掉磷酸 → 葡萄糖釋出到血中。快，但庫存有限。' },
      { show: ['sub', 'pep', 'e3', 'e4'], hi: ['sub', 'pep', 'e3'], cap: '用原料重新生產：乳酸、丙胺酸、甘油經 PEPCK 等酵素做成葡萄糖。空腹越久，這條路佔比越高。肌肉沒有 G6Pase，所以肌肝醣不能放回血中。' },
      { show: ['gcg', 'gcgA', 'gcgB'], hi: ['gcg'], cap: '控制：升糖素（空腹時較高）同時推動肝醣分解與糖質新生。' },
      { show: ['ins', 'insA', 'e7', 'e8'], hi: ['ins', 'insA', 'e7', 'e8'], w: { e6: 0.6, e7: 2 }, cap: '正常餐後：胰島素抑制產糖，肝臟反過來攝取葡萄糖、合成肝醣。同一個器官，方向切換——這就是「雙向水庫」。' },
      { bad: ['insA', 'e6', 'gcg'], w: { e6: 2.6, e7: 0.6, e3: 2 }, x: ['insA'], cap: '第二型糖尿病：胰島素的抑制作用變弱（肝臟胰島素阻抗），升糖素偏高，脂肪酸供應能量與甘油 → 血糖已高，肝臟仍持續放糖。' },
      { show: ['met', 'metA'], drug: ['met', 'metA'], w: { e6: 1.4, e3: 1 }, cap: 'Metformin：主要降低肝臟葡萄糖生成（以糖質新生為主）。分子機轉仍有多種假說；它不刺激胰島素分泌，所以單用很少低血糖。' }
    ]
  };

  D.glut4 = {
    title: '胰島素訊號與 GLUT4 移位（肌肉細胞）', w: 640, h: 380,
    nodes: [
      { id: 'cell', x: 20, y: 80, w: 600, h: 280, kind: 'frame', label: '骨骼肌細胞', org: 'muscle' },
      { id: 'ins', x: 40, y: 14, w: 90, h: 34, kind: 'hor', label: '胰島素', color: C.hor },
      { id: 'ir', x: 40, y: 92, w: 90, h: 34, kind: 'enz', label: '胰島素受體' },
      { id: 'irs', x: 40, y: 160, w: 90, h: 32, kind: 'enz', label: 'IRS-1' },
      { id: 'pi3k', x: 40, y: 220, w: 90, h: 32, kind: 'enz', label: 'PI3K' },
      { id: 'akt', x: 40, y: 280, w: 90, h: 32, kind: 'enz', label: 'Akt → AS160' },
      { id: 'ves', x: 230, y: 260, w: 120, h: 44, kind: 'mol', label: 'GLUT4 囊泡', sub: '（平時在細胞內）' },
      { id: 'g4', x: 250, y: 84, w: 90, h: 34, kind: 'enz', label: 'GLUT4 在膜上' },
      { id: 'glc', x: 250, y: 14, w: 90, h: 34, kind: 'mol', label: '葡萄糖' },
      { id: 'gly', x: 390, y: 110, w: 120, h: 36, kind: 'mol', label: '肝醣（自用）' },
      { id: 'ex', x: 470, y: 14, w: 140, h: 34, kind: 'hor', label: '肌肉收縮（運動）', color: C.inc },
      { id: 'ampk', x: 470, y: 200, w: 140, h: 34, kind: 'enz', label: 'AMPK・Ca²⁺' },
      { id: 'ffa', x: 160, y: 160, w: 120, h: 34, kind: 'bad', label: 'DAG・ceramide' },
    ],
    edges: [
      { id: 'a', from: 'ins', to: 'ir', k: 'hor', color: C.hor },
      { id: 'b', from: 'ir', to: 'irs', k: 'hor', color: C.hor },
      { id: 'c', from: 'irs', to: 'pi3k', k: 'hor', color: C.hor },
      { id: 'd', from: 'pi3k', to: 'akt', k: 'hor', color: C.hor },
      { id: 'e', from: 'akt', to: 'ves', k: 'hor', color: C.hor },
      { id: 'f', from: 'ves', to: 'g4', k: 'flow', label: '移到細胞膜' },
      { id: 'g', from: 'glc', to: 'g4', k: 'flow', w: 2 },
      { id: 'h', from: 'g4', to: 'gly', k: 'flow', label: '磷酸化→肝醣', w: 2 },
      { id: 'i', from: 'ex', to: 'ampk', k: 'hor', color: C.inc },
      { id: 'j', from: 'ampk', to: 'ves', k: 'hor', color: C.inc, label: '不需胰島素' },
      { id: 'k', from: 'ffa', to: 'irs', k: 'inh' }
    ],
    steps: [
      { show: ['cell', 'ins', 'ir'], hi: ['ins', 'a'], cap: '胰島素結合細胞膜上的胰島素受體（一種酪胺酸激酶）。比喻：有人在門外敲門。' },
      { show: ['a', 'irs', 'pi3k', 'akt', 'b', 'c', 'd'], hi: ['irs', 'pi3k', 'akt'], cap: '訊號往細胞內傳：IRS-1 → PI3K → Akt（再經 AS160）。這段就是「受體後訊息傳遞」，胰島素阻抗主要壞在這裡。' },
      { show: ['ves', 'e', 'f', 'g4'], hi: ['ves', 'f', 'g4'], cap: 'GLUT4 平時藏在細胞內囊泡；Akt 訊號讓囊泡移到細胞膜。比喻：把藏在屋裡的入口搬到門口。' },
      { show: ['glc', 'g', 'h', 'gly'], hi: ['g', 'h'], cap: '葡萄糖經 GLUT4 進入，被磷酸化後存成肝醣。肌肉沒有 G6Pase，這些肝醣只供自己使用。' },
      { show: ['ffa', 'k'], bad: ['ffa', 'k', 'g4'], w: { g: 0.6, h: 0.6, f: 0.6 }, x: ['c'], cap: '胰島素阻抗：肌肉內脂質中間產物（DAG、ceramide）干擾 IRS-1 訊號 → GLUT4 搬出來得少 → 餐後葡萄糖流出變窄。' },
      { show: ['ex', 'ampk', 'i', 'j'], hi: ['ex', 'ampk', 'j'], w: { g: 1.6, f: 1.4 }, cap: '運動：肌肉收縮經 AMPK 與鈣離子，不靠胰島素也能讓 GLUT4 移位——這是胰島素阻抗病人運動仍能降血糖的原因。' }
    ]
  };

  D.islet = {
    title: 'β 細胞如何感測血糖並分泌胰島素', w: 640, h: 400,
    nodes: [
      { id: 'cell', x: 20, y: 50, w: 430, h: 330, kind: 'frame', label: 'β 細胞', org: 'beta' },
      { id: 'glc', x: 40, y: 6, w: 100, h: 32, kind: 'mol', label: '血中葡萄糖' },
      { id: 'gk', x: 40, y: 90, w: 140, h: 34, kind: 'enz', label: 'Glucokinase', sub: '（葡萄糖感測器）' },
      { id: 'atp', x: 40, y: 170, w: 140, h: 34, kind: 'mol', label: 'ATP/ADP ↑' },
      { id: 'katp', x: 230, y: 170, w: 120, h: 34, kind: 'enz', label: 'K-ATP 通道關閉' },
      { id: 'dep', x: 230, y: 240, w: 120, h: 34, kind: 'mol', label: '膜去極化' },
      { id: 'ca', x: 230, y: 310, w: 120, h: 34, kind: 'enz', label: 'Ca²⁺ 流入' },
      { id: 'gran', x: 40, y: 300, w: 140, h: 44, kind: 'mol', label: '胰島素顆粒胞吐' },
      { id: 'insO', x: 480, y: 300, w: 140, h: 44, kind: 'hor', label: '胰島素 → 門靜脈', color: C.hor },
      { id: 'glp', x: 480, y: 60, w: 140, h: 34, kind: 'hor', label: 'GLP-1／GIP', color: C.inc },
      { id: 'camp', x: 480, y: 140, w: 140, h: 34, kind: 'enz', label: 'cAMP 放大' },
      { id: 'su', x: 260, y: 90, w: 140, h: 34, kind: 'drug', label: 'SU／glinide' },
      { id: 'alpha', x: 480, y: 220, w: 140, h: 40, kind: 'organ', label: 'α 細胞', sub: '升糖素', org: 'alpha' }
    ],
    edges: [
      { id: 'a', from: 'glc', to: 'gk', k: 'flow' },
      { id: 'b', from: 'gk', to: 'atp', k: 'flow' },
      { id: 'c', from: 'atp', to: 'katp', k: 'hor', color: 'var(--navy)' },
      { id: 'd', from: 'katp', to: 'dep', k: 'hor', color: 'var(--navy)' },
      { id: 'e', from: 'dep', to: 'ca', k: 'hor', color: 'var(--navy)' },
      { id: 'f', from: 'ca', to: 'gran', k: 'hor', color: 'var(--navy)' },
      { id: 'g', from: 'gran', to: 'insO', k: 'hor', color: C.hor, w: 2, via: [[110, 368], [550, 368]] },
      { id: 'h', from: 'glp', to: 'camp', k: 'hor', color: C.inc },
      { id: 'i', from: 'camp', to: 'gran', k: 'hor', color: C.inc, label: '只放大已啟動的分泌', via: [[420, 157], [420, 292], [196, 292]] },
      { id: 'j', from: 'su', to: 'katp', k: 'drug', label: '直接關閉' },
      { id: 'k', from: 'insO', to: 'alpha', k: 'inh', label: '旁分泌抑制' }
    ],
    steps: [
      { show: ['cell', 'glc', 'gk', 'a'], hi: ['gk'], cap: '葡萄糖進入 β 細胞，被 glucokinase 磷酸化。Glucokinase 的特性讓「分泌量跟著血糖走」，它就是恆溫器的感測器。' },
      { show: ['atp', 'b'], hi: ['atp'], cap: '葡萄糖代謝產生 ATP，ATP/ADP 比值上升——細胞「感覺到能量變多」。' },
      { show: ['katp', 'c', 'dep', 'd'], hi: ['katp', 'dep'], cap: 'ATP 關閉 K-ATP 通道（SUR1/Kir6.2）→ 鉀離子出不去 → 細胞膜去極化。' },
      { show: ['ca', 'e', 'gran', 'f', 'insO', 'g'], hi: ['ca', 'gran', 'g'], cap: '電壓門控鈣通道打開，Ca²⁺ 流入，觸發胰島素顆粒胞吐。分泌分成第一相（快）與第二相（持續），第二型糖尿病最早失去第一相。' },
      { show: ['alpha', 'k'], hi: ['alpha', 'k'], cap: '胰島素（與 Zn²⁺、GABA、體抑素）在胰島內抑制 α 細胞。血糖高、胰島素多時升糖素應該下降；第二型糖尿病時這個抑制變差。' },
      { show: ['glp', 'camp', 'h', 'i'], hi: ['glp', 'camp', 'i'], cap: '腸泌素 GLP-1／GIP 經 cAMP「放大」已被葡萄糖啟動的分泌——像調大音量，前提是要先有聲音。這是葡萄糖依賴性。' },
      { show: ['su', 'j'], drug: ['su', 'j'], cap: 'SU 與 glinide 直接結合 SUR1、關閉 K-ATP，跳過葡萄糖感測——像直接按下按鈕，血糖低時也會分泌，因此較容易低血糖。' }
    ]
  };

  D.incretin = {
    title: 'GLP-1、GIP 與 DPP-4 的關係', w: 640, h: 380,
    nodes: [
      { id: 'meal', x: 20, y: 20, w: 130, h: 36, kind: 'mol', label: '進食（營養素）' },
      { id: 'k', x: 20, y: 100, w: 130, h: 40, kind: 'organ', label: 'K 細胞', sub: '十二指腸 → GIP', org: 'gut' },
      { id: 'l', x: 20, y: 170, w: 130, h: 40, kind: 'organ', label: 'L 細胞', sub: '遠端小腸 → GLP-1', org: 'gut' },
      { id: 'act', x: 220, y: 130, w: 130, h: 44, kind: 'hor', label: '活性腸泌素', color: C.inc },
      { id: 'dpp', x: 220, y: 250, w: 130, h: 40, kind: 'bad', label: 'DPP-4 剪切', sub: '幾分鐘內失活' },
      { id: 'beta', x: 440, y: 20, w: 180, h: 40, kind: 'organ', label: 'β 細胞：胰島素↑', sub: '葡萄糖依賴', org: 'beta' },
      { id: 'alpha', x: 440, y: 90, w: 180, h: 40, kind: 'organ', label: 'α 細胞：升糖素↓', sub: '主要是 GLP-1', org: 'alpha' },
      { id: 'stom', x: 440, y: 160, w: 180, h: 36, kind: 'organ', label: '胃：排空變慢', org: 'gut' },
      { id: 'brain', x: 440, y: 226, w: 180, h: 36, kind: 'organ', label: '大腦：飽足↑', org: 'brain' },
      { id: 'dppi', x: 220, y: 320, w: 130, h: 36, kind: 'drug', label: 'DPP-4 抑制劑' },
      { id: 'ra', x: 440, y: 310, w: 180, h: 44, kind: 'drug', label: 'GLP-1 RA', sub: '抗 DPP-4、藥理濃度' }
    ],
    edges: [
      { id: 'a', from: 'meal', to: 'k', k: 'flow' },
      { id: 'a2', from: 'meal', to: 'l', k: 'flow', via: [[170, 60], [170, 170]] },
      { id: 'b', from: 'k', to: 'act', k: 'hor', color: C.inc },
      { id: 'c', from: 'l', to: 'act', k: 'hor', color: C.inc },
      { id: 'd', from: 'act', to: 'dpp', k: 'bad', label: '降解' },
      { id: 'e1', from: 'act', to: 'beta', k: 'hor', color: C.inc, w: 2 },
      { id: 'e2', from: 'act', to: 'alpha', k: 'hor', color: C.inc },
      { id: 'e3', from: 'act', to: 'stom', k: 'hor', color: C.inc },
      { id: 'e4', from: 'act', to: 'brain', k: 'hor', color: C.inc },
      { id: 'f', from: 'dppi', to: 'dpp', k: 'inh', label: '收起剪刀' },
      { id: 'g', from: 'ra', to: 'brain', k: 'drug', label: '同一受體，訊號更強' }
    ],
    steps: [
      { show: ['meal', 'k', 'l', 'a', 'a2', 'act', 'b', 'c'], hi: ['k', 'l', 'act'], cap: '吃東西時，K 細胞分泌 GIP、L 細胞分泌 GLP-1——「糖要來了」的預告信。' },
      { show: ['beta', 'alpha', 'stom', 'brain', 'e1', 'e2', 'e3', 'e4'], hi: ['e1', 'e2', 'e3', 'e4'], cap: '一封信、四個作用：放大胰島素分泌（葡萄糖依賴）、抑制升糖素、延緩胃排空、增加飽足。腸泌素效應約佔健康人餐後胰島素反應的 50–70%。' },
      { show: ['dpp', 'd'], hi: ['dpp', 'd'], cap: 'DPP-4 是剪信的剪刀：內生 GLP-1 只活幾分鐘。' },
      { bad: ['beta', 'e1'], w: { e1: 0.7 }, cap: '第二型糖尿病：腸泌素效應明顯下降，主要是 β 細胞對 GIP 的反應變差；GLP-1 在藥理濃度下仍然有效。' },
      { show: ['dppi', 'f'], drug: ['dppi', 'f', 'e1'], w: { e1: 1.2 }, x: ['d'], cap: 'DPP-4 抑制劑：把剪刀收起來，自己分泌的腸泌素多活一會兒（約 2–3 倍），仍在生理範圍，效果溫和。' },
      { show: ['ra', 'g'], drug: ['ra', 'g'], w: { e1: 2.4, e4: 2 }, cap: 'GLP-1 RA：剪不斷、字更大的信，達藥理濃度，降糖與減重都較強。與 DPP-4i 走同一路徑，所以兩者合用沒有額外好處。' }
    ]
  };

  D.kidney = {
    title: '腎臟：生成、利用、再吸收與排泄', w: 640, h: 380,
    nodes: [
      { id: 'blood', x: 20, y: 20, w: 120, h: 44, kind: 'organ', label: '血液', sub: '葡萄糖', org: 'hub' },
      { id: 'glom', x: 200, y: 20, w: 130, h: 44, kind: 'organ', label: '腎絲球過濾', sub: '每天約 160–180 g', org: 'kidney' },
      { id: 's12', x: 380, y: 20, w: 130, h: 44, kind: 'enz', label: 'S1/S2：SGLT2', sub: '回收約 90%' },
      { id: 's3', x: 380, y: 120, w: 130, h: 44, kind: 'enz', label: 'S3：SGLT1', sub: '回收其餘' },
      { id: 'urine', x: 380, y: 300, w: 130, h: 44, kind: 'mol', label: '尿糖', sub: '正常幾乎為零' },
      { id: 'gng', x: 20, y: 200, w: 150, h: 48, kind: 'organ', label: '皮質：糖質新生', sub: '新的糖（流入）', org: 'kidney' },
      { id: 'use', x: 20, y: 300, w: 150, h: 44, kind: 'organ', label: '髓質：用糖', sub: '（流出）', org: 'kidney' },
      { id: 'sglt2i', x: 540, y: 60, w: 90, h: 44, kind: 'drug', label: 'SGLT2i' },
      { id: 'thr', x: 200, y: 200, w: 140, h: 48, kind: 'note', label: '腎閾值', sub: '約 180 mg/dL' }
    ],
    edges: [
      { id: 'a', from: 'blood', to: 'glom', k: 'flow', w: 2 },
      { id: 'b', from: 'glom', to: 's12', k: 'flow', w: 2 },
      { id: 'c', from: 's12', to: 'blood', k: 'flow', label: '回收（不是新的糖）', w: 2, via: [[445, 90], [80, 90]] },
      { id: 'd', from: 's12', to: 's3', k: 'flow', w: 0.5 },
      { id: 'e', from: 's3', to: 'blood', k: 'flow', w: 0.5, via: [[300, 142], [110, 142]] },
      { id: 'f', from: 's3', to: 'urine', k: 'flow', w: 0.1 },
      { id: 'g', from: 'gng', to: 'blood', k: 'flow', label: '產糖', via: [[60, 120]] },
      { id: 'h', from: 'blood', to: 'use', k: 'flow', via: [[190, 64], [190, 322]] },
      { id: 'i', from: 'sglt2i', to: 's12', k: 'inh' }
    ],
    steps: [
      { show: ['blood', 'glom', 's12', 'a', 'b', 'c'], hi: ['glom', 's12', 'c'], cap: '腎絲球每天濾出大量葡萄糖，近端小管 S1/S2 段的 SGLT2 與鈉一起回收約 90%——回收裝置拿回的是「原本就在血中的糖」。' },
      { show: ['s3', 'd', 'e', 'urine', 'f'], hi: ['s3', 'urine'], cap: 'S3 段 SGLT1 回收其餘，所以正常尿中幾乎沒有糖。' },
      { show: ['thr'], hi: ['thr'], cap: '血糖超過腎閾值（約 180 mg/dL）時，濾出的糖超過回收能力，開始出現尿糖。' },
      { show: ['gng', 'g', 'use', 'h'], hi: ['gng', 'g'], cap: '另一面：腎皮質會做「新的糖」（糖質新生），空腹時約佔全身產糖的五分之一；髓質則用糖。做糖（流入）與回收（不是新的糖）是兩件不同的事。' },
      { bad: ['s12', 'c', 'gng', 'g'], w: { c: 2.8, g: 1.6 }, cap: '第二型糖尿病：SGLT2 回收能力上調、腎閾值升高，腎臟產糖也增加——本應從尿流出的糖被留在血中。' },
      { show: ['sglt2i', 'i'], drug: ['sglt2i', 'i', 'c', 'f'], w: { c: 1.2, f: 1.8 }, cap: 'SGLT2i：調低回收量、降低腎閾值，糖從尿排出，不需要胰島素。濾出的糖越少（eGFR 低、血糖低），排出越少；心腎保護則主要經其他機轉。' }
    ]
  };

  D.fatcycle = {
    title: '脂肪分解與胰島素阻抗的惡性循環', w: 640, h: 400,
    nodes: [
      { id: 'ir', x: 230, y: 14, w: 180, h: 44, kind: 'organ', label: '脂肪組織胰島素阻抗', org: 'fat' },
      { id: 'lip', x: 450, y: 100, w: 170, h: 40, kind: 'bad', label: '脂肪分解停不下來' },
      { id: 'ffa', x: 450, y: 190, w: 170, h: 40, kind: 'mol', label: '血中脂肪酸、甘油↑' },
      { id: 'liv', x: 470, y: 290, w: 150, h: 46, kind: 'organ', label: '肝：糖質新生↑', sub: '脂肪肝', org: 'liver' },
      { id: 'mus', x: 250, y: 300, w: 150, h: 46, kind: 'organ', label: '肌：攝取↓', org: 'muscle' },
      { id: 'beta', x: 30, y: 290, w: 160, h: 46, kind: 'organ', label: 'β 細胞：脂毒性', org: 'beta' },
      { id: 'hg', x: 30, y: 170, w: 160, h: 44, kind: 'bad', label: '高血糖' },
      { id: 'more', x: 30, y: 60, w: 170, h: 44, kind: 'bad', label: '糖毒性・體重↑', sub: '阻抗更重' },
      { id: 'tzd', x: 240, y: 120, w: 170, h: 44, kind: 'drug', label: 'Pioglitazone', sub: 'PPAR-γ：脂肪存回皮下' },
      { id: 'wl', x: 240, y: 200, w: 170, h: 40, kind: 'drug', label: '減重（GLP-1 RA 等）' }
    ],
    edges: [
      { id: 'a', from: 'ir', to: 'lip', k: 'bad' },
      { id: 'b', from: 'lip', to: 'ffa', k: 'bad' },
      { id: 'c', from: 'ffa', to: 'liv', k: 'bad' },
      { id: 'd', from: 'ffa', to: 'mus', k: 'bad' },
      { id: 'e', from: 'ffa', to: 'beta', k: 'bad', via: [[300, 260]] },
      { id: 'f1', from: 'liv', to: 'hg', k: 'bad', via: [[545, 386], [14, 386], [14, 192]] },
      { id: 'f2', from: 'mus', to: 'hg', k: 'bad' },
      { id: 'f3', from: 'beta', to: 'hg', k: 'bad' },
      { id: 'g', from: 'hg', to: 'more', k: 'bad' },
      { id: 'h', from: 'more', to: 'ir', k: 'bad', label: '循環' },
      { id: 'i', from: 'tzd', to: 'lip', k: 'inh' },
      { id: 'j', from: 'wl', to: 'ffa', k: 'inh' }
    ],
    steps: [
      { show: ['ir', 'lip', 'a'], hi: ['ir', 'lip'], cap: '正常時，少量胰島素就能抑制脂肪分解。脂肪組織胰島素阻抗時，脂肪分解持續進行。' },
      { show: ['ffa', 'b'], hi: ['ffa'], cap: '血中游離脂肪酸與甘油升高。脂肪組織本身用糖不多，它影響血糖的方式是「放出脂肪酸」。' },
      { show: ['liv', 'mus', 'beta', 'c', 'd', 'e'], hi: ['liv', 'mus', 'beta'], cap: '三個下游：肝臟（能量與原料推動糖質新生、脂肪肝）、肌肉（脂質中間產物干擾胰島素訊號）、β 細胞（脂毒性）。' },
      { show: ['hg', 'f1', 'f2', 'f3'], hi: ['hg'], cap: '流入增加、流出減少、控制訊號變弱 → 高血糖。' },
      { show: ['more', 'g', 'h'], hi: ['more', 'h'], cap: '高血糖與體重增加又加重阻抗——惡性循環。' },
      { show: ['tzd', 'i', 'wl', 'j'], drug: ['tzd', 'i', 'wl', 'j'], cap: '打斷循環：pioglitazone 讓脂肪存回皮下、降低脂肪酸；減重減少內臟與肝臟脂肪。（作用於肝、肌的改善多屬間接效應）' }
    ]
  };

  D.brain = {
    title: '大腦：不依賴胰島素的用糖與食慾控制', w: 640, h: 340,
    nodes: [
      { id: 'blood', x: 20, y: 30, w: 130, h: 44, kind: 'organ', label: '血液葡萄糖', org: 'hub' },
      { id: 'bbb', x: 210, y: 30, w: 140, h: 44, kind: 'enz', label: 'GLUT1（血腦屏障）' },
      { id: 'neu', x: 410, y: 30, w: 200, h: 44, kind: 'organ', label: '神經元 GLUT3：持續用糖', org: 'brain' },
      { id: 'ins', x: 210, y: 110, w: 140, h: 34, kind: 'hor', label: '胰島素', color: C.hor },
      { id: 'hyp', x: 410, y: 170, w: 200, h: 48, kind: 'organ', label: '下視丘・後腦', sub: '飽足 vs 飢餓', org: 'brain' },
      { id: 'sig', x: 210, y: 180, w: 140, h: 40, kind: 'hor', label: 'GLP-1・leptin・ghrelin', color: C.inc },
      { id: 'cr', x: 20, y: 250, w: 220, h: 48, kind: 'hor', label: '低血糖時：反調節', sub: '升糖素・腎上腺素・皮質醇', color: C.gcg },
      { id: 'ra', x: 410, y: 270, w: 200, h: 44, kind: 'drug', label: 'GLP-1 RA／tirzepatide' }
    ],
    edges: [
      { id: 'a', from: 'blood', to: 'bbb', k: 'flow', w: 2 },
      { id: 'b', from: 'bbb', to: 'neu', k: 'flow', w: 2 },
      { id: 'c', from: 'ins', to: 'bbb', k: 'hor', color: C.hor, label: '幾乎不影響' },
      { id: 'd', from: 'sig', to: 'hyp', k: 'hor', color: C.inc },
      { id: 'e', from: 'hyp', to: 'cr', k: 'hor', color: C.gcg, via: [[300, 260]] },
      { id: 'f', from: 'ra', to: 'hyp', k: 'drug', label: '飽足↑、進食↓' }
    ],
    steps: [
      { show: ['blood', 'bbb', 'neu', 'a', 'b'], hi: ['neu'], cap: '大腦經 GLUT1、GLUT3 攝取葡萄糖，用量由大腦活動決定，每天約 100–120 g——這是關不掉的出水口。' },
      { show: ['ins', 'c'], hi: ['ins', 'c'], cap: '大腦用糖幾乎不受胰島素調控。所以低血糖時，大腦無法「省著用」，最先受害。' },
      { show: ['cr', 'e'], hi: ['cr'], cap: '血糖下降時，大腦啟動反調節。反覆低血糖會讓這個警報閾值下移，造成無自覺低血糖。' },
      { show: ['hyp', 'sig', 'd'], hi: ['hyp', 'sig'], cap: '下視丘與後腦整合 GLP-1、leptin、ghrelin 等訊號，控制飢餓與飽足。第二型糖尿病時這套調控的異常，人體證據多為間接。' },
      { show: ['ra', 'f'], drug: ['ra', 'f'], cap: 'GLP-1 RA、tirzepatide 作用在下視丘與後腦：增加飽足、減少進食，是減重的主要機轉；噁心也與後腦作用有關。' }
    ]
  };

  DM.diagrams = D;

  /* ---------- 繪製 ---------- */
  function center(n) { return [n.x + n.w / 2, n.y + n.h / 2]; }
  function edgePoint(n, tx, ty) {
    const [cx, cy] = center(n); const dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return [cx, cy];
    const sx = (n.w / 2 + 3) / Math.abs(dx || 1e-9), sy = (n.h / 2 + 3) / Math.abs(dy || 1e-9);
    const s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }
  function nodeColor(n) {
    if (n.org === 'hub') return 'var(--teal)';
    if (n.org) return DM.organById[n.org].color;
    if (n.kind === 'drug') return 'var(--drug)';
    if (n.kind === 'bad') return 'var(--path)';
    if (n.kind === 'hor') return n.color || C.hor;
    return 'var(--navy)';
  }

  DM.stepFigState = DM.stepFigState || {};
  DM.renderDiagram = function (id, step) {
    const d = D[id]; if (!d) return '';
    step = Math.max(0, Math.min(d.steps.length - 1, step));
    if (DM.molFig && DM.molFig[id]) return DM.molFig[id](step, d);
    const shown = new Set(), bad = new Set(), drug = new Set(), x = new Set(), w = {};
    let hi = new Set();
    d.steps.slice(0, step + 1).forEach((s, i) => {
      (s.show || []).forEach(k => shown.add(k));
      (s.hide || []).forEach(k => shown.delete(k));
      (s.bad || []).forEach(k => bad.add(k));
      (s.drug || []).forEach(k => drug.add(k));
      (s.x || []).forEach(k => x.add(k));
      Object.assign(w, s.w || {});
      if (i === step) hi = new Set([].concat(s.hi || [], s.show || [], s.bad || [], s.drug || []));
    });
    const N = {}; d.nodes.forEach(n => { N[n.id] = n; });
    const pid = 'dg-' + id;
    const mk = (name, col, inh) => inh
      ? `<marker id="${pid}-${name}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M5,0 V10" stroke="${col}" stroke-width="3"/></marker>`
      : `<marker id="${pid}-${name}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${col}"/></marker>`;
    const defs = `<defs>${mk('flow', C.flow)}${mk('hor', C.hor)}${mk('gcg', C.gcg)}${mk('inc', C.inc)}${mk('navy', 'var(--navy)')}${mk('bad', 'var(--path)')}${mk('drug', 'var(--drug)')}${mk('inh', 'var(--path)', true)}${mk('inhd', 'var(--drug)', true)}</defs>`;
    const frames = d.nodes.filter(n => n.kind === 'frame' && shown.has(n.id)).map(n => {
      const col = nodeColor(n);
      return `<g class="dg-el ${hi.has(n.id) ? 'hi' : ''}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="18" fill="${col}" fill-opacity=".06" stroke="${col}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${n.x + 14}" y="${n.y + n.h - 12}" class="dg-frame" fill="${col}">${esc(n.label)}</text></g>`;
    }).join('');
    const edges = d.edges.filter(e => shown.has(e.id)).map(e => {
      const a = N[e.from];
      let pts;
      const tgtN = N[e.to];
      const via = e.via || [];
      const first = via[0] || (e.toPt || center(tgtN));
      const p0 = edgePoint(a, first[0], first[1]);
      let pe;
      if (e.toPt) pe = e.toPt;
      else { const last = via.length ? via[via.length - 1] : center(a); pe = edgePoint(tgtN, last[0], last[1]); }
      pts = [p0].concat(via, [pe]);
      const isBad = bad.has(e.id) || e.k === 'bad', isDrug = drug.has(e.id) || e.k === 'drug';
      let col = e.k === 'flow' ? C.flow : e.k === 'inh' ? 'var(--path)' : (e.color || C.hor);
      let m = e.k === 'flow' ? 'flow' : e.k === 'inh' ? 'inh' : (e.color === C.gcg ? 'gcg' : e.color === C.inc ? 'inc' : e.color === 'var(--navy)' ? 'navy' : 'hor');
      if (isBad && e.k !== 'inh') { col = 'var(--path)'; m = 'bad'; }
      if (isDrug) { col = 'var(--drug)'; m = e.k === 'inh' ? 'inhd' : 'drug'; }
      if (e.k === 'inh' && drug.has(e.id)) { col = 'var(--drug)'; m = 'inhd'; }
      const ww = (w[e.id] !== undefined ? w[e.id] : (e.w || 1));
      const sw = (1.4 + ww * 2.2).toFixed(1);
      const dash = e.k === 'hor' || e.k === 'inh' ? ' stroke-dasharray="7 5"' : '';
      const path = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
      const mid = pts[Math.floor((pts.length - 1) / 2)], mid2 = pts[Math.floor((pts.length - 1) / 2) + 1] || mid;
      const lx = (mid[0] + mid2[0]) / 2, ly = (mid[1] + mid2[1]) / 2;
      const xMark = x.has(e.id) ? `<g stroke="var(--path)" stroke-width="3.5"><path d="M${lx - 9},${ly - 9} L${lx + 9},${ly + 9} M${lx + 9},${ly - 9} L${lx - 9},${ly + 9}"/></g>` : '';
      const endA = lx > d.w * 0.62;
      const lab = e.label ? `<text x="${endA ? lx - 6 : lx + 6}" y="${ly - 6}" ${endA ? 'text-anchor="end" ' : ''}class="dg-elab" fill="${col}">${esc(e.label)}</text>` : '';
      return `<g class="dg-el ${hi.has(e.id) ? 'hi' : ''}"><path d="${path}" fill="none" stroke="${col}" stroke-width="${sw}"${dash} marker-end="url(#${pid}-${m})" stroke-linejoin="round" class="${e.k === 'flow' ? 'dg-flow' : ''}"/>${lab}${xMark}</g>`;
    }).join('');
    const ap = pid + '-' + (DM._dgn = (DM._dgn || 0) + 1);
    const ICON = { liver: ['liver', .2], kidney: ['kidney', .3], brain: ['brain', .3], muscle: ['muscle', .24], fat: ['fat', .42], gut: ['gut', .3], beta: ['islet', .55], alpha: ['islet', .55] };
    const nodes = d.nodes.filter(n => n.kind !== 'frame' && n.kind !== 'none' && shown.has(n.id)).map(n => {
      const col = bad.has(n.id) ? 'var(--path)' : drug.has(n.id) ? 'var(--drug)' : nodeColor(n);
      const filled = n.kind === 'drug' || n.kind === 'hor';
      const fillOp = filled ? '.16' : n.kind === 'note' ? '0' : '.10';
      const dash = n.kind === 'note' ? ' stroke-dasharray="4 3"' : '';
      const ty = n.sub ? n.y + n.h / 2 - 3 : n.y + n.h / 2 + 5;
      const ic = n.kind === 'organ' && n.org && ICON[n.org] && n.w >= 120 ? ICON[n.org] : null;
      const isG = !ic && n.kind === 'mol' && /葡萄糖|血糖/.test(n.label) && n.w >= 110;
      const off = ic ? 40 : isG ? 22 : 0;
      const tx = n.x + off + (n.w - off) / 2;
      const icon = ic ? DM.art.organ(ap, ic[0], n.x + 22, n.y + n.h / 2, ic[1]) : isG ? DM.art.glc(ap, n.x + 14, n.y + n.h / 2, 1.2) : '';
      return `<g class="dg-el dg-node ${hi.has(n.id) ? 'hi' : ''}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${n.kind === 'enz' ? 6 : 12}" fill="${col}" fill-opacity="${fillOp}" stroke="${col}" stroke-width="${hi.has(n.id) ? 2.6 : 1.6}"${dash}/>${icon}<text x="${tx}" y="${ty}" text-anchor="middle" class="dg-lab">${esc(n.label)}</text>${n.sub ? `<text x="${tx}" y="${n.y + n.h / 2 + 13}" text-anchor="middle" class="dg-sub">${esc(n.sub)}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 ${d.w} ${d.h}" class="art" role="img" aria-label="${esc(d.title)}：第 ${step + 1} 步">${DM.art.defs(ap)}${defs}${frames}${edges}${nodes}</svg>`;
  };

  /* 外框＋控制列（app.js 以 data-sf 事件委派操作） */
  DM.stepFig = function (id) {
    const d = D[id]; if (!d) return '';
    const st = DM.stepFigState[id] || 0;
    const s = d.steps[st];
    return `<figure class="stepfig" data-sfid="${id}">
      <figcaption><b>${esc(d.title)}</b><span class="note" style="border:0;padding:0">　第 ${st + 1}／${d.steps.length} 步</span></figcaption>
      <div class="fig">${DM.renderDiagram(id, st)}</div>
      ${DM.molFig && DM.molFig[id] ? '' : `<div class="legend sf-lg"><span><svg width="26" height="10" aria-hidden="true"><path d="M1,5 H18" stroke="${C.flow}" stroke-width="3"/><path d="M17,1 L25,5 L17,9z" fill="${C.flow}"/></svg>葡萄糖／物質流向</span><span><svg width="26" height="10" aria-hidden="true"><path d="M1,5 H18" stroke="${C.hor}" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M17,1 L25,5 L17,9z" fill="${C.hor}"/></svg>訊號（活化）</span><span><svg width="26" height="12" aria-hidden="true"><path d="M1,6 H22" stroke="var(--path)" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M23,0 V12" stroke="var(--path)" stroke-width="3"/></svg>抑制</span><span><i style="background:var(--path)"></i>病理異常</span><span><i style="background:var(--drug)"></i>藥物介入</span><span class="note" style="border:0;padding:0">示意圖：箭頭粗細為概念上的相對量</span></div>`}
      <p class="sf-cap" aria-live="polite">${esc(s.cap)}</p>
      <div class="row sf-ctl">
        <button type="button" class="btn small ghost" data-sf="prev" ${st === 0 ? 'disabled' : ''}>◀ 上一步</button>
        <button type="button" class="btn small" data-sf="play">${DM.sfPlaying === id ? '❚❚ 暫停' : '▶ 自動播放'}</button>
        <button type="button" class="btn small ghost" data-sf="next" ${st === d.steps.length - 1 ? 'disabled' : ''}>下一步 ▶</button>
        <button type="button" class="btn small ghost" data-sf="reset">↺ 重播</button>
      </div>
      <div class="sf-dots">${d.steps.map((x, i) => `<button type="button" data-sf="go" data-sfi="${i}" aria-label="第 ${i + 1} 步" aria-pressed="${i === st}"></button>`).join('')}</div>
    </figure>`;
  };
})();
