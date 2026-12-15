# -*- coding: utf-8 -*-
"""XDP do ZAFP_DANFE_RTC no desenho do ZAFP_DANFE_LAY. So rotulo fica no XDP."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.sax.saxutils import escape

W = 196.85
ROW = 196.5
YEL = "255,243,180"
BLUE = "0,90,170"

DOC = [
    "CRT", "TPIMP", "EMIT_NOME", "EMIT_END", "EMIT_MUN", "NNF", "SERIE", "FOLHA",
    "CHAVE", "NATOP", "PROTOCOLO", "IE", "IEST", "CNPJ", "CRT_TXT",
    "DEST_NOME", "DEST_CNPJ", "DHEMI", "DEST_END", "DEST_MUN", "DHSAIDA",
    "DUP1", "DUP2", "DUP3", "TRANSP", "FRETE", "PLACA", "PESOB", "PESOL",
    "INFCPL", "INSC_MUN", "VPROD", "VFRETE", "VSEG", "VDESC", "VOUTRO", "VNF",
]
TOT = [
    "VBC_T", "VICMS_T", "VBCST_T", "VST_T", "VIPI_T",
    "VFCP_T", "VFCPST_T", "VDIFAL_T", "VFCPUF_T",
    "VBCMONO_T", "VBCMRET_T", "VICMONO_T", "VICMRET_T",
    "VIBSUF_T", "VIBSMUN_T", "VCBS_T", "VIS_T",
    "VCBSMONO_T", "VIBSMRET_T", "VCBSMRET_T",
    "VSERV_T", "VBCISS_T", "VISS_T",
]
ITEM = [
    "DESCR", "NCM", "CCLASSTRIB", "CSTCFOP", "QTD", "UNID", "VUN", "VTOT",
    "VBC_ICMS", "PICMS", "VICMS", "VBC_IPI", "PIPI", "VIPI",
    "VBC_IBSCBS", "PCBS", "PIBSUF", "PIBSMUN", "VCBS", "VIBSUF", "VIBSMUN",
    "VBC_IS", "PIS", "VIS",
]
MONEY = {
    "VUN", "VTOT", "VBC_ICMS", "VICMS", "VBC_IPI", "VIPI", "VBC_IBSCBS",
    "VCBS", "VIBSUF", "VIBSMUN", "VBC_IS", "VIS",
    "VPROD", "VFRETE", "VSEG", "VDESC", "VOUTRO", "VNF",
    "VBC_T", "VICMS_T", "VBCST_T", "VST_T", "VIPI_T",
    "VFCP_T", "VFCPST_T", "VDIFAL_T", "VFCPUF_T",
    "VBCMONO_T", "VBCMRET_T", "VICMONO_T", "VICMRET_T",
    "VIBSUF_T", "VIBSMUN_T", "VCBS_T", "VIS_T",
    "VCBSMONO_T", "VIBSMRET_T", "VCBSMRET_T",
    "VSERV_T", "VBCISS_T", "VISS_T",
}

NS_T = "http://www.xfa.org/schema/xfa-template/2.8/"
NS_D = "http://ns.adobe.com/data-description/"
NS_X = "http://www.xfa.org/schema/xfa-data/1.0/"
NS_C = "http://www.xfa.org/schema/xfa-connection-set/2.1/"
bands = []


def mm(value):
    return f"{value:.2f}mm"


def rect(x, y, w, h, fill=None):
    color = f'<fill><color value="{fill}"/></fill>' if fill else ""
    return (
        f'<draw x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f'<value><rectangle><edge thickness="0.5pt"/>{color}</rectangle></value></draw>'
    )


def label(x, y, w, h, text, size=5, bold=False, align="left", color=None):
    weight = ' weight="bold"' if bold else ""
    color_xml = f"<fill><color value=\"{color}\"/></fill>" if color else ""
    halign = f' hAlign="{align}"' if align != "left" else ""
    return (
        f'<draw x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f'<font typeface="Arial" size="{size}pt"{weight}>{color_xml}</font>'
        f"<para{halign} vAlign=\"middle\"/>"
        f"<value><text>{escape(text)}</text></value></draw>"
    )


def field(name, x, y, w, h, size=6, bold=True, align="left", face="Arial", ref=None):
    weight = ' weight="bold"' if bold else ""
    halign = f' hAlign="{align}"' if align != "left" else ""
    return (
        f'<field name="{name}" x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f"<ui><textEdit/></ui>"
        f'<font typeface="{face}" size="{size}pt"{weight}/>'
        f"<para{halign} vAlign=\"middle\"/>"
        f'<bind match="dataRef" ref="{ref or name}"/></field>'
    )


def band(h, pieces):
    bands.append(f'<subform w="{mm(W)}" h="{mm(h)}">{"".join(pieces)}</subform>')


def title(text, color=BLUE):
    band(4.2, [label(0.4, 0.2, 190, 3.8, text, 6.5, True, "left", color)])


def boxes(h, cols):
    bits = []
    x = 0.0
    for width, fill, parts in cols:
        bits.append(rect(x, 0, width, h, fill))
        bits.extend(parts(x, width, h))
        x += width
    if abs(x - ROW) > 0.05:
        raise SystemExit(f"row width {x}")
    band(h, bits)


def cap_value(caption, fname, value_size=6.2, align="left", ref=None):
    def parts(x, w, h):
        out = [label(x + 0.6, 0.15, w - 1.2, 3.1, caption, 4.2)]
        if fname:
            face = "Courier New" if fname == "DESCR" else "Arial"
            out.append(field(
                fname, x + 0.5, 3.2, w - 1.1, h - 3.5,
                value_size, True, "right" if fname in MONEY else align, face, ref,
            ))
        return out
    return parts


def grid(h, specs, fill=None, ref_prefix=None):
    cols = []
    for spec in specs:
        width, caption, fname = spec[:3]
        if len(spec) > 3:
            ref = spec[3]
        elif ref_prefix:
            ref = f"{ref_prefix}.{fname}"
        else:
            ref = None
        cols.append((width, fill, cap_value(caption, fname, ref=ref)))
    boxes(h, cols)


def alias(name, ref, x, y, w, h, size=6, bold=True, align="center"):
    weight = ' weight="bold"' if bold else ""
    halign = f' hAlign="{align}"' if align != "left" else ""
    return (
        f'<field name="{name}" x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f"<ui><textEdit/></ui>"
        f'<font typeface="Arial" size="{size}pt"{weight}/>'
        f"<para{halign} vAlign=\"middle\"/>"
        f'<bind match="dataRef" ref="{ref}"/></field>'
    )


def stack_labeled(pairs, w, h):
    lh = h / len(pairs)
    bits = []
    for index, (caption, fname) in enumerate(pairs):
        y = index * lh
        bits.append(label(0.2, y, 7.2, lh, caption, 4.4))
        bits.append(field(fname, 7.2, y + 0.15, w - 7.6, lh - 0.3, 5.2, True, "right"))
    return bits


def stack_pairs(rows, w, h):
    lh = h / len(rows)
    half = (w - 0.6) / 2
    bits = []
    for index, (left, right) in enumerate(rows):
        y = index * lh
        bits.append(field(left, 0.15, y + 0.1, half, lh - 0.2, 5, True, "right"))
        bits.append(field(right, 0.3 + half, y + 0.1, half, lh - 0.2, 5, True, "right"))
    return bits


def item_cell(w, pieces, fill=None):
    body = rect(0, 0, w, 16, fill) + "".join(pieces)
    return f'<subform w="{mm(w)}" h="16mm">{body}</subform>'


def item_row():
    descr = item_cell(58, [
        field("DESCR", 0.4, 0.3, 57, 5, 6, True, "left", "Courier New"),
        field("NCM", 0.4, 5.5, 56, 3.4, 5.5, False, "left"),
        label(0.4, 9.2, 20, 3.4, "cClassTrib", 5),
        field("CCLASSTRIB", 20, 9.1, 36, 3.6, 5.5, True, "left"),
    ])
    cst = item_cell(18, [field("CSTCFOP", 0.3, 0.4, 17.2, 6, 5.5, True, "left")])
    qty = item_cell(22, [
        field("QTD", 0.3, 0.3, 21.2, 5, 6, True, "right"),
        field("UNID", 0.3, 5.6, 21.2, 4, 6, True, "right"),
    ])
    vun = item_cell(20, [field("VUN", 0.3, 0.4, 19.2, 6, 6, True, "right")])
    vtot = item_cell(22, [field("VTOT", 0.3, 0.4, 21.2, 6, 6, True, "right")])
    bases = item_cell(20, stack_labeled([
        ("ICMS", "VBC_ICMS"), ("IBS", "VBC_IBSCBS"), ("IS", "VBC_IS"), ("IPI", "VBC_IPI"),
    ], 20, 16), YEL)
    rates = item_cell(18, stack_pairs([
        ("PICMS", "PCBS"), ("PIBSUF", "PIPI"), ("PIBSMUN", "PIS"),
    ], 18, 16), YEL)
    values = item_cell(18.5, stack_pairs([
        ("VICMS", "VCBS"), ("VIBSUF", "VIPI"), ("VIBSMUN", "VIS"),
    ], 18.5, 16), YEL)
    return (
        '<subform name="DATA" layout="row"><occur max="-1"/>'
        + descr + cst + qty + vun + vtot + bases + rates + values
        + '<bind match="dataRef" ref="DATA[*]"/></subform>'
    )


def build():
    bands.clear()
    boxes(17, [
        (159, None, lambda x, w, h: [
            label(x + 0.8, 0.4, w - 1.6, 4.6, "RECEBEMOS DE", 4.6),
            alias("EMIT_CANHOTO", "EMIT_NOME", x + 22, 0.3, 70, 4.8, 5.5, True, "left"),
            label(x + 0.8, 5.2, w - 1.6, 5, "OS PRODUTOS E SERVICOS DA NF-E INDICADA AO LADO", 4.5),
            label(x + 0.8, 10.4, 70, 5, "DATA DE RECEBIMENTO", 4.5),
            label(x + 78, 10.4, 78, 5, "IDENTIFICACAO E ASSINATURA DO RECEBEDOR", 4.5),
        ]),
        (37.5, None, lambda x, w, h: [
            label(x, 0.2, w, 4.2, "NF-e", 8, True, "center"),
            alias("NNF_CANHOTO", "NNF", x + 1, 4.6, w - 2, 4.5, 6, True, "center"),
            label(x + 1, 9.4, 12, 4, "Serie", 5, False, "right"),
            alias("SERIE_CANHOTO", "SERIE", x + 14, 9.2, w - 16, 4.2, 6, True, "left"),
        ]),
    ])
    boxes(34, [
        (84, None, lambda x, w, h: [
            field("EMIT_NOME", x + 1, 1.5, w - 2, 8, 8, True, "center"),
            field("EMIT_END", x + 1, 11, w - 2, 6, 6, False, "center"),
            field("EMIT_MUN", x + 1, 18, w - 2, 6, 6, False, "center"),
        ]),
        (40, None, lambda x, w, h: [
            label(x, 0.4, w, 5, "DANFE", 9, True, "center"),
            label(x + 1, 5.6, w - 2, 6, "Documento auxiliar da nota fiscal eletronica", 4, False, "center"),
            label(x + 1, 12, w - 2, 4, "0-Entrada / 1-Saida", 4.5, False, "center"),
            field("TPIMP", x + 16, 16, 8, 5.5, 8, True, "center"),
            label(x + 1, 22.2, 6, 4, "No", 4.5, False, "right"),
            field("NNF", x + 7.5, 22, 16, 4.2, 4.8, True, "center"),
            label(x + 23.5, 22.2, 8, 4, "Serie", 4.2, False, "right"),
            field("SERIE", x + 31.5, 22, 7.5, 4.2, 4.8, True, "left"),
            label(x + 1, 27.2, 14, 4, "Folha", 4.5, False, "right"),
            field("FOLHA", x + 16, 27, 14, 4.2, 5, True, "left"),
        ]),
        (72.5, None, lambda x, w, h: [
            label(x + 0.8, 0.6, w - 1.6, 4, "CHAVE DE ACESSO", 4.3),
            field("CHAVE", x + 0.8, 5.5, w - 1.6, 6, 5.2, True, "center", "Courier New"),
            label(x + 0.8, 14, w - 1.6, 12, "Consulta de autenticidade no portal nacional da NF-e www.nfe.fazenda.gov.br/portal ou no site da SEFAZ autorizadora", 4, False, "center"),
        ]),
    ])
    grid(8.5, [
        (122, "NATUREZA DA OPERACAO", "NATOP"),
        (74.5, "PROTOCOLO DE AUTORIZACAO DE USO", "PROTOCOLO"),
    ])
    grid(8, [
        (65, "INSCRICAO ESTADUAL", "IE"),
        (65, "INSCR. ESTADUAL DO SUBST. TRIBUTARIO", "IEST"),
        (66.5, "CNPJ / CPF", "CNPJ"),
    ])
    boxes(8.5, [
        (114, None, cap_value("CODIGO DE REGIME TRIBUTARIO (CRT - C21)", "CRT_TXT")),
        (82.5, YEL, lambda x, w, h: [
            label(x + 0.6, 0.2, w - 1.2, 3.2, "TIPO DE REGIME DE APURACAO DO IBS E DA CBS", 4),
            label(x + 0.6, 3.6, w - 1.2, 4.2, "Reservado - nao imprimir ate NT futura", 5.5, True),
        ]),
    ])
    title("DESTINATARIO / REMETENTE")
    grid(8, [
        (98, "NOME / RAZAO SOCIAL", "DEST_NOME"),
        (50, "CNPJ / CPF", "DEST_CNPJ"),
        (48.5, "DATA DE EMISSAO", "DHEMI"),
    ])
    grid(8, [
        (98, "ENDERECO", "DEST_END"),
        (50, "MUNICIPIO / UF", "DEST_MUN"),
        (48.5, "DATA DE SAIDA", "DHSAIDA"),
    ])
    title("FATURA / DUPLICATA")
    grid(7, [
        (65.5, "DUPLICATA", "DUP1"),
        (65.5, "DUPLICATA", "DUP2"),
        (65.5, "DUPLICATA", "DUP3"),
    ])
    title("TOTAL DOS PRODUTOS E TOTAL DA NOTA", "0,0,0")
    grid(8, [
        (32.75, "VALOR TOTAL DOS PRODUTOS", "VPROD"),
        (32.75, "VALOR DO FRETE", "VFRETE"),
        (32.75, "VALOR DO SEGURO", "VSEG"),
        (32.75, "DESCONTO", "VDESC"),
        (32.75, "OUTRAS DESPESAS", "VOUTRO"),
        (32.75, "VALOR TOTAL DA NOTA", "VNF"),
    ])
    title("TOTAL DO ICMS / IPI", "0,0,0")
    grid(7.6, [
        (39.3, "BASE DE CALCULO DO ICMS", "VBC_T"),
        (39.3, "VALOR DO ICMS", "VICMS_T"),
        (39.3, "BASE DE CALCULO DO ICMS ST", "VBCST_T"),
        (39.3, "VALOR DO ICMS ST", "VST_T"),
        (39.3, "VALOR DO IPI", "VIPI_T"),
    ])
    grid(7.6, [
        (49.125, "VALOR DO FCP", "VFCP_T"),
        (49.125, "VALOR DO FCP RETIDO POR ST", "VFCPST_T"),
        (49.125, "VALOR DO DIFAL DA UF DESTINO", "VDIFAL_T"),
        (49.125, "VALOR DO FCP DA UF DESTINO", "VFCPUF_T"),
    ])
    grid(7.6, [
        (49.125, "BC DO ICMS MONOFASICO", "VBCMONO_T"),
        (49.125, "BC ICMS MONOF. RETENCAO", "VBCMRET_T"),
        (49.125, "VALOR ICMS MONOFASICO", "VICMONO_T"),
        (49.125, "VALOR ICMS MONOF. RETENCAO", "VICMRET_T"),
    ])
    title("TOTAL DO IBS / CBS / IS", "140,90,0")
    grid(8, [
        (49.125, "VALOR DO IBS UF", "VIBSUF_T"),
        (49.125, "VALOR DO IBS MUNICIPIO", "VIBSMUN_T"),
        (49.125, "VALOR DO CBS", "VCBS_T"),
        (49.125, "VALOR DO IMPOSTO SELETIVO", "VIS_T"),
    ], YEL)
    grid(8, [
        (65.5, "VALOR DO CBS MONOFASICO", "VCBSMONO_T"),
        (65.5, "IBS MONOF. POR RETENCAO", "VIBSMRET_T"),
        (65.5, "CBS MONOF. POR RETENCAO", "VCBSMRET_T"),
    ], YEL)
    title("CALCULO DO ISSQN")
    grid(8, [
        (52.5, "INSCRICAO MUNICIPAL", "INSC_MUN", "$record.IS_DOC.INSC_MUN"),
        (48, "VALOR TOTAL DOS SERVICOS", "VSERV_T"),
        (48, "BASE DE CALCULO DO ISSQN", "VBCISS_T"),
        (48, "VALOR DO ISSQN", "VISS_T"),
    ])
    title("TRANSPORTADOR / VOLUMES TRANSPORTADOS")
    grid(8, [
        (66, "RAZAO SOCIAL", "TRANSP"),
        (35, "FRETE POR CONTA", "FRETE"),
        (31.5, "PLACA", "PLACA"),
        (32, "PESO BRUTO", "PESOB"),
        (32, "PESO LIQUIDO", "PESOL"),
    ], ref_prefix="$record.IS_DOC")
    title("DADOS DOS PRODUTOS / SERVICOS", "0,0,0")
    band(4, [label(0.4, 0.2, 190, 3.6, "Aliquota e valor, cada linha: ICMS e CBS, IBS UF e IPI, IBS MUN e IS", 5)])
    boxes(7, [
        (58, None, lambda x, w, h: [label(x + 0.4, 0.4, w - 0.8, h - 0.8, "Descricao do produto / servico", 4.2, True)]),
        (18, None, lambda x, w, h: [label(x + 0.3, 0.4, w - 0.6, h - 0.8, "CST / CFOP", 4.2, True)]),
        (22, None, lambda x, w, h: [label(x + 0.3, 0.4, w - 0.6, h - 0.8, "Qtd / Un", 4.2, True, "center")]),
        (20, None, lambda x, w, h: [label(x + 0.3, 0.4, w - 0.6, h - 0.8, "Vlr unit.", 4.2, True, "center")]),
        (22, None, lambda x, w, h: [label(x + 0.3, 0.4, w - 0.6, h - 0.8, "Vlr total", 4.2, True, "center")]),
        (20, YEL, lambda x, w, h: [label(x + 0.3, 0.4, w - 0.6, h - 0.8, "Bases de calculo", 4, True)]),
        (18, YEL, lambda x, w, h: [label(x + 0.2, 0.4, w - 0.4, h - 0.8, "Aliquotas", 4, True)]),
        (18.5, YEL, lambda x, w, h: [label(x + 0.2, 0.4, w - 0.4, h - 0.8, "Valor dos tributos", 4, True)]),
    ])
    cols = "58mm 18mm 22mm 20mm 22mm 20mm 18mm 18.5mm"
    bands.append(
        f'<subform name="IT_ITEM" layout="table" columnWidths="{cols}" w="{mm(ROW)}">'
        + item_row()
        + '<bind match="dataRef" ref="$record.IT_ITEM"/></subform>'
    )
    boxes(16, [
        (116, None, lambda x, w, h: [
            label(x + 0.6, 0.4, w - 1.2, 4, "INFORMACOES COMPLEMENTARES", 4.5, True),
            field("INFCPL", x + 0.6, 5, w - 1.2, 9, 5.5, False, "left", ref="$record.IS_DOC.INFCPL"),
        ]),
        (32, YEL, lambda x, w, h: [
            label(x + 0.4, 0.4, w - 0.8, 4, "CODIGO NT", 4.5, True),
            label(x + 0.4, 6, w - 0.8, 5, "aguarda NT", 6, True, "center"),
        ]),
        (48.5, None, lambda x, w, h: [
            label(x + 0.6, 0.4, w - 1.2, 4, "RESERVADO AO FISCO", 4.5, True),
        ]),
    ])

    icms_at = next(i for i, b in enumerate(bands) if "TOTAL DO ICMS / IPI" in b)
    prod_at = next(i for i, b in enumerate(bands) if "DADOS DOS PRODUTOS" in b)
    body = (
        '<subform name="IS_DOC" layout="tb" w="196.85mm">'
        + "".join(bands[:icms_at])
        + '<bind match="dataRef" ref="$record.IS_DOC"/></subform>'
        + '<subform name="IS_TOT" layout="tb" w="196.85mm">'
        + "".join(bands[icms_at:prod_at])
        + '<bind match="dataRef" ref="$record.IS_TOT"/></subform>'
        + "".join(bands[prod_at:])
    )
    return f'''<?xml version="1.0" encoding="utf-8"?>
<xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/" timeStamp="2026-12-02T18:40:00Z" uuid="c8d2e3f4-5a61-4b72-9c03-1d2e3f4a5b6c">
<template xmlns="{NS_T}">
<subform layout="tb" name="data" w="{mm(W)}">
<pageSet>
<pageArea id="Page1" name="Page1">
<contentArea h="284.3001mm" w="197.3002mm" x="0.25in" y="0.25in"/>
<medium long="297mm" short="210mm" stock="a4"/>
</pageArea>
</pageSet>
<subform layout="tb" name="sfMain" w="{mm(W)}">
{body}
</subform>
</subform>
</template>
<xfa:datasets xmlns:xfa="{NS_X}">
<xfa:data xfa:dataNode="dataGroup"/>
<dd:dataDescription xmlns:dd="{NS_D}" dd:name="data">
<data>
<IS_DOC dd:minOccur="0">{"".join(f"<{n}/>" for n in DOC)}</IS_DOC>
<IT_ITEM dd:minOccur="0"><DATA dd:maxOccur="-1">{"".join(f"<{n}/>" for n in ITEM)}</DATA></IT_ITEM>
<IS_TOT dd:minOccur="0">{"".join(f"<{n}/>" for n in TOT)}</IS_TOT>
</data>
</dd:dataDescription>
</xfa:datasets>
<connectionSet xmlns="{NS_C}">
<xsdConnection dataDescription="data" name="ZAFP_DANFE_RTC"><uri/><rootElement>data</rootElement></xsdConnection>
</connectionSet>
</xdp:xdp>
'''


def main():
    text = build()
    for banned in ("USINA", "559901", "200001", "200002", "CAFE", "EMPRESA EXEMPLO"):
        if banned in text:
            raise SystemExit(f"valor fixo no XDP: {banned}")
    if "NATUREZA DA OPERACAO" not in text or "layout=\"lr-tb\"" in text or 'layout="position"' in text:
        raise SystemExit("marcador ou layout proibido")
    ET.fromstring(text)
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd() / "forms" / "ZAFP_DANFE_RTC.xdp"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding="utf-8")
    print(f"bytes={out.stat().st_size} fields={text.count('<field ')} bands={text.count('<subform ')} out={out}")


if __name__ == "__main__":
    main()
