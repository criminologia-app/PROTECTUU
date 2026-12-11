#!/usr/bin/env python3
"""Gera diagnostico-lista.js: a lista de ficheiros que o SITE precisa (usada por diagnostico.html). Correr antes de publicar."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
EXC_DIRS = {"mobile", "tests", "tools", "node_modules"}; EXC_FILES = {"database.rules.json", "diagnostico-lista.js"}; EXC_EXT = {".md", ".zip", ".py"}
out = []
for p in sorted(root.rglob("*")):
    rel = p.relative_to(root)
    if not p.is_file() or rel.parts[0] in EXC_DIRS or any(x.startswith(".") for x in rel.parts) or p.suffix in EXC_EXT or rel.name in EXC_FILES: continue
    out.append(rel.as_posix())
(root / "diagnostico-lista.js").write_text("window.PT_FILES=" + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf-8")
print(len(out), "ficheiros na lista")
