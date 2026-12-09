class ZMMCL_PURCHASE_ORDER_FORM definition
  public
  final
  create private .

public section.

  types:
    ty_amount TYPE p LENGTH 15 DECIMALS 4 .
  types:
    BEGIN OF ty_supplier_address,
        street       TYPE string,
        house_number TYPE string,
        district     TYPE string,
        postal_code  TYPE string,
        city         TYPE string,
        region       TYPE string,
        country      TYPE string,
      END OF ty_supplier_address .
  types:
    BEGIN OF ty_header,
        purchase_order         TYPE ebeln,
        purchasing_org         TYPE string,
        purchasing_group_text  TYPE string,
        purchasing_group_email TYPE string,
        plant_name             TYPE string,
        delivery_address       TYPE string,
        payment_terms          TYPE string,
        incoterms              TYPE string,
        incoterms_location     TYPE string,
        supplier_name          TYPE string,
        supplier_email         TYPE string,
        tax_number             TYPE string,
        supplier_code          TYPE elifn,
        currency               TYPE string,
        supplier_contact       TYPE everk,
        supplier_phone         TYPE telf0,
        supplier_address       TYPE string,
        purpose                TYPE string,
        requisition            TYPE banfn,
        quotation              TYPE anfnr,
        document_date          TYPE string,
      END OF ty_header .
  types:
    BEGIN OF ty_item,
        item          TYPE ebelp,
        material      TYPE matnr,
        description   TYPE string,
        specification TYPE string,
        quantity      TYPE string,
        unit          TYPE meins,
        price         TYPE string,
        amount        TYPE string,
        delivery_date TYPE string,
      END OF ty_item .
  types:
    ty_items TYPE STANDARD TABLE OF ty_item WITH EMPTY KEY .
  types:
    BEGIN OF ty_total_line,
        label       TYPE string,
        base_amount TYPE string,
        rate        TYPE string,
        amount      TYPE string,
      END OF ty_total_line .
  types:
    BEGIN OF ty_totals,
        icms        TYPE ty_total_line,
        ipi         TYPE ty_total_line,
        pis         TYPE ty_total_line,
        cofins      TYPE ty_total_line,
        freight     TYPE ty_total_line,
        other_costs TYPE ty_total_line,
        items_total TYPE string,
        grand_total TYPE string,
      END OF ty_totals .
  types:
    BEGIN OF ty_texts,
        text_01 TYPE string,
        text_02 TYPE string,
        text_03 TYPE string,
        text_04 TYPE string,
        text_05 TYPE string,
        text_06 TYPE string,
      END OF ty_texts .
  types:
    BEGIN OF ty_signature,
        requested_by    TYPE string,
        approved_by     TYPE string,
        approval_date   TYPE string,
        acceptance_date TYPE string,
      END OF ty_signature .
  types:
    BEGIN OF ty_source_header,
        purchase_order         TYPE ebeln,
        purchasing_org         TYPE ekorg,
        purchasing_org_text    TYPE string,
        purchasing_group_text  TYPE string,
        purchasing_group_email TYPE string,
        plant_name             TYPE string,
        delivery_address       TYPE string,
        payment_terms          TYPE dzterm,
        payment_terms_text     TYPE string,
        incoterms              TYPE inco1,
        incoterms_text         TYPE string,
        incoterms_location     TYPE string,
        supplier_name          TYPE string,
        supplier_email         TYPE string,
        tax_number             TYPE string,
        supplier_code          TYPE elifn,
        currency               TYPE waers,
        supplier_contact       TYPE everk,
        supplier_phone         TYPE telf0,
        address_number         TYPE ad_addrnum,
        purpose                TYPE string,
        purchase_order_date    TYPE d,
      END OF ty_source_header .
  types:
    BEGIN OF ty_source_item,
        item              TYPE ebelp,
        material          TYPE matnr,
        short_text        TYPE string,
        long_text         TYPE string,
        quantity          TYPE ty_amount,
        quantity_decimals TYPE i,
        unit              TYPE meins,
        price             TYPE ty_amount,
        amount            TYPE ty_amount,
        delivery_date     TYPE d,
        plant             TYPE werks_d,
        deleted           TYPE abap_bool,
        requisition       TYPE banfn,
        quotation         TYPE anfnr,
      END OF ty_source_item .
  types:
    ty_source_items TYPE STANDARD TABLE OF ty_source_item WITH EMPTY KEY .
  types:
    BEGIN OF ty_condition,
        item           TYPE ebelp,
        condition_code TYPE kscha,
        base_amount    TYPE ty_amount,
        rate           TYPE ty_amount,
        amount         TYPE ty_amount,
      END OF ty_condition .
  types:
    ty_conditions TYPE STANDARD TABLE OF ty_condition WITH EMPTY KEY .
  types:
    ty_code_range TYPE RANGE OF kscha .
  types:
    BEGIN OF ty_tax_codes,
        icms           TYPE ty_code_range,
        ipi            TYPE ty_code_range,
        pis            TYPE ty_code_range,
        cofins         TYPE ty_code_range,
        freight_rate   TYPE ty_code_range,
        freight_amount TYPE ty_code_range,
      END OF ty_tax_codes .
  types:
    ty_excluded_codes TYPE STANDARD TABLE OF kscha WITH EMPTY KEY .

  class-methods BUILD
    importing
      !IS_SOURCE type TY_SOURCE_HEADER
      !IT_ITEMS type TY_SOURCE_ITEMS
      !IT_CONDITIONS type TY_CONDITIONS
      !IS_TAX_CODES type TY_TAX_CODES
      !IT_EXCLUDED type TY_EXCLUDED_CODES
    changing
      !CS_HEADER type TY_HEADER
      !CT_ITEMS type TY_ITEMS
      !CS_TOTALS type TY_TOTALS
      !CS_TEXTS type TY_TEXTS
      !CS_SIGNATURE type TY_SIGNATURE .
  PRIVATE SECTION.
    TYPES:
      ty_item_keys TYPE SORTED TABLE OF ebelp WITH UNIQUE KEY table_line,
      ty_code_keys TYPE SORTED TABLE OF kscha WITH UNIQUE KEY table_line.

    TYPES:
      BEGIN OF ty_sum,
        base_amount  TYPE ty_amount,
        rate         TYPE ty_amount,
        amount       TYPE ty_amount,
        found        TYPE abap_bool,
        uniform_rate TYPE abap_bool,
      END OF ty_sum.

    CONSTANTS c_language TYPE spras VALUE 'P'.
    CONSTANTS c_day_limit TYPE n LENGTH 2 VALUE '00'.
    CONSTANTS c_text_id TYPE tdid VALUE 'ST'.
    CONSTANTS c_text_object TYPE tdobject VALUE 'TEXT'.
    CONSTANTS c_document_text_id TYPE tdid VALUE 'F01'.
    CONSTANTS c_header_text_object TYPE tdobject VALUE 'EKKO'.
    CONSTANTS c_item_text_object TYPE tdobject VALUE 'EKPO'.
    CONSTANTS c_blank_date TYPE string VALUE '____/____/____'.
    CONSTANTS c_text_01 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_01'.
    CONSTANTS c_text_02 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_02'.
    CONSTANTS c_text_03 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_03'.
    CONSTANTS c_text_04 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_04'.
    CONSTANTS c_text_05 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_05'.
    CONSTANTS c_text_06 TYPE tdobname VALUE 'ZAFIMM_PED_TXT_06'.

    CLASS-METHODS build_header
      IMPORTING is_source TYPE ty_source_header
      CHANGING  cs_header TYPE ty_header.

    CLASS-METHODS build_supplier
      IMPORTING is_source TYPE ty_source_header
      CHANGING  cs_header TYPE ty_header.

    CLASS-METHODS read_supplier_address
      IMPORTING iv_address_number TYPE ad_addrnum
      RETURNING VALUE(rs_address) TYPE ty_supplier_address.

    CLASS-METHODS read_supplier_email
      IMPORTING iv_address_number TYPE ad_addrnum
      RETURNING VALUE(rv_email)   TYPE string.

    CLASS-METHODS read_email_valid
      IMPORTING
        iv_address_number TYPE ad_addrnum
        iv_valid_on       TYPE d
      EXPORTING
        ev_email TYPE string
        ev_read  TYPE abap_bool.

    CLASS-METHODS read_payment_terms_text
      IMPORTING iv_payment_terms TYPE dzterm
      EXPORTING
        ev_text TYPE string
        ev_read TYPE abap_bool.

    CLASS-METHODS read_unit_decimals
      IMPORTING iv_unit TYPE meins
      EXPORTING
        ev_decimals TYPE i
        ev_read     TYPE abap_bool.

    CLASS-METHODS read_plant
      IMPORTING iv_plant TYPE werks_d
      CHANGING  cs_header TYPE ty_header.

    CLASS-METHODS format_address
      IMPORTING is_address TYPE ty_supplier_address
      RETURNING VALUE(rv_text) TYPE string.

    CLASS-METHODS join_code_text
      IMPORTING
        iv_code        TYPE string
        iv_text        TYPE string
      RETURNING
        VALUE(rv_text) TYPE string.

    CLASS-METHODS build_terms
      IMPORTING is_source TYPE ty_source_header
      CHANGING  cs_header TYPE ty_header.

    CLASS-METHODS build_items
      IMPORTING
        iv_purchase_order TYPE ebeln
        it_items          TYPE ty_source_items
      CHANGING
        cs_header TYPE ty_header
        ct_items  TYPE ty_items
        cv_plant  TYPE werks_d.

    CLASS-METHODS build_totals
      IMPORTING
        it_items      TYPE ty_source_items
        it_conditions TYPE ty_conditions
        is_tax_codes  TYPE ty_tax_codes
        it_excluded   TYPE ty_excluded_codes
      CHANGING cs_totals TYPE ty_totals.

    CLASS-METHODS read_texts
      CHANGING cs_texts TYPE ty_texts.

    CLASS-METHODS read_standard_text
      IMPORTING
        iv_name        TYPE tdobname
        iv_language    TYPE spras DEFAULT 'P'
        iv_id          TYPE tdid DEFAULT c_text_id
        iv_object      TYPE tdobject DEFAULT c_text_object
      RETURNING
        VALUE(rv_text) TYPE string.

    CLASS-METHODS build_signature
      IMPORTING iv_requested_by TYPE string
      CHANGING  cs_signature    TYPE ty_signature.

    CLASS-METHODS format_cnpj
      IMPORTING iv_tax_number  TYPE string
      RETURNING VALUE(rv_cnpj) TYPE string.

    CLASS-METHODS format_date
      IMPORTING iv_date        TYPE d
      RETURNING VALUE(rv_date) TYPE string.

    CLASS-METHODS format_amount
      IMPORTING
        iv_amount        TYPE ty_amount
        iv_decimals      TYPE i
      RETURNING
        VALUE(rv_amount) TYPE string.

    CLASS-METHODS sum_condition
      IMPORTING
        it_conditions TYPE ty_conditions
        it_codes      TYPE ty_code_range
        it_printed    TYPE ty_item_keys
        it_item_codes TYPE ty_code_keys
      RETURNING
        VALUE(rs_sum) TYPE ty_sum.

    CLASS-METHODS is_printed_condition
      IMPORTING
        iv_item       TYPE ebelp
        iv_code       TYPE kscha
        it_printed    TYPE ty_item_keys
        it_item_codes TYPE ty_code_keys
      RETURNING
        VALUE(rv_printed) TYPE abap_bool.

    CLASS-METHODS fill_total_line
      IMPORTING
        iv_label     TYPE string
        is_sum       TYPE ty_sum
        iv_show_rate TYPE abap_bool
        iv_rate      TYPE ty_amount OPTIONAL
        iv_has_rate  TYPE abap_bool DEFAULT abap_true
        iv_zero_rate TYPE abap_bool DEFAULT abap_false
      RETURNING
        VALUE(rs_line) TYPE ty_total_line.

    TYPES:
      BEGIN OF ty_document_item,
        item   TYPE ebelp,
        price  TYPE ty_amount,
        amount TYPE ty_amount,
      END OF ty_document_item.
    TYPES ty_document_items TYPE STANDARD TABLE OF ty_document_item WITH EMPTY KEY.

    TYPES:
      BEGIN OF ty_schedule_line,
        item          TYPE ebelp,
        delivery_date TYPE d,
      END OF ty_schedule_line.
    TYPES ty_schedule_lines TYPE STANDARD TABLE OF ty_schedule_line WITH EMPTY KEY.

    TYPES:
      BEGIN OF ty_document_header,
        incoterms           TYPE inco1,
        incoterms_location  TYPE string,
        purchase_order_date TYPE d,
      END OF ty_document_header.

    TYPES:
      BEGIN OF ty_pricing_element,
        item           TYPE ebelp,
        condition_code TYPE kscha,
        base_amount    TYPE ty_amount,
        rate           TYPE ty_amount,
        amount         TYPE ty_amount,
        inactive       TYPE abap_bool,
      END OF ty_pricing_element.
    TYPES ty_pricing_elements TYPE STANDARD TABLE OF ty_pricing_element WITH EMPTY KEY.

    CLASS-METHODS apply_stored_document
      IMPORTING
        is_tax_codes  TYPE ty_tax_codes
      CHANGING
        cs_source     TYPE ty_source_header
        ct_items      TYPE ty_source_items
        ct_conditions TYPE ty_conditions.

    CLASS-METHODS apply_document_values
      IMPORTING
        iv_items_read       TYPE abap_bool
        it_document_items   TYPE ty_document_items
        iv_schedule_read    TYPE abap_bool
        it_schedule         TYPE ty_schedule_lines
        iv_header_read      TYPE abap_bool
        is_document_header  TYPE ty_document_header
        iv_pricing_read     TYPE abap_bool
        it_pricing          TYPE ty_pricing_elements
        is_tax_codes        TYPE ty_tax_codes
      CHANGING
        cs_source     TYPE ty_source_header
        ct_items      TYPE ty_source_items
        ct_conditions TYPE ty_conditions.

    CLASS-METHODS read_document_items
      IMPORTING
        iv_purchase_order TYPE ebeln
      EXPORTING
        et_items TYPE ty_document_items
        ev_read  TYPE abap_bool.

    CLASS-METHODS read_schedule_lines
      IMPORTING
        iv_purchase_order TYPE ebeln
      EXPORTING
        et_lines TYPE ty_schedule_lines
        ev_read  TYPE abap_bool.

    CLASS-METHODS read_order_header
      IMPORTING
        iv_purchase_order TYPE ebeln
      EXPORTING
        es_header TYPE ty_document_header
        ev_read   TYPE abap_bool.

    CLASS-METHODS read_pricing_elements
      IMPORTING
        iv_purchase_order TYPE ebeln
      EXPORTING
        et_pricing TYPE ty_pricing_elements
        ev_read    TYPE abap_bool.
ENDCLASS.



CLASS ZMMCL_PURCHASE_ORDER_FORM IMPLEMENTATION.


  METHOD BUILD.
    DATA lv_plant TYPE werks_d.
    DATA ls_source TYPE ty_source_header.
    DATA lt_items TYPE ty_source_items.
    DATA lt_conditions TYPE ty_conditions.

    ls_source = is_source.
    lt_items = it_items.
    lt_conditions = it_conditions.
    apply_stored_document(
      EXPORTING
        is_tax_codes = is_tax_codes
      CHANGING
        cs_source = ls_source
        ct_items = lt_items
        ct_conditions = lt_conditions ).

    CLEAR: cs_header, ct_items, cs_totals, cs_texts, cs_signature.
    build_items(
      EXPORTING
        iv_purchase_order = ls_source-purchase_order
        it_items = lt_items
      CHANGING
        cs_header = cs_header
        ct_items = ct_items
        cv_plant = lv_plant ).
    build_header(
      EXPORTING is_source = ls_source
      CHANGING  cs_header = cs_header ).
    read_plant(
      EXPORTING iv_plant = lv_plant
      CHANGING  cs_header = cs_header ).
    build_supplier(
      EXPORTING is_source = ls_source
      CHANGING  cs_header = cs_header ).
    build_terms(
      EXPORTING is_source = ls_source
      CHANGING  cs_header = cs_header ).
    build_totals(
      EXPORTING it_items = lt_items
                it_conditions = lt_conditions
                is_tax_codes = is_tax_codes
                it_excluded = it_excluded
      CHANGING  cs_totals = cs_totals ).
    read_texts( CHANGING cs_texts = cs_texts ).
    build_signature(
      EXPORTING iv_requested_by = cs_header-purchasing_group_text
      CHANGING  cs_signature = cs_signature ).
  ENDMETHOD.


  METHOD BUILD_HEADER.
    cs_header-purchase_order = is_source-purchase_order.
    cs_header-purchasing_org = join_code_text(
      iv_code = CONV string( is_source-purchasing_org )
      iv_text = is_source-purchasing_org_text ).
    cs_header-purchasing_group_text = is_source-purchasing_group_text.
    cs_header-purchasing_group_email = is_source-purchasing_group_email.
    cs_header-plant_name = is_source-plant_name.
    cs_header-delivery_address = is_source-delivery_address.
    cs_header-purpose = is_source-purpose.
    IF is_source-purchase_order IS NOT INITIAL.
      DATA(lv_purpose) = read_standard_text(
        iv_name = CONV tdobname( is_source-purchase_order )
        iv_id = c_document_text_id
        iv_object = c_header_text_object ).
      IF lv_purpose IS NOT INITIAL.
        cs_header-purpose = lv_purpose.
      ENDIF.
    ENDIF.
  ENDMETHOD.


  METHOD BUILD_ITEMS.
    DATA lt_source TYPE ty_source_items.
    DATA ls_source TYPE ty_source_item.
    DATA ls_item TYPE ty_item.
    DATA vl_header_date TYPE d.

    CLEAR: ct_items, cv_plant, cs_header-document_date, cs_header-requisition, cs_header-quotation.
    lt_source = it_items.
    SORT lt_source BY item.

    LOOP AT lt_source INTO ls_source WHERE deleted = abap_false.
      CLEAR ls_item.
      ls_item-item = ls_source-item.
      ls_item-material = ls_source-material.
      ls_item-description = ls_source-short_text.
      IF iv_purchase_order IS NOT INITIAL.
        ls_item-specification = read_standard_text(
          iv_name = CONV tdobname( |{ iv_purchase_order }{ ls_source-item }| )
          iv_id = c_document_text_id
          iv_object = c_item_text_object ).
      ENDIF.
      IF ls_item-specification IS INITIAL.
        ls_item-specification = ls_source-long_text.
      ENDIF.
      IF cv_plant IS INITIAL AND ls_source-plant IS NOT INITIAL.
        cv_plant = ls_source-plant.
      ENDIF.
      IF ls_source-unit IS NOT INITIAL.
        read_unit_decimals(
          EXPORTING iv_unit = ls_source-unit
          IMPORTING ev_decimals = DATA(lv_decimals)
                    ev_read = DATA(lv_unit_read) ).
        "Casas de exibicao da unidade. Unidade desconhecida mantem o que a rotina mandou.
        IF lv_unit_read = abap_true.
          ls_source-quantity_decimals = lv_decimals.
        ENDIF.
      ENDIF.
      ls_item-quantity = format_amount(
        iv_amount = ls_source-quantity
        iv_decimals = ls_source-quantity_decimals ).
      ls_item-unit = ls_source-unit.
      ls_item-price = format_amount( iv_amount = ls_source-price iv_decimals = 4 ).
      ls_item-amount = format_amount( iv_amount = ls_source-amount iv_decimals = 2 ).
      ls_item-delivery_date = format_date( ls_source-delivery_date ).
      APPEND ls_item TO ct_items.

      IF ls_source-delivery_date IS NOT INITIAL
         AND ( vl_header_date IS INITIAL OR ls_source-delivery_date < vl_header_date ).
        vl_header_date = ls_source-delivery_date.
      ENDIF.
      IF cs_header-requisition IS INITIAL AND ls_source-requisition IS NOT INITIAL.
        cs_header-requisition = ls_source-requisition.
      ENDIF.
      IF cs_header-quotation IS INITIAL AND ls_source-quotation IS NOT INITIAL.
        cs_header-quotation = ls_source-quotation.
      ENDIF.
    ENDLOOP.

    cs_header-document_date = format_date( vl_header_date ).
  ENDMETHOD.


  METHOD BUILD_SIGNATURE.
    cs_signature-requested_by = iv_requested_by.
    CLEAR cs_signature-approved_by.
    cs_signature-approval_date = c_blank_date.
    cs_signature-acceptance_date = c_blank_date.
  ENDMETHOD.


  METHOD BUILD_SUPPLIER.
    DATA lv_address TYPE ad_addrnum.

    cs_header-supplier_code = is_source-supplier_code.
    cs_header-supplier_contact = is_source-supplier_contact.
    cs_header-supplier_phone = is_source-supplier_phone.
    cs_header-supplier_name = is_source-supplier_name.
    cs_header-supplier_email = is_source-supplier_email.
    cs_header-tax_number = format_cnpj( is_source-tax_number ).
    lv_address = is_source-address_number.

    IF is_source-supplier_code IS NOT INITIAL.
      SELECT SINGLE suppliername, taxnumber1, phonenumber1, addressid
        FROM i_supplier
        WHERE supplier = @is_source-supplier_code
        INTO @DATA(ls_supplier).
      IF sy-subrc = 0.
        cs_header-supplier_name = ls_supplier-suppliername.
        cs_header-tax_number = format_cnpj( CONV string( ls_supplier-taxnumber1 ) ).
        IF ls_supplier-phonenumber1 IS NOT INITIAL.
          cs_header-supplier_phone = ls_supplier-phonenumber1.
        ENDIF.
        IF ls_supplier-addressid IS NOT INITIAL.
          lv_address = ls_supplier-addressid.
        ENDIF.
      ENDIF.
    ENDIF.

    cs_header-supplier_address = format_address( read_supplier_address( lv_address ) ).
    DATA lv_dated_email TYPE string.
    DATA lv_dated_read TYPE abap_bool.
    "E-mail padrao vigente na data do pedido. Leitura que falhou mantem o e-mail atual.
    IF is_source-purchase_order_date IS NOT INITIAL.
      read_email_valid(
        EXPORTING
          iv_address_number = lv_address
          iv_valid_on = is_source-purchase_order_date
        IMPORTING
          ev_email = lv_dated_email
          ev_read = lv_dated_read ).
      IF lv_dated_read = abap_true.
        cs_header-supplier_email = lv_dated_email.
      ENDIF.
    ENDIF.
    IF is_source-purchase_order_date IS INITIAL
    OR lv_dated_read = abap_false.
      DATA(lv_email) = read_supplier_email( lv_address ).
      IF lv_email IS NOT INITIAL.
        cs_header-supplier_email = lv_email.
      ENDIF.
    ENDIF.
  ENDMETHOD.


  METHOD READ_SUPPLIER_ADDRESS.
    "I_Address so libera a leitura privilegiada. O numero ja veio no pedido.
    IF iv_address_number IS INITIAL.
      RETURN.
    ENDIF.

    SELECT SINGLE streetname, housenumber, district, postalcode,
                  cityname, region, country
      FROM i_address
      WITH PRIVILEGED ACCESS
      WHERE addressid = @iv_address_number
      INTO @DATA(ls_address).
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.

    rs_address-street = ls_address-streetname.
    rs_address-house_number = ls_address-housenumber.
    rs_address-district = ls_address-district.
    rs_address-postal_code = ls_address-postalcode.
    rs_address-city = ls_address-cityname.
    rs_address-region = ls_address-region.
    rs_address-country = ls_address-country.
  ENDMETHOD.


  METHOD READ_SUPPLIER_EMAIL.
    "A view de e-mail so libera a leitura privilegiada.
    IF iv_address_number IS INITIAL.
      RETURN.
    ENDIF.
    SELECT SINGLE emailaddress
      FROM i_addrcurdefaultemailaddress
      WITH PRIVILEGED ACCESS
      WHERE addressid = @iv_address_number
        AND addresspersonid = ' '
      INTO @rv_email.
  ENDMETHOD.


  METHOD READ_PLANT.
    IF iv_plant IS INITIAL.
      RETURN.
    ENDIF.
    SELECT SINGLE plantname, addressid
      FROM i_plant
      WHERE plant = @iv_plant
      INTO @DATA(ls_plant).
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.
    cs_header-plant_name = ls_plant-plantname.
    DATA(lv_address) = format_address( read_supplier_address( ls_plant-addressid ) ).
    IF lv_address IS NOT INITIAL.
      cs_header-delivery_address = lv_address.
    ENDIF.
  ENDMETHOD.


  METHOD FORMAT_ADDRESS.
    DATA lt_parts TYPE string_table.
    DATA lv_part TYPE string.
    DATA lv_street TYPE string.

    IF is_address-street IS NOT INITIAL.
      lv_street = is_address-street.
      IF is_address-house_number IS NOT INITIAL.
        lv_street = |{ lv_street }, { is_address-house_number }|.
      ENDIF.
      APPEND lv_street TO lt_parts.
    ENDIF.
    IF is_address-district IS NOT INITIAL.
      APPEND is_address-district TO lt_parts.
    ENDIF.
    IF is_address-postal_code IS NOT INITIAL.
      APPEND is_address-postal_code TO lt_parts.
    ENDIF.
    IF is_address-city IS NOT INITIAL.
      APPEND is_address-city TO lt_parts.
    ENDIF.
    IF is_address-region IS NOT INITIAL.
      APPEND is_address-region TO lt_parts.
    ENDIF.
    IF is_address-country IS NOT INITIAL.
      APPEND is_address-country TO lt_parts.
    ENDIF.

    LOOP AT lt_parts INTO lv_part.
      IF rv_text IS INITIAL.
        rv_text = lv_part.
      ELSE.
        rv_text = |{ rv_text }, { lv_part }|.
      ENDIF.
    ENDLOOP.
  ENDMETHOD.


  METHOD BUILD_TERMS.
    DATA lv_incoterms_text TYPE string.
    DATA lv_currency_text TYPE string.

    lv_incoterms_text = is_source-incoterms_text.
    IF is_source-incoterms IS NOT INITIAL.
      SELECT SINGLE incotermsclassificationname
        FROM i_incotermsclassificationtext
        WHERE incotermsclassification = @is_source-incoterms
          AND language = @c_language
        INTO @DATA(lv_incoterms_name).
      IF sy-subrc = 0.
        lv_incoterms_text = lv_incoterms_name.
      ENDIF.
    ENDIF.
    IF is_source-currency IS NOT INITIAL.
      SELECT SINGLE currencyname
        FROM i_currencytext
        WHERE currency = @is_source-currency
          AND language = @c_language
        INTO @lv_currency_text.
    ENDIF.

    DATA lv_payment_text TYPE string.
    DATA lv_payment_read TYPE abap_bool.
    "Texto do limite de dias zero, em portugues. Sem esse texto, fica so o codigo.
    read_payment_terms_text(
      EXPORTING iv_payment_terms = is_source-payment_terms
      IMPORTING ev_text = lv_payment_text
                ev_read = lv_payment_read ).
    IF lv_payment_read = abap_false.
      lv_payment_text = is_source-payment_terms_text.
    ENDIF.
    cs_header-payment_terms = join_code_text(
      iv_code = CONV string( is_source-payment_terms )
      iv_text = lv_payment_text ).
    cs_header-incoterms = join_code_text(
      iv_code = CONV string( is_source-incoterms )
      iv_text = lv_incoterms_text ).
    cs_header-incoterms_location = is_source-incoterms_location.
    cs_header-currency = join_code_text(
      iv_code = CONV string( is_source-currency )
      iv_text = lv_currency_text ).
  ENDMETHOD.


  METHOD JOIN_CODE_TEXT.
    IF iv_code IS NOT INITIAL AND iv_text IS NOT INITIAL.
      rv_text = |{ iv_code } - { iv_text }|.
    ELSEIF iv_text IS NOT INITIAL.
      rv_text = iv_text.
    ELSE.
      rv_text = iv_code.
    ENDIF.
  ENDMETHOD.


  METHOD BUILD_TOTALS.
    DATA lt_printed TYPE ty_item_keys.
    DATA lt_item_codes TYPE ty_code_keys.
    DATA ls_source TYPE ty_source_item.
    DATA ls_condition TYPE ty_condition.
    DATA ls_icms TYPE ty_sum.
    DATA ls_ipi TYPE ty_sum.
    DATA ls_pis TYPE ty_sum.
    DATA ls_cofins TYPE ty_sum.
    DATA ls_freight_rate TYPE ty_sum.
    DATA ls_freight_amount TYPE ty_sum.
    DATA ls_freight TYPE ty_sum.
    DATA ls_other TYPE ty_sum.
    DATA vl_items_total TYPE ty_amount.
    DATA vl_grand TYPE ty_amount.

    LOOP AT it_items INTO ls_source WHERE deleted = abap_false.
      INSERT ls_source-item INTO TABLE lt_printed.
      vl_items_total = vl_items_total + ls_source-amount.
    ENDLOOP.

    LOOP AT it_conditions INTO ls_condition WHERE item IS NOT INITIAL.
      IF line_exists( lt_printed[ table_line = ls_condition-item ] ).
        INSERT ls_condition-condition_code INTO TABLE lt_item_codes.
      ENDIF.
    ENDLOOP.

    ls_icms = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-icms
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    cs_totals-icms = fill_total_line(
      iv_label = 'ICMS'
      is_sum = ls_icms
      iv_show_rate = ls_icms-uniform_rate
      iv_zero_rate = abap_true ).

    ls_ipi = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-ipi
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    cs_totals-ipi = fill_total_line(
      iv_label = 'IPI'
      is_sum = ls_ipi
      iv_show_rate = ls_ipi-uniform_rate
      iv_zero_rate = abap_true ).

    ls_pis = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-pis
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    cs_totals-pis = fill_total_line(
      iv_label = 'PIS'
      is_sum = ls_pis
      iv_show_rate = ls_pis-uniform_rate
      iv_zero_rate = abap_true ).

    ls_cofins = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-cofins
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    cs_totals-cofins = fill_total_line(
      iv_label = 'COFINS'
      is_sum = ls_cofins
      iv_show_rate = ls_cofins-uniform_rate
      iv_zero_rate = abap_true ).

    ls_freight_rate = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-freight_rate
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    ls_freight_amount = sum_condition(
      it_conditions = it_conditions
      it_codes = is_tax_codes-freight_amount
      it_printed = lt_printed
      it_item_codes = lt_item_codes ).
    ls_freight-base_amount = ls_freight_rate-base_amount + ls_freight_amount-base_amount.
    ls_freight-amount = ls_freight_rate-amount + ls_freight_amount-amount.
    ls_freight-found = xsdbool(
      ls_freight_rate-found = abap_true OR ls_freight_amount-found = abap_true ).
    cs_totals-freight = fill_total_line(
      iv_label = 'FRETE'
      is_sum = ls_freight
      iv_show_rate = xsdbool(
        ls_freight_rate-found = abap_true AND ls_freight_rate-uniform_rate = abap_true )
      iv_rate = ls_freight_rate-rate
      iv_has_rate = ls_freight_rate-found ).

    LOOP AT it_conditions INTO ls_condition.
      IF ( is_tax_codes-icms IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-icms )
         OR ( is_tax_codes-ipi IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-ipi )
         OR ( is_tax_codes-pis IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-pis )
         OR ( is_tax_codes-cofins IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-cofins )
         OR ( is_tax_codes-freight_rate IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-freight_rate )
         OR ( is_tax_codes-freight_amount IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-freight_amount ).
        CONTINUE.
      ENDIF.
      READ TABLE it_excluded TRANSPORTING NO FIELDS
        WITH KEY table_line = ls_condition-condition_code.
      IF sy-subrc = 0 OR ls_condition-amount IS INITIAL.
        CONTINUE.
      ENDIF.
      IF is_printed_condition(
           iv_item = ls_condition-item
           iv_code = ls_condition-condition_code
           it_printed = lt_printed
           it_item_codes = lt_item_codes ) = abap_false.
        CONTINUE.
      ENDIF.
      ls_other-base_amount = ls_other-base_amount + ls_condition-base_amount.
      ls_other-amount = ls_other-amount + ls_condition-amount.
      ls_other-found = abap_true.
    ENDLOOP.
    cs_totals-other_costs = fill_total_line(
      iv_label = 'OUTROS CUSTOS'
      is_sum = ls_other
      iv_show_rate = abap_false
      iv_has_rate = abap_false ).

    vl_grand = vl_items_total
      + ls_icms-amount
      + ls_ipi-amount
      + ls_pis-amount
      + ls_cofins-amount
      + ls_freight-amount
      + ls_other-amount.
    cs_totals-items_total = format_amount( iv_amount = vl_items_total iv_decimals = 2 ).
    cs_totals-grand_total = format_amount( iv_amount = vl_grand iv_decimals = 2 ).
  ENDMETHOD.


  METHOD FILL_TOTAL_LINE.
    rs_line-label = iv_label.
    IF is_sum-found = abap_false.
      rs_line-base_amount = format_amount( iv_amount = 0 iv_decimals = 2 ).
      rs_line-amount = rs_line-base_amount.
      rs_line-rate = rs_line-base_amount.
      RETURN.
    ENDIF.
    rs_line-base_amount = format_amount( iv_amount = is_sum-base_amount iv_decimals = 2 ).
    rs_line-amount = format_amount( iv_amount = is_sum-amount iv_decimals = 2 ).
    IF iv_show_rate = abap_true.
      IF iv_has_rate = abap_true.
        rs_line-rate = format_amount( iv_amount = iv_rate iv_decimals = 2 ).
      ELSE.
        rs_line-rate = format_amount( iv_amount = is_sum-rate iv_decimals = 2 ).
      ENDIF.
    ELSEIF iv_zero_rate = abap_true.
      rs_line-rate = format_amount( iv_amount = 0 iv_decimals = 2 ).
    ENDIF.
  ENDMETHOD.


  METHOD FORMAT_AMOUNT.
    DATA vl_absolute TYPE ty_amount.
    DATA vl_text TYPE string.
    DATA vl_integer TYPE string.
    DATA vl_decimals TYPE string.
    DATA vl_sign TYPE string.
    DATA vl_grouped TYPE string.
    DATA vl_length TYPE i.
    DATA vl_index TYPE i.
    DATA vl_count TYPE i.
    DATA vl_digit TYPE string.

    IF iv_amount < 0.
      vl_sign = '-'.
    ENDIF.
    vl_absolute = abs( iv_amount ).
    vl_text = |{ vl_absolute DECIMALS = iv_decimals }|.
    REPLACE ALL OCCURRENCES OF ',' IN vl_text WITH '.'.
    SPLIT vl_text AT '.' INTO vl_integer vl_decimals.

    vl_length = strlen( vl_integer ).
    vl_index = vl_length.
    WHILE vl_index > 0.
      vl_count = vl_count + 1.
      vl_index = vl_index - 1.
      vl_digit = vl_integer+vl_index(1).
      vl_grouped = vl_digit && vl_grouped.
      IF vl_count = 3 AND vl_index > 0.
        vl_grouped = |.| && vl_grouped.
        vl_count = 0.
      ENDIF.
    ENDWHILE.

    IF iv_decimals > 0.
      rv_amount = |{ vl_sign }{ vl_grouped },{ vl_decimals }|.
    ELSE.
      rv_amount = |{ vl_sign }{ vl_grouped }|.
    ENDIF.
  ENDMETHOD.


  METHOD FORMAT_CNPJ.
    DATA vl_digits TYPE string.
    IF iv_tax_number IS INITIAL.
      RETURN.
    ENDIF.
    vl_digits = iv_tax_number.
    IF strlen( vl_digits ) <> 14.
      rv_cnpj = iv_tax_number.
      RETURN.
    ENDIF.
    rv_cnpj = |{ vl_digits+0(2) }.{ vl_digits+2(3) }.{ vl_digits+5(3) }/{ vl_digits+8(4) }-{ vl_digits+12(2) }|.
  ENDMETHOD.


  METHOD FORMAT_DATE.
    IF iv_date IS INITIAL.
      RETURN.
    ENDIF.
    rv_date = |{ iv_date+6(2) }/{ iv_date+4(2) }/{ iv_date+0(4) }|.
  ENDMETHOD.


  METHOD IS_PRINTED_CONDITION.
    IF iv_item IS NOT INITIAL.
      IF line_exists( it_printed[ table_line = iv_item ] ).
        rv_printed = abap_true.
      ENDIF.
      RETURN.
    ENDIF.
    IF line_exists( it_item_codes[ table_line = iv_code ] ).
      RETURN.
    ENDIF.
    rv_printed = abap_true.
  ENDMETHOD.


  METHOD READ_STANDARD_TEXT.
    DATA lt_lines TYPE STANDARD TABLE OF tline.
    DATA ls_line TYPE tline.

    CALL FUNCTION 'READ_TEXT'
      EXPORTING
        id       = iv_id
        language = iv_language
        name     = iv_name
        object   = iv_object
      TABLES
        lines    = lt_lines
      EXCEPTIONS
        not_found = 1
        OTHERS    = 2.
    IF sy-subrc <> 0 AND iv_language <> c_language.
      CALL FUNCTION 'READ_TEXT'
        EXPORTING
          id       = iv_id
          language = c_language
          name     = iv_name
          object   = iv_object
        TABLES
          lines    = lt_lines
        EXCEPTIONS
          not_found = 1
          OTHERS    = 2.
    ENDIF.
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.
    LOOP AT lt_lines INTO ls_line.
      IF rv_text IS INITIAL.
        rv_text = ls_line-tdline.
      ELSE.
        rv_text = |{ rv_text } { ls_line-tdline }|.
      ENDIF.
    ENDLOOP.
    CONDENSE rv_text.
  ENDMETHOD.


  METHOD READ_TEXTS.
    cs_texts-text_01 = read_standard_text( c_text_01 ).
    cs_texts-text_02 = read_standard_text( c_text_02 ).
    cs_texts-text_03 = read_standard_text( c_text_03 ).
    cs_texts-text_04 = read_standard_text( c_text_04 ).
    cs_texts-text_05 = read_standard_text( c_text_05 ).
    cs_texts-text_06 = read_standard_text( c_text_06 ).
  ENDMETHOD.


  METHOD SUM_CONDITION.
    DATA ls_condition TYPE ty_condition.
    DATA vl_first TYPE abap_bool VALUE abap_true.

    IF it_codes IS INITIAL.
      rs_sum-uniform_rate = abap_false.
      RETURN.
    ENDIF.

    rs_sum-uniform_rate = abap_true.
    LOOP AT it_conditions INTO ls_condition WHERE condition_code IN it_codes.
      IF is_printed_condition(
           iv_item = ls_condition-item
           iv_code = ls_condition-condition_code
           it_printed = it_printed
           it_item_codes = it_item_codes ) = abap_false.
        CONTINUE.
      ENDIF.
      rs_sum-base_amount = rs_sum-base_amount + ls_condition-base_amount.
      rs_sum-amount = rs_sum-amount + ls_condition-amount.
      rs_sum-found = abap_true.
      IF ls_condition-amount IS INITIAL.
        CONTINUE.
      ENDIF.
      IF vl_first = abap_true.
        rs_sum-rate = ls_condition-rate.
        vl_first = abap_false.
      ELSEIF ls_condition-rate <> rs_sum-rate.
        rs_sum-uniform_rate = abap_false.
      ENDIF.
    ENDLOOP.
    IF rs_sum-found = abap_false.
      rs_sum-uniform_rate = abap_false.
    ENDIF.
  ENDMETHOD.


  METHOD APPLY_STORED_DOCUMENT.
    DATA lt_document_items TYPE ty_document_items.
    DATA lt_schedule TYPE ty_schedule_lines.
    DATA ls_header TYPE ty_document_header.
    DATA lt_pricing TYPE ty_pricing_elements.
    DATA lv_items_read TYPE abap_bool.
    DATA lv_schedule_read TYPE abap_bool.
    DATA lv_header_read TYPE abap_bool.
    DATA lv_pricing_read TYPE abap_bool.

    IF cs_source-purchase_order IS INITIAL.
      RETURN.
    ENDIF.

    read_document_items(
      EXPORTING iv_purchase_order = cs_source-purchase_order
      IMPORTING et_items = lt_document_items
                ev_read = lv_items_read ).
    read_schedule_lines(
      EXPORTING iv_purchase_order = cs_source-purchase_order
      IMPORTING et_lines = lt_schedule
                ev_read = lv_schedule_read ).
    read_order_header(
      EXPORTING iv_purchase_order = cs_source-purchase_order
      IMPORTING es_header = ls_header
                ev_read = lv_header_read ).
    read_pricing_elements(
      EXPORTING iv_purchase_order = cs_source-purchase_order
      IMPORTING et_pricing = lt_pricing
                ev_read = lv_pricing_read ).
    apply_document_values(
      EXPORTING
        iv_items_read = lv_items_read
        it_document_items = lt_document_items
        iv_schedule_read = lv_schedule_read
        it_schedule = lt_schedule
        iv_header_read = lv_header_read
        is_document_header = ls_header
        iv_pricing_read = lv_pricing_read
        it_pricing = lt_pricing
        is_tax_codes = is_tax_codes
      CHANGING
        cs_source = cs_source
        ct_items = ct_items
        ct_conditions = ct_conditions ).
  ENDMETHOD.


  METHOD APPLY_DOCUMENT_VALUES.
    DATA ls_document TYPE ty_document_item.
    DATA ls_schedule TYPE ty_schedule_line.
    DATA ls_price TYPE ty_pricing_element.
    DATA ls_condition TYPE ty_condition.
    DATA lv_date TYPE d.
    FIELD-SYMBOLS <ls_item> TYPE ty_source_item.

    "Sem o item gravado, a impressao permanece. A leitura que falhou nao apaga o PDF.
    IF iv_items_read = abap_false.
      RETURN.
    ENDIF.

    LOOP AT ct_items ASSIGNING <ls_item>.
      READ TABLE it_document_items INTO ls_document
        WITH KEY item = <ls_item>-item.
      IF sy-subrc = 0.
        <ls_item>-price = ls_document-price.
        <ls_item>-amount = ls_document-amount.
      ENDIF.

      IF iv_schedule_read = abap_true.
        CLEAR lv_date.
        LOOP AT it_schedule INTO ls_schedule WHERE item = <ls_item>-item.
          IF ls_schedule-delivery_date IS INITIAL.
            CONTINUE.
          ENDIF.
          IF lv_date IS INITIAL OR ls_schedule-delivery_date < lv_date.
            lv_date = ls_schedule-delivery_date.
          ENDIF.
        ENDLOOP.
        <ls_item>-delivery_date = lv_date.
      ENDIF.
    ENDLOOP.

    IF iv_header_read = abap_true.
      cs_source-incoterms = is_document_header-incoterms.
      cs_source-incoterms_location = is_document_header-incoterms_location.
      cs_source-purchase_order_date = is_document_header-purchase_order_date.
    ENDIF.

    "A impressao nao traz imposto estatistico. O documento do item substitui
    "essas linhas e deixa o restante que o formulario ja recebeu.
    IF iv_pricing_read = abap_true.
      DATA lt_kept TYPE ty_conditions.
      LOOP AT ct_conditions INTO ls_condition.
        IF ( is_tax_codes-icms IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-icms )
           OR ( is_tax_codes-ipi IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-ipi )
           OR ( is_tax_codes-pis IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-pis )
           OR ( is_tax_codes-cofins IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-cofins )
           OR ( is_tax_codes-freight_rate IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-freight_rate )
           OR ( is_tax_codes-freight_amount IS NOT INITIAL AND ls_condition-condition_code IN is_tax_codes-freight_amount ).
          CONTINUE.
        ENDIF.
        APPEND ls_condition TO lt_kept.
      ENDLOOP.
      ct_conditions = lt_kept.

      LOOP AT it_pricing INTO ls_price WHERE inactive = abap_false.
        IF ( is_tax_codes-icms IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-icms )
           OR ( is_tax_codes-ipi IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-ipi )
           OR ( is_tax_codes-pis IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-pis )
           OR ( is_tax_codes-cofins IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-cofins )
           OR ( is_tax_codes-freight_rate IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-freight_rate )
           OR ( is_tax_codes-freight_amount IS NOT INITIAL AND ls_price-condition_code IN is_tax_codes-freight_amount ).
        ELSE.
          CONTINUE.
        ENDIF.
        CLEAR ls_condition.
        ls_condition-item = ls_price-item.
        ls_condition-condition_code = ls_price-condition_code.
        ls_condition-base_amount = ls_price-base_amount.
        ls_condition-rate = ls_price-rate.
        ls_condition-amount = ls_price-amount.
        APPEND ls_condition TO ct_conditions.
      ENDLOOP.
    ENDIF.
  ENDMETHOD.


  METHOD READ_DOCUMENT_ITEMS.
    CLEAR: et_items, ev_read.
    IF iv_purchase_order IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT purchaseorderitem, netpriceamount, netamount
          FROM i_purchaseorderitemapi01
          WHERE purchaseorder = @iv_purchase_order
          INTO TABLE @DATA(lt_rows).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.
    IF lt_rows IS INITIAL.
      RETURN.
    ENDIF.

    ev_read = abap_true.
    LOOP AT lt_rows INTO DATA(ls_row).
      APPEND VALUE #(
        item = ls_row-purchaseorderitem
        price = ls_row-netpriceamount
        amount = ls_row-netamount ) TO et_items.
    ENDLOOP.
  ENDMETHOD.


  METHOD READ_SCHEDULE_LINES.
    CLEAR: et_lines, ev_read.
    IF iv_purchase_order IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT purchaseorderitem, schedulelinedeliverydate
          FROM i_purordschedulelineapi01
          WHERE purchaseorder = @iv_purchase_order
          INTO TABLE @DATA(lt_rows).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.

    ev_read = abap_true.
    LOOP AT lt_rows INTO DATA(ls_row).
      APPEND VALUE #(
        item = ls_row-purchaseorderitem
        delivery_date = ls_row-schedulelinedeliverydate ) TO et_lines.
    ENDLOOP.
  ENDMETHOD.


  METHOD READ_ORDER_HEADER.
    CLEAR: es_header, ev_read.
    IF iv_purchase_order IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT SINGLE incotermsclassification, incotermslocation1, purchaseorderdate
          FROM i_purchaseorderapi01
          WHERE purchaseorder = @iv_purchase_order
          INTO @DATA(ls_row).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.

    ev_read = abap_true.
    es_header-incoterms = ls_row-incotermsclassification.
    es_header-incoterms_location = ls_row-incotermslocation1.
    es_header-purchase_order_date = ls_row-purchaseorderdate.
  ENDMETHOD.


  METHOD READ_EMAIL_VALID.
    DATA lv_begin TYPE p LENGTH 15 DECIMALS 0.
    DATA lv_end TYPE p LENGTH 15 DECIMALS 0.

    CLEAR: ev_email, ev_read.
    IF iv_address_number IS INITIAL OR iv_valid_on IS INITIAL.
      RETURN.
    ENDIF.

    lv_begin = |{ iv_valid_on }000000|.
    lv_end = |{ iv_valid_on }235959|.

    TRY.
        SELECT emailaddress
          FROM i_addressemailaddress
          WITH PRIVILEGED ACCESS
          WHERE addressid = @iv_address_number
            AND person = ' '
            AND isdefaultemailaddress = 'X'
            AND commnumberisnotused <> 'X'
            AND validitystartdatetime <= @lv_end
            AND validityenddatetime >= @lv_begin
          ORDER BY validitystartdatetime DESCENDING
          INTO TABLE @DATA(lt_email)
          UP TO 1 ROWS.
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.

    ev_read = abap_true.
    IF lt_email IS NOT INITIAL.
      ev_email = lt_email[ 1 ]-emailaddress.
    ENDIF.
  ENDMETHOD.


  METHOD READ_PAYMENT_TERMS_TEXT.
    CLEAR: ev_text, ev_read.
    IF iv_payment_terms IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT SINGLE paymenttermsconditiondesc
          FROM i_paymenttermsconditionstext
          WHERE paymentterms = @iv_payment_terms
            AND paymenttermsvaliditymonthday = @c_day_limit
            AND language = @c_language
          INTO @DATA(lv_text).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.

    ev_read = abap_true.
    IF sy-subrc = 0.
      ev_text = lv_text.
    ENDIF.
  ENDMETHOD.


  METHOD READ_UNIT_DECIMALS.
    CLEAR: ev_decimals, ev_read.
    IF iv_unit IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT SINGLE unitofmeasuredspnmbrofdcmls
          FROM i_unitofmeasure
          WHERE unitofmeasure = @iv_unit
          INTO @DATA(lv_decimals).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.
    IF sy-subrc <> 0.
      RETURN.
    ENDIF.

    ev_read = abap_true.
    ev_decimals = lv_decimals.
  ENDMETHOD.


  METHOD read_pricing_elements.
    CLEAR: et_pricing, ev_read.
    IF iv_purchase_order IS INITIAL.
      RETURN.
    ENDIF.

    TRY.
        SELECT purchaseorderitem, conditiontype, conditionbasevalue,
               conditionratevalue, conditionamount, conditioninactivereason
          FROM i_purorditmpricingelementapi01
          WHERE purchaseorder = @iv_purchase_order
          INTO TABLE @DATA(lt_rows).
      CATCH cx_sy_open_sql_error.
        RETURN.
    ENDTRY.

    IF lt_rows IS INITIAL.
      RETURN.
    ENDIF.

    ev_read = abap_true.

    LOOP AT lt_rows INTO DATA(ls_row).
      APPEND VALUE #(
        item = ls_row-purchaseorderitem
        condition_code = ls_row-conditiontype
        base_amount = ls_row-conditionbasevalue
        rate = ls_row-conditionratevalue
        amount = ls_row-conditionamount
        inactive = xsdbool( ls_row-conditioninactivereason IS NOT INITIAL ) ) TO et_pricing.
    ENDLOOP.

  ENDMETHOD.
ENDCLASS.
