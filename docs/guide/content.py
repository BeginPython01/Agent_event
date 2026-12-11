"""Page frame, styles and the chapter list for docs/guide.html.

Each chapter lives in its own ch_*.py file so no single file gets huge.
Order follows the repo's folders (backend -> tests -> frontend -> GitHub -> deploy).
"""

import ch_agent
import ch_backend
import ch_end
import ch_frontend
import ch_intro
import ch_ops

BUILT = "10 Dec 2026"


def chapters(shot):
    return [
        *ch_intro.chapters(),
        *ch_backend.chapters(),
        *ch_agent.chapters(),
        *ch_ops.test_chapters(),
        *ch_frontend.chapters(shot),
        *ch_ops.run_chapters(),
        *ch_end.chapters(),
    ]


CSS = """
:root{--bg:#fbfaf7;--card:#ffffff;--inner:#f4f1ec;--line:#e4ded5;--text:#24201c;--muted:#6b635a;
--primary:#b4561c;--ochre:#8a5a00;--teal:#0f7a65;--coral:#c0392b;--violet:#5b4bc4;--codebg:#f6f8fa}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.85 Sarabun,"Noto Sans Thai",system-ui,sans-serif}
h1,h2,h3,h4,nav.toc .logo{font-family:Kanit,Sarabun,sans-serif}
a{color:var(--primary)}
b,strong{font-weight:600}
code,pre{font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}
p code,li code,td code,h4 code,summary code,dd code{background:var(--inner);border:1px solid var(--line);border-radius:5px;padding:0 .3em;font-size:.84em;white-space:nowrap}
.layout{display:grid;grid-template-columns:260px minmax(0,1fr);max-width:1180px;margin:0 auto}
nav.toc{position:sticky;top:0;height:100vh;overflow:auto;padding:28px 18px;border-right:1px solid var(--line);background:#f6f3ee}
nav.toc .logo{font-weight:800;font-size:28px;letter-spacing:.06em;color:var(--primary)}
nav.toc ol{padding-left:24px;margin:14px 0}
nav.toc li{margin:5px 0;font-size:15px;line-height:1.5}
nav.toc a{color:var(--text);text-decoration:none}
nav.toc a:hover{color:var(--primary)}
main{padding:32px 48px 120px;min-width:0;max-width:880px}
main>p,.chapter>p,.chapter>ul,.file>p{max-width:72ch}
h1{font-size:36px;line-height:1.25;margin:.2em 0 .4em}
h2{font-size:28px;line-height:1.3;margin:0 0 .6em;color:var(--primary)}
h3{font-size:21px;margin:1.8em 0 .5em}
h4{font-size:17px;margin:0 0 .5em}
.muted{color:var(--muted);font-weight:400}
.chapter{border-top:2px solid var(--line);padding:40px 0 16px}
.hero{background:#fff4ea;border:1px solid #f0d9c4;border-radius:18px;padding:28px 30px}
.file{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px 26px;margin:22px 0;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.box{border-radius:10px;padding:12px 18px;margin:14px 0;border:1px solid var(--line);background:var(--inner)}
.box>b:first-child{display:block;margin-bottom:4px;font-family:Kanit,sans-serif;font-weight:500}
.box ul{margin:4px 0;padding-left:22px}
.box li{margin:3px 0}
.analogy{border-left:5px solid var(--violet);background:#f3f1fd}
.analogy>b:first-child{color:var(--violet)}
.why{border-left:5px solid var(--teal);background:#eef8f5}
.why>b:first-child{color:var(--teal)}
.exercise{border-left:5px solid #d39b1b;background:#fff8e6}
.exercise>b:first-child{color:var(--ochre)}
.warn{border-left:5px solid var(--coral);background:#fdf0ee}
.warn>b:first-child{color:var(--coral)}
details.src{margin-top:12px;border-top:1px dashed var(--line);padding-top:6px}
details.src>summary{cursor:pointer;color:var(--primary);font-weight:600;padding:6px 0}
pre.code{margin:0 0 8px;background:var(--codebg);border:1px solid var(--line);border-radius:8px;padding:10px 0;overflow-x:auto;font-size:13.5px;line-height:1.6;color:#24292f}
pre.code .ln{display:inline-block;width:3.2em;padding-right:1em;text-align:right;color:#a0a7b0;user-select:none}
.cnote{background:#f3f1fd;border-left:4px solid var(--violet);border-radius:6px;padding:10px 16px;margin:18px 0 6px;font-size:16px}
.cnote .cl{display:inline-block;font-size:12.5px;color:var(--violet);background:#fff;border:1px solid #d6d0f5;border-radius:999px;padding:0 9px;margin-right:8px;font-family:"JetBrains Mono",monospace}
table{border-collapse:collapse;width:100%;margin:14px 0;font-size:15.5px;line-height:1.6;background:#fff}
th,td{border:1px solid var(--line);padding:8px 12px;text-align:left;vertical-align:top}
th{background:var(--inner);color:var(--text);font-family:Kanit,sans-serif;font-weight:500}
tr:nth-child(even) td{background:#fcfbf9}
.steps{counter-reset:s;list-style:none;padding:0}
.steps>li{position:relative;padding:12px 18px 12px 62px;margin:12px 0;background:var(--card);border:1px solid var(--line);border-radius:12px}
.steps>li::before{counter-increment:s;content:counter(s);position:absolute;left:16px;top:13px;width:32px;height:32px;border-radius:50%;background:var(--primary);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-family:Kanit,sans-serif}
.steps .where{font-size:14px;color:var(--muted);margin-top:4px}
.shots{display:flex;flex-wrap:wrap;gap:18px}
figure.shot{margin:10px 0;width:230px}
.shot-frame{max-height:440px;overflow:auto;border:1px solid var(--line);border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
.shot-frame img{display:block;width:100%}
figure.shot figcaption{font-size:14px;color:var(--muted);margin-top:6px;line-height:1.5}
.diagram{background:#1a1714;border:1px solid var(--line);border-radius:14px;padding:12px;overflow-x:auto}
.diagram svg{display:block;min-width:820px;width:100%;height:auto}
.qa{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--primary);border-radius:10px;padding:14px 20px;margin:16px 0}
.qa .q{font-weight:600;color:var(--primary);font-family:Kanit,sans-serif;font-size:18px}
dl.gloss{columns:2;column-gap:36px}
dl.gloss dt{font-weight:600;color:var(--primary);margin-top:12px;break-after:avoid}
dl.gloss dd{margin:0 0 0 16px;break-inside:avoid}
.toolbar{display:flex;gap:10px;margin:14px 0}
.toolbar button{background:#fff;color:var(--text);border:1px solid var(--line);border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer}
@media (max-width:900px){.layout{grid-template-columns:1fr}nav.toc{position:static;height:auto;border-right:0;border-bottom:1px solid var(--line)}main{padding:20px 16px 80px}h1{font-size:28px}dl.gloss{columns:1}.file{padding:16px}}
"""

PAGE = """<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>คู่มือ Scout: ทุกอย่างในแอปเรา</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Kanit:wght@400;500;600;800&family=Sarabun:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>{css}</style>
</head>
<body>
<div class="layout">
<nav class="toc">
  <div class="logo">SCOUT</div>
  <div class="muted" style="font-size:13px">คู่มือเข้าใจโปรเจกต์ทั้งระบบ · สร้างเมื่อ {built}</div>
  <ol start="0">{toc}</ol>
  <div class="toolbar" style="flex-direction:column">
    <button type="button" onclick="document.querySelectorAll('details.src').forEach(d=>d.open=true)">เปิดโค้ดทุกไฟล์</button>
    <button type="button" onclick="document.querySelectorAll('details.src').forEach(d=>d.open=false)">ปิดโค้ดทุกไฟล์</button>
  </div>
</nav>
<main>
{body}
<p class="muted" style="margin-top:60px">หน้านี้สร้างจาก <code>docs/guide/build.py</code> (โค้ดทุกไฟล์ copy มาจาก repo ตอน build) · ถ้าโค้ดเปลี่ยน รัน <code>python docs/guide/build.py</code> ใหม่</p>
</main>
</div>
</body>
</html>
"""
