// 后台服务脚本
// 用于处理书签数据的读取和缓存

// 监听插件安装
chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Bookmark Search 已安装');
});

// 获取所有书签
async function getAllBookmarks() {
  return new Promise((resolve) => {
    chrome.bookmarks.getTree((bookmarkTreeNodes) => {
      const bookmarks = [];
      
      function traverse(nodes) {
        nodes.forEach((node) => {
          if (node.url) {
            // 这是一个书签（不是文件夹）
            bookmarks.push({
              id: node.id,
              title: node.title,
              url: node.url,
              dateAdded: node.dateAdded,
              dateGroupModified: node.dateGroupModified
            });
          }
          if (node.children) {
            traverse(node.children);
          }
        });
      }
      
      traverse(bookmarkTreeNodes);
      resolve(bookmarks);
    });
  });
}

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getBookmarks') {
    getAllBookmarks().then((bookmarks) => {
      sendResponse({ success: true, bookmarks });
    });
    return true; // 保持消息通道开放以支持异步响应
  }
});

