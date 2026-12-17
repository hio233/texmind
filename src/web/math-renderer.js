import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const texInput = new TeX({ packages: AllPackages });
const svgOutput = new SVG({ fontCache: 'none' });
const htmlDoc = mathjax.document('', {
  InputJax: texInput,
  OutputJax: svgOutput,
});

const svgPreviewCache = new Map();

/**
 * Fast synchronous TeX -> SVG string for live browser preview.
 */
export function renderLatexToSvg(latex, color = '#1A1A1A') {
  const key = `${color}::${latex}`;
  if (svgPreviewCache.has(key)) return svgPreviewCache.get(key);

  try {
    const node = htmlDoc.convert(latex, { display: true });
    let svg = adaptor.innerHTML(node);
    svg = svg.replace(/currentColor/g, color);
    if (svgPreviewCache.size > 400) svgPreviewCache.clear();
    svgPreviewCache.set(key, svg);
    return svg;
  } catch {
    return `<span class="math-error">${latex}</span>`;
  }
}

async function sha256Hex(uint8Array) {
  if (globalThis.crypto?.subtle) {
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', uint8Array);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic 64-hex hash if running on insecure non-localhost HTTP
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < uint8Array.length; i++) {
    h1 ^= uint8Array[i];
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= uint8Array[i] + i;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return (
    h1.toString(16).padStart(8, '0') +
    h2.toString(16).padStart(8, '0') +
    uint8Array.length.toString(16).padStart(16, '0')
  ).padEnd(64, '0');
}

/**
 * Pure-browser LaTeX -> transparent HiDPI PNG renderer using MathJax SVG + HTML5 Canvas.
 */
export async function renderLatexToPngBrowser(latex, options = {}) {
  const {
    exSize = 7.8,
    dpr = 3,
    color = '#1A1A1A',
    padding = 3,
  } = options;

  const node = htmlDoc.convert(latex, { display: true });
  let svg = adaptor.innerHTML(node);

  const widthMatch = svg.match(/\bwidth="([\d.]+)ex"/);
  const heightMatch = svg.match(/\bheight="([\d.]+)ex"/);
  const viewBoxMatch = svg.match(/\bviewBox="([^"]+)"/);

  if (!widthMatch || !heightMatch || !viewBoxMatch) {
    throw new Error(`MathJax produced invalid SVG for: ${latex}`);
  }

  const logicalW = Math.max(12, parseFloat(widthMatch[1]) * exSize);
  const logicalH = Math.max(12, parseFloat(heightMatch[1]) * exSize);

  const [vbX, vbY, vbW, vbH] = viewBoxMatch[1].split(/\s+/).map(Number);
  const padVbX = (padding / logicalW) * vbW;
  const padVbY = (padding / logicalH) * vbH;
  const paddedW = logicalW + padding * 2;
  const paddedH = logicalH + padding * 2;
  const newViewBox = `${vbX - padVbX} ${vbY - padVbY} ${vbW + padVbX * 2} ${vbH + padVbY * 2}`;

  const pixelW = Math.round(paddedW * dpr);
  const pixelH = Math.round(paddedH * dpr);

  svg = svg
    .replace(/\bwidth="[\d.]+ex"/, `width="${pixelW}"`)
    .replace(/\bheight="[\d.]+ex"/, `height="${pixelH}"`)
    .replace(/\bviewBox="[^"]+"/, `viewBox="${newViewBox}"`)
    .replace(/currentColor/g, color);

  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"')) {
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  }

  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to rasterize SVG for: ${latex}`));
    image.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = pixelW;
  canvas.height = pixelH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, pixelW, pixelH);
  ctx.drawImage(img, 0, 0, pixelW, pixelH);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))), 'image/png');
  });

  const png = new Uint8Array(await blob.arrayBuffer());
  const sha256 = await sha256Hex(png);

  return {
    png,
    sha256,
    width: Number(paddedW.toFixed(2)),
    height: Number(paddedH.toFixed(2)),
    pixelWidth: pixelW,
    pixelHeight: pixelH,
  };
}
