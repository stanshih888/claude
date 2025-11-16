/**
 * Popup 介面控制
 */

console.log('[Popup] 載入中...');

// ==================== 資料載入 ====================

async function loadStats() {
  const result = await chrome.storage.local.get(['diceStats', 'resourceData']);
  const stats = result.diceStats || {
    rolls: {},
    totalRolls: 0,
    history: [],
  };

  console.log('[Popup] 統計資料:', stats);
  renderStats(stats);
  renderChart(stats);
  renderHistory(stats);
}

// ==================== 渲染統計 ====================

function renderStats(stats) {
  // 總骰數
  document.getElementById('totalRolls').textContent = stats.totalRolls;

  // 各數字統計
  const container = document.getElementById('diceStats');
  container.innerHTML = '';

  // 理論機率
  const theoretical = {
    2: 1/36, 3: 2/36, 4: 3/36, 5: 4/36, 6: 5/36,
    7: 6/36, 8: 5/36, 9: 4/36, 10: 3/36, 11: 2/36, 12: 1/36
  };

  for (let num = 2; num <= 12; num++) {
    const count = stats.rolls[num] || 0;
    const percentage = stats.totalRolls > 0
      ? ((count / stats.totalRolls) * 100).toFixed(1)
      : 0;
    const theoreticalPct = (theoretical[num] * 100).toFixed(1);

    const item = document.createElement('div');
    item.className = 'dice-item';

    // 計算差異（實際 vs 理論）
    const diff = percentage - theoreticalPct;
    const diffClass = diff > 2 ? 'high' : diff < -2 ? 'low' : 'normal';

    item.innerHTML = `
      <div class="dice-number">${num}</div>
      <div class="dice-info">
        <div class="dice-count">出現 ${count} 次</div>
        <div class="dice-percentage ${diffClass}">
          ${percentage}%
          <span class="theoretical">(理論: ${theoreticalPct}%)</span>
        </div>
        <div class="dice-bar">
          <div class="dice-bar-fill" style="width: ${Math.min(percentage * 3, 100)}%"></div>
        </div>
      </div>
    `;

    container.appendChild(item);
  }
}

// ==================== 渲染圖表 ====================

function renderChart(stats) {
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  // 清空畫布
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (stats.totalRolls === 0) {
    ctx.fillStyle = '#666';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('尚無資料', canvas.width / 2, canvas.height / 2);
    return;
  }

  // 繪製長條圖
  const barWidth = 25;
  const gap = 2;
  const maxHeight = 120;

  // 找出最大值用於縮放
  let maxCount = 0;
  for (let num = 2; num <= 12; num++) {
    maxCount = Math.max(maxCount, stats.rolls[num] || 0);
  }

  for (let num = 2; num <= 12; num++) {
    const count = stats.rolls[num] || 0;
    const x = (num - 2) * (barWidth + gap) + 10;
    const height = maxCount > 0 ? (count / maxCount) * maxHeight : 0;
    const y = canvas.height - height - 20;

    // 繪製長條
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(x, y, barWidth, height);

    // 繪製數字標籤
    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(num, x + barWidth / 2, canvas.height - 5);

    // 繪製次數
    if (count > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(count, x + barWidth / 2, y + 15);
    }
  }
}

// ==================== 渲染歷史 ====================

function renderHistory(stats) {
  const container = document.getElementById('history');
  container.innerHTML = '';

  if (!stats.history || stats.history.length === 0) {
    container.innerHTML = '<p class="empty-text">尚無記錄</p>';
    return;
  }

  // 顯示最近10筆
  const recent = stats.history.slice(-10).reverse();

  recent.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';

    const time = new Date(item.timestamp).toLocaleTimeString('zh-TW');
    div.innerHTML = `
      <span class="history-value">${item.value}</span>
      <span class="history-time">${time}</span>
    `;

    container.appendChild(div);
  });
}

// ==================== 重置功能 ====================

document.getElementById('resetBtn').addEventListener('click', async () => {
  if (!confirm('確定要重置所有統計資料嗎？')) {
    return;
  }

  await chrome.storage.local.set({
    diceStats: {
      rolls: {},
      totalRolls: 0,
      history: [],
    }
  });

  console.log('[Popup] 統計已重置');
  loadStats();
});

// ==================== 自動更新 ====================

// 監聽 storage 變化
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.diceStats) {
    console.log('[Popup] 檢測到資料變化，重新載入');
    loadStats();
  }
});

// 定期更新（每秒）
setInterval(() => {
  loadStats();
}, 1000);

// ==================== 初始化 ====================

loadStats();
console.log('[Popup] 初始化完成');
