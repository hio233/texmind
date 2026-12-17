export const PRESETS = {
  complex: {
    label: '复变函数核心公式',
    filename: '复变函数核心公式.xmind',
    content: `# 复变函数核心公式

## 解析函数与求导
- **柯西-黎曼方程 (C-R 方程)**
  - 直角坐标形式：$\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}$，$\\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}$
  - 导数常用公式：$f'(z) = \\frac{\\partial u}{\\partial x} + i\\frac{\\partial v}{\\partial x} = \\frac{\\partial v}{\\partial y} - i\\frac{\\partial u}{\\partial y}$

## 复积分核心定理
- **柯西积分定理**
  - 单连通区域解析：$$\\oint_C f(z)\\,dz = 0$$
- **柯西积分公式**
  - 区域内任意一点：\\(f(z_0) = \\frac{1}{2\\pi i} \\oint_C \\frac{f(z)}{z - z_0}\\,dz\\)
  - 高阶导数公式：
    $$
    f^{(n)}(z_0) = \\frac{n!}{2\\pi i} \\oint_C \\frac{f(z)}{(z - z_0)^{n+1}}\\,dz
    $$

## 级数展开
- **泰勒级数**
  - 圆域内展开：$f(z) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(z_0)}{n!}(z - z_0)^n$
- **洛朗级数**
  - 圆环域内展开：$f(z) = \\sum_{n=-\\infty}^{\\infty} c_n (z - z_0)^n$
  - 展开系数公式：
    \\[
    c_n = \\frac{1}{2\\pi i} \\oint_C \\frac{f(\\zeta)}{(\\zeta - z_0)^{n+1}}\\,d\\zeta
    \\]

## 留数定理与计算
- **留数基本定理**
  - 闭路积分计算：$\\oint_C f(z)\\,dz = 2\\pi i \\sum_{k=1}^n \\text{Res}[f(z), z_k]$
- **极点留数求法**
  - 一阶极点：$\\text{Res}[f(z), z_0] = \\lim_{z \\to z_0} (z - z_0)f(z)$
  - $m$ 阶极点：$\\text{Res}[f(z), z_0] = \\frac{1}{(m-1)!} \\lim_{z \\to z_0} \\frac{d^{m-1}}{dz^{m-1}} \\left[ (z - z_0)^m f(z) \\right]$
  > 提示：若分母存在 m 重零点而分子非零，即为 m 阶极点。
`,
  },
  transformer: {
    label: 'Transformer 论文精读 (AI 格式)',
    filename: 'Transformer核心机制.xmind',
    content: `# Transformer 核心原理 (Attention Is All You Need)

## 缩放点积注意力 (Scaled Dot-Product)
- 核心计算公式：
  \\[
  \\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V
  \\]
- 为什么要除以 $\\sqrt{d_k}$？
  - 防止维度 $d_k$ 过大导致点积方差膨胀
  - 避免 $\\text{softmax}$ 进入梯度消失饱和区

## 多头注意力 (Multi-Head Attention)
- 拼接多子空间表征：\\(\\text{MultiHead}(Q,K,V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h)W^O\\)
- 单个头计算：\\(\\text{head}_i = \\text{Attention}(QW_i^Q, KW_i^K, VW_i^V)\\)
  \`\`\`python
  # PyTorch Scaled Dot-Product Attention
  out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
  \`\`\`

## 位置编码 (Positional Encoding)
- 偶数维正弦：$PE_{(pos, 2i)} = \\sin\\left(\\frac{pos}{10000^{2i/d_{\\text{model}}}}\\right)$
- 奇数维余弦：$PE_{(pos, 2i+1)} = \\cos\\left(\\frac{pos}{10000^{2i/d_{\\text{model}}}}\\right)$
- 现代演进：RoPE 旋转位置编码（相对位置内积不变性）

## 训练目标与优化
- 交叉熵损失函数：
  $$
  \\mathcal{L} = -\\frac{1}{T}\\sum_{t=1}^{T} \\log P_{\\theta}(x_t \\mid x_{<t})
  $$
- [原论文链接 (arXiv:1706.03762)](https://arxiv.org/abs/1706.03762)
  - LayerNorm 稳定前向/反向分布
  - AdamW + Warmup Cosine 学习率调度
`,
  },
  quantum: {
    label: 'Quantum Mechanics (English)',
    filename: 'Quantum-Mechanics-Cheatsheet.xmind',
    content: `# Quantum Mechanics Fundamentals

## Wave Function & Postulates
- Normalization Condition: $\\int_{-\\infty}^{\\infty} |\\psi(x,t)|^2\\,dx = 1$
- Expectation Value of $\\hat{A}$: $\\langle \\hat{A} \\rangle = \\langle \\psi | \\hat{A} | \\psi \\rangle$

## Schrödinger Equation
- Time-Dependent:
  $$
  i\\hbar \\frac{\\partial}{\\partial t} |\\Psi(t)\\rangle = \\hat{H} |\\Psi(t)\\rangle
  $$
- Time-Independent: $\\hat{H}|\\psi_n\\rangle = E_n|\\psi_n\\rangle$

## Uncertainty & Commutators
- Canonical Commutation: $[\\hat{x}, \\hat{p}] = i\\hbar$
- Heisenberg Uncertainty: $\\sigma_x \\sigma_p \\ge \\frac{\\hbar}{2}$
- Generalized Robertson Bound: $\\sigma_A \\sigma_B \\ge \\frac{1}{2}|\\langle [\\hat{A}, \\hat{B}] \\rangle|$

## Harmonic Oscillator
- Ladder Operators: $\\hat{H} = \\hbar\\omega\\left(\\hat{a}^\\dagger \\hat{a} + \\frac{1}{2}\\right)$
- Energy Spectrum for $n \\ge 0$: $E_n = \\left(n + \\frac{1}{2}\\right)\\hbar\\omega$
`,
  },
};

export const AI_PROMPTS = {
  course: {
    label: '📚 课程 / 考点公式梳理',
    desc: '适合发给 DeepSeek / ChatGPT / Claude 梳理教材章节、考研复习提纲或核心公式表',
    template: `请帮我将【在此填入章节或主题，例如：信号与系统-傅里叶变换】整理成结构清晰的 Markdown 思维导图大纲，以便导入 TeXMind 生成含原生公式的 XMind 导图。

请严格遵守以下排版规范：
1. 使用单个 \`# 一级标题\` 作为中心主题，\`## 二级标题\` 作为主分支，缩进无序列表 \`- \` 作为子分支（层级控制在 3~4 层以内，节点文字精炼）。
2. 所有核心数学/物理/化学公式请使用标准 LaTeX 语法，采用「说明文字：$公式$」的格式（每行最多放一个主公式，例如 \`- 欧拉公式：$e^{i\\pi} + 1 = 0$\`）。
3. 较长的独立公式可使用多行 \`$$ ... $$\` 块紧跟在对应列表项下方。
4. 补充说明、易错点或代码片段请用引用块 \`> 提示：...\` 附在对应节点下方（会自动转为 XMind 节点备注）。
5. 直接输出纯 Markdown 代码块，不要附加多余寒暄。`,
  },
  paper: {
    label: '📄 科研论文精读拆解',
    desc: '适合上传 PDF 论文给 AI 后，一键提炼核心建模、目标函数与实验结论导图',
    template: `请精读这篇论文，并将其核心内容拆解为一份结构化的 Markdown 思维导图大纲（将用于 TeXMind 转换为带原生公式的 XMind 思维导图）。

请按以下分支结构组织，并严格遵守公式格式：
1. \`# 论文标题（简明核心主题）\`
2. 主分支（\`## \`）包含：研究背景与痛点、核心问题定义、方法与数学建模、损失函数与优化、关键实验结论。
3. 涉及符号定义、核心方程、推导步骤或复杂度时，请统一采用 \`- 概念名称：$LaTeX 公式$\` 格式（每条节点聚焦一个核心公式，确保结构清晰）。
4. 重要定理假设、超参数细节或伪代码请用 \`> 备注：...\` 写在对应节点下方。
5. 直接输出完整 Markdown 源码。`,
  },
};
