/**
 * Injected Script - 在頁面上下文中執行
 * 用於攔截 WebSocket/Fetch 請求來追蹤資源
 */

(function() {
  'use strict';

  console.log('[Colonist Tracker - Injected] 腳本已注入');

  // ==================== WebSocket 攔截 ====================

  const originalWebSocket = window.WebSocket;
  window.WebSocket = function(...args) {
    console.log('[WebSocket] 建立連線:', args[0]);

    const ws = new originalWebSocket(...args);

    // 攔截訊息
    const originalSend = ws.send;
    ws.send = function(data) {
      console.log('[WebSocket] 發送:', data);

      // 嘗試解析為 JSON
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'roll' || parsed.action === 'roll') {
          console.log('[骰子事件]', parsed);
        }
      } catch (e) {
        // 非 JSON 資料
      }

      return originalSend.apply(this, arguments);
    };

    ws.addEventListener('message', function(event) {
      console.log('[WebSocket] 接收:', event.data);

      try {
        const parsed = JSON.parse(event.data);

        // 檢查是否為骰子事件
        if (parsed.type === 'diceRoll' || parsed.roll) {
          console.log('[骰子結果]', parsed);

          // 發送訊息給 content script
          window.postMessage({
            type: 'COLONIST_DICE_ROLL',
            data: parsed
          }, '*');
        }

        // 檢查是否為資源事件
        if (parsed.type === 'resources' || parsed.playerResources) {
          console.log('[資源更新]', parsed);

          window.postMessage({
            type: 'COLONIST_RESOURCES',
            data: parsed
          }, '*');
        }
      } catch (e) {
        // 非 JSON 資料
      }
    });

    return ws;
  };

  // ==================== Fetch 攔截 ====================

  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    const url = args[0];

    console.log('[Fetch] 請求:', url);

    return originalFetch.apply(this, args).then(response => {
      // 複製 response 以便讀取
      const clonedResponse = response.clone();

      // 異步處理回應
      clonedResponse.json().then(data => {
        console.log('[Fetch] 回應:', url, data);

        // 檢查是否包含遊戲資料
        if (data.gameState || data.players) {
          window.postMessage({
            type: 'COLONIST_GAME_STATE',
            data: data
          }, '*');
        }
      }).catch(() => {
        // 非 JSON 回應
      });

      return response;
    });
  };

  // ==================== XMLHttpRequest 攔截 ====================

  const originalXHROpen = XMLHttpRequest.prototype.open;
  const originalXHRSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._url = url;
    return originalXHROpen.apply(this, [method, url, ...rest]);
  };

  XMLHttpRequest.prototype.send = function(...args) {
    this.addEventListener('load', function() {
      console.log('[XHR] 回應:', this._url, this.responseText);

      try {
        const data = JSON.parse(this.responseText);
        if (data.gameState || data.players) {
          window.postMessage({
            type: 'COLONIST_GAME_STATE',
            data: data
          }, '*');
        }
      } catch (e) {
        // 非 JSON
      }
    });

    return originalXHRSend.apply(this, args);
  };

  // ==================== Canvas 監聽（實驗性） ====================

  /**
   * 某些遊戲使用 Canvas 渲染，我們可以嘗試攔截繪圖指令
   */
  function monitorCanvas() {
    const canvases = document.getElementsByTagName('canvas');

    for (const canvas of canvases) {
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      // 攔截 fillText 和 strokeText
      const originalFillText = ctx.fillText;
      ctx.fillText = function(text, x, y, maxWidth) {
        // 檢查是否為數字（可能是骰子）
        if (/^(2|3|4|5|6|7|8|9|10|11|12)$/.test(text.trim())) {
          console.log('[Canvas] 偵測到數字:', text, 'at', x, y);
        }
        return originalFillText.apply(this, arguments);
      };
    }
  }

  // 延遲執行，等待頁面載入
  setTimeout(monitorCanvas, 2000);

  console.log('[Colonist Tracker - Injected] 攔截器已設置');
})();
