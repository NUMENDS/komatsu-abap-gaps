"""DANFE visual no metodo que o PDF do ZAFP_POS_PROVA confirmou.

Faixas empilhadas em layout=tb. Dentro da faixa, sem atributo layout.
Cada caixa e cada texto leva x e y. Sem layout=position e sem lr-tb.
"""
import base64
import tempfile
from pathlib import Path
from xml.sax.saxutils import escape

W = 196.85
YEL = "255,243,180"
BLUE = "0,90,170"
bands = []


def mm(value):
    return f"{value:.2f}mm"


def rect(x, y, w, h, fill=None):
    fill_xml = f"<fill><color value=\"{fill}\"/></fill>" if fill else ""
    return (
        f'<draw x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f"<value><rectangle><edge thickness=\"0.5pt\"/>{fill_xml}</rectangle></value>"
        "</draw>"
    )


def label(x, y, w, h, text, size=5, bold=False, align="left", color=None):
    weight = ' weight="bold"' if bold else ""
    color_xml = f"<fill><color value=\"{color}\"/></fill>" if color else ""
    halign = f' hAlign="{align}"' if align != "left" else ""
    return (
        f'<draw x="{mm(x)}" y="{mm(y)}" w="{mm(w)}" h="{mm(h)}">'
        f'<font typeface="Arial" size="{size}pt"{weight}>{color_xml}</font>'
        f"<para{halign} vAlign=\"middle\"/>"
        f"<value><text>{escape(text)}</text></value>"
        "</draw>"
    )


def band(h, pieces):
    bands.append(f'<subform w="{mm(W)}" h="{mm(h)}">{"".join(pieces)}</subform>')


def boxes(h, cols):
    """cols: (w, fill or None, [(text, size, bold, align, color or None), ...])."""
    bits = []
    x = 0.0
    for width, fill, lines in cols:
        bits.append(rect(x, 0, width, h, fill))
        if lines:
            line_h = h / len(lines)
            for index, line in enumerate(lines):
                text, size, bold, align = line[:4]
                color = line[4] if len(line) > 4 else None
                bits.append(label(x + 0.6, index * line_h, width - 1.2, line_h, text, size, bold, align, color))
        x += width
    if abs(x - 196.5) > 0.05:
        raise SystemExit(f"row width {x} != 196.5")
    band(h, bits)


def title(text, color=BLUE):
    band(4.2, [label(0.4, 0.2, 190, 3.8, text, 6.5, True, "left", color)])


def field(width, caption, value, value_size=6.2):
    lines = [(caption, 4.2, False, "left")]
    if value:
        lines.append((value, value_size, True, "left"))
    return width, None, lines


def grid(h, specs, fill=None):
    cols = []
    for width, caption, value in specs:
        lines = [(caption, 4.2, False, "left")]
        if value:
            lines.append((value, 6.2, True, "left"))
        cols.append((width, fill, lines))
    boxes(h, cols)


boxes(17, [
    (159, None, [
        ("RECEBEMOS DE EMPRESA EXEMPLO LTDA OS PRODUTOS/SERVIÇOS CONSTANTES DA NOTA FISCAL ELETRÔNICA INDICADA AO LADO", 4.6, False, "left"),
        ("DATA DE RECEBIMENTO", 4.5, False, "left"),
        ("IDENTIFICAÇÃO E ASSINATURA DO RECEBEDOR", 4.5, False, "left"),
    ]),
    (37.5, None, [
        ("NF-e", 9, True, "center"),
        ("Nº 000.000.001", 6.5, True, "center"),
        ("Série 001", 6, False, "center"),
    ]),
])
boxes(34, [
    (84, None, [
        ("EMPRESA EXEMPLO LTDA", 8, True, "center"),
        ("Rua Exemplo, 100 - Bairro XYZ", 6, False, "center"),
        ("Cidade/PR - CEP 00000-000", 6, False, "center"),
    ]),
    (40, None, [
        ("DANFE", 9, True, "center"),
        ("Documento auxiliar da nota fiscal eletrônica", 4.2, False, "center"),
        ("0-Entrada / 1-Saída", 5, False, "center"),
        ("1", 8, True, "center"),
        ("Nº 000.000.001 Série 001", 4.8, True, "center"),
        ("Folha 1/1", 5, False, "center"),
    ]),
    (72.5, None, [
        ("CHAVE DE ACESSO", 4.3, False, "left"),
        ("0000 0000 0000 0000 0000 0000 0000 0000 0000 0000 0000", 4.6, True, "center"),
        ("Consulta de autenticidade no portal nacional da NF-e www.nfe.fazenda.gov.br/portal ou no site da SEFAZ autorizadora", 4.0, False, "center"),
    ]),
])
grid(8.5, [
    (122, "NATUREZA DA OPERAÇÃO", "Venda de produção do estabelecimento"),
    (74.5, "PROTOCOLO DE AUTORIZAÇÃO DE USO", "000000000000000 - 00/00/0000 00:00:00"),
])
grid(8, [
    (65, "INSCRIÇÃO ESTADUAL", "000.00000-00"),
    (65, "INSCR. ESTADUAL DO SUBST. TRIBUTÁRIO", "000.00000-00"),
    (66.5, "CNPJ / CPF", "00.000.000/0000-00"),
])
boxes(8.5, [
    (114, None, [
        ("CÓDIGO DE REGIME TRIBUTÁRIO (CRT - C21)", 4.2, False, "left"),
        ("3 - REGIME NORMAL", 6.2, True, "left"),
    ]),
    (82.5, YEL, [
        ("TIPO DE REGIME DE APURAÇÃO DO IBS E DA CBS", 4.0, False, "left"),
        ("Reservado - não imprimir até NT futura", 5.5, True, "left"),
    ]),
])
title("DESTINATÁRIO / REMETENTE")
grid(8, [
    (98, "NOME / RAZÃO SOCIAL", "Cliente Exemplo S/A"),
    (50, "CNPJ / CPF", "11.111.111/0001-11"),
    (48.5, "DATA DE EMISSÃO", "00/00/0000"),
])
grid(8, [
    (98, "ENDEREÇO", "Av. Cliente, 200 - Centro"),
    (50, "MUNICÍPIO / UF", "Cidade / PR"),
    (48.5, "DATA DE SAÍDA", "00/00/0000"),
])
title("FATURA / DUPLICATA")
boxes(7, [
    (65.5, None, [("", 4, False, "left"), ("Dup 001 - venc. 00/00 - 0,00", 5.5, True, "left")]),
    (65.5, None, [("", 4, False, "left"), ("Dup 002 - venc. 00/00 - 0,00", 5.5, True, "left")]),
    (65.5, None, [("", 4, False, "left"), ("Dup 003 - venc. 00/00 - 0,00", 5.5, True, "left")]),
])
title("TOTAL DOS PRODUTOS E TOTAL DA NOTA", "0,0,0")
grid(8, [
    (32.75, "VALOR TOTAL DOS PRODUTOS", "0,00"),
    (32.75, "VALOR DO FRETE", "0,00"),
    (32.75, "VALOR DO SEGURO", "0,00"),
    (32.75, "DESCONTO", "0,00"),
    (32.75, "OUTRAS DESPESAS", "0,00"),
    (32.75, "VALOR TOTAL DA NOTA", "0,00"),
])
title("TOTAL DO ICMS / IPI", "0,0,0")
grid(7.6, [
    (39.3, "BASE DE CÁLCULO DO ICMS", "0,00"),
    (39.3, "VALOR DO ICMS", "0,00"),
    (39.3, "BASE DE CÁLCULO DO ICMS ST", "0,00"),
    (39.3, "VALOR DO ICMS ST", "0,00"),
    (39.3, "VALOR DO IPI", "0,00"),
])
grid(7.6, [
    (49.125, "VALOR DO FCP", "0,00"),
    (49.125, "VALOR DO FCP RETIDO POR ST", "0,00"),
    (49.125, "VALOR DO DIFAL DA UF DESTINO", "0,00"),
    (49.125, "VALOR DO FCP DA UF DESTINO", "0,00"),
])
grid(7.6, [
    (49.125, "BC DO ICMS MONOFÁSICO", "0,00"),
    (49.125, "BC ICMS MONOF. RETENÇÃO", "0,00"),
    (49.125, "VALOR ICMS MONOFÁSICO", "0,00"),
    (49.125, "VALOR ICMS MONOF. RETENÇÃO", "0,00"),
])
title("TOTAL DO IBS / CBS / IS", "140,90,0")
grid(8, [
    (49.125, "VALOR DO IBS UF (VIBSUF - W41)", "0,00"),
    (49.125, "VALOR DO IBS MUNICIPIO (VIBSMUN - W46)", "0,00"),
    (49.125, "VALOR DO CBS (VCBS - W06)", "0,00"),
    (49.125, "VALOR DO IMPOSTO SELETIVO (VIS - W03)", "0,00"),
], YEL)
grid(8, [
    (65.5, "VALOR DO CBS MONOFÁSICO (W06)", "0,00"),
    (65.5, "IBS MONOF. POR RETENÇÃO (W59A)", "0,00"),
    (65.5, "CBS MONOF. POR RETENÇÃO (W59B)", "0,00"),
], YEL)
title("CÁLCULO DO ISSQN")
grid(8, [
    (52.5, "INSCRIÇÃO MUNICIPAL", ""),
    (48, "VALOR TOTAL DOS SERVIÇOS", "0,00"),
    (48, "BASE DE CÁLCULO DO ISSQN", "0,00"),
    (48, "VALOR DO ISSQN", "0,00"),
])
title("TRANSPORTADOR / VOLUMES TRANSPORTADOS")
grid(8, [
    (66, "RAZÃO SOCIAL", "Transportadora Exemplo"),
    (35, "FRETE POR CONTA", "0 - Remetente"),
    (31.5, "PLACA", "AAA0A00"),
    (32, "PESO BRUTO", "0,00 kg"),
    (32, "PESO LÍQUIDO", "0,00 kg"),
])
title("DADOS DOS PRODUTOS / SERVIÇOS", "0,0,0")
boxes(7, [
    (58, None, [("Descrição do produto / serviço", 4.2, True, "left")]),
    (18, None, [("CST / CFOP", 4.2, True, "left")]),
    (22, None, [("Qtd / Un", 4.2, True, "center")]),
    (20, None, [("Vlr unit.", 4.2, True, "center")]),
    (22, None, [("Vlr total", 4.2, True, "center")]),
    (20, YEL, [("Bases de calculo", 4.0, True, "left")]),
    (18, YEL, [("Alíquotas", 4.0, True, "left")]),
    (18.5, YEL, [("Valor dos tributos", 4.0, True, "left")]),
])
items = [
    (
        "Produto Exemplo 1",
        "(NCM 01234567) [cClassTrib 000001]",
        "CST 000 CFOP 5100",
        "10,00 UN",
        "100,00",
        "1.000,00",
        "ICMS 1.000,00 / CBS 1.000,00 / IBS 1.000,00",
        "ICMS 18,00% / IBS UF 0,10% / CBS 0,90%",
        "ICMS 180,00 / CBS 9,00 / IBS 1,00",
    ),
    (
        "Produto Exemplo 2 (com redução 60%)",
        "(NCM 01234567) [cClassTrib 200003]",
        "CST 000 CFOP 5101",
        "5,00 UN",
        "200,00",
        "1.000,00",
        "ICMS 1.000,00 / CBS 1.000,00 / IBS 1.000,00",
        "ICMS 18,00% / IBS UF 0,04% / CBS 0,36%",
        "ICMS 180,00 / CBS 3,60 / IBS 0,40",
    ),
]
for name, ncm, cst, qty, unit, total, bases, rates, taxes in items:
    boxes(12, [
        (58, None, [(name, 5, True, "left"), (ncm, 4.2, False, "left")]),
        (18, None, [(cst, 4.2, False, "left")]),
        (22, None, [(qty, 5, True, "right")]),
        (20, None, [(unit, 5, True, "right")]),
        (22, None, [(total, 5, True, "right")]),
        (20, YEL, [(bases, 3.8, False, "left")]),
        (18, YEL, [(rates, 3.8, False, "left")]),
        (18.5, YEL, [(taxes, 3.8, False, "left")]),
    ])
boxes(16, [
    (116, None, [
        ("INFORMAÇÕES COMPLEMENTARES", 4.5, True, "left"),
        ("Textos legais, textos de CBS/IBS (tipo 8) e IS (tipo 7) configurados nas mensagens da NF.", 4.6, False, "left"),
    ]),
    (32, YEL, [
        ("CÓDIGO NT", 4.5, True, "left"),
        ("aguarda NT", 6, True, "center"),
    ]),
    (48.5, None, [("RESERVADO AO FISCO", 4.5, True, "left")]),
])

body = "".join(bands)
height = 0.0
# heights are the h of each subform; titles and rows already included
xdp = f'''<?xml version="1.0" encoding="utf-8"?>
<xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/" timeStamp="2026-12-02T02:30:00Z" uuid="d5e9f2a3-7b41-4c82-8d96-2e3f4a5b6c7d">
<template xmlns="http://www.xfa.org/schema/xfa-template/2.8/">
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
<connectionSet xmlns="http://www.xfa.org/schema/xfa-connection-set/2.1/">
<xsdConnection dataDescription="data" name="FP_TEST_00"><uri/><rootElement>data</rootElement></xsdConnection>
</connectionSet>
</xdp:xdp>
'''
if 'layout="position"' in xdp or "lr-tb" in xdp:
    raise SystemExit("forbidden layout")

xdp_path = Path.cwd() / "forms" / "ZAFP_DANFE_LAY.xdp"
xdp_path.parent.mkdir(parents=True, exist_ok=True)
raw = xdp.encode("utf-8")
xdp_path.write_bytes(raw)
b64 = base64.b64encode(raw).decode("ascii")
chunks = [b64[i:i + 200] for i in range(0, len(b64), 200)]

lines = []
lines.append("CLASS zcl_afp_lay_run DEFINITION")
lines.append("  PUBLIC")
lines.append("  FINAL")
lines.append("  CREATE PUBLIC.")
lines.append("")
lines.append("  PUBLIC SECTION.")
lines.append("    INTERFACES if_oo_adt_classrun.")
lines.append("ENDCLASS.")
lines.append("")
lines.append("CLASS zcl_afp_lay_run IMPLEMENTATION.")
lines.append("  METHOD if_oo_adt_classrun~main.")
lines.append("    DATA lv_orig_hash TYPE string.")
lines.append("    DATA lv_orig_hash2 TYPE string.")
lines.append("    DATA lo_edit TYPE REF TO if_fp_wb_object.")
lines.append("")
lines.append("    out->write( |LAY_BEGIN mandt={ sy-mandt } sysid={ sy-sysid }| ).")
lines.append("")
lines.append("    TRY.")
lines.append("        DATA(lo_orig) = cl_fp_wb_form=>load(")
lines.append("          i_name = 'FP_TEST_00'")
lines.append("          i_mode = if_fp_wb_object=>c_mode_read")
lines.append("          i_dark = abap_true ).")
lines.append("        DATA(lv_orig_x) = CAST if_fp_form( lo_orig->get_object( ) )->get_layout( )->get_layout_data( ).")
lines.append("        cl_abap_message_digest=>calculate_hash_for_raw(")
lines.append("          EXPORTING if_algorithm = 'SHA256' if_data = lv_orig_x")
lines.append("          IMPORTING ef_hashstring = lv_orig_hash ).")
lines.append("        lo_orig->free( ).")
lines.append("        out->write( |ORIG_SHA256={ lv_orig_hash }| ).")
lines.append("      CATCH cx_root INTO DATA(lx_orig).")
lines.append("        out->write( |ORIG_ERR={ lx_orig->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    DATA lv_exists TYPE abap_bool VALUE abap_false.")
lines.append("    TRY.")
lines.append("        DATA(lo_has) = cl_fp_wb_form=>load(")
lines.append("          i_name = 'ZAFP_DANFE_LAY'")
lines.append("          i_mode = if_fp_wb_object=>c_mode_read")
lines.append("          i_dark = abap_true ).")
lines.append("        lo_has->free( ).")
lines.append("        lv_exists = abap_true.")
lines.append("        out->write( |FORM=ALREADY| ).")
lines.append("      CATCH cx_root INTO DATA(lx_none).")
lines.append("        out->write( |FORM_ABSENT={ lx_none->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    IF lv_exists = abap_false.")
lines.append("      TRY.")
lines.append("          cl_fp_wb_form=>copy(")
lines.append("            EXPORTING")
lines.append("              i_name     = 'ZAFP_DANFE_LAY'")
lines.append("              i_devclass = '$TMP'")
lines.append("              i_source   = 'FP_TEST_00'")
lines.append("              i_dark     = abap_true ).")
lines.append("          COMMIT WORK AND WAIT.")
lines.append("          cl_fp_wb_form=>activate(")
lines.append("            EXPORTING i_name = 'ZAFP_DANFE_LAY' i_dark = abap_true ).")
lines.append("          out->write( |FORM=COPIED| ).")
lines.append("        CATCH cx_root INTO DATA(lx_copy).")
lines.append("          out->write( |COPY_ERR={ lx_copy->get_text( ) }| ).")
lines.append("      ENDTRY.")
lines.append("    ENDIF.")
lines.append("")
lines.append("    DATA lt_part TYPE string_table.")
for chunk in chunks:
    if len(chunk) > 200:
        raise SystemExit("chunk")
    lines.append(f"    APPEND '{chunk}' TO lt_part.")
lines.append("    DATA(lv_b64) = concat_lines_of( table = lt_part ).")
lines.append("    DATA(lv_xdp) = cl_http_utility=>decode_x_base64( encoded = lv_b64 ).")
lines.append("    out->write( |XDP_SENT_LEN={ xstrlen( lv_xdp ) }| ).")
lines.append("")
lines.append("    TRY.")
lines.append("        lo_edit = cl_fp_wb_form=>load(")
lines.append("          i_name = 'ZAFP_DANFE_LAY'")
lines.append("          i_mode = if_fp_wb_object=>c_mode_write")
lines.append("          i_dark = abap_true ).")
lines.append("        DATA(lo_form) = CAST if_fp_form( lo_edit->get_object( ) ).")
lines.append("        lo_form->get_layout( )->set_layout_data(")
lines.append("          i_layout_data   = lv_xdp")
lines.append("          i_set_xliff_ids = abap_false ).")
lines.append("        lo_edit->save( ).")
lines.append("        lo_edit->free( ).")
lines.append("        CLEAR lo_edit.")
lines.append("        COMMIT WORK AND WAIT.")
lines.append("        cl_fp_wb_form=>activate(")
lines.append("          EXPORTING i_name = 'ZAFP_DANFE_LAY' i_dark = abap_true ).")
lines.append("        out->write( |LAYOUT=SAVED| ).")
lines.append("      CATCH cx_root INTO DATA(lx_edit).")
lines.append("        IF lo_edit IS BOUND.")
lines.append("          TRY.")
lines.append("              lo_edit->free( ).")
lines.append("            CATCH cx_root.")
lines.append("          ENDTRY.")
lines.append("        ENDIF.")
lines.append("        out->write( |LAYOUT_ERR={ lx_edit->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    TRY.")
lines.append("        DATA(lo_back) = cl_fp_wb_form=>load(")
lines.append("          i_name = 'ZAFP_DANFE_LAY'")
lines.append("          i_mode = if_fp_wb_object=>c_mode_read")
lines.append("          i_dark = abap_true ).")
lines.append("        DATA(lv_back_x) = CAST if_fp_form( lo_back->get_object( ) )->get_layout( )->get_layout_data( ).")
lines.append("        DATA lv_back_hash TYPE string.")
lines.append("        cl_abap_message_digest=>calculate_hash_for_raw(")
lines.append("          EXPORTING if_algorithm = 'SHA256' if_data = lv_back_x")
lines.append("          IMPORTING ef_hashstring = lv_back_hash ).")
lines.append("        DATA(lv_back_xml) = cl_abap_codepage=>convert_from( source = lv_back_x ).")
lines.append("        DATA(lv_state) = lo_back->get_state( ).")
lines.append("        lo_back->free( ).")
lines.append("        out->write( |BACK_STATE={ lv_state }| ).")
lines.append("        out->write( |BACK_LEN={ xstrlen( lv_back_x ) }| ).")
lines.append("        out->write( |BACK_SHA256={ lv_back_hash }| ).")
lines.append("        IF lv_back_xml CS 'EMPRESA EXEMPLO LTDA'.")
lines.append("          out->write( |BACK_TEXT=OK| ).")
lines.append("        ELSE.")
lines.append("          out->write( |BACK_TEXT=FAIL| ).")
lines.append("        ENDIF.")
lines.append("      CATCH cx_root INTO DATA(lx_back).")
lines.append("        out->write( |BACK_ERR={ lx_back->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    TRY.")
lines.append("        DATA(lo_orig2) = cl_fp_wb_form=>load(")
lines.append("          i_name = 'FP_TEST_00'")
lines.append("          i_mode = if_fp_wb_object=>c_mode_read")
lines.append("          i_dark = abap_true ).")
lines.append("        DATA(lv_orig_x2) = CAST if_fp_form( lo_orig2->get_object( ) )->get_layout( )->get_layout_data( ).")
lines.append("        cl_abap_message_digest=>calculate_hash_for_raw(")
lines.append("          EXPORTING if_algorithm = 'SHA256' if_data = lv_orig_x2")
lines.append("          IMPORTING ef_hashstring = lv_orig_hash2 ).")
lines.append("        lo_orig2->free( ).")
lines.append("        IF lv_orig_hash2 = lv_orig_hash AND lv_orig_hash IS NOT INITIAL.")
lines.append("          out->write( |ORIG_UNCHANGED=OK| ).")
lines.append("        ELSE.")
lines.append("          out->write( |ORIG_UNCHANGED=FAIL| ).")
lines.append("        ENDIF.")
lines.append("      CATCH cx_root INTO DATA(lx_re).")
lines.append("        out->write( |ORIG_RECHECK_ERR={ lx_re->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    TRY.")
lines.append("        DATA lv_fm TYPE funcname.")
lines.append("        CALL FUNCTION 'FP_FUNCTION_MODULE_NAME'")
lines.append("          EXPORTING i_name = 'ZAFP_DANFE_LAY'")
lines.append("          IMPORTING e_funcname = lv_fm.")
lines.append("        out->write( |FM={ lv_fm }| ).")
lines.append("        DATA ls_outpar TYPE sfpoutputparams.")
lines.append("        ls_outpar-nodialog = abap_true.")
lines.append("        ls_outpar-getpdf = abap_true.")
lines.append("        CALL FUNCTION 'FP_JOB_OPEN'")
lines.append("          CHANGING ie_outputparams = ls_outpar")
lines.append("          EXCEPTIONS cancel = 1 internal_error = 2 system_error = 3 usage_error = 4 OTHERS = 5.")
lines.append("        IF sy-subrc <> 0.")
lines.append("          out->write( |JOB_OPEN_ERR={ sy-subrc }| ).")
lines.append("        ELSE.")
lines.append("          DATA ls_doc TYPE sfpdocparams.")
lines.append("          ls_doc-langu = sy-langu.")
lines.append("          DATA lt_text TYPE tsftext.")
lines.append("          DATA ls_tline TYPE tline.")
lines.append("          ls_tline-tdformat = '*'.")
lines.append("          ls_tline-tdline = 'DANFE layout'.")
lines.append("          APPEND ls_tline TO lt_text.")
lines.append("          DATA ls_pdf TYPE fpformoutput.")
lines.append("          DATA lv_render_rc TYPE sy-subrc.")
lines.append("          TRY.")
lines.append("              CALL FUNCTION lv_fm")
lines.append("                EXPORTING")
lines.append("                  /1bcdwb/docparams = ls_doc")
lines.append("                  textlines = lt_text")
lines.append("                IMPORTING")
lines.append("                  /1bcdwb/formoutput = ls_pdf")
lines.append("                EXCEPTIONS internal_error = 1 system_error = 2 usage_error = 3 OTHERS = 4.")
lines.append("              lv_render_rc = sy-subrc.")
lines.append("            CATCH cx_root INTO DATA(lx_render).")
lines.append("              lv_render_rc = 9.")
lines.append("              out->write( |RENDER_EX={ lx_render->get_text( ) }| ).")
lines.append("          ENDTRY.")
lines.append("          CALL FUNCTION 'FP_JOB_CLOSE'")
lines.append("            EXCEPTIONS internal_error = 1 system_error = 2 usage_error = 3 OTHERS = 4.")
lines.append("          out->write( |JOB_CLOSE={ sy-subrc }| ).")
lines.append("          IF lv_render_rc <> 0.")
lines.append("            out->write( |RENDER_ERR={ lv_render_rc }| ).")
lines.append("          ELSE.")
lines.append("            DATA lv_pdf_hash TYPE string.")
lines.append("            cl_abap_message_digest=>calculate_hash_for_raw(")
lines.append("              EXPORTING if_algorithm = 'SHA256' if_data = ls_pdf-pdf")
lines.append("              IMPORTING ef_hashstring = lv_pdf_hash ).")
lines.append("            out->write( |PDF_LEN={ xstrlen( ls_pdf-pdf ) }| ).")
lines.append("            out->write( |PDF_PAGES={ ls_pdf-pages }| ).")
lines.append("            out->write( |PDF_SHA256={ lv_pdf_hash }| ).")
lines.append("            DATA(lv_pdf_b64) = cl_http_utility=>encode_x_base64( unencoded = ls_pdf-pdf ).")
lines.append("            DATA lv_plen TYPE i.")
lines.append("            DATA lv_poff TYPE i VALUE 0.")
lines.append("            DATA lv_ptake TYPE i.")
lines.append("            DATA lv_pi TYPE i.")
lines.append("            DATA lv_ptotal TYPE i.")
lines.append("            lv_plen = strlen( lv_pdf_b64 ).")
lines.append("            lv_ptotal = lv_plen DIV 200.")
lines.append("            IF lv_plen MOD 200 > 0.")
lines.append("              lv_ptotal = lv_ptotal + 1.")
lines.append("            ENDIF.")
lines.append("            out->write( |PDF_BLOCK_COUNT={ lv_ptotal }| ).")
lines.append("            WHILE lv_poff < lv_plen.")
lines.append("              lv_pi = lv_pi + 1.")
lines.append("              lv_ptake = lv_plen - lv_poff.")
lines.append("              IF lv_ptake > 200.")
lines.append("                lv_ptake = 200.")
lines.append("              ENDIF.")
lines.append("              out->write( |PDF { lv_pi }/{ lv_ptotal } { substring( val = lv_pdf_b64 off = lv_poff len = lv_ptake ) }| ).")
lines.append("              lv_poff = lv_poff + lv_ptake.")
lines.append("            ENDWHILE.")
lines.append("          ENDIF.")
lines.append("        ENDIF.")
lines.append("      CATCH cx_root INTO DATA(lx_fm).")
lines.append("        out->write( |FM_ERR={ lx_fm->get_text( ) }| ).")
lines.append("    ENDTRY.")
lines.append("")
lines.append("    out->write( |LAY_END| ).")
lines.append("  ENDMETHOD.")
lines.append("ENDCLASS.")

src = "\n".join(lines) + "\n"
out = Path(tempfile.gettempdir()) / "zcl_afp_lay_run.abap"
out.write_text(src, encoding="utf-8")
print(f"xdp_bytes={len(raw)} bands={len(bands)} chunks={len(chunks)} source_chars={len(src)}")
