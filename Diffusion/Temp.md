
## 符号公式附录

> [!abstract] 使用说明
> 本附录依据 Calvin Luo 的 *Understanding Diffusion Models: A Unified Perspective*（2022 年 8 月 26 日版本），按正文顺序整理关键符号、定义、推导节点和最终公式，覆盖原文式 (1)–(170) 的全部主题。仅做重复代入、展开、约分的中间行合并展示，并注明对应公式范围；原文没有编号的重要定义也予以收录。
>
> 所标“原文式”用于定位原论文，不是本笔记另行编号。原文存在省略条件期望、归一化系数等情况时，将区分**原文写法**与**严格表述**。另行定义的简记和辅助恒等式均标为补充。

### A. 通用记号与 ELBO（第 1–3 页，式 1–16）

#### A.1 首次出现的符号

| 符号                           | 含义与使用范围                               |
| ---------------------------- | ------------------------------------- |
| $x$                          | 观测数据或其取值；通常是向量                        |
| $z$                          | 隐变量或其取值；维度不必与 $x$ 相同                  |
| $p(x)$                       | 数据的边缘概率或密度；在模型推导中指模型证据，并不自动等于真实数据分布   |
| $p(x,z)$                     | 数据与隐变量的联合分布                           |
| $p(z\mid x)$                 | 给定观测后的精确模型后验                          |
| $q_\phi(z\mid x)$            | 由参数 $\phi$ 控制的变分近似后验                  |
| $\mathbb E_{q(z)}[h(z)]$     | 对分布 $q$ 的期望；连续情形为 $\int q(z)h(z)\,dz$ |
| $\log$                       | 自然对数                                  |
| $D_{\mathrm{KL}}(q\Vert p)$  | 从 $q$ 到 $p$ 的 KL 散度，一般不对称             |
| $\mathcal L_{\mathrm{ELBO}}$ | 本附录对 ELBO 的简记；它是应最大化的下界，不是应最小化的负 ELBO |
| $\propto$                    | 相对于当前考察变量成正比；可省略与该变量无关的正因子            |
| $\arg\max,\arg\min$          | 返回使目标达到最大、最小的参数取值，而非目标数值              |

**边缘化与联合分布分解——原文式 (1)、(2)：**

$$
p(x)=\int p(x,z)\,dz,
\qquad
p(x)=\frac{p(x,z)}{p(z\mid x)}.
$$

第二式只在分母有定义且非零处使用，来源于 $p(x,z)=p(z\mid x)p(x)$。

**ELBO 定义及下界——原文式 (3)、(4)：**

$$
\mathcal L_{\mathrm{ELBO}}(x)
:=\mathbb E_{q_\phi(z\mid x)}
\left[\log\frac{p(x,z)}{q_\phi(z\mid x)}\right],
\qquad
\log p(x)\geq\mathcal L_{\mathrm{ELBO}}(x).
$$

**Jensen 推导的关键链条——原文式 (5)–(8)：**

$$
\begin{aligned}
\log p(x)
&=\log\int q_\phi(z\mid x)
\frac{p(x,z)}{q_\phi(z\mid x)}\,dz\\
&=\log\mathbb E_{q_\phi(z\mid x)}
\left[\frac{p(x,z)}{q_\phi(z\mid x)}\right]\\
&\geq\mathbb E_{q_\phi(z\mid x)}
\left[\log\frac{p(x,z)}{q_\phi(z\mid x)}\right].
\end{aligned}
$$

重要性比值等式需适当的支持集条件；此处不能在有非零目标质量的区域令提议分布为零。

**KL 定义（补充通用形式）与证据分解——原文式 (9)–(16)，核心为 (15)：**

$$
D_{\mathrm{KL}}(q\Vert p)
=\mathbb E_q\left[\log\frac{q}{p}\right]\geq0,
$$

$$
\boxed{
\log p(x)
=\mathcal L_{\mathrm{ELBO}}(x)
+D_{\mathrm{KL}}\big(q_\phi(z\mid x)\Vert p(z\mid x)\big).
}
$$

在相应量有限时，$q_\phi(z\mid x)=p(z\mid x)$ 几乎处处成立，KL 为零，下界取等号。

> [!note] 关于“最大化 ELBO 等于最小化后验 KL”
> 固定生成模型时，$\log p(x)$ 不依赖 $\phi$，因此该说法成立。若同时优化生成模型参数 $\theta$，证据 $\log p_\theta(x)$ 也会变化，不能再把它当成关于所有参数的常数。

### B. VAE 与重参数化（第 4–5 页，式 17–22）

#### B.1 新增符号

| 符号 | 含义 |
| --- | --- |
| $\theta$ | 生成模型／解码器参数；后文也是去噪网络参数 |
| $p(z)$ | 隐变量先验 |
| $p_\theta(x\mid z)$ | 解码器定义的条件分布；神经网络通常输出该分布的参数 |
| $\mathcal N(u;\mu,\Sigma)$ | 在 $u$ 处取值的高斯密度，均值为 $\mu$，协方差为 $\Sigma$ |
| $\mu_\phi(x),\sigma_\phi(x)$ | 编码器输出的均值与标准差；标准差可为向量 |
| $I$ | 与变量维度相容的单位矩阵 |
| $L,z^{(l)}$ | Monte Carlo 样本数及第 $l$ 个隐变量样本 |
| $\epsilon$ | 标准高斯辅助噪声 |
| $\odot$ | 逐元素乘法 |

**重构项减去先验匹配项——原文式 (17)–(19)：**

$$
\begin{aligned}
\mathcal L_{\mathrm{ELBO}}(x)
&=\mathbb E_{q_\phi(z\mid x)}
\left[\log\frac{p_\theta(x\mid z)p(z)}{q_\phi(z\mid x)}\right]\\
&=\underbrace{\mathbb E_{q_\phi(z\mid x)}[\log p_\theta(x\mid z)]}_{\text{重构项}}
-\underbrace{D_{\mathrm{KL}}(q_\phi(z\mid x)\Vert p(z))}_{\text{先验匹配项}}.
\end{aligned}
$$

**高斯编码器与先验——原文式 (20)、(21)：**

$$
q_\phi(z\mid x)=\mathcal N\big(z;\mu_\phi(x),\sigma_\phi^2(x)I\big),
\qquad p(z)=\mathcal N(z;0,I).
$$

原文用 $\sigma_\phi^2(x)I$；若每个维度具有不同方差，严格的协方差写法是 $\operatorname{diag}(\sigma_\phi^2(x))$。

**Monte Carlo 优化——原文式 (22) 的归一化修正版：**

$$
\max_{\phi,\theta}
\left\{
\frac1L\sum_{l=1}^L\log p_\theta(x\mid z^{(l)})
-D_{\mathrm{KL}}(q_\phi(z\mid x)\Vert p(z))
\right\},
\qquad z^{(l)}\sim q_\phi(z\mid x).
$$

原文求和前漏写 $1/L$；当 $L>1$ 时，遗漏会改变重构项与 KL 项的相对权重。

**高斯重参数化——第 5 页未编号：**

$$
x=\mu+\sigma\epsilon,
\qquad\epsilon\sim\mathcal N(0,I),
$$

$$
z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon,
\qquad\epsilon\sim\mathcal N(0,I).
$$

噪声采样与参数分离，使损失对 $\phi$ 的梯度可通过确定性映射传播。

### C. Markovian HVAE（第 5–6 页，式 23–29）

| 符号 | 含义 |
| --- | --- |
| $T$ | 隐变量层级数；进入扩散模型后也是总时间步数 |
| $z_t$ | 第 $t$ 层隐变量 |
| $z_{1:T}$ | 元组 $(z_1,\ldots,z_T)$ |
| $dz_{1:T}$ | 联合积分测度 $dz_1\cdots dz_T$ |

**生成联合分布与变分分布——原文式 (23)、(24)：**

$$
p(x,z_{1:T})
=p(z_T)p_\theta(x\mid z_1)
\prod_{t=2}^T p_\theta(z_{t-1}\mid z_t),
$$

$$
q_\phi(z_{1:T}\mid x)
=q_\phi(z_1\mid x)
\prod_{t=2}^T q_\phi(z_t\mid z_{t-1}).
$$

**层级 ELBO——原文式 (25)–(29)：**

$$
\begin{aligned}
\log p(x)
&\geq\mathbb E_{q_\phi(z_{1:T}\mid x)}
\left[\log\frac{p(x,z_{1:T})}{q_\phi(z_{1:T}\mid x)}\right]\\
&=\mathbb E_{q_\phi(z_{1:T}\mid x)}
\left[
\log\frac{p(z_T)p_\theta(x\mid z_1)\prod_{t=2}^T p_\theta(z_{t-1}\mid z_t)}
{q_\phi(z_1\mid x)\prod_{t=2}^T q_\phi(z_t\mid z_{t-1})}
\right].
\end{aligned}
$$

### D. 扩散模型的正向与反向过程（第 6–7 页，式 30–33）

| 符号 | 含义 |
| --- | --- |
| $x_0$ | 原始、未加噪的数据 |
| $x_t$ | 第 $t$ 步的噪声状态，维度与 $x_0$ 相同 |
| $x_T$ | 终端噪声状态 |
| $x_{1:T},x_{0:T}$ | 分别表示 $(x_1,\ldots,x_T)$ 与 $(x_0,\ldots,x_T)$ |
| $q(x_t\mid x_{t-1})$ | 正向加噪转移核 |
| $p_\theta(x_{t-1}\mid x_t)$ | 学习得到的反向去噪转移核 |
| $\alpha_t$ | 第 $t$ 步的信号保留系数，通常 $0<\alpha_t<1$ |
| $1-\alpha_t$ | 该步注入的高斯噪声方差；常见 DDPM 记号 $\beta_t$ 对应此量，但本附录沿用原文 $\alpha_t$ |

**正向路径分布——原文式 (30)：**

$$
q(x_{1:T}\mid x_0)=\prod_{t=1}^T q(x_t\mid x_{t-1}).
$$

**线性高斯转移——原文式 (31)：**

$$
q(x_t\mid x_{t-1})
=\mathcal N\big(x_t;\sqrt{\alpha_t}x_{t-1},(1-\alpha_t)I\big).
$$

**反向生成联合分布与终端先验——原文式 (32)、(33)：**

$$
p(x_{0:T})=p(x_T)\prod_{t=1}^T p_\theta(x_{t-1}\mid x_t),
\qquad p(x_T)=\mathcal N(x_T;0,I).
$$

> [!note] 两个容易混淆的地方
> - 正向链 $q$ 是指定的扰动机制；反向链 $p_\theta$ 是学习的生成模型，二者并不是同一个联合分布的任意两种写法。
> - $p(x_T)$ 被设为标准高斯，不表示有限 $T$ 时 $q(x_T\mid x_0)$ 自动与它严格相等。通常通过噪声调度使后者近似标准高斯。

### E. 扩散 ELBO 的第一次展开（第 8 页，式 34–45）

**从边缘似然得到路径 ELBO——原文式 (34)–(38)：**

$$
\begin{aligned}
\log p(x_0)
&=\log\int p(x_{0:T})\,dx_{1:T}\\
&\geq\mathbb E_{q(x_{1:T}\mid x_0)}
\left[\log\frac{p(x_{0:T})}{q(x_{1:T}\mid x_0)}\right]\\
&=\mathbb E_{q(x_{1:T}\mid x_0)}
\left[\log\frac{p(x_T)\prod_{t=1}^T p_\theta(x_{t-1}\mid x_t)}
{\prod_{t=1}^Tq(x_t\mid x_{t-1})}\right]
=\mathcal L_{\mathrm{ELBO}}(x_0).
\end{aligned}
$$

原文这一段左端写 $\log p(x)$，本附录统一写成 $\log p(x_0)$。

**重新索引、拆分对数和边缘化——原文式 (39)–(44)：**

$$
\begin{aligned}
\mathcal L_{\mathrm{ELBO}}(x_0)
={}&\mathbb E_{q(x_1\mid x_0)}[\log p_\theta(x_0\mid x_1)]
+\mathbb E_{q(x_{T-1},x_T\mid x_0)}
\left[\log\frac{p(x_T)}{q(x_T\mid x_{T-1})}\right]
+\sum_{t=1}^{T-1}\mathbb E_{q(x_{t-1},x_t,x_{t+1}\mid x_0)}
\left[\log\frac{p_\theta(x_t\mid x_{t+1})}{q(x_t\mid x_{t-1})}\right].
\end{aligned}
$$

**原文式 (45) 所写的“三项 KL 形式”：**

$$
\begin{aligned}
&\mathbb E_{q(x_1\mid x_0)}[\log p_\theta(x_0\mid x_1)]\\
&\quad-\mathbb E_{q(x_{T-1}\mid x_0)}
\left[D_{\mathrm{KL}}\big(q(x_T\mid x_{T-1})\Vert p(x_T)\big)\right]\\
&\quad-\sum_{t=1}^{T-1}\mathbb E_{q(x_{t-1},x_{t+1}\mid x_0)}
\left[D_{\mathrm{KL}}\big(q(x_t\mid x_{t-1})\Vert p_\theta(x_t\mid x_{t+1})\big)\right].
\end{aligned}
$$

> [!warning] 式 (44) → (45) 的条件分布问题
> 上式按原文收录，不能一般地作为 ELBO 的严格恒等式。给定两端 $x_{t-1},x_{t+1}$ 后，内部 $x_t$ 的条件分布通常是 $q(x_t\mid x_{t-1},x_{t+1},x_0)$，而不是 $q(x_t\mid x_{t-1})$，所以最后一项不能按原文方式直接改写成该 KL。
>
> 此外，$q(x_T\mid x_0)$ 接近标准高斯，不足以推出 $q(x_T\mid x_{T-1})$ 也接近标准高斯。后续训练目标应以独立推导的式 (58) 为准。

### F. 标准去噪 ELBO（第 9–10 页，式 46–58）

**Markov 性和 Bayes 变换——原文式 (46)：**

$$
q(x_t\mid x_{t-1})=q(x_t\mid x_{t-1},x_0)
=\frac{q(x_{t-1}\mid x_t,x_0)q(x_t\mid x_0)}{q(x_{t-1}\mid x_0)}.
$$

下述路径展开在 $t\geq2$ 使用此式，将 $t=1$ 的重构项单独保留。

**连乘消项的核心——原文式 (47)–(55) 对应的合并结果：**

$$
q(x_{1:T}\mid x_0)
=q(x_T\mid x_0)\prod_{t=2}^Tq(x_{t-1}\mid x_t,x_0).
$$

该式是同一个正向路径分布在固定 $x_0$ 下的反向因子分解，不等于学习得到的 $p_\theta$。

**ELBO 三项分解——原文式 (56)–(58)：**

$$
\boxed{
\begin{aligned}
\mathcal L_{\mathrm{ELBO}}(x_0)
={}&\underbrace{\mathbb E_{q(x_1\mid x_0)}[\log p_\theta(x_0\mid x_1)]}_{\text{重构项}}\\
&-\underbrace{D_{\mathrm{KL}}\big(q(x_T\mid x_0)\Vert p(x_T)\big)}_{\text{终端先验匹配项}}\\
&-\underbrace{\sum_{t=2}^T\mathbb E_{q(x_t\mid x_0)}
\left[D_{\mathrm{KL}}\big(q(x_{t-1}\mid x_t,x_0)\Vert p_\theta(x_{t-1}\mid x_t)\big)\right]}_{\text{去噪匹配项}}.
\end{aligned}
}
$$

完整训练还需对数据 $x_0$ 取期望。固定噪声调度时，先验匹配项不依赖 $\theta$；若调度也参与学习，则需要重新检查各项对调度参数的依赖。

### G. 任意时刻的正向扰动核（第 10–11 页，式 59–70）

| 符号 | 含义 |
| --- | --- |
| $\epsilon_t^*$ | 正向逐步加噪所使用的独立标准高斯噪声；原文用星号区分原始噪声与合并后的噪声 |
| $\epsilon_0$ | 给定 $t$ 时，把此前噪声合并、标准化后得到的高斯噪声；不是干净样本 $x_0$ |
| $\bar\alpha_t$ | 累积信号保留系数 $\prod_{i=1}^t\alpha_i$；约定 $\bar\alpha_0=1$ |
| $\overset{d}{=}$ | 等分布；用于澄清原文合并高斯噪声时的等号 |

**单步重参数化——原文式 (59)、(60)：**

$$
x_t=\sqrt{\alpha_t}x_{t-1}+\sqrt{1-\alpha_t}\,\epsilon_{t-1}^*,
\qquad\epsilon_{t-1}^*\sim\mathcal N(0,I),
$$

$$
x_{t-1}=\sqrt{\alpha_{t-1}}x_{t-2}
+\sqrt{1-\alpha_{t-1}}\,\epsilon_{t-2}^*.
$$

这里把原文式 (59)、(60) 中复用的 $\epsilon$ 加上索引，强调不同步骤使用独立噪声。

**递归展开与独立高斯合并——原文式 (61)–(68)：**

$$
\begin{aligned}
x_t
&=\sqrt{\alpha_t\alpha_{t-1}}x_{t-2}
+\sqrt{\alpha_t(1-\alpha_{t-1})}\,\epsilon_{t-2}^*
+\sqrt{1-\alpha_t}\,\epsilon_{t-1}^*\\
&\overset{d}{=}\sqrt{\alpha_t\alpha_{t-1}}x_{t-2}
+\sqrt{1-\alpha_t\alpha_{t-1}}\,\epsilon_{t-2}\\
&\overset{d}{=}\sqrt{\prod_{i=1}^t\alpha_i}\,x_0
+\sqrt{1-\prod_{i=1}^t\alpha_i}\,\epsilon_0.
\end{aligned}
$$

**直接采样与闭式条件分布——原文式 (69)、(70)：**

$$
\boxed{x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\,\epsilon_0,
\qquad\epsilon_0\sim\mathcal N(0,I),}
$$

$$
\boxed{
q(x_t\mid x_0)=\mathcal N\big(x_t;\sqrt{\bar\alpha_t}x_0,(1-\bar\alpha_t)I\big).
}
$$

该式给出单个时刻的正确条件边缘分布。若在所有时刻复用同一个 $\epsilon_0$，所得整条轨迹一般不再具有原始 Markov 链的联合分布。

### H. 给定原图的反向后验（第 12 页，式 71–85）

| 符号 | 含义 |
| --- | --- |
| $q(x_{t-1}\mid x_t,x_0)$ | 已知噪声图像和原始图像时，可以解析求出的反向条件分布 |
| $\mu_q(x_t,x_0)$ | 上述高斯后验的均值；时间依赖通过系数隐含 |
| $\Sigma_q(t)=\sigma_q^2(t)I$ | 上述高斯后验的协方差 |
| $C(x_t,x_0)$ | 配平方时与积分变量 $x_{t-1}$ 无关的项，可吸收入归一化系数 |

**Bayes 展开——原文式 (71)、(72)：**

$$
q(x_{t-1}\mid x_t,x_0)
=\frac{q(x_t\mid x_{t-1},x_0)q(x_{t-1}\mid x_0)}{q(x_t\mid x_0)}
$$

$$
=\frac{
\mathcal N(x_t;\sqrt{\alpha_t}x_{t-1},(1-\alpha_t)I)
\mathcal N(x_{t-1};\sqrt{\bar\alpha_{t-1}}x_0,(1-\bar\alpha_{t-1})I)}
{\mathcal N(x_t;\sqrt{\bar\alpha_t}x_0,(1-\bar\alpha_t)I)}.
$$

**二次型与配平方——原文式 (73)–(83) 的关键形式：**

$$
q(x_{t-1}\mid x_t,x_0)
\propto\exp\left\{-\frac12\left[
\frac{\Vert x_t-\sqrt{\alpha_t}x_{t-1}\Vert _2^2}{1-\alpha_t}
+\frac{\Vert x_{t-1}-\sqrt{\bar\alpha_{t-1}}x_0\Vert _2^2}{1-\bar\alpha_{t-1}}
\right]\right\}.
$$

为压缩配方步骤，补充标量精度系数 $A_t$ 与向量 $b_t$（不是原文记号）：

$$
A_t=\frac{\alpha_t}{1-\alpha_t}+\frac1{1-\bar\alpha_{t-1}}
=\frac{1-\bar\alpha_t}{(1-\alpha_t)(1-\bar\alpha_{t-1})},
$$

$$
b_t=\frac{\sqrt{\alpha_t}x_t}{1-\alpha_t}
+\frac{\sqrt{\bar\alpha_{t-1}}x_0}{1-\bar\alpha_{t-1}}.
$$

于是指数的二次型为 $A_t\Vert x_{t-1}\Vert _2^2-2b_t^\top x_{t-1}$ 加常数，故 $\mu_q=A_t^{-1}b_t$、$\Sigma_q=A_t^{-1}I$。

**后验均值与协方差——原文式 (84)、(85)：**

$$
q(x_{t-1}\mid x_t,x_0)
=\mathcal N\big(x_{t-1};\mu_q(x_t,x_0),\sigma_q^2(t)I\big),
$$

$$
\boxed{
\mu_q(x_t,x_0)
=\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})x_t
+\sqrt{\bar\alpha_{t-1}}(1-\alpha_t)x_0}{1-\bar\alpha_t},
}
$$

$$
\boxed{\sigma_q^2(t)=\frac{(1-\alpha_t)(1-\bar\alpha_{t-1})}{1-\bar\alpha_t}.}
$$

上述非退化高斯密度与 KL 推导针对 $t\geq2$；$t=1$ 时给定 $x_0$ 的后验退化，标准 ELBO 中应单独使用重构项。

### I. 高斯 KL 与原图预测（第 13 页，式 86–100）

| 符号 | 含义 |
| --- | --- |
| $d$ | 高斯随机向量的维度 |
| $\mu_x,\Sigma_x;\mu_y,\Sigma_y$ | 原文式 (86) 中两个高斯分布的均值、协方差；下标只区分分布 |
| $\det\Sigma$ | 协方差矩阵行列式，原文写作 $\lvert\Sigma\rvert$ |
| $\operatorname{tr}(M)$ | 矩阵的迹 |
| $v^\top$ | 向量转置 |
| $\Vert v\Vert _2^2$ | 欧氏范数平方，即 $v^\top v$ |
| $\mu_\theta(x_t,t)$ | 学习的反向高斯均值 |
| $\hat x_\theta(x_t,t)$ | 从噪声状态和时间步预测原始数据的网络输出 |
| $\mathcal U\{2,\ldots,T\}$ | 在整数时间步 $2,\ldots,T$ 上的均匀分布；原文简写为 $\mathcal U\{2,T\}$ |

**多元高斯 KL——原文式 (86)：**

$$
\begin{aligned}
&D_{\mathrm{KL}}\big(\mathcal N(\mu_x,\Sigma_x)\Vert \mathcal N(\mu_y,\Sigma_y)\big)\\
&\quad=\frac12\left[
\log\frac{\det\Sigma_y}{\det\Sigma_x}-d
+\operatorname{tr}(\Sigma_y^{-1}\Sigma_x)
+(\mu_y-\mu_x)^\top\Sigma_y^{-1}(\mu_y-\mu_x)
\right].
\end{aligned}
$$

这里两者是同一维空间上的分布，并假设协方差正定。

**采用与条件后验相同的协方差——第 12 页末的模型选择：**

$$
p_\theta(x_{t-1}\mid x_t)
=\mathcal N\big(x_{t-1};\mu_\theta(x_t,t),\sigma_q^2(t)I\big).
$$

**KL 化为均值平方误差——原文式 (87)–(92)：**

$$
\begin{aligned}
&D_{\mathrm{KL}}\big(q(x_{t-1}\mid x_t,x_0)\Vert p_\theta(x_{t-1}\mid x_t)\big)\\
&\quad=\frac12(\mu_\theta-\mu_q)^\top\Sigma_q(t)^{-1}(\mu_\theta-\mu_q)\\
&\quad=\frac1{2\sigma_q^2(t)}\Vert \mu_\theta(x_t,t)-\mu_q(x_t,x_0)\Vert _2^2.
\end{aligned}
$$

因此，对 $\theta$ 最小化此 KL 就等价于最小化上述加权误差。若改变反向协方差的建模方式，不能不加检查地照搬这一化简。

**真实均值与原图预测参数化——原文式 (93)、(94)：**

$$
\mu_q(x_t,x_0)
=\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})x_t
+\sqrt{\bar\alpha_{t-1}}(1-\alpha_t)x_0}{1-\bar\alpha_t},
$$

$$
\boxed{
\mu_\theta(x_t,t)
=\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})x_t
+\sqrt{\bar\alpha_{t-1}}(1-\alpha_t)\hat x_\theta(x_t,t)}{1-\bar\alpha_t}.
}
$$

**预测 $x_0$ 的目标——原文式 (95)–(99)：**

$$
\boxed{
\arg\min_\theta
\frac{\bar\alpha_{t-1}(1-\alpha_t)^2}
{2\sigma_q^2(t)(1-\bar\alpha_t)^2}
\Vert \hat x_\theta(x_t,t)-x_0\Vert _2^2.
}
$$

**均匀抽样时间步的训练目标——原文式 (100)：**

$$
\arg\min_\theta\;
\mathbb E_{t\sim\mathcal U\{2,\ldots,T\}}
\mathbb E_{q(x_t\mid x_0)}
\left[D_{\mathrm{KL}}\big(q(x_{t-1}\mid x_t,x_0)\Vert p_\theta(x_{t-1}\mid x_t)\big)\right].
$$

论文此处固定 $x_0$ 展示目标；训练时还要对数据采样。求和与均匀期望满足 $\sum_{t=2}^T a_t=(T-1)\mathbb E_t[a_t]$：只优化该项时可忽略正的常数倍，但计算完整 ELBO 数值或与其他项合并时要保留相对比例。

### J. SNR 与可学习噪声调度（第 14 页，式 101–114）

| 符号 | 含义 |
| --- | --- |
| $\hat\alpha_\eta(t)$ | 原文提出的、直接预测 $\alpha_t$ 的候选网络 |
| $\eta$ | 噪声调度网络参数 |
| $\operatorname{SNR}(t)$ | 本文采用的噪声水平指标，定义为 $\bar\alpha_t/(1-\bar\alpha_t)$ |
| $\omega_\eta(t)$ | 随时间单调增加的网络函数，等于所参数化 SNR 的负对数 |
| $\operatorname{sigmoid}(u)$ | $1/(1+e^{-u})$ |

**损失系数的化简——原文式 (101)–(108)：**

$$
\begin{aligned}
\frac{\bar\alpha_{t-1}(1-\alpha_t)^2}
{2\sigma_q^2(t)(1-\bar\alpha_t)^2}
&=\frac{\bar\alpha_{t-1}(1-\alpha_t)}
{2(1-\bar\alpha_{t-1})(1-\bar\alpha_t)}\\
&=\frac12\left(
\frac{\bar\alpha_{t-1}}{1-\bar\alpha_{t-1}}
-\frac{\bar\alpha_t}{1-\bar\alpha_t}\right).
\end{aligned}
$$

**SNR 定义与加权目标——原文式 (109)、(110)：**

$$
\boxed{\operatorname{SNR}(t)=\frac{\bar\alpha_t}{1-\bar\alpha_t},}
$$

$$
\boxed{
\frac12\big(\operatorname{SNR}(t-1)-\operatorname{SNR}(t)\big)
\Vert \hat x_\theta(x_t,t)-x_0\Vert _2^2.
}
$$

该 SNR 是信号／噪声系数平方的比值；若要解释成实际数据功率之比，还需要考虑数据的归一化与方差，不能把它直接当作任意样本的实际功率比。

**单调参数化——原文式 (111)、(112)：**

$$
\operatorname{SNR}(t)=\exp[-\omega_\eta(t)],
\qquad
\frac{\bar\alpha_t}{1-\bar\alpha_t}=\exp[-\omega_\eta(t)].
$$

**由 SNR 恢复累积噪声参数——原文式 (113)、(114)：**

$$
\boxed{
\bar\alpha_t=\operatorname{sigmoid}[-\omega_\eta(t)],
\qquad
1-\bar\alpha_t=\operatorname{sigmoid}[\omega_\eta(t)].
}
$$

补充恒等式：$\alpha_t=\bar\alpha_t/\bar\alpha_{t-1}$。学习 $\eta$ 时，损失系数与用于构造 $x_t$ 的加噪过程都依赖 $\eta$；端点未固定时，完整 ELBO 的其他项也可能依赖 $\eta$。

### K. 噪声预测参数化（第 15 页，式 115–130）

新增符号 $\hat\epsilon_\theta(x_t,t)$ 表示预测合成噪声 $\epsilon_0$ 的网络。

**由加噪等式解出原始数据——原文式 (115)：**

$$
x_0=\frac{x_t-\sqrt{1-\bar\alpha_t}\,\epsilon_0}{\sqrt{\bar\alpha_t}}.
$$

**代入真实后验均值——原文式 (116)–(124)：**

$$
\boxed{
\mu_q(x_t,x_0)
=\frac1{\sqrt{\alpha_t}}
\left(x_t-\frac{1-\alpha_t}{\sqrt{1-\bar\alpha_t}}\epsilon_0\right).
}
$$

这里的 $\epsilon_0$ 与实际训练样本 $(x_0,x_t)$ 对应；在该联合构造下上式是代数恒等式。

**学习的反向均值——原文式 (125)：**

$$
\boxed{
\mu_\theta(x_t,t)
=\frac1{\sqrt{\alpha_t}}
\left(x_t-\frac{1-\alpha_t}{\sqrt{1-\bar\alpha_t}}\hat\epsilon_\theta(x_t,t)\right).
}
$$

**预测噪声的加权目标——原文式 (126)–(130)：**

$$
\boxed{
\arg\min_\theta
\frac{(1-\alpha_t)^2}
{2\sigma_q^2(t)\alpha_t(1-\bar\alpha_t)}
\Vert \epsilon_0-\hat\epsilon_\theta(x_t,t)\Vert _2^2.
}
$$

与式 (99) 的对应依赖于网络输出的参数变换及损失权重。把所有时间权重直接删掉会得到另一种训练目标，不能仍声称与原始 ELBO 严格相等。

### L. Tweedie 公式与 score 参数化（第 16–17 页，式 131–151）

#### L.1 新增符号与分布区别

| 符号 | 含义 |
| --- | --- |
| $\nabla_x$ | 对数据坐标 $x$ 求梯度，不是对网络参数求梯度 |
| $\nabla\log p(x_t)$ | 原文对加噪边缘分布 score 的简写，梯度变量是 $x_t$ |
| $s_\theta(x_t,t)$ | 预测时间相关 score 的神经网络 |
| $\mu_z,\Sigma_z$ | Tweedie 公式中的潜在高斯均值与已知噪声协方差 |
| $\mu_{x_t}$ | 原文 Tweedie 段中的潜在均值 $\sqrt{\bar\alpha_t}x_0$，不是反向均值 $\mu_q$ |
| $p_{\mathrm{data}}(x_0)$ | 本附录明确引入的原始数据分布 |
| $q_t(x_t)$ | 本附录对真实加噪边缘分布的简记，用于避免与模型分布混淆；对应此段原文的 $p(x_t)$ |

补充边缘分布定义：

$$
q_t(x_t)=\int p_{\mathrm{data}}(x_0)q(x_t\mid x_0)\,dx_0.
$$

#### L.2 Tweedie 与后验均值

**高斯 Tweedie 公式——第 16 页未编号：**

若观测 $z=\mu_z+\xi$，其中 $\xi\sim\mathcal N(0,\Sigma_z)$ 独立于随机均值 $\mu_z$，在适当正则条件下有

$$
\boxed{\mathbb E[\mu_z\mid z]=z+\Sigma_z\nabla_z\log p(z).}
$$

这里 $p(z)$ 是把未知均值边缘化后的观测密度。

**用于扩散扰动核——原文式 (131)：**

$$
\mathbb E[\mu_{x_t}\mid x_t]
=x_t+(1-\bar\alpha_t)\nabla_{x_t}\log q_t(x_t).
$$

**原文式 (132)、(133) 的严格写法：**

$$
\boxed{
\sqrt{\bar\alpha_t}\,\mathbb E[x_0\mid x_t]
=x_t+(1-\bar\alpha_t)\nabla_{x_t}\log q_t(x_t),
}
$$

$$
\boxed{
\mathbb E[x_0\mid x_t]
=\frac{x_t+(1-\bar\alpha_t)\nabla_{x_t}\log q_t(x_t)}{\sqrt{\bar\alpha_t}}.
}
$$

> [!warning] 原文在式 (132)、(133) 中省略了条件期望
> 原文左侧直接写 $\sqrt{\bar\alpha_t}x_0$ 和 $x_0$。对于一般数据分布，严格成立的是上述**后验条件均值**，不是任意一对训练样本中的原始 $x_0$。因为同一 $x_t$ 可能对应多个原始样本。

**代入反向均值后的严格结果——对应原文式 (134)–(142)：**

$$
\boxed{
\begin{aligned}
\mathbb E_{q(x_0\mid x_t)}[\mu_q(x_t,x_0)]
&=\mathbb E_q[x_{t-1}\mid x_t]\\
&=\frac1{\sqrt{\alpha_t}}
\left[x_t+(1-\alpha_t)\nabla_{x_t}\log q_t(x_t)\right].
\end{aligned}
}
$$

这是对 $x_0$ 边缘化后的真实反向条件均值，不是给定某个 $x_0$ 的 $\mu_q(x_t,x_0)$。真实反向分布 $q(x_{t-1}\mid x_t)$ 一般也不必是单个高斯。

#### L.3 score 网络与对应损失

**score 参数化的反向均值——原文式 (143)：**

$$
\boxed{
\mu_\theta(x_t,t)
=\frac1{\sqrt{\alpha_t}}\left[x_t+(1-\alpha_t)s_\theta(x_t,t)\right].
}
$$

**原文式 (144)–(148) 所得到的 score 匹配形式：**

$$
\arg\min_\theta
\frac{(1-\alpha_t)^2}{2\sigma_q^2(t)\alpha_t}
\left\Vert s_\theta(x_t,t)-\nabla_{x_t}\log q_t(x_t)\right\Vert _2^2.
$$

严格解释时应对 $x_t\sim q_t$ 取期望。它与原来的去噪 KL 目标是在对训练样本和噪声取期望后，相差与 $\theta$ 无关的项，而不是对每个 $(x_0,x_t)$ 都逐点相等；此处先固定噪声调度。

#### L.4 score 与噪声的联系

**原文式 (149)–(151) 最后写为：**

$$
\nabla\log p(x_t)=-\frac{\epsilon_0}{\sqrt{1-\bar\alpha_t}}.
$$

**应区分下列两个严格关系：**

给定原始数据的条件 score：

$$
\boxed{
\nabla_{x_t}\log q(x_t\mid x_0)
=-\frac{x_t-\sqrt{\bar\alpha_t}x_0}{1-\bar\alpha_t}
=-\frac{\epsilon_0}{\sqrt{1-\bar\alpha_t}}.
}
$$

边缘分布的 score：

$$
\boxed{
\nabla_{x_t}\log q_t(x_t)
=\mathbb E[\nabla_{x_t}\log q(x_t\mid x_0)\mid x_t]
=-\frac{\mathbb E[\epsilon_0\mid x_t]}{\sqrt{1-\bar\alpha_t}}.
}
$$

**为何可以用条件 score 标签学习边缘 score——补充恒等式：**

令 $g(x_t,x_0)=\nabla_{x_t}\log q(x_t\mid x_0)$，则

$$
\begin{aligned}
\mathbb E\Vert s_\theta(x_t,t)-g(x_t,x_0)\Vert _2^2
={}&\mathbb E\Vert s_\theta(x_t,t)-\mathbb E[g\mid x_t]\Vert _2^2\\
&+\mathbb E\Vert g-\mathbb E[g\mid x_t]\Vert _2^2.
\end{aligned}
$$

第二项不依赖 $\theta$，第一项的目标正是边缘 score。这是去噪 score matching 与边缘 score matching 的严格连接。

**三种网络输出的统一转换——由原文式 (94)、(125)、(143) 汇总：**

$$
\boxed{
\hat x_\theta(x_t,t)
=\frac{x_t-\sqrt{1-\bar\alpha_t}\hat\epsilon_\theta(x_t,t)}{\sqrt{\bar\alpha_t}},
\qquad
s_\theta(x_t,t)=-\frac{\hat\epsilon_\theta(x_t,t)}{\sqrt{1-\bar\alpha_t}}.
}
$$

这些式子定义可互相转换的参数化；不是说任意三个独立训练的网络自动严格满足该关系。理想平方误差最优解分别是 $\mathbb E[x_0\mid x_t]$、$\mathbb E[\epsilon_0\mid x_t]$ 与 $\nabla\log q_t(x_t)$。

### M. 能量模型与 score matching（第 18 页，式 152–157）

| 符号 | 含义 |
| --- | --- |
| $f_\theta(x)$ | 标量能量函数；低能量对应高的未归一化密度 |
| $Z_\theta$ | 配分函数／归一化常数，依赖模型参数但不依赖数据坐标 $x$ |
| $s_\theta(x)$ | 不含噪声尺度输入时的 score 网络 |
| $\nabla_x\log p(x)$ | 数据空间中的对数密度梯度，是向量场 |

**能量模型——原文式 (152) 及其后未编号的归一化定义：**

$$
\boxed{
p_\theta(x)=\frac1{Z_\theta}e^{-f_\theta(x)},
\qquad Z_\theta=\int e^{-f_\theta(x)}\,dx.
}
$$

要求 $0<Z_\theta<\infty$，才能得到归一化概率密度。

**对 $x$ 求梯度消去配分函数——原文式 (153)–(156)：**

$$
\begin{aligned}
\nabla_x\log p_\theta(x)
&=\nabla_x[-\log Z_\theta-f_\theta(x)]\\
&=-\nabla_xf_\theta(x)\approx s_\theta(x).
\end{aligned}
$$

由于求导变量是 $x$，$\nabla_x\log Z_\theta=0$。对 $\theta$ 求导时不能使用同样的结论。

**Fisher divergence 形式的 score 训练目标——原文式 (157)：**

$$
\mathbb E_{x\sim p(x)}
\left[\Vert s_\theta(x)-\nabla_x\log p(x)\Vert _2^2\right].
$$

此处 $p(x)$ 是要学习的目标分布，不能与前一个能量模型 $p_\theta(x)$ 混淆。真实 score 一般不可直接获得，需要利用 score matching 等可计算等价目标。

### N. Langevin dynamics 与多噪声尺度（第 19–20 页，式 158–161）

| 符号 | 含义 |
| --- | --- |
| $i,K$ | Langevin 迭代索引与迭代范围参数，不是扩散噪声层级 $t,T$ |
| $c$ | Langevin 步长，$c>0$ |
| $\epsilon$ | 每次 Langevin 更新中新采样的标准高斯噪声 |
| $c_1,c_2$ | 混合分布权重，与步长 $c$ 无关；非负且和为 $1$ |
| $p_1,p_2$ | 混合分布的分量密度 |
| $\sigma_t$ | 多尺度加性高斯扰动的标准差，不是前文反向后验标准差 $\sigma_q(t)$ |
| $p_{\sigma_t}(x_t)$ | 在原始数据上叠加标准差 $\sigma_t$ 的高斯噪声后得到的边缘密度 |
| $\lambda(t)$ | 各噪声尺度的正损失权重 |

**Langevin 更新——原文式 (158)：**

$$
\boxed{
x_{i+1}\leftarrow x_i+c\nabla_x\log p(x_i)+\sqrt{2c}\,\epsilon_i,
\qquad\epsilon_i\overset{\mathrm{iid}}\sim\mathcal N(0,I).
}
$$

原文索引写 $i=0,1,\ldots,K$；此处给噪声加 $i$ 下标以突出各次更新使用新噪声。这里的初始 $x_0$ 是采样初始状态，不是前文正向扩散中的干净数据。

随机噪声项使该过程用于分布采样，而不是单纯沿梯度寻优。有限步长离散化一般具有偏差；精确采样还涉及收敛和步长条件。

**两分量混合——原文式 (159)：**

$$
p(x)=c_1p_1(x)+c_2p_2(x),
\qquad c_1,c_2\geq0,\quad c_1+c_2=1.
$$

原文用分离支持的情形解释混合困难。若两分量支持重叠，不能直接声称 score 中的混合权重消失。补充一般关系：

$$
\nabla_x\log p(x)
=\sum_{j=1}^2\frac{c_jp_j(x)}{p(x)}\nabla_x\log p_j(x),
$$

在各项有定义处成立，权重仍通过后验混合责任度影响 score。

**加性高斯扰动后的边缘密度——原文式 (160)：**

$$
\boxed{
p_{\sigma_t}(x_t)=\int p(x)\mathcal N(x_t;x,\sigma_t^2I)\,dx.
}
$$

其条件采样形式是 $x_t=x+\sigma_t\epsilon$。它与前文的 $x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon$ 使用不同的扰动参数化，不能直接把 $\sigma_t^2$ 等同于 $1-\bar\alpha_t$ 而忽略信号缩放。

**多噪声尺度 score matching——原文式 (161)：**

$$
\boxed{
\arg\min_\theta\sum_{t=1}^T\lambda(t)
\mathbb E_{x_t\sim p_{\sigma_t}}
\left[\Vert s_\theta(x_t,t)-\nabla_{x_t}\log p_{\sigma_t}(x_t)\Vert _2^2\right].
}
$$

原文网络输入写 $s_\theta(x,t)$，本附录统一为当前噪声样本 $x_t$。退火 Langevin 按 $t=T,T-1,\ldots,1$ 逐渐降低噪声尺度，在每一尺度内执行 Langevin 更新。

> [!note] 原文关于连续时间的范围
> 第 20 页以 $T\to\infty$ 引出随机微分方程（SDE）观点，但没有给出具体正向 SDE、反向 SDE 或 probability-flow ODE 方程。因此本附录不把这些扩展公式标成原文公式。

### O. 条件扩散模型（第 20 页，式 162）

| 符号 | 含义 |
| --- | --- |
| $y$ | 条件信息，例如类别、文本编码或低分辨率图像；与式 (86) 的高斯下标 $y$ 无关 |
| $p_\theta(x_{t-1}\mid x_t,y)$ | 条件反向去噪转移 |
| $p(x_t\mid y)$ | 给定条件时的加噪数据边缘分布 |
| $p(y\mid x_t)$ | 噪声输入下的条件预测模型；类别情形为噪声分类器，时间依赖通常隐含 |

**条件生成联合分布——原文式 (162)：**

$$
\boxed{
p(x_{0:T}\mid y)=p(x_T)\prod_{t=1}^T p_\theta(x_{t-1}\mid x_t,y).
}
$$

此处按原文使用与条件 $y$ 无关的标准高斯终端先验。三种网络均可加入条件输入：

$$
\hat x_\theta(x_t,t,y),
\qquad\hat\epsilon_\theta(x_t,t,y),
\qquad s_\theta(x_t,t,y).
$$

前两种分别用 $x_0$、$\epsilon_0$ 作训练标签；理想平方误差解为条件均值，score 网络对应 $\nabla_{x_t}\log p(x_t\mid y)$。

### P. Classifier Guidance（第 21 页，式 163–166）

新增符号 $\gamma$ 为引导强度；$s_{\mathrm{guided}}$ 是本附录用于区分引导后向量场与原始条件 score 的记号。

**Bayes 分解条件 score——原文式 (163)–(165)：**

$$
\begin{aligned}
\nabla_{x_t}\log p(x_t\mid y)
&=\nabla_{x_t}\log\frac{p(x_t)p(y\mid x_t)}{p(y)}\\
&=\nabla_{x_t}\log p(x_t)+\nabla_{x_t}\log p(y\mid x_t)
-\nabla_{x_t}\log p(y)\\
&=\underbrace{\nabla_{x_t}\log p(x_t)}_{\text{无条件 score}}
+\underbrace{\nabla_{x_t}\log p(y\mid x_t)}_{\text{分类器对噪声输入的梯度}}.
\end{aligned}
$$

因为 $y$ 固定且 $p(y)$ 不依赖 $x_t$，最后一个梯度为零。

**带强度的分类器引导——原文式 (166)，左端记号严格化：**

$$
\boxed{
s_{\mathrm{guided}}(x_t,t,y)
=\nabla_{x_t}\log p(x_t)
+\gamma\nabla_{x_t}\log p(y\mid x_t).
}
$$

> [!warning] 引导后的 score 不应继续等同于原始条件 score
> 原文式 (166) 左端仍写 $\nabla\log p(x_t\mid y)$。只有 $\gamma=1$ 时，右侧才一般地等于原始条件 score；$\gamma\neq1$ 时得到的是人为调整后的引导向量场。

在理想精确 score、且归一化存在的情况下，对固定 $t$，该向量场是下列密度的 score（补充）：

$$
\widetilde p_{t,\gamma}(x_t\mid y)
\propto p(x_t)p(y\mid x_t)^\gamma.
$$

这是每个噪声时刻的关系，不自动保证整个有限步引导采样器的最终输出服从同样形式的某个简单幂分布。

### Q. Classifier-Free Guidance（第 21–22 页，式 167–170）

**用两个 score 代替分类器梯度——原文式 (167)：**

$$
\nabla_{x_t}\log p(y\mid x_t)
=\nabla_{x_t}\log p(x_t\mid y)-\nabla_{x_t}\log p(x_t).
$$

**代入、展开、合并——原文式 (168)–(170)，左端记号严格化：**

$$
\begin{aligned}
s_{\mathrm{guided}}
&=\nabla\log p(x_t)
+\gamma\big[\nabla\log p(x_t\mid y)-\nabla\log p(x_t)\big]\\
&=\nabla\log p(x_t)+\gamma\nabla\log p(x_t\mid y)
-\gamma\nabla\log p(x_t)\\
&=\boxed{\gamma\nabla\log p(x_t\mid y)
+(1-\gamma)\nabla\log p(x_t)}.
\end{aligned}
$$

其中所有 $\nabla$ 都是 $\nabla_{x_t}$。

| $\gamma$ | 引导结果 |
| --- | --- |
| $0$ | 纯无条件 score |
| $1$ | 普通条件 score |
| $>1$ | 沿“条件 score 减无条件 score”的方向外推，强化条件 |

**单网络实现的记号化表达——依据第 22 页文字补充，原文未编号：**

$$
s_{\mathrm{CFG}}(x_t,t,y)
=\gamma s_\theta(x_t,t,y)
+(1-\gamma)s_\theta(x_t,t,\varnothing).
$$

$\varnothing$ 表示用于无条件分支的空条件表示。训练时随机丢弃条件，使同一个网络同时学习条件与无条件预测；采样时组合两种输出。$\gamma$ 是采样引导的强度，不是必须为每个强度分别训练一个模型。

利用 score 与预测噪声的线性关系，还可写成（补充）：

$$
\hat\epsilon_{\mathrm{CFG}}
=\gamma\hat\epsilon_\theta(x_t,t,y)
+(1-\gamma)\hat\epsilon_\theta(x_t,t,\varnothing).
$$

有些文献用 $(1+w)s_{\mathrm{cond}}-ws_{\mathrm{uncond}}$，其参数换算为 $\gamma=1+w$，不能把两套记号的数值直接混用。

### R. 三种去噪参数化速查（按首次出现顺序汇总）

令各步目标写成“权重 × 平方误差”；下列均对应采用 $\Sigma_q(t)=\sigma_q^2(t)I$ 的设置，且 $t\geq2$。

| 参数化 | 网络输出 | 权重 | 训练目标或对应的期望目标 | 原文定位 |
| --- | --- | --- | --- | --- |
| 原图预测 | $\hat x_\theta(x_t,t)$ | $\dfrac{\bar\alpha_{t-1}(1-\alpha_t)^2}{2\sigma_q^2(t)(1-\bar\alpha_t)^2}$ | $\Vert \hat x_\theta-x_0\Vert _2^2$ | 式 (94)、(99) |
| 噪声预测 | $\hat\epsilon_\theta(x_t,t)$ | $\dfrac{(1-\alpha_t)^2}{2\sigma_q^2(t)\alpha_t(1-\bar\alpha_t)}$ | $\Vert \hat\epsilon_\theta-\epsilon_0\Vert _2^2$ | 式 (125)、(130) |
| score 预测 | $s_\theta(x_t,t)$ | $\dfrac{(1-\alpha_t)^2}{2\sigma_q^2(t)\alpha_t}$ | 边缘 score 误差的期望；可用条件 score 标签实现等价优化 | 式 (143)、(148)，严格条件见 L 节 |

三种参数化共同服务于反向均值 $\mu_\theta$ 的学习。训练时对 $x_0$、$t$ 和噪声抽样；生成时只给网络当前 $x_t$、时间 $t$ 及可选条件 $y$，不能把未知原图 $x_0$ 作为网络输入。

### S. 原文公式范围索引

| 原文范围 | 主题 | 本附录 |
| --- | --- | --- |
| (1)–(16) | 边缘似然、ELBO、后验 KL 分解 | A |
| (17)–(22) | VAE、先验匹配、Monte Carlo | B |
| (23)–(29) | Markovian HVAE | C |
| (30)–(33) | 扩散正向／反向路径分布 | D |
| (34)–(45) | 第一次 ELBO 展开及其条件分布问题 | E |
| (46)–(58) | 标准去噪 ELBO | F |
| (59)–(70) | 高斯合并与直接加噪 | G |
| (71)–(85) | 反向条件后验与配平方 | H |
| (86)–(100) | 高斯 KL、原图预测、时间抽样 | I |
| (101)–(114) | SNR 与调度学习 | J |
| (115)–(130) | 噪声预测 | K |
| (131)–(151) | Tweedie、score、噪声关系 | L |
| (152)–(157) | 能量模型与 score matching | M |
| (158)–(161) | Langevin、混合分布、多噪声尺度 | N |
| (162) | 条件扩散 | O |
| (163)–(166) | Classifier Guidance | P |
| (167)–(170) | Classifier-Free Guidance | Q |

> [!info] 来源与注释范围
> 来源：Calvin Luo, *Understanding Diffusion Models: A Unified Perspective*, August 26, 2022，正文第 1–22 页。原文路径：`D:\Paper-Reading\Diffusion\Luo - 2022 - Understanding Diffusion Models A Unified Perspective.pdf`。
>
> 本附录中的条件期望补全、式 (44)→(45) 的问题说明、Monte Carlo 归一化修正、条件 score 与边缘 score 区分、混合分布与引导记号的澄清，是数学核对注释，不应视为作者原文已经明确陈述的内容。
