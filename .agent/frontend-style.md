# Aix-DB 前端设计规范 (Design System)

## 1. 设计理念 (Design Philosophy)

本系统采用**工业企业风 (Industrial Enterprise)**，面向 ERP 级别及复杂控制台场景。

* **视觉调性**: 严肃、稳定、功能至上。
* **交互原则**: 拒绝过度设计，降低视觉噪音，确保长时间使用的抗疲劳性。
* **语义传达**: 关键操作和状态必须具有极高的确定性和对比度。
* **国际化友好**: 核心表单与关键字段默认采用**中英双语标签**。

---

## 2. 基础设计令牌 (Design Tokens)

所有组件开发必须优先使用以下全局 CSS 变量，严禁在业务代码中硬编码颜色和尺寸。

### 2.1 颜色系统 (Color Palette)
```css
:root {
  /* 背景与表面 (Background & Surface) */
  --c-bg: #f8f9fa;             /* 页面主背景 - 浅灰 */
  --c-surface: #ffffff;        /* 卡片/面板底色 - 纯白 */
  --c-surface-muted: #f9fafb;  /* 输入框/次级面板底色 */
  --c-header: #1f2937;         /* 顶部系统栏 - 深炭灰 */

  /* 边框与分割线 (Borders) */
  --c-border: #d1d5db;         /* 常规边框 - 中灰 */
  --c-border-light: #e5e7eb;   /* 极浅边框 - 适用于表格内部 */

  /* 文本 (Typography Colors) */
  --c-text: #1f2937;           /* 主文本 - 深灰，确保阅读对比度 */
  --c-text-muted: #6b7280;     /* 次要文本/占位符 - 中灰 */

  /* 语义与强调色 (Semantic & Accent) */
  --c-accent: #1e40af;         /* 主强调色 - 工业蓝 */
  --c-accent-hover: #2563eb;   /* 强调色悬停状态 */
  --c-success: #059669;        /* 成功/设备在线 - 翡翠绿 */
  --c-danger: #dc2626;         /* 危险/警告/报错 - 砖红 */
}
这份规范已经写得非常清晰了，具备了优秀 Design System（设计系统）的雏形。它的“工业感”和“克制感”非常符合复杂业务系统的需求。

为了让它更适合作为长期维护的工程化文档（特别是配合 AI 辅助生成代码时，能让 AI 更准确地理解全局上下文），我对它进行了结构层面的优化。

主要的优化方向：

    引入 Design Token（设计令牌）概念：将散落的魔法值（如 4px 圆角、#f9fafb 背景）统一抽象为变量。

    增强代码片段的一致性：在组件 CSS 示例中，强制使用上文定义的 CSS 变量，而不是混用硬编码。

    层级重构：按照 理念 -> 基础变量 (Tokens) -> 组件层 -> 布局层 -> 开发红线 的标准现代前端设计系统架构进行排版。

    更新占位符：将示例时间更新为更贴近当前的 2026 年格式，增加代入感。

你可以直接复制以下优化后的 Markdown 文本作为你的标准规范：
Markdown

# Aix-DB 前端设计规范 (Design System)

## 1. 设计理念 (Design Philosophy)

本系统采用**工业企业风 (Industrial Enterprise)**，面向 ERP 级别及复杂控制台场景。

* **视觉调性**: 严肃、稳定、功能至上。
* **交互原则**: 拒绝过度设计，降低视觉噪音，确保长时间使用的抗疲劳性。
* **语义传达**: 关键操作和状态必须具有极高的确定性和对比度。
* **国际化友好**: 核心表单与关键字段默认采用**中英双语标签**。

---

## 2. 基础设计令牌 (Design Tokens)

所有组件开发必须优先使用以下全局 CSS 变量，严禁在业务代码中硬编码颜色和尺寸。

### 2.1 颜色系统 (Color Palette)
```css
:root {
  /* 背景与表面 (Background & Surface) */
  --c-bg: #f8f9fa;             /* 页面主背景 - 浅灰 */
  --c-surface: #ffffff;        /* 卡片/面板底色 - 纯白 */
  --c-surface-muted: #f9fafb;  /* 输入框/次级面板底色 */
  --c-header: #1f2937;         /* 顶部系统栏 - 深炭灰 */

  /* 边框与分割线 (Borders) */
  --c-border: #d1d5db;         /* 常规边框 - 中灰 */
  --c-border-light: #e5e7eb;   /* 极浅边框 - 适用于表格内部 */

  /* 文本 (Typography Colors) */
  --c-text: #1f2937;           /* 主文本 - 深灰，确保阅读对比度 */
  --c-text-muted: #6b7280;     /* 次要文本/占位符 - 中灰 */

  /* 语义与强调色 (Semantic & Accent) */
  --c-accent: #1e40af;         /* 主强调色 - 工业蓝 */
  --c-accent-hover: #2563eb;   /* 强调色悬停状态 */
  --c-success: #059669;        /* 成功/设备在线 - 翡翠绿 */
  --c-danger: #dc2626;         /* 危险/警告/报错 - 砖红 */
}

2.2 排版与尺寸 (Typography & Sizing)
:root {
  /* 字体家族 */
  --font-sans: "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  /* 字号层级 */
  --text-xs: 10px;    /* 元信息、时间戳 (Meta, Timestamp) */
  --text-sm: 11px;    /* 标签、提示 (Label, Tag) */
  --text-base: 12px;  /* 正文-小 (Body Small) - 表格数据主字号 */
  --text-md: 13px;    /* 正文-常规 (Body) */
  --text-lg: 14px;    /* 强调正文 (Body Large) */
  --text-xl: 16px;    /* 标题-小 (Heading Small) */
  --text-2xl: 20px;   /* 标题-中 (Heading Medium) */

  /* 间距系统 */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 20px;
  --space-2xl: 24px;

  /* 形状常量 */
  --radius-base: 4px; /* 全局统一微圆角，体现工业硬朗感 */
}
3. 核心组件规范 (Component Specs)
这份规范已经写得非常清晰了，具备了优秀 Design System（设计系统）的雏形。它的“工业感”和“克制感”非常符合复杂业务系统的需求。

为了让它更适合作为长期维护的工程化文档（特别是配合 AI 辅助生成代码时，能让 AI 更准确地理解全局上下文），我对它进行了结构层面的优化。

主要的优化方向：

    引入 Design Token（设计令牌）概念：将散落的魔法值（如 4px 圆角、#f9fafb 背景）统一抽象为变量。

    增强代码片段的一致性：在组件 CSS 示例中，强制使用上文定义的 CSS 变量，而不是混用硬编码。

    层级重构：按照 理念 -> 基础变量 (Tokens) -> 组件层 -> 布局层 -> 开发红线 的标准现代前端设计系统架构进行排版。

    更新占位符：将示例时间更新为更贴近当前的 2026 年格式，增加代入感。

你可以直接复制以下优化后的 Markdown 文本作为你的标准规范：
Markdown

# Aix-DB 前端设计规范 (Design System)

## 1. 设计理念 (Design Philosophy)

本系统采用**工业企业风 (Industrial Enterprise)**，面向 ERP 级别及复杂控制台场景。

* **视觉调性**: 严肃、稳定、功能至上。
* **交互原则**: 拒绝过度设计，降低视觉噪音，确保长时间使用的抗疲劳性。
* **语义传达**: 关键操作和状态必须具有极高的确定性和对比度。
* **国际化友好**: 核心表单与关键字段默认采用**中英双语标签**。

---

## 2. 基础设计令牌 (Design Tokens)

所有组件开发必须优先使用以下全局 CSS 变量，严禁在业务代码中硬编码颜色和尺寸。

### 2.1 颜色系统 (Color Palette)
```css
:root {
  /* 背景与表面 (Background & Surface) */
  --c-bg: #f8f9fa;             /* 页面主背景 - 浅灰 */
  --c-surface: #ffffff;        /* 卡片/面板底色 - 纯白 */
  --c-surface-muted: #f9fafb;  /* 输入框/次级面板底色 */
  --c-header: #1f2937;         /* 顶部系统栏 - 深炭灰 */

  /* 边框与分割线 (Borders) */
  --c-border: #d1d5db;         /* 常规边框 - 中灰 */
  --c-border-light: #e5e7eb;   /* 极浅边框 - 适用于表格内部 */

  /* 文本 (Typography Colors) */
  --c-text: #1f2937;           /* 主文本 - 深灰，确保阅读对比度 */
  --c-text-muted: #6b7280;     /* 次要文本/占位符 - 中灰 */

  /* 语义与强调色 (Semantic & Accent) */
  --c-accent: #1e40af;         /* 主强调色 - 工业蓝 */
  --c-accent-hover: #2563eb;   /* 强调色悬停状态 */
  --c-success: #059669;        /* 成功/设备在线 - 翡翠绿 */
  --c-danger: #dc2626;         /* 危险/警告/报错 - 砖红 */
}

2.2 排版与尺寸 (Typography & Sizing)
CSS

:root {
  /* 字体家族 */
  --font-sans: "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  /* 字号层级 */
  --text-xs: 10px;    /* 元信息、时间戳 (Meta, Timestamp) */
  --text-sm: 11px;    /* 标签、提示 (Label, Tag) */
  --text-base: 12px;  /* 正文-小 (Body Small) - 表格数据主字号 */
  --text-md: 13px;    /* 正文-常规 (Body) */
  --text-lg: 14px;    /* 强调正文 (Body Large) */
  --text-xl: 16px;    /* 标题-小 (Heading Small) */
  --text-2xl: 20px;   /* 标题-中 (Heading Medium) */

  /* 间距系统 */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 20px;
  --space-2xl: 24px;

  /* 形状常量 */
  --radius-base: 4px; /* 全局统一微圆角，体现工业硬朗感 */
}

3. 核心组件规范 (Component Specs)
3.1 卡片容器 (Cards)

用于承载独立的业务模块或表单。
CSS

.card {
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-base);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); /* 极弱投影，避免浮夸 */
}

/* 带有顶部强调线的关键卡片（如登录框、主控面板） */
.card-accent {
  border-top: 4px solid var(--c-accent);
}

3.2 表单元素 (Form Controls)

表单设计强调清晰的边界和交互反馈。
CSS

/* 输入框 */
.field-input {
  border: 1px solid var(--c-border);
  border-radius: var(--radius-base);
  background-color: var(--c-surface-muted);
  color: var(--c-text);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field-input:hover,
.field-input:focus {
  background-color: var(--c-surface);
  border-color: var(--c-accent);
  box-shadow: 0 0 0 2px rgba(30, 64, 175, 0.1);
  outline: none;
}

/* 双语标签 (Standard Bilingual Label) */
.field-label {
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--c-text-muted);
}

/* 强调型短标签 (Uppercase Label) */
.field-label-sm {
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 1px;
  color: var(--c-accent);
  text-transform: uppercase;
}

3.3 按钮 (Buttons)
CSS

.btn-primary {
  height: 44px;
  background-color: var(--c-header); /* 使用深炭灰作为主按钮，比蓝色更沉稳 */
  color: var(--c-surface);
  border-radius: var(--radius-base);
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #374151; /* --c-header 的略浅色 */
}

4. 页面结构与布局 (Layout Architecture)
4.1 工业网格背景

应用于系统底层，增加科技感与对齐感。
CSS

.layout-bg {
  background-color: var(--c-bg);
  background-image:
    linear-gradient(var(--c-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--c-border) 1px, transparent 1px);
  background-size: 24px 24px;
  /* 严格控制透明度，仅作为极弱的视觉暗示 */
  position: relative;
}
.layout-bg::before {
  content: '';
  position: absolute;
  inset: 0;
  background-color: rgba(255, 255, 255, 0.97); /* 降低网格对比度 */
  pointer-events: none;
}

4.2 顶部系统状态栏
HTML

<header class="sys-header flex justify-between items-center px-4" style="height: 48px; background: var(--c-header);">
  <div class="sys-brand flex items-center gap-2 text-white">
    <IconifyIcon icon="hugeicons:ai-chat-02" />
    <span class="font-bold tracking-wide">Aix-DB</span>
  </div>
  <div class="sys-time text-[var(--text-xs)] text-gray-400 font-mono">
    SYS_TIME: 2026-04-23 14:30:25 JST
  </div>
</header>

5. 动效与交互 (Motion)

工业级系统强调效率和反馈，而非视觉表演。

    缓动曲线: 统一使用 cubic-bezier(0.16, 1, 0.3, 1)。

    持续时间: 状态切换不超过 200ms，面板进场不超过 300ms。

CSS

/* 页面组件加载 - 克制的向上淡入 */
@keyframes slideUpFade {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-entrance {
  animation: slideUpFade 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

6. ⚠️ 视觉红线 (Anti-Patterns)

在开发 Aix-DB 时，绝对禁止出现以下设计模式：

    禁止圆润感: 严禁使用大于 4px 的 border-radius（特定圆形图标或状态指示灯除外）。

    禁止过度装饰: 不使用渐变背景（Logo 区域除外）、不使用弥散阴影、不使用毛玻璃（Glassmorphism）效果。

    禁止无意义动效: 不使用呼吸灯、循环闪烁等吸引注意力的动画，除非是严重的系统级警报（Critical Alert）。

    严格字体约定: 数据展示（特别是数字、IP地址、日志、版本号）必须强制使用 --font-mono 以保证等宽对齐。