# Perguntas da análise — GAP038

Leitura em KOMATSU_DS4_110, 14/12/2026. A request DS4K900489 está modificável (status D, usuário FLIMA). Os objetos ativos da etiqueta estão no pacote Z001.

## Q1 — Escopo da change request

A classe `ZCL_EWM_ETQ_RECEB` já imprime a etiqueta em ZPL. O número do aviso (`docno`) é lido e não sai na etiqueta, e não existe QR da inbound. O texto em vermelho da EF pede o número "Inbound:" sem zeros à esquerda, o QR com esse número e a junção das linhas 4 e 5 numa faixa de 12 mm.

A mesma EF, fora do vermelho, ainda descreve formulário Adobe, preço unitário e total, e a classe de mensagens `ZEWM_ETQ`. O código atual imprime peso bruto e líquido no lugar do preço e grava texto livre no log.

Decisão necessária: o plano cobre só o vermelho (inbound, QR e faixa das linhas 4 e 5) e a migração de pacote, ou também preço, Adobe e classe de mensagens?

## Q2 — Pacote de destino

Os objetos ativos (`ZSEWM_ETQ_RECEB`, `ZCL_EWM_ETQ_RECEB`, `ZCL_IM_EWM_ETQ_RECEB` e a implementação `ZCL_EWM_ETQ_RECEB`) estão em `Z001`. A request DS4K900641 criou a hierarquia `ZPKG_TIER1/2/3`. O código usa ABAP clássico de EWM (`/SCWM/HU_READ`, `/SCWM/BINMAT`, ZPL). O pacote clássico de EWM nessa request é `ZPKG_T3_EWM`. `ZPKG_T3_EWM_PSA_LABEL` é o pacote da etiqueta de separação.

Decisão necessária: migrar a etiqueta de recebimento de `Z001` para `ZPKG_T3_EWM`?

## Q3 — Aprovação do layout

A seção 1.4 da EF marca a inclusão da inbound como pendente de aprovação do cliente (frente EWM / key user Komatsu).

Decisão necessária: o desenvolvimento dessa alteração começa com o layout descrito na seção 2.2.1, mesmo com essa pendência?

## Q4 — Request da alteração

A request original DS4K900489 está modificável.

Decisão necessária: a alteração entra na DS4K900489 ou em outra request? Se for outra, informe o número.
