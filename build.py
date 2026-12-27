#!/usr/bin/env python3
"""Join the files in src/ into one self-contained index.html."""
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / "src"


def read(name):
    return (src / name).read_text(encoding="utf-8")


js = read("engine.js") + read("lessons.js") + read("app.js").replace("__EXAMPLE__", read("example-car.json"))
html = read("head.html") + "<script>{\n" + js + "}</script>\n</body></html>\n"
(root / "index.html").write_text(html, encoding="utf-8")
print("Built index.html,", len(html.encode()), "bytes")
