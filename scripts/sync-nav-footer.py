#!/usr/bin/env python3
"""Keep the top bar (nav), mobile menu and footer identical on every page.

Source of truth: content/_src/index.html (its nav, mobile menu and footer).
Usage:
  python3 scripts/sync-nav-footer.py --check   # list pages that differ (exit 1 if any)
  python3 scripts/sync-nav-footer.py           # copy index.html's blocks into every page
                                               # (each page keeps its own "active" link)
Needs: pip install beautifulsoup4 lxml
Skipped on purpose: index.html, *-prev.html, archive copies, case-study snippet, landing pages.
"""
import re,glob,html,sys,json,os
try:
    from bs4 import BeautifulSoup
except ImportError:
    print('beautifulsoup4 / lxml not installed - skipped nav/footer check')
    sys.exit(0)
def txt(x):
    return re.sub(r'\s+',' ',BeautifulSoup(html.unescape(x),'lxml').get_text(' ')).strip()
def lang_text(el,lang):
    a=el.get('data-i18n-'+lang)
    if a is not None: return txt(a)
    a=el.get('data-i18n-html-'+lang)
    if a is not None: return txt(a)
    return None
def sig_a(el):
    return (el.get('href','').split('?')[0],
            lang_text(el,'hant'),lang_text(el,'en'),lang_text(el,'hans'),
            txt(el.decode_contents()) if not any(el.get(k) for k in ('data-i18n-html-hant','data-i18n-html-en')) else '',
            el.get('data-lang-only') or el.get('data-lang-hide') and 'hide:'+el.get('data-lang-hide') or '')
def region_sig(root):
    out=[]
    for el in root.find_all(['a','button','span','p','h4','h3','li','div']):
        if el.name=='a':
            out.append(('a',)+sig_a(el))
        elif el.name in('h4','h3','button') or (el.name in ('p','span') and any(el.get(k) for k in ('data-i18n-hant','data-i18n-en','data-i18n-hans'))):
            out.append((el.name,lang_text(el,'hant'),lang_text(el,'en'),lang_text(el,'hans'),txt(el.decode_contents())[:60]))
    return out
def get(f):
    s=open(f,encoding='utf-8').read()
    soup=BeautifulSoup(s,'lxml')
    nav=soup.find('nav',class_='nav')
    mob=soup.find('div',class_='mobile-menu')
    ft=soup.find('footer',class_='footer')
    return {'nav':region_sig(nav) if nav else None,'mobile':region_sig(mob) if mob else None,'footer':region_sig(ft) if ft else None}
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','content','_src'))
EXCLUDE_PREFIX=('index-','ai-seo-services-0','ai-seo-services-be','case-study','seo-geo-free','seo-geo-thank')
DRY = '--check' in sys.argv
idx=open('index.html',encoding='utf-8').read()

def find_nav(s):
    m=re.search(r'<nav class="nav[^"]*"[^>]*>',s)
    if not m: return None
    e=s.find('</nav>',m.start())+len('</nav>')
    return (m.start(),e)
def find_footer(s):
    m=re.search(r'<footer class="footer[^"]*"[^>]*>',s)
    if not m: return None
    e=s.find('</footer>',m.start())+len('</footer>')
    return (m.start(),e)
def find_mobile(s):
    m=re.search(r'<div class="mobile-menu"[^>]*>',s)
    if not m: return None
    pos=m.end(); depth=1
    for t in re.finditer(r'<div\b|</div>',s[pos:]):
        depth+= 1 if t.group(0)=='<div' else -1
        if depth==0:
            return (m.start(), pos+t.end())
    raise SystemExit('unbalanced mobile')
CAN={}
for k,fn in (('nav',find_nav),('mobile',find_mobile),('footer',find_footer)):
    a,b=fn(idx); CAN[k]=idx[a:b]
TAG=re.compile(r'<(a|button)\b[^>]*>')
def set_active(tag,on):
    def f(m):
        cls=m.group(1).split()
        cls=[c for c in cls if c!='active']
        if on: cls.append('active')
        return 'class="%s"'%' '.join(cls)
    if 'class="' in tag:
        return re.sub(r'class="([^"]*)"',f,tag,count=1)
    return tag
def states(block):
    return [bool(re.search(r'class="[^"]*\bactive\b',m.group(0))) for m in TAG.finditer(block)]
def apply_states(block,st):
    it=iter(st)
    return TAG.sub(lambda m:set_active(m.group(0),next(it)),block)
def explicit(block,kind,page):
    # mark only the page's own top-level link
    def f(m):
        t=m.group(0)
        hrefm=re.search(r'href="([^"]*)"',t)
        cls=re.search(r'class="([^"]*)"',t)
        on = bool(hrefm and cls and hrefm.group(1)==page and any(c in cls.group(1).split() for c in (('nav-link',) if kind=='nav' else ('mobile-link',))))
        return set_active(t,on) if cls and 'lang-btn' not in cls.group(1) else t
    return TAG.sub(f,block)

REF=get('index.html')
STALE_EXPLICIT={'blog.html':'blog.html'}
report=[]
for f in sorted(glob.glob('*.html')):
    if 'prev' in f or f.startswith(EXCLUDE_PREFIX) or f=='index.html': continue
    s=open(f,encoding='utf-8').read()
    g=get(f)
    new=s; changed=[]
    # work from the end of the document backwards so offsets stay valid
    spans={}
    for k,fn in (('nav',find_nav),('mobile',find_mobile),('footer',find_footer)):
        spans[k]=fn(s)
    ops=[]
    for k in ('nav','mobile','footer'):
        if g[k]==REF[k]: continue   # already identical in text and structure
        sp=spans[k]
        if sp is None:
            ops.append((k,None)); continue
        old=s[sp[0]:sp[1]]
        blk=CAN[k]
        if k in ('nav','mobile'):
            kind=k
            if f in ('blog.html',) or g[k] is None or len(get_struct:=[1])==0:
                pass
            ost=states(old)
            nst_len=len(TAG.findall(blk))
            if f in STALE_EXPLICIT or len(ost)!=nst_len:
                blk=explicit(blk,kind,STALE_EXPLICIT.get(f,'__none__'))
                note='explicit'
            else:
                blk=apply_states(blk,ost); note='positional'
        else:
            note='plain'
        ops.append((k,(sp,blk,note)))
    # handle missing blocks (privacy/terms): insert
    out=s
    for k,v in sorted([o for o in ops if o[1] is not None],key=lambda o:-o[1][0][0]):
        (a,b),blk,note=v[0],v[1],v[2]
        out=out[:a]+blk+out[b:]; changed.append((k,note))
    for k,v in ops:
        if v is None:
            if k=='mobile':
                m=find_nav(out); blk=explicit(CAN['mobile'],'mobile','__none__')
                out=out[:m[1]]+'\n\n  <!-- Mobile Menu -->\n  '+blk+'\n'+out[m[1]:]; changed.append((k,'inserted'))
            elif k=='footer':
                i=out.find('<script src="script.js')
                out=out[:i]+CAN['footer']+'\n\n  '+out[i:]; changed.append((k,'inserted'))
            elif k=='nav':
                changed.append((k,'MISSING!'))
    if changed:
        report.append((f,changed))
        if not DRY: open(f,'w',encoding='utf-8').write(out)
for r in report: print(r)
print(len(report),'pages',('differ' if DRY else 'updated'))
if DRY and report: sys.exit(1)
