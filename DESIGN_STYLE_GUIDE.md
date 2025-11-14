# 设计风格指南

## 整体设计理念

**线框极简风格（Minimalist Line-based Design）**

- 强调简洁、清晰、功能性
- 使用黑色边框和大量留白
- 去除不必要的装饰元素
- 专注于内容本身
- 追求极致的视觉平衡和空间感
- 通过线条和留白构建层次结构

## 色彩系统

### 基础色彩

```css
--color-black: #000        /* 主色调：黑色文字和边框 */
--color-white: #fff        /* 背景色：白色 */
--color-gray-light: #f5f5f5 /* 浅灰：卡片背景、输入框背景 */
--color-gray: #999         /* 中灰：次要文字 */
--color-gray-dark: #333    /* 深灰：正文文字 */
```

### 扩展色彩系统

```css
/* 主色调 */
--color-primary: #000000           /* 纯黑：主要强调色 */
--color-primary-hover: #1a1a1a     /* 黑色悬停状态 */
--color-primary-active: #0d0d0d    /* 黑色激活状态 */

/* 背景色 */
--color-bg-primary: #ffffff        /* 主背景：纯白 */
--color-bg-secondary: #f5f5f5       /* 次背景：浅灰 */
--color-bg-tertiary: #fafafa       /* 三级背景：极浅灰 */
--color-bg-hover: #f6f8fa          /* 悬停背景：浅灰蓝 */

/* 文字色 */
--color-text-primary: #000000      /* 主要文字：纯黑 */
--color-text-secondary: #333333    /* 次要文字：深灰 */
--color-text-tertiary: #999999     /* 三级文字：中灰 */
--color-text-disabled: #cccccc     /* 禁用文字：浅灰 */
--color-text-placeholder: #999999  /* 占位符文字：中灰 */

/* 边框色 */
--color-border-primary: #000000    /* 主要边框：纯黑 */
--color-border-secondary: #d0d7de  /* 次要边框：浅灰 */
--color-border-tertiary: #e5e5e5   /* 三级边框：极浅灰 */
--color-border-hover: #8c959f      /* 悬停边框：中灰 */
--color-border-focus: #000000      /* 聚焦边框：纯黑 */

/* 功能色（仅在必要时使用，保持极简） */
--color-success: #1a7f37           /* 成功状态：深绿 */
--color-success-bg: #dafbe1        /* 成功背景：浅绿 */
--color-warning: #9a6700           /* 警告状态：深黄 */
--color-warning-bg: #fff8c5        /* 警告背景：浅黄 */
--color-error: #cf222e             /* 错误状态：深红 */
--color-error-bg: #ffebe9           /* 错误背景：浅红 */
--color-info: #0969da              /* 信息状态：深蓝 */
--color-info-bg: #ddf4ff           /* 信息背景：浅蓝 */
```

**使用原则：**

- 主要使用黑白灰三色
- 黑色用于强调和边框
- 灰色用于层次区分
- 避免使用彩色，保持极简
- 功能色仅在状态提示时使用，且使用低饱和度
- 所有颜色必须符合 WCAG AA 对比度标准

## 字体系统

### 字体系列

```css
/* 主字体：系统默认无衬线字体 */
--font-family-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif;

/* 等宽字体：用于代码、URL、数字 */
--font-family-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace;
```

### 字体大小

```css
--font-size-xs: 10px      /* 极小：标签、徽章 */
--font-size-sm: 11px      /* 小：辅助信息、说明文字 */
--font-size-base: 12px    /* 基础：正文、描述 */
--font-size-md: 13px      /* 中等：次要标题、列表项 */
--font-size-lg: 14px      /* 大：主要文字、按钮 */
--font-size-xl: 16px      /* 超大：页面标题、重要标题 */
--font-size-xxl: 18px     /* 特大：主标题（极少使用） */
```

### 字重

```css
--font-weight-normal: 400   /* 常规：正文 */
--font-weight-medium: 500   /* 中等：次要标题、按钮 */
--font-weight-semibold: 600 /* 半粗：主要标题 */
--font-weight-bold: 700     /* 粗体：极少使用 */
```

### 行高

```css
--line-height-tight: 1.2    /* 紧凑：标题 */
--line-height-normal: 1.4   /* 常规：正文 */
--line-height-relaxed: 1.6  /* 宽松：长文本 */
```

**使用原则：**

- 优先使用系统字体，确保跨平台一致性
- 正文使用 12-14px，保证可读性
- 标题使用 600 字重，正文使用 400-500
- 代码、URL 使用等宽字体
- 保持简洁的字体层级，避免过多变化

## 间距系统

### 基础间距单位

```css
--spacing-unit: 4px;  /* 基础间距单位，所有间距都是 4px 的倍数 */
```

### 间距值

```css
--spacing-xs: 4px     /* 极小间距：紧密元素 */
--spacing-sm: 8px     /* 小间距：相关元素 */
--spacing-md: 12px    /* 中间距：常规元素 */
--spacing-lg: 16px    /* 大间距：区块间距 */
--spacing-xl: 20px    /* 超大间距：大区块 */
--spacing-xxl: 24px   /* 特大间距：页面边距 */
--spacing-xxxl: 32px  /* 极大间距：主要区块分隔 */
--spacing-xxxxl: 40px /* 超大间距：页面级分隔 */
```

### 内边距（Padding）

```css
/* 按钮内边距 */
--padding-btn-sm: 4px 8px      /* 小按钮 */
--padding-btn-md: 6px 12px     /* 中等按钮 */
--padding-btn-lg: 8px 16px     /* 大按钮 */

/* 输入框内边距 */
--padding-input-sm: 6px 12px   /* 小输入框 */
--padding-input-md: 8px 12px   /* 标准输入框 */
--padding-input-lg: 10px 16px  /* 大输入框 */

/* 容器内边距 */
--padding-container-sm: 12px   /* 小容器 */
--padding-container-md: 16px   /* 标准容器 */
--padding-container-lg: 20px   /* 大容器 */
```

### 外边距（Margin）

```css
--margin-xs: 4px
--margin-sm: 8px
--margin-md: 12px
--margin-lg: 16px
--margin-xl: 20px
--margin-xxl: 24px
```

**使用原则：**

- 所有间距使用 4px 的倍数，保持一致性
- 相关元素使用小间距（4-8px）
- 不同区块使用大间距（16-24px）
- 保持充足的留白，营造呼吸感
- 垂直间距通常大于水平间距

## 边框和圆角系统

### 边框宽度

```css
--border-width-thin: 1px      /* 细边框：常规边框 */
--border-width-medium: 2px    /* 中等边框：强调边框、下划线 */
--border-width-thick: 3px     /* 粗边框：极少使用 */
```

### 圆角

```css
--border-radius-none: 0px     /* 无圆角：极简风格，默认 */
--border-radius-sm: 4px       /* 小圆角：按钮、标签 */
--border-radius-md: 6px       /* 中等圆角：输入框、卡片 */
--border-radius-lg: 8px       /* 大圆角：大卡片 */
--border-radius-full: 50%     /* 完全圆角：圆形元素 */
```

**使用原则：**

- 优先使用 1px 细边框
- 圆角保持最小化，通常使用 0px 或 4-6px
- 避免过度圆角，保持线框风格
- 边框颜色使用灰色系，黑色用于强调

## 阴影系统

### 阴影定义

```css
/* 极简风格：避免使用阴影，仅在必要时使用 */
--shadow-none: none                    /* 无阴影：默认 */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05) /* 极小阴影：轻微层次 */
--shadow-md: 0 2px 4px rgba(0,0,0,0.1)  /* 中等阴影：悬浮状态 */
```

**使用原则：**

- 极简风格优先不使用阴影
- 仅在悬浮、聚焦等交互状态时使用极轻阴影
- 阴影颜色使用极低透明度黑色
- 避免使用彩色阴影

## 组件设计规范

### 按钮（Button）

```css
/* 主要按钮 */
.btn-primary {
  background: var(--color-black);
  color: var(--color-white);
  border: 1px solid var(--color-black);
  border-radius: var(--border-radius-md);
  padding: var(--padding-btn-lg);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  transition: background 0.2s;
}

.btn-primary:hover {
  background: var(--color-primary-hover);
}

.btn-primary:active {
  background: var(--color-primary-active);
}

/* 次要按钮 */
.btn-secondary {
  background: var(--color-white);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-secondary);
  border-radius: var(--border-radius-md);
  padding: var(--padding-btn-md);
}

.btn-secondary:hover {
  background: var(--color-bg-hover);
  border-color: var(--color-border-hover);
}

/* 文本按钮 */
.btn-text {
  background: transparent;
  color: var(--color-text-secondary);
  border: none;
  padding: var(--padding-btn-sm);
}

.btn-text:hover {
  background: var(--color-bg-hover);
  color: var(--color-text-primary);
}
```

### 输入框（Input）

```css
.input {
  width: 100%;
  padding: var(--padding-input-md);
  border: 1px solid var(--color-border-secondary);
  border-radius: var(--border-radius-md);
  background: var(--color-white);
  color: var(--color-text-primary);
  font-size: var(--font-size-lg);
  transition: border-color 0.2s;
}

.input:focus {
  outline: none;
  border-color: var(--color-border-focus);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.input::placeholder {
  color: var(--color-text-placeholder);
}
```

### 卡片（Card）

```css
.card {
  background: var(--color-white);
  border: 1px solid var(--color-border-secondary);
  border-radius: var(--border-radius-md);
  padding: var(--padding-container-md);
  transition: border-color 0.15s;
}

.card:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-hover);
}
```

### 标签（Badge）

```css
.badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--color-bg-secondary);
  color: var(--color-text-tertiary);
  border: 1px solid var(--color-border-secondary);
}
```

### 标签页（Tabs）

```css
.tab {
  padding: 10px 16px;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  transition: all 0.2s;
}

.tab.active {
  color: var(--color-text-primary);
  border-bottom-color: var(--color-black);
}
```

## 交互设计规范

### 过渡动画

```css
--transition-fast: 0.15s      /* 快速：悬停效果 */
--transition-normal: 0.2s     /* 常规：状态变化 */
--transition-slow: 0.3s       /* 慢速：页面过渡 */
```

### 交互状态

- **默认状态**：清晰可见，符合对比度要求
- **悬停状态**：轻微背景色变化或边框加深
- **聚焦状态**：黑色边框 + 轻微阴影
- **激活状态**：颜色加深
- **禁用状态**：降低透明度，灰色文字

### 动画原则

- 所有动画使用 ease 缓动函数
- 动画时长不超过 0.3s，保持快速响应
- 避免过度动画，保持简洁
- 仅在必要时使用动画，不为了动画而动画

## 布局原则

### 网格系统

- 使用 4px 基础网格对齐所有元素
- 保持一致的垂直和水平间距
- 使用 Flexbox 或 Grid 进行布局

### 对齐原则

- 左对齐：文本、列表、表单
- 居中对齐：按钮、标题、空状态
- 右对齐：数字、时间、操作按钮

### 层级结构

- 通过边框、间距、背景色区分层级
- 主要内容使用白色背景
- 次要内容使用浅灰背景
- 使用边框线明确分隔区块

## 图标和图像使用规范

### 图标

- 使用线条图标，避免填充图标
- 图标大小：12px、16px、20px、24px
- 图标颜色：使用文字颜色变量
- 保持图标风格一致：线条粗细、圆角风格

### 图像

- 避免使用装饰性图像
- 仅在必要时使用功能性图像
- 图像使用黑白或灰度处理
- 保持图像简洁，符合极简风格

## 响应式设计规范

### 断点

```css
--breakpoint-sm: 480px   /* 小屏：手机 */
--breakpoint-md: 768px   /* 中屏：平板 */
--breakpoint-lg: 1024px  /* 大屏：桌面 */
--breakpoint-xl: 1280px  /* 超大屏：大桌面 */
```

### 适配原则

- 移动端优先设计
- 保持间距比例一致
- 字体大小可适当调整
- 布局使用弹性布局，适应不同屏幕

## 可访问性规范

### 对比度

- 正文文字与背景对比度 ≥ 4.5:1（WCAG AA）
- 大文字（18px+）与背景对比度 ≥ 3:1
- 交互元素与背景对比度 ≥ 3:1

### 焦点指示

- 所有可交互元素必须有明确的焦点指示
- 使用黑色边框 + 轻微阴影作为焦点样式
- 焦点样式必须清晰可见

### 键盘导航

- 所有功能必须支持键盘操作
- Tab 顺序符合逻辑流程
- 提供跳过链接和快捷方式

### 语义化

- 使用正确的 HTML 语义标签
- 提供适当的 ARIA 标签
- 确保屏幕阅读器友好

## 代码实现规范

### CSS 变量使用

```css
:root {
  /* 在 :root 中定义所有设计变量 */
  --color-black: #000;
  --spacing-md: 12px;
  /* ... */
}

/* 在组件中使用变量 */
.component {
  color: var(--color-text-primary);
  padding: var(--spacing-md);
  border: var(--border-width-thin) solid var(--color-border-secondary);
}
```

### 类命名规范

- 使用 BEM 命名法或语义化命名
- 类名清晰表达用途
- 避免使用颜色名称作为类名

### 代码组织

- 按功能模块组织 CSS
- 使用注释分隔不同部分
- 保持代码简洁，避免冗余

## 设计检查清单

在实现设计时，请检查以下要点：

- [ ] 是否主要使用黑白灰三色？
- [ ] 是否避免了不必要的装饰元素？
- [ ] 是否保持了充足的留白？
- [ ] 是否使用了统一的间距系统？
- [ ] 是否所有边框都是 1px？
- [ ] 是否避免了过度圆角？
- [ ] 是否避免了不必要的阴影？
- [ ] 是否保持了简洁的字体层级？
- [ ] 是否所有交互元素都有明确的状态？
- [ ] 是否满足了可访问性要求？
- [ ] 是否在不同设备上都能良好显示？

## 设计原则总结

1. **极简优先**：去除一切不必要的元素
2. **功能至上**：设计服务于功能，不为了设计而设计
3. **一致性**：保持所有元素风格统一
4. **清晰性**：通过线条和留白构建清晰的层次
5. **可访问性**：确保所有用户都能使用
6. **响应式**：适配不同设备和屏幕
7. **性能**：保持轻量，快速加载

---

**最后更新**：2024年

**维护者**：设计团队

**版本**：1.0

