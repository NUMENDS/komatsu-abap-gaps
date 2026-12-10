# Build report — GAP020

Objetos ativos no `KOMATSU_DS4_100`, pacote `ZPKG_T3_MM_PURCHASE_ORDER`, request `DS4K900805`.

## Decisões

- A transação entregue é `ZMM_FORECAST_WEEKLY`. O objeto de autorização da SE93 fica em branco. O programa verifica `M_BEST_WRK` e `M_BEST_EKO`, atividade 03.
- As tabelas SM30 mantêm os nomes da especificação. Não usam `ZCL_XX_CONSTANTES`.
- Custom fields lidos pelo programa: `ZZ1_MATERIAL_REVIEW_PLT`, `ZZ1_MAT_SPEC_REGIME_PLT` e `ZZ1_MAT_RECOF_REGIME_PLT`.
- A leitura de `J_1BTXIP1` é a exceção de Clean Core registrada em `03_review/CLEAN_CORE_J_1BTXIP1.md`.

## Desvios

- A faixa firme/forecast do arquivo divide o horizonte ao meio. A especificação não permite zona firme dinâmica e o modelo `1204 (1).xls` não foi fornecido.
- A semana ISO sai no arquivo. No ALV ela aparece só na dica da coluna.

## Testes

ABAP Unit 9/9 em 09/12/2026, evidência em `05_testes/ABAP_UNIT.md` e `06_doc/RT-GAP020.pdf`. O cenário funcional no mandante 110 ficou para depois, por ausência de massa.
