// AI API 调用模块

import { getApiKey } from '../config.js';
import { extractJsonFromAIContent } from './jsonParser.js';

const API_URL = 'https://api.moonshot.cn/v1/chat/completions';
const MODEL = 'moonshot-v1-8k';
const TIMEOUT = 20000; // 20秒超时

// AI 搜索（书签）- 优化版：AI 提取关键词，本地匹配
async function aiSearchBookmarks(query, bookmarks) {
  // 第一步：让 AI 理解用户查询，提取搜索关键词
  const prompt = `你是一个搜索关键词提取助手。用户想要搜索书签，请分析用户的查询意图，提取出最相关的 3-5 个搜索关键词。

用户查询：${query}

请以 JSON 格式返回关键词列表，格式如下：
{
  "keywords": ["关键词1", "关键词2", "关键词3"]
}

注意：
1. 关键词应该是核心概念、技术名称、主题等
2. 避免停用词（如"的"、"是"、"在"等）
3. 如果是英文查询，保持英文；如果是中文，保持中文
4. 如果查询是无意义的字符串（如随机数字、乱码），返回空数组：{"keywords": []}`;

  try {
    console.log('AI 提取关键词:', query);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 200
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`AI 关键词提取失败 (${response.status}):`, errorText);
      throw new Error(`AI API 错误: ${response.status}`);
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    if (!content) {
      console.error('AI 返回为空');
      throw new Error('AI 返回为空');
    }
    
    console.log('AI 原始响应:', content);
    
    // 解析关键词
    const parsed = extractJsonFromAIContent(content);
    const keywords = parsed?.keywords || [];
    
    if (!Array.isArray(keywords) || keywords.length === 0) {
      console.warn('AI 未返回有效关键词，使用原始查询');
      // 如果 AI 失败，回退到原始查询分词
      return searchByKeywords(query.split(/\s+/), bookmarks);
    }
    
    console.log('AI 提取的关键词:', keywords);
    
    // 第二步：使用提取的关键词在本地搜索
    return searchByKeywords(keywords, bookmarks);
    
  } catch (error) {
    console.error('AI 关键词提取失败，回退到本地搜索:', error);
    // AI 失败时，回退到简单分词
    return searchByKeywords(query.split(/\s+/), bookmarks);
  }
}

// 根据关键词搜索书签（本地）
function searchByKeywords(keywords, bookmarks) {
  const keywordsLower = keywords.map(k => k.toLowerCase().trim()).filter(k => k.length > 0);
  
  const scored = bookmarks.map(bookmark => {
    let score = 0;
    const titleLower = bookmark.title.toLowerCase();
    const urlLower = bookmark.url.toLowerCase();
    const text = `${titleLower} ${urlLower}`;
    
    keywordsLower.forEach(keyword => {
      // 标题完全匹配
      if (titleLower === keyword) {
        score += 50;
      }
      // 标题包含关键词
      else if (titleLower.includes(keyword)) {
        score += 30;
      }
      // URL 包含关键词
      else if (urlLower.includes(keyword)) {
        score += 10;
      }
      
      // 关键词在文本中的位置越靠前，分数越高
      const index = text.indexOf(keyword);
      if (index !== -1) {
        score += Math.max(0, 10 - index / 10);
      }
    });
    
    return { ...bookmark, score };
  });
  
  const results = scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(item => ({
      title: item.title,
      url: item.url,
      score: Math.round(item.score),
      reason: `AI 关键词: ${keywordsLower.join(', ')}`
    }));
  
  console.log(`关键词匹配结果: ${results.length} 个`);
  return results;
}

// AI 搜索（历史记录）- 优化版：AI 提取关键词，本地匹配
async function aiSearchHistory(query, historyItems) {
  // 复用同样的逻辑：AI 提取关键词
  const prompt = `你是一个搜索关键词提取助手。用户想要搜索浏览器历史记录，请分析用户的查询意图，提取出最相关的 3-5 个搜索关键词。

用户查询：${query}

请以 JSON 格式返回关键词列表，格式如下：
{
  "keywords": ["关键词1", "关键词2", "关键词3"]
}

注意：
1. 关键词应该是核心概念、技术名称、主题等
2. 避免停用词（如"的"、"是"、"在"等）
3. 如果是英文查询，保持英文；如果是中文，保持中文
4. 如果查询是无意义的字符串（如随机数字、乱码），返回空数组：{"keywords": []}`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 200
      })
    });
    
    if (!response.ok) {
      throw new Error(`AI API 错误: ${response.status}`);
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const parsed = extractJsonFromAIContent(content);
    const keywords = parsed?.keywords || [];
    
    if (!Array.isArray(keywords) || keywords.length === 0) {
      return searchHistoryByKeywords(query.split(/\s+/), historyItems);
    }
    
    return searchHistoryByKeywords(keywords, historyItems);
    
  } catch (error) {
    console.error('AI 关键词提取失败（历史）:', error);
    return searchHistoryByKeywords(query.split(/\s+/), historyItems);
  }
}

// 根据关键词搜索历史记录（本地）
function searchHistoryByKeywords(keywords, historyItems) {
  const keywordsLower = keywords.map(k => k.toLowerCase().trim()).filter(k => k.length > 0);
  
  const scored = historyItems.map(item => {
    let score = 0;
    const titleLower = (item.title || '').toLowerCase();
    const urlLower = item.url.toLowerCase();
    const text = `${titleLower} ${urlLower}`;
    
    keywordsLower.forEach(keyword => {
      // 标题完全匹配
      if (titleLower === keyword) {
        score += 50;
      }
      // 标题包含关键词
      else if (titleLower.includes(keyword)) {
        score += 30;
      }
      // URL 包含关键词
      else if (urlLower.includes(keyword)) {
        score += 10;
      }
      
      // 关键词在文本中的位置越靠前，分数越高
      const index = text.indexOf(keyword);
      if (index !== -1) {
        score += Math.max(0, 10 - index / 10);
      }
    });
    
    // ⚠️ 只有匹配到关键词时，才加访问次数分
    if (score > 0 && item.visitCount > 0) {
      score += Math.min(item.visitCount / 10, 5);
    }
    
    return { ...item, score };
  });
  
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.lastVisitTime || 0) - (a.lastVisitTime || 0);
    })
    .slice(0, 10)
    .map(item => ({
      title: item.title,
      url: item.url,
      score: Math.round(item.score),
      reason: `AI 关键词: ${keywordsLower.join(', ')}`,
      visitCount: item.visitCount,
      lastVisitTime: item.lastVisitTime
    }));
}

// 生成书签摘要
async function generateBookmarkSummary(bookmark) {
  const prompt = `请为以下书签生成一个简短的中文摘要（1-2句话），描述这个网站的主要内容和用途：

标题：${bookmark.title}
URL：${bookmark.url}

请只返回摘要内容，不要包含其他说明文字。`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 200
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('生成摘要 API 错误:', response.status, errorText);
      return null;
    }
    
    const data = await response.json();
    
    // 月之暗面 API 的响应格式
    const summary = data.choices?.[0]?.message?.content || '';
    
    if (!summary) {
      console.error('生成摘要返回为空:', data);
      return null;
    }
    
    // 清理摘要文本（移除可能的引号等）
    return summary.trim().replace(/^["']|["']$/g, '');
  } catch (error) {
    console.error('生成书签摘要失败:', error);
    return null;
  }
}

// 导出
export {
  aiSearchBookmarks,
  aiSearchHistory,
  generateBookmarkSummary
};
