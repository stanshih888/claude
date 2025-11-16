# 🎲 Colonist.io 骰子與資源追蹤器

Chrome 擴展，用於追蹤 colonist.io 遊戲中的骰子統計與對手資源。

## ✨ 功能特色

### 核心功能
- ✅ **骰子統計**：自動記錄每次骰骰子的結果
- ✅ **即時統計**：顯示每個數字（2-12）的出現次數和百分比
- ✅ **理論對比**：比較實際機率 vs 理論機率
- ✅ **視覺化圖表**：長條圖顯示統計分布
- ✅ **歷史記錄**：保存最近 100 筆骰子記錄
- ✅ **資料持久化**：統計資料自動儲存

### 進階功能
- 🔬 **多重偵測策略**：使用 DOM 監聽、WebSocket 攔截、網路請求分析
- 🛠️ **除錯工具**：內建 Console 指令協助調整
- 🎯 **自適應選擇器**：自動嘗試多種 DOM 選擇器
- 📊 **資源追蹤框架**：（實驗性）追蹤對手資源

## 📁 專案結構

```
colonist-tracker/
├── manifest.json          # Extension 設定檔 (Manifest V3)
├── content.js            # 主邏輯（DOM 監聽、資料處理）
├── injected.js           # 進階追蹤（WebSocket/Fetch 攔截）
├── popup.html            # 統計介面
├── popup.js              # 介面控制邏輯
├── styles.css            # 樣式表
├── icon*.png             # 擴展圖標
├── icon.svg              # 原始 SVG 圖標
├── README.md             # 專案說明（本檔案）
├── TESTING.md            # 測試指南
└── ICON_README.md        # 圖標生成說明
```

## 🚀 快速開始

### 安裝

1. **下載專案**
   ```bash
   cd colonist-tracker
   ```

2. **載入到 Chrome**
   - 開啟 Chrome 並前往 `chrome://extensions/`
   - 開啟「開發人員模式」
   - 點擊「載入未封裝項目」
   - 選擇 `colonist-tracker` 資料夾

3. **開始使用**
   - 前往 https://colonist.io
   - 開始遊戲
   - 點擊擴展圖標查看統計

### 驗證安裝

開啟遊戲頁面後：
1. 按 F12 開啟 DevTools
2. 查看 Console，應該會看到：
   ```
   [Colonist Tracker] 擴展已載入
   [Colonist Tracker] MutationObserver 已啟動
   ```

## 📊 使用說明

### 查看統計

點擊工具列的擴展圖標，會顯示：

1. **總骰數**：遊戲中總共骰了幾次
2. **各數字統計**：
   - 出現次數
   - 實際百分比
   - 理論百分比（綠色=正常，紅色=偏高，藍色=偏低）
3. **視覺化圖表**：長條圖顯示分布
4. **最近記錄**：最近 10 次骰子結果

### 重置統計

點擊介面右上角的「重置」按鈕，可清空所有統計資料。

## 🛠️ 除錯工具

如果骰子沒有被自動偵測，可以在 Console 中使用以下指令：

```javascript
// 掃描頁面中可能的骰子元素
scanForDice()

// 測試特定選擇器是否有效
testSelector('.your-selector')

// 重置所有統計
resetDiceStats()

// 查看當前統計資料
window.colonistTracker.diceTracker.stats

// 手動記錄一次骰子（測試用）
window.colonistTracker.diceTracker.recordRoll(7)
```

## 🔧 客製化設定

### 調整骰子選擇器

如果自動偵測失效，編輯 `content.js` 中的 `CONFIG.diceSelectors`：

```javascript
const CONFIG = {
  diceSelectors: [
    '.your-custom-selector',  // 加在最前面
    '[class*="dice"]',
    // ... 其他選擇器
  ],
};
```

### 找出正確的選擇器

1. 遊戲中骰骰子後，右鍵點擊骰子結果 → 檢查
2. 查看元素的 class、id、data 屬性
3. 在 Console 測試：`testSelector('.your-selector')`
4. 確認有效後加入 `CONFIG.diceSelectors`

## 🧪 測試

詳細測試步驟請參閱 [TESTING.md](TESTING.md)

## 🏗️ 技術架構

### 偵測策略（多層防護）

1. **DOM MutationObserver**
   - 監聽所有 DOM 變化
   - 嘗試多種選擇器模式
   - 支援動態載入內容

2. **WebSocket 攔截**（injected.js）
   - 攔截遊戲的 WebSocket 連線
   - 解析訊息中的骰子資料

3. **網路請求攔截**
   - Fetch API
   - XMLHttpRequest
   - 分析 API 回應

4. **文字模式匹配**
   - 支援多語言（英文、中文）
   - 正則表達式提取數字

### 資料流

```
遊戲頁面
  ↓
DOM 變化 / WebSocket / Fetch
  ↓
content.js (偵測 & 記錄)
  ↓
chrome.storage.local (持久化)
  ↓
popup.js (讀取 & 渲染)
  ↓
統計介面
```

## 📋 相容性

- Chrome 88+ (Manifest V3)
- Edge 88+
- 其他 Chromium 瀏覽器

## ⚠️ 已知限制

1. **資源追蹤**：需要根據實際遊戲 API 調整，目前為框架版本
2. **Canvas 渲染**：如果遊戲完全用 Canvas 渲染，可能需要更複雜的圖像識別
3. **私人遊戲**：某些私人遊戲可能有額外的反追蹤機制

## 🔮 未來改進

- [ ] 自動學習選擇器（機器學習）
- [ ] 匯出統計為 CSV/PDF
- [ ] 多玩家統計對比
- [ ] 完整的資源追蹤（需要實際測試）
- [ ] 遊戲回放功能
- [ ] 機率分析與預測

## 📄 授權

MIT License

## 🤝 貢獻

歡迎提交 Issue 或 Pull Request！

## 💡 提示

- 第一次使用建議先查看 [TESTING.md](TESTING.md)
- 如果遇到問題，開啟 DevTools Console 查看訊息
- 使用除錯指令 `scanForDice()` 來找出正確的選擇器
- 統計資料會自動儲存，關閉瀏覽器後不會遺失

---

Made with ❤️ for Catan enthusiasts
