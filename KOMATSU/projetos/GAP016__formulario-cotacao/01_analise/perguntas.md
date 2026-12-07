# Perguntas — GAP016

Respostas registradas em `respostas.md`. O plano segue para revisão e ainda não está aprovado.

## P-01 — Nome dos objetos e pacote

Seção 2.1, objetos novos: «ZMM_AF_RFQEXT, pacote Z001» e «ZMM_AF_RFQ, pacote Z001». Premissa PR-01: «Pacote Z001, o mesmo de ZMM_AF_FORMCOT. O pacote existe.»

No DS4 (`KOMATSU_DEV_110`) o pacote `Z001` existe e contém o formulário Adobe `ZMM_AF_FORMCOT`. `ZMM_AF_RFQEXT` e `ZMM_AF_RFQ` não existem. Também existem os pacotes `ZPKG_TIER1` e `ZPKG_T1_MM`.

O workbook de objeto novo usa a máscara `ZMMS_{DESC}` para formulário e `ZMMM_{DESC}` para classe de mensagem, e o pacote de processo não leva o número do GAP.

Resposta: seguir o workbook, máscara ZMMS_ e ZMMM_, no pacote de processo MM.

## P-02 — Request de transporte

Resposta: DS4K900276.

## P-03 — Cotação 7000000005

Seção «Massa de teste» e CT-01: «DS4/110. Cotação 7000000005».

A leitura de `I_Requestforquotation_Api01` com `RequestForQuotation = '7000000005'` devolveu zero linhas no mandante 110 e no mandante 100. A view tem verificação de autorização, então zero linhas não prova que o documento foi apagado.

Resposta: a massa não é necessária para o plano de desenvolvimento.
