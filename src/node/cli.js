#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { markdownToXmind, THEMES, LAYOUTS } from './index.js';

function printHelp() {
  console.log(`
TeXMind (md2xmind) — Convert Markdown with LaTeX into native editable XMind files

Usage:
  texmind <input.md | input-dir> [-o output.xmind | output-dir] [options]

Options:
  -o, --output <path>        Output .xmind file or output directory (for batch mode)
  -t, --theme <name>         Theme: ${Object.keys(THEMES).join(' | ')} (default: dawn)
  -l, --layout <name>        Layout: ${Object.keys(LAYOUTS).join(' | ')} (default: clockwise)
  -m, --mode <native|image>  Equation mode: 'native' (editable in XMind, default) or 'image'
  --no-inline-unicode        Keep simple inline LaTeX symbols raw instead of Unicode
  --scale <number>           Formula display scale exSize (default: 7.8)
  --dpr <number>             Formula PNG pixel density (default: 3)
  -h, --help                 Show this help message

Examples:
  texmind examples/complex-analysis.md
  texmind notes.md -o mindmap.xmind --theme ocean --layout right
  texmind ./notes-dir -o ./xmind-out
`);
}

function parseArgs(argv) {
  const opts = {
    input: null,
    output: null,
    theme: 'dawn',
    layout: 'clockwise',
    equationMode: 'native',
    inlineUnicode: true,
    exSize: 7.8,
    dpr: 3,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '-o' || arg === '--output') {
      opts.output = argv[++i];
    } else if (arg === '-t' || arg === '--theme') {
      const t = argv[++i];
      if (!THEMES[t]) throw new Error(`Unknown theme "${t}". Available: ${Object.keys(THEMES).join(', ')}`);
      opts.theme = t;
    } else if (arg === '-l' || arg === '--layout') {
      const l = argv[++i];
      if (!LAYOUTS[l]) throw new Error(`Unknown layout "${l}". Available: ${Object.keys(LAYOUTS).join(', ')}`);
      opts.layout = l;
    } else if (arg === '-m' || arg === '--mode') {
      const m = argv[++i];
      if (m !== 'native' && m !== 'image') throw new Error(`Invalid mode "${m}". Use "native" or "image".`);
      opts.equationMode = m;
    } else if (arg === '--no-inline-unicode') {
      opts.inlineUnicode = false;
    } else if (arg === '--scale') {
      opts.exSize = parseFloat(argv[++i]) || 7.8;
    } else if (arg === '--dpr') {
      opts.dpr = Math.max(1, Math.min(4, parseInt(argv[++i], 10) || 3));
    } else if (!arg.startsWith('-') && !opts.input) {
      opts.input = arg;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

async function convertSingleFile(inputFile, outputFile, opts) {
  const markdown = await fs.readFile(inputFile, 'utf8');
  const defaultTitle = path.basename(inputFile, path.extname(inputFile));

  const { buffer, stats } = await markdownToXmind(markdown, {
    defaultTitle,
    inlineUnicode: opts.inlineUnicode,
    equationMode: opts.equationMode,
    theme: opts.theme,
    layout: opts.layout,
    exSize: opts.exSize,
    dpr: opts.dpr,
  });

  await fs.mkdir(path.dirname(outputFile), { recursive: true });
  await fs.writeFile(outputFile, buffer);

  console.log(
    `✔ ${path.basename(inputFile)} -> ${outputFile} (${stats.topics} topics, ${stats.equations} equations, theme=${opts.theme}, mode=${opts.equationMode})`,
  );
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.input) {
    printHelp();
    process.exit(1);
  }

  const inputPath = path.resolve(opts.input);
  const stat = await fs.stat(inputPath);

  if (stat.isDirectory()) {
    const entries = await fs.readdir(inputPath, { withFileTypes: true });
    const mdFiles = entries
      .filter((e) => e.isFile() && /\.(md|markdown)$/i.test(e.name))
      .map((e) => path.join(inputPath, e.name));

    if (mdFiles.length === 0) {
      console.log(`No Markdown (.md) files found in ${inputPath}`);
      return;
    }

    const outDir = path.resolve(opts.output || inputPath);
    for (const file of mdFiles) {
      const base = path.basename(file, path.extname(file));
      await convertSingleFile(file, path.join(outDir, `${base}.xmind`), opts);
    }
    console.log(`\nDone! Converted ${mdFiles.length} file(s).`);
  } else {
    const base = path.basename(inputPath, path.extname(inputPath));
    const outputFile = path.resolve(opts.output || path.join(path.dirname(inputPath), `${base}.xmind`));
    await convertSingleFile(inputPath, outputFile, opts);
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
