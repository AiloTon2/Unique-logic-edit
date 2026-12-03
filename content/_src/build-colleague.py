#!/usr/bin/python3
"""Rebuild the colleague site (index-colleague.html + *-prev.html) from the live pages.

- Service pages: full copy of the live page, links rewritten into the colleague set.
- About / blog / contact / legal / free-trial pages: body kept as-is; only the top bar,
  mobile menu and footer are replaced with the ones from index.html.
"""
import re
import sys

SERVICE = [
    'seo-services', 'ai-seo-services', 'local-seo-services', 'seo-audit-services',
    'sem-services', 'meta-ads', 'baidu-ads',
    'press-release', 'orm-services', 'social-listening',
    'thought-leadership', 'content-marketing-services', 'copywriting',
    'social-media-services', 'short-video-production', 'kol-marketing',
    'web-design-services', 'landing-page-design', 'graphic-design',
    'xiaohongshu-marketing', 'wechat-marketing', 'douyin-marketing',
    'ecommerce-services',
]
STATIC = [
    'about-us', 'blog', 'blog-article-1', 'contact', 'privacy-policy',
    'terms-and-conditions', 'seo-geo-free-trial', 'seo-geo-thank-you',
]
COLLEAGUE = set(SERVICE + STATIC)

LINK_RE = re.compile(r'(["\']|&quot;)(\./)?([a-z0-9-]+)\.html')


def colleagueize(html):
    def rep(m):
        quote, _, name = m.groups()
        if name == 'index':
            return f'{quote}index-colleague.html'
        if name in COLLEAGUE:
            return f'{quote}{name}-prev.html'
        return m.group(0)
    return LINK_RE.sub(rep, html)


def find_block(html, open_re, tag):
    """Return (start, end) of the first element matching open_re, balancing nested <tag>."""
    m = re.search(open_re, html)
    if not m:
        return None
    depth = 0
    for t in re.finditer(rf'<(/?){tag}\b[^>]*>', html[m.start():]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            return m.start(), m.start() + t.end()
    raise ValueError(f'unbalanced <{tag}>')


BLOCKS = [
    (r'<nav class="nav[" ]', 'nav'),
    (r'<div class="mobile-menu[" ]', 'div'),
    (r'<footer class="footer[" ]', 'footer'),
]


def chrome_from(html):
    out = []
    for open_re, tag in BLOCKS:
        span = find_block(html, open_re, tag)
        out.append(html[span[0]:span[1]] if span else None)
    return out


def replace_chrome(html, chrome):
    for (open_re, tag), new in zip(BLOCKS, chrome):
        span = find_block(html, open_re, tag)
        if span:
            html = html[:span[0]] + new + html[span[1]:]
    return html


def main():
    home = open('index.html', encoding='utf-8').read()
    chrome = [colleagueize(b) for b in chrome_from(home)]
    if None in chrome:
        sys.exit('index.html is missing a nav, mobile menu or footer block')

    open('index-colleague.html', 'w', encoding='utf-8').write(colleagueize(home))
    print('index-colleague.html  <- index.html')

    for name in SERVICE:
        live = open(f'{name}.html', encoding='utf-8').read()
        page = replace_chrome(colleagueize(live), chrome)
        open(f'{name}-prev.html', 'w', encoding='utf-8').write(page)
        print(f'{name}-prev.html  <- {name}.html')

    for name in STATIC:
        path = f'{name}-prev.html'
        page = open(path, encoding='utf-8').read()
        new = replace_chrome(colleagueize(page), chrome)
        if new != page:
            open(path, 'w', encoding='utf-8').write(new)
            print(f'{path}  chrome updated')


if __name__ == '__main__':
    main()
