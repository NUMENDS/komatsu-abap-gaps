# Plano de desenvolvimento — GAP038 Etiqueta de recebimento

Change request. Sistema `KOMATSU_DS4_100`. Request `DS4K900489` (modificável, usuário FLIMA). Task da alteração: `DS4K900902` (usuário AMATTOS, filha da DS4K900489). Pacote de destino: `ZPKG_T3_EWM` (pai `ZPKG_TIER3`).

Leitura em 14/12/2026: `ZCL_EWM_ETQ_RECEB`, `ZCL_IM_EWM_ETQ_RECEB`, `ZSEWM_PPFRTAG`, `ZSEWM_ETQ_RECEB` e `TADIR`/`E070`/`TDEVC`.

O plano cobre o que a EF pede e o código ativo não faz. O que já bate com a EF fica de fora.

## Decisões desta análise

- Escopo: tudo o que a EF descreve e o código atual não faz.
- Migrar os objetos ativos de `Z001` para `ZPKG_T3_EWM`.
- Seguir com a inclusão da inbound mesmo com a aprovação do cliente pendente na seção 1.4.
- Manter a request `DS4K900489` e gravar na task `DS4K900902`.

## O que já está no código e fica de fora

- Ação PPF pela BAdI `ZCL_IM_EWM_ETQ_RECEB`, que chama `ZCL_EWM_ETQ_RECEB`. A EF sugere `ZCL_EWM_PPF_ETQ_RECEB` e dois módulos de função. Os nomes do projeto permanecem. Não criar grupo `ZEWM_ETQ_RECEB` nem os módulos `Z_EWM_ETQ_RECEB_GET_DATA` e `Z_EWM_ETQ_RECEB_PRINT`.
- Leitura da UC por `/SCWM/HU_READ`, do aviso por `I_EWM_InbDeliveryItem`, do fornecedor por `I_Supplier`, da descrição por `I_ProductDescription`, do tipo de depósito por `I_EWM_ProductWarehouse-EWMPtwyControlStrategy` e da posição fixa por `/SCWM/BINMAT`.
- Indicador QA/IN: tipo de estoque F1 imprime `QA`, Q1 imprime `IN`.
- Quantidade da UC no campo de quantidade. REV vazio imprime `0000`.
- Sem objeto de autorização novo.

Objetos ativos, todos em `Z001`, com `DELFLAG` vazio: classe `ZCL_EWM_ETQ_RECEB`, implementação `ZCL_EWM_ETQ_RECEB` (`SXCI`), classe `ZCL_IM_EWM_ETQ_RECEB`, estruturas `ZSEWM_PPFRTAG` e `ZSEWM_ETQ_RECEB`. A classe usa `ZSEWM_PPFRTAG`. `ZSEWM_ETQ_RECEB` não entra no fluxo.

## Delta a desenvolver

### 1. Pacote

Mover para `ZPKG_T3_EWM` os cinco objetos ativos acima. Não mover as classes já eliminadas (`ZCL_EWM_ETQ_RECEB_PRC`, `ZCL_IM_CL_EWM_ETQ_RECEB`, `ZCL_EWM_ETQ_RECEB_INT`). Objeto novo deste plano nasce direto em `ZPKG_T3_EWM`.

### 2. Inbound e faixa das linhas 4 e 5

Incluir `QR_INB` em `ZSEWM_PPFRTAG`. Conteúdo igual ao `DOCNO` sem zeros à esquerda, no formato aceito pelo campo de fornecimento do RF. Procurar elemento de dados Z ou standard antes de criar; se criar, `ZEWME_QR_INB`, idioma original EN e textos em PT.

`select_data` preenche `DOCNO` e não imprime. `print_data` não tem bloco Inbound. O ZPL atual separa fornecedor/Prc/Cx e PD/POS/Dep/REV em duas faixas. A EF (2.2.1) junta as linhas 4 e 5 numa faixa de 12 mm: coluna de 70 mm com Fornecedor, Prc, Cx, PD, POS, Dep e REV em três linhas; coluna de 31 mm com `Inbound:` + número e o QR à direita. As demais zonas permanecem.

### 3. Impressão Adobe no lugar do ZPL montado na classe

A seção 1.3 escolhe formulário Adobe com saída ZPL. `print_data` monta o ZPL na classe e grava spool por `RSPO_SR_*`.

Criar formulário `ZEWMS_ETQ_RECEB` (máscara do workbook; a EF sugere `ZEWM_AF_ETQ_RECEB`) e interface Adobe `ZEWMS_ETQ_RECEB_IF`, parâmetro da estrutura `ZSEWM_PPFRTAG`. Layout 105 x 65 mm, uma etiqueta, paisagem, dispositivo ZPL, QR com correção M e lado mínimo de 10 mm (UC cerca de 12 mm). `print_data` passa a abrir o formulário (`FP_FUNCTION_MODULE_NAME`, `FP_JOB_OPEN`, chamada, `FP_JOB_CLOSE`). Erro de ADS vira a mensagem 008. Pré-visualização (`ip_preview`) gera o spool sem impressão imediata, no lugar do texto "Pré-Visualização não disponível".

### 4. Preço no lugar do peso

A estrutura já tem `PRECO_UNIT`, `PRECO_TOT` e `WAERS`. A classe não preenche e imprime peso bruto, líquido e unidade, lidos de `I_Product`. A EF não imprime peso.

Calcular pela RN07: preço líquido / unidade de preço do item (`I_PurchaseOrderItemAPI01`), convertido para a unidade da quantidade quando a unidade do preço for diferente (`I_ProductUnitsOfMeasure`). Total = quantidade x preço unitário, 3 decimais. Sem preço líquido ou sem unidade de preço: preços em branco e mensagem 005, tipo W; a etiqueta sai. Tirar o bloqueio de `check_data` que hoje recusa a impressão quando o peso bruto está vazio.

### 5. Mensagens da seção 2.6

O log usa a classe `00` número `398` e texto livre. `ZEWM_ETQ` está no `TADIR` com `DELFLAG = X`, no pacote da etiqueta de separação. Não recriar esse nome.

Criar `ZEWM_M_ETQ_RECEB` em `ZPKG_T3_EWM`, textos da EF 2.6 nos números 001 a 010, idiomas EN e PT.

| Nº | Tipo | Quando |
|----|------|--------|
| 001 | E | UC não encontrada no depósito |
| 002 | E | UC que não é ETQ, sem aviso ou sem item |
| 003 | E | Produto com lote e lote vazio na UC; não imprime |
| 004 | E | Item do aviso sem pedido e item |
| 005 | W | Sem preço; etiqueta sai com preços em branco |
| 006 | W | Sem indicador de controle de armazenagem; tipo e posição em branco; etiqueta sai |
| 007 | I | Sem posição fixa; posição em branco; etiqueta sai |
| 008 | E | Falha ao gerar o formulário |
| 009 | E | Impressora não determinada |
| 010 | S | Etiqueta impressa, com o spool |

Hoje `check_data` também bloqueia quando `LGTYP` está vazio. Pela EF isso é a mensagem 006, e a etiqueta sai.

### 6. Regras que o código não aplica

- RN02: validar tipo de UC ETQ, vínculo com aviso e item. O campo do tipo sai do cabeçalho devolvido por `/SCWM/HU_READ`, conferido na estrutura durante o desenvolvimento.
- RN03: produto administrado por lote (`I_ProductPlantBasic`, campo confirmado na CDS) sem lote no item da UC não imprime, mensagem 003. O lote não é impresso. A reavaliação na alteração do aviso é condição PPF, não código.
- Conversão de saída, sem zeros à esquerda, em partnumber, pedido, UC e inbound. Item do pedido com 4 dígitos (exemplo da EF: `00230` → `0230`).
- Descrição em PT, maiúsculas, 40 caracteres.
- Data `DD/MM/AA` e quantidades/preços com vírgula decimal e ponto de milhar, independente do usuário que dispara.
- Depósito MM por `I_EWM_PlantStorLocMapToWhse` (depósito EWM 3700). Hoje o código lê o depósito do item do pedido.

### 7. Campos cuja origem a EF ainda não fechou

Não trocar a origem já codificada enquanto a frente dona não informar outro campo.

- Prc: `I_DeliveryDocument-ZZ1_PRC_DLH`; se vazio, `I_PurchaseOrderAPI01-ZZ1_PRC_PDH`.
- Cx: `I_DeliveryDocumentItem-ZZ1_CAIXA_DLI`.
- REV: fixo `0000`. O campo do mestre de material continua pendente da frente MM (seção 1.4).

### 8. Impressora de contingência

A EF cita a TVARVC `ZEWM_ETQ_RECEB_PRINTER_3700` quando o PPF não determina impressora. Nesta solução a leitura é só por `ZCL_XX_CONSTANTES`. Não cadastrar parâmetro pelo código.

Consulta em `ZXX_I_PROCESS`: o grupo `EWM_PARAMETERS` não existe.

| Campo | Valor |
|-------|-------|
| Classificação | NOVO_GRUPO |
| Group Name | EWM_PARAMETERS |
| Group Description | Gestão de Armazéns |
| Process Name | GOODS_RECEIPT_LABEL |
| Process Description | Etiqueta de recebimento |
| Constant Name | PENDENTE_VALIDACAO |
| Constant Description | Impressora de contingência do recebimento |
| Active | Pendente |
| Tipo | Intervalo, valor único |
| Método ABAP | get_single |
| Parameter Name | PRINTER |
| Validação dos nomes | Processo proposto para aprovação. Nome da constante não está na EF no formato do Development Parameters. |
| Cadastro SAP | Necessário, manual, depois do nome confirmado |

Sem grupo, constante inativa ou valor vazio: mensagem 009 e status 2. Sem impressora fixa no código.

Tipo de UC ETQ, depósito 3700 e tipos de estoque F1/Q1 permanecem literais. A EF fixa esses valores nesta etiqueta, e 3700 + ETQ são critério do registro de condição PPF.

Não foram identificadas outras necessidades de parametrização pelo Development Parameters.

## Configuração que este plano não altera sozinho

Não foi lida a condição em `/SCWM/PRHU6` nem a definição da ação. Conferir, sem recriar o que já estiver certo: depósito 3700, tipo de UC ETQ, ação imediata, impressora da Zebra, reavaliação na gravação do aviso (RN03) e no máximo uma ação processada com sucesso por UC (RN04). A reimpressão manual continua pela mesma ação.

## Fora do código

- Aprovação do layout da inbound pelo key user: o desenvolvimento segue mesmo assim.
- Especificação de embalagem, tipo de UC ETQ, impressora na SPAD e ADS: premissas, não são objeto deste GAP.
- Menu RF standard, sem alteração. O teste T22 confere se o QR da inbound é aceito na tela inicial.

## Testes

Unitários na classe, com dobro da leitura externa: QA/IN (F1, Q1 e outro), bloqueio de lote, preço com unidade de preço diferente de 1, conversão de unidade, DOCNO/QR sem zeros, mensagem 005 e 006 sem impedir a etiqueta.

Funcionais da EF, no DS4_100 e depois no QAS: T01 a T22. Os que cobrem este delta são T07, T08, T10, T11, T16, T18, T19 e T22. Massa real de aviso, UC e Zebra fica com o funcional.

ATC na classe alterada, na estrutura e na classe de mensagens, worklist zerada antes de encerrar o desenvolvimento.

## Ordem

1. Pacote dos objetos ativos para `ZPKG_T3_EWM`, na task `DS4K900902`.
2. Campo `QR_INB` e classe de mensagens.
3. Coleta: inbound, preço, depósito MM, lote, tipo ETQ, conversões e mensagens 001 a 007 e 009.
4. Formulário Adobe e troca do `print_data`.
5. Impressora de contingência só depois do nome da constante.
6. Testes unitários, ATC e cenários T01 a T22.
