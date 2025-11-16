# 🧪 Colonist.io 追蹤器 - 測試指南

## 📋 安裝步驟

### 1. 載入 Chrome Extension (Unpacked)

1. 開啟 Chrome 瀏覽器
2. 前往 `chrome://extensions/`
3. 開啟右上角的「開發人員模式」(Developer mode)
4. 點擊「載入未封裝項目」(Load unpacked)
5. 選擇 `colonist-tracker` 資料夾
6. 確認擴展已成功載入（應該會看到骰子圖標）

### 2. 驗證安裝

- 檢查擴展是否出現在工具列
- 點擊擴展圖標，應該會彈出統計介面
- 確認介面顯示「總骰數: 0」

---

## 🎮 功能測試

### 測試 1: 基本骰子追蹤

#### 步驟：
1. 前往 https://colonist.io
2. 開始一場遊戲（可以選擇單人或多人）
3. 開啟瀏覽器的 DevTools (F12)
4. 切換到 Console 標籤
5. 觀察是否有 `[Colonist Tracker]` 相關的訊息

#### 預期結果：
- Console 應該顯示「擴展已載入」
- 當遊戲中骰骰子時，Console 應該顯示偵測到的骰子值
- 點擊擴展圖標，統計介面應該更新

#### 如果沒有自動偵測到骰子：
在 Console 中執行除錯指令：

```javascript
// 掃描頁面中可能的骰子元素
scanForDice()

// 查看找到的元素
// 複製其中一個元素的選擇器，例如 '.game-log-item'
testSelector('.game-log-item')
```

---

### 測試 2: 手動測試骰子記錄

如果自動偵測不work，可以手動觸發：

```javascript
// 在 Console 中執行
window.colonistTracker.diceTracker.recordRoll(7)
```

然後點擊擴展圖標，確認統計有更新。

---

### 測試 3: 統計介面

#### 檢查項目：
- [ ] 總骰數正確顯示
- [ ] 各數字（2-12）的次數正確
- [ ] 百分比計算正確
- [ ] 圖表有正確繪製
- [ ] 歷史記錄顯示最近的骰子
- [ ] 重置按鈕功能正常

---

### 測試 4: 進階資源追蹤

#### 步驟：
1. 在遊戲中玩幾輪
2. 開啟 DevTools Console
3. 觀察是否有 `[WebSocket]`、`[Fetch]` 相關訊息

#### 預期結果：
- 應該能看到網路請求被攔截
- 如果遊戲使用 WebSocket，會看到訊息記錄
- 資源資料（如果有）會被記錄

#### 注意：
資源追蹤功能需要根據實際的遊戲 API 結構來調整。目前是框架版本，可能需要手動調整選擇器。

---

## 🛠️ 除錯工具

### Console 指令

在遊戲頁面的 Console 中可用：

```javascript
// 1. 掃描頁面中的骰子
scanForDice()

// 2. 測試特定選擇器
testSelector('.your-selector')

// 3. 重置統計
resetDiceStats()

// 4. 查看當前統計
window.colonistTracker.diceTracker.stats

// 5. 查看資源資料
window.colonistTracker.resourceTracker.resources

// 6. 手動記錄骰子
window.colonistTracker.diceTracker.recordRoll(7)
```

---

## 🔍 常見問題排除

### 問題 1: 擴展無法載入
**解決方案:**
- 確認所有檔案都在 `colonist-tracker` 資料夾中
- 檢查 manifest.json 是否有語法錯誤
- 重新載入擴展（在 chrome://extensions/ 點擊重新載入圖示）

### 問題 2: 骰子沒有被偵測到
**解決方案:**
1. 開啟 DevTools Console
2. 執行 `scanForDice()` 查看可能的元素
3. 如果找到元素，記下它的選擇器
4. 編輯 `content.js` 的 `CONFIG.diceSelectors` 陣列，新增該選擇器
5. 重新載入擴展

**範例：**
```javascript
// 如果 scanForDice() 顯示元素的 class 是 "dice-result"
// 在 content.js 中加入：
diceSelectors: [
  '.dice-result',  // 新增這行
  '[class*="dice"]',
  // ... 其他選擇器
],
```

### 問題 3: 統計沒有即時更新
**解決方案:**
- 關閉並重新開啟 popup
- 檢查 Console 是否有錯誤訊息
- 確認 `chrome.storage` 權限正常

### 問題 4: 資源追蹤不work
**說明:**
資源追蹤功能需要根據實際的遊戲 API 來調整。colonist.io 可能使用：
- WebSocket 傳輸遊戲狀態
- REST API
- 或完全在 Canvas 中渲染

**除錯步驟:**
1. 開啟 DevTools > Network 標籤
2. 篩選 WS (WebSocket) 連線
3. 查看訊息格式
4. 根據格式調整 `injected.js` 中的解析邏輯

---

## 📊 測試案例

### 基本統計驗證

假設骰了 30 次：
- 理論上 7 應該出現約 5 次（6/36 ≈ 16.7%）
- 2 和 12 應該各出現約 1 次（1/36 ≈ 2.8%）
- 6 和 8 應該各出現約 4-5 次（5/36 ≈ 13.9%）

擴展應該顯示：
- 總骰數：30
- 各數字次數
- 百分比（實際 vs 理論）
- 圖表視覺化

---

## 🎯 進階測試

### 性能測試

1. 長時間遊戲（1小時以上）
2. 觀察記憶體使用
3. 確認沒有記憶體洩漏

### 多標籤頁測試

1. 開啟多個 colonist.io 標籤頁
2. 確認每個標籤頁的統計獨立運作

### 資料持久性測試

1. 記錄一些骰子
2. 關閉瀏覽器
3. 重新開啟，確認資料仍在

---

## 📝 客製化選擇器

如果自動偵測失效，你需要手動找出正確的選擇器：

### 步驟：

1. **使用瀏覽器檢查元素**
   - 在遊戲中骰骰子後
   - 右鍵點擊顯示骰子結果的區域
   - 選擇「檢查」(Inspect)
   - 查看該元素的 class、id、data 屬性

2. **記錄選擇器**
   - 例如：`<div class="dice-display">7</div>`
   - 選擇器就是 `.dice-display`

3. **更新 content.js**
   - 在 `CONFIG.diceSelectors` 陣列最前面加入新選擇器
   - 重新載入擴展

4. **測試**
   - 執行 `testSelector('.dice-display')`
   - 確認能找到元素

---

## 🚀 下一步建議

1. **優化選擇器**
   - 根據實際網站結構調整
   - 移除無效的選擇器以提升效能

2. **資源追蹤**
   - 分析遊戲的網路請求
   - 找出資源資料的格式
   - 更新 `injected.js` 中的解析邏輯

3. **UI 改進**
   - 根據需求調整介面
   - 新增更多統計圖表

4. **匯出功能**
   - 新增匯出統計為 CSV
   - 新增截圖分享功能

---

## 📧 回報問題

如果遇到問題，請提供：
1. Console 中的錯誤訊息（截圖）
2. `scanForDice()` 的輸出結果
3. 遊戲頁面的 DOM 結構（檢查元素的截圖）
4. Chrome 版本
