# requests.http 실행기 — REST Client처럼 위에서부터 순서대로 보내고, 제목의 "→ 상태 코드"와 비교한다
# 세션 쿠키를 유지한다(로그인 이후 요청). 하나라도 다르면 종료 코드 1
# 사용: python3 -I run_requests_http.py <requests.http 경로> [baseUrl 덮어쓰기]
import http.cookiejar
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

path = sys.argv[1]
text = open(path, encoding="utf-8").read()
variables = dict(re.findall(r"^@(\w+)\s*=\s*(.+?)\s*$", text, re.M))
if len(sys.argv) > 2:
    variables["baseUrl"] = sys.argv[2]

opener = urllib.request.build_opener(
    urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

blocks = re.split(r"^###", text, flags=re.M)[1:]
results = []
for block in blocks:
    lines = block.split("\n")
    title = lines[0].strip()
    m = re.match(r"(\d+)\.\s*(.+?)\s*→\s*(\d{3})\s*$", title)
    if not m:
        continue                                   # 설명용 ### 줄
    no, desc, expected = m.group(1), m.group(2), int(m.group(3))
    rest = [l for l in lines[1:]]
    while rest and not rest[0].strip():
        rest.pop(0)
    method, url = rest[0].split(None, 1)
    url = re.sub(r"\{\{(\w+)\}\}", lambda x: variables[x.group(1)], url.strip())
    headers, i = {}, 1
    while i < len(rest) and rest[i].strip():
        k, v = rest[i].split(":", 1)
        headers[k.strip()] = v.strip()
        i += 1
    body = "\n".join(rest[i:]).strip()
    parts = urllib.parse.urlsplit(url)
    url = urllib.parse.urlunsplit(parts._replace(path=urllib.parse.quote(parts.path),
                                                 query=urllib.parse.quote(parts.query, safe="=&")))
    req = urllib.request.Request(url, data=body.encode() if body else None, method=method, headers=headers)
    try:
        with opener.open(req) as r:
            status, raw = r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        status, raw = e.code, e.read().decode()
    ok = status == expected
    results.append(ok)
    short = raw if len(raw) <= 150 else raw[:150] + "…"
    print(f"{'OK' if ok else 'NG'} {no}. {desc} → {status} (기대 {expected})  {short}")

print(f"\n일치 {sum(results)} / {len(results)}")
sys.exit(0 if results and all(results) else 1)
