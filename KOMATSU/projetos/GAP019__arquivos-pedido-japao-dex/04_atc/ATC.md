# ATC — GAP019

| Campo | Valor |
|---|---|
| Sistema | `KOMATSU_DEV_110`, mandante 100 |
| Data | 09/12/2026 |
| Variante | padrão do customizing (não informada na chamada) |
| Worklist | `002248379B461FE1BD83055831C4D04C` |
| Resultado | P1 0, P2 0, P3 0, P4 0 |

Nenhum achado. Nada foi corrigido nesta tarefa.

| Objeto | Tipo |
|---|---|
| `ZMMR_JAPAN_ORDER` | PROG |
| `ZMMR_JAPAN_ORDER_TOP` | INCL |
| `ZMMR_JAPAN_ORDER_CLS` | INCL |
| `ZMMG_JAPAN_ORDER` | FUGR |
| `ZMMT_TIPO_PED` | TABL |
| `ZMMT_FORN_ELEG` | TABL |
| `ZMMT_TIPO_ACOR` | TABL |
| `ZMMT_TIPO_LIB` | TABL |
| `ZMMT_ORG_CENTRO` | TABL |
| `ZMMT_DEPARA_UM` | TABL |
| `ZMMT_COD_FIXO` | TABL |
| `ZMMT_SEQ_PED` | TABL |

A classe de mensagem `ZMMM_JAPAN_ORDER` e a transação `ZMMJAPANORDER` não entram no `adt_run_atc` (tipos aceitos não incluem MSAG nem TRAN).
