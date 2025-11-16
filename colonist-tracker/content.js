/**
 * Colonist.io 骰子與資源追蹤器
 * Content Script - 主邏輯
 */

console.log('[Colonist Tracker] 擴展已載入');

// ==================== 配置區 ====================

const CONFIG = {
  // 骰子選擇器（多種策略，自動嘗試）
  diceSelectors: [
    '[class*="dice"]',
    '[class*="roll"]',
    '[id*="dice"]',
    '[id*="roll"]',
    '[data-dice]',
    '[data-roll]',
    '.game-log [class*="number"]',
    '.log-item [class*="dice"]',
    // Canvas-based games
    'canvas + div',
    // Common game log patterns
    '[class*="log"] [class*="message"]',
    '[class*="feed"] [class*="item"]',
  ],

  // 資源選擇器
  resourceSelectors: [
    '[class*="resource"]',
    '[class*="card"]',
    '[data-resource]',
    '[class*="player"] [class*="count"]',
    '[class*="opponent"] [class*="resource"]',
  ],

  // 除錯模式
  debug: true,
};

// ==================== 資料存儲 ====================

class DiceTracker {
  constructor() {
    this.stats = {
      rolls: {}, // {1: 5, 2: 3, ...}
      totalRolls: 0,
      history: [], // [{value: 7, timestamp: 1234567890}, ...]
    };
    this.loadStats();
  }

  async loadStats() {
    const result = await chrome.storage.local.get(['diceStats']);
    if (result.diceStats) {
      this.stats = result.diceStats;
    }
    this.log('統計資料已載入', this.stats);
  }

  async saveStats() {
    await chrome.storage.local.set({ diceStats: this.stats });
    this.log('統計資料已儲存', this.stats);
  }

  recordRoll(value) {
    // 確保 value 是數字
    const num = parseInt(value);
    if (isNaN(num) || num < 2 || num > 12) {
      this.log('無效的骰子值:', value);
      return false;
    }

    this.stats.rolls[num] = (this.stats.rolls[num] || 0) + 1;
    this.stats.totalRolls++;
    this.stats.history.push({
      value: num,
      timestamp: Date.now(),
    });

    // 保留最近 100 筆記錄
    if (this.stats.history.length > 100) {
      this.stats.history.shift();
    }

    this.saveStats();
    this.log(`記錄骰子: ${num}, 總計: ${this.stats.totalRolls}`);
    return true;
  }

  reset() {
    this.stats = {
      rolls: {},
      totalRolls: 0,
      history: [],
    };
    this.saveStats();
    this.log('統計已重置');
  }

  log(...args) {
    if (CONFIG.debug) {
      console.log('[Dice Tracker]', ...args);
    }
  }
}

class ResourceTracker {
  constructor() {
    this.resources = {};
    this.loadResources();
  }

  async loadResources() {
    const result = await chrome.storage.local.get(['resourceData']);
    if (result.resourceData) {
      this.resources = result.resourceData;
    }
    this.log('資源資料已載入', this.resources);
  }

  async saveResources() {
    await chrome.storage.local.set({ resourceData: this.resources });
    this.log('資源資料已儲存', this.resources);
  }

  updatePlayerResources(playerName, resourceType, count) {
    if (!this.resources[playerName]) {
      this.resources[playerName] = {};
    }
    this.resources[playerName][resourceType] = count;
    this.saveResources();
    this.log(`更新 ${playerName} 的 ${resourceType}: ${count}`);
  }

  log(...args) {
    if (CONFIG.debug) {
      console.log('[Resource Tracker]', ...args);
    }
  }
}

// ==================== 初始化 ====================

const diceTracker = new DiceTracker();
const resourceTracker = new ResourceTracker();

// 暴露給 popup
window.colonistTracker = {
  diceTracker,
  resourceTracker,
  CONFIG,
};

// ==================== DOM 監聽 ====================

/**
 * 從文字中提取骰子數字
 * 常見格式: "rolled a 7", "骰出 7", "7", "dice: 7"
 */
function extractDiceFromText(text) {
  const patterns = [
    /rolled?\s+(?:a\s+)?(\d{1,2})/i,
    /骰(?:出|了)?\s*(\d{1,2})/,
    /dice[:\s]+(\d{1,2})/i,
    /^\s*(\d{1,2})\s*$/,
    /\b(2|3|4|5|6|7|8|9|10|11|12)\b/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const num = parseInt(match[1]);
      if (num >= 2 && num <= 12) {
        return num;
      }
    }
  }
  return null;
}

/**
 * 嘗試從元素中找到骰子結果
 */
function findDiceInElement(element) {
  // 1. 檢查文字內容
  const text = element.textContent || '';
  const diceValue = extractDiceFromText(text);
  if (diceValue) {
    return diceValue;
  }

  // 2. 檢查 data 屬性
  if (element.dataset.dice || element.dataset.roll) {
    const value = parseInt(element.dataset.dice || element.dataset.roll);
    if (value >= 2 && value <= 12) {
      return value;
    }
  }

  // 3. 檢查子元素
  for (const child of element.children) {
    const result = findDiceInElement(child);
    if (result) {
      return result;
    }
  }

  return null;
}

/**
 * MutationObserver 回調
 */
function handleMutations(mutations) {
  for (const mutation of mutations) {
    // 檢查新增的節點
    for (const node of mutation.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;

      // 嘗試所有選擇器
      for (const selector of CONFIG.diceSelectors) {
        try {
          const elements = node.matches?.(selector)
            ? [node]
            : node.querySelectorAll?.(selector) || [];

          for (const element of elements) {
            const diceValue = findDiceInElement(element);
            if (diceValue) {
              console.log('[Colonist Tracker] 發現骰子:', diceValue, element);
              diceTracker.recordRoll(diceValue);

              // 視覺化標記（可選）
              element.style.outline = '2px solid #4CAF50';
              setTimeout(() => {
                element.style.outline = '';
              }, 2000);
            }
          }
        } catch (e) {
          // 某些選擇器可能無效，忽略
        }
      }
    }

    // 檢查屬性變化
    if (mutation.type === 'attributes' && mutation.target.nodeType === Node.ELEMENT_NODE) {
      const diceValue = findDiceInElement(mutation.target);
      if (diceValue) {
        console.log('[Colonist Tracker] 發現骰子(屬性變化):', diceValue);
        diceTracker.recordRoll(diceValue);
      }
    }
  }
}

// 啟動 MutationObserver
const observer = new MutationObserver(handleMutations);
observer.observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['data-dice', 'data-roll', 'class'],
});

console.log('[Colonist Tracker] MutationObserver 已啟動');

// ==================== 手動觸發工具（除錯用） ====================

/**
 * 在 Console 中執行此函數來手動掃描頁面
 * 使用方式: scanForDice()
 */
window.scanForDice = function() {
  console.log('[除錯] 開始掃描骰子...');

  const allElements = document.querySelectorAll('*');
  const found = [];

  for (const element of allElements) {
    const text = element.textContent || '';
    if (text.length > 200) continue; // 跳過大段文字

    const diceValue = extractDiceFromText(text);
    if (diceValue) {
      found.push({
        element,
        value: diceValue,
        text: text.substring(0, 100),
        selector: generateSelector(element),
      });
    }
  }

  console.log('[除錯] 找到 ' + found.length + ' 個可能的骰子元素:', found);
  return found;
};

/**
 * 生成元素的 CSS 選擇器（除錯用）
 */
function generateSelector(element) {
  if (element.id) return `#${element.id}`;
  if (element.className && typeof element.className === 'string') {
    const classes = element.className.split(' ').filter(c => c);
    if (classes.length > 0) return `.${classes[0]}`;
  }
  return element.tagName.toLowerCase();
}

/**
 * 在 Console 中測試選擇器
 * 使用方式: testSelector('.game-log')
 */
window.testSelector = function(selector) {
  console.log(`[除錯] 測試選擇器: ${selector}`);
  const elements = document.querySelectorAll(selector);
  console.log(`找到 ${elements.length} 個元素:`, elements);
  return elements;
};

/**
 * 重置統計
 */
window.resetDiceStats = function() {
  if (confirm('確定要重置所有統計資料嗎？')) {
    diceTracker.reset();
    console.log('[除錯] 統計已重置');
  }
};

// ==================== 資源追蹤（進階功能） ====================

/**
 * 嘗試追蹤資源變化
 * 注意：這需要根據實際DOM結構調整
 */
function trackResources() {
  for (const selector of CONFIG.resourceSelectors) {
    try {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        // 這裡需要根據實際網站結構來解析
        // 目前只是示範架構
        console.log('[Resource Tracker] 發現資源元素:', element);
      }
    } catch (e) {
      // 忽略無效選擇器
    }
  }
}

// 每5秒掃描一次資源（可選）
// setInterval(trackResources, 5000);

// ==================== 注入進階追蹤腳本 ====================

function injectScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected.js');
  script.onload = function() {
    console.log('[Colonist Tracker] Injected script 已載入');
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}

// 等待 DOM 載入後注入
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript);
} else {
  injectScript();
}

// ==================== 監聽來自 Injected Script 的訊息 ====================

window.addEventListener('message', function(event) {
  // 只接受來自同源的訊息
  if (event.source !== window) return;

  const message = event.data;

  switch (message.type) {
    case 'COLONIST_DICE_ROLL':
      console.log('[Content] 接收到骰子事件:', message.data);

      // 嘗試提取骰子值
      const diceValue = message.data.roll || message.data.value || message.data.dice;
      if (diceValue) {
        diceTracker.recordRoll(diceValue);
      }
      break;

    case 'COLONIST_RESOURCES':
      console.log('[Content] 接收到資源事件:', message.data);

      // 處理資源資料
      if (message.data.playerResources) {
        for (const [player, resources] of Object.entries(message.data.playerResources)) {
          for (const [type, count] of Object.entries(resources)) {
            resourceTracker.updatePlayerResources(player, type, count);
          }
        }
      }
      break;

    case 'COLONIST_GAME_STATE':
      console.log('[Content] 接收到遊戲狀態:', message.data);
      // 處理完整的遊戲狀態
      break;
  }
});

console.log('[Colonist Tracker] 內容腳本初始化完成');
console.log('[Colonist Tracker] 可用除錯指令: scanForDice(), testSelector(), resetDiceStats()');
