*----------------------------------------------------------------------*
* Programa.....: ZMMR_CHG_PKG                                          *
* Titulo.......: Troca de pacote de objeto                             *
* Transacao....:                                                       *
* Autor........: FLIMA                                                 *
* Data.........: 21/12/2026                                            *
* Descricao....: Reassign de pacote dos objetos de uma request         *
* Projeto......: Implementacao S4 Hana                                 *
*----------------------------------------------------------------------*
*                     Historico das modificacoes                       *
*----------------------------------------------------------------------*
* Data       Autor             Descricao                               *
* 21/12/26   FLIMA             Criacao do report local de teste        *
* 21/12/26   AMATTOS           Processamento por request               *
*----------------------------------------------------------------------*
REPORT zmmr_chg_pkg.

TYPES: BEGIN OF ty_obj,
         object   TYPE tadir-object,
         obj_name TYPE tadir-obj_name,
         orig     TYPE tadir-devclass,
         dest     TYPE tadir-devclass,
       END OF ty_obj.

PARAMETERS:
  p_req  TYPE trkorr DEFAULT 'DS4K900316',
  p_task TYPE trkorr,
  p_test AS CHECKBOX DEFAULT ' '.

DATA:
  tl_obj      TYPE TABLE OF ty_obj,
  sl_obj      TYPE ty_obj,
  vl_task     TYPE trkorr,
  vl_ok       TYPE i,
  vl_ja       TYPE i,
  vl_pend     TYPE i,
  vl_erro     TYPE i,
  vl_devclass TYPE tadir-devclass,
  vl_delflag  TYPE tadir-delflag,
  vl_author   TYPE tadir-author,
  vl_trflag   TYPE trpari-s_checked,
  vl_locktsk  TYPE e070-trkorr,
  vl_order    TYPE e070-trkorr,
  vl_korr     TYPE e070-trkorr,
  vl_status   TYPE trpari-s_checked,
  vl_subrc    TYPE sy-subrc,
  tl_e071     TYPE TABLE OF e071,
  tl_tadir    TYPE trtad_keys,
  sl_tadir    TYPE trtad_key,
  tl_error    TYPE trtad_xdevc_errors,
  tl_new      TYPE trtad_tads,
  tl_korr     TYPE trtad_e071.

START-OF-SELECTION.

  WRITE: / 'Usuario', sy-uname.
  WRITE: / 'Modo', COND string( WHEN p_test = abap_true THEN 'TESTE' ELSE 'ATUALIZACAO' ).
  WRITE: / 'Request', p_req.

  PERFORM fill_objects.
  IF tl_obj IS INITIAL.
    WRITE: / 'ERRO request sem lista de objetos'.
    RETURN.
  ENDIF.

  WRITE: / 'Objetos na lista', lines( tl_obj ).

  PERFORM resolve_task.
  IF p_test IS INITIAL AND vl_task IS INITIAL.
    WRITE: / 'ERRO task obrigatoria para atualizacao'.
    RETURN.
  ENDIF.
  WRITE: / 'Task', vl_task.

  LOOP AT tl_obj INTO sl_obj.
    PERFORM process_object.
  ENDLOOP.

  WRITE: / 'Resumo OK', vl_ok, 'JA', vl_ja, 'PENDENTE', vl_pend, 'ERRO', vl_erro.

FORM fill_objects.
  CASE p_req.
    WHEN 'DS4K900557'.
      PERFORM add USING 'IWPR' 'ZFDP_QM_DEFECT' 'Z001' 'ZPKG_T3_QM'.
      PERFORM add USING 'SICF' 'DS410000000001200O2TMQPDL0AXGC2ZZH2Y8XW1' 'Z001' 'ZPKG_T3_QM'.
    WHEN 'DS4K900271'.
      PERFORM add USING 'SMIM' '002248379B461FE1B2FD4F8595EBD01A' 'Z001' 'ZPKG_T1_CO_PRICE_PLAN'.
      PERFORM add USING 'UIAC' 'ZCO_TC_PRECPLAN' 'Z001' 'ZPKG_T1_CO_PRICE_PLAN'.
      PERFORM add USING 'UIAD' '002248379B461FE1B7DF68E53D00D031' 'Z001' 'ZPKG_T1_CO_PRICE_PLAN'.
      PERFORM add USING 'WAPA' 'ZCO_PRECPLAN' 'Z001' 'ZPKG_T1_CO_PRICE_PLAN'.
    WHEN 'DS4K900316'.
      PERFORM add USING 'APIS' 'ZI_SD_DECLCOMPL_HDR DDLS' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'APIS' 'ZI_SD_DECLCOMPL_ITM DDLS' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'DDLS' 'ZI_SD_DECLCOMPL_HDR' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'DDLS' 'ZI_SD_DECLCOMPL_ITM' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'IWMO' 'ZAPI_SD_DECLCOMPL 0001' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'IWOM' 'ZAPI_SD_DECLCOMPL_0001_BE' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'IWSG' 'ZAPI_SD_DECLCOMPL_0001' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'IWSV' 'ZAPI_SD_DECLCOMPL 0001' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'IWVB' 'ZAPI_SD_DECLCOMPL_VAN 0001' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'OA2S' 'ZAPI_SD_DECLCOMPL_0001' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'SFPF' 'ZSD_AF_DECLCOMPL' 'Z001' 'ZPKG_T3_SD'.
      PERFORM add USING 'SICF' 'DS410000000001100O2TIH53H346GJA28VLHT2RQ' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'SRVB' 'ZAPI_SD_DECLCOMPL' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'SRVD' 'ZAPI_SD_DECLCOMPL' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'STOB' 'ZI_SD_DECLCOMPL_HDR' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'STOB' 'ZI_SD_DECLCOMPL_ITM' 'Z001' 'ZPKG_T1_SD'.
      PERFORM add USING 'SUSH' '6703712B6CB29F2EDC75DCDC984952HT' 'Z001' 'ZPKG_T1_SD'.
    WHEN 'DS4K900276'.
      PERFORM add USING 'APIS' 'ZI_MM_FORMCOT_HDR DDLS' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'APIS' 'ZI_MM_FORMCOT_ITM DDLS' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'BDEF' 'ZC_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'CLAS' 'ZBP_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'CLAS' 'ZCL_MM_FORMCOT_QHDR' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'CLAS' 'ZCL_MM_FORMCOT_QITM' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'CLAS' 'ZCL_MM_UPDTCOT_Q' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'DDLS' 'ZA_MM_UPDTCOT_REQ' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'DDLS' 'ZA_MM_UPDTCOT_RSP' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'DDLS' 'ZC_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'DDLS' 'ZI_MM_FORMCOT_HDR' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'DDLS' 'ZI_MM_FORMCOT_ITM' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'G4BA' 'ZAPI_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'IWMO' 'ZAPI_MM_FORMCOT 0001' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'IWOM' 'ZAPI_MM_FORMCOT_0001_BE' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'IWSG' 'ZAPI_MM_FORMCOT_0001' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'IWSV' 'ZAPI_MM_FORMCOT 0001' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'IWVB' 'ZAPI_MM_FORMCOT_VAN 0001' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'OA2S' 'ZAPI_MM_FORMCOT_0001' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SFPF' 'ZMM_AF_FORMCOT' 'Z001' 'ZPKG_T3_MM_RFQ'.
      PERFORM add USING 'SICF' 'ZMM_UPDTCOT 4SYHDG1LJB52DAKB11MPN5S07' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SICF' 'ZMM_UPDTCOT 907RM5PM0WS1BRG2HAYGJYC1N' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SMIM' '002248379B461FE1B398439E0944501D' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SRVB' 'ZAPI_MM_FORMCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SRVB' 'ZAPI_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SRVD' 'ZAPI_MM_FORMCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SRVD' 'ZAPI_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'STOB' 'ZA_MM_UPDTCOT_REQ' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'STOB' 'ZA_MM_UPDTCOT_RSP' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'STOB' 'ZC_MM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'STOB' 'ZI_MM_FORMCOT_HDR' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'STOB' 'ZI_MM_FORMCOT_ITM' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SUSH' '9CFB32830FDB528BE1BCDD5485C69AHT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'SUSH' 'C610A329244015F677B418F5F25F2BHT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'TABL' 'ZSMM_FORMCOT_HDR' 'Z001' 'ZPKG_T3_MM_RFQ'.
      PERFORM add USING 'TABL' 'ZSMM_FORMCOT_POS' 'Z001' 'ZPKG_T3_MM_RFQ'.
      PERFORM add USING 'UIAC' 'ZMM_TC_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'UIAD' '002248379B461FE1B7DFF12B5FB75031' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'WAPA' 'ZMM_UPDTCOT' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'WDCC' 'Z1BDD67DAAE355DB4FE2E7599484584E07' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'WDCC' 'Z50BB3C0545B21D19BB45DA8A86D1AE907' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'WDCC' 'ZACB8C5C8A9521E64316789382C5700E07' 'Z001' 'ZPKG_T1_MM'.
      PERFORM add USING 'WDCC' 'ZCCF2C365F62DCD51EBE24A88F7CEF8B07' 'Z001' 'ZPKG_T1_MM'.
    WHEN 'DS4K900334'.
      PERFORM add USING 'BDEF' 'ZA_PP_UPDTPIN_ENTRY' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'BDEF' 'ZA_PP_UPDTPIN_REQ' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'BDEF' 'ZA_PP_UPDTPIN_RSP' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'BDEF' 'ZA_PP_UPDTPIN_SAVE' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'BDEF' 'ZA_PP_UPDTPIN_XLSX' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'BDEF' 'ZC_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'CLAS' 'ZBP_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'CLAS' 'ZBP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'CLAS' 'ZCL_PP_UPDTPIN_QRY' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'CLAS' 'ZCL_UPDTPIN_QRY' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_DATE' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_ENTRY' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_ITM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_MSG' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_PINC' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_PINM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_PINV' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_REQ' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_REQI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_RSP' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_RSPI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_SAVE' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_SAVEI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_WUC' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_WUM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_WUV' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_XLSI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZA_PP_UPDTPIN_XLSX' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'DDLS' 'ZC_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'G4BA' 'ZAPI_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SICF' 'ZPPUPDTPIN 4SYHDG1LJB52DAKB11MPN5S07' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SICF' 'ZPPUPDTPIN 907RM5PM0WS1BRG2HAYGJYC1N' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SMIM' '002248379B461FE1B5F820F28B18D030' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SRVB' 'ZAPI_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SRVD' 'ZAPI_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_DATE' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_ENTRY' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_ITM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_MSG' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_PINC' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_PINM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_PINV' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_REQ' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_REQI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_RSP' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_RSPI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_SAVE' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_SAVEI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_WUC' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_WUM' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_WUV' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_XLSI' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZA_PP_UPDTPIN_XLSX' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'STOB' 'ZC_PP_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'SUSH' '38958C8EFD11641BC4C78D8AFF445DHT' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'UIAC' 'ZPP_TC_UPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'UIAD' '002248379B461FE1B6ACFD2977D41030' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'WAPA' 'ZPPUPDTPIN' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'WDCC' 'Z93173659B04BBE7291DFEB1F4E26B5107' 'Z001' 'ZPKG_T1_PP'.
      PERFORM add USING 'WDCC' 'ZC81F6FE5270FC3E13A9F2FD2F02934107' 'Z001' 'ZPKG_T1_PP'.
    WHEN OTHERS.
  ENDCASE.
ENDFORM.

FORM add USING p_object TYPE tadir-object
               p_name   TYPE tadir-obj_name
               p_orig   TYPE tadir-devclass
               p_dest   TYPE tadir-devclass.
  CLEAR sl_obj.
  sl_obj-object   = p_object.
  sl_obj-obj_name = p_name.
  sl_obj-orig     = p_orig.
  sl_obj-dest     = p_dest.
  APPEND sl_obj TO tl_obj.
ENDFORM.

FORM resolve_task.
  vl_task = p_task.
  IF vl_task IS NOT INITIAL.
    RETURN.
  ENDIF.

  SELECT SINGLE trkorr
    FROM e070
    WHERE strkorr  = @p_req
      AND as4user  = @sy-uname
      AND trstatus = 'D'
    INTO @vl_task.

  IF vl_task IS NOT INITIAL OR p_test = abap_true.
    RETURN.
  ENDIF.

  CALL FUNCTION 'TRINT_INSERT_NEW_COMM'
    EXPORTING
      wi_kurztext   = 'Migracao de pacote'
      wi_trfunction = 'S'
      wi_strkorr    = p_req
      wi_client     = sy-mandt
    IMPORTING
      we_trkorr     = vl_task
    EXCEPTIONS
      no_systemname     = 1
      no_systemtype     = 2
      no_authorization  = 3
      db_access_error   = 4
      file_access_error = 5
      enqueue_error     = 6
      number_range_full = 7
      invalid_input     = 8
      OTHERS            = 9.

  IF sy-subrc <> 0.
    WRITE: / 'ERRO ao criar task', sy-subrc, sy-msgid, sy-msgty, sy-msgno,
             sy-msgv1, sy-msgv2, sy-msgv3, sy-msgv4.
    CLEAR vl_task.
  ELSE.
    WRITE: / 'Task criada', vl_task.
  ENDIF.
ENDFORM.

FORM process_object.
  DATA lv_result TYPE c LENGTH 10.

  WRITE: / '---', sl_obj-object, sl_obj-obj_name, sl_obj-orig, '->', sl_obj-dest.

  SELECT SINGLE devclass, delflag, author
    FROM tadir
    WHERE pgmid    = 'R3TR'
      AND object   = @sl_obj-object
      AND obj_name = @sl_obj-obj_name
    INTO (@vl_devclass, @vl_delflag, @vl_author).

  IF sy-subrc <> 0.
    WRITE: / 'ERRO objeto nao encontrado na TADIR'.
    vl_erro = vl_erro + 1.
    RETURN.
  ENDIF.

  IF vl_delflag = 'X'.
    WRITE: / 'PENDENTE objeto marcado como eliminado'.
    vl_pend = vl_pend + 1.
    RETURN.
  ENDIF.

  WRITE: / 'TADIR atual', vl_devclass, 'Autor', vl_author.

  IF vl_devclass = sl_obj-dest.
    WRITE: / 'JA no pacote destino'.
    vl_ja = vl_ja + 1.
    RETURN.
  ENDIF.

  IF vl_devclass <> sl_obj-orig.
    WRITE: / 'ERRO pacote atual diferente da origem'.
    vl_erro = vl_erro + 1.
    RETURN.
  ENDIF.

  CLEAR: vl_trflag, vl_locktsk, vl_order, tl_e071.
  CALL FUNCTION 'TR_CHECK_CHANGE_OF_DEVCLASS'
    EXPORTING
      iv_pgmid              = 'R3TR'
      iv_object             = sl_obj-object
      iv_obj_name           = sl_obj-obj_name
      iv_new_devclass       = sl_obj-dest
    IMPORTING
      ev_object_transport   = vl_trflag
      ev_edit_task          = vl_locktsk
      ev_foreign_lock_order = vl_order
    TABLES
      tt_e071               = tl_e071
    EXCEPTIONS
      no_systemname                  = 1
      no_systemtype                  = 2
      wrong_syntax                   = 3
      devclass_not_existing          = 4
      change_only_in_original_system = 5
      devclass_not_allowed           = 6
      wrong_transport_layer          = 7
      object_exported                = 8
      object_locked                  = 9
      target_devc_does_not_fit       = 10
      OTHERS                         = 11.

  vl_subrc = sy-subrc.
  IF vl_subrc <> 0.
    WRITE: / 'PENDENTE CHECK', vl_subrc, sy-msgid, sy-msgty, sy-msgno,
             sy-msgv1, sy-msgv2, sy-msgv3, sy-msgv4, 'Lock', vl_order.
    vl_pend = vl_pend + 1.
    RETURN.
  ENDIF.

  WRITE: / 'CHECK ok. Transporte', vl_trflag, 'Task atual', vl_locktsk, 'Lock', vl_order.

  IF p_test = abap_true.
    WRITE: / 'TESTE ok'.
    vl_ok = vl_ok + 1.
    RETURN.
  ENDIF.

  CLEAR: tl_tadir, sl_tadir, tl_error, tl_new, tl_korr, vl_korr, vl_status.
  sl_tadir-pgmid    = 'R3TR'.
  sl_tadir-object   = sl_obj-object.
  sl_tadir-obj_name = sl_obj-obj_name.
  APPEND sl_tadir TO tl_tadir.

  CALL FUNCTION 'TR_CHANGE_OBJS_DEVC'
    EXPORTING
      it_tadir         = tl_tadir
      iv_target_devc   = sl_obj-dest
      iv_complete_only = 'X'
      iv_task          = vl_task
    IMPORTING
      et_error         = tl_error
      ev_error_status  = vl_status
      et_tadir_new     = tl_new
      et_korr_entries  = tl_korr
      ev_korrnum       = vl_korr
    EXCEPTIONS
      object_indep_error = 1
      object_dep_error   = 2
      user_cancel        = 3
      OTHERS             = 4.

  IF sy-subrc <> 0.
    WRITE: / 'PENDENTE TROCA', sy-subrc, sy-msgid, sy-msgty, sy-msgno,
             sy-msgv1, sy-msgv2, sy-msgv3, sy-msgv4, 'Status', vl_status,
             'Qtd erros', lines( tl_error ).
    vl_pend = vl_pend + 1.
    RETURN.
  ENDIF.

  SELECT SINGLE devclass
    FROM tadir
    WHERE pgmid    = 'R3TR'
      AND object   = @sl_obj-object
      AND obj_name = @sl_obj-obj_name
    INTO @vl_devclass.

  IF vl_devclass = sl_obj-dest.
    WRITE: / 'OK', vl_devclass, 'Request', vl_korr.
    vl_ok = vl_ok + 1.
  ELSE.
    WRITE: / 'ERRO pacote nao atualizado', vl_devclass.
    vl_erro = vl_erro + 1.
  ENDIF.
ENDFORM.
