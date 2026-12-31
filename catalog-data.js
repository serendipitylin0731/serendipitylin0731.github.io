// Dates, cover artwork, and repository URLs come from the project cards.
// Each feature has a diagram type, sample label, and bilingual heading and description.
window.projectGuides = {
  'apk-preview': {
    group: 'extensions', keywords: 'android 安卓 安装包 手机 平板 app 模拟器 apkpreview az',
    caption: ["Android 应用的多屏交互预览", "Interactive Android previews inside VS Code"],
    intro: ["面向 Android 界面评审的 VS Code 插件。开发者可以在编辑器里体验点击和输入，对照两个版本的页面，提前发现布局变化。", "An Android interface preview for VS Code. Developers can test taps and text input and compare two builds to spot layout changes."], highlight: 1,
    features: [
      ['file', 'app.apk', '免安装预览', 'Install-free preview', 'VS Code 直接读取本地或远程安装包里的界面资源，省去搭建模拟器和安装应用的准备工作。', 'VS Code reads layouts from local or downloaded APKs without requiring an emulator or an app installation.'],
      ['devices', 'UI', '跨屏保留状态', 'State across screens', '手机竖屏和平板横屏共享当前页面状态。同一份表单内容在两种尺寸下的排版差异一目了然。', 'Phone and tablet views share the current page state, making it easy to compare the same form at two screen sizes.'],
      ['inspect', 'API', '兼容性说明', 'Compatibility insights', '预览面板标明已识别的框架和接口限制。部分交互不可用时，静态布局与包内图片仍有参考价值。', 'The preview identifies frameworks and API limitations. Static layouts and images remain useful when an interaction is unsupported.']
    ]
  },
  'shit-code': {
    group: 'extensions', keywords: 'shitcode detector scd 代码质量 评分 检测 审查 屎山 复杂度 lint git review ai',
    caption: ["每一分都有对应的代码依据", "Code style scores tied to individual issues"],
    intro: ["一款为代码审查标出重点的 VS Code 插件。本地规则和可选的 AI 审查共同生成报告，让团队看清哪些代码增加了维护难度。", "This VS Code extension combines local checks with optional AI review. Its reports highlight the parts of a codebase that are hardest to maintain."], highlight: 2,
    features: [
      ['code', 'main.py', '多范围分析', 'Flexible scope', '从未保存的单文件改动到完整的远程仓库，同一套规则可以覆盖不同规模的代码审查。', 'One set of rules covers everything from unsaved changes in a single file to an entire remote repository.'],
      ['gauge', '0 – 9', '结构与风格评分', 'Style and structure', '评分综合考虑重复代码、分支复杂度、嵌套层次等因素。分数越接近 9，发现的问题越多。', 'The score reflects duplication, branching, nesting, and other style concerns. Higher scores indicate more issues.'],
      ['inspect', 'L 42', '有依据的评分', 'Traceable findings', '每个问题都附有代码位置、严重程度和具体理由，便于判断哪些问题值得优先处理。', 'Every finding includes its location, severity, and rationale, making priorities visible behind the score.']
    ]
  },
  'markdown': {
    group: 'extensions', keywords: 'md markdownpreviewcompiler mdpc pdf latex 写作 排版 文档 预览 导出 编译 编辑器 wysiwyg',
    caption: ["从 Markdown 源码到 PDF 成稿", "Markdown editing with live PDF pagination"],
    intro: ["写作业、讲义或技术文档时，编辑和交付常常需要两套工具。这个插件把 Markdown 写作、版式校对和 PDF 导出整合进 VS Code。", "This VS Code extension keeps drafting, typesetting, and PDF export in one workspace for assignments, lecture notes, and technical documents."], highlight: 2,
    features: [
      ['code', 'notes.md', '源码与排版同屏', 'Live split view', '原生编辑器和实时预览并排呈现，标题层级、表格结构和段落间距随源码更新。', 'The native editor and live preview sit side by side. Headings, tables, and paragraph spacing reflect source changes.'],
      ['edit', 'Aa', '可编辑的预览', 'Editable preview', '段落、列表和表格可以直接在排版后的页面里编辑，源码和可视化编辑共用一份文档。', 'Rendered paragraphs, lists, and tables are editable. Visual and source editing share a single Markdown file.'],
      ['file', 'PDF', '真实分页预览', 'Actual PDF pagination', '预览展示实际生成的 PDF，长表格跨页、图文位置与页边距在导出前就能核对。', 'The preview uses the generated PDF itself, exposing page breaks, figure placement, and margins before export.']
    ]
  },
  'codex': {
    group: 'extensions', keywords: 'codexquotarings cqr 额度 圆环 限额 余量 重置 yuedu 配额 用量 usage limit 5h 7d',
    caption: ["Codex 的可用额度与重置时间", "Codex usage and reset times at a glance"],
    intro: ["这款插件把 Codex 的用量信息放在 VS Code 状态栏和资源管理器里。开发者在编程时就能判断剩余额度是否足以支撑接下来的工作。", "Quota indicators in the VS Code status bar and Explorer help developers judge how much Codex capacity is available for their next task."], highlight: 1,
    features: [
      ['rings', '7d', '两个额度窗口', 'Two quota windows', '七天额度在外圈，五小时额度在内圈。仅有一个窗口时自动显示单圈，保留可用信息。', 'A seven-day outer ring surrounds a five-hour inner ring. The view adapts when only one window is available.'],
      ['gauge', '5h', '时间与余量对照', 'Usage in context', '每个窗口用粗线表示额度、细线表示时间。两条弧线的长短差，直观反映当前消耗节奏。', 'Thick arcs track quota and fine arcs track time. Their relative lengths show how quickly quota is being used.'],
      ['clock', '14:30', '重置时间提示', 'Reset timing', '状态栏同时提供剩余时长和本地重置时刻两种读法，并记住上一次的显示偏好。', 'The status bar remembers whether to show time remaining or the exact local reset time.']
    ]
  },
  'cp-tester': {
    group: 'extensions', keywords: 'cpt cp tester oj 算法 竞赛 测评 评测 判题 编程 C++ python 测试 样例 local judge',
    caption: ["算法题解的本地逐点评测", "Local judging for competitive programming"],
    intro: ["面向算法竞赛的本地评测插件。Linux 和 Windows 上的 VS Code 都能复现限时、限内存的判题环境，便于在提交前排查问题。", "CP Tester brings contest judging into VS Code on Linux and Windows. It helps competitors catch wrong answers and performance issues before submission."], highlight: 2,
    features: [
      ['pair', '.in|.out', '批量配对用例', 'Paired test data', '手写样例和整组测试文件共用一个测评面板，输入与标准答案成对管理。', 'Handwritten cases and imported test suites share a panel that pairs inputs with expected outputs.'],
      ['clock', '1 s', '竞赛环境约束', 'Contest constraints', '时间与内存上限可按题目要求独立设置，覆盖 C、C++ 和 Python 三种语言。', 'Independent time and memory limits reflect contest constraints for C, C++, and Python solutions.'],
      ['checks', 'AC|WA|AC', '逐点反馈', 'Case-level feedback', '每个测试点都保留判定、耗时和内存占用，边界错误与性能瓶颈可以分别定位。', 'Each case reports its verdict, runtime, and memory use, helping distinguish incorrect results from performance limits.']
    ]
  },
  'sunson-oj': {
    group: 'education', keywords: 'xinghuo xhoj 星火OJ sunsononlinejudge 书生中学 在线评测 算法 教师 局域网 python judge 编程教学 编程评测 习题 课堂 教育 考试 校园 learning programming',
    caption: ["机房里的编程课堂与竞赛平台", "A programming classroom on a school network"],
    intro: ["为台州市书生中学开发的 Python 3 在线评测平台。教师在校内网络中管理班级与题库，随堂练习、课后作业和校内竞赛共用同一套评测环境。", "Built for Taizhou Sunson Middle School, this Python 3 judge gives teachers a shared space for classes, problems, assignments, and contests on the school network."], highlight: 0,
    features: [
      ['code', 'Python 3', '教师端离线验题', 'Offline verification', '教师可在课前独立验证题目与测试数据，减少课堂练习中因数据问题造成的误判。', 'Teachers can verify problems and test data offline before class, reducing errors caused by faulty cases.'],
      ['network', 'LAN', '机房局域网', 'Local classroom network', '一台教师电脑即可为机房提供评测服务，学生通过浏览器参加练习、作业和比赛。', 'One teacher computer hosts the judge for the classroom. Students use a browser for practice, assignments, and contests.'],
      ['checks', 'AC|AC|WA', '测试点反馈', 'Test case feedback', '平台逐个评测 Python 代码的测试点，让学生看清程序在哪些条件下偏离预期。', 'Case-by-case verdicts help students understand where their Python solutions fall short.']
    ]
  },
  'canvas-helper': {
    group: 'education', keywords: 'canvashelper sjtu 交大助手 交大课表 提醒 待办 成绩 ddl 录播 课程 android windows 校园服务 学习 课程管理 课表 校园学习 schedules',
    caption: ["课程、教务与截止时间一览", "Classes, grades, and deadlines in one place"],
    intro: ["交大学生的课程日程与学习资料分散在 Canvas 和教务系统中。这款助手把两边的信息汇集到网页、Android 和 Windows 客户端。", "SJTU students use separate systems for coursework and academic records. This companion combines both sources on the web, Android, and Windows."], highlight: 0,
    features: [
      ['calendar', 'MON', '教务与课程同屏', 'One daily agenda', '教务课表与 Canvas 待办出现在同一日程里，上课时间和作业截止时间可以一起安排。', 'Class schedules and Canvas tasks share an agenda, putting lectures and deadlines in the same context.'],
      ['stack', 'PDF', '课程工作区', 'Course workspace', '课程资料、录播、作业提交与课程 AI 助教按课程归集，复习时保留完整的课程上下文。', 'Files, recordings, submissions, and the AI assistant are grouped by course for focused study.'],
      ['clock', '24h · 1h', '双时点提醒', 'Two reminder windows', 'Android 版可在未交作业截止前 24 小时和 1 小时分别提醒，兼顾提前规划和最后核对。', 'Android reminders for outstanding assignments arrive 24 hours and one hour before the deadline.']
    ]
  },
  'zhiye': {
    group: 'education', keywords: 'zhiye zy ta agent 交我创 智能体 问答 课程 讲义 助教 交大 ai 课程问答 答疑 课堂 学习 校园 lecture',
    caption: ["带有讲义出处的课程问答", "Course Q&A grounded in lecture notes"],
    intro: ["面向交大师生的课程助教原型，围绕教师提供的资料解答学生在复习中遇到的问题。上海交通大学“交我创”智能体大赛参赛作品。", "A teaching assistant prototype that answers questions using materials supplied by instructors. Developed for SJTU’s Jiao Wo Chuang AI agent competition."], highlight: 2,
    features: [
      ['stack', '01 · 02', '独立课程空间', 'Course spaces', '公告、讲义和入课申请按课程管理，教师与学生各有对应的资料和教学视图。', 'Announcements, course files, and enrollment requests have dedicated teacher and student views.'],
      ['chat', 'Q & A', '多种提问方式', 'Questions with context', '课程内检索结合文字、图片和文件提问，便于围绕某个公式或讲义片段讨论。', 'Course search and questions with image or file attachments support discussions around specific formulas and excerpts.'],
      ['source', 'p. 12', '可核对的引用', 'Verifiable citations', '回答保留讲义出处与对应页面，方便将解答放回原文，核对定义和推导条件。', 'Answers link to the original page of the course material so definitions and assumptions remain easy to verify.']
    ]
  },
  '3820': {
    group: 'education', keywords: '3820agent fuzhou 福州 知识助手 战略 资料 检索 教育 数据分析 agent AI 课堂 教学 研究 知识问答 research teaching',
    caption: ["福州“3820”战略的历史资料与发展指标", "Fuzhou’s 3820 initiative in documents and data"],
    intro: ["围绕福州“3820”战略工程的课堂研究平台，结合政策原文、历年统计与空间分布，呈现福州的发展变化。获中国教育技术协会“AI+教育”创新应用技能大赛二等奖。", "A classroom research platform for Fuzhou’s 3820 initiative, combining policy documents, statistics, and spatial analysis. It won second prize in the China Association for Educational Technology’s AI + Education competition."], highlight: 1,
    features: [
      ['route', '3 · 8 · 20', '分阶段的战略背景', 'Planning horizons', '三年、八年和二十年的规划目标与历史资料沿时间线对应，呈现战略演变的脉络。', 'A historical timeline connects source material with three-, eight-, and twenty-year planning goals.'],
      ['chart', 'GDP', '指标口径区分', 'Targets versus outcomes', '规划中的阶段目标与历年实际数据分开呈现，避免将目标值与统计结果直接混用。', 'Planning targets and observed annual figures stay distinct, reducing ambiguity in historical comparisons.'],
      ['source', '01', '可追溯的问答', 'Source-backed answers', '指标、规划与空间分析模块各自处理相关问题，回答附有对应资料，便于课堂讨论和复核。', 'Specialized modules address data, planning, and spatial questions. Source references support classroom discussion.']
    ]
  },
  'salary': {
    group: 'productivity', keywords: 'salary computing 工资 统计 津贴 教师 坐班 书生 考勤 出勤 excel xlsx tkinter 学校 教务 行政 薪酬 表格统计 津贴核算 自动化 payroll attendance',
    caption: ["教师坐班记录校验与津贴汇总", "Attendance checks and allowance summaries"],
    intro: ["为书生中学开发的本地桌面工具。它把分散在各班的坐班记录整理为每位教师的津贴明细，同时保留学校原有的 Excel 表格格式。", "A desktop tool for Sunson Middle School that turns classroom attendance sheets into individual teacher allowance statements using the school’s existing Excel formats."], highlight: 1,
    features: [
      ['stack', '.xlsx', '跨班级汇总', 'Cross-class reporting', '同一年级的多张坐班统计表可以批量汇总，减少跨班授课教师的重复统计工作。', 'Batch processing combines class sheets across a grade and reduces duplicate work for teachers covering multiple classes.'],
      ['inspect', 'A 12', '异常数据校验', 'Validation before payroll', '总节数与各班明细相互核对，姓名差异、漏填和节数异常在生成工资表前集中呈现。', 'Session totals are checked against class records. Discrepancies in names or counts surface before payroll is generated.'],
      ['file', 'Excel', '津贴明细预览', 'Allowance breakdown', '预览按教师列出津贴明细，导出沿用学校的 Excel 模板，便于复核和归档。', 'Per-teacher allowance previews and exports using the school’s Excel template simplify review and filing.']
    ]
  },
  'canvas-yearly-report': {
    group: 'creative', keywords: '年报 nianbao 年度报告 一路向上 2026 canvas sjtu 交大 学习报告 教学足迹 纪念卡 校园 yearly report 学年回顾 年度总结 学习记录 海报设计 校园叙事 教育 成长回顾 互动年报',
    caption: ["一段校园旅程，一年的教学与学习足迹", "A year of learning and teaching at SJTU"],
    intro: ["「一路向上」为交大师生呈现同一年的两种视角。学生沿校园路线回望自己的学习足迹，教师则从四季更替中看到授课节奏。", "The 2026 report tells the story of one year from two perspectives. Students retrace their learning across campus, while instructors see their teaching through the seasons."], highlight: 0,
    features: [
      ['route', 'SJTU', '校园路线里的年报', 'A year on the campus map', '学生的课程、作业和测验记录对应校园里的不同站点，七页年报串联成一段校园旅程。', 'Courses, assignments, and quizzes become stops on a campus route connecting seven pages of student activity.'],
      ['calendar', '2026', '教师的四季', 'Four seasons of teaching', '春夏秋冬四个场景描绘教学节奏，从活跃时段延伸到讲授的课程与布置的作业。', 'Four seasonal scenes trace teaching patterns, from active periods to classes and assignments.'],
      ['photo', '2026', '个性化纪念卡', 'Personal keepsakes', '年度学习画像配合可选的校园背景与配色，生成带有个人特色的纪念卡和年度海报。', 'Learning profiles, campus backgrounds, and color palettes combine into personal keepsakes and yearly posters.']
    ]
  },
  'evidenceflow': {
    group: 'documents', keywords: 'meeting listener 会议听写 录音 转写 纪要 语音 AI 支付宝 PAYATHON 会议记录 会议整理 笔记 转录 transcription minutes',
    caption: ["多段录音汇成一份可查阅的会议纪要", "Searchable minutes across multiple recordings"],
    intro: ["面向长会议的 AI 记录工具，支持围绕发言内容提问，并将会议纪要导出为 Word 或 Markdown。支付宝 PAYATHON 2026 年度黑客松参赛作品。", "An AI companion for long meetings, with questions grounded in the discussion and minutes available as Word or Markdown files. Built for Alipay PAYATHON 2026."], highlight: 1,
    features: [
      ['audio', 'REC', '多段录音归档', 'Multiple recordings', '实时录入和上传的音频可以归入同一场会议，每段录音都保留独立的转写、播放和标签。', 'Live audio and uploaded files belong to one meeting, with separate transcripts, playback, and tags.'],
      ['chat', 'A · B', '说话人校对', 'Speaker corrections', '发言人标注既能逐段修改，也能按声纹批量校对，减少长会议中重复改名的工作。', 'Speaker labels can be corrected individually or in batches by voiceprint, reducing repetitive edits in long meetings.'],
      ['pair', 'Word|.md', '整场与分段纪要', 'Two levels of summary', '纪要覆盖单条录音或整场会议，限时只读分享码让与会者在授权期内查阅内容。', 'Summaries cover an individual recording or the whole meeting. Time-limited read-only codes support sharing with participants.']
    ]
  },
  'redoc': {
    group: 'documents', keywords: 'redoc qoder 笔记 课程资料 摘录 pdf ocr 引用 回跳 notes 学习 笔记整理 知识管理 学习资料 课程笔记 study',
    caption: ["每条摘录都保留原文出处", "Notes linked to their original sources"],
    intro: ["以本地存储为主的课程笔记工作台。跨讲义、课件和视频整理同一知识点时，笔记仍能保留每条材料的出处。2026 Qoder 高校创造力大赛参赛作品。", "A local-first notebook for studying a topic across slides, readings, and videos. Each excerpt retains its source. Created for the 2026 Qoder University Creativity Competition."], highlight: 2,
    features: [
      ['stack', 'PDF · MP4', '多格式资料库', 'Course library', '讲义、图片、音频和视频按课程组织，在同一个工作台里预览和整理。', 'Course folders bring documents, images, audio, and video together in one workspace.'],
      ['crop', 'p. 08', '保留摘录位置', 'Anchored excerpts', '文字、框选图表和视频截图都能成为笔记内容，同时保留对应的页码、坐标或播放时间。', 'Text, cropped figures, and video stills retain their original page, coordinates, or timestamp.'],
      ['source', '08:24', '可回溯的笔记', 'Notes that link back', '即使笔记块经过重新编排，引用仍指向原始资料中的对应位置，复习时能找回推导的上下文。', 'Citations keep pointing to the original passage even after notes are rearranged, preserving the context behind a derivation.']
    ]
  },
  'shizi': {
    group: 'documents', keywords: 'shizi sz 拾字 识字 ocr 图片 文字识别 拍照 扫描 导出 pdf word 安卓 everything to text 扫描件 文字提取 文档整理 文档识别',
    caption: ["照片和 PDF 中的中英文文字提取", "Editable text from photos and PDFs"],
    intro: ["面向 Android 和浏览器的文字识别工具，把纸质讲义和扫描件转成可校对、可编辑的文稿，支持 Markdown、Word 和 PDF 导出。", "An OCR workspace for Android and the web that turns handouts and scans into editable text, with Markdown, Word, and PDF export."], highlight: 1,
    features: [
      ['crop', 'OCR', '灵活选区', 'Flexible selections', '照片、批量图片和 PDF 都支持矩形或手绘选区，方便跳过杂乱背景和无关段落。', 'Rectangular and freehand regions isolate relevant passages in photos, batches of images, and PDFs.'],
      ['edit', 'A 文', '设备端识别', 'On-device recognition', 'Android 版内置中英文识别模型。默认在设备上识别，离线环境也能处理资料。', 'Bundled English and Chinese models make offline recognition the default in the Android app.'],
      ['pair', '.md|Word', '可恢复的工作台', 'Resumable editing', '历史记录同时保存原图、选区和校对后的文字，便于继续整理和导出多种文档格式。', 'History retains the original images, selections, and edited text for later revisions and export.']
    ]
  },
  'snap-solve': {
    group: 'documents', keywords: 'snapsolve 截图 转写 解题 数学 题目 公式 deepseek markdown windows 答题 公式识别 公式转写 学习 学习辅助 笔记 equation solver',
    caption: ["屏幕题目的 Markdown 转写与解答", "Screen captures, Markdown, and worked solutions"],
    intro: ["面向 Windows 的题目整理工具，把屏幕上的题干和公式转成可编辑的 Markdown，便于将原题、推导和答案一起收入复习笔记。", "A Windows study tool that turns on-screen questions and formulas into editable Markdown, keeping the problem, reasoning, and answer together in revision notes."], highlight: 0,
    features: [
      ['crop', '1.5 s', '稳定画面检测', 'Stable capture', '持续监测模式会等选区变化并稳定约 1.5 秒再处理，减少翻页或滚动中途截取的不完整题面。', 'Monitoring waits about 1.5 seconds after a change, reducing partial captures during scrolling or page turns.'],
      ['pair', '.md|x = ?', '转写与解题分工', 'Independent tasks', 'DeepSeek 可分别处理题目转写和解答。两者同时启用时，解题会参考转写文本和原图。', 'DeepSeek handles transcription and solutions independently. Combined mode uses both the text and the original image.'],
      ['edit', 'x²', '可调节的结果', 'Flexible output', '解题强度与答案详略可以独立调整，输出内容可继续编辑，便于整理题库和复习笔记。', 'Reasoning effort and answer detail are adjustable. Editable results fit problem collections and study notes.']
    ]
  },
  'hello-codex': {
    group: 'productivity', keywords: 'hellocodex codex 额度 启动器 定时 窗口 windows chatgpt plus 自动化 quota 开发辅助 编程工具 任务调度 定时任务 开发工具 scheduling automation',
    caption: ["随额度窗口安排的 Codex 任务", "Codex scheduling around quota windows"],
    intro: ["常驻 Windows 系统托盘的 Codex 启动器。任务可按每天的时间安排自动发送，也能保留手动确认，适合有固定工作时段的开发者。", "A Codex launcher that lives in the Windows system tray. It can dispatch scheduled tasks automatically or wait for confirmation during regular working hours."], highlight: 2,
    features: [
      ['rings', '5h', '额度时间轴', 'Quota timeline', '本机 Codex App Server 提供五小时窗口的额度和重置时间，与当天的启用时段对照展示。', 'Quota and reset data from the local Codex App Server appear alongside the day’s active periods.'],
      ['calendar', '09:00', '按日定制', 'Weekly scheduling', '工作日和周末可以分别安排启用时段，时区既可跟随系统也可独立设置。', 'Weekdays and weekends can follow separate schedules, using either the system time zone or a custom one.'],
      ['inspect', '× 1', '重复任务保护', 'Duplicate protection', '手动和自动任务共用会话，同一额度窗口内避免重复发送，断线后优先核实额度状态。', 'Manual and scheduled tasks share a session. The launcher guards against duplicate sends and checks quota after reconnecting.']
    ]
  },
  'rail': {
    group: 'productivity', keywords: 'guiji gj trajectory 轨迹 高铁 火车 火车票 铁路 车次 中转 换乘 旅行 出行 路线 12306 ticket planner tickerplanner 出行规划 车次查询 换乘规划 换乘查询 交通 出行工具 行程规划 路线规划 train transit',
    caption: ["途经站、直达与换乘路线规划", "Rail trips with ordered stops and transfers"],
    intro: ["一趟行程既要经过指定城市，又要赶上当天的接续列车。「轨迹」在网页和 Android 上把沿途停靠与列车时刻放在一起考虑，找出符合要求的走法。", "A rail planner for trips with stops along the way. The web and Android apps match the places a traveler wants to visit with trains that connect on the chosen day."], highlight: 1,
    features: [
      ['route', 'A → B → C', '有序途经站', 'Ordered stops', '多个出发站、到达站与有顺序的途经站可以组合成一组搜索条件，适合跨城或跨站行程。', 'Multiple origins, destinations, and ordered intermediate stops support journeys across cities and stations.'],
      ['calendar', '12306', '按日期校验车次', 'Date-specific services', '社区时刻表辅助缩小搜索范围，行程方案以乘车日期对应的 12306 实际车次和经停时刻为依据。', 'Community timetables narrow the search. Routes use 12306 services and stop times for the selected travel date.'],
      ['branch', '0 – 3', '换乘方案比较', 'Connection options', '直达与中转分开展示，换乘时间限制可调，最多支持三次换乘，便于平衡路程和候车时间。', 'Direct and connecting options are separate. Adjustable connection times and up to three transfers help balance travel and waiting.']
    ]
  },
  'desktop-pet': {
    group: 'creative', keywords: 'yingpet studio chongying 桌宠 桌面宠物 宠映工坊 照片 立绘 换装 动作 windows desktop pet 创意工具 角色创作 桌宠制作 动画制作 动画设计 桌面美化 娱乐 角色设计 animation design',
    caption: ["由人物照片生成的动态桌宠", "Animated desktop pets from portraits"],
    intro: ["面向 Windows 的桌宠创作工具，能把人物照片变成有独立造型和动作的桌面角色。角色绘制、动画预览和桌面播放共用一套素材。", "A Windows studio for turning a portrait into an animated desktop companion. Character design, animation previews, and desktop playback share the same artwork."], highlight: 1,
    features: [
      ['photo', '01', '个性化桌宠', 'Personalized characters', '半身或全身照片可生成 Q 版立绘，作为同一角色不同服装和动作的形象基础。', 'A portrait or full-length photo becomes a stylized character that can wear different outfits and perform different actions.'],
      ['frames', 'A → B', '双向换装', 'Two-way transitions', '两套服装之间的换装动画可以双向生成，时间轴并排预览来回两组动作。', 'Outfit transitions work in both directions, with the two animation sequences shown side by side on a timeline.'],
      ['devices', 'PNG', '桌面陪伴', 'Desktop playback', '透明 PNG 帧在桌面逐帧播放，角色可随机切换动作，常用控制集中在系统托盘。', 'Transparent PNG frames animate the character. Random actions and system tray controls keep the desktop uncluttered.']
    ]
  },
  'yunxi-gaming': {
    group: 'games', keywords: 'yunxi yx qqspeed QQ 飞车 车队 赛事 云曦 排行榜 作业 抽图 记分 计分 战报 游戏 赛事管理 竞速 车队管理 比赛 游戏工具 esports games',
    caption: ["从入队审核到赛后战报的车队主页", "A team hub from tryouts to race reports"],
    intro: ["为 QQ 飞车手游云曦车队搭建的队伍主页。车队管理者可以统筹队员与赛事，成员也能在同一处了解训练进度和比赛结果。", "A team site for YunXi Gaming in QQ Speed Mobile. Organizers coordinate members and events, while racers follow practice and competition results."], highlight: 2,
    features: [
      ['network', 'UID', '队伍与成员', 'Team roster', '游戏 UID 与队伍编制关联，入队审核、成员分组和队伍管理共用一份成员信息。', 'In-game IDs connect applications, member groups, and team rosters in one record.'],
      ['branch', 'A · B', '每周练习', 'Weekly practice', '周作业投票与排名展示队内训练情况，赛道筛选和随机抽图为练习和比赛提供选图依据。', 'Weekly votes and rankings reflect practice activity. Filtered track draws support practice and competitive races.'],
      ['chart', 'PNG', '比分与战报', 'Race reports', '逐局比分可直接生成 PNG 战报，车队成员能沿用同一份赛事记录分享结果和复盘。', 'Round scores turn into a PNG race report, so teammates can share and review results from the same match record.']
    ]
  },
  'qqspeed': {
    group: 'games', keywords: 'jisu cangku jskc qq speed 飞车 赛车 赛道 转盘 地图 赛事 计分 记分 garage 游戏 赛事管理 竞速 比赛 游戏工具 esports games',
    caption: ["赛道、赛车与赛事记录的本地图鉴", "A local archive of tracks, cars, and races"],
    intro: ["为 QQ 飞车玩家设计的本地赛事工具，既能整理个人收藏，也能为朋友间的比赛提供选图和记分功能。", "A local companion for QQ Speed players. A personal collection of tracks and cars doubles as a resource for choosing courses and scoring races with friends."], highlight: 1,
    features: [
      ['stack', 'T · A · B', '地图与赛车图鉴', 'Tracks and cars', '赛道按星级与图池整理，同款赛车的不同外观集中展示，便于对照个人收藏。', 'Tracks are organized by difficulty and pool. Each car groups its different skins in one entry.'],
      ['rings', '★', '不重复抽图', 'Draws without repeats', '自定义图池与排除条件可以组合使用，转盘会记住已抽出的赛道，直到这一轮重置。', 'Custom pools and exclusions work together. The wheel can remember previous draws until the round resets.'],
      ['chart', '2 – 6', '多方赛事计分', 'Multi-team scoring', '计分台支持两至六方参赛，逐局统计结果并保存为本地战绩，支持导出备份。', 'The scoreboard tracks two to six sides, with round-level results stored locally and available for backup.']
    ]
  },
  'yanglegeyang': {
    group: 'games', keywords: 'zhu le ge zhulegezhu zlgz yanglegeyang 羊了个羊 猪了个猪 三消 叠牌 牧场 离线 android 叠牌消除 解谜 益智 休闲 娱乐 puzzle matching',
    caption: ["七格牌槽里的三消与牧场收集", "Layered puzzles and a piglet collection"],
    intro: ["一款可离线游玩的 Android 叠牌三消游戏。每局的随机牌阵考验取舍，通关收集的小猪则在牧场里留下一份长期的游戏记录。", "An offline Android matching game. Random tile layouts make each round a new puzzle, while a growing pasture of piglets records progress across games."], highlight: 1,
    features: [
      ['tiles', '3 ×', '分层牌阵', 'Layered boards', '三档难度采用不同的砖块数量和堆叠方式，图案组合也能自由搭配。', 'Three difficulty levels vary the tile count and stacking pattern, with customizable tile sets.'],
      ['checks', '◆|◆|◆', '七格牌槽', 'Seven-slot strategy', '上层砖块遮住下层的牌，三张同图案砖块可腾出牌槽。眼前的消除机会与后续可选的牌相互影响。', 'Upper tiles conceal lower ones. Matching three frees space, so every short-term choice changes which tiles become available next.'],
      ['photo', '★', '牧场收藏', 'A growing pasture', '每次通关后，玩家可以从三只随机出现的小猪中挑选一只带回牧场。图鉴和对局进度均支持离线保存。', 'Each win offers three random piglets and a place in the pasture for one of them. Collections and game progress are saved offline.']
    ]
  },
  'midnight-trace': {
    group: 'games', keywords: 'lingshi anxian lsax midnighttrace 零时暗线 地铁 棋盘 策略 非对称 回合制 追捕 游戏 metro subway runner 策略游戏 策略推理 益智 推理 桌游 娱乐 strategy deduction',
    caption: ["城市地铁线网中的非对称追逐", "Asymmetric pursuit on a city metro map"],
    intro: ["以城市地铁为棋盘的回合制策略游戏。追捕与撤离双方掌握不同的线索，在同一张线网中博弈。游戏包含剧情关卡、人机对战和同屏轮流对战。", "A turn-based chase on a city metro map. Pursuers and fugitives act on different clues in story missions, matches against the computer, or local pass-and-play games."], highlight: 2,
    features: [
      ['network', 'METRO', '非对称阵营', 'Asymmetric teams', '夜渡盟从中心站出发，巡轨署从外围包抄。双方的起点、视野与胜利目标各不相同。', 'One team starts in the center, the other on the perimeter. Each has a distinct field of view and objective.'],
      ['branch', 'A → B', '多线撤离', 'Escape routes', '联络站与撤离出口之间存在多条路线，换乘时机、隐身和假人都会影响对手获取的线索。', 'Different routes link contact stations and exits. Transfer timing, stealth, and decoys affect the trail available to pursuers.'],
      ['radar', 'SCAN', '有限视野下的推理', 'Deduction under uncertainty', '巡检圈只显示区域内的信号数量。追方需要结合近距视野与队友情报，判断哪些换乘站值得封锁。', 'Scans reveal only the number of signals in an area. Pursuers combine nearby sightings and team reports to predict which interchanges to block.']
    ]
  },
};
