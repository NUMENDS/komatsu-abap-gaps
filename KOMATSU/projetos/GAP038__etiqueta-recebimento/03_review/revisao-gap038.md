# Revisão GAP038 — delta contra o código ativo

Sistema KOMATSU_DS4_100. Leitura em 14/12/2026. Só leitura: TADIR, T100, DD03L ativo de ZSEWM_PPFRTAG, fonte de ZCL_EWM_ETQ_RECEB e ZCL_IM_EWM_ETQ_RECEB.

O layout ficou em ZPL no PRINT_DATA por decisão do usuário. O item 3 do plano (formulário Adobe) não é defeito aberto.

## Conformidade

| Item do plano | O que o código ativo faz | Resultado |
|---|---|---|
| 1. Pacote | TADIR: CLAS e SXCI ZCL_EWM_ETQ_RECEB, CLAS ZCL_IM_EWM_ETQ_RECEB, TABL ZSEWM_PPFRTAG e ZSEWM_ETQ_RECEB, MSAG ZEWMM_ETQ_RECEB em ZPKG_T3_EWM, DELFLAG vazio. Eliminadas em Z001 com DELFLAG X: ZCL_EWM_ETQ_RECEB_PRC, ZCL_IM_CL_EWM_ETQ_RECEB, ZCL_EWM_ETQ_RECEB_INT. | Atendido |
| 2. Inbound | QR_INB ativo, /SCWM/DE_DOCNO_EXT, 35. qr_inbound tira zeros. PRINT_DATA imprime Inbound e o QR na faixa única (linha vertical em x=560). | Atendido |
| 3. Adobe | ZEWMS_ETQ_RECEB e ZEWM_M_ETQ_RECEB não estão no TADIR. PRINT_DATA monta ^XA…^XZ e grava por RSPO_SR_OPEN / WRITE_BINARY / CLOSE, doctype BIN. | Decisão do usuário: permanece ZPL |
| 4. Preço | calc_price pela RN07. ZPL imprime P. Unit e P. Tot. Preço inicial sai em branco. Mensagem 005 tipo W não dá RETURN. Peso não entra no ZPL. PRECO_UNIT e PRECO_TOT ativos DEC 17,3. | Atendido |
| 5. Mensagens | T100 ZEWMM_ETQ_RECEB, 001 a 010, SPRSL P e E, 20 linhas. O plano cita ZEWM_M_ETQ_RECEB; o objeto que existe e o código usam ZEWMM_ETQ_RECEB. 006 não bloqueia. 008 é erro de spool/ZPL, não de ADS. | Atendido, com o nome efetivo ZEWMM |
| 6. Regras | check_data: tipo diferente de ETQ ou DOCNO vazio bloqueia (002). Lote obrigatório sem lote bloqueia (003). Pedido ou item vazio bloqueia (004). Item do pedido com 4 dígitos. Partnumber, pedido, UC e inbound sem zeros. MAKTX é o elemento MAKTX, 40, em maiúsculas, lido em P. Data DD/MM/AA. format_br com vírgula e ponto de milhar, 3 decimais. Depósito por I_EWM_PlantStorLocMapToWhse e EWM 3700. | Atendido |
| 7. Prc, Cx, REV | Prc: ZZ1_PRC_DLH e, se vazio, ZZ1_PRC_PDH. Cx: ZZ1_CAIXA_DLI. REV fixo 0000. | Atendido |
| 8. Impressora | Sem ZCL_XX_CONSTANTES. Destino vazio gera a 009 na hora. Nome da constante segue pendente (tarefa 2.7). | Pendência |
| Entrada PPF | ZCL_IM_EWM_ETQ_RECEB~execute instancia ZCL_EWM_ETQ_RECEB e chama execute. | Atendido |
| Testes | 13 métodos de LTCL_ETQ passaram depois do layout. Não cobrem o texto do ZPL nem a pré-visualização. | Atendido no escopo da 2.8 |

## Pendências

- Impressora de contingência, tarefa 2.7 bloqueada. Sem o nome da constante o código não lê ZCL_XX_CONSTANTES.
- Pré-visualização: com ip_preview preenchido, execute não chama print_data e grava o texto livre "Pré-Visualização não disponível" (add_log cai em 00/398). O plano pedia spool sem impressão imediata dentro do item Adobe, que foi descartado.
- Condição PPF /SCWM/PRHU6 não foi lida. Continua na tarefa manual 5.2.
- ATC não foi executado. Continua na tarefa 4.1.
- A classe foi gravada na request pai DS4K900489, onde o objeto está locado. A task prevista no plano é DS4K900902.

Não há achado Alto nem Crítico. A etapa de revisão pode seguir para confirmação.
