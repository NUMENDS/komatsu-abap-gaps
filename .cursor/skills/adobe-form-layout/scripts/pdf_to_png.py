"""PNG da primeira pagina e os spans de texto com fonte, tamanho e posicao.

Uso: python pdf_to_png.py renders/NOME.pdf
"""
import json
import sys
from pathlib import Path

import pymupdf

if len(sys.argv) < 2:
    raise SystemExit("uso: python pdf_to_png.py renders/NOME.pdf")
pdf_path = Path(sys.argv[1])
doc = pymupdf.open(pdf_path)
page = doc[0]
out = pdf_path.with_name(pdf_path.stem + "-p1.png")
pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), alpha=False)
pix.save(out)
rows = []
for block in page.get_text("dict")["blocks"]:
    for line in block.get("lines", []):
        for span in line.get("spans", []):
            text = span.get("text", "").strip()
            if not text:
                continue
            rows.append({
                "text": text,
                "size": round(span.get("size", 0), 2),
                "font": span.get("font", ""),
                "bbox": [round(n, 1) for n in span.get("bbox", [])],
            })
print(json.dumps({
    "pages": doc.page_count,
    "page_rect": [round(n, 1) for n in page.rect],
    "png": str(out),
    "png_bytes": out.stat().st_size,
    "spans": rows,
}, ensure_ascii=False, indent=2))
