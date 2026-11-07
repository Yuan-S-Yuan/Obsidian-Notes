**RIGS → GaussianWM：多模态高斯世界模型融合分析**

后续方向已明确为可渲染的场景级未来重建，最新方案见 [RGB–毫米波高斯世界模型研究方案](RGB毫米波高斯世界模型_研究方案.md)。本文保留为早期占据预测路线及代码核查记录；其中任务优先级不再代表当前研究方向。

分析日期：2026-10-21。结论基于本地论文全文中的方法、实验部分及当前工作区核心代码的静态阅读；未运行训练、CUDA 扩展或模型性能测试。下文明确区分现有实现与建议新增的设计。

**核心判断：保留 RIGS 的雷达—相机感知和占据解码，借鉴 GWM 的潜空间条件生成架构，构建能预测未来占据、运动与不确定性的高斯世界模型。最有价值的连接点是带物理属性的 Gaussian state，而不是渲染图像或最终体素标签。**

本报告默认目标域仍是 RIGS 的道路场景。若目标是机器人操作，则需要新的相机—雷达—动作配对数据、近场标定和语义体系；K-Radar 训练结果不能直接代替机器人动力学数据。

**1. 阅读范围与版本**

- RIGS：本地 HEAD `ac72fb6a340abd7c256e8191c9c36b8d7249616e`；工作区存在已有未提交修改，本分析以实际文件为准。
- GaussianWM：本地 HEAD `433f750ee227e034c3e5916c274fc4b696fb3a39`。
- [RIGS 本地论文](<RIGS/Han 等 - 2026 - RIGS Radar-Informed Gaussian Splatting for Uncertainty-Aware 3D Occupancy and Motion Prediction.pdf>)：重点为 §3.2–3.4、§4.1–4.5。
- [GWM 本地论文](<gaussianwm/Lu 等 - 2026 - GWM Towards Scalable Gaussian World Models for Robotic Manipulation.pdf>)：重点为 §3.1–3.3、§4。本地文件名带 2026，但论文属于 ICCV 2025，见[作者 arXiv 页面](https://arxiv.org/abs/2508.17600)。这里讨论的是机器人操作 GWM，不是另一个名为 GaussianWorld 的流式占据项目。
- 核心代码：RIGS 的 lifter、fusion encoder、GaussianHead、VelocityLoss、BKI、序列推理；GWM 的 GaussianPredictor、models_ae、Splatt3rRegressor、EDM denoiser/sampler、DiT 和训练脚本。

**2. 两个项目分别提供什么**

| 维度 | RIGS | GWM |
|---|---|---|
| 主要任务 | 当前帧语义占据、稠密速度、不确定性 | 给定历史状态和动作，生成未来场景 |
| 观测 | 前视相机、4D 雷达预处理特征、自车位姿 | 单/双视图 RGB，论文使用 Splatt3R |
| 高斯属性 | 几何、占据权重、非空语义、速度、证据；另有融合特征 | 几何、不透明度、颜色/SH |
| 空间输出 | 3D 体素占据与速度 | 3D 高斯及其图像渲染 |
| 时间机制 | 自车对齐、历史高斯初始化、BKI 证据递推 | 条件扩散、未来状态生成、自回归 rollout |
| 主要可复用模块 | 多模态观测编码、物理速度监督、占据解码 | 状态压缩思想、EDM、DiT、rollout 框架 |

RIGS 的“motion prediction”在现有任务与代码中主要是当前速度场估计。其时间初始化仍需当前图像和雷达，不等于已实现无未来观测的多步场景预测。GWM 提供的恰好是这个缺口。

GWM 论文的流程是：图像 → Splatt3R 高斯 → 3D Gaussian VAE → 潜空间动作条件扩散 → 未来高斯。论文用中心 Chamfer 和渲染 L1 训练表示，并讨论模仿学习和基于模型的强化学习；这些能力不能全部视为当前公开脚本已完整实现。

**3. RIGS 代码中的实际接口**

`RIGS/model/segmentor/bev_segmentor.py:54` 串联图像特征、lifter、encoder、head。`GaussianPrediction` 定义在 `RIGS/model/encoder/gaussian_encoder/utils.py:103`，包含：

```text
means, scales, rotations, opacities, semantics,
uncertainties, velocities, evidential_alphas,
original_means, delta_means
```

还应读取 `GaussianOccEncoder.forward()` 返回的 `refined_rep_features`，见 `RIGS/model/encoder/gaussian_encoder/gaussian_encoder.py:410`。这些 128 维特征含多模态信息，但不在 `GaussianPrediction` 内。

当前配置是 19,200 个主 anchor 加 6,400 个随机 anchor，总计 25,600；不能只读 `num_anchor=19200` 就判断与论文数量不同。输出网格是 128×128×20，分辨率 0.4 m，范围为 x=[0,51.2]、y=[−25.6,25.6]、z=[−5,3]。

`RIGS/rigs/contracts.py` 规定体素标签为 empty/background/foreground 三类；每个高斯只有两个非空语义通道。高斯基本状态维度为 3+3+4+1+2+3=16，证据和融合特征需另行保存。foreground 不是“必然运动”的严格标签，运动分组还需速度与置信度。

`refined_anchor` 位于参数空间，其中中心使用归一化/逆 sigmoid，尺度也需激活；对接世界模型应优先导出物理空间 `result['gaussian']`，避免将参数 logits 当成米制坐标。

雷达分支在 `deformable_module.py:370` 使用空间位置和 10 维雷达特征，配置为最多 4096 个降采样雷达点、每高斯 64 个近邻。`deformable_module.py:1014` 附近将图像聚合与带可学习门控的雷达特征相加。所谓 tri-modal 中，高斯是融合载体，不是第三种传感器。

**4. 必须先处理的论文—实现差异和接口风险**

| 发现 | 代码依据 | 对融合的影响 |
|---|---|---|
| GWM 附带 DiT 脚本显式 `world_model.vae.use_vae=false` | `gaussianwm/scripts/pretrain/dit.sh` | 默认路径直接处理高斯特征图；不能认为已经训练了论文完整 VAE→DiT 链路 |
| `PointEmbed` 写死 14 维输入 | `gaussianwm/gaussianwm/encoder/models_ae.py:110` | RIGS 的语义、速度和证据需要新的字段化 embedding |
| 去噪结果截断并转 8 位图像数值 | `gaussianwm/gaussianwm/diffusion/denoiser.py:183` | 破坏连续潜变量及坐标、速度量纲，迁移时必须移除 |
| AE 训练采用逐元素 MSE，并把完整目标高斯作为 decoder queries | `gaussianwm/gaussianwm/train_vae.py:32` | 不等于论文的 Chamfer+render；未来生成不能依赖未知目标高斯作为 query |
| AE 无 queries 时只输出与 latent 数量相同的高斯 | `models_ae.py:258`、`gwm_predictor.py:218` | 当 M<N 时，predictor 中 `recon` 与 `points` 的直接 MSE 存在形状不匹配 |
| KL 分支返回 `(kl, x)`，调用方取 tuple[0] | `models_ae.py:379`、`gwm_predictor.py:182` | 打开 KL 后取到的不是 latent，需要统一返回接口 |
| KL encoder 混合 batch 后 FPS，再 reshape 为三维点；decoder 要求 queries | `models_ae.py:339`、`:382` | 与 14 维高斯及生成路径接口不一致；这些属于静态可见风险，尚未做运行复现 |
| 论文描述动作 cross-attention/RoPE，当前 DiT 使用动作 embedding 加入 AdaLN 条件、固定二维 sin-cos 位置编码 | `gaussianwm/gaussianwm/diffusion/models.py:180`、`:269` | 可借用基本实现，但需自行设计空间槽位和动作历史条件 |
| RIGS 推理 wrapper 保留原始二值占据，只更换非空语义 | `RIGS/rigs/bki.py:22` | 与论文完整的置信度混合和 RCS 过滤不是同一条实现路径 |
| `infer.py` 的雷达支持掩码用于输出保存，未作为 RCS 强度输入传入 BKI wrapper | `RIGS/tools/infer.py:108` | 不能默认已接通论文的完整反射强度过滤 |
| 速度支路对共享特征和中心使用 detach | `refine_module_v2.py:173`、`gaussian_encoder.py:385` | 速度损失目前不直接塑造共享融合特征；联合训练需要明确梯度策略 |

此外，论文的不确定性实验描述 C=3；当前高斯及 BKI posterior 是两个非空类别，体素级训练 evidence 则有三类。`EvidentialHead` 的 `C/sum(alpha)` 与论文统计中的 bounded vacuity 定义也不能不加区分地混用。融合时必须记录每种 alpha 的类别、先验和总证据定义。

这不妨碍借鉴 GWM 架构，但更合理的做法是抽取清晰的模块边界，修正数据和生成接口，而不是直接拼接两个主训练入口。

**5. 推荐架构：观测后验、动力学先验、观测更新分开**

```mermaid
flowchart LR
    O[相机 / 雷达 / 历史位姿] --> R[RIGS 感知编码]
    R --> G[多模态高斯状态 Gt 与特征 Ft]
    G --> E[固定空间槽位编码器]
    E --> Z[历史潜变量 Z]
    G --> P[自车变换与速度外推]
    Z --> D[条件 EDM / DiT]
    A[时间间隔 / 自车状态 / 可用动作] --> D
    P --> D
    D --> Q[高斯解码与运动残差]
    Q --> H[RIGS 占据 / 速度解码]
    H --> Y[未来占据 / 速度 / 不确定性]
    Q --> U[新观测到达后的更新]
    N[下一时刻真实相机与雷达] --> U
```

令 `G_t^+` 为真实观测更新后的状态，`G_{t+1}^-` 为纯动力学预测状态：

\[
G_t^+=E_{RIGS}(I_{\le t},R_{\le t},T_{\le t}),\qquad
z_t=E_G(G_t^+,F_t).
\]

\[
z_{t+1}^-\sim p_\theta(z_{t+1}\mid z_{t-L+1:t},c_t),\qquad
G_{t+1}^-=D_G(z_{t+1}^-,\bar G_{t+1}).
\]

`c_t` 包含实际时间间隔、自车状态以及确实可获得的动作/候选轨迹；`bar G` 是物理外推先验。新观测到达后，再通过匹配和多模态更新得到 `G_{t+1}^+`。开放环 rollout 只重复 prior prediction，不访问未来图像、雷达或占据标签。

**6. 多模态状态和固定槽位压缩**

推荐显式维护：

\[
g_i=(\mu_i,\Sigma_i,o_i,p_i^{sem},v_i,\alpha_i^{sem},f_i,m_i).
\]

`m_i` 是有效性、观测覆盖、雷达支持等元信息。历史速度、观测时间和证据来源也应保留。最小版本使用几何+非空语义+速度+128维特征，证据作为条件；雷达统计按需要额外聚合，不能假设高斯中已经显式保存原始 Doppler 分布。

输入先做字段化编码：位置按固定 ROI 归一化；尺度用 log；四元数归一化并处理 q/−q 等价；速度按训练集固定尺度归一化；证据使用可逆或有明确语义的正值变换；融合特征单独投影。不要逐帧中心化/重新缩放到单位球，避免丢失自车运动和绝对距离信息。

推荐把高斯集合编码到固定的 16×16 或 32×32 空间槽位，每槽位用 cross-attention 聚合附近的 3D 高斯和属性；加入高度位置编码或多个高度槽位，避免把道路场景简化成纯二维。256/1024 个 latent 是待消融的起始设置，不是已验证最优参数。

这样既可保留 GWM 的 `[B,T,C,H,W]` DiT 接口，也让二维布局具有稳定空间含义。直接把每帧 FPS 获得的高斯任意排成方阵，跨帧同一索引不对应同一区域；排列变化会被当成运动。另一可选路线是改为带 3D 位置编码的 set transformer，但仍需解决输出匹配和 latent 对齐。

GWM 压缩思路可以复用，原来的 14 维 tokenizer 权重不能直接作为新的多模态 tokenizer 使用。先采用确定性 AE、固定统计量 latent 标准化，再把 KL 作为消融；VAE 的潜变量高斯分布也不等于场景高斯的几何协方差。

**7. 动力学：以速度外推为先验，学习残差与多种未来**

取 t 时刻 ego 坐标中的、经过自车补偿的物体速度；令从当前 ego 到下一 ego 的变换为 `T_{t+1}^{-1} T_t=[R_rel,t_rel]`。恒速先验为：

\[
\bar\mu_i^{t+1}=R_{rel}(\mu_i^t+v_i^t\Delta t)+t_{rel},\quad
\bar\Sigma_i^{t+1}=R_{rel}\Sigma_i^tR_{rel}^{\top},\quad
\bar v_i^{t+1}=R_{rel}v_i^t.
\]

公式成立的前提是 v 的定义确为物体在惯性意义下的速度、用当前 ego 轴表达。若导出的是相对传感器速度，必须先做自车补偿，不能再重复扣减 ego motion。RIGS 中 Doppler 符号、离散时间自车补偿和数组 y 翻转都应通过已知运动样例核对。

随后让条件扩散模型生成未来潜变量，解码器在先验基础上输出中心、速度、形状和语义残差。第一版采用“预测未来 latent，解码器以物理先验为条件”即可；只有 latent 有稳定对齐语义后，才进一步做 latent residual diffusion。

建议将背景和动态部分分配不同容量：背景主要做坐标变换与可见性更新；动态部分学习加减速、转弯和相互作用。动态门控应由速度、语义和置信度联合决定，不能将全部 foreground 强制视作运动。

只移动已有高斯无法处理新进入视野的车辆、遮挡后的显露和场景边界。解码器需要 propagated queries 加 birth queries、存在性/有效性预测，允许新高斯出现与失效。纯预测中未知区域的补全应保留不确定性。

这里不能仅把 opacity 降到零就假设占据消失：当前 `RIGS/model/head/localagg_prob/src/forward.cu` 的二值聚合更新为 `bin_logit *= (1 - power)`，而 opacity 出现在语义加权项。新生/失效机制需要显式有效性筛选，或一致地修改二值聚合及其反向算子，再验证梯度与原模型兼容性。

解码器不应需要未来真值高斯作为 query。可用固定空间 query、上一帧传播的 query 和独立的新生 query 从 latent 解码；通过局部解码、分块或稀疏邻域控制 25,600×M cross-attention 的开销。

**8. 动作条件与自车坐标变换不是同一件事**

当前 RIGS loader 提供时间戳、位姿、雷达和标签，没有 GWM 所需的机器人动作字段。第一阶段可以训练观测条件预测器，并单独处理自车位姿：

- 在以 t 为参考的固定坐标系预测环境运动，最后根据指定自车轨迹变换到未来 ego 网格；这是清楚且容易评估的路线。
- 若用未来真实位姿作条件，必须将评估标记为“已知未来自车轨迹条件预测”；它不是未知未来自车状态下的完整预测。
- 若要求可控驾驶世界模型，需要实际控制量或候选自车轨迹条件，并补充相应数据。位姿差可作为轨迹条件，但不能当成已识别的转向/油门动作，更不能仅凭它宣称具备反事实控制能力。

模型应区分“自车移动改变观测坐标/遮挡”与“其他交通参与者因自车动作改变行为”。后者需要交互数据覆盖和专门评估。

**9. 不确定性和 BKI 的正确位置**

至少区分四种量：高斯空间形状 `Sigma_shape`、语义 Dirichlet 证据、动态预测的位置/速度不确定性、多次扩散采样产生的未来分歧。空间大椭球不自动代表模型不确定，语义总证据也不能完整衡量未来运动风险。

可新增独立的动力学协方差 `P_dyn` 或通过样本分歧估计运动风险。不要把 `Sigma_shape` 加大当作唯一办法，否则不确定的物体会膨胀成错误占据。

对于证据传播，一个可验证的工程起点是：

\[
\alpha_{t+1}^-=\alpha_0+\lambda(\Delta t)\operatorname{Warp}(\alpha_t^+-\alpha_0),\quad 0<\lambda\le1.
\]

只在真实新观测到达时注入额外观测证据；warp 时动态证据需沿物体运动传播。该式是建议的近似滤波规则，不是两篇论文已有的完整贝叶斯动力学推导。

RIGS 当前 BKI 的全球网格历史递推可用于背景记忆，但动态目标若只在全球固定位置累积会产生拖影。需要运动补偿或对动态部分禁用长时累积、缩短寿命。多个 rollout 样本必须拥有独立状态，不能共用可变 BKI 历史缓存。

禁止把预测高斯每一帧重复作为新的独立测量加到同一证据库；没有新观测时，这会虚增置信度。未来没有实测雷达，也不能继续使用“当前 RCS 不支持”去删除已移动到新位置的未来物体。

原始 RIGS 高斯证据是语义 logits 的变换，不能先验地当成校准概率。应以留出序列上的 NLL、Brier、ECE 和 risk–coverage 检验；不要直接用未来完整观测后验的高置信度蒸馏预测不确定性，避免过度自信。

**10. 训练目标和数据协议**

推荐分阶段训练，而不是一开始联合优化所有模块。

第一阶段：固定 RIGS，按时间顺序导出每帧高斯、`refined_rep_features`、高斯 evidence/uncertainty、标定、时间戳、ego pose、有效性和监督掩码。当前 `tools/infer.py` 保存高斯几何、语义、速度和体素 alpha，但没有完整保存高斯融合特征与高斯 evidence；`rigs/artifact.py` 也只允许固定字段，需同步扩展导出格式。

第二阶段：训练场景 AE。目标首先是保留 RIGS 的占据与速度能力：

\[
L_{AE}=\lambda_o L_{occ}+\lambda_v L_{vel}+\lambda_gL_{geom}
+\lambda_f L_{feat}+\beta L_{KL}.
\]

`L_geom` 可用中心 Chamfer 加匹配后的尺度/旋转约束；不同帧、不同采样集合不能默认按索引 MSE。`L_occ` 同时参考真实标签和冻结教师的 soft prediction，但应区分独立标签监督与教师蒸馏。`L_feat` 可选；KL 在完成接口修正后再引入。最重要的验收是压缩—解码后占据、动态速度退化足够小。

第三阶段：固定编码器与解码器，训练条件 EDM/DiT：

\[
L_{WM}=L_{EDM}+\lambda_{fo}L_{future-occ}+\lambda_{fv}L_{future-vel}
+\lambda_k L_{kinematic}+\lambda_m L_{multi-step}.
\]

EDM 对应未来 latent 的条件去噪误差；辅助损失通过解码后的未来占据和速度计算。需要从 `c_skip*x_noisy+c_out*F_theta` 的连续、可微结果解码；当前 `wrap_model_output` 的 `@torch.no_grad()`、截断与量化不适用于这条辅助损失路径。

第四阶段：加入多步 rollout 训练、静动态分解、证据传播与观测更新；最后再决定是否小学习率解冻 RIGS 的部分模块。现有速度支路的 detach 可以先保留，待隔离实验确认后调整。

RIGS 的速度监督通过当前/上一帧占据连通域和 radar Doppler 构建伪标签，见 `loss/velocity_loss.py:99`。它不是直接测得完整 3D 速度；代码会屏蔽匹配失败、点数不足、射线秩不足和折叠超范围样本，训练与评估都应报告有效覆盖率。测试时这些真值只能用于评分或监督构造，不能进入预测器输入。

序列数据按 scene/sequence 切分，禁止随机拆相邻帧造成泄漏；窗口需记录实际 delta_t 和有效历史，不跨序列边界。几何数据增强必须对整个窗口、雷达、位姿和速度一致实施。

**11. 工程落点和最小可行版本**

| 工作 | 建议位置/方式 | 首次验收 |
|---|---|---|
| 导出状态 | 扩展 RIGS `tools/infer.py` 与 `rigs/artifact.py` | 重载后几何、语义、速度与原始 head 输出一致 |
| 序列数据 | 新增 Gaussian sequence dataset | 无未来输入泄漏，时间戳和姿态连贯 |
| 压缩编码 | 新增字段化 embedding 和固定槽位 AE，参考 `models_ae.py` | 不依赖真实未来 query；重建保持占据能力 |
| 连续扩散 | 改造 `denoiser.py`、`diffusion_sampler.py` | 无图像量化；latent 标准化和噪声尺度一致 |
| 条件建模 | 改造 `models.py` 的状态/时间/动作条件 | 改变合法条件会按预期改变预测 |
| 物理先验 | 新增 Gaussian advection 模块 | 静态场景 ego 变换、恒速目标位置和速度方向正确 |
| 任务解码 | 适配 RIGS `GaussianHead` | 固定网格上输出未来 occupancy/velocity |
| 后验更新 | 独立 memory/BKI wrapper | 真实观测注入，生成样本不相互污染证据 |

建议先离线导出状态，把 RIGS 的 PyTorch 2.1.2/MMCV/CUDA 扩展环境与 GWM 的 PyTorch 2.5.1 环境解耦。若训练中需要可微 RIGS 占据聚合，再在选定统一环境中移植并重编译该扩展；离线缓存不能消除可微 decoder 的环境兼容需求。

最小版本可以是：冻结 RIGS → 256/1024 个固定槽位 latent → 短历史条件 EDM → 未来高斯解码 → 未来占据与速度，先验证单步，再逐渐延长。可先用约 2–4 帧上下文作起点；实际预测时域以秒表示，由数据时间间隔决定。

对 RIGS head 的复用还需适配输入容器、query grid 和可选标签字段，不能假设把一个高斯张量传入就能直接调用原训练 head。旋转协方差的行/列约定尤其需要保持一致：当前 head 用 `M=S*R; Cov=M^T*M`，新模块不能只凭四元数顺序假定与其他 renderer 完全相同。

**12. 必须包含的对照实验**

| 对照 | 主要问题 |
|---|---|
| 当前状态保持 + 正确 ego warp | 模型是否只是复制背景？ |
| RIGS velocity 恒速外推 | 扩散是否超过已有物理速度先验？ |
| 同一 tokenizer 的确定性时序模型 | 收益是否来自扩散而非仅增加模型容量？ |
| 去掉雷达 / 去掉 Doppler 速度 | 雷达信息是否真正提高未来动态预测？ |
| 去掉物理先验 | 外推先验是否改善样本效率和长时稳定性？ |
| FPS 任意排序 vs 固定空间槽位 | 时序排列稳定性是否关键？ |
| 不同 latent 数量和历史长度 | 压缩率、动态目标保真和算力的折中？ |
| 无证据传播 vs 衰减传播；有/无观测更新 | 是否减少过度自信、恢复遮挡后目标？ |
| 全量高斯生成 vs 静动态分解/新生 queries | 是否兼顾背景稳定和新目标出现？ |

主指标：不同预测秒数上的未来占据 IoU/mIoU、前景 IoU、动态区域速度 MAE/EPE、滚动误差和目标存活/出现质量；按距离、动态/静态、雷达支持和遮挡分组。随机预测可报告 sample-mean、best-of-K，但不能只报告 best-of-K；补充概率校准和覆盖率。ADE/FDE 仅在已有可靠对象关联时报告。

同时记录完整链路的时延、显存、latent 数量和去噪步数。两篇论文已有结果不能证明融合后实时、全天候或长时稳定；RIGS 的恶劣天气结果主要是定性展示，GWM 的原实验是机器人场景。

**13. RGB/雷达生成和规划作为后续扩展**

若需要 GWM 式未来视频输出，应新增 appearance head 和图像渲染器。RIGS 的占据椭球为了覆盖体积优化，不一定位于可见表面；直接给它们加 RGB 常会模糊或产生错误遮挡。更稳妥的是共享潜变量/几何信息，下接体积占据高斯和细粒度表面高斯两种 decoder，并通过几何一致性约束关联。

RGB 颜色、不透明度和雷达反射率是不同物理量。雷达观测生成还涉及距离、视线方向、相对径向速度、波束/分辨率和回波功率；仅凭 10 维预处理特征和高斯 geometry，不能宣称可恢复原始 4D 雷达张量。可先预测雷达占据/多普勒统计作为辅助任务，再考虑传感器观测模型。

规划阶段可在候选动作或轨迹下采样多条未来，用碰撞占据、舒适度和预测风险评估候选；但必须先有适当动作条件数据及其验证。仅完成未来占据预测时，成果应定位为概率场景预测器，不应提前宣称具备可靠闭环驾驶或反事实规划能力。

**建议的研究主线**：把 RIGS 的多模态物理状态提升为带证据的时序状态，以 Doppler 约束运动先验，以条件扩散表达不能由恒速解释的未来变化，并用真实观测校正长期 rollout。最先应证明的，是在同一 RIGS 初始状态下，未来动态占据和速度明显优于 ego warp、恒速外推以及确定性时序基线。
