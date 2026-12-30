"""Generate project and resource illustrations in the site's 600×360 visual frame."""

from html import escape
from pathlib import Path
from random import Random


OUT = Path(__file__).resolve().parents[1] / "assets" / "projects"
THEMES = {
    "dark": {
        "zenith": "#08132e", "sky": "#223768", "peak": "#314b80", "ridge": "#182f57",
        "panel": "#101b37", "sub": "#192c50", "soft": "#254068", "stroke": "#415f8b",
        "text": "#f0f6ff", "muted": "#afc1e2", "star": "#e1efff",
        "glow": ".45", "gold": "#ffdca0", "ice": "#89cbff",
    },
    "light": {
        "zenith": "#a8cbfa", "sky": "#e4efff", "peak": "#9bbdec", "ridge": "#789cd4",
        "panel": "#f5f9ff", "sub": "#ffffff", "soft": "#e2edfc", "stroke": "#adc5e9",
        "text": "#162e59", "muted": "#486387", "star": "#ffffff",
        "glow": ".35", "gold": "#975012", "ice": "#2069a5",
    },
}
ACCENTS = {
    "rail": (("#89cbff", "#b4acff"), ("#2069a5", "#574cab")),
    "cp-tester": (("#b4acff", "#79e0db"), ("#574cab", "#06736e")),
    "sunson-oj": (("#ffdca0", "#79e0db"), ("#a45e19", "#06736e")),
    "midnight-trace": (("#65ffe9", "#ff997a"), ("#00837f", "#c33a42")),
    "canvas-yearly-report": (("#78e6cf", "#ffdca0"), ("#06736e", "#995515")),
    "yanglegeyang": (("#f8bf83", "#baadf9"), ("#97521d", "#674ba6")),
    "yunxi-gaming": (("#79e0db", "#ffdca0"), ("#06736e", "#9b5618")),
    "desktop-pet": (("#ffc1d1", "#b4acff"), ("#a94f71", "#674aa7")),
    "evidenceflow": (("#89cbff", "#b4acff"), ("#2069a5", "#574cab")),
    "canvas-helper": (("#79e0db", "#b4acff"), ("#06736e", "#574cab")),
    "shizi": (("#79e0db", "#89cbff"), ("#06736e", "#2069a5")),
    "zhiye": (("#b4acff", "#79e0db"), ("#574cab", "#06736e")),
    "apk-preview": (("#89cbff", "#79e0db"), ("#2069a5", "#06736e")),
    "extensions-cover": (("#b4acff", "#79e0db"), ("#574cab", "#06736e")),
    "software-cover": (("#89cbff", "#b4acff"), ("#2069a5", "#574cab")),
    "codex": (("#79e0db", "#b4acff"), ("#06736e", "#574cab")),
    "snap-solve": (("#79e0db", "#b4acff"), ("#06736e", "#574cab")),
    "redoc": (("#79e0db", "#b4acff"), ("#06736e", "#574cab")),
    "qqspeed": (("#79e0db", "#89cbff"), ("#06736e", "#2069a5")),
    "markdown": (("#b4acff", "#89cbff"), ("#574cab", "#2069a5")),
    "shit-code": (("#ffdca0", "#b4acff"), ("#a45e19", "#574cab")),
    "3820": (("#79e0db", "#89cbff"), ("#06736e", "#2069a5")),
    "ta": (("#b4acff", "#79e0db"), ("#574cab", "#06736e")),
    "salary": (("#79e0db", "#ffdca0"), ("#06736e", "#a45e19")),
    "guides": (("#ffdca0", "#79e0db"), ("#a45e19", "#06736e")),
    "documents": (("#b4acff", "#89cbff"), ("#574cab", "#2069a5")),
    "hello-codex": (("#89cbff", "#b4acff"), ("#2069a5", "#574cab")),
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
    direct = "M124 119H249Q258 119 267 128L295 156Q303 164 312 164H476"
    via = "M124 119H183Q192 119 201 110L228 83Q237 74 246 74H340Q349 74 358 83L430 155Q439 164 448 164H476"
    parts = [
        '<circle cx="418" cy="81" r="31" fill="url(#planet)"/>',
        '<path d="M344 93q42-3 63-3h112l-87 5H347Zm83 10h76l-35 2Z" fill="#fffbe3" opacity=".7"/>',
        text(124, 100, "12306", p["text"], 16, 800, anchor="middle", spacing=2),
        text(281, 57, "TRANSFER", p["text"], 12, 700, anchor="middle", spacing=2),
        text(344, 148, "DIRECT", p["text"], 12, 700, anchor="middle", spacing=2),
        '<path d="M0 262 45 192 76 185 96 169 130 192 148 195 205 223 236 215 267 200 315 229 363 199 385 201 448 213 480 192 515 185 542 164 563 159 600 130V275H0Z" fill="#4567a2"/>',
        '<path d="M0 211 51 193 66 188 144 225 166 222 204 250 278 230 323 248 393 233 427 216 453 227 488 226 538 198 600 196V360H0Z" fill="#243966"/>',
        '<rect y="285" width="600" height="75" fill="#4b80b4"/>',
        '<path d="M0 330H131l-88-3 216-10H151l389-14-55-3 115-10H0ZM0 360l204-13-29-2 185-9H226l374-29v53Z" fill="#162c56" opacity=".7"/>',
        '<path d="M0 306h114m-61 8h62m203-8h145m-193 4h121M82 337h120m-8 5h55m239-14h94" stroke="#d0f7ff" opacity=".66" stroke-width="2"/>',
        '<path d="M0 268H600V330Q520 225 450 330Q370 225 300 330Q220 225 150 330Q70 225 0 330Z" fill="#10213d"/>',
        '<path d="M0 270H600" stroke="#6095d4" stroke-width="3"/>',
    ]
    for route, color, period, start in ((via, b, 8.4, -2.3), (direct, a, 6.4, -.5)):
        parts += [
            f'<path d="{route}" fill="none" stroke="{color}" stroke-width="11" opacity=".17"/>'
            f'<path d="{route}" fill="none" stroke="{color}" stroke-width="3"/>'
            f'<g><animateMotion path="{route}" dur="{period}s" begin="{start}s" repeatCount="indefinite"/>'
            f'<circle r="10" fill="{color}" opacity=".25"/><circle r="5" fill="{color}"/></g>'
        ]
    for x, y, color in ((124, 119, a), (282, 74, b), (382, 107, b), (476, 164, a)):
        parts += [f'<circle cx="{x}" cy="{y}" r="6" fill="{p["sub"]}" stroke="{color}" stroke-width="3"/>']
    # The train is wholly offscreen before the motion restarts.
    parts += [
        f'<g>{move("translate", "-505 0;610 0", "0;1", 8.2, -3.9)}'
        '<path d="M0 263 37 240Q54 230 80 230H411Q422 230 445 241L494 263Q500 268 486 268H8Q-2 268 0 263" fill="#fafcff"/>'
        '<path d="M8 264H490L480 260H15Z" fill="#275cbd"/>'
        '<path d="M22 251 42 239H58L44 251M456 247Q437 233 410 233L432 247Z" fill="#162b52"/>'
        '<path d="M70 245H413" stroke="#213c70" stroke-dasharray="12 6" stroke-width="10"/>'
        '<path d="M170 230v38m155-38v38" stroke="#789bd3" stroke-width="5"/>'
        '<path d="M481 258 580 269H491" fill="#ffffe3" opacity=".58"/></g>',
        '<path d="M0 345 58 335 121 346 169 359H406L459 349 472 346 489 350 536 332 577 326 600 317V360H0Z" fill="#0b1d38"/>',
    ]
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
    return f'''<defs>
      <linearGradient id="paper" x2="1" y2="0"><stop stop-color="#cedcff"/><stop offset=".18" stop-color="#f9fcff"/><stop offset="1" stop-color="#e8efff"/></linearGradient>
    </defs>
    <g transform="rotate(-4 301 182)">
      <path d="M71 77Q190 43 303 87Q390 49 531 78V297Q387 265 303 309Q195 266 71 297Z" fill="#405894" stroke="#a1caff" stroke-width="3"/>
      <path d="M78 72Q189 39 303 83Q390 44 524 72V285Q387 256 303 298Q195 256 78 285Z" fill="#b4c4e8"/>
      <path d="M84 64Q210 34 303 80V286Q195 247 84 273Z" fill="#17294c"/>
      <path d="M303 80Q402 34 518 64V273Q386 248 303 286Z" fill="url(#paper)"/>
      {text(113, 104, "NOTES.MD", "#99b6dc", 13, 800, spacing=2)}
      {text(113, 144, "# Project notes", "#c4baff", 17, 800)}
      {text(113, 178, "- write", "#e4f4ff", 16, 600)}
      {text(113, 205, "- preview", "#e4f4ff", 16, 600)}
      {reveal(text(113, 232, "- export PDF", "#92dcff", 16, 700), "edit-line", 112, 213, 121, 25, 6.4, -2.4)}
      {rect(113, 217, 2, 19, '#92dcff', rx=1, motion=animate("x", "113;233;233;113", "0;.26;.88;1", 6.4, -2.4) + animate("opacity", ".8;.8;0;0", "0;.26;.44;1", 6.4, -2.4))}
      <text x="337" y="118" fill="#293f79" font-family="serif" font-size="23" font-weight="bold">Project notes</text>
      {line(337, 134, 483, 134, "#98b3ea", 2)}
      {''.join(f'<circle cx="343" cy="{156+i*28}" r="4" fill="#728ced"/>'+text(358, 161+i*28, label, "#495594", 16, 700) for i, label in enumerate(("write", "preview")))}
      <g>{move("translate", "0 8;0 0;0 0", "0;.21;1", 6.4, -1.62)}
        {animate("opacity", "0;1;1;0", "0;.21;.79;1", 6.4, -1.62)}
        <circle cx="343" cy="212" r="4" fill="#728ced"/>{text(358, 217, "export PDF", "#495594", 16, 700)}
      </g>
      <path d="M458 55V99L475 88 492 99V58Z" fill="#f59a80"/>
    </g>
    <g transform="rotate(9 480 258)">
      <g>{move("translate", "0 12;0 -4;0 0;0 0;0 12", "0;.17;.27;.83;1", 6.4, -.86)}
        {animate("opacity", ".28;1;1;.28", "0;.2;.82;1", 6.4, -.86)}
        {rect(429, 236, 102, 58, "#b64152", rx=14)}
        {rect(429, 231, 102, 58, "#e85959", rx=14, stroke="#ffccb8")}
        {text(480, 269, "PDF", "#ffffff", 28, 800, anchor="middle", spacing=2)}
      </g>
    </g>'''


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
    parts = [
        '<circle cx="184" cy="111" r="55" fill="url(#planet)"/>',
        '<ellipse cx="300" cy="303" rx="194" ry="14" fill="#14234e" opacity=".38"/>',
    ]
    for i, (x, y, label, color, glyph) in enumerate([
        (157, 99, "Markdown", "#6fafff", "#"),
        (258, 76, "Git", "#ad99f7", ""),
        (365, 93, "WSL", "#85dfef", ">_"),
    ]):
        parts.append(f'<g transform="translate({x} {y})">')
        if i == 1:
            parts.append(f'<g>{move("translate", "0 0;0 -25;0 -25;0 0;0 0", "0;.18;.56;.8;1", 6.8, -.6)}'
                         f'<g>{move("rotate", "0 44 210;-3 44 210;-3 44 210;0 44 210;0 44 210", "0;.18;.56;.8;1", 6.8, -.6)}')
        height = 300 - y
        parts += [
            f'<path d="M7 3 29-13H108V{height-16}L86 {height}H0Z" fill="#294282"/>',
            f'<path d="M5 3 28-10H104L84 3Z" fill="#fff3d9"/>',
            f'<path d="M26-6H94M20-3H89" stroke="#bcadd2"/>',
            rect(0, 0, 89, height, color, rx=7),
            rect(7, 6, 75, height-13, "none", rx=6, stroke="#e0f8ff", opacity=".62"),
            rect(12, 15, 65, 9, "#233978", rx=2),
            rect(13, height-32, 63, 4, "#233978", rx=2),
            rect(13, height-25, 63, 2, "#233978", rx=1),
            text(44, height-53, label, "#122355", 14, 800, anchor="middle"),
        ]
        if i == 0:
            parts.append(f'<g>{move("rotate", "-8 44 82;8 44 82;-8 44 82", "0;.5;1", 5, -.8)}'
                         f'{text(44, 106, glyph, "#192f6a", 62, 800, anchor="middle")}</g>')
        if i == 1:
            parts.append('<path d="M31 76V123M31 106C31 93 59 98 59 81" fill="none" stroke="#192f6a" stroke-width="5"/>'
                         '<circle cx="31" cy="76" r="8" fill="#192f6a"/><circle cx="31" cy="123" r="8" fill="#192f6a"/>'
                         f'<circle cx="59" cy="80" r="8" fill="#192f6a">{animate("r", "3;8;8;3", "0;.2;.78;1", 6.8, .2)}</circle></g></g>')
        if i == 2:
            parts.append(reveal(text(44, 103, glyph, "#192f6a", 45, 800, anchor="middle"), "terminal", 16, 62, 60, 60, 6.8, -1.9))
        parts.append('</g>')
    return "\n".join(parts)


def scene_documents(p, a, b):
    return f'''<ellipse cx="300" cy="303" rx="194" ry="14" fill="#14234e" opacity=".38"/>
    <path d="M132 277V101Q132 84 149 84H240L263 107H451Q468 107 468 124V277Z" fill="#516cc9" stroke="#a3ccff" stroke-width="2"/>
    <g transform="rotate(-10 263 184)">
      <g>{move("translate", "0 0;0 -24;0 -24;0 0;0 0", "0;.12;.34;.48;1", 7.6, -.9)}
        {rect(164, 83, 194, 148, "#fff9ed", rx=9, stroke="#b1c4ee")}
        {text(183, 112, "PRESENTATIONS", "#405896", 13, 800, spacing=1)}
        <circle cx="211" cy="153" r="26" fill="#73a9f5"/>
        <path d="M211 153V127A26 26 0 0 1 237 153Z" fill="#ffc17c"/>
        {bars(250, 131, [81, 67, 72, 51], "#98afe2", gap=12, height=5)}
      </g>
    </g>
    <g transform="rotate(9 340 194)">
      <g>{move("translate", "0 0;0 -30;0 -30;0 0;0 0", "0;.12;.34;.48;1", 7.6, -4.7)}
        {rect(276, 82, 166, 175, "#e5edff", rx=9, stroke="#b1c4ee")}
        {text(293, 112, "RESEARCH NOTES", "#334175", 13, 800, spacing=1)}
        {bars(295, 131, [130, 120, 109, 118], "#93abe0", gap=12, height=5)}
        <path d="M386 102V76Q386 61 396 61T406 76V109Q406 119 401 119T396 109V82" stroke="#547be8" stroke-width="4" fill="none" transform="translate(16 -20)"/>
      </g>
    </g>
    <path d="M132 176Q114 176 117 192L131 288Q132 303 149 303H451Q468 303 469 288L483 192Q486 176 468 176H375L353 194H247L225 176Z" fill="url(#glass)" stroke="url(#rim)" stroke-width="2"/>
    {rect(188, 215, 224, 62, "url(#accent)", rx=10, opacity=".24")}
    <path d="M211 240h37v21H211ZM209 233H250V240H209ZM225 249H235" fill="none" stroke="{a}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    {text(272, 254, "ARCHIVE", p["text"], 22, 800, spacing=2)}
    <use href="#glint" x="126" y="188" fill="#fff7cb"/><use href="#glint" x="471" y="266" fill="#ffe3af"/>'''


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
    # Four modules on an isometric grid. The last module plugs itself into the free slot.
    parts = [
        '<defs><linearGradient id="block" x2=".25" y2="1"><stop stop-color="#c9daff"/><stop offset="1" stop-color="#818efb"/></linearGradient>',
        '<linearGradient id="plug" x2=".25" y2="1"><stop stop-color="#c5fffe"/><stop offset="1" stop-color="#5fe2db"/></linearGradient></defs>',
        '<ellipse cx="307" cy="206" rx="222" ry="123" fill="url(#aura)"/>',
        f'<ellipse cx="300" cy="211" rx="230" ry="90" fill="none" stroke="{p["star"]}" stroke-dasharray="2 5" opacity=".82"/>',
        f'<path d="M92 202 300 96 508 202 300 313Z" fill="url(#glass)" stroke="url(#rim)" stroke-width="2"/>',
        '<path d="M92 202 300 313 508 202V214L300 325 92 214Z" fill="#2f4b87"/>',
    ]
    for x, y, glyph, plug in ((300, 115, "{}", False), (204, 165, "#", False),
                              (396, 165, "+", True), (300, 216, ">_", False)):
        left, right, top = ("#398dc0", "#22629e", "plug") if plug else ("#4b5dd6", "#303b9f", "block")
        parts.append(f'<g transform="translate({x} {y})">')
        if plug:
            parts.append(
                '<path d="M-84 30 0 73 84 30 0-13Z" stroke="#70e5fc" stroke-dasharray="5 4" fill="#0e1935"/>'
                '<path d="M-68 29V-55M68 29V-55" stroke="#a7f8ff" stroke-width="2" stroke-dasharray="3 4"/>'
                f'<g>{move("translate", "0 -64;0 -74;0 0;0 -5;0 0;0 0;0 -64", "0;.13;.37;.41;.45;.74;1", 5.7)}'
            )
        parts += [
            f'<path d="M-88 0 0 45V85L-88 39Z" fill="{left}"/>',
            f'<path d="M88 0 0 45V85L88 39Z" fill="{right}"/>',
            f'<path d="M-88 0 0-45 88 0 0 45Z" fill="url(#{top})" stroke="#ccefff" stroke-linejoin="round" stroke-width="2"/>',
            '<path d="M-74 23 -46 38M-74 30-62 37" stroke="#aecbff" stroke-width="3" stroke-linecap="round"/>',
            '<path d="M22 52 55 34" stroke="#c9eaff" stroke-width="5" stroke-linecap="round"/>',
            '<g transform="matrix(1 .5 -.7 .63 0 0)">',
            text(0, 13, glyph, "#163574", 44, 900, anchor="middle"),
            '</g>',
        ]
        if plug:
            parts.append('</g>')
        parts.append('</g>')
    parts.append(
        f'<g transform="translate(69 206)"><g>{move("rotate", "-3 0 0;3 0 0;-3 0 0", "0;.5;1", 5.7)}'
        f'{text(0, 0, "{", p["star"], 64, 700, anchor="middle")}</g></g>'
        f'<g transform="translate(531 206)"><g>{move("rotate", "3;-3;3", "0;.5;1", 5.7)}'
        f'{text(0, 0, "}", p["star"], 64, 700, anchor="middle")}</g></g>'
    )
    return "\n".join(parts)


def scene_software_cover(p, a, b):
    return f'''<g transform="translate(0 3)">
      <path d="M245 245H314L332 301H227Z" fill="#91a7de"/>
      <path d="M228 301H332" stroke="#dceaff" stroke-width="9" stroke-linecap="round"/>
      {rect(102, 55, 355, 210, "url(#glass)", rx=18, stroke="#bbd4ff")}
      {rect(113, 66, 333, 174, p["soft"], rx=10)}
      {rect(113, 66, 333, 174, "url(#aura)", rx=10)}
      <circle cx="280" cy="252" r="4" fill="{a}"/>
      <circle cx="134" cy="83" r="3.5" fill="{b}"/><circle cx="146" cy="83" r="3.5" fill="{a}"/><circle cx="158" cy="83" r="3.5" fill="{p["gold"]}"/>
      {rect(128, 100, 139, 122, "url(#glass)", rx=9)}
      <g transform="translate(198 155)">
        <circle r="30" fill="url(#planet)"/>
        <g>{move("rotate", "-30;-13;-30", "0;.5;1", 7)}
          <path d="M-25-8C-75 1-52 11 0 11S81-2 25-8" fill="none" stroke="#b3c6ff" stroke-width="3.5"/>
          <circle cx="40" cy="7" r="6" fill="#ffcf9f"/>
        </g>
      </g>
      {rect(165, 203, 66, 4, p["stroke"], rx=2)}
      {rect(281, 100, 146, 58, a, rx=9, opacity=".4", motion=animate("height", "58;84;84;58", "0;.26;.73;1", 6, -.45))}
      {rect(281, 167, 146, 55, b, rx=9, opacity=".35", motion=animate("y", "167;193;193;167", "0;.26;.73;1", 6, -.45) + animate("height", "55;29;29;55", "0;.26;.73;1", 6, -.45))}
      <path d="M296 139l21-14 19 6 31-19 32 13" fill="none" stroke="{p["text"]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
    </g>
    <g>{move("translate", "0 3;0 -4;0 3", "0;.5;1", 6)}
      {rect(390, 119, 112, 193, "url(#glass)", rx=21, stroke="url(#rim)")}
      {rect(426, 131, 40, 6, p["soft"], rx=3)}
      {rect(402, 148, 88, 75, "url(#accent)", rx=13, opacity=".72")}
      <use href="#glint" transform="translate(446 185) scale(2)" fill="white"/>
      {rect(402, 232, 88, 24, a, rx=7, opacity=".6", motion=animate("width", "88;40;40;88", "0;.26;.73;1", 6, .3))}
      {rect(402, 264, 88, 24, b, rx=7, opacity=".6", motion=animate("width", "88;40;40;88", "0;.26;.73;1", 6, .3) + animate("x", "402;450;450;402", "0;.26;.73;1", 6, .3) + animate("y", "264;232;232;264", "0;.26;.73;1", 6, .3))}
      {rect(429, 297, 34, 3, p["stroke"], rx=1)}
    </g>
    <path d="M105 114C-61 185 293 363 502 230Q570 181 501 154" fill="none" stroke="{p['star']}" stroke-width="1.2" opacity=".58"/>
    <use href="#glint" x="93" y="199" fill="#fff1c7"/>
    <use href="#glint" x="524" y="206" fill="#fff1c7"/>'''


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
    return f'''<path d="M77 104Q280 7 504 105" fill="none" stroke="{p['star']}" opacity=".7" stroke-dasharray="6 7"/>
    {rect(69, 88, 288, 185, "url(#glass)", rx=17, stroke="url(#rim)")}
    <circle cx="96" cy="110" r="4" fill="{p['gold']}"/><circle cx="111" cy="110" r="4" fill="{b}"/><circle cx="126" cy="110" r="4" fill="{a}"/>
    {text(339, 115, "VS CODE", p["muted"], 12, 700, anchor="end", spacing=2)}
    {line(85, 127, 338, 127, p["stroke"], 1)}
    {text(92, 163, "app-release.apk", p["text"], 20, 700)}
    {text(92, 191, "Android / Local", p["muted"], 15, 600)}
    {rect(91, 212, 179, 39, a, rx=9, opacity=".24")}
    <path d="M109 224l12 8-12 8Z" fill="{a}"/>
    {text(133, 237, "LOAD PREVIEW", a, 15, 700)}
    <g transform="rotate(7 444 180)">
      {rect(373, 46, 143, 269, "#182f5b", rx=24, stroke="url(#rim)")}
      {rect(379, 46, 143, 269, "url(#glass)", rx=24, stroke="#aaccff")}
      {rect(389, 72, 123, 214, p["soft"], rx=13)}
      {rect(426, 57, 48, 5, p["stroke"], rx=3)}
      {rect(430, 298, 40, 4, p["stroke"], rx=2)}
      <g>{animate("opacity", ".2;.2;1;1;.2", "0;.39;.51;.91;1", 6.9, -3.7)}
        {rect(400, 83, 101, 85, "url(#accent)", rx=11)}
        <path d="M421 132A29 29 0 0 1 479 132Z" fill="#fff"/>
        <path d="M429 98l9 13m33-13-9 13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <circle cx="438" cy="121" r="3" fill="#305e94"/><circle cx="462" cy="121" r="3" fill="#305e94"/>
        {text(451, 153, "ANDROID", "#fff", 11, 800, anchor="middle", spacing=1)}
        {bars(402, 181, [95, 81, 76], p["muted"], gap=14, height=6)}
        {rect(401, 233, 99, 37, b, rx=8, opacity=".23")}
        {text(450, 257, "PREVIEW", b, 14, 800, anchor="middle")}
      </g>
    </g>
    <g>{move("translate", "0 0;66 -23;150 15;150 15", "0;.22;.41;1", 6.9, -3.7)}
      {animate("opacity", "0;1;1;0;0", "0;.09;.35;.43;1", 6.9, -3.7)}
      <path d="M278 114H313L328 129V167H278Z" fill="{p['panel']}" stroke="{b}" stroke-width="2"/>
      {text(303, 151, "APK", b, 17, 800, anchor="middle")}
    </g>'''


def scene_canvas_helper(p, a, b):
    parts = [
        '<circle cx="139" cy="109" r="63" fill="url(#planet)"/>',
        '<g transform="rotate(-7 315 185)">',
        rect(141, 72, 331, 225, "url(#glass)", rx=20, stroke="url(#rim)"),
        rect(141, 61, 331, 224, "url(#glass)", rx=20, stroke="url(#rim)"),
        rect(142, 62, 329, 63, "url(#accent)", rx=19, opacity=".33"),
        rect(142, 102, 329, 24, p["sub"], rx=0),
        text(170, 118, "WEEKLY SCHEDULE", p["text"], 15, 800, spacing=1),
    ]
    for i in range(5):
        x = 169 + i * 57
        parts += [
            f'<circle cx="{x+22}" cy="82" r="7" fill="{p["panel"]}"/>',
            rect(x+18, 44, 8, 41, p['star'], rx=4),
            rect(x+18, 50, 5, 33, p['ice'], rx=3, opacity=".55"),
            text(x+22, 149, ("M", "T", "W", "T", "F")[i], p["muted"], 12, 800, anchor="middle"),
            rect(x, 160, 44, 101, p["soft"], rx=8, opacity=".7"),
        ]
    for x, y, h, label, color in ((170, 162, 54, "CS", a), (227, 187, 68, "LAB", b),
                                  (284, 162, 34, "ML", p["gold"]), (341, 168, 63, "AI", a),
                                  (398, 196, 56, "OS", b)):
        parts += [
            rect(x, y, 42, h, color, rx=7, opacity=".22"),
            text(x+21, y+21, label, color, 13, 800, anchor="middle"),
        ]
    parts += [
        f'<g>{move("translate", "0 0;0 0;57 0;57 0;114 0;114 0;171 0;171 0", "0;.14;.22;.38;.46;.62;.7;1", 7.2, -1.4)}'
        f'{animate("opacity", "0;1;1;0", "0;.08;.9;1", 7.2, -1.4)}'
        f'<path d="M191 157v105" stroke="{a}" stroke-width="2" stroke-dasharray="3 5"/>'
        f'<circle cx="191" cy="156" r="4" fill="{a}"/></g></g>',
        '<g transform="rotate(5 446 240)">',
        rect(344, 196, 199, 114, "url(#glass)", rx=16, stroke="url(#rim)"),
        text(364, 224, "TO DO", p["text"], 14, 800, spacing=2),
        text(522, 224, "TODAY", p["muted"], 12, 700, anchor="end"),
    ]
    for i, label in enumerate(("Programming lab", "Course reading")):
        y = 238 + i*30
        color = (a, b)[i]
        parts += [
            rect(365, y, 15, 15, p['soft'], rx=4, stroke=color),
            text(393, y+12, label, p["text"], 14, 600),
            f'<path d="M369 {y+7}l3 4 9-11" fill="none" stroke="{color}" stroke-width="3" stroke-linecap="round" stroke-dasharray="22">'
            f'{animate("stroke-dashoffset", "22;22;0;0;22", "0;.21;.29;.94;1", 7.2, -1.4-i*3.7)}</path>',
        ]
    parts += [
        '</g><g transform="rotate(-30 116 215)">',
        f'<g>{move("translate", "0 -4;0 8;0 -4", "0;.5;1", 4.8)}',
        rect(102, 123, 28, 155, "url(#planet)", rx=9),
        '<path d="M102 151H130V277H102Z" fill="#94c3ff"/>'
        '<path d="M103 151H113V277H103Z" fill="#c7e3ff"/>'
        '<path d="M102 277H130L116 311Z" fill="#ffdeba"/><path d="M111 299H121L116 311Z" fill="#202650"/>'
        '<path d="M102 146H130" stroke="#fbeaff" stroke-width="9"/></g></g>',
    ]
    return "\n".join(parts)


def scene_sunson_oj(p, a, b):
    parts = [
        '<g transform="translate(429 139)">',
        '<circle r="135" fill="url(#aura)"/>',
        f'<circle r="96" fill="none" stroke="{a}" stroke-width="7" stroke-dasharray="1 7" opacity=".8">'
        f'{move("rotate", "0;360", "0;1", 58)}</circle>',
        f'<g>{move("translate", "0 5;0 -6;0 5", "0;.5;1", 4.8)}',
        '<path d="M-36-31H-75Q-77 28-26 34M36-31H75Q77 28 26 34M0 39V76" fill="none" stroke="#ffde93" stroke-width="10" stroke-linecap="round"/>',
        '<path d="M-51-48H51V-18Q45 41 0 52Q-45 41-51-18Z" fill="url(#planet)"/>',
        '<path d="M-52-48H52M-28 76H28" stroke="#fff3c9" stroke-width="11" stroke-linecap="round"/>',
        '<path d="M0-31 7-9 30-9 12 5 18 27 0 14-18 27-12 5-30-9-7-9Z" fill="#fff5d2"/>',
        '<path d="M0-31V-1L-30-9H-7Z" fill="white"/><path d="M0-1 18 27 0 14-18 27Z" fill="#ffca71"/>',
        '</g></g>',
        rect(73, 76, 254, 184, "url(#glass)", rx=15, stroke="url(#rim)"),
        text(94, 106, "001 / Python 3", a, 15, 800),
        line(94, 119, 303, 119, p["stroke"], 1),
        text(94, 147, "def solve(values):", p["text"], 17, 700),
        text(116, 174, "return sum(values)", b, 15, 600),
        reveal(text(94, 204, "print(solve(data))", p["text"], 16, 600), "typing", 93, 185, 185, 24, 6.8, -2.6),
        rect(104, 232, 394, 76, "url(#glass)", rx=16, stroke="url(#rim)"),
    ]
    for i, x in enumerate((125, 215, 305, 395)):
        start = -2.1 + i * .27
        parts += [
            rect(x, 248, 82, 44, p["soft"], rx=9),
            f'<g>{animate("opacity", "1;1;0;0;1", "0;.13;.21;.9;1", 6.8, start)}'
            f'{text(x+41, 274, f"#{i+1}", p["muted"], 15, 700, anchor="middle")}</g>',
            f'<g transform="translate({x+41} 270)"><g>'
            f'{move("scale", "1 .06;1 .06;1 1;1 1;1 .06", "0;.17;.26;.91;1", 6.8, start)}'
            f'{animate("opacity", "0;0;1;1;0", "0;.16;.25;.91;1", 6.8, start)}'
            f'{rect(-41, -22, 82, 44, b, rx=9, opacity=".21")}'
            f'<path d="M-28 0l5 5 9-10" fill="none" stroke="{b}" stroke-width="3" stroke-linecap="round"/>'
            f'{text(11, 6, "AC", b, 19, 800, anchor="middle")}</g></g>',
        ]
    return "\n".join(parts)


def scene_yunxi(p, a, b):
    parts = [
        '<defs>'
        '<linearGradient id="chassis" x2=".16" y2="1"><stop stop-color="#fbfeff"/><stop offset=".36" stop-color="#8cdfff"/>'
        '<stop offset=".71" stop-color="#6982ff"/><stop offset=".77" stop-color="#33448e"/><stop offset="1" stop-color="#152754"/></linearGradient>'
        '<pattern id="curb" width="52" height="8" patternUnits="userSpaceOnUse" patternTransform="skewX(-38)">'
        '<rect width="26" height="8" fill="#a9ebff"/><rect x="26" width="26" height="8" fill="#4a6de5"/></pattern></defs>',
        '<circle cx="427" cy="127" r="84" fill="url(#planet)"/>',
        '<path d="M325 128h203m-197 12h180m-192 14h195m-199 15h223" stroke="#62569a" stroke-width="4" opacity=".38"/>',
        '<path d="M332 126a95 95 0 0 1 190 0" stroke="#ffefc9" fill="none" stroke-dasharray="1 5" stroke-width="6"/>',
        '<path d="M0 233L53 223 91 200 113 205 147 187 210 220 243 202 282 185 310 201 331 186 364 172 393 187 436 176 479 150 505 153 570 112 600 120V268H0Z" fill="#243669"/>',
        '<path d="M0 245 72 217 151 239 216 226 289 243 365 204 419 196 500 166 520 172 600 138V274H0Z" fill="#162752"/>',
        '<path d="M0 261H600V360H0Z" fill="#0d1936"/>',
        '<path d="M0 266H600M0 287H600M0 336H600" stroke="#6f95ff" stroke-width="2" opacity=".8"/>',
        f'<g>{move("translate", "0 0;-52 0", "0;1", .28)}'
        '<path d="M0 277H652" stroke="url(#curb)" stroke-width="6"/></g>',
        f'<g>{move("translate", "0 0;-370 0", "0;1", 1.2)}'
        '<path d="M0 324h230m140 0h230m140 0h230M152 351h285m85 0h285" stroke="#7997e3" stroke-width="4" opacity=".4"/></g>',
        rect(89, 45, 208, 105, "url(#glass)", rx=14, stroke="url(#rim)"),
        text(109, 69, "TEAM  /  TRACK DRAW", p['muted'], 11, 700, spacing=1),
        f'<clipPath id="tracks">{rect(108, 121, 168, 23, "white", rx=3)}</clipPath>',
        '<g clip-path="url(#tracks)"><g>'
        + move("translate", "0 0;0 -23;0 -46;0 -46;0 -69", "0;.1;.24;.89;1", 6.8, -2.15)
        + "".join(text(109, 136+i*23, name, a, 12, 800, spacing=1) for i, name in
                  enumerate(("TRACK 01", "TRACK 02", "TRACK 03", "TRACK 01"))) + '</g></g>',
        f'<g>{animate("opacity", "1;0;0;1", "0;.5;.95;1", 6.8, -2.15, discrete=True)}'
        f'{text(108, 112, "04", p["text"], 36, 800)}</g>',
        f'<g opacity="0">{animate("opacity", "0;1;1;0", "0;.5;.95;1", 6.8, -2.15, discrete=True)}'
        f'{text(108, 112, "05", p["text"], 36, 800)}</g>',
        text(153, 112, ": 03", p["muted"], 34, 600),
        f'<path d="M249 117V84l28 6-7 7 6 9-27-6" fill="{b}" stroke="{b}" stroke-width="2"/>',
        f'<g>{animate("opacity", "0;0;1;1;0", "0;.51;.58;.86;1", 6.8, -2.15)}'
        f'{text(278, 136, "REPORT ↗", b, 11, 800, anchor="end")}</g>',
        f'<g>{move("translate", "-14 0;7 0;12 0;-8 0;-14 0", "0;.33;.5;.83;1", 6.8)}'
        '<ellipse cx="303" cy="300" rx="209" ry="9" fill="#060e24"/>',
        f'<g>{move("translate", "0 0;0 -2;0 0", "0;.5;1", .74)}'
        '<path d="M0 246H167M26 264H117M77 275H127" stroke="#a8e9ff" stroke-width="2"/>'
        '<path d="M106 220 85 205h57l-5 8h-17l12 15" fill="#789eff" stroke="#b2ddff" stroke-width="1.5"/>'
        '<path d="M102 274 94 232 181 213Q221 174 272 174H318Q339 175 392 218L457 232 492 249 505 277 494 285H116Z" fill="url(#chassis)" stroke="#b6efff" stroke-width="2"/>'
        '<path d="M203 218Q239 182 276 182H309Q343 185 376 218L298 220 283 187 287 220Z" fill="#152958"/>'
        '<path d="M213 215Q248 184 276 186L239 216M313 188 352 215H339Z" fill="#396095"/>'
        '<path d="M104 237 211 232 281 250 391 228 360 270 246 270Z" fill="#1c407d"/>'
        '<path d="M239 237 273 252 344 243 302 257 270 257Z" fill="#94ecff"/>'
        '<path d="M113 285H497l18-2-22 10H116Z" fill="#0b1531"/>'
        '<path d="M218 287H383M480 287h28" stroke="#8bdfff" stroke-width="3"/>'
        '<path d="M103 236H145l-18 8H103Z" fill="#ff94ae"/>'
        '<path d="M447 241 486 249 495 259 478 258Z" fill="#fffee6"/>'
        '<path d="M493 255 600 250V278L493 258" fill="#fff2d3" opacity=".27"/></g>',
    ]
    for x in (176, 426):
        parts += [
            f'<g transform="translate({x} 271)"><circle r="36" fill="#080f26" stroke="#344a80" stroke-width="2"/>'
            '<circle r="26" fill="#18294c" stroke="#90b1ff" stroke-width="3"/>'
            f'<g>{move("rotate", "0;360", "0;1", .95)}'
            + ''.join(f'<path d="M-3 0 -4-23 0-25 5 0Z" fill="#94d7ff" transform="rotate({angle})"/>'
                      for angle in range(0, 360, 60))
            + '</g><circle r="8" fill="#d5eaff"/><circle r="4" fill="#3855ac"/></g>'
        ]
    parts.append("</g>")
    return "\n".join(parts)


def scene_desktop_pet(p, a, b):
    # The same portrait appears in the importer, in the filmstrip, and on the desktop.
    return f'''<defs>
      <linearGradient id="hair" x2="0" y2="1"><stop stop-color="#514179"/><stop offset="1" stop-color="#282548"/></linearGradient>
      <linearGradient id="suit" x2=".28" y2="1"><stop stop-color="#c6c9ff"/><stop offset="1" stop-color="#786ed7"/></linearGradient>
      <g id="portrait">
        <path d="M-59 39Q-78-4-60-27Q-53-59-17-63Q49-78 63-29Q81-1 61 26L64 44Q-3 71-59 39" fill="url(#hair)" stroke="#9487d8" stroke-width="3"/>
        <path d="M-58 6Q-71 1-68 15T-50 27M58 6Q71 1 68 15T50 27" fill="#f09d99"/>
        <path d="M-56 7Q-59-37-2-38Q55-39 56 7Q57 51 0 51Q-57 51-56 7" fill="#ffdbbf"/>
        <path d="M-61 8Q-55-62 5-49Q51-44 62 9Q27-1 10-27Q9-12 15-5L-7-19Q-18-4-61 8Z" fill="url(#hair)"/>
        <path d="M-33-41q14-12 32-11m7 0 10 1" fill="none" stroke="#9182c2" stroke-linecap="round" stroke-width="4"/>
        <g fill="#332e54">{move("scale", "1 1;1 1;1 .06;1 1;1 1", "0;.72;.75;.78;1", 4.8)}
          <ellipse cx="-23" cy="12" rx="6" ry="9"/><ellipse cx="23" cy="12" rx="6" ry="9"/>
          <circle cx="-25" cy="9" r="2.5" fill="white"/><circle cx="21" cy="9" r="2.5" fill="white"/>
        </g>
        <ellipse cx="-37" cy="23" rx="8" ry="5" fill="#ff9f9c"/><ellipse cx="37" cy="23" rx="8" ry="5" fill="#ff9f9c"/>
        <path d="M-7 27Q0 35 7 27" fill="none" stroke="#893854" stroke-width="3" stroke-linecap="round"/>
        <path d="M-50-28l18 14m-17-3 9-13" stroke="#ffda8c" stroke-width="4" stroke-linecap="round"/>
        <use href="#glint" x="43" y="-24" fill="#ffefae"/>
      </g>
    </defs>
    <g transform="rotate(-6 184 168)">
      {rect(100, 62, 158, 173, "url(#glass)", rx=15, stroke="url(#rim)")}
      {rect(113, 75, 132, 118, "url(#haze)", rx=10)}
      <use href="#portrait" transform="translate(179 140) scale(.75)"/>
      {text(179, 211, "PORTRAIT", a, 13, 800, anchor="middle", spacing=2)}
    </g>
    <g transform="translate(73 223)">
      {rect(0, 0, 202, 84, "url(#glass)", rx=12, stroke="url(#rim)")}
      {''.join(f'<use href="#portrait" transform="translate({x} 35) rotate({r}) scale(.33)"/>' for x, r in [(40, -15), (101, 0), (162, 15)])}
      {rect(14, 7, 52, 52, a, rx=8, opacity=".23", motion=animate("x", "14;75;136;75;14", "0;.25;.5;.75;1", 4.8, discrete=True))}
      {rect(17, 67, 168, 3, p["soft"], rx=1)}
      {rect(17, 67, 117, 3, "url(#accent)", rx=1, motion=animate("width", "23;145;23", "0;.5;1", 4.8))}
    </g>
    <ellipse cx="400" cy="298" rx="83" ry="11" fill="#10172f" opacity=".46"/>
    <g transform="translate(400 147)">
      <g>{move("translate", "0 0;0 -7;0 0", "0;.5;1", 3.2)}
        <circle cy="-4" r="96" fill="url(#haze)" stroke="{p['star']}" stroke-opacity=".55" stroke-width="3"/>
        <path d="M-80-18A82 82 0 0 1-30-80" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="8" opacity=".78"/>
        <path d="M-23 112v21m46-21v21" stroke="#38325e" stroke-width="25" stroke-linecap="round"/>
        <path d="M-40 136h20m36 0h20" stroke="#edefff" stroke-width="20" stroke-linecap="round"/>
        <path d="M-37 71l-18 30" fill="none" stroke="#9999ec" stroke-width="22" stroke-linecap="round"/>
        <circle cx="-56" cy="103" r="12" fill="#ffdbbf"/>
        <g>{move("rotate", "0 41 74;-65 41 74;-41 41 74;-72 41 74;-44 41 74;0 41 74;0 41 74", "0;.14;.24;.34;.46;.65;1", 4.8)}
          <path d="M38 73L79 78" stroke="#9999ec" stroke-width="24" stroke-linecap="round"/>
          <circle cx="85" cy="79" r="14" fill="#ffdbbf"/>
        </g>
        <path d="M-44 114Q-49 29 0 31Q49 29 44 114Q0 133-44 114Z" fill="url(#suit)" stroke="#d8dcff" stroke-width="3"/>
        <rect x="-18" y="77" width="36" height="26" rx="7" fill="#514e9d"/>
        <circle cx="-7" cy="90" r="4" fill="#7af6ff"/><path d="M2 90h9" stroke="#ffc47e" stroke-width="4"/>
        <path d="M-44 49Q0 74 44 49" fill="none" stroke="#edeaff" stroke-width="14" stroke-linecap="round"/>
        <g>{move("rotate", "-6;5;-6", "0;.5;1", 4.8)}<use href="#portrait" transform="scale(1.12)"/></g>
      </g>
    </g>
    <path d="M270 117C226 172 285 245 413 209S579 77 495 95" stroke="#fff5cc" stroke-width="1.6" opacity=".74" fill="none"/>
    <use href="#glint" x="293" y="206" fill="#ffe5bf"/><use href="#glint" x="513" y="151" fill="#ffe5bf"/>'''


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


def scene_midnight_trace(p, a, b):
    # Two teams move between transfer stations above a night train.
    parts = [
        '<defs><pattern id="windows" width="13" height="17" patternUnits="userSpaceOnUse">'
        '<path d="M3 5h4v7H3Z" fill="#a2ccff" opacity=".45"/></pattern>'
        '<linearGradient id="beam"><stop stop-color="#ffeba2" stop-opacity=".7"/><stop offset="1" stop-color="#ffeba2" stop-opacity="0"/></linearGradient></defs>',
        '<circle cx="484" cy="91" r="52" fill="url(#planet)"/>',
        '<path d="M419 89H600L452 97H401M438 105H563L492 111H381" fill="#fff8ef" opacity=".67"/>',
        '<path d="M0 211H14V182H41V200H68V156H101V217H149V188H177V211H219V164H239V189H263V142H294V197H383V183H423V194H455V169H484V192H527V124H558V173H600V360H0Z" fill="#425b9c" opacity=".65"/>',
        '<defs><path id="blocks" d="M0 183H28V212H79V235H106V201H140V230H174V181H203V223H249V203H277V228H313V184H334V168H349V184H360V219H418V194H435V162H473V209H513V188H550V155H579V208H600V360H0Z"/></defs><use href="#blocks" fill="#172951"/>',
        '<use href="#blocks" fill="url(#windows)"/>',
        '<path d="M340 169V124M449 162V121M453 162V135M565 158V128" stroke="#324b7b" stroke-width="3"/>',
        '<path d="M341 127h.1M449 121h.1M565 128h.1" stroke="#ff9c96" stroke-linecap="round" stroke-width="5">'
        + animate('opacity','1;.25;1','0;.52;1',2.8) + '</path>',
        rect(38, 31, 178, 36, 'url(#glass)', rx=18, stroke='url(#rim)'),
        '<circle cx="60" cy="49" r="5" fill="#ff826d"/>',
        text(76, 54, 'MIDNIGHT TRACE', p['text'], 14, 700, spacing=1),
    ]
    routes = [
        ('M43 129H135L212 206H265L348 123H410L483 196H562', a,
         [(43,129),(106,129),(174,168),(237,206),(306.5,164.5),(379,123),(446,159),(512,196),(562,196)]),
        ('M70 221L123 168H174L259 83H347L379 123V195L409 225', b,
         [(70,221),(123,168),(216,126),(298,83),(379,172),(409,225)]),
    ]
    for path, color, stops in routes:
        parts += [
            f'<path d="{path}" fill="none" stroke="{color}" stroke-width="15" opacity=".2" stroke-linejoin="round"/>',
            f'<path d="{path}" fill="none" stroke="{color}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>',
        ]
        parts += [f'<circle cx="{x}" cy="{y}" r="5.5" fill="{p["panel"]}" stroke="{color}" stroke-width="3"/>' for x, y in stops]
    for x, y in ((174,168),(379,123)):
        parts += [f'<circle cx="{x}" cy="{y}" r="10" fill="#142644" stroke="#f5f9ff" stroke-width="3"/>',
                  f'<circle cx="{x}" cy="{y}" r="4" fill="#f5f9ff"/>']
    parts += ['<g transform="translate(379 123)">',
              f'<circle r="67" stroke="{a}" stroke-dasharray="2 6" stroke-width="2" fill="none" opacity=".65"/>',
              f'<path d="M0 0V-67A67 67 0 0 1 49-46Z" fill="{a}" opacity=".24">{move("rotate","0;360","0;1",5.4)}</path></g>']
    for i, (path, color, stops) in enumerate(routes):
        parts.append(f'''<g>
          <animateMotion path="{path}" keyPoints="0;.34;.34;.78;1;1" keyTimes="0;.24;.36;.73;.91;1"
            calcMode="linear" dur="{9-i}s" begin="{-4-i}s" repeatCount="indefinite"/>
          {animate("opacity", "0;1;1;0;0", "0;.04;.89;.95;1", 9-i, -4-i)}
          <circle r="20" fill="{color}" opacity=".24"/>
          <circle r="12" fill="{color}" stroke="#fff" stroke-width="2.2"/>
          <circle r="4" fill="#fff"/>
        </g>''')
    parts.append('''<path d="M0 295H600V310H0ZM-13 310H93L78 330V360H49V330ZM237 310H363L328 331V360H272V331ZM513 310H630L559 331V360H530V331Z" fill="#091633"/>
       <path d="M0 297H600M0 304H600M0 315H600" stroke="#5476ad" stroke-width="2"/>
       <g>''' + move('translate','-407 0;626 0','0;1',8.8,-4.2))
    parts.append('''<path d="M363 281L493 269V294H363Z" fill="url(#beam)"/>
       <path d="M0 287V262Q0 248 15 248H333Q348 248 357 263L371 282Q376 290 362 290H4Z" fill="#d4e7ff"/>
       <path d="M0 273H353L362 281H0Z" fill="#ec6779"/>
       <path d="M323 255H347L359 272H323Z" fill="#132344"/>
       <path d="M357 282h10" stroke="#fff6be" stroke-width="4"/>''')
    for x in (7, 112, 217):
        parts.append(rect(x, 255, 98, 15, '#1a325a', rx=3))
        for dx in (5, 26, 56, 77):
            parts.append(rect(x+dx, 258, 15, 9, '#ffdda0', rx=1))
        parts.append(f'<path d="M{x+46} 253V284M{x+100} 248V289" stroke="#466393" stroke-width="2"/>')
        parts.append(rect(x+5, 290, 82, 5, '#06152e', rx=2))
    parts.append('</g>')
    return '\n'.join(parts)


def scene_canvas_yearly_report(p, a, b):
    route = "M62 299H164Q181 299 181 283V269Q181 252 197 252H279Q298 252 298 229V209Q298 190 322 190H328"
    parts = [
        '<circle cx="181" cy="132" r="79" fill="url(#planet)"/>',
        '<path d="M0 163H290L66 175H0M72 181H173L103 186H50" fill="#fff1b8" opacity=".54"/>',
        '<path d="M43 245H252V254H43ZM58 234H235V245H58Z" fill="#94baff"/>',
        '<path d="M63 170H227V235H63Z" fill="#9e4b5d"/>',
        '<path d="M63 184H227M63 208H227" stroke="#e5968a" stroke-width="4"/>',
        '<path d="M54 165H236V174H54Z" fill="#e09360"/>',
        '<path d="M42 146Q70 153 91 132H199Q220 153 248 146L232 166H58Z" fill="#405994"/>',
        '<path d="M71 159L93 134M96 159L109 134M219 159L197 134M194 159L181 134" stroke="#849cdb" stroke-width="3"/>',
        '<path d="M85 144V104H205V144L194 155H96Z" fill="#ba6268"/>',
        '<path d="M94 114H196V139H94Z" fill="#3a3e6c" stroke="#f0bc88" stroke-width="2"/>',
        text(145, 133, "SJTU", "#ffdd96", 17, 800, anchor="middle", spacing=5),
        '<path d="M74 83Q106 92 123 66H167Q184 92 216 83L202 104H88Z" fill="#304e91"/>',
        '<path d="M80 101H210M115 69H175" stroke="#ffb980" stroke-width="4" stroke-linecap="round"/>',
        '<path d="M110 92L125 72M128 92L137 72M180 92L165 72M162 92L153 72" stroke="#7a9cd9" stroke-width="3"/>',
    ]
    for x, radius in ((89, 15), (145, 25), (201, 15)):
        parts.append(f'<path d="M{x-radius} 235V209a{radius} {radius} 0 0 1 {2*radius} 0V235" fill="#162956" stroke="#e7a373" stroke-width="4"/>')
    parts += [
        f'<path d="{route}" fill="none" stroke="{a}" stroke-width="10" opacity=".2"/>',
        f'<path d="{route}" fill="none" stroke="{a}" stroke-width="3"/>',
        f'<g><animateMotion path="{route}" keyPoints="0;0;.54;.54;1;1" keyTimes="0;.07;.36;.48;.72;1" calcMode="linear" dur="7s" begin="-4.8s" repeatCount="indefinite"/>'
        f'<circle r="15" fill="{b}" opacity=".3"/><circle r="8" fill="{b}"/></g>',
        '<path d="M327 153 438 80 549 153V294H327Z" fill="#42559c" stroke="#9dd0ff" stroke-width="2"/>',
        '<g transform="rotate(5 443 180)"><g>',
        move("translate", "0 27;0 27;0 -24;0 -24;0 27", "0;.6;.77;.92;1", 7, -4.8),
        rect(353, 90, 170, 167, "url(#glass)", rx=10, stroke="url(#rim)"),
        text(438, 123, "CANVAS", b, 18, 800, anchor="middle", spacing=4),
        text(438, 149, "2026 IN REVIEW", p["text"], 13, 800, anchor="middle", spacing=1),
        bars(376, 166, [127, 86, 110], p['stroke'], gap=11, height=4),
        '</g></g>',
        '<path d="M327 153L438 223 549 153V294H327Z" fill="#99ceff"/>',
        '<path d="M327 294L438 204 549 294Z" fill="#c4e2ff"/>',
        '<circle cx="438" cy="218" r="25" fill="url(#planet)" stroke="#fff3cb" stroke-width="3"/>',
        '<use href="#glint" transform="translate(438 218) scale(1.6)" fill="#fff9cf"/>',
    ]
    for x, y in ((62, 299), (181, 277), (246, 252), (298, 224)):
        parts.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{p["panel"]}" stroke="{a}" stroke-width="3"/>')
    return "\n".join(parts)


def scene_yanglegeyang(p, a, b):
    parts = [
        '<circle cx="414" cy="114" r="60" fill="url(#planet)"/>',
        '<path d="M338 108Q348 90 365 100Q392 72 415 103Q437 92 448 108Z" fill="#fff8df" opacity=".8"/>',
        '<path d="M81 95Q96 74 116 82Q142 39 177 81Q202 65 222 95Z" fill="#f6f6ff" opacity=".64"/>',
        '<path d="M0 239Q92 180 265 238T600 193V360H0Z" fill="#90cbcc"/>',
        '<path d="M0 303Q292 179 600 291V360H0Z" fill="#468798"/>',
        '<path d="M0 280Q350 362 600 249V360H0Z" fill="#305675"/>',
        '<path d="M0 328Q332 272 600 324V360H0Z" fill="#1b3755"/>',
        '<path d="M0 256 75 277M26 245V286M56 253V294M517 257 600 231M541 232V275M572 220V264" stroke="#fff2d9" stroke-width="9" stroke-linecap="round"/>',
    ]
    for i, (x, y, angle) in enumerate(((155, 183, -9), (300, 151, 0), (445, 183, 9))):
        parts += [
            f'<ellipse cx="{x}" cy="268" rx="61" ry="11" fill="#132f53" opacity=".36">'
            f'{animate("rx", "61;61;46;61;61", "0;.14;.31;.46;1", 5.8, -i*.28)}</ellipse>',
            f'<g transform="translate({x} {y}) rotate({angle})"><g>',
            move("translate", "0 5;0 5;0 -23;0 0;0 0;0 5", "0;.14;.31;.46;.83;1", 5.8, -i*.28),
            rect(-61, -54, 122, 139, "#5d73ba", rx=19),
            rect(-61, -62, 122, 139, "#a2b4ef", rx=19),
            rect(-61, -69, 122, 139, "#fff3dc", rx=19, stroke="#fffaff"),
            rect(-52, -60, 104, 121, "none", rx=13, stroke="#efbf99"),
            '<path d="M0-43 41 0 0 43-41 0Z" fill="#8267de"/>',
            '<path d="M0-43 41 0H0Z" fill="#b9baff"/><path d="M0-43V0H-41Z" fill="#8c9eff"/>',
            '<path d="M0 43V0H-41Z" fill="#6055bd"/><use href="#glint" transform="translate(0 0) scale(1.9)" fill="#fff9df"/>',
            '</g></g>',
        ]
    parts += [
        f'<g>{animate("opacity", ".2;.2;1;.2;.2", "0;.4;.55;.72;1", 5.8)}',
        '<use href="#glint" transform="translate(219 104) scale(1.6)" fill="#ffe4b2"/>',
        '<use href="#glint" transform="translate(390 117) scale(1.7)" fill="#fff9df"/>',
        '<use href="#glint" transform="translate(297 269) scale(1.5)" fill="#ffffc1"/></g>',
    ]
    return "\n".join(parts)


# Each entry provides a title, description, optional window title, and illustration.
SCENES = {
    "midnight-trace": ("Midnight Trace", "A midnight train passes beneath two teams pursuing each other on the metro map.", None, scene_midnight_trace),
    "canvas-yearly-report": ("SJTU Canvas Yearly Report 2026", "A route from the SJTU gate to a keepsake emerging from an envelope.", None, scene_canvas_yearly_report),
    "yanglegeyang": ("Zhu Le Ge Zhu", "An abstract illustration of three matching tiles.", None, scene_yanglegeyang),
    "rail": ("Trajectory railway planner", "An express train on a viaduct under a map of 12306 routes.", None, scene_rail),
    "cp-tester": ("CP Tester local judge", "C++ sample code with three local test results.", "CP TESTER / LOCAL JUDGE", scene_cp),
    "sunson-oj": ("Sunson Online Judge", "A trophy beside a Python submission and four test results.", None, scene_sunson_oj),
    "yunxi-gaming": ("YunXi Gaming", "A racing car under a track draw, team score and race report.", None, scene_yunxi),
    "desktop-pet": ("YingPet Studio", "A portrait becomes action frames and a waving Windows desktop pet.", None, scene_desktop_pet),
    "evidenceflow": ("EvidenceFlow", "Meeting audio, transcription, and AI minutes.", "EVIDENCEFLOW / MEETINGS", scene_evidenceflow),
    "canvas-helper": ("Canvas Helper for SJTU", "A spiral-bound course planner and a checklist of tasks.", None, scene_canvas_helper),
    "shizi": ("Shizi", "Image text recognition, editing, and document export.", "SHIZI / OCR", scene_shizi),
    "zhiye": ("Zhiye Course TA", "Course materials and answers with source links.", "ZHIYE / COURSE TA", scene_zhiye),
    "apk-preview": ("APK Preview", "Local APK inspection and interactive preview in VS Code.", None, scene_apk_preview),
    "extensions-cover": ("VS Code extensions", "Code modules snapping into the editor toolkit.", None, scene_extensions_cover),
    "software-cover": ("Software projects", "A desktop monitor and a phone with responsive layouts.", None, scene_software_cover),
    "redoc": ("ReDoc", "Course materials and source-linked notes.", "REDOC / NOTES", scene_redoc),
    "snap-solve": ("Snap Solve", "A screen selection converted into Markdown and an answer.", "SNAP SOLVE", scene_snap_solve),
    "qqspeed": ("QQ Speed Garage", "Tracks, race events, scores and local records.", "QQ SPEED GARAGE", scene_qqspeed),
    "codex": ("Codex Quota Rings", "Quota rings and status cards for five-hour and seven-day windows.", "CODEX QUOTA RINGS", scene_codex),
    "markdown": ("Markdown Preview and Compiler", "A source editor beside rendered Markdown and a PDF export badge.", None, scene_markdown),
    "shit-code": ("Shit Code Detector", "A 0–9 code style score beside traceable issue categories.", "SHIT CODE DETECTOR", scene_shit_code),
    "3820": ("3820 strategic analysis", "A strategic timeline with sourced question answering and data.", "3820 / STRATEGY", scene_3820),
    "ta": ("Zhiye TA Agent", "A textbook library beside answers with page references.", "ZHIYE TA AGENT", scene_ta),
    "salary": ("Teacher attendance and payroll", "Validated attendance rows beside a payroll export card.", "ATTENDANCE / PAYROLL", scene_salary),
    "guides": ("Beginner computing guides", "Three animated books for Markdown, Git, and WSL.", None, scene_guides),
    "documents": ("Open materials archive", "Presentations and research notes in an archive folder.", None, scene_documents),
    "hello-codex": ("Hello Codex quota launcher", "A five-hour quota status card beside daily schedule and manual send controls.", "HELLO! CODEX", scene_hello_codex),
}


def sky(name, p):
    rng = Random(name)
    parts = [
        rect(0, 0, 600, 360, "url(#sky)", rx=0),
        '<ellipse cx="460" cy="192" rx="350" ry="220" fill="url(#aura)"/>',
        '<ellipse cx="106" cy="252" rx="290" ry="244" fill="url(#haze)"/>',
    ]
    for i, size in enumerate((1, 1.8, 2.6)):
        stars = ''.join(f'M{rng.randrange(600)} {rng.randrange(240)}h.1' for _ in range(72 // (1+i)))
        parts.append(f'<path d="{stars}" stroke="{p["star"]}" stroke-width="{size}" '
                     f'stroke-linecap="round" opacity=".8">{animate("opacity", ".35;.95;.35", "0;.55;1", 4+i, -2*i)}</path>')
    for x, y in [(rng.randrange(45, 116), rng.randrange(34, 65)), (rng.randrange(476, 566), rng.randrange(63, 127))]:
        parts.append(f'<use href="#glint" x="{x}" y="{y}" fill="{p["star"]}"/>')
    for i, color in enumerate((p["peak"], p["ridge"], p["panel"])):
        y = 228 + i * 45
        coords = [(x, y + rng.randrange(-39, 20)) for x in range(-10, 640, 43)]
        ridge = []
        for (x0, y0), (x1, y1) in zip(coords, coords[1:]):
            ridge.extend([(x0, y0), (x0 + 14, (2*y0+y1)//3+rng.randrange(-9, 10))])
        ridge.append(coords[-1])
        outline = ' '.join(f'{x} {y}' for x, y in ridge)
        parts.append(f'<path d="M{outline}V360H-10Z" fill="{color}" opacity=".84"/>')
        if i == 0:
            parts.append(f'<path d="M{outline}" fill="none" stroke="{p["star"]}" opacity=".36"/>')
    return "\n".join(parts)


def window(content, header, p, a, b):
    # Header controls and toolbar are intentionally quiet at thumbnail sizes.
    return f'''<g transform="translate(0 -17)">
      <rect x="42" y="83" width="516" height="246" rx="20" fill="#041634" opacity=".15"/>
      <rect x="42" y="74" width="516" height="246" rx="20" fill="url(#glass)" stroke="url(#rim)"/>
      <circle cx="78" cy="92" r="4" fill="{a}"/>
      <circle cx="93" cy="92" r="4" fill="{b}"/>
      <circle cx="108" cy="92" r="4" fill="{p['gold']}"/>
      {text(300, 96, header, p['muted'], 11, 700, anchor='middle', spacing=1.5)}
      <path d="M499 92h10m7-4h8v8h-8z" stroke="{p['muted']}" fill="none" stroke-width="1.5"/>
      {content}
    </g>'''


def make_svg(name, theme):
    p = THEMES[theme]
    a, b = ACCENTS[name][0 if theme == "dark" else 1]
    title, desc, header, scene = SCENES[name]
    content = scene(p, a, b)
    if header:
        content = window(content, header, p, a, b)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" role="img" aria-labelledby="title desc">
  <style>:root {{ color-scheme: only {theme}; }}</style>
  <title id="title">{escape(title)}</title>
  <desc id="desc">{escape(desc)}</desc>
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="{p['zenith']}"/><stop offset=".6" stop-color="{p['sky']}"/><stop offset="1" stop-color="#ffcbbb"/></linearGradient>
    <linearGradient id="accent" x2=".8" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>
    <linearGradient id="glass" x2=".85" y2="1"><stop stop-color="{p['sub']}"/><stop offset=".6" stop-color="{p['panel']}"/><stop offset="1" stop-color="{p['panel']}" stop-opacity=".92"/></linearGradient>
    <linearGradient id="rim" x2=".8" y2="1"><stop stop-color="{p['star']}"/><stop offset=".38" stop-color="{a}" stop-opacity=".3"/><stop offset="1" stop-color="{b}" stop-opacity=".65"/></linearGradient>
    <radialGradient id="aura"><stop stop-color="{a}" stop-opacity="{p['glow']}"/><stop offset="1" stop-color="{a}" stop-opacity="0"/></radialGradient>
    <radialGradient id="haze"><stop stop-color="{b}" stop-opacity="{p['glow']}"/><stop offset="1" stop-color="{b}" stop-opacity="0"/></radialGradient>
    <radialGradient id="planet" cx=".32" cy=".2" r=".8"><stop stop-color="#fffbe6"/><stop offset=".38" stop-color="#ffdda2"/><stop offset=".88" stop-color="#ff99aa"/><stop offset="1" stop-color="#b9a5ff"/></radialGradient>
    <path id="glint" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11Z"/>
  </defs>
  {sky(name, p)}
  {content}
</svg>'''


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for project in SCENES:
        for mode in THEMES:
            (OUT / f"{project}-visual-{mode}.svg").write_text(make_svg(project, mode) + "\n")
