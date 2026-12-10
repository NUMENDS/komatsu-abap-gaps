# Nomenclatura — GAP020

Pacote `ZPKG_T3_MM_PURCHASE_ORDER`. Leitura da `TADIR` e da `DD04T`/`DD04L` em 09/12/2026. Máscaras do workbook Komatsu.

## Objetos do GAP

| Objeto | Tipo | Máscara | Situação |
|---|---|---|---|
| `ZMMR_FORECAST_SEMANAL` | PROG | `Z{MOD}R_{DESC}` | Conforme |
| `ZMM_FORECAST_WEEKLY` | TRAN | `Z{MOD}{DESC}` | Conforme. Nome em inglês, 19 caracteres. O plano tinha `ZMM_FORECAST_SEMANAL` |
| `ZMMM_FORECAST_SEM` | MSAG | `Z{MOD}M_{DESC}` | Desvio justificado. `ZMMM_FORECAST_SEMANAL` tem 21 caracteres; a classe aceita 20 |
| `ZMMT_GAP020_EMP` | TABL | spec, não workbook | Desvio aprovado. As três tabelas SM30 mantêm o nome da especificação |
| `ZMMT_GAP020_TPO` | TABL | spec, não workbook | Desvio aprovado |
| `ZMMT_GAP020_AMB` | TABL | spec, não workbook | Desvio aprovado |
| `ZMME_FOREC_CODE` | DTEL | `Z{MOD}E_{DESC}` | Conforme. Domínio standard `CHAR10` |
| `ZMME_DIR_PATH` | DTEL | `Z{MOD}E_{DESC}` | Conforme. Domínio standard `CHAR255` |
| `ZMME_FORECAST_WKS` | DTEL | `Z{MOD}E_{DESC}` | Conforme. Domínio standard `NUMC2` |

Não há append em tabela standard e não há uso de `ZCL_XX_CONSTANTES`. Os campos de centro publicados são `ZZ1_MATERIAL_REVIEW_PLT`, `ZZ1_MAT_SPEC_REGIME_PLT` e `ZZ1_MAT_RECOF_REGIME_PLT`.

`BUKRS`, `BSART` e `KSCHL` nas tabelas SM30 reutilizam elementos standard. Não foi criada DTEL para eles.

`ZMMCL_FORECAST_ACT`, `ZMMCL_FORECAST_MSAG` e `ZMMR_FORECAST_MSAG` seguem a máscara, mas não fazem parte do plano. São sobra de ativação.

## Textos dos elementos de dados

Os três têm idioma E e P. Nenhum rótulo está vazio.

| Elemento | Idioma | Descrição | Curto | Médio | Longo | Cabeçalho |
|---|---|---|---|---|---|---|
| `ZMME_FOREC_CODE` | E | Komatsu forecast code by company | Forecast | Forecast code | Komatsu forecast code | Komatsu forecast code |
| `ZMME_FOREC_CODE` | P | Codigo Forec da Komatsu por empresa | Forec | Codigo Forec | Codigo Forec da Komatsu | Codigo Forec da Komatsu por empresa |
| `ZMME_DIR_PATH` | E | Forecast file directory | Directory | Server directory | Forecast file directory | Forecast file directory |
| `ZMME_DIR_PATH` | P | Diretorio do arquivo de forecast | Diretorio | Diretorio servidor | Diretorio do arquivo de forecast | Diretorio do arquivo de forecast |
| `ZMME_FORECAST_WKS` | E | Forecast horizon in weeks | Weeks | Forecast horizon | Forecast horizon in weeks | Forecast horizon in weeks |
| `ZMME_FORECAST_WKS` | P | Horizonte do forecast em semanas | Semanas | Horizonte semanas | Horizonte do forecast em semanas | Horizonte do forecast em semanas |

O português está sem acento (`Codigo`, `Diretorio`). Os quatro rótulos existem nos dois idiomas.

A classe `ZMMM_FORECAST_SEM` tem 001 e 002 em E e P.
