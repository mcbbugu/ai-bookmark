// AI Bookmark Search - 主入口文件
// 重构后的模块化版本

import { loadSettings, saveSettings } from './modules/config.js';
import { 
  loadBookmarkSummaries, 
  loadBookmarkUsageStats, 
  recordBookmarkAccess 
} from './modules/storage.js';
import { layeredSearchBookmarks, layeredSearchHistory } from './modules/search/layeredSearch.js';
import { keywordSearchBookmarks } from './modules/search/bookmarkSearch.js';
import { keywordSearchHistory } from './modules/search/historySearch.js';
import { 
  displayResults, 
  showLoading, 
  hideLoading, 
  showError, 
  hideError 
} from './modules/ui/display.js';

// ========== 简单翻译函数 ==========
function t(zh, en) {
  return currentLang === 'zh' ? zh : en;
}

// 更新页面上所有的文本
function updatePageLanguage() {
  // 更新 Tab 按钮文本
  if (bookmarkTab) bookmarkTab.textContent = t('书签', 'Bookmarks');
  if (historyTab) historyTab.textContent = t('历史记录', 'History');
  
  // 更新搜索按钮文本
  if (searchBtn) searchBtn.textContent = t('搜索', 'Search');
  
  // 更新加载文本
  const loadingText = document.querySelector('.loading span');
  if (loadingText) loadingText.textContent = t('AI 正在搜索', 'AI is searching');
  
  // 更新保存按钮文本
  if (saveSettingsBtn) saveSettingsBtn.textContent = t('保存设置', 'Save');
  
  // 更新输入框占位符
  updatePlaceholder();
}

// ========== 全局状态 ==========
let bookmarks = [];
let historyItems = [];
let currentSearchMode = 'bookmarks'; // 'bookmarks' 或 'history'
let currentLang = 'zh'; // 'zh' 或 'en'

// ========== DOM 元素 ==========
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsDiv = document.getElementById('results');
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const apiKeyInput = document.getElementById('apiKey');
const saveSettingsBtn = document.getElementById('saveSettings');
const bookmarkTab = document.getElementById('bookmarkTab');
const historyTab = document.getElementById('historyTab');
const langBtn = document.getElementById('langBtn');

// ========== 初始化 ==========
async function init() {
  console.log('初始化插件...');
  
  // 检查 DOM 元素是否存在
  if (!searchInput || !searchBtn || !bookmarkTab || !historyTab) {
    console.error('DOM 元素未找到，等待 DOM 加载...');
    setTimeout(init, 100);
    return;
  }
  
  try {
    await loadSettings();
    await loadBookmarks();
    await loadBookmarkSummaries();
    await loadBookmarkUsageStats();
    await loadLanguagePreference();
    setupEventListeners();
    updateApiKeyPlaceholder();
    console.log('插件初始化完成');
  } catch (error) {
    console.error('初始化失败:', error);
  showError(`${t('初始化失败', 'Init failed')}: ${error.message}`);
  }
}

// ========== 书签和历史记录加载 ==========
async function loadBookmarks() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getBookmarks' });
    if (response && response.success) {
      bookmarks = response.bookmarks;
      console.log(`已加载 ${bookmarks.length} 个书签`);
    }
  } catch (error) {
    console.error('加载书签失败:', error);
    showError(t('加载书签失败，请刷新重试', 'Failed to load bookmarks, please refresh'));
  }
}

async function loadHistory() {
  try {
    const items = await chrome.history.search({
      text: '',
      maxResults: 1000,
      startTime: Date.now() - 90 * 24 * 60 * 60 * 1000 // 最近90天
    });
    
    historyItems = items.map(item => ({
      title: item.title || item.url,
      url: item.url,
      visitCount: item.visitCount || 0,
      lastVisitTime: item.lastVisitTime || 0
    }));
    
    console.log(`已加载 ${historyItems.length} 条历史记录`);
  } catch (error) {
    console.error('加载历史记录失败:', error);
    showError(t('加载历史记录失败，请刷新重试', 'Failed to load history, please refresh'));
    historyItems = [];
  }
}

// ========== 设置管理 ==========
async function updateApiKeyPlaceholder() {
  if (apiKeyInput) {
    const { settings } = await import('./modules/config.js');
    if (settings.apiKey) {
      apiKeyInput.placeholder = '已设置自定义 API Key';
    } else {
      apiKeyInput.placeholder = '留空则使用默认 API Key';
    }
  }
}

async function handleSaveSettings() {
  await saveSettings(apiKeyInput.value);
  
  // 更新占位符
  const { settings } = await import('./modules/config.js');
  if (settings.apiKey) {
    apiKeyInput.placeholder = '已设置自定义 API Key';
    apiKeyInput.value = '';
  } else {
    apiKeyInput.placeholder = '留空则使用默认 API Key';
  }
  
  alert(t('设置已保存', 'Settings saved'));
  settingsPanel.classList.add('hidden');
}

// ========== Tab 切换 ==========
async function switchTab(mode) {
  console.log('切换Tab:', mode);
  currentSearchMode = mode;
  
  // 更新Tab样式
  if (bookmarkTab && historyTab) {
    if (mode === 'bookmarks') {
      bookmarkTab.classList.add('active');
      historyTab.classList.remove('active');
      updatePlaceholder();
    } else {
      historyTab.classList.add('active');
      bookmarkTab.classList.remove('active');
      updatePlaceholder();
    }
  }
  
  // 清空搜索结果和错误
  resultsDiv.innerHTML = '';
  searchInput.value = '';
  hideError();
  
  // 加载对应的数据
  if (mode === 'history' && historyItems.length === 0) {
    console.log('加载历史记录...');
    await loadHistory();
  }
  
  console.log('Tab切换完成:', mode);
}

// ========== 搜索处理 ==========
async function handleSearch() {
  console.log('handleSearch 被调用');
  const query = searchInput.value.trim();
  console.log('搜索查询:', query);
  
  if (!query) {
    console.log('查询为空，跳过');
    showError(t('请输入搜索内容', 'Please enter search text'));
    return;
  }
  
  // 🔧 修复：如果是历史记录模式，确保数据已加载
  if (currentSearchMode === 'history' && historyItems.length === 0) {
    console.log('历史记录未加载，正在加载...');
    await loadHistory();
  }
  
  // 先进行关键词匹配检查
  console.log('🔍 先进行关键词匹配检查');
  const keywordResults = currentSearchMode === 'bookmarks'
    ? keywordSearchBookmarks(query, bookmarks)
    : keywordSearchHistory(query, historyItems);
  
  // 👍 优化：更智能的判断标准
  // 1. 如果有 3+ 个结果且最高分 >= 30，直接返回（高质量匹配）
  // 2. 如果有 5+ 个结果且最高分 >= 15，直接返回（中等质量）
  // 3. 其他情况（包括 0 个结果）→ 进入 AI 搜索
  const topScore = keywordResults[0]?.score || 0;
  const shouldUseKeywordResults = 
    (keywordResults.length >= 3 && topScore >= 30) ||  // 高质量
    (keywordResults.length >= 5 && topScore >= 15);     // 中等质量
  
  if (shouldUseKeywordResults) {
    console.log(`✅ 关键词匹配结果足够好：找到 ${keywordResults.length} 个结果，最高分 ${topScore}，直接返回`);
    displayResults(keywordResults, '关键词匹配', currentSearchMode, bookmarks);
    return;
  }
  
  console.log(`⚠️ 关键词匹配结果不够好：${keywordResults.length} 个结果，继续三层递进搜索`);
  console.log('开始三层递进搜索');
  showLoading();
  hideError();
  
  try {
    const results = currentSearchMode === 'bookmarks'
      ? await layeredSearchBookmarks(query, bookmarks)
      : await layeredSearchHistory(query, historyItems);
    console.log('最终搜索结果:', results);
    
    hideLoading();
    displayResults(results.results, results.method, currentSearchMode, bookmarks);
    
    // 如果有错误信息（AI搜索失败但有回退结果）
    if (results.error) {
      showError(results.error);
    }
  } catch (error) {
    console.error('搜索失败:', error);
    hideLoading();
    
    const { extractErrorMessage } = await import('./modules/search/layeredSearch.js');
    const errorMessage = extractErrorMessage(error);
    
    if (error.message === 'TIMEOUT') {
      displayResults([], '', currentSearchMode, bookmarks);
      showError(t('搜索超时，未找到相关内容', 'Search timeout, no results found'));
    } else {
      displayResults([], '', currentSearchMode, bookmarks);
      showError(errorMessage || t('搜索失败，请稍后重试', 'Search failed, please try again'));
    }
  }
}

// ========== 事件监听 ==========
function setupEventListeners() {
  console.log('设置事件监听器...');
  
  // 搜索按钮点击
  searchBtn.addEventListener('click', () => {
    console.log('搜索按钮被点击');
    handleSearch();
  });
  
  // Enter 键搜索
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      console.log('Enter 键被按下');
      handleSearch();
    }
  });
  
  // 实时搜索联想 - 禁用，改为只在回车/点击搜索时触发
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    
    // 🔧 简化：输入时不显示结果，只清空错误信息
    if (!query) {
      resultsDiv.innerHTML = '';
      hideError();
    }
  });
  
  // Tab切换
  if (bookmarkTab) {
    bookmarkTab.addEventListener('click', () => {
      switchTab('bookmarks');
    });
  }
  
  if (historyTab) {
    historyTab.addEventListener('click', () => {
      switchTab('history');
    });
  }
  
  // 设置按钮
  settingsBtn.addEventListener('click', () => {
    settingsPanel.classList.toggle('hidden');
  });
  
  saveSettingsBtn.addEventListener('click', handleSaveSettings);
  
  // 语言切换
  if (langBtn) {
    langBtn.addEventListener('click', toggleLanguage);
  }
  
  // 结果点击事件（事件委托）
  resultsDiv.addEventListener('click', (e) => {
    const bookmarkItem = e.target.closest('.bookmark-item');
    if (bookmarkItem) {
      const url = bookmarkItem.dataset.url;
      
      // 记录书签访问（仅书签模式）
      if (currentSearchMode === 'bookmarks') {
        recordBookmarkAccess(url);
      }
      
      chrome.tabs.create({ url });
      window.close();
    }
  });
  
  console.log('事件监听器设置完成');
}

// ========== 语言切换 ==========
function toggleLanguage() {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  if (langBtn) {
    langBtn.textContent = currentLang === 'zh' ? 'EN' : '中文';
  }
  updatePageLanguage();
  chrome.storage.local.set({ language: currentLang });
}

function updatePlaceholder() {
  if (currentSearchMode === 'bookmarks') {
    searchInput.placeholder = currentLang === 'zh' ? '搜索书签...' : 'Search bookmarks...';
  } else {
    searchInput.placeholder = currentLang === 'zh' ? '搜索历史记录...' : 'Search history...';
  }
}

async function loadLanguagePreference() {
  const data = await chrome.storage.local.get('language');
  if (data.language) {
    currentLang = data.language;
  }
  if (langBtn) {
    langBtn.textContent = currentLang === 'zh' ? 'EN' : '中文';
  }
  updatePageLanguage();
}

// ========== 启动 ==========
init();
