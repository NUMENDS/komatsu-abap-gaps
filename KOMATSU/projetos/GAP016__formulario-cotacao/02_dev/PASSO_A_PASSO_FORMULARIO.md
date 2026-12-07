# Passo a passo do formulário — ZMMS_RFQ_EXTERNAL

Formulário Adobe do GAP016. Request `DS4K900803`. Pacote `ZPKG_T3_MM_RFQ`.
A lógica das regras RN-01 a RN-06 fica neste formulário. Não há módulo de função novo.
Este arquivo descreve a construção. Ele ainda não gera o formulário no SAP.

## 1. Ler o formulário que a saída já chama

1. Abrir `MM_PUR_RFQ_EXTERNAL` no DS4 e anotar a interface que a mensagem de saída entrega.
2. O formulário novo precisa receber esse mesmo contexto. Uma interface paralela, com parâmetros inventados, não é chamada pela mensagem que já existe.
3. Não copiar o layout standard. O layout é o desta página. Não alterar o formulário standard.

## 2. Página

A EF não fixa o tamanho do papel. A construção usa A4 deitado, 297 mm por 210 mm, margem de 10 mm. A área útil tem 277 mm.

A página mestre repete, em toda folha:

- logotipo Komatsu do Brasil Ltda, à esquerda, arquivo da premissa PR-03;
- título, no centro: nome da cotação (`RequestForQuotationName`). Vazio, se o nome estiver vazio;
- à direita, nesta ordem: `KOB - SUPRIMENTOS`, `DATA` em DD/MM/AAAA, `COD. FORN` sem zeros à esquerda, `NOME FORN` (`LFA1-NAME1` / `OrganizationBPName1`), número da página.

Projeto, categoria, preço econômico, dólar e matéria-prima não entram no cabeçalho.

## 3. As 19 colunas

A tabela começa abaixo do cabeçalho e continua na página seguinte. Os rótulos das 14 colunas em branco ficam em pé, para a descrição e o croqui caberem.

| # | Coluna | Largura | Conteúdo |
|---|---|---|---|
| 1 | Seq | 12 mm | Item da cotação, sem zeros à esquerda |
| 2 | Croqui | 32 mm | Imagem de Serviços para objeto, ou célula vazia |
| 3 | Part number | 24 mm | Material, sem zeros à esquerda |
| 4 | Descrição | 50 mm | Texto do material em português |
| 5 | Peso | 20 mm | Peso líquido, vírgula decimal, e a unidade. Exemplo: `1,200 KG` |
| 6 | Preço c/ imposto | 10 mm | Em branco |
| 7 | Custo | 10 mm | Em branco |
| 8 | ICMS % | 10 mm | Em branco |
| 9 | IPI | 10 mm | Em branco |
| 10 | COFINS | 10 mm | Em branco |
| 11 | PIS | 9 mm | Em branco |
| 12 | RESE | 10 mm | Em branco |
| 13 | RECOF | 10 mm | Em branco |
| 14 | AT 32 | 10 mm | Em branco |
| 15 | Matéria prima | 10 mm | Em branco |
| 16 | Molde | 10 mm | Em branco |
| 17 | Descrição | 10 mm | Em branco. É a segunda descrição, a do bloco de cotação |
| 18 | Qtd | 10 mm | Em branco |
| 19 | Preço | 10 mm | Em branco |

Soma: 277 mm. As colunas 6 a 19 não têm vínculo com preço, imposto nem quantidade. O formulário não lê esses valores.

Item sem material: part number, descrição, peso e croqui em branco, sem mensagem.

## 4. Croqui

Só depois de saber em qual objeto estão o nome e a descrição do arquivo.

1. Ler os vínculos de Serviços para objeto do material do item.
2. Ficar com extensão png, jpg, jpeg, bmp, gif, tif ou tiff, em qualquer caixa.
3. Se algum nome ou descrição contém `CROQUI`, imprimir o mais recente desses.
4. Senão, imprimir a imagem permitida mais recente.
5. Sem imagem permitida e com material: célula em branco e mensagem `ZMMM_RFQ` número 001, uma vez por item. O PDF segue.
6. A mensagem volta ao comprador no Gerenciar RFQs, no e-mail e na impressão. Ela não substitui o PDF.

## 5. Dados que a interface monta

Uma linha de cabeçalho por PDF, a do licitante que a mensagem está emitindo:

- nome da cotação;
- data de criação já formatada em DD/MM/AAAA;
- código do fornecedor sem zeros à esquerda;
- nome do fornecedor.

Uma linha de item por item da cotação:

- sequência sem zeros à esquerda;
- número do material sem zeros à esquerda;
- descrição em português;
- peso líquido e unidade;
- imagem do croqui, ou vazio.

A seleção do licitante BI, o e-mail e a impressão são a determinação de saída. O formulário imprime o fornecedor que essa mensagem entrega. Cotação sem licitante BI não chega neste formulário.

## 6. Gerar e importar

Quando o pacote existir, o logotipo tiver chegado e a origem do nome do anexo estiver fechada:

1. Gerar a interface, o esquema, o layout e o contexto do formulário para importação na SFP.
2. Importar a interface e o formulário `ZMMS_RFQ_EXTERNAL` na request `DS4K900803`, pacote `ZPKG_T3_MM_RFQ`.
3. Ativar.
4. Conferir uma página com o exemplo da EF: título, data 16/11/2026, fornecedor 1000055 Painco, item 10, part number 95, descrição em português, peso `1,200 KG`, croqui vazio nesse material e as 14 colunas de cotação em branco.
5. Conferir a segunda página: logotipo, `KOB - SUPRIMENTOS`, cabeçalho e número 2.
6. O consultor MM aponta o e-mail e a impressão do licitante BI para este formulário.
