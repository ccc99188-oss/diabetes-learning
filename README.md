# 糖尿病機轉與用藥學習站

純靜態網站（HTML／CSS／JavaScript），不需要安裝或建置。直接用瀏覽器開 `index.html` 就能用。也可以在這個資料夾執行 `python -m http.server 8765`，再打開 http://127.0.0.1:8765。

## 檔案
| 檔案 | 內容 |
|---|---|
| `js/data-evidence.js` | 指引與臨床試驗（DOI 已於 2026-12-07 用 Crossref 核對） |
| `js/data-core.js` | 器官色彩、Module 1 正常生理、血糖流向圖數值、Module 2 八重奏 |
| `js/data-drugs.js` | Module 3：10 類藥物，每類 14 項 |
| `js/data-combos.js` | Module 4：兩兩組合的評估與注意事項 |
| `js/data-quiz.js` | 測驗題庫與額外字卡 |
| `js/sim.js` | Module 5：臨床決策模擬的規則 |
| `js/bodymap.js` | 人體血糖流向 SVG |
| `js/app.js` | 路由、學習深度、各模組畫面、進度／書籤／錯題／字卡、搜尋 |

## 擴充方式
- 文字分三層：`L`（民眾）、`S`（醫學生）、`C`（臨床醫師加寫）。哪一層沒寫，就自動沿用其他層。
- 證據標記：`{D}` 直接藥理作用、`{I}` 間接生理效應、`{H}` 機轉假說、`{P}` 已證實臨床結果、`{U}` 證據不確定。
- 引用文獻寫成 `[[試驗id]]`；引用指引寫成 `[[g:指引id]]`。id 必須先在 `data-evidence.js` 建立，網頁才會顯示成連結。
- 新增藥物：在 `DM.drugs` 加一筆資料，再把 id 加進 `DM.drugOrder`。
- 新增合併規則：在 `DM.pairs` 加一筆，key 照 `drugOrder` 的順序寫成 `a+b`。
- 學習紀錄（進度、書籤、錯題、字卡）存在瀏覽器的 localStorage，只留在這台電腦的這個瀏覽器。

## 需要定期更新
- ADA Standards of Care 每年 12 月改版：要核對第 6、9、10、11、13 節，並更新 `data-evidence.js` 的連結。
- 健保給付規定：網站不列給付細節，只提醒使用者查現行公告。
