// Shared (Browser + Node) LaTeX tokenization, classification, merging, and Unicode beautification

const GREEK_MAP = {
  '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ',
  '\\epsilon': 'ε', '\\varepsilon': 'ε', '\\zeta': 'ζ', '\\eta': 'η',
  '\\theta': 'θ', '\\vartheta': 'ϑ', '\\iota': 'ι', '\\kappa': 'κ',
  '\\lambda': 'λ', '\\mu': 'μ', '\\nu': 'ν', '\\xi': 'ξ',
  '\\pi': 'π', '\\varpi': 'ϖ', '\\rho': 'ρ', '\\varrho': 'ϱ',
  '\\sigma': 'σ', '\\varsigma': 'ς', '\\tau': 'τ', '\\upsilon': 'υ',
  '\\phi': 'φ', '\\varphi': 'φ', '\\chi': 'χ', '\\psi': 'ψ', '\\omega': 'ω',
  '\\Gamma': 'Γ', '\\Delta': 'Δ', '\\Theta': 'Θ', '\\Lambda': 'Λ',
  '\\Xi': 'Ξ', '\\Pi': 'Π', '\\Sigma': 'Σ', '\\Upsilon': 'Υ',
  '\\Phi': 'Φ', '\\Psi': 'Ψ', '\\Omega': 'Ω',
};

const SYMBOL_MAP = {
  '\\infty': '∞', '\\partial': '∂', '\\nabla': '∇', '\\hbar': 'ℏ',
  '\\pm': '±', '\\mp': '∓', '\\times': '×', '\\cdot': '·', '\\div': '÷',
  '\\le': '≤', '\\leq': '≤', '\\ge': '≥', '\\geq': '≥', '\\ne': '≠', '\\neq': '≠',
  '\\ll': '≪', '\\gg': '≫', '\\approx': '≈', '\\equiv': '≡', '\\sim': '∼',
  '\\simeq': '≃', '\\cong': '≅', '\\propto': '∝',
  '\\to': '→', '\\rightarrow': '→', '\\leftarrow': '←', '\\leftrightarrow': '↔',
  '\\mapsto': '↦', '\\Rightarrow': '⇒', '\\Leftarrow': '⇐', '\\Leftrightarrow': '⇔', '\\iff': '⇔',
  '\\in': '∈', '\\notin': '∉', '\\ni': '∋', '\\subset': '⊂', '\\subseteq': '⊆',
  '\\supset': '⊃', '\\supseteq': '⊇', '\\cup': '∪', '\\cap': '∩',
  '\\emptyset': '∅', '\\varnothing': '∅', '\\forall': '∀', '\\exists': '∃',
  '\\neg': '¬', '\\land': '∧', '\\lor': '∨', '\\oplus': '⊕', '\\otimes': '⊗',
  '\\perp': '⊥', '\\parallel': '∥', '\\angle': '∠', '\\degree': '°',
  '\\dots': '…', '\\ldots': '…', '\\cdots': '⋯', '\\circ': '∘', '\\star': '⋆',
  '\\mathbb{R}': 'ℝ', '\\mathbb{C}': 'ℂ', '\\mathbb{Z}': 'ℤ',
  '\\mathbb{N}': 'ℕ', '\\mathbb{Q}': 'ℚ', '\\mathbb{E}': '𝔼', '\\mathbb{P}': 'ℙ',
};

const SUPERSCRIPT_MAP = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ', 'k': 'ᵏ', 'm': 'ᵐ', 'x': 'ˣ', 'T': 'ᵀ', '*': '⁎',
};

const SUBSCRIPT_MAP = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
  'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
  's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
};

const COMPLEX_PATTERNS = [
  /\\(?:d|t|c)?frac\b/,
  /\\(?:sum|int|oint|iint|iiint|prod|coprod|bigcup|bigcap|lim|limsup|liminf|sup|inf|max|min|arg)\b/,
  /\\sqrt\b/,
  /\\begin\{/,
  /\\left\b/,
  /\\binom\b/,
  /\\(?:overset|underset|stackrel|overbrace|underbrace)\b/,
  /\\(?:hat|bar|vec|tilde|dot|ddot|overline|underline|widehat|widetilde)\b/,
  /\\\\/,
];

/**
 * Determine if a LaTeX expression is "simple" enough to convert cleanly into Unicode text
 * when embedded inline alongside prose (e.g., "$m$ 阶极点", "$z_0$", "$\alpha$").
 */
export function isSimpleInlineFormula(tex) {
  const trimmed = tex.trim();
  if (!trimmed || trimmed.length > 24) return false;
  for (const pat of COMPLEX_PATTERNS) {
    if (pat.test(trimmed)) return false;
  }
  if (trimmed.includes('=') && trimmed.length > 8) return false;
  return true;
}

/**
 * Best-effort conversion of simple inline LaTeX (e.g. "m", "z_0", "x^2", "\alpha") to Unicode.
 * Returns null if unsupported LaTeX commands remain.
 */
export function simpleLatexToUnicode(tex) {
  let s = tex.trim();
  s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|boldsymbol)\{([^{}]+)\}/g, '$1');

  for (const [k, v] of Object.entries(SYMBOL_MAP)) {
    if (k.includes('{')) {
      s = s.replaceAll(k, v);
    } else {
      const escaped = k.replace('\\', '\\\\');
      s = s.replace(new RegExp(`${escaped}(?![a-zA-Z])`, 'g'), v);
    }
  }
  for (const [k, v] of Object.entries(GREEK_MAP)) {
    const escaped = k.replace('\\', '\\\\');
    s = s.replace(new RegExp(`${escaped}(?![a-zA-Z])`, 'g'), v);
  }

  s = s.replace(/\^\{([^{}]+)\}|\^([0-9a-zA-Z+\-*])/g, (_, g1, g2) => {
    const content = g1 ?? g2;
    const mapped = [...content].map((ch) => SUPERSCRIPT_MAP[ch]);
    if (mapped.every(Boolean)) return mapped.join('');
    return `^${content}`;
  });

  s = s.replace(/_\{([^{}]+)\}|_([0-9a-zA-Z+\-])/g, (_, g1, g2) => {
    const content = g1 ?? g2;
    const mapped = [...content].map((ch) => SUBSCRIPT_MAP[ch]);
    if (mapped.every(Boolean)) return mapped.join('');
    return `_${content}`;
  });

  s = s.replace(/\\[,;:!]/g, ' ');
  s = s.replace(/\\(?:quad|qquad)\b/g, ' ');

  if (/\\[a-zA-Z]+/.test(s)) return null;

  s = s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Split a line into text and math segments, preserving inline code (`...`) and escaped \$.
 * Supports: $$...$$, \[...\], \(...\), and $...$
 */
export function tokenizeMathSegments(line) {
  const segments = [];
  let buf = '';
  let i = 0;

  const flushText = () => {
    if (buf) {
      segments.push({ type: 'text', content: buf });
      buf = '';
    }
  };

  while (i < line.length) {
    // Preserve inline code spans `...`
    if (line[i] === '`') {
      let tickCount = 0;
      while (i + tickCount < line.length && line[i + tickCount] === '`') tickCount++;
      const fence = '`'.repeat(tickCount);
      const end = line.indexOf(fence, i + tickCount);
      if (end !== -1) {
        buf += line.slice(i, end + tickCount);
        i = end + tickCount;
        continue;
      }
    }

    // Escaped dollar \$
    if (line[i] === '\\' && line[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }

    // Display math \[ ... \]
    if (line[i] === '\\' && line[i + 1] === '[') {
      const end = line.indexOf('\\]', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'math', content: line.slice(i + 2, end).trim(), display: true });
        i = end + 2;
        continue;
      }
    }

    // Inline math \( ... \)
    if (line[i] === '\\' && line[i + 1] === '(') {
      const end = line.indexOf('\\)', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'math', content: line.slice(i + 2, end).trim(), display: false });
        i = end + 2;
        continue;
      }
    }

    // Display math $$ ... $$
    if (line[i] === '$' && line[i + 1] === '$') {
      const end = line.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'math', content: line.slice(i + 2, end).trim(), display: true });
        i = end + 2;
        continue;
      }
    }

    // Inline math $ ... $
    if (line[i] === '$') {
      // Skip currency like "$100 " or "$19.99," (digit right after $ followed by space/punctuation)
      const isCurrency = /^\$\d[\d,.]*(?:$|\s|[,.;:!?，。；：！？)）])/.test(line.slice(i));
      if (!isCurrency && i + 1 < line.length && !/\s/.test(line[i + 1])) {
        let j = i + 1;
        let found = -1;
        while (j < line.length) {
          if (line[j] === '`') {
            // Never swallow an inline code span inside $ ... $
            break;
          }
          if (line[j] === '\\' && j + 1 < line.length) {
            j += 2;
            continue;
          }
          if (line[j] === '$') {
            const prevChar = line[j - 1];
            const nextChar = line[j + 1];
            if (!/\s/.test(prevChar) && !(nextChar && /\d/.test(nextChar))) {
              found = j;
              break;
            }
          }
          j++;
        }
        if (found !== -1) {
          const tex = line.slice(i + 1, found).trim();
          if (tex && !/^\d[\d,.\s]*$/.test(tex)) {
            flushText();
            segments.push({ type: 'math', content: tex, display: false });
            i = found + 1;
            continue;
          }
        }
      }
    }

    buf += line[i];
    i++;
  }

  flushText();
  return segments;
}

/**
 * Strip Markdown inline formatting (bold, italic, inline code, links, images) from plain text.
 */
export function cleanMarkdownText(raw) {
  let href = null;
  let s = raw;

  // Task list checkboxes
  s = s.replace(/^\s*\[x\]\s+/i, '☑ ');
  s = s.replace(/^\s*\[\s\]\s+/, '☐ ');

  // Markdown images ![alt](url) -> alt
  s = s.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');

  // Extract first markdown link [label](url)
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
    if (!href) href = url;
    return label;
  });

  // Bold, italic, strikethrough, inline code
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '$1');
  s = s.replace(/~~([^~]+)~~/g, '$1');
  s = s.replace(/`([^`]+)`/g, '$1');

  return { text: s.trim(), href };
}

/**
 * Merge adjacent math segments separated only by punctuation/spaces (e.g. "$a=1$, $b=2$")
 * into a single combined equation ("a=1, \\quad b=2").
 */
function mergeAdjacentMath(segments) {
  const out = [];
  for (let i = 0; i < segments.length; i++) {
    const cur = segments[i];
    if (
      cur.type === 'text' &&
      out.length > 0 &&
      out[out.length - 1].type === 'math' &&
      i + 1 < segments.length &&
      segments[i + 1].type === 'math'
    ) {
      const sep = cur.content.trim();
      if (/^[,，;；、]?$/.test(sep)) {
        const latexSep = sep === ';' || sep === '；' ? '; \\quad ' : sep ? ', \\quad ' : ' \\quad ';
        out[out.length - 1] = {
          type: 'math',
          content: `${out[out.length - 1].content}${latexSep}${segments[i + 1].content}`,
          display: out[out.length - 1].display || segments[i + 1].display,
        };
        i++;
        continue;
      }
    }
    out.push(cur);
  }
  return out;
}

/**
 * Parse a single Markdown topic line into structured title + optional equation + optional extra child equations.
 */
export function parseTopicLine(rawLine, options = {}) {
  const { inlineUnicode = true } = options;
  const rawSegments = tokenizeMathSegments(rawLine);
  const segments = mergeAdjacentMath(rawSegments);
  const mathIndices = segments
    .map((seg, idx) => (seg.type === 'math' ? idx : -1))
    .filter((idx) => idx !== -1);

  if (mathIndices.length === 0) {
    const { text, href } = cleanMarkdownText(rawLine);
    return { title: text, href, equation: null, equationAlign: 'right', extraEquations: [] };
  }

  // Case 1: Single math segment
  if (mathIndices.length === 1) {
    const mIdx = mathIndices[0];
    const tex = segments[mIdx].content;
    const before = segments.slice(0, mIdx).map((s) => s.content).join('');
    const after = segments.slice(mIdx + 1).map((s) => s.content).join('');
    const cleanBefore = cleanMarkdownText(before);
    const cleanAfter = cleanMarkdownText(after);
    const href = cleanBefore.href || cleanAfter.href;

    if (!cleanBefore.text && !cleanAfter.text) {
      return { title: '', href, equation: tex, equationAlign: 'right', extraEquations: [] };
    }

    if (!cleanAfter.text || /^[。.!！;；]?$/.test(cleanAfter.text)) {
      return {
        title: cleanBefore.text,
        href,
        equation: tex,
        equationAlign: 'right',
        extraEquations: [],
      };
    }

    if (inlineUnicode && isSimpleInlineFormula(tex)) {
      const uni = simpleLatexToUnicode(tex);
      if (uni !== null) {
        const joined = `${cleanBefore.text}${cleanBefore.text ? ' ' : ''}${uni}${cleanAfter.text ? ' ' : ''}${cleanAfter.text}`
          .replace(/\s+([，。、：；！？.,:;!?])/g, '$1')
          .trim();
        return { title: joined, href, equation: null, equationAlign: 'right', extraEquations: [] };
      }
    }

    const combinedTitle = `${cleanBefore.text} ${cleanAfter.text}`.replace(/\s+/g, ' ').trim();
    return { title: combinedTitle, href, equation: tex, equationAlign: 'bottom', extraEquations: [] };
  }

  // Case 2: Multiple math segments
  let primaryIdx = -1;
  for (let k = mathIndices.length - 1; k >= 0; k--) {
    const idx = mathIndices[k];
    if (segments[idx].display || !isSimpleInlineFormula(segments[idx].content)) {
      primaryIdx = idx;
      break;
    }
  }
  if (primaryIdx === -1) {
    const lastIdx = mathIndices[mathIndices.length - 1];
    const afterLast = segments.slice(lastIdx + 1).map((s) => s.content).join('').trim();
    if (!afterLast && !isSimpleInlineFormula(segments[lastIdx].content)) {
      primaryIdx = lastIdx;
    }
  }

  const extraEquations = [];
  const titleParts = [];
  let href = null;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (i === primaryIdx) continue;

    if (seg.type === 'text') {
      const cleaned = cleanMarkdownText(seg.content);
      if (!href && cleaned.href) href = cleaned.href;
      if (cleaned.text) titleParts.push(cleaned.text);
    } else {
      if (inlineUnicode && isSimpleInlineFormula(seg.content)) {
        const uni = simpleLatexToUnicode(seg.content);
        if (uni !== null) {
          titleParts.push(uni);
          continue;
        }
      }
      extraEquations.push(seg.content);
    }
  }

  const title = titleParts
    .join(' ')
    .replace(/\s+([，。、：；！？.,:;!?])/g, '$1')
    .replace(/([（(\[【])\s+/g, '$1')
    .replace(/\s+([）)\]】])/g, '$1')
    .trim();

  const primaryTex = primaryIdx !== -1 ? segments[primaryIdx].content : null;

  return {
    title,
    href,
    equation: primaryTex,
    equationAlign: 'right',
    extraEquations,
  };
}
