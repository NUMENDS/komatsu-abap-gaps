# Nomenclatura — GAP019

Conferido em 09/12/2026 contra `KOMATSU/_workbook/workbook-komatsu.md` (máscaras) e o inventário `TADIR` do pacote `ZPKG_T3_MM_PURCHASE_ORDER`, mandante 100. Não foi criado elemento de dados neste GAP.

| Objeto ativo | Tipo | Máscara | Resultado |
|---|---|---|---|
| `ZMMR_JAPAN_ORDER` | Programa | `Z{MOD}R_{DESC}` | Confere |
| `ZMMR_JAPAN_ORDER_TOP` | Include | Nome do programa + sufixo (o workbook não tem máscara de include) | Confere |
| `ZMMR_JAPAN_ORDER_CLS` | Include | Nome do programa + sufixo | Confere |
| `ZMMJAPANORDER` | Transação | `Z{MOD}{DESC}` sem tipo | Confere. Task `DS4K900785`. |
| `ZMMM_JAPAN_ORDER` | Classe de mensagem | `Z{MOD}M_{DESC}` | Confere |
| `ZMMG_JAPAN_ORDER` | Grupo de funções | `Z{MOD}G_{DESC}` | Confere |
| `ZMMT_TIPO_PED` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_FORN_ELEG` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_TIPO_ACOR` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_TIPO_LIB` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_ORG_CENTRO` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_DEPARA_UM` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_COD_FIXO` | Tabela | `Z{MOD}T_{DESC}` | Confere |
| `ZMMT_SEQ_PED` | Tabela | `Z{MOD}T_{DESC}` | Confere. Sem SM30, como aprovado. |

Desvio justificado: a spec e a tabela do plano citam `ZMMR_GAP019`, `ZMM019`, `ZMMCL_GAP019` e `ZMMT_GAP019_*`. Os objetos ativos usam os nomes em inglês acima, já aprovados. As abreviações das tabelas (`TIPO_PED`, `FORN_ELEG`, `DEPARA_UM`, `SEQ_PED`) ficaram como no cadastro. A máscara `ZMMT_` está correta.

Os elementos `ZMME_FOREC_*` do mesmo pacote são de outro desenvolvimento. Este GAP não criou `ZMME_*`.
