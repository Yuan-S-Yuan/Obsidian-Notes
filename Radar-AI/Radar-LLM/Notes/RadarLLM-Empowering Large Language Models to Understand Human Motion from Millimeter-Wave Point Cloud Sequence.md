---
citekey: laiRadarLLMEmpoweringLarge2025a
doi: 10.48550/arXiv.2504.09862
year: 2025
journal: AAAI
institution: Shanghai Jiao Tong University / Bytedance Research
code: https://inowlzy.github.io/RadarLLM/
state: 全文精读完成
---

# Summary

#### 论文研究背景

毫米波雷达为基于视觉的感知提供了一种保护隐私且对环境鲁棒的替代方案，能够在低光照、遮挡、雨雾或烟雾等挑战性条件下实现人体运动分析。然而，目前方法**主要集中于分类或回归任务，限制了其生成细粒度运动描述的能力**，并且其**稀疏点云在语义理解方面带来了显著挑战。**

#### 论文目标问题

建立利用大语言模型（LLMs）从雷达信号进行人体运动理解的框架

- 稀疏且带噪声的点云阻碍了时空建模；
- 雷达信号与语言之间的语义鸿沟需要复杂的跨模态对齐。

#### 论文核心思路

- 用物理感知的仿真管线，把已有的“人体运动—文本”数据转换成“雷达点云—文本”训练对；
- 用带人体结构先验和掩码轨迹建模的 Aggregate VQ-VAE，将连续雷达序列离散化为语义 token；
- 扩展 T5 词表，通过雷达 token 预测、雷达到文本、文本到雷达三项预训练任务完成跨模态对齐，再用指令微调完成描述生成。

**总结概括**：RadarLLM 不是单纯提高动作类别准确率，而是把雷达感知**从固定标签识别推进到开放词汇、细粒度的语义描述**。建立了一条“物理仿真扩充数据 → 雷达离散语义化 → 与语言模型双向对齐”的完整框架。

# Key Findings
由于没有既有的端到端 radar-to-text 基线，作者采用级联方案：先用在雷达数据上重训的 mmMesh 将点云恢复为 SMPL-X，再渲染为视频或转为骨架，最后输入 MotionGPT、AvatarGPT、Video-LLaMA2、VideoChatGPT、Video-LLaVA、VTimeLLM。

评测同时使用 ROUGE、BLEU、METEOR、CIDEr、BERTScore 和 SimCSE。前四类更依赖 n-gram 或词面重合，后两类更关注嵌入语义相似度。

| 项目           | 设置                                                      |
| ------------ | ------------------------------------------------------- |
| 虚拟数据来源       | HumanML3D / AMASS，13,308 条 SMPL-X 动作—文本序列               |
| 正常真实测试集      | 125 种动作，每种重复 3 次，共 375 序列；单段 6–9 秒                      |
| 雷达硬件         | TI AWR1843BOOST + DCA1000EVM；3 Tx、4 Rx                  |
| 工作频段         | 77–80.9 GHz                                             |
| 帧率与 chirp    | 10 FPS；每帧 128 chirps；每 chirp 256 samples                |
| 空间与速度规格      | 最大约 11 m；距离分辨率约 4.3 cm；最大速度约 4.5 m/s；速度分辨率约 7.1 cm/s    |
| 每帧点数         | 按强度选 128 点                                              |
| 语言骨干         | FLAN-T5-small，6 层 encoder / 6 层 decoder，嵌入 512，FFN 2048 |
| codebook     | 512 个 code，每个 512 维                                     |
| tokenizer 训练 | AdamW，学习率 $3.5\times10^{-4}$，100 epochs                 |
| LM 预训练       | AdamW，学习率 $2\times10^{-4}$，300 epochs                   |
| 指令微调         | AdamW，学习率 $2\times10^{-4}$，100 epochs                   |
| 批大小 / 硬件     | batch size 16；单张 RTX 3090                               |

#### 虚拟测试集上，端到端路线明显优于级联基线

| 方法 | ROUGE-L | BLEU-1 | BLEU-4 | METEOR | CIDEr | BERTScore | SimCSE |
|---|---:|---:|---:|---:|---:|---:|---:|
| AvatarGPT（最强运动基线之一） | 30.0 | 36.3 | 5.0 | 28.3 | 6.8 | 82.4 | 88.7 |
| Video-LLaMA2 | 26.7 | 35.2 | 3.6 | 30.4 | 4.2 | 81.0 | 88.4 |
| **RadarLLM** | **36.0** | **48.0** | **11.4** | **33.7** | **8.3** | **83.3** | **89.6** |

相对 AvatarGPT，RadarLLM 的 ROUGE-L 提升约 20%，CIDEr 提升约 22.1%，BLEU-4 提升 128%。这说明端到端地保留雷达时空信息，比先估计人体网格、再交给通用 motion/video-to-text 模型更能维持动作细节 。
#### 真实测试集表现更复杂，不能概括为“所有指标领先”

| 方法 | ROUGE-L | BLEU-1 | BLEU-4 | METEOR | CIDEr | BERTScore | SimCSE |
|---|---:|---:|---:|---:|---:|---:|---:|
| AvatarGPT | 28.8 | 38.1 | 4.2 | 25.6 | 5.6 | 81.4 | 88.1 |
| Video-LLaMA2 | 28.8 | 38.3 | 4.3 | **28.6** | **7.0** | 80.1 | 88.0 |
| **RadarLLM** | **28.8** | **44.2** | **5.0** | 25.7 | 4.0 | **81.4** | **88.1** |

RadarLLM 的 BLEU-1 和 BLEU-4 最好，ROUGE-L、BERTScore、SimCSE 与最佳基线持平；但 METEOR 低于 Video-LLaMA2，CIDEr 也低于 Video-LLaMA2 与 AvatarGPT。因此，更准确的表述是：**真实域上保持了较强的词汇匹配与整体语义，但并未全面支配所有生成指标。**
#### 三个 tokenizer 设计都具有可测量贡献

| 设置                     |  ROUGE-1 |   BLEU-4 | CIDEr | 主要影响                                 |
| ---------------------- | -------: | -------: | ----: | ------------------------------------ |
| 无模板锚点，替换为原始的最近点采样(FPS) |     27.9 |      3.8 |   3.2 | ROUGE-1 相对下降 27.3%，说明一致的空间-语义对应关系很重要 |
| 训练时不做掩码恢复              |     35.0 |      8.7 |  11.3 | BLEU-4 相对下降 23.7%，说明轨迹补全有助于依赖建模      |
| 无运动 embedding loss     |     28.6 |      4.2 |   3.8 | CIDEr 相对下降 54.2%，说明跨模态对齐关键至关重要       |
| **完整 RadarLLM**        | **38.4** | **11.4** |   8.3 | 三个设计共同形成稳定语义 token                   |
需要注意：无掩码设置的 CIDEr 为 11.3，反而高于完整模型的 8.3。作者只强调 BLEU-4 的下降，没有讨论这一指标反向变化，说明各文本指标对生成质量的排序并不完全一致。
#### 三任务联合预训练优于单向雷达到文本

| 预训练任务 | ROUGE-L | BLEU-1 | METEOR | BERTScore |
|---|---:|---:|---:|---:|
| R→T | 33.0 | 42.8 | 31.2 | 82.5 |
| R→T + T→R | 33.0 | 43.1 | 31.2 | 82.5 |
| R→T + Radar Prediction | 33.9 | 43.2 | 32.4 | 82.9 |
| **三任务联合** | **36.0** | **48.0** | **33.7** | **83.3** |

单独加入文本到雷达只带来很小增益，掩码雷达 token 预测更有效；但三项任务共同优化时增益显著，说明生成质量来自“模态内结构学习 + 双向语义约束”的协同，而不是某一个辅助任务单独起效。
#### 不利环境下整体语义指标较稳，但局部词汇指标下降明显

为评估RadarLLM在恶劣环境条件下的鲁棒性，作者在MMBody数据集的四个受损子集上对其进行了评估——分别为雨、烟、光照不足和遮挡场景。  
ROUGE-L仅下降14.2%（28.8→24.7），SimCSE仅下降1.4%（88.1→86.9），这揭示了模型在多词精确匹配和整体语义方面的鲁棒性；而BLEU-1和METEOR分别下降46.8%（44.2→23.5）和22.2%（25.7→20.0）。  **这些结果证实，在现实恶劣条件下，模型可能仍能把握动作的大意，却更容易丢失精确动作词、方向或身体部位描述。**
**这支持“整体语义表征仍较稳定”，但不支持“几乎不受环境影响”。**

# Methodology

#### 问题定义

给定一段毫米波雷达点云序列

$$
\mathbf P_{1:T}=[p_1,\ldots,p_T],
$$

其中，第 $t$ 帧点云满足

$$
p_t\in\mathbb R^{N_t\times 4},
$$

$N_t$ 表示该帧包含的反射点数量，每个点由人体反射的时空坐标 $(x,y,z,t)$ 表示。模型需要根据这段雷达观测生成描述性文本序列

$$
\mathbf Y=[y_1,\ldots,y_L],
\qquad
y_l\in\mathcal V_{\mathrm{text}},
$$

其中 $\mathcal V_{\mathrm{text}}$ 是预定义的 WordPiece 词表，RadarLLM 需要把雷达观测转换为具有结构和细节的自然语言运动描述，为完成这一目标，RadarLLM框架包含三个核心模块：

1. **构建虚拟 Radar–Text 数据集。** 从人体运动序列 $\mathbf M_{1:T}$ 出发，利用射线追踪模拟人体的雷达反射，生成与文本描述 $\mathbf Y$ 配对的合成雷达点云序列：

$$
   \left\{\left(\mathbf P^{\mathrm{syn}}_{1:T},\mathbf Y\right)\right\}.
$$

2. **将带噪雷达序列离散为运动语义 token。** 使用 Aggregate VQ-VAE 编码 $\mathbf P^{\mathrm{syn}}_{1:T}$，得到

$$
   \mathbf z_{1:L}=\{\mathbf z_i\}_{i=1}^{L},
   \qquad
   z_i\in\{1,\ldots,K\},
$$

   其中 $z_i$ 表示一个离散运动码，$K$ 是码本中的码字总数；token 序列长度满足

$$
   L=\frac{T}{r},
$$

   $r$ 为时间维下采样率。
3. **生成自然语言运动描述。** 训练条件式 Radar-aware Language Model，使其根据离散雷达语义 token 生成对应的文本序列。

![[Radar-AI/Radar-GenAI/Assets/RaLD/figure-3-p4.png]]

整体架构可概括为：

$$
\mathbf M_{1:T}
\xrightarrow{\text{射线追踪}}
\mathbf P^{\mathrm{syn}}_{1:T}
\xrightarrow{\text{Aggregate VQ-VAE}}
\mathbf z_{1:L}
\xrightarrow{\text{Radar-aware Language Model}}
\mathbf Y.
$$

#### 物理感知的 Radar–Text 数据生成

作者从 HumanML3D/AMASS 获得 13,308 条带文本的 SMPL-X 动作序列，通过射频与物理光学积分模拟人体反射，再经过雷达信号处理生成点云。

![Figure 2. 虚拟 Radar–Text 数据生成：SMPL-X 动作经射线追踪、IF 信号仿真和信号处理生成雷达点云，并继承文本描述](Radar-LLM/Assets/RadarLLM/figure-2-p3.png)

接收的 IF 信号写作

$$
R_{\mathrm{IF}}(t)=
\sum_{i=0}^{N}
A\exp\left(
j\frac{2\pi d}{c}
\left(\frac{B}{T}t+f_c\right)
\right),
$$

其中 $d$ 是射线路径长度，$B$ 是带宽，$T$ 是 chirp 时长，$f_c$ 是载频。为缩小仿真—真实差距，作者加入按实测 SNR 标定的复高斯噪声：

$$
R'_{\mathrm{IF}}(t)=R_{\mathrm{IF}}(t)
+\sqrt{\frac{P_{\mathrm{signal}}}{10^{\mathrm{SNR}/10}}}\,\epsilon(t).
$$

随后依次执行 Range-FFT、Doppler-FFT、静态杂波消除，并按多普勒强度选取每帧前 128 个点，而不是使用固定阈值 CFAR：

$$
\mathcal P=
\operatorname*{arg\,topk}_{128,\,(r,v)}
\left(|\bar{\mathbf D}|\right).
$$

这种固定点数策略有利于批处理和模型输入稳定，但也可能丢弃弱反射部位，并使模型学习到“强度排序后的固定密度”这一特定预处理先验。

#### Motion-guided Radar Tokenizer

![[figure-4-p4.png]]

##### 整体数据流

$$
\mathbf P_{1:T}
\xrightarrow{\text{模板先验分组}}
\mathbf F_{\mathrm{group}}
\xrightarrow{\text{掩码上下文聚合}}
\mathbf F_{\mathrm{all}}
\xrightarrow{\text{向量量化}}
\mathbf z_{1:L}.
$$

其中：

- $\mathbf P_{1:T}$：包含 $T$ 帧的雷达点云序列；
- $\mathbf F_{\mathrm{group}}$：按人体模板锚点组织后的时空特征；
- $\mathbf F_{\mathrm{all}}$：融合可见锚点与重建锚点后的完整人体运动特征；
- $\mathbf z_{1:L}=[z_1,\ldots,z_L]$：最终输入语言模型的离散雷达 token ID；
- $L=T/r$，$r$ 为时间下采样率。

##### Template-prior Grouping：模板先验分组

不同帧中的雷达反射点数量、位置和密度都会改变，第 $t$ 帧的第 $j$ 个中心点与第 $t+1$ 帧的第 $j$ 个中心点未必对应同一个身体区域，时间建模因此会受到干扰。
为克服各帧之间点位置与点数的不一致性，在一个包围盒模板内的确定性$N_x\times N_y\times N_z$网格上初始化$N_g$个锚点（可理解为关节？）
设第 $g$ 个锚点为 $\mathbf a_g$，其在第 $t$ 帧的邻域点集合可以抽象写为

$$
\mathcal N_t(\mathbf a_g)
=
\left\{
\mathbf p\in p_t:
\|\mathbf p-\mathbf a_g\|_2\leq \rho
\right\},
$$

其中 $\rho$ 表示邻域范围。论文使用 P4Conv 编码器 $E_\phi$ 同时聚合局部空间信息与时间变化：

$$
\mathbf F_{\mathrm{group}}
=
E_\phi(\mathbf P_{1:T})
\in
\mathbb R^{L\times N_g\times C}.
$$

这里 **$L$ 是时序编码后的长度**，$N_g$ 是模板锚点数，$C$ 是每个锚点的特征维度。其关键作用是给跨帧特征提供较稳定的身体区域对应关系。

##### Masked Context Aggregation：掩码上下文聚合

为了**增强模型对不同身体部位之间依赖关系的学习**，训练时随机遮蔽约 50% 的锚点轨迹形成可见特征:

$$
\mathbf F_{\mathrm{vis}}\in\mathbb R^{L\times N_g^{\mathrm{vis}}\times C}
$$

随后Transformer decoder 通过交叉注意力，根据可见身体区域的时空变化重建被遮蔽区域:

$$
\mathbf F_{\mathrm{msk}}=D_\psi(\mathbf F_{\mathrm{vis}})
$$

最后，将可见特征与重建得到的掩码特征合并，形成完整特征：

$$
\mathbf F_{\mathrm{all}}=[\mathbf F_{\mathrm{vis}},\mathbf F_{\mathrm{msk}}]
$$

##### Aggregated Quantization：聚合量化

令可训练码本为

$$
\mathcal Z
=
\{\mathbf z_k\}_{k=1}^{K}
\in R^{512 \times 512}.
$$

对第 $t$ 个聚合时序特征 $\mathbf F_{\mathrm{all}}^t$，选择欧氏距离最近的码字：

$$
\mathbf z_t=\arg\min_{z_k \in {\mathcal Z}}\left\|\mathbf F_{\mathrm{all}}^t-\mathbf z_k
\right\|_2,t \in 1,......L
$$

以构建与语言模型嵌入空间对齐的离散token序列，从而实现跨模态转换。
##### Aggregate VQ-VAE 的训练目标

总损失函数为：
$$
\mathcal L_{\mathrm{VQ}}
=
\mathcal L_{\mathrm{rec}}
+
\mathcal L_{\mathrm{emb}}
+
\mathcal L_{\mathrm{commit}}.
$$
设 $\mathbf P_{\mathrm{msk}}$ 为被遮蔽锚点对应的真实点云，$\mathbf P_{\mathrm{rmsk}}$ 为模型恢复的点云。论文使用单向 Chamfer 型距离：
$$
\mathcal L_{\mathrm{rec}}
=
\frac{1}{|\mathbf P_{\mathrm{msk}}|}
\sum_{\mathbf x\in\mathbf P_{\mathrm{msk}}}
\min_{\mathbf y\in\mathbf P_{\mathrm{rmsk}}}
\|\mathbf x-\mathbf y\|_2^2.
$$
仅靠雷达点云重建，模型可能更关注几何位置与散射噪声，而未必形成适合语言描述的运动表征。虚拟训练数据同时具有配对的 SMPL-X 人体运动，因此作者利用运动编码器提取参考特征：
$$
\mathbf F_{\mathrm{mot}}
=
E_{\mathrm{mot}}(\mathbf M_{1:T}),
$$
并要求雷达聚合特征靠近该运动语义空间：
$$
\mathcal L_{\mathrm{emb}}
=
\left\|
\mathbf F_{\mathrm{all}}
-
\mathbf F_{\mathrm{mot}}
\right\|_2^2.
$$
这相当于用人体运动表示指导稀疏雷达特征，使 tokenizer 不仅重建点云，还要保留与人体动作相关、能够支持文本生成的高层信息。
设 $\mathbf z$ 为选中的量化码字，$\operatorname{sg}[\cdot]$ 表示 stop-gradient：
$$
\mathcal L_{\mathrm{commit}}
=
\left\|
\operatorname{sg}[\mathbf F_{\mathrm{all}}]-\mathbf z
\right\|_2^2
+
\left\|
\mathbf F_{\mathrm{all}}-\operatorname{sg}[\mathbf z]
\right\|_2^2.
$$

两项的梯度作用不同：

- 第一项冻结 encoder 特征，使码字靠近真实特征分布；
- 第二项冻结 codebook，使真实特征分布特征靠近选中的码字。

形成双向匹配，确保产生稳定、紧凑且可重复使用的离散运动 token。这有助于过滤雷达噪声，并为后续语言模型提供类似文本 token 的稳定输入接口。
#### Radar-aware Language Model

Motion-guided Radar Tokenizer 把雷达点云压缩为离散运动 token，但这些 token 不具备天然的文本语义。Radar-aware Language Model 的任务，是学习雷达运动模式到自然语言语义的跨模态映射。**其关键思路不是另外设计一个连续特征投影器，而是把雷达码字视为一种新的“外语词元”，加入 T5 的离散词表，使雷达序列和文本序列能够由同一个encoder-decoder Transformer 处理** 。
将Motion-guided Radar Tokenizer 得到的token序列$\mathbf z_{1:L}=[\mathbf z_1,\ldots,\mathbf z_L]$ 映射为对应的整数索引：
$$
\mathbf s_{1:L}
=
[s_1,\ldots,s_L],
\qquad
s_t\in\{1,\ldots,K\}.
$$
文本词表与雷达词表被合并为一个统一词表(32,768个WordPieces+K个雷达令牌+/som, /eom)
$$
\mathcal V
=
\mathcal V_{\mathrm{text}}
\cup
\mathcal V_{\mathrm{radar}}.
$$
因此，一段雷达序列可以被组织成类似文本句子的形式：
$$
[
\langle\mathrm{som}\rangle,
s_1,s_2,\ldots,s_L,
\langle\mathrm{eom}\rangle
].
$$
这种统一离散接口的意义是：T5 不需要直接理解原始点坐标，只需要像处理一种新语言一样，**学习雷达 token 之间的组合规律及其与文本之间的翻译关系**。

设自然语言指令被分词为
$$
\mathbf w_{1:L_t}
=
[w_1,\ldots,w_{L_t}],
$$
雷达序列为 $\mathbf s_{1:L}$，联合输入写作
$$
\mathbf X
=
[
w_1,\ldots,w_{L_t},
s_1,\ldots,s_L
].
$$
更完整地考虑雷达边界 token，可以写成
$$
\mathbf X
=
[
\mathbf w_{1:L_t},
\langle\mathrm{som}\rangle,
\mathbf s_{1:L},
\langle\mathrm{eom}\rangle
].
$$
修改后的 T5 使用共享 embedding table，把文本 token 和雷达 token 都映射到 512 维空间：
$$
\mathbf h_i
=
\mathbf E[x_i]
\in\mathbb R^{512}.
$$
随后Encoder对指令和整段雷达 token 做双向上下文建模，跨模态注意力学习哪些雷达运动模式对应哪些语言概念，Decoder在Encoder 表示的条件下，自回归地产生文本：

$$
p(\mathbf Y\mid\mathbf X)
=
\prod_{t=1}^{L}
p(y_t\mid\mathbf X,\mathbf y_{<t}).
$$

##### 两阶段训练框架

为有效对齐雷达令牌与文本语义，同时确保其适应多样化的运动到文本指令，论文采用了两阶段训练流程：**预训练阶段用于稳健的跨模态表征学习，指令微调阶段用于任务特定优化。**

预训练阶段为了学习鲁棒的跨模态表征，采用一种多任务训练范式:
- **Radar Prediction**：作者沿用 T5 的 span corruption 思路，随机遮蔽约 15% 的雷达 token，并用 sentinel token 替代。设被遮蔽位置集合为 $\mathcal M$，损失为
$$
\mathcal L_{\mathrm{pred}}
=
-\sum_{i\in\mathcal M}
\log p(s_i\mid s_{\mathcal M}),
$$
  模型根据未遮蔽上下文及 sentinel 位置恢复原始 token。这一任务不需要文本监督，**主要学习 token的时间与空间结构的上下文依赖关系**。
- **Radar-to-Text**：Encoder 读取雷达 token，Decoder 自回归生成动作描述，**学习自然语言描述生成能力**：
$$
\mathcal L_{\mathrm{r2t}}
=
-\sum_{t=1}^{L}
\log
p\!\left(
w_t
\mid
\mathbf z_{1:L},
\mathbf w_{<t}
\right).
$$
- **Text-to-Radar**：反向任务以文本为条件，自回归预测雷达 token，**加强双向跨模态语义对应**：
$$
\mathcal L_{\mathrm{t2r}}
=
-\sum_{t=1}^{L}
\log
p\!\left(
z_t
\mid
\mathbf w_{1:L_y},
\mathbf z_{<t}
\right).
$$
- **总训练损失**：

$$
\mathcal L_{\mathrm{pretrain}}
=
\lambda_1\mathcal L_{\mathrm{pred}}
+
\lambda_2\mathcal L_{\mathrm{r2t}}
+
\lambda_3\mathcal L_{\mathrm{t2r}}.
$$

完成跨模态预训练后，在指令微调阶段，将指令提示与 $z$ 拼接
$$
\mathbf X_{tune}
=
[
\mathbf w_{1:L_t},
\langle\mathrm{som}\rangle,
\mathbf s_{1:L},
\langle\mathrm{eom}\rangle
].
$$
并采用基于相似度的微调损失函数对照真实描述进一步优化对齐效果：
$$
\mathcal L_{\mathrm{tune}}
=
-\sum_{t=1}^{L}
\log p
\left(
y_t
\mid
\mathbf X_{\mathrm{tune}},
\mathbf y_{<t}
\right).
$$
Radar-aware Language Model 并不是让 T5 直接读取雷达点坐标，而是将雷达运动离散化为一种可学习的“雷达语言”：
$$
\boxed{
\text{雷达点云}
\rightarrow
\text{雷达 token}
\rightarrow
\text{共享词表与嵌入}
\rightarrow
\text{雷达—文本双向预训练}
\rightarrow
\text{指令条件下的动作描述}
}
$$
其设计逻辑可以概括为：

- **离散词表**解决雷达与语言模型输入接口不一致的问题；
- **Radar Prediction**学习雷达序列内部结构；
- **R→T**优化动作描述；
- **T→R**提供反向跨模态约束；
- **Instruction Tuning**让模型适配具体的自然语言任务形式。
# My Notes

#### 文章亮点
1. **物理仿真有效缓解了雷达—文本数据稀缺**：作者没有简单地从 SMPL-X 顶点随机采样点云，而是构建了较完整的毫米波信号合成链路。
2. **通过离散运动 token 合理连接雷达与语言模型**：毫米波点云不能像文字一样直接输入语言模型。Aggregate VQ-VAE 将连续雷达特征量化为离散码本 token：
3. **人体结构先验有效减少雷达稀疏性带来的负面影响。** 固定模板锚点解决了逐帧点数、点位不一致的问题；掩码轨迹恢复强化了身体部位和时间依赖。
#### 不足之处
1. **真实数据规模仍有限。** 正常场景仅 375 条序列；跨人员、跨房间布局、跨距离、多人交互和长期部署的稳定性尚未充分验证。
2. **跨硬件泛化未验证。** 仿真参数针对 TI AWR1843BOOST 标定；不同天线阵列、角分辨率、点云密度和厂商处理链可能产生明显域偏移。
3. **鲁棒性应理解为“语义退化较慢”。** SimCSE 只下降 1.4%，但 BLEU-1 下降 46.8%；模型并非对干扰免疫，而是更可能保住动作大意、失去精确措辞。
4. **主模型严格来说并不“大**：主系统采用 60M 参数的 T5-Small。它是预训练语言模型，但与主流LLM（例如Qwen）有明显的规模差异。
5. **缺少对码本行为的诊断**：VQ-VAE 的性能高度依赖码本是否被充分使用，但论文没有系统报告：
    codebook utilization；
    perplexity；
    空闲码字比例；
    不同码字对应的动作语义；
    码本大小 KK 的敏感性；
    时间下采样率 rr 的影响；
    掩码比例的影响；
    是否发生 codebook collapse。
#### 研究启发
- 用同一个 radar tokenizer 分别连接 T5-small、较大 T5 与现代轻量 LLM，在全量微调和 LoRA 条件下比较，判断容量瓶颈究竟位于语言模型还是雷达 token？。
- 当动作包含物体交互、多人协作或环境语义时，只有人体雷达反射是否足够生成可靠描述？
- 如果改用连续投影器而非 VQ token，性能、延迟、鲁棒性和可扩展性如何变化？
  问题相关：[[HoloLLM-Multisensory Foundation Model for Language-Grounded Human Sensing and Reasoning]]
- 目前采取的是从毫米波点云数据出发，毫米波原始数据是否包含更多有价值的信息？能否从毫米波原始数据出发开展工作？
- 能否探索将模型功能扩展至包含环境背景信息及人-物交互内容，将有助于丰富场景理解，并拓宽其在更复杂真实场景中的适用性？
- 该论文的仿真参数针对 TI AWR1843BOOST 标定，未来工作能否实现不同设备上的泛化能力？
- 未来此类工作是否有与VLM结合的可能性。
# References
Lai, Z., Yang, J., Xia, S., Lin, L., Sun, L., Wang, R., Liu, J., Wu, Q., & Pei, L. (2025). *RadarLLM: Empowering Large Language Models to Understand Human Motion from Millimeter-Wave Point Cloud Sequence*. arXiv preprint arXiv:2504.09862, [volume unknown]([issue unknown]), [pages unknown]. https://doi.org/10.48550/arXiv.2504.09862.
