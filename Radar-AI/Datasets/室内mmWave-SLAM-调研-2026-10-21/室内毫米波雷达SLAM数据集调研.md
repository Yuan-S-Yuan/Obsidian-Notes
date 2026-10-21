---
title: 面向室内 SLAM 的毫米波雷达张量与 RGB 数据集
date: 2026-10-21
tags: [Radar, SLAM, Dataset, Indoor, RGB, Radar-Tensor]
---

# 面向室内 SLAM 的毫米波雷达张量与 RGB 数据集

核查日期：**2026-10-21**。沿用此前条件：雷达数据须保留距离、方位、俯仰、多普勒四个物理维度，必须有 RGB，LiDAR 与雷达点云可选。本次额外核查移动采集、连续轨迹、位姿参考与时间/空间标定。

**有相关数据集。若接受“原始 I/Q + 官方完整四维张量处理流程”，首选 I/Q-1M 的 indoor 子集。** 它兼具 ICCV 2025 发表、室内移动、多模态原始数据与轨迹参考。ColoRadar+、IFR 和 RadarEyes 是相关候选，但目前仍有完整张量生成或 RGB 实际发布方面的核验缺口。

**如果要求“下载包内已存好完整 RAED 张量 + RGB + 室内连续 SLAM 轨迹”，本次尚未确认一个无需额外处理或内容核验的直接选项。** 原始信号可处理与现成张量发布分开记录。

本次也纠正前一轮检索的遗漏：I/Q-1M 应当加入总体数据集名单。以下结论补充此前 [通用数据集调研](../4D-Radar-RGB-调研-2026-10-14/4D-Radar张量与RGB数据集调研.md)，不是继续按检测/姿态数据集的优先级选 SLAM 数据。

## 1. 重点比较

| 数据集 | 室内与 SLAM 条件 | 雷达与 RGB | 位姿/参考信息 | 发表与团队 | 对原条件的判断 |
|---|---|---|---|---|---|
| **I/Q-1M / indoor** | 室内手持移动、楼层与多区域覆盖；约 **310K 样本、8.9 h** | 原始 I/Q；官方 4D FFT 输出 **R×D×A×E = 256×64×8×2**；RGB、LiDAR、IMU | Cartographer LiDAR/IMU 轨迹；按雷达/相机时间戳提供位姿文件 | **ICCV 2025**；CMU、Bosch、UW–Madison | **首选：符合“官方可生成完整张量”口径**；不是预存成品张量，也不是独立动捕真值 |
| **ColoRadar+** | 实验室、走廊、车库等移动序列；面向里程计/建图 | ADC 与 dense heatmap；官方声明增加 RGB-D；LiDAR、IMU | 改进参考里程计；官方库支持 groundtruth 文件 | CU Boulder ARPG；扩展版正式发表本次未确认 | **有条件推荐**：要从 ADC 保留完整 Doppler 维，并确认 RGB 包及同步 |
| **IFR** | 多建筑、烟雾与消防场景；27K 帧、10 栋建筑/35 种布局 | ADC、RGB、LiDAR、雷达点云、IMU | 发布结构列有 `Trajectory.txt` 与建筑点云地图；建图说明使用 DLO | **IROS 2025**；UBC/Columbia 作者 | **场景很匹配的候选**：完整 RAED 仍需处理；轨迹质量与评估协议需核查 |
| **RadarEyes** | 室内移动平台，雷达重建数据；有相机里程计 | 双正交雷达 ADC、LiDAR、ZED 2i 相机；同步 RGB 文件是否随包发布未确认 | 相机/IMU 里程计与对应位姿；独立外部参考未确认 | **IEEE TIP 2024**，DREAM-PCD；USTC | **备选**：须确认 RGB 与张量生成；不能把相机里程计直接当独立高精度真值 |

一手依据：[I/Q-1M 数据说明](https://radarml.github.io/red-rover/iq1m/)、[GRT 论文 §4.1](https://arxiv.org/html/2509.12482v1)、[ColoRadar+ 官方页](https://arpg.colorado.edu/coloradarplus/)、[IFR 数据说明](https://huggingface.co/datasets/yysd123/indoor_mmwave)、[RadarEyes 作者仓库](https://github.com/ruixv/RadarEyes)。

## 2. I/Q-1M：最值得先做实验的选项

### 2.1 为什么满足数据要求

它是 *Towards Foundational Models for Single-Chip Radar* 引入的数据集，正式发表于 **ICCV 2025**。论文明确将原始 I/Q 转为 `Range × Doppler × Azimuth × Elevation` 四维 cube，而非把点云称作张量。官方示例张量形状为 `256 × 64 × 8 × 2`。**俯仰维只有 2 个 bins，信息非常有限，但仍是保留的独立物理轴；不能把它等同于高分辨率级联雷达。**[会议论文](https://openaccess.thecvf.com/content/ICCV2025/papers/Huang_Towards_Foundational_Models_for_Single-Chip_Radar_ICCV_2025_paper.pdf)、[论文全文](https://arxiv.org/html/2509.12482v1)

数据发布结构明确列有原始 `radar/iq`、雷达内参、时间戳、掉包标记、RGB 视频、LiDAR 与 IMU，以及按相机和雷达时间戳组织的位姿。这比“传感器平台上装有相机”的证据更强：已在发布说明中列出视频文件。[数据格式](https://radarml.github.io/red-rover/iq1m/)

### 2.2 室内 SLAM 为什么匹配

室内子集在 CMU 建筑内部手持采集。论文附录说明，轨迹覆盖不同楼层或楼层组合，并有前向行走和侧向行走两种采集方式。**研究判断：适合雷达/RGB/IMU 里程计、运动方向变化下的鲁棒性、跨楼层环境泛化，以及带位姿的雷达地图表示。** 它的论文主任务是感知与运动估计，不能据此声称作者已经提供了完整闭环 SLAM 基线。[论文附录 A.4、B.3、B.4](https://arxiv.org/html/2509.12482v1)

### 2.3 需要注意的位姿条件

官方目录包含 `_slam/trajectory.csv`、`_radar/pose.npz`、`_camera/pose.npz` 和 `_lidar/pose.npz`。参考由 Cartographer 融合 LiDAR 与 IMU 生成。它可以作为轨迹监督或比较基准，但**应称“SLAM 生成的参考轨迹”，不等同于独立的动作捕捉/测量系统真值**。实验前应检查世界坐标、机体/传感器外参、插值方式与无效区段；逐帧位姿文件的存在不自动保证所有序列适合闭环评估。[文件结构](https://radarml.github.io/red-rover/iq1m/)、[论文 Ego-Motion 部分](https://arxiv.org/html/2509.12482v1)

### 2.4 获取与处理入口

- [数据总说明](https://radarml.github.io/red-rover/iq1m/)
- [下载说明](https://radarml.github.io/red-rover/iq1m/osn/)：填写作者短问卷取得 OSN 访问密钥；支持只下载 indoor 或单条 trace。
- [当前官方 GRT 参考实现](https://radarml.github.io/nrdk/grt/)：使用 `roverd` 加载、`xwr` 处理雷达信号；旧研究仓库已建议新项目使用 NRDK。
- [旧 GRT 仓库](https://github.com/WiseLabCMU/grt)：用于核对论文设置和原始配置。

当前下载文档给出全量 **3.2 TB / 2.9 TiB**；这是三类场景的总量，不能当作 indoor 子集体积。官方支持按建筑/trace 获取，例如 `indoor/baker/baker.1.fwd`。分批处理比先展开全部张量更实用。发布视频为匿名化版本，实际位置是 `_camera/video.avi`；复现时不要因 `camera/` 下未见视频就误判 RGB 缺失。[下载说明](https://radarml.github.io/red-rover/iq1m/osn/)

## 3. ColoRadar+：优先做雷达里程计对照，但仍需验证数据包

这是 ColoRadar 的扩展版。官方项目页明确写明新增 RGB-D、改进参考里程计，并提出 DeepRIO；室内包含实验室和工程楼走廊，另有地下与地上车库。**原版 ColoRadar 的 IJRR 2022 发表不能自动算作扩展版的正式发表。** 当前扩展版页面的引文仍含占位符。[官方页面](https://arpg.colorado.edu/coloradarplus/)

官方读取器同时支持 ADC、heatmap 和 groundtruth 轨迹。可是 heatmap 元素数为 `Elevation × Azimuth × Range × 2`，没有独立 Doppler bins 轴。因此要坚持原来的完整四维谱要求，应从 ADC 开始，并在 Doppler 压缩前保存完整谱。此项属于**有代码与原始数据支撑的处理候选，尚未在样本上实际复现**。[官方读取器](https://github.com/arpg/coloradar-library/blob/main/src/run/coloradar_plus_run.cpp)

建议优先核对 IRL、EC hallways 的以下内容：RGB-D 是否实际可下载、图像和 ADC 是否对应同一条 run、相机/雷达/机体外参、groundtruth 的坐标和生成方法。作者提供 [Globus 入口](https://app.globus.org/file-manager?origin_id=986f22f1-394e-4dc8-b7c5-77eb7eceb3d4)；本次未登录下载验证。**不建议直接将其写为“现成完整张量 + RGB 已全部验证”的数据集。**

## 4. IFR：适合退化环境与语义 SLAM 的场景补充

IFR 的重要价值是室内建筑布局与消防条件。它包含 ADC、RGB、LiDAR、雷达点云、IMU，提供建筑对象三维框与地图；发布结构有 `Trajectory.txt`。**研究判断：适合语义地标、雷达辅助建图、烟雾下视觉失效时的传感器融合研究，作为纯里程计标准基准则还需核查轨迹。**[官方数据说明](https://huggingface.co/datasets/yysd123/indoor_mmwave)

其原始信号重排形状为 `256 × 16 × 16 × 12`，对应 ADC samples、chirps、Rx、Tx；这不是已处理好的 RAED。应利用阵列配置和相位/频率标定，生成独立的距离、方位、俯仰和 Doppler 响应，再决定是否使用点云。[ADC 处理说明](https://huggingface.co/datasets/yysd123/indoor_mmwave/blob/main/Raw_Data.md)

全量通过作者表单申请，HF 当前提供示例子集。应首先核查轨迹时间戳、姿态表示、烟雾区段的参考估计来源，以及这些数据是否与 ADC/RGB 全程重叠。官方以 DLO 构建建筑地图的说明，不能证明轨迹是独立外部真值，也不能证明烟雾中仍保持同等参考精度。[数据与访问说明](https://huggingface.co/datasets/yysd123/indoor_mmwave)

## 5. RadarEyes 与 RaDICaL：可以考察，暂不作为首选

**RadarEyes** 有室内移动采集、双正交雷达 ADC、LiDAR 和 ZED 2i 相机里程计。关键缺口是：作者公开说明没有充分确认同步 RGB 图像实际随下载包发布；双雷达分别采集的信号也不能未经核验就称为一个联合完整四维谱。它更适合先联系/申请后检查样本，再作为跨设备或高密度雷达重建补充。[作者仓库](https://github.com/ruixv/RadarEyes)、[作者数据卡](https://huggingface.co/datasets/ruixu1/RadarEyes)

**RaDICaL** 的官方页面确认原始 ADC、RGB-D、IMU 及 indoor 配置。GRT 作者也将其列为可使用 4D data cube 的数据源。因此，应修正此前可能产生的印象：**不能因为常见示例没有俯仰输出，就断言 RaDICaL 物理上不具备四维处理条件。** 但本次仍未确认可直接用于室内 SLAM 的完整位姿真值、闭环轨迹与现成处理包，故暂列次级候选。[官方数据页](https://databank.illinois.edu/datasets/IDB-3289560)、[GRT 数据比较与附录](https://arxiv.org/html/2509.12482v1)

## 6. 名称很相关，但不满足当前严格要求的工作

| 数据集/工作 | 与室内 SLAM 的关系 | 本次不纳入严格合格名单的原因 |
|---|---|---|
| **SNAIL-Radar-Indoor** | 专门面向退化室内 SLAM；217 序列，约 851.5 分钟；含烟雾、人群、反射与跨楼层条件 | 官方列表没有 RGB；格式页明确当前不发布原始 ADC，只有处理后的雷达点云 |
| **SNAIL Radar，IJRR 2025** | 成熟 4D Radar SLAM 基准；有双目相机 | 雷达发布为 ARS548/Oculii 点云/轨迹，完整张量未确认；与 Indoor 版不是同一数据集 |
| **ColoRadar 原版，IJRR 2022** | 经典室内外雷达里程计/建图数据 | 无 RGB；不能把 ColoRadar+ 的新增模态倒推回原版 |
| **DART，CVPR 2024** | 多个室内房屋/办公室场景，带 LiDAR 定位，适合雷达地图/新视角合成 | 发布训练表示是分 Doppler 列的 RA 数据，未确认独立俯仰谱与同步 RGB 序列；现场示意照片不等于配对图像数据 |
| **RadarSim** | 手持 RGB/雷达多模态神经场重建，研究方向接近 | 官方页面仍标记代码和数据 coming soon；完整 RAED 发布也未确认 |
| **milliMap / milliEgo** | 室内雷达建图/雷达惯性里程计的重要早期工作 | 作者仓库现有训练/测试材料未充分证明提供完整 RAED；不能凭“raw”或任务名称直接满足原条件 |
| **RT-Pose，ECCV 2024** | 有室内、RGB 与官方完整张量流程 | 人体姿态基准；本次未确认移动传感器连续轨迹与自运动参考，不能把人体轨迹当作传感器轨迹 |
| **K-Radar，NeurIPS 2022** | 完整张量与 RGB，适合道路感知/相关运动研究 | 不是室内数据集，不能作为室内 SLAM 主数据 |

来源：[SNAIL-Indoor 规模](https://snail-radar-indoor.github.io/docs/summary.html)、[发布格式](https://snail-radar-indoor.github.io/docs/format.html)、[SNAIL Radar 格式](https://snail-radar.github.io/docs/format.html)、[ColoRadar 官方页](https://arpg.colorado.edu/coloradar/)、[DART 数据格式](https://github.com/WiseLabCMU/dart/blob/main/docs/datasets.md)、[RadarSim 官方页](https://sally-chen.github.io/radar-sim/)、[milliMap 仓库](https://github.com/ChristopherLu/milliMap)、[milliEgo 仓库](https://github.com/ChristopherLu/milliEgo)、[RT-Pose](https://github.com/Andy-Cheng/RT-POSE)、[K-Radar](https://github.com/kaist-avelab/K-Radar)。

SNAIL-Radar-Indoor 的轨迹也应谨慎使用：作者明确称为方法生成的场景级参考；无烟主要使用 FAST-LIO2，完全烟雾使用带 AHRS/气压约束的 iRIOM，部分烟雾会切换 LIO/RIO。**若比较另一个雷达惯性系统，不能忽略参考轨迹本身使用雷达造成的相关性。** 独立端点/地图约束应与逐帧参考分开评价。[参考轨迹说明](https://snail-radar-indoor.github.io/docs/groundtruth.html)

## 7. 实验选型建议

以下为基于数据条件的建议，不代表这些数据集作者已经实现对应方法。

| 目标 | 建议主数据 | 建议补充 |
|---|---|---|
| 完整 4D 张量 + RGB + IMU 的室内融合里程计/SLAM | **I/Q-1M indoor** | 样本核验后的 ColoRadar+ |
| 雷达稠密地图、RGB 约束的空间表示或神经 SLAM | **I/Q-1M indoor** | IFR；DART 仅作为降维雷达地图方法参考 |
| 烟雾、低能见度、消防语义 SLAM | **IFR，先验证 ADC 与轨迹** | 若允许放弃 RGB 和张量，加入 SNAIL-Radar-Indoor |
| 传统雷达点云里程计、闭环与回环检索 | 原版 ColoRadar / SNAIL 系列 | 这是放宽原条件后的另一套基准，不与严格结果混算 |

建议最小验证顺序：

1. 先获取 I/Q-1M 一条 indoor trace，保留 **I/Q、RGB、IMU、时间戳、参考位姿与标定**；不要照只做雷达/LiDAR 任务的教程排除 RGB 视频。
2. 按官方流程生成带独立 Doppler/俯仰轴的四维响应，确认 shape、轴顺序、幅相表示和有效帧标记。
3. 先复现短程自运动，再评估长程漂移；单独检查是否存在可用回环，不能由目录名或路线重复直接断言有标准回环标签。
4. 使用 LiDAR 参考监督/评价时区分“只用雷达/RGB/IMU 推理”和“训练/真值使用 LiDAR”；按建筑划分训练与测试，避免相邻帧与重复楼层泄漏。
5. 再取 ColoRadar+ 的走廊/实验室或 IFR 的烟雾场景验证跨域表现。评估 ATE/RPE 前固定时间同步、外参、参考坐标和 SE(3)/Sim(3) 对齐策略。

## 8. 资料与核查边界

- [来源与核查记录](来源与核查记录.md)
- [结构化选型信息](数据集选型索引.json)
- [新增 GRT / I/Q-1M 论文引用](论文引用.bib)；其余已有论文见前期资料包。
- 本次未下载数据本体、未申请密钥、未联系作者，也未实际运行 ADC 转换或 SLAM。
- 结论基于作者公开文档、代码与论文；“已确认可生成”与“已在本机复现”不同。
- 下载版本与访问方式可能变化，实际取数以当前作者入口为准。
