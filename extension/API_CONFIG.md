# 豆包 API 配置指南

## 当前配置

插件已配置使用以下默认设置：
- **API 地址**：`https://ark.cn-beijing.volces.com/api/v3/chat/completions`
- **模型名称**：`kimi-k2-250905`（已内置，无需配置）
- **API Key**：需要在插件设置中配置

## 获取 API Key

1. 访问 [字节跳动火山引擎控制台](https://console.volcengine.com/)
2. 注册/登录账号
3. 进入"AI 服务"或"豆包"相关页面
4. 创建应用并获取 API Key
5. 在插件设置中输入你的 API Key

## API 接口格式

插件使用的 API 调用格式：

```bash
POST https://ark.cn-beijing.volces.com/api/v3/chat/completions
Headers:
  Content-Type: application/json
  Authorization: Bearer {YOUR_API_KEY}
Body:
{
  "model": "kimi-k2-250905",
  "messages": [
    {
      "role": "user",
      "content": "..."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 2000
}
```

## 如何修改配置

如果需要修改模型或其他参数，请编辑 `popup.js` 文件中的以下部分：

1. **模型名称**（第 157 行左右）：
```javascript
model: 'kimi-k2-250905', // 修改为你需要的模型名称
```

2. **API 地址**（第 146 行左右）：
```javascript
const apiUrl = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
```

3. **其他参数**（第 164-165 行左右）：
```javascript
temperature: 0.7,  // 调整创造性（0-1）
max_tokens: 2000   // 调整最大输出长度
```

## 测试 API

配置完成后，可以在插件中测试：
1. 输入你的 API Key
2. 输入一个简单的搜索查询
3. 查看浏览器控制台（F12）中的日志信息
4. 根据错误信息调整配置（如有需要）

## 注意事项

- API Key 存储在 Chrome 的同步存储中，请妥善保管
- 如果 API 调用失败，插件会自动回退到本地关键词搜索模式
- 建议先测试 API Key 是否有效，再开始使用

