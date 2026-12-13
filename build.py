# 사용법: python build.py  → src/ 와 data/, vendor/ 를 합쳐 index.html 한 파일로 만듭니다.
import re, json, os
R = os.path.dirname(os.path.abspath(__file__))
rd = lambda *p: open(os.path.join(R, *p), encoding='utf-8').read()
s = rd('src', 'src.html')
css = rd('vendor', 'leaflet.css')
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'[^{}]*\{[^{}]*url\([^)]*\)[^{}]*\}', '', css)
css = re.sub(r'\s+', ' ', css).replace('; ', ';').replace(' {', '{').replace('{ ', '{').replace(' }', '}')
js = re.sub(r'//# sourceMappingURL=.*', '', rd('vendor', 'leaflet.js'))
m = rd('src', 'map.js').replace('/*@BASE*/null', rd('data', 'base.json')).replace("/*@ROADS*/''", json.dumps(rd('data', 'roads.txt'), ensure_ascii=False))
s = (s.replace('/*@APPCSS*/', rd('src', 'app.css')).replace('/*@LEAFLET_CSS*/', css)
       .replace('<!--@LEAFLET_JS-->', '<script>' + js + '</script>').replace('/*@MAPJS*/', m))
assert not re.findall(r'/\*@\w+\*/|<!--@\w+-->', s), '치환 안 된 자리표시자가 있어요'
open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(s)
print('index.html', len(s), 'bytes')
