#!/usr/bin/env python3
"""Generate the bilingual, theme-aware milestones timeline."""
from html import escape
from pathlib import Path
from random import Random

OUT = Path(__file__).resolve().parents[1] / 'assets'
# The moving light and award signals share a clock in SVG viewBox units.
TRACK_START, TRAVEL_TIME = 30, 12
SCHOOLS = [
    (TRACK_START, 229, 130, '温岭市城东小学', ['Wenling Chengdong', 'Primary School'], '2013.09 — 2019.06', 'https://www.baike.com/wikiid/2820791733395514682'),
    (245, 460, 352, '台州椒江北书学校', ['Taizhou Jiaojiang', 'Beishu School'], '2019.09 — 2022.06', 'https://www.beishu.xin/'),
    (476, 1042, 759, '台州市书生中学', ['Taizhou Sunson', 'Middle School'], '2022.09 — 2025.06', 'https://baike.baidu.com/item/%E5%8F%B0%E5%B7%9E%E5%B8%82%E4%B9%A6%E7%94%9F%E4%B8%AD%E5%AD%A6/5269059'),
]
AWARDS = [
    (530, '2023.09', (3,), ['全国中学生', '奥林匹克数学竞赛', '三等奖'], ['National High School', 'Math Olympiad', 'Third Prize']),
    (738, '2024.03', (1, 2), ['台州市数学、物理、', '信息学竞赛一等奖', '化学竞赛二等奖'], ['Taizhou competitions', 'Math, Physics,', 'Informatics: First Prizes', 'Chemistry: Second Prize']),
    (946, '2024.09', (3,), ['全国中学生', '物理竞赛', '三等奖'], ['National High School', 'Physics Competition', 'Third Prize']),
    (1154, '2025.11', (3,), ['全国大学生', '数学竞赛', '三等奖'], ['National College', 'Math Competition', 'Third Prize']),
    (1362, '2026.10', (2,), ['中国教育技术协会', '“AI+教育”', '创新应用技能大赛', '二等奖'], ['CAET “AI+Education”', 'Innovative Application', 'Skills Competition', 'Second Prize']),
    (1570, '2026.11', (1,), ['中国电信星辰杯', '高校 AI 算子开发', '挑战赛', '一等奖'], ['China Telecom', 'Xingchen Cup College', 'AI Operator Development', 'Challenge: First Prize']),
]
PROJECTS = [
    ('https://github.com/serendipitylin0731/Sunson_Online_Judge', ['台州市书生中学', 'Online Judge'],
     ['Taizhou Sunson', 'Middle School', 'Online Judge'],
     '''<rect x="-26" y="-21" width="52" height="41" rx="6"/>
        <path d="M-26-10H26M-19-15H-17M-11-15H-9M-16-2L-9 4L-16 10M-3 10H12"/>
        <path d="M8 10H14" stroke-width="4" class="beacon"/>'''),
    ('https://github.com/serendipitylin0731/Canvas_Yearly_Report_2026', ['上海交通大学', '2026 Canvas', '年度学习报告'],
     ['SJTU Canvas', '2026 Yearly Report'],
     '''<path d="M-21-23H8L21-10V23H-21ZM8-23V-10H21M-12-10H-4"/>
        <path d="M-11 14V6M0 14V-2M11 14V2" stroke-width="5">
          <animate attributeName="stroke-dasharray" values="18 0;18 0;2 16;18 0" dur="4s" repeatCount="indefinite"/>
        </path>'''),
    ('https://www.serendipity-lin.cn/weeks', ['云曦车队', '主页开发与管理'],
     ['YunXi Gaming', 'Team Management', 'Website'],
     '''<path d="M-22 24V-20Q-10-27 2-20T26-20V6Q14 13 2 6T-22 6"/>
        <path d="M-22-20Q-16-24-10-23V-10Q-16-11-22-7ZM-10-10Q-4-11 2-7V6Q-4 2-10 3Z
                 M2-20Q8-16 14-17V-4Q8-3 2-7ZM14-4Q20-3 26-7V6Q20 10 14 9Z"
              fill="currentColor" stroke="none" class="beacon"/>'''),
]
PROJECT_MONTH = '2026.12'
PROJECT_WIDTH = 208
WEB_WIDTH = 1700 + len(PROJECTS) * PROJECT_WIDTH
ZH_DESC = '学校以连续线段表示在校时间：2013.09 至 2019.06 温岭市城东小学；2019.09 至 2022.06 台州椒江北书学校；2022.09 至 2025.06 台州市书生中学；2025.09 至今上海交通大学致远学院。获奖节点：2023.09 全国中学生奥林匹克数学竞赛三等奖；2024.03 台州市数学、物理、信息学竞赛一等奖及化学竞赛二等奖；2024.09 全国中学生物理竞赛三等奖；2025.11 全国大学生数学竞赛三等奖；2026.10 中国教育技术协会“AI+教育”创新应用技能大赛二等奖；2026.11 中国电信星辰杯高校AI算子开发挑战赛一等奖。2026.12 开发书生中学 Online Judge、上海交通大学 2026 Canvas 年度学习报告，开发并管理云曦车队主页。'
EN_DESC = 'Education spans: Wenling Chengdong Primary School, 2013.09–2019.06; Taizhou Jiaojiang Beishu School, 2019.09–2022.06; Taizhou Sunson Middle School, 2022.09–2025.06; Zhiyuan College at Shanghai Jiao Tong University, 2025.09–present. Awards: National High School Math Olympiad third prize, 2023.09; Taizhou mathematics, physics and informatics first prizes and chemistry second prize, 2024.03; National High School Physics Competition third prize, 2024.09; National College Math Competition third prize, 2025.11; China Association for Educational Technology “AI+Education” Innovative Application Skills Competition second prize, 2026.10; China Telecom Xingchen Cup College AI Operator Development Challenge first prize, 2026.11. December 2026 projects include Sunson Online Judge, SJTU’s Canvas Yearly Report, and the YunXi Gaming team website.'


# Each symbol is drawn around (0, 0) at its own stop on the horizon.
EMBLEMS = [
    '''<path d="M-30 20H30 M-24 20V-3H24V20 M-10 20V-9L0-16 10-9V20 M-4 20V10H4V20
           M-18 3V5 M-18 11V13 M18 3V5 M18 11V13 M0-16V-28L11-25L0-22"/>
       <circle r="4"/>''',
    '''<path d="M-26 10H26L16 19H-15Z M-3-24V5H-23Z M3-17V5H22Z"/>
       <path class="foam" d="M-30 23Q-26 20-22 23T-14 23T-6 23T2 23T10 23T18 23T26 23"/>''',
    '''<path d="M0 2Q-10-8-24-6V14Q-10 12 0 21Q10 12 24 14V-6Q10-8 0 2V21
                M-30 1V20Q-17 18-10 21 M30 1V20Q17 18 10 21 M-14-14L-18-18 M14-14L18-18"/>
       <path class="beacon" fill="currentColor" d="M0-27Q1-17 8-16Q1-15 0-6Q-1-15-8-16Q-1-17 0-27Z"/>''',
    '''<circle r="20"/>
       <g transform="rotate(-25)">
         <path d="M-19-6C-40-4-40 8 0 8S40-4 19-6"/>
         <circle cx="30" cy="4" r="3" fill="currentColor" stroke="none">
           <animateMotion path="M0 0 Q-30 9 -60 0 Q-70 -6 -50 -10" dur="6s" repeatCount="indefinite"/>
           <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.76;.86;1" dur="6s" repeatCount="indefinite"/>
         </circle>
       </g>
       <path d="M-12 -6Q-9 -12-4 -13 M21-24V-14 M16-19H26"/>''',
]


def sky(light, width, height, profile):
    """Layer a fixed star map behind a small hilltop observatory."""
    stars = Random(731)
    field = ''.join(
        f'<circle cx="{stars.randrange(width)}" cy="{stars.randrange(height)}" '
        f'r="{stars.choice((.7, 1, 1.5))}"/>'
        for _ in range(202))
    sky_color = '#2456a0' if light else '#c5e0ff'
    window = '#b6651d' if light else '#ffdca0'
    ridge = '#9fbbe5' if light else '#263e69'
    peak = '#789bcf' if light else '#1e3258'
    ground = '#5078b6' if light else '#0a122a'
    dome = '#f6fbff' if light else '#182744'
    return f'''<g aria-hidden="true">
    <rect width="{width}" height="{height}" fill="url(#sky)" fill-opacity="{1 if profile else .38}"/>
    <ellipse cx="193" cy="500" rx="464" ry="320" fill="url(#dawn)"/>
    <g fill="{sky_color}" opacity=".42">{field}</g>
    <g stroke="{sky_color}" fill="none" stroke-opacity=".23">
      <path d="M-15 74Q604-31 1270 26T1800 82 M-80 86Q768-69 1750 65" />
      <circle cx="190" cy="560" r="212"/>
      <circle cx="190" cy="560" r="224" stroke-dasharray="1 7" stroke-width="4"/>
      <path d="M0 361Q211 381 348 565 M20 565Q79 301 519 308" />
    </g>
    <g fill="{window}">
      <path d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11" transform="translate(310 334)"/>
      <path class="beacon" d="M0-8L1-1L6 0L1 1L0 8L-1 1L-6 0L-1-1Z" transform="translate(99 390)"/>
      <circle r="3"><animateMotion path="M20 565Q79 301 519 308" dur="15s" repeatCount="indefinite"/></circle>
    </g>
    <path fill="{ridge}" d="M0 414L27 398 58 423 73 420 131 451 165 438 249 464 342 384 360 395 386 382 458 456 475 565H0Z"/>
    <path fill="{peak}" d="M0 442L48 426 70 438 89 431 166 475 249 461 317 422 341 436 381 408 460 459 524 565H0Z"/>
    <path stroke="{sky_color}" stroke-opacity=".36" fill="none" d="M0 442L48 426 70 438 89 431 166 475 M249 461L317 422 341 436 381 408 415 430"/>
    <g transform="translate(194 447)" fill="{dome}" stroke="{sky_color}" stroke-linejoin="round" stroke-width="1.6">
      <g transform="rotate(-36)">
        <rect x="5" y="-8" width="84" height="16"/>
        <rect x="78" y="-11" width="8" height="22"/>
        <path d="M74-8V8M61-8V8"/>
      </g>
      <path d="M-49 39V0A49 49 0 0 1 49 0V39Z"/>
      <path d="M-31 0A31 49 0 0 1 31 0 M-16 0A16 49 0 0 1 16 0 M-43 9V32 M42 9V32 M-54 20H54"/>
      <rect x="-54" y="0" width="108" height="7"/>
      <path stroke="{window}" stroke-width="6" stroke-dasharray="5 8" d="M-34 14H35"/>
      <path d="M-90 31V16H-54V31 M-82 16V-12 M-88 0H-75 M54 34V14H79V34 M65 14V-26 M60-14H70"/>
      <circle cx="65" cy="-26" r="2.5" class="beacon" fill="{window}" stroke="none"/>
    </g>
    <path fill="{ground}" d="M0 515L60 496 87 493 106 470 138 475 154 468 198 472 254 470 273 477 315 497 357 510 420 507 483 520 513 565H0Z"/>
    <path fill="none" stroke="{sky_color}" stroke-width="1.2" opacity=".35"
        d="M0 515L60 496 87 493 106 470 138 475 154 468 198 472 254 470 273 477 315 497 357 510 420 507
           M-16 532L88 506 111 485 163 482 M277 496L319 509 345 528 408 521 M308 516L329 533 364 543"/>
    <path stroke="{window}" stroke-width="2" stroke-dasharray="4 10" opacity=".84" fill="none"
        d="M45 565C48 524 217 554 209 521S167 503 183 479"/>
  </g>'''


def school(x, names, dates, index, en):
    # The transparent target extends the link hit area over the whole name.
    size = 19 if en else 23
    result = [f'''<g transform="translate({x} 0)">
      <g transform="translate(0 85)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4">
        {EMBLEMS[index]}
      </g>''']
    for offset, lines, url, width in names:
        y = 157 if len(lines) == 1 else 144
        start = y - size - 8
        height = 45 + (len(lines) - 1) * 25
        result.append(f'''<a href="{escape(url, quote=True)}" target="_blank" rel="noopener noreferrer" transform="translate({offset} 0)">
        <rect x="{-width/2:g}" y="{start}" width="{width}" height="{height}" rx="9" fill="transparent"/>''')
        for n, line in enumerate(lines):
            result.append(f'<text x="-8" y="{y + n * 25}" font-size="{size}" font-weight="700">{escape(line)}</text>')
        result.append(f'''<path transform="translate({width/2 - 11:g} {y - 12})"
            d="M-5 5L5-5M-5-5H5V5" fill="none" stroke="currentColor" stroke-width="2"/>
      </a>''')
    result.append(f'<text class="date" y="207">{dates}</text></g>')
    return '\n'.join(result)


def award(x, date, lines, ranks, en, track_end):
    # Each signal travels down from the corresponding milestone before the medal glints.
    medals = []
    delay = (x - TRACK_START) / (track_end - TRACK_START) * TRAVEL_TIME
    for n, rank in enumerate(ranks):
        position = (n - (len(ranks) - 1) / 2) * 38
        medals.append(f'''<g transform="translate({position:g} 508)">
        <circle r="15" fill="url(#rank-{rank})"/>
        <circle r="12" fill="none" stroke="#fff" opacity=".6"/>
        <text y="5" font-size="15" font-weight="700" fill="#2c2d43">{rank}</text>
        <path fill="#fff" opacity="0" d="M9-23Q10-11 19-10Q10-9 9 3Q8-9-1-10Q8-11 9-23">
          <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.025;.1;1" dur="{TRAVEL_TIME}s" begin="{delay + .9 + n * .18:.2f}s" repeatCount="indefinite"/>
        </path>
      </g>''')
    text = []
    for row, line in enumerate(lines):
        fit = ' textLength="176" lengthAdjust="spacingAndGlyphs"' if en and len(line) > 19 else ''
        y = 392 + row * 28 + (4 - len(lines)) * 14
        text.append(f'<text y="{y}"{fit}>{escape(line)}</text>')
    return f'''<g transform="translate({x} 0)">
      <path d="M0 247V314" stroke="currentColor" stroke-opacity=".72" stroke-dasharray="3 5" stroke-width="1.7"/>
      <circle cy="246" r="12" fill="url(#card)" stroke="currentColor" stroke-width="1.5"/>
      <path fill="currentColor" d="M0 237Q1 245 9 246Q1 247 0 255Q-1 247-9 246Q-1 245 0 237"/>
      <circle cy="246" r="12" fill="none" stroke="currentColor" stroke-width="1.7" opacity="0">
        <animate attributeName="r" values="12;27;27" keyTimes="0;.18;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;.94;0;0" keyTimes="0;.04;.18;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
      </circle>
      <circle cy="255" r="3.5" fill="currentColor" opacity="0">
        <animate attributeName="cy" values="255;314;314" keyTimes="0;.1;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;.92;0;0" keyTimes="0;.02;.08;.1;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
      </circle>
      <rect x="-97" y="312" width="194" height="228" rx="15" fill="url(#card)" fill-opacity=".9" stroke="currentColor" stroke-opacity=".36"/>
      <text class="month" y="352" fill="currentColor">{date}</text>
      <path stroke="currentColor" stroke-opacity=".26" d="M-72 364H72"/>
      <g font-size="{17 if en else 19}" font-weight="500">{''.join(text)}</g>
      <path stroke="currentColor" stroke-opacity=".35" d="M-72 508H-46 M46 508H72"/>
      {''.join(medals)}
    </g>'''


def development(en, accent, ink, profile):
    """Append the project stops horizontally on the site and wrap below awards on GitHub."""
    heading = 'Project work' if en else '开发实践'
    parts = [f'<g color="{accent}">']
    if profile:
        parts.append(f'''<path d="M34 576H1666" stroke="currentColor" opacity=".4" stroke-dasharray="4 6"/>
          <g text-anchor="start" fill="currentColor" font-size="23" font-weight="700">
            <text x="34" y="656">{heading}</text>
            <text class="date" x="34" y="694">{PROJECT_MONTH}</text>
          </g>''')
    else:
        center = AWARDS[-1][0] + (len(PROJECTS) + 1) * PROJECT_WIDTH // 2
        parts.append(f'''<g transform="translate({center} 0)" fill="currentColor">
          <g transform="translate(0 85)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
            <rect x="-29" y="-22" width="58" height="39" rx="5"/>
            <path d="M-29 17L-35 24H35L29 17M-10-11L-19-3L-10 5M10-11L19-3L10 5M3-14L-3 8"/>
            <path d="M-69-5H-46M46-5H69M-58-16V6M58-16V6" class="beacon"/>
          </g>
          <text y="157" font-size="{20 if en else 23}" font-weight="700">{heading}</text>
          <text class="date" y="207">{PROJECT_MONTH}</text>
        </g>''')
    for i, (url, zh, english, icon) in enumerate(PROJECTS):
        lines = english if en else zh
        title = escape(' '.join(lines))
        if profile:
            x, y = 514 + 464 * i, 670
            parts.append(f'''<g transform="translate({x} {y})">
              <rect x="-222" y="-72" width="444" height="144" rx="17" fill="url(#card)" stroke="currentColor" stroke-opacity=".5"/>
              <g transform="translate(-150 0)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none">{icon}</g>
              <path d="M-85-40V40" stroke="currentColor" opacity=".32"/>
              <g transform="translate(63 0)" fill="{ink}" font-size="23" font-weight="600">''')
            for n, text in enumerate(lines):
                parts.append(f'<text y="{8 + (n - (len(lines)-1)/2)*33:g}">{escape(text)}</text>')
            parts.append('</g></g>')
            continue
        x = AWARDS[-1][0] + (i + 1) * PROJECT_WIDTH
        delay = (x - TRACK_START) / (WEB_WIDTH - 30 - TRACK_START) * TRAVEL_TIME
        parts.append(f'''<g transform="translate({x} 0)">
          <path d="M0 246V312" stroke="currentColor" stroke-opacity=".72" stroke-dasharray="3 5" stroke-width="1.7"/>
          <path d="M0 231L15 246 0 261-15 246Z" fill="url(#card)" stroke="currentColor" stroke-width="2"/>
          <path d="M0 239L7 246 0 253-7 246Z" fill="currentColor"/>
          <circle cy="246" r="4" fill="currentColor" opacity="0">
            <animate attributeName="cy" values="246;312;312" keyTimes="0;.08;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.01;.065;.08;1" dur="{TRAVEL_TIME}s" begin="{delay:.2f}s" repeatCount="indefinite"/>
          </circle>
          <a href="{escape(url, quote=True)}" target="_blank" rel="noopener noreferrer" aria-label="{title}">
            <rect class="project" x="-97" y="312" width="194" height="228" rx="15" fill="url(#card)" fill-opacity=".93" stroke="currentColor" stroke-opacity=".64"/>
            <g transform="translate(0 353) scale(.82)" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">{icon}</g>
            <g font-size="{17 if en else 19}" font-weight="600" fill="{ink}">''')
        for n, text in enumerate(lines):
            parts.append(f'<text y="{397 + n * 28 + (3-len(lines))*14}">{escape(text)}</text>')
        parts.append(f'''</g>
            <path stroke="currentColor" opacity=".33" d="M-72 479H72"/>
            <text x="-12" y="516" font-size="17" font-weight="600">{'View project' if en else '查看项目'}</text>
            <path transform="translate({54 if en else 40} 510)" d="M-6 6L6-6M-5-6H6V5" fill="none" stroke="currentColor" stroke-width="2"/>
          </a>
        </g>''')
    return '\n'.join(parts) + '</g>'


def render(lang, theme, profile=False):
    width, height = (1700, 770) if profile else (WEB_WIDTH, 565)
    track_end = width - 30
    light = theme == 'light'
    en = lang == 'en'
    title = 'Milestones' if en else '成长足迹'
    text = '#152b54' if light else '#f0f5ff'
    muted = '#485f83' if light else '#c4d3eb'
    blue = '#245ea1' if light else '#89cbff'
    violet = '#6650a1' if light else '#b4acff'
    gold = '#865320' if light else '#ffdca0'
    gradients = {
        'sky': ('#f4f9ff', '#e2ebfd') if light else ('#101b37', '#152849'),
        'card': ('#ffffff', '#f7faff') if light else ('#1e3459', '#101c37'),
        'rank-1': ('#fff3b5', '#efb456'),
        'rank-2': ('#f3f9fc', '#a0b7cf'),
        'rank-3': ('#ffd5ba', '#d18b61'),
    }
    defs = ''.join(
        f'<linearGradient id="{key}" x2="1" y2="1">'
        f'<stop stop-color="{start}"/><stop offset="1" stop-color="{end}"/></linearGradient>'
        for key, (start, end) in gradients.items())
    items = [f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" lang="{lang}">
  <title>{escape(title)}</title>
  <desc>{escape(EN_DESC if en else ZH_DESC)}</desc>
  <style>
    :root {{color-scheme:only {theme};user-select:none;cursor:grab}}
    :root:active {{cursor:grabbing}}
    text {{font-family:Inter,Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif}}
    a {{cursor:pointer;transition:color .2s;fill:currentColor}}
    a:hover,a:focus-visible {{color:{gold}}}
    a:hover rect:not(.project),a:focus-visible rect:not(.project) {{fill:currentColor;fill-opacity:.09}}
    a:is(:hover,:focus-visible) .project {{stroke-opacity:1;stroke-width:2.5;fill-opacity:1}}
    .date,.month {{font-family:ui-monospace,Consolas,monospace;letter-spacing:.4px}}
    .date {{fill:{muted};font-size:19px}}
    .month {{font-size:22px;font-weight:600}}
    .beacon {{animation:twinkle 3.6s ease-in-out infinite alternate}}
    .foam {{animation:drift 3s ease-in-out infinite alternate}}
    @keyframes twinkle {{from{{opacity:.32}}to{{opacity:1}}}}
    @keyframes drift {{from{{transform:translateX(-3px)}}to{{transform:translateX(6px)}}}}
  </style>
  <defs>{defs}
    <linearGradient id="track" gradientUnits="userSpaceOnUse" x1="{TRACK_START}" x2="{track_end}">
      <stop stop-color="{blue}"/><stop offset="1" stop-color="{violet}"/>
    </linearGradient>
    <radialGradient id="dawn"><stop stop-color="{blue}" stop-opacity=".37"/><stop offset="1" stop-color="{blue}" stop-opacity="0"/></radialGradient>
  </defs>
  {sky(light, width, height, profile)}
  <g text-anchor="middle" color="{blue}" fill="{text}">
    <g text-anchor="start" font-weight="700" font-size="20" letter-spacing="2">
      <text x="34" y="42" fill="{blue}">{'EDUCATION' if en else '学习经历'}</text>
      <text x="34" y="312" fill="{gold}">{'AWARDS' if en else '竞赛获奖'}</text>
    </g>
    <path d="M{TRACK_START} 246H{track_end}" stroke="url(#track)" stroke-width="2.5" opacity=".42"/>''']
    for i, (_, _, x, zh, english, dates, url) in enumerate(SCHOOLS):
        items.append(school(x, [(0, english if en else [zh], url, (212, 183, 174)[i] if en else len(zh)*23 + 34)], dates, i, en))
    university = 'Shanghai Jiao Tong University' if en else '上海交通大学'
    college = 'Zhiyuan College' if en else '致远学院'
    names = [
        (-100 if en else -75, [university], 'https://www.sjtu.edu.cn/', 313 if en else 175),
        (155 if en else 97, [college], 'https://zhiyuan.sjtu.edu.cn/', 195 if en else 130),
    ]
    items.append(school(1362, names, '2025.09 — present' if en else '2025.09 — 至今', 3, en))
    stops = [row[:2] for row in SCHOOLS] + [(1058, track_end)]
    path = ' '.join(f'M{start} 246H{end}' for start, end in stops)
    items.append(f'''<path d="{path}" stroke="url(#track)" stroke-linecap="round" stroke-width="5"/>
    <g fill="{text}">
      <animateMotion path="M{TRACK_START} 246H{track_end}" dur="{TRAVEL_TIME}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.04;.96;1" dur="{TRAVEL_TIME}s" repeatCount="indefinite"/>
      <circle r="12" opacity=".16"/><circle r="4"/>
    </g>
    <g color="{gold}">''')
    for x, date, ranks, zh, english in AWARDS:
        items.append(award(x, date, english if en else zh, ranks, en, track_end))
    items.append('    </g>')
    accent = '#046856' if light else '#88ebd1'
    items.append(development(en, accent, text, profile))
    items.append('  </g>\n</svg>\n')
    return '\n'.join(items)


if __name__ == '__main__':
    for language in ('zh', 'en'):
        for mode in ('dark', 'light'):
            suffix = '-en' if language == 'en' else ''
            (OUT / f'timeline-medals-subtle{suffix}-{mode}.svg').write_text(render(language, mode), encoding='utf-8')
