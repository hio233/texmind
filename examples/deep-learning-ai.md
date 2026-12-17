# Transformer 核心原理 (Attention Is All You Need)

## 缩放点积注意力 (Scaled Dot-Product)
- 核心计算公式：
  \[
  \text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V
  \]
- 为什么要除以 $\sqrt{d_k}$？
  - 防止维度 $d_k$ 过大导致点积方差膨胀
  - 避免 $\text{softmax}$ 进入梯度消失饱和区

## 多头注意力 (Multi-Head Attention)
- 拼接多子空间表征：\(\text{MultiHead}(Q,K,V) = \text{Concat}(\text{head}_1, \dots, \text{head}_h)W^O\)
- 单个头计算：\(\text{head}_i = \text{Attention}(QW_i^Q, KW_i^K, VW_i^V)\)
  ```python
  # PyTorch Scaled Dot-Product Attention
  out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
  ```

## 位置编码 (Positional Encoding)
- 偶数维正弦：$PE_{(pos, 2i)} = \sin\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)$
- 奇数维余弦：$PE_{(pos, 2i+1)} = \cos\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)$
- 现代演进：RoPE 旋转位置编码（相对位置内积不变性）

## 训练目标与优化
- 交叉熵损失函数：
  $$
  \mathcal{L} = -\frac{1}{T}\sum_{t=1}^{T} \log P_{\theta}(x_t \mid x_{<t})
  $$
- [原论文链接 (arXiv:1706.03762)](https://arxiv.org/abs/1706.03762)
  - LayerNorm 稳定前向/反向分布
  - AdamW + Warmup Cosine 学习率调度
