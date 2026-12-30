# Plano de ação — leitura T1 e migração de pacote

Sistema: `KOMATSU_DS4_100`. Data: 29/12/2026.

Decisão vigente em 29/12/2026: nenhum objeto vivo pode permanecer no pacote `Z001`. O destino prioriza T1. T1 continua ABAP Cloud. Objeto que o T1 recusa deve ser modificado para caber em T1, quando houver conversão. Sem conversão possível, se a solução for o T3 do módulo, a execução segue direto. A regra de negócio não muda. A execução continua um objeto por vez.

Este arquivo é o plano.

## Migração de 29/12/2026 — primeiro objeto

Primeiro objeto da fila: IWSG `ZAPI_MM_FORMCOT_0001`. TADIR atual: `Z001`, `DELFLAG` vazio, autor FLIMA. Serviço Gateway `ZAPI_MM_FORMCOT_0001` ativo. Destino T1 do processo FORMCOT: `ZPKG_T1_MM` (não existe `ZPKG_T1_MM_RFQ`). Os 13 pacotes `ZPKG_T1_*` estão em `ZKDB_CLOUD`. Nenhum IWSG vive hoje em pacote T1.

Tentativa T1: CHECK ok depois do desbloqueio. TROCA recusou com E028 no IWSG e no SUSH `C610A329244015F677B418F5F25F2BHT`. TADIR dos dois continua `Z001`.

Versão de linguagem do IWSG: vazia (Standard). `ZPKG_T1_MM` só aceita versão `5`. O helper `ZMMR_CNV_CLOUD` converte só CLAS, DDLS, BDEF, SRVD e SRVB. Não há conversão Cloud para IWSG. A migração deste objeto parou. Não foi para T3.

**Motivo.** O IWSG é Gateway Standard. O T1 Cloud recusa E028. Não existe conversão Cloud para IWSG. O RAP `ZAPI_MM_FORMCOT` já está publicado em T1, mas o Gateway continua ativo, então o IWSG é objeto vivo.

**Solução.** Manter os objetos RAP em T1. Migrar o IWSG e o SUSH `C610A329244015F677B418F5F25F2BHT` para `ZPKG_T3_MM`, o mesmo T3 MM do IWOM FORMCOT. TEST de 29/12: CHECK ok nos dois destinos T3.

**Concluído em 29/12/2026.** O usuário autorizou a migração. IWSG `ZAPI_MM_FORMCOT_0001` migrou de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. A troca completa levou o SUSH `C610A329244015F677B418F5F25F2BHT` junto. TADIR conferido: os dois em `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. Serviço Gateway `ZAPI_MM_FORMCOT_0001` continua ativo. O helper foi restaurado.

**OA2S FORMCOT em 29/12/2026.** O usuário autorizou a migração. OA2S `ZAPI_MM_FORMCOT_0001` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. Tentativa T1: CHECK ok depois do desbloqueio. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para OA2S. TEST T3 para `ZPKG_T3_MM` passou. A atualização migrou o OA2S de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido: `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. O helper foi restaurado.

**SMIM UPDTCOT em 29/12/2026.** O usuário pediu para prosseguir. SMIM `002248379B461FE1B398439E0944501D` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. `SMIMLOIO` confirma pasta MIME viva (`M_FOLDER`). Tentativa T1: CHECK ok depois do desbloqueio. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para SMIM. TEST T3 para `ZPKG_T3_MM` passou. O usuário autorizou T3. A atualização migrou o SMIM de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido: `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. O helper foi restaurado. O próximo objeto só entra quando for pedido.

**UIAD UPDTCOT em 29/12/2026.** O usuário pediu para prosseguir. UIAD `002248379B461FE1B7DFF12B5FB75031` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZMM_UPDTCOT` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. Tentativa T1: CHECK ok depois do desbloqueio. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para UIAD. TEST T3 para `ZPKG_T3_MM` passou. O usuário autorizou T3. A atualização migrou o UIAD de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido: `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. App `ZMM_UPDTCOT` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. WAPA `ZMM_UPDTCOT` permanece em `Z001`. O helper foi restaurado. O próximo objeto só entra quando for pedido.

**WAPA UPDTCOT em 29/12/2026.** O usuário pediu para prosseguir com o próximo. WAPA `ZMM_UPDTCOT` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZMM_UPDTCOT` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. TEST T1: PENDENTE CHECK 9 lock `DS4K900277`. Tentativa T1 ao vivo: desbloqueio de `DS4K900277` (137 objetos) e `DS4K900992` (23 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028` no WAPA e no SMIM `002248379B461FE1B398439E0944501D`. O SMIM já está em `ZPKG_T3_MM`; a troca completa tentou levá-lo junto para T1. Não há conversão Cloud para WAPA. TEST T3 para `ZPKG_T3_MM` passou. O usuário autorizou T3. A atualização migrou o WAPA de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido: WAPA, SMIM e UIAD em `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. App `ZMM_UPDTCOT` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. O helper foi restaurado. O próximo objeto só entra quando for pedido.

**SMIM UPDTPIN em 29/12/2026.** O usuário pediu para prosseguir com o próximo. SMIM `002248379B461FE1B5F820F28B18D030` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. `SMIMLOIO` confirma pasta MIME viva (`M_FOLDER`). Request `DS4K900334`, task `DS4K900335`. TEST T1: PENDENTE CHECK 9 lock `DS4K900335`. Tentativa T1 ao vivo: desbloqueio de `DS4K900335` (235 objetos), `DS4K900993` (6 objetos) e `DS4K900771` (2 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para SMIM. TEST T3 para `ZPKG_T3_PP` passou. O usuário autorizou T3. A atualização migrou o SMIM de `Z001` para `ZPKG_T3_PP` na task `DS4K900335`. TADIR conferido: `ZPKG_T3_PP`, `DELFLAG` vazio, autor FLIMA. Pasta MIME continua viva (`M_FOLDER`). UIAD `002248379B461FE1B6ACFD2977D41030` e WAPA `ZPPUPDTPIN` permanecem em `Z001`. O helper foi restaurado. O próximo objeto só entra quando for pedido.

**UIAD UPDTPIN em 29/12/2026.** O usuário pediu para prosseguir com o próximo. UIAD `002248379B461FE1B6ACFD2977D41030` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZPPUPDTPIN` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. Request `DS4K900334`, task `DS4K900335`. TEST T1: PENDENTE CHECK 9 lock `DS4K900335`. Tentativa T1 ao vivo: desbloqueio de `DS4K900993` (6 objetos), `DS4K900771` (2 objetos) e `DS4K900335` (236 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para UIAD. TEST T3 para `ZPKG_T3_PP` passou. O usuário autorizou T3. A atualização migrou o UIAD de `Z001` para `ZPKG_T3_PP` na task `DS4K900335`. TADIR conferido: UIAD e SMIM em `ZPKG_T3_PP`, `DELFLAG` vazio, autor FLIMA. App `ZPPUPDTPIN` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. WAPA `ZPPUPDTPIN` permanece em `Z001`. O helper foi restaurado. O próximo objeto só entra quando for pedido.

**WAPA UPDTPIN em 29/12/2026.** O usuário pediu para prosseguir. WAPA `ZPPUPDTPIN` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZPPUPDTPIN` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. Request `DS4K900334`, task `DS4K900335`. TEST T1: PENDENTE CHECK 9 lock `DS4K900335`. Tentativa T1 ao vivo: desbloqueio de `DS4K900993` (6 objetos), `DS4K900771` (2 objetos) e `DS4K900335` (237 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028` no WAPA e no SMIM `002248379B461FE1B5F820F28B18D030`. O SMIM já está em `ZPKG_T3_PP`; a troca completa tentou levá-lo junto para T1. Não há conversão Cloud para WAPA. TEST T3 para `ZPKG_T3_PP` passou. O usuário autorizou T3 e pediu para, nos próximos objetos, seguir direto quando a solução for T3. A atualização migrou o WAPA de `Z001` para `ZPKG_T3_PP` na task `DS4K900335`. TADIR conferido: WAPA, SMIM e UIAD em `ZPKG_T3_PP`, `DELFLAG` vazio, autor FLIMA. App `ZPPUPDTPIN` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. O helper foi restaurado.

**SMIM PRECPLAN em 29/12/2026.** SMIM `002248379B461FE1B2FD4F8595EBD01A` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. `SMIMLOIO` confirma pasta MIME viva (`M_FOLDER`). Request `DS4K900271`, task `DS4K900272`. TEST T1: PENDENTE CHECK 9 lock `DS4K900272`. Tentativa T1 ao vivo: desbloqueio de `DS4K900995` (1 objeto), `DS4K900272` (14 objetos) e `DS4K900966` (4 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para SMIM. TEST T3 para `ZPKG_T3_CO` passou. A atualização migrou o SMIM de `Z001` para `ZPKG_T3_CO` na task `DS4K900272`. TADIR conferido: SMIM em `ZPKG_T3_CO`, `DELFLAG` vazio, autor FLIMA. Pasta MIME continua viva (`M_FOLDER`). UIAD `002248379B461FE1B7DF68E53D00D031` e WAPA `ZCO_PRECPLAN` permanecem em `Z001`. O helper foi restaurado.

**UIAD PRECPLAN em 29/12/2026.** UIAD `002248379B461FE1B7DF68E53D00D031` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZCO_PRECPLAN` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. Request `DS4K900271`, task `DS4K900272`. TEST T1: PENDENTE CHECK 9 lock `DS4K900272`. Tentativa T1 ao vivo: desbloqueio de `DS4K900995` (1 objeto), `DS4K900272` (15 objetos) e `DS4K900966` (4 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud para UIAD. TEST T3 para `ZPKG_T3_CO` passou. A atualização migrou o UIAD de `Z001` para `ZPKG_T3_CO` na task `DS4K900272`. TADIR conferido: UIAD e SMIM em `ZPKG_T3_CO`, `DELFLAG` vazio, autor FLIMA. App `ZCO_PRECPLAN` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. WAPA `ZCO_PRECPLAN` permanece em `Z001`. O helper foi restaurado.

**WAPA PRECPLAN em 29/12/2026.** WAPA `ZCO_PRECPLAN` estava em `Z001`, `DELFLAG` vazio, autor FLIMA. App `ZCO_PRECPLAN` vivo no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. Request `DS4K900271`, task `DS4K900272`. TEST T1: PENDENTE CHECK 9 lock `DS4K900272`. Tentativa T1 ao vivo: desbloqueio de `DS4K900995` (1 objeto), `DS4K900272` (16 objetos) e `DS4K900966` (4 objetos), CHECK ok. TROCA recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028` no WAPA e no SMIM `002248379B461FE1B2FD4F8595EBD01A`. O SMIM já está em `ZPKG_T3_CO`; a troca completa tentou levá-lo junto para T1. Não há conversão Cloud para WAPA. TEST T3 para `ZPKG_T3_CO` passou. A atualização migrou o WAPA de `Z001` para `ZPKG_T3_CO` na task `DS4K900272`. TADIR conferido: WAPA, SMIM e UIAD em `ZPKG_T3_CO`, `DELFLAG` vazio, autor FLIMA. App `ZCO_PRECPLAN` continua no `/UI5/APPIDX`, `UI5_REP_ERROR` vazio. O helper foi restaurado.

**BDEF PSA em 29/12/2026.** BDEF `ZSCWM_C_PSALOAD` está em `Z001`, `DELFLAG` vazio, autor DAPRADO. Fonte lida no ADT. Request `DS4K900465`, task `DS4K900466`, as duas de DAPRADO, status D. AMATTOS não tem task nessa request. TEST Cloud: versão atual vazia; `ZPKG_T1_EWM` só permite 5. O helper de conversão não reconstrói a fonte deste BDEF. A migração parou no lock da task de outro usuário. T1 e T3 recusariam CHECK 9 enquanto a task `DS4K900466` permanecer bloqueada. Os 20 leftover FLIMA continuam em `Z001` sem objeto vivo. `Z001` ainda tem 77 linhas vivas.

**Stack DAPRADO em 29/12/2026.** AMATTOS passou a ser dono da task `DS4K900466`. Os 33 objetos DAPRADO saíram de `Z001`. T1: DDLS/STOB `ZSCWM_I_PSALOAD` e `ZSCWM_A_PSALOAD_FILE` convertidos para Cloud e movidos para `ZPKG_T1_EWM`; MSAG `ZSCWM_PSASTAGE` e CLAS `ZCX_SCWM_PSASTAGE` também foram para `ZPKG_T1_EWM`. T3 `ZPKG_T3_EWM`: BDEF/DDLS/DDLX `ZSCWM_C_PSALOAD`; BDEF `ZSCWM_I_PSALOAD`; CLAS `ZBP_SCWM_I_PSALOAD`, `ZCL_SCWM_PSALOAD`, `ZCL_SCWM_PSALOAD_DB`, `ZCL_SCWM_PSALOAD_QUERY`, `ZCL_SCWM_PSALOAD_XLSX`, `ZCL_IM_EWM_SAPCND_ROLLNAME`, `ZEWMCL_PRNT_CCAT_HU`; SRVD `ZSCWM_PSALOAD`; SRVB `ZSCWM_UI_PSALOAD` com G4BA e SUSH; INTF `ZIF_SCWM_PSALOAD`; TABL `ZSCWM_PSALIN` e `ZSCWM_PSAHDR`; FUGR `ZFG_SCWM_PSALOAD` com os dois SUSH; DTEL `ZEWM_LGTYP`; ENHO `ZSCWM_EX_PRNT_CCAT_HU`; SXCI `ZEWM_SAPCND_ROLLNAME`; CTFD `ZEWM_LGTYP`; CTFF `ZHU_LGTYP`; CTCT `ZCUS_KDB_PHUPH`. TADIR conferido. Nenhum objeto DAPRADO vivo permanece em `Z001`.

**CLAS fatura em 29/12/2026.** CLAS `ZCL_IM_IM_INVOICE_UPDATE` está em `Z001`, `DELFLAG` vazio, autor RGRODRIGUES. Fonte lida: BAdI clássica `IF_EX_INVOICE_UPDATE`, SELECT em `MKPF`, `UCCHECK = X`. Tentativa T1 `ZPKG_T1_MM`: PENDENTE classe ativa ainda Standard ABAP. Conversão Cloud não cabe sem mudar a BAdI. Tentativa T3 `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL`: PENDENTE CHECK 9 `TR 243` — `R3TR CLAS ZCL_IM_IM_INVOICE_UPDATE` bloqueados para `DS4K900765` / request `DS4K900503`. Task `DS4K900765` é de ICCHECAN, status D. Task `DS4K900504` da mesma request é de RGRODRIGUES, status D. O helper só desbloqueia task de AMATTOS. TADIR continua `Z001`. A migração parou neste lock.

**Stack fatura em 29/12/2026.** AMATTOS passou a ser dono das tasks `DS4K900765` e `DS4K900504`. CLAS `ZCL_IM_IM_INVOICE_UPDATE` migrou para `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL`. TADIR conferido, `DELFLAG` vazio. Fonte relida: BAdI `IF_EX_INVOICE_UPDATE` intacta. ENHO `ZBADI_INVOICE`: T1 recusou `TK 244` / `E028`; T3 migrou para `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL`. `ENHHEADER-VERSION = A`. SXCI `ZIM_INVOICE_UPDATE`: T1 recusou `EU 539`; T3 migrou para `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL`. TADIR dos três conferido. MSAG `ZMM` parou: CHECK 9 `TR 243` — `R3TR MSAG ZMM` bloqueados para `DS4K900735` / request `DS4K900495`. Task `DS4K900735` é de ICCHECAN, status D. Task `DS4K900496` da mesma request é de RGRODRIGUES, status D, e também trava `ZMM`, `ZEWM`, `ZPP` e `ZSD`. TADIR de `ZMM` continua `Z001`. A migração parou neste lock.

## Remapeamento de 29/12/2026 — os 92 do ADT

Leitura no `KOMATSU_DS4_100`. Nenhum objeto foi movido nesta etapa.

O ADT lista **92** objetos na pasta virtual de `Z001` porque inclui os pacotes filhos (`hasChildrenOfSameFacet`). A TADIR com `DEVCLASS = Z001` e `DELFLAG` vazio continua com **84** objetos. Os 92 se partem assim:

| Pacote TADIR | Quantidade no ADT | Situação |
| --- | --- | --- |
| `Z001` | 53 | Ainda atribuídos a `Z001` |
| `ZPKG_CONSTANTES` | 35 | Já no pacote de processo; o pai do pacote é `Z001` |
| `ZNDS_TOOLS` | 4 | Já no pacote de ferramentas; o pai do pacote é `Z001` |

A TADIR de `Z001` tem 31 objetos que o ADT não mostrou: 21 SMIM, CTCT `ZCUS_KDB_PHUPH`, CTFD `ZEWM_LGTYP`, CTFF `ZHU_LGTYP`, G4BA `ZSCWM_UI_PSALOAD`, STOB `ZSCWM_A_PSALOAD_FILE` e `ZSCWM_I_PSALOAD`, SOTR `Z001`, SXCI `ZEWM_SAPCND_ROLLNAME` e `ZIM_INVOICE_UPDATE`, DEVC `Z001`. Esses 31 entram na migração da TADIR, mesmo fora da lista 92.

`ZPMM` também tem pai `Z001`. Não apareceu nos 92. TADIR vivo: só o DEVC do próprio pacote.

Classes `ZCL_XX_CONSTANTES`, `ZBP_XX_R_GROUP_C` e as classes PSA lidas estão Standard (`REPOSRC-UCCHECK = X`). CDS `ZXX_*` e `ZSCWM_*` estão com `ABAP_LANGUAGE_VERSION` vazio (Standard). Não existe `ZPKG_T1_CA` nem `ZPKG_T2_CA`. Existem `ZPKG_T3_CA` e `ZPKG_T3_UTILITY`.

### Destino dos 53 que o ADT ainda mostra em Z001

| Destino | Qtde | Objetos |
| --- | --- | --- |
| `ZPKG_T3_MM` | 5 | IWSG/OA2S `ZAPI_MM_FORMCOT_0001`; SUSH `C610A329244015F677B418F5F25F2BHT`; UIAD `002248379B461FE1B7DFF12B5FB75031`; WAPA `ZMM_UPDTCOT` |
| `ZPKG_T3_PP` | 0 | SMIM, UIAD e WAPA `ZPPUPDTPIN` já migrados em 29/12 |
| `ZPKG_T3_CO` | 0 | SMIM, UIAD e WAPA `ZCO_PRECPLAN` já migrados em 29/12 |
| `ZPKG_T3_EWM` | 26 | stack PSA/EWM DAPRADO visível no ADT |
| `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL` | 3 | CLAS `ZCL_IM_IM_INVOICE_UPDATE`; ENHO `ZBADI_INVOICE`; MSAG `ZMM` |
| `ZPKG_T3_EWM` (MSAG) | 1 | MSAG `ZEWM` |
| `ZPKG_T3_PP` (MSAG) | 1 | MSAG `ZPP` |
| `ZPKG_T3_SD` | 1 | MSAG `ZSD` |
| `ZPKG_T3_FI` | 6 | CLAS/ENHO J1B e DIFAL; SCP1 de imposto |
| `ZPKG_T3_QM` | 1 | SFPF `ZQUALITY_DEFECT` |
| `ZPKG_T3_CA` | 3 | IWOM/IWSG/SUSH `ZABAP_REPOSITORY_*` |
| bloqueado | 2 | CLAS leftover `ZBP_UPDTPIN`, `ZCL_UPDTPIN_QRY` |

Os 26 do stack EWM no ADT: BDEF `ZSCWM_C_PSALOAD`, `ZSCWM_I_PSALOAD`; CLAS `ZBP_SCWM_I_PSALOAD`, `ZCL_IM_EWM_SAPCND_ROLLNAME`, `ZCL_SCWM_PSALOAD`, `ZCL_SCWM_PSALOAD_DB`, `ZCL_SCWM_PSALOAD_QUERY`, `ZCL_SCWM_PSALOAD_XLSX`, `ZCX_SCWM_PSASTAGE`, `ZEWMCL_PRNT_CCAT_HU`; DDLS `ZSCWM_A_PSALOAD_FILE`, `ZSCWM_C_PSALOAD`, `ZSCWM_I_PSALOAD`; DDLX `ZSCWM_C_PSALOAD`; DTEL `ZEWM_LGTYP`; ENHO `ZSCWM_EX_PRNT_CCAT_HU`; FUGR `ZFG_SCWM_PSALOAD`; INTF `ZIF_SCWM_PSALOAD`; MSAG `ZSCWM_PSASTAGE`; SRVB `ZSCWM_UI_PSALOAD`; SRVD `ZSCWM_PSALOAD`; SUSH `D04664F7E9F9A817C256675CE076FAHT`, `ZSCWM_PSALOAD_SAVE_LINE RF`, `ZSCWM_PSALOAD_STORE RF`; TABL `ZSCWM_PSAHDR`, `ZSCWM_PSALIN`.

### Destino dos 39 que o ADT mostra nos pacotes filhos

Esses 39 já saíram da TADIR de `Z001`. Continuam na árvore porque o pai de `ZPKG_CONSTANTES` e de `ZNDS_TOOLS` é `Z001`. O pacote de processo já existe. Não criar pacote. Não espalhar o app de parâmetros.

| Pacote atual | Destino proposto | Ação |
| --- | --- | --- |
| `ZPKG_CONSTANTES` (35 no ADT; 50 na TADIR) | manter os objetos em `ZPKG_CONSTANTES` | reparentar o pacote de `Z001` para `ZPKG_T3_CA` |
| `ZNDS_TOOLS` (4 no ADT; 5 na TADIR) | manter as 4 estruturas em `ZNDS_TOOLS` | reparentar o pacote de `Z001` para `ZPKG_T3_UTILITY` |
| `ZPMM` (fora dos 92) | pacote vazio, só DEVC | reparentar de `Z001` para `ZPKG_T3_MM` |

Se a decisão for mover objeto em vez de reparentar: constantes Standard vão para `ZPKG_T3_CA`; estruturas `ZUSERTOOLS_*` vão para `ZPKG_T3_UTILITY`. Reparentar preserva o pacote de processo.

### TADIR Z001 que o ADT não listou

| Tipo | Objeto | Destino |
| --- | --- | --- |
| SMIM | `002248379B461FE1B398439E0944501D` (`ZMM_UPDTCOT`) | `ZPKG_T3_MM` |
| SMIM | `002248379B461FE1B5F820F28B18D030` (`ZPPUPDTPIN`) | `ZPKG_T3_PP` |
| SMIM | `002248379B461FE1B2FD4F8595EBD01A` (`ZCO_PRECPLAN`) | `ZPKG_T3_CO` |
| SMIM | 18 hashes sem `SMIMLOIO` | bloqueado; leftover |
| CTCT / CTFD / CTFF / G4BA / STOB / SXCI | custom fields, G4BA, STOB e SXCI do stack EWM | `ZPKG_T3_EWM` |
| SXCI | `ZIM_INVOICE_UPDATE` | `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL` |
| SOTR | `Z001` | `ZPKG_T3_FI` |
| DEVC | `Z001` | container; não se move |

A fila de execução da TADIR `Z001` continua a do remapeamento de 28/12 (itens 34 a 56), um objeto por vez, depois da autorização. Reparentar pacote filho é ação à parte e também espera autorização.

## Remapeamento de 28/12/2026

Leitura no `KOMATSU_DS4_100` depois da migração do IWOM FORMCOT. Nenhum objeto foi movido nesta etapa.

### Já migrados

FLIMA tem 131 objetos ativos em pacotes `ZPKG_*`. Os destinos conferidos incluem RAP Cloud de PRECPLAN, UPDTCOT, FORMCOT, DECLCOMPL e UPDTPIN; IWOM FORMCOT em `ZPKG_T3_MM`; IWOM/IWSG/OA2S/SUSH do SD em `ZPKG_T3_SD`; SUSH `5BEC742916989624DC1AC9F58414CCHT` em `ZPKG_T1_SD`.

Funcionamento conferido nesta leitura:

| Objeto | Estado |
| --- | --- |
| CLAS RAP `ZBP_MM_UPDTCOT`, `ZCL_MM_UPDTCOT_Q`, `ZCL_CO_PRECPLAN_Q`, `ZBP_CO_PRECPLAN`, `ZCL_EWM_ETQ_RECEB` | Sintaxe sem erro |
| CLAS `ZBP_PP_UPDTPIN` | Sintaxe só com aviso (`REFERENCE` antigo e DTEL obsoleto) |
| CLAS FORMCOT `ZCL_MM_FORMCOT_QHDR` / `QITM` | Sintaxe só com aviso de `SY-DATUM` |
| SRVB `ZAPI_MM_UPDTCOT`, `ZAPI_PP_UPDTPIN`, `ZAPI_MM_FORMCOT`, `ZAPI_SD_DECLCOMPL` | Cloud e publicados |
| SRVB `ZAPI_CO_PRECPLAN` | Cloud, `published=false`. Não republicar sem pedido |
| Gateway V2 `ZAPI_MM_FORMCOT` e `ZAPI_SD_DECLCOMPL` | Ativos em `/IWFND/I_MED_SRH` |
| Apps `ZCO_PRECPLAN`, `ZMM_UPDTCOT`, `ZPPUPDTPIN` | ICF existe; `/UI5/APPIDX` sem erro de repositório |
| Adobe `ZMM_AF_FORMCOT` e `ZSD_AF_DECLCOMPL` | Continuam inativos (`FPCONTEXT-STATE = I`). Não ativar sem pedido |
| WDCC `ZCCF2C365F62DCD51EBE24A88F7CEF8B07` e `ZC81F6FE5270FC3E13A9F2FD2F02934107` | TADIR no T2; sem linha em `WDY_CONFIG_DATA` |

Ainda sem prova de execução: teste de tela dos apps Fiori e chamada HTTP do `$metadata` OData.

### Inventário vivo de Z001

TADIR `Z001` com `DELFLAG` vazio: **84** objetos, 8 autores. TADIR `Z001` com `DELFLAG = X`: **206** linhas fantasma até liberar a request. Essas 206 não entram na migração. TADIR não é limpo.

| Autor | Quantidade | Contexto |
| --- | --- | --- |
| FLIMA | 32 | GAP016/032/039: Gateway FORMCOT, apps Fiori e leftover |
| DAPRADO | 33 | Carga PSA EWM, Standard |
| RGRODRIGUES | 7 | BAdI de fatura MM e classes de mensagem |
| PPMARTINEZ | 5 | BAdI de imposto J1B/DIFAL |
| WRSILVA | 3 | Gateway `ZABAP_REPOSITORY` |
| ADFILHO | 2 | Customizing SCP1 de imposto |
| RJORDAO | 1 | Adobe `ZQUALITY_DEFECT` |
| SAP | 1 | DEVC `Z001`, o próprio pacote |

DEVC `Z001` é o container. Não se move.

### Destino proposto

Caminho 2: objeto Standard que o T1 recusa vai para o T3 do módulo. Quando existe pacote de processo no mesmo tier, o destino é o processo. Não criar pacote. Não converter Cloud nesta fila, salvo pedido.

| Ordem | Autor | Tipo | Objeto | Destino | Motivo |
| --- | --- | --- | --- | --- | --- |
| 34 | FLIMA | IWSG | `ZAPI_MM_FORMCOT_0001` | `ZPKG_T3_MM` | Concluído em 29/12; Gateway Standard; T1 recusou E028 |
| 35 | FLIMA | OA2S | `ZAPI_MM_FORMCOT_0001` | `ZPKG_T3_MM` | Concluído em 29/12; T1 recusou E028 |
| 36 | FLIMA | SUSH | `C610A329244015F677B418F5F25F2BHT` | `ZPKG_T3_MM` | Concluído em 29/12; acompanhou o IWSG FORMCOT |
| 37 | FLIMA | SMIM | `002248379B461FE1B398439E0944501D` | `ZPKG_T3_MM` | Concluído em 29/12; T1 recusou E028 |
| 38 | FLIMA | UIAD | `002248379B461FE1B7DFF12B5FB75031` | `ZPKG_T3_MM` | Concluído em 29/12; T1 recusou E028 |
| 39 | FLIMA | WAPA | `ZMM_UPDTCOT` | `ZPKG_T3_MM` | Concluído em 29/12; T1 recusou E028 |
| 40 | FLIMA | SMIM | `002248379B461FE1B5F820F28B18D030` | `ZPKG_T3_PP` | Concluído em 29/12; T1 recusou E028 |
| 41 | FLIMA | UIAD | `002248379B461FE1B6ACFD2977D41030` | `ZPKG_T3_PP` | Concluído em 29/12; T1 recusou E028 |
| 42 | FLIMA | WAPA | `ZPPUPDTPIN` | `ZPKG_T3_PP` | Concluído em 29/12; T1 recusou E028 |
| 43 | FLIMA | SMIM | `002248379B461FE1B2FD4F8595EBD01A` | `ZPKG_T3_CO` | Concluído em 29/12; T1 recusou E028 |
| 44 | FLIMA | UIAD | `002248379B461FE1B7DF68E53D00D031` | `ZPKG_T3_CO` | Concluído em 29/12; T1 recusou E028 |
| 45 | FLIMA | WAPA | `ZCO_PRECPLAN` | `ZPKG_T3_CO` | Concluído em 29/12; T1 recusou E028 |
| 46 | DAPRADO | stack PSA/EWM | 33 objetos | T1 ou T3 EWM | Concluído em 29/12 depois que AMATTOS virou dono de `DS4K900466`. T1: DDLS/STOB I e A, MSAG, ZCX. T3: o restante |
| 47 | RGRODRIGUES | CLAS/ENHO/SXCI | `ZCL_IM_IM_INVOICE_UPDATE`, `ZBADI_INVOICE`, `ZIM_INVOICE_UPDATE` | `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL` | Concluído em 29/12 depois que AMATTOS virou dono de `DS4K900765` e `DS4K900504`. T1 recusou Standard/E028/EU 539 |
| 48 | RGRODRIGUES | MSAG | `ZMM` | `ZPKG_T1_MM` | Concluído em 29/12 depois que AMATTOS virou dono de `DS4K900735` e `DS4K900496`. T1 aceitou a MSAG |
| 49 | RGRODRIGUES | MSAG | `ZEWM` | `ZPKG_T1_EWM` | Concluído em 29/12. T1 aceitou a MSAG |
| 50 | RGRODRIGUES | MSAG | `ZPP` | `ZPKG_T1_PP` | Concluído em 29/12. T1 aceitou a MSAG |
| 51 | RGRODRIGUES | MSAG | `ZSD` | `ZPKG_T1_SD` | Concluído em 29/12. T1 aceitou a MSAG |
| 52 | PPMARTINEZ | CLAS/ENHO | `ZBADI_J1B_EXTEND_TAXES`, `ZCL_IM_BADI_DIFAL_RECALCULATIO`, `ZBADI_DIFAL_RECALCULATION` | `ZPKG_T3_FI` | Concluído em 29/12. T1 recusou Standard/E028 |
| 53 | PPMARTINEZ | SOTR | `Z001` | `ZPKG_T3_FI` | Concluído em 29/12. T1 recusou EU 539 |
| 54 | ADFILHO | SCP1 | 7 objetos de imposto (lista viva na TADIR) | `ZPKG_T3_FI` | Concluído em 29/12 depois que AMATTOS virou dono de `DS4K901013`. T1 recusou E028. TADIR conferido, `DELFLAG` vazio |
| 55 | RJORDAO | SFPF | `ZQUALITY_DEFECT` | `ZPKG_T3_QM` | Concluído em 29/12. T1 recusou E028. Adobe; layout não ativado. TADIR conferido, `DELFLAG` vazio |
| 56 | WRSILVA | IWOM/IWSG/SUSH | `ZABAP_REPOSITORY_MDL_0001_BE`, `ZABAP_REPOSITORY_SRV_0001`, `E4EB6A3D110E85B091B08DD3C16BC0HT` | `ZPKG_T3_CA` | Concluído em 29/12. T1 recusou E028. A troca do IWSG levou o SUSH junto. TADIR conferido, `DELFLAG` vazio |

Os 33 objetos DAPRADO da ordem 46:

BDEF `ZSCWM_C_PSALOAD`, `ZSCWM_I_PSALOAD`; CLAS `ZBP_SCWM_I_PSALOAD`, `ZCL_IM_EWM_SAPCND_ROLLNAME`, `ZCL_SCWM_PSALOAD`, `ZCL_SCWM_PSALOAD_DB`, `ZCL_SCWM_PSALOAD_QUERY`, `ZCL_SCWM_PSALOAD_XLSX`, `ZCX_SCWM_PSASTAGE`, `ZEWMCL_PRNT_CCAT_HU`; CTCT `ZCUS_KDB_PHUPH`; CTFD `ZEWM_LGTYP`; CTFF `ZHU_LGTYP`; DDLS `ZSCWM_A_PSALOAD_FILE`, `ZSCWM_C_PSALOAD`, `ZSCWM_I_PSALOAD`; DDLX `ZSCWM_C_PSALOAD`; DTEL `ZEWM_LGTYP`; ENHO `ZSCWM_EX_PRNT_CCAT_HU`; FUGR `ZFG_SCWM_PSALOAD`; G4BA `ZSCWM_UI_PSALOAD`; INTF `ZIF_SCWM_PSALOAD`; MSAG `ZSCWM_PSASTAGE`; SRVB `ZSCWM_UI_PSALOAD`; SRVD `ZSCWM_PSALOAD`; STOB `ZSCWM_A_PSALOAD_FILE`, `ZSCWM_I_PSALOAD`; SUSH `D04664F7E9F9A817C256675CE076FAHT`, `ZSCWM_PSALOAD_SAVE_LINE RF`, `ZSCWM_PSALOAD_STORE RF`; SXCI `ZEWM_SAPCND_ROLLNAME`; TABL `ZSCWM_PSAHDR`, `ZSCWM_PSALIN`.

Classes PSA e BAdI lidas estão Standard (`REPOSRC-UCCHECK = X`). `ZCL_SCWM_PSALOAD` existe no ADT.

### Bloqueados — não migrar sem decisão

Estes 20 objetos FLIMA continuam na TADIR de `Z001` com `DELFLAG` vazio e não têm objeto vivo para mover. Não recriar. Não limpar TADIR. A regra de zerar `Z001` esbarra neste bloqueio: a linha some quando a request é liberada, ou o objeto precisa ser recuperado.

| Tipo | Objeto | Estado |
| --- | --- | --- |
| CLAS | `ZBP_UPDTPIN` | ADT 404. `SEOCLASS` vazio. `REPOSRC` CP ainda ativo Standard |
| CLAS | `ZCL_UPDTPIN_QRY` | Mesmo estado |
| SMIM | 18 hashes sem linha em `SMIMLOIO` | TADIR leftover. Lista na análise |

Os 18 SMIM leftover:

`002248379B461FE1B0EF6CED56ADD019`, `002248379B461FE1B0EF6D25415B5019`, `002248379B461FE1B0EF92780F477019`, `002248379B461FE1B0EF92780F47F019`, `002248379B461FE1B0EF92780F485019`, `002248379B461FE1B0EF92780F489019`, `002248379B461FE1B0EF92780F48F019`, `002248379B461FE1B0EF92780F493019`, `002248379B461FE1B0EF977122F63019`, `002248379B461FE1B0EFA9E57108D019`, `002248379B461FE1B0EFA9E571093019`, `002248379B461FE1B0EFBD6BA25F9019`, `002248379B461FE1B186CA2C7246D019`, `002248379B461FE1B186CA2C72473019`, `002248379B461FE1B18C04A2897B5019`, `002248379B461FE1B18C1B7B90C11019`, `002248379B461FE1B1A14CD9534C5019`, `002248379B461FE1B1A158F120209019`.

### Fora desta fila de Z001

`$TMP`, key-user e `ZSAP_BASIS` não estão em `Z001`. Continuam fora até pedido.

### Conta da fila nova

| Situação | Quantidade |
| --- | --- |
| Vivos com destino T3 proposto | 63 |
| Leftover sem objeto vivo | 20 |
| DEVC `Z001` | 1 |
| Total vivo em `Z001` | 84 |

A execução começa no item 34, um objeto por vez, depois da autorização. Objetos de outros autores também esperam autorização.

## Regras da execução

1. Um objeto por vez.
2. No objeto atual: conferir TADIR, existência e destino; migrar o pacote; conferir TADIR de novo.
3. Só depois do item atual fechado, passar ao próximo.
4. A regra de negócio permanece. Não alterar fonte, layout Adobe nem publicação de serviço.
5. T1 continua `PACKAGE_KIND = 5`. Não mudar a linguagem do pacote.
6. Não migrar `DELFLAG = X`. Não limpar TADIR. Não recriar leftover.
7. Objeto Standard que o T1 recusa com E028 vai para o T3 do módulo ou do processo.
8. Se ADT devolver 404, E028 no destino T3, ou o tipo não puder ser movido, parar e registrar.
9. `$TMP` e key-user não entram nesta fila de `Z001`.
10. CDS sucessora só entra no código depois de confirmar existência, campos e liberação C1 no DS4. Esta fila de pacote não remodela leitura.

Ordem de cada item:

| Passo | O que fazer | Pronto quando |
| --- | --- | --- |
| A | Ler o objeto e as CDS candidatas | Campos equivalentes confirmados |
| B | Trocar a leitura clássica pela leitura T1 | Mesmos filtros, mesmos campos de saída, mesma regra |
| C | Ativar em ABAP for Cloud Development | Versão ativa Cloud, ATC do objeto sem erro de tabela não liberada |
| D | Migrar o pacote para o destino T1 | TADIR no pacote destino |
| E | Seguir para o próximo objeto | Item atual fechado |

## Mapa de leitura

| Leitura atual | Leitura T1 candidata | Confirmado no DS4 |
| --- | --- | --- |
| `EKKO` com `BSTYP = 'A'` | `ZMM_I_FORMCOT_RFQ` | Wrapper T2 C1 em `ZPKG_T2_MM`. Expõe `PurchasingDocument`, `PurchasingDocumentDate`, `Supplier`, `CorrespncExternalReference`, `DocumentCurrency`. Filtro `BSTYP = 'A'` |
| `EKPO` de cotação | `ZMM_I_FORMCOT_RFQ_ITM` | Wrapper T2 C1 em `ZPKG_T2_MM`. Expõe texto, `LOEKZ`, material, `NetPriceAmount` e `DocumentCurrency`. A classe mantém `LOEKZ <> 'L'` e material preenchido |
| `LFA1-NAME1` | `I_Supplier-OrganizationBPName1` | CDS existe. `SupplierName` junta nome 1 e 2 e mudaria o texto |
| `MARA` (`AESZN`, `NTGEW`, `GEWEI`) | `I_Product` | CDS existe |
| `MAKT` | `I_ProductDescription` | CDS existe |
| `AUSP` + `CABN` | `I_ClfnObjectCharcValue` + `I_ClfnCharacteristic` | CDS existem |
| `INOB` | `I_ClfnObjectCharcValue` + `I_Batch` | `I_ClfnObjectTP` não é C1. Cabeçalho da característica + material do lote pelo CUOBJ |
| `KLAH` | `I_ClfnClass` | CDS existe |
| `STPO` / `STAS` / `MAST` / `STKO` | `I_BillOfMaterialItemDEX_3` + `I_MaterialBOMLink` + `ZMM_I_FORMCOT_BOM` | Item C1 preserva `STAS-LKENZ` e `MENGE`. Wrapper T2 C1 do cabeçalho expõe `BOMIsArchivedForDeletion`, `HeaderValidityStartDate` e `BOMHeaderQuantityInBaseUnit` |
| `MATDOC` movimento 101/102 | `I_MaterialDocumentItem_2` | CDS existe |
| `AFPO` | `I_ManufacturingOrderItem` | CDS existe |
| `MCHA` | `I_BatchPlantTP_2` | Nível de lote do DS4 é 1. `I_Batch` devolve `Plant` em branco |
| `CONVERSION_EXIT_ALPHA_*` / `MATN1_*` | Conversão ALPHA / material compatível com Cloud | Confirmar na execução |
| `/SCWM/HU_READ` | API/CDS liberada de UC EWM | Em 28/12/2026 não há sucessora C1 com Cloud X. `I_EWM_HANDLINGUNITHDR_2` está RELEASED sem Cloud X. `I_HANDLINGUNITHEADER`/`I_HANDLINGUNITITEM` são C1 Cloud X, mas leem `VEKP`/`VEPO` |
| `/SCWM/BINMAT` | CDS liberada de posição fixa EWM | Em 28/12/2026 nenhuma CDS C1 com nome `FIXEDBIN` ou `BINMAT`. `I_EWM_FIXEDBINASSIGNMENT` existe e não está C1 |

## Fila de execução

Começar pelo item 1. Não pular para o serviço enquanto a classe query não estiver Cloud e no T1.

### Bloco 1 — GAP016 FORMCOT, leitura clássica

Destino: `ZPKG_T1_MM`. Pacote atual: `Z001`. Os APIS `ZI_MM_FORMCOT_HDR`/`ITM` já estão em `ZPKG_T1_MM`.

#### 1. CLAS `ZCL_MM_FORMCOT_QHDR`

Leitura a alterar:

| Método | Hoje | T1 |
| --- | --- | --- |
| `select` | `EKKO` `EBELN`/`BEDAT`/`LIFNR`/`IHREZ`, `BSTYP = 'A'` | `ZMM_I_FORMCOT_RFQ` |
| `select` | `LFA1-NAME1` | `I_Supplier-OrganizationBPName1` |
| `select` | `EKPO-TXZ01`, item não eliminado, material preenchido, primeiro `EBELP` | `ZMM_I_FORMCOT_RFQ_ITM` |
| `select` / `char_read` | `INOB` `OBTAB = 'EKKO'` | `I_ClfnObjectClass` |
| `char_read` | `AUSP` + `CABN`, `MAFID = 'O'` | `I_ClfnObjectCharcValue` + `I_ClfnCharacteristic` |

Manter: filtro da cotação, ano fiscal, datas `ZMM_FORMCOT_DT_MO`/`DT_DGF`/`DT_MP`, conversão de data da característica, retorno vazio quando a cotação não existe.

**Concluído em 22/12/2026.** Wrapper T2 autorizado porque as CDS C1 de RFQ da SAP não preservam `BSTYP = 'A'`, `LIFNR`, `IHREZ` e `LOEKZ`. `ZMM_I_FORMCOT_RFQ` e `ZMM_I_FORMCOT_RFQ_ITM` estão ativas em `ZPKG_T2_MM`, C1 `RELEASED`, uso Cloud `X`. A classe lê essas wrappers, `I_Supplier` e as CDS de classificação, com `WITH PRIVILEGED ACCESS` nas CDS `#CHECK`/`#MANDATORY` para manter a leitura original sem checagem extra. UCCHECK ativo `5`. TADIR `ZPKG_T1_MM`. Sintaxe Cloud só com aviso de `SY-DATUM`.

A regra 8 permanece para os próximos itens: sucessora C1 da SAP primeiro; wrapper só com autorização.

#### 2. CLAS `ZCL_MM_FORMCOT_QITM`

Leitura a alterar:

| Método | Hoje | T1 |
| --- | --- | --- |
| `select` | `EKKO-WAERS`, `BSTYP = 'A'` | `ZMM_I_FORMCOT_RFQ` |
| `select` | `EKPO` `EBELP`/`MATNR`/`TXZ01`/`NETPR`/`LOEKZ` | `ZMM_I_FORMCOT_RFQ_ITM` |
| `select` | `MARA` revisão, peso, unidade | `I_Product` |
| `select` | `MAKT` no idioma de logon; se vazio, `TXZ01` | `I_ProductDescription`; se vazio, texto do item |
| `select` / `char_read` | características do material (`KLART = '001'`) e do item (`INOB` `EKPO`) | classificação T1 |
| `models_of` | where-used de BOM `STPO`/`STAS`/`MAST`/`STKO`, nível até 12 | `I_BillOfMaterialItemDEX_3`, `I_MaterialBOMLink` e `ZMM_I_FORMCOT_BOM` |
| `produced_qty` | `MATDOC` 101 e 102, `KZBEW = 'F'`, intervalo do ano | `I_MaterialDocumentItem_2` |

Manter: item eliminado fora, material vazio fora, preço e custo iguais a `NETPR`, demanda anual = quantidade por máquina × produção, concatenação dos modelos com ` / `.

Depois: ativar Cloud e migrar para `ZPKG_T1_MM`.

**Concluído em 22/12/2026.** Wrapper T2 de BOM autorizado porque as CDS C1 de cabeçalho da SAP não preservam `STKO-LOEKZ` sem filtro extra. `ZMM_I_FORMCOT_BOM` está ativa em `ZPKG_T2_MM`, C1 `RELEASED`, uso Cloud `X`, e expõe `BOMIsArchivedForDeletion`, `HeaderValidityStartDate` e `BOMHeaderQuantityInBaseUnit` sem `WHERE`. As wrappers de RFQ foram reativadas com `DocumentCurrency` e `NetPriceAmount`. A classe lê essas wrappers, `I_Product`, `I_ProductDescription`, as CDS de classificação, `I_BillOfMaterialItemDEX_3`, `I_MaterialBOMLink` e `I_MaterialDocumentItem_2`, com `WITH PRIVILEGED ACCESS` nas CDS `#CHECK`/`#MANDATORY`. UCCHECK ativo `5`. TADIR `ZPKG_T1_MM`. Sintaxe Cloud só com aviso de `SY-DATUM`.

#### 3. DDLS `ZI_MM_FORMCOT_HDR` e STOB

A CDS é custom entity implementada pela classe do item 1. Não muda a regra. Converter para Cloud depois da classe ativa Cloud. Migrar DDLS e STOB para `ZPKG_T1_MM`.

**Concluído em 22/12/2026.** `NAME1` não é C1; `SupplierName` passou a `NAME1_A` (CHAR 30, mesmo domínio TEXT30). A conversão Cloud da custom entity só ativou depois de devolver `ZCL_MM_FORMCOT_QHDR` para `Z001`. Versão ativa Cloud `5`. DDLS, STOB e a classe voltaram para `ZPKG_T1_MM`. C1 `RELEASED`, uso Cloud `X`. Ativação só com aviso de `P_FiscalYear` não usado. Sintaxe da QHDR só com aviso de `SY-DATUM`.

#### 4. DDLS `ZI_MM_FORMCOT_ITM` e STOB

Mesmo critério do item 3, depois da classe do item 2.

**Concluído em 22/12/2026.** A CDS de item não usa `NAME1`; os elementos de dados `EBELN`, `EBELP`, `MATNR`, `MAKTX`, `AESZN`, `GEWEI`, `WAERS` e `GJAHR` já estavam C1 `RELEASED` com uso Cloud `X`. A conversão Cloud da custom entity só ativou depois de devolver `ZCL_MM_FORMCOT_QITM` para `Z001`. Versão ativa Cloud `5`. DDLS, STOB e a classe voltaram para `ZPKG_T1_MM`. C1 `RELEASED`, uso Cloud `X`. Ativação só com aviso de `P_FiscalYear` não usado. ATC Cloud da CDS e da QITM sem finding. Fonte da CDS inalterada.

#### 5. SRVD `ZAPI_MM_FORMCOT`

Converter para Cloud depois das duas CDS. Migrar para `ZPKG_T1_MM`.

**Concluído em 22/12/2026.** Fonte reconstruída com as mesmas exposições `Header`/`Item` e as anotações `EndUserText.label` e `ObjectModel.leadingEntity.name`. Versão ativa Cloud `5`. Fonte inalterada. ATC Cloud sem finding. TADIR `ZPKG_T1_MM` na task `DS4K900277`.

#### 6. SRVB `ZAPI_MM_FORMCOT`

Converter para Cloud depois do SRVD. Migrar para `ZPKG_T1_MM`. Manter o binding OData V2 UI já existente.

**Concluído em 22/12/2026.** Binding OData V2 UI mantido (`srvb:version="V2"`, `category="0"`), `published=true`, descrição `Formulario de cotacao OData V2`. A primeira ativação Cloud falhou com `Usage of ZAPI_MM_FORMCOT not permitted` porque o SRVD já estava em `ZPKG_T1_MM`. O SRVD voltou temporariamente para `Z001`, o SRVB ativou Cloud, e os dois voltaram para `ZPKG_T1_MM` na task `DS4K900277`. ATC Cloud sem finding. TADIR SRVD e SRVB em `ZPKG_T1_MM`.

#### 7. Gateway FORMCOT

`IWMO` / `IWSV` / `IWVB` / `IWOM` / `IWSG` / `OA2S` de `ZAPI_MM_FORMCOT`. Migrar depois do SRVB Cloud, no mesmo critério já usado no SD. Os tipos que ainda recusarem E028 ficam registrados neste item.

**Concluído em 23/12/2026.** Mesmo critério do SD. `IWMO` `ZAPI_MM_FORMCOT 0001`, `IWSV` `ZAPI_MM_FORMCOT 0001` e `IWVB` `ZAPI_MM_FORMCOT_VAN 0001` migraram para `ZPKG_T1_MM` na task `DS4K900277`. `IWOM` `ZAPI_MM_FORMCOT_0001_BE`, `IWSG` `ZAPI_MM_FORMCOT_0001` e `OA2S` `ZAPI_MM_FORMCOT_0001` recusaram `TK 244` / `ABAP_LANGUAGE_VRSN E028` e permanecem em `Z001`. A troca do `IWSG` também listou o `SUSH` `C610A329244015F677B418F5F25F2BHT` com o mesmo E028.

**IWOM FORMCOT em 28/12/2026.** O usuário pediu a próxima atividade e autorizou a migração de pacote. `IWOM` `ZAPI_MM_FORMCOT_0001_BE` estava em `Z001` com `DELFLAG` vazio, autor FLIMA. T1 Cloud recusa esse tipo com E028. O TEST do caminho 2 para `ZPKG_T3_MM` passou. A atualização migrou o IWOM de `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido: `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. IWSG, OA2S e SUSH FORMCOT permanecem em `Z001`. T1 permanece `PACKAGE_KIND = 5`. O helper foi restaurado. Restam 32 objetos FLIMA ativos em `Z001`. O próximo objeto só entra quando for pedido.

#### 8. SUSH `C610A329244015F677B418F5F25F2BHT`

Confirmar se pertence ao FORMCOT ou ao app UPDTCOT. Migrar para `ZPKG_T1_MM` só depois do serviço correspondente estar em T1.

**Concluído em 23/12/2026.** O `SUSH` `9CFB32830FDB528BE1BCDD5485C69AHT` do app UPDTCOT já está em `ZPKG_T1_MM`. Este hash permanece em `Z001`, autor FLIMA, travado na task `DS4K900277`. Na execução do item 7, a troca do `IWSG` `ZAPI_MM_FORMCOT_0001` listou este `SUSH` com `E028`. O objeto pertence ao Gateway FORMCOT. A tentativa isolada de migrar para `ZPKG_T1_MM` recusou de novo `TK 244` / `ABAP_LANGUAGE_VRSN E028`. TADIR permanece `Z001`. O `IWSG` FORMCOT correspondente continua em `Z001`.

### Bloco 2 — GAP039 Carga PIN

Destino: `ZPKG_T1_PP`. Pacote atual: `Z001`.

#### 9. CLAS `ZBP_PP_UPDTPIN`

A lógica já usa CDS em vários pontos (`I_ManufacturingOrder`, `I_BatchTP_2`, `R_ProdnOrdItemSerialNumberTP`). Falta a leitura clássica das implementações locais:

| Método | Hoje | T1 |
| --- | --- | --- |
| `where_used_charc` | `CABN`, `AUSP`, `INOB`, `MCHA` | `I_ClfnCharacteristic`, `I_ClfnObjectCharcValue`, `I_Batch`, `I_BatchPlantTP_2` |
| `find_ord_item` | `AFPO-POSNR` | `I_ManufacturingOrderItem` |
| leitura de característica do lote | `CABN-ATINN` | `I_ClfnCharacteristic` |
| atribuição de classe do lote | `KLAH`, `CABN` | `I_ClfnClass`, `I_ClfnCharacteristic` |
| `where_used_order` / `read_serials` | `R_ProdnOrdItemSerialNumberTP` | `I_MfgOrderItemSerialNumber` com `ManufacturingOrderCategory = '10'` |
| `format_order` / `format_material` / `format_batch` / unformat | `CONVERSION_EXIT_ALPHA_*` e `MATN1_*` | conversão Cloud com o mesmo preenchimento de zeros e o mesmo formato de material |

Manter: classe `Z_KDB_LOTE`, características `Z_KDB_PIN` / `Z_KDB_N_SERIE_MOTOR` / `Z_KDB_DATA_PRODUCAO`, limite de 10 ordens, recorte de `MCH1`/`MCHA`, mensagens atuais.

Depois: ativar Cloud e migrar para `ZPKG_T1_PP`.

**Concluído em 28/12/2026.** As CDS `ZA_PP_UPDTPIN_*` e `ZC_PP_UPDTPIN` (DDLS e STOB) voltaram temporariamente para `Z001`. A classe ativou Cloud, migrou para `ZPKG_T1_PP` e as CDS voltaram ao T1. UCCHECK ativo do CP `5`. TADIR `ZPKG_T1_PP`. ATC Cloud sem finding. Depois do item 10, a sintaxe Cloud da classe ficou só com aviso (`REFERENCE` antigo e DTEL `CHAR1`/`CHAR10`/`CHAR12`/`CHAR40`/`DATS`). As CDS ZA/ZC continuam sem C1.

#### 10. BDEF `ZC_PP_UPDTPIN`

Converter para Cloud depois da classe do item 9. Migrar para `ZPKG_T1_PP`. A CDS `ZC_PP_UPDTPIN` e o STOB já estão em T1.

**Concluído em 28/12/2026.** A primeira conversão Cloud recusou as BDEF abstract `ZA_PP_UPDTPIN_*` e a classe `ZBP_PP_UPDTPIN` porque esses objetos já estavam em `ZPKG_T1_PP`. As 19 CDS/STOB, as 5 BDEF abstract, a BDEF `ZC_PP_UPDTPIN` e a classe voltaram temporariamente para `Z001`. A BDEF ativou Cloud com a mesma behavior (`ActionCheck`/`ActionSave`, parâmetro `ZA_PP_UPDTPIN_REQ`, resultado `[1] ZA_PP_UPDTPIN_RSP`). Versão `5`. Os 45 objetos voltaram para `ZPKG_T1_PP`. TADIR BDEF/DDLS/STOB/CLAS em `ZPKG_T1_PP`. ATC Cloud da BDEF e da classe sem finding.

#### 11. CLAS `ZBP_UPDTPIN`

ADT devolve 404. `WBCROSSGT` mostra leitura já em `I_ManufacturingOrder`, `I_ManufacturingOrderItem`, `I_Batch`, `I_Product`, `I_Plant` e `ZCE_UPDTPIN`. Na execução: recuperar a fonte, confirmar que não há tabela clássica, ativar Cloud e migrar para `ZPKG_T1_PP`.

Dependência fora da lista FLIMA: `ZCE_UPDTPIN` (DDLS/BDEF) ainda em `Z001`. Não migrar esse extra sem autorização. Se o T1 recusar a classe por causa dessa dependência, parar e registrar.

**Bloqueado em 28/12/2026.** ADT continua 404 (`Resource CLASS zbp_updtpin does not exist`). TADIR `Z001`, `DELFLAG` vazio, REPOSRC ativo UCCHECK `X`. O helper `ZMMR_CNV_CLOUD` leu UCCHECK `X` e, na atualização, levantou `EXCECAO Classe ZBP_UPDTPIN não existe`. A classe permanece em `Z001`. Recuperar o objeto no ADT/SE24 é etapa manual.

**Leftover em 28/12/2026.** Autorização do usuário: a classe não deveria existir no app atual. É leftover do RAP antigo de `ZCE_UPDTPIN`. Saiu da fila. Não recriar. Não limpar TADIR. O app PIN usa `ZBP_PP_UPDTPIN`.

#### 12. CLAS `ZCL_UPDTPIN_QRY`

ADT 404. `WBCROSSGT` mostra query provider de `ZCE_UPDTPIN`, sem tabela clássica. Mesmo critério do item 11.

**Bloqueado em 28/12/2026.** ADT 404. TADIR `Z001`, `DELFLAG` vazio. `ZMMR_CNV_CLOUD` levantou `EXCECAO Classe ZCL_UPDTPIN_QRY não existe`. A classe permanece em `Z001`. Recuperar o objeto no ADT/SE24 é etapa manual.

**Leftover em 28/12/2026.** Mesma autorização do item 11. Saiu da fila. Não recriar. Não limpar TADIR.

### Bloco 3 — objetos já em pacote T3

Estes já foram migrados para T3. A decisão atual pede leitura T1 e destino T1. Cada um entra na fila depois dos blocos 1 e 2, um por vez.

#### 13. TABL `ZSMM_FORMCOT_HDR`

Pacote atual: `ZPKG_T3_MM_RFQ`. Destino T1: `ZPKG_T1_MM`. Converter a estrutura para Cloud, se o T1 exigir, e migrar. O Adobe `ZMM_AF_FORMCOT` continua no T3 enquanto o tipo SFPF não entrar em T1.

**Bloqueado em 28/12/2026.** Estrutura ativa (`DD02L-AS4LOCAL = A`), `TABCLASS = INTTAB`, versão de linguagem em branco (Standard). Fonte: `ebeln`, `bedat`, `lifnr`, `name1`, `projet`, `titulo`, `gjahr`, `dt_mobra`, `dt_dgf`, `dt_mp`. `ZMMR_CNV_CLOUD` em teste: T1 MM só permite versão `5`. O helper não converte TABL. A troca de pacote recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. TADIR permanece `ZPKG_T3_MM_RFQ`. `NAME1` não foi trocado. Item 14 não começou.

**Concluído em 28/12/2026.** O campo `NAME1` passou a `NAME1_A`. A estrutura foi convertida para Cloud (`DD02L-ABAP_LANGUAGE_VERSION = 5`, `AS4LOCAL = A`, sem versão inativa). Fonte: `ebeln`, `bedat`, `lifnr`, `name1` (`NAME1_A`), `projet`, `titulo`, `gjahr`, `dt_mobra`, `dt_dgf`, `dt_mp`. A troca de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` passou na task `DS4K900277`. TADIR `ZPKG_T1_MM`, `DELFLAG` vazio. `DWINACTIV` vazio. O check ADT de TABL não processa objeto sem versão inativa. Item 14 não começou.

#### 14. TABL `ZSMM_FORMCOT_POS`

Mesmo critério do item 13.

**Concluído em 28/12/2026.** Estrutura ativa (`DD02L-AS4LOCAL = A`), versão de linguagem em branco (Standard), pacote `ZPKG_T3_MM_RFQ`. Os data elements `EBELP`, `MATNR`, `MAKTX`, `AESZN`, `GEWEI` e `WAERS` estão C1 RELEASED com Cloud X. `CHAR10`, `TEXT40` e `TEXT255` estão C1 DEPRECATED com Cloud X e permaneceram. Os campos `abap.dec(13,3)` permaneceram. A estrutura foi convertida para Cloud (`DD02L-ABAP_LANGUAGE_VERSION = 5`, `AS4LOCAL = A`, sem versão inativa). Fonte com os 26 campos originais. A troca de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` passou na task `DS4K900277`. TADIR `ZPKG_T1_MM`, `DELFLAG` vazio. `DWINACTIV` vazio. O check ADT de TABL não processa objeto sem versão inativa. Item 15 permanece em T3 por decisão de 28/12/2026.

#### 15. CLAS `ZCL_EWM_ETQ_RECEB`

Pacote atual: `ZPKG_T3_EWM`. Destino confirmado em 28/12/2026: `ZPKG_T3_EWM`.

Leitura que impediu o T1:

| Hoje | T1 |
| --- | --- |
| `/SCWM/HU_READ` | API/CDS liberada de UC |
| `/SCWM/BINMAT` `LGPLA` | CDS liberada de posição fixa |
| `RSPO_SR_OPEN` / `WRITE_BINARY` / `CLOSE` | saída de spool compatível com Cloud, mesmo conteúdo ZPL |

Já lê CDS: `I_EWM_InbDeliveryItem`, `I_Product`, `I_ProductDescription`, `I_DeliveryDocumentItem`, `I_DeliveryDocument`, `I_PurchaseOrderAPI01`, `I_Supplier`, `I_PurchaseOrderItemAPI01`, `I_EWM_PlantStorLocMapToWhse`, `I_ProductPlantBasic`, `I_ProductUnitsOfMeasure`, `I_EWM_ProductWarehouse`, `ZMM_I_PO_ITEM_REVLV`.

Manter a regra da etiqueta. SXCI e BAdI clássica não entram em T1 só com troca de SELECT. Se o enhancement clássico impedir o T1, parar neste item.

**Parado em 28/12/2026.** Classe ativa Standard (`REPOSRC-UCCHECK = X`), TADIR `ZPKG_T3_EWM`, `DELFLAG` vazio. A fonte não foi alterada e o pacote não foi migrado. `/SCWM/HU_READ` não tem sucessora C1 com Cloud X. `/SCWM/BINMAT` não tem CDS C1. `RSPO_SR_OPEN`, `RSPO_SR_WRITE_BINARY`, `RSPO_SR_CLOSE` e `UNIT_OF_MEASURE_SAP_TO_ISO` não estão C1. `EXECUTE` usa `/SCWM/CL_HU_PPF`, `CL_PARTNER_PPF`, `IF_SWJ_PPF_CONTAINER` e `CL_LOG_PPF`, nenhum C1. As estruturas `ZSEWM_PPFRTAG` e `ZSEWM_ETQ_RECEB` estão Standard. `ZCL_XX_CONSTANTES` está Standard e sem C1. `ZMM_I_PO_ITEM_REVLV` não está C1. O enhancement clássico impede o T1.

**Decisão em 28/12/2026.** O usuário confirmou manter em `ZPKG_T3_EWM`. A classe, a implementação `ZCL_IM_EWM_ETQ_RECEB`, as estruturas `ZSEWM_*`, a classe de mensagem e o SXCI permanecem no T3. Sem conversão Cloud e sem troca de pacote. Item 16 sai da fila de T1 pelo mesmo motivo.

#### 16. CLAS `ZCL_IM_EWM_ETQ_RECEB`

Mesmo pacote do item 15. Destino confirmado em 28/12/2026: `ZPKG_T3_EWM`. Sem conversão Cloud e sem troca de pacote.

#### 17. CLAS `ZCL_ZMM_RFQ_INT_FDP_DPC_EXT`

Pacote atual: `ZPKG_T3_MM_RFQ`. A leitura já usa `I_RequestForQuotationItemTP` e `ZMM_I_MATERIAL_REVISION`. Falta `CONVERSION_EXIT_MATN1_INPUT`. O tipo SEGW (`IWPR` e classes geradas) não entra em T1. Na execução: ajustar a conversão se a classe for para Cloud; o stack SEGW permanece T3 até haver modelagem RAP equivalente, sem mudar a regra da revisão.

**Parado em 28/12/2026.** ADT 404. TADIR `ZPKG_T3_MM_RFQ` com `DELFLAG = X`. Sem linha em `SEOCLASS`. A classe e o stack SEGW `ZMM_RFQ_INT_FDP` (IWPR, classes `ZCL_ZMM_RFQ_INT_FDP_*`, IWOM/IWSG/IWSV/IWMO) estão eliminados. A exclusão está na request aberta `DS4K900804` (`TRSTATUS = D`, usuário `ICCHECAN`, 22/12/2026). A classe não foi recriada e o TADIR não foi limpo.

**Leftover em 28/12/2026.** A classe não entra em fluxo vivo. Os Adobe `ZMMS_RFQ_EXTERNAL` e `ZZ1_AF_RFQ_INTERNAL` usam FDP standard. A revisão do item sai da BAdI key-user `ZZ1_MM_RFQ_ITEM_REV_KU` lendo `ZMM_I_MATERIAL_REVISION`. O usuário autorizou seguir no item 18. A classe não foi recriada e o TADIR não foi limpo.

#### 18. SFPF `ZMM_AF_FORMCOT`, `ZSD_AF_DECLCOMPL`, `ZMMS_RFQ_EXTERNAL`, `ZZ1_AF_RFQ_INTERNAL`

Pacotes atuais: `ZPKG_T3_MM_RFQ` e `ZPKG_T3_SD`. Adobe Form não é objeto ABAP Cloud. A leitura do formulário FORMCOT já sai das CDS `ZI_MM_FORMCOT_*`. Estes itens ficam no T3 até existir caminho T1 para SFPF. Não alterar layout nem regra do PDF neste plano.

**Confirmado em 28/12/2026.** Os quatro SFPF existem, `DELFLAG` vazio, e já estão no T3: `ZMM_AF_FORMCOT` e `ZMMS_RFQ_EXTERNAL` e `ZZ1_AF_RFQ_INTERNAL` em `ZPKG_T3_MM_RFQ`; `ZSD_AF_DECLCOMPL` em `ZPKG_T3_SD`. Sem troca de pacote, sem alteração de layout e sem ativação. `ZMM_AF_FORMCOT` lê `ZAPI_MM_FORMCOT` (SRVB publicado, Cloud, `ZPKG_T1_MM`; CDS `ZI_MM_FORMCOT_HDR`/`ITM` no mesmo T1). `ZSD_AF_DECLCOMPL` lê `ZAPI_SD_DECLCOMPL` (SRVB publicado, Cloud, `ZPKG_T1_SD`; CDS `ZI_SD_DECLCOMPL_HDR`/`ITM` no mesmo T1). `ZMMS_RFQ_EXTERNAL` está ativo (`FPCONTEXT-STATE = A`) com `FDP_EA_REQUEST_FOR_QUOTATION_SRV`. `ZZ1_AF_RFQ_INTERNAL` está ativo com `FDP_EA_REQST_FOR_QUOT_INT_SRV`. `ZMM_AF_FORMCOT` e `ZSD_AF_DECLCOMPL` continuam inativos (`FPCONTEXT-STATE = I` e `DWINACTIV`). `ZZ1_RFQ_INTERNAL` fica em `TEST_YY_KEY_USER_LOCAL` e não entra nesta fila.

#### 19. SEGW `ZFDP_QM_DEFECT` e SICF

Pacote atual: `ZPKG_T3_QM`. Tipo clássico. Sem leitura ABAP própria na lista FLIMA além do projeto SEGW. Permanece T3 até modelagem RAP equivalente.

**Confirmado em 28/12/2026.** IWPR `ZFDP_QM_DEFECT` e SICF `DS410000000001200O2TMQPDL0AXGC2ZZH2Y8XW1` estão em `ZPKG_T3_QM` com `DELFLAG` vazio. O projeto SEGW existe em `/IWBEP/I_SBD_PR`. Sem troca de pacote e sem conversão Cloud. As classes `ZCL_ZFDP_QM_DEFECT_*` estão ADT 404, `SEOCLASS` vazio e TADIR `Z001` com `DELFLAG = X`. IWMO/IWSV/IWOM/IWSG do mesmo stack também estão `DELFLAG = X` em `Z001`. O serviço não está em `/IWFND/I_MED_SRH` nem em `/IWBEP/I_MGW_SRH`. O SICF não tem linha em `ICFSERVICE`. Os Adobe `QM_DEFECT_OVERVIEW_08` e `ZZ1_QM_DEFECT_OVERVIEW_08` estão ativos e usam o FDP standard `FDP_QM_DEFECT_SRV`. As classes não foram recriadas e o TADIR não foi limpo.

#### 20. SXCI `ZCL_EWM_ETQ_REC`, `ZCL_EWM_PPFRTAG`, `ZCL_EWM_ETQ_RECEB`

Pacote atual: `ZPKG_T3_EWM`. Enhancement clássico. Permanece T3 enquanto a BAdI não tiver sucessor liberado usado no mesmo fluxo.

**Confirmado em 28/12/2026.** Os três SXCI estão em `ZPKG_T3_EWM` com `DELFLAG` vazio. Sem troca de pacote e sem conversão Cloud. A BAdI viva é `ZCL_EWM_ETQ_RECEB`: `SXC_ATTR-ACTIVE = X`, exit `EXEC_METHODCALL_PPF`, filtro `ZEWM_ETQ_RECEB`, classe `ZCL_IM_EWM_ETQ_RECEB`. `EXEC_METHODCALL_PPF` e `IF_EX_EXEC_METHODCALL_PPF` não estão C1. Os SXCI `ZCL_EWM_ETQ_REC` e `ZCL_EWM_PPFRTAG` não têm linha em `SXC_ATTR` nem em `SXC_EXIT`. As classes `ZCL_EWM_ETQ_REC` e `ZCL_EWM_PPFRTAG` estão ADT 404 e ausentes em `SEOCLASS`. CLAS `ZCL_EWM_PPFRTAG` segue em `Z001` com `DELFLAG = X`. As classes leftover não foram recriadas e o TADIR não foi limpo.

### Bloco 4 — pendentes sem leitura clássica

Estes não pedem troca de SELECT. Entram depois dos blocos anteriores, um por vez, só com conversão Cloud quando o tipo permitir e migração T1.

| Ordem | GAP | Tipo | Objeto | Destino |
| --- | --- | --- | --- | --- |
| 21 | GAP012 | IWOM | `ZAPI_SD_DECLCOMPL_0001_BE` | `ZPKG_T3_SD` |
| 22 | GAP012 | IWSG | `ZAPI_SD_DECLCOMPL_0001` | `ZPKG_T3_SD` |
| 23 | GAP012 | OA2S | `ZAPI_SD_DECLCOMPL_0001` | `ZPKG_T3_SD` |
| 24 | GAP012 | SUSH | `6703712B6CB29F2EDC75DCDC984952HT` | `ZPKG_T3_SD` |
| 25 | GAP016 | SMIM | `002248379B461FE1B398439E0944501D` | `ZPKG_T3_MM` |
| 26 | GAP016 | UIAD | `002248379B461FE1B7DFF12B5FB75031` | `ZPKG_T3_MM` |
| 27 | GAP016 | WAPA | `ZMM_UPDTCOT` | `ZPKG_T3_MM` |
| 28 | GAP039 | SMIM | `002248379B461FE1B5F820F28B18D030` | `ZPKG_T3_PP` |
| 29 | GAP039 | UIAD | `002248379B461FE1B6ACFD2977D41030` | `ZPKG_T3_PP` |
| 30 | GAP039 | WAPA | `ZPPUPDTPIN` | `ZPKG_T3_PP` |
| 31 | GAP032 | SMIM | `002248379B461FE1B2FD4F8595EBD01A` | `ZPKG_T3_CO` |
| 32 | GAP032 | UIAD | `002248379B461FE1B7DF68E53D00D031` | `ZPKG_T3_CO` |
| 33 | GAP032 | WAPA | `ZCO_PRECPLAN` | `ZPKG_T3_CO` |

SMIM, UIAD e WAPA já falharam E028 em T1 Cloud. Destino vigente em 28/12/2026: caminho 2 para o T3 do módulo, porque nenhum objeto vivo pode permanecer em `Z001`. A fila nova começa no item 34 do remapeamento.

**Itens 28–30 em 28/12/2026.** Depois do RAP Cloud em `ZPKG_T1_PP`, a troca de SMIM `002248379B461FE1B5F820F28B18D030`, UIAD `002248379B461FE1B6ACFD2977D41030` e WAPA `ZPPUPDTPIN` recusou de novo `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Os três permanecem em `Z001`. O helper de conversão Cloud cobre só CLAS, DDLS, BDEF, SRVD e SRVB. Não há conversão automática desses tipos.

**Item 21 em 28/12/2026.** IWOM `ZAPI_SD_DECLCOMPL_0001_BE` estava em `Z001` com `DELFLAG` vazio e sem versão inativa. SRVB `ZAPI_SD_DECLCOMPL` já está Cloud, publicado e ativo em `ZPKG_T1_SD`. `/IWBEP/I_MGW_SRH` do serviço `ZAPI_SD_DECLCOMPL` já tem `ABAP_LANGUAGE_VERSION = 5`. O helper de conversão Cloud não cobre IWOM. Depois do unlock das tasks `DS4K900318` e `DS4K900991`, o CHECK passou e a troca para `ZPKG_T1_SD` recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. No mesmo dia o usuário autorizou o caminho 2: mover o IWOM para o pacote Standard `ZPKG_T3_SD`. O TEST passou. A atualização migrou o IWOM de `Z001` para `ZPKG_T3_SD` na task `DS4K900991`. TADIR conferido: `ZPKG_T3_SD`, `DELFLAG` vazio, autor FLIMA. T1 permanece `PACKAGE_KIND = 5`. O helper foi restaurado. Item 22 não começou.

**Item 22 em 28/12/2026.** IWSG `ZAPI_SD_DECLCOMPL_0001` estava em `Z001` com `DELFLAG` vazio, autor FLIMA. A troca para `ZPKG_T1_SD` recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. No mesmo dia o usuário autorizou o caminho 2: mover o IWSG para o pacote Standard `ZPKG_T3_SD`. O TEST passou. A atualização migrou o IWSG de `Z001` para `ZPKG_T3_SD` na task `DS4K900991`. O SUSH `6703712B6CB29F2EDC75DCDC984952HT` acompanhou a troca. TADIR conferido: IWSG e SUSH em `ZPKG_T3_SD`, `DELFLAG` vazio, autor FLIMA. OA2S permanece `Z001`. T1 permanece `PACKAGE_KIND = 5`. O helper foi restaurado. Item 23 não começou.

**Item 23 em 28/12/2026.** O usuário definiu que nenhum objeto pode permanecer em `Z001`. OA2S `ZAPI_SD_DECLCOMPL_0001` estava em `Z001` com `DELFLAG` vazio, autor FLIMA. T1 Cloud recusa esse tipo com E028. O TEST do caminho 2 para `ZPKG_T3_SD` passou. A atualização migrou o OA2S de `Z001` para `ZPKG_T3_SD` na task `DS4K900991`. TADIR conferido: `ZPKG_T3_SD`, `DELFLAG` vazio, autor FLIMA. T1 permanece `PACKAGE_KIND = 5`. O helper foi restaurado. Restam 33 objetos FLIMA ativos em `Z001`. O próximo objeto só entra quando for pedido.

**IWOM FORMCOT em 28/12/2026.** Depois do item 23, o próximo objeto autorizado foi o IWOM `ZAPI_MM_FORMCOT_0001_BE`. Caminho 2: `Z001` para `ZPKG_T3_MM` na task `DS4K900277`. TADIR conferido. Restam 32 objetos FLIMA ativos em `Z001`.

## O que não entra nesta fila

- UIAC e WDCC já no T2, pelo Caminho 1.
- `$TMP` e key-user, que não estão em `Z001`.
- `DELFLAG = X`. A linha some quando a request é liberada.
- DEVC `Z001`.
- Leftover ADT 404 e SMIM sem `SMIMLOIO`, até decisão de recuperação ou liberação da request.
- Mudança de regra de negócio, layout Adobe, cálculo novo ou campo novo.

## Controle

| Item | Objeto | Alteração T1 | Migração | Situação |
| --- | --- | --- | --- | --- |
| 1 | `ZCL_MM_FORMCOT_QHDR` | feito | feito | Cloud em `ZPKG_T1_MM` |
| 2 | `ZCL_MM_FORMCOT_QITM` | feito | feito | Cloud em `ZPKG_T1_MM` |
| 3 | `ZI_MM_FORMCOT_HDR` DDLS/STOB | feito | feito | Cloud em `ZPKG_T1_MM` |
| 4 | `ZI_MM_FORMCOT_ITM` DDLS/STOB | feito | feito | Cloud em `ZPKG_T1_MM` |
| 5 | `ZAPI_MM_FORMCOT` SRVD | feito | feito | Cloud em `ZPKG_T1_MM` |
| 6 | `ZAPI_MM_FORMCOT` SRVB | feito | feito | Cloud em `ZPKG_T1_MM` |
| 7 | Gateway FORMCOT | n/a | parcial | IWMO/IWSV/IWVB em `ZPKG_T1_MM`; IWOM em `ZPKG_T3_MM`; IWSG/OA2S destino `ZPKG_T3_MM` |
| 8 | SUSH `C610A329…` | n/a | pendente | FORMCOT; destino `ZPKG_T3_MM`; permanece `Z001` |
| 9 | `ZBP_PP_UPDTPIN` | feito | feito | Cloud em `ZPKG_T1_PP`; sintaxe só com aviso |
| 10 | `ZC_PP_UPDTPIN` BDEF | feito | feito | Cloud em `ZPKG_T1_PP` |
| 11 | `ZBP_UPDTPIN` | n/a | feito | leftover movido sem liberar CTS; `ZPKG_T3_PP` |
| 12 | `ZCL_UPDTPIN_QRY` | n/a | feito | leftover movido sem liberar CTS; `ZPKG_T3_PP` |
| 13 | `ZSMM_FORMCOT_HDR` | feito | feito | Cloud em `ZPKG_T1_MM`; `NAME1` em `NAME1_A` |
| 14 | `ZSMM_FORMCOT_POS` | feito | feito | Cloud em `ZPKG_T1_MM`; tipos originais |
| 15 | `ZCL_EWM_ETQ_RECEB` | n/a | n/a | permanece Standard em `ZPKG_T3_EWM`; decisão 28/12/2026 |
| 16 | `ZCL_IM_EWM_ETQ_RECEB` | n/a | n/a | permanece em `ZPKG_T3_EWM`; mesmo fluxo PPF do item 15 |
| 17 | `ZCL_ZMM_RFQ_INT_FDP_DPC_EXT` | n/a | n/a | leftover; saiu da fila em 28/12/2026; ADT 404; TADIR `DELFLAG = X` |
| 18 | SFPF FORMCOT, DECLCOMPL e RFQ | n/a | n/a | permanecem T3; Adobe não é Cloud; dois formulários inativos |
| 19 | SEGW `ZFDP_QM_DEFECT` e SICF | n/a | n/a | permanecem T3; classes SEGW eliminadas; serviço fora do Gateway |
| 20 | SXCI etiqueta EWM | n/a | n/a | permanecem T3; BAdI clássica PPF sem C1; dois SXCI sem classe |
| 21 | IWOM `ZAPI_SD_DECLCOMPL_0001_BE` | n/a | feito | caminho 2 em 28/12/2026; Standard em `ZPKG_T3_SD`; E028 impediu T1 |
| 22 | IWSG `ZAPI_SD_DECLCOMPL_0001` | n/a | feito | caminho 2 em 28/12/2026; Standard em `ZPKG_T3_SD`; E028 impediu T1 |
| 23 | OA2S `ZAPI_SD_DECLCOMPL_0001` | n/a | feito | caminho 2 em 28/12/2026; Standard em `ZPKG_T3_SD`; nenhum objeto permanece em `Z001` |
| 24 | SUSH `6703712B6CB29F2EDC75DCDC984952HT` | n/a | feito | acompanhou o IWSG em 28/12/2026; Standard em `ZPKG_T3_SD` |
| 25–27 | SMIM/UIAD/WAPA `ZMM_UPDTCOT` | n/a | feito | os três em `ZPKG_T3_MM` em 29/12; E028 impediu T1 |
| 28–30 | SMIM/UIAD/WAPA `ZPPUPDTPIN` | n/a | feito | os três em `ZPKG_T3_PP` em 29/12; E028 impediu T1 |
| 31 | SMIM PRECPLAN | n/a | feito | `ZPKG_T3_CO` em 29/12; E028 impediu T1 |
| 32–33 | UIAD/WAPA PRECPLAN | n/a | feito | destino T3 do módulo; E028 impediu T1 |
| 34–43 | Fila FLIMA viva restante | n/a | feito | caminho 2; ver remapeamento |
| 44–45 | UIAD/WAPA PRECPLAN | n/a | feito | caminho 2; ver remapeamento |
| 46–56 | Fila de outros autores em `Z001` | n/a | feito | caminho 2; ver remapeamento |

Itens 1 a 10, 13 e 14 fechados. Itens 15 e 16 permanecem em `ZPKG_T3_EWM` por decisão de 28/12/2026. Item 18 confirmado em 28/12/2026: os quatro Adobe permanecem no T3. Item 19 confirmado em 28/12/2026: SEGW e SICF permanecem em `ZPKG_T3_QM`. Item 20 confirmado em 28/12/2026: os três SXCI permanecem em `ZPKG_T3_EWM`. Itens 21 a 24 fechados pelo caminho 2 em `ZPKG_T3_SD`. IWOM FORMCOT fechado pelo caminho 2 em `ZPKG_T3_MM`.

## Encerramento em 29/12/2026

Leftover TADIR saiu de `Z001` sem liberar `DS4K900334`/`DS4K900335`: CLAS `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY` foram para `ZPKG_T3_PP`; 18 SMIM leftover foram para `ZPKG_T3_UTILITY` depois de E028 em T1. Fantasmas `DELFLAG = X` que ainda estavam em `Z001` foram movidos para o T3 do módulo, sem limpeza SQL.

Pacotes filhos reparentados: `ZPKG_CONSTANTES` para `ZPKG_T3_CA`; `ZNDS_TOOLS` para `ZPKG_T3_UTILITY`; `ZPMM` para `ZPKG_T3_MM`.

`Z001` foi eliminado na task `DS4K900807` da request `DS4K900641`. TDEVC `Z001` não existe mais. TADIR `R3TR DEVC Z001` permanece com `DELFLAG = X` até a liberação dessa request. Não houve limpeza SQL.

## Validação pós-migração em 29/12/2026

Leitura ao vivo em `KOMATSU_DS4_100`. Nenhum objeto foi alterado nesta validação. A regra de negócio e o funcionamento atual ficam como estão.

TDEVC `Z001` continua ausente. TADIR `Z001` continua só com `R3TR DEVC Z001` e `DELFLAG = X`. Pacotes filhos: `ZPKG_CONSTANTES` pai `ZPKG_T3_CA`; `ZNDS_TOOLS` pai `ZPKG_T3_UTILITY`; `ZPMM` pai `ZPKG_T3_MM`.

Nenhuma classe Cloud ativa permanece em T3. As 27 classes de `ZPKG_T1_*` estão Cloud (`UCCHECK = 5`). As 79 CDS de T1 estão ativas e Cloud. As 15 CDS ativas de T3 estão Standard.

Sintaxe das classes T1 e T3 vivas conferida. Sem erro de sintaxe nas versões ativas. Avisos que não devem ser corrigidos agora, porque mudariam o código sem pedido: `MKPF` em `ZCL_IM_IM_INVOICE_UPDATE`; método ausente `EXCL_IBS_CBS_IS_FROM_CALC_BASE` em `ZBADI_J1B_EXTEND_TAXES`; `SY-DATUM` em `ZCL_MM_FORMCOT_QHDR` e `ZCL_MM_FORMCOT_QITM`; `%TKY` em `ZBP_XX_R_GROUP_C`; elementos obsoletos em `ZBP_PP_UPDTPIN`; `/SAPAPO/MATKEY` em `ZCL_SCWM_PSALOAD_DB`.

C1 liberado só em 8 CDS Z: `ZI_SD_DECLCOMPL_HDR`, `ZI_SD_DECLCOMPL_ITM`, `ZI_MM_FORMCOT_HDR`, `ZI_MM_FORMCOT_ITM`, `ZMM_I_FORMCOT_RFQ`, `ZMM_I_FORMCOT_RFQ_ITM`, `ZMM_I_FORMCOT_BOM`, `ZMM_I_MATERIAL_REVISION`. As demais CDS T1, inclusive `ZSCWM_I_PSALOAD`, não estão C1.

Não há objeto Cloud já pronto em T3 esperando só a troca de pacote. Conversão Cloud das classes PSA T3 falha hoje: CDS `ZSCWM_I_PSALOAD` sem C1, classe `ZCX_SCWM_PSASTAGE` e `CL_IXML` recusados em Cloud. Tipos Standard (SFPF, SCP1, ENHO, SXCI, IWSG, IWOM, SMIM, WAPA, UIAD, WDCC, FUGR, BAdI clássica) permanecem T3. `ZPKG_T1_CA` não existe.

## Fila de correção um a um

Corrigir só depois de autorização. Um item por vez. Sem mudar regra de negócio. Sem liberar `DS4K900334`, `DS4K900335` nem `DS4K900641`. Sem limpeza SQL de TADIR. Sem recriar leftover. Sem ativar Adobe e sem publicar SRVB sem pedido.

| # | Objeto | Pacote | Pendência | Ação proposta | Status |
|---|-----|-----|-----|-----|-----|
| 1 | SFPF `ZSD_AF_DECLCOMPL` | `ZPKG_T3_SD` | Inativo. Interface vazia. `CL_FP_LAYOUT` vazio, sem XDP | Não ativar. Casco vazio, sem página. Não deletar | bloqueado |
| 2 | SFPF `ZMM_AF_FORMCOT` | `ZPKG_T3_MM_RFQ` | Inativo. Interface vazia. `CL_FP_LAYOUT` vazio. Load falha `CX_XSLT_FORMAT_ERROR` | Não ativar. Casco vazio, sem página. Não deletar | bloqueado |
| 3 | DDLS/BDEF/DDLX `ZSCWM_C_PSALOAD` | `ZPKG_T3_EWM` | Fonte real de PSA. Ativação recusou ROOT, tipo desconhecido e anotação em `ZSCWM_I_PSALOAD` | Não reescrever fonte. Ativar só depois de ROOT e de C1, se o usuário pedir | bloqueado |
| 4 | CLAS `ZBP_SCWM_I_PSALOAD` | `ZPKG_T3_EWM` | Código real de carga PSA. Rascunho Cloud inativo; versão Standard ativa | Não ativar o rascunho Cloud. Não descartar. Não deletar | bloqueado |
| 5 | CLAS `ZCL_SCWM_PSALOAD_XLSX` | `ZPKG_T3_EWM` | Código real de leitura xlsx. Rascunho Cloud inativo; versão Standard ativa | Não ativar o rascunho Cloud. Não descartar. Não deletar | bloqueado |
| 6 | CLAS `ZCL_SCWM_PSALOAD_QUERY` | `ZPKG_T3_EWM` | Código real de consulta PSA. Rascunho Cloud inativo; versão Standard ativa | Não ativar o rascunho Cloud. Não descartar. Não deletar | bloqueado |
| 7 | SRVD `ZSCWM_PSALOAD` | `ZPKG_T3_EWM` | Fonte real. Ativação recusou LA 020: CDS `ZSCWM_I_PSALOAD` sem C1 | Não reescrever. Ativar só depois de C1, se o usuário pedir | bloqueado |
| 8 | TABL `ZUSERTOOLS_S_ACTIVITY` | `ZNDS_TOOLS` | Ativada em 30/12/2026. Único campo `component_to_be_changed` | Esqueleto ADT, não estrutura de negócio. Não deletar. Não completar campos sem pedido | ativado com ressalva |
| 9 | SRVB `ZSCWM_UI_PSALOAD` | `ZPKG_T3_EWM` | Não publicado | Publicar só se o usuário pedir | pendente |
| 10 | SRVB `ZFI_API_BRADESCO_O4` | T1 FI | Não publicado | Publicar só se o usuário pedir | pendente |
| 11 | SRVB `ZAPI_CO_PRECPLAN` | T1 CO | Não publicado | Publicar só se o usuário pedir | pendente |
| 12 | SRVB `ZPP_UI_SN_MONITOR_O4` | T1 PP | Não publicado; criado em 28/12 | Confirmar se entrou na migração `Z001`; publicar só se o usuário pedir | pendente |
| 13 | SXCI `ZCL_EWM_ETQ_REC` e `ZCL_EWM_PPFRTAG` | `ZPKG_T3_EWM` | Classe da implementação ausente; BAdI viva é `ZCL_EWM_ETQ_RECEB` | Não recriar classe. Decidir com o usuário se o SXCI órfão permanece | pendente |
| 14 | IWPR `ZFDP_QM_DEFECT` | `ZPKG_T3_QM` | Classes SEGW eliminadas; serviço fora do Gateway | Não recriar. Decidir com o usuário se o projeto SEGW permanece | pendente |
| 15 | SICF `DS4100000000021` | `ZPKG_T3_MM_RFQ` | Sem linha em `ICFSERVICE` | Conferir o serviço ICF na SICF, sem recriar sem pedido | pendente |
| 16 | WDCC T2 (6 objetos) | `ZPKG_T2_MM` e `ZPKG_T2_PP` | Sem linha em `WDY_CONFIG_DATA` | Conferir a configuração Web Dynpro, sem recriar sem pedido | pendente |
| 17 | CLAS leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY` | `ZPKG_T3_PP` | TADIR vivo; ADT 404; SEOCLASS vazio | Não recriar. A linha some quando a request for liberada | pendente |
| 18 | DEVC `Z001` | TADIR | `DELFLAG = X` até liberar `DS4K900641` | Não limpar TADIR. A linha some na liberação da request | pendente |
| 19 | CDS T1 sem C1 | `ZPKG_T1_*` | 75 das 79 CDS T1 sem C1, inclusive `ZSCWM_I_PSALOAD` | Liberar C1 só se o usuário pedir; isso destrava consumo Cloud, sem mudar a regra | pendente |
| 20 | Pilha PSA mista | T1 e T3 EWM | DDLS/MSAG/CX em T1; BDEF/consumo/SRVD em T3 | Não reverter T1. Subir o restante para T1 só depois de C1 e de conversão Cloud sem mudar lógica | pendente |

## Ativação em 30/12/2026

Pedido: ativar e conferir se o fonte inativo é código de negócio ou lixo gerado. Nada foi deletado. Nenhuma regra de negócio foi alterada.

Único objeto ativado nesta passagem: TABL `ZUSERTOOLS_S_ACTIVITY`. Depois da ativação o DDL mostra só `component_to_be_changed : abap.string(0)`. É o esqueleto padrão do ADT, não uma estrutura de atividade. Ficou ativo. Não foi deletado.

Os dois Adobe `ZSD_AF_DECLCOMPL` e `ZMM_AF_FORMCOT` não foram ativados. Interface vazia. Layout de 541 bytes é `CL_FP_LAYOUT` sem XDP e sem página. `FPLAYOUTT` da língua `P` tem 0 bytes. São cascos vazios, não formulário pronto.

A pilha PSA inativa é código real: projeção, behavior, labels, serviço, parser xlsx e handler de carga. A ativação foi tentada e recusou. CDS pede `ROOT`. BDEF não acha o tipo enquanto a CDS segue inativa. DDLX não anota `ZSCWM_I_PSALOAD`. SRVD recusa a CDS sem C1. As três classes têm versão Standard ativa e rascunho Cloud inativo. Ativar o rascunho trocaria a versão de linguagem. O rascunho ficou. Nada foi descartado.

Itens 9 a 20 continuam fora desta ativação.
