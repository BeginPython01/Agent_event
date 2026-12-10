"""Build docs/guide.html: one self-contained page that explains all of Scout.

    python docs/guide/build.py          # run from the repo root

Why a script instead of writing the HTML by hand:
- the full code of every file is copied from the repo at build time, so the
  guide never shows old code (run this again after the code changes)
- the explanations live in content.py, keyed by a short piece of code
  ("anchor") instead of a line number, so they still fit when lines move

Needs Pygments (code colors; pytest already installs it). Screenshots come from docs/guide/shots/.
"""

import base64
import html
import sys
from pathlib import Path

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import TypeScriptLexer, get_lexer_for_filename
from pygments.util import ClassNotFound

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import content  # noqa: E402  (needs the path above)

FORMATTER = HtmlFormatter(nowrap=True, style="github-dark")


def code_lines(path: Path) -> list[str]:
    """Highlighted HTML, one string per source line.

    Pygments closes and reopens its <span>s at every newline, so splitting the
    output on "\n" gives lines whose tags are balanced.
    """
    text = path.read_text(encoding="utf-8")
    try:
        lexer = get_lexer_for_filename(path.name, stripnl=False, ensurenl=True)
    except ClassNotFound:  # older Pygments has no .tsx lexer: TypeScript is close enough
        lexer = TypeScriptLexer(stripnl=False, ensurenl=True)
    out = highlight(text, lexer, FORMATTER)
    lines = out.split("\n")
    if lines and lines[-1] == "":
        lines.pop()
    return lines


def find_line(raw: list[str], anchor: str, start: int, rel: str) -> int:
    """0-based index of the first line at or after `start` that contains `anchor`."""
    for i in range(start, len(raw)):
        if anchor in raw[i]:
            return i
    raise SystemExit(f"[build] anchor not found in {rel}: {anchor!r}")


def render_code(rel: str, notes: list[tuple[str, str]], intro_note: str | None) -> str:
    """The full file, cut into pieces: a Thai note, then the code it talks about."""
    path = ROOT / rel
    raw = path.read_text(encoding="utf-8").splitlines()
    lines = code_lines(path)
    cuts: list[tuple[int, str]] = []
    pos = 0
    for anchor, note in notes:
        i = find_line(raw, anchor, pos, rel)
        found = i
        # Keep decorators (@dataclass, @app.get...) together with the def/class under them.
        while i > pos and raw[i - 1].lstrip().startswith("@"):
            i -= 1
        cuts.append((i, note))
        pos = found + 1
    if not cuts or cuts[0][0] != 0:
        cuts.insert(0, (0, intro_note or ""))
    parts = []
    for n, (start, note) in enumerate(cuts):
        end = cuts[n + 1][0] if n + 1 < len(cuts) else len(lines)
        if note:
            parts.append(f'<div class="cnote"><span class="cl">บรรทัด {start + 1}–{end}</span>{note}</div>')
        rows = "\n".join(
            f'<span class="ln">{k + 1}</span>{lines[k]}' for k in range(start, end)
        )
        parts.append(f'<pre class="code">{rows}</pre>')
    return "\n".join(parts)


def file_block(f: dict) -> str:
    rel = f["path"]
    n_lines = len((ROOT / rel).read_text(encoding="utf-8").splitlines())
    body = [f'<div class="file" id="f-{slug(rel)}">',
            f'<h4><code>{html.escape(rel)}</code> <span class="muted">· {n_lines} บรรทัด</span></h4>']
    body.append(f'<p>{f["what"]}</p>')
    if f.get("analogy"):
        body.append(f'<div class="box analogy"><b>เปรียบเทียบ</b>{f["analogy"]}</div>')
    if f.get("why"):
        items = "".join(f"<li>{w}</li>" for w in f["why"])
        body.append(f'<div class="box why"><b>ทำไมออกแบบแบบนี้</b><ul>{items}</ul></div>')
    if f.get("extra"):
        body.append(f["extra"])
    code = render_code(rel, f.get("notes", []), f.get("intro_note"))
    label = "อ่านโค้ดเต็ม + คำอธิบายทีละช่วง" if f.get("notes") else "อ่านโค้ดเต็ม"
    body.append(f'<details class="src"><summary>📄 {label}</summary>{code}</details>')
    body.append("</div>")
    return "\n".join(body)


def slug(text: str) -> str:
    return "".join(c if c.isalnum() else "-" for c in text).strip("-").lower()


def shot(name: str, caption: str) -> str:
    data = base64.b64encode((HERE / "shots" / name).read_bytes()).decode()
    return (f'<figure class="shot"><div class="shot-frame"><img loading="lazy" alt="{html.escape(caption)}" '
            f'src="data:image/jpeg;base64,{data}"></div><figcaption>{caption}</figcaption></figure>')


def chapter(ch: dict) -> str:
    out = [f'<section class="chapter" id="{ch["id"]}">', f'<h2>{ch["title"]}</h2>']
    if ch.get("intro"):
        out.append(ch["intro"])
    for item in ch.get("items", []):
        if "path" in item:
            out.append(file_block(item))
        elif "shot" in item:
            out.append(shot(*item["shot"]))
        else:
            out.append(item["html"])
    if ch.get("exercise"):
        out.append(f'<div class="box exercise"><b>🛠️ ลองทำเอง</b>{ch["exercise"]}</div>')
    out.append("</section>")
    return "\n".join(out)


def build() -> str:
    chapters = content.chapters(shot)
    toc = "".join(f'<li><a href="#{c["id"]}">{c["toc"]}</a></li>' for c in chapters)
    body = "\n".join(chapter(c) for c in chapters)
    css = content.CSS + FORMATTER.get_style_defs(".code")
    return content.PAGE.format(css=css, toc=toc, body=body, built=content.BUILT)


if __name__ == "__main__":
    out = ROOT / "docs" / "guide.html"
    out.write_text(build(), encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")
