// UI 显示模块

import { getBookmarkSummary, getBookmarkUsageInfo } from '../storage.js';
import { generateBookmarkSummary } from '../ai/aiClient.js';
import { setBookmarkSummary } from '../storage.js';

// 转义 HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 显示结果
function displayResults(results, method, currentSearchMode, bookmarks) {
  console.log('displayResults 被调用:', { resultsCount: results.length, method });
  
  const resultsDiv = document.getElementById('results');
  
  if (!results || results.length === 0) {
    const emptyText = currentSearchMode === 'bookmarks' 
      ? '没有找到相关的书签' 
      : '没有找到相关的历史记录';
    resultsDiv.innerHTML = `
      <div class="empty-state">
        <p>${emptyText}</p>
      </div>
    `;
    return;
  }
  
  // 显示搜索方式标签
  const methodBadge = method ? `<div class="search-method-badge">${method}</div>` : '';
  
  resultsDiv.innerHTML = methodBadge + results.map(result => {
    console.log('处理结果项:', result);
    
    // 书签模式：显示摘要和使用频率
    if (currentSearchMode === 'bookmarks') {
      const summary = getBookmarkSummary(result.url);
      const usageInfo = getBookmarkUsageInfo(result.url);
      
      let usageBadge = '';
      if (usageInfo.isZombie) {
        usageBadge = '<span class="usage-badge usage-zombie" title="僵尸书签（90天未访问）">僵尸</span>';
      } else if (usageInfo.frequency === 'high') {
        usageBadge = `<span class="usage-badge usage-high" title="${usageInfo.lastAccessText}">常用</span>`;
      } else if (usageInfo.frequency === 'medium') {
        usageBadge = `<span class="usage-badge usage-medium" title="${usageInfo.lastAccessText}">偶尔</span>`;
      } else {
        usageBadge = `<span class="usage-badge usage-low" title="${usageInfo.lastAccessText}">很少</span>`;
      }
      
      return `
      <div class="bookmark-item" data-url="${result.url}">
        <div class="bookmark-info">
          <div class="bookmark-header">
            <div class="bookmark-title">${escapeHtml(result.title)}</div>
            ${usageBadge}
          </div>
          <div class="bookmark-url">${escapeHtml(result.url)}</div>
          ${summary ? `<div class="bookmark-summary">${escapeHtml(summary)}</div>` : ''}
          ${result.reason ? `<div class="bookmark-reason">${escapeHtml(result.reason)}</div>` : ''}
        </div>
        ${result.score !== undefined ? `<div class="bookmark-score">${result.score}%</div>` : ''}
      </div>
    `;
    } else {
      // 历史记录模式：显示访问时间和访问次数
      const lastVisitTime = result.lastVisitTime || 0;
      const visitCount = result.visitCount || 0;
      
      let timeText = '';
      if (lastVisitTime > 0) {
        const now = Date.now();
        const diff = now - lastVisitTime;
        const days = Math.floor(diff / (24 * 60 * 60 * 1000));
        const hours = Math.floor(diff / (60 * 60 * 1000));
        const minutes = Math.floor(diff / (60 * 1000));
        
        if (days > 0) {
          timeText = `${days}天前`;
        } else if (hours > 0) {
          timeText = `${hours}小时前`;
        } else if (minutes > 0) {
          timeText = `${minutes}分钟前`;
        } else {
          timeText = '刚刚';
        }
      }
      
      return `
      <div class="bookmark-item" data-url="${result.url}">
        <div class="bookmark-info">
          <div class="bookmark-header">
            <div class="bookmark-title">${escapeHtml(result.title)}</div>
            ${timeText ? `<span class="history-time-badge">${timeText}</span>` : ''}
          </div>
          <div class="bookmark-url">${escapeHtml(result.url)}</div>
          ${visitCount > 0 ? `<div class="bookmark-reason">访问 ${visitCount} 次</div>` : ''}
          ${result.reason ? `<div class="bookmark-reason">${escapeHtml(result.reason)}</div>` : ''}
        </div>
        ${result.score !== undefined ? `<div class="bookmark-score">${result.score}%</div>` : ''}
      </div>
    `;
    }
  }).join('');
  
  // 异步生成摘要（仅书签模式）
  if (currentSearchMode === 'bookmarks') {
    generateSummariesForResults(results, bookmarks);
  }
  
  console.log('结果已显示到页面');
}

// 批量生成书签摘要（后台异步）
async function generateSummariesForResults(results, bookmarks) {
  // 只为前5个结果生成摘要，避免API调用过多
  const topResults = results.slice(0, 5);
  
  // 🔧 修复：串行生成摘要，避免并发超限（Moonshot 并发限制为 3）
  for (const result of topResults) {
    const bookmark = bookmarks.find(b => b.url === result.url);
    const existingSummary = getBookmarkSummary(result.url);
    
    if (bookmark && !existingSummary) {
      try {
        const summary = await generateBookmarkSummary(bookmark);
        if (summary) {
          await setBookmarkSummary(result.url, summary);
          // 更新显示
          updateBookmarkSummary(result.url, summary);
        }
      } catch (error) {
        console.error(`生成摘要失败 (${result.url}):`, error);
        // 继续处理下一个
      }
      
      // 每个请求间隔 500ms，避免触发限流
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
}

// 更新书签摘要显示
function updateBookmarkSummary(url, summary) {
  const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const bookmarkItem = document.querySelector(`.bookmark-item[data-url="${escapedUrl}"]`);
  if (bookmarkItem) {
    const bookmarkInfo = bookmarkItem.querySelector('.bookmark-info');
    if (bookmarkInfo && !bookmarkInfo.querySelector('.bookmark-summary')) {
      const summaryDiv = document.createElement('div');
      summaryDiv.className = 'bookmark-summary';
      summaryDiv.textContent = summary;
      bookmarkInfo.appendChild(summaryDiv);
    }
  }
}

// 显示/隐藏加载状态
function showLoading() {
  const loadingDiv = document.getElementById('loading');
  const resultsDiv = document.getElementById('results');
  loadingDiv.classList.remove('hidden');
  resultsDiv.innerHTML = '';
}

function hideLoading() {
  const loadingDiv = document.getElementById('loading');
  loadingDiv.classList.add('hidden');
}

// 显示/隐藏错误
function showError(message) {
  console.log('显示错误:', message);
  const errorDiv = document.getElementById('error');
  if (!errorDiv) {
    console.error('errorDiv 未找到');
    return;
  }
  errorDiv.textContent = message;
  errorDiv.classList.add('show');
  console.log('错误已显示');
}

function hideError() {
  const errorDiv = document.getElementById('error');
  if (errorDiv) {
    errorDiv.classList.remove('show');
  }
}

// 导出
export {
  displayResults,
  showLoading,
  hideLoading,
  showError,
  hideError,
  escapeHtml
};
