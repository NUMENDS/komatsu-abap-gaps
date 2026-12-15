"""Monta o PDF a partir das linhas "PDF n/total base64" que o classrun escreve.

Uso: python decode_pdf.py saida_da_tool.txt renders/NOME.pdf
Grava o PDF e o PNG da primeira pagina ao lado, e imprime bytes, SHA-256 e texto.
"""
import re
import base64
import hashlib
import sys
from pathlib import Path
import pymupdf

if len(sys.argv) < 3:
    raise SystemExit("uso: python decode_pdf.py saida_da_tool.txt renders/NOME.pdf")
src = Path(sys.argv[1])
out = Path(sys.argv[2])
parts = {}
total = None
for line in src.read_text(encoding="utf-8").splitlines():
    m = re.match(r"^PDF (\d+)/(\d+) (.+)$", line.strip())
    if not m:
        continue
    idx, tot, chunk = int(m.group(1)), int(m.group(2)), m.group(3)
    parts[idx] = chunk
    total = tot
if not total:
    raise SystemExit("nenhuma linha PDF n/total no arquivo")
missing = [i for i in range(1, total + 1) if i not in parts]
if missing:
    raise SystemExit(f"blocos faltando: {missing}")
raw = base64.b64decode("".join(parts[i] for i in range(1, total + 1)))
digest = hashlib.sha256(raw).hexdigest().upper()
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(raw)
doc = pymupdf.open(out)
page = doc[0]
print(f"blocks={len(parts)} bytes={len(raw)} sha={digest} pages={doc.page_count}")
print(f"page_rect={page.rect}")
print("---TEXT---")
print(page.get_text("text")[:4000])
pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2))
png = out.with_name(out.stem + "-p1.png")
pix.save(png)
print(f"png={png} {pix.width}x{pix.height}")
