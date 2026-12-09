"""Generate project and resource illustrations in the site's 600×360 visual frame."""

from html import escape
from pathlib import Path


OUT = Path(__file__).resolve().parents[1] / "assets" / "projects"
THEMES = {
    "dark": {
        "bg1": "#0c1425", "bg2": "#20213b", "panel": "#152238",
        "sub": "#1b2c45", "soft": "#213550", "stroke": "#4b607c",
        "text": "#eff5ff", "muted": "#9caec8", "grid": "#ffffff",
        "shadow": ".36", "glow": ".17",
    },
    "light": {
        "bg1": "#eaf5f6", "bg2": "#eae9f8", "panel": "#ffffff",
        "sub": "#f2f7fb", "soft": "#e6f1f5", "stroke": "#b7ccd9",
        "text": "#1e344d", "muted": "#60798f", "grid": "#2e627c",
        "shadow": ".10", "glow": ".12",
    },
}
ACCENTS = {
    "rail": (("#59d4e7", "#a78bfa"), ("#147e96", "#7555b9")),
    "cp-tester": (("#a78bfa", "#5de4c7"), ("#7555b9", "#167c74")),
    "sunson-oj": (("#f2bc65", "#5de4c7"), ("#a45e19", "#167c74")),
    "evidenceflow": (("#59d4e7", "#a78bfa"), ("#147e96", "#7555b9")),
    "canvas-helper": (("#5de4c7", "#a78bfa"), ("#167c74", "#7555b9")),
    "shizi": (("#5de4c7", "#59d4e7"), ("#167c74", "#147e96")),
    "zhiye": (("#a78bfa", "#5de4c7"), ("#7555b9", "#167c74")),
    "apk-preview": (("#59d4e7", "#5de4c7"), ("#147e96", "#167c74")),
    "extensions-cover": (("#a78bfa", "#5de4c7"), ("#7555b9", "#167c74")),
    "software-cover": (("#59d4e7", "#a78bfa"), ("#147e96", "#7555b9")),
    "codex": (("#5de4c7", "#a78bfa"), ("#167c74", "#7555b9")),
    "snap-solve": (("#5de4c7", "#a78bfa"), ("#167c74", "#7555b9")),
    "redoc": (("#5de4c7", "#a78bfa"), ("#167c74", "#7555b9")),
    "qqspeed": (("#5de4c7", "#59d4e7"), ("#167c74", "#147e96")),
    "markdown": (("#a78bfa", "#59d4e7"), ("#7555b9", "#147e96")),
    "shit-code": (("#f2bc65", "#a78bfa"), ("#a45e19", "#7555b9")),
    "3820": (("#5de4c7", "#59d4e7"), ("#167c74", "#147e96")),
    "ta": (("#a78bfa", "#5de4c7"), ("#7555b9", "#167c74")),
    "salary": (("#5de4c7", "#f2bc65"), ("#167c74", "#a45e19")),
    "guides": (("#f2bc65", "#5de4c7"), ("#a45e19", "#167c74")),
    "documents": (("#a78bfa", "#59d4e7"), ("#7555b9", "#147e96")),
    "hello-codex": (("#59d4e7", "#a78bfa"), ("#147e96", "#7555b9")),
}


def rect(x, y, w, h, fill, rx=8, stroke=None, opacity=None):
    extra = f' stroke="{stroke}"' if stroke else ""
    extra += f' opacity="{opacity}"' if opacity else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{extra}/>'


def line(x1, y1, x2, y2, color, width=2, opacity=None, dash=None):
    extra = f' opacity="{opacity}"' if opacity else ""
    extra += f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="M{x1} {y1}L{x2} {y2}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round"{extra}/>'


def text(x, y, value, color, size=12, weight=500, anchor=None, spacing=None):
    extra = f' text-anchor="{anchor}"' if anchor else ""
    extra += f' letter-spacing="{spacing}"' if spacing else ""
    return f'<text x="{x}" y="{y}" fill="{color}" font-family="monospace" font-size="{size}" font-weight="{weight}"{extra}>{escape(value)}</text>'


def bars(x, y, widths, color, gap=16, height=6):
    return "\n".join(rect(x, y + i * gap, w, height, color, rx=3) for i, w in enumerate(widths))


def highlight(x, y, w, h, color, delay=0, radius=7):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="none" '
            f'stroke="{color}" stroke-width="1.8" opacity="0">'
            f'<animate attributeName="opacity" values="0;.86;.36;0" begin="{delay}s" dur="5.8s" '
            'keyTimes="0;.14;.32;1" repeatCount="indefinite"/></rect>')


def signal(x, y, color, delay=0):
    return (f'<circle cx="{x}" cy="{y}" r="4" fill="none" stroke="{color}" stroke-width="1.6" opacity="0">'
            f'<animate attributeName="r" values="4;13" begin="{delay}s" dur="3.2s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.12;.58;1" begin="{delay}s" '
            'dur="3.2s" repeatCount="indefinite"/></circle>')


def traveler(path, color, seconds=5, start=-1):
    return (f'<g><path d="M-21 0h14" stroke="{color}" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>'
            f'<rect x="-8" y="-3" width="16" height="6" rx="3" fill="{color}" opacity=".3"/>'
            f'<circle cx="-13" r="1.3" fill="{color}" opacity=".6"/>'
            f'<circle r="2.6" fill="{color}"/><animateMotion path="{path}" rotate="auto" '
            f'begin="{start}s" dur="{seconds}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.92;1" '
            f'begin="{start}s" dur="{seconds}s" repeatCount="indefinite"/></g>')


def trace(path, color, seconds=4.6, start=0):
    return (f'<path d="{path}" pathLength="100" fill="none" stroke="{color}" stroke-width="2" '
            'stroke-dasharray="18 94" stroke-linecap="round" opacity="0">'
            f'<animate attributeName="stroke-dashoffset" values="18;-94" begin="{start}s" dur="{seconds}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.15;.83;1" begin="{start}s" '
            f'dur="{seconds}s" repeatCount="indefinite"/></path>')


def meter(x, y, width, color, delay=0):
    return (f'<rect x="{x}" y="{y}" width="{width}" height="2" rx="1" fill="{color}" opacity="0">'
            f'<animate attributeName="width" values="1;{width};{width}" keyTimes="0;.55;1" '
            f'begin="{delay}s" dur="4.4s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;.86;.65;0" keyTimes="0;.15;.65;1" '
            f'begin="{delay}s" dur="4.4s" repeatCount="indefinite"/></rect>')


def scan(x, y, width, travel, color):
    return (f'<path d="M{x} {y}h{width}" stroke="{color}" stroke-width="2" opacity="0">'
            f'<animateTransform attributeName="transform" type="translate" values="0 0;0 {travel};0 {travel}" '
            'keyTimes="0;.8;1" dur="4s" repeatCount="indefinite"/>'
            '<animate attributeName="opacity" values="0;.8;.8;0;0" keyTimes="0;.12;.68;.8;1" '
            'dur="4s" repeatCount="indefinite"/></path>')


def scene_rail(p, a, b):
    direct = "M103 176H219Q230 176 239 186L278 225Q287 234 299 234H387"
    via = "M103 176H162Q172 176 181 166L200 147Q210 137 223 137H280Q294 137 304 149L366 222Q376 234 387 234"
    parts = [
        text(73, 120, "12306 / ROUTE SEARCH", p["muted"], 10, 700, spacing=1),
        rect(73, 132, 331, 133, p["sub"], stroke=p["stroke"]),
        rect(419, 132, 108, 133, p["sub"], stroke=p["stroke"]),
        text(433, 153, "RESULTS", p["muted"], 10, 800),
        line(433, 164, 514, 164, p["stroke"], 1),
        text(433, 189, "DIRECT", a, 10, 800),
        text(433, 224, "TRANSFER", b, 10, 800),
        text(433, 244, "UP TO 3", p["muted"], 9, 700),
        text(102, 201, "ORIGIN", p["muted"], 9, 700, anchor="middle"),
        text(248, 159, "VIA", p["muted"], 9, 700, anchor="middle"),
        text(381, 254, "ARRIVAL", p["muted"], 9, 700, anchor="middle"),
        text(73, 293, "DEPARTURE GROUPS  /  ORDERED STOPS  /  TRAVEL DATE", p["muted"], 10, 700),
    ]
    for route, color in ((via, b), (direct, a)):
        parts += [f'<path d="{route}" fill="none" stroke="{color}" stroke-width="10" opacity=".12"/>',
                  f'<path d="{route}" fill="none" stroke="{color}" stroke-width="2.5" stroke-linejoin="round"/>',
                  traveler(route, color, 6.2 if color == a else 8.4)]
    for x, y, color in ((103, 176, a), (245, 137, b), (330, 179, b), (387, 234, a)):
        parts += [f'<circle cx="{x}" cy="{y}" r="4.4" fill="{p["panel"]}" stroke="{color}" stroke-width="2"/>',
                  signal(x, y, color, (x % 4) / 2)]
    parts.extend([
        trace(direct, a, 6.2, -2),
        trace(via, b, 8.4, -3),
        highlight(428, 173, 88, 26, a, 1.4),
        highlight(428, 208, 88, 44, b, 2.5),
    ])
    return "\n".join(parts)


def scene_cp(p, a, b):
    parts = [
        text(73, 120, "LOCAL JUDGE / C++", p["muted"], 10, 700, spacing=1),
        rect(73, 136, 269, 133, p["sub"], stroke=p["stroke"]),
        rect(362, 136, 165, 133, p["sub"], stroke=p["stroke"]),
        text(87, 157, "main.cpp", p["muted"], 10, 700),
        text(378, 157, "SAMPLE TESTS", p["muted"], 10, 700),
        line(103, 166, 103, 251, p["stroke"], 1, ".65"),
    ]
    for i, code in enumerate(("int main() {", "  int a, b;", "  cin >> a >> b;", "  cout << a + b;", "}"), 1):
        y = 172 + i * 16
        parts += [text(87, y, str(i), p["muted"], 9),
                  text(116, y, code, a if i in (1, 4) else p["text"], 11, 600)]
    for i in range(3):
        y = 169 + i * 29
        parts += [rect(377, y, 134, 22, p["soft"], rx=5),
                  text(388, y + 15, f"CASE 0{i + 1}", p["text"], 10, 700),
                  text(500, y + 15, "PASS", b, 10, 800, anchor="end"),
                  highlight(377, y, 134, 22, b, .65 + i * .48, 5)]
    parts += [scan(109, 171, 214, 78, a),
              text(73, 293, "BUILD → RUN → COMPARE OUTPUT", p["muted"], 10, 700, spacing=1),
              text(525, 293, "3 / 3", b, 11, 800, anchor="end")]
    parts.extend([
        meter(87, 160, 236, a),
        meter(378, 256, 132, b, 1.3),
        signal(516, 289, b, 2),
    ])
    return "\n".join(parts)


def scene_codex(p, a, b):
    parts = [
        text(73, 120, "TWO WINDOWS / LIVE", p["muted"], 10, 700, spacing=1),
        '<circle cx="164" cy="201" r="64" fill="none" stroke="' + p["soft"] + '" stroke-width="15"/>',
        '<circle cx="164" cy="201" r="64" fill="none" stroke="' + a + '" stroke-width="15" stroke-dasharray="290 402" transform="rotate(-90 164 201)"/>',
        '<circle cx="164" cy="201" r="43" fill="none" stroke="' + p["soft"] + '" stroke-width="11"/>',
        '<circle cx="164" cy="201" r="43" fill="none" stroke="' + b + '" stroke-width="11" stroke-dasharray="146 270" transform="rotate(-90 164 201)"/>',
        text(164, 199, "5h", p["text"], 26, 800, anchor="middle"),
        text(164, 218, "7d", p["muted"], 11, 700, anchor="middle"),
    ]
    for y, title, amount, color, width in [(130, "FIVE HOURS", "72% LEFT", a, 158), (204, "SEVEN DAYS", "54% LEFT", b, 118)]:
        parts += [rect(285, y, 245, 64, p["sub"], stroke=p["stroke"]),
                  text(303, y + 21, title, p["muted"], 10, 700, spacing=1),
                  text(512, y + 21, amount, color, 11, 700, anchor="end"),
                  rect(303, y + 36, 209, 8, p["soft"], rx=4),
                  rect(303, y + 36, width, 8, color, rx=4)]
    parts.append(text(74, 293, "STATUS BAR  /  EXPLORER", p["muted"], 10, 700, spacing=1))
    for x, y, color, delay in [(164, 137, a, 0), (164, 158, b, 1.1)]:
        parts.append(signal(x, y, color, delay))
    parts.extend([highlight(285, 130, 245, 64, a, .4), highlight(285, 204, 245, 64, b, 2.1)])
    return "\n".join(parts)


def scene_markdown(p, a, b):
    parts = [
        text(73, 120, "EDIT", p["muted"], 10, 700, spacing=1),
        text(319, 120, "PREVIEW", p["muted"], 10, 700, spacing=1),
        line(299, 112, 299, 283, p["stroke"], 1, ".65"),
        rect(75, 137, 202, 137, p["sub"], stroke=p["stroke"]),
        text(93, 162, "# Project notes", a, 13, 800),
        text(93, 188, "- write", p["muted"], 12),
        text(93, 210, "- preview", p["muted"], 12),
        text(93, 232, "- export PDF", p["muted"], 12),
        rect(318, 137, 207, 137, p["sub"], stroke=p["stroke"]),
        text(335, 167, "Project notes", p["text"], 16, 800),
        line(335, 177, 501, 177, p["stroke"], 1),
    ]
    for i, label in enumerate(("write", "preview", "export PDF")):
        y = 202 + i * 21
        parts += [rect(336, y - 8, 7, 7, b, rx=2), text(352, y, label, p["muted"], 11)]
    parts += [rect(432, 279, 93, 22, a, rx=11, opacity=".15"),
              text(478, 294, "PDF READY", a, 10, 700, anchor="middle"),
              traveler("M277 207H318", b, 3.8),
              highlight(91, 218, 156, 21, a, .2),
              highlight(432, 279, 93, 22, a, 1.7, 11)]
    parts.extend([
        meter(337, 174, 162, b, .9),
        signal(419, 290, a, 2),
        traveler("M277 233H296V267H424", a, 4.8, -2),
    ])
    return "\n".join(parts)


def scene_shit_code(p, a, b):
    parts = [
        text(74, 123, "STYLE SCORE / 0–9", p["muted"], 10, 700, spacing=1),
        '<circle cx="167" cy="201" r="67" fill="none" stroke="' + p["soft"] + '" stroke-width="15"/>',
        '<circle cx="167" cy="201" r="67" fill="none" stroke="' + a + '" stroke-width="15" stroke-dasharray="150 421" transform="rotate(-90 167 201)"/>',
        text(167, 208, "3.2", p["text"], 42, 800, anchor="middle"),
        text(167, 231, "TRACEABLE", p["muted"], 10, 700, anchor="middle", spacing=1),
        text(285, 123, "ISSUES / REVIEW", p["muted"], 10, 700, spacing=1),
    ]
    for y, label, color, width in [(135, "COMPLEXITY", a, 100), (182, "REPETITION", b, 74), (229, "STYLE", a, 135)]:
        parts += [rect(285, y, 242, 38, p["sub"], stroke=p["stroke"]),
                  rect(297, y + 12, 12, 12, color, rx=4, opacity=".7"),
                  text(321, y + 24, label, p["text"], 10, 700),
                  rect(446, y + 16, 70, 6, p["soft"], rx=3),
                  rect(446, y + 16, min(width * .45, 64), 6, color, rx=3),
                  highlight(285, y, 242, 38, color, (y - 135) / 38)]
    parts += [text(74, 292, "WORKSPACE  ·  FILE  ·  GIT", p["muted"], 10, 700, spacing=1),
              text(524, 292, "AI / OPTIONAL", b, 10, 700, anchor="end")]
    parts.append(signal(167, 134, a))
    parts.extend([
        trace("M167 134A67 67 0 1 1 166.9 134", a, 5.8, -.7),
        meter(446, 150, 52, a),
        meter(446, 197, 44, b, .7),
        meter(446, 244, 59, a, 1.3),
    ])
    return "\n".join(parts)


def scene_3820(p, a, b):
    parts = [
        text(76, 121, "FUZHOU / 1992—2010", p["muted"], 10, 700, spacing=1),
        rect(75, 137, 278, 137, p["sub"], stroke=p["stroke"]),
        line(98, 239, 326, 239, p["stroke"], 2),
        text(98, 260, "1992", p["muted"], 10, 700),
        text(326, 260, "2010", p["muted"], 10, 700, anchor="end"),
    ]
    for x, h, color in [(106, 42, a), (149, 64, b), (192, 86, a), (235, 76, b), (278, 103, a)]:
        parts += [rect(x, 238 - h, 24, h, color, rx=5, opacity=".7")]
    parts += [rect(370, 137, 156, 137, p["sub"], stroke=p["stroke"]),
              text(388, 162, "SOURCED Q&A", a, 11, 800),
              bars(388, 180, [113, 91, 119, 68], p["stroke"], gap=18),
              rect(388, 250, 76, 15, b, rx=7, opacity=".18"),
              text(426, 261, "MAP / DATA", b, 8, 700, anchor="middle"),
              text(75, 294, "STRATEGY  /  INDICATORS  /  SOURCES", p["muted"], 10, 700, spacing=1)]
    parts.extend([
        trace("M118 196L161 174L204 152L247 162L290 135", b, 4.8),
        signal(290, 135, a, 1.9),
        highlight(385, 247, 82, 21, b, 2.3),
        scan(388, 180, 113, 58, b),
        highlight(106, 134, 197, 107, a, .8),
    ])
    return "\n".join(parts)


def scene_ta(p, a, b):
    parts = [text(75, 122, "TEXTBOOK LIBRARY", p["muted"], 10, 700, spacing=1)]
    for x, color, code in [(75, a, "01"), (129, b, "02"), (183, a, "03")]:
        parts += [rect(x, 145, 45, 116, p["sub"], rx=7, stroke=p["stroke"]),
                  rect(x + 4, 149, 4, 108, color, rx=2),
                  text(x + 22, 189, code, color, 14, 800, anchor="middle"),
                  line(x + 15, 211, x + 33, 211, p["stroke"], 2)]
    parts += [text(75, 289, "113 BOOKS / SEARCH", p["muted"], 10, 700, spacing=1),
              rect(269, 125, 256, 151, p["sub"], stroke=p["stroke"]),
              text(286, 149, "QUESTION → ANSWER", b, 10, 800),
              bars(286, 166, [198, 174, 188], p["stroke"], gap=18),
              rect(286, 226, 92, 23, a, rx=11, opacity=".18"),
              text(332, 242, "BOOK / P.42", a, 9, 700, anchor="middle"),
              rect(389, 226, 116, 23, b, rx=11, opacity=".16"),
              text(447, 242, "PDF / P.45", b, 9, 700, anchor="middle")]
    parts.extend([
        highlight(75, 145, 45, 116, a, -.4),
        highlight(129, 145, 45, 116, b, .4),
        highlight(183, 145, 45, 116, a, 1.2),
        meter(286, 215, 198, b, 1.7),
        highlight(286, 226, 92, 23, a, .7, 11),
        highlight(389, 226, 116, 23, b, 2, 11),
    ])
    return "\n".join(parts)


def scene_salary(p, a, b):
    parts = [
        text(74, 121, "ATTENDANCE / VALIDATION", p["muted"], 10, 700, spacing=1),
        rect(74, 137, 287, 139, p["sub"], stroke=p["stroke"]),
        text(90, 159, "CLASS", p["muted"], 10, 700),
        text(237, 159, "SESSIONS", p["muted"], 10, 700, anchor="end"),
        text(340, 159, "OK", a, 10, 700, anchor="end"),
    ]
    for y, label, sessions in [(186, "A-01", "16"), (214, "A-02", "18"), (242, "A-03", "17")]:
        parts += [line(90, y - 16, 344, y - 16, p["stroke"], 1, ".55"),
                  text(90, y, label, p["text"], 11, 700),
                  text(237, y, sessions, p["muted"], 11, 700, anchor="end"),
                  text(340, y, "✓", a, 14, 800, anchor="end"),
                  highlight(84, y - 15, 266, 24, a, (y - 186) / 30)]
    parts += [rect(379, 137, 147, 139, p["sub"], stroke=p["stroke"]),
              text(395, 161, "PAYROLL", p["muted"], 10, 700),
              text(395, 212, "Σ 51", a, 29, 800),
              text(395, 236, "SESSIONS", p["muted"], 10, 700),
              rect(395, 247, 115, 17, b, rx=8, opacity=".18"),
              text(452, 259, "EXPORT XLSX", b, 9, 700, anchor="middle"),
              text(75, 294, "IMPORT  →  CHECK  →  EXPORT", p["muted"], 10, 700, spacing=1)]
    parts.extend([
        trace("M349 243H370Q380 243 387 238L397 224", b, 4.7, -2),
        meter(396, 225, 103, a, 1.6),
        signal(335, 236, a, .9),
        highlight(395, 247, 115, 17, b, 2.4),
    ])
    return "\n".join(parts)


def scene_guides(p, a, b):
    parts = [text(74, 120, "START HERE / TOOLKIT", p["muted"], 10, 700, spacing=1)]
    for x, label, name, color in [(70, "01 / WRITE", "Markdown", a),
                                  (226, "02 / VERSION", "Git", b),
                                  (382, "03 / BUILD", "WSL", a)]:
        parts += [rect(x, 135, 148, 141, p["sub"], stroke=p["stroke"]),
                  rect(x + 1, 135, 146, 3, color, rx=1),
                  text(x + 12, 159, label, p["muted"], 9, 700),
                  text(x + 12, 257, name, p["text"], 13, 800)]
    parts += [text(144, 226, "#", a, 55, 800, anchor="middle"),
              rect(246, 173, 106, 60, p["soft"], rx=9),
              '<path d="M276 185v31c0 7 6 11 13 11h28M276 201c0 7 6 11 13 11h28" fill="none" stroke="' + b + '" stroke-width="3" stroke-linecap="round"/>',
              '<circle cx="276" cy="185" r="5" fill="' + p["sub"] + '" stroke="' + b + '" stroke-width="3"/>',
              '<circle cx="317" cy="212" r="5" fill="' + p["sub"] + '" stroke="' + b + '" stroke-width="3"/>',
              '<circle cx="317" cy="227" r="5" fill="' + p["sub"] + '" stroke="' + b + '" stroke-width="3"/>',
              rect(402, 173, 106, 60, p["soft"], rx=9),
              text(455, 214, ">_", b, 30, 800, anchor="middle"),
              text(74, 295, "READ  /  PRACTICE  /  REFERENCE", p["muted"], 10, 700, spacing=1)]
    parts.extend([
        signal(144, 207, a, .4),
        signal(317, 227, b, 1.3),
        meter(428, 225, 54, b, 2.6),
        traveler("M276 185V216Q276 227 289 227H317", b, 3.9),
        highlight(70, 135, 148, 141, a, 0),
        highlight(226, 135, 148, 141, b, 1.3),
        highlight(382, 135, 148, 141, a, 2.6),
    ])
    return "\n".join(parts)


def scene_documents(p, a, b):
    parts = [
        text(75, 121, "OPEN ARCHIVE / MATERIALS", p["muted"], 10, 700, spacing=1),
        rect(74, 137, 208, 139, p["sub"], stroke=p["stroke"]),
    ]
    for y, label, color in [(163, "PRESENTATIONS", a), (200, "POSTERS", b),
                            (237, "RESEARCH NOTES", a)]:
        parts += [rect(89, y - 16, 178, 31, p["soft"], rx=7),
                  rect(99, y - 8, 9, 14, color, rx=2),
                  text(120, y + 3, label, p["text"], 10, 700)]
    parts += [rect(299, 127, 226, 156, p["sub"], stroke=p["stroke"]),
              rect(319, 144, 186, 121, p["panel"], rx=8, stroke=p["stroke"]),
              rect(335, 161, 55, 6, a, rx=3),
              text(335, 189, "REFERENCE FILE", p["text"], 14, 800),
              text(335, 211, "A  /  Slides & figures", p["muted"], 10, 600),
              text(335, 231, "B  /  Source notes", p["muted"], 10, 600),
              rect(421, 246, 68, 15, b, rx=7, opacity=".17"),
              text(455, 257, "PDF / DOC", b, 8, 700, anchor="middle"),
              text(75, 296, "SLIDES  /  POSTERS  /  NOTES", p["muted"], 10, 700, spacing=1)]
    parts.extend([
        trace("M269 199H292L317 169", b, 4.9, -1.2),
        meter(335, 239, 149, a, 1.6),
        highlight(421, 246, 68, 15, b, 2.3),
        highlight(89, 147, 178, 31, a, 0),
        highlight(89, 184, 178, 31, b, 1.2),
        highlight(89, 221, 178, 31, a, 2.4),
        scan(326, 153, 172, 84, b),
    ])
    return "\n".join(parts)


def scene_hello_codex(p, a, b):
    parts = [
        text(75, 121, "QUOTA / FIVE-HOUR WINDOW", p["muted"], 10, 700, spacing=1),
        rect(75, 136, 286, 138, p["sub"], stroke=p["stroke"]),
        text(93, 161, "CODEX STATUS", p["muted"], 10, 700),
        text(93, 207, "5h", p["text"], 38, 800),
        text(159, 207, "WINDOW", a, 14, 800),
        rect(93, 223, 250, 9, p["soft"], rx=4),
        rect(93, 223, 157, 9, a, rx=4),
        text(93, 258, "RESET / SCHEDULED", p["muted"], 10, 700),
        rect(378, 136, 148, 138, p["sub"], stroke=p["stroke"]),
        text(395, 160, "TODAY", p["muted"], 10, 700),
        rect(395, 178, 114, 14, p["soft"], rx=7),
        rect(395, 178, 68, 14, b, rx=7, opacity=".7"),
        rect(474, 178, 35, 14, a, rx=7, opacity=".8"),
        text(395, 212, "ACTIVE HOURS", p["muted"], 9, 700),
        rect(395, 226, 114, 29, a, rx=8, opacity=".18"),
        text(452, 245, "SEND NOW", a, 11, 800, anchor="middle"),
        text(75, 295, "AUTO MONITOR  /  TRAY  /  MANUAL", p["muted"], 10, 700, spacing=1),
    ]
    parts.extend([
        meter(93, 230, 149, a, .3),
        signal(506, 185, b, 2.1),
        trace("M362 212H375L392 190", a, 4.4),
        traveler("M395 185H508", a, 5.6),
        highlight(395, 226, 114, 29, a, 1.5),
    ])
    return "\n".join(parts)


def scene_qqspeed(p, a, b):
    parts = [
        text(72, 122, "TRACK LIBRARY / GARAGE", p["muted"], 10, 700, spacing=1),
        rect(70, 140, 235, 125, p["sub"], stroke=p["stroke"]),
        '<path d="M93 229C130 183 177 181 210 205S258 228 284 166" fill="none" stroke="' + p["soft"] + '" stroke-width="20" stroke-linecap="round"/>',
        '<path d="M93 229C130 183 177 181 210 205S258 228 284 166" fill="none" stroke="' + a + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="11 9"/>',
        '<circle cx="93" cy="229" r="6" fill="' + a + '"/><circle cx="284" cy="166" r="6" fill="' + b + '"/>',
        rect(326, 140, 204, 54, p["sub"], stroke=p["stroke"]),
        text(344, 162, "EVENT SCOREBOARD", p["muted"], 9, 700, spacing=1),
        text(344, 181, "01  /  128", a, 16, 800),
        rect(326, 207, 204, 58, p["sub"], stroke=p["stroke"]),
        text(344, 228, "RACE ARCHIVE", p["muted"], 9, 700, spacing=1),
        rect(344, 239, 145, 7, p["soft"], rx=3),
        rect(344, 239, 91, 7, b, rx=3),
        text(72, 292, "TRACKS  /  CARS  /  EVENTS", p["muted"], 10, 700, spacing=1),
    ]
    parts.extend([
        trace("M93 229C130 183 177 181 210 205S258 228 284 166", a, 3.8, -.3),
        meter(344, 245, 91, b, 1.1),
        signal(284, 166, a, 1.2),
        text(89, 161, "TRACK MAP", p["muted"], 9, 700),
        text(108, 250, "START", p["muted"], 8, 700),
        traveler("M93 229C130 183 177 181 210 205S258 228 284 166", b, 3.8),
        highlight(326, 140, 204, 54, b, 1.2),
    ])
    return "\n".join(parts)


def scene_snap_solve(p, a, b):
    return "\n".join([
        text(72, 121, "CAPTURE / TRANSCRIBE / SOLVE", p["muted"], 10, 700, spacing=1),
        rect(72, 138, 204, 129, p["sub"], stroke=p["stroke"]),
        text(91, 160, "SCREEN SELECTION", p["muted"], 9, 700),
        '<path d="M100 184v-9h15 M248 184v-9h-15 M100 224v9h15 M248 224v9h-15" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round"/>',
        text(174, 212, "x² + 2x + 1 = 0", p["text"], 14, 700, anchor="middle"),
        text(296, 211, "→", a, 23, 800, anchor="middle"),
        rect(317, 138, 211, 129, p["sub"], stroke=p["stroke"]),
        text(336, 160, "MARKDOWN / ANSWER", p["muted"], 9, 700),
        text(336, 187, "## Solution", b, 11, 700),
        text(336, 207, "(x + 1)² = 0", p["text"], 11),
        text(336, 225, "x = −1", p["text"], 11),
        rect(336, 242, 74, 13, a, rx=6, opacity=".2"),
        text(373, 252, "COPY", a, 9, 700, anchor="middle"),
        text(72, 294, "SCREENSHOT  /  MARKDOWN  /  AI", p["muted"], 10, 700, spacing=1),
        scan(100, 177, 148, 55, a),
        highlight(336, 242, 74, 13, b, 2.2),
        traveler("M276 223H315", b, 4, -1.6),
        meter(337, 230, 94, b, 1.35),
        highlight(320, 141, 205, 123, a, 1.5),
    ])


def scene_redoc(p, a, b):
    return "\n".join([
        text(72, 121, "MATERIALS / SOURCE-LINKED NOTES", p["muted"], 10, 700, spacing=1),
        rect(72, 137, 199, 138, p["sub"], stroke=p["stroke"]),
        text(91, 160, "COURSE MATERIAL", p["muted"], 9, 700),
        rect(92, 174, 160, 69, p["panel"], stroke=p["stroke"]),
        bars(105, 188, [126, 111, 90], p["stroke"], gap=16, height=5),
        rect(104, 205, 80, 8, a, rx=3, opacity=".45"),
        text(294, 214, "→", a, 24, 800, anchor="middle"),
        rect(316, 137, 212, 138, p["sub"], stroke=p["stroke"]),
        text(334, 160, "NOTES / SOURCE", p["muted"], 9, 700),
        rect(334, 177, 150, 7, b, rx=3),
        text(334, 205, "Selection → Note", p["text"], 11, 700),
        text(334, 226, "Linked to the original", p["muted"], 10),
        text(334, 255, "↗ PAGE 03", a, 10, 700),
        text(72, 296, "READ  /  EXCERPT  /  EXPORT", p["muted"], 10, 700, spacing=1),
        highlight(102, 199, 84, 17, a, .2),
        highlight(326, 238, 91, 25, b, 1.3),
        traveler("M267 202H311", a, 4.8),
        trace("M267 212H288L306 253H332", b, 5.1, -1),
        meter(334, 183, 150, a, 1.2),
        signal(333, 251, b, 2.6),
    ])


def scene_extensions_cover(p, a, b):
    return "\n".join([
        rect(73, 119, 216, 161, p["sub"], stroke=p["stroke"]),
        text(92, 147, "EDITOR / EXTENSIONS", p["muted"], 10, 700),
        text(95, 196, "{  }", a, 38, 800),
        text(94, 225, "main.cpp", p["text"], 10, 700),
        text(94, 243, "notes.md", p["muted"], 10, 700),
        text(94, 261, "workspace / src", p["muted"], 10),
        rect(311, 119, 216, 72, p["sub"], stroke=p["stroke"]),
        text(331, 145, "TEST / PREVIEW", b, 12, 700),
        text(331, 174, "✓  ✓  ✓", a, 19, 800),
        rect(311, 207, 216, 73, p["sub"], stroke=p["stroke"]),
        text(331, 235, "BUILD YOUR WORKFLOW", p["text"], 11, 700),
        text(331, 258, "Editor checks & export", p["muted"], 10),
        scan(92, 209, 177, 53, a),
        highlight(311, 119, 216, 72, b, 1.2),
        trace("M290 153H309M290 233H309", b, 4.5, -1),
        meter(330, 185, 156, a, 1.1),
        highlight(311, 207, 216, 73, b, 1.9),
    ])


def scene_software_cover(p, a, b):
    return "\n".join([
        rect(74, 119, 290, 162, p["sub"], stroke=p["stroke"]),
        text(93, 145, "DESKTOP / WEB / MOBILE", p["muted"], 10, 700),
        '<path d="M97 240C148 167 172 255 214 199S290 229 342 168" fill="none" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/>',
        '<circle cx="97" cy="240" r="6" fill="' + b + '"/><circle cx="342" cy="168" r="6" fill="' + b + '"/>',
        rect(385, 119, 141, 162, p["sub"], rx=17, stroke=p["stroke"]),
        rect(423, 133, 65, 5, p["stroke"], rx=3),
        rect(403, 154, 104, 46, a, rx=8, opacity=".18"),
        text(455, 184, "APP", a, 18, 800, anchor="middle"),
        bars(404, 218, [102, 80, 91], p["stroke"], gap=15, height=5),
        traveler("M97 240C148 167 172 255 214 199S290 229 342 168", b, 4.6),
        highlight(385, 119, 141, 162, a, 1.1, 17),
        trace("M97 240C148 167 172 255 214 199S290 229 342 168", a, 4.6, -1),
        trace("M344 169H367L388 180", b, 5.1, -2),
        meter(405, 260, 97, b, 1.4),
    ])


def scene_shizi(p, a, b):
    return "\n".join([
        text(73, 122, "IMAGE / TEXT / EXPORT", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 192, 132, p["sub"], stroke=p["stroke"]),
        '<path d="M94 177v-16h16 M246 177v-16h-16 M94 235v16h16 M246 235v16h-16" fill="none" stroke="' + a + '" stroke-width="3"/>',
        text(170, 203, "Aa", a, 30, 800, anchor="middle"),
        bars(122, 220, [96, 80], p["stroke"], gap=12, height=4),
        text(294, 212, "→", b, 24, 800, anchor="middle"),
        rect(319, 140, 207, 132, p["sub"], stroke=p["stroke"]),
        text(337, 166, "EDIT / ORGANIZE", p["text"], 11, 700),
        bars(337, 185, [168, 145, 155], p["stroke"], gap=17, height=5),
        text(337, 254, "MD / DOCX / PDF", b, 11, 700),
        scan(94, 163, 152, 87, a),
        highlight(327, 236, 182, 27, b, 1.7),
        traveler("M263 210H321", b, 4.3, -1.6),
        meter(337, 221, 153, a, 1.3),
        signal(335, 250, b, 1.9),
    ])


def scene_zhiye(p, a, b):
    return "\n".join([
        text(73, 122, "COURSE / SEARCH / SOURCES", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 177, 132, p["sub"], stroke=p["stroke"]),
        text(92, 164, "COURSE FILES", a, 11, 700),
        rect(91, 180, 142, 21, p["soft"], rx=5),
        text(103, 195, "LECTURE / PDF", p["text"], 9, 700),
        rect(91, 212, 142, 21, p["soft"], rx=5),
        text(103, 227, "NOTES / SLIDES", p["text"], 9, 700),
        rect(273, 140, 253, 132, p["sub"], stroke=p["stroke"]),
        text(292, 165, "ASK IN YOUR COURSE", b, 11, 700),
        text(292, 193, "Find passages in course files", p["text"], 10),
        text(292, 214, "Answers include source links", p["muted"], 10),
        text(292, 254, "↗ SOURCE / PAGE 03", a, 10, 700),
        highlight(91, 180, 142, 21, a, 0, 5),
        highlight(284, 236, 148, 28, b, 1.3),
        trace("M249 191H270L281 183", a, 4.4, -1.1),
        meter(292, 224, 194, b, 1.1),
        signal(291, 251, a, 2),
    ])


def scene_apk_preview(p, a, b):
    return "\n".join([
        text(73, 122, "VS CODE / ANDROID RUNTIME", p["muted"], 10, 700, spacing=1),
        rect(74, 139, 246, 140, p["sub"], stroke=p["stroke"]),
        text(93, 165, "app-release.apk", p["text"], 13, 700),
        text(93, 192, "Device  /  Phone or tablet", p["muted"], 10, 600),
        text(93, 211, "Runtime  /  Android", p["muted"], 10, 600),
        rect(93, 228, 130, 28, a, rx=7, opacity=".18"),
        text(158, 247, "LOAD PREVIEW", a, 11, 700, anchor="middle"),
        text(342, 211, "→", b, 22, 800, anchor="middle"),
        rect(372, 117, 112, 174, p["soft"], rx=17, stroke=p["stroke"]),
        rect(381, 137, 94, 128, p["panel"], rx=8),
        rect(409, 125, 38, 4, p["stroke"], rx=2),
        text(428, 176, "APP", a, 20, 800, anchor="middle"),
        bars(393, 195, [70, 60, 65], p["stroke"], gap=15, height=5),
        '<circle cx="428" cy="278" r="4" fill="' + b + '"/>',
        scan(382, 141, 92, 120, a),
        traveler("M319 202H370", b, 4.6),
        highlight(93, 228, 130, 28, a, .9),
        meter(93, 216, 176, a, .6),
        trace("M406 181H448V248H392", b, 4.5),
        signal(428, 278, b, 2.2),
    ])


def scene_canvas_helper(p, a, b):
    parts = [
        text(73, 122, "COURSES / TASKS / TIMETABLE", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 198, 133, p["sub"], stroke=p["stroke"]),
        text(92, 164, "TODAY / TO DO", a, 11, 700),
        rect(92, 180, 12, 12, a, rx=3),
        text(117, 190, "Programming lab", p["text"], 10, 600),
        text(117, 205, "Assignment due", p["muted"], 9),
        rect(92, 222, 12, 12, b, rx=3),
        text(117, 232, "Course reading", p["text"], 10, 600),
        text(117, 247, "Review materials", p["muted"], 9),
        rect(293, 140, 233, 133, p["sub"], stroke=p["stroke"]),
        text(312, 164, "WEEKLY SCHEDULE", b, 11, 700),
    ]
    for x in range(312, 500, 38):
        parts += [line(x, 180, x, 251, p["stroke"], 1, ".5")]
    for y in (181, 205, 229, 253):
        parts += [line(312, y, 506, y, p["stroke"], 1, ".5")]
    parts += [rect(316, 185, 30, 38, a, rx=4, opacity=".5"),
              rect(354, 209, 30, 38, b, rx=4, opacity=".5"),
              rect(430, 185, 30, 61, a, rx=4, opacity=".3"),
              text(73, 296, "CANVAS  /  GRADES  /  AI ASSISTANT", p["muted"], 10, 700, spacing=1)]
    parts.extend([
        trace("M312 184H462V253H506", b, 5.2, -1.2),
        highlight(88, 173, 167, 38, a, .2),
        highlight(88, 215, 167, 38, b, 1.8),
        text(331, 205, "CS", a, 8, 800, anchor="middle"),
        text(369, 231, "LAB", b, 8, 800, anchor="middle"),
        highlight(316, 185, 30, 38, a, .1, 4),
        highlight(354, 209, 30, 38, b, 1.4, 4),
        traveler("M312 200H506", a, 5.2),
    ])
    return "\n".join(parts)


def scene_sunson_oj(p, a, b):
    parts = [
        text(73, 122, "CLASSROOM / PYTHON 3 / JUDGE", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 164, 133, p["sub"], stroke=p["stroke"]),
        text(92, 164, "PROBLEM BANK", a, 11, 700),
        text(92, 191, "001 / Warm-up", p["text"], 10, 700),
        text(92, 214, "002 / Loops", p["muted"], 10),
        text(92, 237, "003 / Arrays", p["muted"], 10),
        highlight(85, 175, 143, 25, a, .1),
        rect(260, 140, 267, 133, p["sub"], stroke=p["stroke"]),
        text(279, 164, "SUBMISSION / RESULT", p["muted"], 10, 700),
        text(279, 193, "print(sum(values))", p["text"], 13, 700),
    ]
    for i, x in enumerate((280, 337, 394, 451)):
        parts += [rect(x, 216, 46, 34, b, rx=7, opacity=".18"),
                  text(x + 23, 238, "AC", b, 12, 800, anchor="middle"),
                  highlight(x, 216, 46, 34, b, 1 + i * .3)]
    parts.append(text(73, 295, "PYTHON SUBMISSION  /  4 TEST CASES", p["muted"], 10, 700, spacing=1))
    parts.extend([
        meter(279, 202, 228, a, .5),
        traveler("M292 259H499", b, 4.8, -1.8),
        signal(502, 155, b, 1.5),
    ])
    return "\n".join(parts)


def scene_evidenceflow(p, a, b):
    parts = [
        text(73, 122, "RECORD / TRANSCRIBE / SUMMARIZE", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 211, 133, p["sub"], stroke=p["stroke"]),
        text(92, 165, "MEETING AUDIO", a, 11, 700),
        rect(305, 140, 222, 133, p["sub"], stroke=p["stroke"]),
        text(323, 165, "AI MINUTES", b, 11, 700),
        text(323, 190, "01 / Transcript", p["text"], 10, 700),
        text(323, 215, "02 / Decisions", p["text"], 10, 700),
        text(323, 240, "03 / Action items", p["text"], 10, 700),
        text(92, 254, "00:24 / LIVE", p["muted"], 10, 700),
    ]
    for n, height in enumerate([12, 24, 43, 27, 56, 36, 19, 47, 29, 15, 34, 22]):
        x = 95 + n * 15
        wave = line(x, 209 - height / 2, x, 209 + height / 2, a if n % 2 else b, 5)
        parts.append(f'<g style="transform-origin:{x}px 209px;animation:wave 1.8s ease-in-out {-n * .16:g}s infinite">{wave}</g>')
    parts.extend([
        trace("M93 241H271L304 180H322", a, 4.8, -1.6),
        meter(324, 222, 172, b, 1.4),
        signal(262, 250, a, 2),
        highlight(315, 224, 201, 24, b, 1.8),
    ])
    return "\n".join(parts)


SCENES = {
    "rail": ("Trajectory railway planner", "Direct and connecting 12306 routes with ordered stops.", "TRAJECTORY / 12306", scene_rail),
    "cp-tester": ("CP Tester local judge", "C++ sample code with three local test results.", "CP TESTER / LOCAL JUDGE", scene_cp),
    "sunson-oj": ("Sunson Online Judge", "Classroom problems, Python submissions, and test-case results.", "SUNSON / SPARK OJ", scene_sunson_oj),
    "evidenceflow": ("EvidenceFlow", "Meeting audio, transcription, and AI minutes.", "EVIDENCEFLOW / MEETINGS", scene_evidenceflow),
    "canvas-helper": ("Canvas Helper for SJTU", "Course tasks, weekly timetable, grades, and AI assistance.", "CANVAS HELPER / SJTU", scene_canvas_helper),
    "shizi": ("Shizi", "Image text recognition, editing, and document export.", "SHIZI / OCR", scene_shizi),
    "zhiye": ("Zhiye Course TA", "Course materials and answers with source links.", "ZHIYE / COURSE TA", scene_zhiye),
    "apk-preview": ("APK Preview", "APK installation and interactive preview in VS Code.", "APK PREVIEW", scene_apk_preview),
    "extensions-cover": ("VS Code extensions", "Editor tools for testing, previewing and improving code.", "EXTENSIONS / TOOLKIT", scene_extensions_cover),
    "software-cover": ("Software projects", "Desktop, web and mobile applications.", "SOFTWARE / APPLICATIONS", scene_software_cover),
    "redoc": ("ReDoc", "Course materials and source-linked notes.", "REDOC / NOTES", scene_redoc),
    "snap-solve": ("Snap Solve", "A screen selection converted into Markdown and an answer.", "SNAP SOLVE", scene_snap_solve),
    "qqspeed": ("QQ Speed Garage", "Tracks, race events, scores and local records.", "QQ SPEED GARAGE", scene_qqspeed),
    "codex": ("Codex Quota Rings", "Quota rings and status cards for five-hour and seven-day windows.", "CODEX QUOTA RINGS", scene_codex),
    "markdown": ("Markdown Preview and Compiler", "A source editor beside rendered Markdown and a PDF export badge.", "MARKDOWN / PDF", scene_markdown),
    "shit-code": ("Shit Code Detector", "A 0–9 code style score beside traceable issue categories.", "SHIT CODE DETECTOR", scene_shit_code),
    "3820": ("3820 strategic analysis", "A strategic timeline with sourced question answering and data.", "3820 / STRATEGY", scene_3820),
    "ta": ("Zhiye TA Agent", "A textbook library beside answers with page references.", "ZHIYE TA AGENT", scene_ta),
    "salary": ("Teacher attendance and payroll", "Validated attendance rows beside a payroll export card.", "ATTENDANCE / PAYROLL", scene_salary),
    "guides": ("Beginner computing guides", "Illustrated cards for Markdown, Git, and WSL beginner guides.", "BEGINNER GUIDES", scene_guides),
    "documents": ("Open materials archive", "Presentation slides, posters, and research notes beside a document preview.", "DOCUMENTS / ARCHIVE", scene_documents),
    "hello-codex": ("Hello Codex quota launcher", "A five-hour quota status card beside daily schedule and manual send controls.", "HELLO! CODEX", scene_hello_codex),
}


def make_svg(name, theme):
    p = THEMES[theme]
    a, b = ACCENTS[name][0 if theme == "dark" else 1]
    title, desc, header, scene = SCENES[name]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" role="img" aria-labelledby="title desc">
  <style>
    :root {{ color-scheme: only {theme}; }}
    @keyframes wave {{ 0%, 100% {{ transform: scaleY(.56); }} 45% {{ transform: scaleY(1); }} }}
  </style>
  <title id="title">{escape(title)}</title>
  <desc id="desc">{escape(desc)}</desc>
  <defs>
    <linearGradient id="bg" x2="1" y2="1"><stop stop-color="{p['bg1']}"/><stop offset="1" stop-color="{p['bg2']}"/></linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="{a}" stop-opacity="{p['glow']}"/><stop offset="1" stop-color="{a}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="{p['grid']}" stroke-opacity=".06"/></pattern>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="13" flood-color="{p['bg1']}" flood-opacity="{p['shadow']}"/></filter>
  </defs>
  <rect width="600" height="360" rx="24" fill="url(#bg)"/>
  <rect width="600" height="360" rx="24" fill="url(#grid)"/>
  <circle cx="494" cy="75" r="196" fill="url(#glow)"/>
  <path d="M25 0H575" stroke="url(#accent)" stroke-width="4" stroke-linecap="round"/>
  <g filter="url(#shadow)">{rect(43, 44, 514, 272, p['panel'], rx=21, stroke=p['stroke'])}</g>
  {line(43, 96, 557, 96, p['stroke'], 1, '.6')}
  {rect(67, 59, 24, 22, p['soft'], rx=6)}
  {text(79, 75, '◈', a, 14, 800, anchor='middle')}
  {text(104, 75, header, p['text'], 12, 800, spacing=1)}
  {line(474, 72, 515, 72, p['stroke'], 1.5, '.85', '3 4')}
  {trace('M474 72H518', b, 4.1, -.9)}
  <circle cx="535" cy="72" r="4" fill="{a}"><animate attributeName="opacity" values=".43;1;.43" dur="2.8s" repeatCount="indefinite"/></circle>
  {trace('M48 102V291Q48 310 67 310H536', a, 7.1, -2)}
  {trace('M551 300V66Q551 50 534 50H475', b, 7.8, -4)}
  {scene(p, a, b)}
</svg>'''


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for project in SCENES:
        for mode in THEMES:
            (OUT / f"{project}-visual-{mode}.svg").write_text(make_svg(project, mode) + "\n")
