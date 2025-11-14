// 存储管理模块

// 书签摘要缓存
let bookmarkSummaries = {};

// 书签使用统计
let bookmarkUsageStats = {};

// 加载书签摘要
async function loadBookmarkSummaries() {
  try {
    const stored = await chrome.storage.local.get(['bookmarkSummaries']);
    bookmarkSummaries = stored.bookmarkSummaries || {};
    console.log(`已加载 ${Object.keys(bookmarkSummaries).length} 个书签摘要`);
  } catch (error) {
    console.error('加载书签摘要失败:', error);
    bookmarkSummaries = {};
  }
  return bookmarkSummaries;
}

// 保存书签摘要
async function saveBookmarkSummaries() {
  try {
    await chrome.storage.local.set({ bookmarkSummaries });
  } catch (error) {
    console.error('保存书签摘要失败:', error);
  }
}

// 设置书签摘要
function setBookmarkSummary(url, summary) {
  bookmarkSummaries[url] = summary;
  return saveBookmarkSummaries();
}

// 获取书签摘要
function getBookmarkSummary(url) {
  return bookmarkSummaries[url] || null;
}

// 加载书签使用统计
async function loadBookmarkUsageStats() {
  try {
    const stored = await chrome.storage.local.get(['bookmarkUsageStats']);
    bookmarkUsageStats = stored.bookmarkUsageStats || {};
    console.log(`已加载 ${Object.keys(bookmarkUsageStats).length} 个书签使用统计`);
  } catch (error) {
    console.error('加载书签使用统计失败:', error);
    bookmarkUsageStats = {};
  }
  return bookmarkUsageStats;
}

// 保存书签使用统计
async function saveBookmarkUsageStats() {
  try {
    await chrome.storage.local.set({ bookmarkUsageStats });
  } catch (error) {
    console.error('保存书签使用统计失败:', error);
  }
}

// 记录书签访问
function recordBookmarkAccess(url) {
  const now = Date.now();
  
  if (!bookmarkUsageStats[url]) {
    bookmarkUsageStats[url] = {
      firstAccess: now,
      lastAccess: now,
      accessCount: 0,
      accessTimes: []
    };
  }
  
  bookmarkUsageStats[url].lastAccess = now;
  bookmarkUsageStats[url].accessCount = (bookmarkUsageStats[url].accessCount || 0) + 1;
  bookmarkUsageStats[url].accessTimes.push(now);
  
  // 只保留最近30天的访问记录
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  bookmarkUsageStats[url].accessTimes = bookmarkUsageStats[url].accessTimes.filter(
    time => time > thirtyDaysAgo
  );
  
  saveBookmarkUsageStats();
}

// 获取书签使用频率信息
function getBookmarkUsageInfo(url) {
  const stats = bookmarkUsageStats[url];
  if (!stats) {
    return {
      isZombie: true,
      lastAccessText: '从未访问',
      accessCount: 0,
      frequency: 'never'
    };
  }
  
  const now = Date.now();
  const lastAccess = stats.lastAccess;
  const daysSinceLastAccess = Math.floor((now - lastAccess) / (24 * 60 * 60 * 1000));
  const accessCount = stats.accessCount || 0;
  
  let lastAccessText = '';
  let frequency = 'low';
  
  if (daysSinceLastAccess === 0) {
    lastAccessText = '今天访问';
    frequency = 'high';
  } else if (daysSinceLastAccess === 1) {
    lastAccessText = '昨天访问';
    frequency = 'high';
  } else if (daysSinceLastAccess < 7) {
    lastAccessText = `${daysSinceLastAccess}天前访问`;
    frequency = 'medium';
  } else if (daysSinceLastAccess < 30) {
    lastAccessText = `${daysSinceLastAccess}天前访问`;
    frequency = 'low';
  } else {
    lastAccessText = `${Math.floor(daysSinceLastAccess / 30)}个月前访问`;
    frequency = 'never';
  }
  
  return {
    isZombie: daysSinceLastAccess > 90 || accessCount === 0,
    lastAccessText,
    accessCount,
    frequency,
    daysSinceLastAccess
  };
}

// 导出
export {
  loadBookmarkSummaries,
  saveBookmarkSummaries,
  setBookmarkSummary,
  getBookmarkSummary,
  loadBookmarkUsageStats,
  recordBookmarkAccess,
  getBookmarkUsageInfo,
  bookmarkSummaries,
  bookmarkUsageStats
};
