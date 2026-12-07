# Passo a passo de execução — GAP016

Plano aprovado: `01_analise/DEVELOPMENT_PLAN.md`.
Sistema: `KOMATSU_DEV_110`. Request: `DS4K900803` (aberta, texto GAP016 - Formulário cotação).
História do PDF: KS-285. Este arquivo não cria objeto no SAP.

O que este GAP entrega: o formulário `ZMMS_RFQ_EXTERNAL` e a classe de mensagem `ZMMM_RFQ`. A request `DS4K900276` fica como está. Ela tem a atualização de cotação e o formulário `ZMM_AF_FORMCOT`, que a EF manda não alterar.

## Antes de gravar qualquer objeto

1. Confirmar o sistema `KOMATSU_DEV_110` e a request `DS4K900803`.
2. Criar o pacote `ZPKG_T3_MM_RFQ` sob `ZPKG_T3_MM`, na mesma request. Ele ainda não existe. Pedido de compra, débito subsequente e DMS do item de pedido não servem para esta cotação. Sem o pacote, o formulário e a mensagem não têm onde entrar.
3. Fechar duas leituras que o plano deixou abertas, sem mudar a regra:
   - de onde saem o nome e a descrição do anexo do croqui. `SRGBTBREL` não tem esses campos. Não assumir `SOOD`;
   - se `I_Supplier` e `I_Product` estão liberadas em C1. Enquanto isso não estiver lido, nome, descrição e peso não entram como Tier 1 confirmado. `OrganizationBPName1` é o nome impresso. `SupplierName` junta nome 1 e nome 2 e muda o texto.
4. Receber o arquivo do logotipo Komatsu do Brasil Ltda (PR-03). Sem ele, o layout não é fechado.

## Ordem de construção

5. Criar a classe de mensagem `ZMMM_RFQ` no pacote `ZPKG_T3_MM_RFQ`, request `DS4K900803`.
   - Mensagem 001, tipo aviso. O texto da linha tem no máximo 73 caracteres.
   - Português: `&1 sem croqui (Serviços para objeto). Cotação &2 com célula em branco.`
   - Inglês: `&1 has no sketch in Services for Object. RFQ &2 issued, cell blank.`
   - `&1` é o material sem zeros à esquerda. `&2` é o número da cotação.
6. Criar o formulário pelo arquivo `PASSO_A_PASSO_FORMULARIO.md`.
7. O consultor MM aponta o e-mail e a impressão do licitante BI para `ZMMS_RFQ_EXTERNAL`. Nenhum programa é alterado para isso. A EF não nomeia a transação dessa configuração, então este passo não escolhe uma.
8. Ativar formulário e mensagem. Rodar a verificação de sintaxe do que for código. A mensagem M-01 sai no Gerenciar RFQs, no e-mail e na impressão, e não substitui o PDF.

## O que a emissão faz

9. O comprador emite a mensagem de saída no Gerenciar RFQs (F2049).
10. Há licitante com função BI: sai um PDF em português para cada um, por e-mail e por impressão. O código do fornecedor sai sem zeros à esquerda. O PDF não numera via.
11. Não há licitante BI, ou a função é outra: este PDF não sai. Os formulários interno e sem fornecedor continuam os standard.
12. Cada página repete logotipo, o texto `KOB - SUPRIMENTOS`, o cabeçalho e o número da página. A tabela segue na página seguinte quando a linha não cabe.
13. O croqui vem de Serviços para objeto do material. Extensões png, jpg, jpeg, bmp, gif, tif e tiff. Preferir o anexo mais recente cujo nome ou descrição contém `CROQUI`. Sem esse, a imagem permitida mais recente. Sem imagem permitida e com material, a célula fica em branco e sai M-01, uma vez por item. O PDF é emitido. Item sem material deixa part number, descrição, peso e croqui em branco, sem M-01.
14. Preço, custo, imposto e desvio ficam em branco. O formulário não lê preço e não calcula imposto.

## Fora desta execução

- Não criar `ZMM_AF_RFQEXT` nem `ZMM_AF_RFQ`.
- Não alterar `ZMM_AF_FORMCOT`, `MM_PUR_RFQ_INTERNAL` nem `MM_PUR_RFQ_INTERNAL_NOSUPPLIER`.
- Não criar programa, módulo de função, transação nem app.
- Não cadastrar parâmetro. Função BI, texto `CROQUI` e as extensões ficam fixos.
- Não imprimir projeto, categoria, preço econômico, dólar, matéria-prima do cabeçalho, as colunas de item da P-11 nem as quatro colunas da PE-01.
- A cotação `7000000005` não bloqueia a construção. Os cenários CT-01 a CT-15 ficam para a fase de teste.
