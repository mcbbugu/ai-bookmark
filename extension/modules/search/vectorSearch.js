// 向量搜索工具模块（TF-IDF + 余弦相似度）

// 分词（简单版本：按空格和标点分割）
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fa5]/g, ' ') // 保留中文、英文、数字
    .split(/\s+/)
    .filter(term => term.length > 0);
}

// 计算 TF-IDF 向量
function computeTFIDF(terms, documents) {
  const termFreq = {};
  const docFreq = {};
  const totalDocs = documents.length;
  
  // 统计词频和文档频率
  terms.forEach(term => {
    termFreq[term] = (termFreq[term] || 0) + 1;
  });
  
  documents.forEach(doc => {
    // 支持书签和历史记录两种数据结构
    const docText = doc.title && doc.url 
      ? `${doc.title} ${doc.url}`.toLowerCase()
      : (doc.title || doc.url || '').toLowerCase();
    const docTerms = new Set(tokenize(docText));
    terms.forEach(term => {
      if (docTerms.has(term)) {
        docFreq[term] = (docFreq[term] || 0) + 1;
      }
    });
  });
  
  // 计算 TF-IDF
  const vector = {};
  const totalTerms = terms.length;
  
  Object.keys(termFreq).forEach(term => {
    const tf = termFreq[term] / totalTerms;
    const df = docFreq[term] || 0;
    const idf = df > 0 ? Math.log(totalDocs / df) : 0;
    vector[term] = tf * idf;
  });
  
  return vector;
}

// 计算余弦相似度
function cosineSimilarity(vecA, vecB) {
  const terms = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  terms.forEach(term => {
    const a = vecA[term] || 0;
    const b = vecB[term] || 0;
    dotProduct += a * b;
    normA += a * a;
    normB += b * b;
  });
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 向量搜索（书签）
async function vectorSearchBookmarks(query, bookmarks) {
  try {
    const maxBookmarks = 200;
    const bookmarksToSearch = bookmarks.length > maxBookmarks 
      ? bookmarks.slice(0, maxBookmarks) 
      : bookmarks;
    
    const queryTerms = tokenize(query);
    const queryVector = computeTFIDF(queryTerms, bookmarksToSearch);
    
    const results = [];
    
    if (bookmarksToSearch.length < 100) {
      bookmarksToSearch.forEach(bookmark => {
        const bookmarkText = `${bookmark.title} ${bookmark.url}`;
        const bookmarkTerms = tokenize(bookmarkText);
        const bookmarkVector = computeTFIDF(bookmarkTerms, bookmarksToSearch);
        const similarity = cosineSimilarity(queryVector, bookmarkVector);
        
        if (similarity > 0) {
          results.push({
            title: bookmark.title,
            url: bookmark.url,
            score: similarity,
            reason: `语义相似度: ${(similarity * 100).toFixed(1)}%`
          });
        }
      });
    } else {
      const chunkSize = 30;
      for (let i = 0; i < bookmarksToSearch.length; i += chunkSize) {
        const chunk = bookmarksToSearch.slice(i, i + chunkSize);
        
        chunk.forEach(bookmark => {
          const bookmarkText = `${bookmark.title} ${bookmark.url}`;
          const bookmarkTerms = tokenize(bookmarkText);
          const bookmarkVector = computeTFIDF(bookmarkTerms, bookmarksToSearch);
          const similarity = cosineSimilarity(queryVector, bookmarkVector);
          
          if (similarity > 0) {
            results.push({
              title: bookmark.title,
              url: bookmark.url,
              score: similarity,
              reason: `语义相似度: ${(similarity * 100).toFixed(1)}%`
            });
          }
        });
        
        if (i + chunkSize < bookmarksToSearch.length) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
    }
    
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(item => ({
        ...item,
        score: Math.round(item.score * 100)
      }));
  } catch (error) {
    console.error('向量搜索失败:', error);
    return [];
  }
}

// 向量搜索（历史记录）
async function vectorSearchHistory(query, historyItems) {
  try {
    const maxItems = 200;
    const itemsToSearch = historyItems.length > maxItems 
      ? historyItems.slice(0, maxItems) 
      : historyItems;
    
    const queryTerms = tokenize(query);
    const queryVector = computeTFIDF(queryTerms, itemsToSearch);
    
    const results = [];
    
    if (itemsToSearch.length < 100) {
      itemsToSearch.forEach(item => {
        const itemText = `${item.title} ${item.url}`;
        const itemTerms = tokenize(itemText);
        const itemVector = computeTFIDF(itemTerms, itemsToSearch);
        const similarity = cosineSimilarity(queryVector, itemVector);
        
        if (similarity > 0) {
          results.push({
            title: item.title,
            url: item.url,
            score: similarity,
            reason: `语义相似度: ${(similarity * 100).toFixed(1)}%`,
            visitCount: item.visitCount,
            lastVisitTime: item.lastVisitTime
          });
        }
      });
    } else {
      const chunkSize = 30;
      for (let i = 0; i < itemsToSearch.length; i += chunkSize) {
        const chunk = itemsToSearch.slice(i, i + chunkSize);
        
        chunk.forEach(item => {
          const itemText = `${item.title} ${item.url}`;
          const itemTerms = tokenize(itemText);
          const itemVector = computeTFIDF(itemTerms, itemsToSearch);
          const similarity = cosineSimilarity(queryVector, itemVector);
          
          if (similarity > 0) {
            results.push({
              title: item.title,
              url: item.url,
              score: similarity,
              reason: `语义相似度: ${(similarity * 100).toFixed(1)}%`,
              visitCount: item.visitCount,
              lastVisitTime: item.lastVisitTime
            });
          }
        });
        
        if (i + chunkSize < itemsToSearch.length) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
    }
    
    return results
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return (b.lastVisitTime || 0) - (a.lastVisitTime || 0);
      })
      .slice(0, 10)
      .map(item => ({
        ...item,
        score: Math.round(item.score * 100)
      }));
  } catch (error) {
    console.error('历史记录向量搜索失败:', error);
    return [];
  }
}

// 导出
export {
  tokenize,
  computeTFIDF,
  cosineSimilarity,
  vectorSearchBookmarks,
  vectorSearchHistory
};
