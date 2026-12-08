// 站点配置。可用 customize.html 可视化编辑，也可直接修改此文件。
// 相对资源路径从 site/ 起算。修改后刷新网页即可；更新笔记索引会保留配置。
window.BOOK_CONFIG = {
  brand: "研读手记",
  title: "扩散模型与雷达感知",
  subtitle: "从扩散模型与流匹配的数学基础，到毫米波雷达的生成建模、场景理解与空间智能。",
  coverImage: "art/radar-field.svg",
  repoUrl: "https://github.com/Yuan-S-Yuan/Obsidian-Notes",

  // 数组顺序决定章节先后。folder 填仓库顶层目录名；order 填笔记的完整相对路径（含 .md）。
  // 可把计划先读的笔记列入 order，后续新笔记会自动出现在所属章节。
  topics: [
    {
      folder: "Diffusion",
      title: "扩散与生成模型",
      label: "DIFFUSION",
      description: "学习扩散模型、变分推导与流匹配，再回到论文逐篇精读。",
      order: [
        "Diffusion/扩散模型与流匹配学习方案.md",
        "Diffusion/Math Is All You Need.md",
        "Diffusion/Understanding Diffusion.md",
        "Diffusion/Notes/Denoising Diffusion Probabilistic Models.md",
        "Diffusion/Notes/Flow Matching for Generative Modeling.md"
      ]
    },
    {
      folder: "Radar-AI",
      title: "雷达与人工智能",
      label: "RADAR-AI",
      description: "从研究综述出发，阅读雷达生成模型、多模态感知和世界模型。",
      order: [
        "Radar-AI/毫米波与前沿AI技术结合项目论文简报.md",
        "Radar-AI/毫米波雷达空间智能项目技术方案.md",
        "Radar-AI/Radar-GenAI/Notes/RF-Diffusion- Radio Signal Generation via Time-Frequency Diffusion.md"
      ]
    },
    {
      folder: "Radar Spatial Intelligence",
      title: "雷达空间智能",
      label: "RADAR SPATIAL INTELLIGENCE",
      description: "整理毫米波雷达恢复三维空间与语言语义的研究线索。",
      order: ["Radar Spatial Intelligence/mmWave Radar Spatial Intelligence.md"]
    }
  ],

  // 首页选读按这里的路径依次展示。
  featured: [
    "Diffusion/扩散模型与流匹配学习方案.md",
    "Radar-AI/毫米波雷达空间智能项目技术方案.md",
    "Radar-AI/毫米波与前沿AI技术结合项目论文简报.md"
  ],
  // 依次控制文内目录、反向链接、GitHub 入口、Obsidian 编辑入口。
  features: { outline: true, backlinks: true, repository: true, editLink: true },

  // 全站阅读默认值。读者可在「阅读设置」里单独覆盖，恢复默认后重新采用这里的设置。
  // theme: system / light / dark；font: sans（黑体）/ serif（宋体）/ mono（等宽）。
  // accent 为六位十六进制色值；字号 14–24px，行距 1.5–2.2 倍，版心宽 520–1000px。
  appearance: { theme: "system", accent: "#246750", font: "sans", fontSize: 17, lineHeight: 1.85, width: 760 }
};
