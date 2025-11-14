// 三层递进搜索策略核心模块

import * as BookmarkSearch from './bookmarkSearch.js';
import * as HistorySearch from './historySearch.js';

// 提取友好的错误信息
function extractErrorMessage(error) {
  if (!error || !error.message) {
    return '未知错误';
  }
  
  const message = error.message;
  const status = error.status;
  
  // 403 错误（账户余额、权限等）
  if (status === 403 || message.includes('403') || message.includes('overdue balance') || message.includes('余额')) {
    return '账户余额不足，请充值或使用自定义 API Key';
  }
  
  // API 限流错误
  if (status === 429 || message.includes('429') || message.includes('Too Many Requests') || 
      message.includes('inference limit') || message.includes('rate limit')) {
    return 'API 调用次数已达上限，请稍后再试或使用自定义 API Key';
  }
  
  // 超时错误
  if (message.includes('TIMEOUT') || message.includes('timeout')) {
    return '请求超时，请稍后重试';
  }
  
  // 网络错误
  if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
    return '网络连接失败，请检查网络';
  }
  
  // 其他错误，返回简化后的错误信息
  return message
    .replace(/Request id: [^\s]+/g, '')
    .replace(/Request id:[^\s]+/g, '')
    .replace(/\s+/g, ' ')
    .trim() || '搜索失败';
}

// 书签三层递进搜索
async function layeredSearchBookmarks(query, bookmarks) {
  // 第一层：关键词匹配
  console.log('🔍 第一层：关键词匹配');
  const keywordResults = BookmarkSearch.keywordSearchBookmarks(query, bookmarks);
  
  if (keywordResults.length >= 5 && keywordResults[0]?.score >= 20) {
    console.log(`✅ 关键词匹配成功：找到 ${keywordResults.length} 个结果，最高分 ${keywordResults[0]?.score}`);
    return {
      results: keywordResults,
      method: '关键词匹配'
    };
  }
  
  console.log(`⚠️ 关键词匹配不够好：${keywordResults.length} 个结果，进入第二层`);
  
  // 第二层：向量搜索
  console.log('🔍 第二层：向量搜索（TF-IDF）');
  const vectorResults = await BookmarkSearch.vectorSearch(query, bookmarks);
  
  if (vectorResults.length >= 3 && vectorResults[0]?.score >= 30) {
    console.log(`✅ 向量搜索成功：找到 ${vectorResults.length} 个结果，最高相似度 ${vectorResults[0]?.score}%`);
    return {
      results: vectorResults,
      method: '向量搜索'
    };
  }
  
  console.log(`⚠️ 向量搜索不够好：${vectorResults.length} 个结果，进入第三层`);
  
  // 第三层：AI 搜索
  console.log('🔍 第三层：AI 语义搜索');
  try {
    const aiResults = await BookmarkSearch.aiSearch(query, bookmarks);
    console.log(`✅ AI 搜索完成：找到 ${aiResults.length} 个结果`);
    return {
      results: aiResults,
      method: 'AI 语义搜索'
    };
  } catch (error) {
    console.error('AI 搜索失败，回退到已有结果:', error);
    
    const errorMessage = extractErrorMessage(error);
    
    // AI 搜索失败时，回退到向量搜索或关键词搜索的结果
    if (vectorResults.length > 0) {
      console.log(`⚠️ 回退到向量搜索结果：${vectorResults.length} 个结果`);
      return {
        results: vectorResults,
        method: '向量搜索（AI 搜索失败）',
        error: errorMessage
      };
    } else if (keywordResults.length > 0) {
      console.log(`⚠️ 回退到关键词匹配结果：${keywordResults.length} 个结果`);
      return {
        results: keywordResults,
        method: '关键词匹配（AI 搜索失败）',
        error: errorMessage
      };
    } else {
      throw error;
    }
  }
}

// 历史记录三层递进搜索
async function layeredSearchHistory(query, historyItems) {
  // 第一层：关键词匹配
  console.log('🔍 第一层：历史记录关键词匹配');
  const keywordResults = HistorySearch.keywordSearchHistory(query, historyItems);
  
  if (keywordResults.length >= 5 && keywordResults[0]?.score >= 20) {
    console.log(`✅ 关键词匹配成功：找到 ${keywordResults.length} 个结果，最高分 ${keywordResults[0]?.score}`);
    return {
      results: keywordResults,
      method: '关键词匹配'
    };
  }
  
  console.log(`⚠️ 关键词匹配不够好：${keywordResults.length} 个结果，进入第二层`);
  
  // 第二层：向量搜索
  console.log('🔍 第二层：历史记录向量搜索（TF-IDF）');
  const vectorResults = await HistorySearch.vectorSearch(query, historyItems);
  
  if (vectorResults.length >= 3 && vectorResults[0]?.score >= 30) {
    console.log(`✅ 向量搜索成功：找到 ${vectorResults.length} 个结果，最高相似度 ${vectorResults[0]?.score}%`);
    return {
      results: vectorResults,
      method: '向量搜索'
    };
  }
  
  console.log(`⚠️ 向量搜索不够好：${vectorResults.length} 个结果，进入第三层`);
  
  // 第三层：AI 搜索
  console.log('🔍 第三层：历史记录 AI 语义搜索');
  try {
    const aiResults = await HistorySearch.aiSearch(query, historyItems);
    console.log(`✅ AI 搜索完成：找到 ${aiResults.length} 个结果`);
    return {
      results: aiResults,
      method: 'AI 语义搜索'
    };
  } catch (error) {
    console.error('AI 搜索失败，回退到已有结果:', error);
    
    const errorMessage = extractErrorMessage(error);
    
    if (vectorResults.length > 0) {
      console.log(`⚠️ 回退到向量搜索结果：${vectorResults.length} 个结果`);
      return {
        results: vectorResults,
        method: '向量搜索（AI 搜索失败）',
        error: errorMessage
      };
    } else if (keywordResults.length > 0) {
      console.log(`⚠️ 回退到关键词匹配结果：${keywordResults.length} 个结果`);
      return {
        results: keywordResults,
        method: '关键词匹配（AI 搜索失败）',
        error: errorMessage
      };
    } else {
      throw error;
    }
  }
}

// 导出
export {
  layeredSearchBookmarks,
  layeredSearchHistory,
  extractErrorMessage
};
