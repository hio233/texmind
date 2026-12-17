import { THEMES } from '@core/themes.js';
import { renderLatexToSvg } from './math-renderer.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderNodeContent(node, depth, branchColor, themeCfg, isDark) {
  const titleHtml = node.title
    ? `<span class="mm-text">${escapeHtml(node.title)}</span>`
    : '';
  const eqHtml = node.equation
    ? `<span class="mm-eq" title="Double-click editable in XMind: ${escapeHtml(node.equation)}">${renderLatexToSvg(node.equation, depth === 1 && !isDark ? '#111827' : themeCfg.equationColor)}</span>`
    : '';
  const noteHtml = node.notes
    ? `<span class="mm-badge mm-note-badge" title="${escapeHtml(node.notes)}">📝</span>`
    : '';
  const linkHtml = node.href
    ? `<a class="mm-badge mm-link-badge" href="${escapeHtml(node.href)}" target="_blank" rel="noopener" title="${escapeHtml(node.href)}">🔗</a>`
    : '';

  const alignClass = node.equationAlign === 'bottom' ? 'mm-node-vertical' : 'mm-node-inline';
  let styleAttr = '';

  if (depth === 0) {
    styleAttr = `background:${themeCfg.centralFill};border-color:${themeCfg.centralBorder};color:${themeCfg.centralText};`;
  } else if (depth === 1) {
    styleAttr = `background:${branchColor};border-color:${branchColor};color:${isDark ? '#0F172A' : '#111827'};`;
  } else if (depth === 2) {
    styleAttr = isDark
      ? `background:rgba(255,255,255,0.06);border-color:${branchColor};color:#E2E8F0;`
      : `background:${branchColor}1F;border-color:${branchColor}88;color:#1F2937;`;
  } else {
    styleAttr = isDark
      ? `background:transparent;border-color:transparent;color:#E2E8F0;`
      : `background:transparent;border-color:transparent;color:#1F2937;`;
  }

  return `
    <div class="mm-box mm-depth-${Math.min(depth, 3)} ${alignClass}" style="${styleAttr}">
      ${titleHtml}
      ${eqHtml}
      ${noteHtml}
      ${linkHtml}
    </div>
  `;
}

function renderBranch(node, depth, branchColor, themeCfg, isDark, side = 'right') {
  const children = node.children || [];
  const boxHtml = renderNodeContent(node, depth, branchColor, themeCfg, isDark);

  if (children.length === 0) {
    return `<div class="mm-branch mm-side-${side}" style="--branch-color:${branchColor}">${boxHtml}</div>`;
  }

  const childrenHtml = children
    .map((child) => renderBranch(child, depth + 1, branchColor, themeCfg, isDark, side))
    .join('');

  return `
    <div class="mm-branch mm-side-${side}" style="--branch-color:${branchColor}">
      ${side === 'left' ? `<div class="mm-children mm-children-left">${childrenHtml}</div>` : ''}
      ${boxHtml}
      ${side === 'right' ? `<div class="mm-children mm-children-right">${childrenHtml}</div>` : ''}
    </div>
  `;
}

/**
 * Render an interactive HTML/SVG mind map preview matching the selected XMind theme and layout.
 */
export function renderMindMapPreview(container, tree, options = {}) {
  const { theme = 'dawn', layout = 'clockwise' } = options;
  const themeCfg = THEMES[theme] || THEMES.dawn;
  const isDark = theme === 'midnight';
  const colors = themeCfg.branchColors;

  container.style.background = themeCfg.canvasBg;
  container.classList.toggle('preview-dark', isDark);

  const rootChildren = tree.children || [];
  const rootBoxHtml = renderNodeContent(tree, 0, colors[0], themeCfg, isDark);

  if (layout === 'clockwise' && rootChildren.length >= 2) {
    // Split children evenly: first half on right, second half on left (just like XMind clockwise!)
    const splitAt = Math.ceil(rootChildren.length / 2);
    const rightNodes = rootChildren.slice(0, splitAt);
    const leftNodes = rootChildren.slice(splitAt);

    const rightHtml = rightNodes
      .map((child, idx) => renderBranch(child, 1, colors[idx % colors.length], themeCfg, isDark, 'right'))
      .join('');
    const leftHtml = leftNodes
      .map((child, idx) => renderBranch(child, 1, colors[(splitAt + idx) % colors.length], themeCfg, isDark, 'left'))
      .join('');

    container.innerHTML = `
      <div class="mm-canvas-inner mm-layout-radial">
        <div class="mm-side-group mm-left-group">${leftHtml}</div>
        <div class="mm-root-wrap">${rootBoxHtml}</div>
        <div class="mm-side-group mm-right-group">${rightHtml}</div>
      </div>
    `;
  } else {
    const rightHtml = rootChildren
      .map((child, idx) => renderBranch(child, 1, colors[idx % colors.length], themeCfg, isDark, 'right'))
      .join('');

    container.innerHTML = `
      <div class="mm-canvas-inner mm-layout-right">
        <div class="mm-root-wrap">${rootBoxHtml}</div>
        <div class="mm-side-group mm-right-group">${rightHtml}</div>
      </div>
    `;
  }
}
