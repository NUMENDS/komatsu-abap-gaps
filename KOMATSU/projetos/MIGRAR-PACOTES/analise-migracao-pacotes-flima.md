# Análise de migração de pacotes — requests FLIMA

Sistema: `KOMATSU_DS4_100`. Leitura em 21/12/2026. Migração em andamento, request a request, com o report `ZMMR_CHG_PKG` (usuário `AMATTOS`). Depois do Caminho 1, o usuário autorizou converter os objetos restantes para ABAP Cloud e então migrar para o T1. T1 permanece `PACKAGE_KIND = 5`.

## Escopo

- Arquitetura de pacotes: request `DS4K900641` (NUMENIT|BASIS|Criação Tier's dos Pacotes de Desenvolvimento).
- Objetos e pacote atual: requests do usuário `FLIMA` e TADIR com autor `FLIMA`. Pacote atual conferido na TADIR (`DELFLAG` vazio = objeto ativo).
- Destino: somente pacote já existente na `DS4K900641`.
- Objeto com `DELFLAG = X` na TADIR não entra na migração.

## Critério de destino

| Tier | Uso nesta análise |
| --- | --- |
| T1 (`ZKDB_CLOUD`) | RAP, CDS, BDEF, serviço OData, app Fiori e objetos gerados desses desenvolvimentos |
| T2 | Wrapper já existente (`ZMM_I_PO_ITEM_REVLV` já está em `ZPKG_T2_MM`) |
| T3 (`HOME`) | Adobe Form, estrutura do formulário, enhancement clássico, SEGW e implementação clássica |

Quando existe pacote de processo no tier, o destino é o processo. Quando não existe, o destino é o pacote do módulo no mesmo tier.

Caminho 1: `UIAC` e `WDCC` não entram em T1 Cloud. Destino é o T2 do mesmo módulo (`ZPKG_T2_CO`, `ZPKG_T2_MM`, `ZPKG_T2_PP`). `STOB` permanece com destino T1, junto da CDS. T1 continua `PACKAGE_KIND = 5`.

| Desenvolvimento | Request | Destino principal | Motivo |
| --- | --- | --- | --- |
| GAP032 Preço Planejado | DS4K900271 | `ZPKG_T1_CO_PRICE_PLAN` | Pacote de processo T1 já existe; parte do RAP já foi migrada |
| GAP016 Atualização de Cotação | DS4K900276 | RAP em `ZPKG_T1_MM`; Adobe/estrutura em `ZPKG_T3_MM_RFQ` | Não há pacote T1 de RFQ; `ZPKG_T3_MM_RFQ` existe para objetos de RFQ |
| GAP012 Declaration of Compliance | DS4K900316 | RAP/serviço em `ZPKG_T1_SD`; Adobe, IWOM, IWSG, OA2S e SUSH em `ZPKG_T3_SD` | Não há pacote de processo SD |
| GAP039 Carga PIN | DS4K900334 | `ZPKG_T1_PP` | RAP; não há pacote de processo PP |
| GAP038 Etiqueta Recebimento | DS4K900489 | `ZPKG_T3_EWM` | Desenvolvimento clássico EWM; `ZPKG_T3_EWM_PSA_LABEL` é etiqueta de abastecimento |
| GAP041 Etiqueta Defeito | DS4K900557 | `ZPKG_T3_QM` | SEGW clássico; não há pacote de processo QM |

## Pacotes da arquitetura (DS4K900641)

Raiz: `ZPKG_TIER1`, `ZPKG_TIER2`, `ZPKG_TIER3`.

Módulos T1: `ZPKG_T1_CO`, `ZPKG_T1_EWM`, `ZPKG_T1_FI`, `ZPKG_T1_MM`, `ZPKG_T1_PM`, `ZPKG_T1_PP`, `ZPKG_T1_QM`, `ZPKG_T1_SD`, `ZPKG_T1_WM`.

Módulos T2: `ZPKG_T2_CO`, `ZPKG_T2_EWM`, `ZPKG_T2_FI`, `ZPKG_T2_MM`, `ZPKG_T2_PM`, `ZPKG_T2_PP`, `ZPKG_T2_QM`, `ZPKG_T2_SD`, `ZPKG_T2_WM`.

Módulos T3: `ZPKG_T3_CO`, `ZPKG_T3_EWM`, `ZPKG_T3_FI`, `ZPKG_T3_MM`, `ZPKG_T3_PM`, `ZPKG_T3_PP`, `ZPKG_T3_QM`, `ZPKG_T3_SD`, `ZPKG_T3_WM`, `ZPKG_T3_UTILITY`.

Processos: `ZPKG_T1_CO_PRICE_PLAN`, `ZPKG_T1_FI_BANK_PAYMENT`, `ZPKG_T1_MM_PURCHASE_ORDER`, `ZPKG_T3_EWM_PSA_LABEL`, `ZPKG_T3_FI_BANK_PAYMENT`, `ZPKG_T3_MM_DMS_EKPO`, `ZPKG_T3_MM_PURCHASE_ORDER`, `ZPKG_T3_MM_RFQ`, `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL`.

`ZPKG_CONSTANTES` existe no sistema, com pai `Z001`, e não está na request `DS4K900641`.

## Requests FLIMA analisadas

| Request | Tipo | Texto |
| --- | --- | --- |
| DS4K900271 | Workbench | GAP032 Preço Planejado |
| DS4K900276 | Workbench | GAP016 Atualização de Cotação |
| DS4K900316 | Workbench | GAP012 Declaration of Compliance |
| DS4K900334 | Workbench | GAP039 Carga PIN |
| DS4K900489 | Workbench | GAP038 Etiqueta Recebimento |
| DS4K900557 | Workbench | GAP-041 Etiqueta Defeito |
| DS4K900491 / 543 / 545 / 547 / 559 | Customizing | Publicação Gateway / conteúdo; VDAT não migra de pacote |

Tarefas filhas de outros usuários também foram lidas: ICCHECAN e AMATTOS. Em 21/12/2026 o titular de todas as tasks filhas passou a ser `AMATTOS`. As requests pai continuam com `FLIMA`.

## Andamento da migração

| Request | GAP | Situação | Feito | Pendente |
| --- | --- | --- | --- | --- |
| DS4K900489 | GAP038 | Pacote concluído. Funcionamento pendente: SXCI migrados sem classe e sem BAdI | 2 | 0 |
| DS4K900557 | GAP041 | Pacote concluído. Funcionamento pendente: classes SEGW eliminadas e serviço fora do Gateway | 2 | 0 |
| DS4K900271 | GAP032 | Parcial — UIAC em `ZPKG_T2_CO`; SMIM/UIAD/WAPA recusados em T1 Cloud (E028) | 1 | 3 |
| DS4K900316 | GAP012 | Pacote concluído. DDLS/STOB/SRVD/SRVB Cloud em `ZPKG_T1_SD`; IWMO/IWSV/IWVB migrados; IWOM/IWSG/OA2S/SUSH em `ZPKG_T3_SD` pelo caminho 2 | 17 | 0 |
| DS4K900276 | GAP016 | Parcial — RAP UPDTCOT, FORMCOT Cloud, `ZSMM_FORMCOT_HDR`/`ZSMM_FORMCOT_POS` Cloud e IWMO/IWSV/IWVB em `ZPKG_T1_MM`; IWOM em `ZPKG_T3_MM` pelo caminho 2; IWSG/OA2S/SUSH e app ainda E028 | 37 | 6 |
| DS4K900334 | GAP039 | Parcial — RAP Cloud em `ZPKG_T1_PP`, inclusive BDEF `ZC_PP_UPDTPIN`; classes leftover `ZBP_UPDTPIN`/`ZCL_UPDTPIN_QRY` saíram da fila; app ainda E028 | 55 | 3 |

Total: 114 feitos, 12 pendentes de migração de pacote. Em 28/12/2026 a conferência dos 109 já migrados abriu pendências de funcionamento, listadas abaixo. Essas pendências não entram na conta dos pendentes de pacote. As classes leftover `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY` também saíram da conta em 28/12/2026. No mesmo dia o IWOM `ZAPI_SD_DECLCOMPL_0001_BE` migrou para `ZPKG_T3_SD` pelo caminho 2. Depois o IWSG `ZAPI_SD_DECLCOMPL_0001` migrou para `ZPKG_T3_SD` pelo mesmo caminho; o SUSH `6703712B6CB29F2EDC75DCDC984952HT` acompanhou a troca. Ainda no mesmo dia o usuário definiu que nenhum objeto pode permanecer em `Z001`. O OA2S `ZAPI_SD_DECLCOMPL_0001` migrou para `ZPKG_T3_SD` pelo caminho 2. Depois o IWOM `ZAPI_MM_FORMCOT_0001_BE` migrou para `ZPKG_T3_MM` pelo caminho 2. Restam 32 objetos FLIMA ativos em `Z001`: 12 vivos com destino T3 e 20 leftover bloqueados. O inventário completo de `Z001`, com todos os autores, está no remapeamento abaixo.

Unlock e relock: o report `ZMMR_CHG_PKG` desbloqueou as tasks `AMATTOS` com `TRINT_UNLOCK_COMM` e, no fim de cada request, bloqueou de novo com `TRINT_LOCK_REQUEST`. Locks conferidos na E071 depois do relock: GAP032 14/4/1; GAP012 4/4; GAP016 41/12; GAP039 43/1/5. O lock deixou de ser o motivo das pendências.

Conversão Cloud: CLAS via XCO PATCH; DDLS via PUT com fonte, pacote, descrição e versão Cloud; BDEF via PUT com a behavior reconstruída; SRVD/SRVB via PUT com fonte reconstruída. CDS custom entity só converteu depois de devolver a classe query para `Z001`. BDEF só converteu depois de devolver as dependências para `Z001`. Depois da conversão, os objetos voltaram ao T1. STOB acompanhou a CDS Cloud. G4BA entrou em T1 depois do SRVB Cloud. IWMO/IWSV/IWVB do SD entraram em T1 depois do SRVB Cloud. Em 28/12/2026 o IWOM `ZAPI_SD_DECLCOMPL_0001_BE` recusou E028 em T1 e migrou para `ZPKG_T3_SD` pelo caminho 2. No mesmo dia o IWSG `ZAPI_SD_DECLCOMPL_0001` recusou E028 em T1 e migrou para `ZPKG_T3_SD` pelo caminho 2; o SUSH `6703712B6CB29F2EDC75DCDC984952HT` acompanhou essa troca. Ainda no mesmo dia o OA2S `ZAPI_SD_DECLCOMPL_0001` migrou para `ZPKG_T3_SD` pelo caminho 2, porque nenhum objeto pode permanecer em `Z001`. Depois o IWOM `ZAPI_MM_FORMCOT_0001_BE` migrou para `ZPKG_T3_MM` pelo caminho 2. SMIM/UIAD/WAPA continuam E028 mesmo com SRVB Cloud. `ZCL_MM_FORMCOT_QHDR` foi remodelada com wrapper T2 C1 (`ZMM_I_FORMCOT_RFQ` / `ZMM_I_FORMCOT_RFQ_ITM`), `I_Supplier` e CDS de classificação, ativada Cloud e migrada para `ZPKG_T1_MM` em 22/12/2026. `ZCL_MM_FORMCOT_QITM` foi remodelada com as mesmas wrappers de RFQ, `ZMM_I_FORMCOT_BOM`, `I_Product`, `I_ProductDescription`, CDS de classificação, `I_BillOfMaterialItemDEX_3`, `I_MaterialBOMLink` e `I_MaterialDocumentItem_2`, ativada Cloud e migrada para `ZPKG_T1_MM` em 22/12/2026. `ZI_MM_FORMCOT_HDR` foi convertida para Cloud com `SupplierName` em `NAME1_A`, depois de devolver `ZCL_MM_FORMCOT_QHDR` para `Z001`; DDLS, STOB e a classe voltaram para `ZPKG_T1_MM` em 22/12/2026. `ZI_MM_FORMCOT_ITM` foi convertida para Cloud sem troca de tipo, depois de devolver `ZCL_MM_FORMCOT_QITM` para `Z001`; DDLS, STOB e a classe voltaram para `ZPKG_T1_MM` em 22/12/2026. `ZAPI_MM_FORMCOT` SRVD foi convertida para Cloud com a mesma fonte e migrada para `ZPKG_T1_MM` em 22/12/2026. `ZAPI_MM_FORMCOT` SRVB foi convertida para Cloud com OData V2 UI e `published=true`; a ativação só passou depois de devolver o SRVD para `Z001`; SRVD e SRVB voltaram para `ZPKG_T1_MM` em 22/12/2026. IWMO/IWSV/IWVB do FORMCOT entraram em `ZPKG_T1_MM` em 23/12/2026; IWOM migrou para `ZPKG_T3_MM` em 28/12/2026; IWSG/OA2S/SUSH continuam E028. O SUSH FORMCOT `C610A329244015F677B418F5F25F2BHT` foi tentado sozinho em 23/12/2026 e recusou o mesmo E028. `ZBP_PP_UPDTPIN` ativou Cloud depois da devolução temporária das CDS ZA/ZC para `Z001` e migrou para `ZPKG_T1_PP` em 28/12/2026. As CDS voltaram ao T1. Em 28/12/2026 a BDEF `ZC_PP_UPDTPIN` ativou Cloud depois da devolução temporária das CDS, das BDEF abstract e da classe para `Z001`, e os objetos voltaram para `ZPKG_T1_PP`. A sintaxe Cloud da classe ficou só com aviso. ATC Cloud da BDEF e da classe sem finding. `ZBP_UPDTPIN` e `ZCL_UPDTPIN_QRY` continuam ADT 404; o helper Cloud levantou `Classe ... não existe`. Em 28/12/2026 essas duas classes saíram da fila de migração como leftover do RAP antigo de `ZCE_UPDTPIN`; o app PIN atual usa `ZBP_PP_UPDTPIN`. TADIR não foi limpo e as classes não foram recriadas. SMIM/UIAD/WAPA do app `ZPPUPDTPIN` recusaram de novo E028. No mesmo dia a estrutura `ZSMM_FORMCOT_HDR` recusou a troca de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` com `TK 244` / `ABAP_LANGUAGE_VRSN E028` enquanto ainda estava em Standard. Depois da troca do campo `NAME1` para `NAME1_A`, a estrutura foi convertida para Cloud via XCO PUT de estrutura e migrada para `ZPKG_T1_MM` na task `DS4K900277`. No mesmo dia a estrutura `ZSMM_FORMCOT_POS` foi convertida para Cloud via XCO PUT de estrutura, sem troca de tipo, e migrada de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` na task `DS4K900277`. T1 permanece `PACKAGE_KIND = 5`. SRVB SD, depois da conversão, ficou `published=true` com `allowedAction=PUBLISH`; o original estava unpublished.

## Já migrados (114)

| GAP | Tipo | Objeto | Origem | Destino | Task |
| --- | --- | --- | --- | --- | --- |
| GAP038 | SXCI | ZCL_EWM_ETQ_REC | Z001 | ZPKG_T3_EWM | DS4K900490 |
| GAP038 | SXCI | ZCL_EWM_PPFRTAG | Z001 | ZPKG_T3_EWM | DS4K900490 |
| GAP012 | APIS | ZI_SD_DECLCOMPL_HDR DDLS | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | APIS | ZI_SD_DECLCOMPL_ITM DDLS | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | SFPF | ZSD_AF_DECLCOMPL | Z001 | ZPKG_T3_SD | DS4K900991 |
| GAP012 | SICF | DS410000000001100O2TIH53H346GJA28VLHT2RQ | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP016 | APIS | ZI_MM_FORMCOT_HDR DDLS | Z001 | ZPKG_T1_MM | DS4K900992 |
| GAP016 | APIS | ZI_MM_FORMCOT_ITM DDLS | Z001 | ZPKG_T1_MM | DS4K900992 |
| GAP016 | SFPF | ZMM_AF_FORMCOT | Z001 | ZPKG_T3_MM_RFQ | DS4K900992 |
| GAP016 | TABL | ZSMM_FORMCOT_HDR | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | TABL | ZSMM_FORMCOT_POS | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP041 | IWPR | ZFDP_QM_DEFECT | Z001 | ZPKG_T3_QM | DS4K900994 |
| GAP041 | SICF | DS410000000001200O2TMQPDL0AXGC2ZZH2Y8XW1 | Z001 | ZPKG_T3_QM | DS4K900994 |
| GAP032 | UIAC | ZCO_TC_PRECPLAN | Z001 | ZPKG_T2_CO | DS4K900995 |
| GAP016 | UIAC | ZMM_TC_UPDTCOT | Z001 | ZPKG_T2_MM | DS4K900992 |
| GAP016 | WDCC | Z1BDD67DAAE355DB4FE2E7599484584E07 | Z001 | ZPKG_T2_MM | DS4K900992 |
| GAP016 | WDCC | Z50BB3C0545B21D19BB45DA8A86D1AE907 | Z001 | ZPKG_T2_MM | DS4K900992 |
| GAP016 | WDCC | ZACB8C5C8A9521E64316789382C5700E07 | Z001 | ZPKG_T2_MM | DS4K900992 |
| GAP016 | WDCC | ZCCF2C365F62DCD51EBE24A88F7CEF8B07 | Z001 | ZPKG_T2_MM | DS4K900992 |
| GAP039 | UIAC | ZPP_TC_UPDTPIN | Z001 | ZPKG_T2_PP | DS4K900993 |
| GAP039 | WDCC | Z93173659B04BBE7291DFEB1F4E26B5107 | Z001 | ZPKG_T2_PP | DS4K900993 |
| GAP039 | WDCC | ZC81F6FE5270FC3E13A9F2FD2F02934107 | Z001 | ZPKG_T2_PP | DS4K900993 |
| GAP016 | SICF | ZMM_UPDTCOT 4SYHDG1LJB52DAKB11MPN5S07 | Z001 | ZPKG_T1_MM | DS4K900992 |
| GAP016 | SICF | ZMM_UPDTCOT 907RM5PM0WS1BRG2HAYGJYC1N | Z001 | ZPKG_T1_MM | DS4K900992 |
| GAP039 | SICF | ZPPUPDTPIN 4SYHDG1LJB52DAKB11MPN5S07 | Z001 | ZPKG_T1_PP | DS4K900993 |
| GAP039 | SICF | ZPPUPDTPIN 907RM5PM0WS1BRG2HAYGJYC1N | Z001 | ZPKG_T1_PP | DS4K900993 |
| GAP016 | CLAS | ZBP_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | CLAS | ZCL_MM_UPDTCOT_Q | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | DDLS | ZA_MM_UPDTCOT_REQ | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | DDLS | ZA_MM_UPDTCOT_RSP | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | DDLS | ZC_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | STOB | ZA_MM_UPDTCOT_REQ | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | STOB | ZA_MM_UPDTCOT_RSP | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | STOB | ZC_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | BDEF | ZC_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP039 | CLAS | ZCL_PP_UPDTPIN_QRY | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | CLAS | ZBP_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_DATE | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_ENTRY | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_ITM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_MSG | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_PINC | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_PINM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_PINV | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_REQ | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_REQI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_RSP | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_RSPI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_SAVE | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_SAVEI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_WUC | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_WUM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_WUV | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_XLSI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZA_PP_UPDTPIN_XLSX | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | DDLS | ZC_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_DATE | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_ENTRY | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_ITM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_MSG | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_PINC | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_PINM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_PINV | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_REQ | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_REQI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_RSP | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_RSPI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_SAVE | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_SAVEI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_WUC | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_WUM | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_WUV | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_XLSI | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZA_PP_UPDTPIN_XLSX | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | STOB | ZC_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP012 | DDLS | ZI_SD_DECLCOMPL_HDR | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | DDLS | ZI_SD_DECLCOMPL_ITM | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | STOB | ZI_SD_DECLCOMPL_HDR | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | STOB | ZI_SD_DECLCOMPL_ITM | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP016 | SRVD | ZAPI_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | SRVB | ZAPI_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | G4BA | ZAPI_MM_UPDTCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | SUSH | 9CFB32830FDB528BE1BCDD5485C69AHT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP012 | SRVD | ZAPI_SD_DECLCOMPL | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | SRVB | ZAPI_SD_DECLCOMPL | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | IWMO | ZAPI_SD_DECLCOMPL 0001 | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | IWSV | ZAPI_SD_DECLCOMPL 0001 | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | IWVB | ZAPI_SD_DECLCOMPL_VAN 0001 | Z001 | ZPKG_T1_SD | DS4K900991 |
| GAP012 | IWOM | ZAPI_SD_DECLCOMPL_0001_BE | Z001 | ZPKG_T3_SD | DS4K900991 |
| GAP012 | IWSG | ZAPI_SD_DECLCOMPL_0001 | Z001 | ZPKG_T3_SD | DS4K900991 |
| GAP012 | SUSH | 6703712B6CB29F2EDC75DCDC984952HT | Z001 | ZPKG_T3_SD | DS4K900991 |
| GAP012 | OA2S | ZAPI_SD_DECLCOMPL_0001 | Z001 | ZPKG_T3_SD | DS4K900991 |
| GAP039 | SRVD | ZAPI_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | SRVB | ZAPI_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | G4BA | ZAPI_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | SUSH | 38958C8EFD11641BC4C78D8AFF445DHT | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZA_PP_UPDTPIN_ENTRY | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZA_PP_UPDTPIN_REQ | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZA_PP_UPDTPIN_RSP | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZA_PP_UPDTPIN_SAVE | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZA_PP_UPDTPIN_XLSX | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP039 | BDEF | ZC_PP_UPDTPIN | Z001 | ZPKG_T1_PP | DS4K900335 |
| GAP016 | CLAS | ZCL_MM_FORMCOT_QHDR | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | CLAS | ZCL_MM_FORMCOT_QITM | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | DDLS | ZI_MM_FORMCOT_HDR | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | STOB | ZI_MM_FORMCOT_HDR | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | DDLS | ZI_MM_FORMCOT_ITM | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | STOB | ZI_MM_FORMCOT_ITM | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | SRVD | ZAPI_MM_FORMCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | SRVB | ZAPI_MM_FORMCOT | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | IWMO | ZAPI_MM_FORMCOT 0001 | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | IWSV | ZAPI_MM_FORMCOT 0001 | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | IWVB | ZAPI_MM_FORMCOT_VAN 0001 | Z001 | ZPKG_T1_MM | DS4K900277 |
| GAP016 | IWOM | ZAPI_MM_FORMCOT_0001_BE | Z001 | ZPKG_T3_MM | DS4K900277 |

## Pendências de funcionamento dos já migrados (28/12/2026)

Conferência no `KOMATSU_DS4_100` dos 109 objetos já migrados. Pacote e `DELFLAG` da TADIR não bastam: o objeto precisa existir, estar ativo e sem erro de sintaxe. Não ativar Adobe, não recriar classe e não limpar TADIR sem pedido.

| GAP | Tipo | Objeto | Pacote atual | Pendência |
| --- | --- | --- | --- | --- |
| GAP012 | SFPF | ZSD_AF_DECLCOMPL | ZPKG_T3_SD | `FPCONTEXT-STATE = I`. Sem versão ativa. Também está em `DWINACTIV` |
| GAP016 | SFPF | ZMM_AF_FORMCOT | ZPKG_T3_MM_RFQ | `FPCONTEXT-STATE = I`. Sem versão ativa. Também está em `DWINACTIV` |
| GAP038 | SXCI | ZCL_EWM_ETQ_REC | ZPKG_T3_EWM | Destino T3 confirmado em 28/12/2026. CLAS `ZCL_EWM_ETQ_REC` ADT 404. Sem linha em `SEOCLASS` e sem implementação em `SXC_ATTR`. A BAdI viva é `ZCL_EWM_ETQ_RECEB` |
| GAP038 | SXCI | ZCL_EWM_PPFRTAG | ZPKG_T3_EWM | Destino T3 confirmado em 28/12/2026. CLAS `ZCL_EWM_PPFRTAG` ADT 404 e `DELFLAG = X`. Sem implementação em `SXC_ATTR` |
| GAP038 | CLAS | ZCL_EWM_ETQ_RECEB | ZPKG_T3_EWM | Destino confirmado T3 em 28/12/2026. Standard. Sem sucessora C1 Cloud X de `/SCWM/HU_READ` e `/SCWM/BINMAT`. PPF clássico, spool `RSPO_SR_*` e estruturas Standard impedem T1 |
| GAP041 | IWPR | ZFDP_QM_DEFECT | ZPKG_T3_QM | Destino T3 confirmado em 28/12/2026. Projeto SEGW existe. Classes `ZCL_ZFDP_QM_DEFECT_*` ADT 404, `DELFLAG = X` e ausentes em `SEOCLASS`. Serviço fora do Gateway (`/IWFND/I_MED_SRH` e `/IWBEP/I_MGW_SRH`). Adobe vivos usam `FDP_QM_DEFECT_SRV` |
| GAP041 | SICF | DS410000000001200O2TMQPDL0AXGC2ZZH2Y8XW1 | ZPKG_T3_QM | TADIR no T3, `DELFLAG` vazio. Sem linha em `ICFSERVICE`. Serviço SEGW fora do Gateway |
| GAP016 | CLAS | ZCL_ZMM_RFQ_INT_FDP_DPC_EXT | ZPKG_T3_MM_RFQ | Leftover em 28/12/2026. ADT 404. TADIR `DELFLAG = X`. Sem linha em `SEOCLASS`. Stack SEGW `ZMM_RFQ_INT_FDP` também com `DELFLAG = X`. Exclusão na request aberta `DS4K900804`. Sem uso em fluxo vivo |
| GAP016 | WDCC | ZCCF2C365F62DCD51EBE24A88F7CEF8B07 | ZPKG_T2_MM | TADIR no destino, `DELFLAG` vazio. Sem linha em `WDY_CONFIG_DATA` |
| GAP039 | WDCC | ZC81F6FE5270FC3E13A9F2FD2F02934107 | ZPKG_T2_PP | TADIR no destino, `DELFLAG` vazio. Sem linha em `WDY_CONFIG_DATA` |

Ainda sem prova de execução: teste de tela dos apps Fiori, chamada HTTP do `$metadata` OData e leitura ADT dos UIAC. UIAC `ZCO_TC_PRECPLAN`, `ZMM_TC_UPDTCOT` e `ZPP_TC_UPDTPIN` estão no T2 com `DELFLAG` vazio.

## Pendências da request DS4K900316 (GAP012)

Nenhuma pendência de pacote. Em 28/12/2026 o item 23 migrou o OA2S `ZAPI_SD_DECLCOMPL_0001` de `Z001` para `ZPKG_T3_SD` pelo caminho 2. O Adobe `ZSD_AF_DECLCOMPL` continua inativo em `ZPKG_T3_SD`.

## Pendências da request DS4K900276 (GAP016)

| Tipo | Objeto | Motivo |
| --- | --- | --- |
| IWSG / OA2S / SUSH | Gateway FORMCOT | TK 244: ABAP_LANGUAGE_VRSN E028 no T1. Destino vigente: `ZPKG_T3_MM`. IWOM já está nesse T3 |
| SMIM / UIAD / WAPA | app UPDTCOT | TK 244: ABAP_LANGUAGE_VRSN E028 no T1. Destino vigente: `ZPKG_T3_MM` |

## Pendências da request DS4K900334 (GAP039)

| Tipo | Objeto | Motivo |
| --- | --- | --- |
| SMIM / UIAD / WAPA | app UPDTPIN | TK 244: ABAP_LANGUAGE_VRSN E028 no T1. Destino vigente: `ZPKG_T3_PP` |

## Classes leftover fora da fila (28/12/2026)

Autorização do usuário: registrar leftover e tirar da fila. Não recriar. Não limpar TADIR.

| Tipo | Objeto | Pacote TADIR | Motivo |
| --- | --- | --- | --- |
| CLAS | ZBP_UPDTPIN | Z001 | ADT 404. `SEOCLASS` vazio. Includes leftover em `REPOSRC`. RAP vivo do PIN é `ZBP_PP_UPDTPIN`. Pertence ao RAP antigo de `ZCE_UPDTPIN` |
| CLAS | ZCL_UPDTPIN_QRY | Z001 | Mesmo estado. Query provider do RAP antigo. Sem objeto vivo referenciando |

## Pendências da request DS4K900271 (GAP032)

| Tipo | Objeto | Motivo |
| --- | --- | --- |
| SMIM / UIAD / WAPA | app Preço Planejado | TK 244: ABAP_LANGUAGE_VRSN E028 no T1. Destino vigente: `ZPKG_T3_CO`. Não há pacote T3 de processo PRICE_PLAN |

## Objetos a migrar (12 pendentes FLIMA vivos)

Tabela pedida: objeto, pacote de origem, pacote de destino. Destino vigente em 28/12/2026: caminho 2 para o T3 do módulo, porque nenhum objeto vivo pode permanecer em `Z001` e o T1 recusa esses tipos com E028. Saíram desta lista os objetos já migrados. As classes leftover e os 18 SMIM sem `SMIMLOIO` ficam no bloco de bloqueio.

| GAP | Tipo | Objeto | Pacote origem | Pacote destino |
| --- | --- | --- | --- | --- |
| GAP016 | IWSG | ZAPI_MM_FORMCOT_0001 | Z001 | ZPKG_T3_MM |
| GAP016 | OA2S | ZAPI_MM_FORMCOT_0001 | Z001 | ZPKG_T3_MM |
| GAP016 | SUSH | C610A329244015F677B418F5F25F2BHT | Z001 | ZPKG_T3_MM |
| GAP016 | SMIM | 002248379B461FE1B398439E0944501D | Z001 | ZPKG_T3_MM |
| GAP016 | UIAD | 002248379B461FE1B7DFF12B5FB75031 | Z001 | ZPKG_T3_MM |
| GAP016 | WAPA | ZMM_UPDTCOT | Z001 | ZPKG_T3_MM |
| GAP039 | SMIM | 002248379B461FE1B5F820F28B18D030 | Z001 | ZPKG_T3_PP |
| GAP039 | UIAD | 002248379B461FE1B6ACFD2977D41030 | Z001 | ZPKG_T3_PP |
| GAP039 | WAPA | ZPPUPDTPIN | Z001 | ZPKG_T3_PP |
| GAP032 | SMIM | 002248379B461FE1B2FD4F8595EBD01A | Z001 | ZPKG_T3_CO |
| GAP032 | UIAD | 002248379B461FE1B7DF68E53D00D031 | ZPKG_T3_CO | ZPKG_T3_CO |
| GAP032 | WAPA | ZCO_PRECPLAN | ZPKG_T3_CO | ZPKG_T3_CO |

### Totais por destino

| Pacote destino | Quantidade |
| --- | --- |
| `ZPKG_T3_MM` | 6 |
| `ZPKG_T3_PP` | 3 |
| `ZPKG_T3_CO` | 3 |
| `ZPKG_T1_MM` | 0 |
| `ZPKG_T1_PP` | 0 |
| `ZPKG_T1_CO_PRICE_PLAN` | 0 |

## Já estão na arquitetura (48)

| Tipo | Objeto | Pacote atual | Autor |
| --- | --- | --- | --- |
| BDEF | ZC_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| CLAS | ZBP_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| CLAS | ZCL_CO_PRECPLAN_Q | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| DDLS | ZA_CO_PRECPLAN_REQ | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| DDLS | ZA_CO_PRECPLAN_RSP | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| DDLS | ZC_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| G4BA | ZAPI_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | ICCHECAN |
| SICF | ZCO_PRECPLAN 4SYHDG1LJB52DAKB11MPN5S07 | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| SICF | ZCO_PRECPLAN 907RM5PM0WS1BRG2HAYGJYC1N | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| SRVB | ZAPI_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| SRVD | ZAPI_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| STOB | ZA_CO_PRECPLAN_RSP | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| STOB | ZC_CO_PRECPLAN | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| SUSH | F266F035FAD960420CA61000FE63AEHT | ZPKG_T1_CO_PRICE_PLAN | FLIMA |
| DDLS | ZMM_I_PO_ITEM_REVLV | ZPKG_T2_MM | ICCHECAN |
| STOB | ZMM_I_PO_ITEM_REVLV | ZPKG_T2_MM | ICCHECAN |
| CLAS | ZCL_EWM_ETQ_RECEB | ZPKG_T3_EWM | FLIMA |
| CLAS | ZCL_IM_EWM_ETQ_RECEB | ZPKG_T3_EWM | FLIMA |
| MSAG | ZEWMM_ETQ_RECEB | ZPKG_T3_EWM | AMATTOS |
| SXCI | ZCL_EWM_ETQ_RECEB | ZPKG_T3_EWM | FLIMA |
| SXCI | ZCL_EWM_ETQ_REC | ZPKG_T3_EWM | FLIMA |
| SXCI | ZCL_EWM_PPFRTAG | ZPKG_T3_EWM | FLIMA |
| APIS | ZI_SD_DECLCOMPL_HDR DDLS | ZPKG_T1_SD | FLIMA |
| APIS | ZI_SD_DECLCOMPL_ITM DDLS | ZPKG_T1_SD | FLIMA |
| SFPF | ZSD_AF_DECLCOMPL | ZPKG_T3_SD | FLIMA |
| SICF | DS410000000001100O2TIH53H346GJA28VLHT2RQ | ZPKG_T1_SD | FLIMA |
| APIS | ZI_MM_FORMCOT_HDR DDLS | ZPKG_T1_MM | FLIMA |
| APIS | ZI_MM_FORMCOT_ITM DDLS | ZPKG_T1_MM | FLIMA |
| SFPF | ZMM_AF_FORMCOT | ZPKG_T3_MM_RFQ | FLIMA |
| TABL | ZSMM_FORMCOT_HDR | ZPKG_T1_MM | FLIMA |
| TABL | ZSMM_FORMCOT_POS | ZPKG_T1_MM | FLIMA |
| IWPR | ZFDP_QM_DEFECT | ZPKG_T3_QM | FLIMA |
| SICF | DS410000000001200O2TMQPDL0AXGC2ZZH2Y8XW1 | ZPKG_T3_QM | FLIMA |
| TABL | ZSEWM_ETQ_RECEB | ZPKG_T3_EWM | FLIMA |
| TABL | ZSEWM_PPFRTAG | ZPKG_T3_EWM | FLIMA |
| UIAC | ZCO_TC_PRECPLAN | ZPKG_T2_CO | FLIMA |
| UIAC | ZMM_TC_UPDTCOT | ZPKG_T2_MM | FLIMA |
| UIAC | ZPP_TC_UPDTPIN | ZPKG_T2_PP | FLIMA |
| WDCC | Z1BDD67DAAE355DB4FE2E7599484584E07 | ZPKG_T2_MM | FLIMA |
| WDCC | Z50BB3C0545B21D19BB45DA8A86D1AE907 | ZPKG_T2_MM | FLIMA |
| WDCC | ZACB8C5C8A9521E64316789382C5700E07 | ZPKG_T2_MM | FLIMA |
| WDCC | ZCCF2C365F62DCD51EBE24A88F7CEF8B07 | ZPKG_T2_MM | FLIMA |
| WDCC | Z93173659B04BBE7291DFEB1F4E26B5107 | ZPKG_T2_PP | FLIMA |
| WDCC | ZC81F6FE5270FC3E13A9F2FD2F02934107 | ZPKG_T2_PP | FLIMA |
| SICF | ZMM_UPDTCOT 4SYHDG1LJB52DAKB11MPN5S07 | ZPKG_T1_MM | FLIMA |
| SICF | ZMM_UPDTCOT 907RM5PM0WS1BRG2HAYGJYC1N | ZPKG_T1_MM | FLIMA |
| SICF | ZPPUPDTPIN 4SYHDG1LJB52DAKB11MPN5S07 | ZPKG_T1_PP | FLIMA |
| SICF | ZPPUPDTPIN 907RM5PM0WS1BRG2HAYGJYC1N | ZPKG_T1_PP | FLIMA |

## Fora da migração de arquitetura (84)

### `$TMP` — objeto local

Não são destino da arquitetura `ZPKG`. Permanecem locais até decisão de transporte.

| Tipo | Objeto | Pacote atual |
| --- | --- | --- |
| CLAS | ZCL_CO_PPLAN_PROBE | $TMP |
| CLAS | ZCL_GAP039_DEL_OLD | $TMP |
| CLAS | ZCL_MM_DIAG_UPDTCOT | $TMP |
| CLAS | ZCL_NDS_MCP_LOCK_MANAGER | $TMP |
| PROG | ZCO_DROP_PRECPLAN | $TMP |
| PROG | ZCO_FLP_PKG100 | $TMP |
| PROG | ZCO_FLP_PUB110 | $TMP |
| PROG | ZCO_FLP_SRCH | $TMP |
| PROG | ZCO_FLP_USR_CSAQ | $TMP |
| PROG | ZCO_PPLAN_ACT | $TMP |
| PROG | ZCO_PP_VAL110 | $TMP |
| PROG | ZFLIMA | $TMP |
| PROG | ZFLIMAF | $TMP |
| PROG | ZMMR_BDEFDEL | $TMP |
| PROG | ZMMR_BSUPDPUB | $TMP |
| PROG | ZMMR_FLP_BRCOT | $TMP |
| PROG | ZMMR_ROLE_ASGN | $TMP |
| PROG | ZMMR_UPDREQ | $TMP |
| PROG | ZMMR_UPDT_OFF | $TMP |
| PROG | ZNDS_UNLOCK_PIN | $TMP |
| PROG | ZPPF_CHG_PKG | $TMP |
| PROG | ZTMP_PUB012 | $TMP |
| TABL | /1CN/WS_ED_110WME | $TMP |
| TABL | /1CN/WS_ES_110WME | $TMP |
| TABL | /1CN/WS_ID_110WME | $TMP |
| TABL | /1CN/WS_IS_110WME | $TMP |
| TABL | /1CN/WS_UI_110WME | $TMP |
| TTYP | /1CN/WS_ED_110WME_SKN_T | $TMP |
| TTYP | /1CN/WS_ED_110WME_SKU_T | $TMP |
| TTYP | /1CN/WS_ED_110WME_T | $TMP |
| TTYP | /1CN/WS_ES_110WME_SKN_T | $TMP |
| TTYP | /1CN/WS_ES_110WME_SKU_T | $TMP |
| TTYP | /1CN/WS_ES_110WME_T | $TMP |
| TTYP | /1CN/WS_ID_110WME_SKN_T | $TMP |
| TTYP | /1CN/WS_ID_110WME_SKU_T | $TMP |
| TTYP | /1CN/WS_ID_110WME_T | $TMP |
| TTYP | /1CN/WS_IS_110WME_SKN_T | $TMP |
| TTYP | /1CN/WS_IS_110WME_SKU_T | $TMP |
| TTYP | /1CN/WS_IS_110WME_T | $TMP |
| TTYP | /1CN/WS_UI_110WME_T | $TMP |

### Key user (`TEST_YY_KEY_USER_*`)

A request `DS4K900641` não tem pacote de key user. Inclui objetos `ZZ1_*` da etiqueta de defeito.

| Tipo | Objeto | Pacote atual |
| --- | --- | --- |
| AVAS | 002248379B461FE1B8ED73FF368D5038 | TEST_YY_KEY_USER_LOCAL |
| AVAS | 002248379B461FE1B8ED743800AFF038 | TEST_YY_KEY_USER_LOCAL |
| AVAS | 002248379B461FE1B8ED7454BBF53038 | TEST_YY_KEY_USER_LOCAL |
| CFDF | ZZ1_DEFECTCOSTCENTER | TEST_YY_KEY_USER_LOCAL |
| CLAS | ZZ1_QM_NCM_DEFECT_DET_HDR | TEST_YY_KEY_USER_LOCAL |
| CLAS | ZZ1_QM_NCM_DEFECT_DET_HDR_KU | TEST_YY_KEY_USER_LOCAL |
| DDLS | ZZ1_DPPLIH7D6PDMESQTDAKG4FLXB4 | TEST_YY_KEY_USER_LOCAL |
| DDLS | ZZ1_WSSCEJPRMBP73UBJ2YH2IRPQ24 | TEST_YY_KEY_USER_LOCAL |
| DOMA | ZZ1_DEFECTCOSTCENTER | TEST_YY_KEY_USER_LOCAL |
| DTEL | ZZ1_DEFECTCOSTCENTER | TEST_YY_KEY_USER_LOCAL |
| ENHO | ZZ1_QM_NCM_DEFECT_DET_HDR | TEST_YY_KEY_USER_LOCAL |
| SBLE | ZZ1_QM_NCM_DEFECT_DET_HDR | TEST_YY_KEY_USER_LOCAL |
| SFPF | ZZ1_QM_DEFECT_OVERVIEW_08 | TEST_YY_KEY_USER_LOCAL |
| STOB | ZZ1_WSSCEJPRMBP73UBJ2YH2IRPQ24 | TEST_YY_KEY_USER_LOCAL |
| TABL | ZZ1_2GE4ESSVIFQ76SBQQDDKAZFW6U | TEST_YY_KEY_USER_LOCAL |
| TABL | ZZ1_FESTKOMPUIKF5YOHHIOZOUMWEA | TEST_YY_KEY_USER_LOCAL |
| TABL | ZZ1_TAKZUVPNBLUA7YLXMN24B3TLJ4 | TEST_YY_KEY_USER_LOCAL |
| VIEW | ZZ1_4F1C02DB276F | TEST_YY_KEY_USER_LOCAL |
| AVAS | 002248379B461FE1B8ED4CC1683DD038 | TEST_YY_KEY_USER_SANDBOX |
| AVAS | 002248379B461FE1B8ED733B0BF1F038 | TEST_YY_KEY_USER_SANDBOX |
| AVAS | 002248379B461FE1B8ED733B0BF25038 | TEST_YY_KEY_USER_SANDBOX |
| AVAS | 002248379B461FE1B8ED76985B867038 | TEST_YY_KEY_USER_SANDBOX |
| CLAS | ZZ9_BLE_Z74DEJATS3IWSMOAN3K5MA | TEST_YY_KEY_USER_SANDBOX |
| ENHO | ZZ9_BLE_Z74DEJATS3IWSMOAN3K5MA | TEST_YY_KEY_USER_SANDBOX |

### Sem destino confirmado

Em 28/12/2026 o SUSH `5BEC742916989624DC1AC9F58414CCHT` está em `ZPKG_T1_SD` com `DELFLAG` vazio. O SUSH `F7E9B1832166731E3D9A0A311E7D33HT` permanece em `ZSAP_BASIS` e não está em `Z001`.

Os 18 SMIM abaixo continuam na TADIR de `Z001` com `DELFLAG` vazio e sem linha em `SMIMLOIO`. São leftover. Não migrar. Não limpar TADIR.

| Tipo | Objeto | Pacote atual |
| --- | --- | --- |
| SMIM | 002248379B461FE1B0EF6CED56ADD019 | Z001 |
| SMIM | 002248379B461FE1B0EF6D25415B5019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F477019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F47F019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F485019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F489019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F48F019 | Z001 |
| SMIM | 002248379B461FE1B0EF92780F493019 | Z001 |
| SMIM | 002248379B461FE1B0EF977122F63019 | Z001 |
| SMIM | 002248379B461FE1B0EFA9E57108D019 | Z001 |
| SMIM | 002248379B461FE1B0EFA9E571093019 | Z001 |
| SMIM | 002248379B461FE1B0EFBD6BA25F9019 | Z001 |
| SMIM | 002248379B461FE1B186CA2C7246D019 | Z001 |
| SMIM | 002248379B461FE1B186CA2C72473019 | Z001 |
| SMIM | 002248379B461FE1B18C04A2897B5019 | Z001 |
| SMIM | 002248379B461FE1B18C1B7B90C11019 | Z001 |
| SMIM | 002248379B461FE1B1A14CD9534C5019 | Z001 |
| SMIM | 002248379B461FE1B1A158F120209019 | Z001 |
| SUSH | F7E9B1832166731E3D9A0A311E7D33HT | ZSAP_BASIS |

## Remapeamento de Z001 — todos os autores (28/12/2026)

TADIR `Z001` com `DELFLAG` vazio: 84 objetos. Nenhum objeto vivo pode permanecer nesse pacote. Destino pelo contexto, módulo e tier. Execução só depois de autorização, um objeto por vez.

| Autor | Tipo | Objeto | Destino |
| --- | --- | --- | --- |
| FLIMA | IWSG / OA2S / SUSH / SMIM / UIAD / WAPA | 12 vivos da tabela acima | T3 do módulo |
| FLIMA | CLAS | `ZBP_UPDTPIN`, `ZCL_UPDTPIN_QRY` | bloqueado; ADT 404 |
| FLIMA | SMIM | 18 hashes sem `SMIMLOIO` | bloqueado; leftover |
| DAPRADO | stack PSA/EWM | 33 objetos | Concluído em 29/12: T1 EWM para DDLS/STOB I e A, MSAG e ZCX; T3 EWM para o restante |
| RGRODRIGUES | CLAS / ENHO / SXCI / MSAG `ZMM` | BAdI de fatura | `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL` |
| RGRODRIGUES | MSAG | `ZEWM`, `ZPP`, `ZSD` | T3 do módulo |
| PPMARTINEZ | CLAS / ENHO / SOTR | BAdI J1B/DIFAL e texto `Z001` | `ZPKG_T3_FI` |
| ADFILHO | SCP1 | dois objetos de imposto | `ZPKG_T3_FI` |
| RJORDAO | SFPF | `ZQUALITY_DEFECT` | `ZPKG_T3_QM` |
| WRSILVA | IWOM / IWSG / SUSH | `ZABAP_REPOSITORY_*` | `ZPKG_T3_CA` |
| SAP | DEVC | `Z001` | container; não se move |

TADIR `Z001` com `DELFLAG = X`: 206 linhas. Não entram na migração.

## Remapeamento dos 92 do ADT (29/12/2026)

O ADT lista 92 objetos na pasta de `Z001` porque inclui filhos. TADIR `Z001` vivo continua 84. Dos 92: 53 em `Z001`, 35 em `ZPKG_CONSTANTES`, 4 em `ZNDS_TOOLS`. `ZPMM` é filho de `Z001` e não entrou nos 92.

Destino dos 53 ainda em `Z001`: T3 do módulo ou do processo, igual ao remapeamento de 28/12. Dois CLAS leftover continuam bloqueados.

Os 35 de `ZPKG_CONSTANTES` e os 4 de `ZNDS_TOOLS` já estão fora da TADIR de `Z001`. Classes e CDS desses pacotes estão Standard. Não existe T1/T2 de CA. Destino proposto: manter os objetos no pacote atual e reparentar `ZPKG_CONSTANTES` para `ZPKG_T3_CA` e `ZNDS_TOOLS` para `ZPKG_T3_UTILITY`. `ZPMM` reparentar para `ZPKG_T3_MM`.

A TADIR de `Z001` ainda tem 31 objetos que o ADT não mostrou (SMIM, custom fields, G4BA, STOB, SOTR, SXCI, DEVC). Três SMIM vivos seguem para o T3 do app. Dezoito SMIM leftover seguem bloqueados.

Em 29/12/2026 o stack DAPRADO saiu de `Z001`. O stack da BAdI de fatura (CLAS, ENHO, SXCI) foi para `ZPKG_T3_MM_SUBSQ_DEBIT_CONTROL` depois que AMATTOS virou dono de `DS4K900765`. As MSAG `ZMM`, `ZEWM`, `ZPP` e `ZSD` foram para o T1 do módulo depois que AMATTOS virou dono de `DS4K900735` e `DS4K900496`. O stack PPMARTINEZ (CLAS/ENHO J1B e DIFAL, SOTR `Z001`) foi para `ZPKG_T3_FI`. Os 7 SCP1 de ADFILHO foram para `ZPKG_T3_FI` depois que AMATTOS virou dono de `DS4K901013`. SFPF `ZQUALITY_DEFECT` foi para `ZPKG_T3_QM`. IWOM/IWSG/SUSH de WRSILVA foram para `ZPKG_T3_CA`. TADIR `Z001` com `DELFLAG` vazio restante: DEVC `Z001` e 20 leftover FLIMA (2 CLAS ADT 404 e 18 SMIM sem `SMIMLOIO`). Pacotes filhos ainda com pai `Z001`: `ZPKG_CONSTANTES`, `ZNDS_TOOLS` e `ZPMM`.

## Observações

- Caminho 1: T1 permanece ABAP Cloud (`PACKAGE_KIND = 5`). Pacote e objeto não foram alterados. Só houve reassign de pacote. UIAC/WDCC foram para o T2 do mesmo módulo. STOB permanece com destino T1.
- GAP032: o RAP já está em `ZPKG_T1_CO_PRICE_PLAN`. UIAC `ZCO_TC_PRECPLAN` migrado de `Z001` para `ZPKG_T2_CO` na task `DS4K900995`. SMIM, UIAD e WAPA seguem em `Z001`: o CHECK passou depois do unlock, e a troca falhou com E028.
- GAP038: request `DS4K900489` com pacote concluído. SXCI `ZCL_EWM_ETQ_REC` e `ZCL_EWM_PPFRTAG` migrados de `Z001` para `ZPKG_T3_EWM` na task `DS4K900490`. CLAS `ZCL_EWM_PPFRTAG` segue em `Z001` com `DELFLAG = X` e não entra na migração. Em 28/12/2026 os dois SXCI migrados não tinham classe nem implementação de BAdI. A implementação viva é `ZCL_EWM_ETQ_RECEB`. No mesmo dia o item 15 parou no T1 e o usuário confirmou manter a etiqueta em `ZPKG_T3_EWM`: `ZCL_EWM_ETQ_RECEB`, `ZCL_IM_EWM_ETQ_RECEB`, estruturas `ZSEWM_*`, classe de mensagem e SXCI. Não há sucessora C1 com Cloud X para `/SCWM/HU_READ` nem para `/SCWM/BINMAT`. O fluxo PPF clássico impede o T1. A classe não foi alterada. No mesmo dia o item 20 confirmou os três SXCI em `ZPKG_T3_EWM`. A BAdI viva usa o exit clássico `EXEC_METHODCALL_PPF`, sem C1. As classes leftover não foram recriadas.
- GAP016: request `DS4K900276` parcial. Migrados APIS HDR/ITM e 2 SICF para `ZPKG_T1_MM`, Adobe `ZMM_AF_FORMCOT` para `ZPKG_T3_MM_RFQ`, UIAC `ZMM_TC_UPDTCOT` e 4 WDCC para `ZPKG_T2_MM`, na task `DS4K900992`. Em 28/12/2026 a estrutura `ZSMM_FORMCOT_HDR` foi convertida para Cloud e migrada de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` na task `DS4K900277`, com o campo `NAME1` em `NAME1_A`. No mesmo dia a estrutura `ZSMM_FORMCOT_POS` foi convertida para Cloud, com os mesmos campos e tipos, e migrada de `ZPKG_T3_MM_RFQ` para `ZPKG_T1_MM` na task `DS4K900277`. No mesmo dia o Adobe `ZMM_AF_FORMCOT` estava inativo e o WDCC `ZCCF2C365F62DCD51EBE24A88F7CEF8B07` não tinha linha em `WDY_CONFIG_DATA`. Os demais 31 objetos ficam pendentes por E028 (versão Standard ABAP em T1 Cloud) e por STOB recusado em T1 Cloud (EU 539). O app RAP permanece em T1 no módulo MM, porque não existe `ZPKG_T1_MM_RFQ`. Em 28/12/2026 o item 17 saiu da fila como leftover: `ZCL_ZMM_RFQ_INT_FDP_DPC_EXT` está ADT 404, TADIR `DELFLAG = X` em `ZPKG_T3_MM_RFQ`, sem `SEOCLASS`. O stack SEGW `ZMM_RFQ_INT_FDP` também está com `DELFLAG = X`. A exclusão está na request aberta `DS4K900804`. A classe não foi recriada e o TADIR não foi limpo. No mesmo dia o item 18 confirmou os Adobe no T3: `ZMM_AF_FORMCOT` inativo em `ZPKG_T3_MM_RFQ`, lendo `ZAPI_MM_FORMCOT` publicado em `ZPKG_T1_MM`; `ZMMS_RFQ_EXTERNAL` e `ZZ1_AF_RFQ_INTERNAL` ativos no mesmo T3, com FDP standard. Ainda no mesmo dia o IWOM `ZAPI_MM_FORMCOT_0001_BE` migrou de `Z001` para `ZPKG_T3_MM` na task `DS4K900277` pelo caminho 2. TADIR conferido: `ZPKG_T3_MM`, `DELFLAG` vazio, autor FLIMA. IWSG, OA2S e SUSH FORMCOT permanecem em `Z001`.
- GAP039: request `DS4K900334` parcial. UIAC `ZPP_TC_UPDTPIN` e 2 WDCC migrados de `Z001` para `ZPKG_T2_PP`, e 2 SICF `ZPPUPDTPIN` migrados para `ZPKG_T1_PP`, na task `DS4K900993`. Em 28/12/2026 o WDCC `ZC81F6FE5270FC3E13A9F2FD2F02934107` não tinha linha em `WDY_CONFIG_DATA`. Os demais RAP/app falham na troca com E028. STOB é recusado em `ZPKG_T1_PP` (EU 539).
- GAP012: request `DS4K900316` com pacote concluído. Migrados APIS HDR/ITM e SICF para `ZPKG_T1_SD`, Adobe para `ZPKG_T3_SD`, na task `DS4K900991`. Em 28/12/2026 o Adobe `ZSD_AF_DECLCOMPL` estava inativo. No mesmo dia o item 18 confirmou o formulário em `ZPKG_T3_SD`, ainda inativo, lendo `ZAPI_SD_DECLCOMPL` publicado em `ZPKG_T1_SD`. No mesmo dia o item 21 tentou migrar o IWOM `ZAPI_SD_DECLCOMPL_0001_BE` de `Z001` para `ZPKG_T1_SD`. O SRVB já estava Cloud em T1 e o serviço Gateway já tinha versão 5. A troca recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028`. Não há conversão Cloud automática desse tipo. Ainda no mesmo dia o usuário autorizou o caminho 2. O IWOM migrou de `Z001` para `ZPKG_T3_SD` na task `DS4K900991`. TADIR conferido: `ZPKG_T3_SD`, `DELFLAG` vazio. No mesmo dia o item 22 tentou migrar o IWSG `ZAPI_SD_DECLCOMPL_0001` de `Z001` para `ZPKG_T1_SD`. Depois do unlock, o CHECK passou e a troca recusou `TK 244` / `ABAP_LANGUAGE_VRSN E028` no IWSG e no SUSH `6703712B6CB29F2EDC75DCDC984952HT`. O usuário autorizou o caminho 2. O IWSG migrou para `ZPKG_T3_SD`; o SUSH acompanhou a troca. Ainda no mesmo dia o usuário definiu que nenhum objeto pode permanecer em `Z001`. O item 23 migrou o OA2S `ZAPI_SD_DECLCOMPL_0001` de `Z001` para `ZPKG_T3_SD` na task `DS4K900991`. TADIR conferido: `ZPKG_T3_SD`, `DELFLAG` vazio, autor FLIMA.
- GAP041: request `DS4K900557` com pacote concluído. IWPR `ZFDP_QM_DEFECT` e SICF migrados de `Z001` para `ZPKG_T3_QM` na task `DS4K900994`. Classes SEGW `ZCL_ZFDP_QM_DEFECT_*` estão com `DELFLAG = X` e não entram na migração. Em 28/12/2026 o serviço não estava no Gateway. No mesmo dia o item 19 confirmou o IWPR e o SICF em `ZPKG_T3_QM`, sem conversão Cloud e sem troca de pacote. As classes seguem ADT 404. O SICF não tem linha em `ICFSERVICE`. Os Adobe `QM_DEFECT_OVERVIEW_08` e `ZZ1_QM_DEFECT_OVERVIEW_08` usam o FDP standard `FDP_QM_DEFECT_SRV`.
- TADIR FLIMA: 449 linhas, 219 com `DELFLAG = X`.
- STOB: a troca de pacote de `Z001` para T1 Cloud falha com EU 539. STOB já existente em T1 (ex.: `ZA_CO_PRECPLAN_RSP` em `ZPKG_T1_CO_PRICE_PLAN`) permanece. Sem alterar pacote nem reativar CDS, o STOB pendente não entra em T1 por reassign.
- E028: depois do unlock, BDEF, CLAS, DDLS, Gateway, SMIM, UIAD, WAPA e SUSH com versão Standard ABAP não entram em T1 Cloud. SICF e APIS entram. Em 28/12/2026 o usuário definiu que nenhum objeto pode permanecer em `Z001`. T1 permanece `PACKAGE_KIND = 5`. O caminho 2 manda o objeto Standard para o pacote T3 do módulo. Nesse dia o IWOM, o IWSG, o SUSH e o OA2S do GAP012 foram para `ZPKG_T3_SD`. Depois o IWOM `ZAPI_MM_FORMCOT_0001_BE` foi para `ZPKG_T3_MM`. O remapeamento do mesmo dia achou 84 objetos vivos em `Z001`, de todos os autores.
- Encerramento em 29/12/2026: leftover CLAS foram para `ZPKG_T3_PP` e leftover SMIM para `ZPKG_T3_UTILITY`, sem liberar `DS4K900334`. Fantasmas `DELFLAG = X` saíram de `Z001` por troca de pacote, sem limpeza SQL. Filhos reparentados: `ZPKG_CONSTANTES` → `ZPKG_T3_CA`, `ZNDS_TOOLS` → `ZPKG_T3_UTILITY`, `ZPMM` → `ZPKG_T3_MM`. Pacote `Z001` eliminado na task `DS4K900807`. TDEVC `Z001` sumiu. TADIR `DEVC Z001` fica com `DELFLAG = X` até liberar a request `DS4K900641`.

