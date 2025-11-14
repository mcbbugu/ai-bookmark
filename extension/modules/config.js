// 配置管理模块

// 内置 API Key（默认值）
// 请替换为你自己的月之暗面 API Key
const DEFAULT_API_KEY = 'sk-0sBkWYLOeZcpfvHyASecStyohGCJParX7CYTP4URzA6Cf2tV';

// 设置对象
let settings = {
  apiKey: '' // 用户自定义的 API Key，为空则使用默认值
};

// 加载设置
async function loadSettings() {
  const stored = await chrome.storage.sync.get(['apiKey']);
  settings.apiKey = stored.apiKey || '';
  
  console.log('设置加载完成:', { hasCustomApiKey: !!settings.apiKey });
  return settings;
}

// 保存设置
async function saveSettings(apiKey) {
  settings.apiKey = apiKey.trim();
  
  await chrome.storage.sync.set({
    apiKey: settings.apiKey
  });
  
  return settings;
}

// 获取当前使用的 API Key
function getApiKey() {
  const apiKey = settings.apiKey || DEFAULT_API_KEY;
  console.log('获取 API Key:', { hasCustom: !!settings.apiKey, usingDefault: !settings.apiKey });
  return apiKey;
}

// 导出
export { loadSettings, saveSettings, getApiKey, settings };
