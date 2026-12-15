# -*- coding: utf-8 -*-
import base64
import io
import sys
import tempfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_rtc_danfe import DOC as doc
from build_rtc_danfe import ITEM as item
from build_rtc_danfe import TOT as tot

if len(sys.argv) > 1:
    xdp_path = Path(sys.argv[1])
else:
    xdp_path = Path.cwd() / "forms" / "ZAFP_DANFE_RTC.xdp"
    if not xdp_path.exists():
        xdp_path = Path(__file__).resolve().parents[1] / "examples" / "ZAFP_DANFE_RTC.xdp"
xdp = xdp_path.read_bytes()
buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.writestr("layout.xdp", xdp)
b64 = base64.b64encode(buf.getvalue()).decode("ascii")
chunks = [b64[i:i + 150] for i in range(0, len(b64), 150)]
appends = "\n".join(f"          APPEND '{c}' TO lt_b64." for c in chunks)

chave = "41261200000000000000550010005599011000000010"
if len(chave) != 44:
    raise SystemExit(len(chave))
doc_fill = f"""          ls_doc-emit_end = 'Rua da Usina, 100 - Centro'.
          ls_doc-emit_mun = 'Maringa/PR - CEP 87000-000'.
          ls_doc-folha = '1/1'.
          ls_doc-chave = '{chave}'.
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
          ls_doc-vfrete = 0.
          ls_doc-vseg = 0.
          ls_doc-vdesc = 0.
          ls_doc-voutro = 0.
          ls_doc-vnf = 1400."""
tot_fill = """          ls_tot-vbc_t = 1400.
          ls_tot-vbcst_t = 0.
          ls_tot-vst_t = 0.
          ls_tot-vfcp_t = 0.
          ls_tot-vfcpst_t = 0.
          ls_tot-vdifal_t = 0.
          ls_tot-vfcpuf_t = 0.
          ls_tot-vbcmono_t = 0.
          ls_tot-vbcmret_t = 0.
          ls_tot-vicmono_t = 0.
          ls_tot-vicmret_t = 0.
          ls_tot-vcbsmono_t = 0.
          ls_tot-vibsmret_t = 0.
          ls_tot-vcbsmret_t = 0.
          ls_tot-vserv_t = 0.
          ls_tot-vbciss_t = 0.
          ls_tot-viss_t = 0."""

def nodes(names, owner, parent):
    lines = []
    for name in names:
        lines.append(
            f"          lo_ctx->create_data( i_name = '{name}' i_field = '{owner}-{name}' i_parent = {parent} )."
        )
    return "\n".join(lines)

src = f"""CLASS zcl_afp_rtc_run DEFINITION
  PUBLIC
  FINAL
  CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
ENDCLASS.

CLASS zcl_afp_rtc_run IMPLEMENTATION.
  METHOD if_oo_adt_classrun~main.
    DATA lv_typing TYPE string.
    DATA lv_byvalue TYPE string.
    DATA lv_ready TYPE abap_bool.
    DATA lv_exists TYPE abap_bool.
    DATA lv_langu TYPE langu VALUE 'E'.
    DATA lv_if_ok TYPE abap_bool.
    DATA lo_edit TYPE REF TO if_fp_wb_form.
    DATA lv_asub TYPE sy-subrc.

    out->write( |RTC_START| ).

    TRY.
        DATA(lo_samp) = cl_fp_wb_interface=>load( i_name = 'FP_TEST_00' ).
        DATA(lo_sif) = CAST if_fp_interface( lo_samp->get_object( ) ).
        DATA(lt_s) = lo_sif->get_interface_data( )->get_parameters( )->get_import_parameters( ).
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
    ENDIF.

    DATA ls_have TYPE dd40v.
    CALL FUNCTION 'DDIF_TTYP_GET'
      EXPORTING
        name     = 'ZAFP_TT_RTC_ITM'
        state    = 'A'
      IMPORTING
        dd40v_wa = ls_have
      EXCEPTIONS
        OTHERS   = 1.
    IF sy-subrc = 0 AND ls_have-rowtype = 'ZAFP_S_RTC_ITM'.
      out->write( |TTYP=ACTIVE| ).
    ELSE.
      DATA ls_src TYPE dd40v.
      DATA lt_src_key TYPE STANDARD TABLE OF dd42v.
      CALL FUNCTION 'DDIF_TTYP_GET'
        EXPORTING
          name      = 'TSFTEXT'
          state     = 'A'
        IMPORTING
          dd40v_wa  = ls_src
        TABLES
          dd42v_tab = lt_src_key
        EXCEPTIONS
          OTHERS    = 1.
      IF sy-subrc <> 0.
        out->write( |TTYP_SRC_ERR={{ sy-subrc }}| ).
        RETURN.
      ENDIF.
      DATA ls_new TYPE dd40v.
      DATA lt_key TYPE STANDARD TABLE OF dd42v.
      ls_new = ls_src.
      ls_new-typename = 'ZAFP_TT_RTC_ITM'.
      ls_new-rowtype = 'ZAFP_S_RTC_ITM'.
      ls_new-ddtext = 'Itens da prova RTC'.
      ls_new-ddlanguage = 'E'.
      CLEAR: ls_new-actflag, ls_new-generic, ls_new-keyfdcount.
      CALL FUNCTION 'DDIF_TTYP_PUT'
        EXPORTING
          name     = 'ZAFP_TT_RTC_ITM'
          dd40v_wa = ls_new
        TABLES
          dd42v_tab = lt_key
        EXCEPTIONS
          OTHERS    = 1.
      IF sy-subrc <> 0.
        out->write( |TTYP_PUT={{ sy-subrc }}| ).
        RETURN.
      ENDIF.
      DATA lv_trc TYPE sy-subrc.
      CALL FUNCTION 'DDIF_TTYP_ACTIVATE'
        EXPORTING
          name = 'ZAFP_TT_RTC_ITM'
        IMPORTING
          rc   = lv_trc
        EXCEPTIONS
          OTHERS = 1.
      out->write( |TTYP_ACT={{ sy-subrc }} RC={{ lv_trc }}| ).
      IF sy-subrc <> 0 OR lv_trc <> 0.
        RETURN.
      ENDIF.
      COMMIT WORK AND WAIT.
    ENDIF.

    TRY.
        DATA(lo_ifro) = cl_fp_wb_interface=>load( i_name = 'ZAFP_RTC_IF' ).
        DATA(lo_ifobj) = CAST if_fp_interface( lo_ifro->get_object( ) ).
        DATA(lt_have) = lo_ifobj->get_interface_data( )->get_parameters( )->get_import_parameters( ).
        LOOP AT lt_have INTO DATA(ls_hp).
          out->write( |IFPAR {{ ls_hp-name }} {{ ls_hp-typing }} {{ ls_hp-typename }}| ).
          IF ls_hp-name = 'IS_DOC' OR ls_hp-name = 'IS_TOT' OR ls_hp-name = 'IT_ITEM'.
            lv_if_ok = abap_true.
          ENDIF.
        ENDLOOP.
        lo_ifro->free( ).
      CATCH cx_root.
        out->write( |IF_ABSENT| ).
    ENDTRY.

    IF lv_if_ok = abap_false.
      TRY.
          DATA lt_imp TYPE tfpiopar.
          DATA ls_par TYPE sfpiopar.
          ls_par-name = 'IS_DOC'.
          ls_par-typing = lv_typing.
          ls_par-typename = 'ZAFP_S_RTC_DOC'.
          ls_par-byvalue = lv_byvalue.
          APPEND ls_par TO lt_imp.
          CLEAR ls_par.
          ls_par-name = 'IS_TOT'.
          ls_par-typing = lv_typing.
          ls_par-typename = 'ZAFP_S_RTC_TOT'.
          ls_par-byvalue = lv_byvalue.
          APPEND ls_par TO lt_imp.
          CLEAR ls_par.
          ls_par-name = 'IT_ITEM'.
          ls_par-typing = lv_typing.
          ls_par-typename = 'ZAFP_TT_RTC_ITM'.
          ls_par-byvalue = lv_byvalue.
          APPEND ls_par TO lt_imp.
          DATA(lo_newif) = cl_fp_interface=>create( i_language = 'E' ).
          lo_newif->get_interface_data( )->get_parameters( )->set_import_parameters( lt_imp ).
          DATA(lo_wbi) = cl_fp_wb_interface=>create(
            i_name      = 'ZAFP_RTC_IF'
            i_interface = lo_newif
            i_devclass  = '$TMP' ).
          lo_wbi->save( ).
          lo_wbi->free( ).
          COMMIT WORK AND WAIT.
          out->write( |IF_CREATED| ).
        CATCH cx_root INTO DATA(lx_if).
          out->write( |IF_ERR={{ lx_if->get_text( ) }}| ).
          RETURN.
      ENDTRY.
    ENDIF.

    TRY.
        DATA(lo_chk) = cl_fp_wb_form=>load(
          i_name = 'ZAFP_DANFE_RTC'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lv_exists = abap_true.
        lv_langu = lo_chk->get_master_language( ).
        DATA(lo_chkf) = CAST if_fp_form( lo_chk->get_object( ) ).
        DATA(lv_chk_if) = lo_chkf->get_interface_name( ).
        DATA(lv_chk_xml) = cl_abap_codepage=>convert_from( source = lo_chkf->get_layout( )->get_layout_data( ) ).
        lo_chk->free( ).
        out->write( |FORM_HAVE IF={{ lv_chk_if }} LANG={{ lv_langu }}| ).
        IF lv_chk_if = 'ZAFP_RTC_IF' AND lv_chk_xml CS '$record.IS_DOC.INSC_MUN'.
          lv_ready = abap_true.
          out->write( |FORM=READY| ).
          IF lv_chk_xml CS '559901' OR lv_chk_xml CS 'USINA'.
            out->write( |XDP_FIXED=YES| ).
          ELSE.
            out->write( |XDP_FIXED=NO| ).
          ENDIF.
        ENDIF.
      CATCH cx_root.
        out->write( |FORM_ABSENT| ).
    ENDTRY.

    IF lv_ready = abap_false.
      TRY.
          IF lv_exists = abap_false.
            cl_fp_wb_form=>copy(
              EXPORTING
                i_name     = 'ZAFP_DANFE_RTC'
                i_devclass = '$TMP'
                i_source   = 'FP_TEST_00'
                i_dark     = abap_true ).
            COMMIT WORK AND WAIT.
            out->write( |FORM_COPIED| ).
          ENDIF.
          lo_edit = cl_fp_wb_form=>load(
            i_name = 'ZAFP_DANFE_RTC'
            i_mode = if_fp_wb_object=>c_mode_write
            i_dark = abap_true ).
          lv_langu = lo_edit->get_master_language( ).
          DATA(lo_editf) = CAST if_fp_form( lo_edit->get_object( ) ).
          lo_editf->set_interface_name( 'ZAFP_RTC_IF' ).
          DATA(lo_ctx) = lo_editf->get_context( ).
          DATA lo_node TYPE REF TO if_fp_node.
          DATA lo_next TYPE REF TO if_fp_node.
          lo_node = lo_ctx->get_child( ).
          WHILE lo_node IS BOUND.
            lo_next = lo_node->get_successor( ).
            lo_node->remove_node( ).
            lo_node = lo_next.
          ENDWHILE.
          DATA(lo_docn) = lo_ctx->create_structure( i_name = 'IS_DOC' i_field = 'IS_DOC' ).
{nodes(doc, 'IS_DOC', 'lo_docn')}
          DATA(lo_totn) = lo_ctx->create_structure( i_name = 'IS_TOT' i_field = 'IS_TOT' ).
{nodes(tot, 'IS_TOT', 'lo_totn')}
          DATA(lo_loop) = lo_ctx->create_loop( i_name = 'IT_ITEM' i_table_name = 'IT_ITEM' ).
          DATA lo_parent TYPE REF TO if_fp_node.
          DATA(lo_ld) = lo_loop->get_loop_data( ).
          IF lo_ld IS BOUND.
            lo_parent = CAST if_fp_node( lo_ld ).
            out->write( |LOOP_PARENT=DATA| ).
          ELSE.
            lo_parent = lo_loop.
            out->write( |LOOP_PARENT=LOOP| ).
          ENDIF.
{nodes(item, 'IT_ITEM', 'lo_parent')}
          DATA lt_b64 TYPE string_table.
{appends}
          DATA(lv_b64) = concat_lines_of( table = lt_b64 ).
          DATA(lv_zip) = cl_http_utility=>decode_x_base64( encoded = lv_b64 ).
          DATA lv_xdp TYPE xstring.
          DATA(lo_zip) = NEW cl_abap_zip( ).
          lo_zip->load( zip = lv_zip ).
          lo_zip->get( EXPORTING name = 'layout.xdp' IMPORTING content = lv_xdp ).
          lo_editf->get_layout( )->set_layout_data(
            i_layout_data   = lv_xdp
            i_set_xliff_ids = abap_false ).
          lo_edit->save( ).
          lo_edit->free( ).
          CLEAR lo_edit.
          COMMIT WORK AND WAIT.
          out->write( |FORM_SAVED| ).
        CATCH cx_root INTO DATA(lx_form).
          IF lo_edit IS BOUND.
            TRY.
                lo_edit->free( ).
              CATCH cx_root.
            ENDTRY.
          ENDIF.
          out->write( |FORM_ERR={{ lx_form->get_text( ) }}| ).
          RETURN.
      ENDTRY.
    ENDIF.

    DATA lv_state TYPE c LENGTH 1.
    TRY.
        DATA(lo_rb) = cl_fp_wb_form=>load(
          i_name = 'ZAFP_DANFE_RTC'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        lv_state = lo_rb->get_state( ).
        lv_langu = lo_rb->get_master_language( ).
        out->write( |FORM_STATE={{ lv_state }}| ).
        lo_rb->free( ).
      CATCH cx_root INTO DATA(lx_rb).
        out->write( |RB_ERR={{ lx_rb->get_text( ) }}| ).
        RETURN.
    ENDTRY.

    IF lv_state = 'I'.
      DATA lo_fix TYPE REF TO if_fp_wb_form.
      TRY.
          lo_fix = cl_fp_wb_form=>load(
            i_name = 'ZAFP_DANFE_RTC'
            i_mode = if_fp_wb_object=>c_mode_write
            i_dark = abap_true ).
          DATA(lo_fx) = CAST if_fp_form( lo_fix->get_object( ) ).
          DATA(lo_fc) = lo_fx->get_context( ).
          TYPES: BEGIN OF ty_hold,
                   node TYPE REF TO if_fp_node,
                 END OF ty_hold.
          DATA lt_drop TYPE STANDARD TABLE OF ty_hold.
          DATA lt_seen TYPE SORTED TABLE OF string WITH UNIQUE KEY table_line.
          DATA lo_a TYPE REF TO if_fp_node.
          DATA lo_b TYPE REF TO if_fp_node.
          DATA lo_c TYPE REF TO if_fp_node.
          lo_a = lo_fc->get_child( ).
          WHILE lo_a IS BOUND.
            IF line_exists( lt_seen[ table_line = lo_a->get_name( ) ] ).
              APPEND VALUE #( node = lo_a ) TO lt_drop.
            ELSE.
              INSERT CONV string( lo_a->get_name( ) ) INTO TABLE lt_seen.
            ENDIF.
            lo_b = lo_a->get_child( ).
            WHILE lo_b IS BOUND.
              IF line_exists( lt_seen[ table_line = lo_b->get_name( ) ] ).
                APPEND VALUE #( node = lo_b ) TO lt_drop.
              ELSE.
                INSERT CONV string( lo_b->get_name( ) ) INTO TABLE lt_seen.
              ENDIF.
              lo_c = lo_b->get_child( ).
              WHILE lo_c IS BOUND.
                IF line_exists( lt_seen[ table_line = lo_c->get_name( ) ] ).
                  APPEND VALUE #( node = lo_c ) TO lt_drop.
                ELSE.
                  INSERT CONV string( lo_c->get_name( ) ) INTO TABLE lt_seen.
                ENDIF.
                lo_c = lo_c->get_successor( ).
              ENDWHILE.
              lo_b = lo_b->get_successor( ).
            ENDWHILE.
            lo_a = lo_a->get_successor( ).
          ENDWHILE.
          LOOP AT lt_drop INTO DATA(ls_drop).
            ls_drop-node->remove_node( ).
          ENDLOOP.
          out->write( |DEDUP={{ lines( lt_drop ) }}| ).
          IF lt_drop IS NOT INITIAL.
            lo_fix->save( ).
            COMMIT WORK AND WAIT.
          ENDIF.
          lo_fix->free( ).
        CATCH cx_root INTO DATA(lx_fix).
          IF lo_fix IS BOUND.
            TRY.
                lo_fix->free( ).
              CATCH cx_root.
            ENDTRY.
          ENDIF.
          out->write( |DEDUP_ERR={{ lx_fix->get_text( ) }}| ).
      ENDTRY.
    ENDIF.

    TRY.
        DATA(lt_chk) = cl_fp_wb_form=>check( i_name = 'ZAFP_DANFE_RTC' ).
        IF lt_chk IS INITIAL.
          out->write( |CHK=EMPTY| ).
        ENDIF.
        LOOP AT lt_chk INTO DATA(ls_chk).
          MESSAGE ID ls_chk-msgid TYPE ls_chk-msgty NUMBER ls_chk-msgno
            WITH ls_chk-msgv1 ls_chk-msgv2 ls_chk-msgv3 ls_chk-msgv4
            INTO DATA(lv_chk_txt).
          out->write( |CHK {{ ls_chk-msgty }} {{ lv_chk_txt }}| ).
        ENDLOOP.
      CATCH cx_root INTO DATA(lx_chk).
        out->write( |CHK_ERR={{ lx_chk->get_text( ) }}| ).
    ENDTRY.

    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPI'
        obj_name                  = 'ZAFP_RTC_IF'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        object_not_in_working_area = 1
        execution_error            = 2
        cancelled                  = 3
        insert_into_corr_error     = 4
        OTHERS                     = 5.
    lv_asub = sy-subrc.
    out->write( |IF_ACT={{ lv_asub }} {{ sy-msgid }} {{ sy-msgno }}| ).
    CALL FUNCTION 'RS_WORKING_OBJECT_ACTIVATE'
      EXPORTING
        object                    = 'SFPF'
        obj_name                  = 'ZAFP_DANFE_RTC'
        activate_only_this_object = 'X'
        ui_decoupled              = 'X'
      EXCEPTIONS
        object_not_in_working_area = 1
        execution_error            = 2
        cancelled                  = 3
        insert_into_corr_error     = 4
        OTHERS                     = 5.
    lv_asub = sy-subrc.
    out->write( |FORM_ACT={{ lv_asub }} {{ sy-msgid }} {{ sy-msgno }}| ).

    TRY.
        DATA lv_fm TYPE funcname.
        CALL FUNCTION 'FP_FUNCTION_MODULE_NAME'
          EXPORTING
            i_name     = 'ZAFP_DANFE_RTC'
          IMPORTING
            e_funcname = lv_fm.
        out->write( |FM={{ lv_fm }}| ).
        DATA ls_outpar TYPE sfpoutputparams.
        ls_outpar-nodialog = abap_true.
        ls_outpar-getpdf = abap_true.
        CALL FUNCTION 'FP_JOB_OPEN'
          CHANGING
            ie_outputparams = ls_outpar
          EXCEPTIONS
            OTHERS = 1.
        IF sy-subrc <> 0.
          out->write( |JOB_OPEN_ERR={{ sy-subrc }}| ).
        ELSE.
          DATA ls_docpar TYPE sfpdocparams.
          ls_docpar-langu = lv_langu.
          DATA ls_doc TYPE zafp_s_rtc_doc.
          DATA ls_tot TYPE zafp_s_rtc_tot.
          DATA ls_itm TYPE zafp_s_rtc_itm.
          DATA lr_itm TYPE REF TO data.
          DATA lr_out TYPE REF TO data.
          FIELD-SYMBOLS <itm> TYPE STANDARD TABLE.
          CREATE DATA lr_itm TYPE ('ZAFP_TT_RTC_ITM').
          ASSIGN lr_itm->* TO <itm>.
          ls_doc-crt = '3'.
          ls_doc-tpimp = '1'.
          ls_doc-emit_nome = 'USINA MODELO RTC'.
          ls_doc-nnf = '559901'.
          ls_doc-serie = '001'.
{doc_fill}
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
          ls_itm-pibsmun = 0.
          ls_itm-vcbs = 9.
          ls_itm-vibsuf = 1.
          ls_itm-vibsmun = 0.
          ls_itm-vbc_is = 0.
          ls_itm-pis = 0.
          ls_itm-vis = 0.
          INSERT ls_itm INTO TABLE <itm>.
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
          ls_itm-pipi = 0.
          ls_itm-vipi = 0.
          ls_itm-vbc_ibscbs = 400.
          ls_itm-pcbs = 9 / 10.
          ls_itm-pibsuf = 1 / 10.
          ls_itm-pibsmun = 0.
          ls_itm-vcbs = 36 / 10.
          ls_itm-vibsuf = 4 / 10.
          ls_itm-vibsmun = 0.
          ls_itm-vbc_is = 0.
          ls_itm-pis = 0.
          ls_itm-vis = 0.
          INSERT ls_itm INTO TABLE <itm>.
          ls_tot-vicms_t = 228.
          ls_tot-vipi_t = 50.
          ls_tot-vcbs_t = 126 / 10.
          ls_tot-vibsuf_t = 14 / 10.
          ls_tot-vibsmun_t = 0.
          ls_tot-vis_t = 0.
{tot_fill}
          CREATE DATA lr_out TYPE fpformoutput.
          DATA ls_pdf TYPE fpformoutput.
          DATA lv_render_rc TYPE sy-subrc.
          DATA lt_parm TYPE abap_func_parmbind_tab.
          DATA ls_parm TYPE abap_func_parmbind.
          DATA lt_exc TYPE abap_func_excpbind_tab.
          DATA ls_exc TYPE abap_func_excpbind.
          ls_parm-name = '/1BCDWB/DOCPARAMS'.
          ls_parm-kind = abap_func_exporting.
          GET REFERENCE OF ls_docpar INTO ls_parm-value.
          INSERT ls_parm INTO TABLE lt_parm.
          CLEAR ls_parm.
          ls_parm-name = 'IS_DOC'.
          ls_parm-kind = abap_func_exporting.
          GET REFERENCE OF ls_doc INTO ls_parm-value.
          INSERT ls_parm INTO TABLE lt_parm.
          CLEAR ls_parm.
          ls_parm-name = 'IS_TOT'.
          ls_parm-kind = abap_func_exporting.
          GET REFERENCE OF ls_tot INTO ls_parm-value.
          INSERT ls_parm INTO TABLE lt_parm.
          CLEAR ls_parm.
          ls_parm-name = 'IT_ITEM'.
          ls_parm-kind = abap_func_exporting.
          ls_parm-value = lr_itm.
          INSERT ls_parm INTO TABLE lt_parm.
          CLEAR ls_parm.
          ls_parm-name = '/1BCDWB/FORMOUTPUT'.
          ls_parm-kind = abap_func_importing.
          ls_parm-value = lr_out.
          INSERT ls_parm INTO TABLE lt_parm.
          ls_exc-name = 'INTERNAL_ERROR'.
          ls_exc-value = 1.
          INSERT ls_exc INTO TABLE lt_exc.
          ls_exc-name = 'SYSTEM_ERROR'.
          ls_exc-value = 2.
          INSERT ls_exc INTO TABLE lt_exc.
          ls_exc-name = 'USAGE_ERROR'.
          ls_exc-value = 3.
          INSERT ls_exc INTO TABLE lt_exc.
          ls_exc-name = 'OTHERS'.
          ls_exc-value = 4.
          INSERT ls_exc INTO TABLE lt_exc.
          TRY.
              CALL FUNCTION lv_fm
                PARAMETER-TABLE
                  lt_parm
                EXCEPTION-TABLE
                  lt_exc.
              lv_render_rc = sy-subrc.
              ASSIGN lr_out->* TO FIELD-SYMBOL(<pdfout>).
              ls_pdf = <pdfout>.
            CATCH cx_root INTO DATA(lx_render).
              lv_render_rc = 9.
              out->write( |RENDER_EX={{ lx_render->get_text( ) }}| ).
          ENDTRY.
          CALL FUNCTION 'FP_JOB_CLOSE'
            EXCEPTIONS
              OTHERS = 1.
          out->write( |JOB_CLOSE={{ sy-subrc }}| ).
          IF lv_render_rc <> 0.
            out->write( |RENDER_ERR={{ lv_render_rc }}| ).
          ELSEIF xstrlen( ls_pdf-pdf ) = 0.
            out->write( |PDF_LEN=0| ).
          ELSE.
            DATA lv_pdf_hash TYPE string.
            cl_abap_message_digest=>calculate_hash_for_raw(
              EXPORTING
                if_algorithm  = 'SHA256'
                if_data       = ls_pdf-pdf
              IMPORTING
                ef_hashstring = lv_pdf_hash ).
            out->write( |PDF_LEN={{ xstrlen( ls_pdf-pdf ) }}| ).
            out->write( |PDF_PAGES={{ ls_pdf-pages }}| ).
            out->write( |PDF_SHA256={{ lv_pdf_hash }}| ).
            DATA(lv_pdf_b64) = cl_http_utility=>encode_x_base64( unencoded = ls_pdf-pdf ).
            DATA lv_plen TYPE i.
            DATA lv_poff TYPE i VALUE 0.
            DATA lv_ptake TYPE i.
            DATA lv_pi TYPE i.
            DATA lv_ptotal TYPE i.
            lv_plen = strlen( lv_pdf_b64 ).
            lv_ptotal = lv_plen DIV 200.
            IF lv_plen MOD 200 > 0.
              lv_ptotal = lv_ptotal + 1.
            ENDIF.
            out->write( |PDF_B64_LEN={{ lv_plen }}| ).
            out->write( |PDF_BLOCK_COUNT={{ lv_ptotal }}| ).
            IF xstrlen( ls_pdf-pdf ) > 70000.
              out->write( |PDF_DUMP=SKIP| ).
            ELSE.
              WHILE lv_poff < lv_plen.
                lv_pi = lv_pi + 1.
                lv_ptake = lv_plen - lv_poff.
                IF lv_ptake > 200.
                  lv_ptake = 200.
                ENDIF.
                out->write( |PDF {{ lv_pi }}/{{ lv_ptotal }} {{ substring( val = lv_pdf_b64 off = lv_poff len = lv_ptake ) }}| ).
                lv_poff = lv_poff + lv_ptake.
              ENDWHILE.
            ENDIF.
          ENDIF.
        ENDIF.
      CATCH cx_root INTO DATA(lx_fm).
        out->write( |FM_ERR={{ lx_fm->get_text( ) }}| ).
    ENDTRY.

    TRY.
        DATA(lo_orig) = cl_fp_wb_form=>load(
          i_name = 'FP_TEST_00'
          i_mode = if_fp_wb_object=>c_mode_read
          i_dark = abap_true ).
        DATA(lv_ox) = CAST if_fp_form( lo_orig->get_object( ) )->get_layout( )->get_layout_data( ).
        lo_orig->free( ).
        DATA lv_oh TYPE string.
        cl_abap_message_digest=>calculate_hash_for_raw(
          EXPORTING
            if_algorithm  = 'SHA256'
            if_data       = lv_ox
          IMPORTING
            ef_hashstring = lv_oh ).
        IF lv_oh = 'EC51C16463EDEC8E0608FBC10DAF45C2A429715BA81652F5A400EA5FB30D3977'.
          out->write( |ORIG_UNCHANGED=OK| ).
        ELSE.
          out->write( |ORIG_HASH={{ lv_oh }}| ).
        ENDIF.
      CATCH cx_root INTO DATA(lx_orig).
        out->write( |ORIG_ERR={{ lx_orig->get_text( ) }}| ).
    ENDTRY.
    out->write( |RTC_END| ).
  ENDMETHOD.
ENDCLASS.
"""

# The template doubles braces so str.format is not used. f-string already applied.
# ABAP needs single braces in string templates. The source above used doubled
# braces inside the f-string, which become single braces. Good.

out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(tempfile.gettempdir()) / "zcl_afp_rtc_run.abap"
out.write_text(src, encoding="utf-8")
bad = [i + 1 for i, line in enumerate(src.splitlines()) if len(line) > 255]
print(f"lines={src.count(chr(10))+1} chars={len(src)} long={bad[:8]} chunks={len(chunks)} xdp={xdp_path} out={out}")
