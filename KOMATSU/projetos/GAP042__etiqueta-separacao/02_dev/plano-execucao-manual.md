# Execução manual — GAP042

Sistema: `KOMATSU_DEV_100`. Request: `DS4K900663`. Fonte: EF v16 e `01_analise/DEVELOPMENT_PLAN.md`, aprovado em 23/11/2026. Este arquivo é o roteiro para fazer na mão o que a EF pede.

Nomes técnicos seguem o workbook desde 24/11/2026. A decisão anterior, de seguir a EF, foi substituída. Objetos já gravados com o nome da EF (`ZEWM_ETQ`, `ZSEWM_ETQ_SEP`, `ZTTEWM_ETQ_SEP`) saem do pacote. A classe local `$TMP` `ZCL_GAP042_TTYP_PUT` também sai.

O aplicativo só lê. Não gravar ordem, PMR, tarefa nem estoque. Não ler `I_EWM_ProdnMatlReqHeader` nem `I_EWM_ProdnMatlReqItem`. Não criar IDoc, BAPI, RFC nem API externa. Desde 25/11/2026 a coleta e a impressão ficam na classe `ZEWMCL_ETQ_SEP_DADOS`, sem `COMMIT`. A EF pede grupo de funções; essa decisão foi substituída. O grupo `ZEWMG_ETQ_SEP`, se já existir no pacote, sai.

Depósito `3700`, tipo de destino `AAP` e idioma `PT` ficam literais no código. O card KS-209 cadastra esses valores em `ZCL_XX_CONSTANTES` depois, quando os nomes das constantes forem informados. Não inventar o nome da constante.

## A definir antes de gravar

Preencha aqui. O passo que depende do item não começa enquanto a linha estiver em branco.

| ID | O que falta | Onde trava | Valor |
|---|---|---|---|
| D1 | Pacote `ZPKG_T3_EWM_PSA_LABEL` sob `ZPKG_T3_EWM` | Passo 1 | Criado |
| D2 | Abstract entity da ação Imprimir | Passo 6 | `ZEWM_I_ETQ_SEP_PRINT` |
| D3 | Classe do behavior pool | Passo 6 | `ZEWMCL_ETQ_SEP` |
| D4 | Service definition | Passo 7. Binding `ZEWM_UI_ETQ_SEP_O4` | `ZEWM_UI_ETQ_SEP` |
| D5 | Objeto standard que converte o produto (`MATNR`) em `MATID` para `/SCWM/TPSASTAGE` | `SELECT` da posição de destino no passo 4 | |
| D6 | Ordens reais dos cenários T01–T25 | Passo 9. Sem elas o teste não fecha | |

Mais de uma posição para a mesma AAP e produto, inclusive por `ENTITLED` diferente, já está decidido: posição de destino em branco e mensagem 033, sem escolher.

## 1. Pacote

Pacote `ZPKG_T3_EWM_PSA_LABEL` criado, superpacote `ZPKG_T3_EWM`. Request `DS4K900663`. Todos os objetos novos deste GAP entram nesse pacote.

## 2. Mensagens

Classe `ZEWMM_ETQ_SEP`, pacote do passo 1, request `DS4K900663`. A classe `ZEWM_ETQ` já gravada não segue o workbook e deve ser excluída depois de copiar os textos. Na `SE91` entram só o número e o texto. A coluna Tipo não existe nessa tela: E, W, I ou S são escolhidos depois, na chamada `MESSAGE` ou na severidade da mensagem RAP.

| Nº | Tipo | Texto |
|---|---|---|
| 020 | E | Informe a ordem de produção / PMR |
| 021 | W | Ordem &1 não liberada; sem PMR no EWM |
| 022 | I | Nenhum componente com área de abastecimento para a seleção |
| 023 | E | Marque ao menos uma linha para imprimir |
| 024 | E | Impressora &1 não existe |
| 025 | E | Erro ao gerar o formulário da etiqueta: &1 |
| 026 | S | &1 etiqueta(s) enviada(s) ao spool &2 |
| 027 | W | Componente &1 sem descrição em PT |
| 028 | I | Produto &1 sem posição fixa no tipo &2; posição de origem em branco |
| 029 | I | Produto &1 com mais de uma posição fixa no tipo &2; posição de origem em branco |
| 030 | I | &1 com mais de um indicador no 3700; tipo e posição de origem em branco |
| 031 | I | &1 sem indicador de controle no 3700; tipo e posição de origem em branco |
| 032 | I | Produto &1 sem posição atribuída na AAP &2; posição de destino em branco |
| 033 | I | &1 com mais de uma posição na AAP &2; posição de destino em branco |

Mensagem E na seleção impede a lista. Mensagem E na impressão não gera spool. Mensagem W e I aparecem no app e a etiqueta segue.

Pronto quando as quatorze mensagens estão ativas na `SE91`, cada uma com número e texto. O tipo fica para o código que dispara a mensagem.

## 3. Estrutura e tipo de tabela

Ainda no pacote e na request do passo 1.

1. Estrutura `ZEWMS_ETQ_SEP`. Campos da EF, seção 2.1. Conferir o elemento de cada campo no fonte da CDS antes de fixar o tipo. Não usar `TYPE ekpo-...` nem tipo de tabela clássica se o campo veio de CDS. A estrutura `ZSEWM_ETQ_SEP` já gravada não segue o workbook e deve ser excluída.
2. Chave da linha, também chave da custom entity: `AUFNR`, `RSNUM`, `RSPOS`.
3. Impressos no layout: `AUFNR`, `MATNR`, `QR_MATNR`, `MAKTX`, `LGTYP_ORIG`, `LGPLA_ORIG`, `BDMNG`, `DATA_PROD`, `MAQUINA`, `SERIE`, `LGTYP_DEST`, `LGPLA_DEST`, `DATA_IMP`.
4. Na estrutura e na lista, fora do layout: `WERKS`, `MEINS`, `CHARG`, `PRVBE`, `PRVBE_TXT`, `VORNR`, `ARBPL`. `RSNUM` e `RSPOS` ficam ocultos na lista.
5. `QR_MATNR` guarda só o código do produto, sem zeros à esquerda.
6. Tipo de tabela `ZEWMT_ETQ_SEP` sobre `ZEWMS_ETQ_SEP`. O tipo `ZTTEWM_ETQ_SEP` já gravado não segue o workbook e deve ser excluído.

Pronto quando os dois objetos ativam e a estrutura tem os campos da seção 2.1.

## 4. Classe de coleta e impressão

Classe `ZEWMCL_ETQ_SEP_DADOS`, no pacote e na request do passo 1. Sem `COMMIT`. O behavior pool `ZEWMCL_ETQ_SEP` e a query `ZEWMCL_ETQ_SEP_QUERY` continuam separados: esta classe só lê e imprime.

### Coleta

Importa o intervalo de ordem, tipo `SHP_AUFNR_RANGE_T`. Exporta a lista `ZEWMT_ETQ_SEP` e `BAPIRET2`.

1. Intervalo vazio: mensagem 020 e lista vazia.
2. Ordem em `I_MfgOrderWithStatus`. Manter só `OrderIsReleased`. A data de produção é `MfgOrderActualReleaseDate`. Ordem não liberada: mensagem 021, fora da lista.
3. Autorização `C_AFKO_AWK` por centro (`WERKS`) e tipo de ordem (`AUFART`). Neste sistema o objeto não tem atividade. Sem autorização, a ordem sai da lista.
4. Componentes em `I_MfgOrderOperationComponent`. O campo da área de abastecimento é `SupplyArea`, não `ProductionSupplyArea`. Sem `SupplyArea`, o componente sai. Lista vazia: mensagem 022.
5. Saída de ordem e material sem zeros à esquerda, ALPHA e MATN1, como a EF pede.
6. Descrição em `I_ProductDescription`, idioma `PT`. Sem descrição: mensagem 027 e `MAKTX` em branco.
7. Origem: `I_EWM_ProductWarehouse-EWMPtwyControlStrategy` no depósito `3700`. Mais de um indicador: tipo e posição em branco, mensagem 030. Nenhum: mensagem 031.
8. Posição fixa em `/SCWM/BINMAT`, depósito `3700`, produto e tipo. Nenhuma: mensagem 028. Mais de uma: mensagem 029, sem escolher.
9. **A definir: D5.** Destino: `LGPLA` de `/SCWM/TPSASTAGE` para a AAP do componente. A chave do produto é `MATID`, com `ENTITLED`. Sem o objeto de conversão, não gravar esse `SELECT`. Nenhuma posição: mensagem 032. Mais de uma: mensagem 033, sem escolher. `LGTYP_DEST` fixo `AAP`.
10. Série em faixas, como a EF seção 2.3. A T24 espera `1 a 5, 7 a 9`.
11. Antes de cada `SELECT`, abrir o fonte da CDS e usar o elemento lido. Estes fontes ainda não foram abertos na análise: `I_ManufacturingOrderItem`, `I_ManufacturingOrderOperation`, `I_MfgOrderItemSerialNumber`, `I_WorkCenter`, `I_Product`, `I_ProductDescription` e `EWMPtwyControlStrategy` em `I_EWM_ProductWarehouse`.

### Impressão

Importa a lista, a impressora e as cópias (`INT1`, padrão 1). Exporta o spool.

1. Impressora inexistente: mensagem 024, sem spool.
2. `FP_FUNCTION_MODULE_NAME` de `ZAFEWM_ETQ_DADOS`.
3. Um `FP_JOB_OPEN` sem diálogo: `DEVICE = PRINTER`, `DEST` = impressora, `NODIALOG = X`, `REQIMM = X`, `REQNEW = X`.
4. Uma chamada do formulário por cópia de cada linha, com `IS_ETQ`.
5. `FP_JOB_CLOSE`. Sucesso: mensagem 026 com a quantidade e o spool. `CX_FP_API`: mensagem 025.

Pronto quando a classe ativa e um teste direto da coleta, com uma ordem liberada real, devolve componente com `SupplyArea` e descarta ordem não liberada.

## 5. Adobe na SFP

Reproduzir o modelo aprovado: 70 mm de largura por 44 mm de altura, uma etiqueta por página, orientação paisagem. A seção 2.2.1 da EF fixa a folha e as zonas, e deixa a proporção de cada faixa para o protótipo. As medidas abaixo são esse protótipo. Fonte Arial. Rótulo em peso normal. Valor em negrito. Campo vazio imprime só o rótulo. Decimal com vírgula. Texto que não cabe é cortado na zona. Número de cópias não entra no formulário.

O rótulo do meio diz "Posição Dep Destino:", e o valor dessa zona é `LGPLA_ORIG`, a posição fixa de origem. A posição da AAP é o "Posição Dep Destino:" grande, embaixo, campo `LGPLA_DEST`. O texto do modelo permanece.

No Designer, unidade em milímetros. Âncora no canto superior esquerdo. Coordenada X cresce para a direita e Y cresce para baixo. Em todo objeto, desmarcar Expandir para caber na largura e na altura.

O Designer não grava 0: o canto da área de conteúdo fica em 1,0012 mm. Todo X e todo Y do layout, faixa e campo, já inclui esses 1,0012 mm. Largura e altura não levam esse acréscimo.

### 5.1 Interface

1. Transação `SFP`. Selecionar Interface. Nome `ZAFIEWM_ETQ_DADOS`. Criar.
2. Descrição: `Dados da etiqueta de separacao`. Pacote do passo 1. Request `DS4K900663`.
3. Tipo da interface: baseada no dicionário ABAP.
4. Na interface, criar o parâmetro de importação `IS_ETQ`, tipo `ZEWMS_ETQ_SEP`.
5. No contexto, arrastar `IS_ETQ` da interface para o contexto, com os campos da estrutura.
6. Ativar a interface antes de criar o formulário.

### 5.2 Formulário

1. Ainda na `SFP`, selecionar Formulário. Nome `ZAFEWM_ETQ_DADOS`. Criar. Não usar o botão de copiar.
2. Descrição: `Etiqueta de picking`. Interface: `ZAFIEWM_ETQ_DADOS`. Mesmo pacote e mesma request.
3. No contexto do formulário, arrastar `IS_ETQ` para o contexto. Sem esse nó, o layout não enxerga os campos.
4. Abrir o layout. O Adobe LiveCycle Designer abre a partir da `SFP`.

### 5.3 Página e moldura

1. Na hierarquia, a página mestre fica com o nome `PaginaMestre`. Paleta Objeto: papel Personalizado, largura 70 mm, altura 44 mm, orientação Paisagem. Margens da página 0 mm. Ocorrência mínima 1 e máxima 1. Sem página seguinte.
2. A área de conteúdo dessa página mestre se chama `AREA_ETQ`. X 1,0012 mm, Y 1,0012 mm, largura 68 mm, altura 42 mm. A margem de 1 mm evita a borda cair fora da mídia. O Designer mostra 1,0012 no lugar de 1.
3. Na página de design, criar um subformulário `SUB_ETQ`. Conteúdo Posicionado. X 1,0012 mm, Y 1,0012 mm, largura 68 mm, altura 42 mm. Borda sólida preta de 0,3 mm nos quatro lados. Tudo o que se imprime fica dentro dele.

Objeto de texto estático: biblioteca Texto. Objeto de valor: biblioteca Campo de texto, legenda Nenhum, vínculo normal com o campo de `IS_ETQ`. Objeto de QR: biblioteca Código de barras, simbologia QR Code. Objeto de divisória: biblioteca Linha.

### 5.4 Faixas

As faixas são subformulários posicionados, filhos de `SUB_ETQ`. A coluna principal tem 62 mm. Os 6 mm da direita são a data de impressão.

| Faixa | Objeto | X | Y | Largura | Altura |
|---|---|---:|---:|---:|---:|
| Título | `SUB_TITULO` | 1,0012 | 1,0012 | 62 | 4,5 |
| Produto e QR | `SUB_PRODUTO` | 1,0012 | 5,5012 | 62 | 12 |
| Descrição | `SUB_DESCRICAO` | 1,0012 | 17,5012 | 62 | 4,5 |
| Origem e quantidade | `SUB_ORIGEM` | 1,0012 | 22,0012 | 62 | 7 |
| Ordem | `SUB_ORDEM` | 1,0012 | 29,0012 | 62 | 5 |
| Rodapé | `SUB_RODAPE` | 1,0012 | 34,0012 | 62 | 9 |
| Data vertical | `SUB_DATA` | 63,0012 | 4,0012 | 6 | 36 |

Cada faixa, exceto `SUB_DATA`, leva uma linha horizontal na base: objeto Linha, preta, espessura 0,2 mm, X 1,0012, largura 62 mm. O Y da linha é o fim da faixa: título 5,5012, produto 17,5012, descrição 22,0012, origem 29,0012, ordem 34,0012. `SUB_RODAPE` não leva essa linha, porque a borda de `SUB_ETQ` já fecha a etiqueta.

#### Título

Dentro de `SUB_TITULO`:

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_TITULO` | Texto | `Etiqueta de Picking` | 1,0012 | 1,6012 | 62 | 3,3 | Arial 8 negrito, centralizado |

#### Produto e QR

Dentro de `SUB_PRODUTO`:

| Nome | Biblioteca | Vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `MATNR` | Campo de texto | `IS_ETQ.MATNR` | 2,0012 | 2,0012 | 46 | 10 | Arial 14 negrito, à esquerda, meio vertical |
| `QR_MATNR` | Código de barras, QR Code | `IS_ETQ.QR_MATNR` | 50,0012 | 1,0012 | 12 | 12 | sem texto ao lado |

Para colocar o QR:

1. Aba **Visualização de projeto**, não Páginas-mestras. Na hierarquia, selecione `SUB_PRODUTO`.
2. **Biblioteca de objetos**, grupo **Padrão**, objeto **Código de barras**. Arraste para dentro de `SUB_PRODUTO`. Não use **Código de barras para formulários impressos**: esse objeto não tem vínculo de campo e aparece com o raio e o X vermelho.
3. Na hierarquia, renomeie o objeto para `QR_MATNR`.
4. Aba **Layout**: X 50,0012, Y 1,0012, largura 12, altura 12. Desmarque **Expandir p/ ajustar** na largura e na altura.
5. Aba **Objeto**: simbologia **QR Code**. Local do texto **Nenhum**. Nível de correção de erro **Médio**.
6. Painel **Vínculo**: use vínculo de dados normal e aponte para `IS_ETQ` → `QR_MATNR`. O símbolo leva só esse valor, sem texto fixo na frente.

12 mm é o lado deste protótipo. No teste de layout o coletor precisa ler o símbolo. Se não ler, aumentar o quadrado para 14 mm e reduzir `MATNR` na mesma faixa, sem invadir `SUB_DESCRICAO`.

#### Descrição

Dentro de `SUB_DESCRICAO`:

| Nome | Biblioteca | Vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `MAKTX` | Campo de texto | `IS_ETQ.MAKTX` | 2,0012 | 1,4012 | 60 | 3,7 | Arial 8 negrito, centralizado, uma linha |

#### Origem e quantidade

Dentro de `SUB_ORIGEM`, três colunas. O rótulo fica em cima e o valor embaixo.

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_LGTYP_ORIG` | Texto | `Tipo Dep Origem:` | 2,0012 | 1,3012 | 17 | 2,4 | Arial 6 |
| `LGTYP_ORIG` | Campo de texto | `IS_ETQ.LGTYP_ORIG` | 2,0012 | 3,8012 | 17 | 3,6 | Arial 8 negrito |
| `TXT_LGPLA_ORIG` | Texto | `Posição Dep Destino:` | 20,0012 | 1,3012 | 24 | 2,4 | Arial 6 |
| `LGPLA_ORIG` | Campo de texto | `IS_ETQ.LGPLA_ORIG` | 20,0012 | 3,8012 | 24 | 3,6 | Arial 8 negrito |
| `TXT_BDMNG` | Texto | `Qtde` na primeira linha e `Necessidade:` na segunda | 45,0012 | 1,2012 | 17 | 2,8 | Arial 6, centralizado |
| `BDMNG` | Campo de texto | `IS_ETQ.BDMNG` | 45,0012 | 4,1012 | 17 | 3,4 | Arial 10 negrito, centralizado |

`BDMNG`: na aba Objeto, botão Padrões, categoria Número. Padrão de dados `num{zzzzzzzz9.99}`. Padrão de exibição e de edição `num{zzzz9.99}`. O ponto desses padrões é o símbolo da casa decimal, não o caractere que sai na etiqueta. Idioma do campo: Português (Brasil). Com isso, o valor `4` aparece `4,00`. Não digitar `4,00` no valor padrão do objeto: o Designer lê isso como inteiro e apaga o `,00`.

#### Ordem

Dentro de `SUB_ORDEM`. Rótulo e valor na mesma linha.

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_AUFNR` | Texto | `PMR:` | 2,0012 | 2,2012 | 8 | 2,6 | Arial 6 |
| `AUFNR` | Campo de texto | `IS_ETQ.AUFNR` | 10,0012 | 1,8012 | 18 | 3,2 | Arial 8 negrito |
| `TXT_DATA_PROD` | Texto | `Data de Produção:` | 29,0012 | 2,2012 | 18 | 2,6 | Arial 6 |
| `DATA_PROD` | Campo de texto | `IS_ETQ.DATA_PROD` | 47,0012 | 1,8012 | 15 | 3,2 | Arial 8 negrito |

`DATA_PROD`: padrão de dados `date{YYYYMMDD}`, padrão de exibição `date{DD/MM/YY}`.

#### Rodapé

Dentro de `SUB_RODAPE`, três colunas separadas por linha vertical preta de 0,2 mm, da altura inteira da faixa.

| Nome | Biblioteca | X | Y | L | A |
|---|---|---:|---:|---:|---:|
| `LINHA_RODAPE_1` | Linha | 27,0012 | 1,0012 | 0 | 9 |
| `LINHA_RODAPE_2` | Linha | 43,0012 | 1,0012 | 0 | 9 |

Coluna da máquina, à esquerda da primeira linha:

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_MAQUINA` | Texto | `Máquina/componente:` | 2,0012 | 1,2012 | 24 | 2 | Arial 6 |
| `MAQUINA` | Campo de texto | `IS_ETQ.MAQUINA` | 2,0012 | 3,1012 | 24 | 2,2 | Arial 7 negrito |
| `TXT_SERIE` | Texto | `Série(s):` | 2,0012 | 5,4012 | 24 | 1,8 | Arial 6 |
| `SERIE` | Campo de texto | `IS_ETQ.SERIE` | 2,0012 | 7,2012 | 24 | 2,4 | Arial 7 negrito, uma linha |

Coluna do tipo, entre as duas linhas:

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_LGTYP_DEST` | Texto | `Tipo Dep Destino:` | 27,6012 | 1,4012 | 14,8 | 2,4 | Arial 6, centralizado |
| `LGTYP_DEST` | Campo de texto | `IS_ETQ.LGTYP_DEST` | 27,6012 | 4,2012 | 14,8 | 4 | Arial 10 negrito, centralizado |

Coluna da posição, à direita da segunda linha:

| Nome | Biblioteca | Texto ou vínculo | X | Y | L | A | Fonte |
|---|---|---|---:|---:|---:|---:|---|
| `TXT_LGPLA_DEST` | Texto | `Posição Dep Destino:` | 43,6012 | 1,3012 | 18,8 | 2,2 | Arial 6, centralizado |
| `LGPLA_DEST` | Campo de texto | `IS_ETQ.LGPLA_DEST` | 43,6012 | 3,6012 | 18,8 | 5,8 | Arial 11 negrito, centralizado, meio vertical |

O valor que a classe grava em `LGTYP_DEST` é `AAP`.

#### Data de impressão

`SUB_DATA` é um subformulário posicionado, X 63,0012 mm, Y 4,0012 mm, largura 6 mm, altura 36 mm. Dentro dele, um único campo de texto `DATA_IMP`, X 1,0012 mm, Y 1,0012 mm, largura 36 mm, altura 4 mm, rotação 90 graus. Depois da rotação, arrastar o conjunto até ele ocupar a faixa da direita e o texto subir de baixo para cima. Se o texto sair de cabeça para baixo, usar 270 graus.

O campo leva o rótulo fixo `Data impressão:` na legenda, posição À esquerda, e o valor vinculado a `IS_ETQ.DATA_IMP`. Fonte Arial 6. O mesmo padrão de data de `DATA_PROD`: dado `date{YYYYMMDD}`, exibição `date{DD/MM/YY}`. O resultado impresso é `Data impressão: 16/09/26` na vertical.

Fora do layout: `RSNUM`, `RSPOS`, `WERKS`, `MEINS`, `CHARG`, `PRVBE`, `PRVBE_TXT`, `VORNR` e `ARBPL`.

### 5.5 Conferir contra o modelo

Na pré-visualização do Designer, usar estes valores e comparar com a etiqueta de exemplo. A prova preenchida à mão em 25/11/2026 está em `02_dev/sfp-zafewm-etq-dados-preview-manual.png`. O QR fica em branco nessa prova porque o símbolo não recebe valor digitado.

| Campo | Valor de prova |
|---|---|
| `MATNR` e `QR_MATNR` | `4170445230` |
| `MAKTX` | `MANGUEIRA DE BORRACHA` |
| `LGTYP_ORIG` | `1` |
| `LGPLA_ORIG` | `KM1223B1` |
| `BDMNG` | `4,00` |
| `AUFNR` | `123456` |
| `DATA_PROD` | `16/09/26` |
| `MAQUINA` | `WA200-6` |
| `SERIE` | `B30249` |
| `LGTYP_DEST` | `AAP` |
| `LGPLA_DEST` | `F10_KMLINHA` |
| `DATA_IMP` | `16/09/26` |

Ativar o formulário na `SFP`.

Pronto quando a página está em 70 x 44 mm, a pré-visualização reproduz o modelo e uma chamada do formulário gera uma página. O QR precisa ser lido no coletor no teste de layout.

## 6. RAP

1. Custom entity `ZEWM_C_ETQ_SEP`. Chave `AUFNR`, `RSNUM`, `RSPOS`. Query provider `ZEWMCL_ETQ_SEP_QUERY`. O sistema recusa `@AccessControl.authorizationCheck` em `define root custom entity`; a autorização de exibição continua em `ZEWMCL_ETQ_SEP_DADOS`.
2. Filtro obrigatório: intervalo de ordem. Ajuda de pesquisa `I_MfgOrderStdVH`, já anotada em `ManufacturingOrder` na `I_MfgOrderWithStatus`.
3. `ZEWMCL_ETQ_SEP_QUERY` implementa `IF_RAP_QUERY_PROVIDER` e chama a coleta de `ZEWMCL_ETQ_SEP_DADOS`. A autorização `C_AFKO_AWK` fica nessa coleta.
4. Behavior unmanaged de `ZEWM_C_ETQ_SEP`, sem draft. Ação de instância Imprimir.
5. Abstract entity `ZEWM_I_ETQ_SEP_PRINT`: impressora e número de cópias. Impressora e cópias são parâmetros da ação, não filtros da lista. Padrão da impressora: a do usuário. Padrão de cópias: 1.
6. Behavior pool `ZEWMCL_ETQ_SEP`: `GET_GLOBAL_AUTHORIZATIONS` verifica `S_SPO_DEV` para a impressora. Sem autorização, a ação é recusada. A ação chama a impressão de `ZEWMCL_ETQ_SEP_DADOS` sem `COMMIT`. Sem linha selecionada: mensagem 023.

Pronto quando a custom entity ativa, a query devolve a mesma lista da classe e a ação Imprimir chama a impressão.

## 7. Serviço

1. Service definition `ZEWM_UI_ETQ_SEP`, expondo `ZEWM_C_ETQ_SEP` e a ação Imprimir.
2. Service binding `ZEWM_UI_ETQ_SEP_O4`, OData V4, UI. Publicar o binding.

Pronto quando o binding publicado abre o preview da lista.

## 8. Launchpad e role

O app `ZUI5_ETQ_SEP` já está no repositório, List Report sobre `ZEWM_UI_ETQ_SEP_O4`. Faltam o objeto semântico, o catálogo, o grupo e a role.

Catálogo, grupo e objeto semântico são customizing do mandante 100. A transação pede uma request de customizing. Essa request é outra, separada da `DS4K900663`.

### 8.1 Objeto semântico

Transação `/UI2/SEMOBJ`.

| Campo | Valor |
|---|---|
| Objeto semântico | `ZEWM_UI5_ETQ_SEP` |
| Nome | `Etiqueta de separacao` |

### 8.2 Catálogo, tile e target mapping

Transação `/UI2/FLPD_CUST`. Catálogo novo.

| Campo | Valor |
|---|---|
| ID do catálogo | `ZBC_ETQ_SEP` |
| Título | `Etiqueta de separacao` |

No catálogo, criar o target mapping.

| Campo | Valor |
|---|---|
| Objeto semântico | `ZEWM_UI5_ETQ_SEP` |
| Ação | `display` |
| Tipo de aplicação | SAPUI5 Fiori App |
| Título | `Etiqueta de separacao` |
| URL | `/sap/bc/ui5_ui5/sap/zui5_etq_sep` |
| ID | `zui5.etq.sep` |

No mesmo catálogo, criar o tile estático apontando para esse target mapping.

| Campo | Valor |
|---|---|
| Título | `Etiqueta de separacao` |
| Objeto semântico | `ZEWM_UI5_ETQ_SEP` |
| Ação | `display` |
| Ícone | `sap-icon://print` |

Se o tile abrir em branco, na `SICF` conferir se o serviço `/sap/bc/ui5_ui5/sap/zui5_etq_sep` está ativo.

### 8.3 Grupo

Na mesma `/UI2/FLPD_CUST`, grupo novo. Incluir o tile do catálogo `ZBC_ETQ_SEP`.

| Campo | Valor |
|---|---|
| ID do grupo | `ZBG_ETQ_SEP` |
| Título | `Etiqueta de separacao` |

### 8.4 Role

A role não tem máscara no workbook. Não gravar a role enquanto o nome não for definido.

Quando o nome existir, na `PFCG`:

1. No menu, atribuir o catálogo `ZBC_ETQ_SEP` e o grupo `ZBG_ETQ_SEP`.
2. Nas autorizações, manter o que o catálogo propõe para `S_SERVICE` do binding `ZEWM_UI_ETQ_SEP_O4`.
3. Incluir `C_AFKO_AWK` com centro (`WERKS`) e tipo de ordem (`AUFART`) dos operadores. Esse objeto não tem atividade.
4. Incluir `S_SPO_DEV` das impressoras de etiqueta que o operador vai usar.
5. Não criar objeto de autorização novo.
6. Atribuir a role ao usuário de teste e abrir o launchpad. O grupo mostra o tile. O filtro de ordem é obrigatório.

Pronto quando um usuário com a role abre o app, informa uma ordem e vê a lista.

## 9. Teste

**A definir: D6.** Cenários T01–T25 da EF, seção 3, com ordem real no mandante de testes do DEV. Sem a ordem, o cenário fica aberto.

Conferir em especial:

- T24: série `1 a 5, 7 a 9`.
- T25: posição de destino em branco e mensagem 032.
- Ordem não liberada: mensagem 021, fora da lista.
- Nenhuma linha marcada: mensagem 023, sem spool.
- Impressão: uma etiqueta por cópia, todas no mesmo spool, mensagem 026.
- A mesma linha pode ser impressa de novo.

Pronto quando cada cenário tem a ordem usada e o resultado igual ao da EF.
