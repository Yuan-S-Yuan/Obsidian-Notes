## Understanding Diffusion Models: A Unified Perspective

### 证据 Evidence

> [!abstract] 直接回答
> 在这篇论文中，**evidence 指模型对已观察数据 $x$ 所赋予的整体概率或概率密度**。它通过把隐变量 $z$ 边缘化得到：
> $$
> \boxed{p_\theta(x)=\int p_\theta(x,z)\,dz
> =\int p_\theta(x\mid z)p(z)\,dz.}
> $$
> 通常将 $p_\theta(x)$ 称为 **evidence（证据）或 marginal likelihood（边缘似然）**，将 $\log p_\theta(x)$ 称为 **log evidence（对数证据）**。
>
> **本文在 ELBO 的讨论中，将“evidence”也用于指代 $\log p_\theta(x)$；ELBO 实际上是对数证据的下界。** 

#### “证据”究竟在衡量什么？

考虑隐变量生成模型：

$$
z\sim p(z),\qquad x\sim p_\theta(x\mid z).
$$

其中，$z$ 是未观察到的隐变量，$x$ 是已经观察到的数据，$\theta$ 是模型参数。论文前面常省略参数下标，写成 $p(x)$；这里补上 $\theta$，方便区分模型参数与变分参数。

观察到 $x$ 后，我们可以问两个不同的问题：

- **如果已知隐变量是某个 $z$，这份数据有多符合模型？** 对应 $p_\theta(x\mid z)$。
- **如果不指定 $z$，而综合模型认为可能的全部隐变量，这份数据有多符合模型？** 对应 $p_\theta(x)$。

第二个量就是这里的 evidence。它把各个隐变量下的条件分布按照先验进行加权混合：

$$
p_\theta(x)
=\mathbb E_{z\sim p(z)}\left[p_\theta(x\mid z)\right].
$$

因此，**evidence 不是某个隐变量解释数据的能力，而是整个生成模型综合所有隐变量之后，对观测数据的支持程度。**

#### 在扩散模型中，evidence 对应什么？

在扩散模型的隐变量解释下，观测数据是 $x_0$，隐变量1是整条中间状态路径 $x_{1:T}$。生成模型的联合分布为

$$
p_\theta(x_{0:T})
=p(x_T)\prod_{t=1}^T p_\theta(x_{t-1}\mid x_t).
$$

因此，数据 $x_0$ 的证据为

$$
\boxed{
p_\theta(x_0)
=\int p_\theta(x_{0:T})\,dx_{1:T},
}
$$

其中 $dx_{1:T}$ 表示对 $x_1,\ldots,x_T$ 的所有坐标积分。

它汇总了从终端噪声到当前数据的所有潜在生成路径，而不是某一条具体路径的概率密度。论文随后构造扩散模型的 ELBO，就是在为

$$
\log p_\theta(x_0)
$$

寻找可处理、可优化的下界。实际目标还会对训练数据 $x_0$ 取平均。

> [!summary] 阅读这篇论文时的准确理解
> **Evidence 是模型在综合所有隐变量后，赋予观测数据的边缘概率或密度 $p_\theta(x)$；论文 ELBO 部分讨论的具体目标是它的对数 $\log p_\theta(x)$。**
>
> 它不是先验，不是后验，也不是模型正确的概率。它与似然的关系是：固定数据、把它看成模型参数 $\theta$ 的函数时，$p_\theta(x)$ 就是边缘似然。

### 变分 variational

变分（variational）的核心含义是：把一个难以直接求出的概率分布，用一族可处理的分布来近似，再通过优化寻找其中最合适的分布。在本论文中，变分（variational）对应于在由参数 $\phi$ 描述的一族候选后验分布中，优化选择 $q_\phi(z\mid x)$。
## Denoising Diffusion Probabilistic Models

