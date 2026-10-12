---
title: "RadarSplat: Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes"
citekey: "kungRadarSplatRadarGaussian2025"
zotero: "zotero://select/library/items/WCLM6FDL"
doi: "10.48550/arXiv.2506.01379"
year: 2025
journal: "arXiv preprint (cs.CV), arXiv:2506.01379v1"
code: "https://umautobots.github.io/radarsplat/"
institution: "University of Michigan"
state: "AI精读草稿，待人工复核"
---

# Summary

#### 研究背景

自动驾驶的传感器仿真需要既能复用真实采集场景，又能改变观察位置并生成新的测量。Neural Radiance Fields（NeRF，神经辐射场）和 Gaussian Splatting（GS，高斯泼溅）已经广泛用于相机与 LiDAR 场景重建，但雷达图像不是简单的可见表面投影：回波功率受距离、天线方向图、反射率与多径共同影响。把视觉渲染直接搬到雷达，会混淆空间实体和测量伪影。

本文最接近的基线 Radar Fields 已能用扫描雷达图进行三维重建与新视角合成，但训练目标经过动态阈值去噪，缺少对噪声的显式表示。现实数据里的接收机饱和、散斑和多径鬼影，一方面是“真实传感器外观”的组成部分，另一方面又不应成为占据几何。RadarSplat 因此同时追求两个看似相反的目标：**合成保留噪声的测量，重建剔除噪声的场景**。（Sec. 1–3，PDF 第 1–3 页）

#### 研究问题

**如何在只有二维扫描雷达距离—功率图与已知位姿的条件下，通过可渲染的三维高斯表示，同时生成含噪新视角雷达图和可用的占据几何？**

问题分为三个相互依赖的环节。首先，要识别饱和与多径，避免把它们直接当成真实物体。其次，真实目标、一般噪声和多径须能在新视角下分别产生测量贡献。最后，雷达缺少直接的高度观测，俯仰积分与距离模糊使三维反演欠约束，需要额外的占据监督和传感器响应先验。

这里的“雷达输入”已经是厂商处理后的极坐标距离—功率图，不是 ADC、复数 IQ 或完整 range–Doppler 张量；位姿来自外部 GNSS/IMU。模型逐场景优化，现有方法只处理静态场景。（Sec. 4.1、5、6.1、8.1、10）

#### 核心思路

1. 对每个方位波束的距离—功率序列再次做 FFT，用直流占比检测饱和，用非零频率显著峰检测周期性多径；这一步分析的是已经形成的雷达图，区别于 FMCW 前端的 range FFT。
2. 将多径周期换算成候选源距离，估计源位置、激活视角与衰减，形成独立多径源地图；同时对噪声波束去噪并汇集邻近帧，生成初始占据伪标签。
3. 每个三维高斯学习占据概率、噪声概率和视角相关反射率，使“能够产生回波”与“是真实占据”分开；多径由源地图合成，其余回波由高斯表示解释。
4. 用球坐标转换、俯仰天线加权积分、方位卷积和距离向高斯平滑实现雷达渲染。含噪图像损失与去噪占据损失共同优化高斯，推理时可选择完整测量、占据或分解后的回波分量。

**总结概括：** RadarSplat 的核心价值是把测量生成与几何恢复放进同一个显式表示，同时给不同噪声安排独立解释通道。证据支持它在选定 Boreas 静态片段内提升图像合成与鸟瞰占据；尚不能据此证明通用电磁仿真、可辨识的真实噪声分解或 LiDAR 级完整三维恢复。

阅读来源：Zotero 条目 `WCLM6FDL`，PDF 附件 `TDNF8QL3`；17 页完整索引全文，含正文与补充材料。已回到同一附件的原始页面核对公式、Tables 1–9 和所选原图。版本为 arXiv v1（2025-06-02），未发现条目笔记或批注。本文属于**实证方法论文**。以下页码均为物理 PDF 页码；“论文事实”“证据解释”“独立评价”分开陈述。frontmatter 的 code 字段为原文项目页，未另行核验代码发布状态。

# Key Findings

| 项目 | 实际设置 | 来源与评测边界 |
| --- | --- | --- |
| 数据集与传感器 | Boreas；Navtech CIR304-H 360°扫描雷达；128 线 LiDAR；GNSS/IMU 真值位姿 | Sec. 4.1，p.6；单数据集、单雷达配置 |
| 片段 | 13 段：晴天 7、夜间 2、雨天 2、雪天 2；每段 >10 s、>40 雷达帧 | Sec. 4.1；未给出完整片段 ID 与总帧数 |
| 划分与任务 | 每 5 帧选 1 帧测试，其余用于逐场景训练；测试已重建场景内的未见位姿雷达图 | Sec. 4.1；是邻近帧留出，不是未见场景泛化 |
| 输入 | 400×839 距离—功率图，最大距离 50 m；近处 2.5 m 不参与误差计算 | Sec. 8.1，p.14；非原始波形，非无限距离覆盖 |
| 图像指标 | PSNR ↑（dB）、SSIM ↑（无量纲）、LPIPS ↓（感知距离） | Table 1；噪声外观越像真值，也会提高图像分数 |
| 几何真值 | 局部 LiDAR 地图，按雷达视野及雷达功率 0.1 阈值筛选，再投影到二维 BEV；雪景剔除 | Sec. 4.3、9.1；不等同于完整独立三维真值 |
| 几何指标与阈值 | RMSE ↓（m）、R-CD ↓（无量纲）、Accuracy ↑；占据阈值 0.5，匹配距离阈值 0.5 m | Sec. 4.3、9.1；Accuracy 是两点云匹配数的加权比例，非普通分类准确率 |
| 基线与计算 | Radar Fields；初始化 20k 高斯、训练 3,000 次迭代；A6000 上报告渲染 4.5 FPS | Sec. 4.2、8.2–8.3；未给训练耗时、显存与基线同硬件速度 |

#### 含噪雷达图合成优于 Radar Fields，但未验证原始波形仿真

Boreas 选定片段的测试帧，Table 1（PDF 第 6 页）。差值为 RadarSplat − Radar Fields；SSIM/LPIPS 的变化是分数差，均不是百分点。

| 指标 | Radar Fields | RadarSplat | 差值 | 相对变化或比值 |
| --- | --- | --- | --- | --- |
| PSNR ↑（dB） | 22.66 | **26.06** | +3.40 dB | dB 为对数指标，不计算“提高百分比” |
| SSIM ↑ | 0.20 | **0.51** | +0.31 | 2.55×；原文概括为约 2.6× |
| LPIPS ↓ | 0.60 | **0.37** | −0.23 | −38.3% |

论文事实：所列图像指标均改善。证据解释：让模型显式解释饱和和多径，能减少“为了拟合噪声而扭曲真实几何”的冲突，同时生成更接近含噪观测的纹理。SSIM 的倍数受基线起点较低影响，应与绝对分数一起看。

![图 8：含噪雷达图合成比较](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-8-p7.png>)

图 8（原文 Figure 8，PDF 第 7 页）：按列显示真实雷达、RadarSplat、Radar Fields 和 LiDAR。本文结果保留了基线中缺失或模糊的测量结构，但这是选择性样例。证据边界：相邻帧留出主要测量局部视点插值；没有远离训练轨迹的新视点统计，也没有下游合成数据训练、原始波形相位、多普勒或闭环驾驶收益验证。图像逼真支持测量域拟合，不能单独证明物理传播正确。

#### 占据几何明显改善，但定量证据主要是二维鸟瞰几何

Boreas 非雪景的几何评测，Table 1（p.6）与扩展 Table 4（p.15）。概率与匹配比例按 0–1 报告；百分点差值由乘以 100 得到，未把绝对差当相对百分比。

| 指标 | Radar Fields | RadarSplat | 差值 | 相对变化 |
| --- | --- | --- | --- | --- |
| RMSE ↓（m） | 3.03 | **1.81** | −1.22 m | −40.3% |
| R-CD ↓ | 0.29 | **0.04** | −0.25 | −86.2% |
| Accuracy ↑ | 0.59 | **0.91** | +0.32（32 个百分点） | 1.54× |
| Precision ↑ | 0.46 | **0.71** | +0.25（25 个百分点） | +54.3% |
| Recall ↑ | 0.61 | **0.94** | +0.33（33 个百分点） | +54.1% |

证据解释：改善同时出现在距离误差、整体点集距离和近邻匹配比例，支持更好的鸟瞰占据而非只改善一种图像指标。召回高于精确率，表明仍有相对较多的预测点未匹配 LiDAR；作者推测部分来自雷达能看到但 LiDAR 被遮挡的结构，这只是解释假设，没有分类型验证。

指标细节（Sec. 9.1）：Chamfer Distance 双向取最近邻平方距离均值；R-CD 用真值点云最大两点间距的平方归一化。原文先称最大 predicted/GT pairwise distance，但 Eq. (25) 的分母明确仅使用真值集合，本文按公式解释。Accuracy 将预测端和真值端的匹配数相加，再除以两个集合总点数，不能直接等同于 Precision 与 Recall 的算术平均。RMSE 的具体对应和计算式未在补充材料完整展开，不据此推断高度误差。

![图 10：二维占据估计](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-10-p7.png>)

图 10（原文 Figure 10，PDF 第 7 页）：RadarSplat 的占据边界更清晰，基线出现鬼影与弥散结构。这与鸟瞰指标一致，仍须注意 LiDAR 和雷达可见性不同。

![图 11：三维重建可视化](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-11-p8.png>)

图 11（原文 Figure 11，PDF 第 8 页）：本文高斯重建与基线、LiDAR 对比，按高度着色。它支持“能形成有高度结构的表示”的定性结论，**没有提供独立的三维高度误差证明**。

证据边界：LiDAR 真值先用同一雷达测量筛去弱响应点，并限于俯仰视野；因此评测对象是雷达可见的局部几何，不是所有物体。俯仰积分容易造成高度歧义，二维定量指标无法排除高度错置。论文“类似 LiDAR 的三维重建”应限定为例图支持的主张。

#### 噪声概率是主要合成增益，多径收益集中在城市场景

Boreas 图像合成消融，Table 2（PDF 第 7 页）；最后三列均为 Full − 对应版本。

| 版本 | PSNR ↑（dB） | SSIM ↑ | LPIPS ↓ | Full 的 PSNR 差 | SSIM 差 | LPIPS 差 |
| --- | --- | --- | --- | --- | --- | --- |
| 去掉噪声概率 | 23.52 | 0.23 | 0.59 | +2.54 dB | +0.28 | −0.22 |
| 去掉多径 | 25.95 | 0.50 | 0.38 | +0.11 dB | +0.01 | −0.01 |
| Full | **26.06** | **0.51** | **0.37** | 0 | 0 | 0 |

总体平均显示噪声概率分支的作用大于多径分支，符合散斑与饱和更普遍的解释。但“多径作用小”不能脱离场景组成。附录 Table 6（PDF 第 16 页）按城市多径较强/自然多径较弱的场景拆分；这是独立子集，不能与上一表混作同一总体。

| 子集 | 版本 | PSNR ↑（dB） | SSIM ↑ | LPIPS ↓ | Full − 去多径：PSNR / SSIM / LPIPS |
| --- | --- | --- | --- | --- | --- |
| 城市 | 去掉多径 | 25.25 | 0.49 | 0.37 | — |
| 城市 | Full | **26.06** | **0.51** | 0.37 | +0.81 dB / +0.02 / 0 |
| 自然 | 去掉多径 | 27.27 | 0.52 | 0.37 | — |
| 自然 | Full | 27.27 | 0.52 | 0.37 | 0 / 0 / 0 |

证据解释：多径建模的收益集中在确实有多径的场景，且城市子集的 LPIPS 在报告精度下没有改善。证据边界：没有噪声类型级真值、分解准确率或反射源定位误差，消融证明的是最终测量拟合收益，尚未验证每个分量都具有唯一物理含义。未报告多种子方差，也未进行同预处理、同预算的 GS 与 NeRF 完整因子对照。

#### 占据监督决定几何可用性，预处理与高斯表示都贡献增益

Boreas 非雪景，Table 3（PDF 第 7 页）。初始图评估与最终重建评估分组保留，防止把伪标签质量与模型输出当成相同对象。

| 被评估对象 | 版本 | RMSE ↓（m） | R-CD ↓ | Accuracy ↑ |
| --- | --- | --- | --- | --- |
| 初始占据图 | Radar Fields 预处理 | 3.40 | 0.12 | 0.90 |
| 初始占据图 | 本文预处理 | **1.81** | **0.04** | 0.90 |
| RadarSplat 输出 | 无占据图监督 | 1.86 | 0.23 | 0.30 |
| RadarSplat 输出 | 无频谱泄漏建模 | 2.05 | 0.05 | 0.90 |
| RadarSplat 输出 | Full | **1.81** | **0.04** | **0.91** |

| 对比，后者 − 前者 | RMSE 差（m） | R-CD 差 | Accuracy 差 | 解释 |
| --- | --- | --- | --- | --- |
| RF 初始图 → 本文初始图 | −1.59（−46.8%） | −0.08 | 0 | 距离改善，匹配比例不变 |
| 无占据监督 → Full | −0.05 | −0.19 | +0.61（61 个百分点，3.03×） | 小 RMSE 变化不能代表几何完全可用 |
| 无泄漏建模 → Full | −0.24 | −0.01 | +0.01（1 个百分点） | 传感器模糊先验有贡献 |

证据解释：去掉占据监督后，RMSE 看似接近完整模型，Accuracy 与 R-CD 却大幅恶化。不能只挑一个误差指标宣称“无需占据伪标签”。原文声称占据图使准确率约三倍，表格支持这一局部结论。

附录 Table 7（PDF 第 16 页）把两种占据图分别给两个表示，帮助分离预处理贡献。

| 场景表示 | 占据监督来源 | RMSE ↓（m） | R-CD ↓ | Accuracy ↑ |
| --- | --- | --- | --- | --- |
| Radar Fields | RF 占据图 | 3.03 | 0.29 | 0.59 |
| Radar Fields | 本文占据图 | 2.68 | 0.11 | 0.72 |
| RadarSplat | RF 占据图 | 1.83 | 0.05 | 0.90 |
| RadarSplat | 本文占据图 | **1.81** | **0.04** | **0.91** |

| 受控比较 | RMSE 差（m） | R-CD 差 | Accuracy 差 |
| --- | --- | --- | --- |
| RF：本文图 − RF 图 | −0.35 | −0.18 | +0.13（13 个百分点） |
| RadarSplat：本文图 − RF 图 | −0.02 | −0.01 | +0.01（1 个百分点） |
| 同用本文图：RadarSplat − RF | −0.87 | −0.07 | +0.19（19 个百分点） |

证据解释：更好的伪标签也能改善基线；但在相同占据图下，RadarSplat 仍有优势，故不能把全部结果归因于去噪。反过来，RadarSplat 对两种初始图的差异较小，不能把“必须有占据监督”和“必须使用本文去噪算法”混为一谈。证据边界：原文没有独立 LiDAR 教师或完全不依赖初始占据图的同质量方案；监督误差仍可能进入高斯几何。

#### 雨雪夜晚提供场景内支持，跨天气泛化仍未验证

Table 5（PDF 第 16 页），各天气/光照片段内留出测试帧。破折号表示作者因 LiDAR 雪景失真未报告该项几何评估。

| 条件 | PSNR ↑（dB） | SSIM ↑ | LPIPS ↓ | RMSE ↓（m） | R-CD ↓ | Accuracy ↑ |
| --- | --- | --- | --- | --- | --- | --- |
| 晴天 | 25.81 | 0.50 | 0.37 | 1.78 | 0.04 | 0.90 |
| 雪天 | 25.79 | 0.52 | 0.36 | — | — | — |
| 雨天 | 26.59 | 0.49 | 0.39 | 1.63 | 0.03 | 0.93 |
| 夜间 | 26.69 | 0.51 | 0.37 | 2.12 | 0.06 | 0.92 |

证据解释：这些片段中均能拟合雷达图，非雪景的占据指标也保持可用。不同片段的道路、物体和噪声同时变化，分数差不能解释为天气本身的因果效应。

![图 13：雪、雨、夜间的定性示例](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-13-p8.png>)

图 13（原文 Figure 13，PDF 第 8 页）：展示相机或 LiDAR 退化时的雷达输入、合成与占据。它支持恶劣条件中的示例可用性，不能证明“雷达完全不受天气影响”。证据边界：每个场景分别优化，没有晴天训练、恶劣天气零样本测试；雪景只有合成指标与定性几何，不能填写推测的重建误差。未做天气强度、跨设备或跨数据集系统评估。

#### 高斯初始化收益趋于饱和，效率证据仍不完整

Boreas 初始化消融，Tables 8–9（PDF 第 16 页）。原表未进一步列出这些消融的片段集合与重复方差。数量指初始高斯数，不是保证最终数不变。

| 初始高斯数量 | PSNR ↑（dB） | Accuracy ↑ | PSNR 相对前一档变化 |
| --- | --- | --- | --- |
| 5k | 25.31 | 0.88 | — |
| 10k | 25.79 | 0.90 | +0.48 dB |
| 20k | **26.06** | **0.91** | +0.27 dB |
| 30k | 26.05 | **0.91** | −0.01 dB |

| 初始尺寸（m） | PSNR ↑（dB） | Accuracy ↑ | PSNR 相对前一档变化 |
| --- | --- | --- | --- |
| 0.1 | 21.73 | 0.65 | — |
| 0.3 | 25.14 | 0.90 | +3.41 dB |
| 0.5（采用配置） | 26.06 | **0.91** | +0.92 dB |
| 0.7 | **26.20** | **0.91** | +0.14 dB |

证据解释：增加高斯覆盖与初始尺寸能缓解稀疏初始化，随后收益趋于平台。原文称所选尺寸处饱和，应理解为 Accuracy 不再改善且图像增益变小；较大尺寸的 PSNR 仍略高，所选配置并非全部指标严格最优。

| 效率项目 | 报告值 | 来源与缺失信息 |
| --- | --- | --- |
| 渲染速度 | 4.5 FPS，NVIDIA A6000 | Sec. 4.2，p.6；未给同硬件基线、统计波动或各分量耗时 |
| 雷达采集率 | 4 Hz | Sec. 6.3，p.13；不能据此认定端到端重建实时 |
| 单场景训练 | 3,000 次迭代 | Sec. 8.3，p.15；训练时间、显存、场景长度扩展未报告 |

证据边界：当前效率报告只支持指定配置的渲染吞吐，尚未证明在线 SLAM、长程地图更新或闭环系统实时运行。逐场景训练成本与动态扩展仍是后续部署的关键变量。

# Methodology

#### 总体架构

![图 2：RadarSplat 总体架构](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-2-p3.png>)

图 2（原文 Figure 2，PDF 第 3 页）：输入雷达图与位姿先产生噪声分类、多径源地图和占据监督。高斯功率渲染与多径渲染相加拟合含噪图像，另一路占据渲染拟合去噪地图。紫色箭头是两类监督，红箭头表示高斯优化。

从依赖关系看，系统有两个不同的表示：显式三维高斯集合负责目标回波及一般噪声，多径地图负责周期鬼影。噪声检测、去噪及多径参数拟合位于预处理；梯度训练主要更新高斯位置、形状与回波属性。原文没有给多径地图端到端联合优化的完整算法，也没有共享模型在新场景前馈预测高斯的训练过程。

“场景重建”依赖多个已知位姿的观测，二维图中的高度信息由跨视角变化和天线响应间接约束。训练不使用相机/深度教师：占据伪标签来自雷达自身；LiDAR 用于评估而非方法中的几何监督。位姿误差、去噪误判或初始占据漏检都会传到高斯表示。

#### 雷达功率模型与输入表示

每行是固定方位角上的距离—功率序列，距离 bin 为 $n$、对应距离为 $R_n$。单站雷达方程将目标雷达截面积（RCS）与接收功率联系起来：

<!-- source-eq: eq-1 -->
$$
P_r(n)=\frac{P_tG^2\lambda^2\sigma}{(4\pi)^3R_n^4L}.
\tag{1}
$$

$P_t$ 是峰值发射功率，$G$ 为天线增益，$\lambda$ 为波长，$L$ 为系统与传播损耗，$\sigma$ 是该距离内目标的总 RCS。距离四次方衰减与天线方向性是雷达渲染的重要结构；把所有像素视为相同强度的可见表面会丢失这一先验。这里的标量功率表达也意味着方法没有追踪复数相位和多条路径的相干叠加。

附录 Sec. 6.1（p.12）用单目标 FMCW（调频连续波）说明输入图的形成。线性 chirp 的带宽 $B$、时长 $T$ 给出斜率 $\mu$，发射与回波的频率差为 beat frequency：

<!-- source-eq: fmcw-defs -->
$$
\mu=\frac{B}{T},\qquad f_{\mathrm{beat}}=f_{\mathrm{tx}}-f_{\mathrm{rx}}.
$$

此处 $T$ 为 chirp 时长；后文 $\mathcal{T}$ 为传感器位姿，不混用。混频后的中频（IF）信号按原文写为：

<!-- source-eq: eq-13 -->
$$
\begin{aligned}
S_{\mathrm{IF}}(t)
&=s_{\mathrm{tx}}(t)\otimes s_{\mathrm{rx}}(t)
 =\cos(2\pi f_{\mathrm{tx}}t)\cos(2\pi f_{\mathrm{rx}}t)\\
&=\frac12\left[
\cos\bigl(2\pi(f_{\mathrm{tx}}-f_{\mathrm{rx}})t\bigr)
+\underbrace{\cos\bigl(2\pi(f_{\mathrm{tx}}+f_{\mathrm{rx}})t\bigr)}_{\text{由低通滤波去除}}
\right].
\end{aligned}
\tag{13}
$$

这是原文的简化单目标解释，并非含完整 chirp 相位、幅度和多普勒的回波模拟。低通滤波保留差频项；理想 range FFT 及频率到距离的转换为：

<!-- source-eq: eq-14 -->
$$
F(f)=\mathcal{F}\{S_{\mathrm{IF}}(t)\}
=\frac12\left[\delta(f-f_{\mathrm{beat}})+\delta(f+f_{\mathrm{beat}})\right].
\tag{14}
$$

<!-- source-eq: eq-15 -->
$$
D=\frac{cf}{2\mu}.
\tag{15}
$$

$c$ 为光速，$D$ 为距离，$\delta$ 为 Dirac 脉冲；FFT 幅值/归一化沿用原文。RadarSplat 从这些前端步骤之后的功率图开始，不重新生成 $S_{\mathrm{IF}}$。图像是连续功率值而非离散 token；没有语言对齐模块，空间以三维高斯表达，时间只用于跨帧建图，不包含动态物体状态转移。

传感器配置（Sec. 6.3，p.13）：Navtech CIR304-H 以 4 Hz 旋转扫描；方位采样 0.9°、距离分辨率 0.0596 m，水平与垂直 −3 dB 主瓣宽度均为 1.8°。垂直方向具有 cosec-squared fill-in 模式，可覆盖传感器平面下方至约 40°，故不能将垂直响应当作对称窄高斯。饱和是强回波造成的整体功率偏移；多径形成周期鬼影；散斑来自相干测量的颗粒状干涉背景。本文以近似统计/经验表示处理这些效应，不做全波电磁求解。

#### 频域噪声检测

对一条距离—功率序列 $x[n]$，再次沿距离轴做离散 Fourier 变换：

<!-- source-eq: eq-2 -->
$$
X[k]=\mathcal{F}\{x[n]\}
=\sum_{n=0}^{N-1}x[n]e^{-j\frac{2\pi}{N}kn}.
\tag{2}
$$

这里 $N$ 为该序列距离 bin 数，$k$ 为频率索引，$j$ 是虚数单位；后文 $N$ 又表示高斯数量，语境须区分。由于输入已经沿距离排列，此 FFT 的频率单位与距离倒数有关，不是直接估计目标速度。

饱和使波束出现明显直流项，作者定义：

<!-- source-eq: eq-3 -->
$$
C=\frac{|X[0]|}{\sum_{k=1}^{N-1}|X[k]|}.
\tag{3}
$$

多径的周期性则对应非零频率显著峰。正文检测条件为：

<!-- source-eq: noise-rules -->
$$
\begin{aligned}
\theta\in\Theta_{\mathrm{sat}}&\quad\text{若 }C>C_{\mathrm{th}},\\
\theta\in\Theta_{\mathrm{multi}}&\quad\text{若 }|X[k_m]|>A_{\mathrm{th}}
\ \land\ C>C'_{\mathrm{th}}.
\end{aligned}
$$

$k_m$ 是选出的显著峰索引；正文未给出峰搜索频段、排除 DC/对称峰的完整实现，不补造规则。$C_{\mathrm{th}}$、$C'_{\mathrm{th}}$ 和 $A_{\mathrm{th}}$ 为经验阈值。作者用稍宽松的 $C'_{\mathrm{th}}$ 筛多径，理由是多径常与饱和共现。附录 Sec. 7.1 却把多径条件写成 $C>C_{\mathrm{th}}$；本文保留正文有区分的写法，并以 Sec. 8.3 的两组阈值为配置依据。

![图 19：多径、饱和与正常波束的频域区别](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-19-p14.png>)

图 19（原文 Figure 19，PDF 第 14 页）：饱和的 DC 项、多径的非零峰与正常波束的谱形不同。这是可解释的噪声检测先验，但频谱峰也可能来自真实重复结构；固定阈值的误判会同时影响多径源地图与占据监督。原文没有检测 Precision/Recall 或阈值敏感性曲线。

#### 多径源建图与新视角合成

检测到周期峰后，将其换算为距离轴空间频率与源距离（Sec. 3.3，p.4）：

<!-- source-eq: eq-4 -->
$$
f_m=\frac{k_m}{N\Delta r}\quad(\mathrm{m}^{-1}).
\tag{4}
$$

<!-- source-eq: eq-5 -->
$$
d_m=\frac1{f_m}\quad(\mathrm{m}).
\tag{5}
$$

$\Delta r$ 为距离分辨率。这个步骤假设周期与多径源距离有可利用的关系；它不是通用路径追踪。结合方位角 $\theta_m$ 与已知位姿 $\mathcal{T}$，估计源位置 $\boldsymbol\mu$、出现该多径的视角 $\theta_{\mathrm{view}}$ 和观察距离 $r_{\mathrm{view}}$。

用峰幅值和相位合成周期信号：

<!-- source-eq: eq-6 -->
$$
x_m[n]=\frac1N|X[k_m]|\cos\left(\frac{2\pi}{N}k_mn+\angle X[k_m]\right).
\tag{6}
$$

再通过反射幅度 $A_m$ 与指数衰减率 $\gamma_m$ 控制功率：

<!-- source-eq: eq-7 -->
$$
x'_m[n]=A_me^{-\gamma_m n}x_m[n].
\tag{7}
$$

$A_m$、$\gamma_m$ 用原始该波束功率 $x[n]$ 的最小二乘拟合估计。Eq. (6) 是原文的粗略单峰重构，不能自动解释成完整实信号 IFFT；对称频率、基线与非负功率约束的实现未完整展开。源地图储存：

<!-- source-eq: eq-8 -->
$$
\mathcal{M}=\left\{M_i:
(\boldsymbol\mu^i,\theta_{\mathrm{view}}^i,r_{\mathrm{view}}^i,A_m^i,\gamma_m^i)
\mid i=1,\ldots,l\right\}.
\tag{8}
$$

$l$ 为源数量。新视角按观察距离和角度差门控，再用新 $d_m$ 更新 Eq. (4)–(7)：

<!-- source-eq: multipath-gate -->
$$
\Delta r_{\mathrm{view}}<r_{\mathrm{th}}
\ \land\ \Delta\theta_{\mathrm{view}}<\theta_{\mathrm{th}},
\qquad I_M=\Psi(\mathcal{M},\mathcal{T}).
$$

$\Psi$ 表示多径图渲染；$r_{\mathrm{th}}$ 与 $\theta_{\mathrm{th}}$ 只允许相近观察条件激活多径源。原文没有展开源聚合/去重规则、跨视角相位更新、遮挡与多次反射路径的通用求解。因此，该模块更接近可迁移的局部周期伪影模型，而不是从材料参数推导的任意视点电磁模拟。

![图 5：多径合成与去噪分支](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-5-p5.png>)

图 5（原文 Figure 5，PDF 第 5 页）：同一波束在上支估计周期多径，在下支提取强目标衰减区域；二者分别服务于测量合成与占据监督。它显示为何“去噪后的几何”与“含噪的生成结果”可以同时优化。

#### 去噪与初始占据监督

只对检测到的噪声方位做特殊处理，噪声集合为：

<!-- source-eq: noise-union -->
$$
\theta_{\mathrm{noise}}\in\Theta_{\mathrm{sat}}\cup\Theta_{\mathrm{multi}}.
$$

附录 Sec. 7.2（p.14）先平滑距离功率，降低高频噪声对区域选择的干扰：

<!-- source-eq: eq-19 -->
$$
G_{\sigma_s}(n)=\frac1{\sqrt{2\pi\sigma_s^2}}
 e^{-\frac{n^2}{2\sigma_s^2}}.
\tag{19}
$$

<!-- source-eq: eq-20 -->
$$
x_{\mathrm{smooth}}[n]=(x[n]*G_{\sigma_s}).
\tag{20}
$$

$*$ 表示卷积。原文称 $\sigma_s$ 为 variance，但此公式以 $\sigma_s^2$ 入指数和归一化，其数学角色是标准差；实现参数设为 5 bins。以下保留符号，不把这一命名误差扩散为量纲错误。

Algorithm 1 在平滑后的单个全局峰两侧寻找单调衰减区：

<!-- source-eq: algorithm-1 -->
$$
n_{\max}=\operatorname*{arg\,max}_n\,x_{\mathrm{smooth}}[n],
\qquad n_s\leftarrow n_{\max},\quad n_e\leftarrow n_{\max}.
$$

随后严格按原算法推进：当 $n_s>0$ 且 $x_{\mathrm{smooth}}[n_s-1]\le x_{\mathrm{smooth}}[n_s]$，向左移一个 bin；当 $n_e<\operatorname{length}(x_{\mathrm{smooth}})-1$ 且 $x_{\mathrm{smooth}}[n_e+1]\le x_{\mathrm{smooth}}[n_e]$，向右移一个 bin。返回 $(n_s,n_e)$，将保留区之外的功率置零。原文未明确边界 bin 的开闭约定，复现时应核对实现。

这一归纳偏置假设最强峰附近的衰减区更可能对应真实目标，因而可能牺牲同波束中较弱或较远的真实目标。不是简单减去估计多径就能自动得到所有真实回波。

Sec. 7.3（p.14）用 10 帧窗口按位姿建立局部地图，计算各 grid 的平均功率，再用 $p_{\mathrm{th}}=0.15$ 二值化获得 $I_{\mathrm{occ}}$。邻帧融合可缓解遮挡，不能恢复在所有训练观测中都不可见的对象。该图是雷达自身生成的伪标签，训练会继承去噪与窗口融合的偏差。作者未完整展开网格分辨率、概率更新公式、窗口是否只向过去取帧，以及留出测试帧是否参与预处理建图；不能宣称这些细节已排除信息泄漏。

#### 高斯属性与占据噪声解耦

Sec. 3.5（p.5）采用 $N$ 个三维高斯：

<!-- source-eq: eq-9 -->
$$
\mathcal{G}=\left\{G_i:(\boldsymbol\mu_i,q_i,S_i,\sigma_i)
\mid i=1,\ldots,N\right\}.
\tag{9}
$$

$\boldsymbol\mu_i$ 为三维均值，$q_i$ 为旋转四元数，$S_i$ 为缩放向量，$\sigma_i$ 为功率返回比。旋转与缩放决定高斯协方差与空间形状。只有高斯表示真实物体时，功率返回比才被解释为 RCS；本文允许高斯也表示噪声。

基线将返回比拆成占据概率 $\alpha_i$ 与反射率 $\rho_i$ 的乘积，本文引入噪声概率 $\eta_i$：

<!-- source-eq: power-old-sh -->
$$
\sigma_i^{\mathrm{RF}}=\alpha_i\rho_i,
\qquad \rho_i=\operatorname{SH}(\theta_{\mathrm{view}}).
$$

<!-- source-eq: eq-10 -->
$$
\sigma_i=\rho_i\min(\alpha_i+\eta_i,1).
\tag{10}
$$

SH 是视角相关球谐函数。这里 $\sigma_i$ 与上一小节平滑宽度 $\sigma_s$ 含义完全不同；$\rho_i$ 表示反射率，$\alpha_i$ 是几何占据，$\eta_i$ 允许非占据区域仍产生回波。它解除“有功率就必须有物体”的错误绑定；代价是新增解释自由度，$\alpha$ 与噪声分量需要占据监督才能稳定区分。

原文称噪声具有视角依赖，但仅明确给出 $\rho_i$ 的 SH 表达，没有单独展开 $\eta_i$ 的视角参数化。Sec. 3.5 称正则让两概率“和为一”，Sec. 3.6 实际只惩罚和超过一；因此应理解为上界约束，不是归一化混合模型。也未充分规定概率参数变换、反射率非负约束和噪声分布随重复采样变化的机制。

#### 笛卡尔到球坐标转换

高斯先变换到当前雷达坐标系，再按 Sec. 8.4（p.15）映射到距离、方位与俯仰。转换函数补全了 Sec. 3.5.1 的球坐标定义：

<!-- source-eq: spherical-F -->
<!-- source-eq: eq-21 -->
$$
\boldsymbol\mu_{\mathrm{spherical}}
=\begin{bmatrix}
r\\
\theta\\
\phi
\end{bmatrix}
=F(x,y,z)
=\begin{bmatrix}
\sqrt{x^2+y^2+z^2}\\
\operatorname{atan2}(y,x)\\
\arcsin(z/r)
\end{bmatrix}.
\tag{21}
$$

均值作非线性映射，协方差用一阶 Jacobian 传播：

<!-- source-eq: eq-22 -->
$$
\Sigma_{\mathrm{spherical}}=J\Sigma J^T.
\tag{22}
$$

<!-- source-eq: eq-23 -->
$$
J=\begin{bmatrix}
\dfrac{x}{r}&\dfrac{y}{r}&\dfrac{z}{r}\\
-\dfrac{y}{x^2+y^2}&\dfrac{x}{x^2+y^2}&0\\
-\dfrac{xz}{r^2\sqrt{r^2-z^2}}&
-\dfrac{yz}{r^2\sqrt{r^2-z^2}}&
\dfrac{\sqrt{r^2-z^2}}{r^2}
\end{bmatrix}.
\tag{23}
$$

$\Sigma$ 为笛卡尔协方差，$J$ 在该高斯均值处求值。这是一阶局部近似，并不保证大型或近传感器高斯在球坐标下仍精确为高斯；靠近原点或极轴时分母也会出现数值问题。尺寸正则限制变形范围，近车体掩码减少部分异常测量，但原文没有完整的坐标奇异点处理策略。球坐标形状误差会进入俯仰积分与最终二维功率。

#### 俯仰投影与方位卷积

![图 20：雷达渲染的三个阶段](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-20-p16.png>)

图 20（原文 Figure 20，PDF 第 16 页）：先把高斯投影到距离—方位平面，按俯仰天线响应累加；再沿方位卷积，最后沿距离模拟频谱泄漏。图中中间尺寸体现先高分辨率积分再下采样的结构。

**俯仰投影。** Sec. 3.5.1 对相同距离与方位上的高斯沿俯仰轴累加，不采用视觉 3DGS 的标准遮挡透明度合成。回波功率为：

<!-- source-eq: eq-11 -->
$$
P_r(\theta,n)
=\sum_{\phi_i}^{i}
\frac{P_t\,G(\phi_i)^2\,\sigma_i}{(4\pi)^3R_n^4}.
\tag{11}
$$

求和记号沿用原文，含义是该距离与方位处不同俯仰高斯的加权累计；$G(\phi_i)$ 即俯仰方向图 $G_\phi$。$\lambda$ 与 $L$ 因固定传感器下为常量而省略。结果为 $I_{\mathrm{Elev}}$。这一操作保留天线垂直响应，却把高度积分到二维观测中，构成高度不可辨识的来源；强反射遮挡并未因此自动解决。

**方位投影。** 扫描间隔小于主瓣宽度，同一波束包含附近方位的回波。作者以 $Q$ 倍方位分辨率先渲染，再用天线加权的一维卷积下采样（Sec. 3.5.2、8.2）：

<!-- source-eq: render-shapes -->
$$
I_{\mathrm{Elev}}\in\mathbb{R}^{HQ\times W},
\qquad I_{\mathrm{Azi}}\in\mathbb{R}^{H\times W}.
$$

卷积沿方位轴，核宽 $2Q$、步长 $Q$，权重依据 $G_\theta(\theta)$；补充材料明确使用 circular padding，以保持 360°边界连续。采用 $Q=10$ 时，中间图为 4000×839，输出为 400×839。这里 $W$ 是图像宽度，与占据建图的帧窗口符号重用，不能误当同一量。

![图 17：俯仰与方位天线增益](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-17-p13.png>)

图 17（原文 Figure 17，PDF 第 13 页）：侧面与俯视方向图不同，垂直方向具有向下填充的增益形态。它解释了为什么渲染不能只用一个各向同性模糊核。方位卷积提高与设备测量的一致性，也降低角分辨率；跨设备需要更换方向图与扫描设置。

#### 频谱泄漏近似

有限时长采样使理想点目标的频谱能量扩散至邻近距离。Sec. 6.2（p.12）按原文写出未加窗响应：

<!-- source-eq: eq-16 -->
$$
\mathcal{F}(f_{\mathrm{IF}}(t))=\operatorname{sinc}(\omega T_s).
\tag{16}
$$

$T_s$ 为采样时长，$\omega=2\pi f$。原文在此使用 $f_{\mathrm{IF}}(t)$ 而不是此前的 $S_{\mathrm{IF}}(t)$，且 sinc 参数约定未统一，故把它视为泄漏形状说明，不能直接视作已校准的完整幅度谱。

Navtech 使用 Hamming 窗，原文给出的变换是三项 sinc 的组合：

<!-- source-eq: eq-17 -->
$$
\begin{aligned}
\mathcal{F}\bigl(W_{\mathrm{Hamming}}(f(t))\bigr)
=T_s\Biggl[
&0.54\operatorname{sinc}\left(\frac{\omega T_s}{2\pi}\right)\\
&-0.23\sum_{k=\pm1}
\operatorname{sinc}\left(\frac{\omega T_s+2k\pi}{2\pi}\right)
\Biggr].
\end{aligned}
\tag{17}
$$

该加窗响应比未加窗旁瓣低，作者以高斯近似其主瓣模糊，避免在渲染器中完整模拟前端 FFT。原文所取宽度为：

<!-- source-eq: eq-18 -->
$$
f_w=\frac{2\pi}{T_s}.
\tag{18}
$$

再将宽度按 Eq. (15) 转到距离 $d_w$，定义：

<!-- source-eq: spectral-width -->
$$
\sigma_w=\frac{0.5d_w}{3},
\qquad \text{近似响应}\sim\mathcal{N}(0,\sigma_w^2).
$$

论文称 $\sigma_w$ 为 variance，但公式中它是标准差；“99%覆盖宽度”是作者的近似说明。报告 $T_s=565\,\mu\mathrm{s}$、chirp 斜率 $\mu=1.6\times10^{12}$，得到 $d_w\approx1.04\,\mathrm{m}$，采用 $\sigma_w=0.17\,\mathrm{m}$。Eq. (18) 的 $2\pi$ 与角频率记号有关，而 Eq. (15) 用普通频率；原文两处单位约定不够明确。复现时应优先核对采样/窗函数实现和实测点扩散函数，不静默改写作者数值。

![图 15：Hamming 加窗响应的高斯近似](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-15-p13.png>)

图 15（原文 Figure 15，PDF 第 13 页）：理想峰、有限采样 sinc、加窗响应与高斯近似依次排列。本文用平滑近似保留主瓣展宽，省略真实旁瓣与相位结构，适用于当前功率图拟合，不能保证迁移到不同窗函数或其他雷达前端。

Figure 20 把距离向平滑核和卷积关系明确写为：

<!-- source-eq: spectral-kernel -->
$$
G_{\sigma_w}(n)=\frac1{\sqrt{2\pi\sigma_w^2}}
 e^{-\frac{n^2}{2\sigma_w^2}},
\qquad f'=f*G.
$$

此处 $f$、$f'$ 是距离向输入/平滑后信号，$G$ 是高斯核；它们不是前述普通频率或天线增益。用于离散图像时，距离坐标与 bin 坐标须一致，物理宽度按 $\Delta r$ 换成 bin 宽度，不能直接把以米计的参数当作 bin 数。原文示意图未展开这一离散化步骤。

#### 完整渲染与逆渲染

Sec. 3.5.4 的 $\Pi$ 汇总高斯的俯仰投影、方位卷积与距离平滑。替换被渲染的属性即可得到不同输出；多径通过 $\Psi$ 另行产生：

<!-- source-eq: render-outputs -->
$$
\begin{aligned}
I_\sigma&=\Pi_\sigma(\mathcal{G},\mathcal{T}),
& I_\alpha&=\Pi_\alpha(\mathcal{G},\mathcal{T}),\\
I_{\mathrm{target}}&=\Pi_{\rho\alpha}(\mathcal{G},\mathcal{T}),
& I_{\mathrm{noise}}&=\Pi_{\rho\eta}(\mathcal{G},\mathcal{T}),\\
I_M&=\Psi(\mathcal{M},\mathcal{T}),
& I_{\mathrm{Full}}&=I_{\mathrm{target}}+I_M+I_{\mathrm{noise}}.
\end{aligned}
$$

$I_\alpha$ 在 Eq. (11) 中用占据 $\alpha$ 替代功率比 $\sigma$，供占据损失与阈值化使用；$\rho\alpha$ 和 $\rho\eta$ 则分别表示目标与一般噪声的功率贡献。按照 Figure 2 的前向路径，完整合成是高斯功率与多径相加。Figure 9 把完整图也标为 $\Pi_\sigma$，与正文把它用于高斯功率分量的符号略有混用，故此处区分 $I_\sigma$ 与 $I_{\mathrm{Full}}$。

Eq. (10) 在 $\alpha+\eta\le1$ 时允许线性分拆；若训练时总和超过上界，截断后的 $\sigma$ 与未截断的两分量之和不再严格相等。正则只惩罚越界，并非硬保证。逆渲染图因此应理解为模型内部归因，而非有独立真值验证的噪声分解。

![图 9：目标、多径与一般噪声的分解](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-9-p7.png>)

图 9（原文 Figure 9，PDF 第 7 页）：一般噪声分量包含散斑与饱和，多径由另一地图输出。定性结果表现出可解释分工，但未验证唯一性或分量级定量精度。附录 Sec. 9.6 还提到筛除低占据、高噪声高斯生成更清晰的反射率图，未给具体筛选阈值。

新位姿推理先按门控激活多径源，再渲染高斯与所选属性。需要几何时输出占据图；需要数据合成时输出完整含噪测量；不需要重新计算训练损失。该过程在已经优化的同一静态场景内运行，不是无需观测的场景创造或动态预测。

#### 训练策略与数据构建

Sec. 3.6（p.6）的目标同时监督含噪图和占据图：

<!-- source-eq: eq-12 -->
$$
\mathcal{L}=\lambda_1\mathcal{L}_{l1}
+\lambda_2\mathcal{L}_{\mathrm{ssim}}
+\lambda_3\mathcal{L}_{\mathrm{occ}}
+\lambda_4\mathcal{L}_{\mathrm{size}}
+\lambda_5\mathcal{L}_{\mathrm{reg}}.
\tag{12}
$$

$\mathcal{L}_{l1}$ 是合成图与 $I_{\mathrm{gt}}$ 的 L1 误差；$\mathcal{L}_{\mathrm{ssim}}$ 描述结构相似监督；$\mathcal{L}_{\mathrm{occ}}$ 是 $I_\alpha$ 与预处理伪标签 $I_{\mathrm{occ}}$ 的 L1 误差。原文将 SSIM 项称为 score，没有明确写出是否取 $1-\mathrm{SSIM}$、符号与归约方式，不凭习惯补造精确损失。

两个正则的作用为：

<!-- source-eq: reg-constraint -->
$$
\mathcal{L}_{\mathrm{reg}}=\operatorname{ReLU}(\alpha+\eta-1),
\qquad \text{尺寸限制目标： }s\le s_{\max}.
$$

前者惩罚两概率之和超过一；后者限制高斯尺寸，降低球坐标一阶近似的失真。$s$ 与 $s_{\max}$ 表示尺寸及允许上限，原文没有完整展开 $\mathcal{L}_{\mathrm{size}}$ 的惩罚形式、$s_{\max}$ 数值，以及跨高斯归约方式。因此该不等式是原文约束目标的表达，不是自行补出的具体损失函数。

Sec. 8.1–8.3（pp.14–15）的初始化与主要设置汇总如下，后续符号不沿用此前 FFT 的 $N$ 或帧窗口 $W$：

<!-- source-eq: init-config -->
$$
\begin{aligned}
N_{\mathrm{init}}&=2\times10^4,
&s_{\mathrm{init}}&=0.5\,\mathrm{m},
&\alpha_{\mathrm{init}}&=\eta_{\mathrm{init}}=0.1,\\
(\lambda_1,\lambda_2,\lambda_3,\lambda_4,\lambda_5)
&=(0.8,0.2,5,10^2,10^2),\\
(C_{\mathrm{th}},A_{\mathrm{th}},C'_{\mathrm{th}})&=(0.21,0.3,0.2),\\
r_{\mathrm{th}}&=0.5\,\mathrm{m},
&\theta_{\mathrm{th}}&=10^\circ,
&Q&=10.
\end{aligned}
$$

训练逐场景进行，共 3,000 次迭代；高斯随机初始化，SH level 为 10。输入裁到 50 m，图像为 400×839，近车体 2.5 m 掩码不参与误差计算。原文没有完整报告优化器、学习率日程、SH level 的具体阶数/实现约定、增密剪枝规则、最终高斯数量与占据输出的全部归一化细节，不将其他 3DGS 的默认做法写成本文事实。

方法的监督结构可以概括为：先由雷达自身建立占据标签，再让同一组高斯既拟合含噪功率又拟合去噪几何。它没有视觉教师造成的输入模态差异，但预处理可使用跨帧信息，未知位姿和在线因果窗口下的训练/推理一致性尚未验证。定量协议也没有明确给出预处理严格只用训练帧的实现细节，复现应单独审计。

# My Notes

#### 文章亮点

**最有价值的设计是把“占据”与“可产生回波”区分。** 雷达中噪声并不是可以随意删除的坏数据：合成器必须复现它，地图则应避免把它实体化。占据监督和噪声通道为这两个任务提供不同出口，Table 2 与 Table 3 分别支持测量拟合和几何约束的必要性。

多径从三维高斯中分离出来，采用可解释的频谱检测、周期参数和视角门控，避免要求一个通用反射率函数吞下所有鬼影。它的适用范围有限，却为“场景表示 + 传感器特有伪影生成器”的模块化设计提供了具体例子。

作者把设备天线方向图、方位采样与距离点扩散纳入可微渲染，体现了传感器先验对表示学习的价值。泄漏消融说明测量模糊并非只能依靠高斯任意变大来解释。

附录的占据图互换实验比简单完整模型/删模块更有说服力：更好的预处理也帮助基线，同监督下本文仍占优势。它使“预处理变好”和“场景表示变好”能够部分分开讨论，而不只是展示整体数值领先。

#### 不足之处

**三维恢复的可辨识性和测量分解的物理真实性仍不足。** 俯仰积分压缩了高度，同一二维测量可能由不同高度/形状解释；占据指标是二维投影，三维只给定性图。噪声分量则没有独立标签，$\alpha$、$\eta$ 与视角反射率可能相互补偿。更高 PSNR 不足以验证“源位置正确、真实目标正确、噪声物理正确”这三个主张。

评测真值与输入存在关联：弱雷达响应的 LiDAR 点被过滤，可能降低评估范围内的漏检惩罚；也可能合理地排除当前传感器不可见对象。两种解读需要通过“完整几何真值”和“雷达可见真值”双轨评测区分。这里不把筛选认定为作弊，但也不把结果当成无条件全场景重建精度。

逐场景相邻帧留出对局部插值有意义，对未见场景、跨雷达前端、远离训练轨迹的视点与动态交通仍缺证据。噪声阈值、视角门控和高斯泄漏宽度与当前设备耦合；尚未验证跨设备无需重新调参。

去噪保留单个全局最大峰的衰减区域，可能损伤多目标波束的弱目标；跨帧占据伪标签也可能把遗漏固化成“无占据”。论文没有逐目标可见性、噪声检测错误或伪标签不确定性分析。

![图 22：遮挡导致的占据缺失](<../Assets/RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes/figure-22-p17.png>)

图 22（原文 Figure 22，PDF 第 17 页）：目标在多数训练视点被遮挡，最终占据缺失。作者明确承认遮挡限制；仅做功率累计不能替代可见性推断，雷达具有穿透与反射能力也不意味着无条件看到所有物体。

当前只处理静态物体，不包含多普勒、动态目标姿态或多传感器时序同步；动态高斯场景图只是未来计划。数据合成的下游价值也未用感知训练或闭环任务验证。训练耗时与实时更新成本未报，渲染 FPS 不能替代系统延迟。

复现规格仍有缺口：最大高斯尺寸的惩罚、SSIM 损失符号、概率/功率非负约束、FFT 峰搜索、源去重、相位更新与帧窗口细节未充分展开。若继续此路线，应先补齐这些约定，并检查附录频率单位与标准差命名；笔记中的公式核对不等于算法已能无歧义复现。

#### 研究启发

1. **验证三维信息到底来自哪里。** 在有三维真值的同一静态场景中比较单高度约束、自由三维高斯与显式高度先验，系统改变传感器高度/俯仰和轨迹基线；同时报二维占据、三维 CD、垂直 RMSE 与未见高度视点误差。问题是增加三维自由度是否恢复真实高度，还是只产生可渲染但不唯一的解释。
2. **让占据伪标签表达可见性与置信度。** 对比当前硬二值标签、跨帧置信占据和带未知状态的监督；按遮挡、弱目标、多目标波束分组评估 Precision/Recall 与校准误差。检验“低功率/未观测”是否被错误等同于自由空间，以及保留弱目标的代价。
3. **独立验证测量分解。** 在可控墙面/角反射器场景获得多径与饱和条件，再对比周期源模型、几何射线模型和无源噪声残差；测源定位误差、分量功率误差、移除反射面后的分解一致性，以及跨视点分解稳定性。将可解释的图像分工转化为可被实验否证的物理归因。
4. **从固定设备模糊转向可校准响应。** 跨窗函数、距离分辨率与扫描雷达设备比较固定高斯核、实测点扩散函数与可学习但受物理约束的核；测试少量校准/零样本迁移下的 PSNR、占据误差和弱目标检出。判断设备先验与场景反射率是否被错误混合。
5. **做严格的表示与预处理因子实验。** 在同一训练帧、同一占据图和同预算下对比 NeRF/GS、噪声概率开关、多径开关及占据监督来源；报告多种子方差、最终高斯数量、显存与渲染时间。问题是增益分别来自显式几何、噪声出口、监督质量还是计算配置。
6. **把邻帧插值升级为真正外推评测。** 严格只用训练帧生成伪标签，设置连续长段留出、偏离训练轨迹的新路线与跨天气复访，并同时评估完整 LiDAR 真值和雷达可见真值。以覆盖率、新视点距离和遮挡程度绘制性能退化，检验新视角能力的实际范围。
7. **向动态功率与多普勒联合生成扩展。** 将静态背景与物体级动态高斯分别建模，比较只拟合功率图和联合拟合速度/相位相关表征；用速度误差、对象轨迹一致性、鬼影关联与长时间占据误差判断动态可辨识性。不同扫描雷达未必提供相同原始数据，须先明确可获得的测量，而不是给现有图像虚构 Doppler 真值。
8. **测量合成数据是否真正改善任务。** 用真实、合成、真实+合成三种等预算训练设置，并对比“完整噪声”“仅目标”“随机经验噪声”；评估真实恶劣天气下的检测/占据/里程计，以及不确定性校准和尾部失效。这样才能判断拟合噪声外观是否带来泛化，而不是只改善重建分数。
9. **探索与生成世界模型的显式接口。** 将生成的场景几何和 RadarSplat 的传感器渲染器连接，比较直接生成雷达图与先生成场景后渲染；评估相机—雷达几何对齐、跨轨迹一致性与真实域任务收益。问题相关：[[WorldSplat- Gaussian-Centric Feed-Forward 4D Scene Generation for Autonomous Driving]]。二者可讨论“生成场景—生成测量”的接口，但本论文没有验证这种融合，更没有给出可直接替代的统一高斯属性。

#### 总体评价

这篇论文最可信的结论是：在 Boreas 选定静态片段、已知位姿、逐场景训练与邻近帧留出的设置内，显式高斯加上占据/噪声分离、多径源模型和设备响应近似，能够更好地拟合含噪扫描雷达图，并改善雷达可见区域的二维鸟瞰几何。其贡献主要是**雷达特有的场景表示与可微测量生成方法**，不是通用生成基础模型或完整电磁模拟器。

现有证据尚不足以证明完整三维几何达到 LiDAR 水平、分解分量具有唯一物理真值、模型可跨场景/设备直接泛化，或合成数据可以改善动态闭环驾驶。后续项目最值得继承的是“共享场景表示中区分占据与测量贡献、另设传感器响应和伪影机制”的研究路线；具体阈值与周期多径近似需要重新校准和独立验证。

# References

Kung, P.-C., Harisha, S., Vasudevan, R., Eid, A., & Skinner, K. A. (2025). *RadarSplat: Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes* (arXiv:2506.01379v1). arXiv. https://doi.org/10.48550/arXiv.2506.01379

- 版本来源：Zotero `WCLM6FDL` 的本地附件 `TDNF8QL3`，arXiv v1，正文与补充材料共 17 页。[Zotero 条目](zotero://select/library/items/WCLM6FDL)。
- 原文项目页：[RadarSplat](https://umautobots.github.io/radarsplat/)。本文只记录 PDF 报告的项目入口，不推断后续发布状态。
- 证据定位：主结果 Table 1（p.6）；消融 Tables 2–3（p.7）；Precision/Recall Table 4（p.15）；条件分组与补充消融 Tables 5–9（p.16）；方法 Sec. 3、6–8；限制 Sec. 5、10。
- 整理日期：2026-10-11。状态：AI精读草稿，待人工复核。
