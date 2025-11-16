# 圖標說明

## 方法1：線上轉換（推薦）

1. 開啟 `icon.svg`
2. 前往 https://cloudconvert.com/svg-to-png
3. 上傳 `icon.svg`
4. 轉換成以下尺寸：
   - 16x16 → 另存為 `icon16.png`
   - 48x48 → 另存為 `icon48.png`
   - 128x128 → 另存為 `icon128.png`

## 方法2：使用瀏覽器

1. 在瀏覽器中開啟 `icon.svg`
2. 對圖片按右鍵 > 檢查元素
3. 使用瀏覽器的截圖工具
4. 調整大小並儲存

## 方法3：使用 ImageMagick（如果已安裝）

```bash
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
```

## 臨時解決方案

如果你想快速測試擴展，可以暫時使用任何 PNG 圖片，或者移除 manifest.json 中的 `icons` 和 `action.default_icon` 欄位。
