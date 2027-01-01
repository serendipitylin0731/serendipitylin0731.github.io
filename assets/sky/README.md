# 环岛夜航

主站把七个场景放在同一座海岛上。访问 [自动导览](../../demo.html) 或给主页地址加上 `?demo=1`，可以从飞艇出发绕岛一周。普通访问时可点击景物、使用导航或滚轮切换章节。系统启用减少动态效果时，页面显示静帧，自动导览默认暂停。

## 镜头与排版

| 章节 | 场景与排版 | 交互 |
| --- | --- | --- |
| 首页 | 飞艇停在港湾上空，三条推荐沿着铁路线各自连接一盏灯 | 点舷侧星盘前往简介，停留在灯上可预览目的地。换一批时星盘也会转动 |
| 关于我 | 镜头降至钟楼，四面钟盘和数字时钟同步显示中国标准时间（UTC+8），地点与学校、关注方向并列 | 点钟面前往成长足迹 |
| 成长足迹 | 沿高架桥铺开时间轴，线路图与岛上列车共用轨迹 | 拖动或横滑时间轴带动列车。校名和项目名保留原链接 |
| 我的项目 | 黄铜星盘将精选插画投向工坊前的画框，桌面目录与详情沿用这一机位 | 点外圈选项目，点轴心看下一个。浏览目录时预览跟随指针、键盘焦点和阅读位置 |
| 游戏与赛道 | 摩天轮上方是标题，游戏简介下方排列 4 张个人王图和 8 张偏好地图 | 点轮心点亮轮缘。悬停或用键盘聚焦地图，预览图会跟随轮心。点击地图直达官方页面 |
| 文艺与运动 | 镜头沿岸靠近演奏亭，两侧同时展示文艺和运动。手机顺次向下阅读 | 点鼓面可让鼓槌和沿舞台旋转的灯光加速 |
| 联系 | 灯塔照向当前联系方式的接收点，返航时从这里升空 | 移动指针、聚焦或点灯室来调整光束。点击群号和微信号可复制 |

## 场景结构

- `sky-world.js` 管理同一个三维场景、材质、灯光和色彩处理。静态几何体按建筑或构件批量绘制。浏览器直接使用本地 [Three.js r160](three.min.js)，许可证见 [MIT License](three-LICENSE.txt)。
- `sky-landscapes.js` 生成四层山脉、海岸线和岛上的坡地。松林沿近处的山脊生长，远处的积雪随海拔、岩层和受光方向变化。`sky-atmosphere.js` 按世界方位绘制天空、星群和流星。海面通过镜像视图得到倒影，水波使用海面坐标。
- `sky-village.js` 在坡面上布置六类住宅。木构山墙、阶梯砖墙、折线屋顶、挑篷小店、转角塔楼与玻璃天窗共用一套瓦色和窗灯。地基按坡面三角形取样，树木避开房屋与石阶。山顶观星台的铜穹顶与望远镜一起转动。
- `sky-rail.js` 建模五列四节编组的环岛电车。拱窗客车、全景观光车、流线快车、邮车与海滨客车各有对应的车头、车窗、车顶和徽饰。车厢按同一条轨道上的路程确定位置和朝向，首列车与成长足迹的路线图同步。
- `sky-airship.js`、`sky-town.js`、`sky-harbour.js`、`sky-bandstand.js`、`sky-waterfront.js` 分别构建飞艇、钟楼和工坊、游乐场和灯塔、水上演奏亭、码头和船只。摩天轮吊舱随轮缘移动并保持直立。海鸥、旗帜、风帆和船尾泡沫由顶点或独立构件驱动。
- `sky-camera.js` 定义一条闭合轨迹，相邻章节沿岸移动，跨越多个章节时用一段拉远再靠近的航线。横竖屏共用地形，视场、相机位置和地标在画面中的位置随宽高比变化。
- `island.js` 在绘制前把滚动和选择状态交给模型，绘制后通过 `world.locate` 将模型上的定位点投影到屏幕。灯塔和工坊执行相反的计算，从排版后的接收点和画框边缘反推光束方向。正文、搜索框和链接保持原生 HTML，`island.css` 负责各屏幕比例的排版。
- `scene-travel.js` 使用同一时间进度控制相机、正文和阅读渐变层。文章的位移与缩放来自地标在画面中的位置和深度变化。手机上下滑动“关于我”和“成长足迹”时，手势可接管这一段。半途点导航会从当前位置出发。
- 项目总览、插件与软件目录、项目详情共用工坊机位。进入时向星盘推进，返回时沿原路拉远。正文淡出后才切换内容，同时恢复上一级的滚动位置和键盘焦点。
- `sky-stage.js` 请求高性能 WebGL 上下文，实际显卡由浏览器和操作系统选择。场景跟随浏览器每次画面刷新绘制，切至后台会暂停。自适应画质使用稳定阅读时的帧间隔，跳过初始化和页面转场。

## 画质

普通模式下，连续多帧过慢时先减少多重采样、倒影和灯光开销。WebGL 2 还能在机位稳定后复用山体和建筑的颜色与深度，保留列车、船只、灯光和水波的逐帧动画与遮挡。视角、画幅或主题变化会使缓存失效。水面会把最近的倒影重新投射到对应位置，镜头快速移动时及时重绘。

镜头移动时可根据速度缩小内部绘制区域，画布尺寸保持稳定。镜头停下或手指停在两页之间时，场景重新填满画布。设备持续恢复流畅后会重新尝试完整光效。山体的主画面和倒影共用顶点，倒影只绘制山脊和较大的岩层。轻量画质下每棵树仍会保留部分树冠。

访问 [高清导览](../../demo.html?quality=high) 可关闭自动降级，适合在支持 WebGL 的设备上查看细节或录屏。此选项仍遵循系统减少动态效果偏好和显存上限。桌面高清画布最多约 576 万像素，小屏或低内存设备约 270 万像素。

## 素材与回退

`frames/` 内的画面均由站点本身的模型渲染。网页按主题、屏幕比例和图形能力选择需要的文件。

- 各章有明暗两套 1600 × 960 WebP 静帧，文件名以 `-tall` 结尾的是 720 × 1536 的独立竖屏构图。首屏只预载当前主题和尺寸对应的画面。
- 七个机位各有一段 600 × 200 的 6 秒无声短片和一张 `-small.webp` 封面。同批推荐使用三个不同的机位。桌面上仅在指针悬停或键盘聚焦时播放相应预览，手机不加载这些短片。
- WebGL 不可用或上下文丢失时，按主题加载一条 1600 × 960 的 `coast.mp4` 或 `coast-day.mp4`。每段相邻路径有 48 帧，按相机位置选择视频帧，支持正向和反向。每个停靠点均为独立关键帧。备用影片只记录镜头运动，停靠时保持静止。若影片也不可用，则保留静帧。

## 开发与验证

网页无需构建。开发工具需要 Node.js 和 Playwright Chromium。重新生成媒体还需要带 libx264 的 FFmpeg。以下命令在仓库根目录执行。

```bash
node tools/check-sky.cjs
node tools/check-sky.cjs --density
node tools/check-sky.cjs 1440x900 390x844 2560x1080
node tools/check-catalog.cjs
node tools/check-island.cjs
node tools/render-sky.cjs
```

检查脚本固定模拟时刻，从实际网页的 WebGL 绘图缓冲区读取像素，检查相邻章节出发与到达、反向视角、跨站直达、首尾闭环和手机半途接管。`--density` 还会统计每次刷新是否实际绘制，并模拟低帧率，比较缓存与实时画面，检查停靠后能否恢复分辨率。

`check-catalog.cjs` 覆盖桌面、手机和系统减少动态效果模式，检查两类项目的逐级返回、检索、排序、焦点、阅读位置和浏览器历史记录。打开项目详情后改变窗口宽度，再返回目录时，选过的卡片应保持可见。

`check-island.cjs` 在桌面和手机视口中实际点击景物的投影位置，核对推荐、中国标准时间、时间轴、项目、赛道预览、文艺与运动和联系方式。脚本还会在每个场景连续改变窗口尺寸，检查章节位置、居中、横向溢出和导航遮挡。命令后可附站点地址，用同样的交互流程验证已部署版本。

渲染脚本默认写入 `assets/sky/frames/`，可以设置环境变量 `OUT` 输出到其他目录。只需更新部分资源时使用 `--stills`、`--cards` 或 `--orbit`。单独重建某一条备用影片可用 `--orbit-night` 或 `--orbit-day`。

备用影片分两遍编码，优先保留七个停靠画面的细节。每次只暂存一条影片的渲染帧，约占 300 MB，编码结束后自动清理。浏览器只会加载成品。

## 原画存档

以下保留了原插画和生成提示词，作为色彩与构图参考。网页三维场景不加载这些原图。Markdown 主页的封面导出工具仍然使用原有的日夜插画。

### night.webp

Create an exquisitely art directed panoramic cinematic anime environment painting, an original widescreen wallpaper in a very wide 2:1 landscape aspect ratio. This is pure artwork without any typography or UI.

A tranquil enchanted astronomical night high above a sea of clouds. A single spectacular huge pearly blue-white crescent moon on the RIGHT at x=72%, y=36%, diameter 28% of the CANVAS HEIGHT. The whole dark lunar orb surface inside the light crescent is visible, shaded in translucent watercolor deep indigo and periwinkle with subtle crater details and glows. Slender bright rim on its lower LEFT edge. Surround the moon with multiple beautifully precise fine luminous celestial ellipses tilted up to the right like a giant armillary or Saturn ring system, a few tiny orbiting planets, a very few sparkling stars. Graceful sweeping arc of wispy stars. In the foreground on the right at x=76% y=66%, a single tiny lone stargazing traveler in a dark silhouette wearing a windblown vivid amber scarf stands on a grassy rocky promontory looking up at the moon, next to a small astronomical brass telescope on a tripod. Delicate wild grasses, a few warm glowing fireflies. Layers upon layers of distant jagged cobalt blue alpine peaks with silver blue edges receding into luminous misty soft clouds, falling away toward a deep valley with a tiny winding reflecting river of light on the lower center-right. Starry ultra deep navy blue sky above, glacial cyan moonlight, touches of soft violet, saturated sapphire blues and a hint of peach glow at horizon. Luxurious hand-painted animation background art, rich shadows, subtle film grain, intricate brushwork, spacious, sophisticated, poetic, tremendous sense of scale.

VERY IMPORTANT asymmetric composition: all main details on the RIGHT two thirds, brightest region right of center, entire LEFT 43% is calm, dark inky midnight blue sky with a few faint stars and dark silhouette blue mountain foothills below. Top 12% deep blue quiet sky. Bottom 18% should sink into dark navy silhouettes. Full bleed. No typography, NO TEXT, no writing, no symbols, no labels, no watermark, no border, no interface.

### day.webp

Create the BRIGHT HIGH-KEY DAYLIGHT edition of this exact wallpaper. Keep the IDENTICAL 2:1 panoramic framing, subject sizes, positions, figure, bright yellow scarf, telescope, enormous ringed moon, mountains, tiny winding river, and scale. Change time of day and colors only. An ethereal sky bright porcelain icy pale blue on the left (nearly white on the whole left half, airy blank sky for an overlay that I will add later) to soft luminous sky blue on the right, a few exquisite flecks of starlight. The moon is an extremely beautiful translucent blue and lavender orb with a luminous pearlescent warm white rim and flowing thin luminous elliptical orbits. Golden honey morning sunlight hits the snowy mountain peaks and wild grass. Atmospheric blue periwinkle shadows in the misty valley, puffy soft white rolling clouds, gently luminous pastel warmth. Watercolor-like brushwork. Keep excellent contrast and detail on the RIGHT while soft and light and very low contrast on the LEFT. Full bleed painting. Absolutely no texts, no graphics, no typography, no watermark.

### vistas.webp

Create a square illustration sheet, three separate ultra-wide landscape artworks stacked vertically as three EQUAL HEIGHT horizontal strips, touching edge-to-edge. Top third, middle third, bottom third. Exactly 3 rows, no gutters, no padding, no borders, no text. This is a set of atmospheric painted miniatures in the same luminous blue anime fantasy art direction as my reference. All three are dark night scenes with a subtly starry sky, a few tiny glowing stars and celestial details. In every strip, place the focus around 72 percent from left, vertically centered, and leave the entire left third deep navy darkness. Beautiful detail, readable silhouettes, luminous highlights, generous sky.
TOP strip: Cool cobalt and cyan scene. A charming astronomical observatory with a small luminous domed telescope and amber lit windows on a rocky cliff at the right, surrounded by pines with mountains beyond, bright stars and one shooting star.
MIDDLE strip: Deep purple and lavender scene. A very elegant tiny thin crescent and stars above a spectacular violet snowy pointed mountain peak, layers of indigo evergreens, mist in the valley below. No buildings. Wispy lilac aurora.
BOTTOM strip: A luminous warm amber and peach sliver of sunset in a midnight navy sky, reflecting on a deep blue lake with a single small white sailboat on the right and tiny sparkling stars. Towering shadowy hills. Rich warm orange contrasts.
STRICT three equal-height edge to edge rectangular horizontal bands. No words or lettering of any kind, no figures or characters, no icons, no interface.

### postcards.webp

A square full bleed art sheet. EXACTLY TWO equal sized 2:1 panoramic paintings STACKED one above the other, each taking precisely half the height of this square, no border, completely separate scenes. Use the reference for luminous colors and exquisite hand-painted anime background technique only. Two new original poetic scenes. Spectacular, vibrant color, legible at small size. No typography, no writing, no lettering whatsoever.
TOP HALF: The journey from the coast to a city at blue hour. A sleek ivory and blue Chinese high speed passenger train with glowing golden windows, streaming across the middle ground from the lower left heading right, crossing an arched railway viaduct overlooking the sea and the beautiful recognizable Shanghai skyline with Oriental Pearl Tower and Shanghai tower in the distance on the center-right. Blue water and bright reflections. Clouds lit by the peach and pale golden last sun of day, a few tiny sparkles above, painterly leafy foreground details in the corners.
BOTTOM HALF: enchanted tiny hilltop postal station. Center-left foreground a single beautiful prominent traditional RED postbox on a wood post with a white envelope visible sticking out of its slot, some delicate warm yellow wildflowers around it. A folded ivory origami paper airplane sails in a rich brilliant indigo and violet starry twilight sky on the right, trailed by a fine dashed golden spiral. Dreamy glowing crescent among stars, lavender and peach sunlit clouds and layered misty dark blue mountains with a winding path dotted with warm golden light from a distant beautiful little town in a valley.
NO divider, no layout marks. No text or symbols.

### campus.webp

An original SQUARE full-bleed environment art atlas, composed of EXACTLY TWO horizontal panoramic environment paintings, stacked vertically edge-to-edge, equal height. Split precisely at 50%, no gutters. Each 2:1 wide scene is a beautifully painted scenic background for an animated personal site. Premium cinematic anime landscape art, lush intricate brushwork, watercolor-like luminous color, exquisite light, lots of layered depth, atmospheric detail, immersive late blue hour with starlight. Shanghai Jiao Tong University campus is the subtle inspiration only. Do not draw any text, signs, plaques, logos, emblems or flags. No people, bicycles, boats, animals, birds, planes, falling leaves, meteors, shooting stars or trails; all motion elements will be added separately.
TOP half ONLY: an oblique view of a nostalgic tree-lined Shanghai campus walk inspired by the Xuhui campus in early autumn, beneath tall plane trees, late violet evening just after rain. A historic 1910s dark red brick university library with ornate pale stone trim, steep dark roof, charming peaked gables, a small cupola, arched windows glowing with rich amber reading lights, glimpsed THROUGH swaying branches, at 72% from left. Several warm vintage black lampposts along the path illuminate foliage and small reflections. The uninterrupted paved walking and cycling path passes horizontally through frame at about 78% of the height of this panel. Densely detailed dark leaves overhead, glimpses of an indigo sky with lavender wisps of clouds. Deep midnight shadow and cool foliage on the left. Crystal detail, deep atmospheric perspective, luminous warm gold accents.
BOTTOM half ONLY: A serene lake inspired by Siyuan Lake on the Minhang campus at sunset. Empty still water must fill entire lower 40% of this panel, NO foreground rocks, NO plants blocking the water, no boats anywhere. The far shore is a level straight horizontal line across the whole picture. A campus skyline of long, low 1990s modern academic buildings with pale stone and terracotta brick walls, rows of sparkling warm windows, green treetops and willows along far shore, a low footbridge with several small arches at far right. Distant campus buildings nestled behind trees to the LEFT and far RIGHT. In the open center at 61% from left, brilliant peach and honey-orange sunset in the last gap of theatrical billowing clouds, reflected on the clear indigo lake below. Small silhouetted branches at top left only, vast open sky of deep indigo blue, bright periwinkle and peach underlit clouds. Distant city lights at the waterline reflecting in the empty lake in fine painterly lines. Exquisite water. No sailboat. No silhouettes crossing the water.
The two distinct 2:1 panoramic images touch edge-to-edge. No borders, interface or typography anywhere.
