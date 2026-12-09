# Auditoria — GAP019 · Arquivos de pedido Japão (DEX)

| Campo | Valor |
|---|---|
| Spec | `00_spec/EF_GAP-019_v1.docx` (paginação do docx não extraída; citações pela seção) |
| Tipo | Novo |
| Sistema construído | `KOMATSU_DEV_110`, mandante 100 |
| Legado consultado | — |
| Request | Não reconsultada no `E071` nesta leitura. O plano aprovado cita `DS4K900784`; a transação, a tarefa `DS4K900785`. |
| Pacote | `ZPKG_T3_MM_PURCHASE_ORDER` |
| Plano da fábrica | `01_analise/DEVELOPMENT_PLAN.md` |
| Data | 09/12/2026 |

## Veredito

**Conforme com ressalvas.** A regra de elegibilidade, os nove arquivos, o forecast e a sequência estão no programa ativo `ZMMR_JAPAN_ORDER`, chamado por `lcl_application=>execute`. Releitura da `T100` em 09/12/2026: os números 002–010 batem com as constantes e com a §7.1; a 011 existe e é a de sequência. O código não precisa de ajuste de número. O texto da 001 não é o literal da spec, a 000 ainda guarda o texto antigo e o código não a chama, e a 011 troca duas palavras do literal. O filtro da tela que elimina todos os cabeçalhos continua sem M-01 (F2).

## Inventário

Leitura `TADIR` em 09/12/2026, mandante 100, `DEVCLASS = ZPKG_T3_MM_PURCHASE_ORDER`, `DELFLAG` vazio nos objetos abaixo. Includes confirmados por `adt_read_source`.

| Objeto | Tipo | Pacote | Estado |
|---|---|---|---|
| `ZMMR_JAPAN_ORDER` | PROG | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo. Fonte lida. |
| `ZMMR_JAPAN_ORDER_TOP` | INCL | mesmo programa | Lido. Tela e constantes. |
| `ZMMR_JAPAN_ORDER_CLS` | INCL | mesmo programa | Lido. Classes locais e `LTCL_FORMAT`. |
| `ZMMJAPANORDER` | TRAN | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo. `DELFLAG` vazio. |
| `ZMMM_JAPAN_ORDER` | MSAG | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo. PT 000–011. 002–010 no número da spec. |
| `ZMMT_TIPO_PED` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_FORN_ELEG` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_TIPO_ACOR` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_TIPO_LIB` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_ORG_CENTRO` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_DEPARA_UM` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_COD_FIXO` | TABL + diálogo SM30 | mesmo pacote | Vivo. |
| `ZMMT_SEQ_PED` | TABL | mesmo pacote | Vivo. Sem diálogo SM30 no recorte lido. |
| `ZMMG_JAPAN_ORDER` | FUGR | mesmo pacote | Vivo. Grupo das visões. |

Pacote do plano, tier 3, SAP GUI. Versão inativa (`DWINACTIV`) não foi consultada.

Nomes da spec (`ZMMR_GAP019`, `ZMMCL_GAP019`, `ZMMT_GAP019_*`, transação `ZMM019`) foram trocados pelos nomes em inglês do workbook. A troca está no plano aprovado. Não é defeito.

## Conformidade com a spec

| # | Requisito (spec) | S4D | Status |
|---|---|---|---|
| R1 | §6 RN-01: "Tipo no parâmetro ZMMT_GAP019_TPO; fornecedor em ZMMT_GAP019_FOR com marca de pedido; obedece filtros da tela; liberação incompleta vazia; cabeçalho não eliminado; >= 1 item válido na RN-02; Org. Compras e Centro autorizados (tela) ou pareados em ZMMT_GAP019_ORG (job). Se nenhum passar, exibe M-01." | `lcl_orders=>run` lê `I_PurchaseOrderAPI01` com tipo e fornecedor das tabelas, eliminação em branco e `ReleaseIsNotCompleted` em branco. Filtro de pedido/fornecedor da tela está em `in_filter`. Autorização `M_BEST_EKO` / `M_BEST_WRK` atividade 03, ou pares de `ZMMT_ORG_CENTRO` no job. Se o filtro da tela elimina todos os cabeçalhos, o laço segue sem a 001. A 001 hoje diz "Não existem pedidos abertos para essa seleção"; o literal da spec está na 000, que o código não chama (F1). | ⚠️ |
| R2 | §6 RN-02: "Item não marcado para eliminação, quantidade pedida > 0 e ainda não completamente fornecido (IsCompletelyDelivered vazio). Cada item gera 1 linha em ORDERS.6 e 1 em ORDERS.9." | Itens de `I_PurchaseOrderItemAPI01`. Eliminado, entregue ou quantidade <= 0 é ignorado. Item mantido entra em `lt_lines_6` e `lt_lines_9`. | ✅ |
| R3 | §6 RN-03: "Sempre grava ORDERS.1 a ORDERS.9 na pasta <PASTA_PEDIDO>/<Pedido sem zeros>. ORDERS.7 e ORDERS.8 têm 0 bytes. Reexecução sobrescreve a pasta." | Constantes `ORDERS.1`–`ORDERS.9`. Pasta `PASTA_PEDIDO` + pedido sem zeros. `.7` e `.8` em `write_empty`. `OPEN DATASET ... FOR OUTPUT` sobrescreve. Falha de `.2`–`.9` não é testada (F3). | ⚠️ |
| R4 | §6 RN-04: "Monta chave de 58 posições e códigos de ZMMT_GAP019_FIX. Código ausente no parâmetro sai em branco mantendo a largura da coluna." | `c_key_width` e `c_record_key_len` = 58. Códigos em `ZMMT_COD_FIXO` (`EMPRESA`, `PASTA_PEDIDO`, `CONTROLE` e os demais da classe). `blank_line` + `put` cortam no fim da coluna. | ✅ |
| R5 | §6 RN-05: "Data de entrega = 1ª divisão (menor número; se sem divisão, sai em branco). Idioma em ISO 2 chars (E -> EN; se ISO vazio, 1 char à esq.). Cond. pagto sem zeros esq. (1..3 chars à dir.; >3 chars = branco + M-09). Qtd com decimal não entra e gera M-10 (se não sobrar item, M-06)." | Data do item: primeira divisão daquele item (`BINARY SEARCH` depois do `SORT`). Data do cabeçalho em ORDERS.2: primeira divisão do primeiro item mantido, não a menor divisão do pedido (F2). ISO em `I_Language-LanguageISOCode`. Condição > 3 vai em branco e chama 009. Decimal descarta a linha e chama 010; sem item restante chama 006. Textos 006, 009 e 010 conferem com a spec. | ⚠️ |
| R6 | §6 RN-06: "INV = endereço da empresa. DEL = 1º endereço manual do item, 2º endereço de referência do item, 3º endereço do centro. Telefone e CNPJ saem em branco. País vazio sai em branco." | INV pela empresa. DEL: manual, depois referência, depois centro. Linha nasce em branco; telefone e CNPJ não são gravados. | ✅ |
| R7 | §6 RN-07: "Acordo do tipo ZMMT_GAP019_ACO (LPA) e fornecedor com marca forecast. Ignora filtro de pedido da tela. Considera a liberação do tipo ZMMT_GAP019_LIB (1) mais recente por data/hora de criação (desempate: maior SchedulingAgreementRelease). Divisões com qtd > 0 e sem decimal geram linha (decimal exclui + M-10). Ordenado por Material e Data. Sem linhas: não grava e exibe M-07." | `execute` não passa `s_po` ao forecast. Tipos em `ZMMT_TIPO_ACOR` e `ZMMT_TIPO_LIB`. `SORT` por data/hora e release descendentes. Sem linhas chama 007 e não grava. Texto 007 confere com a spec. | ✅ |
| R8 | §6 RN-08: "Converte unidade SAP via ZMMT_GAP019_UNI (PCE -> 112U). Unidade sem de-para exclui a linha e exibe M-05. Se todas caírem, vale M-07." | `ZMMT_DEPARA_UM`. Sem de-para chama 005 e descarta a linha. Se não sobra linha, chama 007. Textos 005 e 007 conferem com a spec. | ✅ |
| R9 | §6 RN-09: "Codificação ISO-8859-1, quebra LF, largura fixa com espaços à direita (texto maior é cortado no limite da coluna). Falha de pasta exibe M-02 (pedidos) ou M-03 (forecast) sem impedir o outro fluxo se a pasta dele estiver válida." | Code page `1100`. `newline` (LF). Larguras 87, 429, 67, 273, 337, 285 e forecast 114. Falha de pasta de pedido não impede o forecast, e o inverso. Textos 002 e 003 conferem com a spec. | ✅ |
| R10 | §6 RN-10: "Tela respeita autorização do usuário (Org. Compras e Centro); job respeita pares cadastrados em ZMMT_GAP019_ORG. Documentos fora são ignorados silenciosamente." | Diálogo: `AUTHORITY-CHECK`. Job: `ZMMT_ORG_CENTRO` e `sy-batch` força as duas saídas. Fora do par, o item segue sem mensagem. | ✅ |
| R11 | §6 RN-11: "Controlada por Pedido + Data em ZMMT_GAP019_SEQ. Inicia em 001 no dia e incrementa +1 a cada execução bem-sucedida. Se ultrapassar 999, não grava o pedido, exibe M-11 e mantém 999." | `ZMMT_SEQ_PED`, chave pedido + data. Primeiro número `001`. Acima de 999 não grava e não atualiza a tabela. O código chama 011 e a `T100` PT tem essa linha. O texto gravado é "passou de 999 hoje. Arquivo não gravado."; a spec pede "neste dia" e "Arquivo de pedido não gravado" (F1). | ⚠️ |
| R12 | §6 RN-12: "Não cria, altera ou apaga mensagens standard do pedido (ex.: NEU) e não dispara impressão, e-mail ou IDoc." | Fonte lida sem `NAST`, `NEU`, `IDoc` ou BAPI de pedido. | ✅ |
| R13 | §7.1 M-08: "Marque gerar pedidos, gerar forecast, ou os dois." | Os dois checkboxes desmarcados chamam 008. No job os dois saem ligados. O texto do 008 confere com a spec. | ✅ |
| R14 | §7.1 catálogo M-01 a M-11, classe citada como `ZMMCL_GAP019`. | Classe real `ZMMM_JAPAN_ORDER`, aprovada no plano. Números 002–010 e a 011 conferem. Texto da 001 e redação da 011: F1. | ⚠️ |
| R15 | DC-01: "A sequência da RN-11 só é gravada após sucesso na abertura/gravação da pasta." | `store` roda depois que `ORDERS.1` grava. `ORDERS.2`–`.9` não entram nessa condição (F3). | ⚠️ |

## Achados

**F1 — Baixo · Textos 001 e 011.** Releitura em 09/12/2026, mandante 100, `ARBGB = ZMMM_JAPAN_ORDER`, `SPRSL = P`. O deslocamento fechou: 002 a 010 estão no número da §7.1 e a 011 existe. O código (`c_msg_no_order` = `001` até `c_msg_sequence_limit` = `011`) não muda. A 001 está como "Não existem pedidos abertos para essa seleção"; o literal "Nenhum pedido liberado em aberto para os filtros informados." ficou na 000, que ninguém chama. A 011 está como "Sequência do pedido &1 passou de 999 hoje. Arquivo não gravado." A spec pede "neste dia" e "Arquivo de pedido não gravado." A emissão (`MESSAGE TYPE 'S'` e `DISPLAY LIKE` E/W/I, mais `WRITE`) chega à lista e não aborta o outro fluxo.

**F2 — Médio · Filtro da tela e data de entrega do cabeçalho.** Se todo cabeçalho cai em `in_filter`, o método dá `CONTINUE` e o comentário no fim de `run` reserva o 001 para o `SELECT` vazio. A RN-01 pede M-01 quando nenhum pedido passa, inclusive pelo filtro da tela. A data de ORDERS.2 usa a primeira divisão do primeiro item mantido: o laço que comparava o número da divisão é descartado por `CLEAR lv_first_date` antes de montar o arquivo. A data do item em ORDERS.6 segue a menor divisão daquele item.

**F3 — Baixo · Sequência e testes.** `store` + `COMMIT WORK` ocorrem depois do `ORDERS.1`. Se `.2`–`.9` falharem, a sequência já avançou. `adt_run_tests` em `ZMMR_JAPAN_ORDER`: 5/5 de `LTCL_FORMAT` sem alerta (`DECIMAL_QUANTITY_IS_DETECTED`, `QUANTITY_IS_FIFTEEN_DIGITS`, `TERMS_ARE_RIGHT_ALIGNED`, `TERMS_OVER_THREE_CHARACTERS`, `TEXT_IS_CUT_AT_THE_COLUMN_END`). Nenhum teste chama `lcl_application=>execute` nem `lcl_orders=>run`. A suíte verde não prova RN-01–RN-12.

## Execução

| Verificação | Resultado |
|---|---|
| `adt_run_tests` `ZMMR_JAPAN_ORDER` | 5/5 OK. Sem `<alerts>`. Só o formatador. |
| `adt_run_atc` PROG + includes TOP e CLS, variante `DEFAULT`, worklist `002248379B461FE1BD82A27DEC26104C` | P1 0, P2 0, P3 0, P4 0 |
| `ZMMJAPANORDER` em tela | Não executado. Não há MCP de SAP GUI nesta sessão. |
| ST22 | Não consultado. O programa não foi executado. |

## Trechos para revisão do líder técnico

Código copiado da fonte lida em `KOMATSU_DEV_110`, mandante 100, em 09/12/2026. Desenvolvimento novo: os pontos abaixo podem ser corrigidos se for pedido. Esta auditoria não alterou objeto.

### T1 — `ZMMR_JAPAN_ORDER_CLS` → `lcl_messages=>add` (mensagens)

- **Por que revisar:** os números 001–011 já batem; sobram o texto da 001 e a redação da 011 (F1).
- **Pergunta ao líder:** o código permanece. Vale trocar só o texto da 001 pelo literal da spec e apagar a 000?

```abap
  METHOD add.
    DATA vl_text TYPE string.
    MESSAGE ID c_message_class TYPE c_message_status NUMBER iv_number
      WITH iv_var1 iv_var2 INTO vl_text.
    WRITE / vl_text.
    MESSAGE ID c_message_class TYPE c_message_status NUMBER iv_number
      WITH iv_var1 iv_var2 DISPLAY LIKE iv_type.
  ENDMETHOD.
```

### T2 — `ZMMR_JAPAN_ORDER_TOP` (mensagens)

- **Por que revisar:** a 000 ainda guarda o texto antigo da M-01 e o programa não a chama (F1).
- **Pergunta ao líder:** a 000 pode sair da classe?

```abap
  c_message_class TYPE symsgid VALUE 'ZMMM_JAPAN_ORDER',
  c_message_status TYPE symsgty VALUE 'S',
  c_msg_no_order TYPE symsgno VALUE '001',
  c_msg_order_folder TYPE symsgno VALUE '002',
  c_msg_forecast_folder TYPE symsgno VALUE '003',
  c_msg_files_written TYPE symsgno VALUE '004',
  c_msg_unit_missing TYPE symsgno VALUE '005',
  c_msg_no_open_item TYPE symsgno VALUE '006',
  c_msg_no_forecast TYPE symsgno VALUE '007',
  c_msg_nothing_selected TYPE symsgno VALUE '008',
  c_msg_terms_too_long TYPE symsgno VALUE '009',
  c_msg_decimal_quantity TYPE symsgno VALUE '010',
  c_msg_sequence_limit TYPE symsgno VALUE '011'.
```

### T3 — `lcl_orders=>run` (núcleo da regra)

- **Por que revisar:** filtro da tela que zera o lote não dispara M-01 (F2).
- **Pergunta ao líder:** cabeçalho fora do select-option deve contar como "nenhum passou"?

```abap
    IF lt_headers IS INITIAL.
      mo_messages->add( iv_number = c_msg_no_order iv_type = c_msg_type_error ).
      RETURN.
    ENDIF.
    ...
      IF in_filter( iv_order = ls_header-PurchaseOrder iv_supplier = ls_header-Supplier ) = abap_false.
        CONTINUE.
      ENDIF.
    ...
    IF rv_written = 0 AND vl_folder_failed = abap_false.
      " 006 messages already explain orders that had no open item.
      " 001 is shown only when no header matched the filters.
    ENDIF.
```

### T4 — `lcl_orders=>run` (entrada dos arquivos e sequência)

- **Por que revisar:** a sequência grava no sucesso de `ORDERS.1` e ignora o retorno de `.2`–`.9` (F3).
- **Pergunta ao líder:** falha de um arquivo posterior deve impedir o `store`?

```abap
      lv_written = mo_files->write_lines( iv_path = mo_files->join_path( iv_directory = lv_directory iv_name = c_file_orders_1 ) it_lines = lt_orders_1 ).
      IF lv_written = abap_false.
        IF vl_folder_failed = abap_false.
          mo_messages->add( iv_number = c_msg_order_folder iv_type = c_msg_type_error ).
          vl_folder_failed = abap_true.
        ENDIF.
        CONTINUE.
      ENDIF.
      mo_files->write_lines( iv_path = mo_files->join_path( iv_directory = lv_directory iv_name = c_file_orders_2 ) it_lines = lt_orders_2 ).
      ...
      mo_files->write_empty( mo_files->join_path( iv_directory = lv_directory iv_name = c_file_orders_7 ) ).
      mo_files->write_empty( mo_files->join_path( iv_directory = lv_directory iv_name = c_file_orders_8 ) ).
      mo_files->write_lines( iv_path = mo_files->join_path( iv_directory = lv_directory iv_name = c_file_orders_9 ) it_lines = lt_lines_9 ).

      mo_sequence->store( iv_order = ls_header-PurchaseOrder iv_number = lv_sequence ).
```

### T5 — `lcl_sequence=>store` (técnica)

- **Por que revisar:** `COMMIT WORK` no meio do lote fecha a LUW antes dos pedidos seguintes.
- **Pergunta ao líder:** um commit por pedido é o comportamento desejado da execução em tela?

```abap
  METHOD store.
    DATA ls_row TYPE zmmt_seq_ped.
    ls_row-client = sy-mandt.
    ls_row-purchase_order = iv_order.
    ls_row-sequence_date = sy-datum.
    ls_row-sequence_number = iv_number.
    MODIFY zmmt_seq_ped FROM ls_row.
    COMMIT WORK.
  ENDMETHOD.
```

### T6 — `lcl_forecast=>run` (núcleo da regra)

- **Por que revisar:** o desempate da liberação está no `SORT`; a leitura das divisões, se estiver dentro do laço de item, pesa no volume citado na spec (58.565 linhas).
- **Pergunta ao líder:** a leitura das divisões pode sair do laço num único `SELECT`?

```abap
    SORT lt_releases BY SchedulingAgreement SchedulingAgreementItem
                        SchedgAgrmtReleaseCreationDate DESCENDING
                        SchedgAgrmtReleaseCreationTime DESCENDING
                        SchedulingAgreementRelease DESCENDING.
```

### T7 — `LTCL_FORMAT` (teste)

- **Por que revisar:** o comentário declara que o teste não exercita o programa (F3).
- **Pergunta ao líder:** a review exige teste do ponto de entrada antes de fechar a etapa?

```abap
* The formatter is pure, so these tests do not need SAP data.
CLASS ltcl_format DEFINITION FINAL FOR TESTING
```

## Pré-requisitos antes do teste com dados

Não é achado. A seção 2.4 da spec bloqueia a execução dos CT-01–CT-33, não a existência dos objetos. O conteúdo das tabelas Z não foi lido nesta auditoria.

| # | O que | Onde o código usa | Origem | S4D hoje |
|---|---|---|---|---|
| P1 | Tipos de pedido, fornecedores, tipos de acordo, tipo de liberação, pares org./centro, de-para de unidade, códigos e pastas | `lcl_parameters` e `ZMMT_*` | Massa da seção 2.4 (ZIMP, fornecedor citado na spec) | Tabelas existem. Linhas não conferidas. |
| P2 | Pedido e acordo de teste com item em aberto | CDS `I_PurchaseOrder*`, `I_SchedgAgrmt*` | Massa funcional | Não executado. |
| P3 | Pastas `PASTA_PEDIDO` e `PASTA_FORECAST` no servidor de aplicação | `OPEN DATASET` | Código fixo da tabela | Não executado. |

Range vazio: tipo ou fornecedor de parâmetro vazio faz `run` devolver a mensagem de "nenhum pedido" e sair. Não lê pedido. Fornecedor ou tipo de acordo vazio no forecast cai em "nenhum forecast".

## Cutover

Conteúdo AS-IS não lido. Não há legado SAP neste GAP. A carga é cadastro novo nas tabelas Z, pelo SM30 das sete visões. `ZMMT_SEQ_PED` não tem diálogo e começa vazia: a primeira execução do dia grava 001.

| # | Tarefa | Conteúdo | Como carregar | Responsável |
|---|---|---|---|---|
| C1 | Sete tabelas de parâmetro | Valores da spec (tipos, fornecedores, pastas, de-para, pares do job) | SM30, exceção aprovada a `ZCL_XX_CONSTANTES` | Consultor MM |
| C2 | `ZMMT_SEQ_PED` | Vazia no go-live | Gravação do programa | — |

## Pendências da auditoria

- [ ] Decidir se a 001 volta ao literal da spec e se a 000 sai (F1). O código não muda.
- [ ] Decidir F2 (M-01 com filtro da tela; data do cabeçalho).
- [ ] Executar `ZMMJAPANORDER` na GUI quando a massa da seção 2.4 existir.
- [ ] Consultar `E071` da request e `DWINACTIV`.
- [ ] CT-01–CT-33 seguem em `deferred_units` até a massa.

## Perguntas ao funcional

- [ ] **Q1:** A data de entrega do cabeçalho (ORDERS.2) é a menor divisão do pedido inteiro, ou a primeira divisão do primeiro item gravado?
  - **Spec:** §6 RN-05
  - **Texto:** "Data de entrega = 1ª divisão (menor número; se sem divisão, sai em branco)."
  - **Por que falta:** o código do item usa a menor divisão do item; o cabeçalho usa a do primeiro item mantido.
