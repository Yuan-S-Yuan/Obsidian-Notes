---
title: "GWM: Towards Scalable Gaussian World Models for Robotic Manipulation"
citekey: "luGWMScalableGaussian2026"
zotero: "zotero://select/library/items/5K4U7Y2A"
doi: ""
year: 2025
journal: "Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)"
code: "https://gaussian-world-model.github.io/"
institution: "Tsinghua University；State Key Laboratory of General Artificial Intelligence, BIGAI；Nanyang Technological University"
state: "AI精读草稿，待人工复核"
---

# Summary

#### 研究背景

机器人操作的真实交互成本高，因此世界模型希望把部分试错移入可学习的预测环境。已有图像世界模型能生成视觉上合理的未来，并用于策略表征或模型强化学习，但操作任务关心的往往是夹爪、物体和接触面之间的细小空间关系：画面相似，并不意味着抓取位置正确，更不意味着预测遵守接触物理。

三维高斯泼溅（3D Gaussian Splatting，3D-GS）同时保留显式空间结构和可渲染外观，适合作为这一接口。然而，传统 3D-GS 的逐场景离线优化不适合在线策略迭代；不同场景产生的高斯数量也不一致，不能直接作为固定长度时序模型的输入。GWM 的切入点是把**前馈三维重建、集合压缩与动作条件生成**接成一条可复用链路，而不是为每个机器人场景单独拟合动态重建。（正文 §§1–3，PDF pp.2–5）

#### 研究问题

如何在不显式提供相机位姿、主要依赖 RGB 观测的条件下，通过可渲染的三维高斯状态，学习动作驱动的场景演化，并使其真正改善机器人策略？关键挑战有三项：将不定长高斯集合压缩为保留操作细节的连续潜变量；在噪声尺度变化下稳定学习未来状态分布；让预测能力分别服务于离线模仿学习和在线模型强化学习。

这里的“三维”首先指模型内部状态和渲染接口具有显式空间结构，不应直接扩大为已获得可辨识的物理参数、持久物体身份或严格的接触动力学。

#### 核心思路

首先，Splatt3R 依托 MASt3R 的点图预测，将单幅或双视图 RGB 观测提升为三维高斯集合，避免逐场景优化。然后，三维高斯自编码器用最远点采样选择空间查询，通过交叉注意力把高斯集合压缩为固定长度潜表示，并以几何重建和渲染重建共同约束信息保留。

在这一连续潜空间中，扩散 Transformer（Diffusion Transformer，DiT）以历史状态、动作和噪声时间为条件去噪，生成下一时刻状态，再解码为可渲染高斯。EDM 预条件使网络在不同噪声尺度下学习适当的信号与噪声组合。离线模仿学习读取首次去噪后的预测特征，在线强化学习则额外学习奖励模型，用想象轨迹补充真实交互数据。

**总结概括：** GWM 的技术逻辑是先把 RGB 预测问题转换为具有空间结构的集合生成问题，再以压缩潜空间控制预测成本，最后把同一动态表征用于策略特征与想象环境。它提供了三维生成世界模型促进操作学习的初步实证，而其物理一致性、跨域泛化和大规模扩展能力仍需独立评测。

来源范围：主文依据用户选定的 Zotero 条目 `5K4U7Y2A`，附件 `EP8PGBIV` 的完整索引全文及本地 12 页原始 PDF；已逐页核对方法、实验表格和重要图。方法补充来自 [CVF 官方两页补充材料](https://openaccess.thecvf.com/content/ICCV2025/supplemental/Lu_GWM_Towards_Scalable_ICCV_2025_supplemental.pdf)，并与本地 arXiv v2 附件 `5IKLF4XZ` 的第 13–14 页交叉核对。正文页码均指选定会议版的物理 PDF 页码；附录单独按补充 PDF 计页。所选条目没有附注或 PDF 批注。

版本说明：Zotero 条目及引用键写作 2026，但 [CVF 官方书目](https://openaccess.thecvf.com/content/ICCV2025/html/Lu_GWM_Towards_Scalable_Gaussian_World_Models_for_Robotic_Manipulation_ICCV_2025_paper.html)为 ICCV 2025，pp.9263–9274。因此笔记年份使用 2025，同时保留用户选定条目的 item key 和原引用键；未修改 Zotero。`code` 字段记录论文给出的项目入口，不代表本笔记已验证代码、权重和训练配方的完备性。以下分别标明论文报告、证据解释与个人评价。

# Key Findings

**实验设置与比较边界**

| 实验 | 数据、任务与划分 | 基线与指标 | 关键设置及定位 |
|---|---|---|---|
| 未来场景预测 | Meta-World、FRANKA-PNP；人类示范训练，验证集未见动作轨迹条件预测 | iVideoGPT；FVD↓、PSNR↑、SSIM↑、LPIPS↓ | SSIM、LPIPS 均乘以 100 报告；验证轨迹数量、独立测试集和长时域协议未完整说明；§4.1、Table 1、Figs.3–4，p.6 |
| 多任务模仿学习 | RoboCasa 的 24 项厨房原子任务；每任务 H-50 人类示范或 G-3000 生成示范 | BC-transformer vs GWM 特征；成功率 %↑ | 每项评测 50 episodes，不同 floor plans/styles；正文未充分交代训练与评测场景组合的隔离规则；§4.2、Table 2，pp.6–7 |
| 模型强化学习 | Meta-World 6 项操作任务；同 context、horizon 和交互预算 | iVideoGPT、DrQ-v2、DreamerV3，以及带 PT 的曲线；成功率 %↑ | 最多 100,000 环境 steps；3 seeds；每数据点 20 episodes，阴影为 95% CI；§4.3、Fig.5，p.7 |
| 真实部署 | FRANKA-PNP 单一“拿杯放盘”任务；30 条示范，20 次试验 | RGB Diffusion Policy vs GWM 特征；成功次数/总次数、成功率 %↑ | 改变初始位置、物体位置及 distractor 条件；§4.4、Table 3、Fig.6，p.8 |
| 组件消融 | RoboCasa PnP CabToCounter，Human-50 | 图像 DiT、加入 GS、再加入 3D VAE；重建指标与成功率 | 单任务、单数据设置；Table 4，p.8；表中成功率与 Table 2 同名任务的数值存在差异，控制设置未解释完整 |

FVD 衡量视频特征分布距离，并非接触物理误差；PSNR 衡量像素重建，SSIM 与 LPIPS 分别刻画结构和感知相似性。所有指标都不能替代三维位姿、穿透、碰撞或作用力评测。论文未完整报告模型参数量、训练硬件、端到端吞吐与推理时延，因而下文不把“效率/可扩展”解释为已验证的部署成本优势。

#### 动作条件预测的图像质量小幅领先，接触细节仍需独立评测

Table 1，PDF p.6；PSNR 的常用单位为 dB，正文表未单列单位；SSIM×100、LPIPS×100。Δ 为 GWM−iVideoGPT，使用各指标的报告尺度，不是相对百分比。

| 数据集 | 指标及方向 | iVideoGPT | GWM | Δ |
|---|---|---:|---:|---:|
| Meta-World | FVD↓ | 75.0 | **73.0** | −2.0 |
| Meta-World | PSNR↑ | 20.4 | **20.6** | +0.2 |
| Meta-World | SSIM×100↑ | 82.3 | **82.8** | +0.5 |
| Meta-World | LPIPS×100↓ | 9.5 | **9.0** | −0.5 |
| FRANKA-PNP | FVD↓ | 63.2 | **61.5** | −1.7 |
| FRANKA-PNP | PSNR↑ | 27.8 | **28.0** | +0.2 |
| FRANKA-PNP | SSIM×100↑ | 90.6 | **91.0** | +0.4 |
| FRANKA-PNP | LPIPS×100↓ | 4.9 | **4.5** | −0.4 |

论文报告的四类图像/视频指标方向一致，但绝对差距有限。证据解释是：该表示没有以明显损失视觉质量为代价换取三维接口；更强的控制收益还需要结合策略实验判断，不能由这些画面指标单独推出。

![图 3：Meta-World 夹爪细节对照](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-3-p6.png>)

图 3（原文 Figure 3，PDF p.6）：蓝框突出夹爪附近的细节差异，GWM 的局部形态更接近真值。它解释了为什么整体像素指标可能低估操作相关细节的价值；但选取的可视化不提供跨轨迹的接触误差统计，图内逐帧小字也不能替代正式统计协议。

![图 4：真实场景和厨房场景的动作条件预测](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-4-p6.png>)

图 4（原文 Figure 4，PDF p.6）：每组包含真值、动作条件预测与差分图；上方为 FRANKA-PNP，下方为 RoboCasa。差异主要出现在运动区域和复杂场景细节。验证集未见动作轨迹不等于跨机器人、跨相机或跨物理参数泛化，本文也未量化错误随开放式长时滚动的累积。

#### RoboCasa 平均成功率提高，但增益并非逐任务成立

Table 2，PDF p.7；全部值为成功率 %↑，Δ 为绝对百分点 pp。BC 指 BC-transformer；GWM 表示使用其预测特征的策略。同一行内比较数据量相同的两种方法，不能把 H-50 与 G-3000 的差异视为纯数据规模效应。
| 任务 | BC H-50 | GWM H-50 | Δ（pp） | BC G-3000 | GWM G-3000 | Δ（pp） |
|---|---:|---:|---:|---:|---:|---:|
| PnP CabToCounter | 2 | 18 | +16 | 18 | 32 | +14 |
| PnP CounterToCab | 6 | 4 | -2 | 28 | 22 | -6 |
| PnP CounterToMicrowave | 2 | 14 | +12 | 18 | 44 | +26 |
| PnP CounterToSink | 2 | 20 | +18 | 44 | 38 | -6 |
| PnP CounterToStove | 2 | 2 | +0 | 6 | 18 | +12 |
| PnP MicrowaveToCounter | 2 | 20 | +18 | 8 | 26 | +18 |
| PnP SinkToCounter | 8 | 22 | +14 | 42 | 38 | -4 |
| PnP StoveToCounter | 6 | 18 | +12 | 28 | 44 | +16 |
| Open SingleDoor | 46 | 58 | +12 | 50 | 62 | +12 |
| Open DoubleDoor | 28 | 28 | +0 | 48 | 42 | -6 |
| Close DoubleDoor | 28 | 50 | +22 | 46 | 58 | +12 |
| Close SingleDoor | 56 | 54 | -2 | 94 | 90 | -4 |
| Open Drawer | 42 | 56 | +14 | 74 | 90 | +16 |
| Close Drawer | 80 | 80 | +0 | 96 | 90 | -6 |
| TurnOn Stove | 32 | 46 | +14 | 46 | 80 | +34 |
| TurnOff Stove | 4 | 22 | +18 | 24 | 40 | +16 |
| TurnOn SinkFaucet | 38 | 52 | +14 | 34 | 48 | +14 |
| TurnOff SinkFaucet | 50 | 44 | -6 | 72 | 66 | -6 |
| Turn SinkSpout | 54 | 72 | +18 | 96 | 90 | -6 |
| CoffeePress Button | 48 | 76 | +28 | 74 | 90 | +16 |
| TurnOn Microwave | 62 | 64 | +2 | 90 | 84 | -6 |
| TurnOff Microwave | 70 | 70 | +0 | 60 | 54 | -6 |
| CoffeeServe Mug | 22 | 36 | +14 | 34 | 50 | +16 |
| CoffeeSetup Mug | 0 | 16 | +16 | 12 | 28 | +16 |
| **24 任务等权均值（据表计算）** | **28.75** | **39.25** | **+10.50** | **47.58** | **55.17** | **+7.58** |

| 数据设置 | 提升任务数 | 持平任务数 | 退化任务数 |
|---|---:|---:|---:|
| H-50 | 17 | 4 | 3 |
| G-3000 | 14 | 0 | 10 |

| Table 2 原表算术核对 | BC G-3000 % | GWM G-3000 % | 原表 Δ（pp） | 按两行原值复算 Δ（pp） |
|---|---:|---:|---:|---:|
| TurnOn Stove | 46 | 80 | +24 | **+34** |

本笔记所有 Δ 与均值均按方法行原始值重算。原表上述增量存在算术不一致，不能把印刷增量直接用于求和或机制分析。

证据解释：按原表逐任务等权计算，平均增益与正文报告的四舍五入值一致，应解读为**成功率百分点**。结果支持 GWM 表征对任务集合的平均价值，但正文“持续优于基线”的措辞不能理解为逐任务成立。CounterToCab 在两个数据设置下都下降；TurnOff SinkFaucet 也下降；部分关门、关抽屉和关闭设备任务在较大数据设置下退化。

这说明收益取决于任务所需信息和策略训练，而不是“有三维表征就总会更好”。由小示范集到生成示范集，数据来源、规模和轨迹分布同时变化；这里是扩展潜力的两个观察点，并没有建立固定数据分布、算力与参数量下的 scaling law。表中未给出模仿学习多种子方差，不能仅凭均值差判断每个任务的显著性。

#### 强化学习曲线支持更高样本效率，尚未单独验证接触物理

§4.3、Fig.5，PDF p.7。下表保留可明确引用的报告信息；不从曲线目测捏造最终成功率或面积指标。

| 比较/统计项 | 论文报告或图示设置 | 精度与边界 |
|---|---|---|
| GWM vs iVideoGPT 收敛速度 | 作者概括为约 **2 倍更快** | 未定义统一成功率阈值或收敛判据；不是本笔记重算结果 |
| 环境交互上限 | 100,000 steps | 不能换算为真实时间或总训练成本 |
| 随机种子 | 3 | 阴影为 95% CI |
| 每个评测点 | 20 episodes | 最终成功率原文未另列精确表值 |
| 无 PT 比较 | GWM vs iVideoGPT | 正文声明两者不使用预训练初始化；图同时展示带 PT 版本，需分别阅读 |
| 带 PT 比较 | GWM (w/ PT)、iVideoGPT (w/ PT) | 本文及补充材料未完整说明 PT 数据、预算与可比性，不能合并归因 |

![图 5：Meta-World 强化学习曲线](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-5-p7.png>)

图 5（原文 Figure 5，PDF p.7）：左侧汇总曲线，右侧给出各任务；坐标、图例和置信区间均保留。GWM 的后期汇总表现更好，若干任务中带 PT 版本进一步提高，但早期曲线并非处处领先，任务之间的差异也明显。

证据解释：在相同环境交互预算内，结构化世界模型与更强策略学习结果相容。作者将其归因于更精确的接触与物体运动预测，这是机制假说；论文没有直接测量接触位置、穿透率或力学误差，也没有以等重建骨干、等参数量和等计算预算隔离所有因素。现有结果建立的是策略学习收益，而非物理正确性的充分证据。

#### 真实机器人成功率提升明显，但证据来自小规模单任务

Table 3，PDF p.8。成功率由原始成功次数计算；Δ 为 GWM−Diffusion Policy 的绝对百分点，保留分母以显示样本规模。

| FRANKA-PNP 条件 | Diffusion Policy | GWM | 基线成功率 %↑ | GWM 成功率 %↑ | Δ（pp） |
|---|---:|---:|---:|---:|---:|
| Cup distractor | 6/10 | **7/10** | 60 | **70** | +10 |
| Plate distractor | 1/5 | **3/5** | 20 | **60** | +40 |
| Table distractor | 0/5 | **3/5** | 0 | **60** | +60 |
| **总计** | **7/20** | **13/20** | **35** | **65** | **+30** |

| 总体比较口径（据 Table 3 计算） | 基线成功率 % | GWM 成功率 % | 绝对增量（pp） | 相对基线提升 % |
|---|---:|---:|---:|---:|
| 相同总计数据、不同变化口径 | 35 | 65 | +30 | +85.7 |

证据解释：真实部署显示更大的任务成功率差距，且在原表的 plate/table distractor 条件下更突出。应把论文中的“提高 30%”规范化为总成功率提高相应百分点；若报告相对提升，必须说明分母。分组分母很小，结果支持可行性与进一步研究价值，尚不足以证明稳定的跨场景鲁棒性或跨机器人泛化。

![图 6：真实机器人与观测设置](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-6-p8.png>)

图 6（原文 Figure 6，PDF p.8）：Franka FR3、Panda 夹爪与第三视角 RealSense D435i 构成拿杯放盘设置。相机具备深度能力不意味着方法使用深度；正文明确说明输入为 RGB-only。该实验展示的是 GWM 特征增强 Diffusion Policy 的部署，不能当成已在真实机器人上完成在线模型强化学习的证明。

#### 消融支持高斯表示与压缩模块的作用，也暴露指标不一致

Table 4，PDF p.8；RoboCasa PnP CabToCounter，Human-50。SSIM、LPIPS 沿用论文乘以 100 的报告尺度，SR 为成功率 %↑。

| 表示与模块 | FVD↓ | PSNR↑ | SSIM×100↑ | LPIPS×100↓ | SR %↑ | 相对前一行 ΔSR（pp） |
|---|---:|---:|---:|---:|---:|---:|
| 图像 DiT，无 GS、无 3D VAE | 67.8 | 27.2 | 88.2 | 5.1 | 4 | — |
| 加 GS，无 3D VAE | 65.3 | 26.9 | 89.5 | 4.9 | 18 | +14 |
| GS + 3D VAE | **62.4** | **28.1** | **90.8** | **4.6** | **24** | **+6** |

| 同名任务跨表核对 | Table 2 H-50 | Table 4 H-50 | 定位与解读 |
|---|---:|---:|---|
| GWM 成功率 % | 18 | 24 | Tables 2、4，pp.7–8；设置差异未解释充分 |
| 比较起点成功率 % | BC-transformer 2 | 图像 DiT 4 | 基线类型不同，不能直接合并 |

证据解释：加入 GS 后，PSNR 略降而策略成功率明显上升，说明像素保真度与操作有用性并不单调对应；再加压缩模块后，各报告指标都改善。这是本文较有价值的机制线索，但不等于 VAE 已被证明保留全部任务相关信息。

证据边界：消融局限于单任务，未给出方差、同算力控制或完整容量对照。尤其是同名任务的主表与消融表结果不同，不能将它们当作同一训练协议下的连续增量；复现时应先统一策略骨干、预训练/微调流程、评测种子和数据处理。

# Methodology

#### 总体架构

![图 2：GWM 的重建、压缩与动作条件扩散管线](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-2-p4.png>)

图 2（原文 Figure 2，PDF p.4）：左侧将无位姿图像重建为当前高斯集合，中间压缩为连续潜表示并与噪声潜变量结合；DiT 通过去噪时间调制与动作交叉注意力生成未来潜表示，右侧解码成未来高斯。可选第二视图属于重建输入，不应被理解为动作预测监督。

依赖关系是“RGB→前馈三维重建→固定长度潜表示→条件扩散→未来高斯→渲染/策略”。空间结构首先来自预训练重建器，时间与动作依赖由潜空间动力学建模。模型没有显式物体槽位、碰撞求解器或持久高斯身份约束；“高斯传播”在这里主要由未来集合/潜表示生成实现，不是逐个粒子遵守已知物理方程的积分。

正文把自编码器解码器和扩散去噪器都写作 $D_\theta$。本笔记用 $D_\theta^{\mathrm{VAE}}$ 区分前者，保留扩散去噪器 $D_\theta$；网络 $F_\theta$ 则是经 EDM 预条件后实际学习的 DiT。

#### 前馈三维高斯重建

输入是单幅或双视图图像，状态表示为无序高斯集合。以下集合记号来自 §3.1 的未编号定义；将视图数写成 $V$ 只是消除原文单/双视图索引写法的歧义。

<!-- source-eq: sec3-1-state -->
$$
\mathcal I=\{I_i\}_{i=1}^{V},\quad V\in\{1,2\},
\qquad
G=\{\mathbf x_p,\sigma_p,\Sigma_p,\mathbf C_p\}_{p\in\mathcal P}.
$$

$\mathbf x_p\in\mathbb R^3$ 是高斯中心，$\sigma_p$ 是不透明度，$\Sigma_p\in\mathbb R^{3\times3}$ 是协方差，$\mathbf C_p$ 是球谐外观系数。这里 $\sigma_p$ 与后文扩散噪声尺度 $\sigma(\tau)$ 含义不同。场景中的高斯数量可变化，不能将它们天然解释为固定物体或质量粒子。

渲染时，沿指定像素的视线按深度排列投影高斯，用前方透射率合成颜色（正文 Eq.1，p.3）：

<!-- source-eq: eq-1 -->
$$
C(G)=\sum_{p\in\mathcal P}\alpha_p\operatorname{SH}(\mathbf d_p;\mathbf C_p)
\prod_{j=1}^{p-1}(1-\alpha_j).
\tag{1}
$$

$\alpha_p$ 是二维投影高斯权重与其不透明度的乘积，$\mathbf d_p$ 是相机到高斯中心的观察方向，SH 为球谐函数；乘积项表示前景遮挡后的剩余透射率。式中像素和相机变量被原文省略，$C$ 用于后续可微渲染监督。

具体前馈重建使用 Splatt3R：先由 MASt3R 估计图像对应的三维点图，再用高斯预测头输出上述参数。它把逐场景优化成本转移到预训练重建器及其前馈计算上；“无位姿输入”不等于没有几何先验，也不等于从单目观测唯一确定绝对尺度。遮挡、反光或几何歧义产生的重建错误会进入下一层潜表示，本文未充分独立评测这一误差源。

#### 三维高斯自编码器

固定长度潜表示使不同数量的高斯能进入同一个 DiT。首先用最远点采样（Farthest Point Sampling，FPS）选择查询，再从完整集合聚合信息（§3.1，p.3）：

<!-- source-eq: sec3-1-fps -->
$$
G_N=\operatorname{FPS}(G),\qquad
\mathbf x\in\mathbb R^{N\times D}.
$$

正文的 $N$ 表示潜查询数，$D$ 是特征宽度。补充 B.2 则把输入点数记为 $N=2048$、潜点数记为 $M=512$，记号发生变化；对应正文潜序列长度的是补充材料的 $M$，不能据此把两处的 $N$ 当成相同数量。

编码器使用多层交叉注意力，以采样集合提供查询，以全体高斯的位置/属性嵌入提供键值（Eq.2，p.3）：

<!-- source-eq: eq-2 -->
$$
\begin{aligned}
\mathbf X&=E_\theta(G_N,G)
=E_\theta^{(L)}\circ\cdots\circ E_\theta^{(1)}(G_N,G),\\
E_\theta^{(l)}(\mathbf Q,G)
&=\operatorname{LayerNorm}\!\left(
\operatorname{CrossAttn}(\mathbf Q,\operatorname{PosEmbed}(G))\right).
\end{aligned}
\tag{2}
$$

$L$ 是编码层数，$\mathbf Q$ 是该层查询。原文在这条公式使用大写 $\mathbf X$，其余叙述用小写 $\mathbf x$，二者都指该潜表示。FPS 鼓励空间覆盖，交叉注意力仍可读取未被采样的高斯，所以不是直接丢弃所有非采样点；但固定容量的查询仍可能弱化夹爪、小物体和遮挡边缘。

镜像 Transformer 解码器通过潜变量自注意力重建高斯集合，论文用以下简式表示（Eq.3，p.4）：

<!-- source-eq: eq-3 -->
$$
\widehat G=D_\theta^{\mathrm{VAE}}(\mathbf x)
=\operatorname{LayerNorm}\!\left(\operatorname{SelfAttn}(\mathbf x,\mathbf x)\right).
\tag{3}
$$

该式是原文的结构性简写，没有完整展开从特征到中心、不透明度、协方差与球谐参数的所有输出头，也未明确每类参数约束。因此不能只凭此式实现完整合法高斯解码器。

重建目标同时约束中心几何和渲染图像（Eq.4，p.4）：

<!-- source-eq: eq-4 -->
$$
\mathcal L_{\mathrm{VAE}}
=\operatorname{Chamfer}(\widehat G,G)
+\left\lVert C(\widehat G)-C(G)\right\rVert_1.
\tag{4}
$$

Chamfer 作用于高斯中心，而渲染项比较的是原始重建高斯与解码高斯的渲染，不应改写成论文未给出的“直接对真实 RGB 的损失”。前者鼓励几何保留，后者补充可见外观；二者并未直接约束质量、接触或不可见表面的真实性。

补充 B.2 说明概率版本输出均值和 log-variance，通过重参数化采样，并可选加入 KL 散度正则；但 Eq.4 没有 KL 项，原文没有明确最终实验是否启用、对应权重或各阶段冻结方式。故本笔记保留论文实际给出的重建目标，不补造标准 VAE 的 KL 公式与训练系数。可复现性上的缺口是“实际采用哪一种概率/确定性配置”，而不是笔记漏写了一个已报告的损失。

#### 条件扩散动力学

世界状态在物理时间 $t$ 演化，$\tau$ 是扩散噪声时间，两者不可混用。§3.2 将状态预测写成条件生成，干净目标与条件的未编号定义为：

<!-- source-eq: sec3-2-conditional -->
$$
\mathbf x_{t+1}^{0}=\mathbf x_{t+1},\qquad
\mathbf y_t=(\mathbf x_{\le t},\mathbf a_{\le t}),\qquad
p(\mathbf x_{t+1}\mid\mathbf x_{\le t},\mathbf a_{\le t}).
$$

$\mathbf x_t$ 是连续高斯潜表示而非离散视觉 token，$\mathbf a_t$ 为机器人动作。论文的理论记号允许历史条件，实际使用多少历史由 context 配置决定，不应把它理解为无限记忆。

训练时对真实未来潜状态施加各向同性高斯扰动（Eq.5，p.4）：

<!-- source-eq: eq-5 -->
$$
p^{0\to\tau}(\mathbf x_{t+1}^{\tau}\mid\mathbf x_{t+1}^{0})
=\mathcal N\!\left(\mathbf x_{t+1}^{\tau};
\mathbf x_{t+1}^{0},\sigma^2(\tau)\mathbf I\right).
\tag{5}
$$

$\sigma(\tau)$ 控制噪声强度。这个核保留原始信号的均值，增加其方差；它扰动的是未来状态的潜表示，不是向机器人动作添加物理噪声。

正向过程用随机微分方程表示（Eq.6，p.4）：

<!-- source-eq: eq-6 -->
$$
\mathrm d\mathbf x=\mathbf f(\mathbf x,\tau)\,\mathrm d\tau
+g(\tau)\,\mathrm d\mathbf w.
\tag{6}
$$

$\mathbf w$ 是标准 Wiener 过程，$\mathbf f$ 与 $g$ 分别为漂移和扩散系数。为对应 Eq.5，原文指定以下未编号关系；点号表示对扩散时间求导：

<!-- source-eq: sec3-2-sde-coefficients -->
$$
\mathbf f(\mathbf x,\tau)=0,\qquad
g(\tau)=\sqrt{2\dot\sigma(\tau)\sigma(\tau)}.
$$

这一选择要求正向噪声日程使根号内非负。生成时逆转噪声过程（Eq.7，p.4）：

<!-- source-eq: eq-7 -->
$$
\mathrm d\mathbf x=
\left[\mathbf f(\mathbf x,\tau)-g^2(\tau)\nabla_{\mathbf x}\log p^{\tau}(\mathbf x)\right]\mathrm d\tau
+g(\tau)\,\mathrm d\overline{\mathbf w}.
\tag{7}
$$

$\overline{\mathbf w}$ 是逆时间 Wiener 过程，score 是噪声分布对状态的对数梯度。原式写的是边缘分布 score；动作条件通过接下来的条件去噪器体现，不应把公式中未显式展开的条件误读为模型不使用动作。

去噪器预测干净未来状态，未编号预测定义与监督目标如下（Eq.8，p.4）：

<!-- source-eq: sec3-2-denoiser -->
$$
\widehat{\mathbf x}_{t+1}^{0}
=D_\theta(\mathbf x_{t+1}^{\tau},\mathbf y_t).
$$

<!-- source-eq: eq-8 -->
$$
\mathcal L(\theta)=\mathbb E\!\left[
\left\lVert D_\theta(\mathbf x_{t+1}^{\tau},\mathbf y_t^{\tau})
-\mathbf x_{t+1}^{0}\right\rVert_2^2\right].
\tag{8}
$$

期望覆盖数据及采样噪声。原文的去噪条件在文字中写作 $\mathbf y_t$，公式中又出现 $\mathbf y_t^\tau$，并未独立定义另一套被加噪历史；本笔记保留这个符号差异，而不假定历史也按同一核被扰动。

#### EDM 预条件与训练目标

直接回归干净状态时，不同噪声水平的输入和目标尺度变化大。EDM 将去噪器分解为输入缩放、输出缩放和跳连（Eq.9，p.4）：

<!-- source-eq: eq-9 -->
$$
D_\theta(\mathbf x_{t+1}^{\tau},\mathbf y_t^{\tau})
=c_{\mathrm{skip}}^{\tau}\mathbf x_{t+1}^{\tau}
+c_{\mathrm{out}}^{\tau}F_\theta\!\left(
 c_{\mathrm{in}}^{\tau}\mathbf x_{t+1}^{\tau},
 \mathbf y_t^{\tau};c_{\mathrm{noise}}^{\tau}\right).
\tag{9}
$$

原文随后给出实际网络回归目标（Eq.10，p.4）；保留其省略显式噪声条件参数的简写：

<!-- source-eq: eq-10 -->
$$
\mathcal L(\theta)=\mathbb E\!\left[
\left\lVert
F_\theta(c_{\mathrm{in}}^{\tau}\mathbf x_{t+1}^{\tau},\mathbf y_t^{\tau})
-\frac{\mathbf x_{t+1}^{0}-c_{\mathrm{skip}}^{\tau}\mathbf x_{t+1}^{\tau}}
{c_{\mathrm{out}}^{\tau}}
\right\rVert_2^2\right].
\tag{10}
$$

网络学习的是扣除跳连并按噪声尺度归一化后的目标。个人核对：将 Eq.9 直接代入 Eq.8，会在 Eq.10 的平方误差外产生一个随噪声变化的输出缩放平方因子。因此 Eq.10 应理解为采用了相应的噪声重加权目标，不能声称它与未加权 Eq.8 在所有噪声样本上完全等价。原文没有把这个权重关系单独说明。

正文预条件详情的交叉引用显示为“??”，但官方补充 B.1 已给出完整定义（补充 PDF p.1；本地 arXiv v2 p.13 同式）：

<!-- source-eq: eq-A1 -->
$$
c_{\mathrm{in}}^{\tau}
=\frac{1}{\sqrt{\sigma^2(\tau)+\sigma_{\mathrm{data}}^2}}.
\tag{A1}
$$

<!-- source-eq: eq-A2 -->
$$
c_{\mathrm{out}}^{\tau}
=\frac{\sigma(\tau)\sigma_{\mathrm{data}}}
{\sqrt{\sigma^2(\tau)+\sigma_{\mathrm{data}}^2}}.
\tag{A2}
$$

<!-- source-eq: eq-A3 -->
$$
c_{\mathrm{noise}}^{\tau}=\frac14\log\sigma(\tau).
\tag{A3}
$$

<!-- source-eq: eq-A4 -->
$$
c_{\mathrm{skip}}^{\tau}
=\frac{\sigma_{\mathrm{data}}^2}
{\sigma_{\mathrm{data}}^2+\sigma^2(\tau)}.
\tag{A4}
$$

输入缩放控制输入幅值，输出缩放控制网络残差幅值，对数噪声嵌入使 DiT 知道当前去噪难度，跳连控制直接保留多少含噪输入。正文在 §3.2（pp.4–5）以如下未编号极限关系解释该转换：

<!-- source-eq: sec3-2-noise-limits -->
$$
\begin{aligned}
\sigma(\tau)\gg\sigma_{\mathrm{data}}&\quad\Rightarrow\quad c_{\mathrm{skip}}^{\tau}\to0,\\
\sigma(\tau)\to0&\quad\Rightarrow\quad c_{\mathrm{skip}}^{\tau}\to1.
\end{aligned}
$$

在高噪声下跳连趋弱，模型更需要恢复信号；低噪声时跳连趋强，残差目标更侧重噪声修正。这是一种数值和优化设计，不是三维物理先验。

训练噪声采用对数正态采样，常数来自同一补充小节：

<!-- source-eq: eq-A5 -->
$$
\log\sigma(\tau)\sim\mathcal N(P_{\mathrm{mean}},P_{\mathrm{std}}^2).
\tag{A5}
$$

<!-- source-eq: supp-noise-constants -->
$$
\sigma_{\mathrm{data}}=0.5,\qquad
P_{\mathrm{mean}}=-0.4,\qquad P_{\mathrm{std}}=1.2.
$$

这些参数指定训练噪声分布，而不是完整的推理采样器。论文未充分报告实际推理去噪步数、求解器与噪声时间网格，因此不应仅凭 EDM 名称补全一个未经验证的推理配方。

#### DiT 条件注入与逐步推理

§3.2 Implementation（p.5）给出的序列和条件定义为：

<!-- source-eq: sec3-2-sequence -->
$$
\{\mathbf x_t^0=\mathbf x_t\}_{t=1}^{T}
\longrightarrow \{\mathbf x_t^\tau\}_{t=1}^{T},
\qquad
\mathbf y_t=(\mathbf x_{\le t}^{0},\mathbf a_{\le t},c_{\mathrm{noise}}^{\tau}).
$$

箭头表示逐目标应用 Eq.5 的加噪过程，不是新增损失。噪声潜表示结合旋转位置编码（RoPE）进入 DiT；时间嵌入通过自适应层归一化（AdaLN）调制，机器人动作作为交叉注意力的键和值，使场景查询读取控制信息。各类注意力使用带可学习尺度的均方根归一化（RMSNorm）稳定训练。补充 B.2 进一步说明输入堆叠当前观测、含噪下一观测、时间和动作嵌入。

推理时，从噪声未来潜状态出发，在当前观测与动作条件下反复去噪，解码为下一高斯状态；需要更长轨迹时继续以预测状态作为后续条件。补充 Table A1 的每次推理预测一个环境时刻，与扩散内部可能进行多次去噪是两个不同层级。训练可以使用真实未来目标，开放式滚动则逐步消费自身预测，因此几何偏差、压缩误差和动力学误差可能随时间累积；论文未建立完整的长时误差界限。

#### 强化学习与奖励模型

![图 1：预测、模仿学习和模型强化学习的共同接口](<../Assets/GWM-Scalable-Gaussian-World-Models-c6df4061/figure-1-p1.png>)

图 1（原文 Figure 1，PDF p.1）：上半部将动作驱动的高斯状态向未来展开，下半部区分离线策略表征、在线想象数据和动作条件预测。三条用途共享世界表示，但并不意味着三个场景的训练协议相同。

§3.3（p.5）将任务描述为马尔可夫决策过程（Markov Decision Process，MDP），并联合学习状态与奖励预测。未编号的任务和策略目标为：

<!-- source-eq: sec3-3-mdp -->
$$
\begin{aligned}
\mathrm{MDP}&=(\mathcal S,\mathcal A,p,r,\gamma,\rho_0),\\
\pi^*&=\arg\max_{\pi}\mathbb E_{\pi}
\left[\sum_{t=0}^{\infty}\gamma^t r_t\right],\\
p_\theta&=p_\theta(s_{t+1},r_t\mid s_t,a_t).
\end{aligned}
$$

$\mathcal S$、$\mathcal A$ 为状态和动作空间，$p$ 为真实转移，$r(s,a)$ 为奖励，$\gamma$ 为折扣系数，$\rho_0$ 为初始状态分布。视觉观测是否足以形成完整 Markov 状态并未自动成立；历史条件和奖励模型的时序状态只能部分缓解可观测性问题。

Algorithm 1（p.5）从策略、世界模型与空经验池开始，循环进行三项操作。先收集真实环境轨迹：

<!-- source-eq: algo1-buffer -->
$$
\mathcal B\leftarrow\mathcal B\cup
\{(s_t,a_t,s_{t+1},r_t)\}_t.
$$

再以经验池最大似然拟合转移/奖励模型：

<!-- source-eq: algo1-mle -->
$$
\theta\leftarrow\arg\max_{\theta}\mathbb E_{\mathcal B}
\left[\log p_\theta(s_{t+1},r_t\mid s_t,a_t)\right].
$$

最后在预测模型下改进策略：

<!-- source-eq: algo1-policy -->
$$
\pi\leftarrow\arg\max_{\pi}\mathbb E_{\pi}
\left[\sum_{t\ge0}\gamma^t r_t\right].
$$

算法中的最大似然是总体目标的抽象写法，具体状态模型按前文 EDM 去噪目标训练；不能把伪代码当成另一个已经完整展开的精确似然实现。实际 Meta-World 实验采用 MBPO 启发的方式，将 GWM 生成的短想象轨迹加入 DrQ-v2 actor–critic 的经验池。

补充 B.2 将奖励模型 $R_\psi$ 描述为卷积编码器、带可选注意力的 ResBlocks、LSTM 和最终 MLP；输入当前/下一观测对及动作嵌入，LSTM 通过条件帧 burn-in 初始化隐藏状态。它补足“图像未来”到“可优化奖励”的接口，但论文未完整列出奖励头损失和与动力学目标的权重。用学习到的奖励优化还存在模型利用风险：策略可能偏好模型乐观而真实环境失败的轨迹；本文没有给出专门的不确定性门控或模型利用检测实验。

#### 模仿学习的预测特征

§3.3（p.5）不要求模仿策略在每次决策前完整生成未来视频，而是使用扩散过程**第一次去噪之后的特征**作为 BC-transformer 或 Diffusion Policy 的输入。作者认为，高噪声状态下恢复场景要求模型提取有用空间信息；因此特征包含预测训练塑造的结构，而非只重建当前图像。

策略输出连续动作 chunk，以提高控制时间一致性。RoboCasa 使用 BC-transformer，真实机器人使用 Diffusion Policy，不能把两者视为同一个策略头。论文未充分说明第一步特征的具体层、噪声/动作条件如何在训练与部署中保持一致，以及世界模型是否在策略训练期间冻结。这些问题直接影响能否以低开销复用表征，也影响把增益归因于三维结构还是预测预训练。

#### 训练策略与数据构建

数据链路先从示范/环境交互取得图像和动作，再构建重建高斯、训练压缩表示和动作条件动力学，最后训练或迭代策略。它使用模型生成的几何监督，属于带预训练三维先验的自监督预测路线，不应表述为几何知识完全来自无先验机器人视频。原文没有充分界定重建器、自编码器、DiT 是否联合训练、各阶段冻结状态及训练轮数；以下只列实际报告的设置。（正文 §§3–4；补充 A、B.2–B.3）

| 模块/数据 | 已报告设置 | 定位与复现边界 |
|---|---|---|
| 三维集合压缩 | 输入点数 2048，潜点数 512；点嵌入、自注意力/交叉注意力；概率版本可选 KL | 补充 B.2；未完整报告所有层宽、最终概率配置与 KL 权重 |
| RoboCasa 数据 | 24 原子任务；H-50 每任务 50 条人类示范，G-3000 每任务 3000 条 MimicGen 生成示范 | 正文 §4.2、Table 2；补充 A 的文字可能把两类数据都概括为自动生成，数据来源以正文更明确的区分记录 |
| Meta-World 观测/动作 | RGB 64×64；连续动作维数 4；本论文 RL 使用其中 6 项任务 | 补充 A、正文 §4.3；不是在全部任务上完成评测 |
| 真实数据 | FR3 + Panda gripper；第三视角 D435i 的 RGB-only；30 条遥操作示范 | 正文 §4.4、Fig.6，p.8 |
| RL 想象 rollout | 初始 rollout batch 640；间隔 200 steps；batch 32；horizon 10 | 补充 Table A1；rollout horizon 不等于扩散去噪步数 |
| 世界模型训练 | 初始训练 1000 steps；之后每 10 steps 更新；batch 16；序列长度 12；context frames 2；每次预测 horizon 1 | 补充 Table A1；正文未另给所有模块的分阶段训练日程 |
| 世界模型优化 | AdamW，学习率 1×10⁻⁴ | 补充 Table A1 |
| RoboCasa BC 策略 | embedding 512；Transformer 6 层、8 heads；context 10；GELU；frame stack 10 | 补充 Table A2；这些是策略设置，不能当作 DiT 参数量 |
| BC 优化 | batch 16；AdamW；学习率 1×10⁻⁴；L2 regularization 0.01 | 补充 Table A2；表内训练数据只列 50 demos/task，没有独立展开 G-3000 的全部超参数 |

空间归纳偏置来自高斯位置、可渲染几何和 FPS 查询；时间归纳偏置来自历史条件、位置编码、动作序列与奖励 LSTM。这里没有将三维 token 对齐为语言 token，也没有传感器原始波形建模。数据链路中的几何是预训练重建器推断出的中间表示，并非每帧都有独立真值三维标注；渲染损失低也不能消除“错误几何仍能解释可见图像”的不可辨识性。

# My Notes

#### 文章亮点

1. **把世界模型的输出接口从画面提升到可渲染空间状态。** 对机器人而言，这是比纯视觉生成更接近操作需求的路线；Table 4 中画面指标与策略收益不完全一致，也说明选择任务相关表示有实际价值。
2. **将重建规模问题与动力学问题分开处理。** 前馈重建避免反复逐场景优化，集合压缩使不同高斯数量进入统一时序模型。这种模块化分工值得继承，但其优点仍须与端到端计算成本共同验证。
3. **同时展示表征用途和想象用途。** 离线模仿学习与在线 RL 提供了两条证据链，避免只以“生成视频更好看”判断世界模型有用性。真实机器人部署则为前一条用途提供初步落地证据。
4. **保留了可解释的组件消融。** GS 和压缩模块的连续对照提出了可以进一步检验的机制假说：几何结构及空间聚合可能比像素误差更影响操作成功。

#### 不足之处

**物理主张比物理测量更强。** 论文将策略改善解释为接触和物体运动预测更准确，但缺少接触位置、几何穿透、刚体一致性、动量或摩擦变化下的评测。显式三维坐标并不自动形成物理世界模型；这属于尚未验证的更强能力，不应写成已证实的失败。

**三维重建先验与动力学学习的贡献没有完全分离。** Splatt3R/MASt3R 已携带外部预训练的几何知识。缺少同一预训练重建器、同一 DiT 容量、同一训练预算下的充分对照，难以确认多少收益来自高斯格式，多少来自更好的几何教师或预测预训练。

**可扩展性主要是架构动机和有限数据设置下的初步迹象。** H-50/G-3000 同时改变数据量和来源，且没有系统的数据规模、模型规模、算力规模实验。在线端到端重建、采样、奖励估计与策略更新的总成本未给出，不能据“前馈”或“压缩”推断达到实时控制要求。

**复现协议和报告一致性仍有缺口。** VAE 的概率配置及 KL 项、奖励损失、模块冻结、推理采样器、首次去噪特征接口与 PT 配方未完整说明；正文有失效交叉引用；同名任务主表/消融表的数值差异需要解释。这些不是否定方法的理由，却会影响对机制和公平比较的判断。

**泛化与统计外推应收窄。** RoboCasa 存在具体退化任务，模仿学习主表缺少多种子不确定性；真实部署样本很小且只有一种操作目标。未见动作轨迹、不同 floor plans/styles 与跨相机、跨机器人、跨接触参数是不同层次，不能合并为已证实的开放世界泛化。

**高斯集合缺乏显式身份与遮挡记忆约束。** 集合匹配和渲染监督允许空间/外观上近似但身份不稳定的解；对于长时遮挡、物体再出现和需要精确持续追踪的任务是否足够，论文尚未验证。对机器人世界模型，更关键的问题可能是“哪些状态变量必须随动作保持一致”，而非潜变量是否足够紧凑。

#### 研究启发

1. **隔离几何表示与重建教师。** 固定同一重建骨干、DiT、策略头及预算，比较图像潜变量、点云和高斯三类接口；在相同 RoboCasa 任务/划分上测成功率、位姿误差与总推理时延。目标是确定收益来自三维先验、可渲染属性还是压缩方式。
2. **建立任务相关的物理评测。** 控制质量、摩擦、接触面和推力，比较 GWM 与加入接触/刚体一致性约束的版本；同时测接触事件准确率、穿透率、物体轨迹误差及策略成功率，检验“物理预测更准”是否真正中介控制收益。
3. **检验集合身份和长期遮挡。** 加入高斯/物体持久标识或时序对应约束，对比无约束生成；在抓取后遮挡、容器进出、再次显露任务中评测轨迹漂移、身份保持率与长时成功率，确认记忆是否值得增加状态复杂度。
4. **把图像重建与控制充分性分开消融。** 固定潜容量，比较中心 Chamfer、渲染损失、夹爪/接触区域加权及组合；分析 LPIPS、接触区误差和成功率的相关性，寻找“画面改善但控制不受益”以及相反的任务。
5. **验证首次去噪特征到底包含什么。** 固定同一 BC/Diffusion Policy，比对当前重建特征、不同噪声等级、不同去噪层和纯未来预测特征；以动作预测、成功率和端到端时延评价。对动作条件置零、置乱和使用候选动作分别实验，检查部署时条件接口及潜在训练/推理不一致。
6. **面向毫米波雷达的几何和速度互补。** 在光照变化、视觉遮挡和反光物体环境中，比较 RGB-only、雷达点迹/径向速度辅助重建、以及雷达条件动力学；采用校准后的相同测试轨迹，评测深度、径向速度、动作条件位移和成功率。核心问题是雷达能否约束视觉高斯中不可观测的运动，而不是把稀疏点直接当成完整表面。
7. **加入不确定性以抑制模型利用。** 用集成动力学或多次条件采样估计不确定性，在高不确定性想象轨迹上缩短 rollout 或拒绝使用；与固定 horizon MBPO 比较真实交互效率、预测偏差、策略失败率和推理成本，检验生成分布的多样性是否具有可校准意义。
8. **做真正可比较的扩展实验。** 固定数据来源和任务分布，分级增加示范量、模型容量和算力；分别记录物理误差、策略成功率、训练 FLOPs 与端到端延迟，再加入严格的跨场景/跨机器人留出测试。这样才能区分规模收益、覆盖度收益和教师预训练收益。

上述雷达融合属于个人研究建议，原论文没有使用雷达或验证该融合能力。与本仓库的关系可从 [[毫米波雷达与世界模型融合：研究方向、证据评判与实验路线-2026-09-11]] 延展；预测表征迁移这一问题也关联 [[CRISP- A Spatiotemporal Camera-Radar Backbone for Driving via Forecasting-Based World-Model Pretraining]]，但两篇的任务、传感器与实验协议不同，不能直接比较性能。

#### 总体评价

这篇论文最可信的贡献，是把前馈高斯重建、连续集合压缩和动作条件扩散接成一个可同时用于表征与想象的机器人学习系统，并在所报告的 RoboCasa、Meta-World 和小规模真实拿杯放盘设置内，给出优于相应基线的平均策略表现。它主要是一篇**方法与系统结合的实证论文**，而不是新的物理理论或已完成大规模验证的机器人基础模型。

现有证据尚不足以证明严格接触物理、长期稳定仿真、跨机器人泛化或规模定律，因为评测主要采用图像指标和任务成功率，数据与计算控制有限，真实环境和关键复现细节也不够充分。后续最值得继承的是“用可渲染空间状态连接预测与控制”的研究路线；采用具体模块前，应先统一比较协议、补全训练接口，再证明空间结构确实改善任务相关状态，而非仅增加一个可视化中间层。

# References

Lu, G., Jia, B., Li, P., Chen, Y., Wang, Z., Tang, Y., & Huang, S. (2025). GWM: Towards scalable Gaussian world models for robotic manipulation. In *Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV)* (pp. 9263–9274). [CVF 官方论文与书目](https://openaccess.thecvf.com/content/ICCV2025/html/Lu_GWM_Towards_Scalable_Gaussian_World_Models_for_Robotic_Manipulation_ICCV_2025_paper.html).

- [官方补充材料：数据、EDM 预条件、结构与超参数](https://openaccess.thecvf.com/content/ICCV2025/supplemental/Lu_GWM_Towards_Scalable_ICCV_2025_supplemental.pdf)。补充方法也与本地 arXiv v2 附录核对。
- [arXiv:2508.17600v2](https://arxiv.org/abs/2508.17600v2)，2025-09-17；预印本 DOI：[10.48550/arXiv.2508.17600](https://doi.org/10.48550/arXiv.2508.17600)。该 DOI 属于预印本，不填作会议版 DOI。
- [论文项目页](https://gaussian-world-model.github.io/)；项目入口来自正文首页。
- [Zotero 选定条目](zotero://select/library/items/5K4U7Y2A)；[会议版 PDF 附件](zotero://open-pdf/library/items/EP8PGBIV)。主文证据以此附件为准。

本笔记为 AI 精读草稿；公式、表格、出处与原图已按原文核对，独立评价和计算结果已明确标识，仍待人工复核。
