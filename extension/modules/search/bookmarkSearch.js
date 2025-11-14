// 书签搜索模块

import { vectorSearchBookmarks } from './vectorSearch.js';
import { aiSearchBookmarks } from '../ai/aiClient.js';

// 第一层：关键词匹配
function keywordSearchBookmarks(query, bookmarks) {
  const keywords = query.toLowerCase().split(/\s+/).filter(k => k.length > 0);
  
  const scored = bookmarks.map(bookmark => {
    let score = 0;
    const titleLower = bookmark.title.toLowerCase();
    const urlLower = bookmark.url.toLowerCase();
    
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
    
    return { ...bookmark, score };
  });
  
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(item => ({
      title: item.title,
      url: item.url,
      score: item.score,
      reason: `关键词匹配: ${keywords.join(', ')}`
    }));
}

// 第二层：向量搜索
async function vectorSearch(query, bookmarks) {
  return await vectorSearchBookmarks(query, bookmarks);
}

// 第三层：AI 搜索
async function aiSearch(query, bookmarks) {
  return await aiSearchBookmarks(query, bookmarks);
}

// 导出
export {
  keywordSearchBookmarks,
  vectorSearch,
  aiSearch
};
