# Plano de desenvolvimento — GAP016 Formulário de cotação

Status: aprovado em 2026-12-07 pelo botão do wizard. Épico KS-5. Request DS4K900803. Nenhum objeto SAP foi criado.

Tipo: desenvolvimento novo. A EF pede um formulário Adobe que ainda não existe e declara que `ZMM_AF_FORMCOT`, `MM_PUR_RFQ_INTERNAL` e `MM_PUR_RFQ_INTERNAL_NOSUPPLIER` ficam fora (F-10).

Sistema lido: `KOMATSU_DEV_110`, host `vhkdbds4ci.sap.komatsu.com.br`. O cadastro local desse sistema está no mandante 100. A EF cita o mandante 110.

## Entendimento

O comprador passa a enviar ao fornecedor convidado um PDF em português, por e-mail e por impressão, no lugar do PDF padrão da cotação. Cada fornecedor com função de licitante recebe o seu PDF, com o nome da cotação, a data de criação, o código e o nome desse fornecedor, e os itens com sequência, número do material, descrição em português, peso líquido e o croqui do material. O bloco de preços, custos e impostos sai em branco. Se o material não tiver imagem de croqui, o PDF sai mesmo assim e o comprador vê um aviso.

O comprador continua criando a cotação e convidando os fornecedores no aplicativo já usado hoje. Este trabalho não cria tela, não grava dado de negócio e não calcula preço.

Fora deste PDF: pedido de compras, desenho no DMS da cotação, Ariba, cotação de material direto ligada ao MRP, preço e imposto calculados, integração SGT, tela nova para anexar croqui, campos de cabeçalho e de item que a EF lista em F-08 e F-09, alteração dos formulários já existentes, e as quatro colunas da pendência PE-01. A própria EF diz que, sem o texto dessa pendência, essas colunas ficam fora desta versão.

Confirmação pedida ao funcional: o PDF é um por fornecedor licitante, o croqui vem do material, o bloco de preços fica em branco e as colunas da PE-01 não entram nesta versão.

## De onde sai o formulário e o que o dispara

O formulário não nasce de um programa novo. Ele substitui o PDF externo padrão da cotação no envio que o processo já faz.

O comprador dispara o PDF ao emitir a mensagem de saída da solicitação de cotação, no app Gerenciar RFQs (F2049). A EF, na RN-01 e na seção 2.2, diz que essa emissão gera um PDF por fornecedor convidado com função de parceiro BI, por e-mail e por impressão. Cotação sem licitante BI, ou com outra função de parceiro, não gera este PDF. Os formulários interno e sem fornecedor permanecem os standard.

Não há programa, módulo de função, transação nem app Fiori para alterar. A seção 2.4 diz que este GAP não cria módulo de função e que as regras RN-01 a RN-06 ficam no formulário Adobe. A seção 2.2 diz que não há transação SAP GUI nova nem aplicativo Fiori novo.

O que muda fora do formulário é configuração, não código. A premissa PR-02 e a seção 2.1 dizem que a determinação de saída da cotação passa a apontar o formulário novo no e-mail e na impressão ao licitante BI. Quem configura é o consultor MM. O nome apontado nessa configuração é `ZMMS_RFQ_EXTERNAL`, no lugar de `ZMM_AF_RFQEXT` citado na EF. A mensagem de saída continua decidindo e-mail e impressão. Este plano não escolhe a transação dessa configuração, porque a EF não a nomeia.

## Escopo rastreado

| Regra | O que a EF pede |
|---|---|
| RN-01 | Um PDF em português por licitante de função BI, por e-mail e impressão. Código sem zeros à esquerda. Outra função, ou cotação sem licitante BI, não gera este PDF. |
| RN-02 | Cada página repete logotipo, o texto KOB - SUPRIMENTOS e o cabeçalho, e mostra o número da página. |
| RN-03 | Croqui de Serviços para objeto do material. Extensões png, jpg, jpeg, bmp, gif, tif e tiff. Preferir o anexo cujo nome ou descrição contém CROQUI; senão, a imagem permitida mais recente. Sem imagem permitida e com material, célula em branco e mensagem M-01. |
| RN-04 | Células de preço, custo, imposto e desvio em branco. O formulário não lê preço nem calcula imposto. |
| RN-05 | Título = nome da cotação, em branco se o nome estiver vazio. Data de criação em DD/MM/AAAA. Código e nome do fornecedor daquele PDF. |
| RN-06 | Sequência, part number, descrição em português e peso líquido com unidade. Sem material, esses campos e o croqui ficam em branco, sem M-01. |
| M-01 | Aviso: material sem croqui, cotação emitida com a célula em branco. Uma mensagem por item sem croqui. O PDF é emitido. |

## O que já foi lido no DS4

| Objeto | Resultado |
|---|---|
| `I_Requestforquotation_Api01` | Existe. Tem `RequestForQuotation`, `RequestForQuotationName` e `CreationDate`. |
| `I_RfqBidder_Api01` | Existe. Tem `Supplier` e `PartnerFunction`. |
| `I_RequestForQuotationItemTP` | Existe. Tem `RequestForQuotationItem` e `Material`. Não tem descrição nem peso. |
| `SRGBTBREL` | Existe. Tem `TYPEID_A`, `INSTID_A` e `UTCTIME`. Não tem nome nem descrição do arquivo. |
| `I_Supplier` | Existe. `OrganizationBPName1` é `LFA1.NAME1`. `SupplierName` junta nome 1 e nome 2 e mudaria o texto impresso. |
| `I_Product` | Existe. Tem `NetWeight` e `WeightUnit`, vindos de `MARA.NTGEW` e `MARA.GEWEI`. |
| `Z001` / `ZMM_AF_FORMCOT` | Existem. O formulário é Adobe (`SFPF`) no pacote `Z001`. |
| `MM_PUR_RFQ_EXTERNAL` | Existe, Adobe, pacote `APPL_MM_PUR_OUTPUT_RFQ`. |
| `ZMM_AF_RFQEXT` / `ZMM_AF_RFQ` | Não estão no `TADIR`. |
| `ZPKG_TIER1` / `ZPKG_T1_MM` | Existem. |
| Cotação `7000000005` | Zero linhas nos mandantes 110 e 100. A view tem checagem de autorização. A resposta da análise diz que essa massa não é necessária para o plano. |

A liberação C1 de `I_Supplier` e `I_Product` ainda não foi lida no catálogo. Enquanto isso, nome, descrição e peso não ficam classificados como Tier 1 confirmado. O vínculo do croqui em `SRGBTBREL` é tabela clássica; a EF o cita e não há sucessor C1 identificado nesta leitura.

## Parametrização

Não foram identificadas necessidades de parametrização através do Development Parameters.

A EF fixa a função BI (PM-01), o texto CROQUI e as extensões (seção 2.1, respostas P-02 e P-14). O apontamento do formulário na mensagem de saída é configuração do consultor MM (PR-02), não cadastro do aplicativo de parâmetros.

## Objetos

A resposta escolheu a máscara do workbook no pacote de processo MM. A EF pedia `ZMM_AF_RFQEXT` e `ZMM_AF_RFQ` em `Z001`. Esses nomes da EF não serão criados.

O formulário é Adobe e o croqui sai de `SRGBTBREL`. Isso é tecnologia clássica, Tier 3. `ZPKG_T3_MM` existe, filho de `ZPKG_TIER3`. Os processos já existentes nesse módulo são pedido de compra, débito subsequente e DMS do item de pedido. Nenhum deles é a solicitação de cotação. `ZPKG_T1_MM` existe e não tem pacote de processo filho.

Pacote proposto, ainda inexistente no DS4: `ZPKG_T3_MM_RFQ`, superpacote `ZPKG_T3_MM`. Este passo não cria o pacote.

Nomes livres no `TADIR`:

| Objeto | Tipo | Tier | Pacote | Finalidade |
|---|---|---|---|---|
| `ZMMS_RFQ_EXTERNAL` | Formulário Adobe | 3 | `ZPKG_T3_MM_RFQ` | PDF das regras RN-01 a RN-06 |
| `ZMMM_RFQ` | Classe de mensagem | 3 | `ZPKG_T3_MM_RFQ` | M-01, número 001 |

Request: DS4K900803.

Não alterar `ZMM_AF_FORMCOT`, `MM_PUR_RFQ_INTERNAL` nem `MM_PUR_RFQ_INTERNAL_NOSUPPLIER`.

## Dependências e premissas da EF

- PR-02: a mensagem de e-mail e de impressão ao licitante BI passa a usar `ZMMS_RFQ_EXTERNAL`. Configuração do consultor MM. Nenhum programa é alterado para isso.
- PR-03: o arquivo do logotipo Komatsu do Brasil Ltda chega antes da construção.
- PR-04: materiais 26 e 95 estavam sem vínculo de croqui quando a EF foi escrita.
- PE-01 fica fora desta versão, pelo texto da própria EF.
- O nome e a descrição do arquivo do croqui não estão em `SRGBTBREL`. A leitura do anexo, para achar CROQUI e a imagem mais recente, precisa do objeto apontado pelo vínculo. Isso será fechado na validação técnica antes de gravar o formulário, sem mudar a regra RN-03.

## Testes previstos

Os cenários CT-01 a CT-15 permanecem na EF para a fase de teste. A resposta da análise diz que a massa não é necessária para este plano, então a cotação `7000000005` não bloqueia a revisão.

## Fora deste passo

Nenhum objeto foi criado ou ativado. O plano não foi aprovado e não houve gravação no Jira.
