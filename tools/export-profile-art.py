#!/usr/bin/env python3
"""Export the site's illustrations to the sibling Markdown profile, without a CDN."""
import argparse
import base64
from pathlib import Path
from shutil import copyfile

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
PROJECTS = ('yunxi-gaming', 'desktop-pet', 'sunson-oj', 'canvas-helper',
            'markdown', 'rail', 'guides', 'documents')


def data_uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode((ASSETS / path).read_bytes()).decode('ascii')


def banner(light):
    # SVGs loaded by Markdown readers cannot rely on external image or font requests.
    photo = data_uri('sky/day.webp' if light else 'sky/night.webp', 'image/webp')
    roman = data_uri('fonts/cormorant-600-normal.woff2', 'font/woff2')
    italic = data_uri('fonts/cormorant-600-italic.woff2', 'font/woff2')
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
    <image xlink:href="{photo}" width="1200" height="600" y="-42"/>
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


def export(directory):
    (directory / 'projects').mkdir(parents=True, exist_ok=True)
    for theme in ('dark', 'light'):
        hero = 'hero-light.svg' if theme == 'light' else 'hero.svg'
        (directory / hero).write_text(banner(theme == 'light'), encoding='utf-8')
        skills = ASSETS / f'skills-{theme}.svg'
        lines = skills.read_text(encoding='utf-8').strip().splitlines()
        (directory / skills.name).write_text('\n'.join(line.rstrip() for line in lines) + '\n', encoding='utf-8')
        for name in PROJECTS:
            path = f'projects/{name}-visual-{theme}.svg'
            copyfile(ASSETS / path, directory / path)
    for name in ('games', 'arts', 'sports'):
        copyfile(ASSETS / f'beyond-{name}.svg', directory / f'beyond-{name}.svg')
    for source in ASSETS.glob('timeline-medals-subtle-*.svg'):
        # Markdown has no landscape under the timeline, so use its own opaque sky.
        svg = source.read_text(encoding='utf-8').replace('fill="url(#sky)" fill-opacity=".38"', 'fill="url(#sky)"')
        (directory / source.name).write_text(svg, encoding='utf-8')
    license_file = 'cormorant-LICENSE.txt'
    copyfile(ASSETS / 'fonts' / license_file, directory / license_file)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('profile', type=Path, help='Checkout of the GitHub profile repository')
    args = parser.parse_args()
    export(args.profile / 'assets')
