import JSZip from 'jszip';
import { buildXmindThemeObject, generateUUID, LAYOUTS, THEMES } from './themes.js';

/**
 * Build a modern XMind (.xmind) ZIP archive (Uint8Array) from a parsed mind map tree.
 * Environment-agnostic: works identically in Browser and Node.js via injected `renderLatex`.
 *
 * @param {object} tree - Root node from parseMarkdownToTree()
 * @param {object} options
 * @param {(latex: string, opts: { exSize: number, dpr: number, color: string }) => Promise<{ png: Uint8Array, sha256: string, width: number, height: number }>} options.renderLatex
 * @param {'native'|'image'} [options.equationMode='native']
 * @param {'dawn'|'ocean'|'minimal'|'midnight'} [options.theme='dawn']
 * @param {'clockwise'|'right'|'org'} [options.layout='clockwise']
 * @param {number} [options.exSize=7.8]
 * @param {number} [options.dpr=3]
 * @param {(done: number, total: number) => void} [options.onProgress]
 * @returns {Promise<{ bytes: Uint8Array, stats: { topics: number, equations: number, resources: number } }>}
 */
export async function buildXmindBytes(tree, options = {}) {
  const {
    renderLatex,
    equationMode = 'native',
    theme = 'dawn',
    layout = 'clockwise',
    exSize = 7.8,
    dpr = 3,
    onProgress,
  } = options;

  if (typeof renderLatex !== 'function') {
    throw new Error('buildXmindBytes requires a renderLatex(latex, opts) callback');
  }

  const themeCfg = THEMES[theme] || THEMES.dawn;
  const layoutCfg = LAYOUTS[layout] || LAYOUTS.clockwise;

  // First pass: collect unique equations so we can report accurate progress
  const uniqueEquations = new Set();
  function collectEqs(node) {
    if (node.equation) uniqueEquations.add(node.equation);
    for (const c of node.children || []) collectEqs(c);
  }
  collectEqs(tree);

  const renderCache = new Map();
  const resources = new Map();
  let renderedCount = 0;
  const totalEqs = uniqueEquations.size;

  for (const tex of uniqueEquations) {
    const rendered = await renderLatex(tex, {
      exSize,
      dpr,
      color: themeCfg.equationColor,
    });
    renderCache.set(tex, rendered);
    const resPath = `resources/${rendered.sha256}.png`;
    if (!resources.has(resPath)) {
      resources.set(resPath, rendered.png);
    }
    renderedCount++;
    if (onProgress) onProgress(renderedCount, totalEqs);
  }

  const stats = { topics: 0, equations: 0, resources: resources.size };

  function convertNode(node, isRoot = false) {
    stats.topics++;
    const topic = {
      id: generateUUID(),
      title: node.title ?? '',
      titleUnedited: false,
    };

    if (isRoot) {
      topic.class = 'topic';
      topic.structureClass = layoutCfg.structureClass;
    }

    if (node.href) {
      topic.href = node.href;
    }

    if (node.notes) {
      topic.notes = {
        plain: {
          content: node.notes,
        },
      };
    }

    if (node.equation) {
      stats.equations++;
      const rendered = renderCache.get(node.equation);
      const resPath = `resources/${rendered.sha256}.png`;

      topic.image = {
        src: `xap:${resPath}`,
        width: rendered.width,
        height: rendered.height,
        align: node.equationAlign || 'right',
      };

      if (equationMode === 'native') {
        topic.image.isMathJaxImage = true;
        topic.extensions = [
          {
            provider: 'org.xmind.ui.mathJax',
            content: {
              content: node.equation,
            },
          },
        ];
      }
    }

    if (node.children && node.children.length > 0) {
      topic.children = {
        attached: node.children.map((child) => convertNode(child, false)),
      };
    }

    return topic;
  }

  const sheetId = generateUUID();
  const rootTopic = convertNode(tree, true);

  const contentJson = [
    {
      id: sheetId,
      revisionId: generateUUID(),
      class: 'sheet',
      rootTopic,
      title: tree.title || 'Sheet 1',
      theme: buildXmindThemeObject(theme),
    },
  ];

  const metadataJson = {
    dataStructureVersion: '2',
    creator: {
      name: 'TeXMind',
      version: '1.0.0',
    },
    activeSheetId: sheetId,
    layoutEngineVersion: '4',
  };

  const fileEntries = {
    'content.json': {},
    'metadata.json': {},
  };

  const zip = new JSZip();
  zip.file('content.json', JSON.stringify(contentJson));
  zip.file('metadata.json', JSON.stringify(metadataJson));

  for (const [resPath, pngBytes] of resources.entries()) {
    zip.file(resPath, pngBytes);
    fileEntries[resPath] = {};
  }

  zip.file('manifest.json', JSON.stringify({ 'file-entries': fileEntries }));

  const bytes = await zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return { bytes, stats };
}
