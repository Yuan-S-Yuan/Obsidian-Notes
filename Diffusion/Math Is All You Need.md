## 似然、先验与后验

> [!abstract] 核心关系
> **先验**表示看到本次数据之前，对未知量的概率描述；**似然**表示在不同未知量取值下，已观察数据得到模型支持的程度；**后验**表示结合先验和已观察数据之后，对未知量更新得到的概率描述。
>
> 贝叶斯公式将三者联系起来：
> $$
> \underbrace{p(\theta\mid D)}_{\text{后验}}
> =
> \frac{
> \underbrace{p(D\mid\theta)}_{\text{似然项}}
> \underbrace{p(\theta)}_{\text{先验}}
> }{
> \underbrace{p(D)}_{\text{证据／边缘似然}}
> }.
> $$

设我们想研究一枚硬币出现正面的概率。

- $\theta$：硬币出现正面的概率，是需要推断的未知量。
- $D$：已经观察到的投掷结果，是本次推断使用的数据。
- $p(D\mid\theta)$：假设正面概率为 $\theta$ 时，模型给出数据 $D$ 的概率。

例如，若硬币公平，即 $\theta=0.5$，且每次投掷相互独立，那么连续三次出现正面的概率为

$$
p(HHH\mid\theta=0.5)=(0.5)^3=0.125.
$$

我们通常知道实际观察到了什么，却不知道硬币的真实参数。因此，推断要回答的是：**观察到这些结果之后，应该如何判断 $\theta$？**

> 这里用 $\theta$ 介绍概念，但被推断的未知量也可以是**假设、类别或隐变量 $z$**。在扩散模型中，我们常常关心观察到 $x$ 后，隐变量 $z$ 的分布 $p_\theta(z\mid x)$。

### 似然

考虑

$$
p(D\mid\theta).
$$

如果**固定 $\theta$**，**让 $D$ 变化**，它描述的是**给定参数时，可能出现哪些数据**：这是**关于数据的概率分布**。

如果**固定已经观察到的数据 $D$**，**让 $\theta$ 变化**，就得到似然函数：

$$
\boxed{\mathcal L(\theta;D)=p(D\mid\theta).}
$$

它用于比较：**哪些参数取值能让当前这份数据获得更高的概率或概率密度**。

因此，概率和似然的区别主要在于**固定谁、观察谁**。

| 观察角度      | 固定的量        | 考察变化的量      | 回答的问题            |
| --------- | ----------- | ----------- | ---------------- |
| 数据的条件概率分布 | 参数 $\theta$ | 数据 $D$      | 假设参数如此，什么数据容易出现？ |
| 似然函数      | 已观察数据 $D$   | 参数 $\theta$ | 哪些参数更支持已经出现的数据？  |

设 $D=HHH$，则

$$
\mathcal L(\theta;HHH)=\theta^3.
$$

对于两个候选参数，

$$
\mathcal L(0.5;HHH)=0.125,
\qquad
\mathcal L(0.75;HHH)=0.421875.
$$

它们的似然比为

$$
\frac{\mathcal L(0.75;HHH)}{\mathcal L(0.5;HHH)}
=\frac{0.421875}{0.125}=3.375.
$$

这说明：**在 $\theta=0.75$ 的假设下，这份数据出现的概率是在 $\theta=0.5$ 假设下的 $3.375$ 倍。**

但这并不直接说明“$\theta=0.75$ 的概率是另一个取值的 $3.375$ 倍”；后一个结论**还需要考虑先验**。

#### 似然不是参数的概率分布

固定 $\theta$ 时，$p(D\mid\theta)$ 对所有可能数据求和或积分**必须等于 $1$**。但固定 $D$ 后，似然函数对参数求和或积分**不必等于 $1$**，例如：

$$
\int_0^1\mathcal L(\theta;HHH)\,d\theta
=\int_0^1\theta^3\,d\theta
=\frac14\neq1.
$$

在似然比较和最大似然估计中，与 $\theta$ 无关的正乘法常数不影响结论；但如果要计算证据的数值，就必须保留相应的归一化因素。

#### 多个独立样本与对数似然

若 $D=(x_1,\ldots,x_n)$ 中的样本在给定 $\theta$ 后条件独立，则

$$
p(D\mid\theta)=\prod_{i=1}^n p(x_i\mid\theta).
$$

取对数后得到对数似然：

$$
\ell(\theta;D)
=\log\mathcal L(\theta;D)
=\sum_{i=1}^n\log p(x_i\mid\theta).
$$

对数把连乘变为求和，**便于计算和求导**。由于对数函数严格递增，**最大化似然与最大化对数似然得到相同的最优参数**。

### 先验

**先验分布 $p(\theta)$，是使用本次数据 $D$ 更新之前，对未知量 $\theta$ 的概率描述。**

先验可以来自历史数据、领域知识、对称性假设或建模约定。它既可以表达已有知识，也可以表达不确定性。

例如，假设一枚硬币只有两种可能：

- $H_1$：公平硬币，$\theta=0.5$。
- $H_2$：偏向正面的硬币，$\theta=0.75$。

若在观察本次投掷结果之前，认为两种情况同样可能，可以设

$$
P(H_1)=P(H_2)=\frac12.
$$

如果根据生产历史判断，公平硬币更常见，也可以设

$$
P(H_1)=0.8,
\qquad P(H_2)=0.2.
$$

这两组数描述的是**硬币属于哪种类型的不确定性**，不是硬币一次投掷正面朝上的概率。后者分别是 $0.5$ 和 $0.75$。

> [!tip] “先验”是相对于本次更新而言的
> 先验不等于“完全没有数据时的猜测”。以前的数据可以用于形成当前先验。一次更新得到的后验，也可以在下一次接收新数据时作为先验，但不能把同一份数据重复计算。

### 后验

**后验分布 $p(\theta\mid D)$，是观察到数据 $D$ 后，对未知量 $\theta$ 更新得到的概率描述。**

它结合了两个方面：

- 观察数据之前，这个参数有多可信，即先验 $p(\theta)$。
- 假设这个参数成立，当前数据有多容易出现，即似然 $p(D\mid\theta)$。

贝叶斯公式可以直接从联合概率的两种分解得到：

$$
p(\theta,D)
=p(D\mid\theta)p(\theta)
=p(\theta\mid D)p(D).
$$

当 $p(D)>0$ 时，两边除以 $p(D)$：

$$
\boxed{
p(\theta\mid D)=\frac{p(D\mid\theta)p(\theta)}{p(D)}.
}
$$

对固定数据而言，$p(D)$ 不随候选参数 $\theta$ 变化，因此也可以写成

$$
\boxed{
p(\theta\mid D)\propto p(D\mid\theta)p(\theta).
}
$$

### 完整数值例子：观察三次正面后，如何更新判断？

仍然只考虑 $H_1$ 和 $H_2$ 两种硬币，先验各为 $1/2$。假设给定硬币类型后，各次投掷独立。现在观察到 $D=HHH$。

| 假设                | 先验 $P(H_i)$ | 似然 $P(D\mid H_i)$ | 先验与似然的乘积    |
| ----------------- | ----------- | ----------------- | ----------- |
| $H_1:\theta=0.5$  | $0.5$       | $0.5^3=0.125$     | $0.0625$    |
| $H_2:\theta=0.75$ | $0.5$       | $0.75^3=0.421875$ | $0.2109375$ |

先计算证据，即在这两种可能的硬币之间按先验加权后，观察到三次正面的总概率：

$$
\begin{aligned}
P(D)
&=P(D\mid H_1)P(H_1)+P(D\mid H_2)P(H_2)\\
&=0.0625+0.2109375\\
&=0.2734375.
\end{aligned}
$$

再分别归一化：

$$
P(H_1\mid D)
=\frac{0.0625}{0.2734375}
=\frac8{35}\approx22.86\%,
$$

$$
P(H_2\mid D)
=\frac{0.2109375}{0.2734375}
=\frac{27}{35}\approx77.14\%.
$$

观察数据前，两种硬币各有 $50\%$ 的概率；观察到三次正面后，偏向正面的硬币获得了更高的后验概率。但公平硬币并没有被排除，因为它也可能连续出现三次正面。

如果改用 $P(H_1)=0.8$、$P(H_2)=0.2$ 的先验，相同数据会得到

$$
P(H_2\mid D)
=\frac{0.421875\times0.2}
{0.125\times0.8+0.421875\times0.2}
=\frac{27}{59}\approx45.76\%.
$$

此时 $H_2$ 虽然具有更高的似然，后验概率仍然小于 $H_1$。不过，它已经从先验的 $20\%$ 上升到了约 $45.76\%$。

这个例子体现了：**数据通过似然改变原有判断，而最终的后验由先验和似然共同决定。**

两种假设的更新也可以用一个紧凑公式表示：

$$
\underbrace{\frac{P(H_2\mid D)}{P(H_1\mid D)}}_{\text{后验比}}
=
\underbrace{\frac{P(D\mid H_2)}{P(D\mid H_1)}}_{\text{似然比}}
\underbrace{\frac{P(H_2)}{P(H_1)}}_{\text{先验比}}.
$$

### 证据、连续变量与概率密度

#### 为什么分母叫“边缘似然”？

如果未知量是离散的，证据为

$$
p(D)=\sum_{\theta}p(D\mid\theta)p(\theta).
$$

如果未知量是连续的，证据为

$$
p(D)=\int p(D\mid\theta)p(\theta)\,d\theta.
$$

这个操作将未知量 $\theta$ 求和或积分掉，称为**边缘化**。因此，$p(D)$ 也称为边缘似然。

它既是后验的归一化因子，也表示模型在综合考虑先验中的所有参数可能性之后，对数据的整体支持程度。

#### 连续变量时，$p$ 往往表示密度

对于连续随机变量，$p(x)$ 通常是概率密度，而不是“恰好取到 $x$ 的概率”。区间概率需要积分：

$$
P(a\leq X\leq b)=\int_a^b p(x)\,dx.
$$

在具有连续密度的模型中，单点概率 $P(X=x)=0$，但对应密度 $p(x)$ 可以为正，甚至大于 $1$。

因此，连续观测数据的似然通常是**数据的概率密度作为参数的函数**。它同样可以比较和优化，不会因为单点概率为零而失去意义。

#### 连续参数的简单例子

假设硬币参数 $\theta$ 可以在 $[0,1]$ 内连续取值，先验为均匀分布：

$$
p(\theta)=1,\qquad 0\leq\theta\leq1.
$$

观察到具体序列 $D=HHT$ 后，似然为

$$
\mathcal L(\theta;D)=\theta^2(1-\theta).
$$

证据为

$$
p(D)=\int_0^1\theta^2(1-\theta)\,d\theta
=\frac13-\frac14=\frac1{12}.
$$

因此后验密度为

$$
p(\theta\mid D)=12\theta^2(1-\theta),\qquad0\leq\theta\leq1.
$$

它是一个完整分布，表达观察数据后对参数仍然存在的不确定性，而不只是给出一个估计值。

> [!note] “具体序列”与“正面次数”是不同的数据事件
> 若只记录“三次中有两次正面”，似然应写成 $\binom32\theta^2(1-\theta)$。它包含 $HHT$、$HTH$、$THH$ 三种序列。组合系数与 $\theta$ 无关，因此在这个例子中会在后验归一化时约去，但两个数据事件的证据数值不同。

### 最大似然、最大后验与完整后验的区别

**最大似然估计（MLE）**选择使已观察数据似然最大的参数：

$$
\hat\theta_{\mathrm{MLE}}
=\arg\max_{\theta}p(D\mid\theta).
$$

**最大后验估计（MAP）**选择后验概率或密度最大的参数：

$$
\begin{aligned}
\hat\theta_{\mathrm{MAP}}
&=\arg\max_{\theta}p(\theta\mid D)\\
&=\arg\max_{\theta}\left[\log p(D\mid\theta)+\log p(\theta)\right].
\end{aligned}
$$

MLE 只使用似然；MAP 还考虑先验。**若先验在候选参数范围内为常数，二者的最优解可以相同**。

而**完整后验推断**保留 $p(\theta\mid D)$ 这个分布，**用于描述不确定性和进行预测**。MLE 与 MAP 都只给出一个**点估计**（点估计就是：**用参数空间中的一个具体取值，作为未知参数的估计）**，**不能代替完整分布**。

例如，预测下一次是否出现正面，可以对后验进行平均：

$$
P(X_{\mathrm{new}}=H\mid D)
=\int_0^1 \theta\,p(\theta\mid D)\,d\theta.
$$

对上面的连续参数例子，这个概率为

$$
12\int_0^1\theta^3(1-\theta)\,d\theta
=12\left(\frac14-\frac15\right)=\frac35.
$$

这里预测概率是 $3/5$，而该例的 MLE 和 MAP 都是 $2/3$。**这说明“用整个后验预测”与“把最优参数代入模型预测”并不总是相同**。

### 与扩散模型论文中 VAE 表述的对应

在隐变量生成模型中，设

- $x$：观察到的数据，例如一张图像。
- $z$：生成该数据的隐变量。
- $\theta$：生成模型的参数。

生成过程写成

$$
p_\theta(x,z)=p(z)p_\theta(x\mid z).
$$

此时贝叶斯公式为

$$

p_\theta(z\mid x)
=\frac{p_\theta(x\mid z)p(z)}{p_\theta(x)}.

$$

| 表达式                 | 含义                                          | 在 VAE 中的角色                  |
| ------------------- | ------------------------------------------- | --------------------------- |
| $p(z)$              | 观察 $x$ 之前，对隐变量的分布假设                         | 隐变量先验，常取标准高斯                |
| $p_\theta(x\mid z)$ | 给定 $z$ 后，数据 $x$ 的条件分布；固定 $x$ 时也是关于 $z$ 的似然项 | 解码器定义的条件分布                  |
| $p_\theta(z\mid x)$ | 观察到 $x$ 后，隐变量的真实模型后验                        | 通常难以直接计算                    |
| $p_\theta(x)$       | 对 $z$ 积分后的数据边缘密度                            | 证据；作为 $\theta$ 的函数时是数据的边缘似然 |
| $q_\phi(z\mid x)$   | 用可计算分布近似 $p_\theta(z\mid x)$                | 编码器定义的近似后验                  |

这里

$$
p_\theta(x)=\int p_\theta(x\mid z)p(z)\,dz.
$$

**“真实模型后验”指在当前生成模型下，由贝叶斯公式确定的精确后验，不表示该模型一定等于现实中的真实数据生成机制。**

还需要区分两个推断层次：

1. **推断隐变量 $z$**：给定模型参数 $\theta$ 和观测 $x$，研究 $p_\theta(z\mid x)$。此时先验是 $p(z)$。
2. **学习模型参数 $\theta$**：利用训练数据调整 $\theta$，例如最大化 $\sum_i\log p_\theta(x_i)$。常规 VAE 训练通常对 $\theta$ 作点估计，并不因此自动引入参数先验 $p(\theta)$。

因此，看到论文中的“prior”“posterior”“likelihood”时，要先问清楚：**它是关于哪个未知量的？当前固定了哪些观测和参数？**

VAE 用近似后验 $q_\phi(z\mid x)$ 引入 ELBO，其核心恒等式为

$$
\log p_\theta(x)
=\operatorname{ELBO}(x;\theta,\phi)
+D_{\mathrm{KL}}\!\left(q_\phi(z\mid x)\,\|\,p_\theta(z\mid x)\right).
$$

由于 KL 散度非负，ELBO 是对数证据的下界。这也是理解似然、先验和后验后，继续阅读论文中变分推断与扩散模型推导的起点。

> [!summary] 阅读公式时的检查清单
> - **先验**：还没有利用本次观测更新时，未知量的分布是什么？
> - **似然**：固定已观察数据后，不同未知量取值对数据的支持程度如何？
> - **后验**：把先验与似然结合并归一化后，未知量的分布是什么？
> - **证据**：把未知量边缘化之后，数据在整个模型下的概率或密度是什么？


## 联合分布与边缘分布

> [!abstract] 核心关系
> **联合分布**描述多个随机变量共同取值的概率规律；**边缘分布**只关注其中一部分变量，把其余变量的所有可能取值汇总起来。
>
> 从联合分布得到边缘分布的操作称为**边缘化**：离散变量用求和，连续变量在存在联合密度时用积分。
> $$
> p_X(x)=\sum_y p_{X,Y}(x,y)
> \qquad\text{或}\qquad
> p_X(x)=\int p_{X,Y}(x,y)\,dy.
> $$
> **保留谁，就不对谁求和或积分；消去谁，就对谁的全部可能取值求和或积分。**

### 1. 什么是联合分布？

设 $X$ 和 $Y$ 是定义在同一个概率空间上的两个随机变量。例如，在某个城市随机抽取一个“日期与行人”的观测：

- $X$ 表示当天是否下雨：$X=1$ 表示下雨，$X=0$ 表示不下雨。
- $Y$ 表示该行人是否带伞：$Y=1$ 表示带伞，$Y=0$ 表示不带伞。

**联合分布描述的是随机向量 $(X,Y)$ 的分布，即两者各种取值组合出现的概率规律。**

例如，

$$
P(X=1,Y=1)
$$

表示“下雨并且带伞”同时发生的概率。逗号表示联合考虑两个条件，对应事件的交集，而不是“或者”，也不表示条件概率。

#### 离散变量：联合概率质量函数

如果 $X,Y$ 都是离散变量，定义

$$
p_{X,Y}(x,y)=P(X=x,Y=y).
$$

它需要满足

$$
p_{X,Y}(x,y)\geq0,
\qquad
\sum_x\sum_y p_{X,Y}(x,y)=1.
$$

也就是说，每一种取值组合的概率非负，所有可能组合的概率之和等于 $1$。

#### 连续变量：联合概率密度函数

如果 $(X,Y)$ 存在联合概率密度，记为 $f_{X,Y}(x,y)$，则区域 $A$ 内的概率为

$$
P\big((X,Y)\in A\big)
=\iint_A f_{X,Y}(x,y)\,dx\,dy.
$$

联合密度满足

$$
f_{X,Y}(x,y)\geq0,
\qquad
\int_{-\infty}^{\infty}\int_{-\infty}^{\infty}
f_{X,Y}(x,y)\,dy\,dx=1.
$$

> [!note] 分布、概率和密度的区别
> 联合分布是整体的概率规律；离散情况下可以用联合概率质量函数描述，存在密度的连续情况下可以用联合概率密度描述。密度 $f_{X,Y}(x,y)$ 本身不是点事件的概率，区域概率才由积分得到。
>
> 本节用 $p$ 表示离散概率质量，用 $f$ 表示连续密度以便区分。机器学习论文经常统一使用 $p$，需要根据变量类型判断其含义。并非所有连续随机向量都存在普通的联合密度，例如 $Y=X$ 的分布集中在一条直线上；联合分布和边缘分布的概念仍然成立。

### 2. 什么是边缘分布？

**边缘分布是从联合分布中，只保留部分变量所得到的分布。**

对于上面的例子：

- $p_{X,Y}(x,y)$ 同时描述“是否下雨”和“是否带伞”。
- $p_X(x)$ 只描述“是否下雨”，不区分是否带伞。
- $p_Y(y)$ 只描述“是否带伞”，不区分是否下雨。

如果只想知道下雨的概率，就必须同时考虑“下雨且带伞”和“下雨且不带伞”这两种情况：

$$
P(X=1)
=P(X=1,Y=0)+P(X=1,Y=1).
$$

这个等式成立，是因为右侧两个事件**互不重叠，并且合起来恰好覆盖所有 $X=1$ 的情况**。

一般地，对离散变量有

$$
\boxed{p_X(x)=\sum_y p_{X,Y}(x,y),}
\qquad
\boxed{p_Y(y)=\sum_x p_{X,Y}(x,y).}
$$

若存在联合密度，则有

$$
\boxed{f_X(x)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dy,}
$$

$$
\boxed{f_Y(y)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dx.}
$$

“边缘”这个名称可以通过概率表理解：对表格的行、列求和，得到的结果常写在表格的最右侧和最下侧，也就是表格的边缘。

### 3. 离散例子：从联合概率表得到边缘分布

假设联合概率如下，右侧和底部已经列出了边缘概率：

| $X$：是否下雨 | $Y=0$：不带伞 | $Y=1$：带伞 | $X$ 的边缘概率 |
| --- | --- | --- | --- |
| $X=0$：不下雨 | $0.50$ | $0.10$ | $0.60$ |
| $X=1$：下雨 | $0.10$ | $0.30$ | $0.40$ |
| $Y$ 的边缘概率 | $0.60$ | $0.40$ | $1.00$ |

表格内部四个数给出联合分布：

$$
\begin{aligned}
P(X=0,Y=0)&=0.50,\\
P(X=0,Y=1)&=0.10,\\
P(X=1,Y=0)&=0.10,\\
P(X=1,Y=1)&=0.30.
\end{aligned}
$$

它们之和为 $1$。

对每一行求和，就是消去 $Y$，得到 $X$ 的边缘分布：

$$
P(X=0)=0.50+0.10=0.60,
$$

$$
P(X=1)=0.10+0.30=0.40.
$$

对每一列求和，就是消去 $X$，得到 $Y$ 的边缘分布：

$$
P(Y=0)=0.50+0.10=0.60,
$$

$$
P(Y=1)=0.10+0.30=0.40.
$$

注意，两组边缘分布都分别归一化：

$$
\sum_x p_X(x)=1,
\qquad
\sum_y p_Y(y)=1.
$$

不能把两个不同分布的所有数加在一起，再要求总和等于 $1$。

### 4. 边缘分布与条件分布有什么区别？

这一点直接连接上一节的先验与后验。

- **边缘化**：不指定另一个变量的具体取值，汇总它的所有可能情况。
- **条件化**：已知另一个变量满足某个条件，在这个条件下重新计算概率。

例如：

$$
P(Y=1)=0.40
$$

表示不额外限定天气时，带伞的概率。

而

$$
P(Y=1\mid X=1)
=\frac{P(X=1,Y=1)}{P(X=1)}
=\frac{0.30}{0.40}=0.75
$$

表示已经知道下雨时，带伞的概率。

这里 $0.30$、$0.40$、$0.75$ 分别回答三个不同的问题：

| 类型 | 表达式 | 数值 | 含义 |
| --- | --- | --- | --- |
| 联合概率 | $P(X=1,Y=1)$ | $0.30$ | 下雨并且带伞 |
| 边缘概率 | $P(Y=1)$ | $0.40$ | 不限定天气时带伞 |
| 条件概率 | $P(Y=1\mid X=1)$ | $0.75$ | 已知下雨时带伞 |

> [!warning] 积分掉一个变量，不等于把它固定为某个值
> $$
> p_X(x)=\sum_y p_{X,Y}(x,y)
> $$
> 与
> $$
> p_{X\mid Y}(x\mid y_0)
> =\frac{p_{X,Y}(x,y_0)}{p_Y(y_0)}
> $$
> 是两种不同操作。后一个式子要求 $p_Y(y_0)>0$。
>
> 也不能只把联合分布中的 $y$ 符号删掉。边缘化通过求和或积分汇总概率，条件化则需要按条件事件的概率重新归一化。

### 5. 联合、边缘、条件分布之间的公式关系

#### 联合分布可以分解为“边缘 × 条件”

由条件概率的定义，在对应条件概率有定义时，

$$
p(y\mid x)=\frac{p(x,y)}{p_X(x)}.
$$

因此

$$
\boxed{
p(x,y)=p_X(x)p(y\mid x)=p_Y(y)p(x\mid y).
}
$$

这称为概率的乘法公式或链式法则。连续且存在相应密度时，也有对应的密度分解。

#### 边缘化结合链式法则，得到全概率公式

将 $p(x,y)=p(x\mid y)p_Y(y)$ 代入边缘化公式，得到

$$
\boxed{
p_X(x)=\sum_y p(x\mid y)p_Y(y).
}
$$

存在联合密度时，对应为

$$
\boxed{
f_X(x)=\int f(x\mid y)f_Y(y)\,dy.
}
$$

所以，**边缘分布可以理解为按另一个变量的分布，对各个条件分布进行加权混合**。

这里不是简单地把 $p(x\mid y)$ 对不同 $y$ 作等权平均，而是使用 $p_Y(y)$ 作为权重。

#### 用同一联合分布的两种分解，得到贝叶斯公式

因为

$$
p(x\mid y)p_Y(y)=p(y\mid x)p_X(x),
$$

所以当 $p_X(x)>0$ 时，

$$
\boxed{
p(y\mid x)=\frac{p(x\mid y)p_Y(y)}{p_X(x)}.
}
$$

把 $y$ 理解为未知量，把 $x$ 理解为观测数据，右侧就对应“似然 × 先验 ÷ 证据”，左侧是后验。

**先验、似然、后验所描述的贝叶斯更新，可以建立在同一个联合分布的分解与边缘化之上。**

### 6. 知道边缘分布，能否恢复联合分布？

**一般不能。联合分布包含变量之间的依赖关系，而各自的边缘分布通常没有保留这部分信息。**

例如，下面两个模型都满足

$$
P(X=0)=P(X=1)=\frac12,
\qquad
P(Y=0)=P(Y=1)=\frac12.
$$

但它们的联合分布可以完全不同：

| $(X,Y)$ 的取值组合 | 模型 A：相互独立 | 模型 B：始终相等 |
| --- | --- | --- |
| $(0,0)$ | $1/4$ | $1/2$ |
| $(0,1)$ | $1/4$ | $0$ |
| $(1,0)$ | $1/4$ | $0$ |
| $(1,1)$ | $1/4$ | $1/2$ |

模型 A 可以通过独立投掷两枚公平硬币产生；模型 B 可以通过只投掷一枚公平硬币，再令 $Y=X$ 产生。

它们的边缘分布相同，但

$$
P_A(X=Y)=\frac12,
\qquad
P_B(X=Y)=1.
$$

因此，仅知道各自的分布，不能判断它们如何共同变化。

#### 独立性是一个重要的特殊情况

对于离散变量，$X$ 与 $Y$ 独立，当且仅当对所有取值有

$$
\boxed{p_{X,Y}(x,y)=p_X(x)p_Y(y).}
$$

存在联合密度时，独立性对应

$$
f_{X,Y}(x,y)=f_X(x)f_Y(y)
$$

几乎处处成立。

所以，如果**额外知道变量独立**，就能用两个边缘分布的乘积恢复联合分布。没有独立性这一条件，不能直接相乘。

在天气与带伞的例子中，

$$
P(X=1,Y=1)=0.30,
$$

而

$$
P(X=1)P(Y=1)=0.40\times0.40=0.16.
$$

二者不等，因此该模型中的天气与带伞并不独立。

> [!tip] 边缘化总是可以做，不要求独立
> 求和或积分得到边缘分布是一般规则。独立性只在试图把联合分布写成边缘分布乘积时才是关键条件。
>
> 若已知一个边缘分布及相应的条件分布，例如 $p_X(x)$ 和 $p(y\mid x)$，也可以通过链式法则恢复联合分布，而不要求独立。

### 7. 连续例子：积分范围由联合分布的支持区域决定

设联合密度为

$$
f_{X,Y}(x,y)=
\begin{cases}
2, & 0<x<y<1,\\
0, & \text{其他情况}.
\end{cases}
$$

这表示概率均匀地分布在单位正方形内满足 $x<y$ 的三角形区域中。该三角形面积为 $1/2$，所以密度为 $2$ 时总概率恰好是 $1$：

$$
\int_0^1\int_0^y 2\,dx\,dy
=\int_0^1 2y\,dy=1.
$$

#### 求 $X$ 的边缘密度：保留 $x$，对 $y$ 积分

固定一个 $x\in(0,1)$ 后，允许的 $y$ 满足 $x<y<1$，因此

$$
f_X(x)=\int_x^1 2\,dy=2(1-x),\qquad0<x<1.
$$

在区间外，$f_X(x)=0$。

直观上，$x$ 越小，与它相容的 $y$ 范围越宽，因此对应的边缘密度越大。

#### 求 $Y$ 的边缘密度：保留 $y$，对 $x$ 积分

固定一个 $y\in(0,1)$ 后，允许的 $x$ 满足 $0<x<y$，因此

$$
f_Y(y)=\int_0^y 2\,dx=2y,\qquad0<y<1.
$$

在区间外，$f_Y(y)=0$。

两者都归一化：

$$
\int_0^1 2(1-x)\,dx=1,
\qquad
\int_0^1 2y\,dy=1.
$$

#### 同一例子中的条件密度

对于 $0<y<1$，

$$
f_{X\mid Y}(x\mid y)
=\frac{f_{X,Y}(x,y)}{f_Y(y)}
=\frac{2}{2y}=\frac1y,
\qquad0<x<y,
$$

在其他 $x$ 处为 $0$。

也就是说，给定 $Y=y$ 后，$X$ 在 $(0,y)$ 上均匀分布。这与边缘密度 $f_X(x)=2(1-x)$ 明显不同。

> [!warning] 不要忽略积分区域
> 这里的联合密度并不是在整个单位正方形上都等于 $2$。若直接把 $f_X(x)$ 写成 $\int_0^1 2\,dy$，就把联合密度为零的区域也当成了非零区域。
>
> 可以使用全实轴积分，但必须保留完整的分段密度；若只积分非零部分，积分上下限就要随保留变量的取值正确变化。

### 8. 多个变量与期望中的边缘化

#### 边缘分布不一定是一维分布

对于三个变量的联合分布 $p(x,y,z)$，只消去 $z$，可以得到关于 $(X,Y)$ 的二维边缘分布：

$$
p(x,y)=\int p(x,y,z)\,dz.
$$

若只保留 $X$，则

$$
p_X(x)=\iint p(x,y,z)\,dy\,dz.
$$

这里以存在密度的连续变量为例；离散变量将积分替换成求和，混合变量则按各变量类型分别使用求和或积分。

因此，$p(x,y)$ 相对于 $p(x,y,z)$ 是边缘分布，同时它本身又是 $(X,Y)$ 的联合分布。**“联合”和“边缘”描述的是不同关系，并非互相排斥的标签。**

#### 只依赖部分变量的函数，其期望只需要对应的边缘分布

假设期望存在，且函数 $g(x)$ 不依赖 $y$，那么

$$
\begin{aligned}
\mathbb E_{(X,Y)\sim p}[g(X)]
&=\iint g(x)p(x,y)\,dy\,dx\\
&=\int g(x)\left[\int p(x,y)\,dy\right]dx\\
&=\int g(x)p_X(x)\,dx\\
&=\mathbb E_{X\sim p_X}[g(X)].
\end{aligned}
$$

这不要求 $X$ 与 $Y$ 独立。它只是把被积函数不需要的变量边缘化掉。

但如果函数是 $g(x,y)$，同时依赖两个变量，就通常不能直接换成只关于 $X$ 的期望。需要先对 $Y$ 的条件分布取期望：

$$
\mathbb E[g(X,Y)]
=\mathbb E_X\left[\mathbb E[g(X,Y)\mid X]\right].
$$

### 9. 与隐变量模型和扩散模型的联系

#### 隐变量模型：从联合分布得到观测数据的边缘分布

在上一节的 VAE 表述中，$x$ 是观测数据，$z$ 是隐变量。生成模型定义

$$
p_\theta(x,z)=p(z)p_\theta(x\mid z).
$$

只关心数据 $x$ 时，需要把所有可能的 $z$ 汇总起来：

$$
\boxed{
p_\theta(x)
=\int p_\theta(x,z)\,dz
=\int p_\theta(x\mid z)p(z)\,dz.
}
$$

该式的含义是：同一个观测 $x$ 可能由不同的隐变量生成，模型对 $x$ 的整体概率密度要综合所有隐变量的贡献，而不是只挑选一个最可能的 $z$。

> [!warning] 边缘化不等于最大化
> $$
> \int p_\theta(x,z)\,dz
> $$
> 与
> $$
> \max_z p_\theta(x,z)
> $$
> 是不同的操作。前者汇总全部隐变量取值的贡献，后者只选择联合密度最高的取值。

反过来，观察到 $x$ 后推断 $z$，得到的是条件分布：

$$
p_\theta(z\mid x)=\frac{p_\theta(x,z)}{p_\theta(x)}.
$$

因此，**边缘化用于得到 $p_\theta(x)$，条件化用于得到 $p_\theta(z\mid x)$**，二者通过同一个联合分布联系起来。

#### 扩散模型：从整条路径得到某个时刻的分布

给定原始数据 $x_0$，正向扩散链的条件联合分布为

$$
q(x_{1:T}\mid x_0)=\prod_{s=1}^Tq(x_s\mid x_{s-1}).
$$

其中 $x_{1:T}=(x_1,\ldots,x_T)$。该乘积分解使用了正向链的 Markov 假设。

如果只关心时刻 $t$，就可以从截至 $t$ 的路径分布中消去中间状态：

$$
\boxed{
q(x_t\mid x_0)
=\int\cdots\int
\left[\prod_{s=1}^tq(x_s\mid x_{s-1})\right]
dx_1\cdots dx_{t-1}.
}
$$

这里保留了 $x_t$，积分消去了 $x_1,\ldots,x_{t-1}$。$x_0$ 始终作为给定条件，没有被积分掉。

因此，$q(x_t\mid x_0)$ 既是给定 $x_0$ 的**条件分布**，又是整条路径条件联合分布的**边缘分布**。

同样地，可以通过两步分解与边缘化写成

$$
\begin{aligned}
q(x_t\mid x_0)
&=\int q(x_t,x_{t-1}\mid x_0)\,dx_{t-1}\\
&=\int q(x_t\mid x_{t-1},x_0)
q(x_{t-1}\mid x_0)\,dx_{t-1}\\
&=\int q(x_t\mid x_{t-1})
q(x_{t-1}\mid x_0)\,dx_{t-1}.
\end{aligned}
$$

第一步是边缘化，第二步是链式法则，第三步才使用 Markov 性。只有明确这些步骤，才能判断哪些条件可以省略。

如果还要把原始数据 $x_0$ 的不确定性也考虑进去，就进一步得到加噪数据的无条件边缘分布：

$$
q_t(x_t)=\int q(x_t\mid x_0)p_{\mathrm{data}}(x_0)\,dx_0.
$$

这里 $p_{\mathrm{data}}$ 是数据分布；若使用有限训练集的经验分布，上述积分对应对训练样本的加权求和。$q_t$ 这一记号用于区分边缘分布与条件扰动核。

**给定一张图像后的加噪分布 $q(x_t\mid x_0)$，与综合所有图像得到的加噪边缘分布 $q_t(x_t)$，是两个不同的分布。**

### 10. 常用关系速查

下表采用离散变量记法；存在密度的连续情形将相应求和替换为积分。

| 已知内容 | 要求的内容 | 计算方式 |
| --- | --- | --- |
| 联合分布 $p(x,y)$ | 边缘分布 $p_X(x)$ | $p_X(x)=\sum_y p(x,y)$ |
| 联合分布及 $p_Y(y)>0$ | 条件分布 $p(x\mid y)$ | $p(x\mid y)=p(x,y)/p_Y(y)$ |
| 边缘分布与条件分布 | 联合分布 | $p(x,y)=p_X(x)p(y\mid x)$ |
| 两个边缘分布 | 联合分布 | 一般无法唯一确定 |
| 两个边缘分布，且已知独立 | 联合分布 | $p(x,y)=p_X(x)p_Y(y)$ |

> [!summary] 三个概念的区别
> - **联合分布**：这些变量怎样共同取值？
> - **边缘分布**：汇总其余变量的所有情况后，所关注变量怎样取值？
> - **条件分布**：已经知道其他变量满足某个条件时，所关注变量怎样取值？
>
> 联合分布通过求和或积分得到边缘分布；通过除以相应的边缘概率或密度得到条件分布。边缘分布与条件分布相乘，则可重建联合分布。

### 相关阅读

- 本文前一节：[[#似然、先验与后验]]。
- Calvin Luo, *Understanding Diffusion Models: A Unified Perspective* (2022)：第 2 页式 (1)–(2) 对应隐变量的边缘化与联合分布分解；第 6–7 页式 (23)–(32) 涉及层级模型和扩散链的联合分布；第 10–11 页式 (59)–(70) 推导 $q(x_t\mid x_0)$。本节的概率表与三角形密度例子是为说明基础概念而构造的示例。


## 高斯分布与扩散模型的数学基础

> [!abstract] 本节要建立的理解
> 高斯分布不仅是一条“钟形曲线”，还是一个由均值与协方差完全确定、在线性变换下保持封闭的概率分布族。扩散模型采用线性高斯加噪，正是为了让多步加噪、条件后验和训练目标都能得到可计算的表达式。
>
> 讲解顺序：**一元高斯 → 均值、方差与协方差 → 多元高斯 → 对角与各向同性协方差 → 线性变换与重参数化 → 高斯边缘、条件和乘积 → 扩散模型公式。**

### 预备知识：随机变量、均值和方差

#### 随机变量

用大写 $X$ 表示随机变量，小写 $x$ 表示它的一次具体取值。例如，重复进行同一项测量时，每次误差不同，测量误差可以用随机变量 $X$ 描述。

对于具有密度 $p(x)$ 的连续随机变量，区间概率是

$$
P(a<X<b)=\int_a^b p(x)\,dx.
$$


#### 均值：分布的平均位置

若期望存在，均值定义为

$$
\mu=\mathbb E[X]=\int_{-\infty}^{\infty}x\,p(x)\,dx.
$$

它是用概率密度加权的平均值，也可以理解为大量独立重复采样的样本均值所趋近的目标。

#### 方差：围绕均值的平均平方偏离

方差定义为

$$\sigma^2=\operatorname{Var}(X)
=\mathbb E[(X-\mu)^2].

$$

展开平方并利用 $\mathbb E[X]=\mu$，得到

$$
\operatorname{Var}(X)=\mathbb E[X^2]-(\mathbb E[X])^2.
$$

标准差是方差的非负平方根：

$$
\sigma=\sqrt{\operatorname{Var}(X)}.
$$

对常数 $a,b$，

$$
\mathbb E[aX+b]=a\mu+b,
\qquad
\operatorname{Var}(aX+b)=a^2\sigma^2.
$$

第二个式子来自

$$
\mathbb E\big[(aX+b-(a\mu+b))^2\big]
=a^2\mathbb E[(X-\mu)^2].
$$

> [!warning] 乘在噪声前面的系数与方差之间差一个平方
> 如果 $\epsilon\sim\mathcal N(0,1)$，那么 $a\epsilon$ 的方差是 $a^2$。要得到方差为 $v$ 的噪声，应使用 $\sqrt v\,\epsilon$，不是 $v\epsilon$。

### 一元高斯分布

#### 定义与记号

高斯分布也叫正态分布。当随机变量 $X$ 的密度为

$$
\boxed{
p(x)=\frac1{\sqrt{2\pi\sigma^2}}
\exp\left[-\frac{(x-\mu)^2}{2\sigma^2}\right],
\qquad \sigma^2>0,
}
$$

就记作

$$
X\sim\mathcal N(\mu,\sigma^2).
$$

其中 $\mu$ 是均值，$\sigma^2$ 是方差。

**表达式 $\mathcal N(x;\mu,\sigma^2)$ 通常表示在位置 $x$ 计算这个高斯的密度**；$X\sim\mathcal N(\mu,\sigma^2)$ 表示随机变量服从该分布。密度函数与随机变量本身是不同对象。

#### 密度公式详解

先看标准化距离

$$
\frac{x-\mu}{\sigma}.
$$

它表示 $x$ 距离均值有多少个标准差。平方后放进负指数，使距离均值越远的位置密度越小：

$$
\exp\left[-\frac12\left(\frac{x-\mu}{\sigma}\right)^2\right].
$$

前面的 $1/(\sqrt{2\pi}\sigma)$ 用来归一化，确保总面积是 $1$。标准差增大时曲线变宽，峰值相应降低。

若作换元 $u=(x-\mu)/\sigma$，$dx=\sigma\,du$，则

$$
\int_{-\infty}^{\infty}p(x)\,dx
=\frac1{\sqrt{2\pi}}
\int_{-\infty}^{\infty}e^{-u^2/2}\,du=1.
$$

这里使用高斯积分 $\int_{-\infty}^{\infty}e^{-u^2/2}\,du=\sqrt{2\pi}$。

#### 标准高斯与标准化

当 $\mu=0$、$\sigma^2=1$ 时，得到标准高斯：

$$
Z\sim\mathcal N(0,1).
$$

一般高斯可以标准化为

$$
\frac{X-\mu}{\sigma}\sim\mathcal N(0,1),
$$

反过来，也可以从标准高斯构造：

$$
\boxed{X=\mu+\sigma Z.}
$$

**这就是高斯重参数化最基本的形式：先采一个标准高斯，再缩放和平移。**

例如，$X\sim\mathcal N(3,4)$ 表示均值为 $3$、方差为 $4$、标准差为 $2$，所以应写成 $X=3+2Z$。

![一元高斯中均值与标准差的作用](assets/gaussian-math-univariate.png)

图中左侧固定标准差、改变均值，展示平移；右侧固定均值、改变标准差，展示宽度与峰值的变化。曲线各自的总面积均为 $1$。

### 协方差矩阵

#### 随机向量与均值向量

一张图像有许多像素，一个观测可以包含多个特征，此时用随机向量描述：

$$
\mathbf X=
\begin{bmatrix}X_1\\X_2\\\vdots\\X_d\end{bmatrix}
\in\mathbb R^d
$$

其均值是逐坐标取期望：

$$
\boldsymbol\mu=\mathbb E[\mathbf X]
=\begin{bmatrix}\mathbb E[X_1]\\\vdots\\\mathbb E[X_d]\end{bmatrix}.
$$

**“多元”表示一次观测由多个随机坐标组成，不表示有多个高斯峰。** 一个二维高斯描述一个二维随机向量；多个高斯的加权混合则属于另一种模型。

#### 两个坐标的协方差

协方差定义为

$$
\operatorname{Cov}(X_i,X_j)
=\mathbb E[(X_i-\mu_i)(X_j-\mu_j)].
$$

- 协方差为正：两者相对均值的偏离倾向于同号。
- 协方差为负：两者相对均值的偏离倾向于异号。
- 协方差为零：两者**不相关**，即这种平均乘积为零；**一般不能推出独立**。

当两个标准差均非零时，相关系数为

$$
\rho_{ij}
=\frac{\operatorname{Cov}(X_i,X_j)}{\sigma_i\sigma_j},
\qquad -1\leq\rho_{ij}\leq1.
$$

协方差有单位，相关系数是无量纲的标准化指标。

#### 协方差矩阵的定义

$$
\boxed{
\boldsymbol\Sigma
=\operatorname{Cov}(\mathbf X)
=\mathbb E[(\mathbf X-\boldsymbol\mu)(\mathbf X-\boldsymbol\mu)^\top].
}
$$

因为列向量乘行向量得到矩阵，所以

$$
\boldsymbol\Sigma=
\begin{bmatrix}
\operatorname{Var}(X_1)&\operatorname{Cov}(X_1,X_2)&\cdots\\
\operatorname{Cov}(X_2,X_1)&\operatorname{Var}(X_2)&\cdots\\
\vdots&\vdots&\ddots
\end{bmatrix}.
$$

对角线描述各维度自身的波动，非对角线描述不同维度的共同变化。

二维时可以写成

$$
\boldsymbol\Sigma=
\begin{bmatrix}
\sigma_1^2&\rho\sigma_1\sigma_2\\
\rho\sigma_1\sigma_2&\sigma_2^2
\end{bmatrix}.
$$

#### 协方差矩阵的对称、半正定性质

交换 $i,j$ 不改变乘积，因此 $\Sigma_{ij}=\Sigma_{ji}$，即矩阵对称。

对任意向量 $\mathbf a$，

$$
\mathbf a^\top\boldsymbol\Sigma\mathbf a
=\mathbb E\left[(\mathbf a^\top(\mathbf X-\boldsymbol\mu))^2\right]
=\operatorname{Var}(\mathbf a^\top\mathbf X)\geq0.
$$

这就是半正定性。它还给出一个重要解释：**协方差矩阵决定沿任意方向投影时的方差。**

若对所有非零 $\mathbf a$ 都严格大于零，则 $\boldsymbol\Sigma$ 正定，记作 $\boldsymbol\Sigma\succ0$，此时可逆，且行列式为正。

如果某个非零方向的方差等于零，随机向量就被限制在更低维的仿射子空间中。相应的高斯称为退化高斯；它仍是合法分布，但没有覆盖整个 $\mathbb R^d$ 的普通密度。

### 多元高斯分布

#### 定义：任意线性组合仍是一元高斯

若随机向量 $\mathbf X$ 的任意线性组合 $\mathbf a^\top\mathbf X$ 都服从一元高斯，允许方差为零的退化情形，则称 $\mathbf X$ 服从多元高斯：

$$
\mathbf X\sim\mathcal N(\boldsymbol\mu,\boldsymbol\Sigma).
$$

它满足

$$
\mathbf a^\top\mathbf X
\sim\mathcal N(\mathbf a^\top\boldsymbol\mu,
\mathbf a^\top\boldsymbol\Sigma\mathbf a).
$$

一个多元高斯由均值向量和协方差矩阵完全确定。

#### 非退化多元高斯的密度

当 $\boldsymbol\Sigma\succ0$ 时，

$$
\boxed{
p(\mathbf x)
=\frac1{(2\pi)^{d/2}\det(\boldsymbol\Sigma)^{1/2}}
\exp\left[
-\frac12(\mathbf x-\boldsymbol\mu)^\top
\boldsymbol\Sigma^{-1}(\mathbf x-\boldsymbol\mu)
\right].
}
$$

符号的维度分别为：

| 符号                                                                                | 维度／含义             |
| --------------------------------------------------------------------------------- | ----------------- |
| $\mathbf x,\boldsymbol\mu$                                                        | $d\times1$ 列向量    |
| $\boldsymbol\Sigma$                                                               | $d\times d$ 协方差矩阵 |
| $\boldsymbol\Sigma^{-1}$                                                          | 协方差的逆矩阵，称为精度矩阵    |
| $\det(\boldsymbol\Sigma)$                                                         | 行列式，是一个标量         |
| $(\mathbf x-\boldsymbol\mu)^\top\boldsymbol\Sigma^{-1}(\mathbf x-\boldsymbol\mu)$ | 标量，称为马氏距离的平方      |

当 $d=1$ 时，该公式正好退化为一元高斯密度。

#### 多元公式为何有这个形式？

取 $d$ 个相互独立的标准高斯，组成 $\boldsymbol\epsilon\sim\mathcal N(\mathbf0,I_d)$。它们的联合密度是

$$
p(\boldsymbol\epsilon)
=\prod_{i=1}^d\frac1{\sqrt{2\pi}}e^{-\epsilon_i^2/2}
=(2\pi)^{-d/2}e^{-\boldsymbol\epsilon^\top\boldsymbol\epsilon/2}.
$$

对正定矩阵 $\boldsymbol\Sigma$，可以找到可逆矩阵 $L$ 满足 $LL^\top=\boldsymbol\Sigma$。令

$$
\mathbf X=\boldsymbol\mu+L\boldsymbol\epsilon.
$$

变量变换给出

$$
p_{\mathbf X}(\mathbf x)
=p_{\boldsymbol\epsilon}\big(L^{-1}(\mathbf x-\boldsymbol\mu)\big)
\frac1{|\det L|}.
$$

其中

$$
L^{-\top}L^{-1}=(LL^\top)^{-1}=\boldsymbol\Sigma^{-1},
\qquad
|\det L|=\sqrt{\det\boldsymbol\Sigma}.
$$

代入就得到上述密度。指数里的二次型来自标准化后的平方长度；行列式因子用于补偿线性变换造成的体积伸缩。

> [!warning] 每个坐标都是高斯，不足以说明联合分布是多元高斯
> 设 $U\sim\mathcal N(0,1)$，$S$ 独立于 $U$ 且以相同概率取 $+1$ 或 $-1$，令 $V=SU$。则 $U,V$ 各自都是标准高斯，协方差也为零，但总有 $V^2=U^2$，所以它们不独立。
>
> $(U,V)$ 集中在 $v=u$ 与 $v=-u$ 两条直线上，不是协方差为 $I_2$ 的二维高斯。多元高斯的定义要求所有线性组合为高斯，而不只是各坐标的边缘分布为高斯。

### 协方差的几何意义：圆、椭圆与旋转

密度相同的位置满足

$$
(\mathbf x-\boldsymbol\mu)^\top
\boldsymbol\Sigma^{-1}(\mathbf x-\boldsymbol\mu)=c,
\qquad c>0.
$$

在二维中是椭圆，在高维中是椭球面。均值决定中心，协方差决定各方向的伸展与朝向。

将对称正定协方差作特征分解：

$$
\boldsymbol\Sigma
=Q\Lambda Q^\top,
\qquad
\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_d).
$$

$Q$ 的列是正交单位特征向量，$\lambda_i>0$ 是特征值。旋转到这些方向后，令 $\mathbf u=Q^\top(\mathbf x-\boldsymbol\mu)$，则等密度条件变为

$$
\sum_{i=1}^d\frac{u_i^2}{\lambda_i}=c.
$$

所以特征向量给出椭球主轴方向，$\sqrt{\lambda_i}$ 给出对应方向的标准差。方差越大，沿该方向相同的欧氏位移在统计意义上越不异常。

![不同协方差下的二维高斯等高线](assets/gaussian-math-covariance.png)

图中三个高斯的均值都是零。各向同性协方差对应圆形等高线；不等方差的对角协方差对应与坐标轴平行的椭圆；具有非零协方差的一般高斯可以呈现倾斜椭圆。曲线表示等密度位置，不是概率为 $1$ 的边界。

### 具有对角协方差的多元高斯

#### 对角协方差：不同维度允许不同方差

当

$$
\boldsymbol\Sigma
=\operatorname{diag}(\sigma_1^2,\ldots,\sigma_d^2)
=\begin{bmatrix}
\sigma_1^2&0&\cdots&0\\
0&\sigma_2^2&\cdots&0\\
\vdots&\vdots&\ddots&\vdots\\
0&0&\cdots&\sigma_d^2
\end{bmatrix},
$$

就称协方差矩阵是对角的。非对角项为零意味着任意不同坐标的协方差为零。

若各 $\sigma_i>0$，有

$$
\boldsymbol\Sigma^{-1}
=\operatorname{diag}(\sigma_1^{-2},\ldots,\sigma_d^{-2}),
\qquad
\det\boldsymbol\Sigma=\prod_{i=1}^d\sigma_i^2.
$$

因此多元高斯密度可以逐步改写为

$$
\begin{aligned}
p(\mathbf x)
&=\frac1{(2\pi)^{d/2}\prod_i\sigma_i}
\exp\left[-\frac12\sum_{i=1}^d\frac{(x_i-\mu_i)^2}{\sigma_i^2}\right]\\
&=\prod_{i=1}^d\left\{
\frac1{\sqrt{2\pi}\sigma_i}
\exp\left[-\frac{(x_i-\mu_i)^2}{2\sigma_i^2}\right]
\right\}\\
&=\prod_{i=1}^d\mathcal N(x_i;\mu_i,\sigma_i^2).
\end{aligned}
$$

联合密度分解成各自边缘密度的乘积，因此：

$$
\boxed{\text{联合高斯且协方差对角}\ \Longrightarrow\ \text{各坐标相互独立}.}
$$

**这里必须保留“联合高斯”这个前提。对一般分布，对角协方差只说明不相关。**

#### 各向同性高斯：对角项全部相等

如果进一步有

$$
\sigma_1^2=\cdots=\sigma_d^2=\sigma^2,
$$

则

$$
\boldsymbol\Sigma=\sigma^2 I_d,
\qquad
\mathbf X\sim\mathcal N(\boldsymbol\mu,\sigma^2I_d).
$$

这是各向同性高斯：以均值为中心，任意单位方向的方差都相同，因为

$$
\operatorname{Var}(\mathbf a^\top\mathbf X)
=\mathbf a^\top\sigma^2I_d\mathbf a=\sigma^2,
\qquad\|\mathbf a\|_2=1.
$$

其密度简化为

$$
p(\mathbf x)
=\frac1{(2\pi\sigma^2)^{d/2}}
\exp\left[-\frac{\|\mathbf x-\boldsymbol\mu\|_2^2}{2\sigma^2}\right].
$$

若均值也为零，且方差为 $1$，就是标准多元高斯：

$$
\boldsymbol\epsilon\sim\mathcal N(\mathbf0,I_d).
$$

其所有坐标相互独立且都服从 $\mathcal N(0,1)$。它不是“每个分量都等于零”，零只表示每个分量的期望。

#### 四种常见形式的比较

| 类型 | 协方差 | 坐标方差 | 坐标之间的关系 |
| --- | --- | --- | --- |
| 一般多元高斯 | $\boldsymbol\Sigma\succ0$ | 可以不同 | 可以相关 |
| 对角协方差高斯 | $\operatorname{diag}(\sigma_1^2,\ldots,\sigma_d^2)$ | 可以不同 | 相互独立 |
| 各向同性高斯 | $\sigma^2 I_d$ | 全部相同 | 相互独立 |
| 标准多元高斯 | $I_d$，且均值为零 | 全部为 $1$ | 独立同分布的标准高斯 |

例如，$\operatorname{diag}(1,4)$ 是对角协方差，但不是各向同性；$4I_2$ 既是对角协方差，也各向同性。

对角性依赖坐标系。一般高斯旋转到协方差的特征向量坐标后，协方差会变成对角矩阵；这并不说明原来的坐标相互独立。各向同性则更强：以均值为中心进行任意正交旋转后，分布都不变。

### 线性变换、采样与重参数化

#### 仿射变换（线性变换+平移）保持高斯

若 $\mathbf X\sim\mathcal N(\boldsymbol\mu,\boldsymbol\Sigma)$，令

$$
\mathbf Y=A\mathbf X+\mathbf b,
$$

则

$$
\boxed{
\mathbf Y\sim\mathcal N(A\boldsymbol\mu+\mathbf b,
A\boldsymbol\Sigma A^\top).
}
$$

均值由期望的线性性得到；协方差由定义得到：

$$
\begin{aligned}
\operatorname{Cov}(\mathbf Y)
&=\mathbb E[A(\mathbf X-\boldsymbol\mu)(\mathbf X-\boldsymbol\mu)^\top A^\top]\\
&=A\boldsymbol\Sigma A^\top.
\end{aligned}
$$

高斯性则来自：对任意 $\mathbf c$，$\mathbf c^\top\mathbf Y$ 都是 $\mathbf X$ 的线性组合加常数。若 $A$ 降秩，输出可能是退化高斯。

#### 一般高斯怎样采样？

取 $L$ 满足 $LL^\top=\boldsymbol\Sigma$，例如正定矩阵的 Cholesky 分解。采样

$$
\boldsymbol\epsilon\sim\mathcal N(\mathbf0,I_d),
\qquad
\boxed{\mathbf X=\boldsymbol\mu+L\boldsymbol\epsilon.}
$$

于是 $\mathbb E[\mathbf X]=\boldsymbol\mu$，$\operatorname{Cov}(\mathbf X)=LL^\top=\boldsymbol\Sigma$。

对角协方差时，$L=\operatorname{diag}(\sigma_1,\ldots,\sigma_d)$，所以

$$
\boxed{\mathbf X=\boldsymbol\mu+\boldsymbol\sigma\odot\boldsymbol\epsilon.}
$$

$\odot$ 表示逐元素乘法，即 $X_i=\mu_i+\sigma_i\epsilon_i$。各向同性时进一步简化成 $\mathbf X=\boldsymbol\mu+\sigma\boldsymbol\epsilon$。

#### 为什么重参数化能帮助 VAE 训练？

假设

$$
q_\phi(z\mid x)
=\mathcal N\big(z;\mu_\phi(x),\operatorname{diag}(\sigma_\phi^2(x))\big).
$$

将采样改写成

$$
z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon,
\qquad\epsilon\sim\mathcal N(0,I),
$$

就把随机性放进不依赖 $\phi$ 的基础噪声 $\epsilon$ 中。给定一次抽到的 $\epsilon$ 后，$z$ 对参数 $\phi$ 是可微的确定性函数。

例如，在可交换微分与期望的条件下，

$$
\nabla_\phi\mathbb E_{q_\phi(z\mid x)}[h(z)]
=\mathbb E_{\epsilon\sim\mathcal N(0,I)}
\left[\nabla_\phi h\big(\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon\big)\right].
$$

因此可以通过采样估计右侧并反向传播。重参数化没有消除随机性，而是把参数依赖从“采样分布”转移到了“可微变换”中。

### 8. 独立高斯之和为什么仍然是高斯？

设随机向量 $\mathbf U,\mathbf V$ 独立，且

$$
\mathbf U\sim\mathcal N(\boldsymbol\mu_U,\Sigma_U),
\qquad
\mathbf V\sim\mathcal N(\boldsymbol\mu_V,\Sigma_V).
$$

则

$$
\boxed{
a\mathbf U+b\mathbf V
\sim\mathcal N(a\boldsymbol\mu_U+b\boldsymbol\mu_V,
a^2\Sigma_U+b^2\Sigma_V).
}
$$

均值直接利用期望的线性性；方差相加需要独立性消掉交叉协方差。独立高斯拼接后是联合高斯，线性变换又保持高斯，所以结论不仅描述均值和协方差，还确定了完整分布。

如果不独立，一般有

$$
\operatorname{Cov}(a\mathbf U+b\mathbf V)
=a^2\Sigma_U+b^2\Sigma_V
+ab\big(\operatorname{Cov}(\mathbf U,\mathbf V)
+\operatorname{Cov}(\mathbf V,\mathbf U)\big).
$$

而要保证和仍为高斯，还需要联合高斯等额外条件，不能只知道两者分别具有高斯边缘分布。

#### 扩散模型最常用的特例

若 $\epsilon_1,\epsilon_2$ 独立且均为 $\mathcal N(0,I)$，则

$$
a\epsilon_1+b\epsilon_2
\sim\mathcal N(0,(a^2+b^2)I).
$$

当 $a^2+b^2>0$，定义

$$
\epsilon=
\frac{a\epsilon_1+b\epsilon_2}{\sqrt{a^2+b^2}},
$$

就有 $\epsilon\sim\mathcal N(0,I)$，以及

$$
a\epsilon_1+b\epsilon_2=\sqrt{a^2+b^2}\,\epsilon.
$$

例如，$\sqrt{0.3}\epsilon_1+\sqrt{0.7}\epsilon_2$ 仍是标准高斯，而不是标准差为 $\sqrt{0.3}+\sqrt{0.7}$ 的高斯。

> [!warning] 合成噪声不再独立于组成它的原始噪声
> 上面的 $\epsilon$ 是 $\epsilon_1,\epsilon_2$ 的函数。若换成一个重新独立采样的标准高斯，只能说结果具有相同分布，不能说每次样本的数值严格相等。
>
> 若重复使用同一个噪声，则 $a\epsilon+b\epsilon=(a+b)\epsilon$，方差是 $(a+b)^2I$，不是 $(a^2+b^2)I$。

### 9. 高斯的边缘分布与条件分布

#### 高斯的边缘仍然是高斯

将一个联合高斯分块写成

$$
\begin{bmatrix}\mathbf X_a\\\mathbf X_b\end{bmatrix}
\sim\mathcal N\left(
\begin{bmatrix}\boldsymbol\mu_a\\\boldsymbol\mu_b\end{bmatrix},
\begin{bmatrix}
\Sigma_{aa}&\Sigma_{ab}\\
\Sigma_{ba}&\Sigma_{bb}
\end{bmatrix}
\right).
$$

则边缘分布为

$$
\boxed{\mathbf X_a\sim\mathcal N(\boldsymbol\mu_a,\Sigma_{aa}),}
\qquad
\boxed{\mathbf X_b\sim\mathcal N(\boldsymbol\mu_b,\Sigma_{bb}).}
$$

取出一部分坐标本身就是线性变换，因此不需要复杂积分也能确定边缘分布。注意，取的是对应的协方差子矩阵，而不是精度矩阵的子矩阵。

#### 给定一部分坐标后，条件分布仍是高斯

若 $\Sigma_{bb}$ 可逆，则

$$
\boxed{
\mathbf X_a\mid\mathbf X_b=\mathbf x_b
\sim\mathcal N(\boldsymbol\mu_{a\mid b},\Sigma_{a\mid b}),
}
$$

其中

$$
\boldsymbol\mu_{a\mid b}
=\boldsymbol\mu_a+
\Sigma_{ab}\Sigma_{bb}^{-1}(\mathbf x_b-\boldsymbol\mu_b),
$$

$$
\Sigma_{a\mid b}
=\Sigma_{aa}-\Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}.
$$

均值根据观察到的 $\mathbf x_b$ 移动；条件协方差在联合高斯模型中不依赖 $\mathbf x_b$ 的具体数值，并且不大于边缘协方差，这里的大小按半正定矩阵顺序理解。

这个结论可以通过“残差”看清楚。令

$$
\mathbf R=\mathbf X_a-\boldsymbol\mu_a
-\Sigma_{ab}\Sigma_{bb}^{-1}(\mathbf X_b-\boldsymbol\mu_b).
$$

直接计算可得

$$
\operatorname{Cov}(\mathbf R,\mathbf X_b)=0,
\qquad
\operatorname{Cov}(\mathbf R)=\Sigma_{a\mid b}.
$$

由于 $(\mathbf R,\mathbf X_b)$ 联合高斯，零交叉协方差意味着两个块相互独立。因此给定 $\mathbf X_b=\mathbf x_b$ 后，$\mathbf R$ 的分布不变，把确定性的均值项加回去便得到条件公式。

#### 二维数值例子

若

$$
\begin{bmatrix}X\\Y\end{bmatrix}
\sim\mathcal N\left(
\begin{bmatrix}0\\0\end{bmatrix},
\begin{bmatrix}1&0.8\\0.8&1\end{bmatrix}
\right),
$$

则边缘分布都是标准高斯，但

$$
X\mid Y=y\sim\mathcal N(0.8y,1-0.8^2)
=\mathcal N(0.8y,0.36).
$$

观察到 $Y=1$ 后，$X$ 的条件均值变成 $0.8$，标准差从 $1$ 变成 $0.6$。这是条件信息带来的更新，与上一节“对另一个变量积分得到边缘分布”不同。

### 10. 高斯密度的乘积、配平方与贝叶斯更新

#### 先区分两个不同操作

“独立高斯随机变量相加”与“关于同一个变量的两个高斯密度相乘”完全不同：

- 随机变量相加：独立时，协方差相加。
- 密度相乘后归一化：正定情形下，精度矩阵相加。

第二种操作正是高斯贝叶斯后验推导的基础。

#### 一元情形：逐步配平方

考虑同一个未知量 $z$ 上的两个密度因子：

$$
g(z)=\mathcal N(z;m_1,v_1)\mathcal N(z;m_2,v_2),
\qquad v_1,v_2>0.
$$

暂时省略与 $z$ 无关的因子，得到

$$
g(z)\propto
\exp\left[-\frac12\left(
\frac{(z-m_1)^2}{v_1}+\frac{(z-m_2)^2}{v_2}
\right)\right].
$$

展开括号：

$$
\frac{(z-m_1)^2}{v_1}+\frac{(z-m_2)^2}{v_2}
=\left(\frac1{v_1}+\frac1{v_2}\right)z^2
-2\left(\frac{m_1}{v_1}+\frac{m_2}{v_2}\right)z+C,
$$

其中 $C$ 不依赖 $z$。定义

$$
v_*^{-1}=v_1^{-1}+v_2^{-1},
\qquad
m_*=v_*\left(\frac{m_1}{v_1}+\frac{m_2}{v_2}\right),
$$

则上述二次式可写成

$$
\frac{(z-m_*)^2}{v_*}+C',
$$

因此

$$
\boxed{
g(z)\propto\mathcal N(z;m_*,v_*).
}
$$

乘积本身一般没有归一化，归一化后才是该高斯分布。$1/v$ 称为精度；方差越小，精度越大，在合并均值时获得的权重越高。

#### 数值例子：高斯先验与带噪观测

设未知量的先验为 $Z\sim\mathcal N(0,4)$，观察模型为

$$
Y=Z+\eta,
\qquad\eta\sim\mathcal N(0,1),
\qquad\eta\text{ 与 }Z\text{ 独立}.
$$

观察到 $Y=3$ 后，关于 $z$ 的似然项正比于 $\exp[-(3-z)^2/2]$。与先验相乘可得

$$
v_{\mathrm{post}}=\left(\frac14+1\right)^{-1}=0.8,
$$

$$
m_{\mathrm{post}}
=0.8\left(\frac04+\frac31\right)=2.4.
$$

所以

$$
Z\mid Y=3\sim\mathcal N(2.4,0.8).
$$

先验中心是 $0$，观测值是 $3$；由于观测噪声方差比先验方差小，后验均值更靠近观测值。

#### 多元形式与通用配方规则

如果关于 $\mathbf z$ 的密度可写成

$$
p(\mathbf z)\propto
\exp\left[-\frac12(\mathbf z^\top\Lambda\mathbf z-2\mathbf h^\top\mathbf z)\right],
\qquad\Lambda\succ0,
$$

则令 $\mathbf m=\Lambda^{-1}\mathbf h$，有

$$
\mathbf z^\top\Lambda\mathbf z-2\mathbf h^\top\mathbf z
=(\mathbf z-\mathbf m)^\top\Lambda(\mathbf z-\mathbf m)
-\mathbf h^\top\Lambda^{-1}\mathbf h.
$$

最后一项不依赖 $\mathbf z$，吸收到归一化常数后，得到

$$
\boxed{p(\mathbf z)=\mathcal N(\mathbf z;\Lambda^{-1}\mathbf h,\Lambda^{-1}).}
$$

两个正定高斯密度相乘时，

$$
\Lambda=\Sigma_1^{-1}+\Sigma_2^{-1},
\qquad
\mathbf h=\Sigma_1^{-1}\mathbf m_1+\Sigma_2^{-1}\mathbf m_2.
$$

**推高斯后验时，找出二次项系数 $\Lambda$ 与一次项系数 $\mathbf h$，就能读出协方差与均值。**

#### 更一般的线性高斯观测

若 $\mathbf z\sim\mathcal N(\mathbf m_0,S_0)$，观测模型为

$$
\mathbf y=H\mathbf z+\boldsymbol\eta,
\qquad\boldsymbol\eta\sim\mathcal N(0,R),
$$

噪声独立于 $\mathbf z$，且 $S_0,R$ 正定，那么

$$
S_{\mathrm{post}}^{-1}=S_0^{-1}+H^\top R^{-1}H,
$$

$$
\mathbf m_{\mathrm{post}}
=S_{\mathrm{post}}(S_0^{-1}\mathbf m_0+H^\top R^{-1}\mathbf y).
$$

这是将先验与似然的二次型展开后应用上述规则所得。扩散模型的条件高斯后验是这个线性高斯更新的特例。

### 11. 应用一：论文中的正向加噪与多步边缘分布

#### 单步加噪的每一个符号

论文式 (31) 定义

$$
q(x_t\mid x_{t-1})
=\mathcal N\big(x_t;\sqrt{\alpha_t}x_{t-1},(1-\alpha_t)I\big),
\qquad 0<\alpha_t<1.
$$

给定 $x_{t-1}$ 后：

- 均值为 $\sqrt{\alpha_t}x_{t-1}$，是缩小后的上一时刻样本。
- 每个坐标的条件方差为 $1-\alpha_t$。
- 条件协方差为标量乘单位矩阵，因此是各向同性高斯。

对应采样形式为

$$
\boxed{
x_t=\sqrt{\alpha_t}x_{t-1}
+\sqrt{1-\alpha_t}\,\epsilon_t,
\qquad\epsilon_t\sim\mathcal N(0,I).
}
$$

不同时间步的噪声相互独立，并且当前噪声独立于已有状态。

这里是“给定上一状态后的条件高斯”，不代表所有图像构成的数据边缘分布是高斯，也不代表自然图像的像素彼此独立。

#### 为什么叫 variance-preserving？

若 $x_{t-1}$ 的协方差为 $C_{t-1}$，利用独立性得

$$
C_t=\alpha_tC_{t-1}+(1-\alpha_t)I.
$$

当 $C_{t-1}=I$ 时，$C_t=I$，即单位协方差被保持。如果初始协方差不是 $I$，它一般会改变，并逐渐向 $I$ 靠近。

所以“保持方差”不是说任意数据的方差在每一步都绝对不变；它指该噪声参数化具有单位协方差这个不动点，并控制整体尺度。

#### 展开两步，观察高斯噪声怎样合并

由

$$
x_{t-1}=\sqrt{\alpha_{t-1}}x_{t-2}
+\sqrt{1-\alpha_{t-1}}\epsilon_{t-1},
$$

代入上一式得到

$$
x_t=\sqrt{\alpha_t\alpha_{t-1}}x_{t-2}
+\sqrt{\alpha_t(1-\alpha_{t-1})}\epsilon_{t-1}
+\sqrt{1-\alpha_t}\epsilon_t.
$$

后两项为独立高斯之和，协方差为

$$
\big[\alpha_t(1-\alpha_{t-1})+(1-\alpha_t)\big]I
=(1-\alpha_t\alpha_{t-1})I.
$$

因此可以合并为一个标准高斯的缩放。

#### 推广到任意时刻

定义

$$
\bar\alpha_t=\prod_{s=1}^t\alpha_s,
\qquad\bar\alpha_0=1.
$$

重复展开得到

$$
x_t=\sqrt{\bar\alpha_t}x_0
+\sum_{s=1}^t
\sqrt{(1-\alpha_s)\prod_{j=s+1}^t\alpha_j}\,\epsilon_s.
$$

噪声和的协方差系数为

$$
\begin{aligned}
\sum_{s=1}^t(1-\alpha_s)\prod_{j=s+1}^t\alpha_j
&=\sum_{s=1}^t\left(
\prod_{j=s+1}^t\alpha_j-\prod_{j=s}^t\alpha_j
\right)\\
&=1-\prod_{j=1}^t\alpha_j\\
&=1-\bar\alpha_t.
\end{aligned}
$$

这是相邻项抵消的望远镜求和，空乘积定义为 $1$。因此得到论文式 (69)–(70)：

$$
\boxed{
q(x_t\mid x_0)
=\mathcal N\big(x_t;\sqrt{\bar\alpha_t}x_0,(1-\bar\alpha_t)I\big).
}
$$

单独采样某个时刻时，可以直接使用

$$
\boxed{x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon,
\quad\epsilon\sim\mathcal N(0,I).}
$$

不需要实际运行前面所有加噪步骤，这使随机抽取时间步进行训练成为可能。

> [!warning] 单时刻边缘正确，不等于整条轨迹的联合分布正确
> 如果对多个 $t$ 都用同一个 $\epsilon$ 代入上述直接采样式，各时刻分别仍有正确的 $q(x_t\mid x_0)$，但时刻之间的相关结构一般不同于原来的 Markov 正向链。

#### 为什么加噪后的整体分布不一定是高斯？

当 $x_0$ 也随机时，

$$
q_t(x_t)=\int q(x_t\mid x_0)p_{\mathrm{data}}(x_0)\,dx_0.
$$

它是按数据分布混合许多不同均值的高斯，一般不是单个高斯。高斯条件核可以对应非常复杂的边缘分布。

当 $\bar\alpha_T$ 很小时，原始样本的贡献很弱，终端分布接近标准高斯；有限步且 $\bar\alpha_T>0$ 时，通常只能说近似，而不是对任意数据严格相等。

### 12. 应用二：逐步推导去噪后验的均值与方差

目标是论文式 (71)–(85) 中的

$$
q(x_{t-1}\mid x_t,x_0).
$$

这里 $x_t$ 与 $x_0$ 都已给定，随机量是 $x_{t-1}$。以下取 $t\geq2$、$0<\alpha_s<1$，保证涉及的方差为正。

#### 第一步：使用贝叶斯公式与 Markov 性

$$
\begin{aligned}
q(x_{t-1}\mid x_t,x_0)
&=\frac{q(x_t\mid x_{t-1},x_0)q(x_{t-1}\mid x_0)}{q(x_t\mid x_0)}\\
&\propto q(x_t\mid x_{t-1})q(x_{t-1}\mid x_0).
\end{aligned}
$$

分母对正在研究的变量 $x_{t-1}$ 是常数。Markov 性允许将 $q(x_t\mid x_{t-1},x_0)$ 简化为 $q(x_t\mid x_{t-1})$。

#### 第二步：代入两个高斯

记 $z=x_{t-1}$、$\beta_t=1-\alpha_t$，其中 $\beta_t$ 是为简洁而引入的常用记号。则

$$
q(z\mid x_t,x_0)\propto
\exp\left[-\frac12\left(
\frac{\|x_t-\sqrt{\alpha_t}z\|_2^2}{\beta_t}
+\frac{\|z-\sqrt{\bar\alpha_{t-1}}x_0\|_2^2}{1-\bar\alpha_{t-1}}
\right)\right].
$$

这里应使用向量的平方范数；论文为了紧凑而出现的 $x^2$，在高维情况下需要按二次型理解。

#### 第三步：收集关于 $z$ 的二次项与一次项

将括号内写成

$$
P_t\|z\|_2^2-2h_t^\top z+C,
$$

其中 $C$ 不依赖 $z$，并且

$$
\begin{aligned}
P_t
&=\frac{\alpha_t}{\beta_t}
+\frac1{1-\bar\alpha_{t-1}}\\
&=\frac{\alpha_t(1-\bar\alpha_{t-1})+1-\alpha_t}
{\beta_t(1-\bar\alpha_{t-1})}\\
&=\frac{1-\bar\alpha_t}
{\beta_t(1-\bar\alpha_{t-1})},
\end{aligned}
$$

$$
h_t=\frac{\sqrt{\alpha_t}}{\beta_t}x_t
+\frac{\sqrt{\bar\alpha_{t-1}}}{1-\bar\alpha_{t-1}}x_0.
$$

$P_t$ 是标量精度，完整精度矩阵是 $P_tI$。

#### 第四步：配平方，直接读出结果

$$
P_t\|z\|_2^2-2h_t^\top z
=P_t\|z-P_t^{-1}h_t\|_2^2-P_t^{-1}\|h_t\|_2^2.
$$

因此后验协方差为 $P_t^{-1}I$，均值为 $P_t^{-1}h_t$：

$$
\boxed{
\tilde\beta_t
=\frac{(1-\alpha_t)(1-\bar\alpha_{t-1})}{1-\bar\alpha_t},
}
$$

$$
\boxed{
\tilde\mu_t(x_t,x_0)
=\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})}{1-\bar\alpha_t}x_t
+\frac{\sqrt{\bar\alpha_{t-1}}(1-\alpha_t)}{1-\bar\alpha_t}x_0,
}
$$

$$
\boxed{
q(x_{t-1}\mid x_t,x_0)
=\mathcal N\big(x_{t-1};\tilde\mu_t(x_t,x_0),\tilde\beta_tI\big).
}
$$

这里 $\tilde\mu_t$ 对应论文的 $\mu_q(x_t,x_0)$，$\tilde\beta_t$ 对应论文的 $\sigma_q^2(t)$。均值是两个已知向量的线性组合，系数不必相加为 $1$。

#### 数值核对

取 $\alpha_t=0.9$、$\bar\alpha_{t-1}=0.8$，则 $\bar\alpha_t=0.72$。后验方差为

$$
\tilde\beta_t=\frac{0.1\times0.2}{0.28}=\frac1{14}\approx0.07143.
$$

均值约为

$$
\tilde\mu_t\approx0.67763x_t+0.31944x_0.
$$

若两个向量是一维且 $x_t=1,x_0=2$，则后验均值约为 $1.31651$。

#### 给定 $x_0$ 的后验与生成时的反向分布不同

训练时知道原始样本，因此能计算 $q(x_{t-1}\mid x_t,x_0)$。生成时没有真实 $x_0$，只能使用依赖 $x_t$ 与时间步的模型 $p_\theta(x_{t-1}\mid x_t)$。

真实数据过程的反向条件分布是

$$
q(x_{t-1}\mid x_t)
=\int q(x_{t-1}\mid x_t,x_0)q(x_0\mid x_t)\,dx_0.
$$

右侧一般是高斯混合，未必恰好是单个高斯。因此，选择高斯形式的 $p_\theta(x_{t-1}\mid x_t)$ 是模型设定，不是由“正向条件高斯”自动推出的精确结论。

> [!warning] $t=1$ 是边界情况
> 因为 $\bar\alpha_0=1$，形式上 $\tilde\beta_1=0$。此时 $q(x_0\mid x_1,x_0)$ 已经把目标 $x_0$ 给定，是退化分布，不能套用要求正定协方差的高斯密度或 KL 公式。论文将这一端单独处理为重构项。

### 13. 应用三：高斯对数似然、KL 散度与平方误差

#### 高斯的负对数似然为什么包含平方误差？

对多元高斯取负对数：

$$
-\log p(\mathbf x)
=\frac d2\log(2\pi)
+\frac12\log\det\Sigma
+\frac12(\mathbf x-\boldsymbol\mu)^\top\Sigma^{-1}(\mathbf x-\boldsymbol\mu).
$$

若 $\Sigma=\sigma^2I$，则

$$
-\log p(\mathbf x)
=\frac d2\log(2\pi\sigma^2)
+\frac1{2\sigma^2}\|\mathbf x-\boldsymbol\mu\|_2^2.
$$

如果方差固定、只优化均值模型，那么第一项是常数，最大化高斯似然等价于最小化平方误差。若方差也需要学习，则不能忽略含方差的对数项。

对角协方差对应逐维加权平方误差：

$$
-\log p(\mathbf x)
=\frac12\sum_{i=1}^d
\left[\log(2\pi\sigma_i^2)+\frac{(x_i-\mu_i)^2}{\sigma_i^2}\right].
$$

不确定性较大的维度允许更大的偏差；同时 $\log\sigma_i^2$ 项防止仅靠无限增大方差来降低误差项。

#### 两个高斯之间的 KL 散度

设

$$
q=\mathcal N(\mu_q,\Sigma_q),
\qquad p=\mathcal N(\mu_p,\Sigma_p),
$$

二者维度都是 $d$，且协方差正定。KL 定义为

$$
D_{\mathrm{KL}}(q\|p)
=\mathbb E_{\mathbf x\sim q}[\log q(\mathbf x)-\log p(\mathbf x)].
$$

代入高斯对数密度，有

$$
\begin{aligned}
2D_{\mathrm{KL}}(q\|p)
&=\log\frac{\det\Sigma_p}{\det\Sigma_q}\\
&\quad+\mathbb E_q[(\mathbf x-\mu_p)^\top\Sigma_p^{-1}(\mathbf x-\mu_p)]\\
&\quad-\mathbb E_q[(\mathbf x-\mu_q)^\top\Sigma_q^{-1}(\mathbf x-\mu_q)].
\end{aligned}
$$

现在分别计算两个二次型期望。

令 $\delta=\mathbf x-\mu_q$，则 $\mathbb E_q[\delta]=0$、$\mathbb E_q[\delta\delta^\top]=\Sigma_q$。利用

$$
\delta^\top A\delta=\operatorname{tr}(A\delta\delta^\top),
$$

其中 $\operatorname{tr}$ 是矩阵对角元素之和，可得

$$
\mathbb E_q[\delta^\top A\delta]=\operatorname{tr}(A\Sigma_q).
$$

因此第二个二次型期望为

$$
\operatorname{tr}(\Sigma_q^{-1}\Sigma_q)=\operatorname{tr}(I_d)=d.
$$

再将 $\mathbf x-\mu_p=\delta+(\mu_q-\mu_p)$ 展开，由于 $\mathbb E_q[\delta]=0$，交叉项消失，得到

$$
\begin{aligned}
\mathbb E_q[(\mathbf x-\mu_p)^\top\Sigma_p^{-1}(\mathbf x-\mu_p)]
&=\operatorname{tr}(\Sigma_p^{-1}\Sigma_q)\\
&\quad+(\mu_q-\mu_p)^\top\Sigma_p^{-1}(\mu_q-\mu_p).
\end{aligned}
$$

于是得到论文式 (86)：

$$
\boxed{
D_{\mathrm{KL}}(q\|p)
=\frac12\left[
\log\frac{\det\Sigma_p}{\det\Sigma_q}-d
+\operatorname{tr}(\Sigma_p^{-1}\Sigma_q)
+(\mu_p-\mu_q)^\top\Sigma_p^{-1}(\mu_p-\mu_q)
\right].
}
$$

注意期望是在 $q$ 下计算的，所以逆协方差、行列式比值等项有明确方向。KL 一般不对称，不能任意交换 $p,q$。

#### 相同协方差时，KL 只剩均值差

若 $\Sigma_p=\Sigma_q=\Sigma$，则行列式比为 $1$，迹为 $d$，因此

$$
D_{\mathrm{KL}}(q\|p)
=\frac12(\mu_p-\mu_q)^\top\Sigma^{-1}(\mu_p-\mu_q).
$$

若进一步 $\Sigma=\sigma^2I$，则

$$
\boxed{
D_{\mathrm{KL}}(q\|p)
=\frac1{2\sigma^2}\|\mu_p-\mu_q\|_2^2.
}
$$

这就是论文式 (87)–(92) 的核心：**匹配两个具有相同各向同性协方差的高斯分布，等价于按方差倒数加权，匹配它们的均值。**

如果反向模型的协方差与目标后验不同，就必须保留额外的协方差项，不能直接套用这个简化结果。

#### VAE 中与标准高斯先验的 KL

若

$$
q_\phi(z\mid x)=\mathcal N(\mu,\operatorname{diag}(\sigma_1^2,\ldots,\sigma_d^2)),
\qquad p(z)=\mathcal N(0,I),
$$

则代入一般公式得到

$$
\boxed{
D_{\mathrm{KL}}(q_\phi(z\mid x)\|p(z))
=\frac12\sum_{i=1}^d
\left(\mu_i^2+\sigma_i^2-\log\sigma_i^2-1\right).
}
$$

这里省略了 $\mu,\sigma$ 对输入 $x$ 和参数 $\phi$ 的依赖，以简化记号。

该项鼓励均值接近零、方差接近一。特别地，当某个 $\sigma_i^2\to0$ 时，$-\log\sigma_i^2\to+\infty$，所以把连续编码分布压成一个确定点会受到惩罚。

#### 从均值匹配到预测原始图像

上一节后验均值可写成

$$
\mu_q(x_t,x_0)=A_tx_t+B_tx_0,
$$

其中

$$
A_t=\frac{\sqrt{\alpha_t}(1-\bar\alpha_{t-1})}{1-\bar\alpha_t},
\qquad
B_t=\frac{\sqrt{\bar\alpha_{t-1}}(1-\alpha_t)}{1-\bar\alpha_t}.
$$

这里 $A_t,B_t$ 仅是本段的系数记号，$A_t$ 不等于 $\bar\alpha_t$。

将反向模型均值参数化为

$$
\mu_\theta(x_t,t)=A_tx_t+B_t\hat x_\theta(x_t,t),
$$

则

$$
\mu_\theta-\mu_q=B_t(\hat x_\theta-x_0).
$$

若两者协方差都选为 $\tilde\beta_tI$，KL 化成

$$
\boxed{
D_{\mathrm{KL}}\big(q(x_{t-1}\mid x_t,x_0)\|p_\theta(x_{t-1}\mid x_t)\big)
=\frac{B_t^2}{2\tilde\beta_t}\|\hat x_\theta(x_t,t)-x_0\|_2^2.
}
$$

这说明神经网络为什么可以通过预测原图训练。利用 $x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon$，也可以将同一个均值模型改写为预测噪声。

固定时间步时，与网络参数无关的正系数不改变该项的最优解；跨时间步训练时，删去随 $t$ 变化的系数一般会改变不同噪声水平的相对权重，因此不再是原 ELBO 的严格同一目标。

### 14. 应用四：高斯的 score 与噪声预测

#### Score 是对数据求梯度

对密度 $p(\mathbf x)$，score 定义为

$$
s(\mathbf x)=\nabla_{\mathbf x}\log p(\mathbf x).
$$

这是关于数据位置 $\mathbf x$ 的向量，不是关于网络参数的梯度，也不是一个标量评分。

对于协方差正定的高斯，

$$
\log p(\mathbf x)
=C-\frac12(\mathbf x-\boldsymbol\mu)^\top\Sigma^{-1}(\mathbf x-\boldsymbol\mu),
$$

利用对称矩阵二次型的梯度，得到

$$
\boxed{\nabla_{\mathbf x}\log p(\mathbf x)=-\Sigma^{-1}(\mathbf x-\boldsymbol\mu).}
$$

各向同性时，

$$
\nabla_{\mathbf x}\log p(\mathbf x)
=-\frac{\mathbf x-\boldsymbol\mu}{\sigma^2}.
$$

它指向均值；相同偏移下，方差越小，对应的回拉梯度越大。

#### 高斯扰动核的 score 与单次噪声

对固定的 $x_0$，

$$
q(x_t\mid x_0)=\mathcal N(\sqrt{\bar\alpha_t}x_0,(1-\bar\alpha_t)I),
$$

所以

$$
\begin{aligned}
\nabla_{x_t}\log q(x_t\mid x_0)
&=-\frac{x_t-\sqrt{\bar\alpha_t}x_0}{1-\bar\alpha_t}\\
&=-\frac{\epsilon}{\sqrt{1-\bar\alpha_t}}.
\end{aligned}
$$

这条等式对应“给定原始样本的条件 score”。

#### 整体加噪分布的 score 需要条件期望

真正覆盖全部数据的边缘密度是

$$
q_t(x_t)=\int q(x_t\mid x_0)p_{\mathrm{data}}(x_0)\,dx_0.
$$

在允许微分与积分交换的条件下，

$$
\begin{aligned}
\nabla_{x_t}\log q_t(x_t)
&=\frac{\int p_{\mathrm{data}}(x_0)\nabla_{x_t}q(x_t\mid x_0)\,dx_0}{q_t(x_t)}\\
&=\int q(x_0\mid x_t)\nabla_{x_t}\log q(x_t\mid x_0)\,dx_0\\
&=\mathbb E\big[\nabla_{x_t}\log q(x_t\mid x_0)\mid x_t\big]\\
&=-\frac{\mathbb E[\epsilon\mid x_t]}{\sqrt{1-\bar\alpha_t}}.
\end{aligned}
$$

由于平方误差下的最优噪声预测器是 $\mathbb E[\epsilon\mid x_t]$，训练网络预测加入的噪声，就能在相应缩放后学习边缘 score。

再把条件 score 的表达式取条件期望并整理，得到 Tweedie 关系：

$$
\boxed{
\mathbb E[x_0\mid x_t]
=\frac{x_t+(1-\bar\alpha_t)\nabla_{x_t}\log q_t(x_t)}{\sqrt{\bar\alpha_t}}.
}
$$

这连接了原图预测、噪声预测和 score 预测。它得到的是后验条件均值，不是保证恢复某次加噪之前的那个真实样本。

> [!important] 对论文式 (132)–(151) 的严格理解
> 原文在部分等式中省略了条件期望。将单次 $x_0$ 或 $\epsilon$ 与边缘 score 直接等同，通常不严格。应区分：条件扰动核的 score 对应单次训练噪声；边缘 score 对应给定 $x_t$ 后的噪声条件期望。

### 15. 一个高维直觉：标准高斯不意味着样本都靠近零

若 $\epsilon\sim\mathcal N(0,I_d)$，则

$$
\mathbb E[\epsilon]=0,
\qquad
\mathbb E[\|\epsilon\|_2^2]
=\sum_{i=1}^d\mathbb E[\epsilon_i^2]=d.
$$

因此高维标准高斯样本的典型长度在 $\sqrt d$ 附近，而不是所有分量拼成的向量都接近零。更具体地，$\|\epsilon\|_2^2$ 服从自由度为 $d$ 的卡方分布，方差为 $2d$。

高维时，相对波动 $\sqrt{2d}/d=\sqrt{2/d}$ 变小，因此平方长度集中在 $d$ 附近。均值为零描述平均位置，不能理解成每次抽样都是一幅几乎全零的图像。

对各向同性噪声 $\sigma\epsilon$，总平方幅度的期望是 $d\sigma^2$；$\sigma^2$ 是每个维度的方差，不是所有维度平方幅度之和。

### 16. 常见误解与公式定位

| 容易混淆的说法 | 严格理解 |
| --- | --- |
| $\mathcal N(\mu,\sigma^2)$ 的第二个参数是标准差 | 本文约定第二个参数是方差，采样系数是 $\sigma$ |
| 多元高斯就是多个高斯峰 | 多元指向量维度；多个峰通常涉及高斯混合 |
| 均值和方差能确定任意分布 | 只对高斯等特定分布族成立 |
| 每个分量是高斯，所以整体是多元高斯 | 不充分；任意线性组合都应是高斯 |
| 协方差为零就独立 | 一般不成立；联合高斯中成立 |
| 对角协方差等于 $\sigma^2I$ | $\sigma^2I$ 是各维方差相同的特例 |
| 独立噪声的标准差直接相加 | 应将方差相加后再开平方 |
| 高斯密度相乘时协方差相加 | 归一化乘积的精度相加 |
| 加高斯噪声后整体分布必为高斯 | 给定输入的条件核可为高斯，数据边缘通常不是 |
| 反向高斯后验可以在生成时直接计算 | $q(x_{t-1}\mid x_t,x_0)$ 需要真实 $x_0$，生成时不可用 |
| 预测噪声能逐样本唯一确定原图 | 最优平方误差预测对应条件期望，仍存在后验不确定性 |
| Gaussian KL 总是普通 MSE | 只有相同各向同性协方差时才化为缩放后的欧氏平方误差 |

| 论文位置 | 本节对应知识 |
| --- | --- |
| 第 5 页，式 (20)–(22) | 对角高斯编码器、标准高斯先验、重参数化、Gaussian KL |
| 第 7 页，式 (31) | 线性高斯转移、各向同性噪声、平方根系数 |
| 第 10–11 页，式 (59)–(70) | 独立高斯相加、多步边缘与 $\bar\alpha_t$ |
| 第 12 页，式 (71)–(85) | Bayes、高斯二次型展开、配平方求条件后验 |
| 第 13 页，式 (86)–(99) | 两个高斯的 KL、均值匹配、原图预测损失 |
| 第 15 页，式 (115)–(130) | 重参数化将原图预测改写为噪声预测 |
| 第 16–17 页，式 (131)–(151) | 高斯 score、Tweedie、条件与边缘 score 的区别 |

### 17. 自测：能否独立读懂下面三个表达式？

#### 例一

$$
Z\sim\mathcal N\left(
\begin{bmatrix}1\\-2\end{bmatrix},
\begin{bmatrix}4&0\\0&9\end{bmatrix}
\right).
$$

正确解读：这是二维、对角协方差、非各向同性的高斯。两个坐标独立，分别服从 $\mathcal N(1,4)$ 与 $\mathcal N(-2,9)$，可采样为

$$
Z=\begin{bmatrix}1+2\epsilon_1\\-2+3\epsilon_2\end{bmatrix},
\qquad\epsilon_1,\epsilon_2\overset{\mathrm{iid}}\sim\mathcal N(0,1).
$$

#### 例二

$$
q(x_t\mid x_0)=\mathcal N(0.8x_0,0.36I).
$$

正确解读：给定 $x_0$ 时，均值为 $0.8x_0$，每个维度方差为 $0.36$，标准差为 $0.6$，所以

$$
x_t=0.8x_0+0.6\epsilon.
$$

对应 $\bar\alpha_t=0.64$。它不意味着 $x_t$ 的无条件均值一定为零，也不意味着 $x_t$ 的无条件协方差一定等于 $0.36I$。

#### 例三

$$
q=\mathcal N(\mu_q,0.2I),
\qquad p=\mathcal N(\mu_p,0.2I).
$$

正确解读：二者具有相同各向同性协方差，因此

$$
D_{\mathrm{KL}}(q\|p)
=\frac1{2\times0.2}\|\mu_p-\mu_q\|_2^2
=2.5\|\mu_p-\mu_q\|_2^2.
$$

这里分母使用方差 $0.2$，不是标准差 $\sqrt{0.2}$。
