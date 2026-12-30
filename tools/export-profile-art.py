#!/usr/bin/env python3
"""Export the site's illustrations to the sibling Markdown profile, without a CDN."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
from runpy import run_path
from shutil import copyfile, which
from subprocess import check_output

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
PROJECTS = ('yunxi-gaming', 'desktop-pet', 'sunson-oj', 'canvas-helper',
            'markdown', 'rail', 'canvas-yearly-report', 'guides', 'documents')


def data_uri(payload, mime):
    return f'data:{mime};base64,' + base64.b64encode(payload).decode('ascii')


def banner_sky(light):
    sky = ASSETS / 'sky' / ('day.webp' if light else 'night.webp')
    # Export only the visible part of the 1200 × 600 landscape at y = -42.
    if which('ffmpeg'):
        payload = check_output([
            'ffmpeg', '-v', 'error', '-i', str(sky),
            '-vf', 'scale=1200:600:flags=lanczos,crop=1200:472:0:42',
            '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6',
            # The webp muxer cannot backfill RIFF sizes on a non-seekable pipe.
            '-f', 'image2pipe', 'pipe:1',
        ])
        height, y = 472, 0
    else:
        payload = sky.read_bytes()
        height, y = 600, -42
    src = data_uri(payload, 'image/webp')
    return f'<image xlink:href="{src}" width="1200" height="{height}" y="{y}"/>'


def title_font(style, text):
    path = ASSETS / 'fonts' / f'cormorant-600-{style}.woff2'
    # Optional fonttools[woff] keeps only the glyphs needed for the name.
    try:
        from fontTools.subset import Subsetter
        from fontTools.ttLib import TTFont, woff2
    except ImportError:
        woff2 = None
    if not woff2 or not woff2.haveBrotli:
        return data_uri(path.read_bytes(), 'font/woff2')
    output = BytesIO()
    with TTFont(path, recalcTimestamp=False) as font:
        subset = Subsetter()
        subset.populate(text=text)
        subset.subset(font)
        font.save(output)
    return data_uri(output.getvalue(), 'font/woff2')


def banner(light):
    # SVGs loaded by Markdown readers cannot rely on external image or font requests.
    roman = title_font('normal', 'Hanfeng ')
    italic = title_font('italic', 'Lin')
    logo = (ASSETS / 'logo-motion.svg').read_text(encoding='utf-8')
    compass = logo[logo.index('<defs>'):logo.index('</svg>')]
    paper, ink, accent, blue = (
        ('#edf5ff', '#0b2147', '#8e5015', '#144d92') if light else
        ('#040e23', '#f6f8ff', '#ffdfa1', '#a1d9ff'))
    sentences = ('Student @ SJTU Zhiyuan College', 'Building plugins and useful software',
                 'Explore → Build → Share')
    # The first caption stays readable even in renderers without SMIL.
    captions = []
    for index, sentence in enumerate(sentences):
        values = ('1;1;0;0;0;0;0;1', '0;0;1;1;0;0;0;0', '0;0;0;0;1;1;0;0')[index]
        captions.append(f'''<text x="107" y="352" opacity="{values[0]}">{sentence}
        <animate attributeName="opacity" dur="12s" repeatCount="indefinite"
          values="{values}" keyTimes="0;.29;.335;.62;.665;.95;.98;1"/>
      </text>''')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="1200" height="472" viewBox="0 0 1200 472" role="img" aria-labelledby="name">
  <title id="name">Hanfeng Lin · _serendipity · Less is More</title>
  <style>
    @font-face {{font-family:Title;src:url("{roman}") format("woff2");font-weight:600}}
    @font-face {{font-family:Title;src:url("{italic}") format("woff2");font-weight:600;font-style:italic}}
  </style>
  <defs>
    <clipPath id="cover"><rect width="1200" height="472" rx="28"/></clipPath>
    <linearGradient id="haze">
      <stop stop-color="{paper}" stop-opacity=".76"/>
      <stop offset=".44" stop-color="{paper}" stop-opacity=".53"/>
      <stop offset=".69" stop-color="{paper}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="tail"><stop stop-color="{blue}" stop-opacity="0"/><stop offset="1" stop-color="{ink}"/></linearGradient>
    <path id="star" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"/>
  </defs>
  <g clip-path="url(#cover)" fill="{ink}">
    <rect width="1200" height="472" fill="{paper}"/>
    {banner_sky(light)}
    <rect width="1200" height="472" fill="url(#haze)"/>
    <g transform="rotate(-20 894 139)" fill="{accent}">
      <circle r="8" opacity=".35"><animateMotion dur="28s" repeatCount="indefinite" path="M589 139a305 66 0 1 0 610 0a305 66 0 1 0-610 0"/></circle>
      <circle r="3.5"><animateMotion dur="28s" repeatCount="indefinite" path="M589 139a305 66 0 1 0 610 0a305 66 0 1 0-610 0"/></circle>
    </g>
    <g fill="{ink}">
      <use xlink:href="#star" x="717" y="53"><animate attributeName="opacity" values="1;.1;1" dur="3.6s" repeatCount="indefinite"/></use>
      <use xlink:href="#star" x="1065" y="221"><animate attributeName="opacity" values=".2;1;.2" dur="5s" repeatCount="indefinite"/></use>
      <use xlink:href="#star" x="572" y="278"><animate attributeName="opacity" values=".3;.95;.3" dur="4s" repeatCount="indefinite"/></use>
      <g opacity="0">
        <animateMotion dur="12s" repeatCount="indefinite" path="M-20 16L1390 354"/>
        <animate attributeName="opacity" values="0;.86;.86;0;0" keyTimes="0;.04;.87;.96;1" dur="12s" repeatCount="indefinite"/>
        <path d="M-113-27L0 0" stroke="url(#tail)" stroke-width="2"/><circle r="2.5"/>
      </g>
    </g>
    <g transform="translate(50 39) scale(.78)">{compass}</g>
    <text x="137" y="83" font-family="Arial,sans-serif" font-size="26" font-weight="600">_serendipity</text>
    <g font-family="Title,Georgia,serif" font-size="110" font-weight="600" letter-spacing="-3">
      <text x="60" y="256">Hanfeng <tspan fill="{accent}" font-style="italic">Lin</tspan></text>
    </g>
    <g font-family="Consolas,monospace" font-size="23" fill="{blue}">
      <text x="65" y="352" font-weight="bold" fill="{accent}">&gt;_</text>
      {''.join(captions)}
    </g>
    <path d="M66 413h46" stroke="{accent}" stroke-width="2"/>
    <text x="127" y="419" font-family="Arial,sans-serif" font-size="16" font-weight="bold" letter-spacing="5" fill="{accent}">LESS IS MORE</text>
  </g>
</svg>
'''


def skills_panel(theme, extras):
    source = (ASSETS / f'skills-{theme}.svg').read_text(encoding='utf-8')
    panel = '\n'.join(line.rstrip() for line in source.strip().splitlines()) + '\n'
    if not extras.is_dir():
        return panel
    # Pack the profile's seven standalone icons into a centered third row.
    icons = []
    for i, name in enumerate(('windows11', 'gcc', 'jupyter', 'origin', 'labview', 'geogebra', 'mermaid')):
        path = extras / (name + ('.png' if name == 'origin' else '.svg'))
        if theme == 'dark' and (dark := extras / f'{name}-dark.svg').is_file():
            path = dark
        uri = data_uri(path.read_bytes(), 'image/png' if path.suffix == '.png' else 'image/svg+xml')
        icons.append(f'  <image x="{188 + 300 * i}" y="640" width="180" height="180" xlink:href="{uri}"/>')
    panel = panel.replace('height="104.25" viewBox="0 0 2356 556"', 'height="156" viewBox="0 0 2356 832"', 1)
    return panel.removesuffix('</svg>\n') + '\n'.join(icons) + '\n</svg>\n'


def export(directory):
    (directory / 'projects').mkdir(parents=True, exist_ok=True)
    for theme in ('dark', 'light'):
        hero = 'hero-light.svg' if theme == 'light' else 'hero.svg'
        (directory / hero).write_text(banner(theme == 'light'), encoding='utf-8')
        panel = skills_panel(theme, directory / 'skills-extra')
        (directory / f'skills-{theme}.svg').write_text(panel, encoding='utf-8')
        for name in PROJECTS:
            path = f'projects/{name}-visual-{theme}.svg'
            copyfile(ASSETS / path, directory / path)
    for name in ('games', 'arts', 'sports'):
        copyfile(ASSETS / f'beyond-{name}.svg', directory / f'beyond-{name}.svg')
    # GitHub scales images to fit the README. Wrap development projects below the awards.
    render = run_path(str(Path(__file__).with_name('generate-timeline.py')))['render']
    for lang, suffix in (('zh', ''), ('en', '-en')):
        for theme in ('dark', 'light'):
            name = f'timeline-medals-subtle{suffix}-{theme}.svg'
            (directory / name).write_text(render(lang, theme, profile=True), encoding='utf-8')
    license_file = 'cormorant-LICENSE.txt'
    copyfile(ASSETS / 'fonts' / license_file, directory / license_file)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('profile', type=Path, help='Checkout of the GitHub profile repository')
    args = parser.parse_args()
    export(args.profile / 'assets')
