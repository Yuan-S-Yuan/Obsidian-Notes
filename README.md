# Yuan Notes · 扩散模型与雷达感知

[![山间的射电望远镜](.atlas/assets/observatory.webp)](https://yuan-s-yuan.github.io/Obsidian-Notes/)

**[进入知识库](https://yuan-s-yuan.github.io/Obsidian-Notes/)** · [全部笔记](https://yuan-s-yuan.github.io/Obsidian-Notes/#/all) · [整理清单](https://yuan-s-yuan.github.io/Obsidian-Notes/#/pending) · [站点设计](https://yuan-s-yuan.github.io/Obsidian-Notes/#/studio)

这是一组以 Obsidian 维护的研究笔记。可以从扩散模型的数学推导开始，也可以按雷达感知任务选择论文，结合公式、原图和相关笔记阅读。

## 专题导读

| 专题 | 阅读线索 |
| --- | --- |
| [扩散模型与流匹配](https://yuan-s-yuan.github.io/Obsidian-Notes/#/chapter/diffusion) | 从高斯分布、变分推断读到 DDPM 与 Flow Matching |
| [毫米波雷达与空间智能](https://yuan-s-yuan.github.io/Obsidian-Notes/#/chapter/radar) | 研究简报、空间感知任务与技术方案 |
| [雷达信号生成](https://yuan-s-yuan.github.io/Obsidian-Notes/#/chapter/generative) | 时频扩散、三维点云与深度估计 |
| [多模态与大语言模型](https://yuan-s-yuan.github.io/Obsidian-Notes/#/chapter/language) | 传感器对齐、人体运动理解与三维语言场 |
| [三维重建与世界模型](https://yuan-s-yuan.github.io/Obsidian-Notes/#/chapter/world) | 新视角合成、高斯表示和时空预测 |

## 阅读与整理

- 按 `/` 或 `Ctrl K` 全文搜索。多个关键词用空格隔开，点击结果可以跳到对应小节。
- 在专题与原始文件夹之间切换。笔记右侧有小节目录，手机上从文章上方展开。点击插图查看原图。
- 收藏感兴趣的论文，用「待整理」跟踪未完成的阅读，用「已整理」归档。空缺引用集中在[待补链接](https://yuan-s-yuan.github.io/Obsidian-Notes/#/missing-links)。
- 最近阅读位置、收藏、标记和个人偏好保存在当前浏览器。在「我的收藏 → 迁移阅读记录」中用 `reading.json` 迁移阅读记录。

## 自定义网页

打开[站点设计](https://yuan-s-yuan.github.io/Obsidian-Notes/#/studio)，可以更换封面、修改首页文案、选择精选笔记、新建和排序专题、调整篇目简称与顺序、设置字体和主题，也可以控制目录、引用、进度条与编辑入口。更改目录不会移动原始文件。

「在本机应用」仅改变当前浏览器。要修改网站的默认设计，请导出 `settings.json`，替换 [`.atlas/settings.json`](.atlas/settings.json) 后提交到 `main`。访问者已有的本机设计可以通过「恢复站点默认」清除。

| 文件 | 用途 |
| --- | --- |
| [settings.json](.atlas/settings.json) | 站名、封面、专题及路径匹配、篇目别名、首页精选、阅读样式、功能开关 |
| [scope.json](.atlas/scope.json) | 设置收录的文件夹与需要跳过的路径 |
| [custom.css](.atlas/assets/custom.css) | 覆盖站点样式 |
| [custom.js](.atlas/assets/custom.js) | 用 `atlas:page` 事件扩展页面行为 |
| [client](.atlas/client) · [lib](.atlas/lib) | 阅读器与设计页源码、Markdown 解析和站点生成逻辑 |

## 更新与发布

Obsidian 中的 Markdown 是正文来源。新笔记优先按篇目清单归类，再匹配最长的专题文件夹路径。其余笔记按顶层文件夹分组。推送到 `main` 后，[GitHub Actions](https://github.com/Yuan-S-Yuan/Obsidian-Notes/actions/workflows/atlas-pages.yml) 会运行检查并发布 GitHub Pages。

默认跳过隐藏目录和根目录的 README。将笔记开头 YAML 属性中的 `publish` 设为 `false` 或将 `private` 设为 `true` 可以从生成的网站排除这篇笔记。只有被收录笔记引用的本地附件会随正文打包。**仓库本身公开，网页过滤无法隐藏已提交的文件或历史版本。**

本地从完整仓库根目录构建，使用 Node.js 24 和 npm。

```sh
cd .atlas
npm ci --ignore-scripts
npm test
npm run build
```

用浏览器打开 `.atlas/dist/index.html` 即可阅读。公式字体、图标、搜索和本地插图均随站点生成。
