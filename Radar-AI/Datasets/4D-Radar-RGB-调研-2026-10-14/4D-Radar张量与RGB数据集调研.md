---
title: 4D Radar 张量与 RGB 多模态数据集调研
date: 2026-10-14
tags: [Radar, Dataset, 4D-Radar, RGB, Multimodal]
---

# 4D Radar 张量与 RGB 多模态数据集调研

> **2026-10-21 补充**：后续检索发现本轮遗漏了 I/Q-1M（ICCV 2025），其室内子集支持原始 I/Q、官方四维张量处理、RGB 和 SLAM 参考轨迹。室内 SLAM 选型请看 [补充报告](../室内mmWave-SLAM-调研-2026-10-21/室内毫米波雷达SLAM数据集调研.md)。下文数量与结构化索引保留为 2026-10-14 的历史快照；RaDICaL 的可处理性也在补充报告中重新说明。

核查日期：**2026-10-14**。范围包含道路驾驶、人体活动、消防救援、机器人与室内外建图。优先依据作者论文、会议官网、作者仓库与官方数据说明；论文层级、模态完整性和实际获取方式分别判断。

**优先推荐 K-Radar 与 RT-Pose。** K-Radar 直接发布完整四维雷达张量；RT-Pose 的论文与官方处理流程明确支持完整四维张量，但下载原始数据后需要生成。另有 **7 项原始 ADC 或张量重建候选**，均单独列出限制，不能直接算作已经满足“现成完整 4D 张量 + RGB”的数据集。没有将点云型 4D Radar 数据集混入推荐名单。

本次保存的是调研资料与 **7 篇公开论文 PDF**，没有下载 TB 级数据本体，也没有提交访问申请。下载入口已核查到说明页，未登录验证全部数据包内部内容。

## 1. 筛选口径：四个物理维度必须保留

这里的完整 4D Radar 张量指：

\[
T(r,\theta,\phi,v),\quad
r=距离,\ \theta=方位角,\ \phi=俯仰角,\ v=多普勒速度
\]

也接受包含相同信息的笛卡尔形式 `T(v,z,y,x)`。存储值可以是功率或复数响应，二者应另行区分。

以下格式不能仅凭名称算作合格：

- `N × (x,y,z,v,...)` 是雷达点云，不是完整四维测量张量。
- `Range × Doppler × Azimuth` 缺少俯仰维；`Range × Azimuth × Elevation` 缺少完整多普勒谱。
- `Range × Doppler × Azimuth × 2` 若最后两个通道是峰值俯仰角与强度，仍然没有独立俯仰谱。
- `ADC sample × chirp × Rx × Tx` 是原始信号的四轴存储结构；需要阵列映射、标定和信号处理才能成为 RAED 张量。
- 把点云栅格化或用生成模型合成张量，不能恢复真实测量中已被删除的弱回波与完整谱信息。

因此，本报告使用三个等级：**A1：完整张量直接发布；A2：官方可生成完整张量；B：有潜力，但需要处理或发布内容核验。** “未确认”不等于“没有”。

## 2. 优先名单

| 优先级      | 数据集、团队与发表                                                         | 场景与规模                      | 完整 4D 张量情况                                                            | RGB / LiDAR / Radar 点云            | 获取及主要成本                                         |
| -------- | ----------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------- |
| **1，A1** | **K-Radar**；KAIST AVELab；**NeurIPS 2022 Datasets and Benchmarks** | 道路驾驶、多天气；约 35K 帧，58 序列     | 完整 DRAE 功率张量；`64 × 256 × 107 × 37`                                    | RGB ✓；LiDAR ✓；Radar 点云 ✓，由张量预处理得到 | 完整张量走官方服务器或硬盘；预留 16 TB 级硬盘。普通网盘包不等于完整张量         |
| **2，A2** | **RT-Pose**；华盛顿大学 IPL、成功大学；**ECCV 2024**                          | 室内外人体活动；72K 帧，240 序列，40 场景 | 官方 ADC→复数 DRAE→DZYX 流程；`64 × 256 × 128 × 32`，再转 `64 × 32 × 128 × 256` | 双目 RGB ✓；LiDAR ✓；Radar 点云可由处理流程生成 | 原始下载约 1.2 TB；官方完整展开流程约 41 TB；需要 MATLAB 和 Python |

来源：[K-Radar 会议论文](https://papers.nips.cc/paper_files/paper/2022/hash/185fdf627eaae2abab36205dcd19b817-Abstract-Datasets_and_Benchmarks.html)、[数据准备说明](https://github.com/kaist-avelab/K-Radar/blob/main/docs/dataset.md)；[RT-Pose ECCV 论文](https://www.ecva.net/papers/eccv_2024/papers_ECCV/papers/07989.pdf)、[作者仓库](https://github.com/Andy-Cheng/RT-POSE)、[官方处理说明](https://github.com/Andy-Cheng/RT-POSE/blob/main/data_processing/README.md)、[数据卡](https://huggingface.co/datasets/uwipl/RT-Pose)。

### 2.1 K-Radar：首选完整四维张量基准

**最适合**：完整雷达谱与 RGB 融合、恶劣天气感知、三维检测、雷达张量生成。研究价值判断：其数据集工作发表在 NeurIPS，且作者提供成熟的检测与预处理工具，是本次筛选中最明确的直接发布选项。[官方仓库](https://github.com/kaist-avelab/K-Radar)

关键文件夹是 `radar_tesseract`，不能与降维后的 `radar_zyx_cube` 或 `rdr_polar_3d` 混用。官方文档说明，网盘主要提供相机、LiDAR、去掉多普勒维的张量及不同密度的点云；**完整 DRAE 张量应通过服务器或硬盘渠道获取**。单帧 float32 体积按维度估算约 260 MB，文档也有约 250 MB 的表述；全量配置按 16 TB 级存储规划更稳妥。[数据与下载说明](https://github.com/kaist-avelab/K-Radar/blob/main/docs/dataset.md)

数据集许可标为 CC BY-NC-ND，代码为 Apache 2.0；公开、再分发和衍生数据使用应查阅对应条款。此处仅记录官方声明。K-Radar 发布的是处理后的完整雷达张量，**不能把它进一步假定为公开原始 ADC**。[许可说明](https://github.com/kaist-avelab/K-Radar)、[RaDelft 论文数据集比较表](https://arxiv.org/html/2406.04723v2)

**入口**：[数据准备](https://github.com/kaist-avelab/K-Radar/blob/main/docs/dataset.md) · [网盘辅助数据](https://drive.google.com/drive/folders/1IfKu-jKB1InBXmfacjMKQ4qTm8jiHrG_) · [本地会议论文](papers/K-Radar_NeurIPS2022.pdf)。

### 2.2 RT-Pose：首选人体活动与室内外扩展

论文提供人体三维姿态与定位基准，覆盖不同环境与遮挡情况。它比驾驶数据更适合人体动作、跨模态动态表征和 RGB 视频与雷达运动信息联合建模；这是基于其任务和场景的研究选型判断。[论文正文](https://arxiv.org/html/2407.13930v1)

官方处理分两步：先用 MATLAB 从 ADC 生成复数 `Doppler × Range × Azimuth × Elevation` 张量，再用 Python 转为 `Doppler × Z × Y × X` 的 `.npy`。**这里的第四维是速度，不是视频时间轴。** 在模型中额外堆叠连续帧时，需要再增加时间维。[处理说明](https://github.com/Andy-Cheng/RT-POSE/blob/main/data_processing/README.md)

数据卡明确给出约 1.2 TB 下载体积以及约 41 TB 的下载数据加保存张量体积，不能按原始包大小直接估算实验存储。数据许可为 CC BY-NC-SA 4.0。建议先处理一个序列，确认极坐标和笛卡尔转换的量值、轴顺序及磁盘开销，再决定全量展开。[官方数据卡](https://huggingface.co/datasets/uwipl/RT-Pose)

**入口**：[代码](https://github.com/Andy-Cheng/RT-POSE) · [数据](https://huggingface.co/datasets/uwipl/RT-Pose) · [处理](https://github.com/Andy-Cheng/RT-POSE/tree/main/data_processing) · [本地会议论文](papers/RT-Pose_ECCV2024.pdf)。旧数据链接可能重定向，下载时以作者仓库当前链接为准；网页文件数或图像记录行数不能替代论文的 72K 雷达帧统计。

## 3. 原始 ADC 与张量重建候选：7 项，均不计入直接合格名单

| 候选 | 团队 / 发表 | 场景与规模 | 已确认的模态 | 尚需完成的核验 | 研究优先级 |
|---|---|---|---|---|---|
| **RaDelft** | TU Delft MS3 与 Intelligent Vehicles；IEEE Transactions on Radar Systems，2024；语义标注扩展 ICASSP 2025 | Delft 驾驶；16,975 雷达帧 | ADC、雷达 cube、RGB、128 线 LiDAR、点云、里程计 | 默认 cube 压缩俯仰谱；需修改官方处理中间保存位置 | **高**：信号处理与多普勒研究 |
| **RADIal** | Valeo.ai 团队；**CVPR 2022** | 道路；约 25K 同步帧，8,252 标注帧 | ADC、RGB、16 线 LiDAR、点云、GPS/CAN | 官方常用接口输出 RD/RA/点云；完整 RAED 批量导出需自行实现与验证 | **高**：顶会与原始信号兼具 |
| **IFR / Indoor FireRescue Radar** | UBC 与 Columbia 作者；**IROS 2025** | 消防、烟雾与建筑布局；27K 帧 | ADC、RGB、16 线 LiDAR、4D 雷达点云、IMU | ADC 转完整 RAED 的流程和成品形状尚未确认 | **高**：室内三维环境理解 |
| **ColoRadar+** | CU Boulder ARPG；正式发表状态本次未确认 | 室内走廊、实验室、庭院、车库、自行车路径 | RGB-D（官方页面）；ADC、heatmap、LiDAR（官方库） | 默认 heatmap 不保留独立 Doppler 轴；需 ADC 重建，并检查 RGB 发布包 | **中高**：移动机器人与建图 |
| **RadarEyes** | 中国科学技术大学团队；DREAM-PCD，**IEEE TIP 2024** | 室内；120K 非相干帧、1.2M 相干帧，不能相加当作配对 RGB 样本数 | 双正交雷达 ADC、128 线 LiDAR、相机/位姿采集 | RGB 图像是否实际随包发布；双雷达如何形成联合完整四维谱 | **中**：规模大，模态发布细节待确认 |
| **RadarRGBD** | Song 等；2025 arXiv，正式顶会/顶刊未确认 | 室内外、低光；约 2.7K 帧 | 原始 radar matrix、RGB-D、雷达点云 | 公布矩阵是否保留全部俯仰通道；完整 RAED 生成流程未确认 | **中低**：小规模验证候选 |
| **SEW Multimodal AMR Dataset** | SEW-EURODRIVE；2026 文档版本，正式论文未确认 | 工业室内与城市室外；15,921 关键帧 | ADC、RGB、雷达点云、热成像、ToF、2D 激光 | 现成图像是 RA/RD/RE 投影，完整 RAED 需自行处理 | **中低**：工程场景补充 |

### 3.1 RaDelft：必须区分“4D 雷达传感器”与默认 cube

论文明确说明，默认雷达 cube 为 `500 × 128 × 240 × 2`：每个距离、多普勒、方位单元仅保留峰值俯仰角与功率，**不是完整俯仰谱**。[论文 II-C/II-D 数据与处理部分](https://arxiv.org/html/2406.04723v2)

不过，官方 `generateRadarCubeFFTs.m` 在求俯仰峰值前已经计算了四维 `radarCube`。代码先裁剪俯仰 bins，再执行 `max(...,4)`，随后重算方位响应、只保存降维 cube 与 `elevationIndex`。**推断：可以在压缩前保存四维响应，但这属于需要验证的处理改动，不是已下载的完整张量产品。** 峰值前代码裁剪后的形状为 `500 × 128 × 240 × 34`；FFT 网格数不等于真实角分辨率。[官方处理代码](https://github.com/RaDelft/RaDelft-Dataset/blob/main/signal_processing_matlab/generateRadarCubeFFTs.m)

数据只允许指定学术机构人员作非商业研究，须申请后获取受保护下载链接；代码为 Apache 2.0。该刊是雷达专业期刊，本报告不把它与 NeurIPS、ECCV、CVPR 或 TIP 的发表层级等同。[官方访问与许可说明](https://github.com/RaDelft/RaDelft-Dataset)

**入口**：[仓库与申请入口](https://github.com/RaDelft/RaDelft-Dataset) · [数据 DOI](https://doi.org/10.4121/4e277430-e562-4a7a-adfe-30b58d9a5f0a) · [论文 DOI](https://doi.org/10.1109/TRS.2024.3485578) · [本地预印本](papers/RaDelft_TRS2024_preprint.pdf)。

### 3.2 RADIal：不要因它常用 3D RAD 表示而忽略原始 ADC

这是优秀顶会发表的原始雷达多模态数据工作。其硬件为 12 Tx、16 Rx 高分辨率雷达，官方确认支持俯仰角估计并提供原始 ADC；因此把整个数据集直接说成“只有无高度的三维雷达”并不准确。[作者仓库](https://github.com/valeoai/RADIal)

但官方处理工具主要给出 RD 谱、RA 图与点云。`rpl.py` 的 RA 模式仅选取平行道路的一个俯仰切面，并对 Doppler 求和；点云模式虽估计方位与俯仰，也经过检测筛选。**推断：ADC 与标定表具备进一步构建 RAED 的研究条件；现有发布说明尚不能证明有现成完整四维张量。** 不应把 ready-to-use 数据包直接作为本需求的张量输入。[处理说明](https://github.com/valeoai/RADIal/blob/main/SignalProcessing/README.md)、[处理代码](https://github.com/valeoai/RADIal/blob/main/SignalProcessing/rpl.py)

**入口**：[仓库、原始与即用数据下载](https://github.com/valeoai/RADIal) · [CVPR 论文](https://openaccess.thecvf.com/content/CVPR2022/papers/Rebut_Raw_High-Definition_Radar_for_Multi-Task_Learning_CVPR_2022_paper.pdf) · [本地会议论文](papers/RADIal_CVPR2022.pdf)。

### 3.3 IFR：最值得补充的室内场景候选

官方数据页覆盖 10 栋建筑、35 种布局，提供建筑对象三维框、轨迹与传感器标定。数据卡许可为 CC BY-NC 4.0，HF 页面仅是示例子集；全量需通过作者表单申请 OneDrive 链接。[官方数据说明](https://huggingface.co/datasets/yysd123/indoor_mmwave)

ADC 说明给出复数样本形状 `256 × 16 × 16 × 12`，物理含义为采样、chirp、Rx、Tx，附带相位/频率标定。因此，**不能把这四个存储轴直接称为距离、方位、俯仰、多普勒张量**。现有工具偏向原始数据重排、标定和点云处理；若选用，需要在 CFAR 之前自行保存完整角度-速度谱。[原始数据处理说明](https://huggingface.co/datasets/yysd123/indoor_mmwave/blob/main/Raw_Data.md)

**入口**：[数据与说明](https://huggingface.co/datasets/yysd123/indoor_mmwave) · [全量申请表](https://docs.google.com/forms/d/e/1FAIpQLSfzvaSPg9pyXCApubYdeKPYM2QRk_IlWTlWhXKsqSitsoSrig/viewform) · [本地 IROS 论文](papers/IFR_IROS2025.pdf)。

### 3.4 ColoRadar+：RGB 增补版值得关注，不能沿用原版结论

原版 ColoRadar 没有 RGB；**ColoRadar+ 官方页面明确新增 RGB-D**，并提供 Globus 下载入口。页面的论文引用仍带 arXiv 编号占位符，故本次不声称扩展版已发表 IJRR 或其他顶刊。[扩展版官方页面](https://arpg.colorado.edu/coloradarplus/)

官方库的扩展版读取器支持 `adc_samples`，但 heatmap 的元素数为 `Elevation × Azimuth × Range × 2`；这里不包含独立 Doppler bins 轴。**推断：可利用 ADC 重建谱；默认 dense heatmap 不能直接当完整 RAED 使用。** 本次没有实际下载 RGB 包验证配对完整性。[扩展版读取器源码](https://github.com/arpg/coloradar-library/blob/main/src/run/coloradar_plus_run.cpp)

**入口**：[场景与下载](https://arpg.colorado.edu/coloradarplus/) · [处理库](https://github.com/arpg/coloradar-library)。

### 3.5 RadarEyes：优秀期刊与大规模，仍须确认 RGB 发布

作者仓库确认双正交 AWR1843 雷达的 ADC、预处理代码、LiDAR 和 ZED 2i 相机/位姿采集；相机被用于定位，并不自动证明申请下载包里包含可用的同步 RGB 图像。[作者仓库](https://github.com/ruixv/RadarEyes)

DREAM-PCD 的正式 DOI 为 `10.1109/TIP.2024.3512356`；仓库引用中的 2023 是预印本年份，不应替代正式发表年份。**只有确认同步 RGB、两台雷达的时间对应、阵列标定和完整四维谱处理后，才可升级为符合条件。** 双正交雷达的点云融合也不等于同一测量立方体的联合四维响应。[作者数据卡](https://huggingface.co/datasets/ruixu1/RadarEyes)、[论文 DOI](https://doi.org/10.1109/TIP.2024.3512356)

**入口**：[申请方式与协议](https://github.com/ruixv/RadarEyes) · [HF 申请入口](https://huggingface.co/datasets/ruixu1/RadarEyes) · [本地 2023 预印本](papers/DREAM-PCD_TIP2024_preprint2023.pdf)。

### 3.6 RadarRGBD：明确有 RGB-D 与原始矩阵，但完整俯仰谱待核验

采用 TI 级联雷达与 Kinect V2，覆盖室内、室外和低光环境。论文报告约 2.7K 帧，雷达原始矩阵采用 `128 × 86 × 64` 的表示。**86 通道究竟保留哪些虚拟阵元、能否构建完整俯仰维，需要核对下载样本与阵列映射，不能从“高分辨率雷达”推断已经有 RAED 张量。** 本次只确认 2025 预印本与作者仓库，未确认正式顶会/顶刊录用。[论文](https://arxiv.org/abs/2505.15860)、[作者仓库](https://github.com/song4399/RadarRGBD)

**入口**：[仓库中的网盘入口](https://github.com/song4399/RadarRGBD) · [本地预印本](papers/RadarRGBD_preprint2025.pdf)。

### 3.7 SEW Multimodal AMR：工程完整度高，发表优先级较低

当前文档为 2026 版本。提供原始 ADC `.mat`、RGB、雷达点云、热成像、ToF 与二维激光；主包 78 GB，解压约 162 GB，另有预览和前序帧包。数据许可标为 CC BY-SA 4.0。它的场景与多模态组合有实用价值，但本次未确认顶会/顶刊论文。[当前官方说明](https://github.com/SEW-Eurodrive-Open-Source/Multimodal_AMR_dataset)

雷达为 AWR1843AOP，支持俯仰与方位；现成雷达图像分别是 RA、RD、RE 的幅值/相位投影，**不是联合四维谱**。原始 ADC 与完整 TDM-MIMO 配置使其成为可进一步处理的候选；其 ToF 点云和 2D 激光扫描也不能记作高线数三维 LiDAR。[雷达说明](https://github.com/SEW-Eurodrive-Open-Source/Multimodal_AMR_dataset/blob/main/sensors_and_calibration/radar/radar.md)

**入口**：[下载页](https://share.sew-eurodrive.de/sew-dataset/) · [官方说明](https://github.com/SEW-Eurodrive-Open-Source/Multimodal_AMR_dataset)。

## 4. 常见数据集的排除与边界说明

下面的工作可作为点云或低维雷达基准，但本次没有证据将其纳入完整四维张量推荐名单。排除仅针对本任务的数据格式要求，不代表论文质量不足。

| 数据集 | 本次不纳入的原因 | 一手依据 |
|---|---|---|
| View-of-Delft / VoD | 已发布 3+1D Radar 点云、RGB 和 LiDAR；完整 RAED/ADC 未确认 | [官方文档](https://tudelft-iv.github.io/view-of-delft-dataset/) |
| TJ4DRadSet | 发布雷达数据是 `N × 8` 点云，不是测量张量；还应区分采集模态与当前发布模态 | [作者 README](https://github.com/TJRadarLab/TJ4DRadSet) |
| Dual Radar | 论文数据记录说明公开雷达与 LiDAR `.bin` 为点云 | [Scientific Data 作者正文](https://pmc.ncbi.nlm.nih.gov/articles/PMC11907064/) |
| OmniHD-Scenes | 即使作者仓库宣布 TPAMI 2026 录用，当前雷达接口仍为点云；未确认完整张量发布 | [作者仓库](https://github.com/TJRadarLab/OmniHD-Scenes)、[雷达读取配置，load_dim=8](https://github.com/TJRadarLab/OmniHD-Scenes/blob/main/projects/configs/PointPillars_NewScenes/pointpillars_4DRadar.py) |
| WaterScenes | TITS 2024，水面场景很有价值，但发布雷达形式为点云，完整张量未确认 | [作者仓库](https://github.com/WaterScenes/WaterScenes)、[论文](https://arxiv.org/abs/2307.06505) |
| ColoRadar 原版 | 有 ADC 与密集雷达表示、LiDAR，但缺少 RGB；不能与新增 RGB-D 的 ColoRadar+ 混淆 | [原论文](https://arxiv.org/abs/2103.04510)、[扩展版说明](https://arpg.colorado.edu/coloradarplus/) |
| RaDICaL | 有 ADC 与 RGB-D，但官方常用处理及比较表不提供完整俯仰谱；未确认可复现完整 RAED 版本 | [官方数据页](https://databank.illinois.edu/datasets/IDB-3289560)、[RaDelft 比较表](https://arxiv.org/html/2406.04723v2) |
| CARRADA | 常见发布形式为 RA/RD 或 RAD，缺少完整俯仰轴 | [RaDelft 论文比较表](https://arxiv.org/html/2406.04723v2) |
| CRUW | 公开基准使用 RA 表示，不满足完整 R/A/E/D | [RaDelft 论文比较表](https://arxiv.org/html/2406.04723v2) |
| RADDet | Range-Azimuth-Doppler 三维张量，没有独立俯仰维 | [作者论文](https://arxiv.org/abs/2105.00363) |
| RadarScenes | 雷达点云；官方明确传感器不提供 elevation；相机主要作场景参考 | [作者数据发布页](https://zenodo.org/records/4559821) |

说明：RaDICaL 的硬件描述不能单独证明“物理上完全不能估计俯仰”；本次排除的是**未确认发布/处理流程满足完整 RAED**，不是据此否定硬件潜力。RADIal 则因官方公开俯仰标定与估计代码，被保留为 B 类候选。

## 5. 按研究目的选型

以下是基于上述证据的研究建议，不是作者对这些任务的直接承诺。

| 研究目的 | 建议顺序 | 理由 |
|---|---|---|
| 直接使用完整测量张量与 RGB 建模 | **K-Radar → RT-Pose** | 前者直接发布；后者有官方完整生成流程 |
| 人体动作、姿态、RGB 视频与雷达动态建模 | **RT-Pose** | 室内外动作序列与三维人体标签最匹配 |
| 室内建筑理解、雷达辅助重建 | **IFR → ColoRadar+**，都先做张量验证 | 前者建筑与烟雾场景、LiDAR/轨迹/三维框；后者移动场景丰富 |
| 原始信号处理、角度/多普勒算法 | **RaDelft → RADIal → IFR** | 提供 ADC；RaDelft 的完整谱中间步骤较清楚 |
| 优先论文层级，同时容许自建处理流程 | **K-Radar / RT-Pose / RADIal**，再考察 RadarEyes | NeurIPS、ECCV、CVPR、TIP；后两项仍受模态与处理核验限制 |

建议先取一个序列完成四项检查：**RGB 是否实际发布并可配对；张量四轴的物理含义；俯仰与 Doppler 是否保持为谱而非峰值/均值；标定与时间戳是否足以投影和融合。** 对 RT-Pose 优先按序列生成；对 B 类候选先做数帧完整谱实验，再承诺全量处理。

若用于三维重建、Gaussian Splatting 或世界模型，还要检查连续相机位姿、覆盖路径、动态物体处理与帧间对应。**同时有 RGB 和雷达不等于已具备高质量重建条件。** 应保留原始雷达坐标与标定，避免把 RGB 的视角颜色监督直接等同于雷达反射强度监督。

## 6. 资料包说明

- [来源与证据索引](来源与证据索引.md)：关键结论、核查位置、发表及访问状态。
- [结构化数据集索引](数据集索引.json)：9 个优先/候选数据集的机器可读信息。
- [论文引用](论文引用.bib)：7 篇已归档论文的引用信息；ColoRadar+ 与 SEW 不虚构发表条目。
- [论文归档清单](论文归档清单.json)：公开来源、页数、体积和 SHA-256。
- `papers/`：7 篇论文原文件，其中 RaDelft、DREAM-PCD、RadarRGBD 是预印本版本，文件名已标明。

所有“本次未确认”的条目保留为明确的不确定性；本报告不声称检索穷尽全部公开数据集。
