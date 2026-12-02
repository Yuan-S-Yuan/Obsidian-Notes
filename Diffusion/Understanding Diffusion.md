## Generative Models

给定来自某一感兴趣分布的观测样本 $x$ , **生成模型的目标是学习对其真实数据分布 $p(x)$ 进行建模**。一旦学习完成，我们便可随意从近似模型中生成新样本。
- 一类生成模型被称为“**基于似然的**”模型，旨在学习一个对观测数据样本赋予高似然的模型。这包括自回归模型、归一化流和变分自编码器（VAEs）。
- 另一种类似的方法是**基于能量的建模**，其中分布被学习为可任意灵活的能量函数，随后对其进行归一化。基于得分的生成模型与之密切相关；它们不是学习对能量函数本身进行建模，而是以神经网络的形式学习基于能量的模型的得分。

**扩散模型同时具有基于似然和基于得分的解释**。

不论哪种数据模态, 可以认为所观察到的数据**是由某个相关联的、不可见的潜在变量表示或生成**，可以将其记为随机变量 𝑧 。

表达这一想法最直观的方式是通过柏拉图的洞穴寓言。在寓言中，一群人一生都被锁在洞穴里，只能看到投射在他们面前墙壁上的二维阴影，而这些阴影是由经过火堆前、不可见的三维物体产生的。对这些人来说，**他们所观察到的一切实际上都由他们永远无法看见的高维抽象概念所决定**。

类似地，我们在现实世界中遇到的物体**也可能作为某些更高层表示的函数而生成**。例如，这些表示可以囊括颜色、大小、形状等抽象属性。于是，我们所观察到的东西可以被解释为这类抽象概念的三维投影或实例化，就像洞穴人观察到的东西实际上是三维物体的二维投影一样。尽管洞穴人永远无法看见(甚至完全理解)那些隐藏的物体，他们仍然可以对其进行推理并作出推断。类似地，我们可以近似描述我们所观察数据的潜在表示。

尽管柏拉图的寓言说明了这样一种想法：潜变量是可能不可观测、却决定观测的表示，但这一类比有一个需要注意的地方：在生成建模中，我们**通常希望学习低维潜在表示**，而不是更高维的表示。这是因为，在没有强先验的情况下，**试图学习比观测更高维的表示是徒劳无益的**。另一方面，学习低维潜在变量也可以被**视为一种压缩形式**，并且**有可能揭示出描述观测的、具有语义意义的结构**。

## Evidence Lower Bound（ELBO)

可以把潜变量和我们观测到的数据想象为由一个联合分布来建模 $p(x,z)$，生成建模的一种方法被称为“基于似然的”，即学习一个模型，以在所有观测到的 $x$ 上最大化似然  $p(x)$。

- 可以显式地边缘化掉潜变量 $z$ : $$p(x)=\int p(x,z)\,dz \tag{1}$$
- 或者通过概率链式法则：$$p(x)=\frac{p(x,z)}{p(z\mid x)} \tag{2}$$

直接计算并最大化似然 $p_\theta(x)$ 之所以困难，是因为它要么涉及对所有潜变量进行积分 $z$，这对复杂模型而言难以处理；要么涉及获得真值潜变量编码器 $p(z|x)$ 。**证据**[[Diffusion/ISSUES#证据 Evidence|ISSUES]]下界与观测数据的对数似然（证据）的关系可以写为：

$$
\log p(\boldsymbol{x})\geq\mathbb{E}_{q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})}\left[\log\frac{p(\boldsymbol{x},\boldsymbol{z})}{q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})}\right]
$$

在这里，$q_\phi(z\mid x)$ 是一个灵活的近似**变分**[[Diffusion/ISSUES#变分 variational|ISSUES]]分布，其参数为 $\phi$，我们试图对其进行优化。直观上，它可以被视为一个可参数化模型，经过学习来估计在给定观测 $x$ 时潜变量上的真实分布；换言之，它试图近似真实后验 $p(z|x)$。正如我们在探索变分自编码器时将会看到的，当我们通过调节参数 $\phi$ 以最大化证据下界来提高下界时，我们便获得了可用于对真实数据分布建模并从中采样的组件，从而学习到一个生成模型。

在式 1 的基础上利用 Jensen 不等式来推导证据下界（ELBO）：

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

然而这个证明没有提供任何直觉来说明证据下界究竟为什么实际上是证据的下界，因为Jensen不等式把这一点一笔带过了。此外，仅仅知道证据下界确实是数据的下界，并不能真正告诉我们为什么希望将其作为一个目标来最大化。因此在式 2 的基础上进行另外一种推导：

$$
\begin{aligned} \log p(\boldsymbol{x}) & =\log p(\boldsymbol{x})\int q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})dz \\ & =\int q_{\boldsymbol{\phi}}(z|\boldsymbol{x})(\log p(\boldsymbol{x}))dz \\ & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log p(x)\right] \\ & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(x,z)}{p(z|x)}\right] \\ & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(x,z)q_{\phi}(z|x)}{p(z|x)q_{\phi}(z|x)}\right] \\ & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(x,z)}{q_{\phi}(z|x)}\right]+\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{q_{\phi}(z|x)}{p(z|x)}\right] \\ & =\mathsf{E}_{q_{\phi}(z|x)}\left[\log\frac{p(\boldsymbol{x},\boldsymbol{z})}{q_{\phi}(z|x)}\right]+D_{\mathrm{KL}}(q_{\boldsymbol{\phi}}(z|\boldsymbol{x})\parallel p(z|\boldsymbol{x})) \\ & \geq\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(\boldsymbol{x},\boldsymbol{z})}{q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})}\right] \end{aligned}
$$

在引入希望建模的潜变量 $z$ 之后，我们的目标是学习这种描述观测数据的潜在结构。换言之，我们希望优化变分后验 $q_\phi(z|x)$ 的参数，使其与真实后验分布 $p(z|x)$ 完全匹配；这通过最小化它们之间的 KL 散度（理想情况下为零）来实现。

然而直接最小化这个 KL 散度项是难以处理的，因为我们无法获得真实 $p(z|x)$ 分布。但是注意到**观测数据的似然 $\log p(\boldsymbol{x})$ 对于 $\phi$ 始终是一个常数**，因为它是通过将所有的潜在变量 $z$ 从联合分布 $p(x, z)$ 中边缘化掉来计算的，并且完全不依赖于 $\phi$。由于证据下界项和 KL 散度项之和为一个常数，因此**关于 $\phi$  对证据下界项的任何最大化都必然导致对 KL 散度项的同等最小化**。因此，**可以将证据下界最大化，作为学习如何完美建模真实潜在后验分布的替代目标**；我们越是优化证据下界，我们的近似后验就越接近真实后验。此外，一旦训练完成，**证据下界还可以用来估计观测数据或生成数据的似然**，因为它被学习以近似模型证据 $\log p(\boldsymbol{x})$。

## Variational Autoencoders VAE

在VAE中，我们通过学习一个模型 $q_\phi(z|x)$ 作为编码器，将输入转化为潜在变量的概率分布；同时学习一个模型 $p_θ(x|z)$ 作为解码器，将给定的潜在向量 $z$ 转换为观测值 $x$。

$$
\begin{aligned} \mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(x,z)}{q_{\phi}(z|x)}\right] & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p_{\theta}(x|z)p(z)}{q_{\phi}(z|x)}\right] \\ & =\mathbb{E}_{q_{\phi}(z|x)}\left[\log p_{\theta}(x|z)\right]+\mathbb{E}_{q_{\phi}(z|x)}\left[\log\frac{p(z)}{q_{\phi}(z|x)}\right] \\ & =\underbrace{\mathbb{E}_{q_{\phi}(z|x)}\left[\log p_{\theta}(x|z)\right]}_{\text{reconstruction term}}-\underbrace{D_{\mathrm{KL}}(q_{\phi}(z|x)\parallel p(z))}_{\text{prior matching term}} \end{aligned}
$$

第一项衡量解码器基于我们的变分分布的重构似然；这确保了所学到的分布能够有效地对潜在变量建模，使原始数据可由这些潜在变量重新生成；第二项衡量所学到的变分分布与对潜变量持有的先验信念之间的相似程度；最大化证据下界等价于最大化其第一项并最小化其第二项。

VAE的显著特征在于，证据下界是在参数 $\phi$ 和 $\theta$ 上联合优化的。变分自编码器的编码器通常被选择用于**建模具有对角协方差的多元高斯分布**，而先验通常被选为**标准多元高斯分布**[[Math Is All You Need#高斯分布与扩散模型的数学基础]]。

$$
\begin{aligned} q_{\boldsymbol{\phi}}(z|x) & =\mathcal{N}(z;\mu_{\phi}(x),\sigma_{\phi}^{2}(x)\mathbf{I}) \\ p(z) & =\mathcal{N}(\boldsymbol{z};\boldsymbol{0},\mathbf{I}) \end{aligned}
$$

证据下界的 KL散度项可以解析计算，而重建项可以使用蒙特卡洛估计进行近似，因此目标可以重写为：

$$
\arg\max_{\boldsymbol{\phi},\boldsymbol{\theta}}\mathbb{E}_{q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})}\left[\log p_{\boldsymbol{\theta}}(\boldsymbol{x}|\boldsymbol{z})\right]-D_{\mathrm{KL}}(q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})\parallel p(\boldsymbol{z}))\approx\arg\max_{\boldsymbol{\phi},\boldsymbol{\theta}}\sum_{l=1}^{L}\log p_{\boldsymbol{\theta}}(\boldsymbol{x}|\boldsymbol{z}^{(l)})-D_{\mathrm{KL}}(q_{\boldsymbol{\phi}}(\boldsymbol{z}|\boldsymbol{x})\parallel p(\boldsymbol{z}))
$$

计算损失所依据的每个 $z^{(l)}$ 均由随机采样过程生成，而该过程通常不可微。当 $q_{\boldsymbol{\phi}}(z|x)$ 被设计用于对某些分布（包括多元高斯分布）建模时，可以通过重参数化技巧来解决这个问题。重参数化技巧将随机变量重写为噪声变量的确定性函数，这使得可以通过梯度下降来优化非随机项。任意高斯分布都可以解释为标准高斯分布，即通过加法将其均值从零平移至目标均值 $μ$，并通过目标方差 $σ^2$ 拉伸其方差。

$$
z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon,
\qquad\epsilon\sim\mathcal N(0,I).
$$

$z$ 被计算为输入 $x$ 和辅助噪声变量的确定性函数，随后可按需对 $\phi$ 计算梯度，以优化 $\mu_\phi(x)$ 和 $\sigma_\phi(x)$。训练完成后，可通过直接从隐空间 $p(z)$ 采样后经解码器处理来生成新数据；也可在将隐向量输入解码器前对其进行编辑，从而更精确地控制生成数据。

## Hierarchical Variational Autoencoders HVAE

分层变分自编码器(HVAE) 是变分自编码器(VAE)的一种推广，可扩展到潜变量上的多个层级。在这种形式下,潜变量本身被解释为由其他更高层、更抽象的潜在变量生成。在 MHVAE 中，生成过程是一条马尔可夫链。也就是说，沿层级向下的每一次转移都是马尔可夫式的。

![[figure-2.png]]

将马尔可夫 HVAE 的联合分布和后验表示为：

$$
\begin{aligned} & p(\boldsymbol{x},\boldsymbol{z}_{1:T})=p(z_{T})p_{\theta}(x|z_{1})\prod_{t=2}^{T}p_{\theta}(z_{t-1}|z_{t}) \\ & q_{\phi}(z_{1:T}|x)=q_{\phi}(z_{1}|x)\prod_{t=2}^{T}q_{\phi}(z_{t}|z_{t-1}) \end{aligned}
$$

然后，可以轻松地将证据下界扩展为：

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

当进一步研究变分扩散模型时，该目标可以进一步分解为可解释的组成部分。

## Variational Diffusion Models VDM

理解变分扩散模型(VDM)最简单的方法就是将其视为一个具有三个关键限制的马尔可夫分层变分自编码器：

- 潜在维度恰好等于数据维度。现在可以将真实数据样本和潜变量都表示为 $x_t$，其中 $t=0$ 表示真实数据样本，$t \in [1,T]$ 表示一个对应的潜变量，其层级由 $t$ 索引。VDM 后验与 MHVAE 后验相同，但现在可以重写为:
  $$
q(x_{1:T}\mid x_0)=\prod_{t=1}^T q(x_t\mid x_{t-1}).
$$
  
- 每个时间步的潜在编码器结构不是学习得到的，它被预定义为线性高斯模型。换句话说，它是一个以上一时间步输出为中心的高斯分布。与马尔可夫HVAE不同，每个时间步 $t$ 上编码器的结
- 构不是学习得到的；它被固定为线性高斯模型，其中均值和标准差可以预先作为超参数设置，或作为参数学习得到。在数学上,编码器转移表示为:

$$
q(x_t\mid x_{t-1})
=\mathcal N\big(x_t;\sqrt{\alpha_t}x_{t-1},(1-\alpha_t)I\big).
$$

- 潜在编码器的高斯参数随时间变化，使得在最终时间步 $T$ 时潜在变量的分布为标准高斯分布。可以更新马尔可夫 HVAE 的联合分布，从而将 VDM 的联合分布写为：

$$
p(x_{0:T})=p(x_T)\prod_{t=1}^T p_\theta(x_{t-1}\mid x_t),
\qquad p(x_T)=\mathcal N(x_T;0,I).
$$

直观来说，这组假设所描述的是图像输入随时间的一种稳定噪声化过程。我们通过添加高斯噪声逐步污染图像，直到其最终与纯高斯噪声完全一致。

![[figure-3.png]]

VDM中的编码器分布 $q(x_t\mid x_{t-1})$ 不再参数化，因为它们在每个时间步都被完全建模为具有已定义均值和方差参数的高斯分布。因此，在 VDM 中，我们只关注学习条件分布 $p_θ(x_{t−1}|x_t)$，以便能够模拟新数据。在优化 VDM 之后，采样过程就从 $p(x_T)$ 中采样高斯噪声，并迭代运行去噪转移 $p_θ(x_{t−1}|x_t)$ 共 $T$ 步，以生成一个新的 $x_0$

在VDM中同样可以最大化证据下界进行优化，利用马尔可夫性和贝叶斯法则将每个转移重写为：

$$
q(x_t\mid x_{t-1})=q(x_t\mid x_{t-1},x_0)
=\frac{q(x_{t-1}\mid x_t,x_0)q(x_t\mid x_0)}{q(x_{t-1}\mid x_0)}.
$$

借助该方程可以推导证据下界为：

$$
\begin{aligned} & =\mathsf{E}_{q(\boldsymbol{x}_{1}:T|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}+\log\prod_{t=2}^{T}\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{\frac{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})q(\boldsymbol{x}_{t}|\boldsymbol{x}_{0})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{0})}}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}+\log\frac{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}+\log\prod_{t=2}^{T}\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}+\sum_{t=2}^{T}\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})\right]+\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\right]+\sum_{t=2}^{T}\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}\left[\log p\boldsymbol{\theta}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})\right]+\mathsf{E}_{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\right]+\sum_{t=2}^{T}\mathsf{E}_{q(\boldsymbol{x}_{t},\boldsymbol{x}_{t-1}|\boldsymbol{x}_{0})}\left[\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\underbrace{\mathbb{E}_{q(\boldsymbol{x}_1|\boldsymbol{x}_0)}\left[\log p_{\boldsymbol{\theta}}(\boldsymbol{x}_0|\boldsymbol{x}_1)\right]}_{\text{reconstructionterm}}-\underbrace{D_{\boldsymbol{K}1}\left(q(\boldsymbol{x}_r|\boldsymbol{x}_0)\parallel p(\boldsymbol{x}_r)\right)}_{\text{priormatchingterm}}-\sum_{t=2}^T\underbrace{\mathbb{E}_{q(\boldsymbol{x}_t|\boldsymbol{x}_0)}\left[D_{\boldsymbol{K}1}\left(q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_t,\boldsymbol{x}_0)\parallel p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_t)\right)\right]}_{\text{demoisingmatchingterm}} \end{aligned}
$$
$$
\begin{aligned} & =\mathsf{E}_{q(\boldsymbol{x}_{1}:T|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}+\log\prod_{t=2}^{T}\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{\frac{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})q(\boldsymbol{x}_{t}|\boldsymbol{x}_{0})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{0})}}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}+\log\frac{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}+\log\prod_{t=2}^{T}\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}+\sum_{t=2}^{T}\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log p_{\boldsymbol{\theta}}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})\right]+\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\right]+\sum_{t=2}^{T}\mathsf{E}_{q(\boldsymbol{x}_{1:T}|\boldsymbol{x}_{0})}\left[\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\mathsf{E}_{q(\boldsymbol{x}_{1}|\boldsymbol{x}_{0})}\left[\log p\boldsymbol{\theta}(\boldsymbol{x}_{0}|\boldsymbol{x}_{1})\right]+\mathsf{E}_{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\left[\log\frac{p(\boldsymbol{x}_{T})}{q(\boldsymbol{x}_{T}|\boldsymbol{x}_{0})}\right]+\sum_{t=2}^{T}\mathsf{E}_{q(\boldsymbol{x}_{t},\boldsymbol{x}_{t-1}|\boldsymbol{x}_{0})}\left[\log\frac{p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t})}{q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_{t},\boldsymbol{x}_{0})}\right] \\ & =\underbrace{\mathbb{E}_{q(\boldsymbol{x}_1|\boldsymbol{x}_0)}\left[\log p_{\boldsymbol{\theta}}(\boldsymbol{x}_0|\boldsymbol{x}_1)\right]}_{\text{reconstructionterm}}-\underbrace{D_{\boldsymbol{KL}}\left(q(\boldsymbol{x}_T|\boldsymbol{x}_0)\parallel p(\boldsymbol{x}_r)\right)}_{\text{priormatchingterm}}-\sum_{t=2}^T\underbrace{\mathbb{E}_{q(\boldsymbol{x}_t|\boldsymbol{x}_0)}\left[D_{\boldsymbol{KL}}\left(q(\boldsymbol{x}_{t-1}|\boldsymbol{x}_t,\boldsymbol{x}_0)\parallel p_{\boldsymbol{\theta}}(\boldsymbol{x}_{t-1}|\boldsymbol{x}_t)\right)\right]}_{\text{demoisingmatchingterm}} \end{aligned}
$$


为什么条件最优传输不等于边缘最优传输

- 第一项可以解释为重建项，它预测在给定第一步潜在变量的情况下原始数据样本的对数概率。这一项也出现在普通变分自编码器中，并且可以类似地训练。
- 第二项表示最终加噪输入的分布与标准高斯先验的接近程度。它没有可训练参数，并且在我们的假设下也等于零。
- 第三项是去噪匹配项。我们学习期望的去噪转移步骤 $p_θ( x_{t−1}|x_t)$，作为对可处理的真值去噪转移步骤 $q(x_{t−1}|x_t, x_0)$ 的近似。该 $q(x_{t−1}|x_t, x_0)$ 转移步骤可以充当真值信号，因为它定义了如何对噪声图像 $x_t$ 进行去噪，并可获知最终完全去噪图像 $x_0$ 应该是什么。 因此，当两个去噪步骤尽可能接近匹配时，该项会被最小化，其接近程度由它们的 KL散度衡量。

