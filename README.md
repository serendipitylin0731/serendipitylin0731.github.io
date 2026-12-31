# 林函锋 · Hanfeng Lin

个人主页，基于 `https://github.com/serendipitylin0731/serendipitylin0731` 的内容与视觉素材制作，可直接由 GitHub Pages 从仓库根目录提供服务。

- 中英双语：页面右上角切换，英文页面也可通过 `?lang=en` 打开。
- 明暗主题：手机自动跟随系统偏好；桌面默认跟随系统，也可手动切换并保存选择。
- 响应式布局：适配桌面和手机；手机上可横向滚动查看完整的成长足迹。
- 分页浏览：“关于我”和“成长足迹”合为一部分。桌面使用滚轮或键盘逐屏切换；手机左右滑动切换主题，各主题内部可上下滚动。项目页和手机端各主题触顶或触底后，继续滚动一段会切换到相邻主题；边界缓冲避免意外跳页。关闭 JavaScript 时保留普通纵向浏览。
- 项目总览保留精选轮播、插件与软件入口、近期项目、资料分享和技术工具。新增项目在总览中沿用原有的追加顺序。
- [插件目录](https://serendipitylin0731.github.io/#projects/extensions)按创建日期从新到旧展示。[软件目录](https://serendipitylin0731.github.io/#projects/software)按主要用途分为校园服务、学习辅助、资料整理、赛事管理、休闲游戏、开发工具、出行规划和创意设计。每个软件仅在一个分类中展示，兼具的其他用途可通过搜索词找到。两处都可以按中英文名称、别名和功能关键词检索，支持反转日期顺序。
- 每个项目都有独立链接，如 [轨迹](https://serendipitylin0731.github.io/#projects/software/rail)。详情页展示项目简介、功能图解、设计亮点和仓库入口。左上角的返回按钮固定显示。详情页返回对应目录并保留筛选条件和阅读位置，插件与软件目录返回项目总览。目录和详情页内的滚动只用于阅读，返回项目总览后恢复滚动翻页。
- 项目标题、日期、状态、插图和仓库链接取自 `index.html` 的项目卡片。`catalog-data.js` 按插图标识保存分类、搜索别名和中英文介绍，`highlight` 指定重点功能，从 0 开始计数。图解由 `catalog.js` 生成。
- 精选项目轮播支持自动切换、左右按钮、圆点、键盘方向键和横向滑动。切换时两张卡片保持固定间距，连续操作会在本轮结束后切到最后选中的项目。离开项目页、打开分类列表或将网页切至后台时暂停自动切换。
- 代码之外分为「游戏」和「文艺与运动」。手机上向下阅读时，分类栏会留在顶部。屏幕放不下全部内容时，滚动到边界后继续滑动才会切换章节。

本地预览：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000/`。

## 视觉素材

- 首屏以日夜两幅观星插画为背景。Canvas 绘制星光、流星和鼠标附近的星座连线，SVG 负责月球轨道和星盘标志。姓名、学校和邮件等链接均为 HTML。
- [插画与生成提示词](assets/sky/README.md)记录了四张 WebP 图的构图。关于、足迹、项目、生活和联系章节依次取用雪峰、上海列车、天文台、湖面和山间邮局。全屏星轨仅在首页渲染，其他页面保留星光与流星。
- 项目和资料分享使用 600 × 360 的动态 SVG，运行 `python3 tools/generate-project-visuals.py` 可生成明暗两套插图。中英文时间轴运行 `python3 tools/generate-timeline.py` 生成，嵌入的 SVG 支持直接点击校名和开发实践卡片。
- 字体保存在 `assets/fonts/`，拉丁字母使用 [Cormorant Garamond](assets/fonts/cormorant-LICENSE.txt) 和 [DM Sans](assets/fonts/dm-sans-LICENSE.txt)。中文沿用系统字体。

将插画同步到 Markdown 主页时，运行 `python3 tools/export-profile-art.py ../serendipitylin0731`。中英文主页直接展示精选项目、近期项目、资料分享和技术与工具。项目栏目中仅 VS Code 插件与软件列表默认折叠。时间轴保留独立底色，开发实践在获奖记录下方单独成行。导出程序会将个人主页仓库 `assets/skills-extra/` 中的图标嵌入技术图标面板，减少浏览器请求。

封面内嵌日夜插画与 Cormorant 字体。建议导出环境提供支持 libwebp 的 FFmpeg 和 Python 包 `fonttools[woff]`，用于压缩封面背景、只嵌入姓名所用字形。缺少相应工具时使用原图或完整字体，导出的封面会更大。

原有技术图标已从简介使用的 skillicons.dev 保存为本地 SVG，避免页面加载时依赖第三方服务。新增图标也保存在本地：WSL（Windows 图标）、GCC、Jupyter、LabVIEW 来自 [Devicon](https://github.com/devicons/devicon)；Mermaid 来自 [Simple Icons](https://github.com/simple-icons/simple-icons)；Origin 使用官网 favicon；GeoGebra 使用其[官方 SVG](https://github.com/geogebra/images/blob/main/geogebra-logo.svg)。各名称与标志归其权利人所有；GeoGebra 图标按其[许可说明](https://www.geogebra.org/license)使用。

## 赛道图鉴与译名

「个人王图」和「偏好地图」的 12 张场景图取自腾讯 [QQ 飞车手游赛道图鉴](https://speedm.qq.com/web201712/map_list.shtml)，使用云曦车队项目已有的 WebP 版本。文件名对应[图鉴数据](https://speedm.qq.com/zlkdatasys/data/map_list/list.json)中的 `dtid_87`，原图取自 `slt_3c`。图片及游戏标识归相应权利人所有。每张图链接到对应的官方赛道页。Markdown 主页仅展示赛道名称和官方详情链接。

「代码之外」的 10 个英文赛道名依据[亚洲杯越南赛区公告](https://zingspeedm.vnggames.com/su-kien/giai-dau-asian-cup-2026/thong-tin-2622.html)所附的[三语对照表](https://docs.google.com/spreadsheets/d/1BgTr-8dAe3lr6EeiQEtlJd1H4YVizDHs/edit?usp=sharing)核对。「踏雪寻春」采用[海外服实机](https://www.youtube.com/watch?v=txMJmIE9tko)和[中英同框的玩家录像](https://www.youtube.com/watch?v=kJkk3ft96ZA)所用的 Spring’s Footsteps。「八闽山海」暂译为 Mountains and Seas of Fujian。
