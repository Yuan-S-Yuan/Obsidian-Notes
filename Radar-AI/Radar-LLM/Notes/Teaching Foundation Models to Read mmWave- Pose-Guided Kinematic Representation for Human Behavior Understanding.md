---
citekey: zhangTeachingFoundationModels2026
doi: 10.48550/arXiv.2608.04127
year: 2026
journal: arXiv preprint (cs.CV)
code: ""
institution: Peking University
state: 全文精读完成
---

# Summary

#### 研究背景

LLM agent 若要在真实空间中提供行为感知服务，**需要感知人类行为上下文**：人们在做什么，以及他们的活动如何展开。摄像头在卧室、浴室等空间存在隐私问题，可穿戴设备又依赖持续佩戴；mmWave雷达提供了一种保护隐私、非接触且低成本的替代方案，但其点云稀疏、噪声强、时间不规则，且与语言没有天然对齐关系。现有 radar-language 路线主要有三类瓶颈：

- 微多普勒图擅长速度模式，却难显式保存 3D 身体结构；
- 早期量化可能在语言对齐前形成信息瓶颈；
- 合成数据难以覆盖真实环境中的多径、杂波、稀疏反射与硬件噪声。
#### 研究问题

论文提出根本问题：**稀疏雷达序列如何转化为具有运动学依据的表示，并与大语言模型对齐以支持行为理解？** 这一问题引出两个关键挑战：

- 现有雷达表示难以完整保留人体动作的运动学结构。传统系统只输出动作标签，无法描述动作如何随时间展开。mmExpert 的二维微多普勒表示侧重速度，缺少明确的三维身体结构。RadarLLM 的离散运动编码可能丢失细粒度变化。通用点云 LLM 主要面向稠密、静态场景，不适合稀疏、动态的雷达点云。因此，需要构建一种能够同时保留身体构型、整体位移和局部关节动态的雷达表示。
- 需要把雷达 token 映射到 LLM embedding 空间，再通过跨模态对齐和指令微调赋予其语言含义。这一过程依赖大量配对的“雷达—细粒度行为文本”数据，合成数据虽然便于规模化生成，但无法充分模拟真实部署中的点云稀疏、多径反射、环境杂波和硬件噪声。现实中又缺少大规模、高质量的雷达—语言标注数据。因此，需要获得足够真实、细粒度的雷达—语言监督，使模型在物理环境中学到稳健的跨模态对应关系，而非只适应理想化的模拟数据。
#### 研究方法

- 提出了**姿态引导的运动学表示学习方法**。三维姿态序列提供了对人体运动学的结构化描述，既捕捉了身体构型，又体现了其时序演化——这正是雷达标记应当保留的信息。因此预训练了一个时空雷达编码器，用于恢复同步的姿态信息，**从而将其潜在空间塑造为运动学结构**。预训练完成后，姿态头被移除，编码器便仅凭雷达信号生成连续的运动学标记。
- 构建大规模真实世界毫米波-语言数据集和基准mmMind-Bench其包含来自23名参与者的17.9小时记录，涵盖27种日常生活和运动相关行为。除动作标签外，mmMind-Bench还提供了描述身体状态、运动轨迹、时间演变和行为背景的细粒度语言标注，以及同步3D姿态、时空问答和多轮对话。

**总结概括：mmMind 用仅训练期可见的 3D 姿态监督，将稀疏时序毫米波点云塑造成连续运动学 token，再与 LLM 对齐；它在自建真实世界 benchmark 上取得显著优势，但“基础模型”、开放世界泛化和隐私优势仍缺少跨数据集、跨硬件与正式隐私评估。**
# Key Findings
![[table-2-p7.png]]
#### 姿态引导预训练能够生成有效的运动学表征

完整模型的 BERTScore、单轮 QA、多轮 QA、未见动作分别为 86.8、89.2、84.7、91.2；移除 pose pretraining 后降至 69.8、68.6、63.9、69.4，即下降 17.0、20.6、20.8、21.8 点。这些结果表明，仅依靠语言监督不足以将稀疏的毫米波雷达观测组织成有效的行为表征。
#### 时间建模与连续表示共同支撑细粒度时序理解

移除 temporal encoder 后，多轮 QA 从 84.7 降至 73.8，未见动作从 91.2 降至 73.1；把连续 token 换为 VQ token 后，四项指标下降 9.3–11.2 点。这说明了跨帧建模对时间推理和泛化能力的重要性；同时，当前 VQ 实现确实丢失了部分细粒度运动信息。
#### 连续运动学token是性能增益的关键
![[table-1-p6.png]]
mmMind在所有评估任务中均取得了最佳性能：
- 雷达描述生成结果表明，连续运动学令牌能更好地保留身体结构形态与运动演化信息，以支持语言生成。 
- 时空问答和多轮对话结果表明，所学习的雷达令牌既能支持对观测运动的直接提问，也能支持跨对话轮次的上下文相关追问。 
- 未见动作识别表明基于运动学基础的连续令牌对训练中未见过的行为具有更强的迁移能力。
# Methodology

#### 问题定义与输入处理

mmMind 的目标不是直接把整段雷达序列映射为一个动作标签，而是先把稀疏、动态的毫米波点云编码为**逐帧连续运动学 token**，再让 LLM 根据这些 token 与文本指令生成行为描述、问答或对话回复。
雷达输入序列为：
$$
\mathcal X=\{\mathbf X_1,\mathbf X_2,\ldots,\mathbf X_T\},
\qquad
\mathbf X_t\in\mathbb R^{N_t\times4},
\tag{1}
$$
其中 $T$ 为帧数，$N_t$ 为第 $t$ 帧的有效点数，每个雷达点由 $(x,y,z,v)$ 表示，即三维位置与径向速度。训练阶段还使用与雷达同步的 3D 姿态序列：
$$
\mathcal S=\{\mathbf S_1,\mathbf S_2,\ldots,\mathbf S_T\},
\qquad
\mathbf S_t\in\mathbb R^{J\times3},
\tag{2}
$$
其中 $J$ 为人体关节数，本文取 $J=17$。姿态仅作为训练期的结构化监督；部署推理时不需要 RGB-D 相机或姿态估计器。
给定雷达序列 $\mathcal X$ 和文本查询 $\mathbf q$，模型学习生成回答序列 $\mathbf a$：
$$
p(\mathbf a\mid\mathcal X,\mathbf q).
\tag{3}
$$
#### 模型架构与学习目标

![图 3：mmMind 模型架构与三阶段学习（原文 Figure 3，p.5）](Radar-AI/Radar-GenAI/Assets/GRADE/figure-3-p5.png)
mmMind 分三阶段训练：
- Stage I 用同步姿态塑造雷达潜在空间：空间编码器首先聚合每个大小可变的雷达帧，随后时间Transformer建模所得特征的演化过程。在姿态引导的预训练阶段，一个轻量级姿态头促使这些表示保留身体构型与运动动态。预训练完成后，姿态头被移除，仅保留一个能够生成连续运动学令牌的雷达编码器。
- Stage II 用跨模态投影器将tokens映射到LLM嵌入空间中，在该空间中它们与文本指令相结合，以进行语言生成。
- Stage III 采用三阶段训练策略：首先，雷达编码器在同步三维姿态监督下进行预训练。其次，编码器与大语言模型保持冻结，投影器学习雷达-语言对齐。最后，编码器保持冻结，投影器和大语言模型LoRA适配器在字幕生成、单轮问答及多轮对话数据上进行指令微调。

**Stage I：Pose-Guided Kinematic Tokenization**

单帧内，雷达点先投影到 $d_r$ 维并加入可学习空间位置编码，Spatial Transformer 建模点间关系，再通过 learnable-query pooling 得到一个帧级向量：
$$
\mathbf h_t=
\operatorname{Pool}\!\left(
E_{\mathrm{spa}}(\widetilde{\mathbf X}_t,\mathbf m_t)
\right),
\tag{4}
$$
其中 $\widetilde{\mathbf X}_t$ 是嵌入后的点特征，$\mathbf m_t$ 是有效点 mask，$\mathbf h_t$ 是第 $t$ 帧的摘要表示。Temporal Transformer 使用 RoPE 跨帧建模：
$$
\mathbf Y=
E_{\mathrm{tmp}}(\mathbf h_1,\ldots,\mathbf h_T)
=
\{\mathbf y_1,\ldots,\mathbf y_T\}.
\tag{5}
$$
$\mathbf y_t$ 与原始时间帧一一对应，因此模型保留了动作顺序，而不是把整段序列压缩成单个类别向量。具体实现使用 3 层 Spatial Transformer 和 8 层 Temporal Transformer，得到：
$$
\mathbf Y=E_{\mathrm{radar}}(\mathbf X)
\in\mathbb R^{75\times256}.
\tag{16}
$$
训练期 pose head 从每个 radar token 恢复 17 个关节：
$$
\widehat{\mathbf S}_t=D_{\mathrm{pose}}(\mathbf y_t).
\tag{6}
$$
监督目标使用一个运动学目标函数来优化雷达编码器：
$$
\mathcal L_{\mathrm{kin}}
=
\lambda_p\mathcal L_p+
\lambda_r\mathcal L_r+
\lambda_l\mathcal L_l+
\lambda_b\mathcal L_b,
\tag{7}
$$
实际权重为：
$$
\mathcal L_{\mathrm{kin}}
=
\mathcal L_p+
5\mathcal L_r+
10\mathcal L_l+
2\mathcal L_b.
\tag{17}
$$

| 损失项            | 约束对象    | 直观作用         |
| -------------- | ------- | ------------ |
| $\mathcal L_p$ | 关节绝对位置  | 保存每帧身体构型     |
| $\mathcal L_r$ | 全局根节点运动 | 保存整个人体的全局移动  |
| $\mathcal L_l$ | 局部关节活动  | 保存手脚等局部关节动态  |
| $\mathcal L_b$ | 谷歌比例    | 约束骨架比例与结构一致性 |
**Stage II：Continuous Radar-Language Alignment**

使用包含两个线性层、归一化层和GELU激活函数的轻量化投影器，将 256 维运动学 token 映射到 Qwen3-8B 的 4096 维 embedding 空间：
$$
\mathbf z_t=g_\phi(\mathbf y_t),
\qquad
\mathbf R=P(\mathbf Y)\in\mathbb R^{75\times4096}.
$$
每个 frame-indexed radar placeholder 对应一个投影后的 radar token，保持时间位置的一一关系。该阶段冻结 radar encoder 与 LLM，只训练 projector，并使用行为 caption 的自回归损失：
$$
\mathcal L_{\mathrm{align}}
=
-\sum_{\ell=1}^{L}
\log p(c_\ell\mid\mathbf Z,\mathbf q,c_{<\ell}),
$$
其中 $\mathbf Z$ 为投影后的雷达表示，$\mathbf q$ 为提示词，$c_\ell$ 为第 $\ell$ 个描述token，L为描述长度。该阶段的作用是先建立基础雷达运动模式—自然语言描述对应关系，随后再进行针对更复杂推理任务的指令微调。

**Stage III：Multitask Instruction Tuning**

对mmMind进行指令微调，涵盖行为描述、时空问答以及多轮对话任务。对于推理型问答，额外提供运动学依据，用以描述可观察的运动证据，例如身体状态转换、轨迹以及时间变化。投影后的雷达token与文本上下文拼接，并由大语言模型进行处理，优化带掩码的自回归目标函数：

$$
\mathcal L_{\mathrm{SFT}}
=
-\sum_{\ell=1}^{L}
m_\ell
\log p(s_\ell\mid\mathbf Z,s_{<\ell}),
$$

其中 $s_\ell$ 是会话序列 token，包括系统指令、用户查询、对话历史以及助手响应。若 $s_\ell$ 为助手响应的token，则 $m_\ell$ = 1，否则 $m_\ell$ = 0。对于多轮对话，所有轮次中的助手token均计入损失，而系统指令、用户消息、雷达前缀token以及填充token则被掩蔽。在指令微调过程中，雷达编码器保持冻结状态，仅优化投影器以及大语言模型的LoRA适配器。这样既保留了姿态引导的雷达表示，又使大语言模型适配于基于语言的行为理解任务。
# My Notes
#### 研究亮点

1. **把雷达 tokenization 重新定义为运动学表征学习**：mmMind 不采用把整段雷达序列压缩为动作标签或离散代码，而是使用姿态引导的运动学编码器将其转化为连续token。
2. **连续逐帧 token 与时空建模契合行为理解需求。**  Spatial Transformer 建模同一帧内的人体反射结构，Temporal Transformer 建模跨帧运动连续性，每个雷达帧对应一个连续 token，再按时间顺序映射到 LLM embedding。相比过早量化为 VQ code，这种设计更有利于保留细微肢体变化、动作顺序和状态转移。
3. **三阶段训练路线清晰且具有可解释性。**  Stage I 学习运动学结构，Stage II 通过行为描述完成 radar–language alignment，Stage III 再用 caption、单轮 QA 和多轮对话进行指令微调。物理结构学习与语言推理解耦，降低了单纯依赖语言损失进行模型优化的难度。
4. **消融实验对核心机制提供了较强支持。**  去掉 pose-guided pretraining 后，caption、单轮 QA、多轮 QA 和未见动作准确率分别下降 17.0、20.6、20.8 和 21.8 个百分点；移除时间编码器使多轮 QA 和未见动作分别下降 10.9 和 18.1 点；换成 VQ token 后各任务下降 9.3–11.2 点。由此可以较有把握地判断，性能提升并非只来自 LLM，而与姿态监督、雷达侧时间建模和连续表示密切相关。
#### 不足之处

- 对速度、转向角和重复次数等精确物理量仍不可靠，稀疏反射或动作周期不完整时尤其明显。
- 当前多人场景依赖外部聚类与跟踪；人员靠近或交互时，上游身份分离错误会直接传递给 mmMind。
- 主模型以 5 秒 clip 为基本单元。附录提出了基于文字记忆和雷达重感知的长时分析代理，但没有给出系统性定量实验。
- 数据虽采用 participant/environment/session-disjoint 划分，但测试集只有 3 名参与者和 1 个环境。
- 数据采集、标注体系、任务设计、基线重实现和评价规则均由同一团队完成。结果支持“mmMind 在 mmMind-Bench 上领先”，但对其他数据分布的优势仍需独立验证。
- 标注过程引入了高信息外部模态， caption、QA 和 dialogue 由 RGB-D、3D pose、规则化运动摘要及 VLM 共同起草，之后再人工审核。作者已限制视觉专属属性并检查雷达可观测性，但某个语义是否真的能从雷达中判断”仍带有主观性，也可能让模型间接学习到比雷达本身更精细的监督语义。
- QA 评价仍接近受约束答案匹配，生成答案会被归一化到固定 canonical answer set，并通过预定义同义词映射计算准确率。这便于稳定评价，但不能完整反映开放式回答的正确性、证据忠实度、幻觉率和不确定性表达。
#### 研究启发

- **采用 privileged supervision：** 将 pose、depth、mocap 或高质量视觉信号作为训练期教师，部署时只保留低成本、低侵入传感器。这一路线可迁移到 Wi-Fi、声学、惯性传感和触觉信号。
- **先学习物理结构，再进行语言对齐：** 对稀疏传感器而言，直接依赖语言 loss 往往不足以发现稳定结构；先加入运动学、几何或动力学约束，再连接 LLM，可能更可控、更具样本效率。
- **保留时间索引的一一对应：** 逐帧连续 token 有利于处理“先后、持续、转变、重复”等问题。离散化不是一定不可取，但应推迟量化，或采用能够明确保存细粒度运动差异的分层 codebook。
- **下一步应从 benchmark 内性能转向跨域验证：** 最有价值的实验包括跨数据集冻结迁移、跨厂商/频段测试、device-disjoint 划分、多人交互和不同点云质量下的鲁棒性分析。
- **让语言回答接受物理校验：** 对速度、角度、次数和轨迹等可测量量，可加入专门的物理预测 head、雷达派生 reward、置信度输出与拒答机制，而不是完全依赖自由文本生成。
- **建立感知忠实度与隐私评价：** 后续 benchmark 不应只评答案匹配，还应评估回答是否由雷达证据支持、是否产生不可观测细节、是否正确表达不确定性，以及是否泄露敏感属性。
- **长时理解可采用“感知—记忆—重感知”架构：** 先把短片段变成带时间戳的紧凑记忆，遇到细粒度问题再检索原始雷达片段，这一方式有潜力降低长序列计算成本。
#### 总体评价

这是一篇完成度较高的“方法—数据集—系统”一体化工作。其最可信的结论是：**在 mmMind-Bench 内，训练期 3D 姿态监督能够显著改善稀疏雷达序列的运动学表征，并提升描述、问答、多轮交互和未见动作识别性能**。
与相关工作的关系：

- 相对 mmExpert：从 2D micro-Doppler 转向显式 3D 位置与径向速度点云；
- 相对 RadarLLM：从 VQ 离散 motion code 转向 pose-guided continuous token；
- 相对 mmWave-QA：不先文本化统计特征，而是直接做 radar-to-embedding 对齐；
- 相对 mmCLIP：从行为级对比标签扩展到描述、QA 和多轮交互；
- 相对 PointLLM/3D-LLM：专门处理稀疏、动态、时间连续的雷达点云；
- 继承 LLaVA 类“模态 encoder → projector → LLM”范式与 LoRA 微调。
# References

Duo Zhang, Zhehui Yin, Zhiyun Yao, Haotong Qin, Xusheng Zhang, Hongliu Yang, Jianyu Sun, Junzhe Wang, Zizhou Fan, Michele Magno, & Daqing Zhang. (2026). *Teaching Foundation Models to Read mmWave: Pose-Guided Kinematic Representation for Human Behavior Understanding*. arXiv preprint arXiv:2608.04127. https://doi.org/10.48550/arXiv.2608.04127

#### BibTeX
```bibtex
@misc{zhangTeachingFoundationModels2026,
  title         = {Teaching Foundation Models to Read mmWave: Pose-Guided Kinematic Representation for Human Behavior Understanding},
  author        = {Zhang, Duo and Yin, Zhehui and Yao, Zhiyun and Qin, Haotong and Zhang, Xusheng and Yang, Hongliu and Sun, Jianyu and Wang, Junzhe and Fan, Zizhou and Magno, Michele and Zhang, Daqing},
  year          = {2026},
  eprint        = {2608.04127},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  doi           = {10.48550/arXiv.2608.04127},
  url           = {http://arxiv.org/abs/2608.04127}
}
```
