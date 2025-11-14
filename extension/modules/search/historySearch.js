// 历史记录搜索模块

import { vectorSearchHistory } from './vectorSearch.js';
import { aiSearchHistory } from '../ai/aiClient.js';

// 第一层：关键词匹配
function keywordSearchHistory(query, historyItems) {
  const keywords = query.toLowerCase().split(/\s+/).filter(k => k.length > 0);
  
  const scored = historyItems.map(item => {
    let score = 0;
    const titleLower = (item.title || '').toLowerCase();
    const urlLower = item.url.toLowerCase();
    
    keywords.forEach(keyword => {
      // 标题匹配权重更高
      if (titleLower.includes(keyword)) {
        score += 10;
      }
      // URL 匹配权重较低
      if (urlLower.includes(keyword)) {
        score += 5;
      }
      // 完整匹配额外加分
      if (titleLower === keyword) {
        score += 5;
      }
    });
    
    // ⚠️ 只有匹配到关键词时，才加访问次数分
    // 避免没有匹配但访问次数多的项出现在结果中
    if (score > 0 && item.visitCount > 0) {
      score += Math.min(item.visitCount / 10, 5);
    }
    
    return { ...item, score };
  });
  
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => {
      // 先按分数排序，再按访问时间排序
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return (b.lastVisitTime || 0) - (a.lastVisitTime || 0);
    })
    .slice(0, 10)
    .map(item => ({
      title: item.title,
      url: item.url,
      score: Math.round(item.score),
      reason: `关键词匹配: ${keywords.join(', ')}`,
      visitCount: item.visitCount,
      lastVisitTime: item.lastVisitTime
    }));
}

// 第二层：向量搜索
async function vectorSearch(query, historyItems) {
  return await vectorSearchHistory(query, historyItems);
}

// 第三层：AI 搜索
async function aiSearch(query, historyItems) {
  return await aiSearchHistory(query, historyItems);
}

// 导出
export {
  keywordSearchHistory,
  vectorSearch,
  aiSearch
};
