// AI 返回的 JSON 解析模块

// 提取并解析 AI 返回的 JSON 内容
function extractJsonFromAIContent(content) {
  if (!content || typeof content !== 'string') {
    throw new Error('AI 返回内容为空');
  }

  const cleanedContent = content.replace(/\uFEFF/g, '').trim();
  const candidates = [];

  // ```json ``` 代码块
  const jsonCodeBlocks = cleanedContent.matchAll(/```json\s*([\s\S]*?)```/gi);
  for (const match of jsonCodeBlocks) {
    const candidate = match[1]?.trim();
    if (candidate) {
      candidates.push(candidate);
    }
  }

  // 普通 ``` ``` 代码块
  const genericCodeBlocks = cleanedContent.matchAll(/```[\s\S]*?```/g);
  for (const match of genericCodeBlocks) {
    const inner = match[0]
      .replace(/^```[a-zA-Z]*\s*/g, '')
      .replace(/```$/g, '')
      .trim();
    if (inner.startsWith('{')) {
      candidates.push(inner);
    }
  }

  // 截取第一个 { 到最后一个 }
  const firstBrace = cleanedContent.indexOf('{');
  const lastBrace = cleanedContent.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(cleanedContent.slice(firstBrace, lastBrace + 1).trim());
  }

  const uniqueCandidates = [...new Set(candidates)];
  const errors = [];

  for (const candidate of uniqueCandidates) {
    if (!candidate) {
      continue;
    }

    try {
      return JSON.parse(candidate);
    } catch (directError) {
      errors.push({
        stage: 'direct',
        error: directError.message,
        snippet: candidate.slice(0, 120)
      });

      try {
        const normalized = normalizeAIJson(candidate);
        return JSON.parse(normalized);
      } catch (normalizedError) {
        errors.push({
          stage: 'normalized',
          error: normalizedError.message,
          snippet: candidate.slice(0, 120)
        });
      }
    }
  }

  console.warn('AI 响应 JSON 解析失败', {
    content: cleanedContent,
    errors
  });
  throw new Error('AI 返回格式错误，无法解析 JSON');
}

// 清洗 AI 返回的 JSON 字符串
function normalizeAIJson(jsonString) {
  return jsonString
    // 替换中文引号
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    // 去掉行内注释
    .replace(/\/\/.*$/gm, '')
    // 移除尾随逗号
    .replace(/,(\s*[}\]])/g, '$1')
    // 为未加引号的键补充引号
    .replace(/([{\[,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":')
    // 将单引号包裹的值替换为双引号
    .replace(/:\s*'([^']*)'/g, ': "$1"')
    // 去除多余的换行
    .replace(/\r\n/g, '\n')
    .trim();
}

// 导出
export { extractJsonFromAIContent, normalizeAIJson };
