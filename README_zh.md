<div align="center">

# TeXMind

**把含 LaTeX 公式的 Markdown（ChatGPT / DeepSeek / Obsidian / Typora）一键转成原生可编辑 XMind 思维导图**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![在线体验](https://img.shields.io/badge/在线体验-GitHub%20Pages-0ea5e9.svg)](https://hio233.github.io/texmind/)

[English](./README.md) · [**在线版直达**](https://hio233.github.io/texmind/) · [核心特性](#核心特性) · [命令行 CLI](#二命令行-cli批量转换) · [实现原理](#实现原理)

</div>

---

## 为什么做 TeXMind？

平时用 **ChatGPT / DeepSeek / Claude / Gemini** 总结论文、整理考研专业课知识树，或者在 **Obsidian / Typora** 里记理工科笔记，产出的都是带大量 LaTeX 公式的 Markdown。

但直接用 XMind 官方的「导入 Markdown」功能时，所有公式都会变成满屏乱码的 `\frac{\partial u}{\partial x}`；而现有开源脚本大多不支持公式，或只兼容旧版 XMind 8 且公式无法二次编辑。

**TeXMind 彻底解决了这个痛点：**
- 直接生成 **新版 XMind（Zen / 2020–2026）** 原生 `.xmind` 文件。
- 内置 3x 高清公式渲染 + `org.xmind.ui.mathJax` 原生方程元数据：**打开即高清展示，双击公式可直接呼出 XMind 原生 LaTeX 编辑器二次修改！**
- 网页端内置 **✨ AI 导图提示词一键复制**（针对课程梳理 / 论文精读专门调优），**100% 纯前端本地运行**（无需后端、隐私不上云），同时提供 **Node.js 命令行工具**支持文件夹批量转换。

---

## 实测效果对比（一图看懂）

### ❌ XMind 官方直接导入 Markdown（满屏源码乱码）
![XMind 官方直接导入效果](./docs/assets/before-native-import.png)

### ✅ TeXMind 一键转换导出效果（高清公式 + 行内 `$m$` 自动美化 + 备注保留）
![TeXMind 一键导出效果](./docs/assets/after-texmind-export.png)

### ✏️ 在 XMind 中双击任意公式，直接呼出原生「方程」编辑器二次修改！
> 区别于市面上把公式截成死图片的方案，TeXMind 完整写入了 `org.xmind.ui.mathJax` 原生结构，随时可在 XMind 内双击修改 LaTeX 源码：

![XMind 原生双击编辑公式](./docs/assets/native-equation-edit.png)

---

## 核心特性

- **原生可编辑 XMind 方程**：同时写入高清透明 PNG 与 `org.xmind.ui.mathJax` 扩展，也支持切换「纯高清图片模式」以兼容任意免费/旧版查看器。
- **全面兼容 AI 与学术公式语法**：自动识别 `$...$`、`$$...$$`、`\(...\)`、`\[...\]`、多行公式块以及 ```` ```math ```` / ```` ```latex ```` 代码块。
- **智能排版与细节打磨**：
  - 自动处理 `说明文字：+ 公式` 同行右对齐排版（`align: "right"`）。
  - 自动合并逗号隔开的相邻双公式（例如 `$\frac{\partial u}{\partial x} = \frac{\partial v}{\partial y}$，$\frac{\partial u}{\partial y} = -\frac{\partial v}{\partial x}$` 自动合并为一个优雅方程）。
  - **行内简单符号自动美化**：解决同一节点含「行内小符号 + 主公式」时的裸 `$` 痛点（如 `$m$ 阶极点：$...$` 自动转为干净的 `m 阶极点：[公式]`）。
  - 自动保护金额（`$100`）和行内代码（`` `$E=mc^2$` ``），不误判。
- **完整保留文档结构**：标题与多级嵌套列表自动建树；代码块、引用块（`>`）和 Markdown 表格自动收入 XMind 备注（Notes）；超链接自动转为可点击节点链接。
- **内置 4 套高颜值主题 & 3 种布局**：晨曦多彩（Dawn）、深海学术（Ocean）、极简论文（Minimal）、暗夜极客（Midnight，公式自动反色适配深色背景）。

---

## 一、Web 在线版（推荐，零门槛）

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173`：
1. 粘贴 AI 对话或 Markdown 笔记（支持直接把 `.md` 文件拖进编辑器）。
2. 右侧实时渲染带 MathJax 公式的思维导图，支持缩放/拖拽与切换主题、布局。
3. 点击右上角 **「导出 .xmind」**，直接用 XMind 打开即可！

### 免费部署到 GitHub Pages
仓库已自带 `.github/workflows/deploy-pages.yml`，推送到你的 GitHub 仓库 `main` 分支后，在 **Settings → Pages → Source** 选择 **GitHub Actions** 即可自动构建上线属于自己的在线版。

---

## 二、命令行 CLI（批量转换）

```bash
# 转换单个 Markdown 文件
node src/node/cli.js examples/complex-analysis.md -o output/复变函数核心公式.xmind

# 指定主题、布局和模式
node src/node/cli.js notes.md -o out.xmind --theme ocean --layout right --mode native

# 批量转换整个文件夹下的所有 .md 文件
node src/node/cli.js ./examples -o ./output
```

### 常用参数

| 参数 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `-o, --output <path>` | `<原文件名>.xmind` | 输出 `.xmind` 路径，或批量模式下的输出目录 |
| `-t, --theme <name>` | `dawn` | 主题：`dawn` \| `ocean` \| `minimal` \| `midnight` |
| `-l, --layout <name>` | `clockwise` | 布局：`clockwise`（放射）\| `right`（向右逻辑图）\| `org`（组织结构图） |
| `-m, --mode <mode>` | `native` | `native`（XMind 原生可编辑方程）\| `image`（纯高清图片） |
| `--no-inline-unicode` | 关闭 | 关闭行内简单符号（如 `$m$`、`$z_0$`）的 Unicode 自动美化 |
| `--scale <number>` | `7.8` | 公式在 XMind 中的显示缩放基准 |
| `--dpr <1-4>` | `3` | 公式图片清晰度倍率（默认 3x Retina） |

---

## 实现原理

1. **共享核心解析器（`src/core/`）**：浏览器与 Node.js 共用同一套 Markdown + LaTeX 解析与 XMind 打包引擎，保证预览与导出完全一致。
2. **MathJax 渲染管线**：使用与 XMind 同源的 `mathjax-full` 将 LaTeX 转为独立路径 SVG，再按 3x 分辨率光栅化为透明 PNG（浏览器端基于原生 Canvas，Node 端基于高性能 Rust `@resvg/resvg-js`），并按 SHA-256 去重。
3. **新版 XMind 原生封装**：按 XMind 2020–2026 规范打包 `content.json`（含 `org.xmind.ui.mathJax` 扩展与主题定义）、`metadata.json`、`manifest.json` 及 `resources/<sha256>.png`。

## 开发与测试

```bash
npm test       # 运行单元测试与端到端 .xmind 结构校验
npm run build  # 构建生产环境纯前端静态页面到 dist/
npm run demo   # 使用内置示例生成复变函数核心公式 .xmind
```

## 开源协议

基于 [MIT License](./LICENSE) 开源，欢迎 Star、Issue 与 PR！
