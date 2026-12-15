# -*- coding: utf-8 -*-
"""Gera o fonte ABAP da classrun de Adobe Form. Nao precisa de MCP.

Serve para criar e para alterar formulario: o nome do form, a interface e o XDP
sao argumento. A classrun fala com CL_FP_WB_FORM e CL_FP_WB_INTERFACE.

Uso:
  python emit_adobe_run.py read_form  --form ZAFP_X
  python emit_adobe_run.py get_layout --form ZAFP_X [--language P]
  python emit_adobe_run.py copy_form  --source FP_TEST_00 --target ZAFP_NOVO
  python emit_adobe_run.py create_interface --interface ZAFP_IF --param IS_DOC=ZAFP_S_DOC
  python emit_adobe_run.py set_layout --form ZAFP_X --xdp forms/x.xdp [--interface ZAFP_IF]
  python emit_adobe_run.py activate   --form ZAFP_X [--activate-interface]
  python emit_adobe_run.py render     --form ZAFP_X [--data dados.json] [--language E]

Comum a todas: [--package $TMP] [--class ZCL_AFP_ADOBE_RUN] [--out arquivo.abap]

Depois: colar o fonte numa classe global que implemente IF_OO_ADT_CLASSOUT,
ativar e executar como Console Application (F9). A saida vai para o log; as
linhas "PDF n/total <base64>" e "XDP n/total <base64>" alimentam decode_pdf.py
e decode-xdp.mjs.
"""
import argparse
import base64
import hashlib
import io
import re
import sys
import tempfile
import zipfile
from pathlib import Path

SLICE = 200

PROTECTED = {
    'FP_TEST_00',
    'ZAFP_DANFE_RTC', 'ZAFP_RTC_IF', 'ZAFP_S_RTC_DOC', 'ZAFP_S_RTC_TOT',
    'ZAFP_S_RTC_ITM', 'ZAFP_TT_RTC_ITM', 'ZAFP_DANFE_LAY', 'ZAFP_RTC_PRINT',
    'ZAFP_REF_PROVA', 'ZAFP_REF_IF', 'ZAFP_POS_PROVA',
}

OPERATIONS = [
    'read_form', 'get_layout', 'copy_form', 'create_interface',
    'set_layout', 'activate', 'render',
]

def sap_name(value, label, allow_tmp=False):
    if not value or not value.strip():
        raise SystemExit(f'falta {label}')
    name = value.strip().upper()
    if allow_tmp and name == '$TMP':
        return name
    if len(name) > 30:
        raise SystemExit(f'{label} "{name}" tem {len(name)} caracteres. O maximo e 30.')
    if not re.match(r'^[A-Z0-9_/]+$', name):
        raise SystemExit(f'{label} "{name}" tem caractere que nome ABAP nao aceita.')
    return name


def customer_name(name, label):
    if not (re.match(r'^[ZY][A-Z0-9_]{0,29}$', name) or re.match(r'^/[A-Z0-9]{1,8}/[A-Z0-9_]{1,20}$', name)):
        raise SystemExit(f'{label} "{name}" esta fora do namespace de cliente (Z, Y ou /NAMESPACE/).')
    return name


def refuse_protected(name, what):
    if name in PROTECTED:
        raise SystemExit(
            f'{what} "{name}" recusado. Este script nao altera o FP_TEST_00 nem os formularios de referencia.')


def assert_ascii(source):
    bad = sorted({ch for ch in source if ord(ch) > 127})
    if bad:
        raise SystemExit(
            'O ABAP gerado tem caractere nao-ASCII: ' + ' '.join(repr(c) for c in bad[:10])
            + '. Acento vai no XDP ou num xstring, nunca no fonte.')


def assert_no_form_write(source):
    if re.search(r'\b(INSERT|UPDATE|MODIFY|DELETE)\b[\s\S]{0,80}\b(FPLAYOUT|FPLAYOUTT|FPCONTEXT|FPCONTEXTT|TADIR)\b',
                 source, re.IGNORECASE):
        raise SystemExit('O ABAP gerado grava tabela de formulario. So SELECT e permitido.')

# --------------------------------------------------------------------------
# blocos de ABAP
# --------------------------------------------------------------------------

METHOD_STD_HASH = """
  METHOD std_hash.
    DATA lo_std TYPE REF TO if_fp_wb_form.
    DATA lo_f TYPE REF TO if_fp_form.
    DATA lv_x TYPE xstring.
    TRY.
        lo_std = cl_fp_wb_form=>load(
          i_name = 'FP_TEST_00'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lo_f = CAST if_fp_form( lo_std->get_object( ) ).
        lv_x = lo_f->get_layout( )->get_layout_data( ).
        lo_std->free( ).
        cl_abap_message_digest=>calculate_hash_for_raw(
          EXPORTING
            if_algorithm  = 'SHA256'
            if_data       = lv_x
          IMPORTING
            ef_hashstring = rv_hash ).
      CATCH cx_root INTO DATA(lx_std).
        rv_hash = |ERR { lx_std->get_text( ) }|.
    ENDTRY.
  ENDMETHOD.
"""

METHOD_EMIT_X = """
  METHOD emit_x.
    DATA(lv_b64) = cl_http_utility=>encode_x_base64( unencoded = iv_x ).
    DATA lv_len TYPE i.
    DATA lv_off TYPE i VALUE 0.
    DATA lv_take TYPE i.
    DATA lv_i TYPE i.
    DATA lv_total TYPE i.
    lv_len = strlen( lv_b64 ).
    lv_total = lv_len DIV 200.
    IF lv_len MOD 200 > 0.
      lv_total = lv_total + 1.
    ENDIF.
    IF lv_total = 0.
      io_out->write( |{ iv_tag } 0/0| ).
      RETURN.
    ENDIF.
    WHILE lv_off < lv_len.
      lv_i = lv_i + 1.
      lv_take = lv_len - lv_off.
      IF lv_take > 200.
        lv_take = 200.
      ENDIF.
      io_out->write( |{ iv_tag } { lv_i }/{ lv_total } { lv_b64+lv_off(lv_take) }| ).
      lv_off = lv_off + lv_take.
    ENDWHILE.
  ENDMETHOD.
"""

METHOD_DEDUPE = """
  METHOD dedupe.
    DATA lo_ctx TYPE REF TO if_fp_node.
    DATA lt_drop TYPE STANDARD TABLE OF REF TO if_fp_node.
    DATA lt_seen TYPE SORTED TABLE OF string WITH UNIQUE KEY table_line.
    DATA lo_a TYPE REF TO if_fp_node.
    DATA lo_b TYPE REF TO if_fp_node.
    DATA lo_c TYPE REF TO if_fp_node.
    DATA lv_name TYPE string.
    lo_ctx = io_form->get_context( ).
    lo_a = lo_ctx->get_child( ).
    WHILE lo_a IS BOUND.
      lv_name = lo_a->get_name( ).
      IF line_exists( lt_seen[ table_line = lv_name ] ).
        APPEND lo_a TO lt_drop.
      ELSE.
        INSERT lv_name INTO TABLE lt_seen.
      ENDIF.
      lo_b = lo_a->get_child( ).
      WHILE lo_b IS BOUND.
        lv_name = lo_b->get_name( ).
        IF line_exists( lt_seen[ table_line = lv_name ] ).
          APPEND lo_b TO lt_drop.
        ELSE.
          INSERT lv_name INTO TABLE lt_seen.
        ENDIF.
        lo_c = lo_b->get_child( ).
        WHILE lo_c IS BOUND.
          lv_name = lo_c->get_name( ).
          IF line_exists( lt_seen[ table_line = lv_name ] ).
            APPEND lo_c TO lt_drop.
          ELSE.
            INSERT lv_name INTO TABLE lt_seen.
          ENDIF.
          lo_c = lo_c->get_successor( ).
        ENDWHILE.
        lo_b = lo_b->get_successor( ).
      ENDWHILE.
      lo_a = lo_a->get_successor( ).
    ENDWHILE.
    LOOP AT lt_drop INTO DATA(lo_drop).
      TRY.
          lo_drop->remove_node( ).
        CATCH cx_root.
      ENDTRY.
    ENDLOOP.
    rv_drop = lines( lt_drop ).
  ENDMETHOD.
"""

DEF_STD_HASH = """
    METHODS std_hash
      RETURNING VALUE(rv_hash) TYPE string."""

DEF_EMIT_X = """
    METHODS emit_x
      IMPORTING io_out TYPE REF TO if_oo_adt_classrun_out
                iv_tag TYPE string
                iv_x   TYPE xstring."""

DEF_DEDUPE = """
    METHODS dedupe
      IMPORTING io_form        TYPE REF TO if_fp_form
      RETURNING VALUE(rv_drop) TYPE i."""

HELPERS = {
    'std_hash': (DEF_STD_HASH, METHOD_STD_HASH),
    'emit_x': (DEF_EMIT_X, METHOD_EMIT_X),
    'dedupe': (DEF_DEDUPE, METHOD_DEDUPE),
}

STD_END = """.
    out->write( |STD_AFTER={ std_hash( ) }| )."""

# --------------------------------------------------------------------------
# utilidades de geracao
# --------------------------------------------------------------------------

def append_slices(table, payload):
    b64 = base64.b64encode(payload).decode('ascii')
    if not b64:
        return f'    CLEAR {table}.'
    rows = [f"    APPEND '{b64[i:i + SLICE]}' TO {table}." for i in range(0, len(b64), SLICE)]
    return '\n'.join(rows)


def hex_literal(text):
    """Data o texto em xstring UTF-8, sem acento no fonte ABAP."""
    data = text.encode('utf-8').hex().upper()
    rows = ['    DATA lv_ex TYPE xstring.', '    DATA lv_part TYPE xstring.']
    for i in range(0, len(data), 200):
        rows.append(f"    lv_part = CONV xstring( '{data[i:i + 200]}' ).")
        rows.append('    CONCATENATE lv_ex lv_part INTO lv_ex IN BYTE MODE.')
    rows.append('    DATA(lv_expect) = cl_abap_codepage=>convert_from( lv_ex ).')
    return '\n'.join(rows)


def walk_context(var):
    return f"""
    DATA {var}_a TYPE REF TO if_fp_node.
    DATA {var}_b TYPE REF TO if_fp_node.
    {var}_a = {var}->get_child( ).
    WHILE {var}_a IS BOUND.
      out->write( |NODE {{ {var}_a->get_name( ) }}| ).
      {var}_b = {var}_a->get_child( ).
      WHILE {var}_b IS BOUND.
        out->write( |NODE {{ {var}_b->get_name( ) }}| ).
        {var}_b = {var}_b->get_successor( ).
      ENDWHILE.
      {var}_a = {var}_a->get_successor( ).
    ENDWHILE."""


def read_form_main(form):
    return f"""
    DATA lo_rd TYPE REF TO if_fp_wb_form.
    DATA lo_f TYPE REF TO if_fp_form.
    DATA lv_fm TYPE funcname.
    DATA lv_ifname TYPE c LENGTH 30.
    DATA lv_lang TYPE langu.
    DATA lv_xdp TYPE xstring.
    TRY.
        lo_rd = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        out->write( |STATE={{ lo_rd->get_state( ) }}| ).
        lv_lang = lo_rd->get_master_language( ).
        out->write( |MASTER_LANG={{ lv_lang }}| ).
        lo_f = CAST if_fp_form( lo_rd->get_object( ) ).
        lv_ifname = lo_f->get_interface_name( ).
        out->write( |INTERFACE={{ lv_ifname }}| ).
        lv_xdp = lo_f->get_layout( )->get_layout_data( ).
        out->write( |XDP_MASTER_BYTES={{ xstrlen( lv_xdp ) }}| ).
        DATA(lo_ctx) = lo_f->get_context( ).
        {walk_context('lo_ctx').strip()}
        lo_rd->free( ).
      CATCH cx_root INTO DATA(lx_rd).
        IF lo_rd IS BOUND.
          TRY.
              lo_rd->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_rd->get_text( ) }}| ).
        RETURN.
    ENDTRY.
    SELECT language, layout
      FROM fplayoutt
      WHERE name = '{form}'
      INTO TABLE @DATA(lt_lang).
    LOOP AT lt_lang INTO DATA(ls_lang).
      out->write( |LANG {{ ls_lang-language }} BYTES {{ xstrlen( ls_lang-layout ) }}| ).
    ENDLOOP.
    SELECT SINGLE author
      FROM tadir
      WHERE pgmid = 'R3TR'
        AND object = 'SFPF'
        AND obj_name = '{form}'
      INTO @DATA(lv_author).
    IF sy-subrc = 0.
      out->write( |AUTHOR {{ lv_author }}| ).
    ENDIF.
    CALL FUNCTION 'FP_FUNCTION_MODULE_NAME'
      EXPORTING
        i_name     = '{form}'
      IMPORTING
        e_funcname = lv_fm
      EXCEPTIONS
        OTHERS     = 1.
    IF sy-subrc = 0.
      out->write( |FM={{ lv_fm }}| ).
    ELSE.
      out->write( |FM_ERR={{ sy-subrc }}| ).
    ENDIF.
    IF lv_ifname IS NOT INITIAL.
      TRY.
          DATA(lo_if) = cl_fp_wb_interface=>load( i_name = lv_ifname ).
          DATA(lt_par) = CAST if_fp_interface( lo_if->get_object( ) )->get_interface_data(
            )->get_parameters( )->get_import_parameters( ).
          LOOP AT lt_par INTO DATA(ls_par).
            out->write( |IFPAR {{ ls_par-name }} {{ ls_par-typing }} {{ ls_par-typename }}| ).
          ENDLOOP.
          lo_if->free( ).
        CATCH cx_root INTO DATA(lx_if).
          out->write( |IF_ERR={{ lx_if->get_text( ) }}| ).
      ENDTRY.
    ENDIF."""


def get_layout_main(form, language):
    lang = f"'{language}'" if language else "''"
    return f"""
    DATA lo_rd TYPE REF TO if_fp_wb_form.
    DATA lo_rdf TYPE REF TO if_fp_form.
    DATA lv_xdp TYPE xstring.
    DATA lv_lang TYPE langu.
    TRY.
        lo_rd = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lv_lang = lo_rd->get_master_language( ).
        out->write( |MASTER_LANG={{ lv_lang }}| ).
        out->write( |STATE={{ lo_rd->get_state( ) }}| ).
        lo_rdf = CAST if_fp_form( lo_rd->get_object( ) ).
        out->write( |INTERFACE={{ lo_rdf->get_interface_name( ) }}| ).
        lv_xdp = lo_rdf->get_layout( )->get_layout_data( ).
        IF xstrlen( lv_xdp ) = 0 OR {lang} <> ''.
          SELECT language, layout
            FROM fplayoutt
            WHERE name = '{form}'
            INTO TABLE @DATA(lt_lay).
          LOOP AT lt_lay INTO DATA(ls_lay).
            out->write( |LANG {{ ls_lay-language }} BYTES {{ xstrlen( ls_lay-layout ) }}| ).
            IF {lang} <> '' AND ls_lay-language = {lang}.
              lv_xdp = ls_lay-layout.
            ELSEIF xstrlen( lv_xdp ) = 0.
              lv_xdp = ls_lay-layout.
            ENDIF.
          ENDLOOP.
        ENDIF.
        emit_x( io_out = out iv_tag = 'XDP' iv_x = lv_xdp ).
        lo_rd->free( ).
      CATCH cx_root INTO DATA(lx_lay).
        IF lo_rd IS BOUND.
          TRY.
              lo_rd->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_lay->get_text( ) }}| ).
    ENDTRY."""


def copy_form_main(source, target, package):
    return f"""
    out->write( |STD_BEFORE={{ std_hash( ) }}| ).
    SELECT SINGLE obj_name
      FROM tadir
      WHERE pgmid = 'R3TR'
        AND object = 'SFPF'
        AND obj_name = '{target}'
      INTO @DATA(lv_have).
    IF sy-subrc = 0.
      out->write( |TARGET_EXISTS| ){STD_END}
      RETURN.
    ENDIF.
    TRY.
        cl_fp_wb_form=>copy(
          EXPORTING
            i_name     = '{target}'
            i_devclass = '{package}'
            i_source   = '{source}'
            i_dark     = abap_true ).
        COMMIT WORK AND WAIT.
        out->write( |FORM_COPIED| ).
      CATCH cx_root INTO DATA(lx_cp).
        out->write( |FORM_ERR={{ lx_cp->get_text( ) }}| ){STD_END}
        RETURN.
    ENDTRY.
    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPF'
        obj_name                  = '{target}'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        OTHERS                    = 5.
    out->write( |FORM_ACT={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| ){STD_END}"""


def create_interface_main(name, parameters, package):
    rows = []
    for par, typename in parameters:
        rows.append(f"""
    CLEAR ls_par.
    ls_par-name = '{par}'.
    ls_par-typing = lv_typing.
    ls_par-typename = '{typename}'.
    ls_par-byvalue = lv_byvalue.
    APPEND ls_par TO lt_imp.""")
    body = ''.join(rows)
    return f"""
    DATA lv_typing TYPE string.
    DATA lv_byvalue TYPE string.
    DATA lt_imp TYPE tfpiopar.
    DATA ls_par TYPE sfpiopar.
    SELECT SINGLE obj_name, author
      FROM tadir
      WHERE pgmid = 'R3TR'
        AND object = 'SFPI'
        AND obj_name = '{name}'
      INTO @DATA(ls_have).
    IF sy-subrc = 0.
      out->write( |TARGET_EXISTS {{ ls_have-author }}| ).
      RETURN.
    ENDIF.
    TRY.
        DATA(lo_samp) = cl_fp_wb_interface=>load( i_name = 'FP_TEST_00' ).
        DATA(lt_s) = CAST if_fp_interface( lo_samp->get_object( ) )->get_interface_data(
          )->get_parameters( )->get_import_parameters( ).
        LOOP AT lt_s INTO DATA(ls_s) WHERE name = 'TEXTLINES'.
          lv_typing = ls_s-typing.
          lv_byvalue = ls_s-byvalue.
        ENDLOOP.
        lo_samp->free( ).
      CATCH cx_root INTO DATA(lx_samp).
        out->write( |SAMPLE_ERR={{ lx_samp->get_text( ) }}| ).
        RETURN.
    ENDTRY.
    IF lv_typing IS INITIAL.
      lv_typing = 'TYPE'.
    ENDIF.{body}
    DATA lo_wbi TYPE REF TO if_fp_wb_interface.
    TRY.
        DATA(lo_newif) = cl_fp_interface=>create( i_language = 'E' ).
        lo_newif->get_interface_data( )->get_parameters( )->set_import_parameters( lt_imp ).
        lo_wbi = cl_fp_wb_interface=>create(
          i_name       = '{name}'
          i_interface  = lo_newif
          i_devclass   = '{package}' ).
        lo_wbi->save( ).
        lo_wbi->free( ).
        COMMIT WORK AND WAIT.
        out->write( |IF_CREATED| ).
      CATCH cx_root INTO DATA(lx_if).
        IF lo_wbi IS BOUND.
          TRY.
              lo_wbi->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_if->get_text( ) }}| ).
        RETURN.
    ENDTRY.
    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPI'
        obj_name                  = '{name}'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        OTHERS                    = 5.
    out->write( |IF_ACT={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| )."""


def rebuild_context_block():
    """Limpa o contexto e recria a partir dos parametros de importacao da interface."""
    return """
    DATA lo_node TYPE REF TO if_fp_node.
    DATA lo_next TYPE REF TO if_fp_node.
    DATA lo_parent TYPE REF TO if_fp_node.
    DATA lo_typed TYPE REF TO cl_abap_typedescr.
    DATA lo_struc TYPE REF TO cl_abap_structdescr.
    DATA lt_ip TYPE tfpiopar.
    DATA lv_npar TYPE fpnodename.
    DATA lv_nfield TYPE fpfield.
    DATA lv_ncomp TYPE fpnodename.
    TRY.
        DATA(lo_ifi) = cl_fp_wb_interface=>load( i_name = lv_ifname ).
        lt_ip = CAST if_fp_interface( lo_ifi->get_object( ) )->get_interface_data(
          )->get_parameters( )->get_import_parameters( ).
        lo_ifi->free( ).
      CATCH cx_root INTO DATA(lx_ifi).
        out->write( |IF_LOAD_ERR={ lx_ifi->get_text( ) }| ).
        RETURN.
    ENDTRY.
    DATA(lo_ctx) = lo_f->get_context( ).
    lo_node = lo_ctx->get_child( ).
    WHILE lo_node IS BOUND.
      lo_next = lo_node->get_successor( ).
      lo_node->remove_node( ).
      lo_node = lo_next.
    ENDWHILE.
    LOOP AT lt_ip INTO DATA(ls_ip).
      TRY.
          lo_typed = cl_abap_typedescr=>describe_by_name( |{ ls_ip-typename }| ).
        CATCH cx_root.
          out->write( |TYPE_ERR={ ls_ip-name } { ls_ip-typename }| ).
          CONTINUE.
      ENDTRY.
      lv_npar = ls_ip-name.
      lv_nfield = ls_ip-name.
      IF lo_typed->kind = cl_abap_typedescr=>kind_table.
        lo_struc ?= CAST cl_abap_tabledescr( lo_typed )->get_table_line_type( ).
        DATA(lo_loop) = lo_ctx->create_loop( i_name = lv_npar i_table_name = lv_nfield ).
        DATA(lo_ld) = lo_loop->get_loop_data( ).
        IF lo_ld IS BOUND.
          lo_parent = CAST if_fp_node( lo_ld ).
        ELSE.
          lo_parent = lo_loop.
        ENDIF.
        LOOP AT lo_struc->get_components( ) INTO DATA(ls_c1).
          lv_ncomp = ls_c1-name.
          lv_nfield = |{ ls_ip-name }-{ ls_c1-name }|.
          lo_ctx->create_data( i_name = lv_ncomp i_field = lv_nfield i_parent = lo_parent ).
        ENDLOOP.
        out->write( |CTX_LOOP { ls_ip-name } { ls_ip-typename }| ).
      ELSEIF lo_typed->kind = cl_abap_typedescr=>kind_struct.
        lo_struc ?= lo_typed.
        DATA(lo_new) = lo_ctx->create_structure( i_name = lv_npar i_field = lv_nfield ).
        LOOP AT lo_struc->get_components( ) INTO DATA(ls_c2).
          lv_ncomp = ls_c2-name.
          lv_nfield = |{ ls_ip-name }-{ ls_c2-name }|.
          lo_ctx->create_data( i_name = lv_ncomp i_field = lv_nfield i_parent = lo_new ).
        ENDLOOP.
        out->write( |CTX_STRUCT { ls_ip-name } { ls_ip-typename }| ).
      ELSE.
        lo_ctx->create_data( i_name = lv_npar i_field = lv_nfield ).
        out->write( |CTX_DATA { ls_ip-name } { ls_ip-typename }| ).
      ENDIF.
    ENDLOOP."""


def set_layout_main(form, package, zip_bytes, interface, expect_text, rebuild_context):
    iface = ''
    if interface:
        iface = f"    DATA lv_ifname TYPE c LENGTH 30.\n    lv_ifname = '{interface}'.\n"
        iface += f"        lo_f->set_interface_name( lv_ifname ).\n"
        iface += f'        out->write( |IF_SET={{ lv_ifname }}| ).\n'
        if rebuild_context:
            iface += rebuild_context_block() + '\n'
    rebuild = ''
    expect_check = ''
    if expect_text:
        expect_check = f"""
    IF xstrlen( lv_backx ) = 0.
      SELECT SINGLE layout
        FROM fplayoutt
        WHERE name = '{form}'
        INTO @DATA(lv_fb).
      IF sy-subrc = 0.
        lv_backx = lv_fb.
      ENDIF.
    ENDIF.
    out->write( |BACK_BYTES={{ xstrlen( lv_backx ) }}| ).
    DATA(lv_back) = cl_abap_codepage=>convert_from( source = lv_backx ).
{hex_literal(expect_text)}
    IF lv_back CS lv_expect.
      out->write( |EXPECT_HIT=YES| ).
    ELSE.
      out->write( |EXPECT_HIT=NO| ).
    ENDIF."""
    return f"""
    out->write( |STD_BEFORE={{ std_hash( ) }}| ).
    SELECT SINGLE author
      FROM tadir
      WHERE pgmid = 'R3TR'
        AND object = 'SFPF'
        AND obj_name = '{form}'
      INTO @DATA(lv_author).
    IF sy-subrc = 0.
      out->write( |AUTHOR={{ lv_author }}| ).
      IF lv_author <> sy-uname.
        out->write( |AUTHOR_BLOCK={{ lv_author }}| ){STD_END}
        RETURN.
      ENDIF.
    ENDIF.
    DATA lt_b64 TYPE string_table.
{append_slices('lt_b64', zip_bytes)}
    DATA(lv_b64) = concat_lines_of( table = lt_b64 ).
    DATA(lv_zip) = cl_http_utility=>decode_x_base64( encoded = lv_b64 ).
    DATA lv_xdp TYPE xstring.
    DATA(lo_zip) = NEW cl_abap_zip( ).
    lo_zip->load( zip = lv_zip ).
    lo_zip->get( EXPORTING name = 'layout.xdp' IMPORTING content = lv_xdp ).
    IF xstrlen( lv_xdp ) = 0.
      out->write( |ZIP_EMPTY| ){STD_END}
      RETURN.
    ENDIF.
    DATA lo_edit TYPE REF TO if_fp_wb_form.
    TRY.
        lo_edit = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_write
          i_dark = abap_true ).
        DATA(lo_f) = CAST if_fp_form( lo_edit->get_object( ) ).
{iface}        lo_f->get_layout( )->set_layout_data(
          i_layout_data   = lv_xdp
          i_set_xliff_ids = abap_false ).
        lo_edit->save( ).
        lo_edit->free( ).
        CLEAR lo_edit.
        COMMIT WORK AND WAIT.
        out->write( |FORM_SAVED| ).
      CATCH cx_root INTO DATA(lx_sv).
        IF lo_edit IS BOUND.
          TRY.
              lo_edit->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_sv->get_text( ) }}| ){STD_END}
        RETURN.
    ENDTRY.
    DATA lo_fix TYPE REF TO if_fp_wb_form.
    TRY.
        lo_fix = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_write
          i_dark = abap_true ).
        IF lo_fix->get_state( ) = 'I'.
          DATA(lv_drop) = dedupe( io_form = CAST if_fp_form( lo_fix->get_object( ) ) ).
          out->write( |DEDUP={{ lv_drop }}| ).
          IF lv_drop > 0.
            lo_fix->save( ).
            COMMIT WORK AND WAIT.
          ENDIF.
        ENDIF.
        lo_fix->free( ).
      CATCH cx_root INTO DATA(lx_fix).
        IF lo_fix IS BOUND.
          TRY.
              lo_fix->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |DEDUP_ERR={{ lx_fix->get_text( ) }}| ){STD_END}
        RETURN.
    ENDTRY.
    DATA lv_stop TYPE abap_bool.
    TRY.
        DATA(lt_chk) = cl_fp_wb_form=>check( i_name = '{form}' ).
        IF lt_chk IS INITIAL.
          out->write( |CHK=EMPTY| ).
        ENDIF.
        LOOP AT lt_chk INTO DATA(ls_chk).
          MESSAGE ID ls_chk-msgid TYPE ls_chk-msgty NUMBER ls_chk-msgno
            WITH ls_chk-msgv1 ls_chk-msgv2 ls_chk-msgv3 ls_chk-msgv4
            INTO DATA(lv_chk_txt).
          out->write( |CHK {{ ls_chk-msgty }} {{ lv_chk_txt }}| ).
          IF ls_chk-msgty = 'E' OR ls_chk-msgty = 'A'.
            lv_stop = abap_true.
          ENDIF.
        ENDLOOP.
      CATCH cx_root INTO DATA(lx_chk).
        lv_stop = abap_true.
        out->write( |CHK_ERR={{ lx_chk->get_text( ) }}| ).
    ENDTRY.
    IF lv_stop = abap_true.
      out->write( |NOT_ACTIVATED| ){STD_END}
      RETURN.
    ENDIF.
    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPF'
        obj_name                  = '{form}'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        OTHERS                    = 5.
    out->write( |FORM_ACT={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| ).
    DATA lv_backx TYPE xstring.
    DATA lo_rb TYPE REF TO if_fp_wb_form.
    TRY.
        lo_rb = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        out->write( |STATE={{ lo_rb->get_state( ) }}| ).
        lv_backx = CAST if_fp_form( lo_rb->get_object( ) )->get_layout( )->get_layout_data( ).
        lo_rb->free( ).
      CATCH cx_root INTO DATA(lx_rb).
        IF lo_rb IS BOUND.
          TRY.
              lo_rb->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_rb->get_text( ) }}| ){STD_END}
        RETURN.
    ENDTRY.{expect_check}
    emit_x( io_out = out iv_tag = 'XDP' iv_x = lv_backx ){STD_END}"""


def activate_main(form, activate_interface):
    iface = ''
    if activate_interface:
        iface = """
    DATA lo_act TYPE REF TO if_fp_wb_form.
    DATA lv_act_if TYPE c LENGTH 30.
    TRY.
        lo_act = cl_fp_wb_form=>load(
          i_name = 'FORM_NAME'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lv_act_if = CAST if_fp_form( lo_act->get_object( ) )->get_interface_name( ).
        lo_act->free( ).
      CATCH cx_root INTO DATA(lx_act).
        IF lo_act IS BOUND.
          TRY.
              lo_act->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |IF_ERR={ lx_act->get_text( ) }| ).
    ENDTRY.
    IF lv_act_if IS NOT INITIAL.
      CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
        EXPORTING
          object                    = 'SFPI'
          obj_name                  = lv_act_if
          activate_only_this_object = 'X'
          ui_decoupled              = 'X'
        EXCEPTIONS
          OTHERS                    = 5.
      out->write( |IF_ACT={ sy-subrc } { sy-msgid } { sy-msgno }| ).
    ENDIF.""".replace('FORM_NAME', form)
    return f"""
    out->write( |STD_BEFORE={{ std_hash( ) }}| ).
    DATA lv_stop TYPE abap_bool.
    TRY.
        DATA(lt_chk) = cl_fp_wb_form=>check( i_name = '{form}' ).
        IF lt_chk IS INITIAL.
          out->write( |CHK=EMPTY| ).
        ENDIF.
        LOOP AT lt_chk INTO DATA(ls_chk).
          MESSAGE ID ls_chk-msgid TYPE ls_chk-msgty NUMBER ls_chk-msgno
            WITH ls_chk-msgv1 ls_chk-msgv2 ls_chk-msgv3 ls_chk-msgv4
            INTO DATA(lv_txt).
          out->write( |CHK {{ ls_chk-msgty }} {{ lv_txt }}| ).
          IF ls_chk-msgty = 'E' OR ls_chk-msgty = 'A'.
            lv_stop = abap_true.
          ENDIF.
        ENDLOOP.
      CATCH cx_root INTO DATA(lx_chk).
        lv_stop = abap_true.
        out->write( |CHK_ERR={{ lx_chk->get_text( ) }}| ).
    ENDTRY.
    IF lv_stop = abap_true.
      out->write( |NOT_ACTIVATED| ){STD_END}
      RETURN.
    ENDIF.{iface}
    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPF'
        obj_name                  = '{form}'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        OTHERS                    = 5.
    out->write( |FORM_ACT={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| ){STD_END}"""


def render_main(form, language, data_map):
    """data_map: nome do parametro -> JSON do valor daquele parametro."""
    cases = []
    for name, piece in data_map.items():
        payload = piece.encode('utf-8')
        if not payload:
            continue
        b64 = base64.b64encode(payload).decode('ascii')
        rows = [f"          APPEND '{b64[i:i + SLICE]}' TO lt_piece." for i in range(0, len(b64), SLICE)]
        body = '\n'.join(rows)
        cases.append(f"""        WHEN '{name}'.
          CLEAR lt_piece.
{body}""")
    case_block = ''
    if cases:
        case_block = "\n".join(cases)
    return f"""
    out->write( |STD_BEFORE={{ std_hash( ) }}| ).
    DATA lv_fm TYPE funcname.
    DATA ls_outpar TYPE sfpoutputparams.
    DATA ls_docpar TYPE sfpdocparams.
    DATA lo_form TYPE REF TO if_fp_wb_form.
    DATA lv_ifname TYPE c LENGTH 30.
    TRY.
        lo_form = cl_fp_wb_form=>load(
          i_name = '{form}'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lv_ifname = CAST if_fp_form( lo_form->get_object( ) )->get_interface_name( ).
        lo_form->free( ).
        CLEAR lo_form.
      CATCH cx_root INTO DATA(lx_ld).
        IF lo_form IS BOUND.
          TRY.
              lo_form->free( ).
            CATCH cx_root.
          ENDTRY.
        ENDIF.
        out->write( |FORM_ERR={{ lx_ld->get_text( ) }}| ){STD_END}
        RETURN.
    ENDTRY.
    IF lv_ifname = 'FP_TEST_00'.
      out->write( |IF_IS_SAMPLE| ){STD_END}
      RETURN.
    ENDIF.
    CALL FUNCTION 'FP_FUNCTION_MODULE_NAME'
      EXPORTING
        i_name     = '{form}'
      IMPORTING
        e_funcname = lv_fm
      EXCEPTIONS
        OTHERS     = 1.
    IF sy-subrc <> 0.
      out->write( |FM_ERR={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| ){STD_END}
      RETURN.
    ENDIF.
    out->write( |FM={{ lv_fm }}| ).
    ls_outpar-nodialog = abap_true.
    ls_outpar-getpdf = abap_true.
    CALL FUNCTION 'FP_JOB_OPEN'
      CHANGING
        ie_outputparams = ls_outpar
      EXCEPTIONS
        OTHERS          = 1.
    IF sy-subrc <> 0.
      out->write( |JOB_OPEN_ERR={{ sy-subrc }} {{ sy-msgid }} {{ sy-msgno }}| ){STD_END}
      RETURN.
    ENDIF.
    ls_docpar-langu = '{language}'.
    DATA lt_parm TYPE abap_func_parmbind_tab.
    DATA ls_parm TYPE abap_func_parmbind.
    DATA lt_exc TYPE abap_func_excpbind_tab.
    DATA ls_exc TYPE abap_func_excpbind.
    DATA lr_out TYPE REF TO data.
    DATA lr_val TYPE REF TO data.
    DATA lv_piece TYPE string.
    DATA lt_piece TYPE string_table.
    FIELD-SYMBOLS <val> TYPE any.
    ls_parm-name = '/1BCDWB/DOCPARAMS'.
    ls_parm-kind = abap_func_exporting.
    GET REFERENCE OF ls_docpar INTO ls_parm-value.
    INSERT ls_parm INTO TABLE lt_parm.
    TRY.
        DATA(lo_if) = cl_fp_wb_interface=>load( i_name = lv_ifname ).
        DATA(lt_ip) = CAST if_fp_interface( lo_if->get_object( ) )->get_interface_data(
          )->get_parameters( )->get_import_parameters( ).
        lo_if->free( ).
        LOOP AT lt_ip INTO DATA(ls_ip).
          CLEAR lt_piece.
          CASE ls_ip-name.
{case_block}
            WHEN OTHERS.
              CONTINUE.
          ENDCASE.
          IF lt_piece IS INITIAL.
            out->write( |BIND_SKIP {{ ls_ip-name }}| ).
            CONTINUE.
          ENDIF.
          lv_piece = cl_abap_codepage=>convert_from(
            cl_http_utility=>decode_x_base64( encoded = concat_lines_of( table = lt_piece ) ) ).
          out->write( |BIND {{ ls_ip-name }} {{ strlen( lv_piece ) }}| ).
          CREATE DATA lr_val TYPE (ls_ip-typename).
          ASSIGN lr_val->* TO <val>.
          /ui2/cl_json=>deserialize( EXPORTING json = lv_piece CHANGING data = <val> ).
          CLEAR ls_parm.
          ls_parm-name = ls_ip-name.
          ls_parm-kind = abap_func_exporting.
          ls_parm-value = lr_val.
          INSERT ls_parm INTO TABLE lt_parm.
          CLEAR lr_val.
        ENDLOOP.
      CATCH cx_root INTO DATA(lx_bind).
        out->write( |BIND_ERR={{ lx_bind->get_text( ) }}| ).
    ENDTRY.
    CREATE DATA lr_out TYPE fpformoutput.
    CLEAR ls_parm.
    ls_parm-name = '/1BCDWB/FORMOUTPUT'.
    ls_parm-kind = abap_func_importing.
    ls_parm-value = lr_out.
    INSERT ls_parm INTO TABLE lt_parm.
    ls_exc-name = 'USAGE_ERROR'.
    ls_exc-value = 1.
    INSERT ls_exc INTO TABLE lt_exc.
    ls_exc-name = 'SYSTEM_ERROR'.
    ls_exc-value = 2.
    INSERT ls_exc INTO TABLE lt_exc.
    ls_exc-name = 'INTERNAL_ERROR'.
    ls_exc-value = 3.
    INSERT ls_exc INTO TABLE lt_exc.
    ls_exc-name = 'OTHERS'.
    ls_exc-value = 4.
    INSERT ls_exc INTO TABLE lt_exc.
    DATA lv_rc TYPE sy-subrc.
    DATA ls_pdf TYPE fpformoutput.
    TRY.
        CALL FUNCTION lv_fm
          PARAMETER-TABLE
            lt_parm
          EXCEPTION-TABLE
            lt_exc.
        lv_rc = sy-subrc.
        ASSIGN lr_out->* TO FIELD-SYMBOL(<pdfout>).
        ls_pdf = <pdfout>.
      CATCH cx_root INTO DATA(lx_render).
        lv_rc = 9.
        out->write( |RENDER_EX={{ lx_render->get_text( ) }}| ).
    ENDTRY.
    CALL FUNCTION 'FP_JOB_CLOSE'
      EXCEPTIONS
        OTHERS = 1.
    out->write( |JOB_CLOSE={{ sy-subrc }}| ).
    IF lv_rc <> 0.
      out->write( |RENDER_ERR={{ lv_rc }}| ).
    ELSEIF xstrlen( ls_pdf-pdf ) = 0.
      out->write( |PDF_LEN=0| ).
    ELSE.
      DATA lv_hash TYPE string.
      cl_abap_message_digest=>calculate_hash_for_raw(
        EXPORTING
          if_algorithm  = 'SHA256'
          if_data       = ls_pdf-pdf
        IMPORTING
          ef_hashstring = lv_hash ).
      out->write( |PDF_LEN={{ xstrlen( ls_pdf-pdf ) }}| ).
      out->write( |PDF_PAGES={{ ls_pdf-pages }}| ).
      out->write( |PDF_SHA256={{ lv_hash }}| ).
      emit_x( io_out = out iv_tag = 'PDF' iv_x = ls_pdf-pdf ).
    ENDIF{STD_END}"""

# --------------------------------------------------------------------------
# montagem da classe
# --------------------------------------------------------------------------

def build_source(op, main, helpers, class_name):
    defs = ''.join(HELPERS[h][0] for h in helpers)
    bodies = ''.join(HELPERS[h][1] for h in helpers)
    stamp = hashlib.sha256((op + main).encode('utf-8')).hexdigest().upper()[:12]
    return f"""CLASS {class_name} DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
  PRIVATE SECTION.{defs}
ENDCLASS.

CLASS {class_name} IMPLEMENTATION.
  METHOD if_oo_adt_classrun~main.
    out->write( |AFP_OP {op} {stamp}| ).
{main}
    out->write( |AFP_DONE| ).
  ENDMETHOD.
{bodies}ENDCLASS.
""", stamp


def main():
    parser = argparse.ArgumentParser(
        description='Gera o fonte ABAP da classrun de Adobe Form, sem MCP.',
        formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('operation', choices=OPERATIONS)
    parser.add_argument('--form', help='nome do SFPF')
    parser.add_argument('--source', help='formulario de origem do copy_form')
    parser.add_argument('--target', help='nome novo do copy_form')
    parser.add_argument('--interface', help='nome da SFPI')
    parser.add_argument('--param', action='append', default=[],
                        metavar='NOME=TIPO', help='parametro de importacao, repetivel')
    parser.add_argument('--xdp', help='caminho do XDP para set_layout')
    parser.add_argument('--expect-text', help='texto que tem de estar no layout lido de volta')
    parser.add_argument('--data', help='JSON com um membro por parametro de importacao (render)')
    parser.add_argument('--language', help='lingua do layout ou do PDF')
    parser.add_argument('--package', default='$TMP')
    parser.add_argument('--class', dest='class_name', default='ZCL_AFP_ADOBE_RUN')
    parser.add_argument('--activate-interface', action='store_true')
    parser.add_argument('--rebuild-context', action='store_true',
                        help='set_layout: limpa e recria o contexto a partir da interface')
    parser.add_argument('--out', help='arquivo .abap de saida (padrao: pasta temporaria)')
    args = parser.parse_args()

    op = args.operation
    package = sap_name(args.package, 'package', allow_tmp=True)
    class_name = sap_name(args.class_name, 'class')
    helpers = []
    hint = ''

    if op == 'read_form':
        form = sap_name(args.form, 'form')
        main_body = read_form_main(form)

    elif op == 'get_layout':
        form = sap_name(args.form, 'form')
        language = (args.language or '').strip().upper()[:1] or None
        helpers = ['emit_x']
        main_body = get_layout_main(form, language)

    elif op == 'copy_form':
        if not args.source or not args.target:
            raise SystemExit('copy_form precisa de --source e --target')
        source = sap_name(args.source, 'source')
        target = customer_name(sap_name(args.target, 'target'), 'target')
        refuse_protected(target, 'copy_form target')
        helpers = ['std_hash']
        main_body = copy_form_main(source, target, package)

    elif op == 'create_interface':
        name = customer_name(sap_name(args.interface, 'interface'), 'interface')
        refuse_protected(name, 'create_interface')
        parameters = []
        for row in args.param:
            if '=' not in row:
                raise SystemExit(f'--param {row} precisa ser NOME=TIPO')
            par, typename = row.split('=', 1)
            parameters.append((sap_name(par, 'parameter name'), sap_name(typename, 'parameter typename')))
        if not parameters:
            raise SystemExit('create_interface precisa de pelo menos um --param NOME=TIPO')
        main_body = create_interface_main(name, parameters, package)

    elif op == 'set_layout':
        form = customer_name(sap_name(args.form, 'form'), 'form')
        refuse_protected(form, 'set_layout')
        if not args.xdp:
            raise SystemExit('set_layout precisa de --xdp')
        xdp_path = Path(args.xdp)
        if not xdp_path.is_file():
            raise SystemExit(f'XDP nao encontrado: {xdp_path}')
        xdp = xdp_path.read_bytes()
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr('layout.xdp', xdp)
        interface = sap_name(args.interface, 'interface') if args.interface else None
        if args.expect_text and len(args.expect_text) > 80:
            raise SystemExit('--expect-text no maximo 80 caracteres')
        helpers = ['std_hash', 'emit_x', 'dedupe']
        main_body = set_layout_main(form, package, buf.getvalue(), interface, args.expect_text,
                                    args.rebuild_context)
        hint = (f'XDP {xdp_path} ({len(xdp)} bytes) -> zip {len(buf.getvalue())} bytes')

    elif op == 'activate':
        form = customer_name(sap_name(args.form, 'form'), 'form')
        refuse_protected(form, 'activate')
        helpers = ['std_hash']
        main_body = activate_main(form, args.activate_interface)

    elif op == 'render':
        import json as _json
        form = customer_name(sap_name(args.form, 'form'), 'form')
        refuse_protected(form, 'render')
        language = (args.language or 'E').strip().upper()[:1]
        if args.data:
            data_path = Path(args.data)
            if not data_path.is_file():
                raise SystemExit(f'JSON de dados nao encontrado: {data_path}')
            raw = _json.loads(data_path.read_text(encoding='utf-8'))
            if not isinstance(raw, dict):
                raise SystemExit('O JSON de dados tem de ser um objeto com um membro por parametro.')
            data_map = {str(k).upper(): _json.dumps(v, ensure_ascii=False) for k, v in raw.items()}
        else:
            data_map = {}
        helpers = ['std_hash', 'emit_x']
        main_body = render_main(form, language, data_map)
        hint = f'dados {len(data_map)} parametros: {", ".join(data_map) or "(vazio)"}'

    else:
        raise SystemExit(f'operacao desconhecida: {op}')

    source, stamp = build_source(op, main_body, helpers, class_name)
    assert_ascii(source)
    assert_no_form_write(source)

    out = Path(args.out) if args.out else Path(tempfile.gettempdir()) / f'{class_name.lower()}.abap'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(source, encoding='utf-8')

    long_lines = [i + 1 for i, line in enumerate(source.splitlines()) if len(line) > 255]
    print(f'op={op} class={class_name} package={package} stamp={stamp}')
    print(f'STAMP={stamp}')
    if hint:
        print(hint)
    print(f'lines={source.count(chr(10)) + 1} chars={len(source)} long={long_lines[:8]}')
    print(f'out={out}')
    if long_lines:
        print('AVISO: linha acima de 255 caracteres quebra o literal ABAP.')
    print('')
    print('Proximo passo:')
    print(f'1. Crie/abra a classe global {class_name} (implementa IF_OO_ADT_CLASSOUT) e cole o fonte.')
    print('2. Ative.')
    print('3. Execute como Console Application (F9) e salve a saida num .txt.')
    print('4. Linhas PDF/XDP n/total: python decode_pdf.py saida.txt renders/NOME.pdf')
    print('   ou node decode-xdp.mjs saida.txt forms/NOME.xdp')


if __name__ == '__main__':
    sys.exit(main())
