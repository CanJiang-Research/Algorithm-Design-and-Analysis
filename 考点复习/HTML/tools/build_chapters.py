"""修改原讲义的 HTML 后，运行此脚本重新生成章节内可展开的小课和题解。只使用 Python 3 标准库。"""
from pathlib import Path
import json, re

root = Path(__file__).resolve().parents[1]
out = root / 'assets' / 'chapters'
out.mkdir(exist_ok=True)
groups = {f'{i:02d}': {} for i in range(1,13)}
for path in sorted(root.glob('*.html')):
    key = path.stem
    if not re.fullmatch('q[0-9]{4}|l[0-9]{3}|r[0-9]{2}|c[0-9]{2}|bag|flow', key):
        continue
    group = {'bag':'02', 'flow':'04'}.get(key, key[1:3])
    source = path.read_text(encoding='utf-8')
    body = re.search('<main[^>]*>(.*?)</main>', source, re.S)[1]
    if key.startswith('c'):
        body = body.split('<h2 id="intro">',1)[1].split('</h2>',1)[1].split('<h2 id="lessons">',1)[0]
    else:
        body = body.split('<nav>',1)[0]
        # The row already carries the title. Keep the statement, its figures and every solution.
        if key.startswith('q'):
            body, hits = re.subn(r'(<section id="task" class="task">)<small>.*?</h1><h1 class="blindonly">.*?</h1>', r'\1', body, count=1, flags=re.S)
            assert hits == 1, key
        else:
            body = body.split('</h1>',1)[1]
        if key.startswith('r'):
            body = re.sub(r'<h3><a [^>]*>(.*?)</a></h3>',r'<h3>\1</h3>',body)
    assert '<script' not in body and '<nav>' not in body and len(body)>35,key
    groups[group][key] = body
for group, fields in groups.items():
    data = json.dumps(fields, ensure_ascii=False, separators=(',', ':'))
    (out / (group+'.js')).write_text(f'window.bookParts["{group}"]={data};\n',encoding='utf-8')
print(sum(map(len,groups.values())), '段内嵌内容已更新。')
