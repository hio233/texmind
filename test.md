# 电路分析核心公式

## 基本定律与等效
### 基尔霍夫定律
- 电流定律 (KCL)：$\sum_{k=1}^n i_k(t) = 0$
- 电压定律 (KVL)：$\sum_{k=1}^n u_k(t) = 0$
### 戴维南等效
- 端口伏安关系：$u = u_{oc} - R_{eq} i$

## 动态电路暂态分析
### 一阶电路三要素法
- 通用响应公式：$f(t) = f(\infty) + [f(0_+) - f(\infty)]e^{-\frac{t}{\tau}}$
### 时间常数
- RC 电路：$\tau = R_{eq} C$
- RL 电路：$\tau = \frac{L}{R_{eq}}$

## 正弦稳态与相量法
### 元件复阻抗
- 电感与电容：$Z_L = j\omega L, \quad Z_C = \frac{1}{j\omega C} = -j\frac{1}{\omega C}$
### 交流功率
- 复功率：$\tilde{S} = \dot{U}\dot{I}^* = P + jQ$
- 有功与无功：$P = UI\cos\varphi, \quad Q = UI\sin\varphi$

## 谐振与互感耦合
### RLC 串联谐振
- 谐振角频率：$\omega_0 = \frac{1}{\sqrt{LC}}$
- 品质因数：$Q = \frac{\omega_0 L}{R} = \frac{1}{\omega_0 C R}$
### 耦合电感
- 互感系数：$M = k\sqrt{L_1 L_2} \quad (0 \le k \le 1)$