# Development Plan: GAP019 — Arquivos de pedido para o Japão e forecast DEX

> Plano aprovado em 2026-12-04. Nenhum objeto foi criado no SAP.

## 1. Overview

| Campo | Valor |
|-------|-------|
| **Spec** | `00_spec/EF_GAP-019_v1.docx` (v1.0, 2026-12-01) |
| **GAP** | GAP019 |
| **Épico** | KS-7 (Epic). Histórias KS-283 e KS-284. Status e responsável do épico não foram alterados. |
| **Tipo** | Interface de saída (arquivo) com tela e job |
| **Módulo** | MM |
| **Sistema citado na EF** | NUMEN_S4H_100_BA, mandante 100. Esse sistema não está no cliente local. |
| **Conferência feita em** | KOMATSU_DEV_110, mandante 110, em 2026-12-04 |
| **Request** | DS4K900784 |
| **Status** | Aprovado |
| **Criado** | 2026-12-04 |
| **Atualizado** | 2026-12-04 |

### Brief Description

O comprador, ou o job do dia, gera os nove arquivos de texto do pedido no layout usado pela macro do Japão e o arquivo de previsão no layout que o DEX importa. A regra, os filtros e as mensagens são os da EF, seções 5 e 6. Os valores configuráveis ficam nas tabelas SM30 da seção 4.2, conforme a resposta desta análise.

---

## Entendimento

### Em uma frase

O comprador, ou a execução do dia, grava no servidor da Komatsu os arquivos de texto do pedido para o Japão e o arquivo de previsão que o DEX importa.

### O problema / necessidade de negócio

Hoje esses arquivos nascem no sistema anterior. O SAP envia o pedido pela mensagem de compras e a previsão do acordo pela liberação, mas nenhum dos dois produz o layout dos anexos. A seção 2.3 registra que a mensagem padrão e a liberação de previsão não geram esses textos de largura fixa.

### O que vai ser entregue (visão de quem usa)

- O comprador abre uma transação, escolhe gerar pedidos, previsão ou os dois, e pode restringir pedido, fornecedor e centro.
- Para cada pedido que passa na regra, o sistema grava uma pasta com nove arquivos. Dois deles saem vazios, como o layout pede.
- Para cada fornecedor com previsão, o sistema grava um arquivo de texto na pasta de previsão.
- A execução seguinte substitui o arquivo do mesmo pedido e o arquivo do mesmo fornecedor.
- A tela mostra o resultado. O job grava a mesma mensagem no log da execução.
- O consultor de compras mantém as tabelas de fornecedor, tipo, acordo, liberação, organização, unidade e códigos fixos.

### Como funciona, passo a passo (sem termos técnicos)

1. O comprador abre a transação, ou o job do dia dispara a mesma rotina sem pedido informado.
2. O sistema lê os pedidos liberados e em aberto dos tipos e fornecedores cadastrados, e os acordos cadastrados.
3. Monta os nove arquivos de cada pedido e o arquivo de previsão de cada fornecedor.
4. Grava nas pastas cadastradas. Se uma pasta não estiver disponível, só aquele fluxo é bloqueado.
5. A tela, ou o log do job, mostra quantos pedidos e quantos fornecedores foram gravados, ou o motivo de não gravar.

### Fora de escopo

- A macro de Excel que consome os arquivos do Japão.
- A planilha do site, que permanece no GAP-020.
- A integração com o OSGT.
- Alterar, criar ou suprimir a mensagem do pedido.
- Liberação JIT. Entra só o tipo de liberação cadastrado.

### Confirmação com o Funcional

- [ ] O fluxo acima é o da seção 2.1.
- [ ] Os valores configuráveis permanecem nas tabelas da seção 4.2, com manutenção pelo consultor.
- [ ] Os nomes sugeridos na seção 6 podem ser criados no lugar dos nomes com o número do GAP.

### Guia rápido para quem for desenvolver

As seções 2 a 7 traduzem a EF para objetos. O layout posicional continua o da seção 5.3 e as regras continuam RN-01 a RN-12. Não acrescentar regra que a EF não escreveu.

---

## 2. Architecture

### 2.1 Pattern

- **Tipo:** programa de seleção com transação de diálogo e job. A seção 5.1 diz, em texto: "Acesso via SAP GUI ZMM019 (não há app Fiori nem BTP)." A seção 1 também nomeia a transação ZMM019. A EF pede a tela no SAP GUI. Não há pedido de app Fiori.
- **Tier:** 3. A tela de GUI, o job e a gravação nas pastas do servidor não cabem em desenvolvimento cloud. As views lidas são C1, conferidas abaixo.
- **Pacote:** reutilizar `ZPKG_T3_MM_PURCHASE_ORDER`. Ele existe em KOMATSU_DEV_110, o pai é `ZPKG_T3_MM`, e a descrição é "Package for MM Purchase Orders". `ZPKG_TIER3` e `ZPKG_T3_MM` também existem. O nome `ZPKG_T3_MM_PO_JP_DEX` não existe e não será criado. O arquivo de previsão sai do mesmo programa, então fica neste pacote.
- **Parametrização:** tabelas transparentes com SM30, decisão desta análise. Não usar `ZCL_XX_CONSTANTES` para estes valores. A tabela de sequência não é parâmetro: o programa a atualiza.

### 2.2 Main Flow

```
Tela ou job
  → lê tabelas de parâmetro
  → seleciona pedidos e acordos nas views citadas na seção 4.1
  → aplica RN-01 a RN-12
  → grava ORDERS.1 a ORDERS.9 e o txt do fornecedor
  → atualiza a sequência só depois de gravar a pasta
  → mostra as mensagens M-01 a M-11
```

### 2.3 Integrations

| Componente | Papel | Fonte |
|------------|-------|-------|
| Views de pedido, item, divisão, acordo e endereço | Leitura | EF, seção 4.1 |
| Pastas do servidor | Gravação dos textos | Códigos PASTA_PEDIDO e PASTA_FORECAST |
| Macro do Japão e DEX | Consomem os arquivos fora deste GAP | EF, seção 2.3 |
| Mensagem padrão do pedido | Não é lida nem alterada | RN-12 |

### 2.4 Architecture Diagram

```
Tela / job
    │
    ▼
Tabelas SM30 (parâmetros)     Tabela de sequência
    │                              ▲
    ▼                              │ grava só após sucesso
Programa
    │ lê views da seção 4.1
    ▼
Pastas do servidor
    ├── <pasta pedido>/<pedido sem zeros>/ORDERS.1 .. ORDERS.9
    └── <pasta previsão>/<fornecedor sem zeros>.txt
```

---

## 3. Technical Validation

Conferência em KOMATSU_DEV_110, mandante 110, em 2026-12-04. A EF cita NUMEN_S4H_100_BA, que não está cadastrado no cliente local.

### 3.1 CDS Views

As 14 views existem, sem marca de eliminação, e estão C1 com estado RELEASED e uso em desenvolvimento cloud.

| View | Existência | C1 |
|------|------------|----|
| I_PurchaseOrderAPI01 | Existe | RELEASED |
| I_PurchaseOrderItemAPI01 | Existe | RELEASED |
| I_PurOrdScheduleLineAPI01 | Existe | RELEASED |
| I_SchedgAgrmtReleaseDocAPI01 | Existe | RELEASED |
| I_SchedgAgrmtRelDocScLiAPI01 | Existe | RELEASED |
| I_SchedgAgrmtHdrAPI01 | Existe | RELEASED |
| I_SchedgAgrmtItmAPI01 | Existe | RELEASED |
| I_BusinessUserBasic | Existe | RELEASED |
| I_CompanyCode | Existe | RELEASED |
| I_Plant | Existe | RELEASED |
| I_AddrOrgNamePostalAddress | Existe | RELEASED |
| I_PaymentTermsText | Existe | RELEASED |
| I_IncotermsClassificationText | Existe | RELEASED |
| I_Language | Existe | RELEASED |

### 3.2 Database Tables

| Tabela proposta | Status | Notas |
|-----------------|--------|-------|
| ZMMT_FORN_ELEG | Ativa | Equivale a ZMMT_GAP019_FOR. Mandante 100, request DS4K900784 |
| ZMMT_TIPO_PED | Ativa | Equivale a ZMMT_GAP019_TPO |
| ZMMT_TIPO_ACOR | Ativa | Equivale a ZMMT_GAP019_ACO |
| ZMMT_TIPO_LIB | Ativa | Equivale a ZMMT_GAP019_LIB |
| ZMMT_ORG_CENTRO | Ativa | Equivale a ZMMT_GAP019_ORG |
| ZMMT_DEPARA_UM | Ativa | Equivale a ZMMT_GAP019_UNI |
| ZMMT_COD_FIXO | Ativa | Equivale a ZMMT_GAP019_FIX |
| ZMMT_SEQ_PED | Ativa | Equivale a ZMMT_GAP019_SEQ. Controle do programa |

### 3.3 Business Objects

Nenhum business object de escrita. A EF só lê as views da seção 4.1.

### 3.4 BADIs / Enhancements

Nenhum. RN-12 proíbe alterar a mensagem do pedido.

---

## 4. Clean Core Compliance

| Item | Situação | Decisão |
|------|----------|---------|
| Leitura de pedido e acordo | As 14 views da seção 4.1 estão C1 RELEASED em KOMATSU_DEV_110 | Usar somente essas views. |
| Tela, job e arquivo no servidor | A seção 5.1 pede SAP GUI e diz que não há app Fiori nem BTP | Programa clássico, Tier 3, no pacote `ZPKG_T3_MM_PURCHASE_ORDER`. |
| Parâmetros | A resposta desta análise mantém as tabelas SM30 da seção 4.2 | Não migrar estes valores para Development Parameters. |
| Mensagem do pedido | RN-12 | Não criar enhancement. |

---

## 5. Gaps & Pending Clarifications

### 5.1 Questions for User (BLOCKING)

- [x] **P-01 Parâmetros.** Resposta: manter as tabelas SM30 da EF para fornecedor, tipo, acordo, liberação, organização, unidade e códigos fixos.
- [x] **P-02 Nomes.** Resposta: seguir o workbook e sugerir nomes com a descrição. A sugestão está na seção 6 e entra na aprovação deste plano.
- [x] **P-03 Request.** Resposta: DS4K900784.

### 5.2 Assumptions Made (Proceeding)

Nenhuma regra de negócio foi assumida fora da EF.

A prioridade do GAP ficou média no kickoff porque a EF não define prioridade. Corrigir na revisão se for outra.

### 5.3 Pendências dos testes

- Massa da seção 2.4 ainda não existe: tipo ZIMP, fornecedor 944301, endereços e pastas. A EF diz que essa massa é criada depois da configuração. Ela é necessária para executar CT-01 a CT-33. A criação de tabela, mensagem, programa e transação não depende dela.
- A dúvida sobre Fiori está respondida pela seção 5.1: a EF pede a transação no SAP GUI e registra que não há app Fiori nem BTP. O plano não troca isso por app.

---

## 6. Objects to Create

Nomes do workbook, aprovados com este plano, no lugar dos nomes da seção 4.2 que carregam o número do GAP. Chaves, tamanhos e conteúdo inicial permanecem os da EF. O campo que corresponde a um campo standard usa o elemento de dados standard. Não foi criado elemento novo.

| Objeto da EF | Nome sugerido | Tipo | Descrição |
|--------------|---------------|------|-----------|
| ZMMR_GAP019 | ZMMR_PEDIDO_JAPAO | Programa | Gera ORDERS e UCHI, na tela e no job |
| ZMM019 | ZMMPEDJAPAO | Transação | Atalho de diálogo do programa |
| ZMMCL_GAP019 | ZMMM_PED_JAPAO | Classe de mensagem | Mensagens M-01 a M-11, números 001 a 011 |
| ZMMT_GAP019_FOR | ZMMT_FORN_ELEG | Tabela SM30 | `supplier` `LIFNR`, `order_relevant` e `forecast_relevant` `XFELD`. Inicial: 944301 nas duas marcas |
| ZMMT_GAP019_TPO | ZMMT_TIPO_PED | Tabela SM30 | `order_type` `BSART`. Inicial: ZIMP |
| ZMMT_GAP019_ACO | ZMMT_TIPO_ACOR | Tabela SM30 | `agreement_type` `BSART`. Inicial: LPA |
| ZMMT_GAP019_LIB | ZMMT_TIPO_LIB | Tabela SM30 | `release_type` `ABART`. Inicial: 1 |
| ZMMT_GAP019_ORG | ZMMT_ORG_CENTRO | Tabela SM30 | `purchasing_organization` `EKORG` e `plant` `WERKS_D`. Inicial vazio |
| ZMMT_GAP019_UNI | ZMMT_DEPARA_UM | Tabela SM30 | `order_unit` `BSTME`. `file_unit` CHAR 4. Inicial: PCE para 112U |
| ZMMT_GAP019_FIX | ZMMT_COD_FIXO | Tabela SM30 | `code` CHAR 20 e `value` CHAR 40. Conteúdo da seção 4.3 |
| ZMMT_GAP019_SEQ | ZMMT_SEQ_PED | Tabela de controle | `purchase_order` `EBELN`, `sequence_date` `DATUM`, `sequence_number` NUMC 3. O programa grava. Sem SM30 de consultor |

Não criar classe global, elemento de dados nem aplicação além do que a EF lista. O nome técnico do campo é inglês. O tipo, quando existe correspondente standard, é o elemento já existente. A descrição desses campos vem do elemento standard, em inglês e em português. A descrição da tabela e dos campos sem elemento standard fica em inglês no original.

### Tela

Pedido, fornecedor e centro são seleções múltiplas e não obrigatórias. Vazio não restringe: valem o parâmetro e, na tela, a autorização. Gerar pedidos e gerar forecast nascem marcados. Os dois desmarcados mostram M-08 e não gravam. O job executa sem os dois indicadores e gera as duas saídas (seção 5.1).

### Mensagens

Os textos são os da seção 7.1, sem alteração: M-01 a M-11.

### Regras que o programa implementa

RN-01 a RN-12 e DC-01, seções 6 e 5.3. Em especial:

- Pedido elegível: tipo e fornecedor nas tabelas, liberação incompleta vazia, cabeçalho não eliminado, ao menos um item válido, organização e centro autorizados na tela ou pareados na tabela do job.
- Item elegível: não eliminado, quantidade maior que zero e não completamente fornecido.
- Nove arquivos por pedido. ORDERS.7 e ORDERS.8 com zero bytes. Reexecução substitui a pasta.
- Código ausente na tabela de fixos sai em branco, com a largura da coluna.
- Quantidade com decimal não entra e gera M-10. Condição de pagamento com mais de 3 caracteres sai em branco e gera M-09.
- Endereço de entrega: primeiro o manual do item, depois o de referência, depois o do centro.
- Forecast: acordo e fornecedor elegíveis, liberação do tipo cadastrado mais recente, unidade pelo de-para. Sem de-para, a linha sai e gera M-05.
- Sequência por pedido e data, de 001 a 999. Acima de 999 não grava o pedido, mostra M-11 e mantém 999. A sequência só é gravada depois que a pasta abre e grava.
- Codificação ISO-8859-1, quebra LF, largura fixa, corte no fim da coluna.
- O job não valida o horário. O horário fica na variante, a partir de HORA_JOB.

### Testes

Os 33 cenários são CT-01 a CT-33 da seção 8. Fonte: consultor. Status: pendente. A seção 2.4 diz que tipo ZIMP, fornecedor 944301, endereços e pastas ainda não existem.

---

## 7. Execution Order (Dependencies)

1. Pacote e views já conferidos em KOMATSU_DEV_110. O pacote é `ZPKG_T3_MM_PURCHASE_ORDER`.
2. Criar as oito tabelas e a manutenção SM30 das sete tabelas de parâmetro.
3. Criar a classe de mensagem com M-01 a M-11.
4. Criar o programa e a transação na request DS4K900784.
5. Implementar a seleção, as regras RN-01 a RN-12 e a gravação dos arquivos.
6. Executar os cenários CT-01 a CT-33 quando a massa da seção 2.4 existir.

O plano está aprovado. A criação dos objetos pode ocorrer sem a massa. O passo 6 espera a massa da seção 2.4.

---

## 8. Execution Log

| Data | Evento |
|------|--------|
| 2026-12-04 | Kickoff. Análise aberta. |
| 2026-12-04 | Respostas de parâmetro, nomes e request registradas. Plano enviado para revisão. |
| 2026-12-04 | Conferência em KOMATSU_DEV_110. Views C1 confirmadas. Pacote existente reutilizado. A EF pede SAP GUI, não app Fiori. |
| 2026-12-04 | Plano aprovado. Histórias KS-283 e KS-284 criadas em KS-7. |
| 2026-12-04 | Correção: a massa da seção 2.4 trava a execução de CT-01 a CT-33, não a criação dos objetos. |
| 2026-12-04 | Oito tabelas criadas e ativadas no mandante 100, pacote ZPKG_T3_MM_PURCHASE_ORDER, request DS4K900784. |
| 2026-12-07 | Campos de negócio passaram a usar elemento de dados standard. O mandante das oito tabelas usa `MANDT`. Código fixo, unidade do arquivo e sequência continuam com tipo embutido. |
| 2026-12-07 | Nomes de campo e descrições das tabelas customizadas passaram para inglês. Elementos standard não foram alterados. |
| 2026-12-09 | Programa ZMMR_JAPAN_ORDER criado e ativado no mandante 100, request DS4K900784. Classe de mensagem ZMMM_JAPAN_ORDER. |
| 2026-12-09 | Transação de report ZMMJAPANORDER criada. Programa ZMMR_JAPAN_ORDER, tela 1000. Objeto TRAN na task DS4K900785, request DS4K900784. |

---

## 9. Blockers

| Item | Efeito |
|------|--------|
| Massa CT-01 a CT-33 | Trava a execução dos cenários de teste. Não trava a criação dos objetos. |

---

## 10. Notes & Decisions

### Technical Decisions

- Parâmetros da seção 4.2 permanecem em tabela SM30. Exceção explícita ao Development Parameters, dada pela resposta desta análise. A sequência diária continua sendo controle do programa.
- Nomes seguem o workbook. A coluna da seção 6 é a sugestão pedida na resposta de nomenclatura.
- Request DS4K900784.
- Tier 3 porque a seção 5.1 pede SAP GUI e diz que não há app Fiori nem BTP. O job e a pasta do servidor acompanham essa tela.
- Pacote `ZPKG_T3_MM_PURCHASE_ORDER`, conferido em KOMATSU_DEV_110. O nome novo `ZPKG_T3_MM_PO_JP_DEX` não será usado.

### Estimativa

Um requisito, tipo interface, complexidade funcional alta e complexidade de desenvolvimento alta: 104 h funcionais, 88 h de desenvolvimento, 192 h no total. Detalhe em `01_analise/estimativa.json`.
