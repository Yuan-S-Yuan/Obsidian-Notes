调研日期：2026-10-10。主清单收录 20 篇已核实顶刊/顶会发表信息的工作，另附 3 篇扩展阅读及 2 篇不计入主清单的相关工作。本次为有针对性的代表性文献检索，并非穷尽所有论文的系统综述。
## 筛选口径
- 同时具有预训练视频生成/视频扩散模型，以及明确的 3D/4D Gaussian Splatting 表示、渲染、生成或监督环节。普通单目视频重建、仅图像扩散结合 GS 的论文不作为本次主线。
- 发表证据优先使用 CVF、NeurIPS、ICLR 官方论文集、ACM DOI；单位与方法细节使用作者项目页或论文正文。以正式发表年份为准，不以 arXiv 首次上传年份替代会议年份。
- “优秀团队/高校”按计算机视觉、图形学、生成模型领域具有较强研究积累的团队筛选；团队列为实际署名机构的简列，不做高校排名，也不将知名作者曾就职的机构当成论文单位。
- “视频生成大模型”采用预训练视频生成基础模型的宽口径。2024 年的 SVD、ModelScope、I2VGen-XL 等基础模型也纳入；不会将其规模和能力等同于后来的 CogVideoX、Wan 等模型。
- 文中“4D”指随时间变化的三维场景。它可以采用 canonical 3DGS 加变形场，并不一定是以四维协方差定义的原生 4D Gaussian。
- 方法事实与选题判断分开。下述“阅读价值”“适用范围”“选题判断”是基于公开方法的综合分析，不是论文宣称的统一排名。没有在本机复现实验，也不对不同数据集的 SOTA 数字作横向排名。

## 三类结合方式及一类应用闭环

| 路线 | 主要过程 | 最终输出 | 代表论文 |
|---|---|---|---|
| 视频生成帮助 GS | 生成多视角或多视角×时间的视频，再优化/预测 Gaussians | 静态 3D 或动态 4D 资产 | CAT4D、DimensionX、Diffusion4D、EG4D、Free4D |
| 视频模型内部或解码端生成 GS | 利用视频模型特征/latent，通过显式三维模块或 GS 解码器输出 Gaussians | 可渲染三维表示 | GGS、Wonderland、VideoRFSplat、Lyra、FlashWorld |
| GS 帮助视频生成 | 三维/四维表示渲染控制信号，或生成训练数据，交给视频模型 | 受控视频 | GS-DiT、Virtually Being、WorldSplat |
| 场景与应用闭环 | 生成视频、GS 重建与再渲染交替，用于驾驶、机器人等 | 场景与合成数据 | StreetCrafter、EnerVerse |

类别允许交叉。例如 WorldSplat 既生成 Gaussians，也用视频模型修复其渲染；GuideVD 与 VidSplat 既用 GS 约束视频生成，也用生成结果改善 GS。

## 主清单速览

| 编号 | 工作 | 正式发表 | 团队/高校简列 | 结合点及输出 |
|---|---|---|---|---|
| 01 | Lyra | ICLR 2026 | NVIDIA、Toronto、Vector、SFU | 视频 latent 的 GS 解码与自蒸馏；3D/4D |
| 02 | Generative Gaussian Splatting / GGS | ICCV 2025 | Meta Reality Labs Zurich | 去噪网络中引入 Gaussian 特征场；静态 3D |
| 03 | Wonderland | CVPR 2025 | Snap、Toronto、UCLA | 视频 latent → 前馈 GS 重建；静态 3D |
| 04 | VideoRFSplat | ICCV 2025 | EverEx、KAIST、Yonsei | 位姿与多视角联合生成 → GS 解码；静态 3D |
| 05 | FlashWorld | ICLR 2026 | 厦门大学、腾讯、复旦大学 | 双模式生成与跨模式蒸馏；静态 3D |
| 06 | GS-DiT | CVPR 2025 | CUHK MMLab、CPII、Avolution AI | 动态 Gaussian 渲染条件 → CogVideoX；视频 |
| 07 | Virtually Being | SIGGRAPH Asia 2025 Conference Papers | Eyeline Labs、Netflix | 4DGS 人体采集重渲染 → 视频个性化；视频 |
| 08 | WorldSplat | ICLR 2026 | 南开大学、小米汽车、南京大学 | 前馈 4DGS → 视频模型精修；驾驶视频 |
| 09 | EnerVerse | NeurIPS 2025 | 上海交大、智元、上海 AI Lab、CUHK、NUS | 多视角视频生成与 4DGS 数据闭环；机器人数据 |
| 10 | CAT4D | CVPR 2025 | Google DeepMind、Columbia、UCSD | 相机/时间条件视频扩散 → 可变形 GS；4D |
| 11 | DimensionX | ICCV 2025 | 清华大学、HKUST、ShengShu | 空间/时间解耦视频扩散 → GS；3D/4D |
| 12 | 4Real | NeurIPS 2024 | Snap、CMU | 动态视频+冻结时间视频 → 可变形 GS；4D |
| 13 | 4Real-Video-V2 | NeurIPS 2025 | Snap、KAUST | 融合视角/时间注意力 → 前馈动态 GS；4D |
| 14 | Diffusion4D | NeurIPS 2024 | Toronto、北交、UT Austin、Cambridge | 环绕动态视频 → 粗到细 GS；4D 物体 |
| 15 | EG4D | ICLR 2025 | 中科大、香港城大、Cornell | 显式多视角视频 → 动态 GS；4D 物体 |
| 16 | Free4D | ICCV 2025 | 华中科大、NTU、大湾区大学 | 无视频模型微调的多视角生成 → 4DGS；4D 场景 |
| 17 | ViewCrafter | IEEE TPAMI，2025 在线发表信息 | 北大、CUHK、腾讯、HKUST、Monash | 点云条件视频生成 → 下游 3DGS；静态 3D |
| 18 | StreetCrafter | CVPR 2025 | 浙大、理想汽车、Cornell | LiDAR 条件视频扩散 → 动态 GS 蒸馏；驾驶场景 |
| 19 | Taming Video Diffusion Prior / GuideVD | CVPR 2025 | HKUST、华为诺亚 | GS 渲染约束视频去噪 → GS 补全；静态 3D |
| 20 | VidSplat | SIGGRAPH 2026 Conference Paper | 清华、快手、Wayne State | 几何引导 Wan2.1 + 迭代 GS 重建；静态 3D |

以上发表和机构证据逐篇列于下文。“SIGGRAPH Conference Papers”与“ACM TOG 期刊论文”是不同发表轨道，本报告没有将前者写成 TOG。

## 逐篇阅读卡片

### 01. Lyra: Generative 3D Scene Reconstruction via Video Diffusion Model Self-Distillation

**发表与团队：** ICLR 2026；Sherwin Bahmani、Tianchang Shen 等，NVIDIA、University of Toronto、Vector Institute、Simon Fraser University。正式发表依据：[ICLR 论文集](https://proceedings.iclr.cc/paper_files/paper/2026/hash/85e446f011bd3b6ee382ef2a7e47f20e-Abstract-Conference.html)；机构与方法依据：[NVIDIA 项目页](https://research.nvidia.com/labs/toronto-ai/lyra/)。

**如何结合：** 基于相机可控视频模型 GEN3C，保留并冻结预训练视频模型与 autoencoder，另训练 3DGS decoder。用原 RGB decoder 输出作为监督，使生成 Gaussians 的渲染匹配视频模型生成的图像；推理时直接从视频 latent 解码 GS。训练 GS decoder 可以使用模型生成的合成数据，不依赖真实多视角训练数据或真值 GS。

**任务与阅读价值：** 单图/文本辅助的静态场景生成，以及单目视频到动态 Gaussians。适合研究如何将视频基础模型的隐式三维知识变成可实时渲染的显式资产。该“无需真实多视角训练数据”特指自蒸馏与 GS decoder 的训练，并不意味着上游 GEN3C 从未用过多视角数据。

**资源：** [官方代码仓库](https://github.com/nv-tlabs/lyra)，复现原论文应查看 Lyra-1 子目录；仓库也含后续 Lyra-2。SIGGRAPH 2025 NuRec 演示不等于该论文发表在 SIGGRAPH 2025。

### 02. Generative Gaussian Splatting: Generating 3D Scenes with Video Diffusion Priors

**发表与团队：** ICCV 2025；Katja Schwarz、Norman Müller、Peter Kontschieder，Meta Reality Labs Zurich。[官方论文集](https://openaccess.thecvf.com/content/ICCV2025/html/Schwarz_Generative_Gaussian_Splatting_Generating_3D_Scenes_with_Video_Diffusion_Priors_ICCV_2025_paper.html)、[论文正文](https://arxiv.org/html/2503.13272v1)、[项目页](https://katjaschwarz.github.io/ggs/)。

**如何结合：** 在预训练 latent 视频扩散模型中加入 Gaussian 特征场。三维特征可以渲染成二维 feature maps，再解码为多视角图像；另有三维解码器将特征 Gaussians 转为最终辐射场。显式三维表示进入生成过程，增强视角间一致性。论文使用约 2B 参数的私有预训练 image-to-video U-Net，不宜误写为使用 SVD。

**任务与阅读价值：** 一张或多张带位姿参考图像条件的静态场景生成，在 RealEstate10K、ScanNet++ 上评估。非常适合研究“在视频去噪器内部加入可微 GS 的三维归纳偏置”。私有基础模型会影响原配置完整复现。

### 03. Wonderland: Navigating 3D Scenes from a Single Image

**发表与团队：** CVPR 2025；Hanwen Liang、Junli Cao 等，Snap、University of Toronto、UCLA。[正式论文](https://openaccess.thecvf.com/content/CVPR2025/papers/Liang_Wonderland_Navigating_3D_Scenes_from_a_Single_Image_CVPR_2025_paper.pdf)、[作者项目页](https://snap-research.github.io/wonderland/)。

**如何结合：** 相机轨迹控制的视频扩散模型先产生具有多视角信息的视频 latent；Latent Large Reconstruction Model（LaLRM）直接在该 latent 上预测 3DGS，以前馈方式替代逐场景长时间优化。

**任务与阅读价值：** 从单图生成较大范围的静态三维场景，支持进一步的自回归探索。适合和 Lyra、VideoRFSplat 对读，比较 GS 解码/重建的训练信号以及对视频 latent 的使用。其生成视频主要表达相机观察静态场景，不应因为输入来自视频模型就称其为动态 4D 生成。

### 04. VideoRFSplat: Direct Scene-Level Text-to-3D Gaussian Splatting Generation with Flexible Pose and Multi-View Joint Modeling

**发表与团队：** ICCV 2025；Hyojun Go、Byeongjun Park 等，EverEx、KAIST、Yonsei University。[官方论文集](https://openaccess.thecvf.com/content/ICCV2025/html/Go_VideoRFSplat_Direct_Scene-Level_Text-to-3D_Gaussian_Splatting_Generation_with_Flexible_Pose_ICCV_2025_paper.html)、[项目页](https://gohyojun15.github.io/VideoRFSplat/)。

**如何结合：** 预训练视频生成模型与专门的位姿生成网络形成双流结构，通过 communication blocks 联合生成多视角 latent 和相机。异步采样让位姿较早稳定，随后以 GS decoder 输出三维场景；论文强调不依赖后续 SDS 精修。

**任务与阅读价值：** 文本到真实世界场景级 3DGS，不必预先人为固定一组生成相机。适合研究“图像—相机联合分布”、采样稳定性和开放场景生成。论文中的“direct generation”包含视频 latent、位姿和 GS 解码器，不能理解为对原始 Gaussian 参数直接做单一扩散。

**资源：** [官方仓库入口](https://github.com/gohyojun15/VideoRFSplat)。有仓库入口不等同于已核实所有训练代码和权重完整公开。

### 05. FlashWorld: High-quality 3D Scene Generation within Seconds

**发表与团队：** ICLR 2026；Xinyang Li、Tengfei Wang 等，厦门大学 MAC Lab、腾讯、复旦大学 Yes Lab。[ICLR 论文集](https://proceedings.iclr.cc/paper_files/paper/2026/hash/0796c8296d24cf17398550a82311bb53-Abstract-Conference.html)、[项目页](https://imlixinyang.github.io/FlashWorld-Project-Page/)。

**如何结合：** 利用视频扩散先验预训练支持两种模式的模型：生成多视角图像的 MV-oriented 模式，以及在生成时直接产生 3D Gaussians 的 3D-oriented 模式。再用跨模式分布蒸馏，把前者的画质转移给后者，同时减少采样步数。

**任务与阅读价值：** 从单图或文本辅助输入快速生成静态 3D 场景。适合研究生成质量、三维一致性与速度之间的折中，是 GGS、Wonderland、Lyra 之外值得重点看的 2026 工作。速度依赖硬件与具体配置，不与其他论文的“秒数”直接排名。

**资源：** [官方仓库](https://github.com/imlixinyang/FlashWorld)提供推理实现；README 对训练代码说明了申请入口，不能将推理开源自动等同于无门槛完整训练复现。

### 06. GS-DiT: Advancing Video Generation with Dynamic 3D Gaussian Fields through Efficient Dense 3D Point Tracking

**发表与团队：** CVPR 2025；Weikang Bian、Zhaoyang Huang 等，CUHK MMLab、Centre for Perceptual and Interactive Intelligence、Avolution AI。[官方论文集](https://openaccess.thecvf.com/content/CVPR2025/html/Bian_GS-DiT_Advancing_Video_Generation_with_Dynamic_3D_Gaussian_Fields_through_CVPR_2025_paper.html)、[项目页](https://wkbian.github.io/Projects/GS-DiT/)。

**如何结合：** 从单目视频估计稠密三维点轨迹，构建动态 Gaussian 场。改变相机或场中对象，渲染控制视频，再微调 CogVideoX DiT，让视频生成遵循这些渲染条件并修复渲染伪影。

**任务与阅读价值：** 多机位拍摄、相机内外参控制、dolly zoom、物体编辑。若研究目标是“借助 GS 让视频大模型可控”，这是首选论文之一。这里的 Gaussian 场可由点追踪或深度 lifting 构造，并非必然是精确、完整、经优化重建的 4DGS。最终输出视频也不自动继承严格三维一致性。

**资源与命名：** 项目页目前仍将代码标为 coming soon。arXiv 题名含 “Pseudo 4D Gaussian Fields”，正式 CVPR 题名为 “Dynamic 3D Gaussian Fields”，引用时应使用正式题名。

### 07. Virtually Being: Customizing Camera-Controllable Video Diffusion Models with Volumetric Performance Captures

**发表与团队：** SIGGRAPH Asia 2025 Conference Papers；Yuancheng Xu、Wenqi Xian、Paul Debevec、Ning Yu 等，Eyeline Labs、Netflix。[ACM DOI](https://doi.org/10.1145/3757377.3763888)、[作者项目页](https://eyeline-labs.github.io/Virtually-Being/)、[论文原文](https://arxiv.org/abs/2510.14179)。

**如何结合：** 用多相机人体表演采集重建 4DGS，从不同相机轨迹重渲染，并加入视频重光照数据；利用这些数据个性化视频模型，提升跨视角人物身份保持、相机控制与光照适应。论文采用 AC3D 的 CogVideoX 实现，也研究 CameraCtrl 等框架。

**任务与阅读价值：** 电影/虚拟制作中的人物个性化与多主体视频生成。它展示 GS 作为高质量、多视角、可控制训练数据引擎的作用，与“视频生成完再重建 GS”的路线形成互补。实验使用专业多机位采集，不宜直接预期仅凭几张日常照片获得同样效果。

**版本注意：** ACM 发表题名使用 “Volumetric Performance Captures”；arXiv 和项目页主标题使用 “Multi-View Performance Captures”。同一工作存在题名版本差异，主条目采用 ACM 题名。

### 08. WorldSplat: Gaussian-Centric Feed-Forward 4D Scene Generation for Autonomous Driving

**发表与团队：** ICLR 2026；Ziyue Zhu 等，南开大学、小米汽车、南京大学苏州校区团队。[ICLR 论文集](https://proceedings.iclr.cc/paper_files/paper/2026/hash/6fa4a1def9d60b5bf6078e13c900c45c-Abstract-Conference.html)、[项目页](https://wm-research.github.io/worldsplat/)。

**如何结合：** 4D-aware latent diffusion 融合多模态条件，前馈生成 pixel-aligned 4D Gaussians；根据新视角渲染出视频，再由增强的视频扩散模型进行精修。

**任务与阅读价值：** 时空一致的多轨迹驾驶视频及下游数据增强。适合研究“显式三维一致性”和“视频生成画质”的双阶段组合。其精修视频与原始 GS 的渲染是两种输出，评估时应分别检查二者的一致性。

**资源：** [官方代码](https://github.com/xiaomi-research/worldsplat)。

### 09. EnerVerse: Envisioning Embodied Future Space for Robotics Manipulation

**发表与团队：** NeurIPS 2025；Siyuan Huang、Liliang Chen 等，上海交大、AgiBot/智元、上海 AI Lab、CUHK MMLab、LV-NUS Lab。[正式论文](https://proceedings.neurips.cc/paper_files/paper/2025/file/360052c2c6d0c8ec24c476d43236ab25-Paper-Conference.pdf)、[项目页](https://sites.google.com/view/enerverse)。

**如何结合：** 用 chunk-wise 自回归多视角视频扩散预测具身未来空间；EnerVerse-D 数据引擎将生成视频、4DGS 重建与自由锚点视角重渲染联成迭代闭环，从而改善空间约束和合成数据质量。

**任务与阅读价值：** 机器人操作的未来观测生成、策略与数据引擎。适合探索视频基础模型和 GS 在具身任务中的协同；GS 是数据引擎的重要组成，但并非整篇论文所有策略模块的核心表示。

### 10. CAT4D: Create Anything in 4D with Multi-View Video Diffusion Models

**发表与团队：** CVPR 2025；Rundi Wu、Ruiqi Gao、Ben Poole、Jonathan T. Barron 等，Google DeepMind、Columbia University、UC San Diego。[官方论文集](https://openaccess.thecvf.com/content/CVPR2025/html/Wu_CAT4D_Create_Anything_in_4D_with_Multi-View_Video_Diffusion_Models_CVPR_2025_paper.html)、[项目页](https://cat-4d.github.io/)。

**如何结合：** 训练相机位姿与时间条件可分离控制的多视角视频扩散模型，把单目视频扩展为多视角视频；优化可变形 3D Gaussian 表示，得到可自由视角渲染的动态场景。既可处理真实视频，也可处理其他模型生成的视频。

**任务与阅读价值：** 场景级 video-to-4D、时空解耦、动态新视角合成。是理解视频扩散如何提供缺失时空监督的代表作。不能将它简单描述为“不用训练、拿一个现成视频模型生成几帧后做 4DGS”；其多视角视频扩散训练与采样机制是重要贡献。

### 11. DimensionX: Create Any 3D and 4D Scenes from a Single Image with Decoupled Video Diffusion

**发表与团队：** ICCV 2025；Wenqiang Sun、Shuo Chen、Fangfu Liu、Jun Zhu、Jun Zhang、Yikai Wang 等，清华大学、HKUST、ShengShu。[官方论文集](https://openaccess.thecvf.com/content/ICCV2025/html/Sun_DimensionX_Create_Any_3D_and_4D_Scenes_from_a_Single_ICCV_2025_paper.html)、[正式 PDF 及署名单位](https://openaccess.thecvf.com/content/ICCV2025/papers/Sun_DimensionX_Create_Any_3D_and_4D_Scenes_from_a_Single_ICCV_2025_paper.pdf)、[项目页](https://chenshuo20.github.io/DimensionX/)、[arXiv 原文](https://arxiv.org/abs/2411.04928)。

**如何结合：** 基于 CogVideoX，用 ST-Director 区分相机观察带来的空间变化与对象运动带来的时间变化。随后组合这些维度的生成观测，重建静态/动态 Gaussians。还设计轨迹感知生成与保持主体身份的去噪策略。

**任务与阅读价值：** 单图到场景级 3D/4D。与 CAT4D 对读可了解时空解耦在不同视频生成架构中的实现。arXiv 的 “Controllable Video Diffusion” 与 ICCV 的 “Decoupled Video Diffusion” 是同一工作的题名变化。

### 12. 4Real: Towards Photorealistic 4D Scene Generation via Video Diffusion Models

**发表与团队：** NeurIPS 2024；Heng Yu、Chaoyang Wang 等，Snap、Carnegie Mellon University。[官方论文集](https://papers.nips.cc/paper_files/paper/2024/hash/50358459632f7fc1c7e9f9f0ad0cc026-Abstract-Conference.html)、[正式 PDF](https://papers.neurips.cc/paper_files/paper/2024/file/50358459632f7fc1c7e9f9f0ad0cc026-Paper-Conference.pdf)、[项目页](https://snap-research.github.io/4Real/)。

**如何结合：** 先生成参考动态视频，再生成“冻结时间、相机变化”的视频，学习 canonical 3DGS；通过逐帧变形处理生成观测的不一致，再学习时间变形以恢复动态场景。

**任务与阅读价值：** 文本到较写实的场景级 4D 生成。它展示了将自然视频模型的先验引入场景生成、降低对合成物体多视角生成器依赖的早期路线。适合建立 2024→2025→2026 的技术演进背景。

### 13. Fused View-Time Attention and Feedforward Reconstruction for 4D Scene Generation（4Real-Video-V2）

**发表与团队：** NeurIPS 2025；Chaoyang Wang、Ashkan Mirzaei、Peter Wonka 等，Snap、KAUST。[官方论文集](https://papers.nips.cc/paper_files/paper/2025/hash/f274af80a7a3aa9ed23ba6f7908470bc-Abstract-Conference.html)、[项目页](https://snap-research.github.io/4Real-Video-V2/)、[arXiv](https://arxiv.org/abs/2506.18839)。

**如何结合：** 以融合的视角—时间稀疏注意力生成多视角视频网格；在重建侧引入 Gaussian head、相机 token 处理和动态层，前馈预测相机与随时间变化的 Gaussian particles，替代缓慢的逐场景优化。

**任务与阅读价值：** 4D 场景生成与快速动态 GS 恢复。适合比较 CAT4D 等优化式重建和前馈式重建的速度、质量与泛化。官方 NeurIPS 题名没有 “4Real-Video-V2” 前缀，检索和引用时注意。

### 14. Diffusion4D: Fast Spatial-temporal Consistent 4D Generation via Video Diffusion Models

**发表与团队：** NeurIPS 2024；Hanwen Liang、Yuyang Yin 等，University of Toronto、北京交通大学、UT Austin、University of Cambridge。[官方论文集](https://proceedings.neurips.cc/paper_files/paper/2024/hash/c7f4dbb8f3739b36029ba71a47844696-Abstract-Conference.html)、[项目页](https://vita-group.github.io/Diffusion4D/)、[原文](https://arxiv.org/abs/2405.16645)。

**如何结合：** 用整理的动态 3D 数据训练具有 4D 感知能力的环绕视频生成模型，迁移视频时间一致性到视角—时间联合一致性；用运动幅度条件控制动态强度，再以粗到细 Gaussian Splatting 构建显式动态资产。使用 VideoMV/ModelScopeT2V 与 I2VGen-XL 相关初始化路线。

**任务与阅读价值：** 文本、单图、静态 3D 条件的动态物体生成。是视频扩散生成多视角时空监督的代表性早期论文，适合物体级 4D 研究。与场景级工作比较时应注意数据分布和输出范围。

**资源：** [官方代码](https://github.com/VITA-Group/Diffusion4D)。

### 15. EG4D: Explicit Generation of 4D Object without Score Distillation

**发表与团队：** ICLR 2025；Qi Sun、Zhiyang Guo 等，中科大、City University of Hong Kong、Cornell University。[ICLR 论文集](https://proceedings.iclr.cc/paper_files/paper/2025/hash/4c2eb991688a73864e42270d9246d4cb-Abstract-Conference.html)、[正式论文](https://openreview.net/pdf?id=uq9TLFT7tF)。

**如何结合：** 显式生成多视角视频作为监督，以注意力注入缓解跨时间的不一致；通过 Gaussian Splatting 动态重建，再用扩散先验精修语义与外观。早期路线结合 SVD 的运动视频与 SV3D 的多视角生成。

**任务与阅读价值：** 单图到物体级 4D 资产。适合比较直接像素监督与 SDS 蒸馏的区别，以及生成监督不一致时如何训练动态 Gaussians。它依然包含 GS 优化，“without score distillation”不等于“整个系统无训练或无优化”。

**资源：** [官方代码](https://github.com/jasongzy/EG4D)。

### 16. Free4D: Tuning-free 4D Scene Generation with Spatial-Temporal Consistency

**发表与团队：** ICCV 2025；Tianqi Liu、Zihao Huang、Ziwei Liu 等，华中科技大学、Nanyang Technological University、大湾区大学。[作者项目页及正式发表 BibTeX](https://free4d.github.io/)、[官方仓库](https://github.com/TQTQliu/Free4D)。

**如何结合：** 任意现成图生视频模型提供参考视频；MonST3R 初始化动态几何；ViewCrafter 在点云引导去噪、Adaptive CFG 与 reference latent replacement 配合下生成一致多视角视频；最后用 modulation-based refinement 优化 4DGS。

**任务与阅读价值：** 从图像或文本辅助输入生成动态场景。适合研究利用现成视频基础模型的低训练门槛方案。Tuning-free 指不需要微调上游视频模型，最终 4DGS 仍需训练/优化。官方实现允许使用 Kling、Wan、CogVideo 等外部生成的输入视频，不代表论文分别训练了这些模型。

### 17. ViewCrafter: Taming Video Diffusion Models for High-fidelity Novel View Synthesis

**发表与团队：** IEEE Transactions on Pattern Analysis and Machine Intelligence（TPAMI），2025 在线发表/接收信息；Wangbo Yu、Jinbo Xing 等，北大、CUHK、Tencent AI Lab/ARC、HKUST、Monash。[期刊 DOI](https://doi.org/10.1109/TPAMI.2025.3613256)、[作者项目页](https://drexubery.github.io/ViewCrafter/)、[Monash 机构发表记录](https://research.monash.edu/en/publications/viewcrafter-taming-video-diffusion-models-for-high-fidelity-novel/)。未将在线年份强行当作最终卷期年份。

**如何结合：** 用稠密立体估计构建粗点云，渲染目标相机轨迹；点云条件的视频扩散修复遮挡、空洞和错误几何，并逐步补全点云。最终用补全点云初始化 3DGS，以生成的新视角图像监督其优化。

**任务与阅读价值：** 单图/稀疏图像的新视角合成、场景级三维生成。是本次检索明确符合顶刊条件的代表工作。须区分：核心视频模型条件是点云渲染，3DGS 属于下游三维化步骤，并非 Gaussian 特征直接植入去噪器。

**资源：** [官方代码](https://github.com/Drexubery/ViewCrafter)。

### 18. StreetCrafter: Street View Synthesis with Controllable Video Diffusion Models

**发表与团队：** CVPR 2025；Yunzhi Yan、Zhen Xu、Sida Peng、Xiaowei Zhou 等，浙江大学、理想汽车、Cornell University。[官方论文集](https://openaccess.thecvf.com/content/CVPR2025/html/Yan_StreetCrafter_Street_View_Synthesis_with_Controllable_Video_Diffusion_Models_CVPR_2025_paper.html)、[项目页](https://zju3dv.github.io/street_crafter/)。

**如何结合：** 使用彩色 LiDAR 点云渲染作为像素级条件，控制视频扩散生成目标轨迹街景；再将生成新视角作为动态 GS 的额外监督，蒸馏出能实时渲染的动态三维场景，包含背景与运动对象的独立 Gaussian 表示。

**任务与阅读价值：** 驾驶场景的新轨迹合成与场景编辑。在 Waymo、PandaSet 等真实驾驶数据上开展实验。适合将论文方法用于自动驾驶仿真和视角外推；其输入具有 LiDAR、标定和对象轨迹等条件，与纯单图无条件开放场景生成的设定不同。

### 19. Taming Video Diffusion Prior with Scene-Grounding Guidance for 3D Gaussian Splatting from Sparse Inputs

**发表与团队：** CVPR 2025；Yingji Zhong、Dan Xu 等，HKUST、华为诺亚方舟实验室。项目名使用 GuideVD/guidevd-3dgs。[正式论文 PDF](https://openaccess.thecvf.com/content/CVPR2025/papers/Zhong_Taming_Video_Diffusion_Prior_with_Scene-Grounding_Guidance_for_3D_Gaussian_CVPR_2025_paper.pdf)、[原文及机构](https://arxiv.org/html/2503.05082v1)、[项目页](https://zhongyingji.github.io/guidevd-3dgs/)。

**如何结合：** 先优化一个稀疏输入的 GS，以其渲染序列为 scene-grounding guidance 约束视频扩散去噪；规划轨迹探索视野外和遮挡区域，再用生成视频改善 GS。视频模型无需额外微调，但 GS 需要优化。

**任务与阅读价值：** 真实稀疏输入的静态三维场景补全。强调现有 GS 与新生成视图之间的闭环，是避免“多视角视频看起来连贯、却不匹配当前三维场景”问题的代表工作。适合和 VidSplat 对读。

### 20. VidSplat: Gaussian Splatting Reconstruction with Geometry-Guided Video Diffusion Priors

**发表与团队：** SIGGRAPH 2026 Conference Paper；Jimin Tang、Wenyuan Zhang、Yu-Shen Liu、Zhizhong Han 等，清华大学软件学院、快手、Wayne State University。[ACM DOI](https://doi.org/10.1145/3799902.3811138)、[作者项目页](https://tangjm24.github.io/VidSplat/)、[原文](https://arxiv.org/abs/2605.11424)。

**如何结合：** 基于预训练 Wan2.1 I2V，以分阶段去噪和渲染 RGB/mask 引导生成；在初始化时利用点云渲染，重建阶段使用 Gaussian 渲染 RGB 与 mesh mask。迭代选择相机轨迹、生成缺失视图，以置信度加权方式改善三维重建。

**任务与阅读价值：** 稀疏视角或单图的场景补全、表面重建与新视角合成，涵盖 TanksAndTemples、Replica、DL3DV 等测试。适合研究预训练视频模型不微调时如何受几何约束。Training-free 指生成模型无需重新训练，不代表 GS 重建无优化。

**资源：** 项目页代码标记仍为 Coming Soon，不能据此声称完整实现已公开。

## 三篇扩展阅读

这些工作同样有正式顶会证据，但为控制主清单规模，或因其 GS 结合属于附加验证/编辑应用，单独列出。

1. **4Real-Video: Learning Generalizable Photo-Realistic 4D Video Diffusion — CVPR 2025。** Snap、KAUST 团队。双流结构分别建模视角与时间，通过同步层通信；论文 4.4 节将生成视频拟合为可变形 GS，验证三维化。它是 4Real-Video-V2 的前序工作，但 Gaussian 重建不是视频模型架构的主要创新。[官方论文集](https://openaccess.thecvf.com/content/CVPR2025/html/Wang_4Real-Video_Learning_Generalizable_Photo-Realistic_4D_Video_Diffusion_CVPR_2025_paper.html)、[正式 PDF](https://openaccess.thecvf.com/content/CVPR2025/papers/Wang_4Real-Video_Learning_Generalizable_Photo-Realistic_4D_Video_Diffusion_CVPR_2025_paper.pdf)。
2. **Tracking-Guided 4D Generation: Foundation-Tracker Motion Priors for 3D Model Animation（Track4DGen）— CVPR 2026。** Purdue University、Carnegie Mellon University、Microsoft。在多视角视频扩散与混合 4DGS 重建中引入基础点追踪模型的运动先验、特征级对应以及 4D 球谐，关注已有 3D 物体的动画与时空一致性。[官方论文集](https://openaccess.thecvf.com/content/CVPR2026/html/Sun_Tracking-Guided_4D_Generation_Foundation-Tracker_Motion_Priors_for_3D_Model_Animation_CVPR_2026_paper.html)、[正式 PDF 及机构](https://openaccess.thecvf.com/content/CVPR2026/papers/Sun_Tracking-Guided_4D_Generation_Foundation-Tracker_Motion_Priors_for_3D_Model_Animation_CVPR_2026_paper.pdf)。
3. **VDFE: Difference-Aware 3D Scene Editing with Non-Intrusive Video Diffusion Priors for Multi-View Consistency and Efficiency — CVPR 2026。** 西安电子科技大学。将预训练 Wan2.1-T2V-1.3B 用于多视角一致的文本编辑；分析 flow differences 定位编辑区域，选择性更新 Gaussians。适合拓展到 3D 编辑，重点不同于从零生成场景。[官方论文集](https://openaccess.thecvf.com/content/CVPR2026/html/Zhang_VDFE_Difference-Aware_3D_Scene_Editing_with_Non-Intrusive_Video_Diffusion_Priors_CVPR_2026_paper.html)、[正文及机构](https://openaccess.thecvf.com/content/CVPR2026/papers/Zhang_VDFE_Difference-Aware_3D_Scene_Editing_with_Non-Intrusive_Video_Diffusion_Priors_CVPR_2026_paper.pdf)。

## 相关但未计入顶刊/顶会主清单

- **DreamGaussian4D: Generative 4D Gaussian Splatting。** NTU S-Lab、上海 AI Lab、北大、密歇根大学；非常相关的早期基线。但本次查到作者项目页仍标注 “Arxiv 2023”，引用也是 arXiv:2312.17142，因此不把它当成已经核实顶会发表的工作。[作者页](https://jiawei-ren.github.io/projects/dreamgaussian4d/)。
- **Lyra 2.0: Explorable Generative 3D Worlds。** NVIDIA 的后续大范围可探索三维世界工作，已发布代码；本次核查的官方仓库仍以 arXiv:2604.13036 引用，不据此认定已正式发表于顶刊/顶会。可作为前沿跟踪，不能用它替换 ICLR 2026 的 Lyra 1.0 发表信息。[官方项目页](https://research.nvidia.com/labs/sil/projects/lyra2/)、[官方仓库](https://github.com/nv-tlabs/lyra)。

## 阅读顺序与选题判断

### 若目标是提升视频大模型的三维可控性

优先：GS-DiT → Virtually Being → WorldSplat → EnerVerse。

关注三种不同作用：Gaussians 作为推理时的渲染条件；作为可多视角重渲染的训练数据；作为生成—重建迭代闭环的三维约束。分别评估相机精度、对象运动/身份保持、输出视频是否仍服从原三维表示。

### 若目标是从视频大模型得到可交互 3D/4D 资产

静态三维优先：GGS → Wonderland → VideoRFSplat → Lyra → FlashWorld。

动态四维优先：Diffusion4D/4Real → EG4D → CAT4D/DimensionX → 4Real-Video-V2/Free4D。

比较位置是：GS 进入去噪网络内部、视频 latent 后的解码器，还是生成完 RGB 视频后的重建器。不要把这些不同结合深度归为同一种“video-to-GS”。

### 若目标是少数据、低微调成本的场景补全

优先：ViewCrafter → GuideVD → VidSplat；动态图景补充 Free4D。

阅读时特别区分“不微调视频模型”和“无需逐场景优化”。观察三维表示的已知部分如何约束生成，生成视图中的不确定性又如何影响 Gaussians 的更新。

### 可进一步研究的问题（综合判断）

1. **从二维条件控制升级到三维参数控制。** 用可编辑 GS 表示对象、相机和可见性，但要求生成的视频保持这些约束；高画质并不保证控制精确。
2. **闭环一致性。** 在 GS 渲染→视频精修→GS 更新中，防止生成幻觉反复被固化成错误几何；GuideVD、VidSplat、EnerVerse 提供可参考机制。
3. **视频 latent 到动态 GS 的解码。** 将 Lyra/Wonderland 的思路拓展到长时间、复杂运动、多物体场景，尤其关注遮挡和新暴露表面。
4. **分开评估视频质量、三维质量和实用性。** FVD/CLIP 等视频指标与几何精度、跨视角一致性、编辑可控性、渲染速度分开报告。驾驶/机器人还应检查下游任务收益，避免只凭视觉 demo 判断。

**建议最先精读的 8 篇：** GS-DiT、GGS、CAT4D、DimensionX、ViewCrafter、Lyra、FlashWorld、4Real-Video-V2。它们覆盖视频控制、显式三维生成、动态 4D、顶刊新视角合成与前馈加速几条主要路线。
