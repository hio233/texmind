<div align="center">

# TeXMind — Markdown + LaTeX to XMind

**Convert Markdown with LaTeX formulas into native, double-click-editable XMind mind maps (`md2xmind` / `latex2xmind`).**

[![Live Web App](https://img.shields.io/badge/🚀_Live_Web_App-Open_in_Browser-2563eb.svg)](https://hio233.github.io/texmind/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/CLI-Node.js_18%2B-64748b.svg)](#cli-usage)

[简体中文](./README.md) · [**Live Web Demo**](https://hio233.github.io/texmind/) · [Features](#features) · [CLI Usage](#cli-usage) · [How It Works](#how-it-works)

<br />

![TeXMind Before vs After](./docs/assets/hero-comparison.png)

</div>

---

## Why TeXMind?

When you ask **ChatGPT / DeepSeek / Claude / Gemini** to summarize a paper, or organize STEM notes in **Obsidian / Typora**, the output is Markdown packed with LaTeX (`$...$`, `$$...$$`, `\(...\)`, `\[...\]`).

Importing that Markdown directly into XMind leaves raw, unreadable LaTeX strings like `\frac{\partial u}{\partial x}` everywhere. Existing scripts either ignore formulas or only generate legacy XMind 8 files with static screenshots.

**TeXMind solves this cleanly:**
- Writes **modern XMind (Zen / 2020–2026)** `.xmind` archives directly (`content.json` + `org.xmind.ui.mathJax` extensions + 3x HiDPI transparent PNGs).
- Every formula renders crisp right out of the box **AND supports double-clicking in XMind to edit the LaTeX source natively**.
- Includes built-in **1-click AI Prompt Templates** and runs **100% locally in your browser** (no server, no data upload) or via a fast **Node.js CLI**.

### ✏️ Double-Click Any Formula in XMind to Edit Natively

![Native Double-Click Equation Editing in XMind](./docs/assets/native-equation-edit.png)

### 🗺️ Full Exported Mind Map Showcase

![After: TeXMind One-Click Export](./docs/assets/after-texmind-export.png)

---

## Features

- **Native Editable XMind Equations**: Writes `org.xmind.ui.mathJax` + `isMathJaxImage: true` alongside 3x Retina PNGs, plus an optional pure-image mode for maximum viewer compatibility.
- **Full AI & Academic Markdown Delimiters**: Seamlessly handles `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, multiline display blocks, and ```` ```math ```` / ```` ```latex ```` fences.
- **Smart Inline Formula Handling**:
  - Automatically aligns `Label: [Formula]` side-by-side (`align: "right"`).
  - Merges adjacent comma-separated equations (e.g., `$a=1$, $b=2$` → `a=1, \quad b=2`).
  - Beautifies simple inline symbols next to a main formula (e.g., `$m$ 阶极点：$...$` → `m 阶极点：[Formula]`, eliminating stray `$` signs).
  - Protects currency (`$100`) and inline code (`` `$E=mc^2$` ``).
- **Rich Structure Preservation**: Nested headings/lists, fenced code blocks, blockquotes, and Markdown tables automatically become clean XMind Notes; `[links](url)` become clickable topic hyperlinks.
- **4 Curated Themes & 3 Layouts**: Dawn Multi-Color, Academic Ocean, Paper Minimal, and Midnight Dark.

## Web App (Recommended)

Try it live in your browser: **https://hio233.github.io/texmind/**

Or run locally:

```bash
npm install
npm run dev
```

## CLI Usage

```bash
npm install

# Convert a single Markdown file
node src/node/cli.js examples/quantum-mechanics.md -o output/quantum.xmind

# Choose theme, layout, and equation mode
node src/node/cli.js notes.md -o out.xmind --theme ocean --layout right --mode native

# Batch convert an entire folder of .md files
node src/node/cli.js ./examples -o ./output
```

### Programmatic API (Node.js)

```js
import fs from 'node:fs/promises';
import { markdownToXmind } from './src/node/index.js';

const md = `# Euler's Formula\n## Complex Exponential\n- Identity: $e^{i\\pi} + 1 = 0$`;
const { buffer, stats } = await markdownToXmind(md, {
  theme: 'dawn',
  layout: 'clockwise',
  equationMode: 'native',
});

await fs.writeFile('euler.xmind', buffer);
```

## How It Works

1. **Shared Core (`src/core/`)**: Browser and Node share the exact same Markdown + LaTeX parser and `.xmind` builder.
2. **MathJax Rasterization**: Converts each unique LaTeX expression to standalone `<svg>` via `mathjax-full`, then rasterizes to 3x transparent PNG (HTML5 Canvas in browser, `@resvg/resvg-js` in Node) with SHA-256 deduplication.
3. **Native Packaging**: Packs `content.json` (`org.xmind.ui.mathJax`), `metadata.json`, `manifest.json`, and `resources/<sha256>.png` into a valid `.xmind` archive.

## License

[MIT](./LICENSE)
