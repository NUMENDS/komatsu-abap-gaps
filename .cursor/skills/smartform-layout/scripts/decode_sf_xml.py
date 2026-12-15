# -*- coding: utf-8 -*-
"""Monta o XML do Smart Form a partir das linhas "X n/total" do classrun.

Uso: python decode_sf_xml.py saida.txt molde.xml
"""
import base64
import io
import re
import sys
import zipfile
from pathlib import Path


def main():
    if len(sys.argv) < 3:
        raise SystemExit("uso: decode_sf_xml.py saida.txt molde.xml")
    lines = Path(sys.argv[1]).read_text(encoding="utf-8").splitlines()
    parts = {}
    total = 0
    for line in lines:
        m = re.match(r"^X(\d+)/(\d+) (\S+)$", line.strip())
        if m:
            parts[int(m.group(1))] = m.group(3)
            total = int(m.group(2))
    if not total or len(parts) != total:
        raise SystemExit(f"faltam partes: {len(parts)} de {total}")
    raw = base64.b64decode("".join(parts[i] for i in range(1, total + 1)))
    with zipfile.ZipFile(io.BytesIO(raw)) as zf:
        xml = zf.read("form.xml")
    out = Path(sys.argv[2])
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(xml)
    name = re.search(rb"<FORMNAME>([^<]*)</FORMNAME>", xml)
    print(f"parts={total} xml={len(xml)} form={name.group(1).decode() if name else '?'} file={out}")


if __name__ == "__main__":
    main()
