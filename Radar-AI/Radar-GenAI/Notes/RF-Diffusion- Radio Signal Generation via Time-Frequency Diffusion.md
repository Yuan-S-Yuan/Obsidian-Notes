---
title: "RF-Diffusion: Radio Signal Generation via Time-Frequency Diffusion"
citekey: "chiRFDiffusionRadioSignal2024a"
zotero: "zotero://select/library/items/TJ3GAQDP"
doi: "10.1145/3636534.3649348"
year: 2024
journal: "Proceedings of the 30th Annual International Conference on Mobile Computing and Networking"
code: "https://github.com/mobicom24/RF-Diffusion"
institution: "清华大学；香港大学；北京邮电大学；华为技术有限公司"
state: "AI精读草稿，待人工复核"
---

# Summary

#### 研究背景

随着AIGC在计算机视觉和自然语言处理领域大放异彩，其在无线领域的潜力近年来也逐渐显现。现有的射频数据生成模型大致可分为两大类:

- **基于环境建模的生成模型**：该方法利用LiDAR点云或视频素材来构建详细的环境三维模型。随后，它采用射线追踪等物理模型来模拟射频信号与周围环境如何相互作用。但该方法**未能充分考虑目标的材质和属性会如何影响射频信号传播，获得精度与射频信号波长相匹配的三维模型仍然是一项挑战，并会显著提高系统开支**；近期的一些研究使用神经辐射场或者3DGS对射频复杂环境进行隐式或显式建模来估计信号传播，但这**需要固定接收机(Rx)**，从而使为无线通信系统或人体运动识别等任务生成关键时间序列数据变得复杂。
- **数据驱动概率生成模型**：当前的创新主要利用生成对抗网络(GAN)和变分自编码器(VAE)等模型来扩充射频数据集。本质上，这些模型学习训练数据中的分布，然后生成遵循该分布的新射频数据。然而，这些模型**主要侧重于扩展特征级分布，并且由于其受限的表示能力，难以精确生成原始射频信号**。此外，它们中的大多数**都针对特定任务而设计，配有专用的损失函数和深度神经网络架构，从而限制了其通用性**。另一方面，由于生成器与判别器之间的拉锯战，生成对抗网络的训练出了名地不稳定。
#### 研究问题

扩散模型其独特的噪声添加（即加噪）与去除（即去噪）迭代过程能够精准捕捉复杂的原始数据分布，并且其训练过程简单直接，避免了模式崩溃或收敛困难等典型问题。然而，将现有的扩散模型迁移到射频领域，面临着由射频信号特性带来的一些重大挑战：

- **时间序列**：射频信号能够捕获目标运动以及环境/信道随时间变化等**动态细节**，而不同于静态图像。为单图像生成设计的扩散模型难以合成射频信号序列。 
- **频域**：关键的射频细节（例如多普勒频移、Chrip) 嵌入在频域中。尽管近期的视频扩散模型可以创建时间序列，但它们主要关注空间域（例如逐像素亮度）丢弃了频域中的丰富信息。
- **数值域**：射频数据是复值的，包含幅度和相位读数。现有扩散模型仅关注幅度（例如光强），但相位数据由于其在无线系统中的关键作用而不能被忽视。
#### 核心思路

为克服上述挑战，该工作通过重新审视理论基础、整体 DNN 架构和详细算子设计，将现有的基于去噪的扩散模型扩展至时频域，使 RF‐Diffusion 能够生成多样化、高质量的时间序列射频数据。 

- **时频扩散理论**：提出时频扩散 (TFD) 理论, 作为一种新颖范式，用于指导扩散模型在时域和频域中提取并利用射频信号的特征。
- **分层扩散Transformer设计**：进一步重新设计现有基于去噪的扩散模型的深度神经网络，使其与TFD兼容。由此得到的DNN被命名为分层扩散Transformer (HDT)，从自顶向下的视角融合了(i) 一种分层架构, 通过解耦射频数据的时空维度来充分揭示时频细节；(ii) 利用增强 Transformer 提取射频特征的基于注意力的扩散模块；以及(iii) 一种用于编码信号强度和相位信息的复值设计。

**总结**：该工作提出了RF‐Diffusion，这是首个用于射频信号且基于扩散模型的多用途生成模型。提出时频扩散理论，这是对传统基于去噪的扩散方法的先进演进。将 TFD 与其定制的分层扩散 Transformer (HDT)相结合，能够在时间序列采样中提高精度，并均衡关注数据的频谱细节。

# Key Findings

| 实验 | 数据与任务 | 划分/条件 | 指标与基线 | 关键设置与出处 |
|---|---|---|---|---|
| 生成质量 | 自采 Wi-Fi 超过 20,000 条、FMCW 超过 13,000 条序列 | 3 类场景；房间、部署、身份、位置、朝向、动作条件；未明确给出可复现的训练/测试比例与隔离清单 | 复数 SSIM↑；STFNets 特征 FID↓；复数化 DDPM/DCGAN/CVAE | §6.1，PDF p.8；不是 ImageNet Inception 特征 FID |
| 手势增强 | 公共 Widar3.0 数据；Widar3.0 与 EI 识别器 | 跨域/同域；作者称生成器不使用额外真实数据 | 准确率↑；无增强及其他生成器增强 | §7.1，PDF pp.10–11；生成器与识别器的详细划分索引未给出 |
| 信道估计 | Argos 实测 MIMO CSI | 每帧 52 子载波，前 26 作上行条件、后 26 作下行目标 | 重建 SNR↑；NeRF²、FIRE、Codebook | §7.2，PDF pp.11–12；为同一帧的子载波划分代理实验 |
| 训练实现 | HDT | 512 长度；300 扩散步 | AdamW，初始学习率 0.001 | 8 张 RTX 3090，§5，PDF p.8；未报告实际推理时延 |

#### 联合扩散提高两类信号的生成质量

| 数据/设置 | 方法或比较 | SSIM↑（无量纲） | FID↓（无量纲） | 相对变化（作者报告） | 来源 |
|---|---|---:|---:|---|---|
| 自采 Wi-Fi，§6.2 | RF-Diffusion | 0.81 | 4.42 | — | Fig.6，p.9 |
| 同上 | RF-Diffusion 对 DDPM | — | — | SSIM +25.4%；FID −42.4% | §6.2，p.9 |
| 同上 | RF-Diffusion 对 DCGAN | — | — | SSIM +18.6%；FID −63.0% | §6.2，p.9 |
| 同上 | RF-Diffusion 对 CVAE | — | — | SSIM +71.3%；FID −57.3% | §6.2，p.9 |
| 自采 FMCW，§6.2 | RF-Diffusion | 0.75 | 6.10 | — | Fig.7，p.9 |

两类信号的样本相似性与特征分布距离均支持作者方法。Wi-Fi 的 SSIM 最强对照是 DCGAN，而 FID 最强对照是 DDPM，说明不能用单个“最佳基线”概括所有指标。表中百分比直接保留正文报告，不从曲线反推精确均值；Table 1 是示例可视化，不能无条件将其基线值当成总体均值。四舍五入后的数值也不保证复算出相同百分比。

![图6](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-6-p9.png>)

图 6（原文 Figure 6，PDF 第 9 页）：Wi-Fi SSIM 与 FID 的累积分布显示整体分布移动，而非仅挑选一条好样本。

![图7](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-7-p9.png>)

图 7（原文 Figure 7，PDF 第 9 页）：FMCW 上观察到相同方向的优势。SSIM/FID 不直接验证传播可实现性、条件可辨识性或下游安全性；论文未提供足够划分细节来排除所有近邻序列泄漏风险，这属于未澄清问题，而非已证明泄漏。

#### 消融支持时频破坏与分层架构的贡献

| 消融组（§6.3，原文主要沿用 Wi-Fi 指标设置） | 方案 | SSIM↑ | 相对该对照的 SSIM 增益（原文） | 相对该对照的 FID 降幅（原文） | 来源 |
|---|---|---:|---:|---:|---|
| 固定网络，改变扩散 | TFD | 0.81 | — | — | Fig.8，pp.9–10 |
| 同上 | 仅 Gaussian | 0.71 | 13.9% | 41.3% | 同上 |
| 同上 | 仅 Blur | 0.45 | 79.2% | 83.5% | 同上 |
| 改变网络 | HDT | 0.81 | — | — | Fig.9，pp.9–10 |
| 同上 | 单阶段 SDT（图标为 DT） | 0.75 | 7.7% | 48.2% | 同上 |
| 同上 | U-Net | 0.68 | 18.9% | 49.3% | 同上 |

![图8](<figure-8-p10.png>)

图 8（原文 Figure 8，PDF 第 10 页）：固定网络后的破坏过程比较，是本文较有解释力的对照，支持联合噪声与频谱模糊互补。

![图9](<figure-9-p10.png>)

图 9（原文 Figure 9，PDF 第 10 页）：分层网络优于单阶段 Transformer 与 U-Net。网络对照未充分报告等参数量、等计算预算控制，因此尚不能将全部提升归因于“分层”本身。复数模块和 PME 没有独立消融；贡献证据强度弱于整体 TFD/HDT 对照。表内相对增益采用原文值，不以舍入均值重新计算。

#### 合成数据能改善识别，但数量存在最优区间

| Widar3.0 公共数据设置 | 识别器 | RF-Diffusion 增益（原文写作 %） | DDPM 增益（原文写作 %） | 来源 |
|---|---|---:|---:|---|
| 跨域，添加与真实数据等量的合成数据 | Widar3.0 | 4.7 | 1.8 | §7.1.2 / Fig.11，pp.10–11 |
| 同上 | EI | 11.5 | 7.3 | 同上 |
| 同域 | Widar3.0 | 1.8 | 未在该段列出 | §7.1.3 / Fig.11，p.11 |
| 同上 | EI | 8.7 | 未在该段列出 | 同上 |

原文用“% improvement”但没有在文字中明确其分母；这里保留原报告，不擅自改写成百分点或相对百分比。EI 对增强更敏感，符合端到端模型更依赖数据的解释；但“隐式特征蒸馏”是作者解释，论文没有独立测量知识迁移过程。

| 比例扫描（§7.1.4） | 识别器 | 最佳合成数据增量（相对真实集） | 最高准确率↑ | 来源 |
|---|---|---:|---:|---|
| 跨域 | Widar3.0 | +100% | 92.7% | Fig.12，p.11 文字 |
| 跨域 | EI | +125% | 83.8% | 同上 |
| 同域 | Widar3.0 | +50% | 93.4% | 同上 |
| 同域 | EI | +75% | 89.1% | 同上 |

![图11](<figure-11-p10.png>)

图 11（原文 Figure 11，PDF 第 10 页）：增强收益依赖识别器和域划分，其他生成器在跨域时还可能产生负收益。

![图12](<figure-12-p10.png>)

图 12（原文 Figure 12，PDF 第 10 页）：增加合成样本并非单调有效，过多生成数据可能使训练分布偏移。因此实际研究应在独立验证域选择增强比例，不能在测试集挑选最优比例。

#### 信道估计结果有效，但真实跨频段外推仍待验证

| Argos 前半子载波→后半子载波设置 | 指标/比较 | 报告值 | 解释 | 来源 |
|---|---|---:|---|---|
| RF-Diffusion | 平均重建 SNR↑ | 27.01 dB | 负对数归一化重建误差 | §7.2.2，p.12 |
| 对 NeRF² | 原文 SNR 相对增益 | 34.6% | 对 dB 值算百分比，物理解释有限 | 同上 |
| 对 FIRE | 原文 SNR 相对增益 | 77.5% | 同上 | 同上 |
| 对现有方法的概括 | 引言 SNR 增益 | 5.97 dB | 引言未在该句指明基线，不能擅自指定 | p.3 |

![图13](<figure-13-p11.png>)

图 13（原文 Figure 13，PDF 第 11 页）：幅相例子和 SNR 分布支持条件重建可行。这里 SNR 是预测误差指标，不能解释为接收机链路信噪比直接改善。更不能把同一 CSI 帧的相邻子载波预测等同于大频差、不同射频链路下的真实 FDD 迁移。

原文评估公式（非方法核心式）为：

$$
\mathrm{SNR}=-10\log_{10}\frac{\lVert x_{\mathrm{down}}-x_{\mathrm{est}}\rVert^2}{\lVert x_{\mathrm{down}}\rVert^2}.\tag{16}
$$

#### 扩大模型的收益仅在已测规模内成立

![图10](<figure-10-p10.png>)

图 10（原文 Figure 10，PDF 第 10 页）：更高参数量/计算量对应更低 FID。这里保留定性趋势，不从散点估读精确数值。它支持继续探索容量，但不足以建立通用 scaling law，也没有说明最优质量—延迟折中。

# Methodology

#### 总体架构

![图1](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-1-p3.png>)

在正向加噪过程中，交替进行频谱模糊和时域加噪；逆向去噪过程，HDT 被用作学习恢复过程的参数化模型，它将高斯噪声与频谱模糊解耦，分别在空间去噪和时频去模糊阶段对其进行有效处理。在训练过程中，HDT 以受损信号 $x_t$ 作为模型输入，并使用前一扩散步骤的信号 $x_{t −1}$ 来监督输出。训练完成后，RF-Diffusion能够将完全退化的噪声迭代地转换回特定类型的信号。
#### 前向时频破坏过程

把信号写为 $x\in\mathbb C^{M\times N}$，$M$ 表示单个时间样本的空间/通道维，$N$ 为时间维；扩散步 $t$ 与物理时间位置 $n$ 是不同索引。所有信号与权重乘法默认为逐元素，并在空间维广播。

<!-- source-eq: forward-defs -->
$$
x_0\sim q(x_0),\quad \varepsilon\sim\mathcal{CN}(0,I),\quad
\alpha_t\in(0,1),\quad
 g_t=\mathcal F^{-1}(G_t),\quad
\gamma_t=\sqrt{\alpha_t}g_t,\quad \sigma_t=\sqrt{1-\alpha_t}.
$$

**频谱模糊**：沿时间维进行 Fourier 变换，使用高斯核 $G_t$ 对频谱循环卷积得到模糊频谱。**时间序列噪声**：逆变换后叠加复高斯噪声并与预定义参数进行加权求和。

<!-- source-eq: eq-1 -->
$$
x_t=\sqrt{\alpha_t}\mathcal F^{-1}\!\left(G_t*\mathcal F(x_{t-1})\right)+\sqrt{1-\alpha_t}\varepsilon.\tag{1}
$$

根据信号处理中频域卷积等于时域相乘的定理，将频域模糊变成时域加权，从而避免每次训练都执行完整的逐步迭代去噪：

<!-- source-eq: convolution -->
$$
\mathcal F^{-1}\!\left(G_t*\mathcal F(x_{t-1})\right)=\mathcal F^{-1}(G_t)x_{t-1}=g_tx_{t-1}.
$$

令 $\gamma_t$ 和 $\sigma_t$ 分别表示信号 $x_{t-1}$ 的权重和第 $t$ 步添加噪声的标准差：

<!-- source-eq: eq-2 -->
$$
x_t=\sqrt{\alpha_t}g_tx_{t-1}+\sqrt{1-\alpha_t}\varepsilon
=\gamma_tx_{t-1}+\sigma_t\varepsilon.\tag{2}
$$

由于前向过程是马尔可夫链，通过递归应用式2并结合重参数化技巧，可得到原始信号与退化信号之间的关系：

<!-- source-eq: eq-3 -->
$$
x_t=\bar\gamma_t x_0+
\sum_{s=1}^{t}\left(\sqrt{1-\alpha_s}\frac{\bar\gamma_t}{\bar\gamma_s}\right)\varepsilon
=\bar\gamma_t x_0+\bar\sigma_t\varepsilon.\tag{3}
$$

由于 $\alpha_t$ 和 $g_t$ 是对应于噪声与模糊调度策略的预定义超参数，所以任意 $\bar\gamma_t$ 和 $\bar\sigma_t$ 均为常数系数，表示原始信号的权重和添加噪声的标准差：

<!-- source-eq: cumulative-defs -->
$$
\bar\gamma_t=\prod_{s=1}^{t}\gamma_s,\qquad
\bar\mu_t=\bar\gamma_t x_0,\qquad
\bar\sigma_t=\sum_{s=1}^{t}\sqrt{1-\alpha_s}\frac{\bar\gamma_t}{\bar\gamma_s}.
$$

从概率原理上来说，本质上 $x_t$ 服从以 $x_0$ 为条件的非各向同性高斯分布：

<!-- source-eq: eq-4 -->
$$
q(x_t\mid x_0)=\mathcal{CN}(x_0;\bar\mu_t,\bar\sigma_t^2 I).\tag{4}
$$

可以证明，随着扩散步骤 $t$ 增加，原始信号逐渐被消除，并 $x_t$ 最终收敛到闭式噪声分布：

<!-- source-eq: eq-5 -->
$$
\lim_{T\to\infty}x_T=
\lim_{T\to\infty}\sum_{t=1}^{T}\left(\sqrt{1-\alpha_t}\frac{\bar\gamma_T}{\bar\gamma_t}\right)\varepsilon
=\lim_{T\to\infty}\bar\sigma_T\varepsilon.\tag{5}
$$

<!-- source-eq: terminal-def -->
$$
\bar\sigma_T=\sum_{t=1}^{T}\left(\sqrt{1-\alpha_t}\frac{\bar\gamma_T}{\bar\gamma_t}\right)\varepsilon.
$$
#### 反向恢复与后验均值学习

为了学习参数化分布，一种有效的方法是使其KL散度最小化：

<!-- source-eq: eq-6 -->
$$
\begin{aligned}
\theta&=\arg\min_\theta D_{\mathrm{KL}}(q(x_0)\Vert p_\theta(x_0))\\
&=\arg\min_\theta\left(\mathbb E_{q(x_0)}[-\log p_\theta(x_0)]+\mathbb E_{q(x_0)}[\log q(x_0)]\right)\\
&=\arg\max_\theta\mathbb E_{q(x_0)}[\log p_\theta(x_0)].
\end{aligned}\tag{6}
$$

但 $q(x_0)$ 通常难以计算，因此 $\mathbb E_{q(x_0)}[\log p_\theta(x_0)]$ 无法显式表达。基于DDPM的工作，通过最大化变分下界，把目标转换为逐步后验匹配，即重建原始数据分布的问题可以转化为拟合反向过程的问题：

<!-- source-eq: eq-7 -->
$$
\theta=\arg\min_\theta D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t,x_0)\Vert p_\theta(x_{t-1}\mid x_t)\right).\tag{7}
$$

基于贝叶斯定理，证明给定真实干净样本与当前破坏样本，$q(x_{t-1}\mid x_t,x_0)$ 仍是关于 $x_{t-1}$ 的高斯分布，其均值充当监督目标：

<!-- source-eq: eq-8 -->
$$
\begin{aligned}
q(x_{t-1}\mid x_t,x_0)&\sim\mathcal{CN}(x_{t-1};\tilde\mu_{t-1},\tilde\sigma_{t-1}^{2}I),\\
\tilde\mu_{t-1}&=\frac{\gamma_t\bar\sigma_{t-1}^{2}x_t+\bar\gamma_{t-1}\sigma_t^{2}x_0}{\bar\sigma_t^{2}},\\
\tilde\sigma_{t-1}&=\frac{\bar\sigma_{t-1}}{\bar\sigma_t}\sigma_t.
\end{aligned}\tag{8}
$$

假设 $p_\theta(x_{t-1}\mid x_t)$ 是一个高斯马尔可夫过程：

<!-- source-eq: eq-9 -->
$$
p_\theta(x_{t-1}\mid x_t)\sim\mathcal{CN}(x_{t-1};\mu_\theta(x_t),\sigma_\theta^2(x_t)I).\tag{9}
$$

式7中两个高斯分布的 KL 散度简化为：

<!-- source-eq: eq-10 -->
$$
D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t,x_0)\Vert p_\theta(x_{t-1}\mid x_t)\right)
=\mathbb E_{q(x_0)}\!\left[\frac{1}{2\tilde\sigma_t^2}\lVert\tilde\mu_{t-1}-\mu_\theta(x_t)\rVert^2\right]+C.\tag{10}
$$

参数化模型的优化可以通过最小化均值之间的均方误差（MSE）来实现，换言之，如果一个模型能够根据当前扩散步骤的输入推断出前一步的均值，那么它就能胜任数据生成任务。

#### 条件生成与采样

![图2](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-2-p5.png>)

条件输入 $c$ 定义了具体的场景，包括各种房间、收发机部署、人体活动类型和信号带宽。 该输入引导生成过程生成与条件分布 $p_θ (x |c)$ 一致的数据。

将条件 $c$ 直接同时纳入前向过程式4和反向过程式8，并分别得到 $q(x_t |x_0, c)$ 和 $q(x_{t −1}|x_t, x_0, c)$。然后,通过结合式7和式10，优化可写为：

<!-- source-eq: eq-11 -->
$$
\begin{aligned}
\theta&=\arg\min_\theta D_{\mathrm{KL}}\!\left(q(x_{t-1}\mid x_t,x_0,c)\Vert p_\theta(x_{t-1}\mid x_t,c)\right)\\
&=\arg\min_\theta\mathbb E_{q(x_0)}\!\left[\lVert\tilde\mu_{t-1}-\mu_\theta(x_t(x_0,t,\varepsilon),c)\rVert^2\right].
\end{aligned}\tag{11}
$$

##### Algorithm 1：RF-Diffusion Training

**Input:** Dataset following $x \sim q(x)$ with condition $c$  
**Output:** Trained model $\mu_\theta$

1. Set hyperparameters $T$, $\alpha_t$ and $g_t$.
2. **while** $\mu_\theta$ not converged **do**
3. &emsp;Sample $x_0 \sim q(x_0)$ with condition $c$ from dataset.
4. &emsp;Sample diffusion step $t \in \operatorname{Uniform}(1,\ldots,T)$.
5. &emsp;Sample noise $\epsilon \sim \mathcal{CN}(0,I)$.
6. &emsp;Get $x_t = \bar{\gamma}_t x_0 + \bar{\sigma}_t\epsilon$. （Eqn. 3）
7. &emsp;Calculate $\tilde{\mu}_{t-1}$ based on $x_0$ and $x_t$. （Eqn. 8）
8. &emsp;Minimize $\left\|\tilde{\mu}_{t-1}-\mu_\theta\left(x_t(x_0,t,\epsilon),c\right)\right\|^2$. （Eqn. 11）
9. **end while**
---
##### Algorithm 2：RF-Diffusion Sampling

**Input:** Trained model $\mu_\theta$, condition $c$  
**Output:** Generated sample $x_0$

1. Set hyperparameters $T$, $\alpha_t$ and $g_t$.
2. Sample noise $\epsilon \sim \mathcal{CN}(0,I)$.
3. Let $x_T = \bar{\sigma}_T\epsilon$. （Eqn. 5）
4. **for** $t = T,\ldots,1$ **do**
5. &emsp;Get model output $\mu_\theta(x_t,c)$, and let $\sigma_\theta = \tilde{\sigma}_{t-1}$.
6. &emsp;Sample $x_{t-1} \sim p_\theta(x_{t-1}\mid x_t)$ with $\mu_\theta$ and $\sigma_\theta$, which means let $x_{t-1} = \mu_\theta(x_t,c) + \sigma_\theta\epsilon$. （Eqn. 9）
7. **end for**
8. **return** $x_0$

#### 分层架构与注意力扩散块

![图3](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-3-p6.png>)

图 3（原文 Figure 3，PDF 第 6 页）：左侧为逐时间样本去噪后拼接去模糊，中间是多层 ADB，右侧展示 self-attention、cross-attention、adaLN 与残差前馈路径。

§4.1 把联合噪声拆成独立高斯扰动与随时间位置改变的权重。对每个时间位置单独处理，先避免时域权重干扰空间去噪，再交由时序模块恢复跨位置关系：

<!-- source-eq: hierarchy -->
$$
x_t^{(n)}=\bar\gamma_t^{(n)}x_0^{(n)}+\bar\sigma_t^{(n)}\varepsilon^{(n)},\qquad
\hat\mu=[\hat\mu^{(1)},\ldots,\hat\mu^{(N)}].
$$

去模糊模块接收拼接后的 $\hat\mu$，输出对 $\tilde\mu_{t-1}$ 的估计。第一阶段若误删弱信号，第二阶段可能无法恢复，因此“分解”是建模偏置，不是物理上可无损分离两个独立过程的保证。

§4.2 中 self-attention 提取输入自身相关性；cross-attention 建立输入与条件联系；adaLN 从扩散步嵌入回归尺度 $a$ 与偏移 $b$，使网络适配不同破坏水平。前馈层及残差路径更新表示。注意力本身没有固有位置感知，位置作用还依赖后述 PME；不能仅凭“用 Transformer”就声称网络天然理解物理时间。

#### 复数运算模块

§4.3（PDF p.7）用 Hermitian 内积替代实数点积；对相关性模长做 softmax，同时保留其相位：

<!-- source-eq: eq-12 -->
$$
\operatorname{softmax}(|q^{H}k|)\exp\!\left(j\angle(q^{H}k)\right).\tag{12}
$$

该式给出复数注意力权重，未展开完整多头及 value 聚合公式。幅值形成归一化权重，但含相位的最终复权重不是普通非负概率。输入与权重写作 $x=x_r+jx_i$、$w=w_r+jw_i$、$b=b_r+jb_i$。原文式 (13) 为：

<!-- source-eq: eq-13 -->
$$
\begin{bmatrix}\mathcal R(wx+b)\\\mathcal I(wx+b)\end{bmatrix}
=\begin{bmatrix}w_r&-w_i\\w_r&w_i\end{bmatrix}
\begin{bmatrix}x_r\\x_i\end{bmatrix}
+\begin{bmatrix}b_r\\b_i\end{bmatrix}.\tag{13}
$$

**原页可见第二行是 $[w_r,w_i]$，但标准复乘展开应为 $[w_i,w_r]$。** 这是公式层面的疑似排版错误；不能据此断言代码也错误。

非线性分别作用于实、虚部（此处 $g$ 是激活函数，不是前向模糊权重 $g_t$）：

<!-- source-eq: activation -->
$$
g(x)=g(x_r)+jg(x_i).
$$

分别激活可以实现复数网络，但不自动保证全局相位旋转等变性；若项目依赖天线相位标定鲁棒性，需另做检验。

#### 相位调制位置编码

![图4](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-4-p7.png>)

图 4（原文 Figure 4，PDF 第 7 页）：位置 $n$ 对不同特征分量引入不同旋转角，使相对位置进入复数相关性。

§4.4 对维数 $d$ 的向量，第 $i$ 个分量按位置调相：

<!-- source-eq: eq-14 -->
$$
\operatorname{PME}(x^{(n)}(i),n)=x_i^{(n)}\exp(jn\theta_i).\tag{14}
$$

<!-- source-eq: theta -->
$$
\theta_i=10000^{-i/d}.
$$

原文用下式概括相对位置性质：

<!-- source-eq: eq-15 -->
$$
\operatorname{PME}(q,n)^H\operatorname{PME}(k,m)
=\operatorname{PME}(q^Hk,m-n).\tag{15}
$$

其意图是共轭抵消绝对位置，留下位置差。不过当不同维度使用不同 $\theta_i$ 时，右侧先内积为标量再 PME 的写法不严谨；准确的分量展开应为 $\sum_i q_i^*k_i\exp(j(m-n)\theta_i)$。这是表示中的人工旋转，并非信号真实物理相位；不能直接将 PME 的可解释性等同于传播相位建模。

#### 训练策略与数据构建

![图5](<Radar-AI/Radar-GenAI/Assets/RF-Diffusion/figure-5-p9.png>)

图 5（原文 Figure 5，PDF 第 9 页）：教室、大厅、办公室中的收发器和雷达部署构成条件变化。实验多样性来自这些实测场景，并不涵盖任意传播环境。

§5–6.1：Wi-Fi 使用 IWL5300，5.825 GHz、40 MHz 带宽、三个接收端；FMCW 使用 IWR1443，77–81 GHz。标签包含场景与人体属性。序列插值或下采样到 512；每个时间样本除以整段样本 L2 范数的平均值。原文用“average signal power”描述，但其文字操作是平均范数归一化，显式化如下：

<!-- source-eq: normalization -->
$$
x^{(n)}\leftarrow\frac{x^{(n)}}{\frac1N\sum_{k=1}^{N}\lVert x^{(k)}\rVert_2}.
$$

该式是对原文文字操作的数学转写，无原始编号。固定长度与归一化会改变绝对时标和功率尺度；若任务依赖绝对功率，应保留归一化因子作为条件。论文没有说明零范数处理。

原文日程明确把 $\beta_t$ 定义为标准差而非通常的方差参数：

<!-- source-eq: schedule -->
$$
T=300,\qquad\beta_t=\sqrt{1-\alpha_t}=10^{-4}t,\qquad
\operatorname{std}(G_t)=10^{-3}t,\quad t=1,\ldots,300.
$$

训练采用 AdamW、初始学习率 $10^{-3}$、阶梯衰减因子 $0.5$、dropout $0.1$、EMA 衰减 $0.999$；残差前末层零初始化，其他层 Xavier uniform。论文未给出所有复现参数，例如训练步数、批大小、主结果模型具体宽深组合与验证选择协议。其规模实验扫描 ADB 层数 16/32/64 与隐藏维 64/128/256。未提供跨硬件迁移或在线实时采样验证。

#### 附录推导与公式核查

Appendix A/B 在 PDF p.13，属于理解方法必需内容。先记录原文的收敛条件及界：

<!-- source-eq: convergence -->
$$
\begin{gathered}
\lim_{T\to\infty}\bar\mu_T=0,\qquad\lim_{T\to\infty}\bar\sigma_T<\infty,\qquad
\forall n,\ \gamma_t^{(n)}<1,\\
\alpha_{\min}=\min_{1\le t\le T}\alpha_t,\qquad
\gamma_{\max}^{(n)}=\max_{1\le t\le T}\gamma_t^{(n)},\qquad
\gamma_{\max}=(\gamma_{\max}^{(1)},\ldots,\gamma_{\max}^{(N)}),\\
\lim_{T\to\infty}\bar\mu_T=\lim_{T\to\infty}\bar\gamma_Tx_0=0.
\end{gathered}
$$

<!-- source-eq: eq-17 -->
$$
\begin{aligned}
\lim_{T\to\infty}\bar\sigma_T
&=\lim_{T\to\infty}\sum_{t=1}^{T}\sqrt{1-\alpha_t}\frac{\bar\gamma_T}{\bar\gamma_t}\\
&\le\sqrt{1-\alpha_{\min}}\lim_{T\to\infty}\sum_{t=1}^{T}(\gamma_{\max})^{t-1}
=\frac{\sqrt{1-\alpha_{\min}}}{1-\gamma_{\max}}<\infty.
\end{aligned}\tag{17}
$$

这里每步小于一不自动保证无限乘积趋零，需要统一上界严格小于一，或其他保证累计收缩的条件。有限步使用的线性日程也不能直接延伸到无限步；原文收敛论证与实际终态近似应分开检验。

Appendix B 从 Bayes 公式开始。下面忠实保留原文式 (18) 的实数平方与最后一行指数写法，疑点紧随其后：

<!-- source-eq: eq-18 -->
$$
\begin{aligned}
q(x_{t-1}\mid x_t,x_0)
&=\frac{q(x_t\mid x_{t-1},x_0)q(x_{t-1}\mid x_0)}{q(x_t\mid x_0)}\\
&\propto\exp\!\left[-\frac12\left(\frac{(x_t-\gamma_tx_{t-1})^2}{\sigma_t^2}
+\frac{(x_{t-1}-\bar\gamma_{t-1}x_0)^2}{\bar\sigma_{t-1}^2}
-\frac{(x_t-\bar\gamma_tx_0)^2}{\bar\sigma_t^2}\right)\right]\\
&=\exp\!\left[\left(\left(\frac{\gamma_t}{\sigma_t}\right)^2+\left(\frac1{\bar\sigma_{t-1}}\right)^2\right)x_{t-1}^2
-\left(\frac{2\gamma_t}{\sigma_t^2}x_t+\frac{2\bar\gamma_{t-1}}{\bar\sigma_{t-1}^2}x_0\right)x_{t-1}+C(x_t,x_0)\right].
\end{aligned}\tag{18}
$$

原页最后一行遗漏了使高斯可积的负二分之一因子，且复数情形应使用模平方/Hermitian 二次型。原文随后给出的递推为：

<!-- source-eq: variance-recursion -->
$$
\bar\sigma_t^2=\gamma_t^2\bar\sigma_{t-1}^2+\sigma_t^2.
$$

**独立推导核查（不是作者额外实验结论）：** 在各步噪声独立、$\gamma_t$ 为实非负逐元素权重的设定下，累计方差应满足上式，因此展开为：

$$
\begin{aligned}
x_t&=\bar\gamma_tx_0+\sum_{s=1}^{t}\sigma_s\!\left(\prod_{r=s+1}^{t}\gamma_r\right)\varepsilon_s,\\
\bar\sigma_t^2&=\sum_{s=1}^{t}\sigma_s^2\!\left(\prod_{r=s+1}^{t}\gamma_r^2\right),\qquad
\operatorname{Cov}(x_t\mid x_0)=\operatorname{diag}(\bar\sigma_t^2).
\end{aligned}
$$

空间维协方差按广播重复。这是“方差相加再开方”，与原文式 (3)–(5) 中标准差直接相加不一致；若重复使用同一噪声，则不再是所宣称的独立加噪 Markov 构造。复权重的更一般情形需将平方改成模平方。式 (8) 的后验形式与此方差递推相容，但实现时应从一致的定义重新推导。

需要复现时优先检查：累计方差实际计算、FFT 核的尺度与边界、复数线性层第二行、采样时是否每步重新抽噪声、最后一步零方差处理、均值损失是否保留位置权重。**本文实证有效性与纸面推导完备性是两条不同证据线；发现排版/推导问题不等于否定全部实验，但会增加复现审计成本。**

# My Notes

#### 文章亮点

最强的方法价值是把 RF 的频谱结构写入破坏过程，再用与噪声结构相匹配的分层网络恢复，而不是只把图像生成器的输入换成两个实数通道。固定网络的扩散消融使这一设计有直接证据。

生成空间保留复数时序，因而可以接入原有无线任务；下游同时覆盖感知增强和条件信道重建，比仅报告谱图相似度更有说服力。增强比例实验还暴露了负收益区间，说明作者并未只呈现“数据越多越好”的结果。

#### 不足之处

数学表达需要认真校验，尤其累计噪声、复数乘法和后验指数。复数 Gaussian 的记号不够完整，损失从加权 KL 到无权 MSE 的转变也缺少解释。PME 的相对位置性质有合理意图，但原式把逐维旋转与内积的顺序写得过于简略。

实验外推范围有限。主生成实验未详细披露划分与条件组合隔离；跨域手势评估缺乏完整可复现的域列表，尚不能证明任意未见环境或设备迁移。FDD 实验更接近同一帧子载波条件补全，不能直接确证不同载频、射频链路、时间漂移下的预测效果。

指标没有覆盖全部物理真实性。归一化可能抹去绝对功率，SSIM/FID 不能保证相位差、传播时延、微多普勒或阵列流形自洽。论文称可作为通用生成框架，但没有统一多制式单模型、跨频段零样本、开放条件组合或长期时序生成证据。图中误差棒/分布也不足以替代清楚的重复次数和显著性分析。

固定长度插值和多步采样带来实际代价：物理时间尺度可能改变，迭代成本较高；实时边缘部署尚未验证。仅有复数运算也不保证对相位旋转和硬件校准误差鲁棒。

#### 研究启发

1. **先做数学—实现一致性复现。** 固定网络与数据划分，对比原文线性相加噪声尺度和方差递推尺度，测各步经验协方差、终态残余信号与生成指标，定位性能到底依赖哪一种过程。
2. **分离表示收益与参数量收益。** 在等参数/等计算预算下比较复数 HDT、实虚双通道 HDT、幅相 HDT，并单独移除 PME；使用生成指标、相位误差和下游准确率判断复数偏置是否必要。
3. **增加雷达物理一致性约束。** 比较纯均值损失、距离—多普勒一致性损失及阵列相位约束，在未见速度/角度条件下检查峰值位置、虚假目标率和检测性能，验证“像真”是否转化为“可用”。
4. **严格检验条件组合泛化。** 将房间、设备、人体位置与动作的组合留出，保证生成器和识别器均看不到测试域；比较条件插值与外推下的识别、分布距离和最近邻相似度，区分新组合生成与记忆。
5. **把增强比例选择移到验证域。** 对比固定比例、质量筛选和不确定性加权，在完全独立测试域衡量最差域准确率，解释过量合成数据为何造成偏移。
6. **建立真实跨频带信道测试。** 使用配对上下行载频数据，改变频差与硬件链路，对比条件均值回归、FIRE 和扩散采样，评价 NMSE、波束成形增益与速率，判断随机生成的分布优势是否有通信价值。
7. **恢复绝对时标与功率信息。** 对比插值定长、带采样间隔条件的变长模型、附加归一化因子的模型，在不同动作速度及发射功率下测多普勒偏差与幅值标定误差。
8. **评估采样效率与可信度。** 比较原始多步采样、蒸馏少步采样与多样本均值，在相同算力预算下统计延迟、误差、条件不符率和覆盖率；检验生成不确定性能否用于拒绝不可靠样本。

#### 总体评价

这篇论文最可信的结论是：在其 Wi-Fi/FMCW 数据与所测下游设置内，时频联合扩散和分层 Transformer 能提升生成质量，并为数据增强与信道条件重建带来收益。现有证据尚不足以证明任意 RF 制式、任意环境下的通用生成能力，也未证明电磁物理一致性或真实大频差 FDD 泛化。

它主要是一篇方法与系统实证论文。后续项目适合继承“信号结构决定扩散过程”的研究路线，按任务验证模块收益；不宜在未校验原式和实现的情况下，把其理论推导视为可以直接复用的严密标准答案。

# References

Chi, G., Yang, Z., Wu, C., Xu, J., Gao, Y., Liu, Y., & Han, T. X. (2024). RF-Diffusion: Radio signal generation via time-frequency diffusion. In *Proceedings of the 30th Annual International Conference on Mobile Computing and Networking* (pp. 77–92). Association for Computing Machinery. https://doi.org/10.1145/3636534.3649348

[Zotero 条目](zotero://select/library/items/TJ3GAQDP) · [本地 PDF](zotero://open-pdf/library/items/4LLR82S5) · [论文所附官方代码链接](https://github.com/mobicom24/RF-Diffusion)

阅读范围：会议版正文、附录 A/B、全部实验图；代码链接由 PDF 超链接提取，本次未以代码执行结果验证论文。保存状态：AI精读草稿，待人工复核。

校验说明：结构与公式覆盖清单校验通过；MathJax 引擎编译通过，并离线抽查了长公式与疑点公式的 SVG 渲染。浏览器不允许打开本地预览文件，因此未完成 Obsidian 阅读视图及公式与图表相邻布局的最终界面检查；此项仍待人工复核。
