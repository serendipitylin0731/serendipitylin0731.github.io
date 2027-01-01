# 林函锋 · Hanfeng Lin

个人主页，基于 `https://github.com/serendipitylin0731/serendipitylin0731` 的内容与视觉素材制作，可直接由 GitHub Pages 从仓库根目录提供服务。

- 中英双语：页面右上角切换，英文页面也可通过 `?lang=en` 打开。
- 明暗主题：手机自动跟随系统偏好；桌面默认跟随系统，也可手动切换并保存选择。
- 页面宽度、字号与岛上场景随窗口尺寸和浏览器缩放一起调整。窄横屏可从右上角菜单打开各个章节。
- “关于我”和“成长足迹”共用同一阅读区域。只有时间轴内部可以左右拖动查看完整经历。
- 分页浏览：“关于我”和“成长足迹”合为一部分。桌面使用滚轮或键盘逐屏切换；手机左右滑动切换主题，各主题内部可上下滚动。项目页和手机端各主题触顶或触底后，继续滚动一段会切换到相邻主题；边界缓冲避免意外跳页。关闭 JavaScript 时保留普通纵向浏览。
- 项目总览保留精选轮播、插件与软件入口、近期项目、资料分享和技术工具。新增项目在总览中沿用原有的追加顺序。
- [插件目录](https://serendipitylin0731.github.io/#projects/extensions)按创建日期从新到旧展示。[软件目录](https://serendipitylin0731.github.io/#projects/software)按主要用途分为游戏与竞技、效率与规划、文档与笔记、教育与研究、创意与互动。每款软件只归入一个主分类，其他用途可通过关键词检索。两处都可以按中英文名称、别名和功能关键词检索，支持反转日期顺序。
- 每个项目都有独立链接，如 [轨迹](https://serendipitylin0731.github.io/#projects/software/rail)。详情页展示项目简介、功能图解、设计亮点和仓库入口。左上角的返回按钮固定显示。详情页返回对应目录并保留筛选条件和阅读位置，插件与软件目录返回项目总览。目录和详情页内的滚动只用于阅读，返回项目总览后恢复滚动翻页。
- 项目标题、日期、状态、插图和仓库链接取自 `index.html` 的项目卡片。`catalog-data.js` 按插图标识保存分类、搜索别名和中英文介绍，`highlight` 指定重点功能，从 0 开始计数。图解由 `catalog.js` 生成。
- 精选项目轮播支持自动切换、左右按钮、圆点、键盘方向键和横向滑动。工坊星盘外圈的每个灯位都对应一个项目。换片时先收起上一幅插画，再投映下一幅，文案区按最长介绍预留高度。离开项目页、打开分类列表或将网页切至后台时暂停自动切换。
- 桌面项目目录左侧可检索和浏览，右侧工坊同步投映当前项目。移动指针、用键盘选择或滚动目录都可以更换预览。打开详情后画框留在同一位置。小屏将标题放在星盘旁，插图、简介和功能图解顺次向下排列。
- [游戏与赛道](https://serendipitylin0731.github.io/#beyond)和[文艺与运动](https://serendipitylin0731.github.io/#pastimes)各有独立页面。桌面上滚动一次即可从游戏进入文艺与运动。手机可左右切换，也可在读完最后一排地图后继续向上滑动。悬停或用键盘聚焦赛道可以预览大图，点击可前往官方地图页。
- 关于我页面的钟楼和数字时钟统一使用中国标准时间（UTC+8），地点、学校、关注方向按相同格式排列。

本地预览：

```bash
python3 -m http.server 8000
```

打开 [主页](http://localhost:8000/) 自由浏览，或打开 [环岛夜航](http://localhost:8000/demo.html) 自动绕岛一周。也可以直接打开本地的 `demo.html`。镜头停稳后，导览会依次展示铁路线、星盘换片、摩天轮灯光、水上演奏亭和灯塔转向，回到首页时结束。滚动、触摸或用键盘翻页可随时接管，右上角的圆环按钮可暂停或继续。系统启用减少动态效果时，导览默认暂停。

网页默认根据屏幕像素密度设置画质。设备负载较高时，镜头移动期间可临时减少采样，停稳后恢复。需要查看细节或录屏时，可以打开[高清主页](https://serendipitylin0731.github.io/?quality=high)或[高清导览](https://serendipitylin0731.github.io/demo.html?quality=high)。高清模式对图形处理性能要求更高。

## 视觉素材

- 七个取景点共用一座海岛。镜头从飞艇旁降到钟楼，跟着电车越过拱桥，沿岸经过星盘工坊、游乐场、演奏亭和灯塔。回到首页时，镜头越过港湾，重新升到飞艇的高度。
- [环岛镜头与构图](assets/sky/README.md)使用本地 Three.js 实时渲染。文字与卡片随各自的地标移出画面。逆向翻页沿原路返回，跨章节导航会拉高视角飞越港湾。手机上可以点选“关于”和“足迹”，也可以直接上下滑动控制这段镜头。
- 首页的三盏灯分别连接两项作品或资料和一项个人内容。点飞艇的星盘前往简介，点钟面进入成长足迹，点摩天轮轮心或演奏亭的鼓面点亮灯光，点灯室切换联系方式。缺少可用的 WebGL 环境时，浏览器按当前主题加载一条可双向定位的环岛短片。选择减少动态效果时显示横屏或竖屏静帧，正文导航和链接仍然可用。
- 项目和资料分享使用 600 × 360 的动态 SVG，运行 `python3 tools/generate-project-visuals.py` 可生成明暗两套插图。网页时间轴由 `island.js` 根据 `index.html` 中的中英文文字版生成，直接使用学校和项目的原始链接。拖动时间轴时，桥上的列车和线路图内的光点沿同一条轨道移动。独立 SVG 时间轴仍可由 `python3 tools/generate-timeline.py` 生成。
- 字体保存在 `assets/fonts/`，拉丁字母使用 [Cormorant Garamond](assets/fonts/cormorant-LICENSE.txt) 和 [DM Sans](assets/fonts/dm-sans-LICENSE.txt)。中文沿用系统字体。

将插画同步到 Markdown 主页时，运行 `python3 tools/export-profile-art.py ../serendipitylin0731`。中英文主页直接展示精选项目、近期项目、资料分享和技术与工具。项目栏目中仅 VS Code 插件与软件列表默认折叠。时间轴保留独立底色，开发实践在获奖记录下方单独成行。导出程序会将个人主页仓库 `assets/skills-extra/` 中的图标嵌入技术图标面板，减少浏览器请求。

封面内嵌日夜插画与 Cormorant 字体。建议导出环境提供支持 libwebp 的 FFmpeg 和 Python 包 `fonttools[woff]`，用于压缩封面背景、只嵌入姓名所用字形。缺少相应工具时使用原图或完整字体，导出的封面会更大。

原有技术图标已从简介使用的 skillicons.dev 保存为本地 SVG，避免页面加载时依赖第三方服务。新增图标也保存在本地：WSL（Windows 图标）、GCC、Jupyter、LabVIEW 来自 [Devicon](https://github.com/devicons/devicon)；Mermaid 来自 [Simple Icons](https://github.com/simple-icons/simple-icons)；Origin 使用官网 favicon；GeoGebra 使用其[官方 SVG](https://github.com/geogebra/images/blob/main/geogebra-logo.svg)。各名称与标志归其权利人所有；GeoGebra 图标按其[许可说明](https://www.geogebra.org/license)使用。

## 赛道图鉴与译名

「个人王图」和「偏好地图」的 12 张场景图取自腾讯 [QQ 飞车手游赛道图鉴](https://speedm.qq.com/web201712/map_list.shtml)，使用云曦车队项目已有的 WebP 版本。文件名对应[图鉴数据](https://speedm.qq.com/zlkdatasys/data/map_list/list.json)中的 `dtid_87`，原图取自 `slt_3c`。图片及游戏标识归相应权利人所有。每张图链接到对应的官方赛道页。Markdown 主页仅展示赛道名称和官方详情链接。

「游戏与赛道」中的 10 个英文赛道名依据[亚洲杯越南赛区公告](https://zingspeedm.vnggames.com/su-kien/giai-dau-asian-cup-2026/thong-tin-2622.html)所附的[三语对照表](https://docs.google.com/spreadsheets/d/1BgTr-8dAe3lr6EeiQEtlJd1H4YVizDHs/edit?usp=sharing)核对。「踏雪寻春」采用[海外服实机](https://www.youtube.com/watch?v=txMJmIE9tko)和[中英同框的玩家录像](https://www.youtube.com/watch?v=kJkk3ft96ZA)所用的 Spring’s Footsteps。「八闽山海」暂译为 Mountains and Seas of Fujian。
