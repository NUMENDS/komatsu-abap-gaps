# Exceção de Clean Core — tela GUI

Fonte: `00_spec/EF_GAP-019_v1.docx`, seção 5.1.

> "Acesso via SAP GUI ZMM019 (não há app Fiori nem BTP). O job diário executa ZMMR_GAP019 sem os dois checkboxes, gerando ambas as saídas."

O GAP ficou em programa de seleção com includes, transação SAP GUI e sem RAP, Fiori ou BTP porque a seção 5.1 pede esse acesso. Objetos ativos: programa `ZMMR_JAPAN_ORDER` (includes `ZMMR_JAPAN_ORDER_TOP` e `ZMMR_JAPAN_ORDER_CLS`) e transação `ZMMJAPANORDER` (task `DS4K900785`). Os nomes `ZMM019` e `ZMMR_GAP019` da spec foram trocados na nomenclatura aprovada.

A leitura transacional do programa ativo usa CDS, não tabela clássica de pedido ou acordo:

| View | Uso |
|---|---|
| `I_PurchaseOrderAPI01` | Cabeçalho do pedido |
| `I_PurchaseOrderItemAPI01` | Item do pedido |
| `I_PurOrdScheduleLineAPI01` | Divisão do pedido |
| `I_SchedgAgrmtHdrAPI01` | Cabeçalho do acordo |
| `I_SchedgAgrmtItmAPI01` | Item do acordo |
| `I_SchedgAgrmtReleaseDocAPI01` | Liberação |
| `I_SchedgAgrmtRelDocScLiAPI01` | Divisão da liberação |
| `I_CompanyCode`, `I_Plant`, `I_AddrOrgNamePostalAddress` | Endereço |
| `I_Language`, `I_BusinessUserBasic`, `I_PaymentTermsText`, `I_IncotermsClassificationText` | Textos do cabeçalho |

Gravação em arquivo (`OPEN DATASET`), autorização clássica e as visões SM30 das tabelas de parâmetro acompanham a mesma exceção de tela GUI. `ZMMT_SEQ_PED` não tem SM30.
