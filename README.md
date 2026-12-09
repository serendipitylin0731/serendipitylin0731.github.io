# 林函锋 · Hanfeng Lin

个人主页，基于 `https://github.com/serendipitylin0731/serendipitylin0731` 的内容与视觉素材制作，可直接由 GitHub Pages 从仓库根目录提供服务。

- 中英双语：页面右上角切换，英文页面也可通过 `?lang=en` 打开。
- 明暗主题：手机自动跟随系统偏好；桌面默认跟随系统，也可手动切换并保存选择。
- 响应式布局：适配桌面和手机；手机上可横向滚动查看完整学习时间轴。
- 分页浏览：“关于我”和“学习经历”合为一部分。桌面使用滚轮或键盘逐屏切换；手机左右滑动切换主题，各主题内部可上下滚动。项目页和手机端各主题触顶或触底后，继续滚动一段会切换到相邻主题；边界缓冲避免意外跳页。关闭 JavaScript 时保留普通纵向浏览。
- 项目页为可纵向阅读的总览：精选项目轮播、插件与软件入口、近期项目、资料分享和技术工具。分类列表按 GitHub 仓库创建时间倒序排列，逐项显示介绍图和完整介绍，并直接链接仓库。
- 精选项目轮播支持自动切换、左右按钮、圆点、键盘方向键和横向滑动；浏览下方内容时暂停自动切换。

本地预览：

```bash
python3 -m http.server 8000
```

然后打开 `http://localhost:8000/`。

`assets/` 中的主页横幅、分隔线和时间轴 SVG 来自原 GitHub 个人简介引用的素材；全部已结项项目及两张资料分享卡片的插图采用统一的 600×360 SVG 界面风格，提供深浅色版本。新增插图可运行 `python3 tools/generate-project-visuals.py` 重新生成。 中英文深浅色时间轴可运行 `python3 tools/generate-timeline.py` 重新生成。原有技术图标已从简介使用的 skillicons.dev 保存为本地 SVG，避免页面加载时依赖第三方服务。新增图标也保存在本地：WSL（Windows 图标）、GCC、Jupyter、LabVIEW 来自 [Devicon](https://github.com/devicons/devicon)；Mermaid 来自 [Simple Icons](https://github.com/simple-icons/simple-icons)；Origin 使用官网 favicon；GeoGebra 使用其[官方 SVG](https://github.com/geogebra/images/blob/main/geogebra-logo.svg)。各名称与标志归其权利人所有；GeoGebra 图标按其[许可说明](https://www.geogebra.org/license)使用。

横幅和学习时间轴使用 SVG 文档嵌入，以保留学校名称上的可点击链接。
