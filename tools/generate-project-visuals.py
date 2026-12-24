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
    "canvas-yearly-report": (("#78e6cf", "#f2bc65"), ("#167c74", "#995515")),
    "yanglegeyang": (("#f8bf83", "#baadf9"), ("#97521d", "#674ba6")),
    "yunxi-gaming": (("#5de4c7", "#f2bc65"), ("#167c74", "#9b5618")),
    "desktop-pet": (("#f6a9bc", "#b8a4fc"), ("#a94f71", "#674aa7")),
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


def rect(x, y, w, h, fill, rx=8, stroke=None, opacity=None, motion=""):
    extra = f' stroke="{stroke}"' if stroke else ""
    extra += f' opacity="{opacity}"' if opacity else ""
    shape = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{extra}'
    return f'{shape}>{motion}</rect>' if motion else f'{shape}/>'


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


def animate(attribute, values, times, period, start=0, discrete=False):
    mode = ' calcMode="discrete"' if discrete else ""
    return (f'<animate attributeName="{attribute}" values="{values}" keyTimes="{times}" '
            f'dur="{period}s" begin="{start:g}s" repeatCount="indefinite"{mode}/>')


def move(kind, values, times, period, start=0):
    return (f'<animateTransform attributeName="transform" type="{kind}" values="{values}" '
            f'keyTimes="{times}" dur="{period}s" begin="{start:g}s" repeatCount="indefinite"/>')


def reveal(fragment, key, x, y, w, h, period, start=0):
    clip = rect(x, y, 0, h, "white", rx=0,
                motion=animate('width', f'0;{w};{w};0', '0;.26;.88;1', period, start))
    return f'<clipPath id="{key}">{clip}</clipPath><g clip-path="url(#{key})">{fragment}</g>'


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
    for route, color, period, start, positions, times in (
        (via, b, 9, -2.5, "0;0;.35;.35;.71;.71;1;1", "0;.08;.36;.48;.69;.77;.93;1"),
        (direct, a, 7.2, -.4, "0;0;1;1", "0;.12;.86;1"),
    ):
        parts += [f'<path d="{route}" fill="none" stroke="{color}" stroke-width="10" opacity=".12"/>',
                  f'<path d="{route}" fill="none" stroke="{color}" stroke-width="2.5" stroke-linejoin="round"/>',
                  f'<g><animateMotion path="{route}" keyPoints="{positions}" keyTimes="{times}" '
                  f'calcMode="linear" rotate="auto" dur="{period}s" begin="{start}s" repeatCount="indefinite"/>'
                  f'{animate("opacity", "0;1;1;0", "0;.08;.92;1", period, start)}'
                  f'<path d="M-14 0h7" stroke="{color}" stroke-opacity=".45" stroke-width="2"/>'
                  f'<rect x="-9" y="-4" width="19" height="8" rx="3.5" fill="{color}"/>'
                  f'<path d="M-4 0h2m3 0h3" stroke="{p["panel"]}" stroke-width="2" stroke-linecap="round"/></g>']
    for x, y, color in ((103, 176, a), (245, 137, b), (330, 179, b), (387, 234, a)):
        parts += [f'<circle cx="{x}" cy="{y}" r="4.4" fill="{p["panel"]}" stroke="{color}" stroke-width="2"/>']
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
                  f'<g>{animate("opacity", "1;.95;0;0", "0;.16;.26;1", 6.2, -.9 + i * .38)}'
                  f'{text(500, y + 15, "RUN", p["muted"], 10, 700, anchor="end")}</g>',
                  f'<g>{animate("opacity", "0;0;1;1;0", "0;.2;.29;.92;1", 6.2, -.9 + i * .38)}'
                  f'{move("translate", "3 0;3 0;0 0;0 0", "0;.2;.32;1", 6.2, -.9 + i * .38)}'
                  f'{text(500, y + 15, "PASS ✓", b, 10, 800, anchor="end")}</g>']
    parts += [rect(110, 177, 214, 13, a, rx=3, opacity=".16",
                   motion=animate("y", "177;193;209;225;241;241", "0;.06;.13;.19;.26;1", 6.2, -.9, discrete=True)
                   + animate("opacity", ".18;.18;0;0", "0;.26;.36;1", 6.2, -.9)),
              text(73, 293, "BUILD → RUN → COMPARE OUTPUT", p["muted"], 10, 700, spacing=1),
              text(525, 293, "3 / 3", b, 11, 800, anchor="end")]
    return "\n".join(parts)


def scene_codex(p, a, b):
    parts = [
        text(73, 120, "TWO WINDOWS / LIVE", p["muted"], 10, 700, spacing=1),
        '<circle cx="164" cy="201" r="64" fill="none" stroke="' + p["soft"] + '" stroke-width="15"/>',
        f'<circle cx="164" cy="201" r="64" fill="none" stroke="{a}" stroke-width="15" stroke-linecap="round" stroke-dasharray="290 402" transform="rotate(-90 164 201)">'
        f'{animate("stroke-dasharray", "28 402;290 402;290 402;28 402", "0;.26;.91;1", 7.4, -1)}</circle>',
        '<circle cx="164" cy="201" r="43" fill="none" stroke="' + p["soft"] + '" stroke-width="11"/>',
        f'<circle cx="164" cy="201" r="43" fill="none" stroke="{b}" stroke-width="11" stroke-linecap="round" stroke-dasharray="146 270" transform="rotate(-90 164 201)">'
        f'{animate("stroke-dasharray", "20 270;146 270;146 270;20 270", "0;.26;.91;1", 7.4, -.35)}</circle>',
        text(164, 199, "5h", p["text"], 26, 800, anchor="middle"),
        text(164, 218, "7d", p["muted"], 11, 700, anchor="middle"),
    ]
    for y, title, amount, color, width in [(130, "FIVE HOURS", "72% LEFT", a, 158), (204, "SEVEN DAYS", "54% LEFT", b, 118)]:
        parts += [rect(285, y, 245, 64, p["sub"], stroke=p["stroke"]),
                  text(303, y + 21, title, p["muted"], 10, 700, spacing=1),
                  text(512, y + 21, amount, color, 11, 700, anchor="end"),
                  rect(303, y + 36, 209, 8, p["soft"], rx=4),
                  rect(303, y + 36, width, 8, color, rx=4,
                       motion=animate("width", f"14;{width};{width};14", "0;.26;.91;1", 7.4, -1 if y == 130 else -.35))]
    parts.append(text(74, 293, "STATUS BAR  /  EXPLORER", p["muted"], 10, 700, spacing=1))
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
        reveal(text(93, 232, "- export PDF", a, 12), "edit-line", 92, 219, 100, 17, 6.4, -.65),
        rect(94, 219, 2, 16, a, rx=1, motion=animate("x", "94;182;182;94", "0;.26;.88;1", 6.4, -.65)
             + animate("opacity", ".8;.8;0;0", "0;.26;.44;1", 6.4, -.65)),
        rect(318, 137, 207, 137, p["sub"], stroke=p["stroke"]),
        text(335, 167, "Project notes", p["text"], 16, 800),
        line(335, 177, 501, 177, p["stroke"], 1),
    ]
    for i, label in enumerate(("write", "preview", "export PDF")):
        y = 202 + i * 21
        bullet = rect(336, y - 8, 7, 7, b, rx=2) + text(352, y, label, p["muted"], 11)
        parts.append(bullet if i < 2 else (
            f'<g opacity="0">{move("translate", "0 8;0 0;0 0", "0;.24;1", 6.4, .18)}'
            f'{animate("opacity", "0;1;1;0", "0;.24;.9;1", 6.4, .18)}{bullet}</g>'
        ))
    parts += [f'<g opacity="0">{move("translate", "12 0;0 0;0 0", "0;.26;1", 6.4, .9)}'
              f'{animate("opacity", "0;1;1;0", "0;.26;.88;1", 6.4, .9)}'
              f'{rect(432, 279, 93, 22, a, rx=11, opacity=".15")}'
              f'{text(478, 294, "PDF READY", a, 10, 700, anchor="middle")}</g>']
    return "\n".join(parts)


def scene_shit_code(p, a, b):
    parts = [
        text(74, 123, "STYLE SCORE / 0–9", p["muted"], 10, 700, spacing=1),
        '<circle cx="167" cy="201" r="67" fill="none" stroke="' + p["soft"] + '" stroke-width="15"/>',
        '<circle cx="167" cy="201" r="67" fill="none" stroke="' + a + '" stroke-width="15" stroke-dasharray="150 421" transform="rotate(-90 167 201)"/>',
        f'<g>{move("rotate", "-82 167 201;45 167 201;45 167 201;-82 167 201", "0;.44;.91;1", 6.8, -.6)}'
        f'<path d="M167 132v10" stroke="{p["text"]}" stroke-width="2.5" stroke-linecap="round"/></g>',
        text(167, 208, "3.2", p["text"], 42, 800, anchor="middle"),
        text(167, 231, "TRACEABLE", p["muted"], 10, 700, anchor="middle", spacing=1),
        text(285, 123, "ISSUES / REVIEW", p["muted"], 10, 700, spacing=1),
    ]
    for y, label, color, width in [(135, "COMPLEXITY", a, 100), (182, "REPETITION", b, 74), (229, "STYLE", a, 135)]:
        parts += [rect(285, y, 242, 38, p["sub"], stroke=p["stroke"]),
                  rect(292, y + 4, 228, 30, color, rx=6, opacity="0",
                       motion=animate("opacity", "0;.2;.16;0;0", "0;.1;.26;.4;1", 6.8, (y - 135) / 52 - .5)),
                  rect(297, y + 12, 12, 12, color, rx=4, opacity=".7"),
                  text(321, y + 24, label, p["text"], 10, 700),
                  rect(446, y + 16, 70, 6, p["soft"], rx=3),
                  rect(446, y + 16, min(width * .45, 64), 6, color, rx=3)]
    parts += [text(74, 292, "WORKSPACE  ·  FILE  ·  GIT", p["muted"], 10, 700, spacing=1),
              text(524, 292, "AI / OPTIONAL", b, 10, 700, anchor="end")]
    return "\n".join(parts)


def scene_3820(p, a, b):
    parts = [
        text(76, 121, "FUZHOU / 1992—2010", p["muted"], 10, 700, spacing=1),
        rect(75, 137, 278, 137, p["sub"], stroke=p["stroke"]),
        line(98, 239, 326, 239, p["stroke"], 2),
        text(98, 260, "1992", p["muted"], 10, 700),
        text(326, 260, "2010", p["muted"], 10, 700, anchor="end"),
    ]
    for index, h in enumerate((42, 64, 86, 76, 103)):
        x = 106 + index * 43
        color = a if index % 2 == 0 else b
        parts.append(f'<g transform="translate({x} 238)"><g>'
                     f'{move("scale", "1 .06;1 1;1 1;1 .06", "0;.27;.89;1", 7.2, index * .19 - .7)}'
                     f'{rect(0, -h, 24, h, color, rx=5, opacity=".74")}</g></g>')
    parts += [rect(370, 137, 156, 137, p["sub"], stroke=p["stroke"]),
              text(388, 162, "SOURCED Q&A", a, 11, 800),
              bars(388, 180, [113, 91, 119, 68], p["stroke"], gap=18),
              rect(388, 250, 76, 15, b, rx=7, opacity=".18"),
              text(426, 261, "MAP / DATA", b, 8, 700, anchor="middle"),
              f'<g opacity="0">{move("translate", "-8 0;0 0;0 0", "0;.25;1", 7.2, 1.15)}'
              f'{animate("opacity", "0;1;1;0", "0;.25;.89;1", 7.2, 1.15)}'
              f'{text(502, 260, "[1]", a, 9, 800, anchor="end")}</g>',
              text(75, 294, "STRATEGY  /  INDICATORS  /  SOURCES", p["muted"], 10, 700, spacing=1)]
    return "\n".join(parts)


def scene_ta(p, a, b):
    parts = [text(75, 122, "TEXTBOOK LIBRARY", p["muted"], 10, 700, spacing=1)]
    for x, color, code in [(75, a, "01"), (129, b, "02"), (183, a, "03")]:
        book = (rect(x, 145, 45, 116, p["sub"], rx=7, stroke=p["stroke"])
                + rect(x + 4, 149, 4, 108, color, rx=2)
                + text(x + 22, 189, code, color, 14, 800, anchor="middle")
                + line(x + 15, 211, x + 33, 211, p["stroke"], 2))
        if code == "02":
            book = (f'<g>{move("rotate", "0 151 249;-8 151 249;-8 151 249;0 151 249", "0;.22;.67;1", 6.7, -.7)}'
                    f'<g>{move("translate", "0 0;0 -13;0 -13;0 0", "0;.22;.67;1", 6.7, -.7)}{book}</g></g>')
        parts.append(book)
    parts += [text(75, 289, "113 BOOKS / SEARCH", p["muted"], 10, 700, spacing=1),
              rect(269, 125, 256, 151, p["sub"], stroke=p["stroke"]),
              text(286, 149, "QUESTION → ANSWER", b, 10, 800),
              bars(286, 166, [198, 174, 188], p["stroke"], gap=18),
              rect(286, 226, 92, 23, a, rx=11, opacity=".18"),
              text(332, 242, "BOOK / P.42", a, 9, 700, anchor="middle"),
              rect(389, 226, 116, 23, b, rx=11, opacity=".16"),
              text(447, 242, "PDF / P.45", b, 9, 700, anchor="middle"),
              rect(287, 183, 115, 8, b, rx=3, opacity=".35",
                   motion=animate("opacity", "0;.5;.36;0;0", "0;.15;.52;.84;1", 6.7, .2))]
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
                  f'<g>{animate("opacity", "0;0;1;1;0", "0;.09;.15;.92;1", 7, (y - 186) / 55 - .45)}'
                  f'{text(340, y, "✓", a, 14, 800, anchor="end")}</g>']
    parts += [rect(379, 137, 147, 139, p["sub"], stroke=p["stroke"]),
              text(395, 161, "PAYROLL", p["muted"], 10, 700),
              f'<g>{animate("opacity", "0;1;1;0;0", "0;.08;.16;.22;1", 7, -.25)}'
              f'{text(395, 212, "Σ 16", a, 29, 800)}</g>',
              f'<g>{animate("opacity", "0;0;1;1;0;0", "0;.18;.23;.32;.38;1", 7, -.25)}'
              f'{text(395, 212, "Σ 34", a, 29, 800)}</g>',
              f'<g>{animate("opacity", "0;0;1;1;0", "0;.34;.39;.94;1", 7, -.25)}'
              f'{text(395, 212, "Σ 51", a, 29, 800)}</g>',
              text(395, 236, "SESSIONS", p["muted"], 10, 700),
              rect(395, 247, 115, 17, b, rx=8, opacity=".18"),
              text(452, 259, "EXPORT XLSX", b, 9, 700, anchor="middle"),
              text(75, 294, "IMPORT  →  CHECK  →  EXPORT", p["muted"], 10, 700, spacing=1)]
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
    parts += [f'<g>{move("rotate", "-5 144 210;4 144 210;0 144 210;0 144 210;-5 144 210", "0;.13;.27;.82;1", 6.8, -.8)}'
              f'{text(144, 226, "#", a, 55, 800, anchor="middle")}</g>',
              rect(246, 173, 106, 60, p["soft"], rx=9),
              '<path d="M276 185v31c0 7 6 11 13 11h28M276 201c0 7 6 11 13 11h28" fill="none" stroke="' + b + '" stroke-width="3" stroke-linecap="round"/>',
              '<circle cx="276" cy="185" r="5" fill="' + p["sub"] + '" stroke="' + b + '" stroke-width="3"/>',
              '<circle cx="317" cy="212" r="5" fill="' + p["sub"] + '" stroke="' + b + '" stroke-width="3"/>',
              f'<circle cx="317" cy="227" r="5" fill="{b}" stroke="{b}" stroke-width="3">'
              f'{animate("r", "2;5;5;2", "0;.2;.78;1", 6.8, .2)}</circle>',
              rect(402, 173, 106, 60, p["soft"], rx=9),
              text(414, 209, ">", b, 19, 800),
              reveal(text(430, 208, "wsl", p["text"], 12, 700), "terminal-input", 428, 194, 41, 18, 6.8, 1.05),
              rect(457, 197, 2, 13, b, rx=1, motion=animate("opacity", ".35;1;.35", "0;.4;1", 1.3)),
              text(74, 295, "READ  /  PRACTICE  /  REFERENCE", p["muted"], 10, 700, spacing=1)]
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
              f'<g>{move("translate", "-7 0;0 0;0 0;7 0;7 0", "0;.10;.39;.49;1", 8.4, -.7)}'
              f'{animate("opacity", "0;1;1;0;0", "0;.10;.39;.49;1", 8.4, -.7)}'
              f'{text(335, 186, "SLIDES & FIGURES", p["text"], 12, 800)}'
              f'{rect(336, 198, 63, 31, a, rx=4, opacity=".24")}'
              f'{bars(411, 201, [70, 59, 65], p["stroke"], gap=10, height=3)}</g>',
              f'<g>{move("translate", "0 6;0 0;0 0;0 -5;0 -5", "0;.10;.39;.49;1", 8.4, -4.9)}'
              f'{animate("opacity", "0;1;1;0;0", "0;.10;.39;.49;1", 8.4, -4.9)}'
              f'{text(335, 186, "RESEARCH NOTES", p["text"], 12, 800)}'
              f'{bars(336, 200, [138, 151, 103], p["stroke"], gap=11, height=4)}</g>',
              rect(421, 246, 68, 15, b, rx=7, opacity=".17"),
              text(455, 257, "PDF / DOC", b, 8, 700, anchor="middle"),
              text(75, 296, "SLIDES  /  POSTERS  /  NOTES", p["muted"], 10, 700, spacing=1)]
    return "\n".join(parts)


def scene_hello_codex(p, a, b):
    parts = [
        text(75, 121, "QUOTA / FIVE-HOUR WINDOW", p["muted"], 10, 700, spacing=1),
        rect(75, 136, 286, 138, p["sub"], stroke=p["stroke"]),
        text(93, 161, "CODEX STATUS", p["muted"], 10, 700),
        text(93, 207, "5h", p["text"], 38, 800),
        text(159, 207, "WINDOW", a, 14, 800),
        f'<circle cx="314" cy="186" r="17" fill="{p["panel"]}" stroke="{b}" stroke-width="1.6"/>',
        f'<path d="M314 186v-10" stroke="{b}" stroke-width="2.4" stroke-linecap="round">'
        f'{move("rotate", "0 314 186;360 314 186", "0;1", 7.2, -1)}</path>',
        f'<path d="M314 186h6" stroke="{a}" stroke-width="2.4" stroke-linecap="round"/>',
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
        text(447, 245, "SEND NOW", a, 11, 800, anchor="middle"),
        f'<g>{move("translate", "0 0;0 0;-4 2;12 -15;19 -20;0 0", "0;.24;.34;.51;.57;1", 6.3, -.45)}'
        f'{animate("opacity", ".9;.9;0;0;.9", "0;.45;.57;.84;1", 6.3, -.45)}'
        f'<path d="m483 242 10-5-4 10-2-4-4-1z" fill="{a}"/></g>',
        text(75, 295, "AUTO MONITOR  /  TRAY  /  MANUAL", p["muted"], 10, 700, spacing=1),
    ]
    return "\n".join(parts)


def scene_qqspeed(p, a, b):
    track = "M93 229C130 183 177 181 210 205S258 228 284 166"
    parts = [
        text(72, 122, "TRACK LIBRARY / GARAGE", p["muted"], 10, 700, spacing=1),
        rect(70, 140, 235, 125, p["sub"], stroke=p["stroke"]),
        '<path d="M93 229C130 183 177 181 210 205S258 228 284 166" fill="none" stroke="' + p["soft"] + '" stroke-width="20" stroke-linecap="round"/>',
        '<path d="M93 229C130 183 177 181 210 205S258 228 284 166" fill="none" stroke="' + a + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="11 9"/>',
        '<circle cx="93" cy="229" r="6" fill="' + a + '"/><circle cx="284" cy="166" r="6" fill="' + b + '"/>',
        rect(326, 140, 204, 54, p["sub"], stroke=p["stroke"]),
        text(344, 162, "EVENT SCOREBOARD", p["muted"], 9, 700, spacing=1),
        f'<g>{animate("opacity", "1;1;0;0;1", "0;.62;.68;.94;1", 4.8, -.8)}'
        f'{text(344, 181, "02  /  124", p["muted"], 16, 800)}</g>',
        f'<g>{animate("opacity", "0;0;1;1;0", "0;.67;.73;.94;1", 4.8, -.8)}'
        f'{text(344, 181, "01  /  128", a, 16, 800)}</g>',
        rect(326, 207, 204, 58, p["sub"], stroke=p["stroke"]),
        text(344, 228, "RACE ARCHIVE", p["muted"], 9, 700, spacing=1),
        rect(344, 239, 145, 7, p["soft"], rx=3),
        rect(344, 239, 91, 7, b, rx=3),
        text(72, 292, "TRACKS  /  CARS  /  EVENTS", p["muted"], 10, 700, spacing=1),
        f'<g><animateMotion path="{track}" keyPoints="0;.16;.54;1;1" keyTimes="0;.17;.45;.72;1" '
        f'dur="4.8s" begin="-.8s" calcMode="linear" rotate="auto" repeatCount="indefinite"/>'
        f'{animate("opacity", "0;1;1;0;0", "0;.09;.65;.74;1", 4.8, -.8)}'
        f'<path d="M-25 -2h14m-11 4h10" stroke="{b}" stroke-width="1.7" opacity=".6"/>'
        f'<path d="m-8-5 10-1 7 3v6l-7 3-10-1-2-5z" fill="{b}"/>'
        f'<path d="M-1-3h4v6h-4z" fill="{p["panel"]}"/><path d="M7-3v2m0 2v2" stroke="{p["text"]}" stroke-width="1.4"/></g>',
    ]
    return "\n".join(parts)


def scene_snap_solve(p, a, b):
    return "\n".join([
        text(72, 121, "CAPTURE / TRANSCRIBE / SOLVE", p["muted"], 10, 700, spacing=1),
        rect(72, 138, 204, 129, p["sub"], stroke=p["stroke"]),
        text(91, 160, "SCREEN SELECTION", p["muted"], 9, 700),
        f'<path d="M100 184v-9h15 M248 184v-9h-15 M100 224v9h15 M248 224v9h-15" fill="none" stroke="{a}" stroke-width="3" stroke-linecap="round">'
        f'{animate("d", "M128 198v-9h15 M220 198v-9h-15 M128 211v9h15 M220 211v9h-15;M100 184v-9h15 M248 184v-9h-15 M100 224v9h15 M248 224v9h-15;M100 184v-9h15 M248 184v-9h-15 M100 224v9h15 M248 224v9h-15", "0;.23;1", 6.3, -.5)}</path>',
        rect(103, 178, 142, 52, a, rx=6, opacity="0",
             motion=animate("opacity", "0;0;.33;0;0", "0;.23;.27;.4;1", 6.3, -.5)),
        text(174, 212, "x² + 2x + 1 = 0", p["text"], 14, 700, anchor="middle"),
        text(296, 211, "→", a, 23, 800, anchor="middle"),
        rect(317, 138, 211, 129, p["sub"], stroke=p["stroke"]),
        text(336, 160, "MARKDOWN / ANSWER", p["muted"], 9, 700),
        text(336, 187, "## Solution", b, 11, 700),
        text(336, 207, "(x + 1)² = 0", p["text"], 11),
        reveal(text(336, 225, "x = −1", a, 12, 800), "solution", 335, 211, 94, 17, 6.3, .8),
        rect(336, 242, 74, 13, a, rx=6, opacity=".2"),
        text(373, 252, "COPY", a, 9, 700, anchor="middle"),
        text(72, 294, "SCREENSHOT  /  MARKDOWN  /  AI", p["muted"], 10, 700, spacing=1),
    ])


def scene_redoc(p, a, b):
    return "\n".join([
        text(72, 121, "MATERIALS / SOURCE-LINKED NOTES", p["muted"], 10, 700, spacing=1),
        rect(72, 137, 199, 138, p["sub"], stroke=p["stroke"]),
        text(91, 160, "COURSE MATERIAL", p["muted"], 9, 700),
        rect(92, 174, 160, 69, p["panel"], stroke=p["stroke"]),
        bars(105, 188, [126, 111, 90], p["stroke"], gap=16, height=5),
        rect(104, 205, 80, 8, a, rx=3, opacity=".5",
             motion=animate("width", "0;80;80;0", "0;.22;.88;1", 6.7, -.6)),
        text(294, 214, "→", a, 24, 800, anchor="middle"),
        rect(316, 137, 212, 138, p["sub"], stroke=p["stroke"]),
        text(334, 160, "NOTES / SOURCE", p["muted"], 9, 700),
        rect(334, 177, 150, 7, b, rx=3),
        text(334, 205, "Selection → Note", p["text"], 11, 700),
        text(334, 226, "Linked to the original", p["muted"], 10),
        f'<g>{move("translate", "0 -3;86 -6;174 -20", "0;.5;1", 6.7, -1)}'
        f'{animate("opacity", "0;0;.85;0;0", "0;.14;.22;.53;1", 6.7, -1)}'
        f'{rect(168, 204, 38, 8, a, rx=4)}</g>',
        f'<g opacity="0">{move("translate", "0 7;0 0;0 0", "0;.16;1", 6.7, .68)}'
        f'{animate("opacity", "0;1;1;0", "0;.18;.88;1", 6.7, .68)}'
        f'{rect(328, 239, 82, 21, a, rx=6, opacity=".16")}'
        f'{text(335, 253, "↗ PAGE 03", a, 10, 700)}</g>',
        text(72, 296, "READ  /  EXCERPT  /  EXPORT", p["muted"], 10, 700, spacing=1),
    ])


def scene_extensions_cover(p, a, b):
    return "\n".join([
        rect(73, 119, 216, 161, p["sub"], stroke=p["stroke"]),
        text(92, 147, "EDITOR / EXTENSIONS", p["muted"], 10, 700),
        f'<g>{move("translate", "-8 0;1 0;0 0;0 0;-8 0", "0;.29;.38;.86;1", 6.1, -.7)}'
        f'{text(95, 196, "{", a, 38, 800)}</g>',
        f'<g>{move("translate", "9 0;-1 0;0 0;0 0;9 0", "0;.29;.38;.86;1", 6.1, -.7)}'
        f'{text(186, 196, "}", a, 38, 800)}</g>',
        f'<g>{move("translate", "45 -14;0 0;0 0;45 -14", "0;.29;.86;1", 6.1, -.7)}'
        f'{animate("opacity", ".24;1;1;.24", "0;.29;.86;1", 6.1, -.7)}'
        f'<path d="M132 171h12a5 5 0 0 1 10 0h14v12a5 5 0 0 1 0 10v12h-36v-12a5 5 0 0 0 0-10z" '
        f'fill="{b}" fill-opacity=".24" stroke="{b}" stroke-width="2" stroke-linejoin="round"/></g>',
        text(94, 225, "main.cpp", p["text"], 10, 700),
        text(94, 243, "notes.md", p["muted"], 10, 700),
        text(94, 261, "workspace / src", p["muted"], 10),
        rect(311, 119, 216, 72, p["sub"], stroke=p["stroke"]),
        text(331, 145, "TEST / PREVIEW", b, 12, 700),
        text(331, 174, "✓  ✓  ✓", a, 19, 800),
        rect(311, 207, 216, 73, p["sub"], stroke=p["stroke"]),
        text(331, 235, "BUILD YOUR WORKFLOW", p["text"], 11, 700),
        text(331, 258, "Editor checks & export", p["muted"], 10),
    ])


def scene_software_cover(p, a, b):
    return "\n".join([
        rect(74, 119, 290, 162, p["sub"], stroke=p["stroke"]),
        text(93, 145, "DESKTOP / WEB / MOBILE", p["muted"], 10, 700),
        rect(94, 160, 247, 90, p["panel"], rx=8, stroke=p["stroke"]),
        rect(102, 168, 109, 74, a, rx=6, opacity=".3",
             motion=animate("width", "109;145;145;109", "0;.26;.73;1", 7, -.55)),
        rect(219, 168, 112, 32, b, rx=5, opacity=".4",
             motion=animate("x", "219;255;255;219", "0;.26;.73;1", 7, -.55)
             + animate("width", "112;76;76;112", "0;.26;.73;1", 7, -.55)),
        rect(219, 208, 112, 34, b, rx=5, opacity=".26",
             motion=animate("x", "219;255;255;219", "0;.26;.73;1", 7, -.55)
             + animate("width", "112;76;76;112", "0;.26;.73;1", 7, -.55)),
        text(218, 270, "RESPONSIVE LAYOUT", p["muted"], 9, 700, anchor="middle"),
        rect(385, 119, 141, 162, p["sub"], rx=17, stroke=p["stroke"]),
        rect(423, 133, 65, 5, p["stroke"], rx=3),
        rect(403, 154, 104, 46, a, rx=8, opacity=".18"),
        text(455, 184, "APP", a, 18, 800, anchor="middle"),
        rect(403, 209, 104, 20, b, rx=5, opacity=".3",
             motion=animate("width", "104;49;49;104", "0;.24;.72;1", 7, .15)),
        rect(403, 237, 104, 20, b, rx=5, opacity=".4",
             motion=animate("x", "403;458;458;403", "0;.24;.72;1", 7, .15)
             + animate("y", "237;209;209;237", "0;.24;.72;1", 7, .15)
             + animate("width", "104;49;49;104", "0;.24;.72;1", 7, .15)),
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
        f'<g>{move("translate", "0 0;0 77;0 77", "0;.44;1", 5.8, -.6)}'
        f'{animate("opacity", "0;.8;.8;0;0", "0;.1;.41;.5;1", 5.8, -.6)}'
        f'{rect(95, 162, 150, 12, a, rx=3, opacity=".25")}'
        f'{line(95, 170, 244, 170, a, 1.6)}</g>',
        reveal(text(337, 198, "Recognized text", p["text"], 12, 700), "ocr-text", 336, 185, 147, 17, 5.8, 1.05),
        reveal(text(337, 220, "Ready to edit", p["muted"], 10), "ocr-edit", 335, 206, 153, 17, 5.8, 1.35),
        text(337, 254, "MD / DOCX / PDF", b, 11, 700),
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
        f'<g>{move("translate", "0 0;0 0;0 32;0 32;0 0", "0;.23;.41;.76;1", 6.8, -.7)}'
        f'<circle cx="214" cy="188" r="7" fill="{a}" fill-opacity=".12" stroke="{a}" stroke-width="1.8"/>'
        f'<path d="m219 193 6 6" stroke="{a}" stroke-width="2" stroke-linecap="round"/></g>',
        f'<g>{animate("opacity", ".18;.18;1;1;.18", "0;.34;.53;.88;1", 6.8, -.7)}'
        f'{rect(286, 239, 132, 21, a, rx=7, opacity=".17")}'
        f'{text(293, 253, "↗ SOURCE / PAGE 03", a, 10, 700)}</g>',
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
        f'<g>{move("translate", "0 0;124 41;184 41;184 41", "0;.22;.41;1", 6.9, -.55)}'
        f'{animate("opacity", "0;1;1;0;0", "0;.09;.35;.43;1", 6.9, -.55)}'
        f'<path d="M226 147h19l6 7v14h-25z" fill="{p["panel"]}" stroke="{b}" stroke-width="1.8"/>'
        f'{text(238, 161, "APK", b, 7, 800, anchor="middle")}</g>',
        f'<g>{animate("opacity", ".2;.2;1;1;.2", "0;.39;.51;.91;1", 6.9, -.55)}'
        f'{text(428, 176, "APP", a, 20, 800, anchor="middle")}'
        f'{rect(393, 188, 70, 23, a, rx=4, opacity=".25")}'
        f'{bars(393, 219, [70, 60, 65], p["stroke"], gap=10, height=4)}</g>',
        '<circle cx="428" cy="278" r="4" fill="' + b + '"/>',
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
    for i, x in enumerate(range(312, 500, 38)):
        parts += [line(x, 184, x, 253, p["stroke"], 1, ".5"),
                  text(x + 19, 181, ("M", "T", "W", "T", "F")[i], p["muted"], 8, 700, anchor="middle")]
    for y in (181, 205, 229, 253):
        parts += [line(312, y, 506, y, p["stroke"], 1, ".5")]
    parts += [rect(316, 185, 30, 38, a, rx=4, opacity=".5"),
              rect(354, 209, 30, 38, b, rx=4, opacity=".5"),
              rect(430, 185, 30, 61, a, rx=4, opacity=".3"),
              text(331, 205, "CS", a, 8, 800, anchor="middle"),
              text(369, 231, "LAB", b, 8, 800, anchor="middle"),
              f'<g>{move("translate", "0 0;0 0;38 0;38 0;114 0;114 0", "0;.17;.27;.5;.68;1", 8, -.65)}'
              f'{animate("opacity", ".8;.8;0", "0;.88;1", 8, -.65)}'
              f'<path d="M331 187v65" stroke="{a}" stroke-width="1" stroke-dasharray="2 4"/><circle cx="331" cy="187" r="2.5" fill="{a}"/></g>',
              f'<g>{animate("opacity", "0;0;1;1;0", "0;.16;.23;.91;1", 8, -.65)}'
              f'{text(98, 189, "✓", p["panel"], 10, 800, anchor="middle")}</g>',
              f'<g>{animate("opacity", "0;0;1;1;0", "0;.49;.57;.94;1", 8, -.65)}'
              f'{text(98, 231, "✓", p["panel"], 10, 800, anchor="middle")}</g>',
              text(73, 296, "CANVAS  /  GRADES  /  AI ASSISTANT", p["muted"], 10, 700, spacing=1)]
    return "\n".join(parts)


def scene_sunson_oj(p, a, b):
    parts = [
        text(73, 122, "CLASSROOM / PYTHON 3 / JUDGE", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 164, 133, p["sub"], stroke=p["stroke"]),
        text(92, 164, "PROBLEM BANK", a, 11, 700),
        text(92, 191, "001 / Warm-up", p["text"], 10, 700),
        text(92, 214, "002 / Loops", p["muted"], 10),
        text(92, 237, "003 / Arrays", p["muted"], 10),
        rect(260, 140, 267, 133, p["sub"], stroke=p["stroke"]),
        text(279, 164, "SUBMISSION / RESULT", p["muted"], 10, 700),
        text(279, 193, "print(sum(values))", p["text"], 13, 700),
    ]
    for i, x in enumerate((280, 337, 394, 451)):
        start = .08 + i * .24
        tile = (rect(-23, -17, 46, 34, b, rx=7, opacity=".24")
                + text(0, 5, "AC", b, 12, 800, anchor="middle"))
        parts += [rect(x, 216, 46, 34, p["soft"], rx=7),
                  f'<g>{animate("opacity", ".8;.8;0;0;.8", "0;.13;.22;.89;1", 6.8, start)}'
                  f'{text(x + 23, 238, "…", p["muted"], 12, 800, anchor="middle")}</g>',
                  f'<g transform="translate({x + 23} 233)"><g opacity="0">'
                  f'{move("scale", "1 .06;1 .06;1 1;1 1;1 .06", "0;.17;.26;.91;1", 6.8, start)}'
                  f'{animate("opacity", "0;0;1;1;0", "0;.16;.25;.91;1", 6.8, start)}{tile}</g></g>']
    parts.append(text(73, 295, "PYTHON SUBMISSION  /  4 TEST CASES", p["muted"], 10, 700, spacing=1))
    return "\n".join(parts)


def scene_yunxi(p, a, b):
    parts = [
        text(73, 120, "QQ SPEED MOBILE / TEAM DASHBOARD", p["muted"], 10, 700, spacing=1),
        rect(73, 135, 212, 137, p["sub"], stroke=p["stroke"]),
        text(88, 156, "TRACK DRAW", a, 11, 800),
        f'<path d="M102 217q44-48 82-24t64-23" fill="none" stroke="{p["soft"]}" stroke-width="14" stroke-linecap="round"/>',
        f'<path d="M102 217q44-48 82-24t64-23" fill="none" stroke="{a}" stroke-width="2" stroke-dasharray="3 5"/>',
        f'<circle cx="248" cy="170" r="4" fill="{b}"/>',
        rect(87, 230, 184, 27, p["panel"], rx=6),
        f'<clipPath id="track-draw">{rect(87, 230, 184, 27, "white", rx=6)}</clipPath>',
        '<g clip-path="url(#track-draw)"><g>'
        + move("translate", "0 0;0 -27;0 -54;0 -54;0 -81", "0;.12;.24;.88;1", 6.8)
        + "".join(text(101, 248 + i * 27, name, color, 10, 800)
                  for i, (name, color) in enumerate((("DRAWING", p["muted"]), ("TRACK 02", p["text"]),
                                                   ("TRACK 03 / SELECTED", a), ("DRAWING", p["muted"]))))
        + '</g></g>',
        rect(300, 135, 227, 137, p["sub"], stroke=p["stroke"]),
        text(316, 156, "MATCH SCORE", p["muted"], 10, 700),
        text(325, 182, "TEAM A", a, 9, 800),
        text(467, 182, "TEAM B", b, 9, 800),
        text(490, 213, "03", b, 24, 800, anchor="middle"),
        text(413, 209, ":", p["muted"], 16, 800, anchor="middle"),
        f'<g>{animate("opacity", "1;0;0;1", "0;.44;.95;1", 6.8, discrete=True)}'
        f'{text(348, 213, "04", a, 24, 800, anchor="middle")}</g>',
        f'<g opacity="0">{animate("opacity", "0;1;1;0", "0;.44;.95;1", 6.8, discrete=True)}'
        f'{text(348, 213, "05", a, 24, 800, anchor="middle")}</g>',
        rect(316, 229, 196, 29, p["panel"], rx=6),
        f'<g opacity="0">{move("translate", "0 7;0 7;0 0;0 0;0 7", "0;.50;.59;.92;1", 6.8)}'
        f'{animate("opacity", "0;0;1;1;0", "0;.50;.59;.92;1", 6.8)}'
        f'{rect(321, 233, 186, 21, b, rx=5, opacity=".2")}'
        f'{text(414, 247, "PNG RACE REPORT", b, 10, 800, anchor="middle")}</g>',
        text(73, 295, "ROSTER REVIEW  /  WEEKLY CHALLENGES  /  TRACK LIBRARY", p["muted"], 10, 700),
    ]
    return "\n".join(parts)


def scene_desktop_pet(p, a, b):
    skin = "#ffcbb5"
    hair = "#513b51"
    parts = [
        text(73, 120, "PORTRAIT / ANIMATE / DEPLOY", p["muted"], 10, 700, spacing=1),
        rect(73, 135, 130, 137, p["sub"], stroke=p["stroke"]),
        rect(220, 135, 153, 137, p["sub"], stroke=p["stroke"]),
        rect(390, 135, 137, 137, p["sub"], stroke=p["stroke"]),
        text(88, 155, "PORTRAIT", a, 10, 800),
        text(236, 155, "ACTION FRAMES", b, 10, 800),
        text(406, 155, "DESKTOP PET", a, 10, 800),
        rect(89, 171, 98, 71, p["panel"], rx=6),
        f'<path d="M109 235q4-21 29-21t30 21z" fill="{b}" opacity=".7"/>',
        f'<circle cx="139" cy="198" r="17" fill="{skin}"/>',
        f'<path d="M122 198q-4-14 8-18 15-9 24 3l3 13q-10-2-17-10-6 10-18 12z" fill="{hair}"/>',
        text(137, 257, "PHOTO", p["muted"], 9, 700, anchor="middle"),
    ]
    for i, x in enumerate((236, 278, 320)):
        parts.extend([
            rect(x, 177, 36, 50, p["panel"], rx=5),
            f'<circle cx="{x + 18}" cy="194" r="9" fill="{skin}"/>',
            f'<path d="M{x + 11} 210h14" stroke="{b}" stroke-width="8" stroke-linecap="round"/>',
            f'<path d="M{x + 25} 209l6 {-2 - i * 5}" stroke="{a}" stroke-width="3" stroke-linecap="round"/>',
        ])
    parts.extend([
        rect(236, 177, 36, 50, a, rx=5, opacity=".18",
             motion=animate("x", "236;278;320;278;236;236", "0;.17;.34;.51;.68;1", 4.8, -.4, discrete=True)),
        rect(236, 235, 120, 3, p["stroke"], rx=1.5),
        rect(236, 232, 3, 9, a, rx=1.5,
             motion=animate("x", "236;278;320;278;236;236", "0;.17;.34;.51;.68;1", 4.8, -.4, discrete=True)),
        text(294, 257, "WAVE / PNG", p["muted"], 9, 700, anchor="middle"),
        rect(405, 167, 106, 89, p["panel"], rx=7),
        f'<ellipse cx="458" cy="236" rx="27" ry="4" fill="{p["stroke"]}" opacity=".48"/>',
        f'<path d="M440 229q0-20 18-20t18 20z" fill="{b}"/>',
        f'<path d="M446 229h7m10 0h7" stroke="{hair}" stroke-width="5" stroke-linecap="round"/>',
        f'<g>{move("rotate", "0 472 218;-54 472 218;-32 472 218;-61 472 218;-34 472 218;0 472 218;0 472 218", "0;.14;.24;.34;.46;.65;1", 4.8, -.4)}'
        f'<path d="M471 218l13 2" stroke="{b}" stroke-width="7" stroke-linecap="round"/>'
        f'<circle cx="487" cy="220" r="4.3" fill="{skin}"/></g>',
        f'<circle cx="458" cy="194" r="20" fill="{skin}"/>',
        f'<path d="M438 195q-5-15 7-21 19-9 30 5l3 13q-9-1-16-10-9 10-24 13z" fill="{hair}"/>',
        f'<path d="M451 197h.5m12 0h.5" stroke="{hair}" stroke-width="3" stroke-linecap="round"/>',
        f'<path d="M455 204q3 3 6 0" fill="none" stroke="{hair}" stroke-width="1.3" stroke-linecap="round"/>',
        f'<circle cx="446" cy="202" r="2.2" fill="{a}" opacity=".75"/><circle cx="469" cy="202" r="2.2" fill="{a}" opacity=".75"/>',
        line(408, 244, 508, 244, p["stroke"], 1),
        f'<circle cx="502" cy="250" r="2" fill="{a}"/>',
        text(73, 295, "YINGPET STUDIO  /  OUTFIT CHANGES  /  WINDOWS TRAY", p["muted"], 10, 700),
    ])
    return "\n".join(parts)


def scene_evidenceflow(p, a, b):
    parts = [
        text(73, 122, "RECORD / TRANSCRIBE / SUMMARIZE", p["muted"], 10, 700, spacing=1),
        rect(74, 140, 211, 133, p["sub"], stroke=p["stroke"]),
        text(92, 165, "MEETING AUDIO", a, 11, 700),
        rect(305, 140, 222, 133, p["sub"], stroke=p["stroke"]),
        text(323, 165, "AI MINUTES", b, 11, 700),
        reveal(text(323, 190, "01 / Transcript", p["text"], 10, 700), "transcript", 322, 178, 131, 17, 7.3, -.5),
        reveal(text(323, 215, "02 / Decisions", p["text"], 10, 700), "decisions", 322, 202, 137, 17, 7.3, .42),
        reveal(text(323, 240, "03 / Action items", p["text"], 10, 700), "actions", 322, 227, 145, 17, 7.3, 1.22),
        text(92, 254, "00:24 / LIVE", p["muted"], 10, 700),
    ]
    for n, height in enumerate([12, 24, 43, 27, 56, 36, 19, 47, 29, 15, 34, 22]):
        x = 95 + n * 15
        wave = line(0, -height / 2, 0, height / 2, a if n % 2 else b, 5)
        parts.append(f'<g transform="translate({x} 209)"><g>'
                     f'{move("scale", "1 .38;1 1;1 .55;1 .83;1 .38", "0;.24;.51;.73;1", 1.9, -n * .17)}'
                     f'{wave}</g></g>')
    return "\n".join(parts)


def scene_canvas_yearly_report(p, a, b):
    route = "M105 230H163V191H225V158H278"
    return "\n".join([
        text(73, 121, "SJTU / CANVAS YEAR IN REVIEW", p["muted"], 10, 700, spacing=1),
        rect(73, 135, 233, 137, p["sub"], stroke=p["stroke"]),
        rect(99, 151, 42, 38, p["soft"], rx=3),
        rect(178, 207, 52, 35, p["soft"], rx=3),
        rect(246, 181, 34, 59, p["soft"], rx=3),
        f'<path d="{route}" fill="none" stroke="{a}" stroke-width="2.4" stroke-linejoin="round"/>',
        f'<circle cx="105" cy="230" r="4" fill="{a}"/><circle cx="225" cy="191" r="4" fill="{a}"/><circle cx="278" cy="158" r="4" fill="{b}"/>',
        f'<g><animateMotion path="{route}" keyPoints="0;0;.54;.54;1;1" keyTimes="0;.07;.36;.48;.72;1" calcMode="linear" dur="7s" repeatCount="indefinite"/>'
        f'<circle r="7" fill="{b}" opacity=".28"/><circle r="3.2" fill="{b}"/></g>',
        text(89, 259, "CAMPUS ROUTE", p["muted"], 9, 700),
        rect(322, 135, 205, 137, p["sub"], stroke=p["stroke"]),
        text(338, 155, "YEARLY KEEPSAKE", b, 10, 800),
        f'<g>{move("translate", "0 19;0 19;0 0;0 0;0 19", "0;.64;.77;.92;1", 7)}'
        f'{rect(367, 169, 116, 72, p["panel"], rx=8, stroke=a)}'
        f'{rect(379, 180, 23, 23, a, rx=5, opacity=".35")}'
        f'{bars(413, 183, [53, 39, 49], p["stroke"], gap=9, height=3)}</g>',
        f'<path d="M350 220l33 14h84l31-14v37H350z" fill="{p["soft"]}" stroke="{p["stroke"]}"/>',
        text(423, 250, "7 PAGES / OFFLINE", p["text"], 9, 700, anchor="middle"),
        text(73, 295, "COURSES  /  ASSIGNMENTS  /  YEARLY AVATAR", p["muted"], 10, 700),
    ])


def scene_yanglegeyang(p, a, b):
    parts = [
        text(73, 121, "OFFLINE ANDROID PUZZLE", p["muted"], 10, 700, spacing=1),
        rect(73, 135, 454, 138, p["sub"], stroke=p["stroke"]),
        text(92, 158, "TILE MATCHING", a, 11, 800),
        text(500, 158, "MATCH THREE", p["muted"], 10, 700, anchor="end"),
    ]
    for i, x in enumerate((157, 241, 325)):
        parts.append(
            f'<g>{move("translate", "0 5;0 5;0 -7;0 0;0 0;0 5", "0;.14;.31;.46;.83;1", 5.8, -i * .28)}'
            f'{rect(x, 203, 63, 44, p["soft"], rx=9, stroke=p["stroke"])}'
            f'{rect(x, 183, 63, 52, p["panel"], rx=9, stroke=b)}'
            f'<path d="m{x + 31.5} 194 15 15-15 15-15-15z" fill="{a}" fill-opacity=".78"/></g>'
        )
    parts.extend([
        f'<path d="M423 199v16m-8-8h16m15 11v9m-4-4h8" stroke="{b}" stroke-width="2" stroke-linecap="round" opacity="0">'
        f'{animate("opacity", "0;0;.85;0;0", "0;.41;.56;.71;1", 5.8)}</path>',
        text(73, 295, "RANDOMIZED LAYOUTS  /  CUSTOM TILES  /  PASTURE", p["muted"], 10, 700),
    ])
    return "\n".join(parts)


SCENES = {
    "canvas-yearly-report": ("SJTU Canvas Yearly Report", "A campus route and an unfolding yearly keepsake.", "CANVAS YEARLY REPORT", scene_canvas_yearly_report),
    "yanglegeyang": ("Zhu Le Ge Zhu", "An abstract illustration of three matching tiles.", "ZHU LE GE ZHU", scene_yanglegeyang),
    "rail": ("Trajectory railway planner", "Direct and connecting 12306 routes with ordered stops.", "TRAJECTORY / 12306", scene_rail),
    "cp-tester": ("CP Tester local judge", "C++ sample code with three local test results.", "CP TESTER / LOCAL JUDGE", scene_cp),
    "sunson-oj": ("Sunson Online Judge", "Classroom problems, Python submissions, and test-case results.", "SUNSON / SPARK OJ", scene_sunson_oj),
    "yunxi-gaming": ("YunXi Gaming", "A QQ Speed Mobile team dashboard with a track draw, match score, and race report.", "YUNXI GAMING", scene_yunxi),
    "desktop-pet": ("YingPet Studio", "A portrait becomes action frames and a waving Windows desktop pet.", "YINGPET STUDIO", scene_desktop_pet),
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
  <style>:root {{ color-scheme: only {theme}; }}</style>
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
  <circle cx="535" cy="72" r="4" fill="{a}"/>
  {scene(p, a, b)}
</svg>'''


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for project in SCENES:
        for mode in THEMES:
            (OUT / f"{project}-visual-{mode}.svg").write_text(make_svg(project, mode) + "\n")
