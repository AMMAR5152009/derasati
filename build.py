"""Writes index.html and one page per app from apps.json and each app's version file.

Run it after changing apps.json or publishing a version:  python3 build.py
To add an app: put its files in a folder of its own (say apps/my-app/), give it
an entry in apps.json whose paths start with that folder, and run this again.
An app's own files are never touched, so one app cannot affect another.
"""
import hashlib, json, pathlib
here = pathlib.Path(__file__).parent
data = json.loads((here / 'apps.json').read_text('utf-8'))
apps, owner = data['apps'], f'<bdi dir="ltr">{data["store"]}</bdi>'
HOME = 'https://ammar5152009.github.io/derasati/'
stamp = lambda f: f'{f}?v={hashlib.sha256((here / f).read_bytes()).hexdigest()[:8]}'
ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{}"/></svg>'
DOWN = ICON.format('M12 3v12m-5-5 5 5 5-5M4 20h16')

for a in apps:
    v = json.loads((here / a['version']).read_text('utf-8'))
    a['v'], a['mb'], a['page'] = v['name'], round(v['size'] / 1e6), a['id'] + '.html'

def get(a, text):
    return f'<a class="btn get" href="{a["apk"]}" download{" data-count" if a.get("counted") else ""}>{DOWN}{text}</a>'

def page(file, title, about, share, icon, body):
    links = [('./#apps', 'كل التطبيقات')] + [(a['page'], a['name']) for a in apps] + [
        ('./#how', 'كيف تثبّت تطبيقًا'), ('privacy.html', 'سياسة خصوصية دِرَاسَتِي')]
    nav = ''.join(f'<a href="{h}">{t}</a>' for h, t in links) + '<a href="admin.html" rel="nofollow">إعدادات المطور</a>'
    (here / file).write_text(f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'; connect-src https://qbssgjdkqwqpoogcgnpc.supabase.co; form-action 'none'; base-uri 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{about}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{about}">
<meta property="og:image" content="{HOME}{share}">
<meta property="og:url" content="{HOME}{'' if file == 'index.html' else file}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#22060e">
<link rel="icon" href="{icon}">
<link rel="preload" href="ElMessiri-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{stamp('store.css')}">
</head><body>
<a class="brand" href="./">متجر {owner}</a>
<details class="menu"><summary aria-label="القائمة">{ICON.format('M4 7h16M4 12h16M4 17h16')}{ICON.format('M5 5l14 14M19 5 5 19')}</summary><nav aria-label="القائمة">{nav}</nav></details>
{body}
<script src="{stamp('site.js')}"></script>
</body></html>
''', 'utf-8')

def hero(a, buttons):
    wide = f'<source media="(min-width:800px)" srcset="{a["art_wide"]}">' if a.get('art_wide') else ''
    return f'''<header class="hero"><picture>{wide}<img src="{a['art']}" alt="{a.get('art_alt', '')}" fetchpriority="high"></picture>
<div><h1>{a['name']}</h1><p>{a['line']}</p><div class="bs">{buttons}</div></div></header>'''

def steps(title, after=''):
    return f'''<section id="how" class="x how"><h2>{title}</h2><ol>
<li><h3>اضغط «نزّل»</h3><p>إذا سألك المتصفح عن الملف، اختر التنزيل على أي حال.</p></li>
<li><h3>افتح الملف</h3><p>تجده في الإشعارات أو في مجلد التنزيلات.</p></li>
<li><h3>اسمح بالتثبيت</h3><p>يطلبها الهاتف مرة واحدة، لأن التطبيق ليس على متجر Google Play. اضغط «تثبيت»{'، ' + after if after else '.'}</p></li></ol>
<div class="qr"><img src="qr.svg" alt="رمز QR يفتح المتجر" width="112" height="112"><p>أنت على كمبيوتر؟ وجّه كاميرا هاتفك إلى الرمز لتفتح المتجر وتنزّل التطبيق.</p></div></section>'''

def foot(extra=(), policy=True):
    return f'<footer class="x"><div><strong>تطوير {owner}</strong>{PRIVACY if policy else ""}</div>{"".join(f"<p>{e}</p>" for e in extra)}</footer>'

PRIVACY = '<a href="privacy.html">سياسة خصوصية دِرَاسَتِي</a>'
first = apps[0]
posters = ''.join(f'<li><a class="po" href="{a["page"]}"><img src="{a["art"]}" alt=""><span>{a["name"]}</span></a></li>' for a in apps)
posters += ''.join(f'<li class="po soon c{i % 4 + 1}"><span>قريبًا</span></li>' for i in range(max(0, data['places'] - len(apps))))
page('index.html', f'متجر {data["store"]}', f'تطبيقات أندرويد من {data["store"]}، تنزّلها مباشرة ومجانًا.', 'store-share.jpg', 'store.svg',
     hero(first, get(first, 'نزّل') + f'<a class="btn b2" href="{first["page"]}">التفاصيل</a>')
     + f'<main><section id="apps"><h2>كل التطبيقات</h2><ul class="row" tabindex="0" aria-label="كل التطبيقات">{posters}</ul></section>{steps("كيف تثبّت أي تطبيق")}</main>' + foot())

for a in apps:
    kind = a.get('kind', 'التطبيق')
    facts = [('النسخة', a['v']), ('الحجم', f'{a["mb"]} م.ب'), ('أندرويد', a['android']), ('السعر', a['price'])]
    b = hero(a, get(a, 'نزّل ' + kind)) + '<main><dl>' + ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts) + '</dl>'
    if a.get('shots'):
        b += '<section id="see"><h2>من داخل ' + kind + '</h2><div class="row ph" tabindex="0" role="region" aria-label="صور من ' + kind + '">' + ''.join(f'<img src="{s}" alt="{t}" width="640" height="1387">' for s, t in a['shots']) + '</div></section>'
    if a.get('features'):
        b += '<section id="trip" class="x"><h2>ما الذي ستجده فيه</h2><div class="cards">' + ''.join(f'<article><img src="{s}" alt="" width="640" height="1387" loading="lazy"{' class="mid"' if mid else ""}><h3>{t}</h3><p>{p}</p></article>' for s, t, p, *mid in a['features']) + '</div></section>'
    if a.get('video'):
        b += f'<section id="film" class="x film"><h2>شاهد الإعلان</h2><video controls preload="none" playsinline poster="{a["video"][1]}" src="{a["video"][0]}" aria-label="إعلان {a["name"]}"></video></section>'
    b += steps(a.get('how', 'كيف تثبّته'), a.get('after_install', ''))
    if a.get('questions'):
        b += '<section id="ask" class="x ask"><h2>أسئلة قبل التنزيل</h2>' + ''.join(f'<details><summary>{q}{ICON.format("M6 9l6 6 6-6")}</summary><p>{t}</p></details>' for q, t in a['questions']) + '</section>'
    page(a['page'], a['name'], a['line'], a.get('share', 'store-share.jpg'), a['icon'], b + '</main>' + foot(a.get('credits', ()), a is first))
