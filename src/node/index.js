import { parseMarkdownToTree, buildXmindBytes } from '../core/index.js';
import { renderLatexToPngNode } from './math-renderer.js';

/**
 * High-level Node.js API: convert a Markdown string with LaTeX directly into an XMind Buffer.
 */
export async function markdownToXmind(markdown, options = {}) {
  const {
    defaultTitle = 'Mind Map',
    inlineUnicode = true,
    equationMode = 'native',
    theme = 'dawn',
    layout = 'clockwise',
    exSize = 7.8,
    dpr = 3,
    onProgress,
  } = options;

  const tree = parseMarkdownToTree(markdown, { defaultTitle, inlineUnicode });
  const { bytes, stats } = await buildXmindBytes(tree, {
    renderLatex: renderLatexToPngNode,
    equationMode,
    theme,
    layout,
    exSize,
    dpr,
    onProgress,
  });

  return {
    buffer: Buffer.from(bytes),
    tree,
    stats,
  };
}

export { renderLatexToPngNode } from './math-renderer.js';
export * from '../core/index.js';
