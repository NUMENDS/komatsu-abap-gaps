import base64
import tempfile
from pathlib import Path

XDP = """<?xml version="1.0" encoding="utf-8"?>
<xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/" timeStamp="2026-12-02T02:20:00Z" uuid="c4d8e1f2-6a30-4b71-9c85-1d2e3f4a5b6c">
<template xmlns="http://www.xfa.org/schema/xfa-template/2.8/">
<subform layout="tb" name="data" w="196.85mm">
<pageSet>
<pageArea id="Page1" name="Page1">
<contentArea h="284.3001mm" w="197.3002mm" x="0.25in" y="0.25in"/>
<medium long="297mm" short="210mm" stock="a4"/>
</pageArea>
</pageSet>
<subform layout="tb" name="sfMain" w="196.85mm">
<subform name="sfHeader" w="196.85mm" h="36mm">
<draw name="BoxEsq" x="0mm" y="0mm" w="90mm" h="32mm"><value><rectangle><edge thickness="0.5pt"/><corner thickness="0.5pt"/></rectangle></value></draw>
<draw name="TxtEsq" x="2mm" y="8mm" w="86mm" h="8mm"><font typeface="Courier New" size="8pt" weight="bold"/><para vAlign="middle"/><value><text>METODO POSICAO</text></value></draw>
<draw name="BoxMid" x="92mm" y="0mm" w="40mm" h="32mm"><value><rectangle><edge thickness="0.5pt"/><fill><color value="255,243,180"/></fill></rectangle></value></draw>
<draw name="TxtMid" x="94mm" y="8mm" w="36mm" h="8mm"><font typeface="Courier New" size="14pt" weight="bold"/><para hAlign="center" vAlign="middle"/><value><text>DANFE</text></value></draw>
<draw name="BoxDir" x="134mm" y="0mm" w="62.5mm" h="32mm"><value><rectangle><edge thickness="0.5pt"/><corner thickness="0.5pt"/></rectangle></value></draw>
<draw name="TxtDir" x="136mm" y="8mm" w="58mm" h="8mm"><font typeface="Courier New" size="7pt" weight="bold"/><para vAlign="middle"/><value><text>CHAVE AO LADO</text></value></draw>
</subform>
<subform name="sfItems" layout="tb" w="196.85mm">
<subform name="ItemSet" layout="table" columnWidths="40mm 80.5mm 36mm 40mm">
<overflow leader="ItemHead"/>
<subform name="ItemHead" layout="row">
<draw h="5mm"><font typeface="Courier New" size="6pt" weight="bold"/><value><text>CODIGO</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt" weight="bold"/><value><text>DESCRICAO</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt" weight="bold"/><value><text>QTDE</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt" weight="bold"/><value><text>VALOR</text></value></draw>
</subform>
<subform name="ItemRow" layout="row">
<draw h="5mm"><font typeface="Courier New" size="6pt"/><value><text>001</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt"/><value><text>ITEM LADO A LADO</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt"/><value><text>10</text></value></draw>
<draw h="5mm"><font typeface="Courier New" size="6pt"/><value><text>0,00</text></value></draw>
</subform>
</subform>
</subform>
<subform name="sfFoot" w="196.85mm" h="16mm">
<draw name="BoxA" x="0mm" y="2mm" w="96mm" h="12mm"><value><rectangle><edge thickness="0.5pt"/></rectangle></value></draw>
<draw name="TxtA" x="2mm" y="4mm" w="90mm" h="6mm"><font typeface="Courier New" size="7pt" weight="bold"/><value><text>FAIXA DOIS</text></value></draw>
<draw name="BoxB" x="100mm" y="2mm" w="96mm" h="12mm"><value><rectangle><edge thickness="0.5pt"/></rectangle></value></draw>
<draw name="TxtB" x="102mm" y="4mm" w="90mm" h="6mm"><font typeface="Courier New" size="7pt" weight="bold"/><value><text>CAIXA DIREITA</text></value></draw>
</subform>
</subform>
</subform>
</template>
<connectionSet xmlns="http://www.xfa.org/schema/xfa-connection-set/2.1/">
<xsdConnection dataDescription="data" name="FP_TEST_00"><uri/><rootElement>data</rootElement></xsdConnection>
</connectionSet>
</xdp:xdp>
"""

xdp_path = Path.cwd() / "forms" / "ZAFP_POS_PROVA.xdp"
xdp_path.parent.mkdir(parents=True, exist_ok=True)
raw = XDP.encode("utf-8")
xdp_path.write_bytes(raw)
b64 = base64.b64encode(raw).decode("ascii")
chunks = [b64[i : i + 200] for i in range(0, len(b64), 200)]
for chunk in chunks:
    if len(chunk) > 200:
        raise SystemExit("chunk too long")
widths = [40, 80.5, 36, 40]
print(f"xdp_bytes={len(raw)} b64={len(b64)} chunks={len(chunks)} colsum={sum(widths)}")

lines = []
lines.append("CLASS zcl_afp_pos_run DEFINITION")
lines.append("  PUBLIC")
lines.append("  FINAL")
lines.append("  CREATE PUBLIC.")
lines.append("")
lines.append("  PUBLIC SECTION.")
lines.append("    INTERFACES if_oo_adt_classrun.")
lines.append("ENDCLASS.")
lines.append("")
lines.append("CLASS zcl_afp_pos_run IMPLEMENTATION.")
lines.append("  METHOD if_oo_adt_classrun~main.")
lines.append("    DATA lv_orig_hash TYPE string.")
lines.append("    DATA lv_orig_hash2 TYPE string.")
lines.append("    DATA lo_edit TYPE REF TO if_fp_wb_object.")
lines.append("")
lines.append("    out->write( |POS_BEGIN mandt={ sy-mandt } sysid={ sy-sysid }| ).")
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
lines.append("          i_name = 'ZAFP_POS_PROVA'")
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
lines.append("              i_name     = 'ZAFP_POS_PROVA'")
lines.append("              i_devclass = '$TMP'")
lines.append("              i_source   = 'FP_TEST_00'")
lines.append("              i_dark     = abap_true ).")
lines.append("          COMMIT WORK AND WAIT.")
lines.append("          cl_fp_wb_form=>activate(")
lines.append("            EXPORTING i_name = 'ZAFP_POS_PROVA' i_dark = abap_true ).")
lines.append("          out->write( |FORM=COPIED| ).")
lines.append("        CATCH cx_root INTO DATA(lx_copy).")
lines.append("          out->write( |COPY_ERR={ lx_copy->get_text( ) }| ).")
lines.append("      ENDTRY.")
lines.append("    ENDIF.")
lines.append("")
lines.append("    DATA lt_part TYPE string_table.")
for chunk in chunks:
    lines.append(f"    APPEND '{chunk}' TO lt_part.")
lines.append("    DATA(lv_b64) = concat_lines_of( table = lt_part ).")
lines.append("    DATA(lv_xdp) = cl_http_utility=>decode_x_base64( encoded = lv_b64 ).")
lines.append("    out->write( |XDP_SENT_LEN={ xstrlen( lv_xdp ) }| ).")
lines.append("")
lines.append("    TRY.")
lines.append("        lo_edit = cl_fp_wb_form=>load(")
lines.append("          i_name = 'ZAFP_POS_PROVA'")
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
lines.append("          EXPORTING i_name = 'ZAFP_POS_PROVA' i_dark = abap_true ).")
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
lines.append("          i_name = 'ZAFP_POS_PROVA'")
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
lines.append("        IF lv_back_xml CS 'METODO POSICAO'.")
lines.append("          out->write( |BACK_TEXT=OK| ).")
lines.append("        ELSE.")
lines.append("          out->write( |BACK_TEXT=FAIL| ).")
lines.append("        ENDIF.")
lines.append("        IF lv_back_xml CS 'layout=\"position\"'.")
lines.append("          out->write( |BACK_POSITION_ATTR=YES| ).")
lines.append("        ELSE.")
lines.append("          out->write( |BACK_POSITION_ATTR=NO| ).")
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
lines.append("          EXPORTING i_name = 'ZAFP_POS_PROVA'")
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
lines.append("          ls_tline-tdline = 'Prova posicao'.")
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
lines.append("    out->write( |POS_END| ).")
lines.append("  ENDMETHOD.")
lines.append("ENDCLASS.")

src = "\n".join(lines) + "\n"
out = Path(tempfile.gettempdir()) / "zcl_afp_pos_run.abap"
out.write_text(src, encoding="utf-8")
print(f"source_chars={len(src)} path={out}")
