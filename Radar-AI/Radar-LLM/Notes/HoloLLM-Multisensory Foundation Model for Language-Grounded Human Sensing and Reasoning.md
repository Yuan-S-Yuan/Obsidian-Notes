---
citekey: zhouHoloLLMMultisensoryFoundation2025
doi: 10.48550/ARXIV.2505.17645
year: 2025
journal: NeurIPS
code: https://github.com/NTUMARS/HoloLLM
institution: MARS Lab, Nanyang Technological University
state: 方法部分还未精读，其余部份均已精读。
---

# Summary

#### 研究背景

在智能家居中运行的具身代理需要通过多样化的感官输入理解人类行为，并通过自然语言进行交流。尽管视觉-语言模型（VLMs）已经实现了效果卓越的基于语言的感知，但它们对视觉数据的依赖限制了其在存在遮挡、光线不足或隐私限制的真实场景中的鲁棒性。
因此该论文设计了一种多模态大语言模型，利用 LiDAR、红外、毫米波雷达和 WiFi-CSI 等传感器数据理解人的动作，并通过自然语言回答问题或生成描述。
#### 目标问题
- 相比于视觉模态数据，其他传感器缺少大规模“模态—文本”配对数据，无法进行有效的大规模预训练。
- 模态-文本对齐需要稳健的特征编码器，但不同传感器数据表现出极大的异构性，并与常见模态显著不同，这给现有基于Transformer的编码器去学习稳健表示带来了巨大挑战；
- **本质问题**：使多模态大语言模型（MLLM）学习并理解数据稀缺且异构的感知模态，以实现基于语言的人类感知与推理。
#### 核心思路：把“文本对齐”和“模态辨识”拆开
- **文本对齐**使用经过图文对比预训练的 CLIP ViT-L，为各种模态提供粗粒度、初步对齐文本空间的表示；
- **模态辨识**使用模态专用编码器提取细粒度且有判别力的传感特征；
- 为了减少对齐开销，使用 Universal Modality-Injection Projector（UMIP）通过由粗到细的交叉注意力，把专用特征逐层注入 CLIP 查询；
- 将最终多模态 token 输入 LLaMA2-7B，完成动作识别、选项式 Action QA 和动作描述。

**总结概括：HoloLLM 用通用编码器提供语言语义锚点，用专用编码器保留传感器物理特征，再由 UMIP 在二者之间建立低数据成本的桥梁。**
# Key Findings

**论文基于 MM-Fi 与 XRF55 数据集构建多传感语言基准，评估三项任务**：
- Human Action Recognition（HAR）：预测动作类别；
- Action QA：从给定动作列表中选择答案；
- Action Caption：生成动作文字描述。

**三种数据划分分别测试不同层次的泛化**：
- Random：全部样本按3:1划分；
- CrossSub：训练与测试的受试者不重叠；
- CrossEnv：训练与测试的环境不重叠。

**其中 CrossEnv 最接近真实部署中的环境迁移，也是模型表现下降最明显的设置。**
#### 主实验结果分析
下表汇总每个设置下跨五种模态的平均分。QA使用 Accuracy（%），Caption使用METEOR（%）。

| 数据集 / 设置       | HoloLLM QA | 最强基线 QA | HoloLLM Caption | 最强基线 Caption |
| -------------- | ---------: | ------: | --------------: | -----------: |
| MM-Fi Random   |   **86.5** |    46.2 |        **28.4** |         19.9 |
| MM-Fi CrossSub |   **71.9** |    36.0 |        **26.4** |         19.9 |
| MM-Fi CrossEnv |   **56.4** |    16.7 |        **22.6** |         17.3 |
| XRF55 Random   |   **63.5** |    35.8 |        **26.6** |         16.3 |
| XRF55 CrossSub |   **26.3** |    10.7 |        **18.7** |         15.2 |
| XRF55 CrossEnv |   **12.4** |     6.4 |        **15.2** |         13.8 |

- HoloLLM 在绝大多数模态与设置上优于 TokenPacker、Honeybee、OneLLM 和 ImageBind；Tokenpacker和Honeybee仅使用模态共享的投影器，无法有效捕捉与文本对齐的模态特定特征。
  通过为投影器中的每种模态引入可学习的查询，OneLLM和ImageBind能够更好地将多模态嵌入与文本空间对齐，同时探索模态特征。此外，ImageBind为深度和红外模态采用了专用的编码器，并配以更强的视觉编码器（CLIP ViT-H），从而能够更有效地捕捉模态特定特征并提升性能。**ImageBind的思路和指标与HoloLLM最为相似。**
  HoloLLM设计了定制化的编码器，以充分捕捉细粒度的模态特定特征，并通过UMIP将这些特征自适应地注入到对齐的多模态词元中。  
  结果表明，**多模态对齐与判别性对于MLLM的感知与推理至关重要**。
- QA 的提升通常大于 Caption，说明 UMIP 对“动作判别特征与语言类别的对齐”更加有效；
- WiFi、RFID 等模态对受试者和环境变化敏感，部分结果仍处于较低水平，这使得**实现跨受试者或跨环境的泛化仍然具有挑战性**，未来应进一步致力于构建大规模感知数据集，以提升其泛化能力。
#### 消融实验结果分析(CrossEnv)

| 数据集   | 模型                               |      HAR |       QA |  Caption |
| ----- | -------------------------------- | -------: | -------: | -------: |
| MM-Fi | Baseline                         |     10.3 |      6.2 |     15.9 |
| MM-Fi | + Tailored Encoder(定制编码器)        |     58.5 |     46.6 |     21.9 |
| MM-Fi | + UMIP + Tailored Encoder(定制编码器) | **59.5** | **56.4** | **22.6** |
| XRF55 | Baseline                         |      6.5 |      3.5 |     12.3 |
| XRF55 | + Tailored Encoder(定制编码器)        |     14.4 |     11.8 |     14.9 |
| XRF55 | + UMIP + Tailored Encoder(定制编码器) | **15.0** | **12.4** | **15.2** |

- **最大幅度的提升来自模态专用编码器**，而UMIP带来的效果增益较小，说明有判别力的传感特征是整个系统的基础；
- 应用UMIP尤其在动作问答（Action QA）任务上效果提升较为明显，该任务需要对基于语言的人类指令和动作类别有更深入的理解。UMIP生成的多模态令牌**能够与文本实现更好的对齐**，从而增强人类动作推理能力。此外，通过利用细粒度、文本对齐的模态特征自适应增强预先对齐的初始嵌入，UMIP能够提供具有**更强判别性的多模态令牌**。
- 两者的本质分工是：**Tailored Encoder解决“特征是否看得清”，UMIP解决“这些特征能否以语言模型理解的形式表达”**。

#### 表征可视化

![[Radar-AI/Radar-GenAI/Assets/RaLD/figure-6-p9.png]]

为直观展示HoloLLM的有效性，论文从MM-Fi数据集中随机选取5个动作类别，可视化了不同模型对齐后的多模态与文本令牌。(a)HoloLLM生成的多模态令牌能依据动作类别实现良好聚类。这表明定制化编码器对于捕获模态专属判别特征至关重要，而HoloLLM**通过UMIP有效保留了这些特征**。(b)中展示了两种感知模态（毫米波和WiFi）的令牌以及两个动作类别的文本描述令牌。与仅采用定制化编码器和Q-former（“HoloLLM w/o UMIP”）相比，**HoloLLM生成的多模态令牌能够更好地与不同动作类别的真实文本描述对齐，直观表明的UMIP有助于实现更优的多模态与文本对齐**。

但这只是**定性支持**：
- t-SNE 会扭曲高维全局距离，图上接近不等于原空间中严格对齐；
- 论文只随机选择 5 个动作类别，跨模态—文本图仅展示 2 个类别；
- 因此 Figure 6 **不能单独证明 UMIP 学到了普适的语言对齐空间**。
# Methodology

#### 总体架构
![图2：HoloLLM 总体架构与 UMIP 的特征注入流程](Radar-AI/Radar-LLM/Assets/HoloLLM/figure-2-p4.png)
总体架构图展示了两条并行特征路径：
- 上方路径通过模态 tokenizer 和 CLIP 得到预对齐的初始表示；
- 下方路径通过各模态的专用编码器得到细粒度特征；
- UMIP 将 CLIP 表示变成 Query，将专用特征变成 Key / Value；
- 多层 coarse-to-fine cross-attention 逐步增强 Query；
- 最终 token 被映射到 LLM 的文本空间，与用户指令共同输入 LLaMA2-7B。
模型最终按自回归方式生成答案：
$$
p(\mathbf{A})
=
\prod_{i=1}^{S}
p\left(
a_i
\mid
\mathbf{Z}^{m},
\mathbf{Z}^{text},
\mathbf{A}_{<i}
\right)
$$

其中，$\mathbf{Z}^{m}$ 是传感模态 token，$\mathbf{Z}^{text}$ 是指令文本 token，$\mathbf{A}$ 是生成答案。
#### 通用的预对齐特征
对模态 $m$ 的输入 $\mathbf{X}^{m}$，CLIP 编码器产生：

$$
\mathbf{Y}_{CLIP}^{m}
=
E_{CLIP}(\mathbf{X}^{m})
\in
\mathbb{R}^{n_m\times d_m}
$$

论文假设 CLIP 的大规模图文对比学习提供了可迁移的文本对齐先验。即使毫米波、WiFi 或 RFID 不是自然图像，也可以先经过相应 tokenizer 转换，再利用 CLIP 生成粗粒度语义锚点。
#### 模态专用特征
模态专用编码器产生：
$$
\mathbf{Y}_{T}^{m}
=
\operatorname{MLP}^{m}
\left(
E_{T}^{m}(\mathbf{X}^{m})
\right)
\in
\mathbb{R}^{h_m\times w_m\times d_m}
$$

不同模态采用不同 inductive bias：

| 模态 | 专用编码器 |
|---|---|
| Video、Depth、Infrared | ResNet-18 |
| LiDAR、mmWave | PointNet |
| RFID | 1D Temporal ResNet-18 |
| WiFi-CSI | MetaFi |

这种设计源于不同传感器的数据结构并不同构：图像适合二维卷积，点云适合集合式点特征，RFID 和 WiFi 则需要时间或射频特征建模。
#### UMIP 的 Query 构造

CLIP 表示经过一维自适应平均池化，压缩为固定数量的 Query：

$$
\mathbf{Q}^{m}
=
\operatorname{AvgPool}
\left(
\mathbf{Y}_{CLIP}^{m}
\right)
\in
\mathbb{R}^{n'_m\times d_m},
\qquad n'_m<n_m
\tag{3}
$$

专用编码器输出被展平并作为 $\mathbf{K}^{m}$ 和 $\mathbf{V}^{m}$。**Query 携带粗粒度且相对接近文本的语义，Key / Value 则携带更细的模态特征**。
#### 由粗到细的迭代注入
第 $l$ 个 UMIP block 执行：
$$
\begin{aligned}
\mathbf{Q}_{(l)}^{m}
&=
\operatorname{SelfAtt}
\left(
\mathbf{Q}_{(l-1)}^{m}
\right),\\
\mathbf{Q}_{(l)}^{m}
&=
\operatorname{CrossAtt}
\left(
\mathbf{Q}_{(l)}^{m},
\mathbf{K}^{m},
\mathbf{V}^{m}
\right),\\
\mathbf{Q}_{(l)}^{m}
&=
\operatorname{FFN}
\left(
\mathbf{Q}_{(l)}^{m}
\right),
\qquad l=1,\ldots,L
\end{aligned}
\tag{4}
$$

其作用可以分成三步理解：
1. Self-Attention 整理 Query 内部关系；
2. Cross-Attention 从专用特征中选择与当前语义相关的信息；
3. FFN 更新 Query，使其成为下一层更细致的查询。
最终输出为：

$$
\mathbf{Z}^{m}
=
\operatorname{MLP}
\left(
\mathbf{Q}_{(L)}^{m}
\right)
$$

该 MLP 将 CLIP 的 1024 维表示映射到 LLaMA2-7B 的 4096 维文本空间。论文使用 $L=8$ 个 UMIP block。不同模态的 Query 数量不同：Video、Depth、mmWave、Infrared 为 64；LiDAR 与 XRF55-WiFi 为 256；RFID 与 MM-Fi-WiFi 为 16。
#### 两阶段训练

**阶段一：预训练专用编码器**

使用动作识别交叉熵损失：

$$
\mathcal{L}_{1}
=
CE
\left(
\operatorname{Classifier}
\left(
E_T^m(\mathbf{X}_i^m)
\right),
c_i
\right)
\tag{5}
$$

这一步使专用编码器显式学习 action-discriminative feature。

**阶段二：训练语言接口**

阶段一结束后冻结专用编码器，训练模态 tokenizer 与 UMIP。其目标由动作分类和 next-token prediction 组成，可概括为：

$$
\mathcal{L}_{2}
=
\mathcal{L}_{HAR}
+
\mathcal{L}_{next-token}
\tag{6}
$$

其中 next-token loss 用于 Action QA 与 Action Caption。
主要训练配置：

- AdamW，$\beta_1=0.9$，$\beta_2=0.95$，weight decay 为 0.1；
- 阶段一：单张 A100，120 epochs；
- 阶段二：2 张 A100，5 epochs；
- MM-Fi / XRF55 的有效 batch size 分别为 64 / 48；
- 阶段二最大学习率为 $2\times10^{-5}$。
#### 人工—VLM 协作的数据构建
![图4：Action QA 与 Action Caption 的数据构建流程](Radar-AI/Radar-LLM/Assets/HoloLLM/figure-4-p6.png)

**Action QA**

- 人工先写 5 个种子问题；
- GPT-4o 改写后形成 15 个问题；
- 每个样本随机选择一个问题；
- 将全部动作类别作为 Action List；
- 真实 action label 作为答案。

因此，这一任务本质上接近“自然语言包装的多选动作分类”，不能直接等同于开放式问答或复杂因果推理。

**Action Caption**

- 从 MM-Fi / XRF55 分别均匀选择 108 / 110 个样本；
- 人工撰写 caption，并由 GPT-4o 改写成多个版本；
- 使用同类别人工样本作为 in-context example；
- LLaVA-Video 根据视频为剩余样本自动生成 caption；
- 同一同步样本的 caption 被共享给所有传感模态。

该流程大幅降低标注成本，但文字监督来自 RGB 视频，而非雷达、WiFi 或 RFID 的原生观测。模型学习的是从非视觉传感器恢复“视觉可描述动作语义”，而不是描述每种传感器独有的信息。
# My Notes

#### 本文亮点
1. **将稀缺射频/空间传感模态接入语言模型**，问题与架构均有新意，行文逻辑清晰。
2. **将文本对齐与特征判别分开建模**，数据稀缺时，不强迫专用传感特征从零对齐文本，而是让 CLIP 提供对齐锚点，让专用编码器提供辨识能力。
3. **保留模态专有特征**，论文没有把“统一模型”误解为“所有输入必须经过同一个底层编码器”，而是在高层语义空间统一、在底层物理结构上保持差异。
4. **框架跨模态的模块扩展能力**，迁移至数据稀缺的场景时，使用已对齐语义空间作为 Query 锚点，用专用网络保留物理模态特征，用 cross-attention 选择性注入，而不是直接拼接全部特征，将新模态的改动限制在 tokenizer、专用 encoder 和 projector，减少对基座 LLM 的重训。
5. **CrossSub / CrossEnv 评估较有现实意义**，这些设置暴露出射频传感器对主体和环境变化的敏感性，比只报告 Random split 更具有现实意义。
6. **消融实验设计具有可解释性和有效性**，专用编码器和 UMIP 的作用可被区分和证明：前者贡献主要辨识增益，后者主要改善语言对齐。
#### 不足之处
**HoloLLM 的优秀结果也可以被解释为“强监督动作分类器加上语言接口”，尚不足以证明它已经获得通用、多感官、语言grounded的感知理解能力。**
理由如下：
1. **QA 更接近多选分类**  
   所有动作类别被直接作为选项，答案来自数据集 action label，高准确率并不等于真实部署时开放式推理能力。
2. **Caption 是视觉衍生监督**  
   文本由 LLaVA-Video 根据 RGB 生成，再共享给其他模态。这会把视觉模型的偏差、遗漏与幻觉传递到传感器语言任务。
3. **主要性能跃升来自强监督的专用编码器**  
   从 Baseline 到 Tailored Encoder 的提升远大于再加入 UMIP，并且UMIP在部份模态存在指标下降，UMIP设计的有效性仍然存疑。
4. **跨环境泛化仍弱**  
   XRF55 CrossEnv 的 QA 平均只有 12.4，RFID 和 WiFi 在若干设置下接近低准确率区间，距离可靠部署仍远。
5. **真正的多传感联合推理尚未解决**  
   主实验为单一逐模态评估，不同模态拼接 token会出现指标下降，目前解决的是同一框架接入多种单一传感模态，而不是已经解决成熟的多模态联合推理。
#### 研究启发
- 能否将该框架应用于毫米波感知，并对定制编码器和UMIP模块进行优化设计？
- 能否更聚焦于更加底层的数据形态，探索接入LLM/MLLM更有效的方法？
- 能否建立 sensor-native caption，描述雷达或 WiFi 能看到、RGB 看不到的信息？
- 能否使用 learned gating、Mixture-of-Experts 或 token routing 进行动态融合？
- UMIP 在更强的新一代 LLM / MLLM 基座上是否仍能保持增益？
#### 阅读结论
这篇论文最可信的贡献是：**提出了一种将稀缺、异构传感模态模块化接入 LLM 的有效方法，并通过两套数据集证明“专用编码器 + 语义对齐 projector”优于纯通用编码器方案**。然而，多模态大语言模型（MLLMs）需要支持更多任务以满足实际应用需求，例如任务规划和智能体动作生成，这些都需要在未来的工作中进行探索。
更谨慎地说，它还没有充分证明“真实世界中的通用多感官推理”。选项式 QA、视觉生成的 caption、跨环境退化和初步的 fusion 都表明，HoloLLM 更接近一个有前景的 universal multi-sensor language interface，而不是已经完成的 multisensory foundation model。

# References

Zhou, C., & Yang, J. (2025). *HoloLLM: Multisensory Foundation Model for Language-Grounded Human Sensing and Reasoning*. Advances in Neural Information Processing Systems, 38 (NeurIPS 2025, Main Conference Track). [Official proceedings](https://proceedings.neurips.cc/paper_files/paper/2025/hash/6a5020522b551fb076dcf613ac5e7bed-Abstract-Conference.html). [arXiv:2505.17645](https://arxiv.org/abs/2505.17645). https://doi.org/10.48550/arXiv.2505.17645.
