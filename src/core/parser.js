import { parseTopicLine } from './latex-utils.js';

function createNode(title = '') {
  return {
    title,
    equation: null,
    equationAlign: 'right',
    notes: null,
    href: null,
    children: [],
  };
}

function appendNote(node, text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  node.notes = node.notes ? `${node.notes}\n\n${trimmed}` : trimmed;
}

function applyParsedLine(node, parsed) {
  node.title = parsed.title;
  if (parsed.href) node.href = parsed.href;
  if (parsed.equation) {
    node.equation = parsed.equation;
    node.equationAlign = parsed.equationAlign || 'right';
  }
  if (parsed.extraEquations && parsed.extraEquations.length > 0) {
    for (const eq of parsed.extraEquations) {
      const child = createNode('');
      child.equation = eq;
      child.equationAlign = 'right';
      node.children.push(child);
    }
  }
}

function attachDisplayEquation(targetNode, tex) {
  if (!targetNode.equation && targetNode.children.length === 0) {
    targetNode.equation = tex;
    targetNode.equationAlign = 'right';
  } else {
    const eqNode = createNode('');
    eqNode.equation = tex;
    eqNode.equationAlign = 'right';
    targetNode.children.push(eqNode);
  }
}

function isTableSeparatorLine(line) {
  return /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/.test(line);
}

/**
 * Parse a Markdown document (with LaTeX math) into a hierarchical mind map tree.
 */
export function parseMarkdownToTree(markdown, options = {}) {
  const { defaultTitle = 'Mind Map', inlineUnicode = true } = options;

  let lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');

  // Optional YAML frontmatter
  let frontmatterTitle = null;
  if (lines[0]?.trim() === '---') {
    const endIdx = lines.indexOf('---', 1);
    if (endIdx !== -1) {
      for (let k = 1; k < endIdx; k++) {
        const m = lines[k].match(/^title\s*:\s*["']?(.+?)["']?\s*$/i);
        if (m) frontmatterTitle = m[1];
      }
      lines = lines.slice(endIdx + 1);
    }
  }

  // Count top-level H1 headings outside code fences
  let h1Count = 0;
  let inCodeCheck = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeCheck = !inCodeCheck;
      continue;
    }
    if (!inCodeCheck && /^#\s+/.test(line)) h1Count++;
  }

  const root = createNode(frontmatterTitle || defaultTitle);
  let rootInitializedFromH1 = false;

  const headingStack = [{ level: 0, node: root }];
  let listStack = [];
  let lastTopic = root;

  const getCurrentHeading = () => headingStack[headingStack.length - 1].node;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || /^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
      i++;
      continue;
    }

    // 1. Fenced code block ```lang ... ``` (special-case ```math / ```latex as display equation!)
    const codeMatch = line.match(/^\s*```([a-zA-Z0-9_-]*)\s*$/);
    if (codeMatch) {
      const lang = (codeMatch[1] || '').toLowerCase();
      const blockLines = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        blockLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      const content = blockLines.join('\n').trim();
      if (content) {
        if (lang === 'math' || lang === 'latex' || lang === 'tex') {
          attachDisplayEquation(lastTopic, content);
        } else {
          appendNote(lastTopic, content);
        }
      }
      continue;
    }

    // 2. Multiline display math block: $$ ... $$
    if (trimmed === '$$' || (trimmed.startsWith('$$') && !trimmed.slice(2).includes('$$'))) {
      const mathLines = [];
      const afterOpen = trimmed.slice(2).trim();
      if (afterOpen) mathLines.push(afterOpen);
      i++;
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur === '$$') {
          i++;
          break;
        }
        const closePos = cur.indexOf('$$');
        if (closePos !== -1) {
          const beforeClose = cur.slice(0, closePos).trim();
          if (beforeClose) mathLines.push(beforeClose);
          i++;
          break;
        }
        mathLines.push(cur);
        i++;
      }
      const tex = mathLines.join('\n').trim();
      if (tex) attachDisplayEquation(lastTopic, tex);
      continue;
    }

    // 3. Multiline display math block: \[ ... \]
    if (trimmed === '\\[' || (trimmed.startsWith('\\[') && !trimmed.includes('\\]'))) {
      const mathLines = [];
      const afterOpen = trimmed.slice(2).trim();
      if (afterOpen) mathLines.push(afterOpen);
      i++;
      while (i < lines.length) {
        const cur = lines[i].trim();
        const closePos = cur.indexOf('\\]');
        if (closePos !== -1) {
          const beforeClose = cur.slice(0, closePos).trim();
          if (beforeClose) mathLines.push(beforeClose);
          i++;
          break;
        }
        mathLines.push(cur);
        i++;
      }
      const tex = mathLines.join('\n').trim();
      if (tex) attachDisplayEquation(lastTopic, tex);
      continue;
    }

    // Single-line display math $$ ... $$ or \[ ... \]
    const singleDisplayDollar = trimmed.match(/^\$\$(.+)\$\$$/);
    const singleDisplayBracket = trimmed.match(/^\\\[(.+)\\\]$/);
    if (singleDisplayDollar || singleDisplayBracket) {
      const tex = (singleDisplayDollar ? singleDisplayDollar[1] : singleDisplayBracket[1]).trim();
      if (tex) attachDisplayEquation(lastTopic, tex);
      i++;
      continue;
    }

    // 4. Markdown Table -> attach cleanly as Note on current topic
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const tableLines = [trimmed];
      i++;
      while (i < lines.length && lines[i].trim().includes('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      appendNote(lastTopic, tableLines.join('\n'));
      continue;
    }

    // 5. ATX Heading (# ~ ######)
    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const parsed = parseTopicLine(content, { inlineUnicode });

      listStack = [];

      if (level === 1 && h1Count === 1 && !rootInitializedFromH1) {
        applyParsedLine(root, parsed);
        rootInitializedFromH1 = true;
        headingStack.length = 0;
        headingStack.push({ level: 1, node: root });
        lastTopic = root;
      } else {
        while (headingStack.length > 1 && headingStack[headingStack.length - 1].level >= level) {
          headingStack.pop();
        }
        const parent = headingStack[headingStack.length - 1].node;
        const node = createNode();
        applyParsedLine(node, parsed);
        parent.children.push(node);
        headingStack.push({ level, node });
        lastTopic = node;
      }
      i++;
      continue;
    }

    // 6. Blockquote (> ...) -> Note on current topic
    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      appendNote(lastTopic, quoteLines.join('\n'));
      continue;
    }

    // 7. List item (- / * / + / 1.)
    const listMatch = line.match(/^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (listMatch) {
      const indentStr = listMatch[1].replace(/\t/g, '  ');
      const indent = indentStr.length;
      const content = listMatch[2];
      const parsed = parseTopicLine(content, { inlineUnicode });

      while (listStack.length > 0 && listStack[listStack.length - 1].indent >= indent) {
        listStack.pop();
      }
      const parent = listStack.length > 0 ? listStack[listStack.length - 1].node : getCurrentHeading();
      const node = createNode();
      applyParsedLine(node, parsed);
      parent.children.push(node);
      listStack.push({ indent, node });
      lastTopic = node;
      i++;
      continue;
    }

    // 8. Plain paragraph line -> child topic
    const parsed = parseTopicLine(trimmed, { inlineUnicode });
    const parent = listStack.length > 0 ? listStack[listStack.length - 1].node : getCurrentHeading();
    const node = createNode();
    applyParsedLine(node, parsed);
    parent.children.push(node);
    lastTopic = node;
    i++;
  }

  return root;
}

/**
 * Count total topics and equations in a parsed tree.
 */
export function getTreeStats(root) {
  let topics = 0;
  let equations = 0;
  let notes = 0;
  function walk(node) {
    topics++;
    if (node.equation) equations++;
    if (node.notes) notes++;
    for (const c of node.children || []) walk(c);
  }
  walk(root);
  return { topics, equations, notes };
}
