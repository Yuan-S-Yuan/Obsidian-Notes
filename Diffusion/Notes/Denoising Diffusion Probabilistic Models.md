---
title: "Denoising Diffusion Probabilistic Models"
citekey: "hoDenoisingDiffusionProbabilistic"
zotero: "zotero://select/library/items/NXVYQIW2"
doi: ""
year: 2020
journal: "Advances in Neural Information Processing Systems (NeurIPS 2020)"
code: "https://github.com/hojonathanho/diffusion"
institution: "University of California, Berkeley"
state: "AI精读草稿，待人工复核"
---

# Summary

> **阅读范围与约定**：按本次阅读要求，全文不加入自主批判或自行提出的研究方向；`My Notes` 仅整理作者自己的贡献、局限与展望。这里的“最佳”“当时先进”均指论文发表时及论文所列实验范围。

#### 研究背景

生成对抗网络（GAN）、自回归模型、流模型、变分自编码器（VAE）以及基于能量和得分匹配的模型，已经能够合成质量较高的图像。本文研究的是此前由非平衡热力学思想启发的**扩散概率模型**：人为定义一个不断给数据添加少量高斯噪声的过程，再训练一个相反方向的马尔可夫链，使它从简单噪声逐步生成数据。作者指出，扩散模型容易定义且可高效训练，但此前尚未展示其生成高质量样本的能力。（§1，pp.1–2）

这个背景有两层技术含义。首先，直接建模复杂图像分布的困难，被分解成一系列相邻噪声水平之间的条件分布学习。其次，前向扩散并非随意的数据增强：它同时定义了潜变量模型中的近似后验，决定训练目标、逆向转移的尺度以及最终先验与数据之间的关系。因此，噪声调度、逆向高斯的参数化和训练损失需要一起设计。（§2–3）

论文还把样本质量与似然联系起来考察。作者报告，模型样本质量很好，但无损码长相对其他似然模型不具竞争力。为解释这种现象，论文将逆向生成理解为渐进解码，并分析哪些比特用于可见结构、哪些用于难以察觉的细节。（§4.3）

#### 研究问题

如何通过一个具有明确变分训练目标的有限步马尔可夫链，把高斯噪声转换为高质量图像？具体包括：如何选择逆向转移的预测对象；如何让不同噪声水平的去噪任务形成有效训练信号；如何理解扩散模型与去噪得分匹配、Langevin 动力学以及渐进压缩和自回归解码之间的关系。（§1–4）

#### 核心思路

1. 固定逐渐加噪的前向链，使数据在终点接近标准正态；利用闭式边缘分布直接采样任意噪声时刻。
2. 将负对数似然的变分上界拆成终点先验匹配、中间逆向转移匹配和最终离散解码三部分；前向过程在给定原图时的逆向后验可解析计算。
3. 把逆向均值改写为**预测加噪时使用的噪声**。同一个网络接收带噪图像和时间索引，输出噪声估计；对应变分项成为带时间权重的噪声均方误差。
4. 使用去掉该时间权重的简化目标。作者将它解释为对变分界重新加权，使网络更关注噪声较大、较困难的去噪任务；实验中该组合得到最佳样本质量。
5. 从噪声开始逐步执行逆向高斯采样；对中间状态进行原图预测，可以观察由粗到细的生成，并构造渐进压缩和潜空间插值的解释。

**总结概括：** DDPM 的关键链条是“固定扩散定义潜变量结构 → 可解析后验定义逐步训练目标 → 噪声预测参数化连接去噪得分匹配 → 简化加权改善样本质量”。生成过程、变分推断和去噪学习在同一模型中被联系起来，而高质量生成与最短无损码长并不是同一个优化结果。

# Key Findings

#### 实验设置与评估口径

| 项目                          | 数据与划分/设置                                            | 指标或评估方式                                            | 来源                   |
| --------------------------- | --------------------------------------------------- | -------------------------------------------------- | -------------------- |
| CIFAR10                     | 无条件生成，32 × 32；FID 默认参照训练集，另报告参照测试集的 FID；NLL 区分训练/测试 | IS ↑、FID ↓、NLL ↓（bits/dim）；IS 和 FID 用 50,000 张生成样本 | §4.1；附录 B，pp.5,15    |
| LSUN Bedroom / Church / Cat | 各数据集 256 × 256；沿用既有生成建模数据处理与划分惯例                    | FID ↓，50,000 张生成样本；StyleGAN2 评估代码                  | 表 3；附录 B，pp.13,15    |
| CelebA-HQ                   | 256 × 256，TensorFlow Datasets 提供的数据；论文未给独立 FID 表    | 生成、重建、插值、共享隐变量、近邻可视化                               | 图 1、7–9、11–12；附录 B–D |
| 扩散长度与噪声                     | 全部实验 1,000 步；前向方差线性从 0.0001 增至 0.02                 | 每次完整采样对应 1,000 次网络计算                               | §4，p.5               |
| 训练及选模                       | 最终实验各训练一次，在训练过程中评估                                  | 报告训练过程中 FID 最低时的样本质量与似然                            | 附录 B，p.15            |
| 硬件                          | TPU v3-8，作者称类似 8 张 V100 GPU                         | 速度与耗时见方法中的训练配置表                                    | 附录 B，p.14            |

IS 为 Inception Score，FID 为 Fréchet Inception Distance，NLL 为负对数似然。论文提供的是变分界对应的码长上界时，下表保留“≤”。IS 的“±”按论文原表保留，不额外指定原文未说明的统计含义。表中“—”表示该项未报告；消融表中的“—”有特殊含义，另作说明。条件与无条件模型分开标识，训练集参照和测试集参照的 FID 也分开列出。

#### 无条件 CIFAR10 上获得高质量样本，但最优样本目标与最优码长目标不同

原文表 1（p.5）的完整可编辑数据：

| 条件设置 | 模型 | IS ↑ | FID ↓（默认训练集参照） | NLL 测试 ↓（bits/dim） | NLL 训练 ↓（bits/dim） |
|---|---|---|---|---|---|
| 条件 | EBM [11] | 8.30 | 37.9 | — | — |
| 条件 | JEM [17] | 8.76 | 38.4 | — | — |
| 条件 | BigGAN [3] | 9.22 | 14.73 | — | — |
| 条件 | StyleGAN2 + ADA (v1) [29] | 10.06 | 2.67 | — | — |
| 无条件 | Diffusion (original) [53] | — | — | ≤ 5.40 | — |
| 无条件 | Gated PixelCNN [59] | 4.60 | 65.93 | 3.03 | 2.90 |
| 无条件 | Sparse Transformer [7] | — | — | 2.80 | — |
| 无条件 | PixelIQN [43] | 5.29 | 49.46 | — | — |
| 无条件 | EBM [11] | 6.78 | 38.2 | — | — |
| 无条件 | NCSNv2 [56] | — | 31.75 | — | — |
| 无条件 | NCSN [55] | 8.87 ± 0.12 | 25.32 | — | — |
| 无条件 | SNGAN [39] | 8.22 ± 0.05 | 21.7 | — | — |
| 无条件 | SNGAN-DDLS [4] | 9.09 ± 0.10 | 15.42 | — | — |
| 无条件 | StyleGAN2 + ADA (v1) [29] | 9.74 ± 0.05 | 3.26 | — | — |
| 无条件 | 本文：$L$，固定各向同性协方差 | 7.67 ± 0.13 | 13.51 | ≤ 3.70 | 3.69 |
| 无条件 | 本文：$L_{\mathrm{simple}}$ | 9.46 ± 0.11 | 3.17 | ≤ 3.75 | 3.72 |

| 补充对照（CIFAR10）         | 报告值/由表计算的绝对差 | 单位与含义                     | 来源       |
| --------------------- | ------------ | ------------------------- | -------- |
| 简化目标模型，以测试集为 FID 参照   | 5.24         | FID；不可当作训练集参照的同口径数值       | §4.1，p.5 |
| 简化目标相对原始 $L$ 的 FID 差  | −10.34       | FID 绝对差，由 3.17 − 13.51 得到 | 表 1      |
| 简化目标相对原始 $L$ 的测试码长上界差 | +0.05        | bits/dim，由 3.75 − 3.70 得到 | 表 1      |
| 本文原始 $L$ 的测试/训练码长差    | 0.01         | bits/dim，由 3.70 − 3.69 得到 | 表 1      |
| 本文简化目标的测试/训练码长差       | 0.03         | bits/dim，由 3.75 − 3.72 得到 | 表 1      |

作者的核心观察是：简化目标带来最好的样本质量，原始变分界则带来更短码长。论文的最佳无条件 FID 优于表中其他无条件结果，但条件 StyleGAN2 + ADA 的 FID 更低，且 IS 的排序并不完全相同。作者明确承认，模型的无损码长不如其他类型的似然生成模型；本节不把样本质量优势扩写成所有指标上的优势。（§4.1、§4.3）

![图 1：CelebA-HQ 与 CIFAR10 样本](<Assets/Denoising Diffusion Probabilistic Models/figure-1-aee5e07a80.png>)

图 1（原文 Figure 1，p.1）：左侧为 CelebA-HQ 样本，右侧为无条件 CIFAR10 样本，展示不同分辨率下的生成外观。

作者将较小的训练/测试码长差解释为模型未发生过拟合，并提供两类距离空间下的训练集近邻图。（§4.3；附录 D）

![图 12：CelebA-HQ 最近邻](<Assets/Denoising Diffusion Probabilistic Models/figure-12-aee5e07a80.png>)

图 12（原文 Figure 12，p.18）：最左列是生成图，其余列是训练集近邻；上、下两部分分别按像素空间和 Inception 特征空间检索。CelebA-HQ 的距离在面部周围 100 × 100 裁剪区域上计算。

![图 15：CIFAR10 最近邻](<Assets/Denoising Diffusion Probabilistic Models/figure-15-aee5e07a80.png>)

图 15（原文 Figure 15，p.21）：CIFAR10 的同类近邻展示，列含义与图 12 相同。

#### 噪声预测与简化目标的组合决定消融中的最佳样本质量

| 预测对象             | 目标及逆向协方差                     | IS ↑        | FID ↓ | 数据/来源               |
| ---------------- | ---------------------------- | ----------- | ----- | ------------------- |
| 后验均值 $\tilde\mu$ | $L$，学习对角协方差                  | 7.28 ± 0.10 | 23.69 | 无条件 CIFAR10；表 2，p.5 |
| 后验均值 $\tilde\mu$ | $L$，固定各向同性协方差                | 8.06 ± 0.09 | 13.22 | 同上                  |
| 后验均值 $\tilde\mu$ | 无权重均值平方误差                    | —           | —     | 同上；不稳定、样本差          |
| 噪声 $\epsilon$    | $L$，学习对角协方差                  | —           | —     | 同上；不稳定、样本差          |
| 噪声 $\epsilon$    | $L$，固定各向同性协方差                | 7.67 ± 0.13 | 13.51 | 同上                  |
| 噪声 $\epsilon$    | $L_{\mathrm{simple}}$，噪声平方误差 | 9.46 ± 0.11 | 3.17  | 同上                  |

原文表 2 说明，空缺项训练不稳定，生成样本差到分数超出表中合理展示范围，不是零分。按照作者对消融的解释：直接预测后验均值时，原始变分界有效，而简单去掉其权重并不能复制噪声预测的效果；固定方差并使用原始变分界时，两种预测参数化的结果相近；噪声预测与简化目标结合，才得到这组实验中的最佳样本质量。学习逆向方差在作者实验中导致不稳定或较差结果。（§4.2，p.6）

因此，这组实验支持的是论文所采用的**参数化和目标函数组合**。作者还在 §3.2 提到，早期尝试直接预测原图时样本更差，但未提供相应数值表。

#### 高分辨率 LSUN 结果与 ProgressiveGAN 相近

| 模型 | Bedroom FID ↓ | Church FID ↓ | Cat FID ↓ | 来源 |
|---|---|---|---|---|
| ProgressiveGAN [27] | 8.34 | 6.42 | 37.52 | 表 3，p.13 |
| StyleGAN [28] | 2.65 | 4.21* | 8.53* | 同上 |
| StyleGAN2 [30] | — | 3.86 | 6.93 | 同上 |
| 本文 $L_{\mathrm{simple}}$ | 6.36 | 7.89 | 19.75 | 同上 |
| 本文 $L_{\mathrm{simple}}$，大模型 | 4.90 | — | — | 同上 |

所有列对应 LSUN 256 × 256。星号按原表保留，表示该基线数值由 StyleGAN2 论文报告；其余基线由各自作者报告。论文将高分辨率结果概括为与 ProgressiveGAN 相似的样本质量，表中不同数据集的相对排序也不相同；本文没有在这张表上全面超过 StyleGAN 系列。（摘要；Extra information，p.13）

![图 3：LSUN Church 样本](<Assets/Denoising Diffusion Probabilistic Models/figure-3-aee5e07a80.png>)

图 3（原文 Figure 3，p.6）：LSUN Church 生成样本，数值见上表。

![图 4：LSUN Bedroom 样本](<Assets/Denoising Diffusion Probabilistic Models/figure-4-aee5e07a80.png>)

图 4（原文 Figure 4，p.6）：LSUN Bedroom 大模型生成样本。附录 Figure 16–19（pp.22–25）分别提供 Church、Bedroom 大模型、Bedroom 小模型、Cat 的扩展未经筛选样本；其报告 FID 已完整列于上表。

#### 码率失真揭示大部分无损码长用于难以察觉的细节

| CIFAR10 最佳样本质量模型的码长分解 | 数值 | 单位 | 来源 |
|---|---|---|---|
| 中间层与终点项作为码率 | 1.78 | bits/dim | §4.3，p.6 |
| 最终解码项作为失真代价 | 1.97 | bits/dim | 同上 |
| 对应图像重建误差 | 0.95 | RMSE，像素尺度 0–255 | 同上 |

这里的失真有两种表述：一是最终离散解码项的编码代价，单位 bits/dim；二是重建图像的 RMSE，单位是原像素尺度。作者据此指出，超过一半的无损码长用于难以察觉的失真，认为扩散模型具有适合有损压缩的归纳偏置。两种“失真”不是可以直接相加比较的同一单位。（§4.3）

原文表 4（p.13），对应 CIFAR10 测试集；表头的时间计数为 $T-t+1$，而图 5 横轴标作 $T-t$，此处分别保留原文写法：

| 逆向过程时间 $T-t+1$ | 码率 ↓（bits/dim） | 失真 ↓（RMSE，0–255） |
|---|---|---|
| 1000 | 1.77581 | 0.95136 |
| 900 | 0.11994 | 12.02277 |
| 800 | 0.05415 | 18.47482 |
| 700 | 0.02866 | 24.43656 |
| 600 | 0.01507 | 30.80948 |
| 500 | 0.00716 | 38.03236 |
| 400 | 0.00282 | 46.12765 |
| 300 | 0.00081 | 54.18826 |
| 200 | 0.00013 | 60.97170 |
| 100 | 0.00000 | 67.60125 |

低码率区间中重建误差迅速下降，随后大量比特用于继续削减细小误差。这是作者关于“视觉质量与无损码长不一致”的进一步解释。表内的零按原文精度保留，不解释为精确数学零。

![图 5：码率失真与逆向时间](<Assets/Denoising Diffusion Probabilistic Models/figure-5-aee5e07a80.png>)

图 5（原文 Figure 5，p.7）：左图为失真随逆向步数变化，中图为累计码率，右图为码率失真曲线。**作者在 p.13 特别说明，渐进压缩仅为概念验证**：Algorithms 3–4 依赖的 minimal random coding 等程序在高维数据上不可实用，因此这些算法解释了变分界，尚不是实际压缩系统。

#### 生成从粗到细展开，中间隐变量保留高层属性

![图 6：CIFAR10 渐进生成](<Assets/Denoising Diffusion Probabilistic Models/figure-6-aee5e07a80.png>)

图 6（原文 Figure 6，p.7）：从左到右显示逆向过程中对最终原图的预测，而非直接显示每一步带噪状态。作者观察到，大尺度图像特征先出现，细节最后出现；Figure 14（p.20）给出扩展样本。

![图 10：渐进生成质量曲线](<Assets/Denoising Diffusion Probabilistic Models/figure-10-aee5e07a80.png>)

图 10（原文 Figure 10，p.16）：IS 与 FID 随逆向步数变化，和由粗到细的可视化配合阅读。原文未提供曲线逐点数据，因此这里只保留原图，不从图上估读数值。

![图 7：共享中间隐变量的多次采样](<Assets/Denoising Diffusion Probabilistic Models/figure-7-aee5e07a80.png>)

图 7（原文 Figure 7，p.7；机制说明见附录 D，p.15）：每组右下角为共享状态，其余三个象限是从该状态继续独立逆向采样的结果；最右组是共享 $x_0$ 的终点对照。越靠近图像端，重复采样越保持细节；较早的中间状态已经约束高层属性。作者列出的共享属性包括性别呈现、发色、眼镜、饱和度、姿态与表情，并将这一现象谨慎联系到 conceptual compression，而非给出额外定量结论。分叉时刻及符号在方法部分完整列出。

# Methodology

#### 总体架构

DDPM 是一个潜变量生成模型。原图为 $x_0$，其数据分布为 $q(x_0)$；$x_1,\ldots,x_T$ 是与图像**维度相同**的潜变量。对彩色图像，可将它们看作具有 $H\times W\times3$ 个坐标的张量，论文用 $D$ 表示数据维数。$t$ 是离散扩散时间，$T$ 是总步数，$\theta$ 是逆向网络参数；$I$ 是对应维度的单位矩阵。

![图 2：前向与逆向链](<Assets/Denoising Diffusion Probabilistic Models/figure-2-aee5e07a80.png>)

图：实线是从噪声向图像的逆向生成，虚线是给数据加噪的前向过程。图中的链从左至右是 $x_T\to\cdots\to x_t\to x_{t-1}\to\cdots\to x_0$；两条相邻转移分别记为 $p_\theta(x_{t-1}\mid x_t)$ 与 $q(x_t\mid x_{t-1})$。

潜变量边缘化和起始先验在原文中无编号：

<!-- source-eq: latent-definition -->
$$
p_\theta(x_0):=\int p_\theta(x_{0:T})\,\mathrm d x_{1:T},
\qquad x_0\sim q(x_0),
\qquad p(x_T)=\mathcal N(x_T;0,I).
$$

$x_{0:T}$ 表示整个状态序列；$\mathcal N(x;\mu,\Sigma)$ 表示在 $x$ 处取值的高斯密度，均值为 $\mu$、协方差为 $\Sigma$。生成时只需从标准正态先验抽取 $x_T$，再沿逆向链执行条件采样，不必直接计算高维积分。

<!-- source-eq: eq-1 -->
$$
\begin{aligned}
p_\theta(x_{0:T})&:=p(x_T)\prod_{t=1}^{T}p_\theta(x_{t-1}\mid x_t),\\
p_\theta(x_{t-1}\mid x_t)&:=\mathcal N\!\left(x_{t-1};\mu_\theta(x_t,t),\Sigma_\theta(x_t,t)\right).
\end{aligned}
\tag{1}
$$

均值函数 $\mu_\theta$ 和协方差函数 $\Sigma_\theta$ 指定一步逆向转移。马尔可夫性意味着生成下一状态只显式依赖当前状态和时间；同一个神经网络通过时间条件处理所有步。论文随后固定协方差，把主要学习任务放在均值的噪声预测参数化上。原文对高斯逆向的依据是：当每步前向高斯噪声足够小时，逆向转移可以采用相同的高斯函数形式。（§2–3）

#### 前向扩散：逐步破坏信号与任意时刻的闭式采样

前向分布 $q(x_{1:T}\mid x_0)$ 是给定原图后的一条加噪链。每一步把已有信号乘以缩放系数，再加入方差受控的高斯噪声：

<!-- source-eq: eq-2 -->
$$
\begin{aligned}
q(x_{1:T}\mid x_0)&:=\prod_{t=1}^{T}q(x_t\mid x_{t-1}),\\
q(x_t\mid x_{t-1})&:=\mathcal N\!\left(x_t;\sqrt{1-\beta_t}\,x_{t-1},\beta_t I\right).
\end{aligned}
\tag{2}
$$

$\beta_1,\ldots,\beta_T$ 是噪声方差调度。$\sqrt{1-\beta_t}$ 的作用不是单纯添加噪声，而是同步衰减原有信号；作者在附录 C 强调，这避免了不断加噪时尺度持续增大，使逆向网络在各个时间接触到尺度一致的输入。

定义单步信号保留系数和累积信号保留系数：

<!-- source-eq: alpha-definition -->
$$
\alpha_t:=1-\beta_t,
\qquad
\bar\alpha_t:=\prod_{s=1}^{t}\alpha_s.
$$

这里 $s$ 是乘积中的时间索引。$\alpha_t$ 与 $\bar\alpha_t$ 的区别必须保留：前者描述一步，后者描述从数据到第 $t$ 步的累积作用。由高斯链可以直接写出任意时间的边缘条件分布：

<!-- source-eq: eq-4 -->
$$
q(x_t\mid x_0)=\mathcal N\!\left(x_t;\sqrt{\bar\alpha_t}\,x_0,(1-\bar\alpha_t)I\right).
\tag{4}
$$

因此，无须真的执行前 $t$ 次加噪就能得到训练输入。原文 §3.2 对式 (4) 使用如下重参数化：

<!-- source-eq: forward-reparameterization -->
$$
x_t(x_0,\epsilon)=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,
\qquad \epsilon\sim\mathcal N(0,I).
$$

$\epsilon$ 与 $x_0$ 具有相同维度；它是这次闭式采样使用的标准高斯噪声。式中第一项携带衰减后的原图，第二项是从数据时刻到 $t$ 的**累积噪声表示**。训练网络预测的是这里的 $\epsilon$，并非必须逐步记录并预测某个单步噪声。闭式采样使训练可随机抽取时间，直接构造对应噪声难度的监督样本。（§2，p.2；§3.2，p.3）

#### 变分推断：为什么训练目标可以分解为逐步去噪

模型要增大数据的边缘似然，但其定义包含对整个潜变量序列的积分。论文使用前向链作为近似后验，通过变分界训练。式中的 $\mathbb E_q$ 表示对数据及相应前向状态的联合采样取期望；$\log$ 构成对数似然，报告 bits/dim 时换算为比特并除以数据维数。

<!-- source-eq: eq-3 -->
$$
\begin{aligned}
\mathbb E[-\log p_\theta(x_0)]
&\leq \mathbb E_q\!\left[-\log\frac{p_\theta(x_{0:T})}{q(x_{1:T}\mid x_0)}\right]
=\mathbb E_q\!\left[-\log p(x_T)-\sum_{t\geq1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_t\mid x_{t-1})}\right]
=:L.
\end{aligned}
\tag{3}
$$

$L$ 是负对数似然的上界；最小化它等价于最大化相应的 evidence lower bound（ELBO）。原文简写的 $\sum_{t\geq1}$ 在这条有限链内表示 $t=1,\ldots,T$，$\sum_{t>1}$ 表示 $t=2,\ldots,T$。随机抽取某些时间项可以进行随机梯度优化，但直接用路径上的对数比估计会有较高方差。论文将其改写为：

<!-- source-eq: eq-5 -->
$$
L=\mathbb E_q\!\left[
\underbrace{D_{\mathrm{KL}}\!\left(q(x_T\mid x_0)\,\Vert\,p(x_T)\right)}_{L_T}
+\sum_{t>1}\underbrace{D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t,x_0)\,\Vert\,p_\theta(x_{t-1}\mid x_t)\right)}_{L_{t-1}}
+\underbrace{\left(-\log p_\theta(x_0\mid x_1)\right)}_{L_0}
\right].
\tag{5}
$$

$D_{\mathrm{KL}}$ 是 Kullback–Leibler 散度。最后一项整体是 $L_0=-\log p_\theta(x_0\mid x_1)$，负号属于解码损失定义的一部分。三类项各有职责：$L_T$ 匹配扩散终点和先验；$L_{t-1}$ 让生成模型的一步逆向分布匹配给定原图后的前向后验；$L_0$ 把接近干净的状态解码成离散像素。

这个重写的关键在于中间项比较的是 $q(x_{t-1}\mid x_t,x_0)$，而不是难以直接获得的 $q(x_{t-1}\mid x_t)$。训练时原图已知，因而可以构造可解析的监督后验；生成时网络只能看到 $x_t$ 和 $t$，学习从这些可用输入预测逆向转移。两者在模型定义中各司其职。（§2，p.3；完整代数见后文附录 A）

#### 可解析后验：监督逆向一步的高斯分布

在原图和当前带噪图都已知时，前一步的条件分布仍为高斯：

<!-- source-eq: eq-6 -->
$$
q(x_{t-1}\mid x_t,x_0)=\mathcal N\!\left(x_{t-1};\tilde\mu_t(x_t,x_0),\tilde\beta_t I\right).
\tag{6}
$$

<!-- source-eq: eq-7 -->
$$
\begin{aligned}
\tilde\mu_t(x_t,x_0)
&:=\frac{\sqrt{\bar\alpha_{t-1}}\,\beta_t}{1-\bar\alpha_t}x_0
+\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})}{1-\bar\alpha_t}x_t,\quad
\tilde\beta_t:=\frac{1-\bar\alpha_{t-1}}{1-\bar\alpha_t}\beta_t.
\end{aligned}
\tag{7}
$$

$\tilde\mu_t$ 和 $\tilde\beta_t$ 分别是这个后验的均值和标量方差；上标波浪号标明它们是由前向过程推导出的量，不是独立学习的网络。均值由已知原图 $x_0$ 与当前状态 $x_t$ 组成，两部分系数随时间变化；方差只依赖噪声调度。因而式 (5) 中每个中间 KL 都是两个高斯分布之间的 KL，可用闭式计算。作者称这种处理为 Rao–Blackwell 化：将能解析消去的随机性积分掉，避免对这些量做高方差的蒙特卡洛估计。（§2，p.3）

需要区分：$\tilde\mu_t(x_t,x_0)$ 在训练中可计算，因为 $x_0$ 已知；$\mu_\theta(x_t,t)$ 是生成时可用的预测。后者的任务是从带噪观测中学习足以确定逆向均值的信息。

#### 固定前向方差与终点先验

尽管前向方差原则上可以通过重参数化学习，本文将其固定。于是 $q$ 不含可训练参数，式 (5) 的 $L_T$ 对 $\theta$ 为常数，训练时可以忽略。忽略梯度贡献并不等于删除模型的终点匹配要求：调度本身必须让扩散终点接近标准正态。（§3.1，p.3）

<!-- source-eq: prior-small-kl -->
$$
T=1000,\qquad \beta_1=10^{-4},\qquad\beta_T=0.02,
\qquad
L_T=D_{\mathrm{KL}}\!\left(q(x_T\mid x_0)\,\Vert\,\mathcal N(0,I)\right)
\approx10^{-5}\ \text{bits/dim}\approx0.
$$

$\beta_t$ 从首端到末端线性增加。作者选择这些值是为了相对缩放到 $[-1,1]$ 的数据保持每步噪声较小，同时尽量降低终点的信噪比。小步长使高斯逆向近似适用；终点信号几乎消失则让生成时采用的先验和前向终点分布接近。这两点分别作用于一步转移和整条链的起点。（§4，p.5；附录 C，p.15）

#### 逆向过程：固定方差与均值预测

对于 $1<t\leq T$，本文将逆向协方差设为不学习、仅随时间变化的各向同性常数：

<!-- source-eq: fixed-variance -->
$$
\begin{aligned}
\Sigma_\theta(x_t,t)&=\sigma_t^2I,\quad
p_\theta(x_{t-1}\mid x_t)=\mathcal N\!\left(x_{t-1};\mu_\theta(x_t,t),\sigma_t^2I\right),\quad
\sigma_t^2=\beta_t
\text{或}
\sigma_t^2=\tilde\beta_t=\frac{1-\bar\alpha_{t-1}}{1-\bar\alpha_t}\beta_t.
\end{aligned}
$$

$\sigma_t$ 是采样标准差，不能与方差 $\sigma_t^2$ 混用。作者报告上述两种固定方差选择结果相近：$\sigma_t^2=\beta_t$ 对 $x_0\sim\mathcal N(0,I)$ 最优，$\sigma_t^2=\tilde\beta_t$ 对 $x_0$ 确定为单个点最优。作者将它们解释为坐标方差为一的数据所对应的逆向熵上下界的两个极端选择。这里的结论针对中间逆向步；$t=1$ 的离散解码器另行定义。（§3.2，p.3）

当方差固定时，依赖均值的高斯 KL 项化为：

<!-- source-eq: eq-8 -->
$$
L_{t-1}=\mathbb E_q\!\left[
\frac{1}{2\sigma_t^2}\left\lVert\tilde\mu_t(x_t,x_0)-\mu_\theta(x_t,t)\right\rVert^2
\right]+C.
\tag{8}
$$

$C$ 是不依赖 $\theta$ 的常数；$\lVert\cdot\rVert^2$ 为所有数据坐标上的平方欧氏范数。式 (8) 说明，最直接的学习方式是预测后验均值，并按该步逆向方差的倒数加权误差。本文不是在这一点停止，而是把同一均值改写成预测噪声的形式。

表 2 中无权重消融的符号也保留如下：

<!-- source-eq: ablation-objectives -->
$$
\left\lVert\tilde\mu-\tilde\mu_\theta\right\rVert^2,
\qquad
\left\lVert\tilde\epsilon-\epsilon_\theta\right\rVert^2\ (L_{\mathrm{simple}}).
$$

第一式是原表对直接后验均值预测的简写；第二式在 PDF 表 2 中把目标噪声排作 $\tilde\epsilon$，而正式定义式 (14) 与 Algorithm 1 使用 $\epsilon$。原文未为此处 $\tilde\epsilon$ 另作定义，下文严格以正式目标中的 $\epsilon$ 解释噪声预测。学习对角协方差的消融用 $\Sigma_\theta(x_t)$ 表示其网络参数化。（表 2，p.5；§4.2，p.6）

#### 噪声预测参数化：从后验均值到去噪误差

先把式 (4) 中的原图用当前状态与加噪噪声表示，再代入后验均值。原文展开为两个连续等式：

<!-- source-eq: eq-9 -->
$$
\begin{aligned}
L_{t-1}-C
=\mathbb E_{x_0,\epsilon}\!\Bigg[
\frac{1}{2\sigma_t^2}\Bigg\lVert
&\tilde\mu_t\!\left(x_t(x_0,\epsilon),
\frac{1}{\sqrt{\bar\alpha_t}}\left(x_t(x_0,\epsilon)-\sqrt{1-\bar\alpha_t}\,\epsilon\right)\right)
-\mu_\theta(x_t(x_0,\epsilon),t)
\Bigg\rVert^2\Bigg].
\end{aligned}
\tag{9}
$$

第二个参数是由前向重参数化解出的 $x_0$。将式 (7) 的两个线性系数合并后，得到：

<!-- source-eq: eq-10 -->
$$
L_{t-1}-C
=\mathbb E_{x_0,\epsilon}\!\left[
\frac{1}{2\sigma_t^2}
\left\lVert
\frac{1}{\sqrt{\alpha_t}}\left(x_t(x_0,\epsilon)-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\epsilon\right)
-\mu_\theta(x_t(x_0,\epsilon),t)
\right\rVert^2
\right].
\tag{10}
$$

因此模型的均值目标是以下量，原文在式 (11) 前再次明确写出：

<!-- source-eq: noise-target -->
$$
\frac{1}{\sqrt{\alpha_t}}\left(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\epsilon\right).
$$

$x_t$ 已经是网络输入，未知部分集中在噪声 $\epsilon$。这启发作者让网络输出 $\epsilon_\theta$，再通过固定的系数映射得到逆向均值：

<!-- source-eq: eq-11 -->
$$
\begin{aligned}
\mu_\theta(x_t,t)
&=\tilde\mu_t\!\left(x_t,
\frac{1}{\sqrt{\bar\alpha_t}}\left(x_t-\sqrt{1-\bar\alpha_t}\,\epsilon_\theta(x_t)\right)\right)=\frac{1}{\sqrt{\alpha_t}}\left(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\epsilon_\theta(x_t,t)\right).
\end{aligned}
\tag{11}
$$

第一行按原文保留 $\epsilon_\theta(x_t)$ 的时间省略写法，第二行显式给出 $t$；两者指同一时间条件网络。它先用预测噪声推算原图，再通过后验均值公式构造下一步的均值。生成分布仍然是式 (1) 中的条件高斯；改变的是它的参数化，模型并未因此变成另一个独立的模型族。（§3.2，p.4）

把式 (11) 代回式 (10)，$x_t$ 项相消，得到原文的带权重噪声误差：

<!-- source-eq: eq-12 -->
$$
\mathbb E_{x_0,\epsilon}\!\left[
\frac{\beta_t^2}{2\sigma_t^2\alpha_t(1-\bar\alpha_t)}
\left\lVert
\epsilon-\epsilon_\theta\!\left(\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,t\right)
\right\rVert^2
\right].
\tag{12}
$$

式 (12) 等于该步的 $L_{t-1}-C$。每个时间的系数同时包含前向单步方差、逆向方差、单步信号保留和累计噪声量；它不是任意加入的超参数，而是高斯 KL 在噪声参数化下的结果。

作者将它与多噪声尺度的 denoising score matching（去噪得分匹配）联系起来。得分是对数密度关于输入的梯度；本文的去噪网络提供与这种方向有关的信息。论文在这里给出的严格代数关系，是噪声平方误差与逆向高斯变分项的关系；与 Langevin 动力学的采样联系由下一节的更新形式体现。作者的表述是“resembling”去噪得分匹配与 Langevin 动力学，并且明确这是用变分推断训练有限步采样链的边缘分布。（§3.2）

#### 数据缩放、离散解码器与最后一步

原图的像素是整数，线性缩放后送入扩散过程：

<!-- source-eq: pixel-scaling -->
$$
\{0,1,\ldots,255\}\ \longrightarrow\ [-1,1],
\qquad
\mathcal N\!\left(x_0;\mu_\theta(x_1,1),\sigma_1^2I\right).
$$

最后一个高斯用于构造**离散概率**，而不是直接把连续密度当作像素概率。对于每个像素坐标，在该离散值对应的区间上积分，然后将各坐标概率相乘：

<!-- source-eq: eq-13 -->
$$
\begin{aligned}
p_\theta(x_0\mid x_1)
&=\prod_{i=1}^{D}\int_{\delta_-(x_0^i)}^{\delta_+(x_0^i)}
\mathcal N\!\left(x;\mu_\theta^i(x_1,1),\sigma_1^2\right)\,\mathrm dx,\\
\delta_+(x)&=
\begin{cases}
\infty,&x=1,\\
x+\frac{1}{255},&x<1,
\end{cases}
\qquad
\delta_-(x)=
\begin{cases}
-\infty,&x=-1,\\
x-\frac{1}{255},&x>-1.
\end{cases}
\end{aligned}
\tag{13}
$$

$D$ 是像素坐标总数，上标 $i$ 表示取第 $i$ 个坐标；积分中的 $x$ 是标量积分变量。缩放后相邻像素值间距为 $2/255$，所以内点区间半宽为 $1/255$；端点把高斯尾部都收进去。坐标乘积表示在给定 $x_1$ 后的独立离散解码器。

这一设计使变分界可解释为离散数据的无损码长，不必额外向数据加去量化噪声，也不必把线性缩放的 Jacobian 加入对数似然。最终展示样本时，作者无噪声地显示 $\mu_\theta(x_1,1)$。论文提出可以换用更强的条件自回归解码器，但把它留作未来工作。（§3.3，p.4）

#### 简化训练目标：重新分配不同噪声水平的权重

使用式 (12) 和式 (13) 已经能够训练原始变分界。论文进一步发现，下面的目标更简单，并在实验中带来更好的样本质量：

<!-- source-eq: eq-14 -->
$$
L_{\mathrm{simple}}(\theta):=
\mathbb E_{t,x_0,\epsilon}\!\left[
\left\lVert\epsilon-\epsilon_\theta\!\left(
\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,t
\right)\right\rVert^2
\right].
\tag{14}
$$

时间和噪声的采样分布为：

<!-- source-eq: uniform-time -->
$$
t\sim\operatorname{Uniform}(\{1,\ldots,T\}),
\qquad x_0\sim q(x_0),
\qquad\epsilon\sim\mathcal N(0,I).
$$

对于 $t>1$，式 (14) 去掉了式 (12) 的时间系数，因此相对于原始变分界，它改变了各时间去噪任务的相对重要性。对于 $t=1$，作者把它解释为：将式 (13) 中的积分近似为高斯密度乘以区间宽度，并忽略 $\sigma_1^2$ 和边界效应后，对应的 $L_0$ 形式。$L_T$ 不出现，是因为固定前向方差后它不随模型参数变化。（§3.4，p.5）

**“噪声 MSE 不加权”与“变分界重新加权”同时成立。** 以噪声误差自身为基准，各时间不再乘式 (12) 的系数；以原始变分界为基准，各时间项的权重则已经被改变。作者指出，在本文的噪声调度下，这种改变相对下调了较小 $t$ 的项：小 $t$ 只需去除极少噪声，而更大的 $t$ 是更困难的去噪任务。作者把样本质量改善与这种重心变化联系起来，同时用表 1 保留了码长变差的结果。

#### 完整训练与采样算法

**Algorithm 1：训练（p.4）。** 重复以下操作直到收敛：从数据分布取 $x_0$，均匀采样时间 $t$，采样标准高斯噪声 $\epsilon$，用闭式前向公式构造 $x_t$，然后沿下式梯度做梯度下降：

<!-- source-eq: training-gradient -->
$$
\nabla_\theta
\left\lVert
\epsilon-\epsilon_\theta\!\left(\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon,t\right)
\right\rVert^2.
$$

这一步只需针对抽中的时间计算一次网络。多次训练迭代覆盖不同噪声水平，网络参数在所有时间共享。监督目标是构造输入时已知的 $\epsilon$；原图通过带噪输入进入网络，而不是作为额外条件提供。

**Algorithm 2：采样（p.4）。** 从先验采样 $x_T$，按 $t=T,\ldots,1$ 倒序更新，最后返回 $x_0$：

<!-- source-eq: sampling-update -->
$$
\begin{aligned}
x_T&\sim\mathcal N(0,I),\\
z&\sim\mathcal N(0,I)\quad(t>1),
\qquad z=0\quad(t=1),\\
x_{t-1}
&=\frac{1}{\sqrt{\alpha_t}}\left(x_t-\frac{1-\alpha_t}{\sqrt{1-\bar\alpha_t}}\epsilon_\theta(x_t,t)\right)+\sigma_t z\\
&=\frac{1}{\sqrt{\alpha_t}}\left(x_t-\frac{\beta_t}{\sqrt{1-\bar\alpha_t}}\epsilon_\theta(x_t,t)\right)+\sigma_t z.
\end{aligned}
$$

第一种系数写法来自 Algorithm 2，第二种来自 §3.2，二者因 $1-\alpha_t=\beta_t$ 完全相同。$z$ 是该次逆向转移新抽取的标准高斯随机向量，与用于构造训练样本的 $\epsilon$ 角色不同。均值项实施去噪，随机项使转移符合模型定义的条件高斯；最后一步令 $z=0$，与无噪声显示解码均值一致。

**训练和生成的计算路径不同。** 训练用闭式分布直接跳到随机时间；生成必须按本文定义逐步执行完整逆向链。网络输出的是噪声估计，采样公式负责把它变成图像状态更新。作者指出，该更新形似 Langevin 动力学；其系数由前向调度推导而来，不是训练结束后独立指定。（§3.2；附录 C）

#### 网络结构、训练策略与数据构建

逆向网络采用基于 Wide ResNet 的 U-Net，沿用类似无掩码 PixelCNN++ 的骨架，并用 group normalization（组归一化）替代 weight normalization 以简化实现。每个分辨率级别都有两个卷积残差块，在 16 × 16 分辨率的卷积块之间插入自注意力。扩散时间通过 Transformer 的正弦位置嵌入加入每个残差块，使同一网络能够区分不同噪声尺度。（§4；附录 B，pp.14–15）

| 配置 | CIFAR10 | CelebA-HQ / LSUN 常规模型 | LSUN Bedroom 大模型 |
|---|---|---|---|
| 图像大小 | 32 × 32 | 256 × 256 | 256 × 256 |
| 特征图分辨率级别 | 4 级，从 32 × 32 到 4 × 4 | 6 级 | 沿用高分辨率骨架并增加通道数 |
| 每级卷积残差块 | 2 | 2 | 2 |
| 参数量 | 35.7 million | 114 million | 约 256 million |
| batch size | 128 | 64 | 高分辨率设置 |
| 学习率 | $2\times10^{-4}$ | $2\times10^{-5}$ | 高分辨率设置 |
| dropout | 0.1 | 0 | 0 |
| 随机水平翻转 | 使用 | 除 LSUN Bedroom 外使用 | 不使用 |
| 优化器 | Adam，其他超参数用标准值 | 同左 | 同左 |
| EMA 衰减 | 0.9999 | 0.9999 | 0.9999 |

附录 B 中以公式形式出现的选值与搜索集合汇总如下；这些是本文报告的具体实验配置，不是另外提出的调参建议：

<!-- source-eq: appendix-b-hyperparameters -->
$$
\begin{gathered}
T=1000,\qquad L_T\approx0,
\qquad \beta_1=10^{-4},\quad\beta_T=0.02,\\
\text{dropout 候选}=\{0.1,0.2,0.3,0.4\},\\
\text{learning rate}=2\times10^{-4}\ (32\times32),
\qquad2\times10^{-5}\ (256\times256),\\
\text{EMA decay}=0.9999.
\end{gathered}
$$

作者在常数、线性、二次噪声调度中选择，候选均要求终点 KL 近似为零；总扩散长度没有搜索。大部分超参数搜索针对 CIFAR10 样本质量，随后转用到其他数据集。CIFAR10 上不使用 dropout 时，作者观察到类似未正则化 PixelCNN++ 过拟合的样本瑕疵；水平翻转略有帮助。其他数据集的 dropout 未搜索而直接置零。早期比较过 Adam 与 RMSProp 后采用 Adam；高分辨率图像用较大学习率时不稳定，因此降低学习率。batch size 和 EMA 衰减没有搜索。（附录 B）

| 数据集/任务 | 训练步数或速度 | 批次采样耗时 | 来源 |
|---|---|---|---|
| CIFAR10 | 800k 步；21 steps/s；约 10.6 小时完成 | 256 张用 17 秒 | 附录 B，p.14 |
| CelebA-HQ | 0.5M 步 | 常规高分辨率模型：128 张用 300 秒 | 同上 |
| LSUN Bedroom 常规模型 | 2.4M 步 | 同上 | 同上 |
| LSUN Cat | 1.8M 步 | 同上 | 同上 |
| LSUN Church | 1.2M 步 | 同上 | 同上 |
| LSUN Bedroom 大模型 | 1.15M 步 | 未单列大模型耗时 | 同上 |
| CelebA-HQ / LSUN 常规模型训练速度 | 2.2 steps/s，batch size 64 | — | 同上 |

训练与采样速度均为论文在 TPU v3-8 上的报告值。数据方面，CIFAR10 与 CelebA-HQ 由 TensorFlow Datasets 载入，LSUN 按 StyleGAN 代码准备；划分或不划分的方式沿用对应数据集在生成建模中的惯例。作者没有在本文另列全部划分样本数，笔记也不补入外部数值。CIFAR10 的 IS 使用 OpenAI 原始代码、FID 使用 TTUR 代码；LSUN FID 使用 StyleGAN2 代码。最终实验各训练一次，在训练过程中评估，并报告最低 FID 对应的指标与似然。（附录 B，p.15）

#### 渐进编码、重建与码率失真

论文把变分界理解为发送图像所需的码长。若接收端逐步获得中间状态，它可以在尚未收到原图全部信息时重建图像。首先，将中间 KL 与终点 KL 对应的总量看作码率，将最后一步解码代价看作失真；图像重建误差另用 RMSE 表示。（§4.3，pp.6–7）

<!-- source-eq: compression-rate-distortion -->
$$
\text{rate}:L_1+\cdots+L_T,
\qquad \text{distortion cost}:L_0,
\qquad
\operatorname{RMSE}=\sqrt{\frac{\lVert x_0-\hat x_0\rVert^2}{D}}.
$$

码率按每维比特报告，RMSE 在原像素 $[0,255]$ 尺度计算。这里 $\hat x_0$ 是对原图的估计，$D$ 与离散解码器中的数据维数一致。

Algorithms 3–4 假设可以使用如下通信原语：接收者事先只知道分布 $p$，发送者能够从另一个分布 $q$ 采样，并按约等于 KL 的平均比特代价让接收者得到同一个样本：

<!-- source-eq: compression-primitive -->
$$
x\sim q(x),
\qquad
\text{平均发送代价}\approx D_{\mathrm{KL}}\!\left(q(x)\,\Vert\,p(x)\right)\ \text{bits}.
$$

本段中的 $p,q,x$ 是通信原语的一般分布和样本符号，不限定为特定扩散时刻；以 bits 计量时使用相应比特单位的 KL。作者举出 minimal random coding 作为这种原语的例子。

**Algorithm 3：发送原图（p.6）。** 依次发送以下状态：

<!-- source-eq: algorithm-3 -->
$$
\begin{aligned}
&x_T\sim q(x_T\mid x_0), &&\text{使用 }p(x_T)\text{ 发送};\\
&t=T-1,\ldots,2,1:\quad
x_t\sim q(x_t\mid x_{t+1},x_0),
&&\text{使用 }p_\theta(x_t\mid x_{t+1})\text{ 发送};\\
&x_0, &&\text{使用 }p_\theta(x_0\mid x_1)\text{ 发送}.
\end{aligned}
$$

**Algorithm 4：接收（p.6）。** 按相同顺序利用共享模型解码：

<!-- source-eq: algorithm-4 -->
$$
\begin{aligned}
&\text{使用 }p(x_T)\text{ 接收 }x_T;\\
&t=T-1,\ldots,1,0:\quad
\text{使用 }p_\theta(x_t\mid x_{t+1})\text{ 接收 }x_t;\\
&\text{返回 }x_0.
\end{aligned}
$$

发送端拥有原图，因此中间状态可从含 $x_0$ 的后验取样；接收端不拥有原图，只依靠已经收到的下一噪声状态和共享逆向模型。各层 KL 代价与末端解码代价相加，期望总码长就是式 (5)。这解释了为何变分界中的每一项都对应一段渐进信息传输。

接收到任意状态 $x_t$ 后，接收者可利用噪声预测估计原图：

<!-- source-eq: eq-15 -->
$$
x_0\approx\hat x_0=
\frac{x_t-\sqrt{1-\bar\alpha_t}\,\epsilon_\theta(x_t)}{\sqrt{\bar\alpha_t}}.
\tag{15}
$$

式 (15) 来自式 (4) 的重参数化，把实际噪声替换成预测噪声。这里原文再次省略网络的时间参数。图 5 中每个时刻的码率为到该时刻已经接收的累计比特数，失真为此式重建对应的 RMSE。作者也说明，可以使用随机重建 $x_0\sim p_\theta(x_0\mid x_t)$，但为便于评估失真，本节没有采用这种随机方式。

把编码所需的比特换成随机比特，就得到渐进无条件生成的理解：按 Algorithm 2 采样，同时用式 (15) 观察最终图像的当前预测。图 6、10、14 展示这一过程。需要同时保留作者在 p.13 的限定：这种编码是对变分界的概念解释，依赖的通信原语在高维情况下不可实用，尚不是实际压缩系统。

#### 与自回归解码的联系

附录 A 将同一个变分界改写为不以原图为条件的反向分布匹配：

<!-- source-eq: eq-16 -->
$$
L=D_{\mathrm{KL}}\!\left(q(x_T)\,\Vert\,p(x_T)\right)
+\mathbb E_q\!\left[\sum_{t\geq1}D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t)\,\Vert\,p_\theta(x_{t-1}\mid x_t)\right)\right]
+H(x_0).
\tag{16}
$$

$H(x_0)$ 是数据分布的熵；$q(x_T)$ 是对原图分布平均后的终点边缘分布，而 $q(x_T\mid x_0)$ 是给定某张原图的条件分布。两种 $q$ 不能互换。作者明确指出这种改写不便于实际估计，其用途是概念分析，而不是取代可训练的式 (5)。（§4.3；附录 A）

为了看出与自回归的联系，作者考虑一个特殊的掩码前向过程：总步数等于数据维度，每步遮掉一个坐标；终点是空白图像；逆向条件分布假设完全有表达能力。在这个构造中：

<!-- source-eq: autoregressive-mask -->
$$
\begin{gathered}
T=D,\qquad q(x_t\mid x_0)\text{ 将 }x_0\text{ 的前 }t\text{ 个坐标遮住},\\
q(x_t\mid x_{t-1})\text{ 遮住第 }t\text{ 个坐标},
\qquad p(x_T)\text{ 的全部质量在空白图像上},\\
D_{\mathrm{KL}}\!\left(q(x_T)\,\Vert\,p(x_T)\right)=0,\\
\min_\theta D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t)\,\Vert\,p_\theta(x_{t-1}\mid x_t)\right).
\end{gathered}
$$

最后一个目标会训练模型原样复制坐标 $t+1,\ldots,T$，并在这些坐标条件下预测第 $t$ 个坐标，这就是一种自回归模型训练。这里 $T$ 作为坐标上限，是因为此特殊构造取了 $T=D$；它不是通常高斯 DDPM 的必要条件。

因此，作者把高斯扩散解释为具有广义比特顺序的自回归式解码。其“顺序”无法仅通过重排图像坐标表达：每一步恢复的是分布在整张图上的部分信息。作者推测，加高斯噪声对图像可能比掩码更自然，因而可能带来有利的归纳偏置；此处保留其推测语气。高斯扩散的长度不必等于图像维数：本文 $T=1000$，小于 $32\times32\times3$ 或 $256\times256\times3$ 的维数。作者提出，较短链可用于更快采样，较长链可用于增强表达能力，但本文所有实验使用相同链长。（§4.3，pp.7–8）

#### 潜空间插值与粒度控制

前向扩散也可以用作随机编码器：把两张原图分别编码到同一噪声时刻，在该层做线性混合，再通过逆向过程解码。作者的目的，是用生成模型去掉直接混合带噪图像产生的伪影。（§4.4，p.8）

为忠于版本记录，先保留该段的全部原文符号写法：

<!-- source-eq: interpolation-original -->
$$
\begin{gathered}
x_0,x'_0\sim q(x_0),\qquad
x_t,x'_t\sim q(x_t\mid x_0),\\
\bar x_t=(1-\lambda)x_0+\lambda x'_0,\qquad
\bar x_0\sim p(x_0\mid\bar x_t).
\end{gathered}
$$

**原文记号说明。** 这段文字说的是“线性插值已损坏图像的潜变量”，但上述混合式右端印作 $x_0,x'_0$；两个源图的编码分布也合写成了一个条件表达。这里不把排版直接改成另一条“原式”。为说明该段及图 8 所描述的操作，下面另列上下文展开式，明确它是解释性展开，不是新增的原文编号公式：

<!-- source-eq: interpolation-context -->
$$
\begin{gathered}
x_t\sim q(x_t\mid x_0),\qquad x'_t\sim q(x'_t\mid x'_0),\\
\bar x_t=(1-\lambda)x_t+\lambda x'_t,
\qquad \bar x_0\sim p_\theta(x_0\mid\bar x_t).
\end{gathered}
$$

$\lambda$ 是插值系数，撇号表示第二张源图，上横线表示混合后的状态。原文用 $p$ 简写逆向解码分布。改变 $\lambda$ 时固定噪声，使两端 $x_t,x'_t$ 保持不变；论文没有由此声称两张源图必须共用同一个噪声向量。图中的 Rec. 表示端点重建。

![图 8：潜空间插值示意与结果](<Assets/Denoising Diffusion Probabilistic Models/figure-8-aee5e07a80.png>)

图 8（原文 Figure 8，p.8）：左图区分像素混合与经去噪的插值路径；右图为 CelebA-HQ 在 $t=500$ 时的重建及插值，$\lambda=0.1,0.2,\ldots,0.9$。作者报告姿态、肤色、发型、表情和背景能够平滑变化，但眼镜未呈现同样的平滑插值效果。（§4.4）

![图 9：不同扩散深度下的插值](<Assets/Denoising Diffusion Probabilistic Models/figure-9-aee5e07a80.png>)

图 9（原文 Figure 9，p.16）：行对应 $1000,875,750,625,500,375,250,125,0$ 次前向扩散；列为端点和 $\lambda=0.1$ 至 $0.9$。扩散越深，源图结构破坏越多，逆向生成需要补全的内容越多；零步退化为像素空间混合，扩散到终点时源信息丢失，产生新的样本。这是作者所说的由细到粗的插值粒度控制。（附录 D，pp.15–16）

附录 D 还通过共享中间状态的分叉采样，考察逆向随机性的作用：

<!-- source-eq: latent-branch-times -->
$$
x_T\sim\mathcal N(0,I),
\qquad x_0\sim p_\theta(x_0\mid x_t),
\qquad t\in\{1000,750,500,250\}.
$$

先从一个先验样本运行单条逆向链，到指定时刻固定 $x_t$，再独立继续生成多张图。若刚从先验抽出 $x_{T=1000}$ 就分叉，生成图差异很大；运行更多逆向步后再分叉，生成图共享更多高层属性。作者特别指出，像 $x_{750}$ 这样的中间状态虽然肉眼难辨，仍编码了相关属性。此实验对应图 7，不能和固定端点的线性插值混为一种操作。

#### 附录 A：变分界的完整推导

本节完整保留原文编号 (17)–(26)，包括与正文重复的起点和终点，以便按原文逐步查阅。作者说明，第一组降低估计方差的推导来自 Sohl-Dickstein 等 [53]，在本论文中为完整性而列出。（pp.13–14）

从变分目标定义出发：

<!-- source-eq: eq-17 -->
$$
L=\mathbb E_q\!\left[-\log\frac{p_\theta(x_{0:T})}{q(x_{1:T}\mid x_0)}\right].
\tag{17}
$$

使用两个马尔可夫链的乘积分解，得到对数求和：

<!-- source-eq: eq-18 -->
$$
L=\mathbb E_q\!\left[-\log p(x_T)-\sum_{t\geq1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_t\mid x_{t-1})}\right].
\tag{18}
$$

将 $t=1$ 单独取出，因为它最终构成离散数据的重建项：

<!-- source-eq: eq-19 -->
$$
L=\mathbb E_q\!\left[
-\log p(x_T)-\sum_{t>1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_t\mid x_{t-1})}
-\log\frac{p_\theta(x_0\mid x_1)}{q(x_1\mid x_0)}
\right].
\tag{19}
$$

利用给定 $x_0$ 后的 Bayes 关系，把分母的前向一步转移改写成逆向后验与边缘比。以下 $\log$ 覆盖两个分式的乘积，括号显式标出原文的运算范围：

<!-- source-eq: eq-20 -->
$$
\begin{aligned}
L=\mathbb E_q\!\Bigg[
-\log p(x_T)
&-\sum_{t>1}\log\!\left(
\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_{t-1}\mid x_t,x_0)}
\cdot\frac{q(x_{t-1}\mid x_0)}{q(x_t\mid x_0)}
\right)\\
&-\log\frac{p_\theta(x_0\mid x_1)}{q(x_1\mid x_0)}
\Bigg].
\end{aligned}
\tag{20}
$$

连续边缘比在求和后望远镜式抵消：内部时刻消去，剩下终点条件概率；$q(x_1\mid x_0)$ 与单独拿出的首步项配对抵消。于是：

<!-- source-eq: eq-21 -->
$$
L=\mathbb E_q\!\left[
-\log\frac{p(x_T)}{q(x_T\mid x_0)}
-\sum_{t>1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_{t-1}\mid x_t,x_0)}
-\log p_\theta(x_0\mid x_1)
\right].
\tag{21}
$$

对相应的后验变量取期望，对数密度比成为 KL：

<!-- source-eq: eq-22 -->
$$
\begin{aligned}
L=\mathbb E_q\!\Bigg[
&D_{\mathrm{KL}}\!\left(q(x_T\mid x_0)\,\Vert\,p(x_T)\right)\\
&+\sum_{t>1}D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t,x_0)\,\Vert\,p_\theta(x_{t-1}\mid x_t)\right)
-\log p_\theta(x_0\mid x_1)
\Bigg].
\end{aligned}
\tag{22}
$$

这就是式 (5)。其可计算性来自对原图的条件化：中间后验是式 (6)–(7) 的高斯，KL 可解析计算。

第二组推导用于解释式 (16)，从相同目标再次开始：

<!-- source-eq: eq-23 -->
$$
L=\mathbb E_q\!\left[-\log p(x_T)-\sum_{t\geq1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_t\mid x_{t-1})}\right].
\tag{23}
$$

这次使用不以 $x_0$ 为条件的 Bayes 关系：

<!-- source-eq: eq-24 -->
$$
L=\mathbb E_q\!\left[
-\log p(x_T)
-\sum_{t\geq1}\log\!\left(
\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_{t-1}\mid x_t)}
\cdot\frac{q(x_{t-1})}{q(x_t)}
\right)
\right].
\tag{24}
$$

边缘比分别抵消，留下终点边缘 $q(x_T)$ 和数据端 $q(x_0)$：

<!-- source-eq: eq-25 -->
$$
L=\mathbb E_q\!\left[
-\log\frac{p(x_T)}{q(x_T)}
-\sum_{t\geq1}\log\frac{p_\theta(x_{t-1}\mid x_t)}{q(x_{t-1}\mid x_t)}
-\log q(x_0)
\right].
\tag{25}
$$

再把对数比和数据端期望分别识别为 KL 与熵：

<!-- source-eq: eq-26 -->
$$
\begin{aligned}
L={}&D_{\mathrm{KL}}\!\left(q(x_T)\,\Vert\,p(x_T)\right)\\
&+\mathbb E_q\!\left[
\sum_{t\geq1}D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t)\,\Vert\,p_\theta(x_{t-1}\mid x_t)\right)
\right]+H(x_0).
\end{aligned}
\tag{26}
$$

这说明，从概念上看，除去数据熵，目标要求匹配终点分布和每一步真实反向条件分布。与前一组不同，$q(x_{t-1}\mid x_t)$ 已经混合了所有可能的干净图像，不能直接使用给定原图时的高斯后验公式，所以作者只用它讨论自回归联系，不将其作为实际估计目标。

#### 与去噪得分匹配、Langevin 动力学和 NCSN 的关系

§5 与附录 C 的比较是论文论证的重要组成部分。作者指出，扩散模型虽然也属于潜变量模型，但其前向 $q$ 没有可训练参数，终点 $x_T$ 与数据 $x_0$ 的互信息接近零。噪声预测参数化使其训练联系到多噪声尺度的去噪得分匹配，生成联系到退火 Langevin 动力学；通过得分匹配与能量模型的已有联系，它也与能量建模相关。（p.8）

| 方面 | 本文扩散模型 | 作者对 NCSN 的描述 | 来源 |
|---|---|---|---|
| 网络 | 带自注意力的 U-Net | 使用空洞卷积的 RefineNet | 附录 C，p.15 |
| 时间条件 | 正弦时间嵌入加入各残差块，使网络各层受时间条件影响 | v1 仅在归一化层条件化，v2 仅在输出端条件化 | 同上 |
| 前向尺度 | 每步乘 $\sqrt{1-\beta_t}$ 再加噪，保持输入尺度 | 不包含这一缩放因子 | 同上 |
| 终点与先验 | 终点相对标准正态的条件 KL 近似为零 | 作者指出 NCSN 不具备同样的信号完全破坏设置 | 同上 |
| 单步噪声 | 很小的 $\beta_t$，使逆向链可用条件高斯表达 | 作者将其作为与 NCSN 的另一差别 | 同上 |
| 采样系数 | 学习率式系数、噪声尺度等由前向调度推导 | 训练后人为设定采样系数 | 同上 |
| 训练所针对的对象 | 通过变分推断直接训练有限步采样链的边缘分布 | 作者称其训练不保证直接优化采样器的质量指标 | 同上 |

作者据此强调，DDPM 的采样器是潜变量模型本身的一部分，在训练时就被优化；得分学习与采样链不是相互分离的两个阶段。关于终点匹配和小步高斯的说明，论文将两者都解释为防止采样时分布偏移的设计。这里保留的是原文对当时 NCSN v1/v2 的比较，不外推到后续得分模型。（附录 C）

#### 符号与公式定位索引

| 符号 | 含义与首次核心位置 |
|---|---|
| $x_0$、$q(x_0)$ | 原图及其数据分布；§2 |
| $x_t$、$x_{1:T}$、$x_{0:T}$ | 第 $t$ 个带噪状态、潜变量序列、含原图的完整序列 |
| $t,s,T$ | 当前时间、乘积/求和索引、扩散总长度 |
| $D,i$、上标 $i$ | 数据维数、坐标索引、取向量某一坐标；式 (13) |
| $q(x_t\mid x_{t-1})$、$q(x_t\mid x_0)$ | 前向一步转移、前向边缘；式 (2)、(4) |
| $q(x_{t-1}\mid x_t,x_0)$ | 已知原图的可解析后验；式 (6) |
| $q(x_t)$、$q(x_{t-1}\mid x_t)$ | 混合数据分布后的边缘和反向条件；式 (16)、(24)–(26) |
| $p(x_T)$、$p_\theta$、$\theta$ | 标准正态先验、生成模型、网络参数；式 (1) |
| $\mathcal N$、$I$ | 高斯分布、单位协方差基底 |
| $\beta_t$、$\alpha_t$、$\bar\alpha_t$ | 单步噪声方差、单步信号保留、累计信号保留；式 (2)、(4) |
| $\tilde\beta_t$、$\tilde\mu_t$ | 给定原图的后验方差、均值；式 (7) |
| $\mu_\theta$、$\Sigma_\theta$ | 逆向均值与协方差；式 (1) |
| $\sigma_t^2$、$\sigma_t$ | 逆向方差与标准差；式 (8)、Algorithm 2 |
| $\epsilon$、$\epsilon_\theta$ | 前向闭式采样的标准噪声、网络预测噪声；式 (11)–(14) |
| $z$ | 逆向采样的新随机噪声；Algorithm 2 |
| $L$、$L_T$、$L_{t-1}$、$L_0$ | 负对数似然变分上界及其终点、逐步、解码项；式 (3)、(5) |
| $C$、$L_{\mathrm{simple}}$ | 不依赖参数的常数、简化噪声目标；式 (8)、(14) |
| $D_{\mathrm{KL}}$、$H(x_0)$ | KL 散度、数据熵；式 (5)、(16) |
| $\mathbb E$、$\nabla_\theta$、$\lVert\cdot\rVert$ | 期望、参数梯度、欧氏范数 |
| $\delta_+$、$\delta_-$、$\infty$ | 离散像素积分上界、下界、端点高斯尾部；式 (13) |
| $\hat x_0$、$\operatorname{RMSE}$ | 从中间状态得到的原图预测、均方根误差；式 (15) |
| $x'_0,x'_t$、$\bar x_t,\bar x_0$、$\lambda$ | 第二源图及其状态、混合状态与解码图、混合系数；§4.4 |
| $\tilde\mu_\theta$、$\tilde\epsilon$ | 表 2 的局部简写；与正式损失的对应已在消融公式后说明 |

式 (1)–(7) 定义模型及可计算变分界；式 (8)–(12) 将后验均值回归转成噪声回归；式 (13)–(14) 规定离散解码与实际简化训练目标；式 (15)–(16) 支持渐进重建与自回归解释；式 (17)–(26) 保留附录完整推导。无编号表达式分别放在所解释模块旁，Algorithms 1–4 的采样分布、循环范围和更新式均在对应模块中呈现。

# My Notes

> 本节只重述作者自己的判断与展望，不加入独立批判、额外假说或自主研究建议。

#### 文章亮点

作者将高质量图像生成作为扩散模型的一项实证推进，并把噪声预测参数化所揭示的联系视为主要贡献之一。核心数学关系是：逆向高斯的变分训练项可以写成多噪声尺度的去噪误差；对应采样则形似 Langevin 动力学。论文通过参数化和损失的消融解释具体设计选择，而不是仅提供最终生成样本。（§1、§3.2、§4.2）

论文同时提出渐进有损解压缩的解释，将逆向过程中粗结构先出现、细节后出现的现象，与码率失真分配联系起来；掩码过程的特例则提供了与自回归解码的形式联系。（§4.3）

#### 不足之处

以下均为作者原文中的限制、负面观察或明确保留意见：

- **似然表现**：模型无损码长不如其他类型的似然生成模型；优化简化目标改善样本质量，却牺牲了一部分码长表现。（§1、§4.1、§4.3）
- **参数化并非任意可换**：直接预测原图在早期实验中效果较差；直接预测后验均值的无权重目标、或学习逆向方差，出现不稳定或较差样本。（§3.2、§4.2）
- **压缩尚属概念验证**：Algorithms 3–4 依赖的 minimal random coding 等原语在高维数据上不可实用，尚未构成实际压缩系统。（Extra information，p.13）
- **插值存在未平滑变化的属性**：作者列举姿态、肤色、发型等可以平滑改变，同时指出眼镜没有表现出同样效果。（§4.4）
- **训练经验限制**：CIFAR10 不加 dropout 会产生作者所述的过拟合样本瑕疵，高分辨率训练采用较大学习率时不稳定。（附录 B）

作者在 Broader Impact（p.9）还讨论了生成模型的滥用与数据偏见：伪造政治人物图像或视频的门槛可能降低；生成质量改进可能使检测更困难；来自互联网的数据偏见可能被生成样本传播并强化。这些是论文自身的影响讨论，而非笔记额外引入的评价。

#### 研究启发

此处仅整理原文明确提出的后续方向，不扩展为自主研究计划：

1. 将最后一步的独立离散高斯解码器替换为更强的解码器，例如条件自回归模型。（§3.3）
2. 利用高斯扩散长度不受数据维数限制的性质，考虑短链的快速采样与长链的表达能力。（§4.3）
3. 基于渐进解码的联系，探索更一般的自回归 subscale 顺序或采样策略。（§5）
4. 将扩散模型扩展到其他数据模态，或作为其他生成模型及机器学习系统的组件。（§6）
5. 探索压缩、未标注原始数据上的表示学习，以及图像分类、强化学习和艺术、摄影、音乐等潜在应用；作者将这些表述为可能用途。（Broader Impact）

#### 总体评价

按作者结论，这是一篇以扩散概率模型为中心的生成方法论文：在所报告的图像数据集上展示高质量生成，并建立变分推断、噪声预测、去噪得分匹配、Langevin 式采样、渐进压缩与自回归解码之间的联系。最好的样本质量来自特定噪声预测参数化与简化训练目标的组合。论文同时保留似然未领先、压缩解释尚不可实用的界限；其他模态、表示学习和实际压缩用途是展望，不作为已完成的实验结论。（§4–6；Extra information）

# References

Ho, J., Jain, A., & Abbeel, P. (2020). *Denoising diffusion probabilistic models*. In *Advances in Neural Information Processing Systems* (NeurIPS 2020). 本次阅读版本：[arXiv:2006.11239v2](https://arxiv.org/abs/2006.11239v2)。

- [Zotero 条目](zotero://select/library/items/NXVYQIW2)
- [Zotero PDF 附件](zotero://open-pdf/library/items/KHMFJI8E)
- [作者代码](https://github.com/hojonathanho/diffusion)

文中方括号编号（如 [53]、[55]）沿用原论文参考文献编号。与本文主线直接相关、且书目信息来自该 PDF 的文献如下；未额外检索或引入后续论文：

- [53] Sohl-Dickstein, J., Weiss, E., Maheswaranathan, N., & Ganguli, S. (2015). Deep unsupervised learning using nonequilibrium thermodynamics. In *International Conference on Machine Learning* (pp. 2256–2265).
- [55] Song, Y., & Ermon, S. (2019). Generative modeling by estimating gradients of the data distribution. In *Advances in Neural Information Processing Systems* (pp. 11895–11907).
- [56] Song, Y., & Ermon, S. (2020). Improved techniques for training score-based generative models. *arXiv preprint arXiv:2006.09011*.
- [61] Vincent, P. (2011). A connection between score matching and denoising autoencoders. *Neural Computation, 23*(7), 1661–1674.
- [18] Gregor, K., Besse, F., Rezende, D. J., Danihelka, I., & Wierstra, D. (2016). Towards conceptual compression. In *Advances in Neural Information Processing Systems* (pp. 3549–3557).
- [20] Havasi, M., Peharz, R., & Hernández-Lobato, J. M. (2019). Minimal random code learning: Getting bits back from compressed model parameters. In *International Conference on Learning Representations*.

**核对范围**：完整阅读正文、Extra information 与附录 A–D；核对编号公式 (1)–(26)，并纳入无编号定义、算法及图表中的相关符号。原始图 1–10、12、15 按内容分布在笔记各节；其余附录图 11、13、14、16–19 是扩展样本，分别见 PDF pp.17、19、20、22–25。四张数据表已转为可编辑 Markdown。笔记为 AI 精读草稿，仍待人工复核。
