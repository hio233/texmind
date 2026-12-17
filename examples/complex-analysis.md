# 复变函数核心公式

## 解析函数与求导
- **柯西-黎曼方程 (C-R 方程)**
  - 直角坐标形式：$\frac{\partial u}{\partial x} = \frac{\partial v}{\partial y}$，$\frac{\partial u}{\partial y} = -\frac{\partial v}{\partial x}$
  - 导数常用公式：$f'(z) = \frac{\partial u}{\partial x} + i\frac{\partial v}{\partial x} = \frac{\partial v}{\partial y} - i\frac{\partial u}{\partial y}$

## 复积分核心定理
- **柯西积分定理**
  - 单连通区域解析：$$\oint_C f(z)\,dz = 0$$
- **柯西积分公式**
  - 区域内任意一点：\(f(z_0) = \frac{1}{2\pi i} \oint_C \frac{f(z)}{z - z_0}\,dz\)
  - 高阶导数公式：
    $$
    f^{(n)}(z_0) = \frac{n!}{2\pi i} \oint_C \frac{f(z)}{(z - z_0)^{n+1}}\,dz
    $$

## 级数展开
- **泰勒级数**
  - 圆域内展开：$f(z) = \sum_{n=0}^{\infty} \frac{f^{(n)}(z_0)}{n!}(z - z_0)^n$
- **洛朗级数**
  - 圆环域内展开：$f(z) = \sum_{n=-\infty}^{\infty} c_n (z - z_0)^n$
  - 展开系数公式：
    \[
    c_n = \frac{1}{2\pi i} \oint_C \frac{f(\zeta)}{(\zeta - z_0)^{n+1}}\,d\zeta
    \]

## 留数定理与计算
- **留数基本定理**
  - 闭路积分计算：$\oint_C f(z)\,dz = 2\pi i \sum_{k=1}^n \text{Res}[f(z), z_k]$
- **极点留数求法**
  - 一阶极点：$\text{Res}[f(z), z_0] = \lim_{z \to z_0} (z - z_0)f(z)$
  - $m$ 阶极点：$\text{Res}[f(z), z_0] = \frac{1}{(m-1)!} \lim_{z \to z_0} \frac{d^{m-1}}{dz^{m-1}} \left[ (z - z_0)^m f(z) \right]$
  > 提示：若分母存在 $m$ 重零点而分子非零，即为 $m$ 阶极点。
