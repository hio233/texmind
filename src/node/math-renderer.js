import crypto from 'node:crypto';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import { Resvg } from '@resvg/resvg-js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

const texInput = new TeX({ packages: AllPackages });
const svgOutput = new SVG({ fontCache: 'none' });
const htmlDoc = mathjax.document('', {
  InputJax: texInput,
  OutputJax: svgOutput,
});

/**
 * Render LaTeX to a transparent HiDPI PNG in Node.js using MathJax + Resvg.
 */
export async function renderLatexToPngNode(latex, options = {}) {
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
    throw new Error(`MathJax failed to produce valid SVG for: ${latex}`);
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

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: pixelW },
    background: 'rgba(0, 0, 0, 0)',
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Microsoft YaHei',
    },
  });

  const pngData = resvg.render();
  const png = new Uint8Array(pngData.asPng());
  const sha256 = crypto.createHash('sha256').update(png).digest('hex');

  return {
    png,
    sha256,
    width: Number(paddedW.toFixed(2)),
    height: Number(paddedH.toFixed(2)),
    pixelWidth: pngData.width,
    pixelHeight: pngData.height,
  };
}
