# Development Plan: GAP042 — Etiqueta de separação

> Plano aprovado em 23/11/2026 pelo wizard. Nenhum objeto SAP foi criado.

## 1. Overview

| Campo | Valor |
|---|---|
| Spec | `00_spec/EWM002_GAP042_Etiqueta_Separacao_EF_v16.docx` |
| Tipo | Desenvolvimento novo. List Report Fiori Elements sobre RAP, com formulário Adobe |
| Status | Aprovado em 23/11/2026. Objetos ainda não criados |
| Sistema | `KOMATSU_DEV_110` |
| Request | `DS4K900663` |
| Épico local | KS-78 |
| Criado | 2026-11-23 |

### Descrição

O operador informa uma ou mais ordens de produção, vê os componentes que têm área de abastecimento e imprime a etiqueta de picking de 70 x 44 mm. O aplicativo só lê dados. Não grava ordem, PMR, tarefa nem estoque.

## Entendimento

### Em uma frase

O abastecimento da produção ganha uma etiqueta de separação, impressa a partir da ordem liberada, antes da tarefa de separação.

### O problema

A PMR nasce quando a ordem é liberada, mas o SAP standard não entrega a etiqueta no formato da Komatsu nem junta, numa mesma folha, o produto, a posição fixa de origem e a posição da área de abastecimento.

### O que vai ser entregue

- O usuário filtra pela ordem, ou por um intervalo de ordens.
- O aplicativo lista um componente por linha, com os dados da etiqueta.
- O usuário marca as linhas, informa a impressora e a quantidade de cópias, e imprime.
- Cada linha gera uma etiqueta por cópia, todas no mesmo spool.
- A mesma linha pode ser impressa de novo.

### Como funciona

1. O usuário abre o aplicativo e informa a ordem.
2. O aplicativo lista somente componentes de ordens liberadas que tenham área de abastecimento.
3. O usuário marca as linhas e aciona Imprimir.
4. O diálogo pede a impressora, com o padrão do usuário, e o número de cópias, com padrão 1.
5. Sai um spool com as etiquetas. O aplicativo mostra a mensagem de sucesso ou o erro.

### Fora de escopo

- Criar ou alterar ordem, PMR, tarefa ou estoque.
- Ler a PMR pelas CDS `I_EWM_ProdnMatlReqHeader` e `I_EWM_ProdnMatlReqItem`.
- Criar IDoc, BAPI, RFC ou API para sistema externo.
- Cadastrar agora os valores 3700, AAP e PT na tabela de parâmetros. Eles começam fixos. O card KS-209 fica para o cadastro posterior, quando os nomes das constantes forem informados.

## 2. Architecture

- Tipo: custom entity com query provider e behavior unmanaged, ação de instância Imprimir.
- Draft: não.
- OData: V4, binding de UI.
- Leitura e impressão ficam na classe `ZEWMCL_ETQ_SEP_DADOS`. O RAP só apresenta a lista e dispara a ação. A EF pede grupo de funções; em 25/11/2026 isso foi substituído por classe.
- A ação não faz COMMIT explícito. A impressão respeita o contrato da ação RAP, como a EF pede na seção 2.4.

```
Filtro da ordem
  -> ZEWMCL_ETQ_SEP_QUERY
  -> ZEWMCL_ETQ_SEP_DADOS
  -> CDS da ordem e tabelas EWM
Lista
  -> ação Imprimir
  -> ZEWMCL_ETQ_SEP_DADOS
  -> formulário ZAFEWM_ETQ_DADOS
  -> um spool
```

## 3. Technical Validation

Consultas em 23/11/2026 no `KOMATSU_DEV_110`. Existência das CDS pelo `TADIR` (`OBJECT = DDLS`, `DELFLAG` vazio). Elementos abaixo foram lidos no fonte.

| Objeto | Situação | O que foi confirmado |
|---|---|---|
| `I_MfgOrderOperationComponent` | Existe | `ManufacturingOrder`, `Reservation`, `ReservationItem`, `Material`, `Plant`, `RequiredQuantity`, `BaseUnit`, `Batch`, `SupplyArea`, `ManufacturingOrderOperation` |
| `I_ManufacturingOrder` | Existe | `ManufacturingOrder`, `ProductionPlant`, `MfgOrderActualReleaseDate`. Não há elemento direto de ordem liberada |
| `I_MfgOrderWithStatus` | Existe | `OrderIsReleased`, `MfgOrderActualReleaseDate`, `ProductionPlant`. Contrato no fonte: `PUBLIC_LOCAL_API` |
| `I_ManufacturingOrderItem` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_ManufacturingOrderOperation` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_MfgOrderItemSerialNumber` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_WorkCenter` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_ProductionSupplyAreaText` | Existe no TADIR | Associação vista a partir do componente: `Plant` + `ProductionSupplyArea` |
| `I_Product` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_ProductDescription` | Existe no TADIR | Elementos não abertos nesta sessão |
| `I_EWM_ProductWarehouse` | Existe no TADIR | Elemento `EWMPtwyControlStrategy` não aberto nesta sessão |
| `I_EWM_ProdnMatlReqHeader` / `Item` | Existem no TADIR | Não serão lidas, conforme a EF |
| `/SCWM/BINMAT` | Existe | Posição fixa. Chave `LGNUM`, `MATID`, `ENTITLED`, `LGPLA`. Também tem `MATNR` e `LGTYP` |
| `/SCWM/TPSASTAGE` | Existe | Rótulo: atribuição de posição à AAP por entitled e produto. Posição em `LGPLA`. Chave usa `MATID` e `PSA`, não o número do produto |
| `/SCWM/PSA` e `/SCWM/PSASTAGE` | Não existem como tabela | A transação da EF é `/SCWM/PSASTAGE`; a tabela lida é `/SCWM/TPSASTAGE` |

Correção em relação ao texto da EF, seção 2.1: na CDS de componente o campo da área de abastecimento é `SupplyArea`, não `ProductionSupplyArea`.

Ordem liberada: usar `I_MfgOrderWithStatus-OrderIsReleased`. A data de produção continua `MfgOrderActualReleaseDate`.

## 4. Clean Core

| Item | Decisão |
|---|---|
| CDS da ordem, material, AAP e depósito | Leitura conforme a EF. O nível C1 não foi lido em `ARS_APIS_RELEASED_C1_ALL` |
| PMR | Não ler `I_EWM_ProdnMatlReqHeader` nem `I_EWM_ProdnMatlReqItem` |
| `/SCWM/BINMAT` e `/SCWM/TPSASTAGE` | Exceção da EF: somente `SELECT`, concentrado em `ZEWMCL_ETQ_SEP_DADOS` |
| Adobe `FP_JOB_OPEN` / `FP_JOB_CLOSE` / `FP_FUNCTION_MODULE_NAME` | Formulário na SFP, como a EF descreve. Maintain Form Templates vale para template do Output Management com form data provider da SAP. Esta etiqueta nasce de uma ação da custom entity, sem objeto standard de saída |
| Tier 1 | Não cabe no conjunto inteiro: formulário Adobe e `SELECT` nas tabelas EWM não são ABAP Cloud |
| Tier 2 | A exceção fica isolada em `ZEWMCL_ETQ_SEP_DADOS` |

Pacote consultado no DS4. Existem `ZPKG_TIER3`, `ZPKG_T3_EWM` e os irmãos T1/T2 de EWM. Não há pacote de processo sob `ZPKG_T3_EWM`.

Proposta, sem criar: `ZPKG_T3_EWM_PSA_LABEL`, superpacote `ZPKG_T3_EWM`. Processo: etiqueta de abastecimento da produção. Todos os objetos novos deste GAP ficam nesse pacote quando ele existir. Até a criação do pacote, nenhum objeto é gravado.

## 5. Decisões já registradas

| Tema | Decisão | Origem |
|---|---|---|
| Sistema | `KOMATSU_DEV_110` | Resposta de 23/11/2026 |
| Nomes | Seguem o workbook. A decisão de 23/11, de seguir a EF, foi substituída | Resposta de 24/11/2026 |
| Leitura e impressão | Classe `ZEWMCL_ETQ_SEP_DADOS`. A EF pede grupo de funções; essa decisão foi substituída | Resposta de 25/11/2026 |
| Depósito, destino e idioma | Fixos: `3700`, `AAP`, `PT`. Sem nome de constante | Resposta de 23/11/2026. Card KS-209 |
| Dados de teste | `strict`. Cenários T01–T25 exigem ordem real da Komatsu | EF seção 3 |
| Request | `DS4K900663` | Wizard, 23/11/2026 |

### Pendências que não foram inferidas

- A abstract entity e o behavior pool passaram a usar as máscaras do workbook em 24/11/2026: `ZEWM_I_ETQ_SEP_PRINT` e `ZEWMCL_ETQ_SEP`.
- A chave de `/SCWM/TPSASTAGE` é `MATID`. O objeto que converte o produto (`MATNR`) nesse identificador não foi lido nesta sessão. `ENTITLED` também faz parte da chave. Mais de uma posição para a mesma AAP e produto, inclusive por entitled diferente, segue a EF: posição em branco e mensagem 033, sem escolher.
- Os elementos ainda não abertos das CDS listadas na seção 3 serão conferidos no fonte antes de gravar o `SELECT`. Não entram como regra nova.

### Ajuda de pesquisa e validações

- Filtro obrigatório: intervalo de ordem, seção 2.2.1. A ajuda `I_MfgOrderStdVH` já está anotada em `ManufacturingOrder` na `I_MfgOrderWithStatus`.
- Impressora e cópias são parâmetros da ação, não filtros da lista.
- Saída de ordem e material sem zeros à esquerda, pelas rotinas citadas na EF (ALPHA e MATN1).
- Validações e mensagens: somente 020 a 033, classe `ZEWMM_ETQ_SEP`. Não há objeto de autorização novo.
- Autorização de exibição: `C_AFKO_AWK`, atividade 03, no query provider. Ação Imprimir: `S_SPO_DEV` em `GET_GLOBAL_AUTHORIZATIONS`.

## 6. Objetos

Nomes do workbook, desde 24/11/2026. Pacote: `ZPKG_T3_EWM_PSA_LABEL`. Request: `DS4K900663`.

| Nome | Tipo | Função |
|---|---|---|
| `ZEWMS_ETQ_SEP` | Estrutura | Uma etiqueta. Campos da seção 2.1 |
| `ZEWMT_ETQ_SEP` | Tipo de tabela | Lista da estrutura |
| `ZEWM_C_ETQ_SEP` | Custom entity | Lista e filtros. Chave `AUFNR`, `RSNUM`, `RSPOS`. Autorização `#NOT_REQUIRED` |
| `ZEWMCL_ETQ_SEP_QUERY` | Classe `IF_RAP_QUERY_PROVIDER` | Chama `ZEWMCL_ETQ_SEP_DADOS` |
| Behavior de `ZEWM_C_ETQ_SEP` | Unmanaged | Ação de instância Imprimir |
| `ZEWM_I_ETQ_SEP_PRINT` | Abstract entity | Impressora e número de cópias |
| `ZEWMCL_ETQ_SEP` | Behavior pool | `GET_GLOBAL_AUTHORIZATIONS` e a ação |
| `ZEWM_UI_ETQ_SEP` | Service definition | Expõe a entidade e a ação |
| `ZEWM_UI_ETQ_SEP_O4` | Service binding OData V4 UI | Serviço do aplicativo |
| `ZEWMCL_ETQ_SEP_DADOS` | Classe | Coleta e impressão. Sem `COMMIT` |
| `ZAFIEWM_ETQ_DADOS` | Interface Adobe | `IS_ETQ` tipo `ZEWMS_ETQ_SEP` |
| `ZAFEWM_ETQ_DADOS` | Formulário Adobe | 70 x 44 mm, uma etiqueta por página |
| `ZEWMM_ETQ_SEP` | Classe de mensagens | 020 a 033 |
| `ZUI5_ETQ_SEP` | App Fiori | List Report |
| `ZBC_ETQ_SEP` | Business catalog | Catálogo do app |
| `ZBG_ETQ_SEP` | Business group | Grupo do launchpad |
| `ZEWM_UI5_ETQ_SEP` | Objeto semântico | Navegação do app |
| Role PFCG | Sem máscara no workbook | Catálogo, grupo, `S_SERVICE`, `C_AFKO_AWK`, `S_SPO_DEV` |

`ZEWMCL_ETQ_SEP_DADOS`, método de coleta: importa o intervalo de ordem, exporta a lista e `BAPIRET2`. Lê a ordem em `I_MfgOrderWithStatus` com `OrderIsReleased`. Descarta a não liberada com a mensagem 021. Lê o componente em `I_MfgOrderOperationComponent` e mantém quem tem `SupplyArea`. Monta a série em faixas, como a seção 2.3. Origem: indicador em `I_EWM_ProductWarehouse` e posição em `/SCWM/BINMAT` filtrada por depósito `3700`, produto e tipo. Destino: `LGPLA` de `/SCWM/TPSASTAGE` para a AAP do componente. `LGTYP_DEST` fixo `AAP`. Descrição do material em idioma `PT`.

`ZEWMCL_ETQ_SEP_DADOS`, método de impressão: `FP_FUNCTION_MODULE_NAME` de `ZAFEWM_ETQ_DADOS`, um `FP_JOB_OPEN` sem diálogo, uma chamada do formulário por cópia de cada linha, `FP_JOB_CLOSE`. Erro `CX_FP_API` vira a mensagem 025. Sucesso devolve o spool na mensagem 026.

## 7. Ordem de criação

1. Pacote `ZPKG_T3_EWM_PSA_LABEL`. Criado.
2. `ZEWMM_ETQ_SEP`, `ZEWMS_ETQ_SEP`, `ZEWMT_ETQ_SEP`.
3. Classe `ZEWMCL_ETQ_SEP_DADOS`. O grupo `ZEWMG_ETQ_SEP`, se já existir no pacote, sai.
4. Interface `ZAFIEWM_ETQ_DADOS` e formulário `ZAFEWM_ETQ_DADOS`.
5. Custom entity, query provider, abstract entity, behavior e behavior pool.
6. `ZEWM_UI_ETQ_SEP` e `ZEWM_UI_ETQ_SEP_O4`.
7. App, catálogo, grupo, role e publicação no launchpad.

## 8. Testes

Política `strict`. Fonte dos T01–T25: usuário, com ordem real no mandante de testes do DEV. Sem dado informado, o Dev não fecha esses cenários. Resultado esperado: o da EF, seção 3. A série T24 espera `1 a 5, 7 a 9`. A T25 espera posição de destino em branco e mensagem 032.

## 9. Bloqueios para gravar objeto

| ID | O que impede a gravação | Efeito |
|---|---|---|
| B1 | Resolvido em 24/11/2026 | Pacote `ZPKG_T3_EWM_PSA_LABEL` criado |
| B2 | Resolvido em 24/11/2026 | Abstract entity `ZEWM_I_ETQ_SEP_PRINT` e behavior pool `ZEWMCL_ETQ_SEP`, pelas máscaras do workbook |
| B3 | Resolvido em 23/11/2026 | Plano aprovado. Histórias KS-210, KS-211 e KS-212 criadas |

## 10. Notas

- Desde 24/11/2026 os nomes seguem as máscaras do workbook. Objetos gravados antes disso com o nome da EF (`ZEWM_ETQ`, `ZSEWM_ETQ_SEP`, `ZTTEWM_ETQ_SEP`) são substituídos.
- Desde 25/11/2026 a coleta e a impressão ficam em `ZEWMCL_ETQ_SEP_DADOS`. O grupo de funções pedido pela EF não entra no pacote.
- A aprovação está em `jira-reference.json`. O gate da Análise não foi avançado.
