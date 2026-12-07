# Plano de desenvolvimento — GAP020 Forecast semanal

Status: aprovado em 2026-12-07 pelo botão do Factory Wizard.

## Entendimento

O comprador abre uma transação no SAP GUI, informa empresa, fornecedor, centro, material e um intervalo de datas, e vê na tela a programação semanal dos pedidos de compra que nasceram de requisição. O mesmo processamento grava um arquivo `.xls` por fornecedor no servidor. O horizonte é de 24 semanas. Fora desse desenho ficam a conversão da requisição (ME59N), o plano de remessas (LPA), o EDI, o recebimento (MIGO), a fatura (MIRO), o formulário de contrato e as tabelas de nota fiscal.

## Decisões já registradas

Estas frases são as respostas enviadas. Nenhuma outra resposta foi completada por inferência.

| Pergunta | Resposta |
|---|---|
| Sistema | KOMATSU_DS4_100 |
| Parâmetros | Vamos manter a ideia da SM30 assim como indica a spec |
| Campos de material | Custom fields, sem append |
| Nomes | Utilize o que está previso no workbook. Encontrei-o na pasta /KOMATSU/_workbook/ |
| Arquivo | SpreadsheetML XML 2003 |
| Request | DS4K900805 |
| Massa de teste | Ainda não há cenários de teste no client 100. Analise se possui no client 110 e 130. Não crie nenhum cenário no 130, se for necessário, pode adicionar cenário no ambiente 110. |

## O que o plano aplica em cima dessas respostas

- **Workbook.** O texto `FORECAST_SEMANAL` sai do título da especificação aplicado na máscara do workbook. A aprovação deste plano confirma esses nomes. Se o texto não servir, é aqui que se troca.
- **Classe de mensagens.** `ZMMM_FORECAST_SEMANAL` tem 21 caracteres e a classe de mensagens aceita 20. O nome proposto é `ZMMM_FORECAST_SEM`.
- **Tabelas SM30.** Continuam com os nomes da especificação, porque a resposta da SM30 prevalece sobre a máscara do workbook nesses três objetos.

## Objetos

Pacote existente, reutilizado: `ZPKG_T3_MM_PURCHASE_ORDER` (descrição em inglês: Package for MM Purchase Orders), abaixo de `ZPKG_T3_MM`. Nenhum pacote novo.

| Objeto | Nome | Papel |
|---|---|---|
| Programa | `ZMMR_FORECAST_SEMANAL` | Tela de seleção, ALV e geração do arquivo |
| Transação | `ZMM_FORECAST_SEMANAL` | Atalho do comprador para o programa |
| Classe de mensagens | `ZMMM_FORECAST_SEM` | M-01 e M-02 |
| Tabela | `ZMMT_GAP020_EMP` | Empresa em que a transação roda (SM30) |
| Tabela | `ZMMT_GAP020_TPO` | Tipos de pedido admitidos (SM30) |
| Tabela | `ZMMT_GAP020_AMB` | Diretório do arquivo por ambiente (SM30) |

Consulta no `KOMATSU_DS4_100`: nenhum desses nomes está no `TADIR`. A request `DS4K900805` existe, está modificável (`TRSTATUS` D) e o dono é `AMATTOS`.

Tier 3, porque a especificação pede SAP GUI, ALV, `OPEN DATASET`, SM30 e leitura direta de `J_1BTXIP1`. Não é atalho de conveniência.

## Regras que o programa executa

A fonte é a especificação funcional, seções de regra e o De/Para. O plano não reescreve a regra.

- Só entra pedido cujo item tenha requisição de origem. Tipo de pedido e empresa saem das tabelas SM30. Tipo vazio na SM30 não traz pedido e emite M-01. Range vazio não é tratado como “vale tudo”.
- Horizonte de 24 semanas a partir da data base da tela. Quantidade e data da divisão caem na semana correspondente.
- Condição PB00. IPI lido em `J_1BTXIP1` pela data vigente. A especificação registra que não há CDS C1 para essa tabela; a leitura direta fica documentada como exceção de Clean Core.
- Demais dados de pedido, item, divisão, preço, histórico e texto do produto (idioma P) pelas CDS citadas na seção 4.1 da especificação: `I_PurchaseOrderAPI01`, `I_PurchaseOrderItemAPI01`, `I_PurOrdScheduleLineAPI01`, `I_PurOrdPricingElementAPI01`, `I_PurchaseOrderHistoryAPI01`, `I_ProductPlantIntlTrd`, `I_ProductText`.
- Layout de 43 colunas, blocos De/Para e mensagens M-01 (sem dados) e M-02 (arquivo gerado), como a especificação.

## Custom fields

Não há append em `MARC` e a estrutura `ZZ_MARC_GAP020` não será criada.

Três custom fields na visão de centro do produto, com os comprimentos da especificação:

| Uso na tela | Tamanho | Conteúdo |
|---|---|---|
| Revisão | CHAR 4 | texto |
| Rese | CHAR 1 | S ou N, exibido como Sim ou Não |
| Recof | CHAR 1 | S ou N, exibido como Sim ou Não |

O nome técnico de cada campo nasce no app de custom fields. O programa lê o nome publicado por esse app. Este plano não inventa `ZZREVISAO`, `ZZRESE` nem `ZZRECOF`.

## Arquivo

Um arquivo por fornecedor, extensão `.xls`, conteúdo SpreadsheetML XML 2003, gravado com `OPEN DATASET` no diretório da tabela de ambiente. Cabeçalhos mesclados, decimal brasileiro e zeros à esquerda preservados, no desenho da DC-01. O modelo HTML citado na evidência da especificação não é o formato gravado.

## Massa de teste

Leitura em 07/12/2026, sem gravar nada:

| Mandante | O que foi contado | Resultado |
|---|---|---|
| 110 | Pedidos de compra (`EKKO`, `BSTYP` F) | 0 |
| 110 | Itens NB com requisição e sem eliminação | 0 |
| 130 | Itens NB com requisição e sem eliminação | 0 |

Nenhum cenário foi criado. O 130 permanece sem cenário. O 100, conforme a resposta, também não recebe cenário.

A política do GAP é estrita: o estágio de desenvolvimento não abre enquanto não houver massa. Depois da aprovação deste plano, a massa dos cenários da especificação pode ser criada no mandante 110. O pedido `4500000030` citado na especificação pertence a outro sistema e não será copiado para cá como se existisse.

## Ordem depois da aprovação

1. Custom fields no centro do produto.
2. Tabelas SM30, domínios e elementos, com os campos da especificação.
3. Classe de mensagens M-01 e M-02.
4. Programa, tela de seleção e ALV.
5. Geração SpreadsheetML.
6. Transação.
7. Testes unitários das regras puras (semana, De/Para, SM30 vazia, vigência do IPI) e, com a massa no 110, o cenário funcional.

Nada disso é criado antes da aprovação.

## Estimativa

Relatório (R). Funcional nível 3, 64 h. Desenvolvimento nível 2, 88 h. Total 152 h. Detalhe em `01_analise/estimativa.json`.

## Fora deste plano

ME59N, LPA, EDI, MIGO, MIRO, formulário de contrato, tabelas de nota fiscal, pacote novo, append em tabela standard, `ZCL_XX_CONSTANTES` para estas três tabelas, cenário no mandante 130 e qualquer gravação no SAP antes da aprovação.
