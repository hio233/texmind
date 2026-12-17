<div align="center">

# TeXMind

**Convert Markdown with LaTeX formulas into native, double-click-editable XMind mind maps.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Live Web App](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0ea5e9.svg)](https://hio233.github.io/texmind/)

[中文文档](./README_zh.md) · [**Live Web Demo**](https://hio233.github.io/texmind/) · [Features](#features) · [CLI Usage](#cli-usage) · [How It Works](#how-it-works)

</div>

---

## Why TeXMind?

When you ask **ChatGPT / DeepSeek / Claude / Gemini** to summarize a paper, or organize STEM notes in **Obsidian / Typora**, the output is Markdown packed with LaTeX (`$...$`, `$$...$$`, `\(...\)`, `\[...\]`).

Importing that Markdown directly into XMind leaves raw, unreadable LaTeX strings like `\frac{\partial u}{\partial x}` everywhere. Existing open-source scripts either ignore formulas or only generate legacy XMind 8 files with non-editable screenshots.

**TeXMind solves this cleanly:**
- Writes **modern XMind (Zen / 2020–2026)** `.xmind` archives directly (`content.json` + `org.xmind.ui.mathJax` extensions + 3x HiDPI transparent PNGs).
- Every formula renders crisp right out of the box **AND supports double-clicking in XMind to edit the LaTeX source natively**.
- Includes built-in **1-click AI Prompt Templates** (for DeepSeek / ChatGPT / Claude) and runs **100% locally in your browser** (no server, no data upload) or via a fast **Node.js CLI**.

---

## Visual Comparison (Before vs. After)

### ❌ Before: XMind Official Markdown Import
> Raw `$...$` LaTeX code everywhere — completely unreadable:

![Before: XMind Official Markdown Import](./docs/assets/before-native-import.png)

### ✅ After: TeXMind One-Click Export
> Crisp 3x HiDPI equations, clean inline symbols (`$m$` → `m`), and preserved notes (`≡`):

![After: TeXMind One-Click Export](./docs/assets/after-texmind-export.png)

### ✏️ Double-Click Any Formula in XMind to Edit Natively
> Unlike tools that paste static screenshots, TeXMind writes XMind's native `org.xmind.ui.mathJax` schema — **double-click any equation in XMind to edit its LaTeX source**:

![Native Double-Click Equation Editing in XMind](./docs/assets/native-equation-edit.png)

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
- **4 Curated Themes & 3 Layouts**: Dawn Multi-Color, Academic Ocean, Paper Minimal, and Midnight Dark (with matching formula ink color).

## Web App (Recommended)

Run the pure-frontend Web Studio locally (or deploy straight to GitHub Pages via the included workflow):

```bash
npm install
npm run dev
```

Open `http://localhost:5173`:
1. Paste Markdown from ChatGPT / DeepSeek / Obsidian (or drag & drop a `.md` file).
2. Preview the mind map live with rendered MathJax equations, pick a theme & layout.
3. Click **Export .xmind** and open directly in XMind!

### One-Click GitHub Pages Deployment
This repository includes `.github/workflows/deploy-pages.yml`. Simply push to `main` and enable **Settings → Pages → Source: GitHub Actions** to publish your own live web app for free.

## CLI Usage

```bash
# Install dependencies
npm install

# Convert a single Markdown file
node src/node/cli.js examples/complex-analysis.md -o output/complex-analysis.xmind

# Choose theme, layout, and equation mode
node src/node/cli.js notes.md -o out.xmind --theme ocean --layout right --mode native

# Batch convert an entire folder of .md files
node src/node/cli.js ./examples -o ./output
```

### CLI Options

| Flag | Default | Description |
| :--- | :--- | :--- |
| `-o, --output <path>` | `<input>.xmind` | Output `.xmind` file or directory (in batch mode) |
| `-t, --theme <name>` | `dawn` | `dawn` \| `ocean` \| `minimal` \| `midnight` |
| `-l, --layout <name>` | `clockwise` | `clockwise` (radial) \| `right` (logic chart) \| `org` (org chart) |
| `-m, --mode <mode>` | `native` | `native` (double-click editable in XMind) \| `image` (pure PNG) |
| `--no-inline-unicode` | `false` | Keep simple inline LaTeX symbols raw instead of Unicode |
| `--scale <number>` | `7.8` | Formula visual scale (`exSize`) |
| `--dpr <1-4>` | `3` | PNG pixel density multiplier |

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
console.log(stats); // { topics: 3, equations: 1, resources: 1 }
```

## How It Works

1. **AST Parsing (`src/core/parser.js` & `latex-utils.js`)**: Parses Markdown headings, nested lists, AI/LaTeX math blocks, notes, and links into a unified mind map tree.
2. **MathJax Rendering**: Converts each unique LaTeX expression to standalone SVG via `mathjax-full`, then rasterizes to 3x transparent PNG (via HTML5 Canvas in the browser or `@resvg/resvg-js` in Node.js) with SHA-256 deduplication.
3. **Native XMind Packaging (`src/core/xmind-builder.js`)**: Packs `content.json` (with `org.xmind.ui.mathJax` extensions), `metadata.json`, `manifest.json`, and `resources/<sha256>.png` into a valid `.xmind` ZIP archive.

## Development & Testing

```bash
npm test       # Run unit & integration tests (node --test)
npm run build  # Build production static Web App to dist/
npm run demo   # Generate sample .xmind from examples/complex-analysis.md
```

## License

[MIT](./LICENSE)
