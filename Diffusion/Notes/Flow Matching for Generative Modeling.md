---
title: "Flow Matching for Generative Modeling"
citekey: "lipmanFlowMatchingGenerative2023"
zotero: "zotero://select/library/items/683SQ8NX"
doi: "10.48550/arXiv.2210.02747"
year: 2023
journal: "arXiv preprint（本地版本：2210.02747v2）"
code: ""
institution: "Meta AI (FAIR); Weizmann Institute of Science"
state: "AI精读草稿，待人工复核"
---

# Summary

#### 研究背景

连续归一化流（Continuous Normalizing Flow，CNF）用常微分方程（ODE）将简单噪声分布逐步变成数据分布，既能采样，也能计算连续密度。它的表达方式很一般，但传统最大似然训练需要在训练过程中反复求解 ODE，计算昂贵。扩散模型通过去噪/得分匹配避开了这一训练瓶颈，却通常先规定一个扩散随机过程，再由它导出概率路径和采样动力学。

本文的问题意识是：**高效训练不应只属于扩散过程所定义的路径。** 如果直接设计“噪声如何逐渐变成数据”的概率分布路径，再监督生成该路径的速度场，能否保留 CNF 的一般性，同时获得无需训练期 ODE 模拟的可扩展算法？（§1–2，PDF pp.1–2）

#### 研究问题

如何在只拥有数据样本、无法计算真实数据密度的条件下，以可直接采样的监督信号训练一个从噪声到数据的连续速度场？具体有三个困难：边缘概率路径及其速度不可直接计算；单样本条件速度与整体生成速度并不相同；路径的选择同时影响回归难度、数值求解成本和生成质量。

#### 核心思路

1. 先定义目标概率路径和生成它的速度场，把 CNF 训练写成速度回归，即 Flow Matching（FM）。
2. 对每个真实样本构造可解析的条件路径，通过混合得到边缘路径；边缘速度是条件速度在当前状态下的后验加权平均。
3. 用 Conditional Flow Matching（CFM）直接回归单样本条件速度。定理保证它与不可计算的 FM 目标只差与模型参数无关的常数，因此期望梯度相同。
4. 对高斯条件路径，用均值和标准差的导数直接构造速度；扩散路径只是这一框架的特例。选择均值、标准差随时间线性变化，则得到条件最优传输（OT）路径。
5. 训练仅需要采样时间、数据和噪声并计算一次回归损失；生成时仍需对学到的边缘速度场求解 ODE，密度评估还需要散度或其迹估计。

**总结概括：** 本文的核心是把“难以获得的整体速度监督”转换为“解析可得的条件速度监督”，再用梯度等价保证这种转换的正确性。条件 OT 是框架内一个兼具简单目标和较好实验表现的路径选择；它不是对噪声分布与完整数据分布之间全局最优传输的求解。

> **来源与版本。** 本笔记精读 Zotero 条目 `683SQ8NX` 的附件 `VND6EWTX`：arXiv:2210.02747v2，2023-02-08，28 页；以完整索引全文为主，逐页核对方法公式、附录、结果表与所选原图。下文页码均指此 PDF 物理页，与印刷页码一致。Zotero 中未发现该条目的笔记或批注。文献类型为“方法论文 + 数学论证 + 图像生成实验”。未将后续论文或软件实现混入本版本结论；本地 PDF 未给出本文专属代码链接。

# Key Findings

#### 实验设置与评估口径

| 实验 | 数据与划分/任务 | 指标与评估条件 | 对照与限制 | 来源 |
|---|---|---|---|---|
| 无条件生成与密度估计 | CIFAR-10；ImageNet 32×32、64×64；NLL 在测试集 | NLL ↓（bits/dim，BPD）；FID ↓；NFE ↓；默认 dopri5，绝对/相对容差均为 10⁻⁵ | 同 U-Net 架构及超参数对照 DDPM、SM、ScoreFlow、FM-Diffusion、FM-OT | §6–6.1，表1；附录E |
| 采样成本 | 表1的无条件模型；NFE 对 50,000 个生成样本求平均 | NFE 是速度/网络函数评估次数，不是秒数 | 未提供同硬件端到端延迟表；未给重复训练置信区间 | §6.1，p.8 |
| 高分辨率无条件生成 | ImageNet 128×128 | NLL、FID；与此前无条件 GAN 比较 | 跨论文对比，不同模型训练配置；IC-GAN 因额外实例条件被排除 | 表1右，p.8 |
| 固定计算预算采样 | ImageNet 32×32；256 个固定噪声用于数值误差测试 | Euler、Midpoint、RK4；低 NFE 解与 1,000 NFE 解之间逐像素 MSE | 数值误差参照各模型自己的高精度轨迹 | §6.2，图7，p.9 |
| 超分辨率 | ImageNet 验证集，64×64→256×256 | FID ↓、IS ↑、PSNR ↑（dB）、SSIM ↑ | SR3、回归模型、原始验证图像参照 | §6.3，表2，p.9 |

FM-Diffusion 表示用扩散概率路径训练速度场；SM 表示 Score Matching。各表保留原文报告值，“—”表示未报告。图像指标沿用作者的评估流程；本文未在所有表中单独明确 FID 的参照数据划分，不自行补写为测试集 FID。正文称基线允许更多迭代以便收敛，附录又强调相同 epochs，这一口径差异需要在复现时核实。

#### 同架构对照中，FM-OT 同时改善质量、似然与采样成本

原文表1左（p.8）；全部为无条件生成，NLL 测试集、单位 BPD；三个指标均越低越好。

| 数据 | 训练方法 | NLL ↓ | FID ↓ | NFE ↓ |
|---|---|---|---|---|
| CIFAR-10 | DDPM | 3.12 | 7.48 | 274 |
| CIFAR-10 | SM | 3.16 | 19.94 | 242 |
| CIFAR-10 | ScoreFlow | 3.09 | 20.78 | 428 |
| CIFAR-10 | FM-Diffusion | 3.10 | 8.06 | 183 |
| CIFAR-10 | FM-OT | **2.99** | **6.35** | **142** |
| ImageNet-32 | DDPM | 3.54 | 6.99 | 262 |
| ImageNet-32 | SM | 3.56 | 5.68 | 178 |
| ImageNet-32 | ScoreFlow | 3.55 | 14.14 | 195 |
| ImageNet-32 | FM-Diffusion | 3.54 | 6.37 | 193 |
| ImageNet-32 | FM-OT | **3.53** | **5.02** | **122** |
| ImageNet-64 | DDPM | 3.32 | 17.36 | 264 |
| ImageNet-64 | SM | 3.40 | 19.74 | 441 |
| ImageNet-64 | ScoreFlow | 3.36 | 24.95 | 601 |
| ImageNet-64 | FM-Diffusion | 3.33 | 16.88 | 187 |
| ImageNet-64 | FM-OT | **3.31** | **14.45** | **138** |

| 受控路径对照：FM-OT 减 FM-Diffusion | ΔNLL（BPD） | ΔFID（绝对差） | ΔNFE（次数） | NFE 相对减少 |
|---|---|---|---|---|
| CIFAR-10 | −0.11 | −1.71 | −41 | 22.4% |
| ImageNet-32 | −0.01 | −1.35 | −71 | 36.8% |
| ImageNet-64 | −0.02 | −2.43 | −49 | 26.2% |

这些差值按表1计算。相对于只改变回归目标，进一步改变条件路径带来一致收益，支持“路径设计本身是有用的建模自由度”。但 FM-Diffusion 并非在所有指标上都胜过 DDPM/SM：例如 CIFAR-10 的 FID、ImageNet-32 的 FID，以及部分 NLL 都有反例。因此不能把论文结论改写为“速度预测在任何扩散设置下都更优”。作者也明确承认，其架构未针对 CIFAR-10 优化，该数据集的 FID 不代表当时最优表现。

原文表1右（p.8），ImageNet-128 无条件生成：

| 模型 | NLL ↓（BPD） | FID ↓ | 说明 |
|---|---|---|---|
| MGAN | — | 58.9 | 原文引用的跨论文结果 |
| PacGAN2 | — | 57.5 | 同上 |
| Logo-GAN-AE | — | 50.9 | 同上 |
| Self-conditioned GAN | — | 41.7 | 同上 |
| Unconditional BigGAN | — | 25.3 | 同上 |
| PGMGAN | — | 21.7 | 表内最强 GAN 对照 |
| FM-OT | 2.90 | **20.9** | 本文模型 |
| FM-OT 减 PGMGAN | — | −0.8 | FID 绝对差，由表内数值计算 |

这说明 CNF 可以扩展到较高分辨率并获得有竞争力的样本，不构成对所有条件生成模型的全面领先证明。原文将采用自监督 ResNet50 实例条件的 IC-GAN 排除在该表外，笔记保留这一比较边界。

![图13：非精选 ImageNet-128 样本](<../Assets/Flow Matching for Generative Modeling/figure-13-5eeb39ba51.png>)

图13（原文 Figure 13，PDF p.24）：FM-OT 的非精选无条件样本网格，补充展示场景和物体多样性。可见的样本质量不能替代分布覆盖、记忆风险或独立测试集评估。

#### 低 NFE 采样更有效，但误差指标不等同于生成质量

| 测试对象 | 原文报告/设置 | 含义与边界 | 来源 |
|---|---|---|---|
| ImageNet-32，固定步长低成本采样 | NFE ≤ 100 | 对照多种通用 ODE 求解器 | §6.2，p.9 |
| 数值误差参照 | 1,000 NFE；256 个噪声种子 | 与各模型自身高精度解比较逐像素 MSE | §6.2，p.9 |
| 达到相近误差阈值的成本 | FM-OT 约需扩散模型 60% 的 NFE | 作者的近似总结；并非所有阈值的严格比例 | §6.2，p.9 |
| 二维棋盘格示例 | NFE = 4、8、10、20；Midpoint | 定性观察有限预算下的几何结构恢复 | 图4，p.7 |
| ImageNet-128 同噪声样例 | NFE = 10、20、40、100 | 不同预算的视觉差异；未逐列给出 FID | 图16，p.27 |

数值误差和 FID 分别回答“积分是否准确”和“生成分布是否接近真实图像”。即使某模型的轨迹容易积分，也不必然生成更好的图像；本节的价值在于作者同时给出两种证据，而非仅用求解误差替代生成质量。图中曲线没有逐点数值表，本笔记不反推未经报告的精确 FID。

![图7：成本、积分误差与 FID](<../Assets/Flow Matching for Generative Modeling/figure-7-5eeb39ba51.png>)

图7（原文 Figure 7，PDF p.9）：左图比较中点法积分误差，右侧分别比较不同模型在通用求解器下的 FID–NFE 曲线。FM-OT 的优势同时涉及路径和求解器；论文没有给出与所有专门设计的快速扩散求解器等预算比较。

![图6：真实图像生成路径](<../Assets/Flow Matching for Generative Modeling/figure-6-5eeb39ba51.png>)

图6（原文 Figure 6，PDF p.8）：同一初始噪声、ImageNet-64 模型的生成轨迹。OT 路径更早显露图像结构，扩散路径在接近终点时才明显去噪。这是路径时间分配差异的可视化，不能据此断言最终边缘流处处为直线。

![图4：二维棋盘格路径与低预算采样](<../Assets/Flow Matching for Generative Modeling/figure-4-5eeb39ba51.png>)

图4（原文 Figure 4，PDF p.7）：左侧展示不同目标/路径形成目标密度的过程，右侧展示有限 NFE 的误差形态。棋盘格使分布结构形成的早晚更容易观察，但二维结论不能直接量化高维性能。

![图9：ScoreFlow 和 DDPM 的二维路径](<../Assets/Flow Matching for Generative Modeling/figure-9-5eeb39ba51.png>)

图9（原文 Figure 9，PDF p.19）：在与图4相同的学习率等设置下补充两类扩散损失，说明可视化对照不局限于单一得分匹配形式。

![图16：同一噪声在不同 NFE 下的图像](<../Assets/Flow Matching for Generative Modeling/figure-16-5eeb39ba51.png>)

图16（原文 Figure 16，PDF p.27）：ImageNet-128 FM-OT 的同种子预算比较。它展示细节随积分预算变化的现象，而不是误差已被完全消除的证据。

#### 训练曲线更有利，但迭代数不能直接代表训练成本

| ImageNet-128 训练量比较 | 作者引用的扩散训练 | 本文 FM-OT | 差异/备注 | 来源 |
|---|---|---|---|---|
| 更新次数 | 4.36 million | 0.50 million | batch 不同，不能直接解释为耗时倍数 | §6.1，p.8 |
| 有效 batch | 256 | 1,536 | 本文精确值取表3；正文写约 1.5k | §6.1、表3 |
| 图像吞吐量（由表计算） | 1,116.16 million | 768.00 million | 按精确 batch 计算，减少约 31.2% | 上述两项相乘 |
| 正文对吞吐减少的总结 | — | 33% | 与精确 batch 推算略有差别；不静默合并 | §6.1，p.8 |
| 模型大小 | 参照 | 约大 25% | 无法用吞吐量推出同比 GPU 时间/能耗下降 | §6.1，p.8 |

作者的训练曲线支持在其设置下 FM-OT 更快获得较低 FID，但“训练更快”仍需区分更新次数、处理图像数和实际耗时。上表保留正文与配置表的近似口径差异；模型大小、硬件与精度都会改变时间成本。

![图5：训练中的 FID](<../Assets/Flow Matching for Generative Modeling/figure-5-5eeb39ba51.png>)

图5（原文 Figure 5，PDF p.8）：ImageNet-64 的 FID–epoch 曲线，FM-OT 在展示范围内较早取得较低 FID。没有将曲线读数伪装成精确表格数据。

![图10：训练中的采样成本](<../Assets/Flow Matching for Generative Modeling/figure-10-5eeb39ba51.png>)

图10（原文 Figure 10，PDF p.21）：CIFAR-10 上的自适应求解 NFE 随训练变化。FM 对应曲线较平稳，SM 的计算需求变化更大。这里的“稳定”是采样求解成本随训练的表现，不等于已证明梯度方差更小或所有学习率都不发散。

#### 超分辨率改善感知指标，同时牺牲逐像素保真

原文表2（p.9），ImageNet 验证集，低分辨率条件图像到高分辨率输出：

| 模型/参照 | FID ↓ | IS ↑ | PSNR ↑（dB） | SSIM ↑ |
|---|---|---|---|---|
| 原始验证图像参照 | 1.9 | 240.8 | — | — |
| Regression | 15.2 | 121.1 | **27.9** | **0.801** |
| SR3 | 5.2 | 180.1 | 26.4 | 0.762 |
| FM-OT | **3.4** | **200.8** | 24.7 | 0.747 |
| FM-OT 减 SR3（绝对差） | −1.8 | +20.7 | −1.7 | −0.015 |

FM-OT 的分布/感知指标更好，但重建保真指标更差。原文将 PSNR、SSIM 描述为相近并强调 FID、IS 的生成质量意义；独立解读应明确这是**感知质量与逐像素一致性的取舍**，不能写成四项指标全面领先。对于需要恢复真实细节的任务，生成得逼真也不保证恢复的细节正确。

![图14：超分辨率样例](<../Assets/Flow Matching for Generative Modeling/figure-14-5eeb39ba51.png>)

图14（原文 Figure 14，PDF p.25）：验证集条件生成示例，直观展示低分辨率输入与生成结果的关系。没有同图完整列出所有基线，也没有为新增纹理提供真实性保证。

#### 去量化设置影响似然数值，原文表格也有局部不一致

原文表4（p.21），测试集 NLL，单位 BPD，越低越好；每列明确用于均匀去量化估计的样本数 $K$。

| 模型 | CIFAR-10 K=1 | K=20 | K=50 | ImageNet-32 K=1 | K=5 | K=15 | ImageNet-64 K=1 | K=5 | K=10 |
|---|---|---|---|---|---|---|---|---|---|
| DDPM | 3.24 | 3.14 | 3.12 | 3.62 | 3.57 | 3.54 | 3.36 | 3.33 | 3.32 |
| SM | 3.28 | 3.18 | 3.16 | 3.65 | 3.59 | 3.57 | 3.43 | 3.41 | 3.40 |
| ScoreFlow | 3.21 | 3.11 | 3.09 | 3.63 | 3.57 | 3.55 | 3.39 | 3.37 | 3.36 |
| FM-Diffusion | 3.23 | 3.13 | 3.10 | 3.64 | 3.58 | 3.56 | 3.37 | 3.34 | 3.33 |
| FM-OT | **3.11** | **3.01** | **2.99** | **3.62** | **3.56** | **3.53** | **3.35** | **3.33** | **3.31** |

| 原文内部核对：ImageNet-32 | 表1 NLL | 表4最大 K 的 NLL | 表4减表1 | 来源 |
|---|---|---|---|---|
| SM | 3.56 | 3.57 | +0.01 BPD | pp.8,21 |
| FM-Diffusion | 3.54 | 3.56 | +0.02 BPD | pp.8,21 |

更大的去量化样本数改善了这些报告的 NLL 估计，跨论文比较必须匹配估计方法。表1与表4的上述差异在本地版本中确实存在，不能擅自选择一个“正确值”覆盖另一个。FM-OT 在作者所列最高 $K$ 设置下仍有最好的表内 NLL，但很小的差异缺少误差条，不能据此宣称统计显著。

# Methodology

#### 总体架构

本文没有新的网络架构图：核心变化是训练目标与概率路径。图像实验使用时间条件 U-Net，将图像张量展平看作 $x\in\mathbb R^d$，其中 $d=H W C$；网络 $v_t(x;\theta)$ 的输出与图像同维，表示瞬时速度。二维实验用多层感知机。训练样本 $x_1$ 是构造监督的条件，**无条件生成网络并不把这个真实终点作为额外输入**。

概率密度、速度场和流的定义为（§2，p.2）：

<!-- source-eq: sec2-domains -->
$$
\begin{aligned}
p&:[0,1]\times\mathbb R^d\to\mathbb R_{>0},
&\int_{\mathbb R^d}p_t(x)\,dx&=1,\\
v&:[0,1]\times\mathbb R^d\to\mathbb R^d,
&\phi&:[0,1]\times\mathbb R^d\to\mathbb R^d.
\end{aligned}
$$

速度场定义 ODE 及初始条件：

<!-- source-eq: eq-1 -->
$$
\frac{d}{dt}\phi_t(x)=v_t(\phi_t(x);\theta).\tag{1}
$$

<!-- source-eq: eq-2 -->
$$
\phi_0(x)=x.\tag{2}
$$

流把初始密度推前为当前密度；在足够光滑、可逆等通常条件下：

<!-- source-eq: eq-3 -->
$$
p_t=[\phi_t]_*p_0.\tag{3}
$$

<!-- source-eq: eq-4 -->
$$
[\phi_t]_*p_0(x)=p_0(\phi_t^{-1}(x))
\det\!\left[\frac{\partial\phi_t^{-1}}{\partial x}(x)\right].\tag{4}
$$

原式未写行列式绝对值；由恒等映射连续演化的光滑 ODE 流保持定向，在这里行列式为正。一般变量变换则应使用绝对值。

密度与速度的兼容条件是连续性方程（附录B，p.15）：

<!-- source-eq: eq-26 -->
$$
\partial_t p_t(x)+\operatorname{div}_x\!\big(p_t(x)v_t(x)\big)=0.\tag{26}
$$

<!-- source-eq: appB-div -->
$$
\operatorname{div}_x F(x)=\sum_{i=1}^{d}\frac{\partial F_i(x)}{\partial x^i}.
$$

它表达概率质量守恒，而不是对每条轨迹的视觉平滑约束。训练先固定一条目标路径 $p_t$，再让网络逼近生成它的目标场 $u_t$；训练完成后的模型密度通常记为 $p_t^\theta$，只有在理想匹配时才与目标 $p_t$ 相同。后文原文沿用 $p_t$ 表示不同语境的密度，应通过上下文区分。

#### 边缘路径与 Flow Matching 目标

设 $q(x_1)$ 为未知数据分布，可取样但不可求密度。选择标准正态先验和集中在样本周围的条件终点（§3–3.1，pp.2–3）：

<!-- source-eq: sec3-endpoints -->
$$
\begin{aligned}
x_1&\sim q,\qquad p_0(x)=p(x)=\mathcal N(x\mid0,I),\\
p_0(x\mid x_1)&=p(x),\qquad
p_1(x\mid x_1)=\mathcal N(x\mid x_1,\sigma^2 I),\quad \sigma>0.
\end{aligned}
$$

FM 回归的是生成目标边缘路径的速度，时间均匀取样：

<!-- source-eq: eq-5 -->
$$
\mathcal L_{\mathrm{FM}}(\theta)
=\mathbb E_{t\sim\mathcal U[0,1],\,x\sim p_t}
\lVert v_t(x;\theta)-u_t(x)\rVert^2.\tag{5}
$$

若该目标达到零，网络流生成指定路径。但 $u_t$ 并不因为写下这个目标就变得可计算。作者先按真实样本混合条件分布：

<!-- source-eq: eq-6 -->
$$
p_t(x)=\int p_t(x\mid x_1)q(x_1)\,dx_1.\tag{6}
$$

<!-- source-eq: eq-7 -->
$$
p_1(x)=\int p_1(x\mid x_1)q(x_1)\,dx_1\approx q(x).\tag{7}
$$

终点是数据分布的高斯平滑版本；有限正方差时不能写成与 $q$ 严格相等。对应的边缘速度不是简单平均，而是当前状态 $x$ 下的后验加权平均：

<!-- source-eq: eq-8 -->
$$
u_t(x)=\int u_t(x\mid x_1)
\frac{p_t(x\mid x_1)q(x_1)}{p_t(x)}\,dx_1.\tag{8}
$$

在 $p_t(x)>0$ 的条件下，权重就是条件终点的后验。定理1说，式(8)确实生成式(6)。附录A（p.14）的证明利用积分、时间微分和散度的可交换性：

<!-- source-eq: appA-thm1 -->
$$
\begin{aligned}
\partial_t p_t(x)
&=\int \partial_t p_t(x\mid x_1)q(x_1)\,dx_1\\
&=-\int\operatorname{div}\!\big(u_t(x\mid x_1)p_t(x\mid x_1)\big)q(x_1)\,dx_1\\
&=-\operatorname{div}\!\left(\int u_t(x\mid x_1)p_t(x\mid x_1)q(x_1)\,dx_1\right)\\
&=-\operatorname{div}\!\big(u_t(x)p_t(x)\big).
\end{aligned}
$$

这里需要 Leibniz 积分求导法则的正则条件。关键是概率通量 $p_tu_t$ 可以线性混合；结论没有要求各条件轨迹最终拼成一条条件轨迹，也没有给出边缘 OT 最优性。

#### 条件化与无偏梯度：为什么 CFM 可训练

直接计算式(8)仍需要不可处理的边缘积分。CFM 改为抽一个终点、一个时间和一个条件中间样本，然后回归该终点对应的条件速度（§3.2，p.4）：

<!-- source-eq: eq-9 -->
$$
\mathcal L_{\mathrm{CFM}}(\theta)
=\mathbb E_{t\sim\mathcal U[0,1],\,x_1\sim q,\,x\sim p_t(\cdot\mid x_1)}
\lVert v_t(x;\theta)-u_t(x\mid x_1)\rVert^2.\tag{9}
$$

定理2的梯度等价为：

<!-- source-eq: thm2-grad -->
$$
\mathcal L_{\mathrm{CFM}}(\theta)=\mathcal L_{\mathrm{FM}}(\theta)+C,
\qquad \nabla_\theta\mathcal L_{\mathrm{CFM}}
=\nabla_\theta\mathcal L_{\mathrm{FM}},\qquad \partial_\theta C=0.
$$

证明不是说单个随机样本的梯度相同。附录A（p.14）先展开平方范数：

<!-- source-eq: appA-squares -->
$$
\begin{aligned}
\lVert v_t-u_t\rVert^2
&=\lVert v_t\rVert^2-2\langle v_t,u_t\rangle+\lVert u_t\rVert^2,\\
\lVert v_t-u_t(\cdot\mid x_1)\rVert^2
&=\lVert v_t\rVert^2-2\langle v_t,u_t(\cdot\mid x_1)\rangle
+\lVert u_t(\cdot\mid x_1)\rVert^2.
\end{aligned}
$$

平方网络项的两种期望相同：

<!-- source-eq: appA-norm-integral -->
$$
\begin{aligned}
\mathbb E_{p_t(x)}\lVert v_t(x)\rVert^2
&=\int\lVert v_t(x)\rVert^2 p_t(x)\,dx\\
&=\iint\lVert v_t(x)\rVert^2p_t(x\mid x_1)q(x_1)\,dx_1\,dx\\
&=\mathbb E_{q(x_1),p_t(x\mid x_1)}\lVert v_t(x)\rVert^2.
\end{aligned}
$$

交叉项也相同，式(8)的分母恰好被外层密度消去：

<!-- source-eq: appA-cross-integral -->
$$
\begin{aligned}
\mathbb E_{p_t(x)}\langle v_t(x),u_t(x)\rangle
&=\int\left\langle v_t(x),
\frac{\int u_t(x\mid x_1)p_t(x\mid x_1)q(x_1)\,dx_1}{p_t(x)}
\right\rangle p_t(x)\,dx\\
&=\int\left\langle v_t(x),\int u_t(x\mid x_1)p_t(x\mid x_1)q(x_1)\,dx_1\right\rangle dx\\
&=\iint\langle v_t(x),u_t(x\mid x_1)\rangle p_t(x\mid x_1)q(x_1)\,dx_1\,dx\\
&=\mathbb E_{q(x_1),p_t(x\mid x_1)}\langle v_t(x),u_t(x\mid x_1)\rangle.
\end{aligned}
$$

剩下的目标速度平方项与参数无关。原证明还要求相关积分存在、能够用 Fubini 定理交换积分次序，并提出足够快的尾部衰减及有界性条件；实践中应理解为需要适当可积性，不能省略到“任意病态分布都成立”。

**独立理解：** 平方回归的最优预测是给定 $(t,x)$ 的条件期望。不同真实终点可能给同一中间位置提供不同速度监督，网络学习其平均。由条件方差分解，常数 $C$ 可理解为不可消除的条件速度方差；所以理想边缘速度学对了，CFM 损失也不必为零。该解释是对定理的推论，原文未把它作为新的实验结果。

#### 高斯条件路径：从仿射流求速度

§4（pp.4–5）采用均值和各向同性标准差随时间变化的高斯核：

<!-- source-eq: eq-10 -->
$$
p_t(x\mid x_1)=\mathcal N\!\left(x\mid\mu_t(x_1),\sigma_t(x_1)^2 I\right).\tag{10}
$$

其中 $\mu_t(x_1)\in\mathbb R^d$，$\sigma_t(x_1)>0$ 是标量，所需端点为：

<!-- source-eq: sec4-boundaries -->
$$
\mu_0(x_1)=0,\quad\sigma_0(x_1)=1,\qquad
\mu_1(x_1)=x_1,\quad\sigma_1(x_1)=\sigma_{\min}>0.
$$

同一概率路径可以由不止一个速度场生成。作者选择最简单的平移、缩放仿射流，避免引入保持分布不变却增加运动量的旋转等成分：

<!-- source-eq: eq-11 -->
$$
\psi_t(x)=\sigma_t(x_1)x+\mu_t(x_1).\tag{11}
$$

<!-- source-eq: eq-12 -->
$$
[\psi_t]_*p(x)=p_t(x\mid x_1),\qquad p=\mathcal N(0,I).\tag{12}
$$

<!-- source-eq: eq-13 -->
<!-- source-eq: appA-flow-ode -->
$$
\frac{d}{dt}\psi_t(x)=u_t(\psi_t(x)\mid x_1).\tag{13}
$$

附录A用 $w_t(\cdot)=u_t(\cdot\mid x_1)$ 重写同一 ODE。因为 $\sigma_t>0$，可以先求逆再把轨迹导数写成当前位置的函数：

<!-- source-eq: eq-25 -->
$$
u_t(y\mid x_1)=\psi'_t\!\left(\psi_t^{-1}(y)\right).\tag{25}
$$

<!-- source-eq: appA-affine-inverse -->
$$
\begin{aligned}
\psi_t^{-1}(y)&=\frac{y-\mu_t(x_1)}{\sigma_t(x_1)},\\
\psi'_t(x)&=\sigma'_t(x_1)x+\mu'_t(x_1),\\
u_t(y\mid x_1)&=\frac{\sigma'_t(x_1)}{\sigma_t(x_1)}
\big(y-\mu_t(x_1)\big)+\mu'_t(x_1).
\end{aligned}
$$

这就得到定理3（原式(15)，也在附录A重复）：

<!-- source-eq: eq-15 -->
$$
u_t(x\mid x_1)=\frac{\sigma'_t(x_1)}{\sigma_t(x_1)}
\big(x-\mu_t(x_1)\big)+\mu'_t(x_1).\tag{15}
$$

第一项控制相对均值的收缩/膨胀，第二项控制均值平移。定理中的“唯一”针对**已指定的仿射流 $\psi_t$**，不意味着生成同一高斯密度路径的所有速度场唯一。

重参数化后，无需显式计算任何条件密度，只需抽标准噪声：

<!-- source-eq: eq-14 -->
$$
\mathcal L_{\mathrm{CFM}}(\theta)
=\mathbb E_{t,\,x_1\sim q,\,x_0\sim p}
\left\lVert v_t(\psi_t(x_0);\theta)-\frac{d}{dt}\psi_t(x_0)\right\rVert^2.\tag{14}
$$

这里 $x_0$ 与 $x_1$ 独立采样，条件流只是产生训练样本及标签的解析工具。推断阶段网络从当前位置预测边缘速度，不需要知道训练时配对的真实终点。

#### 扩散路径实例：VE 与 VP

§4.1 Example I（p.5）沿用本文的时间方向：$t=0$ 为噪声，$t=1$ 为数据；与通常扩散加噪方向相反。

**VE（Variance Exploding）路径。** 为避免原文同一符号同时表示两个时间方向，这里用 $\bar\sigma_s$ 指加噪方向的递增噪声标准差；它对应原文式(16)中的 $\sigma_s$：

<!-- source-eq: eq-16 -->
$$
p_t(x\mid x_1)=\mathcal N(x\mid x_1,\bar\sigma_{1-t}^{\,2}I).\tag{16}
$$

<!-- source-eq: sec4-ve-params -->
$$
\mu_t(x_1)=x_1,\qquad\sigma_t(x_1)=\bar\sigma_{1-t},
\qquad \bar\sigma_0=0,\quad \bar\sigma_1\gg1.
$$

式(16)原文左侧省略了条件记号；此处按上下文补全。将均值与标准差代入式(15)，得到：

<!-- source-eq: eq-17 -->
$$
u_t(x\mid x_1)=-\frac{\bar\sigma'_{1-t}}{\bar\sigma_{1-t}}(x-x_1).\tag{17}
$$

大噪声起点仍以各个 $x_1$ 为均值，所以有限噪声下只是近似与数据无关的先验，不严格满足上一节的共同标准正态端点。

**VP（Variance Preserving）路径。** 用 $\beta(s)$ 定义噪声强度、$T$ 定义其时间积分：

<!-- source-eq: eq-18 -->
$$
\begin{aligned}
p_t(x\mid x_1)&=\mathcal N\!\left(x\mid\alpha_{1-t}x_1,
(1-\alpha_{1-t}^2)I\right),\\
\alpha_s&=e^{-T(s)/2},\qquad T(s)=\int_0^s\beta(r)\,dr.
\end{aligned}\tag{18}
$$

<!-- source-eq: sec4-vp-params -->
$$
\mu_t(x_1)=\alpha_{1-t}x_1,\qquad
\sigma_t(x_1)=\sqrt{1-\alpha_{1-t}^2}.
$$

这里 $\alpha'_{1-t}$ 指 $\alpha_s$ 对自身参数 $s$ 的导数在 $s=1-t$ 处的值，链式法则的负号已体现在推导中。条件速度为：

<!-- source-eq: eq-19 -->
$$
\begin{aligned}
u_t(x\mid x_1)
&=\frac{\alpha'_{1-t}}{1-\alpha_{1-t}^2}
(\alpha_{1-t}x-x_1)\\
&=-\frac{T'(1-t)}{2}
\frac{e^{-T(1-t)}x-e^{-T(1-t)/2}x_1}{1-e^{-T(1-t)}}.
\end{aligned}\tag{19}
$$

有限加噪时间下 $\alpha_1$ 通常非零，因此 VP 的起始噪声也只是近似标准高斯；数据端分母可能趋零，实际评估需要端点截断。FM 可以直接回归上述速度，所以“使用 FM”不自动意味着使用 OT 路径。

![图8：VP 条件速度场](<../Assets/Flow Matching for Generative Modeling/figure-8-5eeb39ba51.png>)

图8（原文 Figure 8，PDF p.19）：扩散条件速度随时间变化，补充图2中展示的条件 score。比较速度与 score 时必须注意两者是不同回归对象。

#### 条件最优传输路径：直线与恒定粒子速度

§4.1 Example II（pp.5–6）把均值和标准差都设为线性函数：

<!-- source-eq: eq-20 -->
$$
\mu_t(x_1)=t x_1,\qquad
\sigma_t(x_1)=1-(1-\sigma_{\min})t.\tag{20}
$$

代入通式后，得到当前位置 $x$ 的条件速度和对应轨迹：

<!-- source-eq: eq-21 -->
$$
u_t(x\mid x_1)=\frac{x_1-(1-\sigma_{\min})x}
{1-(1-\sigma_{\min})t}.\tag{21}
$$

<!-- source-eq: eq-22 -->
$$
\psi_t(x_0)=\big(1-(1-\sigma_{\min})t\big)x_0+t x_1.\tag{22}
$$

固定粒子 $x_0$ 后，轨迹导数是 $x_1-(1-\sigma_{\min})x_0$，与时间无关。训练目标因此特别简单：

<!-- source-eq: eq-23 -->
$$
\mathcal L_{\mathrm{CFM}}(\theta)
=\mathbb E_{t,\,x_1\sim q,\,x_0\sim\mathcal N(0,I)}
\left\lVert v_t(\psi_t(x_0);\theta)
-\big(x_1-(1-\sigma_{\min})x_0\big)\right\rVert^2.\tag{23}
$$

这里必须区分两个“速度不变”：沿一个粒子轨迹的速度向量恒定；而固定空间坐标 $x$ 观察式(21)，大小通常随时间变化，但方向不变。原文用可分离形式表达后者：

<!-- source-eq: sec4-ot-separable -->
$$
u_t(x\mid x_1)=g(t)h(x\mid x_1),\qquad
g(t)=\frac{1}{1-(1-\sigma_{\min})t},\quad
h(x\mid x_1)=x_1-(1-\sigma_{\min})x.
$$

原文写出 $g(t)h(x\mid x_1)$，这里明确给出两个因子以解释其含义。

![图2：扩散 score 与 OT 条件速度](<../Assets/Flow Matching for Generative Modeling/figure-2-5eeb39ba51.png>)

图2（原文 Figure 2，PDF p.6）：左侧是扩散条件 score，右侧是 OT 条件速度。蓝色表示较大模长、红色表示较小模长；右侧方向随时间不变。该图比较的是两种训练标签，不是相同物理量的直接数值对比。

OT 位移插值的一般定义是：

<!-- source-eq: eq-24 -->
$$
p_t=\big[(1-t)\operatorname{id}+t\psi\big]_*p_0.\tag{24}
$$

其中 $\psi$ 是从 $p_0$ 到 $p_1$ 的最优传输映射。对固定 $x_1$，两个端点是标准高斯与均值 $x_1$、标准差 $\sigma_{\min}$ 的高斯，此时 $\psi(x_0)=\sigma_{\min}x_0+x_1$，上式化为式(22)。这依赖于高斯端点和二阶 Wasserstein 传输的特定结构。

![图3：条件轨迹的曲直](<../Assets/Flow Matching for Generative Modeling/figure-3-5eeb39ba51.png>)

图3（原文 Figure 3，PDF p.6）：扩散条件轨迹可能绕行和回退，OT 条件轨迹为直线。作者在同页明确指出，条件 OT **不推出边缘速度场是全局 OT 解**。混合后的后验权重随位置和时间变化，学到的整体流仍可能弯曲。

保留正的 $\sigma_{\min}$ 可使条件高斯非退化、仿射映射可逆。若取极限 $\sigma_{\min}\to0$，熟悉的线性插值和目标 $x_1-x_0$ 出现，但终点的条件密度变成退化分布；不能不加说明地把该极限视为满足原定理全部正密度假设的设置。本地 PDF 没有在实现表中明确给出实验采用的 $\sigma_{\min}$ 数值，复现时需要补查对应实现。

#### 与 Probability Flow ODE 的对应

附录D（pp.17–18）解释为什么前述扩散条件速度与 probability flow ODE 一致。首先改变时间方向时，密度与速度必须一起改变：

<!-- source-eq: appD-reversal -->
$$
\begin{aligned}
\widetilde p_t(x)&=p_{1-t}(x),&\widetilde u_t(x)&=-u_{1-t}(x),&\widetilde p_0&=p_1,\\
\partial_t\widetilde p_t(x)
&=-p'_{1-t}(x)
=\operatorname{div}\!\big(p_{1-t}(x)u_{1-t}(x)\big)\\
&=-\operatorname{div}\!\big(\widetilde p_t(x)(-u_{1-t}(x))\big).
\end{aligned}
$$

对加噪方向的 SDE，$w$ 表示 Wiener 过程，$f_t$ 为漂移、$g_t$ 为只随时间变化的标量扩散系数：

<!-- source-eq: eq-38 -->
$$
dy=f_t(y)\,dt+g_t\,dw.\tag{38}
$$

其概率密度满足 Fokker–Planck 方程：

<!-- source-eq: eq-39 -->
$$
\partial_t p_t=-\operatorname{div}(f_t p_t)+\frac{g_t^2}{2}\Delta p_t,
\qquad \Delta=\operatorname{div}\nabla.\tag{39}
$$

将扩散通量并入速度：

<!-- source-eq: appD-fp-rewrite -->
$$
\begin{aligned}
\partial_t p_t
&=-\operatorname{div}\!\left(f_t p_t-\frac{g_t^2}{2}\frac{\nabla p_t}{p_t}p_t\right)\\
&=-\operatorname{div}\!\left[\left(f_t-\frac{g_t^2}{2}\nabla\log p_t\right)p_t\right]
=-\operatorname{div}(w_t p_t).
\end{aligned}
$$

<!-- source-eq: eq-40 -->
$$
w_t=f_t-\frac{g_t^2}{2}\nabla\log p_t.\tag{40}
$$

这使确定性 ODE 与 SDE 拥有相同的时间边缘密度；它不表示随机轨迹与确定性轨迹逐条相同。

对 VE，以下沿用上一节的 $\bar\sigma$ 区分噪声日程；附录使用 $y_0$ 表示数据端：

<!-- source-eq: appD-ve -->
$$
\begin{aligned}
dy&=\sqrt{\frac{d}{dt}\bar\sigma_t^2}\,dw,
& p_t(y\mid y_0)&=\mathcal N(y\mid y_0,\bar\sigma_t^2I),\\
w_t(y\mid y_0)&=\frac{\bar\sigma'_t}{\bar\sigma_t}(y-y_0),\\
\widetilde p_t(y\mid y_0)&=\mathcal N(y\mid y_0,\bar\sigma_{1-t}^2I),
&\widetilde w_t(y\mid y_0)&=-\frac{\bar\sigma'_{1-t}}{\bar\sigma_{1-t}}(y-y_0).
\end{aligned}
$$

附录讨论 $\bar\sigma_0=0$ 且随加噪时间趋向终点而增大至无穷的理想化情形；有限实际日程是其近似。反向速度与式(17)一致。

对 VP，加噪 SDE、系数和条件密度为：

<!-- source-eq: appD-vp -->
$$
\begin{aligned}
dy&=-\frac{T'(t)}{2}y\,dt+\sqrt{T'(t)}\,dw,\\
f_s(y)&=-\frac{T'(s)}{2}y,\qquad g_s=\sqrt{T'(s)},\qquad
T(t)=\int_0^t\beta(s)\,ds,\\
p_t(y\mid y_0)&=\mathcal N\!\left(y\mid e^{-T(t)/2}y_0,(1-e^{-T(t)})I\right).
\end{aligned}
$$

代入式(40)：

<!-- source-eq: eq-41 -->
$$
w_t(y\mid y_0)=\frac{T'(t)}{2}
\left(\frac{y-e^{-T(t)/2}y_0}{1-e^{-T(t)}}-y\right).\tag{41}
$$

再次反转时间：

<!-- source-eq: appD-vp-reverse -->
$$
\begin{aligned}
\widetilde w_t(y\mid y_0)
&=-\frac{T'(1-t)}{2}
\left(\frac{y-e^{-T(1-t)/2}y_0}{1-e^{-T(1-t)}}-y\right)\\
&=-\frac{T'(1-t)}{2}
\frac{e^{-T(1-t)}y-e^{-T(1-t)/2}y_0}{1-e^{-T(1-t)}}.
\end{aligned}
$$

它与式(19)一致。因此 FM 可以在同一概率路径上直接学速度；论文的推广之处在于不必先通过 SDE 构造所有可用路径。

#### 扩散基线、噪声预测与符号核查

附录E.1（pp.19–20）把基线置于同一高斯条件路径中：

<!-- source-eq: appE-gaussian -->
$$
p_t(x\mid x_1)=\mathcal N\!\left(x\mid\mu_t(x_1),\sigma_t(x_1)^2I\right).
$$

Score Matching 的定义式为：

<!-- source-eq: eq-42 -->
$$
\mathcal L_{\mathrm{SM}}(\theta)
=\mathbb E_{t,q(x_1),p_t(x\mid x_1)}
\lambda(t)\lVert s_t(x)-\nabla_x\log p_t(x\mid x_1)\rVert^2.\tag{42}
$$

**原文符号核查。** 本地 PDF 的下一行确实印成下式（原式保留，不将其当作正确高斯 score 恒等式）：

<!-- source-eq: eq-43 -->
$$
\mathcal L_{\mathrm{SM}}(\theta)
=\mathbb E_{t,q(x_1),p_t(x\mid x_1)}\lambda(t)
\left\lVert s_t(x)-\frac{x-\mu_t(x_1)}{\sigma_t(x_1)^2}\right\rVert^2.
\tag{43 原文}
$$

标准高斯的 score 应为负的残差除以方差：

$$
\nabla_x\log p_t(x\mid x_1)
=-\frac{x-\mu_t(x_1)}{\sigma_t(x_1)^2}.
$$

因此，若 $s_t$ 表示正向定义的 score，式(42)展开后的范数中应是加号；若沿用式(43)，网络预测的则是 **negative score**。这是原文两个相邻公式的记号不一致，不是从文本抽取中猜出的负号。

两类加权方式为：

<!-- source-eq: appE-weights -->
$$
\lambda_{\mathrm{SM}}(t)=\sigma_t^2,\qquad
\lambda_{\mathrm{SF}}(t)=\beta(1-t).
$$

在实验的 VP 路径中，$\sigma_t$ 不依赖具体样本。ScoreFlow 采用由 NLL 上界动机导出的权重；这里并非直接通过完整最大似然 ODE 反向传播来训练。

DDPM/Noise Matching 预测标准噪声 $\epsilon_t(x)$：

<!-- source-eq: eq-44 -->
$$
\mathcal L_{\mathrm{NM}}(\theta)
=\mathbb E_{t,q(x_1),p_t(x\mid x_1)}
\left\lVert\epsilon_t(x)-\frac{x-\mu_t(x_1)}{\sigma_t(x_1)}\right\rVert^2.\tag{44}
$$

<!-- source-eq: eq-45 -->
$$
\mathcal L_{\mathrm{NM}}(\theta)
=\mathbb E_{t,q(x_1),p_0(x_0)}
\lVert\epsilon_t(\sigma_t(x_1)x_0+\mu_t(x_1))-x_0\rVert^2,
\quad p_0=\mathcal N(0,I).\tag{45}
$$

附录E.1重用式(18)的 VP 均值/方差，并给出线性加噪日程及截断：

<!-- source-eq: appE-schedule -->
$$
\begin{aligned}
\beta(s)&=\beta_{\min}+s(\beta_{\max}-\beta_{\min}),\\
T(s)&=\int_0^s\beta(r)\,dr
=s\beta_{\min}+\frac{s^2}{2}(\beta_{\max}-\beta_{\min}),\\
\beta_{\min}&=0.1,\qquad\beta_{\max}=20,\qquad
 t\in[0,1-\varepsilon],\quad\varepsilon=10^{-5}.
\end{aligned}
$$

该 $\varepsilon$ 用于训练、似然与采样的时间端点截断，不是 OT 的终点标准差，也不是 Adam 的数值稳定项。

原文采样速度写为：

<!-- source-eq: eq-46 -->
$$
u_t(x)=-\frac{T'(1-t)}{2}\big[s_t(x)-x\big].\tag{46 原文}
$$

DDPM 到该式的转换为：

<!-- source-eq: appE-noise-score -->
$$
s_t(x)=\frac{\epsilon_t(x)}{\sigma_t},\qquad
\sigma_t=\sqrt{1-\alpha_{1-t}^2}.
$$

式(43)、式(46)及这个转换在“$s_t$ 为 negative score”的约定下相互一致，但不符合式(42)对 $s_t$ 的字面定义。为了实际复现，必须选择一致约定。例如以 $s_t^{(+)}\approx\nabla\log p_t$ 定义标准 score，则噪声到 score 的转换和反向 VP 速度应写成：

$$
s_t^{(+)}(x)=-\frac{\epsilon_t(x)}{\sigma_t},\qquad
u_t(x)=\frac{\beta(1-t)}{2}\big[x+s_t^{(+)}(x)\big].
$$

这两式是依据附录D与高斯求导作出的**笔记核查结果**，不是作者另外报告的一组公式。未检查作者训练代码，不能据排版不一致推断实验实现也出错。

#### 训练策略与数据构建

图像实验使用 Dhariwal & Nichol 的 U-Net，正文称仅作少量改动；二维棋盘格采用 5 层、每层 512 个神经元的 MLP。图像进行中心裁剪与尺寸调整，ImageNet-32/64 沿用下采样 ImageNet 的预处理。网络输入当前位置与时间，输出同维速度；本文没有 tokenizer、潜空间编码器、冻结教师或分阶段蒸馏。（附录E，p.19）

| 超参数 | CIFAR-10 | ImageNet-32 | ImageNet-64 | ImageNet-128 |
|---|---|---|---|---|
| 基础通道 | 256 | 256 | 192 | 256 |
| Depth | 2 | 3 | 3 | 3 |
| 通道倍数 | 1,2,2,2 | 1,2,2,2 | 1,2,3,4 | 1,1,2,3,4 |
| Attention heads | 4 | 4 | 4 | 4 |
| Head channels | 64 | 64 | 64 | 64 |
| 注意力分辨率 | 16 | 16,8 | 32,16,8 | 32,16,8 |
| Dropout | 0 | 0 | 0 | 0 |
| 有效 batch | 256 | 1,024 | 2,048 | 1,536 |
| GPU 数量 | 2 | 4 | 16 | 32 |
| Epochs | 1,000 | 200 | 250 | 571 |
| 迭代数 | 391k | 250k | 157k | 500k |
| 峰值学习率 | 5×10⁻⁴ | 10⁻⁴ | 10⁻⁴ | 10⁻⁴ |
| 学习率日程 | Polynomial Decay | Polynomial Decay | Constant | Polynomial Decay |
| Warmup steps | 45k | 20k | — | 20k |

表3（p.20）原始配置；GPU 型号未在该表报告。论文没有将 Depth 进一步展开为全部实现细节，复现时应对照所继承的 U-Net 配置含义。

所有模型用 Adam：$\beta_1=0.9$、$\beta_2=0.999$、weight decay 为零、$\epsilon=10^{-8}$。CIFAR-10/ImageNet-32 采用 FP32；ImageNet-64/128/256 采用混合 FP16。所谓 Polynomial Decay 的具体说明是：warmup 中由 $10^{-8}$ 线性升至峰值，随后线性下降至 $10^{-8}$；ImageNet-64 为常数学习率。（附录E.2，p.20）

**FM-OT 的一轮训练可直接由式(22)–(23)重建：** 从训练集取 $x_1$，独立采样标准高斯 $x_0$ 和均匀时间 $t$；用式(22)构造 $x_t$；用解析导数作为速度标签；网络前向、计算平方误差并更新参数。训练过程无需先从噪声积分到 $t$，也无需计算网络散度。没有多阶段冻结与解冻流程。

超分辨率把低分辨率图像作为额外观测条件，学习相应的条件生成分布。§6.3说明使用低分辨率条件和 SR3 的评估程序，但本地版本没有完整交代条件如何接入网络、超分辨率全部超参数及退化流程；因此此处不擅自补写为“通道拼接”或指定插值核。训练中的 $x_1$ 条件用于构造 CFM 标签，与推断时可观测的低分辨率条件不是同一概念。

#### 推断与数值求解

无条件生成先采样 $x_0\sim\mathcal N(0,I)$，再用式(1)把学到的速度场从噪声端积分到数据端。默认采用 torchdiffeq 的 dopri5，自适应绝对/相对容差均为 $10^{-5}$。低预算实验另比较 Euler、Midpoint 和 RK4。扩散路径使用上一节的端点截断。（§6、§6.2，pp.7–9；附录E.2）

“simulation-free”只针对训练构造监督的过程；生成与似然评估仍需数值积分。训练回归误差改变了实际边缘流，求解器截断误差又叠加在模型误差上；调整求解容差无法修复训练分布不匹配。NFE 也不等于步数：高阶方法每步可调用网络多次，不同架构每次调用的耗时不同。

#### 连续密度：反向 ODE 与迹估计

附录C（pp.15–16）补充 CNF 的密度计算。此节的 $p_t$ 指网络实际生成的模型密度，$x_1$ 指待评分数据点。沿轨迹的瞬时变量变换为：

<!-- source-eq: appC-instant -->
$$
\frac{d}{dt}\log p_t(\phi_t(x))
+\operatorname{div}\!\big(v_t(\phi_t(x))\big)=0.
$$

时间积分给出：

<!-- source-eq: eq-27 -->
$$
\log p_1(\phi_1(x))-\log p_0(\phi_0(x))
=-\int_0^1\operatorname{div}\!\big(v_t(\phi_t(x))\big)\,dt.\tag{27}
$$

把轨迹与一个累计标量 $f$ 一起求解：

<!-- source-eq: eq-28 -->
$$
\frac{d}{dt}
\begin{bmatrix}\phi_t(x)\\f(t)\end{bmatrix}
=\begin{bmatrix}v_t(\phi_t(x))\\-\operatorname{div}(v_t(\phi_t(x)))\end{bmatrix}.\tag{28}
$$

<!-- source-eq: eq-29 -->
$$
\begin{bmatrix}\phi_0(x)\\f(0)\end{bmatrix}
=\begin{bmatrix}x_0\\c\end{bmatrix}.\tag{29}
$$

<!-- source-eq: eq-30 -->
$$
f(1)=c+\log p_1(x_1)-\log p_0(x_0).\tag{30}
$$

实际给定的是数据端 $x_1$，不是其对应的噪声，因此用 $s=1-t$ 反向积分：

<!-- source-eq: eq-31 -->
$$
\frac{d}{ds}
\begin{bmatrix}\phi_{1-s}(x)\\f(1-s)\end{bmatrix}
=\begin{bmatrix}-v_{1-s}(\phi_{1-s}(x))\\
\operatorname{div}(v_{1-s}(\phi_{1-s}(x)))\end{bmatrix}.\tag{31}
$$

<!-- source-eq: eq-32 -->
$$
\begin{bmatrix}\phi_1(x)\\f(1)\end{bmatrix}
=\begin{bmatrix}x_1\\0\end{bmatrix}.\tag{32}
$$

此处 $s$ 从零积分到一；输出仍按原时间记为 $x_0,f(0)$。由 ODE 唯一性与式(30)：

<!-- source-eq: appC-f0 -->
$$
c=f(0)=\log p_0(x_0)-\log p_1(x_1).
$$

<!-- source-eq: eq-33 -->
$$
\log p_1(x_1)=\log p_0(x_0)-f(0).\tag{33}
$$

高维散度是速度 Jacobian 的迹，逐维计算昂贵。用随机向量 $z\in\mathbb R^d$ 的二阶矩构造 Hutchinson 估计：

<!-- source-eq: appC-trace -->
$$
\mathbb E[zz^\top]=I,\qquad
\mathbb E_z[z^\top Dv(x)z]=\operatorname{tr}(Dv(x))=\operatorname{div}v(x).
$$

替换散度后，积分系统变为：

<!-- source-eq: eq-34 -->
$$
\frac{d}{ds}
\begin{bmatrix}\phi_{1-s}(x)\\\widetilde f(1-s)\end{bmatrix}
=\begin{bmatrix}-v_{1-s}(\phi_{1-s}(x))\\
z^\top Dv_{1-s}(\phi_{1-s}(x))z\end{bmatrix}.\tag{34}
$$

$Dv$ 为对空间的 Jacobian，初始条件仍为式(32)，累计量初值为零。在精确积分、满足交换期望与积分的条件时，附录的无偏性证明为：

<!-- source-eq: appC-unbiased-proof -->
$$
\begin{aligned}
\mathbb E_z[\log p_0(x_0)-\widetilde f(0)]
&=\log p_0(x_0)-\mathbb E_z[\widetilde f(0)-\widetilde f(1)]\\
&=\log p_0(x_0)-\mathbb E_z\!\left[\int_0^1
z^\top Dv_{1-s}(\phi_{1-s}(x))z\,ds\right]\\
&=\log p_0(x_0)-\int_0^1
\mathbb E_z[z^\top Dv_{1-s}(\phi_{1-s}(x))z]\,ds\\
&=\log p_0(x_0)-\int_0^1\operatorname{div}(v_{1-s}(\phi_{1-s}(x)))\,ds\\
&=\log p_0(x_0)-(f(0)-f(1))\\
&=\log p_0(x_0)-(\log p_0(x_0)-\log p_1(x_1))\\
&=\log p_1(x_1).
\end{aligned}
$$

因此输出估计量为：

<!-- source-eq: eq-35 -->
$$
\widehat{\log p_1(x_1)}=\log p_0(x_0)-\widetilde f(0).\tag{35}
$$

尽管原文小标题写“$p_1$ 的无偏估计”，其公式证明的是 **log-density 的无偏估计**。指数变换一般不保持无偏性，实际自适应积分也有数值误差；不能将其扩张为最终离散图像似然估计严格无偏。

#### 数据变换、去量化与 BPD

附录C（p.17）指出，图像归一化的 Jacobian 必须计入似然。为区别于条件流 $\psi_t$，此处用 $\Psi$ 表示生成映射与后处理的复合：学习的流为 $\phi$，回到原图像坐标的变换为 $\varphi$。

<!-- source-eq: appC-compose -->
$$
\begin{aligned}
\Psi(x)&=\varphi\circ\phi(x),\\
p_1(x)&=\Psi_*p_0(x)\\
&=p_0(\phi^{-1}(\varphi^{-1}(x)))
\det[D\phi^{-1}(\varphi^{-1}(x))]\det[D\varphi^{-1}(x)]\\
&=(\phi_*p_0)(\varphi^{-1}(x))\det[D\varphi^{-1}(x)],\\
\log p_1(x)&=\log(\phi_*p_0)(\varphi^{-1}(x))
+\log\det[D\varphi^{-1}(x)].
\end{aligned}
$$

一般变换应取行列式绝对值；本文图像缩放为正，不改变上述数值。RGB 图像 $d=H W\times3$，把模型区间 $[-1,1]$ 映射至去量化图像区间 $[0,256]$：

<!-- source-eq: appC-scaling -->
$$
\varphi(y)=2^7(y+1),\qquad\varphi^{-1}(x)=2^{-7}x-1.
$$

<!-- source-eq: eq-36 -->
$$
\log p_1(x)=\log(\phi_*p_0)(\varphi^{-1}(x))-7d\log2.\tag{36}
$$

BPD 是平均每个维度的负对数密度，以 bit 为单位：

<!-- source-eq: eq-37 -->
$$
\mathrm{BPD}=\mathbb E_{x_1}\!\left[-\frac{\log_2p_1(x_1)}{d}\right]
=\mathbb E_{x_1}\!\left[-\frac{\log p_1(x_1)}{d\log2}\right].\tag{37}
$$

结合缩放后，单样本的量为：

<!-- source-eq: appC-bpd-shift -->
$$
\mathrm{BPD}(x)=-\frac{\log(\phi_*p_0)(\varphi^{-1}(x))}{d\log2}+7.
$$

原文该无编号行省略外层数据期望；此处明确标成单样本量，再在测试集求平均，避免把一个样本值当作期望。

附录E.2（p.20）使用均匀去量化，并报告下列多样本估计：

<!-- source-eq: eq-47 -->
$$
\log\!\left(\frac1K\sum_{k=1}^{K}p_t(x+u_k)\right),
\qquad u_k\sim\mathcal U((0,1)^d),\quad
x\in\{0,\ldots,255\}^d,\quad t=1.\tag{47}
$$

噪声逐维添加；密度用 dopri5 评估。$K$ 影响估计口径，表4给出不同 $K$ 的结果。对数在平均外侧，不能误写成平均对数；有限 $K$ 的对数均值也不能仅凭前一节的迹无偏性就宣称无偏。CIFAR-10/ImageNet-32/64 的 FID、IS 使用 TensorFlow GAN；ImageNet-128 使用 guided-diffusion 的评估脚本以匹配比较设置。（附录E.2，pp.20–21）

# My Notes

#### 文章亮点

**最值得继承的是把边缘问题拆成可采样的条件问题。** 条件速度本身不等于推断需要的边缘速度，但通过正确的混合权重和平方回归，训练期可以完全避开不可计算的后验积分。定理1负责“混合后动力学是否正确”，定理2负责“可计算目标是否训练到同一边缘场”，两层逻辑衔接清楚。

**路径、模型和训练目标被拆开讨论。** CNF 是 ODE 模型，FM/CFM 是训练原则，OT/VP/VE 是路径选择，U-Net 是参数化网络。把这些对象分开后，既能解释 FM-Diffusion，也能理解为什么替换概率路径仍保留同一训练框架。

**数学简化能够落到可执行标签。** OT 的线性均值和标准差使训练标签成为数据与噪声的固定线性组合，训练无需求解 ODE。它不是只提供“轨迹更直”的几何直觉，而是给出了可直接用于 minibatch 的目标。

**实验同时考察模型质量和求解难度。** NLL、FID、NFE、固定预算误差与样本路径互相补充，使“速度场更容易求解”的论点比单一 FID 表更有依据。但这些证据仍只覆盖作者实验所选择的架构、日程和数据。

#### 不足之处

**条件最优性与整体最优性之间仍有距离。** 本文不计算噪声样本与数据样本之间的全局最优耦合，而是独立采样两端，再构造给定数据点的高斯 OT。混合速度的条件平均可能引入弯曲或更复杂的轨迹；“整体生成一步就够”并不是本文定理的结论。

**回归形式和路径变化可能共同影响结果。** 直接速度预测与噪声/score 预测改变了目标尺度、时间权重及参数化。论文提供了有用消融，但不能把所有优势都单独归因于几何直线性。若要解释机制，需要进一步控制时间采样、损失重加权、目标尺度以及求解器。

**比较并非覆盖所有最优扩散设置。** CIFAR-10 架构未专门优化，FM-Diffusion 有若干不占优指标，高分辨率表是跨论文对照。通用求解器表现更好，也不意味着优于全部定制快速采样器。缺少重复训练置信区间，微小 NLL 差异不宜过度解释。

**效率证据主要是代理量。** 更少的 NFE、epoch 或图像吞吐量有意义，但网络规模、精度和硬件不同会改变实际时间与能耗。正文与附录的训练预算口径也需要复现核实。

**复现信息与符号存在缺口。** 本地版本的 score 正负号约定、部分表格 NLL 以及正文/配置的吞吐近似存在不一致；OT 最小标准差和超分辨率接入细节未完整报告。这些应当登记为待核实问题，而不是凭常见实现习惯填空。

**“更好泛化”应按证据收窄。** 测试似然与生成指标支持所测试图像分布内的表现，不等于跨域、跨模态、分布外泛化已获验证。超分辨率的更好感知指标伴随更差保真指标，也提示生成细节未必忠实于真实观测。

#### 研究启发

下面是独立提出的后续实验，不是论文已经完成的结果。

| 可执行问题 | 干预与对照 | 评估设置与指标 | 想分清的机制 |
|---|---|---|---|
| OT 的优势有多少来自时间分配？ | 在同一 U-Net 下比较 OT、VP，以及仅对 VP 做时间重参数化的路径；固定训练图像数 | 先二维混合分布，再 CIFAR-10；FID、BPD、NFE、分时段速度误差 | 几何轨迹与时间日程的贡献能否分离 |
| 速度预测是否只是另一种加权噪声回归？ | 在同一高斯路径上推导并匹配目标变换/损失权重，比较速度、噪声、score 参数化 | 同初始化、优化器和时间采样；按时间记录梯度范数、验证损失、FID | 参数化尺度与路径本身哪个更关键 |
| 条件直线如何变成边缘曲线？ | 在可解析低维混合高斯中求式(8)的后验平均，与训练网络场比较 | 测量轨迹曲率、动能、CFM 条件方差及求解 NFE | 后验混合何时抵消或保留条件 OT 的简洁性 |
| 端点平滑与数值稳定怎样权衡？ | 系统扫描正的最小标准差，并与趋零极限比较 | 固定架构与训练量；测试 BPD、FID、尾部速度范数、NFE | 终点平滑偏差、标签尺度和求解困难的关系 |
| 独立配对是否是剩余效率瓶颈？ | 对比本文独立采样与显式设计的噪声–数据耦合；重新检查相应条件目标的正确性 | 先合成分布，再图像；耦合成本、轨迹曲率、训练/采样时间 | 改善全局配对能否进一步改善边缘运动；额外配对成本是否值得 |
| 对通用求解器的优势能否转为实际延迟优势？ | 固定硬件、精度、batch 和质量阈值，比较 FM-OT 与匹配预算的扩散采样器 | 同时报告 NFE、毫秒/图、显存、达到指定 FID 的时间 | 数值容易程度是否真正转化为部署收益 |
| 超分辨率能否兼顾感知与观测一致性？ | 为 FM 条件生成加入下采样一致性约束，与原始 FM-OT、SR3、回归对照 | 统一退化核及验证集；FID/IS、PSNR/SSIM、重新下采样误差、多样性 | 新生成纹理是否符合输入，而不是仅看起来真实 |

与已有笔记的衔接：[[Denoising Diffusion Probabilistic Models]]。DDPM 笔记可帮助理解“用带噪样本做监督回归”；本文进一步把回归目标改为速度，并把概率路径从扩散过程的特定构造中释放出来。阅读时应持续区分：加噪 SDE、对应的 probability flow ODE、条件监督路径，以及网络真正求解的边缘流。

#### 总体评价

这篇论文最可信的贡献是一个**可证明梯度等价、可直接采样监督、可扩展到高维图像的 CNF 训练方法**。在本文的 CIFAR-10 和 ImageNet 同架构实验中，条件 OT 路径同时获得更好的表内 NLL、FID 与自适应采样 NFE；固定预算曲线也支持它在所测求解器下更易采样。

现有证据尚不足以证明学到的整体流是最优传输、所有轨迹严格为直线、所有扩散设置都更差，或更少 NFE 必然带来同比的实际耗时下降。超分辨率结果还表明，更好的感知分布指标可以与更差的逐像素保真并存。

因此，后续项目最值得继承的是“**先设计概率路径，再用解析条件速度训练边缘场**”这一研究路线。OT 线性路径是很好的基线，但路径几何、条件方差、端点平滑、参数化和求解器应当作为可单独检验的设计变量。

# References

Lipman, Y., Chen, R. T. Q., Ben-Hamu, H., Nickel, M., & Le, M. (2023). *Flow matching for generative modeling* (arXiv:2210.02747v2) [Preprint]. arXiv. [https://doi.org/10.48550/arXiv.2210.02747](https://doi.org/10.48550/arXiv.2210.02747)

- [Zotero 文献条目](zotero://select/library/items/683SQ8NX)；[打开本地 PDF](zotero://open-pdf/library/items/VND6EWTX)。本笔记以该附件的 2023-02-08 v2 为准，未据外部网页改写发表版本信息。
- [arXiv 对应版本](https://arxiv.org/abs/2210.02747v2)。正文使用的论证与数字均来自本地完整论文及附录；图注标明原图编号和 PDF 页码，表格保留可编辑数据。
- 定理与方法定位：§2–4，pp.2–6；证明附录A–B，pp.14–15；密度计算附录C，pp.15–17；扩散对应附录D，pp.17–18；实现附录E，pp.19–21。主要结果为表1–4与图4–7、10。

> 笔记性质：AI精读草稿，待人工复核。原文事实、由表计算的差值、独立解释及复现疑点已分别标明。对论文数学正确性的最终判断和复现实验仍需人工与代码核查。
