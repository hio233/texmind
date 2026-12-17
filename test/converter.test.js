import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
  parseTopicLine,
  simpleLatexToUnicode,
  parseMarkdownToTree,
  markdownToXmind,
} from '../src/node/index.js';

test('simpleLatexToUnicode converts Greek, subscripts, superscripts, and operators', () => {
  assert.equal(simpleLatexToUnicode('m'), 'm');
  assert.equal(simpleLatexToUnicode('z_0'), 'z₀');
  assert.equal(simpleLatexToUnicode('x^2'), 'x²');
  assert.equal(simpleLatexToUnicode('\\alpha + \\beta \\ge 0'), 'α + β ≥ 0');
  assert.equal(simpleLatexToUnicode('\\frac{1}{2}'), null);
});

test('parseTopicLine merges adjacent comma-separated formulas into one equation', () => {
  const res = parseTopicLine(
    '直角坐标形式：$\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}$，$\\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}$',
  );
  assert.equal(res.title, '直角坐标形式：');
  assert.equal(
    res.equation,
    '\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}, \\quad \\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}',
  );
  assert.equal(res.extraEquations.length, 0);
});

test('parseTopicLine beautifies inline simple formula alongside a complex main equation', () => {
  const res = parseTopicLine(
    '$m$ 阶极点：$\\text{Res}[f(z), z_0] = \\frac{1}{(m-1)!} \\lim_{z \\to z_0} \\frac{d^{m-1}}{dz^{m-1}} [(z-z_0)^m f(z)]$',
  );
  assert.equal(res.title, 'm 阶极点：');
  assert.ok(res.equation.startsWith('\\text{Res}[f(z), z_0]'));
});

test('parseTopicLine protects currency amounts and inline code from false math detection', () => {
  const res = parseTopicLine('Price is $100 and `$E=mc^2$` is code');
  assert.equal(res.equation, null);
  assert.equal(res.title, 'Price is $100 and $E=mc^2$ is code');
});

test('parseMarkdownToTree supports AI delimiters, multiline blocks, notes, and links', () => {
  const md = `# Test Root

## Section A
- Formula 1: \\(a^2 + b^2 = c^2\\)
- Formula 2:
  \\[
  \\int_0^1 x^2\\,dx = \\frac{1}{3}
  \\]
  > Note line
- [Docs](https://example.com)
  \`\`\`js
  console.log(1);
  \`\`\`
`;
  const tree = parseMarkdownToTree(md);
  assert.equal(tree.title, 'Test Root');
  assert.equal(tree.children.length, 1);
  const sec = tree.children[0];
  assert.equal(sec.children.length, 3);
  assert.equal(sec.children[0].equation, 'a^2 + b^2 = c^2');
  assert.equal(sec.children[1].equation, '\\int_0^1 x^2\\,dx = \\frac{1}{3}');
  assert.equal(sec.children[1].notes, 'Note line');
  assert.equal(sec.children[2].href, 'https://example.com');
  assert.equal(sec.children[2].notes, 'console.log(1);');
});

test('markdownToXmind produces valid native XMind archive with org.xmind.ui.mathJax', async () => {
  const md = `# Math Demo
## Identity
- Euler: $e^{i\\pi} + 1 = 0$
`;
  const { buffer, stats } = await markdownToXmind(md, {
    theme: 'ocean',
    layout: 'right',
    equationMode: 'native',
  });

  assert.equal(stats.topics, 3);
  assert.equal(stats.equations, 1);
  assert.equal(stats.resources, 1);

  const zip = await JSZip.loadAsync(buffer);
  assert.ok(zip.file('content.json'));
  assert.ok(zip.file('metadata.json'));
  assert.ok(zip.file('manifest.json'));

  const content = JSON.parse(await zip.file('content.json').async('string'));
  const root = content[0].rootTopic;
  assert.equal(root.structureClass, 'org.xmind.ui.logic.right');

  const leaf = root.children.attached[0].children.attached[0];
  assert.equal(leaf.title, 'Euler:');
  assert.equal(leaf.image.isMathJaxImage, true);
  assert.equal(leaf.image.align, 'right');
  assert.equal(leaf.extensions[0].provider, 'org.xmind.ui.mathJax');
  assert.equal(leaf.extensions[0].content.content, 'e^{i\\pi} + 1 = 0');

  const pngEntry = leaf.image.src.replace(/^xap:/, '');
  const pngBytes = await zip.file(pngEntry).async('uint8array');
  // PNG magic header: 89 50 4E 47
  assert.deepEqual(Array.from(pngBytes.slice(0, 4)), [0x89, 0x50, 0x4e, 0x47]);
});
