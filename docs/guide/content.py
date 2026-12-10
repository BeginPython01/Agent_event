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
:root{--bg:#0b0a09;--card:#161412;--inner:#1f1c19;--line:#2e2a26;--text:#ece6de;--muted:#9a9187;
--primary:#ffb37a;--ochre:#f5d06a;--teal:#3ad6b5;--coral:#ff7a6b;--violet:#9b8cff}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.75 Kanit,"Noto Sans Thai",system-ui,sans-serif}
a{color:var(--primary)}
code,pre{font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}
p code,li code,td code,h4 code,summary code{background:var(--inner);border:1px solid var(--line);border-radius:6px;padding:0 .35em;font-size:.88em}
.layout{display:grid;grid-template-columns:270px 1fr;max-width:1280px;margin:0 auto}
nav.toc{position:sticky;top:0;height:100vh;overflow:auto;padding:28px 18px;border-right:1px solid var(--line)}
nav.toc .logo{font-weight:800;font-size:30px;letter-spacing:.06em;background:linear-gradient(180deg,#ffd8a8,#ff9a4a 60%,#b85a1a);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 2px 0 rgba(0,0,0,.4)}
nav.toc ol{padding-left:20px;margin:14px 0}
nav.toc li{margin:4px 0;font-size:14.5px}
nav.toc a{color:var(--text);text-decoration:none}
nav.toc a:hover{color:var(--primary)}
main{padding:28px 40px 120px;min-width:0}
h1{font-size:40px;line-height:1.2;margin:.2em 0}
h2{font-size:30px;margin:0 0 .5em;padding-top:12px;color:var(--ochre)}
h3{font-size:22px;margin:1.6em 0 .4em}
h4{font-size:18px;margin:0 0 .4em}
.muted{color:var(--muted);font-weight:400}
.chapter{border-top:1px solid var(--line);padding:36px 0 12px}
.hero{background:radial-gradient(circle at 20% 0%,#3a2516,transparent 60%),var(--card);border:1px solid var(--line);border-radius:28px;padding:32px}
.file{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px 22px;margin:18px 0}
.box{border-radius:14px;padding:12px 16px;margin:12px 0;border:1px solid var(--line);background:var(--inner)}
.box>b:first-child{display:block;margin-bottom:4px}
.box ul{margin:4px 0;padding-left:20px}
.analogy{border-left:4px solid var(--violet)}
.analogy>b:first-child{color:var(--violet)}
.why{border-left:4px solid var(--teal)}
.why>b:first-child{color:var(--teal)}
.exercise{border-left:4px solid var(--ochre);background:#1d1910}
.exercise>b:first-child{color:var(--ochre)}
.warn{border-left:4px solid var(--coral)}
.warn>b:first-child{color:var(--coral)}
details.src{margin-top:10px}
details.src>summary{cursor:pointer;color:var(--primary);font-weight:500;padding:6px 0}
pre.code{margin:0 0 6px;background:#0d1117;border:1px solid var(--line);border-radius:10px;padding:10px 0;overflow-x:auto;font-size:13px;line-height:1.55}
pre.code .ln{display:inline-block;width:3.2em;padding-right:.9em;text-align:right;color:#4b5563;user-select:none}
.cnote{background:#1a1726;border:1px solid #2d2747;border-radius:10px;padding:10px 14px;margin:14px 0 6px;font-size:15px}
.cnote .cl{display:inline-block;font-size:12px;color:var(--violet);border:1px solid #3b3366;border-radius:999px;padding:0 8px;margin-right:8px}
table{border-collapse:collapse;width:100%;margin:12px 0;font-size:15px}
th,td{border:1px solid var(--line);padding:7px 10px;text-align:left;vertical-align:top}
th{background:var(--inner);color:var(--ochre)}
.steps{counter-reset:s;list-style:none;padding:0}
.steps>li{position:relative;padding:10px 14px 10px 58px;margin:10px 0;background:var(--card);border:1px solid var(--line);border-radius:14px}
.steps>li::before{counter-increment:s;content:counter(s);position:absolute;left:14px;top:10px;width:30px;height:30px;border-radius:50%;background:var(--primary);color:#1b0f05;font-weight:700;display:flex;align-items:center;justify-content:center}
.steps .where{font-size:13px;color:var(--muted)}
.shots{display:flex;flex-wrap:wrap;gap:16px}
figure.shot{margin:10px 0;width:230px}
.shot-frame{max-height:440px;overflow:auto;border:1px solid var(--line);border-radius:18px}
.shot-frame img{display:block;width:100%}
figure.shot figcaption{font-size:13px;color:var(--muted);margin-top:4px}
.diagram{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:12px;overflow-x:auto}
.diagram svg{display:block;min-width:860px;width:100%;height:auto}
.qa{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 18px;margin:14px 0}
.qa .q{font-weight:600;color:var(--primary)}
dl.gloss dt{font-weight:600;color:var(--ochre);margin-top:10px}
dl.gloss dd{margin:0 0 0 18px}
.toolbar{display:flex;gap:10px;margin:14px 0}
.toolbar button{background:var(--inner);color:var(--text);border:1px solid var(--line);border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer}
@media (max-width:900px){.layout{grid-template-columns:1fr}nav.toc{position:static;height:auto;border-right:0;border-bottom:1px solid var(--line)}main{padding:20px 16px 80px}h1{font-size:30px}}
"""

PAGE = """<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>คู่มือ Scout: ทุกอย่างในแอปเรา</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;800&family=JetBrains+Mono&display=swap" rel="stylesheet">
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
