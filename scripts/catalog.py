"""Rebuild the two static music views from scripts/catalog.json."""
import json, re
from html import escape
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

root = Path(__file__).resolve().parents[1]
items = json.loads((root/'scripts/catalog.json').read_text())
keys = {p['k'] for p in items}
assert len(keys) == len(items)
rows, fallback, offers = [], [], {}
for p in items:
    k = p['k']
    assert re.fullmatch('[a-z0-9]+', k) and set(p['includes']) <= keys
    assert p['url'] == 'https://7729096936013.gumroad.com/l/' + k
    assert (root/'music-tools'/f'{k}.webp').exists()
    title = escape(p['title'])
    offers[p['title']] = k
    reader = ''
    if p['read']:
        url = urlsplit(p['read'])
        for side in ('left','right'):
            for book in parse_qs(url.query).get(side, []):
                assert (root/'music-editions/pdf'/f'{book}.pdf').exists()
                offers.setdefault(book, k)
        reader = f'<a href="?{escape(url.query)}">Read free ↗</a>'
    rows.append(f'<article id="{k}" data-group="{p["group"]}"><h2>{title}</h2>{reader}<a href="/music-tools/#{k}">Pack details →</a></article>')
    fallback.append(f'<p><a href="{p["url"]}">{title} · {escape(p["price"])}</a></p>')
offers.update({'Odd Hours':'hcahvg','108 Studies · Chapters':'fehyui','Long Lines · Individual scores':'hzzzism'})
def insert(page, label, value, js=False):
    path = root/page/'index.html'
    start, end = ('/*','*/') if js else ('<!--','-->')
    text = path.read_text()
    before, rest = text.split(start+label+end)
    _, after = rest.split(start+'end'+label+end)
    path.write_text(before+start+label+end+value+start+'end'+label+end+after)
def encode(data):
    return json.dumps(data,ensure_ascii=False,indent=2).replace('<',r'\u003c')
insert('music-tools','catalog','const products='+encode(items)+';',True)
insert('music-tools','fallback','\n'.join(fallback))
insert('music-editions','records','\n'.join(rows))
details = {p['k']:[p['title'],p['summary'],p['price'],p['url']] for p in items}
insert('music-editions','offers','const offers='+encode(offers)+', packages='+encode(details)+';',True)
