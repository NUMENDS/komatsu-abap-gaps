# -*- coding: utf-8 -*-
"""Monta o Smart Form ZSF_DANFE_RTC com a geometria do ZAFP_DANFE_RTC.

As faixas, caixas, rotulos e campos saem do build_rtc_danfe.py, o mesmo
modelo que gera o XDP. Cada retangulo, rotulo e campo vira uma janela na
mesma posicao em mm. Os itens viram a tabela da janela MAIN, com as oito
colunas do XDP. O esqueleto (interface, pagina, tabela) vem do XML ativo do
SF_EXAMPLE_01, lido com emit_sf_dump.py. O estilo ZSF_DANFE_ST e gravado
pelo mesmo classrun.

Uso, na raiz do projeto: python build_sf_danfe.py [molde.xml]
Sem argumento o molde e logs/sf/SF_EXAMPLE_01.xml. O XML gerado vai para
forms/ZSF_DANFE_RTC.xml e o classrun para a pasta temporaria.
"""
import base64
import copy
import html
import io
import math
import re
import sys
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / "adobe-form-layout" / "scripts"))
import build_rtc_danfe as model  # noqa: E402

SF = "{urn:sap-com:SmartForms:2000:internal-structure}"
D = "{urn:sap-com:sdixml-ifr:2000}"
FORM = "ZSF_DANFE_RTC"
STYLE = "ZSF_DANFE_ST"
X0 = 6.35
Y0 = 6.35
PT = 0.3528
YEL = (255, 243, 180)

ET.register_namespace("sf", "urn:sap-com:SmartForms:2000:internal-structure")
ET.register_namespace("", "urn:sap-com:sdixml-ifr:2000")


def L(tag):
    return tag.split("}")[-1]


def tx(el):
    return "" if el is None else (el.text or "").strip()


def parent_map(root):
    out = {}
    for parent in root.iter():
        for child in list(parent):
            out[child] = parent
    return out


def nodes(root):
    return list(root.iter(SF + "NODE"))


def node_type(node):
    return tx(node.find(D + "NODETYPE"))


def obj_name(node):
    obj = node.find(SF + "OBJ")
    if obj is None:
        return ""
    for child in obj:
        name = child.find(D + "NAME")
        if name is not None:
            return tx(name.find(D + "INAME"))
    return ""


def find_node(root, kind, name):
    for node in nodes(root):
        if node_type(node) == kind and obj_name(node) == name:
            return node
    raise SystemExit(f"no {kind} {name}")


def drop_item(parents, node):
    item = parents[node]
    if L(item.tag) != "item":
        raise SystemExit(f"parent of {obj_name(node)} is {L(item.tag)}")
    parents[item].remove(item)


def unwrap(parents, node):
    item = parents[node]
    holder = parents[item]
    inner = node.find(SF + "SUCC")
    kids = list(inner) if inner is not None else []
    index = list(holder).index(item)
    holder.remove(item)
    for offset, kid in enumerate(kids):
        inner.remove(kid)
        holder.insert(index + offset, kid)
        parents[kid] = holder


def el(tag, text=None, ns=D, kids=()):
    out = ET.Element(ns + tag)
    if text is not None:
        out.text = text
    for kid in kids:
        out.append(kid)
    return out


# ---------------------------------------------------------------- geometry
def capture():
    """Roda o modelo do XDP com primitivas que so marcam a geometria."""
    def mark(*parts):
        return "\x02" + "\x1f".join(str(p) for p in parts) + "\x03"

    model.rect = lambda x, y, w, h, fill=None: mark("R", x, y, w, h, fill or "")
    model.label = lambda x, y, w, h, text, size=5, bold=False, align="left", color=None: mark(
        "L", x, y, w, h, size, int(bold), align, color or "", "Arial", text)
    model.field = lambda name, x, y, w, h, size=6, bold=True, align="left", face="Arial", ref=None: mark(
        "F", x, y, w, h, size, int(bold), align, "", face, ref or name)
    model.alias = lambda name, ref, x, y, w, h, size=6, bold=True, align="center": mark(
        "F", x, y, w, h, size, int(bold), align, "", "Arial", ref)
    model.build()
    bands = []
    y = Y0
    for raw in model.bands:
        head = re.match(r'<subform[^>]*?h="([\d.]+)mm"', raw)
        pieces = [p.split("\x1f") for p in re.findall("\x02(.*?)\x03", raw, re.S)]
        kind = "items" if 'name="IT_ITEM"' in raw else "fixed"
        height = float(head.group(1)) if head else 0.0
        bands.append({"y": y, "h": height, "pieces": pieces, "kind": kind, "raw": raw})
        y += height
    return bands


def field_ref(ref):
    name = ref.split(".")[-1]
    owner = "IS_TOT" if name in model.TOT else "IS_DOC"
    if ref.startswith("$record.") and ref.count(".") >= 2:
        owner = ref.split(".")[1]
    opt = "(C)" if name in model.MONEY else ""
    return f"&{owner}-{name}{opt}&"


# ---------------------------------------------------------------- style
class Style:
    def __init__(self):
        self.paras = {}
        self.order = []

    def para(self, face="HELVE", size=6.0, bold=False, align="LEFT", color="", ldist=None,
             top=0.0, bot=0.0, tabs=()):
        key = (face, round(size, 1), bool(bold), align, color, ldist, top, bot, tuple(tabs))
        if key not in self.paras:
            code = "P" + "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[len(self.order) % 36]
            if len(self.order) >= 36:
                code = "Q" + "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[len(self.order) - 36]
            self.paras[key] = code
            self.order.append(key)
        return self.paras[key]

    def abap(self):
        out = []
        for key in self.order:
            face, size, bold, align, color, ldist, top, bot, tabs = key
            code = self.paras[key]
            ld = ldist if ldist is not None else round(size * 1.15, 1)
            out += [
                "    ls_para = ls_pm.",
                f"    ls_para-stylename = lv_style.",
                f"    ls_para-tdpargraph = '{code}'.",
                f"    ls_para-caption = '{code}'.",
                f"    ls_para-langu = sy-langu.",
                f"    ls_para-tdpjustify = '{align}'.",
                f"    ls_para-tdpldist = '{ld:.2f}'.",
                "    ls_para-tdpldistu = 'PT'.",
                f"    ls_para-tdptop = '{top:.2f}'.",
                "    ls_para-tdptopu = 'MM'.",
                f"    ls_para-tdpbot = '{bot:.2f}'.",
                "    ls_para-tdpbotu = 'MM'.",
                "    ls_para-tdpleft = '0.00'.",
                "    ls_para-tdpleftu = 'MM'.",
                f"    ls_para-tdfamily = '{face}'.",
                f"    ls_para-tdheight = '{int(round(size * 10)):03d}'.",
                f"    ls_para-tdbold = '{'X' if bold else ' '}'.",
                "    ls_para-tditalic = ' '.",
            ]
            if color:
                r, g, b = color.split(",")
                out += [
                    f"    ls_para-red = '{int(r):03d}'.",
                    f"    ls_para-green = '{int(g):03d}'.",
                    f"    ls_para-blue = '{int(b):03d}'.",
                    "    ls_para-used = 'X'.",
                ]
            else:
                out += ["    CLEAR: ls_para-red, ls_para-green, ls_para-blue, ls_para-used."]
            out.append("    APPEND ls_para TO lt_para.")
            for pos, (where, how) in enumerate(tabs, 1):
                out += [
                    "    CLEAR ls_tab.",
                    "    ls_tab-stylename = lv_style.",
                    f"    ls_tab-tdpargraph = '{code}'.",
                    f"    ls_tab-tdposition = '{pos:02d}'.",
                    f"    ls_tab-tdtabpos = '{where:.2f}'.",
                    "    ls_tab-tdtabposu = 'MM'.",
                    f"    ls_tab-tdtjustify = '{how}'.",
                    "    APPEND ls_tab TO lt_tab.",
                ]
        return "\n".join(out)


STRINGS = {"LB": ("HELVE", 4.4, False), "LS": ("HELVE", 5.0, False)}


def strings_abap():
    out = []
    for code, (face, size, bold) in STRINGS.items():
        out += [
            "    CLEAR ls_str.",
            "    ls_str-stylename = lv_style.",
            f"    ls_str-tdstring = '{code}'.",
            f"    ls_str-caption = '{code}'.",
            "    ls_str-langu = sy-langu.",
            f"    ls_str-tdfamily = '{face}'.",
            f"    ls_str-tdheight = '{int(round(size * 10)):03d}'.",
            f"    ls_str-tdbold = '{'X' if bold else ' '}'.",
            "    APPEND ls_str TO lt_str.",
        ]
    return "\n".join(out)


# ---------------------------------------------------------------- nodes
class Names:
    def __init__(self):
        self.n = 0
        self.attr = 500
        self.ids = 90000

    def id(self):
        self.ids += 7
        return f"{self.ids} "

    def next(self, prefix):
        self.n += 1
        return f"{prefix}{self.n:03d}"

    def outattr(self):
        self.attr += 1
        return f"%OUTATTRIB{self.attr}"


def text_item(names, lines):
    """lines = [(paragraph, tdline)]"""
    iname = names.next("T")
    body = el("TEXT")
    trans = el("T_TEXT")
    for index, (para, line) in enumerate(lines, 1):
        if len(line) > 132:
            raise SystemExit(f"linha > 132: {line}")
        body.append(el("item", kids=[el("TDFORMAT", para), el("TDLINE", line)]))
        for spras in ("", "E"):
            row = [
                el("TXTYPE", "F"), el("FORMNAME", FORM), el("INAME", iname),
                el("LINENR", f"{index:06d}"), el("TDFORMAT", para), el("TDLINE", line),
            ]
            if spras:
                row.append(el("SPRAS", spras))
            trans.append(el("item", kids=row))
    text = el("TEXT", ns=SF, kids=[
        el("NAME", kids=[el("INAME", iname)]), el("CAPTION", iname), el("APPMODE", "P"),
        body, el("STYLE_NAME", STYLE), trans,
    ])
    node = el("NODE", ns=SF, kids=[
        el("NODETYPE", "TI"), el("OBJ", ns=SF, kids=[text]), el("SUCC", ns=SF),
    ])
    return el("item", ns=SF, kids=[node])


def border_xml(mold):
    border = copy.deepcopy(mold)
    for side in ("LEFTATTR", "TOPATTR", "RIGHTATTR", "BOTTOMATTR"):
        attr = border.find(D + side)
        attr.find(D + "THICKNESS").text = "0.50"
        attr.find(D + "THICKNESSU").text = "PT"
        attr.find(D + "DISTANCE").text = "0.00"
        unit = attr.find(D + "DISTANCEU")
        if unit is None:
            unit = el("DISTANCEU")
            attr.insert(list(attr).index(attr.find(D + "DISTANCE")) + 1, unit)
        unit.text = "MM"
    return border


def window_item(names, x, y, w, h, texts=(), border=None, fill=None):
    iname = names.next("W")
    succ = el("SUCC", ns=SF, kids=list(texts))
    rc = el("NODE", ns=SF, kids=[el("NODETYPE", "RC"), succ])
    rc.set("ID", names.id())
    window = el("WINDOW", ns=SF, kids=[
        el("NAME", kids=[el("INAME", iname)]), el("CAPTION", iname), el("WTYPE", "T"),
        el("PROC_CTRL", ns=SF, kids=[rc]),
    ])
    window.set("ID", names.id())
    attr = [el("NAME", kids=[el("INAME", names.outattr())]), el("CAPTION", iname)]
    if fill:
        attr.append(el("WSHADING", "100"))
        attr.append(el("SHADINGCOL", kids=[
            el("RED", f"{fill[0]:03d}"), el("GREEN", f"{fill[1]:03d}"),
            el("BLUE", f"{fill[2]:03d}"), el("TRANS", "000"),
        ]))
    for tag, value in (("WLEFT", x), ("WWIDTH", w), ("WTOP", y), ("WHEIGHT", h)):
        attr.append(el(tag, f"{value:.2f}"))
        attr.append(el("U_" + tag, "MM"))
    if border is not None:
        attr.append(copy.deepcopy(border))
    node = el("NODE", ns=SF, kids=[
        el("NODETYPE", "WI"), el("OBJ", ns=SF, kids=[window]),
        el("OUTATTR", ns=SF, kids=[el("OUTATTR", ns=SF, kids=attr)]), el("SUCC", ns=SF),
    ])
    return el("item", ns=SF, kids=[node])


def piece_window(names, style, band, piece):
    kind, x, y, w, h, size, bold, align, color, face, value = piece
    x, y, w, h, size = float(x), float(y), float(w), float(h), float(size)
    line_h = size * PT * 1.2
    if kind == "L":
        text = value
        chars = len(text) * size * PT * 0.5
        lines = max(1, math.ceil(chars / max(w, 1)))
    else:
        text = field_ref(value)
        lines = 1
    block = lines * line_h
    top = band["y"] + y + max(0.0, (h - block) / 2)
    height = max(h - (top - band["y"] - y), block + 0.4)
    para = style.para(
        face="COURIER" if face.startswith("Courier") else "HELVE",
        size=size, bold=bold == "1", align=align.upper(), color=color,
    )
    return window_item(names, X0 + x, top, w, height, [text_item(names, [(para, text)])])


# ---------------------------------------------------------------- table
def cell_borders(mold, fill):
    item = copy.deepcopy(mold)
    for tag in ("LLEFT", "LTOP", "LRIGHT", "LBOTTOM"):
        item.find(D + tag).text = "10.00"
        item.find(D + tag + "_U").text = "TW"
    for tag in ("CLEFT", "CTOP", "CRIGHT", "CBOTTOM"):
        color = item.find(D + tag)
        if color.find(D + "USED") is None:
            color.append(el("USED", "X"))
    fc = item.find(D + "FILLCOLOR")
    used = fc.find(D + "USED")
    if fill:
        item.find(D + "INTENSITY").text = "100"
        fc.find(D + "RED").text = f"{fill[0]:03d}"
        fc.find(D + "GREEN").text = f"{fill[1]:03d}"
        fc.find(D + "BLUE").text = f"{fill[2]:03d}"
        if used is None:
            fc.append(el("USED", "X"))
    else:
        item.find(D + "INTENSITY").text = "000"
        if used is not None:
            fc.remove(used)
    return item


def build_table(root, names, style, header_band, footer_band):
    table_node = find_node(root, "SE", "TABLE")
    table = table_node.find(SF + "OBJ").find(SF + "SECTION")
    table.find(D + "TABNAME").text = "IT_ITEM"
    table.find(D + "TABHEADER").text = "WA_ITEM"

    cols = [58, 18, 22, 20, 22, 20, 18, 18.5]
    yel = [False, False, False, False, False, True, True, True]
    foot = [116, 32, 48.5]
    foot_yel = [False, True, False]
    table.find(D + "WIDTH").text = f"{sum(cols) / 10:.2f}"
    table.find(D + "FHEIGHT").text = "1.70"

    cells = table.find(D + "CELLS")
    mold_cell = copy.deepcopy(list(cells)[0])
    mold_border = mold_cell.find(D + "BORDERS").find(D + "item")
    for child in list(cells):
        cells.remove(child)
    for line, widths, fills in (("TABLE_HEADER", cols, yel), ("TABLE_POS", cols, yel),
                                ("TABLE_FOOTER", foot, foot_yel)):
        for index, (width, fill) in enumerate(zip(widths, fills), 1):
            cell = copy.deepcopy(mold_cell)
            cell.find(D + "NAME").text = line
            cell.find(D + "COLUMNNR").text = f"{index:03d}"
            cell.find(D + "CWIDTH").text = f"{width / 10:.2f}"
            holder = cell.find(D + "BORDERS")
            for child in list(holder):
                holder.remove(child)
            holder.append(cell_borders(mold_border, YEL if fill else None))
            cells.append(cell)

    cell_mold = find_node(root, "SE", "HEADER_CELL_1")
    parents = parent_map(root)
    cell_mold_item = copy.deepcopy(parents[cell_mold])

    def cell(texts):
        item = copy.deepcopy(cell_mold_item)
        node = item.find(SF + "NODE")
        name = names.next("C")
        node.find(SF + "OBJ").find(SF + "SECTION").find(D + "NAME").find(D + "INAME").text = name
        inner = node.find(SF + "OUTATTR").find(SF + "OUTATTR")
        inner.find(D + "NAME").find(D + "INAME").text = names.outattr()
        succ = node.find(SF + "SUCC")
        for child in list(succ):
            succ.remove(child)
        for text in texts:
            succ.append(text)
        return item

    def fill_row(row_name, row_cells):
        row = find_node(root, "SE", row_name)
        succ = row.find(SF + "SUCC")
        for child in list(succ):
            succ.remove(child)
        for item in row_cells:
            succ.append(item)

    head = []
    for piece in header_band["pieces"]:
        if piece[0] != "L":
            continue
        size, bold, align = float(piece[5]), piece[6] == "1", piece[7].upper()
        para = style.para(size=size, bold=bold, align=align, top=2.2, bot=2.2)
        head.append(cell([text_item(names, [(para, piece[10])])]))
    if len(head) != len(cols):
        raise SystemExit(f"cabecalho com {len(head)} colunas")
    fill_row("TABLE_HEADER", head)

    d1 = style.para(face="COURIER", size=6, bold=True, ldist=14.0)
    d2 = style.para(size=5.5, ldist=11.0)
    d3 = style.para(size=5.5, bold=True, ldist=11.0, tabs=[(19.6, "LEFT")])
    v55 = style.para(size=5.5, bold=True, ldist=17.0)
    r6 = style.para(size=6, bold=True, align="RIGHT", ldist=15.0)
    bases = style.para(size=5.2, bold=True, ldist=11.3, tabs=[(19.2, "RIGHT")])
    rates = style.para(size=5, bold=True, ldist=15.0, tabs=[(8.85, "RIGHT"), (17.7, "RIGHT")])
    values = style.para(size=5, bold=True, ldist=15.0, tabs=[(9.1, "RIGHT"), (18.1, "RIGHT")])
    pairs_rates = [("PICMS", "PCBS"), ("PIBSUF", "PIPI"), ("PIBSMUN", "PIS")]
    pairs_values = [("VICMS", "VCBS"), ("VIBSUF", "VIPI"), ("VIBSMUN", "VIS")]
    body = [
        cell([text_item(names, [
            (d1, "&WA_ITEM-DESCR&"),
            (d2, "&WA_ITEM-NCM&"),
            (d3, "<LS>cClassTrib</>,,&WA_ITEM-CCLASSTRIB&"),
        ])]),
        cell([text_item(names, [(v55, "&WA_ITEM-CSTCFOP&")])]),
        cell([text_item(names, [(r6, "&WA_ITEM-QTD(C)&"), (r6, "&WA_ITEM-UNID&")])]),
        cell([text_item(names, [(r6, "&WA_ITEM-VUN(C)&")])]),
        cell([text_item(names, [(r6, "&WA_ITEM-VTOT(C)&")])]),
        cell([text_item(names, [
            (bases, f"<LB>{cap}</>,,&WA_ITEM-{name}(C)&")
            for cap, name in (("ICMS", "VBC_ICMS"), ("IBS", "VBC_IBSCBS"), ("IS", "VBC_IS"), ("IPI", "VBC_IPI"))
        ])]),
        cell([text_item(names, [(rates, f",,&WA_ITEM-{a}(C)&,,&WA_ITEM-{b}(C)&") for a, b in pairs_rates])]),
        cell([text_item(names, [(values, f",,&WA_ITEM-{a}(C)&,,&WA_ITEM-{b}(C)&") for a, b in pairs_values])]),
    ]
    fill_row("BOOKING_ROW", body)

    groups = [[] for _ in foot]
    edges = [0.0]
    for width in foot:
        edges.append(edges[-1] + width)
    for piece in footer_band["pieces"]:
        if piece[0] == "R":
            continue
        x = float(piece[1])
        col = next(i for i in range(len(foot)) if edges[i] - 0.01 <= x < edges[i + 1])
        groups[col].append(piece)
    foot_cells = []
    for col, pieces in enumerate(groups):
        lines = []
        pieces.sort(key=lambda p: float(p[2]))
        for n, piece in enumerate(pieces):
            size, bold, align = float(piece[5]), piece[6] == "1", piece[7].upper()
            last = n == len(pieces) - 1
            bot = 9.0 if (last and len(pieces) == 1) else (5.0 if last else 0.0)
            top = 1.5 if n > 0 else 0.4
            para = style.para(size=size, bold=bold, align=align, top=top, bot=bot)
            value = piece[10] if piece[0] == "L" else field_ref(piece[10])
            lines.append((para, value))
        foot_cells.append(cell([text_item(names, lines)]))
    fill_row("TABLE_FOOTER", foot_cells)


# ---------------------------------------------------------------- main
def main():
    root_dir = Path.cwd()
    mold = Path(sys.argv[1]) if len(sys.argv) > 1 else root_dir / "logs" / "sf" / "SF_EXAMPLE_01.xml"
    if not mold.exists():
        raise SystemExit(f"molde ausente: {mold}. Gere com emit_sf_dump.py SF_EXAMPLE_01 e decode_sf_xml.py")
    root = ET.parse(mold).getroot()
    parents = parent_map(root)
    src_name = tx(next(i for i in root.iter() if L(i.tag) == "FORMNAME"))
    for item in root.iter():
        if L(item.tag) == "FORMNAME" and tx(item) == src_name:
            item.text = FORM
    header = root.find(D + "HEADER")
    for item in list(header):
        if L(item.tag) in ("CAPTION", "MASTERLANG", "FIRSTUSER", "FIRSTDATE", "FIRSTTIME",
                           "LASTUSER", "LASTDATE", "LASTTIME"):
            header.remove(item)
        elif L(item.tag) == "DEVCLASS":
            item.text = "$TMP"

    iface = root.find(D + "INTERFACE")
    for item in list(iface):
        name = item.find(D + "NAME")
        if tx(name) == "CONNECTIONS":
            iface.remove(item)
        elif tx(name) == "CUSTOMER":
            name.text = "IS_DOC"
            item.find(D + "TYPENAME").text = "ZAFP_S_RTC_DOC"
            tot = copy.deepcopy(item)
            tot.find(D + "NAME").text = "IS_TOT"
            tot.find(D + "TYPENAME").text = "ZAFP_S_RTC_TOT"
            iface.append(tot)
        elif tx(name) == "BOOKINGS":
            name.text = "IT_ITEM"
            item.find(D + "TYPENAME").text = "ZAFP_TT_RTC_ITM"
    gdata = root.find(D + "GDATA")
    for item in list(gdata):
        if tx(item.find(D + "NAME")) == "WA_BOOKING":
            item.find(D + "NAME").text = "WA_ITEM"
            item.find(D + "TYPENAME").text = "ZAFP_S_RTC_ITM"
        else:
            gdata.remove(item)
    for std in root.iter(D + "STDSTYLE"):
        std.text = STYLE

    info = find_node(root, "WI", "INFO")
    border = border_xml(info.find(SF + "OUTATTR").find(SF + "OUTATTR").find(D + "BORDER"))
    unwrap(parents, find_node(root, "SE", "LOOP_CONNECT"))
    unwrap(parents, find_node(root, "SE", "FINALSUM_"))
    for kind, name in (("CO", "SUMS"), ("TI", "INTRODUCTION"), ("TI", "GREETINGS"),
                       ("WI", "MYSAPCOM"), ("WI", "FOOTER"), ("WI", "ADDRESS"),
                       ("WI", "INFO"), ("PA", "NEXT")):
        drop_item(parents, find_node(root, kind, name))
    first = find_node(root, "PA", "FIRST")
    first.find(SF + "OBJ").find(SF + "PAGE").find(D + "NEXTPAGE").find(D + "INAME").text = "FIRST"
    for cond in list(root.iter(SF + "COND")):
        parent_map(root)[cond].remove(cond)

    bands = capture()
    item_at = next(i for i, b in enumerate(bands) if b["kind"] == "items")
    header_band = bands[item_at - 1]
    footer_band = bands[item_at + 1]
    if not any(p[0] == "L" and "Descricao" in p[10] for p in header_band["pieces"]):
        raise SystemExit("faixa de cabecalho dos itens nao achada")

    names = Names()
    style = Style()
    style.para()
    build_table(root, names, style, header_band, footer_band)

    rects, texts = [], []
    for band in bands[:item_at - 1]:
        for piece in band["pieces"]:
            if piece[0] == "R":
                x, y, w, h, fill = piece[1:6]
                rects.append(window_item(
                    names, X0 + float(x), band["y"] + float(y), float(w), float(h),
                    texts=[text_item(names, [(style.para(
                        size=1.0, color=",".join(map(str, YEL if fill else (255, 255, 255)))), "\u00a0")])],
                    border=border, fill=YEL if fill else None,
                ))
            else:
                texts.append(piece_window(names, style, band, piece))

    main_node = find_node(root, "WI", "MAIN")
    attr = main_node.find(SF + "OUTATTR").find(SF + "OUTATTR")
    top = header_band["y"]
    for tag, value in (("WLEFT", X0), ("WWIDTH", 197.0), ("WTOP", top), ("WHEIGHT", 297.0 - Y0 - top)):
        attr.find(D + tag).text = f"{value:.2f}"
        attr.find(D + "U_" + tag).text = "MM"
    page_succ = first.find(SF + "SUCC")
    for item in rects + texts:
        page_succ.append(item)

    holders = parent_map(root)
    for caption in list(root.iter(D + "T_CAPTION")):
        holders[caption].remove(caption)

    for item in root.iter():
        if item.text and "&" in item.text and L(item.tag) != "TDLINE":
            item.text = html.unescape(item.text)
    for item in root.iter(D + "TDLINE"):
        if item.text and ("&amp;" in item.text or "&apos;" in item.text):
            item.text = html.unescape(item.text)

    xml = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    text = xml.decode("utf-8")
    for banned in ("WA_BOOKING", "WA_CONNECTION", "T_SUMS", "CUSTOMER", "BOOKINGS", "CONNECTIONS",
                   src_name, "SF_STYLE_01", "USINA", "559901"):
        at = text.find(banned)
        if at >= 0:
            raise SystemExit(banned + " @ " + text[max(0, at - 80):at + 80])
    for needed in ("&amp;IS_DOC-EMIT_NOME&amp;", "&amp;IS_TOT-VIBSUF_T(C)&amp;", "&amp;WA_ITEM-VBC_ICMS(C)&amp;",
                   "ZAFP_S_RTC_TOT", "NATUREZA DA OPERACAO", "INFORMACOES COMPLEMENTARES"):
        if needed not in text:
            raise SystemExit("falta " + needed)

    out_xml = root_dir / "forms" / f"{FORM}.xml"
    out_xml.parent.mkdir(parents=True, exist_ok=True)
    out_xml.write_bytes(xml)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("form.xml", xml)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    chunks = [b64[i:i + 150] for i in range(0, len(b64), 150)]
    appends = "\n".join(f"    APPEND '{c}' TO lt_b64." for c in chunks)
    abap = (ABAP.replace("{appends}", appends).replace("{form}", FORM).replace("{style}", STYLE)
            .replace("{first_para}", style.paras[style.order[0]])
            .replace("{paras}", style.abap()).replace("{strings}", strings_abap()))
    long = [i + 1 for i, line in enumerate(abap.splitlines()) if len(line) > 255]
    if long:
        raise SystemExit(f"linha longa {long[:5]}")
    out_abap = Path(tempfile.gettempdir()) / "zcl_sf_danfe_run.abap"
    out_abap.write_text(abap, encoding="utf-8")
    print(f"xml={len(xml)} zip={len(buf.getvalue())} chunks={len(chunks)} windows={len(rects) + len(texts)} "
          f"paras={len(style.order)} abap={out_abap}")


ABAP = r"""CLASS zcl_sf_danfe_run DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
  PRIVATE SECTION.
    METHODS save_style
      IMPORTING out TYPE REF TO if_oo_adt_classrun_out
      RETURNING VALUE(rv_ok) TYPE abap_bool.
ENDCLASS.


CLASS zcl_sf_danfe_run IMPLEMENTATION.
  METHOD save_style.
    DATA lv_style TYPE tdssname VALUE '{style}'.
    DATA lv_objname TYPE sobj_name.
    DATA ls_head TYPE ssfcats.
    DATA ls_hout TYPE ssfcats.
    DATA lt_p0 TYPE STANDARD TABLE OF ssfparas.
    DATA ls_pm TYPE ssfparas.
    DATA ls_para TYPE ssfparas.
    DATA lt_para TYPE STANDARD TABLE OF ssfparas.
    DATA ls_str TYPE ssfstrings.
    DATA lt_str TYPE STANDARD TABLE OF ssfstrings.
    DATA ls_tab TYPE stxstab.
    DATA lt_tab TYPE STANDARD TABLE OF stxstab.
    DATA lt_err TYPE STANDARD TABLE OF tline.
    DATA lv_status TYPE tdactivate.
    DATA lv_oname TYPE tdssname.

    CALL FUNCTION 'SSF_READ_STYLE'
      EXPORTING  i_style_name        = 'SF_STYLE_01'
                 i_style_active_flag = 'A'
                 i_style_language    = sy-langu
      IMPORTING  e_header            = ls_head
      TABLES     e_paragraphs        = lt_p0
      EXCEPTIONS OTHERS              = 1.
    IF sy-subrc <> 0 OR lt_p0 IS INITIAL.
      out->write( |STYLE_READ_ERR { sy-subrc }| ).
      RETURN.
    ENDIF.
    READ TABLE lt_p0 INTO ls_pm INDEX 1.
    ls_head-stylename  = lv_style.
    ls_head-caption    = 'DANFE RTC'.
    ls_head-v_caption  = 'DANFE RTC'.
    ls_head-devclass   = '$TMP'.
    ls_head-langu      = sy-langu.
    ls_head-masterlang = sy-langu.
    ls_head-tdfirstpar = '{first_para}'.
    ls_head-tdfamily   = 'HELVE'.
    ls_head-tdheight   = '060'.
    ls_head-tdbold     = ' '.
    ls_head-tditalic   = ' '.
    CLEAR: ls_head-version, ls_head-firstuser, ls_head-firstdate, ls_head-firsttime.
{paras}
{strings}

    lv_objname = lv_style.
    CALL FUNCTION 'TR_TADIR_INTERFACE'
      EXPORTING wi_test_modus     = space
                wi_tadir_pgmid    = 'R3TR'
                wi_tadir_object   = 'SSST'
                wi_tadir_obj_name = lv_objname
                wi_tadir_devclass = '$TMP'
      EXCEPTIONS OTHERS           = 1.
    CALL FUNCTION 'SSF_SAVE_STYLE'
      EXPORTING i_header     = ls_head
                i_lock_style = 'X'
      IMPORTING e_header     = ls_hout
      TABLES    i_paragraphs = lt_para
                i_strings    = lt_str
                i_tabstops   = lt_tab.
    out->write( |STYLE_SAVE { sy-msgid } { sy-msgno } { sy-msgv1 } v={ ls_hout-version } p={ lines( lt_para ) }| ).
    CALL FUNCTION 'SSF_ACTIVATE_STYLE'
      EXPORTING  i_stylename        = lv_style
                 redirect_error_msg = 'X'
      IMPORTING  o_stylename        = lv_oname
                 o_status           = lv_status
      TABLES     error_msg          = lt_err
      EXCEPTIONS OTHERS             = 1.
    DATA(lv_rc) = sy-subrc.
    out->write( |STYLE_ACT rc={ lv_rc } status={ lv_status } err={ lines( lt_err ) }| ).
    LOOP AT lt_err INTO DATA(ls_e) TO 8.
      out->write( |STYLE_MSG { ls_e-tdline }| ).
    ENDLOOP.
    IF lv_rc = 0 AND lv_status = 'A'.
      rv_ok = abap_true.
    ENDIF.
    COMMIT WORK.
  ENDMETHOD.

  METHOD if_oo_adt_classrun~main.
    DATA lt_b64 TYPE string_table.
    DATA lv_b64 TYPE string.
    DATA lv_zip TYPE xstring.
    DATA lv_xml TYPE xstring.
    DATA lv_form TYPE tdsfname VALUE '{form}'.
    DATA lv_objname TYPE sobj_name.
    DATA lo_sform TYPE REF TO cl_ssf_fb_smart_form.
    DATA lo_ixml TYPE REF TO if_ixml.
    DATA lv_doc TYPE REF TO if_ixml_document.
    DATA lv_fm TYPE rs38l_fnam.
    DATA ls_ctrl TYPE ssfctrlop.
    DATA ls_out TYPE ssfcompop.
    DATA ls_res TYPE ssfcrescl.
    DATA lt_otf TYPE TABLE OF itcoo.
    DATA lt_pdf TYPE TABLE OF tline.
    DATA lv_pdf TYPE xstring.
    DATA lv_size TYPE i.
    DATA ls_doc TYPE zafp_s_rtc_doc.
    DATA ls_tot TYPE zafp_s_rtc_tot.
    DATA ls_itm TYPE zafp_s_rtc_itm.
    DATA lt_itm TYPE zafp_tt_rtc_itm.
    DATA lt_call TYPE abap_func_parmbind_tab.
    DATA lt_exc TYPE abap_func_excpbind_tab.
    DATA ls_p TYPE abap_func_parmbind.
    DATA lv_uset TYPE char1.
    DATA lv_locked TYPE abap_bool.

    IF save_style( out ) = abap_false.
      RETURN.
    ENDIF.

{appends}
    lv_b64 = concat_lines_of( table = lt_b64 ).
    lv_zip = cl_http_utility=>decode_x_base64( encoded = lv_b64 ).
    DATA(lo_zip) = NEW cl_abap_zip( ).
    lo_zip->load( zip = lv_zip ).
    lo_zip->get( EXPORTING name = 'form.xml' IMPORTING content = lv_xml ).
    DATA(lv_xmls) = cl_abap_codepage=>convert_from( lv_xml ).
    REPLACE ALL OCCURRENCES OF '<SPRAS>E</SPRAS>' IN lv_xmls WITH |<SPRAS>{ sy-langu }</SPRAS>|.
    lv_xml = cl_abap_codepage=>convert_to( lv_xmls ).

    lo_ixml = cl_ixml=>create( ).
    lv_doc = lo_ixml->create_document( ).
    DATA(lo_sf) = lo_ixml->create_stream_factory( ).
    DATA(lo_parser) = lo_ixml->create_parser(
      stream_factory = lo_sf
      istream        = lo_sf->create_istream_xstring( string = lv_xml )
      document       = lv_doc ).
    IF lo_parser->parse( ) <> 0.
      out->write( |PARSE_ERR| ).
      RETURN.
    ENDIF.

    lv_objname = lv_form.
    CALL FUNCTION 'TR_TADIR_INTERFACE'
      EXPORTING wi_test_modus     = space
                wi_tadir_pgmid    = 'R3TR'
                wi_tadir_object   = 'SSFO'
                wi_tadir_obj_name = lv_objname
                wi_tadir_devclass = '$TMP'
      EXCEPTIONS OTHERS           = 1.
    CREATE OBJECT lo_sform.
    lo_sform->header-devclass   = '$TMP'.
    lo_sform->header-masterlang = sy-langu.
    TRY.
        lo_sform->xml_upload( EXPORTING dom      = lv_doc->get_root_element( )
                                        formname = lv_form
                                        language = sy-langu
                              CHANGING  sform    = lo_sform ).
        TRY.
            lo_sform->check( ).
            out->write( |CHECK_OK| ).
          CATCH cx_ssf_fb_check INTO DATA(lx_chk).
            out->write( |CHECK { lx_chk->get_text( ) } N={ lines( lx_chk->error_table ) }| ).
            LOOP AT lx_chk->error_table INTO DATA(ls_err) TO 10.
              out->write( |ERR { ls_err-msg }| ).
            ENDLOOP.
        ENDTRY.
        lo_sform->enqueue( EXPORTING language_upd_exit       = ' '
                                     suppress_language_check = 'X'
                                     suppress_corr_check     = 'X'
                                     mode                    = 'MODIFY'
                                     formname                = lv_form
                           IMPORTING devclass                = DATA(lv_dev)
                                     new_master_language     = DATA(lv_ml)
                                     korrnum                 = DATA(lv_kr)
                                     modification_language   = DATA(lv_mo) ).
        lv_locked = abap_true.
        lo_sform->header-formname   = lv_form.
        lo_sform->header-devclass   = lv_dev.
        lo_sform->header-masterlang = lv_ml.
        lo_sform->header-lastuser   = sy-uname.
        lo_sform->header-lastdate   = sy-datum.
        lo_sform->header-lasttime   = sy-uzeit.
        lo_sform->store( EXPORTING im_formname = lv_form
                                   im_language = lv_ml
                                   im_active   = 'X' ).
        lo_sform->dequeue( formname = lv_form ).
        lv_locked = abap_false.
        COMMIT WORK.
        out->write( |STORE_OK| ).
      CATCH cx_root INTO DATA(lx).
        IF lv_locked = abap_true.
          lo_sform->dequeue( formname = lv_form ).
        ENDIF.
        out->write( |STORE_EX { lx->get_text( ) }| ).
        IF lx IS INSTANCE OF cx_ssf_fb.
          DATA(lx_fb) = CAST cx_ssf_fb( lx ).
          IF lx_fb->table_dref IS BOUND.
            DATA lt_objt TYPE SORTED TABLE OF stxfobjt WITH NON-UNIQUE KEY langu formname objtype iname.
            FIELD-SYMBOLS <lt_any> TYPE ANY TABLE.
            ASSIGN lx_fb->table_dref->* TO <lt_any>.
            IF sy-subrc = 0.
              MOVE-CORRESPONDING <lt_any> TO lt_objt.
              DATA ls_prev TYPE stxfobjt.
              DATA lv_dups TYPE i.
              LOOP AT lt_objt INTO DATA(ls_o).
                IF ls_o-langu = ls_prev-langu AND ls_o-objtype = ls_prev-objtype AND ls_o-iname = ls_prev-iname
                   AND lv_dups < 15.
                  lv_dups = lv_dups + 1.
                  out->write( |DUP { ls_o-langu } { ls_o-objtype } { ls_o-iname } { ls_o-caption }| ).
                ENDIF.
                ls_prev = ls_o.
              ENDLOOP.
              out->write( |OBJT { lines( lt_objt ) } dups={ lv_dups }| ).
            ENDIF.
          ENDIF.
        ENDIF.
        RETURN.
    ENDTRY.

    CALL FUNCTION 'FB_GENERATE_FORM'
      EXPORTING i_formname          = lv_form
      EXCEPTIONS no_name            = 1
                 no_form            = 2
                 no_active_source   = 3
                 generation_error   = 4
                 illegal_formtype   = 5
                 OTHERS             = 6.
    IF sy-subrc <> 0.
      out->write( |GEN_ERR { sy-subrc } { sy-msgid } { sy-msgno } { sy-msgv1 } { sy-msgv2 }| ).
      RETURN.
    ENDIF.
    out->write( |GEN_OK| ).

    CALL FUNCTION 'SSF_FUNCTION_MODULE_NAME'
      EXPORTING formname           = lv_form
      IMPORTING fm_name            = lv_fm
      EXCEPTIONS no_form           = 1
                 no_function_module = 2
                 OTHERS            = 3.
    IF sy-subrc <> 0.
      out->write( |FM_ERR { sy-subrc } { sy-msgid } { sy-msgno } { sy-msgv1 } { sy-msgv2 }| ).
      RETURN.
    ENDIF.
    out->write( |FM={ lv_fm }| ).

    ls_doc-crt = '3'.
    ls_doc-tpimp = '1'.
    ls_doc-emit_nome = 'USINA MODELO RTC'.
    ls_doc-nnf = '559901'.
    ls_doc-serie = '001'.
    ls_doc-emit_end = 'Rua da Usina, 100 - Centro'.
    ls_doc-emit_mun = 'Maringa/PR - CEP 87000-000'.
    ls_doc-folha = '1/1'.
    ls_doc-chave = '41261200000000000000550010005599011000000010'.
    ls_doc-natop = 'Venda de producao do estabelecimento'.
    ls_doc-protocolo = '135260000000000 - 02/12/2026 10:00:00'.
    ls_doc-ie = '000.00000-00'.
    ls_doc-iest = '000.00000-00'.
    ls_doc-cnpj = '00.000.000/0001-00'.
    ls_doc-crt_txt = '3 - REGIME NORMAL'.
    ls_doc-dest_nome = 'Cliente Exemplo S/A'.
    ls_doc-dest_cnpj = '11.111.111/0001-11'.
    ls_doc-dhemi = '02/12/2026'.
    ls_doc-dest_end = 'Av. Cliente, 200 - Centro'.
    ls_doc-dest_mun = 'Cidade / PR'.
    ls_doc-dhsaida = '02/12/2026'.
    ls_doc-dup1 = 'Dup 001 - venc. 02/01 - 700,00'.
    ls_doc-dup2 = 'Dup 002 - venc. 02/02 - 700,00'.
    ls_doc-dup3 = 'Dup 003 - venc. 02/03 - 0,00'.
    ls_doc-transp = 'Transportadora Exemplo'.
    ls_doc-frete = '0 - Remetente'.
    ls_doc-placa = 'AAA0A00'.
    ls_doc-pesob = '1.500 kg'.
    ls_doc-pesol = '1.400 kg'.
    ls_doc-infcpl = 'Texto legal de CBS/IBS e IS da nota de exemplo.'.
    ls_doc-insc_mun = '00000000'.
    ls_doc-vprod = 1400.
    ls_doc-vnf = 1400.
    ls_itm-descr = cl_abap_codepage=>convert_from( source = CONV xstring( '41C3A7C3BA6361722064652063616E61' ) ).
    ls_itm-ncm = '17019900'.
    ls_itm-cclasstrib = '200001'.
    ls_itm-cstcfop = '000/5102'.
    ls_itm-qtd = 10.
    ls_itm-unid = 'KG'.
    ls_itm-vun = 100.
    ls_itm-vtot = 1000.
    ls_itm-vbc_icms = 1000.
    ls_itm-picms = 18.
    ls_itm-vicms = 180.
    ls_itm-vbc_ipi = 1000.
    ls_itm-pipi = 5.
    ls_itm-vipi = 50.
    ls_itm-vbc_ibscbs = 1000.
    ls_itm-pcbs = 9 / 10.
    ls_itm-pibsuf = 1 / 10.
    ls_itm-vcbs = 9.
    ls_itm-vibsuf = 1.
    APPEND ls_itm TO lt_itm.
    CLEAR ls_itm.
    ls_itm-descr = 'CAFE EM GRAOS'.
    ls_itm-ncm = '09012100'.
    ls_itm-cclasstrib = '200002'.
    ls_itm-cstcfop = '000/5102'.
    ls_itm-qtd = 5.
    ls_itm-unid = 'SC'.
    ls_itm-vun = 80.
    ls_itm-vtot = 400.
    ls_itm-vbc_icms = 400.
    ls_itm-picms = 12.
    ls_itm-vicms = 48.
    ls_itm-vbc_ipi = 400.
    ls_itm-vbc_ibscbs = 400.
    ls_itm-pcbs = 9 / 10.
    ls_itm-pibsuf = 1 / 10.
    ls_itm-vcbs = 36 / 10.
    ls_itm-vibsuf = 4 / 10.
    APPEND ls_itm TO lt_itm.
    ls_tot-vbc_t = 1400.
    ls_tot-vicms_t = 228.
    ls_tot-vipi_t = 50.
    ls_tot-vcbs_t = 126 / 10.
    ls_tot-vibsuf_t = 14 / 10.

    ls_ctrl-no_dialog = 'X'.
    ls_ctrl-getotf = 'X'.
    ls_ctrl-device = 'PRINTER'.
    ls_ctrl-langu = sy-langu.
    ls_out-tddest = 'LP01'.
    ls_out-tdimmed = 'X'.
    ls_out-tdnoprev = 'X'.
    ls_out-tdnewid = 'X'.
    lv_uset = space.
    ls_p-kind = abap_func_exporting.
    ls_p-name = 'CONTROL_PARAMETERS'.
    GET REFERENCE OF ls_ctrl INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-name = 'OUTPUT_OPTIONS'.
    GET REFERENCE OF ls_out INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-name = 'USER_SETTINGS'.
    GET REFERENCE OF lv_uset INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-name = 'IS_DOC'.
    GET REFERENCE OF ls_doc INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-name = 'IS_TOT'.
    GET REFERENCE OF ls_tot INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-name = 'IT_ITEM'.
    GET REFERENCE OF lt_itm INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    ls_p-kind = abap_func_importing.
    ls_p-name = 'JOB_OUTPUT_INFO'.
    GET REFERENCE OF ls_res INTO ls_p-value.
    INSERT ls_p INTO TABLE lt_call.
    lt_exc = VALUE #( ( name = 'FORMATTING_ERROR' value = 1 )
                      ( name = 'INTERNAL_ERROR' value = 2 )
                      ( name = 'SEND_ERROR' value = 3 )
                      ( name = 'USER_CANCELED' value = 4 )
                      ( name = 'OTHERS' value = 5 ) ).
    CALL FUNCTION lv_fm
      PARAMETER-TABLE lt_call
      EXCEPTION-TABLE lt_exc.
    IF sy-subrc <> 0.
      out->write( |RENDER_RC { sy-subrc } { sy-msgid } { sy-msgno } { sy-msgv1 }| ).
      RETURN.
    ENDIF.
    lt_otf = ls_res-otfdata.
    CALL FUNCTION 'CONVERT_OTF'
      EXPORTING format       = 'PDF'
      IMPORTING bin_filesize = lv_size
                bin_file     = lv_pdf
      TABLES    otf          = lt_otf
                lines        = lt_pdf
      EXCEPTIONS OTHERS      = 4.
    IF xstrlen( lv_pdf ) = 0.
      out->write( |PDF_EMPTY| ).
      RETURN.
    ENDIF.
    DATA(lv_b64out) = cl_http_utility=>encode_x_base64( unencoded = lv_pdf ).
    DATA lv_all TYPE i.
    DATA lv_off TYPE i.
    DATA lv_take TYPE i.
    DATA lv_i TYPE i.
    lv_all = strlen( lv_b64out ).
    DATA(lv_tot) = ( lv_all + 999 ) DIV 1000.
    WHILE lv_off < lv_all.
      lv_i = lv_i + 1.
      lv_take = lv_all - lv_off.
      IF lv_take > 1000.
        lv_take = 1000.
      ENDIF.
      out->write( |PDF { lv_i }/{ lv_tot } { substring( val = lv_b64out off = lv_off len = lv_take ) }| ).
      lv_off = lv_off + lv_take.
    ENDWHILE.
    out->write( |PDF_DONE bytes={ xstrlen( lv_pdf ) }| ).
  ENDMETHOD.
ENDCLASS.
"""


if __name__ == "__main__":
    main()
