# Auditoria — GAP020 · Forecast semanal

| Campo | Valor |
|---|---|
| Spec | `00_spec/EF_GAP-020_v1.docx` (versão 2.1). O texto extraído não traz número de página. |
| Tipo | Novo |
| Sistema construído | `KOMATSU_DS4_100` |
| Legado consultado | — (greenfield) |
| Request | `DS4K900805` (tarefa `DS4K900806`, `TRFUNCTION` S, `STRKORR` `DS4K900805`) |
| Pacote | `ZPKG_T3_MM_PURCHASE_ORDER` |
| Plano da fábrica | `01_analise/DEVELOPMENT_PLAN.md` |
| Data | 09/12/2026 |

Leitura da fonte ativa de `ZMMR_FORECAST_SEMANAL` no `KOMATSU_DS4_100`, da `T100`, da `TADIR`, da `TSTC` e da `E071`. A grade do client 110 (fornecedor 1000053, centro 3700) foi conferida hoje contra `EKPO`/`EKET`. Esta leitura não gravou objeto nem cadastro.

## Veredito

**Não conforme.** A seleção, a grade e a transação do comprador executam a regra e a massa do 110 bate com o ALV. O arquivo ainda reparte `Pedido Firme` e `Previsão` com `gv_weeks DIV 2`. A especificação (§5.2 e RN-10) veta esse cálculo. O modelo `1204 (1).xls` não está na spec, então a posição certa continua desconhecida.

## Inventário

| Objeto | Tipo | Pacote | Estado |
|---|---|---|---|
| `ZMMR_FORECAST_SEMANAL` | PROG | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo (`TADIR` sem `DELFLAG`) |
| `ZMM_FORECAST_WEEKLY` | TRAN | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo. `TSTC`: programa `ZMMR_FORECAST_SEMANAL`, tela 1000, `CINFO` 80 (relatório). `E071` na tarefa `DS4K900806` |
| `ZMM_FORECAST_SEMANAL` / `ZMM020` | TRAN | — | Ausentes. O nome em uso é o escolhido depois do plano |
| `ZMMM_FORECAST_SEM` | MSAG | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivo. 001 e 002 em P e E |
| `ZMMT_GAP020_EMP` / `_TPO` / `_AMB` | TABL + SVIM | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivos, com visão de manutenção |
| `ZMME_FOREC_CODE`, `ZMME_DIR_PATH`, `ZMME_FORECAST_WKS` | DTEL | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivos |
| `ZMMCL_FORECAST_ACT`, `ZMMCL_FORECAST_MSAG`, `ZMMR_FORECAST_MSAG` | CLAS / PROG | `ZPKG_T3_MM_PURCHASE_ORDER` | Vivos. Não entram na spec. Sobra de ativação e de mensagem |

A spec pede `ZMMR_GAP020`, `ZMM020`, `ZMM_GAP020` e o append `ZZ_MARC_GAP020`. O plano aprovado troca programa, mensagem e campos de centro (custom fields, sem append) e fixa a transação em `ZMM_FORECAST_SEMANAL`. Depois do plano, o nome da transação passou a `ZMM_FORECAST_WEEKLY`. A troca de nome não é achado. A transação existe, aponta para o programa e abre a tela de seleção.

## Conformidade com a spec

| # | Requisito (spec) | Entregue | Status |
|---|---|---|---|
| R1 | §2.1 e §5.1: "Fornecedor obrigatório (múltiplo); Centro, Org. Compras e Material opcionais (múltiplos)." | `s_lifnr` obrigatório; `s_werks`, `s_ekorg`, `s_matnr` opcionais | ✅ |
| R2 | RN-01: "A data-base de cálculo das semanas e vigência é SY-DATUM (data de execução)." | `first_monday( sy-datum )` e vigência = `sy-datum` | ✅ |
| R3 | RN-02: tipo em `ZMMT_GAP020_TPO`; sem item elegível, M-01 e nenhum arquivo | `load_settings` devolve falso e emite `e001` | ✅ |
| R4 | RN-02: requisição preenchida, sem eliminação, ao menos uma divisão | Filtros no item e descarte quando não há divisão | ✅ |
| R5 | RN-02 e §7.3: autorização de centro e org. compras (`M_BEST_WRK` / `M_BEST_EKO`) | `AUTHORITY-CHECK`, atividade 03 | ✅ |
| R6 | RN-02: "Selecionar pedidos (BSTYP = 'F')" | `I_PurchaseOrderAPI01` é a view de pedido de compra. O fonte não repete `BSTYP` | ✅ |
| R7 | RN-03 a RN-05: bloco De/Para, Atras, semanas e Ent Ac | Duas linhas por item; De = quantidade anterior; Para = quantidade atual; Ent Ac da linha De = `0` | ✅ |
| R8 | RN-04: 1ª segunda após a execução; se já for segunda, +7; 0,5 sobe para 1; período vazio fica em branco | Testes `test_monday_adds_seven`, `test_period_late_and_week`, `test_qty_blank_zero_and_half` | ✅ |
| R9 | RN-06: PB00 ativa, maior step e counter; senão preço líquido; vírgula e 2 decimais | Ordenação descendente e `format_amount` | ✅ |
| R10 | RN-07: IPI por NCM vigente; isento ou vazio imprime `0,00`; `COUNTRY = 'BR'` | `J_1BTXIP1` não tem coluna de país. O NCM já sai de `I_ProductPlantIntlTrd` com `land1 = 'BR'` | ✅ |
| R11 | RN-07: NF é a referência mais recente do histórico até a data de execução | `I_PurchaseOrderHistoryAPI01`, data e documento descendentes | ✅ |
| R12 | §5.3: bloco de duas linhas; colunas de cabeçalho preenchidas em De e em branco em Para | `ty_out` e `para_line` antes das quantidades | ✅ |
| R13 | RN-09: ordem material, centro, depósito, pedido | `SORT` por esses campos e pela sequência De/Para | ✅ |
| R14 | RN-08: um `.xls` por fornecedor, sem zeros à esquerda, `OPEN DATASET`, sobrescreve; diretório vazio mantém a grade e emite M-02 | `write_files`. A gravação em disco não foi reaberta nesta leitura | ⚠️ |
| R15 | §5.2 e RN-10: rótulos nas posições do modelo `1204 (1).xls`, "sem cálculo dinâmico de zona firme" | `build_xml` faz `gv_weeks DIV 2` | ❌ |
| R16 | §5.2 linha 2: semana ISO acima de Atras e de cada semana, na grade e no arquivo | No arquivo, sim (`iso_label`). Na grade, só na dica da coluna | ⚠️ |
| R17 | §4.2 e §7.3: transação do comprador executando o relatório | `ZMM_FORECAST_WEEKLY` → `ZMMR_FORECAST_SEMANAL`, tela 1000, `CINFO` 80 | ✅ |
| R18 | §7.1: textos exatos de M-01 e M-02 | M-01 idêntico. M-02 em português termina em "diretório", sem "configurado" | ⚠️ |
| R19 | §4.2: três tabelas SM30 | Tabelas e visões SVIM vivas | ✅ |
| R20 | §4.2: Revisão, Rese e Recof no centro, S/N como Sim/Não | Custom fields lidos; `map_flag` | ✅ |

## Achados

**F1 — Alto · O arquivo calcula a faixa firme.** A spec (§5.2 e RN-10) manda imprimir `Pedido Firme` e `Previsão` nas posições do modelo `1204 (1).xls`, "sem cálculo dinâmico de zona firme". `build_xml` faz `gv_weeks DIV 2` e mescla metade das semanas em cada rótulo. O modelo não veio na especificação, então a posição certa continua desconhecida. O corte ao meio é o que a spec proíbe.

**F2 — Médio · A grade não tem a linha de semana ISO.** §5.2 linha 2 vale para a grade e para o arquivo. Os rótulos `Pedido Firme` e `Previsão` ficam no topo da lista, sem ocupar as colunas semanais. O número ISO (`Wxx`) fica só na dica da coluna. No arquivo, a linha ISO existe.

**F3 — Baixo · M-02 em português não é o texto inteiro da spec.** §7.1: "Os dados foram exibidos, mas o arquivo não foi gravado no diretório configurado." A `T100` (idioma P, 002) guarda o mesmo texto sem "configurado". O gatilho está certo: a grade permanece e a mensagem sai. M-01 (P, 001) é o texto da spec.

## Execução

| Verificação | Resultado |
|---|---|
| `adt_run_tests` `ZMMR_FORECAST_SEMANAL` | 9/9 em `LTCL_FORECAST`, sem alerta. Não chamam a seleção, a gravação nem o corte do cabeçalho |
| `adt_run_atc` | 0 achados (P1 a P4) |
| Grade no client 110, 09/12/2026, fornecedor 1000053, centro 3700 | Quatro itens. De 0. Para: 58 = 1000 em Atras (entrega 08/12/2026), 71 e 74 = 1000 na semana 21/12/2026, 104 = 4868 em Atras (entrega 07/12/2026). Bate com `EKET` |
| Transação | `ZMM_FORECAST_WEEKLY` é relatório (`CINFO` 80), não diálogo |
| Arquivo `.xls` no servidor | Não reaberto nesta leitura |
| ST22 | Não consultado |

## Trechos para revisão do líder técnico

Código copiado da fonte ativa em `KOMATSU_DS4_100` em 09/12/2026.

### T1 — `build_xml` (núcleo do layout)

- **Por que revisar:** o corte das semanas é calculado (F1).
- **Pergunta ao líder:** a posição do modelo `1204 (1).xls` pode ser fixada sem o arquivo, ou o funcional precisa enviar o modelo?

```abap
lv_span_firm = gv_weeks DIV 2.
IF lv_span_firm < 1.
  lv_span_firm = 1.
ENDIF.
lv_span_prev = gv_weeks - lv_span_firm.
IF lv_span_prev < 1.
  lv_span_prev = 1.
  lv_span_firm = gv_weeks - 1.
ENDIF.
APPEND xml_cell( iv_value = ls_txt-firm iv_span = lv_span_firm ) TO lt_cell.
APPEND xml_cell( iv_value = ls_txt-forecast iv_span = lv_span_prev ) TO lt_cell.
```

### T2 — `show_alv` (cabeçalho da grade)

- **Por que revisar:** os rótulos não ocupam as colunas semanais e a semana ISO fica só na dica (F2).
- **Pergunta ao líder:** a grade precisa das três linhas do modelo, ou basta o arquivo?

```abap
lo_atras->set_tooltip( iso_label( CONV sydatum( gv_first - 7 ) ) ).
lo_week->set_tooltip( iso_label( lv_monday ) ).
lo_label = lo_header->create_label( row = 1 column = 1 ).
lo_label->set_text( ls_txt-firm ).
lo_label = lo_header->create_label( row = 1 column = 3 ).
lo_label->set_text( ls_txt-forecast ).
```

### T3 — `write_files` (gravação)

- **Por que revisar:** diretório vazio e falha de abertura devolvem o mesmo erro. A mensagem não distingue os dois casos.
- **Pergunta ao líder:** o teste com um diretório do AL11 continua sendo a prova da RN-08?

```abap
IF lv_path IS INITIAL.
  rv_error = abap_true.
  RETURN.
ENDIF.
OPEN DATASET lv_file FOR OUTPUT IN TEXT MODE ENCODING UTF-8 MESSAGE lv_msg.
IF sy-subrc <> 0.
  rv_error = abap_true.
  CONTINUE.
ENDIF.
```

### T4 — `LTCL_FORECAST` (teste)

- **Por que revisar:** a suíte prova calendário, De/Para, tipo vazio e IPI. Não prova o corte do cabeçalho nem a gravação.
- **Pergunta ao líder:** um teste que falhe se `DIV 2` voltar fecha o F1, ou a posição só se confirma com o modelo?

```abap
cl_abap_unit_assert=>assert_equals(
  act = lcl_forecast=>period_index( iv_date = '20261221' iv_first = '20261214' iv_weeks = 24 )
  exp = 2 ).
```

## Pré-requisitos antes do teste com dados

| # | O que | Onde o código usa | S4D hoje |
|---|---|---|---|
| P1 | Diretório gravável do servidor | `ZMMT_GAP020_AMB-DIR_PATH` | No 110 o cenário da grade rodou. O arquivo não foi reaberto nesta leitura |
| P2 | Empresa com código Forec | `ZMMT_GAP020_EMP` | Sem linha, a coluna Forec sai em branco. A spec manda manter o item |

## Cutover

| # | Tarefa | Conteúdo | Como carregar |
|---|---|---|---|
| C1 | `ZMMT_GAP020_TPO` | Tipo de pedido admitido (spec: NB) | SM30 |
| C2 | `ZMMT_GAP020_AMB` | Diretório, horizonte 24, condição PB00 | SM30 |
| C3 | `ZMMT_GAP020_EMP` | Código Forec por empresa | SM30 |

Não há parâmetro de `ZCL_XX_CONSTANTES` neste GAP. As três tabelas é que viajam como carga.

## Pendências da auditoria

- [ ] Reabrir o `.xls` gerado no servidor e medir a mescla de `Pedido Firme` e `Previsão`.
- [ ] Consultar o ST22 do dia da execução.

## Pergunta ao funcional

- [ ] **Q1:** onde começam e terminam `Pedido Firme` e `Previsão` no modelo `1204 (1).xls`?
  - **Spec:** §5.2 e RN-10
  - **Texto:** "reproduzindo exatamente a divisão visual do arquivo modelo 1204 (1).xls, sem cálculo dinâmico de zona firme"
  - **Por que falta:** o modelo não está na especificação. O fonte reparte as semanas ao meio, que é o cálculo vedado.
