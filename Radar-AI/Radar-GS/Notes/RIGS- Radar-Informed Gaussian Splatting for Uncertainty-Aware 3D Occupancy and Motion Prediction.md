---
title: "RIGS: Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction"
citekey: "hanRIGSRadarInformedGaussian"
zotero: "zotero://select/library/items/KMX734EW"
doi: ""
year: 2026
journal: "European Conference on Computer Vision（Zotero 记录；本地 PDF 未提供正式出版信息）"
code: "https://github.com/hanzy21/RIGS"
institution: "Tsinghua University; University of Michigan"
state: "AI精读草稿，待人工复核"
---

# Summary

#### 研究背景

自动驾驶需要同时知道空间是否被占据、占据物的语义以及运动状态。相机提供外观与语义，但单目三维提升在遮挡、远距离和低能见度区域欠约束；雷达直接提供距离、反射功率和径向速度，却存在杂波、语义不足与速度混叠。把雷达变成普通点云后套用相机—LiDAR 融合，容易丢失 Doppler 谱和弱回波信息，也没有解决预测可信度的问题。（Sec. 1–2，PDF 第 1–5 页）

GaussianFormer 系列已将高斯作为稀疏场景 token，用于语义占据预测。RIGS 沿用这一表示方向，研究缺口是：**怎样让雷达测量在几何初始化、可信度修正和运动监督三个环节都发挥作用，而不是只给视觉特征多加一个输入？** 

#### 研究问题

**如何在单前视相机与 4D 雷达观测受限的条件下，以高斯为共同场景锚点，联合预测语义占据、当前三维速度场与可用于修正占据的不确定性？**
问题分为三个相连的挑战：利用稀疏雷达距离稳定三维锚点，并保留谱信息参与视觉融合；区分证据不足与类别冲突，抑制高置信错误占据；借助跨帧位移解决 Doppler 折叠和切向不可观测性，生成可监督稠密速度场的目标。
#### 核心思路

1. 从距离—方位—俯仰—Doppler 功率张量筛选空间单元，保留其谱描述子；用雷达深度和上一帧高斯经自运动变换后的中心初始化场景。
2. 以高斯为查询锚点，分别读取附近雷达特征和多尺度图像特征，残差融合后更新高斯参数，splat 到体素网格，输出基础语义与速度。
3. 推理时把预测高斯视为语义观测，用不确定性调制的椭球 Bayesian Kernel Inference（BKI，贝叶斯核推断）累计 Dirichlet 证据；按证据与类别置信度混入基础输出，再用附近回波功率决定宽松或严格的前景过滤。
4. 训练时用占据标签的跨帧对象位移选择 Doppler 折叠整数；解混叠 Doppler 提供径向分量，位移提供切向分量，再用稀疏点、稠密体素、对象一致性和空间平滑共同监督速度。

**总结概括：** RIGS 的技术逻辑是“**距离辅助锚定、功率辅助存在性判断、Doppler 辅助运动监督**”，并通过同一组高斯连接三条路径。
# Key Findings

| 项目 | 原文设置 | 来源与边界 |
| --- | --- | --- |
| 数据集与输入 | K-Radar；单前视相机、4D FMCW 雷达功率张量、短时自车位姿 | Sec. 3.1、4.1，p.5–6、10 |
| 定量数据范围 | 正常天气、白天序列，分别用于训练、验证、测试 | Sec. 4.1；未给序列 ID、样本数、划分比例及跨序列隔离细节 |
| 占据监督 | 多帧 LiDAR 点云聚合并做运动补偿 | Sec. 4.1；LiDAR 是训练标签来源，即使推理输入只使用相机与雷达 |
| 运动监督 | 从占据标签提取动态对象，用跨帧质心位移与 Doppler 构造三维伪速度 | Sec. 3.4；速度评测参考的完整构建与独立性未说明 |
| 占据评测范围 | 12.8、25.6、51.2 m | Tables 1、4；为各范围内评测，不能当成互斥距离环带；具体空间裁剪规则未报告 |
| 占据指标 | IoU₂、mIoU、BG IoU、FG IoU，均为 %，越高越好 | Sec. 4.1；IoU₂ 的精确计算与类别映射未在正文展开 |
| 不确定性统计 | 3 个语义类；仅占据体素且证据强度大于 0.01；边界带宽 1–2 个体素 | Sec. 4.3；不是对整个空/占据空间的校准评测 |
| 速度指标 | 静态与动态体素分别计算 MAE、RMSE，m/s，越低越好 | Table 3，p.14；按真值语义划分子集，未报告样本数和速度分层结果 |
| 模型与训练 | ResNet-101、4 层 FPN、4 层融合编码器；25,600 高斯；128×128×20 网格，0.4 m 体素；AdamW，20 epochs，单 A100 | Sec. 4.1；缺学习率、损失权重、延迟、显存、训练时间与随机种子方差 |
| 基线 | 相机 MonoScene、OccFormer、GaussianFormer-2；雷达 RadarOcc；相机+雷达改造版 SDGOcc、OccFusion | Table 1；另列相机+64 线 LiDAR 的 SDGOcc 作为不同输入参考 |

#### 中远距离语义占据领先相机与雷达基线，近距离并非全面最优

K-Radar 所选正常天气白天测试数据，Table 1（PDF 第 11 页）。C=相机，R=雷达，L=LiDAR；每个指标均为 %、↑。保留全部范围及不同模态，避免只挑有利指标。

| 范围（m） | 方法 | 输入 | IoU₂ ↑ | mIoU ↑ | BG IoU ↑ | FG IoU ↑ |
| --- | --- | --- | --- | --- | --- | --- |
| 12.8 | SDGOcc | C+L | 37.75 | 24.34 | 36.95 | 11.76 |
| 12.8 | MonoScene | C | 29.38 | 20.90 | 30.84 | 10.97 |
| 12.8 | OccFormer | C | 31.03 | 21.50 | 31.47 | 11.53 |
| 12.8 | GaussianFormer-2 | C | 30.08 | 21.02 | 31.21 | 10.83 |
| 12.8 | RadarOcc | R | 32.33 | 20.34 | 30.19 | 10.48 |
| 12.8 | SDGOcc | C+R | 31.34 | 19.52 | 30.10 | 8.94 |
| 12.8 | OccFusion | C+R | 31.20 | 21.12 | 31.16 | 11.08 |
| 12.8 | RIGS | C+R | 30.61 | 21.21 | 31.25 | 11.17 |
| 25.6 | SDGOcc | C+L | 38.85 | 26.81 | 38.80 | 14.82 |
| 25.6 | MonoScene | C | 30.54 | 21.88 | 32.01 | 11.76 |
| 25.6 | OccFormer | C | 32.26 | 22.68 | 32.75 | 12.61 |
| 25.6 | GaussianFormer-2 | C | 31.57 | 22.33 | 32.11 | 12.55 |
| 25.6 | RadarOcc | R | 32.29 | 21.88 | 32.06 | 11.71 |
| 25.6 | SDGOcc | C+R | 32.46 | 20.69 | 31.18 | 10.21 |
| 25.6 | OccFusion | C+R | 32.68 | 22.49 | 33.02 | 11.96 |
| 25.6 | RIGS | C+R | 33.35 | 23.77 | 34.00 | 13.53 |
| 51.2 | SDGOcc | C+L | 36.02 | 25.13 | 35.78 | 14.48 |
| 51.2 | MonoScene | C | 28.91 | 20.23 | 30.31 | 10.15 |
| 51.2 | OccFormer | C | 31.02 | 21.43 | 31.42 | 11.44 |
| 51.2 | GaussianFormer-2 | C | 31.56 | 22.08 | 32.02 | 12.14 |
| 51.2 | RadarOcc | R | 32.11 | 21.24 | 31.88 | 10.60 |
| 51.2 | SDGOcc | C+R | 29.47 | 18.81 | 28.18 | 9.44 |
| 51.2 | OccFusion | C+R | 32.71 | 21.72 | 32.61 | 10.83 |
| 51.2 | RIGS | C+R | 32.87 | 23.72 | 33.34 | 14.09 |

| 决策相关比较 | 范围（m） | 指标 | 基线 | RIGS | RIGS − 基线（百分点） |
| --- | --- | --- | --- | --- | --- |
| 最强 C/R 语义基线 OccFormer | 25.6 | mIoU ↑ | 22.68 | 23.77 | +1.09 |
| 最强 C/R 前景基线 OccFormer | 25.6 | FG IoU ↑ | 12.61 | 13.53 | +0.92 |
| 最强 C/R 语义基线 GaussianFormer-2 | 51.2 | mIoU ↑ | 22.08 | 23.72 | +1.64 |
| 最强 C/R 前景基线 GaussianFormer-2 | 51.2 | FG IoU ↑ | 12.14 | 14.09 | +1.95 |
| 同模态最强基线 OccFusion | 51.2 | IoU₂ ↑ | 32.71 | 32.87 | +0.16 |
| 同模态最强基线 OccFusion | 51.2 | FG IoU ↑ | 10.83 | 14.09 | +3.26 |
| 近距离存在性最强 C/R 基线 RadarOcc | 12.8 | IoU₂ ↑ | 32.33 | 30.61 | −1.72 |
| 近距离语义最强 C/R 基线 OccFormer | 12.8 | mIoU ↑ | 21.50 | 21.21 | −0.29 |
| 不同输入参考 SDGOcc（C+L） | 51.2 | FG IoU ↑ | 14.48 | 14.09 | −0.39 |

论文事实：在中远两个范围内，RIGS 的各项指标领先已列 C/R 方法；相对同模态融合基线，远距离前景改善比二值占据改善更明显。证据解释：这符合“雷达辅助几何、图像提供语义、后处理删除不一致占据”的组合机制，但近距离仍有更强基线，不能称为全距离全面最优。

证据边界：相机+LiDAR 的参考方法仍更强，不能把正文“最高”的表述扩展到全部模态。融合基线是适配版，缺少与更广泛原生相机—雷达模型的对照；没有置信区间、完整划分和评测脚本说明。范围内汇总提升也不等于只在最远端目标上提升，仍需要互斥距离段及类别细分。

#### 不确定性呈现预期区域趋势，尚未证明校准与分解

同一 K-Radar 设置，Table 2（PDF 第 13 页）与 Sec. 4.3（p.12–13）。统计对象限定为有证据的占据体素；强度、vacuity（空缺度）与熵均无量纲，原文未说明熵的对数底或归一化方式。

| 区域划分 | 体素数 | 平均强度 S ↑ | 平均 vacuity u ↓ | 平均熵 H(p) | 组间差与单位 |
| --- | --- | --- | --- | --- | --- |
| Radar-supported | 1,560,803 | 0.846 | 0.828 | — | 相对 unsupported：S +0.153；u −0.014，均为分数差 |
| Radar-unsupported | 5,502,980 | 0.693 | 0.842 | — | 覆盖比较参考组 |
| 真值类别边界带 | 4,013,014 | — | — | 0.0925 | 相对 interior：熵 +0.0025，分数差 |
| 内部区域 | 3,050,769 | — | — | 0.0900 | 类别冲突比较参考组 |

论文事实：附近有雷达回波的区域具有更多证据与更低 vacuity；真值语义边界附近的熵更高。证据解释：空间证据覆盖与类别混合能产生方向符合预期的统计趋势，但这是分组相关性，既没有错误概率校准，也没有在控制类别、距离和密度后证明两个不确定性来源被独立识别。大体素数也不等于相互独立的样本数。

![图 4：不确定性感知修正前后对比](<../Assets/RIGS- Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction/figure-4-p13-f8340b9d.png>)

图 4（原文 Figure 4，PDF 第 13 页）：每行依次是前视图、真值、基础预测、修正预测、变化图；绿色表示改善，红色表示退化。所示修正删除部分离散误占据并调整目标边界，同时也出现局部新错误。它支持“修正可有效”的定性判断，不能独立证明不损失召回率；Table 4 给出的是占据 IoU，没有逐区域 Precision/Recall。

证据边界：正文没有可靠性曲线、ECE、NLL、Brier、错误检测或风险—覆盖曲线，也没有 OOD 测试。预测熵可能同时受到证据不足和类别混合影响，因此“semantic uncertainty”不应直接等同于已分离的纯偶然不确定性。vacuity 的具体定义、先验与证据尺度问题见 Methodology。

#### 联合运动监督改善速度估计，动态长尾误差仍明显

K-Radar 体素级评测，Table 3（PDF 第 14 页）。静态/动态由真值语义区分；所有误差为 m/s、↓。

| 方法 | 静态 MAE ↓ | 静态 RMSE ↓ | 动态 MAE ↓ | 动态 RMSE ↓ |
| --- | --- | --- | --- | --- |
| DispCentroid：只用跨帧质心位移 | 0.25 | 1.47 | 2.62 | 6.79 |
| DopplerSup：Doppler 监督，不解混叠 | 0.43 | 1.86 | 3.48 | 8.34 |
| RIGS：位移+Doppler 解混叠+联合监督 | 0.06 | 1.21 | 2.37 | 5.95 |

| 相对基线 | 子集与指标 | 基线 → RIGS（m/s） | 绝对变化（m/s） | 相对降低 |
| --- | --- | --- | --- | --- |
| DispCentroid | 静态 MAE | 0.25 → 0.06 | −0.19 | 76.0% |
| DispCentroid | 静态 RMSE | 1.47 → 1.21 | −0.26 | 17.7% |
| DispCentroid | 动态 MAE | 2.62 → 2.37 | −0.25 | 9.5% |
| DispCentroid | 动态 RMSE | 6.79 → 5.95 | −0.84 | 12.4% |
| DopplerSup | 动态 MAE | 3.48 → 2.37 | −1.11 | 31.9% |
| DopplerSup | 动态 RMSE | 8.34 → 5.95 | −2.39 | 28.7% |

论文事实：完整方法在四项误差上最好，直接使用混叠 Doppler 比单用位移更差。证据解释：处理速度折叠与补充切向信息是必要的；不过动态收益相对较小，RMSE 仍明显高于 MAE，提示错误集中于困难样本。作者将高 RMSE 解释为少量动态难例，正文没有误差分布验证这一解释。

![图 5：三维速度场的 BEV 展示](<../Assets/RIGS- Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction/figure-5-p14-f8340b9d.png>)

图 5（原文 Figure 5，PDF 第 14 页）：两个示例各含前视图、真值速度与预测速度。图中对象内预测较连贯，静态背景接近低速；两侧色标范围并非处处相同，不能只凭颜色判断误差或把平滑程度当作精度。

证据边界：这些是简化基线，没有与外部稠密运动方法在共同协议下比较；未单独消融解混叠、切向补全和每项损失，也未按速度、方向、距离或遮挡分层。切向目标来自占据标签的对象位移，不能解释成单雷达独立观测到了全部三维速度。训练伪标签与评测速度真值的关系仍需确认。

#### 递增消融支持完整路线，但未隔离各子模块的因果贡献

同一训练/评测设置，Table 4（PDF 第 15 页）。A1=相机；A2=A1+雷达辅助初始化与融合；A3=A2+速度学习；A4=A3+BKI 与 RCS 过滤；A5=用雷达点替换 A4 的稀疏张量描述。所有指标为 %、↑。

| 范围（m） | 版本 | IoU₂ ↑ | mIoU ↑ | BG IoU ↑ | FG IoU ↑ |
| --- | --- | --- | --- | --- | --- |
| 12.8 | A1 | 29.56 | 20.40 | 31.27 | 9.53 |
| 12.8 | A2 | 29.69 | 20.47 | 31.19 | 9.76 |
| 12.8 | A3 | 30.15 | 20.44 | 30.63 | 10.26 |
| 12.8 | A4（RIGS） | 30.61 | 21.21 | 31.25 | 11.17 |
| 12.8 | A5 | 30.08 | 20.52 | 30.47 | 10.57 |
| 25.6 | A1 | 31.68 | 21.32 | 32.42 | 10.22 |
| 25.6 | A2 | 32.25 | 21.74 | 32.78 | 10.69 |
| 25.6 | A3 | 32.50 | 22.38 | 33.36 | 11.41 |
| 25.6 | A4（RIGS） | 33.35 | 23.77 | 34.00 | 13.53 |
| 25.6 | A5 | 31.30 | 22.79 | 33.07 | 12.51 |
| 51.2 | A1 | 30.13 | 21.08 | 31.97 | 10.19 |
| 51.2 | A2 | 31.39 | 21.76 | 32.32 | 11.20 |
| 51.2 | A3 | 31.57 | 22.40 | 32.44 | 12.36 |
| 51.2 | A4（RIGS） | 32.87 | 23.72 | 33.34 | 14.09 |
| 51.2 | A5 | 31.21 | 22.56 | 32.52 | 12.61 |

| 模块比较 | 范围（m） | ΔIoU₂（百分点） | ΔmIoU（百分点） | ΔBG IoU（百分点） | ΔFG IoU（百分点） |
| --- | --- | --- | --- | --- | --- |
| A2 − A1：加入雷达 | 51.2 | +1.26 | +0.68 | +0.35 | +1.01 |
| A3 − A2：加入速度学习 | 51.2 | +0.18 | +0.64 | +0.12 | +1.16 |
| A4 − A3：加入推理修正 | 51.2 | +1.30 | +1.32 | +0.90 | +1.73 |
| A4 − A5：保留张量描述 | 51.2 | +1.66 | +1.16 | +0.82 | +1.48 |
| A4 − A1：完整路线 | 51.2 | +2.74 | +2.64 | +1.37 | +3.90 |
| A4 − A3：中距离修正 | 25.6 | +0.85 | +1.39 | +0.64 | +2.12 |
| A3 − A2：近距离存在权衡 | 12.8 | +0.46 | −0.03 | −0.56 | +0.50 |
| A4 − A1：近距离背景未全面提高 | 12.8 | +1.05 | +0.81 | −0.02 | +1.64 |

论文事实：远距离每个大阶段都有正收益，张量描述优于点替代；速度学习也改善占据前景，说明共享场景表示可能从动态监督受益。推理修正对中远距离前景的增益尤其明显。原文写成百分比的 IoU 差，以上统一按**百分点**记录。

证据边界：每个阶段同时加入多个操作。A2 不能拆出初始化与注意力的单独贡献；A3 不能分离 Doppler、位移教师和对象平滑；A4 不能分离椭球核、证据门控和 RCS 阈值。A5 的点筛选、数量、输入维度与计算预算控制未说明，因此支持“该实现下谱描述有益”，尚不能证明全张量优于任何点表示。近距离指标有相反变化，也不能把递增路线说成每一步改善所有指标。

#### 恶劣天气示例支持互补性，尚无量化鲁棒性证据

![图 3：恶劣天气定性比较](<../Assets/RIGS- Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction/figure-3-p12-f8340b9d.png>)

图 3（原文 Figure 3，PDF 第 12 页）：每行从左到右为前视图、OccFormer、RadarOcc、OccFusion、RIGS。所示样例中，纯视觉方法容易遗漏远处目标，纯雷达方法产生更多孤立前景，而 RIGS 保留部分目标并减少杂散占据。（Sec. 4.2，p.11–12）

作者因恶劣天气下 LiDAR 真值可靠性下降，只报告定性结果。这一选择避免给不可靠标签赋予过高权威，但也意味着不能计算天气退化、误检或漏检变化。图中没有并列的占据真值，样例数量、天气分组和选择方式未展开；正常天气白天训练后的这些例子只提供有限的迁移迹象，尚不能证明全天候稳定性。

# Methodology

#### 总体架构

![图 2：RIGS 总体架构](<../Assets/RIGS- Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction/figure-2-p5-f8340b9d.png>)

1. 上方为雷达-相机三模态高斯场景表示：从输入图像、自车位姿和雷达辅助深度初始化可学习的3D高斯表示，并结合时间先验。三模态融合编码器将图像和雷达注入高斯，然后进行渲染。
2. 右下方为推理时 BKI/RCS 修正；
3. 左下方为**利用对象位移和 Doppler 构造速度监督的训练路径**，三条路径共享高斯表示。

Sec. 3.1（p.5–6）将当前图像、功率张量和短时自车位姿写为联合预测函数：
<!-- source-eq: eq-1 -->
$$
\begin{aligned}
(\mathbf O_t,\mathbf V_t,\mathbf U_t)
&=\mathcal F(\mathbf I_t,\mathbf R_t,\mathbf T_{t-1:t}),\\
\mathbf T_{t-1:t}&\in SE(3),\\
\mathbf O_t&\in\{0,1,\ldots,C\}^{H\times W\times Z},\\
\mathbf V_t&\in\mathbb R^{H\times W\times Z\times3}.
\end{aligned}
\tag{1}
$$

语义占据网格 $\mathbf O_t$ 与速度场 $\mathbf V_t$ 共享空间尺度；$\mathbf U_t$ 编码了由Dirichlet 后验导出的体素级不确定性。$\mathbf R_t$ 是按距离、方位、俯仰和 Doppler 索引的反射功率，不是 ADC、复数 IQ 或相位信号。自车姿态 $\mathbf T_{t-1:t}$ 还使用上一帧状态。

原文用类别证据总量与归一化均值解释不确定性：使用 $\operatorname{Dir}(\boldsymbol\alpha)$ 分布建模语义信念，其中总证据量 $S$ 反应观测支持度，$\boldsymbol\alpha/S$ 给出类别概率。

<!-- source-eq: sec3-1-dirichlet -->
$$
\operatorname{Dir}(\boldsymbol\alpha),\qquad
S=\sum_c\alpha^c,\qquad
\mathbf p=\boldsymbol\alpha/S.
$$
低 $S$ 表示因证据不足而产生的认知不确定性，而平坦的 $\boldsymbol\alpha/S$ 表示因类别支持相互冲突而产生的语义模糊性。
#### 高斯参数化

Sec. 3.2 的 Gaussian Parameterization（p.6）。每个高斯是几何与特征锚点，拥有用于语义和运动预测的预测头；论文定义为：

<!-- source-eq: sec3-2-gaussian -->
$$
\{G_i\}_{i=1}^{N},\qquad
\boldsymbol\mu_i\in\mathbb R^3,\quad
\mathbf s_i\in\mathbb R_+^3,\quad
\mathbf q_i,\quad
\alpha_i\in[0,1],\quad
\mathbf f_i\in\mathbb R^D,\quad
\boldsymbol\Sigma_i.
$$

这些量分别是中心、正尺度、旋转、不透明度、隐特征和协方差。高斯既可作稀疏融合 token，又可给 BKI 提供椭球空间支撑；这比无形状点锚点更适合沿结构传播证据。
#### 雷达张量稀疏化

Sec. 3.2 的 Radar Tensor Sparsification（p.6）。首先对原始功率张量做限幅对数变换，稳定动态范围；再沿 Doppler 维用 mean–max fusion 进行聚合以实现空间筛选；每个距离单元保留功率相关的 top-$K_p$ 个方位—俯仰单元，并将其投影到笛卡尔坐标中，从而得到稀疏雷达观测：

<!-- source-eq: sec3-2-sparse-observations -->
$$
\mathcal P_{\mathrm{radar}}
=\{(\mathbf p_j,\mathbf a_j)\}_{j=1}^{N_r},\qquad
\mathbf p_j\in\mathbb R^3,\quad \mathbf a_j\in\mathbb R^8.
$$

$\mathbf p_j$ 表示三维位置，八维 $\mathbf a_j$ 包含 top-$K_d$ Doppler 功率、对应单元索引、多普勒频谱的均值和标准差。这一接口保留了稀疏空间单元的部分谱信息，而不是让网络读取完整密集功率张量。筛选仍会删除低功率单元并压缩谱形态；弱目标或多峰速度信息能否保留，需要单独评测。

#### 雷达与时序先验初始化

Sec. 3.2 的 Radar and Temporal Prior for Gaussian Initialization（p.6–7）。将稀疏雷达观测投影到相机平面，对于每个像素，附近的雷达回波形成一小组深度假设，再反投影到三维空间以初始化高斯基元中心。上一帧中心先按自车位姿传播，当前中心与最近传播中心匹配，距离满足门限时融合，并沿同一对应关系更新其余高斯参数：

<!-- source-eq: sec3-2-init-centers -->
$$
\{\boldsymbol\mu_i^{\mathrm{cur}}\},\qquad
\text{匹配中心距离}<\tau_{\mathrm{match}}
\quad\Longrightarrow\quad\text{融合对应高斯参数}.
$$
#### 三模态融合与体素解码

Sec. 3.2 的 Tri-modal Fusion Encoder（p.7）。使用CNN和FPN骨干网络提取多尺度图像特征，堆叠融合层随后通过整合图像外观和雷达测量来细化高斯特征，以高斯作为显式场景锚点。
首先，雷达观测被编码为运动感知雷达嵌入。

<!-- source-eq: eq-2 -->
$$
\mathbf V_{\mathrm{radar}}
=\operatorname{MLP}_{\mathrm{radar}}
\bigl([\operatorname{Norm}(\mathbf P_{\mathrm{radar}});\mathbf A_{\mathrm{radar}}]\bigr)
\in\mathbb R^{B\times N_r\times D}.
\tag{2}
$$

$\mathbf P_{\mathrm{radar}}$ 和 $\mathbf A_{\mathrm{radar}}$ 堆叠 $\mathbf p_j$ 和 $\mathbf a_j$，$B$ 为批大小，$N_r$ 为保留的雷达单元数，$D$ 为特征宽度；Norm 将坐标按场景边界归一化。当前高斯特征以及由高斯几何导出的锚点嵌入的形状为：

<!-- source-eq: sec3-2-features -->
$$
\mathbf F_{\mathrm{inst}},\ \mathbf E_{\mathrm{anc}}
\in\mathbb R^{B\times N\times D}.
$$

将两者相加作为查询，用雷达嵌入作键和值：

<!-- source-eq: eq-3 -->
$$
\begin{aligned}
\mathbf Q&=\mathbf F_{\mathrm{inst}}+\mathbf E_{\mathrm{anc}},\\
\mathbf K&=\mathbf V_{\mathrm{radar}},\qquad
\mathbf V=\mathbf V_{\mathrm{radar}},\\
\mathbf F_{\mathrm{radar}}&=\operatorname{MHA}(\mathbf Q,\mathbf K,\mathbf V).
\end{aligned}
\tag{3}
$$

每个高斯只关注最近 $K$ 个雷达点，分块计算以降低开销。

图像分支，对于每个高斯锚点，由固定及可学习三维偏移量生成的3D采样点投影到图像平面，以采样多尺度 FPN 层特征；由高斯参数预测的几何感知权重聚合不同采样点与层级尺度的特征，得到 $\mathbf F_{\mathrm{img}}$。两个聚合结果保持相同高斯维度：

<!-- source-eq: sec3-2-image-features -->
$$
\mathbf F_{\mathrm{radar}},\ \mathbf F_{\mathrm{img}}
\in\mathbb R^{B\times N\times D}.
$$

两种模态融合采用带雷达标量门的残差：

<!-- source-eq: eq-4 -->
$$
\mathbf F_{\mathrm{out}}
=\mathbf F_{\mathrm{in}}
+\operatorname{Proj}_{\mathrm{img}}(\mathbf F_{\mathrm{img}})
+\sigma(g)\operatorname{Proj}_{\mathrm{radar}}(\mathbf F_{\mathrm{radar}}).
\tag{4}
$$

可学习标量 $g$ 的初始化满足：

<!-- source-eq: sec3-2-gate-init -->
$$
\sigma(g)=0.5\qquad\text{（初始化）}.
$$

它调节雷达残差的总体强度。每层随后通过轻量 MLP 头及对齐体素上的稀疏三维卷积更新高斯参数。最后在体素中心 $\hat{\mathbf x}_m$ 累积高斯贡献，可微 splatting 头输出体素级语义概率和速度：

<!-- source-eq: sec3-2-splat-output -->
$$
p_m^{c,\mathrm{base}},\qquad
\mathbf v_m^{\mathrm{base}}\in\mathbb R^3.
$$

#### 高斯观测与证据 BKI

Sec. 3.3 的 Gaussian Observations and Evidential BKI（p.8）。基础网络输出本身不能分开证据不足和类别歧义，作者在推理阶段把每个预测高斯整理成空间观测：

<!-- source-eq: sec3-3-observation -->
$$
G_j=(\boldsymbol\mu_j,\boldsymbol\Sigma_j,\mathbf p_j,u_j).
$$

这里 $\mathbf p_j$ 改指高斯的类别 概率，与雷达稀疏点的位置同名而含义不同；$u_j$ 是高斯级预测不确定性。正文未说明其预测头、监督目标、范围或与体素级 vacuity 的换算关系。

用先验 $\boldsymbol\alpha_0$ 和空间核累计各类证据，得到体素 Dirichlet 后验均值：

<!-- source-eq: eq-5 -->
$$
\begin{aligned}
\alpha_m^c&=\alpha_0^c+
\sum_j\tilde k(\hat{\mathbf x}_m,G_j)p_j^c,\\
S_m&=\sum_{c=1}^{C}\alpha_m^c,\qquad
\mathbf p_m^{\mathrm{bki}}=\boldsymbol\alpha_m/S_m.
\end{aligned}
\tag{5}
$$

核将高斯形状与可靠度映射成邻域权重；概率向量决定证据投向哪些类。该运算让相邻预测相互支持，但观测仍来自同一网络、同一场景，相关预测不会自动变成新的独立传感器证据。先验大小、高斯数量与核范围都影响 $S_m$，其绝对尺度需要验证。

为解释不确定性输出，保留 Sec. 4.3（p.12）的评测定义；这不是新增编号方法公式：

<!-- source-eq: eval-vacuity -->
$$
u_m=\frac{C}{C+S_m},\qquad
\text{语义不确定性}=H(\mathbf p_m),\qquad
C=3,\quad S_m>0.01\ \text{（统计筛选）}.
$$

原文称该有界 vacuity 为 epistemic uncertainty。Eq. (5) 把 $S_m$ 定义为含先验的 Dirichlet 总量，因此这里不能擅自改写成其他常见证据定义或公式。Table 2 的平均强度低于类别数，不能默认先验为每类单位先验；原文没给 $\alpha_0$ 的数值。vacuity 先逐体素计算再平均，非线性公式意味着不能把平均 $S$ 直接代入来重算平均 $u$。熵的细节与先验尺度都影响解读。

#### 不确定性感知椭球核

Sec. 3.3 的 Uncertainty-Aware Anisotropic Kernel（p.8）。几何距离 $d(\hat{\mathbf x}_m,G_j)$ 由高斯协方差诱导，使用紧支撑核，只在有限空间范围传播证据：

<!-- source-eq: eq-6 -->
$$
\tilde k(\hat{\mathbf x}_m,G_j)
=k'\!\left(d(\hat{\mathbf x}_m,G_j),\,
\ell\cdot\beta e^{1-u_j}\right).
\tag{6}
$$

$\ell$ 是基准半径，$\beta$ 是缩放系数；原式是 $\beta$ 乘 $e^{1-u_j}$，不是把 $\beta$ 作为指数底。固定正半径与系数时，更低 $u_j$ 对应更大支撑。机制上，高可靠预测可覆盖更多相邻体素，不可靠预测被限制在局部；但错误且过度自信的高斯同样会扩大影响。

正文没有展开 $k'$ 的具体核函数、$d$ 的计算式、半径与缩放配置，以及 $u_j$ 的获得方式。本笔记保留这些缺口，未自行补入 Mahalanobis 距离或某一常用紧支撑核。可靠度通过改变覆盖面积影响证据量，也使低 vacuity 与高局部观测密度天然相关。

#### BKI 语义先验注入

Sec. 3.3 的 BKI Semantic Prior Injection（p.8）。仅当证据足够时，用 Dirichlet 均值中最大的类别概率形成空间门控：

<!-- source-eq: sec3-3-confidence-gate -->
$$
S_m>S_{\mathrm{thr}},\qquad
c_m=\max_c\frac{\alpha_m^c}{S_m},\qquad
w_m=w_{\mathrm{bki}}c_m.
$$

在满足条件的体素上混合基础输出与 BKI 先验：

<!-- source-eq: eq-7 -->
$$
\hat p_m^c=(1-w_m)p_m^{c,\mathrm{base}}
+w_m\frac{\alpha_m^c}{S_m}.
\tag{7}
$$

$w_{\mathrm{bki}}$ 为基础注入权重。类别一致时 $c_m$ 较大，类别冲突时权重较小；未满足证据条件的体素不执行这一注入。正文未给 $S_{\mathrm{thr}}$、$w_{\mathrm{bki}}$ 数值与取值约束，不能默认混合必为合法凸组合。即使 $c_m$ 接近一，实际主导程度仍取决于基础权重，而不是自动完全由 BKI 决定。

这个“confidence”首先度量最大类别概率，并不直接使用 Dirichlet 总浓度；总量只在门限中发挥作用。因而同类别均值、不同证据强度的体素，在越过门限后可能获得相同混合权重，仍需检查低证据过度自信的情况。

#### 雷达与 BKI 互补过滤

Sec. 3.3 的 Complementary Radar–BKI Filtering（p.8–9）。即使神经网络与邻域 BKI 都很自信，仍可能产生远处车辆幻觉；作者用附近强反射作为补充存在性线索。先建立球形邻域：

<!-- source-eq: eq-8 -->
$$
\mathcal N_m=\left\{(\mathbf p_j,\mathbf a_j)\in
\mathcal P_{\mathrm{radar}}:
\lVert\mathbf p_j-\hat{\mathbf x}_m\rVert<R\right\}.
\tag{8}
$$

这里 $\mathbf p_j$ 又是雷达点位置，$R$ 为检索半径。取最大反射功率：

<!-- source-eq: eq-9 -->
$$
P_{\max,m}=\max_{(\mathbf p_j,\mathbf a_j)\in\mathcal N_m}P_j.
\tag{9}
$$

强返回条件为：

<!-- source-eq: sec3-3-radar-threshold -->
$$
P_{\max,m}>\tau\quad\Longrightarrow\quad
\text{radar-supported，采用较宽松前景阈值}.
$$

否则视为 radar-unsupported，采用更严格前景阈值，并结合 $S_m$ 与类别后验过滤。实际阈值规则、空邻域处理、功率标度和距离归一化没有完整给出；不能将 Eq. (9) 直接当成经过物理标定的 RCS。

该策略适合利用强回波保留对象，同时在无支持区提高拒绝力度。独立评价：弱回波可能来自小 RCS、角度、遮挡或远距离，不必是空；强回波也可能是多径或杂波，不必证明当前位置存在实体。它是测量辅助过滤，正文没有雷达方程、复杂传播模型或返回真实性检验。“不牺牲召回率”仍需专门的 Precision/Recall 对照。

#### 径向速度混叠模型

Sec. 3.4 的 Aliased Residual Radial Velocity（p.9）。对射线单位方向 $\hat{\mathbf u}$，自车运动补偿后的残余径向测量位于无歧义区间，真实速度相差整数个折叠周期：

<!-- source-eq: eq-10 -->
$$
v_{\mathrm{base}}\in[-v_{\max},v_{\max}),\qquad
v_{\mathrm{true}}=v_{\mathrm{base}}+kV_{\mathrm{unamb}},\qquad
k\in\mathbb Z,\quad V_{\mathrm{unamb}}=2v_{\max}.
\tag{10}
$$

这里 $v_{\mathrm{base}}$ 是已补偿的雷达标量测量，不是网络基础三维速度 $\mathbf v_m^{\mathrm{base}}$。传感器只直接约束径向分量；折叠整数未知时，直接监督会把快目标教成错误速度。正文未给雷达无歧义速度、自车补偿的精确计算和谱峰选取规则。

#### 位移引导解混叠与三维恢复

Sec. 3.4 的 Displacement-Guided De-aliasing and 3D Recovery（p.9–10）。从占据标签提取当前动态对象 $O_n^t$，将前一帧匹配对象的质心经自车位姿变换到当前坐标，用时间差计算位移速度：

<!-- source-eq: eq-11 -->
$$
\mathbf v_{\mathrm{disp}}
=\frac{\bar{\mathbf p}_n^t-
\bar{\mathbf p}_{m^*}^{\,t-1\rightarrow t}}{\Delta t}.
\tag{11}
$$

$m^*$ 表示匹配的前帧对象；质心与射线需在同一坐标系。对象提取、对应与 $\Delta t$ 的选择未展开。该速度是标签驱动的粗运动教师，精度受到遮挡、聚合形状与对象匹配影响。

将位移投影到每条雷达射线，选择有限折叠范围内最接近的整数，并恢复径向速度：

<!-- source-eq: eq-12 -->
$$
\begin{aligned}
k_i&=\operatorname{clamp}\!\left(
\operatorname{round}\!\left(
\frac{\mathbf v_{\mathrm{disp}}\cdot\hat{\mathbf u}_i-v_{\mathrm{base},i}}
{V_{\mathrm{unamb}}}\right),-K,K\right),\\
v_i&=v_{\mathrm{base},i}+k_iV_{\mathrm{unamb}}.
\end{aligned}
\tag{12}
$$

$K$ 是最大允许折叠整数，未给数值。其逻辑是位移决定“大周期”，雷达决定周期内的细径向速度；若位移径向误差跨过折叠判别边界，整数可能选错，正文未加不确定性权重或离群鲁棒估计。

用对象内解混叠返回拟合对象三维速度：

<!-- source-eq: eq-13 -->
$$
\mathbf v_n^{\mathrm{LS}}=
\operatorname*{arg\,min}_{\mathbf v}
\sum_{i\in O_n^t}
(\mathbf v\cdot\hat{\mathbf u}_i-v_i)^2.
\tag{13}
$$

单雷达看同一对象时，射线方向近似平行，最小二乘的切向分量病态。作者保留拟合的平均径向分量，另由位移提供切向分量：

<!-- source-eq: eq-14 -->
$$
\begin{aligned}
\bar{\hat{\mathbf u}}&=\operatorname{mean}_{i\in O_n^t}\hat{\mathbf u}_i,\\
\mathbf v_\perp&=\mathbf v_{\mathrm{disp}}
-(\mathbf v_{\mathrm{disp}}\cdot\bar{\hat{\mathbf u}})\bar{\hat{\mathbf u}},\\
\mathbf v_n^*&=(\mathbf v_n^{\mathrm{LS}}\cdot\bar{\hat{\mathbf u}})
\bar{\hat{\mathbf u}}+\mathbf v_\perp.
\end{aligned}
\tag{14}
$$

这里的三维伪速度 $\mathbf v_n^*$ 组合了精细径向与粗切向教师，不是新增加了雷达切向观测。**原文平均射线没有再写单位化**；单位方向的算术平均一般不严格为单位向量，因此投影/正交分解需以实现核查。本文忠实保留原式，不静默修正；单雷达远距离近似共线时这一误差可能小，但论文没有量化。

#### 多层速度监督

Sec. 3.4 的 Training Targets and Losses（p.10）。预测体素速度 $\mathbf v_m$ 被同一对象伪速度监督。原文完整速度损失跨两行分别标为 (15)、(16)，这里合并保留全部四项：

<!-- source-eq: eq-15 -->
<!-- source-eq: eq-16 -->
$$
\begin{aligned}
\mathcal L_{\mathrm{vel}}
={}&\lambda_p\sum_{i\in\mathcal I_p}
\lVert\mathbf v_{m(i)}-\mathbf v^*_{n(i)}\rVert_1\\
&+\lambda_v\sum_{m\in\mathcal I_{\mathrm{occ}}}
\lVert\mathbf v_m-\mathbf v^*_{n(m)}\rVert_1\\
&+\lambda_c\sum_n\sum_{m\in O_n^t}
\lVert\mathbf v_m-\bar{\mathbf v}_{O_n}\rVert_1\\
&+\lambda_s\sum_m\lVert\nabla\mathbf v_m\rVert_1.
\end{aligned}
\tag{15,16}
$$

$\mathcal I_p$ 是稀疏返回索引，$m(i)$ 将返回映射到体素，$n(i)$ 或 $n(m)$ 给出对象归属；$\mathcal I_{\mathrm{occ}}$ 对应被监督的稠密占据体素。第三项使用对象内预测均值，原文以文字定义：

<!-- source-eq: sec3-4-object-mean -->
$$
\bar{\mathbf v}_{O_n}
=\operatorname{mean}_{m\in O_n^t}\mathbf v_m.
$$

四项依次约束雷达命中的体素、对象内稠密速度、对象整体一致性和空间平滑。前两项补足稀疏监督，后两项抑制局部抖动，却可能把对象边界与不同运动过度平滑。正文没有静态伪速度的构建规则、梯度离散方式、平滑掩码、归一化及 $\lambda$ 配置。

最终目标是在占据与语义损失上加 $\mathcal L_{\mathrm{vel}}$；原文没有提供占据/语义损失的具体公式及相互权重，不补写常用交叉熵或其他损失作为论文事实。动态对象标签驱动了伪速度构造，故该任务包含 LiDAR 标签与时间对应的特权监督，不能概括成纯 Doppler 自监督。

#### 训练策略、数据构建与推理

Sec. 4.1（p.10–11）选正常天气白天序列；用时间聚合、运动补偿的 LiDAR 生成语义占据真值。在已有标签上构造动态对象位移，结合雷达 Doppler 生成速度伪标签，再训练相机—雷达高斯编码器与体素头。原文只给联合训练与前述实现配置，没有冻结模块、预训练阶段、解冻计划或 BKI 端到端训练说明。

| 完成复现所需环节 | 已报告操作 | 未闭合细节 |
| --- | --- | --- |
| 标签与划分 | LiDAR 聚合、运动补偿；正常天气白天 train/val/test | 聚合窗口、语义来源、动态补偿、序列与样本列表 |
| 张量与初始化 | 对数截断、mean–max、top-K 空间筛选、深度候选、时序最近匹配 | 功率标度、各 K、阈值、空区域/首帧处理、融合权重 |
| 网络 | ResNet-101/FPN、多层融合、稀疏卷积、splat 头 | 采样与头结构、splat 公式、高斯不确定性头 |
| BKI 推理 | 高斯证据、椭球核、证据门限、概率混合、功率过滤 | 核/距离具体式、先验、所有门限、空邻域处理 |
| 运动标签 | 质心匹配、解混叠、最小二乘、径向/切向拼接 | 对象提取与跟踪、时间差、无歧义速度、折叠范围、异常返回处理 |
| 优化与评价 | AdamW、联合速度目标；占据与速度指标 | 学习率、批大小、损失权重、速度真值独立性、评测细则、耗时 |

推理顺序为：初始化当前高斯，读取图像与稀疏谱特征，多层更新并输出基础占据和速度；再运行 BKI、先验注入及回波功率过滤，得到修正占据和体素不确定性。正文没有给出 BKI 对速度场的后处理式，因此不把它写成已经修正了速度。新帧沿用上一帧高斯状态需要自车位姿；如何开始、重置或处理丢帧未说明。

训练时用标签提取的跨帧对象生成速度目标，推理时由网络预测当前速度，未要求运行真值对象匹配。这是明确的教师—推理差异。论文没有证明当前速度场可准确外推未来，也没有实时吞吐数据；结论中把更高效不确定性修正和额外数据集列为未来工作。

# My Notes

#### 文章亮点

**按测量角色组织雷达融合。** 距离、反射功率和 Doppler 分别对接锚定、存在性与运动，比把雷达笼统描述成“另一种点云”更清楚。Table 4 的递增结果支持整条路线有用，虽然每个子模块还需要独立对照。（Sec. 3；Table 4）

**高斯连接融合、体素解码与空间证据传播。** 高斯不仅减少稠密网格上的前期计算，还给后处理提供方向和尺度。可复用的价值在于同一几何支撑串起多种约束，而不是高斯本身天然提供校准的不确定性。（Eqs. 2–7）

**承认单雷达切向不可观测。** 解混叠依赖位移给出周期参考，三维恢复也明确借用位移切向分量，没有把最小二乘当成万能的三维测量恢复。这个可观测性意识值得保留。（Eqs. 10–14）

**同时报告静态/动态速度及近/中/远占据。** 能看到近距离权衡、动态长尾和改造融合基线的不足，避免总体均值掩盖关键失败场景。（Tables 1、3–4）

**对恶劣天气真值的可靠性保持克制。** 作者没有用可能劣化的 LiDAR 标签给出看似精确的天气成绩；这能防止评价对象被监督噪声主导。但相应结论必须保留为定性。（Sec. 4.2）

#### 不足之处

**不确定性证据还停留在预期趋势。** 核范围、预测高斯密度和先验本来就控制总量；雷达支持区更密、边界类别更混，均值趋势未必来自已学会区分认知与语义不确定性。没有控制距离/类别/密度，也没有校准或风险检验。预测熵不能自动解释成纯偶然不确定性。（Table 2）

**相关预测可被重复累计为“证据”。** BKI 的观测来自同一模型；更多相邻高斯一致可能表示真实支持，也可能表示共享视觉偏差。增加高斯数量或扩大核可能压低 vacuity，却未改善错误率，需检查证据对表示密度的敏感性。（Eqs. 5–6）

**功率过滤的物理性仍有限。** 反射强度不是位置真实性的充分条件，低返回也不是空的充分条件。未做距离/角度/材质标定、弱目标和多径专项评测；“RCS”命名不应代替测量与传播模型。（Eqs. 8–9）

**运动能力依赖标签教师。** 切向分量与解混叠整数依赖跨帧占据对象，而占据标签来自 LiDAR。速度参考与训练伪标签的关系没有详细说明，无法排除教师定义偏差；也没有横向、高速、稀疏回波、无返回对象的分层结果。Eq. (14) 平均方向未显式单位化，需核验实现。

**贡献分解和复现尚不充分。** 初始化/融合、Doppler/位移/多项损失、BKI/RCS 都捆绑消融；缺功率处理、核公式、高斯不确定性头、超参数和标签细节。现有文字不足以完整复现，代码地址也只是 PDF 的计划发布信息。

**外部有效性与部署未验证。** 定量测试仅单数据集正常天气白天、单前视相机；跨设备、夜间、天气、城市和传感器故障缺少量化。没有在线速度、推理延迟或显存报告；“motion”不等于未来世界模型，“uncertainty-aware”也不等于安全保证。

#### 研究启发

以下为独立研究建议，不是论文已实现的能力。方法相关：[[RadarSplat- Radar Gaussian Splatting for High-Fidelity Data Synthesis and 3D Reconstruction of Autonomous Driving Scenes]]；共享几何与测量约束相关：[[CaRaFe - Camera-Radar Radiance Fields for Scene Reconstruction]]。前者侧重雷达逆渲染，本篇侧重前馈占据，应分别继承它们的测量约束与感知接口。

1. **拆开距离初始化与谱特征融合。** 固定点数、骨干、预算与高斯初始化，比较相机、仅雷达深度、仅谱注意力、二者组合；在互斥距离段报告 FG/BG IoU、Precision/Recall 与高度误差，检验收益究竟来自几何锚定还是额外表征。
2. **测量压缩与原始域的收益边界。** 同一空间筛选比较普通雷达点、本文八维描述、完整 Doppler 谱嵌入，以及条件允许时的复数信号特征；匹配点数和计算预算，以弱目标召回、速度 MAE 与占据 IoU 判断被压缩掉的信息是否关键。
3. **让不确定性面对可控错误。** 固定类别、距离与采样密度，注入回波稀疏、图像遮挡和类冲突；比较基础概率、固定核 BKI、本文调制核与训练证据头，报告 NLL/Brier、ECE、错误检测和风险—覆盖曲线，验证信号能否预测错误。
4. **检验证据的高斯密度依赖。** 在相同几何上复制、细分或删减高斯，比较直接累计、质量守恒归一化和相关性折扣 BKI；跟踪占据误差、Dirichlet 总量与风险校准，检验重复 token 是否制造虚假置信。
5. **拆分 BKI 与回波阈值的贡献。** 用基础输出、仅 BKI、仅功率过滤、二者组合做因子对照；按距离、RCS/返回强度、遮挡与材质报告漏检/误检及 IoU，判断长距离收益来自语义平滑还是保守删除。
6. **把解混叠教师变成可拒绝监督。** 对对象匹配与质心注入受控误差，比较硬整数、候选整数概率与低可靠度拒绝；以折叠整数准确率、径向误差和高速动态 RMSE 检验教师误差何时放大成周期错误。
7. **减少切向速度的 LiDAR 标签依赖。** 在相同雷达与相机输入下，比较占据真值质心、预测对象跟踪、视觉时序位移和多雷达几何；用独立轨迹/运动真值按径向与切向分量评测，确定额外传感器几何能否替代特权教师。
8. **让物理回波约束约束高斯置信。** 将 RadarSplat 类测量重建残差或回波可见性用于高斯可靠度，比较最大功率门、残差门与二者结合；在人为多径、弱反射及标定误差下评测存在性、几何误差和校准，检验强回波是否真的对应可信对象。
9. **用独立标签检验天气迁移与效率。** 在夜间、雨雪及跨设备上建立人工核验或冗余传感器参考，比较固定融合、质量感知门与失效回退；联合报告准确率退化、校准、延迟和显存，寻找 BKI 的实际部署边界。
10. **从速度估计走向未来预测。** 用当前高斯速度推进几何，再与真实未来占据比较，并对照恒速、对象刚体与学习残差推进；按预测时距报告占据 IoU、运动误差和风险校准，检验当前速度收益是否能转化为未来场景收益。

#### 总体评价

这篇论文最可信的结论是：在 K-Radar 所选正常天气白天数据内，雷达辅助高斯融合、Doppler—位移联合速度监督与 BKI/功率后处理组成的完整方法，改善了中远距离语义占据，并比两种简化运动基线获得更低的静态和动态速度误差。其贡献主要是**测量角色清晰的实证方法组合**，而非新的完整雷达成像物理模型或已校准的不确定性理论。

现有证据尚不足以证明通用全天候鲁棒性、认知/偶然不确定性的严格分解、纯雷达完整三维运动恢复、未来占据预测或实时部署，因为缺少对应量化、独立运动参考、细粒度因子对照与部分方法定义。对 Radar-GS 后续工作，优先继承“以高斯为共同几何支撑，让距离、功率和 Doppler 分别约束可观测部分”的研究路线，再独立验证 BKI、功率过滤与位移教师的假设。

# References

Han, Z., Wu, J., Zhang, F., Ghaffari, M., & Wang, J. (2026). *RIGS: Radar-informed Gaussian splatting for uncertainty-aware 3D occupancy and motion prediction*. 本地 Zotero PDF，19 页；Zotero 会议字段为 European Conference on Computer Vision，正式出版状态未核验。[Zotero 条目](zotero://select/library/items/KMX734EW)。[原文给出的代码计划地址](https://github.com/hanzy21/RIGS)。

版本追踪：附件 `FD43MBZE` 的 PDF 创建时间为 2026-06-30；SHA-256 为 `f8340b9d3d07e14ee4d9470cc3658bbbb85ad882a193425b6e630db3fe98def4`。精读日期：2026-10-11。正文编号公式 (1)–(16)、相关未编号定义及不确定性评测定义按该附件核对；四张结果表已转为可编辑 Markdown，不混用其他版本，也不补造缺失 DOI、卷期或页码。
