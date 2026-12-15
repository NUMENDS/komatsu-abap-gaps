# -*- coding: utf-8 -*-
"""Escreve o classrun que le o XML ativo de um Smart Form.

Uso: python emit_sf_dump.py FORMULARIO [saida.abap]

O classrun chama FB_CONVERT_FORM_TO_XML, compacta com CL_ABAP_ZIP e
imprime o Base64 em linhas "X n/total". Nao grava nada no formulario.
Monte o XML com decode_sf_xml.py.
"""
import sys
import tempfile
from pathlib import Path

ABAP = r"""CLASS zcl_sf_xml_dump DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
ENDCLASS.


CLASS zcl_sf_xml_dump IMPLEMENTATION.
  METHOD if_oo_adt_classrun~main.
    DATA lv_xml TYPE xstring.
    DATA lv_off TYPE i.
    DATA lv_take TYPE i.
    DATA lv_k TYPE i.

    CALL FUNCTION 'FB_CONVERT_FORM_TO_XML'
      EXPORTING i_formname = CONV string( '{form}' )
      IMPORTING e_xml      = lv_xml
      EXCEPTIONS OTHERS    = 1.
    IF sy-subrc <> 0 OR lv_xml IS INITIAL.
      out->write( |XML_ERR subrc={ sy-subrc }| ).
      RETURN.
    ENDIF.

    DATA(lo_zip) = NEW cl_abap_zip( ).
    lo_zip->add( name = 'form.xml' content = lv_xml ).
    DATA(lv_b64) = cl_http_utility=>encode_x_base64( lo_zip->save( ) ).
    DATA(lv_all) = strlen( lv_b64 ).
    DATA(lv_tot) = ( lv_all + 199 ) DIV 200.
    WHILE lv_off < lv_all.
      lv_k = lv_k + 1.
      lv_take = lv_all - lv_off.
      IF lv_take > 200.
        lv_take = 200.
      ENDIF.
      out->write( |X{ lv_k }/{ lv_tot } { substring( val = lv_b64 off = lv_off len = lv_take ) }| ).
      lv_off = lv_off + lv_take.
    ENDWHILE.
    out->write( |XML_DONE bytes={ xstrlen( lv_xml ) } parts={ lv_k }| ).
  ENDMETHOD.
ENDCLASS.
"""


def main():
    if len(sys.argv) < 2:
        raise SystemExit("uso: emit_sf_dump.py FORMULARIO [saida.abap]")
    form = sys.argv[1].upper()
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(tempfile.gettempdir()) / "zcl_sf_xml_dump.abap"
    out.write_text(ABAP.replace("{form}", form), encoding="utf-8")
    print(f"form={form} abap={out}")


if __name__ == "__main__":
    main()
