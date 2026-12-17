<div align="center">

# TeXMind — Markdown + LaTeX 转 XMind

**把含 LaTeX 公式的 Markdown（DeepSeek / ChatGPT / Obsidian / Typora）一键转成原生可编辑 XMind 思维导图（`md2xmind` / `latex2xmind`）**

[![在线体验](https://img.shields.io/badge/🚀_在线网页版-点此直接使用_(零安装)-2563eb.svg)](https://hio233.github.io/texmind/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/CLI-Node.js_18%2B-64748b.svg)](#二命令行-cli支持文件夹批量转换)

[**👉 立即打开在线版 (100% 本地运行)**](https://hio233.github.io/texmind/) · [English Documentation](./README_en.md) · [核心特性](#核心特性) · [命令行 CLI](#二命令行-cli支持文件夹批量转换) · [实现原理](#实现原理)

<br />

![TeXMind 前后效果对比](./docs/assets/hero-comparison.png)

</div>

---

## 为什么做 TeXMind？

平时用 **DeepSeek / ChatGPT / Claude / Gemini** 总结专业课章节、精读论文，或在 **Obsidian / Typora** 里写理工科笔记，产出的都是带大量 LaTeX 公式的 Markdown。

但直接用 XMind 官方的「导入 Markdown」时，所有公式都会变成满屏 `\frac{\partial u}{\partial x}` 源码乱码；而现有开源脚本要么不支持公式，要么只能生成旧版 XMind 8 的死图片格式。

**TeXMind 直接打通了最后一步：**
- 生成 **新版 XMind（Zen / 2020–2026）** 原生 `.xmind` 文件，写入 3x 高清透明公式 + `org.xmind.ui.mathJax` 原生方程结构。
- **打开即高清展示，双击任意公式可直接呼出 XMind 原生「方程」编辑器二次修改 LaTeX 源码！**
- 网页端 **100% 纯浏览器本地运行**（无需后端、笔记与论文绝不上传服务器），并内置 **✨ AI 导图提示词一键复制**。

### ✏️ 双击任意公式，直接呼出 XMind 原生「方程」编辑器二次修改

![XMind 原生双击编辑公式](./docs/assets/native-equation-edit.png)

### 🗺️ 完整导图导出实测（高清公式 + 行内 `$m$` 自动美化 + 备注保留）

![TeXMind 完整导出效果](./docs/assets/after-texmind-export.png)

---

## 核心特性

- **原生可编辑 XMind 方程**：同时写入 3x Retina PNG 与 `org.xmind.ui.mathJax` 扩展；也支持一键切换「纯高清图片模式」兼容任意免费/旧版查看器。
- **全格式兼容 AI 与学术公式**：自动识别 `$...$`、`$$...$$`、`\(...\)`、`\[...\]`、多行公式块以及 ```` ```math ```` / ```` ```latex ```` 代码块。
- **智能排版与边界打磨**：
  - 自动处理 `说明文字：+ 公式` 同行右对齐排版（`align: "right"`）。
  - 自动合并逗号隔开的相邻双公式（例如 `$a=1$，$b=2$` 自动合并为 `a=1, \quad b=2`）。
  - **行内简单符号自动美化**：解决同一节点含「行内小符号 + 主公式」时的裸 `$` 痛点（如 `$m$ 阶极点：$...$` 自动转为干净的 `m 阶极点：[公式]`）。
  - 自动保护金额（`$100`）和行内代码（`` `$E=mc^2$` ``），绝不误伤。
- **完整保留文档结构**：标题与多级嵌套列表自动建树；代码块、引用块（`>`）和 Markdown 表格自动转为 XMind 节点备注（Notes）；超链接自动变为可点击节点链接。
- **内置 4 套高颜值主题 & 3 种布局**：晨曦多彩（Dawn）、深海学术（Ocean）、极简论文（Minimal）、暗夜极客（Midnight，公式自动反色适配深色背景）。

---

## 一、Web 在线版（推荐，零门槛）

直接访问在线版：**https://hio233.github.io/texmind/**

1. 点击左上角 **「✨ AI 提示词」** 复制调优好的 Prompt 发给 DeepSeek / ChatGPT（或直接准备你现有的 `.md` 笔记）。
2. 将 Markdown 粘贴进左侧编辑器（支持直接把 `.md` 文件拖入窗口）。
3. 右侧实时渲染带 MathJax 公式的导图预览，自由切换主题与布局，点击右上角 **「导出 .xmind」** 即可！

本地启动开发环境：

```bash
npm install
npm run dev
```

---

## 二、命令行 CLI（支持文件夹批量转换）

```bash
# 安装依赖
npm install

# 转换单个 Markdown 文件
node src/node/cli.js examples/complex-analysis.md -o output/复变函数核心公式.xmind

# 指定主题、布局和方程模式
node src/node/cli.js notes.md -o out.xmind --theme ocean --layout right --mode native

# 批量转换整个文件夹下的所有 .md 文件
node src/node/cli.js ./examples -o ./output
```

### CLI 参数说明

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

1. **同构核心解析器（`src/core/`）**：浏览器与 Node.js 共用同一套 Markdown + LaTeX 状态机解析与 XMind 打包核心，确保实时预览与导出文件完全一致。
2. **MathJax 矢量光栅化管线**：使用与 XMind 同源的 `mathjax-full` 将 LaTeX 转为独立路径 `<svg>`，再按 3x 分辨率光栅化为透明 PNG（浏览器端基于原生离屏 Canvas，Node 端基于高性能 Rust `@resvg/resvg-js`），并按 SHA-256 自动去重。
3. **新版 XMind 原生封装**：按 XMind 2020–2026 规范生成 `content.json`（含 `org.xmind.ui.mathJax` 扩展与主题定义）、`metadata.json`、`manifest.json` 及 `resources/<sha256>.png`。

## 开发与测试

```bash
npm test       # 运行单元测试与端到端 .xmind 结构校验
npm run build  # 构建纯前端静态页面到 dist/
npm run demo   # 使用内置示例生成复变函数核心公式 .xmind
```

## 开源协议

基于 [MIT License](./LICENSE) 开源。如果这个小工具帮你的专业课复习或论文组会省下了手动贴公式的时间，欢迎点一颗 **Star ⭐** 支持！
