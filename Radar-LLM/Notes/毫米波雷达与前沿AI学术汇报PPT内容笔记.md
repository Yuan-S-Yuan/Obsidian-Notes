---
title: 毫米波雷达与前沿 AI 学术汇报 PPT 内容笔记
aliases:
  - Radar AI PPT 内容大纲
  - 毫米波感知与基础模型汇报
date: 2026-08-10
type: ppt-content-notes
status: 待制作PPT
sources: 5篇精读论文笔记 + 1篇调研简报
---

# 毫米波雷达与前沿 AI 学术汇报 PPT 内容笔记

> [!info] 使用说明
> - 本笔记是一份 **61 页完整版 PPT 内容底稿**；每个“第 X 页”为一个可直接转换为幻灯片的内容块。
> - 主报告为第 1–49 页；调研项目全景、检索审计、更新日志与素材索引为第 50–61 页。
> - “页面内容”优先放入可见文案；“讲解补充”可放入演讲者备注，用于保留原笔记细节。
> - 所有事实、数据、判断、局限、研究启发、图片和公式均来自本工作区的六份原始笔记；未引入外部材料。

## 资料来源

1. [[Towards Foundational Models for Single-Chip Radar]]
2. [[RadarLLM-Empowering Large Language Models to Understand Human Motion from Millimeter-Wave Point Cloud Sequence]]
3. [[HoloLLM-Multisensory Foundation Model for Language-Grounded Human Sensing and Reasoning]]
4. [[Teaching Foundation Models to Read mmWave- Pose-Guided Kinematic Representation for Human Behavior Understanding]]
5. [[Towards Cognitive Mmwave Agents From Physical Sensing To Cognitive Computing]]
6. [[毫米波与前沿AI技术结合项目论文简报]]

## PPT 总体大纲

| 章节            |    页码 | 科研逻辑任务                                      |
| ------------- | ----: | ------------------------------------------- |
| 一、问题与领域全景     |   1–5 | 从表示、语言对齐与物理推理三个问题引入，建立四条技术路线                |
| 二、原始雷达基础模型    |  6–14 | 用 GRT 回答“应保留什么数据、规模效应是否存在、如何跨任务迁移”          |
| 三、离散雷达语言      | 15–25 | 用 RadarLLM 介绍物理仿真数据、VQ 运动 token 与雷达—文本双向预训练 |
| 四、通用多传感语言接口   | 26–35 | 用 HoloLLM 分析语义锚点、模态专用特征与 UMIP 的分工           |
| 五、连续运动学语言     | 36–43 | 用 mmMind 分析姿态引导的连续 token、时空问答与未见动作          |
| 六、从感知到认知智能体   | 44–48 | 用数据—信息—语义三域连接真实部署、人体信息解耦与长时推理               |
| 七、跨论文综合与研究议程  | 49–54 | 对比表示、监督、评价与泛化边界，收敛到证据忠实度、长时记忆、跨硬件与不确定性      |
| 八、领域全景与可复现性附录 | 55–61 | 保留 28 项代表工作、成熟度、检索/候选审计、更新记录与图片/公式索引        |

---

## 第 1 页｜标题页

### 页面标题

**从原始雷达表示到认知智能体：毫米波感知与前沿 AI 的研究进展**

### 副标题

基于 5 篇精读论文与 1 篇领域调研简报的综合汇报

### 页面信息

- 关键词：原始雷达、基础模型、运动表征、雷达—语言对齐、多模态 LLM、认知智能体
- 资料日期：调研简报更新至 2026-08-10

### 视觉建议

使用“原始 RF 回波 → 结构化物理表征 → 语言语义 → 长时推理”作为封面主视觉线索，不放入过多文字。

---

## 第 2 页｜汇报聚焦的三个问题

### 核心结论

五篇论文分别回答了毫米波感知走向通用智能时的三类基础问题。

### 页面内容

1. **应保留什么表示？**  
   GRT 质疑 CFAR/AoA 等传统处理的信息损失；RadarLLM 与 mmMind 进一步比较离散运动 token 与连续运动学 token。
2. **如何跨越雷达与语言的语义鸿沟？**  
   RadarLLM 把雷达码字并入 T5 词表；HoloLLM 把“文本对齐”与“模态辨识”拆开；mmMind 用 3D 姿态作为训练期监督，再投影到 LLM embedding。
3. **如何从短时识别走向物理推理？**  
   HoloLLM 与 mmMind 将任务拓展到描述、问答和多轮对话；Cognitive mmWave Agents 进一步提出跨时间的生活事件推理。

### 讲解补充

贯穿全程的约束是：雷达数据稀疏、噪声强、时间不规则，并且与语言没有天然对齐关系。

---

## 第 3 页｜资料范围与汇报结构

### 页面内容

| 层次 | 资料 | 在汇报中的作用 |
|---|---|---|
| 领域全景 | 1 篇调研简报，收录 28 个代表项目 | 说明技术路线、开源成熟度与选题空间 |
| 原始表示与基础模型 | GRT | 分析数据表示、规模效应与跨任务迁移 |
| 离散雷达语言 | RadarLLM | 分析仿真数据、VQ token 与双向语言对齐 |
| 多传感语言接口 | HoloLLM | 分析通用语义锚点、专用编码器与 UMIP |
| 连续运动学语言 | mmMind | 分析姿态引导、连续 token 与多轮时空理解 |
| 认知智能体 | Cognitive mmWave Agents | 展望数据域—信息域—语义域的系统路线 |

### 叙事顺序

领域背景 → 原始信号基础模型 → 离散雷达语言 → 通用多传感接口 → 连续运动学语言 → 长时认知智能体 → 横向综合与选题。

---

## 第 4 页｜领域正从单任务小模型走向四条通用路线

### 页面内容

1. **雷达/无线基础模型**：在原始雷达频谱或信道数据上预训练 Transformer，追求跨任务、跨设备迁移；代表为 GRT、LWM。
2. **雷达语言模型与认知代理**：对齐毫米波、人体运动和自然语言，完成动作描述、问答与长时物理事件推理；代表为 HoloLLM、mmExpert、mmMind、RadarLLM、Cognitive mmWave Agents。
3. **生成式雷达感知**：用扩散、流匹配、神经场与形状补全处理稀疏点云补全、跨模态生成、遮挡后重建、成像与新视角合成。
4. **多模态、自监督与无线生成建模**：以相机、LiDAR、MoCap 或 3D 城市模型作为训练期教师；BeamFormer 还把波束管理改写为完整波束谱生成问题。

### 视觉建议

四条横向技术河流，在右侧汇聚到“生成、重建、推理与交互”四类输出。

---

## 第 5 页｜四个工程信号界定了新研究边界

### 页面内容

- **学习入口上移**：从 CFAR 点云上移到原始雷达张量/频谱。
- **监督信号扩展**：从类别标签扩展到语言、3D 姿态、人体网格与场景占据。
- **输出能力扩展**：从“识别”扩展到“生成、重建与推理”。
- **几何表示趋于共享**：相机与雷达开始在神经场或 3D Gaussian 中共享连续几何。

### 讲解补充

开源成熟度仍不均衡：论文中的“code available”可能只是项目页、缺失核心配置的仓库，或尚未开放数据与权重。

---

## 第 6 页｜GRT：为什么雷达基础模型应回到原始表示

### 核心结论

雷达点云的稀疏与低角分辨率，部分来自传感器本身，也部分来自进入模型前的有损处理。

### 页面内容

**背景**

- 毫米波点云稀疏、角分辨率低且含噪声，通常由 CFAR 和到达角估计生成。
- 原始 4D 距离—多普勒—方位—俯仰数据立方体不直观，但包含镜面反射与多普勒等难以用笛卡尔坐标直接解释的特性。
- 实践中仍多用小数据集从头训练单任务模型，尚缺标准化基础模型与大规模原始数据。

**三个瓶颈**

1. 数据瓶颈：原始 4D 雷达数据集太小，难以检验 Transformer 的规模效应。
2. 表示瓶颈：CFAR、AoA 在学习前丢弃弱反射、噪声结构和部分角度信息。
3. 任务碎片化：缺少可迁移的通用雷达表征。

---

## 第 7 页｜I/Q-1M 把雷达数据规模提高到约 100 万帧

### 页面内容

- 同步系统：**TI AWR1843 雷达 + LiDAR + 摄像头 + IMU**。
- 数据集：**I/Q-1M，约 100 万帧、29 小时**。
- 采集模式包括室内手持、室外手持和自行车安装，同时覆盖室内感知/定位与驾驶场景。

| 设置 | 样本数 | 时长 | 平均速度 | 最大 Doppler | 最大距离 |
|---|---:|---:|---:|---:|---:|
| 室内手持 | 310k | 8.9 h | 1.0 m/s | 1.2 m/s | 11.2 m |
| 室外手持 | 372k | 10.7 h | 1.4 m/s | 1.8 m/s | 22.4 m |
| 自行车安装 | 333k | 9.3 h | 5.4 m/s | 8.0 m/s | 22.4 m |

### 讲解补充

- 所有设置固定为 64 个 Doppler bin 与 256 个 range bin。
- 测试集不随机抽帧：室内按建筑划分，室外按连续区域划分，自行车按骑行路线划分，以降低相邻帧泄漏导致的虚高结果。

---

## 第 8 页｜GRT 直接在 4D FFT 立方体上建模

### 页面内容

![[figure-4-p5.png]]

原始 I/Q 数据轴为 slow time、TX、RX、fast time。4D FFT 后：

$$
X\in\mathbb{C}^{256\times64\times8\times2}
$$

四维依次为 range、Doppler、azimuth、elevation。输入用幅度与相位角两个通道表示，并在 range–Doppler 轴上按 $4\times2$ 切块；每个 patch 同时覆盖 $8\times2$ 的角度维，产生：

$$
64\times32=2048\ \text{patch tokens}
$$

![[table-9-p17.png]]

### 讲解补充

真实的仅幅度 4D 立方体与复数输入之间没有显著差异，表明 Doppler FFT “遗留”相位的额外信息很少；但复数输入的计算增量几乎可忽略，因此论文默认使用复数输入。

---

## 第 9 页｜坐标基变换让同一编码器服务不同空间任务

### 页面内容

1. 线性投影 patch，加入正弦位置编码。
2. 编码器处理 2048 个输入 token，并加入一个可学习输出 token。
3. 将输出 token 的编码结果平铺为目标输出形状，加入目标输出轴的 3D 正弦位置编码。
4. Transformer decoder 用这些 query 交叉注意编码器输出。
5. 稠密空间任务使用 decoder；自运动等全局标量任务改用 3 层、每层 512 单元的 MLP 头。

### 关键意义

输入轴 range–Doppler–azimuth–elevation 可以与输出轴 range–azimuth 或 azimuth–elevation 不同；目标分辨率也可通过 query 数量改变。

---

## 第 10 页｜3D 占据作为基础任务，再迁移到几何、语义与运动

### 页面内容

| 任务 | 输出 | 监督信号/损失 | 作用 |
|---|---|---|---|
| 基础任务：3D 占据 | $64\times128\times64$ 极坐标占据格 | LiDAR 占据，带单元权重的二元交叉熵 | 学习 range–azimuth–elevation 的通用空间表征 |
| BEV 占据 | $256\times1024$ range–azimuth | LiDAR | 测试二维空间迁移 |
| 语义分割 | $640\times640$ azimuth–elevation，8 个粗类 | 相机语义标签 | 测试跨模态语义迁移 |
| 自运动 | 相对当前朝向的速度向量 | IMU/位姿真值 | 测试从稠密任务迁移到全局回归 |

### 讲解补充

3D 占据覆盖 range、azimuth 与 elevation 三种输出维度，距离—方位分类或方位—俯仰分割都可视作三维输出的二维切片；迁移时只需替换输出头并修改输出位置查询。

---

## 第 11 页｜原始表示的收益大于把数据缩小 10 倍的影响

### 页面内容

- **AoA 消融**：将 8 个方位 bin 压缩为一个到达角估计值，损失大量信息，测试损失增加 **28.0%**。
- **CFAR 消融**：用 $p=0.05$ 阈值去除微弱/噪声反射并置零，损失增加 **31.5%**。
- **Doppler 消融**：移除 Doppler FFT，把每个 4D 立方体当作 64 个 3D 帧的序列，损失增加 **22.5%**。
- 洗牌 slow-time 轴没有导致进一步显著下降，表明现成 Transformer 难以轻易学会 FFT。
- 低速场景因可用 Doppler 信息更少而表现较差。

### 数据规模定律

训练 5 种模型规模、数据量从 10% 到 100% 的 20 个模型后，观察到性能随数据量呈对数改善：**数据每增加 10 倍，性能约改善 20%**。当前数据规模下，放大模型的收益有限，即使约 4M 参数的最小模型也未显著饱和。

![[figure-6-p7.png]]

---

## 第 12 页｜预训练最高带来约 5 倍数据效率

### 页面内容

![[figure-8-p8.png]]

![[figure-5-p6.png]]

- 以 3D 占据预训练后微调 BEV 占据、语义分割和自运动，最高等效于将数据规模扩大约 **5 倍**。
- 收益在小数据区域最明显；BEV 任务随数据增多，预训练优势逐渐缩小；语义分割的优势更稳定。
- 在 ColoRadar 上微调小型 GRT 约 30 分钟：

| 方法 | ColoRadar BEV Chamfer 几何均值（m，越低越好） |
|---|---:|
| GRT（I/Q-1M 预训练后微调） | **0.98** |
| Diffusion baseline | 1.19 |
| RadarHD | 1.73 |

### 讲解补充

作者外推认为，充分训练当前量级 GRT 可能需要约 **1 亿帧 / 3000 小时**；该结果建立在“数据收益至多呈对数变化”的假设上，应视为数量级估计，而非已实证的最优规模。

---

## 第 13 页｜GRT 能恢复几何与语义，但明显依赖运动线索

### 页面内容

| 任务 | 指标 | GRT-small 全数据测试结果 |
|---|---|---:|
| 3D 占据 | Chamfer | $4.7\pm0.19$ range bins |
| 3D 占据 | Depth MAE | $16\pm0.66$ range bins |
| 语义分割 | mIoU | $0.69\pm0.012$ |
| 语义分割 | Accuracy | $0.79\pm0.0097$ |
| 语义分割 | Top-2 Accuracy | $0.94\pm0.0053$ |
| BEV 占据 | Chamfer | $11\pm0.91$ range bins |
| 自运动 | Speed error | $0.95\pm0.093$ Doppler bins |
| 自运动 | Angle error | $4.2^\circ\pm0.46^\circ$ |

![[figure-17-p21.png]]

### 能力与失败模式

- 草地与路面可能因漫反射/镜面反射差异而被区分，表明模型利用了材质相关的雷达特性。
- 行人可通过步行 micro-Doppler 被识别，表明速度维同时帮助语义与几何恢复。
- 传感器或目标静止时，Doppler 信息塌缩，预测变得更噪、更块状，甚至出现幻觉。

![[figure-16-p20.png]]

---

## 第 14 页｜GRT 的价值主要在数据与实验范式，不在网络结构本身

### 亮点

- 从任务模型转向共享三维空间表征的雷达通用基础模型。
- I/Q-1M 与 RadarML/NRDK 工具链具有基础设施价值，时长约为此前最大数据集的 8 倍。
- 原始 4D 表示的收益量级超过扩大 10 倍经压缩表示的数据。
- 涵盖场景联合训练/泛化、不同调制参数、跨任务迁移、地理边界测试划分、自相关有效样本量与置信区间等完整实验。

### 局限

- 数据只覆盖白天与良好天气，未验证雨雪雾等恶劣环境。
- 只使用 AWR1843，验证的是同一硬件下的配置泛化，而不是跨天线布局、厂商、频段、增益与标定误差的泛化。
- 规模仍远小于视觉基础模型，也不足以覆盖安全关键长尾。
- 依赖 Doppler，对静止目标、先验幻觉、不确定性和端侧部署的评估不足。

### 研究启发

- 扩展芯片、天线、安装姿态、调制、频段、标定、天气、建筑与城市的数据多样性。
- 将硬件参数显式输入模型，学习“给定硬件参数如何解释雷达信号”。
- 从 LiDAR/视觉教师监督走向雷达立方体遮蔽、相邻帧预测、Doppler—空间一致性、多视角几何一致性、跨调制对比学习与缺失模态训练。
- 用多帧 Transformer、自运动补偿累积、显式微多普勒分支、记忆模块与动静分离弥补低速线索不足。
- 对强回波支持、Doppler 支持和场景先验补全的区域分别输出不确定性。
- 探索共享编码器 + 任务查询/文本提示 + 可组合解码器 + Adapter/LoRA 的 Radar Generalist，同时输出占据、语义、速度与不确定性。

---

## 第 15 页｜RadarLLM：将雷达人体感知从固定标签推进到开放词汇描述

### 页面内容

**问题**

- 现有毫米波人体运动分析主要集中于分类或回归，难以生成细粒度运动描述。
- 稀疏、带噪的雷达点云妨碍时空建模；雷达与语言之间存在语义鸿沟。

**三个核心模块**

1. 物理感知仿真：将现有“人体运动—文本”转换为“雷达点云—文本”。
2. Aggregate VQ-VAE：利用人体结构先验、掩码轨迹建模与聚合量化，把连续雷达序列离散化为运动 token。
3. Radar-aware Language Model：扩展 T5 词表，通过雷达 token 预测、雷达到文本、文本到雷达三项预训练对齐。

### 数据与模型设置

| 项目 | 设置 |
|---|---|
| 虚拟数据 | HumanML3D / AMASS，13,308 条 SMPL-X 动作—文本序列 |
| 真实测试 | 125 种动作 × 3，共 375 序列；6–9 s |
| 雷达 | TI AWR1843BOOST + DCA1000EVM，77–80.9 GHz，3 Tx/4 Rx，10 FPS；每帧 128 chirps，每 chirp 256 samples |
| 点云 | 每帧按强度选 128 点 |
| 语言骨干 | FLAN-T5-small，6 层 encoder / 6 层 decoder，embedding 512，FFN 2048 |
| 码本 | 512 个 code，每个 512 维 |

### 讲解补充

雷达最大距离约 11 m，距离分辨率约 4.3 cm，最大速度约 4.5 m/s，速度分辨率约 7.1 cm/s；一张 RTX 3090，batch size 16。

---

## 第 16 页｜RadarLLM 的任务定义与总体链路

### 页面内容

给定雷达点云序列：

$$
\mathbf P_{1:T}=[p_1,\ldots,p_T],
\qquad
p_t\in\mathbb R^{N_t\times 4}
$$

每个点由人体反射的时空坐标 $(x,y,z,t)$ 表示，模型生成文本：

$$
\mathbf Y=[y_1,\ldots,y_L],
\qquad
y_l\in\mathcal V_{\mathrm{text}}.
$$

仿真数据对与离散雷达 token：

$$
\left\{\left(\mathbf P^{\mathrm{syn}}_{1:T},\mathbf Y\right)\right\},
\qquad
\mathbf z_{1:L}=\{\mathbf z_i\}_{i=1}^{L},
\quad z_i\in\{1,\ldots,K\},
\quad L=\frac{T}{r}.
$$

![[figure-3-p4.png]]

$$
\mathbf M_{1:T}
\xrightarrow{\text{射线追踪}}
\mathbf P^{\mathrm{syn}}_{1:T}
\xrightarrow{\text{Aggregate VQ-VAE}}
\mathbf z_{1:L}
\xrightarrow{\text{Radar-aware Language Model}}
\mathbf Y.
$$

---

## 第 17 页｜物理感知仿真用完整信号链扩充雷达—文本数据

### 页面内容

![[Radar-LLM/Assets/RadarLLM/figure-2-p3.png]]

从 HumanML3D/AMASS 的 13,308 条带文本 SMPL-X 动作序列出发，经射频与物理光学积分模拟人体反射，再生成雷达点云。接收 IF 信号：

$$
R_{\mathrm{IF}}(t)=
\sum_{i=0}^{N}
A\exp\left(
j\frac{2\pi d}{c}
\left(\frac{B}{T}t+f_c\right)
\right).
$$

为缩小 sim-to-real 差距，加入按实测 SNR 标定的复高斯噪声：

$$
R'_{\mathrm{IF}}(t)=R_{\mathrm{IF}}(t)
+\sqrt{\frac{P_{\mathrm{signal}}}{10^{\mathrm{SNR}/10}}}\,\epsilon(t).
$$

然后执行 Range-FFT、Doppler-FFT、静态杂波消除，并按 Doppler 强度选取每帧 128 点：

$$
\mathcal P=
\operatorname*{arg\,topk}_{128,\,(r,v)}
\left(|\bar{\mathbf D}|\right).
$$

### 讲解补充

固定点数便于批处理与稳定输入，但可能丢弃弱反射身体部位，并使模型学到“强度排序后的固定密度”预处理先验。

---

## 第 18 页｜模板锚点为跨帧身体区域建立稳定对应

### 页面内容

![[figure-4-p4.png]]

$$
\mathbf P_{1:T}
\xrightarrow{\text{模板先验分组}}
\mathbf F_{\mathrm{group}}
\xrightarrow{\text{掩码上下文聚合}}
\mathbf F_{\mathrm{all}}
\xrightarrow{\text{向量量化}}
\mathbf z_{1:L}.
$$

在包围盒模板内的确定性 $N_x\times N_y\times N_z$ 网格上初始化 $N_g$ 个锚点。第 $g$ 个锚点 $\mathbf a_g$ 在第 $t$ 帧的邻域：

$$
\mathcal N_t(\mathbf a_g)
=
\left\{
\mathbf p\in p_t:
\|\mathbf p-\mathbf a_g\|_2\leq \rho
\right\}.
$$

P4Conv 编码器聚合局部空间与时间变化：

$$
\mathbf F_{\mathrm{group}}
=E_\phi(\mathbf P_{1:T})
\in
\mathbb R^{L\times N_g\times C}.
$$

### 讲解补充

模板锚点缓解了相邻帧点数、点位变化导致的“同一索引不对应同一身体区域”问题。

---

## 第 19 页｜掩码恢复学习身体部位依赖，聚合量化生成离散运动 token

### 页面内容

训练时随机遮蔽约 50% 的锚点轨迹：

$$
\mathbf F_{\mathrm{vis}}
\in\mathbb R^{L\times N_g^{\mathrm{vis}}\times C}.
$$

Transformer decoder 从可见身体区域恢复遮蔽区域：

$$
\mathbf F_{\mathrm{msk}}=D_\psi(\mathbf F_{\mathrm{vis}}),
\qquad
\mathbf F_{\mathrm{all}}=[\mathbf F_{\mathrm{vis}},\mathbf F_{\mathrm{msk}}].
$$

可训练码本为：

$$
\mathcal Z
=\{\mathbf z_k\}_{k=1}^{K}
\in \mathbb R^{512\times512}.
$$

对聚合时序特征选择最近码字：

$$
\mathbf z_t=
\arg\min_{\mathbf z_k\in\mathcal Z}
\left\|\mathbf F_{\mathrm{all}}^t-\mathbf z_k\right\|_2,
\qquad t=1,\ldots,L.
$$

### 核心含义

掩码轨迹恢复强化身体部位与时间依赖；离散码本过滤噪声，并为语言模型提供类似文本 token 的稳定接口。

---

## 第 20 页｜VQ-VAE 同时优化点云恢复、运动语义和码本承诺

### 页面内容

$$
\mathcal L_{\mathrm{VQ}}
=
\mathcal L_{\mathrm{rec}}
+\mathcal L_{\mathrm{emb}}
+\mathcal L_{\mathrm{commit}}.
$$

**点云恢复：单向 Chamfer 型距离**

$$
\mathcal L_{\mathrm{rec}}
=
\frac{1}{|\mathbf P_{\mathrm{msk}}|}
\sum_{\mathbf x\in\mathbf P_{\mathrm{msk}}}
\min_{\mathbf y\in\mathbf P_{\mathrm{rmsk}}}
\|\mathbf x-\mathbf y\|_2^2.
$$

**人体运动语义锚定**

$$
\mathbf F_{\mathrm{mot}}=E_{\mathrm{mot}}(\mathbf M_{1:T}),
\qquad
\mathcal L_{\mathrm{emb}}
=
\left\|\mathbf F_{\mathrm{all}}-\mathbf F_{\mathrm{mot}}\right\|_2^2.
$$

**码本与编码特征双向靠拢**

$$
\mathcal L_{\mathrm{commit}}
=
\left\|\operatorname{sg}[\mathbf F_{\mathrm{all}}]-\mathbf z\right\|_2^2
+
\left\|\mathbf F_{\mathrm{all}}-\operatorname{sg}[\mathbf z]\right\|_2^2.
$$

### 讲解补充

第一项冻结 encoder 特征，使码字靠近真实特征分布；第二项冻结 codebook，使编码特征靠近选中码字。

---

## 第 21 页｜Radar-aware LM 把雷达 token 当作一种新的“外语词元”

### 页面内容

雷达码字映射为整数索引：

$$
\mathbf s_{1:L}=[s_1,\ldots,s_L],
\qquad s_t\in\{1,\ldots,K\}.
$$

统一词表包含 32,768 个 WordPiece、$K$ 个雷达 token 和边界 token：

$$
\mathcal V=\mathcal V_{\mathrm{text}}\cup\mathcal V_{\mathrm{radar}},
$$

$$
[
\langle\mathrm{som}\rangle,
s_1,s_2,\ldots,s_L,
\langle\mathrm{eom}\rangle
].
$$

指令与雷达联合输入：

$$
\mathbf w_{1:L_t}=[w_1,\ldots,w_{L_t}],
$$

\[
\mathbf X=[w_1,\ldots,w_{L_t},s_1,\ldots,s_L].
\]

$$
\mathbf X=
[
\mathbf w_{1:L_t},
\langle\mathrm{som}\rangle,
\mathbf s_{1:L},
\langle\mathrm{eom}\rangle
].
$$

共享 embedding 与条件生成：

$$
\mathbf h_i=\mathbf E[x_i]\in\mathbb R^{512},
\qquad
p(\mathbf Y\mid\mathbf X)
=
\prod_{t=1}^{L}
p(y_t\mid\mathbf X,\mathbf y_{<t}).
$$

### 核心意义

T5 不直接理解点坐标，而是像处理一种新语言一样，学习雷达 token 的组合规律和它们与文本之间的翻译关系。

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

---

## 第 22 页｜三项预训练联合学习模态内结构与双向语义约束

### 页面内容

**Radar Prediction：掩码约 15% 雷达 token**

$$
\mathcal L_{\mathrm{pred}}
=
-\sum_{i\in\mathcal M}
\log p(s_i\mid s_{\mathcal M}).
$$

**Radar-to-Text**

$$
\mathcal L_{\mathrm{r2t}}
=
-\sum_{t=1}^{L}
\log p\!\left(w_t\mid\mathbf z_{1:L},\mathbf w_{<t}\right).
$$

**Text-to-Radar**

$$
\mathcal L_{\mathrm{t2r}}
=
-\sum_{t=1}^{L}
\log p\!\left(z_t\mid\mathbf w_{1:L_y},\mathbf z_{<t}\right).
$$

**总预训练目标**

$$
\mathcal L_{\mathrm{pretrain}}
=
\lambda_1\mathcal L_{\mathrm{pred}}
+\lambda_2\mathcal L_{\mathrm{r2t}}
+\lambda_3\mathcal L_{\mathrm{t2r}}.
$$

**指令微调**

$$
\mathbf X_{\mathrm{tune}}=
[
\mathbf w_{1:L_t},
\langle\mathrm{som}\rangle,
\mathbf s_{1:L},
\langle\mathrm{eom}\rangle
],
$$

$$
\mathcal L_{\mathrm{tune}}
=
-\sum_{t=1}^{L}
\log p\left(y_t\mid\mathbf X_{\mathrm{tune}},\mathbf y_{<t}\right).
$$

### 训练配置

Tokenizer：AdamW，$3.5\times10^{-4}$，100 epochs；LM 预训练：$2\times10^{-4}$，300 epochs；指令微调：$2\times10^{-4}$，100 epochs。

---

## 第 23 页｜RadarLLM 在虚拟域明显领先，真实域并未全指标占优

### 虚拟测试集

由于没有既有端到端 radar-to-text 基线，比较对象采用级联路线：雷达重训 mmMesh 恢复 SMPL-X，再渲染为视频或转为骨架，输入 MotionGPT、AvatarGPT、Video-LLaMA2、VideoChatGPT、Video-LLaVA 或 VTimeLLM。评估使用 ROUGE、BLEU、METEOR、CIDEr、BERTScore 与 SimCSE；前四类偏重 n-gram/词面重合，后两类偏重嵌入语义相似度。

| 方法 | ROUGE-L | BLEU-1 | BLEU-4 | METEOR | CIDEr | BERTScore | SimCSE |
|---|---:|---:|---:|---:|---:|---:|---:|
| AvatarGPT | 30.0 | 36.3 | 5.0 | 28.3 | 6.8 | 82.4 | 88.7 |
| Video-LLaMA2 | 26.7 | 35.2 | 3.6 | 30.4 | 4.2 | 81.0 | 88.4 |
| **RadarLLM** | **36.0** | **48.0** | **11.4** | **33.7** | **8.3** | **83.3** | **89.6** |

相对 AvatarGPT，RadarLLM 的 ROUGE-L 提升约 20%，CIDEr 提升约 22.1%，BLEU-4 提升 128%。端到端地保留雷达时空信息，比“点云 → SMPL-X → 视频/骨架 → 通用模型”级联路线更能维持动作细节。

### 真实测试集

| 方法 | ROUGE-L | BLEU-1 | BLEU-4 | METEOR | CIDEr | BERTScore | SimCSE |
|---|---:|---:|---:|---:|---:|---:|---:|
| AvatarGPT | 28.8 | 38.1 | 4.2 | 25.6 | 5.6 | 81.4 | 88.1 |
| Video-LLaMA2 | 28.8 | 38.3 | 4.3 | **28.6** | **7.0** | 80.1 | 88.0 |
| **RadarLLM** | **28.8** | **44.2** | **5.0** | 25.7 | 4.0 | **81.4** | **88.1** |

真实域上 BLEU-1/4 最好，ROUGE-L、BERTScore、SimCSE 与最佳基线持平，但 METEOR 与 CIDEr 不占优。更准确的表述是：**词汇匹配与整体语义较强，但未全面支配所有生成指标。**

---

## 第 24 页｜消融证明三个 tokenizer 设计都有贡献，但指标间也存在张力

### 页面内容

| 设置 | ROUGE-1 | BLEU-4 | CIDEr | 主要影响 |
|---|---:|---:|---:|---|
| 无模板锚点，改用 FPS | 27.9 | 3.8 | 3.2 | ROUGE-1 相对下降 27.3%，一致空间—语义对应很重要 |
| 训练时不做掩码恢复 | 35.0 | 8.7 | 11.3 | BLEU-4 相对下降 23.7%，轨迹补全有助于依赖建模 |
| 无运动 embedding loss | 28.6 | 4.2 | 3.8 | CIDEr 相对下降 54.2%，跨模态对齐关键 |
| **完整 RadarLLM** | **38.4** | **11.4** | 8.3 | 三个设计共同形成稳定语义 token |

需注意：“无掩码”的 CIDEr=11.3，反而高于完整模型的 8.3；作者只强调 BLEU-4 下降，说明不同文本指标对生成质量的排序并不完全一致。

### 三任务预训练

| 预训练任务 | ROUGE-L | BLEU-1 | METEOR | BERTScore |
|---|---:|---:|---:|---:|
| R→T | 33.0 | 42.8 | 31.2 | 82.5 |
| R→T + T→R | 33.0 | 43.1 | 31.2 | 82.5 |
| R→T + Radar Prediction | 33.9 | 43.2 | 32.4 | 82.9 |
| **三任务联合** | **36.0** | **48.0** | **33.7** | **83.3** |

单独加入 T→R 增益很小，掩码雷达 token 预测更有效；三项联合时增益明显，表明生成质量来自“模态内结构学习 + 双向语义约束”的协同。

---

## 第 25 页｜RadarLLM 的鲁棒性应解释为“语义退化较慢”

### 页面内容

在 MMBody 的雨、烟、低照度和遮挡子集上：

- ROUGE-L：28.8 → 24.7，下降 **14.2%**。
- SimCSE：88.1 → 86.9，下降 **1.4%**。
- BLEU-1：44.2 → 23.5，下降 **46.8%**。
- METEOR：25.7 → 20.0，下降 **22.2%**。

**解读**：恶劣环境下模型可能仍能保住动作大意，但更易丢失精确动作词、方向和身体部位描述。这支持“整体语义表征较稳定”，不支持“几乎不受环境影响”。

### 亮点

- 用完整毫米波信号合成链缓解雷达—文本数据稀缺，而非简单从 SMPL-X 随机采样。
- Aggregate VQ-VAE 建立离散雷达语言接口。
- 模板锚点与掩码轨迹恢复缓解稀疏性，强化身体结构与时间依赖。

### 局限与研究启发

- 真实正常场景只有 375 条序列；跨人员、房间、距离、多人和长期稳定性不足。
- 仿真针对 AWR1843BOOST 标定，跨天线阵列、角分辨率、点密度与厂商处理链泛化未验证。
- 主模型为约 60M 参数的 T5-Small，与主流大模型有明显容量差异。
- 缺少 codebook utilization、perplexity、空闲码字、码字语义、$K$ 与时间下采样率 $r$、掩码比例、codebook collapse 等诊断。
- 应比较同一 tokenizer 连接 T5-small、更大 T5 与现代轻量 LLM；比较 VQ token 与连续投影器的性能、延迟、鲁棒性和扩展性。
- 探索原始雷达数据、人—物交互、环境背景、跨设备泛化及与 VLM 结合。

---

## 第 26 页｜HoloLLM：稀缺异构传感模态如何接入语言模型

### 页面内容

**背景与问题**

- 具身/家庭代理需要从 LiDAR、红外、毫米波、WiFi-CSI 等感官输入理解人体行为，并用自然语言交流。
- 视觉—语言模型依赖视觉，在遮挡、低照度或隐私限制场景受限。
- 非视觉传感器缺大规模“模态—文本”配对数据，不同模态数据结构又高度异构。

**核心思路：将“文本对齐”与“模态辨识”拆开**

- CLIP ViT-L 为各种模态提供粗粒度、初步对齐文本的语义锚点。
- 模态专用编码器提取细粒度、高判别性的物理特征。
- UMIP 通过由粗到细的交叉注意力，将专用特征逐层注入 CLIP Query。
- 最终 token 输入 LLaMA2-7B，完成 HAR、选项式 Action QA 和 Action Caption。

---

## 第 27 页｜HoloLLM 用双路特征和 UMIP 搭建通用多传感语言接口

### 页面内容

![[figure-2-p4.png]]

- 上方路径：模态 tokenizer → CLIP → 预对齐初始表示。
- 下方路径：模态专用编码器 → 细粒度特征。
- UMIP：CLIP 表示作为 Query，专用特征作为 Key/Value，用多层 coarse-to-fine cross-attention 增强 Query。
- 最终 token 投影到 LLaMA2-7B 的文本空间，与用户指令共同输入。

自回归生成：

$$
p(\mathbf A)
=
\prod_{i=1}^{S}
p\left(
a_i
\mid
\mathbf Z^{m},
\mathbf Z^{text},
\mathbf A_{<i}
\right).
$$

---

## 第 28 页｜通用语义锚点和模态专用特征分别承担不同职责

### 页面内容

**CLIP 预对齐特征**

$$
\mathbf Y_{CLIP}^{m}
=
E_{CLIP}(\mathbf X^{m})
\in
\mathbb R^{n_m\times d_m}.
\tag{1}
$$

**模态专用特征**

$$
\mathbf Y_T^{m}
=
\operatorname{MLP}^{m}
\left(E_T^{m}(\mathbf X^{m})\right)
\in
\mathbb R^{h_m\times w_m\times d_m}.
\tag{2}
$$

| 模态 | 专用编码器 |
|---|---|
| Video、Depth、Infrared | ResNet-18 |
| LiDAR、mmWave | PointNet |
| RFID | 1D Temporal ResNet-18 |
| WiFi-CSI | MetaFi |

### 讲解补充

图像适合二维卷积，点云适合集合式点特征，RFID/WiFi 需要时间或射频特征建模。CLIP 对非视觉物理信号的“预对齐”并非天然成立，它依赖输入转换方式与后续微调。

---

## 第 29 页｜UMIP 用“粗粒度语义查询”选择细粒度物理特征

### 页面内容

CLIP 表示先压缩成固定数量的 Query：

$$
\mathbf Q^{m}
=
\operatorname{AvgPool}(\mathbf Y_{CLIP}^{m})
\in
\mathbb R^{n'_m\times d_m},
\qquad n'_m<n_m.
\tag{3}
$$

第 $l$ 个 UMIP block：

$$
\begin{aligned}
\mathbf Q_{(l)}^{m}
&=\operatorname{SelfAtt}(\mathbf Q_{(l-1)}^{m}),\\
\mathbf Q_{(l)}^{m}
&=\operatorname{CrossAtt}(\mathbf Q_{(l)}^{m},\mathbf K^{m},\mathbf V^{m}),\\
\mathbf Q_{(l)}^{m}
&=\operatorname{FFN}(\mathbf Q_{(l)}^{m}),
\qquad l=1,\ldots,L.
\end{aligned}
\tag{4}
$$

最终输出：

$$
\mathbf Z^{m}
=
\operatorname{MLP}(\mathbf Q_{(L)}^{m}).
$$

### 设计细节

- $L=8$ 个 UMIP block。
- 最后的 MLP 把 CLIP 的 1024 维表示映射到 LLaMA2-7B 的 4096 维文本空间。
- Query 数：Video/Depth/mmWave/Infrared 为 64；LiDAR 与 XRF55-WiFi 为 256；RFID 与 MM-Fi-WiFi 为 16。

---

## 第 30 页｜HoloLLM 两阶段训练先学“看清”，再学“说清”

### 阶段一：预训练专用编码器

$$
\mathcal L_1
=
CE\left(
\operatorname{Classifier}
\left(E_T^m(\mathbf X_i^m)\right),
c_i
\right).
\tag{5}
$$

使专用编码器显式学习 action-discriminative feature。

### 阶段二：训练语言接口

冻结专用编码器，训练模态 tokenizer 与 UMIP：

$$
\mathcal L_2
=
\mathcal L_{HAR}
+\mathcal L_{next-token}.
\tag{6}
$$

### 主要训练配置

- AdamW，$\beta_1=0.9$，$\beta_2=0.95$，weight decay=0.1。
- 阶段一：单张 A100，120 epochs。
- 阶段二：2 张 A100，5 epochs；MM-Fi/XRF55 有效 batch size 为 64/48；最大学习率 $2\times10^{-5}$。

---

## 第 31 页｜HoloLLM 的语言监督由人工与视觉语言模型共同构建

### 页面内容

![[figure-4-p6.png]]

**Action QA**

- 人工先写 5 个种子问题；GPT-4o 改写为 15 个问题。
- 每个样本随机选一个问题，将全部动作类别作为 Action List，真实 action label 作为答案。
- 因此该任务更接近“自然语言包装的多选动作分类”，不等同于开放式问答或复杂因果推理。

**Action Caption**

- 从 MM-Fi/XRF55 分别均匀选 108/110 个样本，人工撰写 caption，由 GPT-4o 改写为多个版本。
- 使用同类别人工样本作为 in-context example，LLaVA-Video 从视频为剩余样本生成 caption。
- 同一同步样本的 caption 共享给所有传感模态。这降低标注成本，但文字监督来自 RGB 视频，而非各传感器的原生可观测信息。

---

## 第 32 页｜HoloLLM 在环境迁移中仍领先，但绝对表现明显下降

### 任务与划分

- HAR：预测动作类别。
- Action QA：从给定动作列表选择答案。
- Action Caption：生成动作描述。
- Random：所有样本 3:1 划分；CrossSub：训练/测试受试者不重叠；CrossEnv：训练/测试环境不重叠。

### 五种模态平均结果

| 数据集 / 设置 | HoloLLM QA | 最强基线 QA | HoloLLM Caption | 最强基线 Caption |
|---|---:|---:|---:|---:|
| MM-Fi Random | **86.5** | 46.2 | **28.4** | 19.9 |
| MM-Fi CrossSub | **71.9** | 36.0 | **26.4** | 19.9 |
| MM-Fi CrossEnv | **56.4** | 16.7 | **22.6** | 17.3 |
| XRF55 Random | **63.5** | 35.8 | **26.6** | 16.3 |
| XRF55 CrossSub | **26.3** | 10.7 | **18.7** | 15.2 |
| XRF55 CrossEnv | **12.4** | 6.4 | **15.2** | 13.8 |

![[figure-5-p7.png]]

### 解读

HoloLLM 在绝大多数模态与设置上优于 TokenPacker、Honeybee、OneLLM 和 ImageBind。QA 提升通常大于 Caption，表明 UMIP 更擅长对齐动作判别特征与语言类别；CrossEnv 是下降最明显的设置。

---

## 第 33 页｜专用编码器贡献主要增益，UMIP 主要改善语言对齐

### CrossEnv 消融

| 数据集 | 模型 | HAR | QA | Caption |
|---|---|---:|---:|---:|
| MM-Fi | Baseline | 10.3 | 6.2 | 15.9 |
| MM-Fi | + Tailored Encoder | 58.5 | 46.6 | 21.9 |
| MM-Fi | + UMIP + Tailored Encoder | **59.5** | **56.4** | **22.6** |
| XRF55 | Baseline | 6.5 | 3.5 | 12.3 |
| XRF55 | + Tailored Encoder | 14.4 | 11.8 | 14.9 |
| XRF55 | + UMIP + Tailored Encoder | **15.0** | **12.4** | **15.2** |

### 解读

- 最大幅度提升来自模态专用编码器：先解决“特征是否看得清”。
- UMIP 的额外增益较小，但对 Action QA 更明显：主要解决“能否以语言模型可理解的形式表达”。
- ImageBind 为深度/红外使用专用编码器，并使用更强的 CLIP ViT-H，其思路与指标是对 HoloLLM 最接近的基线。

---

## 第 34 页｜表征可视化支持 UMIP 的作用，但只能视为定性证据

### 页面内容

![[figure-6-p9.png]]

- 对 5 个随机动作类别，HoloLLM 的多模态 token 按动作类别聚类，支持专用编码器捕捉模态判别特征的作用。
- 在毫米波、WiFi 与 2 个动作类别的文本描述对比中，HoloLLM 比“专用编码器 + Q-former”更接近真实文本 token，定性支持 UMIP 的对齐作用。

### 证据边界

- t-SNE 会扭曲高维全局距离，二维图中的接近不等同于原空间严格对齐。
- 只展示 5 个动作类别，跨模态—文本图只展示 2 类。
- Figure 6 不能单独证明 UMIP 学到了普适的语言对齐空间。

---

## 第 35 页｜HoloLLM 更像有前景的多传感语言接口，而非已完成的通用感知基础模型

### 可信贡献

- 将稀缺射频/空间传感模态模块化地接入 LLM。
- 高层语义空间统一，底层保留不同物理模态的 inductive bias。
- 新模态的改动主要限于 tokenizer、专用 encoder 与 projector，减少基座 LLM 重训。
- CrossSub/CrossEnv 与消融实验分别揭示环境敏感性和两个模块的分工。

### 局限

- QA 更接近多选分类；Caption 是 RGB/VLM 衍生监督，可能传递视觉模型的偏差、遗漏与幻觉。
- 主要性能跃升来自强监督专用编码器；UMIP 在部分模态上也有指标下降。
- XRF55 CrossEnv QA 只有 12.4；RFID/WiFi 在多个设置下仍处低准确率区间。
- 主实验为逐模态评估，简单拼接多模态 token 可出现下降，真正的联合推理未解决。

### 研究启发

- 优化毫米波专用编码器与 UMIP，并更聚焦原始/底层雷达数据。
- 建立 sensor-native caption，描述雷达或 WiFi 能看到而 RGB 看不到的信息。
- 用 learned gating、Mixture-of-Experts 或 token routing 做动态融合；检验 UMIP 在更强新一代 LLM/MLLM 上是否仍有增益。

---

## 第 36 页｜mmMind：雷达—语言对齐的核心是先学到稳定的运动学表征

### 页面内容

**三类现有瓶颈**

- 微多普勒图擅长速度模式，但难显式保存 3D 身体结构。
- 早期量化可能在语言对齐前形成信息瓶颈。
- 合成数据难覆盖真实多径、杂波、稀疏反射和硬件噪声。

**根本问题**

稀疏雷达序列如何转化为具有运动学依据的表示，并与大语言模型对齐以支持行为理解？

**方法与数据**

- 用同步 3D 姿态序列作为仅训练期可见的结构监督，将时空雷达编码器的潜空间塑造为运动学结构。
- 移除 pose head 后，仅从雷达产生连续、逐帧运动学 token，再投影到 Qwen3-8B。
- mmMind-Bench：60/77 GHz 双设备，23 名参与者、17.9 小时、7 个室内环境、27 种日常/运动行为，提供细粒度语言标注、同步 3D 姿态、时空问答和多轮对话。

---

## 第 37 页｜mmMind 把不规则点云序列映射为逐帧连续 token

### 页面内容

雷达输入序列：

$$
\mathcal X=\{\mathbf X_1,\mathbf X_2,\ldots,\mathbf X_T\},
\qquad
\mathbf X_t\in\mathbb R^{N_t\times4},
\tag{1}
$$

其中每个点为 $(x,y,z,v)$。训练期 3D 姿态：

$$
\mathcal S=\{\mathbf S_1,\mathbf S_2,\ldots,\mathbf S_T\},
\qquad
\mathbf S_t\in\mathbb R^{J\times3},
\quad J=17.
\tag{2}
$$

给定雷达序列 $\mathcal X$ 和文本查询 $\mathbf q$，生成回答 $\mathbf a$：

$$
p(\mathbf a\mid\mathcal X,\mathbf q).
\tag{3}
$$

![[figure-3-p5.png]]

### 三阶段训练

1. Stage I：同步姿态塑造雷达潜空间，得到连续运动学 token。
2. Stage II：冻结雷达编码器与 LLM，只训练跨模态投影器。
3. Stage III：冻结雷达编码器，训练 projector 与 LLM 的 LoRA，使用 caption、单轮 QA 和多轮对话指令微调。

---

## 第 38 页｜Stage I 用空间—时间 Transformer 保留身体构型与动作顺序

### 页面内容

单帧空间编码与 learnable-query pooling：

$$
\mathbf h_t=
\operatorname{Pool}\!\left(
E_{\mathrm{spa}}(\widetilde{\mathbf X}_t,\mathbf m_t)
\right).
\tag{4}
$$

Temporal Transformer 使用 RoPE 跨帧建模：

$$
\mathbf Y
=
E_{\mathrm{tmp}}(\mathbf h_1,\ldots,\mathbf h_T)
=
\{\mathbf y_1,\ldots,\mathbf y_T\}.
\tag{5}
$$

具体使用 3 层 Spatial Transformer 和 8 层 Temporal Transformer，得到：

$$
\mathbf Y=E_{\mathrm{radar}}(\mathbf X)
\in\mathbb R^{75\times256}.
\tag{16}
$$

训练期 pose head 恢复 17 个关节：

$$
\widehat{\mathbf S}_t=D_{\mathrm{pose}}(\mathbf y_t).
\tag{6}
$$

### 核心含义

$\mathbf y_t$ 与原始时间帧一一对应，模型保留动作顺序，而不是把整段序列压缩成单个类别向量。

---

## 第 39 页｜运动学损失同时约束身体构型、全局位移与局部关节动态

### 页面内容

$$
\mathcal L_{\mathrm{kin}}
=
\lambda_p\mathcal L_p
+\lambda_r\mathcal L_r
+\lambda_l\mathcal L_l
+\lambda_b\mathcal L_b.
\tag{7}
$$

实际权重：

$$
\mathcal L_{\mathrm{kin}}
=
\mathcal L_p
+5\mathcal L_r
+10\mathcal L_l
+2\mathcal L_b.
\tag{17}
$$

| 损失项 | 约束对象 | 直观作用 |
|---|---|---|
| $\mathcal L_p$ | 关节绝对位置 | 保存每帧身体构型 |
| $\mathcal L_r$ | 全局根节点运动 | 保存整个人体的全局移动 |
| $\mathcal L_l$ | 局部关节活动 | 保存手脚等局部关节动态 |
| $\mathcal L_b$ | 骨架比例 | 约束骨架比例与结构一致性 |

### 讲解补充

姿态头只在预训练期存在；部署推理时不需要 RGB-D 相机或姿态估计器。

---

## 第 40 页｜Stage II–III 先建立雷达—文本对齐，再优化描述与多轮问答

### Stage II：Continuous Radar-Language Alignment

两个线性层、归一化层与 GELU 组成轻量 projector，将 256 维 token 映射到 Qwen3-8B 的 4096 维 embedding：

$$
\mathbf z_t=g_\phi(\mathbf y_t),
\qquad
\mathbf R=P(\mathbf Y)\in\mathbb R^{75\times4096}.
\tag{8,18}
$$

冻结 radar encoder 与 LLM，只训练 projector，使用行为 caption 自回归损失：

$$
\mathcal L_{\mathrm{align}}
=
-\sum_{\ell=1}^{L}
\log p(c_\ell\mid\mathbf Z,\mathbf q,c_{<\ell}).
\tag{9}
$$

### Stage III：Multitask Instruction Tuning

任务包含行为描述、时空问答和多轮对话；推理型问答附加身体状态转换、轨迹与时间变化等运动学依据。

$$
\mathcal L_{\mathrm{SFT}}
=
-\sum_{\ell=1}^{L}
m_\ell
\log p(s_\ell\mid\mathbf Z,s_{<\ell}).
\tag{10}
$$

只对助手回复 token 计入损失；系统指令、用户消息、雷达前缀 token 与 padding 被掩蔽。该阶段冻结雷达编码器，优化 projector 与 LLM LoRA。

---

## 第 41 页｜姿态引导、时间建模与连续表示是 mmMind 增益的三个核心

### 页面内容

![[table-2-p7.png]]

| 设置 | BERTScore | 单轮 QA | 多轮 QA | 未见动作 |
|---|---:|---:|---:|---:|
| 完整 mmMind | **86.8** | **89.2** | **84.7** | **91.2** |
| 移除 pose pretraining | 69.8 | 68.6 | 63.9 | 69.4 |
| 降低幅度 | -17.0 | -20.6 | -20.8 | -21.8 |

- 只依靠语言监督不足以将稀疏毫米波观测组织为有效行为表征。
- 移除 temporal encoder 后，多轮 QA 84.7 → 73.8，未见动作 91.2 → 73.1。
- 连续 token 换成 VQ token 后，四项指标下降 9.3–11.2 点，表明当前 VQ 实现丢失了部分细粒度运动信息。

![[table-1-p6.png]]

### 解读

连续运动学 token 支持身体结构与运动演化的语言描述；时空问答/多轮对话支持对观测运动的直接提问和上下文追问；未见动作结果支持对训练中未出现行为的迁移。

---

## 第 42 页｜mmMind 在自建基准上完成度高，但精确物理量与开放世界证据仍不足

### 研究亮点

- 将雷达 tokenization 重新定义为运动学表征学习，不把整段序列压缩为动作标签或离散 code。
- Spatial Transformer 处理帧内人体反射结构，Temporal Transformer 处理跨帧连续性；每帧一个连续 token，更利于保留细微肢体变化、动作顺序与状态转移。
- 三阶段训练将物理结构学习与语言推理解耦；消融实验支持增益来自姿态监督、雷达侧时间建模与连续表示，而不只是 LLM。

### 局限

- 速度、转向角和重复次数等精确物理量仍不可靠，稀疏反射或动作周期不完整时尤甚。
- 多人场景依赖外部聚类与跟踪，人员靠近/交互时的身份分离错误会向下游传递。
- 主模型以 5 秒 clip 为单元；附录的文字记忆 + 雷达重感知长时代理没有系统定量实验。
- participant/environment/session-disjoint 划分中，测试集只含 3 人与 1 个环境。
- 数据采集、标注、任务、基线重实现与评价规则均由同一团队完成，跨数据分布优势需独立验证。
- Caption/QA/dialogue 由 RGB-D、3D pose、规则运动摘要与 VLM 起草再人工审核，雷达可观测性判定带主观性。
- QA 归一化到固定 canonical answer set 并用同义词映射，不能完整反映开放回答正确性、证据忠实度、幻觉与不确定性。

---

## 第 43 页｜mmMind 将连续运动学 token 推到了雷达—语言路线的核心位置

### 与相关工作的关系

- 相对 mmExpert：从 2D micro-Doppler 转向显式 3D 位置 + 径向速度点云。
- 相对 RadarLLM：从 VQ 离散 motion code 转向 pose-guided continuous token。
- 相对 mmWave-QA：不先把统计特征文本化，而直接做 radar-to-embedding 对齐。
- 相对 mmCLIP：从行为级对比标签扩展到描述、QA 与多轮交互。
- 相对 PointLLM/3D-LLM：专门处理稀疏、动态、时间连续的雷达点云。
- 继承 LLaVA 类“模态 encoder → projector → LLM”和 LoRA 微调范式。

### 研究启发

- 将 pose、depth、MoCap 或视觉作为训练期 privileged supervision，部署时只保留低成本、低侵入传感器。
- 对稀疏传感器先学物理结构，再做语言对齐，可比直接依赖语言 loss 更可控、更高效。
- 保留时间索引一一对应，处理“先后、持续、转变、重复”；离散化可以延后，或使用明确保留细粒度差异的分层 codebook。
- 评估应从 benchmark 内性能转向跨数据集冻结迁移、跨厂商/频段、device-disjoint、多人交互与不同点云质量。
- 为速度、角度、次数与轨迹等可测量增加物理预测 head、雷达派生 reward、置信度与拒答机制。
- 建立感知忠实度与隐私评价：回答是否由雷达证据支持、是否产生不可观测细节、是否表达不确定性和泄露敏感属性。
- 长时理解采用“感知—记忆—重感知”：先把短片段变成带时间戳的紧凑记忆，遇到细粒度问题再检索原始雷达片段。

---

## 第 44 页｜Cognitive mmWave Agents：目标是理解持续的物理生活叙事

### 页面内容

- LLM 擅长数字世界的语言与知识，却缺少对真实环境的持续感知。
- 毫米波雷达可以在不采集清晰影像的情况下持续观测现实物理世界，具有相对隐私优势。
- 传统毫米波感知是被动翻译器，输出孤立、即时的动作标签，缺少“如何/为何”和跨时间事件聚合。
- 目标问题不再只是“发生了什么”，而包括“昨晚睡眠质量如何？”和“他今天去了几次洗手间？”。

### 总体愿景

把毫米波从被动感知器提升为具有深层物理推理与自然语言交互能力的主动认知实体。

---

## 第 45 页｜数据域—信息域—语义域将物理、人体结构与语言推理解耦

### 页面内容

![[figure1-p1.png]]

| 层级 | 输入 | 主要瓶颈 | 代表处理 | 输出 |
|---|---|---|---|---|
| 数据域 | 原始 RF 回波 | 局部坐标、有限 FoV、多径鬼影 | 自动标定、云台转动、几何多径抑制 | 对齐、较干净的 RF 观测 |
| 信息域 | 清理后回波/点云 | 稀疏、多人反射混叠、尺度差异 | ISAR、时空 Transformer、空间零陷、多点反射模型 | 多人姿态、活动、生命体征 |
| 语义域 | 连续人体物理表征 | 连续数值与离散语言空间不匹配 | 运动学编码器、连续投影、LoRA、CoT | 推理结果与自然语言交互 |

### 结构意义

每层可以围绕自身物理约束独立设计和评估，降低端到端训练同时解决硬件、信号、人体结构与语言语义的难度。

---

## 第 46 页｜前两域先解决真实部署与人体信息解耦

### Data Domain

- 雷达观测被锁在局部坐标系，若要映射到床、沙发等语义区域，需要与房间全局坐标精确对齐；手工标定难扩展且易出错。
- 商用天线有限 FoV 产生感知盲区；家具与墙体诱发严重多径反射与动态虚假目标。
- 对应路径：SLAM 辅助外参自动标定、动态云台扩展覆盖、利用收发天线几何对称的多径杂波抑制。

### Information Domain

- **宏观活动与姿态**：用 ISAR 思路提升点云质量，时空 Transformer 建模人体动态，空间零陷抑制其他方向干扰，实现多人 3D 姿态解耦。
- **微观生命体征**：呼吸/心跳的亚毫米振动易受姿态影响，多人同床反射可超出阵列分辨率；用胸部多点反射模型提高单人稳健性，再用空间零陷分离多人生命体征。

---

## 第 47 页｜语义域使用连续物理表征，避免过早离散量化

### 页面内容

现有框架常用 VQ-VAE 等离散量化器处理 3D 点云，这种刚性分词可能过早破坏细粒度运动学信息。语义域提出：

1. 以 3D 骨架姿态监督预训练运动学感知雷达编码器。
2. 用大规模雷达—语言数据训练连续投影器，映射到 LLM 语义空间，避免先压缩为离散 token。
3. 通过 LoRA 与思维链（CoT）微调激活系统推理。

$$
\mathbf X_{RF}
\xrightarrow{E_{kin}}
\mathbf Z_{phys}
\xrightarrow{P_{cont}}
\mathbf Z_{LLM}
\xrightarrow{\mathrm{LLM}_{\mathrm{LoRA+CoT}}}
\mathbf Y_{reasoning}.
$$

其中 $E_{kin}$ 受 3D 骨架监督，$P_{cont}$ 是连续跨模态投影器。

---

## 第 48 页｜认知智能体的难点已从“能否接入 LLM”转向证据与长时一致性

### 路线亮点

- 分层贯通原始 RF、结构化人体信息与高层语言认知，相比直接将杂乱信号输入 LLM 更可解释。
- 数据域面向自动标定、FoV 盲区和多径鬼影，不局限于理想实验环境。
- 信息域同时处理多人姿态/活动与呼吸/心跳等宏观、微观信息。
- 连续雷达—LLM 对齐试图避免 VQ-VAE 过早损失运动细节。

### 原笔记提出的关键问题

- 连续投影相较离散量化，能否真正改善实际场景推理与交互？
- 连续 embedding 与 LLM token 序列的交互应采用前缀、交叉注意力键值，还是独立工具调用？
- 3D 骨架监督是否忽略了骨架无法描述、但对生理与环境推理有用的 RF 信息？
- 雷达—语言文本来自人工、模板还是视觉模型？标注幻觉是否会被蒸馏进雷达模型？
- 分层误差如何传播，并诱发 LLM 的物理叙事幻觉？
- 如何证明回答使用了毫米波证据，而不是问题中的语言先验？
- 多人场景中如何维持跨时间身份一致性，避免生命体征错配？
- 三层架构能否跨环境、雷达硬件与用户群体泛化，而无需大规模重新标定/微调？

---

## 第 49 页｜五篇论文共同构成一条“感知—表征—语言—认知”研究链

### 跨论文综合矩阵

| 工作 | 学习入口 | 中间表征/对齐 | 语言骨干 | 主要任务 | 最可信证据 | 核心边界 |
|---|---|---|---|---|---|---|
| GRT | 原始 4D FFT 立方体 | Transformer 通用空间表征 | 无 | 3D/BEV 占据、语义、自运动 | 原始表示消融、数据 scaling、迁移 | 同硬件、良好天气，依赖 Doppler |
| RadarLLM | 128 点/帧时空点云 | 模板锚点 + Aggregate VQ-VAE 离散 token | FLAN-T5-small | 雷达↔文本、描述 | 虚拟域端到端领先，三任务预训练协同 | 真实数据小，跨硬件与码本行为未验证 |
| HoloLLM | 多类传感模态 | CLIP 锚点 + 专用编码器 + UMIP | LLaMA2-7B | HAR、选项 QA、Caption | 专用编码器贡献主要增益，UMIP 改善 QA | QA 近似分类，caption 来自视觉，CrossEnv 退化 |
| mmMind | $(x,y,z,v)$ 稀疏时序点云 | 姿态引导的逐帧连续运动学 token | Qwen3-8B + LoRA | Caption、单/多轮 QA、未见动作 | Pose pretraining、Temporal encoder、Continuous token 消融 | 自建基准，精确数值/多人/长时问题未解决 |
| Cognitive Agents | 原始 RF 长时观测 | 数据—信息—语义三层连续映射 | LLM + LoRA + CoT | 跨时生活事件推理 | 愿景型系统架构 | 尚缺代码、数据与完整实证 |

### 串联结论

1. GRT 说明不应过早丢弃原始雷达信息。
2. RadarLLM 说明离散 token 能搭建可训练的雷达—语言统一接口。
3. HoloLLM 说明“模态辨识”与“语义对齐”需要分工。
4. mmMind 说明稀疏动态雷达需先学习物理运动学，再接入语言。
5. Cognitive Agents 将这条链路扩展到真实部署、多人信息解耦和长时事件推理。

---

## 第 50 页｜连续与离散不是简单二选一，关键在量化位置与信息保真

### 页面内容

| 维度 | RadarLLM：离散 token | mmMind / Cognitive Agents：连续 token |
|---|---|---|
| 接入方式 | 雷达码字作为新词元，加入 T5 共享词表 | 连续运动学特征由 projector 映射到 LLM embedding |
| 主要优点 | 过滤噪声，提供稳定紧凑、可直接进入离散 Transformer 的接口 | 保留细微肢体变化、动作顺序、状态转移和逐帧时间对应 |
| 主要风险 | 过早量化可能造成细粒度运动信息瓶颈；需诊断码本使用与 collapse | token 序列更长，长时记忆和计算成本问题未充分实证 |
| 当前证据 | 三任务联合预训练优于单向 R→T | mmMind 中连续 token 比 VQ token 四项指标高 9.3–11.2 点 |

### 原笔记给出的后续方向

- 离散化不是必然无效：可以延后量化，或设计明确保存细粒度运动差异的分层 codebook。
- 应在同一雷达 tokenizer/编码器与同一评价条件下，比较连续投影与离散量化的性能、延迟、鲁棒性与扩展性。

---

## 第 51 页｜训练期强教师能塑造物理表征，但也会将不可观测信息带入标注

### 页面内容

| 工作 | 额外数据/监督 | 带来的能力 | 原笔记指出的风险 |
|---|---|---|---|
| GRT | LiDAR 3D/BEV 占据，相机语义，IMU/位姿 | 通用空间、语义与自运动迁移 | 对昂贵教师传感器有依赖，尚非真正海量无标签预训练 |
| RadarLLM | HumanML3D/AMASS 文本 + SMPL-X，物理仿真 | 规模化雷达—文本配对与运动语义锚定 | 仿真参数针对单一雷达，sim-to-real 与长尾环境仍有差距 |
| HoloLLM | RGB 视频、GPT-4o 改写、LLaVA-Video caption | 大幅降低语言标注成本 | 文本为视觉衍生监督，可蒸馏视觉偏差、遗漏和幻觉 |
| mmMind | 同步 3D pose、RGB-D、规则摘要、VLM 起草 + 人工审核 | 明显提高运动学表征、问答与未见动作 | “某个语义是否真能从雷达判断”有主观性，且 3D 骨架可忽略生理/环境 RF 信息 |

### 综合启发

原笔记共同支持“先用物理/几何/运动学结构塑造表征，再进行语言对齐”；但后续 benchmark 需要区分“教师可见”与“雷达可观测”的语义边界。

---

## 第 52 页｜当前的高分结果不等同于开放世界物理推理

### 页面内容

- **RadarLLM**：虚拟数据上端到端路线明显优于 SMPL-X 级联基线；真实域上只在部分词面/语义指标领先，各指标排序不一致。
- **HoloLLM**：Action QA 直接给出全部动作列表，答案来自 action label，更接近多选分类；不足以证明开放因果推理。
- **mmMind**：问答通过 canonical answer set 与同义词映射评分，有利于稳定评价，但无法完整评估开放回答、证据忠实度、幻觉与不确定性。
- **Cognitive Agents**：长时生活事件推理仍是愿景，需要跨小时/天的身份一致性、事件聚合和证据可追溯实证。

### 更严格的评价需求（均来自原笔记）

1. 对速度、角度、重复次数、轨迹等物理量做结构化评估。
2. 检验回答是否使用了雷达证据，而非语言先验。
3. 评估不可观测细节、幻觉率、置信度与拒答。
4. 评估长时记忆、多人身份保持与原始片段重感知。

---

## 第 53 页｜跨环境、跨人、跨硬件和低速静止场景是共同短板

### 页面内容

| 共同问题 | 精读笔记中的证据 |
|---|---|
| 跨环境 | HoloLLM 在 CrossEnv 下下降最显著，XRF55 QA 为 12.4；mmMind 测试只覆盖 1 个环境 |
| 跨受试者 | HoloLLM CrossSub 显著低于 Random；mmMind 测试仅 3 人 |
| 跨硬件 | GRT 只使用 AWR1843；RadarLLM 仿真针对 AWR1843BOOST；mmMind 仍需 device-disjoint/跨频段验证 |
| 低速/静止 | GRT 依赖 Doppler，静止时输出噪声和幻觉增加 |
| 多人与长时 | mmMind 依赖外部跟踪；Cognitive Agents 把多人身份一致性和跨时聚合作为关键未解问题 |
| 不确定性 | GRT 会用场景先验补全稠密输出；mmMind 的开放回答忠实度/拒答未充分评估 |

### 部署向评估

后续实验应优先考察跨数据集冻结迁移、跨厂商/频段、device-disjoint、多人交互、不同点云质量、雨雪雾/烟尘/强干扰与长期部署。

---

## 第 54 页｜值得继续推进的不是“把 LLM 接在雷达编码器后面”本身

### 五组原笔记研究方向

1. **证据忠实度与物理一致性**  
   雷达证据归因，速度/角度/次数/轨迹的专用 head，置信度、拒答与不可观测细节检测。
2. **跨时间记忆与多人身份一致性**  
   从 5 s clip 走向小时/天；使用带时间戳的紧凑记忆与原始片段重感知；避免多人生理信息错配。
3. **跨硬件与跨环境泛化**  
   显式输入天线、芯片、调制、频段与标定参数；做跨厂商、跨频段、device-disjoint 和恶劣环境评估。
4. **表示形式与底层数据**  
   对比原始雷达、微多普勒、点云、离散 code 和连续 embedding；研究延后/分层量化与更高保真序列接口。
5. **数据与监督的可扩展性**  
   从昂贵教师传感器走向雷达自监督；系统检验合成数据 sim-to-real、视觉衍生 caption 与标注幻觉。

### 收束结论

当前最可信的研究主线是：**保留更充分的原始物理信息，先学习可验证的结构表征，再做语言对齐，最后通过证据忠实度、跨域泛化与长时一致性评估判断是否真正走向认知感知。**

---

## 第 55 页｜调研全景 A：基础模型、大模型与认知智能

### 页面内容

**开源标记**：✅=已有实质代码/数据/模型；◐=只开放部分资产或受研究许可限制；⏳=有仓库/项目页但主要实现待发；❌=核验日未发现官方实现。

| 项目 | 开源状态 | 发表/机构 | 工作概括 | AI 技术 |
|---|---|---|---|---|
| [GRT](https://openaccess.thecvf.com/content/ICCV2025/html/Huang_Towards_Foundational_Models_for_Single-Chip_Radar_ICCV_2025_paper.html) | ✅ 代码、I/Q-1M、RadarML/NRDK，MIT | ICCV 2025 Oral；CMU、Bosch、UW–Madison | 约 100 万原始单芯片雷达样本、29 h；GRT 处理 3D 占据/语义，原始表示价值超过简单扩大压缩数据 | Transformer 基础模型、原始频谱学习、规模定律 |
| [LWM](https://asu.elsevierpure.com/en/publications/lwm-a-pre-trained-wireless-foundation-model-for-universal-feature/) | ✅ 项目/模型/竞赛脚本 | IEEE ICMLCN 2025；ASU Wireless Intelligence Lab | 在大规模无线信道上自监督预训练，迁移到信道估计、插值、定位、LoS/NLoS 和 sub-6 GHz→28 GHz 波束预测 | Transformer、掩码信道建模、迁移学习 |
| [HoloLLM](https://proceedings.neurips.cc/paper_files/paper/2025/hash/6a5020522b551fb076dcf613ac5e7bed-Abstract-Conference.html) | ✅ 代码、模型与标注，Llama 2 许可 | NeurIPS 2025；NTU MARS Lab | 把毫米波、LiDAR、WiFi、红外、深度与视频接入 LLM，完成动作 QA/描述，用人工—VLM 协作构建数据 | LLaMA2-7B、CLIP、专用编码器、UMIP、指令微调 |
| [mmMind](https://arxiv.org/abs/2608.04127) | ⏳ 仓库只有项目素材/发布计划，未见许可 | arXiv 2026-08；PKU、ETH、IP Paris | 3D 姿态引导连续 token → Qwen3-8B；mmMind-Bench 为 60/77 GHz、17.9 h、23 人、7 环境、27 行为 | 时空 Transformer、姿态预训练、连续投影、LoRA、多轮 QA |
| [mmExpert](https://luckyyf0517.github.io/mmExpert-Page/) | ◐ 理解侧 CLIP/WaveLLM 代码；完整生成链、真实集、权重与许可缺失 | ACM MobiHoc 2025；Zhejiang University | 文本→动作→SMPL→FMCW 仿真与毫米波→文本双向闭环；仅合成数据训练，>1000 真实 77 GHz 零样本，15 类平均 84.6%；真实测试仅 10 人、2 场景、单雷达配置 | LLM 提示、T2M、SMPL、电磁仿真、Domain Randomization、ViT、CLIP、Phi-3、LoRA |
| [RadarLLM](https://ojs.aaai.org/index.php/AAAI/article/view/37500) | ⏳ 仓库仅素材/说明，代码与模型待发布 | AAAI 2026；SJTU、ByteDance Research | 物理仿真数据 + Aggregate VQ-VAE 运动 token + 雷达感知 T5，实现 R↔T 和掩码 token 学习 | VQ-VAE、离散 token、跨模态对齐、T5 |
| [Cognitive mmWave Agents](https://doi.org/10.1145/3812835.3814842) | ❌ 未发现官方代码/数据 | MobiSys 2026 Companion；PKU | 数据域—信息域—语义域，从标定/多径抑制、多人姿态/生命体征到长时自然语言推理 | 认知代理、连续投影、时空 Transformer、LoRA、CoT |

---

## 第 56 页｜调研全景 B：生成式 AI、神经场与毫米波成像

### 页面内容

| 项目 | 开源状态 | 发表/机构 | 工作概括 | 核心局限/AI 技术 |
|---|---|---|---|---|
| [RF-Diffusion](https://arxiv.org/abs/2404.09140) | ✅ 代码+制品，GPL-3.0 | MobiCom 2024；Tsinghua、HKU、BUPT、Huawei | 为 WiFi、FMCW、5G 等复数 RF 信号建立时频扩散生成与数据增强 | Hierarchical Diffusion Transformer、时频联合、复值网络 |
| [mmWaveFlow](https://openaccess.thecvf.com/content/CVPR2026/html/Su_mmWaveFlow_Unified_Enhancement_and_Generation_of_mmWave_Human_Point_Clouds_CVPR_2026_paper.html) | ◐ 核心训练代码；下游代码/许可缺失，预处理重构版未充分测试 | CVPR 2026；ISCAS/UCAS | 把稀疏↔稠密人体点云统一为双向可逆运输，在 mmBody/MM-Fi/mRI 领先并验证网格重建/动作识别增强 | 需成对稀疏—稠密点云，极稀疏/烟雾样本被过滤；Flow Matching、跨模态 VAE、DiT、InfoNCE |
| [RISE](https://openaccess.thecvf.com/content/CVPR2026/html/Zhou_RISE_Single_Static_Radar-based_Indoor_Scene_Understanding_CVPR_2026_paper.html) | ⏳ 项目页“Code soon”，50K 数据无直接下载/许可 | CVPR 2026；MIT、Cartesian Systems | 单静态 TI MMWCAS，用 AoA/AoD 增强多径、闭式反演与两级 Sim2Real 扩散恢复家具/墙体；11 环境、50K 帧，墙体 Chamfer 39.06→16.03 cm，家具 IoU 57.78% | 依赖人移动约 30 s 激发多径，更短轨迹完整度下降；条件扩散、反向优化、物理多径 |
| [Wave-Former](https://openaccess.thecvf.com/content/CVPR2026/html/Dodds_Wave-Former_Through-Occlusion_3D_Reconstruction_via_Wireless_Shape_Completion_CVPR_2026_paper.html) | ❌ 未发现实现/权重/许可 | CVPR 2026；MIT、Cartesian Systems | FMCW 表面候选 + 物理感知 Transformer 补全 + 熵引导表面选择；61 个 YCB 物体上 Chamfer 0.069、精度 85%、召回 72% | 需已知扫描位姿/多位置，<10 cm 或低表面覆盖误差更大，未验证抓取；物理感知形状补全 |
| [RaLD](https://royaptx4869.github.io/RaLD/) | ✅ 代码+预训练模型 | AAAI 2026 Oral；HUST、NUAA、WHU | 从原始雷达频谱生成近 LiDAR 密度 3D 点云；视锥级自编码器 + 顺序无关潜空间条件扩散 | Latent Diffusion、DiT、点云自编码器 |
| [DART](https://openaccess.thecvf.com/content/CVPR2024/papers/Huang_DART_Implicit_Doppler_Tomography_for_Radar_Novel_View_Synthesis_CVPR_2024_paper.pdf) | ✅ 代码+数据，MIT | CVPR 2024；CMU、Bosch | 将雷达传播与 Doppler 物理写入隐式神经场，从移动观测重建场景/合成新视角回波 | NeRF、可微物理渲染、神经层析 |
| [CaRaFe](https://princeton-computational-imaging.github.io/CaRaFe/) | ⏳ Code (tba) | SIGGRAPH 2026；ETH、Princeton、Torc、INRIA、Mercedes-Benz、TUM | 相机—FMCW 雷达共享哈希网格/密度场，独立 RGB/雷达辐射头，物理渲染包括双程透射、天线增益、视角 RCS 与频谱泄漏 | 静态场景、需标定轨迹/原始 FFT/逐场景约 2 万步优化，尚非实时前馈；多模态辐射场 |
| [RF4D](https://openaccess.thecvf.com/content/CVPR2026/html/Zhang_RF4DNeural_Radar_Fields_for_Novel_View_Synthesis_in_Outdoor_Dynamic_CVPR_2026_paper.html) | ⏳ 仓库只有 README/素材 | CVPR 2026；NTU | 将静态雷达神经场扩展到室外动态，引入时间、场景流和雷达功率渲染，服务新视角与占据 | 4D 神经场、场景流、物理体渲染 |
| [MIMSID](https://yichao0319.github.io/assets/publications/mobisys25_wang.pdf) | ❌ 未找到官方仓库；Artifact Award Runner-up 不等于开源 | MobiSys 2025；SJTU、HKUST、MSRA、UT Austin、USTC | 联合优化无源超表面编码与条件 Stable Diffusion，恢复约 $20\times20$ 高分辨率图像，目标是低成本亚厘米成像 | 条件扩散、物理—AI 协同、逆成像 |

---

## 第 57 页｜调研全景 C：自动驾驶、4D 雷达与跨模态融合

### 页面内容

| 项目 | 开源状态 | 发表/机构 | 工作概括 | AI 技术/局限 |
|---|---|---|---|---|
| [V2X-R](https://openaccess.thecvf.com/content/CVPR2025/papers/Huang_V2X-R_Cooperative_LiDAR-4D_Radar_Fusion_with_Denoising_Diffusion_for_3D_CVPR_2025_paper.pdf) | ✅ 代码、数据、模型 | CVPR 2025；XMU、ZGC Academy、SJTU、WHU、Texas A&M | 发布车路协同多模态数据集，以 4D 雷达为条件对雨雾雪污染 LiDAR 特征做去噪扩散，完成协同 3D 检测 | 条件去噪扩散、多智能体、BEV |
| [RaGS](https://openaccess.thecvf.com/content/CVPR2026/html/Bai_RaGS_Unleashing_3D_Gaussian_Splatting_from_4D_Radar_and_Monocular_Cue_for_3D_Object_Detection_CVPR_2026_paper.html) | ◐ 基础框架/预处理；核心配置、模型、权重与顶层许可缺失 | CVPR 2026；ZJU、Tongji、Momoni AI、Jinhua Institute | 单目深度/前景/雷达初始化 3D Gaussian，IMA 融合图像语义、RCS、速度，MGF 渲染 BEV 检测；VoD mAP-EAA/DC 61.86%/81.63%，10.5 FPS；TJ4D mAP3D 41.95% | 未显式序列建模；3D Gaussian、可微光栅、可变形注意力 |
| [RADLER](https://gpp-communication.github.io/RADLER/) | ✅ 代码 + RadarCity，主许可不明 | CVPRW 2025；TUM、MCML、GPP | 约 5.4 万雷达—图像对做对比自监督，用语义 3D 城市模型提供深度/环境先验，强化弱标注雷达检测 | 跨模态对比、自监督、语义地图融合 |
| [CVFusion](https://openaccess.thecvf.com/content/ICCV2025/papers/Zhong_CVFusion_Cross-View_Fusion_of_4D_Radar_and_Camera_for_3D_ICCV_2025_paper.pdf) | ⏳ 只有 README/许可，无模型实现 | ICCV 2025；Zhejiang University | 用雷达引导的迭代 BEV 融合解决相机视角、雷达点视角与 BEV 的几何错位 | 跨视角注意力、BEV Transformer、多模态 3D 检测 |
| [K-Radar](https://proceedings.neurips.cc/paper_files/paper/2022/hash/185fdf627eaae2abab36205dcd19b817-Abstract-Datasets_and_Benchmarks.html) | ✅ 数据、代码、基线 | NeurIPS 2022 D&B；KAIST | 约 3.5 万帧 4D 雷达张量 + 相机/LiDAR/RTK-GPS，覆盖雾雨雪，用于恶劣天气 3D 检测 | 4D 雷达张量网络、稀疏卷积、多模态监督 |
| [RODNet](https://openaccess.thecvf.com/content/WACV2021/html/Wang_RODNet_Radar_Object_Detection_Using_Cross-Modal_Supervision_WACV_2021_paper.html) | ✅ 代码 + CRUW，MIT | WACV 2021；UW、Silkwave | 相机—雷达教师自动生成标签，再训练仅依赖雷达的学生，奠定“训练借视觉、部署只用雷达”范式 | 教师—学生、跨模态监督、3D 卷积自编码器 |

---

## 第 58 页｜调研全景 D–E：人体感知、开放基准与毫米波通信建模

### 人体感知、姿态与开放基准

| 项目 | 开源状态 | 发表/机构 | 工作概括 | 核心技术/局限 |
|---|---|---|---|---|
| [M4Human](https://openaccess.thecvf.com/content/CVPR2026/html/Fan_M4Human_A_Large-Scale_Multimodal_mmWave_Radar_Benchmark_for_Human_Mesh_CVPR_2026_paper.html) | ✅ 代码/数据入口，CC BY-NC 4.0；约 2 TB 原始数据分批上传 | CVPR 2026；NTU、Edinburgh、UPenn、UCL、MIT | 661K 帧、20 人、50 动作，提供原始雷达张量、点云、RGB-D、MoCap/SMPL-X，建立雷达人体网格/融合基准 | 2D/3D Transformer、点云 Transformer、SMPL-X 回归 |
| [EMDUL](https://openaccess.thecvf.com/content/CVPR2026/html/Peng_Expanding_mmWave_Datasets_for_Human_Pose_Estimation_with_Unlabeled_Data_CVPR_2026_paper.html) | ◐ 主训练、P4Transformer/SPiKE、UTCL、LiDAR→毫米波转换，Apache-2.0；预处理/权重不完整 | CVPR 2026；HKUST | 监督 MSE + 无监督时序一致性产生伪标签；Flow-based Point Filtering 将非配对 LiDAR 姿态集转为毫米波点云；10% 标注时域内 MPJPE 降 15.1%，域外降 18.9% | 仅点云化单人 HPE，依赖 LiDAR 骨架/手工阈值，舍弃 Doppler；半监督、物理先验 |
| [Wave2Body](https://arxiv.org/abs/2607.18875) | ✅ 完整代码、配置、权重，MIT | arXiv 2026-07；PKU、Pittsburgh | 将 HPE 改写为“雷达 token → 身体 token”翻译：自监督毫米波 tokenizer + 组合式身体 tokenizer + 轻量翻译器，强调跨数据集泛化 | 掩码学习、VQ/tokenizer、组合人体表示 |
| [MiliPoint](https://proceedings.neurips.cc/paper_files/paper/2023/hash/c60468eca9cd0b0083f0ff9d0aeb171a-Abstract-Datasets_and_Benchmarks.html) | ✅ 数据+基线，MIT | NeurIPS 2023 D&B；Bristol、UCL、Imperial | 建立毫米波点云人体活动识别开放数据与统一基准 | PointNet++、DGCNN、Point Transformer、点云时空学习 |

### 毫米波通信与感知通信数据平台

| 项目 | 开源状态 | 发表/机构 | 工作概括 | 核心技术/局限 |
|---|---|---|---|---|
| [BeamFormer](https://doi.org/10.1145/3745756.3809229) | ✅ 代码、数据、权重、Docker，MIT；约 33.6 GiB，ACM 三项制品徽章 | MobiSys 2026；UVA、RPI | 将 giga-MIMO 波束管理视为波束谱图像补全：少量参考波束→未知 RSS，联合学习参考波束与功率；真实 28 GHz 无域适配，平均波束增益高 6.7 dB，1600 波束谱约 1.8–2.5 ms | 物理层为主，网络兼容/失败/协议时延/大阵列待验证；完整复现约需 34 GB 数据、20 GB 显存，2ACE 基线依赖 MATLAB；Transformer/Perceiver |
| [DeepSense 6G](https://asu.elsevierpure.com/en/publications/deepsense-6g-a-large-scale-real-world-multi-modal-sensing-and-com/) | ◐ 数据/场景/任务入口，研究使用条款 | IEEE Communications Magazine 2023；ASU | 毫米波通信 + 相机/GPS/LiDAR/雷达同步平台，百万级真实样本，服务波束预测、定位、阻塞预测与感知辅助通信，是 LWM 等的数据底座 | 多模态学习、视觉辅助波束、时序预测、无线基础模型数据工程 |

---

## 第 59 页｜各技术方向的成熟度与可复现性并不一致

### 方向判断

| 方向 | 近期成熟度 | 开源可复现性 | 值得切入的问题 |
|---|---:|---:|---|
| 原始雷达/无线基础模型 | 中高 | GRT、LWM 较好 | 跨芯片/频段/场景预训练，原始 ADC/频谱 token，规模定律 |
| 雷达语言模型/智能体 | 早期 | HoloLLM 较好；mmExpert 部分；mmMind/RadarLLM 待发布 | sim-to-real、跨硬件、长时记忆、数值/物理一致性、证据可追溯、连续/离散 token |
| 扩散/流匹配与雷达补全 | 中 | RF-Diffusion、RaLD 较好；mmWaveFlow/EMDUL 部分；RISE 待发 | 双向生成一致性、不确定性、极稀疏、少标注/无配对、下游收益、边缘成本 |
| 神经雷达场/遮挡重建 | 早中 | DART 较好；Wave-Former 未开源；CaRaFe/RF4D 待发 | 共享几何、动态场景、跨视角/物体、散射/多径、实时前馈 |
| 人体数字化/健康 | 中高 | M4Human、Wave2Body 较好；EMDUL 预处理不完整 | 快速自由运动、多人身份、跨房间/人、标注效率、姿态+生命体征推理 |
| 4D 雷达多模态驾驶 | 高 | 数据较多；RaGS 核心复现链缺失 | Gaussian/神经场时序、恶劣天气、协同带宽、传感器对齐/失效退化 |
| 毫米波通信生成建模 | 中 | BeamFormer 制品最完整；LWM/DeepSense 6G 可作底座 | 跨频段/阵列/硬件、sim-to-real、协议端到端时延、置信度、ISAC 联合优化 |

### 优先阅读与复现建议

1. 基础模型：先读 GRT，使用 RadarML/NRDK；通信方向用 DeepSense 6G + LWM，强调可复现则优先 BeamFormer。
2. 大模型/人体感知：HoloLLM + M4Human 作开放底座，结合 Wave2Body；mmMind 适合连续 token/多轮推理，但尚未发布；mmExpert 适合合成数据飞轮，RadarLLM 当前宜作方法参考。
3. 生成式 AI/3D：RF-Diffusion 做信号级；RaLD/mmWaveFlow 做稠密点云；RISE 做室内布局；Wave-Former 做遮挡物体；DART/RF4D/CaRaFe 做神经场；RaGS 展示 3D Gaussian 融合检测。
4. 近期创新：雷达证据归因、跨时间记忆、物理一致性、跨硬件泛化与不确定性校准。

---

## 第 60 页｜调研结论建立在可追溯的检索、开源核验与候选审计上

### 检索与核验说明

- 快速范围综述，优先 CVF、NeurIPS、AAAI、ACM/IEEE 官方页、arXiv 原文、作者项目页和官方 GitHub/Hugging Face；截止 2026-08-10。
- “开源”按核验当日是否存在实质训练/评测代码、数据下载或权重判定，不以“将开源”为依据；开放仓库不等于一键复现。
- 清单是代表性项目，不是穷尽式系统综述；2026 年部分工作仍是预印本/新发表，venue、仓库和许可可继续变化。
- AI 用于检索组织、字段抽取与中文概括；关键发表信息和开源状态回查了原始论文、项目页或仓库，最终引用/选型仍建议研究者复核。

### 2026-08-10 检索矩阵与覆盖账本

- 增量窗口：2026-06-11–2026-08-10，同时回扫 2023 年至今。查询为 `mmWave / millimeter-wave / FMCW / 4D radar / imaging radar / radar point cloud / radar field / RF sensing / camera-radar` × `foundation model / LLM / VLM / agent / Transformer / self-supervised / contrastive / masked learning / diffusion / flow matching / NeRF / radiance field / inverse rendering / Gaussian splatting / world model` × `generation / enhancement / reconstruction / novel view / occupancy / detection / pose / activity / localization / beam prediction / ISAC`。
- mmWaveFlow 由 `mmWave + flow matching/generation` 在 CVPR 2026 论文集重新命中，标题/PDF/仓库一致，漏检回归通过。
- CaRaFe 由 `camera-radar + radiance field / inverse rendering` 命中，再读正文确认 FMCW；证明查询不能要求标题必含 `mmWave`。
- 旧条目开源复查无等级变化：CaRaFe 仍 Code (tba)；RF4D/RadarLLM/CVFusion 仍缺实质代码；mmWaveFlow 仍缺下游代码/许可。
- 完整遍历 CVPR 2026 主会全部标题：新增 RISE、Wave-Former、RaGS、EMDUL，复查 mmWaveFlow、RF4D、M4Human，Rascene、GeRaF 2.0、R4Det、RPGFusion 进入候选审计。
- CVPR 2026 后续轮换回扫 CVPR 2025 或 ICCV 2025 全集，避免只追 2026 新文。
- 完整遍历 MobiSys 2026 Main Track + Emerging Ideas 标题与官方公开评审：新增 BeamFormer，CUHK-X/MuPose/ADL-CLIP 暂缓，BeamMix/MulDar/SurfRadar/TwinFocus/Armstrong 记录排除理由；下一轮回扫 MobiSys 2025 或 SenSys 2026。

### 候选审计账本

- **已纳入**：mmMind、RISE、Wave-Former、RaGS、EMDUL、BeamFormer；均明确使用 28/60/77 GHz、FMCW 或 4D 毫米波硬件，并以 LLM、Transformer、扩散、3D Gaussian、半监督等为核心。
- **已存在/去重**：mmWaveFlow、RF4D、M4Human、CaRaFe；按标题、arXiv/DOI/URL 去重，只复查开源状态。
- **暂缓**：Rascene、GeRaF 2.0 已确认毫米波但待完整仓库/实验审计；CUHK-X 的 mmWave 只是 7 模态之一且代码链接 404；MuPose/ADL-CLIP 偏专用任务；R4Det/RPGFusion 属高质量但相对常规融合检测，代表清单暂由 V2X-R/CVFusion/RaGS 覆盖。
- **排除**：GRaF 实验频率 928 MHz/2.412 GHz/5.805 GHz，X-band Radar NLoS 也不属毫米波；BeamMix 把扩展到 mmWave 列为未来工作；MulDar、SurfRadar、TwinFocus、Armstrong 的核心分别为分布式雷达、物理参数反演、自动聚焦或硬件通信，未以本调研关注的前沿 AI 为核心。

### 更新日志摘要

- **2026-08-10**：新增 mmMind、RISE、Wave-Former、RaGS、EMDUL、BeamFormer，收录量 22→28；完成 CVPR 2026/MobiSys 2026 全集回扫。BeamFormer=✅，mmMind/RISE=⏳，Wave-Former=❌，RaGS/EMDUL=◐。特别记录 RaGS 缺失 `projects/RadarGS` 核心配置/模型/权重入口，EMDUL README 的数据预处理仍待补；mmWaveFlow/CaRaFe 漏检回归均通过。
- **2026-08-07**：新增 mmExpert，记录文本→动作→FMCW 数据飞轮、WaveLLM、合成到真实零样本结果和单设备/小测试限制；标记为部分开源，收录量 21→22。
- **2026-08-05（补充）**：新增 mmWaveFlow 与 CaRaFe，扩展生成式 AI/神经场趋势与复现建议，收录量 19→21。
- **2026-08-05（初始建档）**：建立 19 项清单、四档开源标记、五类结构，并规划周度增量检索。

---

## 第 61 页｜素材、公式与来源覆盖索引

### 六份资料覆盖

| 原始笔记 | PPT 页码 | 覆盖内容 |
|---|---|---|
| GRT | 6–14 | 背景、I/Q-1M、架构、任务、表示消融、scaling、迁移、语义/失败、亮点/局限/启发 |
| RadarLLM | 15–25 | 问题、数据/配置、仿真、tokenizer、VQ 损失、T5 词表、多任务训练、全部主结果/消融/局限 |
| HoloLLM | 26–35 | 问题、双路架构、CLIP/专用编码、UMIP、训练/数据构建、主结果/消融/可视化/局限 |
| mmMind | 36–43 | 问题/基准、三阶段、全部主公式、损失、主结果/消融、局限、相关工作/启发 |
| Cognitive mmWave Agents | 44–48 | 愿景、三层架构、数据/信息/语义域、连续对齐公式、研究问题 |
| 领域调研简报 | 4–5、55–60 | 四路线、工程信号、28 项目、成熟度、复现建议、检索矩阵、覆盖/候选账本、更新日志 |

### 原笔记已引用图片对应

- GRT：Figure 4/Table 9 → 第 8 页；Figure 6 → 第 11 页；Figure 8/Figure 5 → 第 12 页；Figure 17/Figure 16 → 第 13 页。
- RadarLLM：Figure 3 → 第 16 页；Figure 2 → 第 17 页；Figure 4 → 第 18 页。
- HoloLLM：Figure 2 → 第 27 页；Figure 4 → 第 31 页；Figure 5 → 第 32 页；Figure 6 → 第 34 页。
- mmMind：Figure 3 → 第 37 页；Table 2/Table 1 → 第 41 页。
- Cognitive Agents：Figure 1 → 第 45 页。

### 工作区中存在、但原笔记未显式引用的配套图像

> 以下只作素材保留，不添加原笔记中不存在的图意解释。

![[figure-1-p2.png]]

![[Radar-LLM/Assets/Teaching Foundation Models to Read mmWave- Pose-Guided Kinematic Representation for Human Behavior Understanding/figure-2-p3.png]]

![[figure-4-p7.png]]

### 公式覆盖

- GRT 主公式：第 8 页（数据张量与 patch token）；第 10、13 页保留输出尺寸与指标中的所有数学表达。
- RadarLLM 主公式：第 16–22 页（问题定义、仿真信号、点选择、分组/掩码/量化、VQ 损失、词表/生成、三任务预训练与指令微调）。
- HoloLLM 主公式：第 27–30 页（自回归生成、CLIP/专用特征、UMIP Query 与迭代注入、两阶段损失）。
- mmMind 主公式：第 37–41 页（输入/姿态/条件生成、空间—时间编码、pose head、运动学损失、连续投影、对齐与 SFT 损失）。
- Cognitive Agents 主公式：第 47 页（$\mathbf X_{RF}\to\mathbf Z_{phys}\to\mathbf Z_{LLM}\to\mathbf Y_{reasoning}$）。

### 参考文献（五篇精读论文）

1. Huang, T., Prabhakara, A., Chen, C., Karhade, J., Ramanan, D., O'Toole, M., & Rowe, A. (2025). *Towards Foundational Models for Single-Chip Radar*. https://doi.org/10.48550/arXiv.2509.12482
2. Lai, Z., Yang, J., Xia, S., Lin, L., Sun, L., Wang, R., Liu, J., Wu, Q., & Pei, L. (2025). *RadarLLM: Empowering Large Language Models to Understand Human Motion from Millimeter-Wave Point Cloud Sequence*. https://doi.org/10.48550/arXiv.2504.09862
3. Zhou, C., & Yang, J. (2025). *HoloLLM: Multisensory Foundation Model for Language-Grounded Human Sensing and Reasoning*. NeurIPS 2025. https://doi.org/10.48550/arXiv.2505.17645
4. Zhang, D., Yin, Z., Yao, Z., Qin, H., Zhang, X., Yang, H., Sun, J., Wang, J., Fan, Z., Magno, M., & Zhang, D. (2026). *Teaching Foundation Models to Read mmWave: Pose-Guided Kinematic Representation for Human Behavior Understanding*. https://doi.org/10.48550/arXiv.2608.04127
5. Zhang, D. (2026). *Towards Cognitive mmWave Agents: From Physical Sensing to Cognitive Computing*. MobiSys 2026 Companion, 154–155. https://doi.org/10.1145/3812835.3814842
