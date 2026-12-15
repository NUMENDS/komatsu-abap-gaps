# Trechos marcados na EF

Fonte: cópia em 00_spec. Vermelho = alteração. Amarelo = destaque.

## 1. vermelho

Parágrafo: O formulário standard de etiqueta de UC não traz pedido de compra e item, quantidade declarada na NF, preço unitário e total, indicador QA/IN, processo de importação, número da caixa do fornecedor, revisão, tipo de depósito, posição de destino e número da inbound.

Marcado: , e número da inbound

## 2. vermelho

Parágrafo: O layout aprovado tem 105 x 65 mm, três QR codes (produto, UC e inbound) e impressão em Zebra, diferente do formulário standard.

Marcado: três QR codes (produto, UC e inbound

## 3. vermelho

Parágrafo: Inbound e QR code da inbound

Marcado: Inbound e QR code da inbound

## 4. vermelho

Parágrafo: Número da inbound (aviso de recebimento do EWM) ao qual a UC pertence, impresso em texto e em QR code. O QR code é lido no RF, na tela inicial do menu "Recebimento UC por fornecimento".

Marcado: Número da inbound (aviso de recebimento do EWM) ao qual a UC pertence, impresso em texto e em QR code. O QR code é lido no RF, na tela inicial do menu "Recebimento UC por fornecimento".

## 5. vermelho

Parágrafo: Aprovação do cliente para a alteração do layout (2.2.1)

Marcado: Aprovação do cliente para a alteração do layout (2.2.1)

## 6. vermelho

Parágrafo: Frente EWM / key user Komatsu

Marcado: Frente EWM / key user Komatsu

## 7. vermelho

Parágrafo: Menu RF "Recebimento UC por fornecimento", que lê o QR code da inbound na tela inicial e o QR code da UC, ambos impressos na etiqueta.

Marcado: inbound na tela inicial e o QR code da UC, ambos impressos

## 8. vermelho

Parágrafo: Documento EWM ao qual a UC está vinculada. O vínculo UC x aviso não tem CDS liberada (leitura pela API de UC do EWM, 2.8.2); dados do aviso: I_EWM_InbDeliveryHeader. Impresso em "Inbound:" sem zeros à esquerda (rotina de conversão de saída) e usado no log.

Marcado: Impresso em "Inbound:" sem zeros à esquerda (rotina de conversão de saída) e

## 9. vermelho

Parágrafo: QR code da inbound

Marcado: QR code da inbound

## 10. vermelho

Parágrafo: QR_INB

Marcado: QR_INB

## 11. vermelho

Parágrafo: Conteúdo do QR code da inbound = DOCNO sem zeros à esquerda, no formato aceito pelo campo de fornecimento da tela inicial do RF "Recebimento UC por fornecimento" (validar no teste T22).

Marcado: Conteúdo do QR code da inbound = DOCNO sem zeros à esquerda, no formato aceito pelo campo de fornecimento da tela inicial do RF "Recebimento UC por fornecimento" (validar no teste T22).

## 12. vermelho

Parágrafo: RF: no menu "Recebimento UC por fornecimento" (standard, sem alteração), o operador lê o QR code da inbound na tela inicial e, em seguida, o QR code de cada UC.

Marcado: no menu "Recebimento UC por fornecimento" (standard, sem alteração), o operador lê o QR code da inbound na tela inicial e, em seguida, o QR code de cada UC.

## 13. vermelho

Parágrafo: Não há tela de seleção nem relatório. O protótipo é o layout da etiqueta aprovado pelo cliente (primeira figura), com a inclusão da inbound (segunda figura), que o desenvolvedor deve reproduzir.

Marcado: (primeira figura), com a inclusão da inbound (segunda figura)

## 14. vermelho

Parágrafo: Inclusão da inbound: a etiqueta passa a imprimir o número da inbound (aviso de recebimento do EWM ao qual a UC pertence) e um QR code com esse número, para leitura no RF. Como o layout de 105 x 65 mm não tem área livre, as linhas 4 e 5 passam a formar uma faixa única de 12 mm: à esquerda, os dados de Fornecedor, Prc, Cx, PD, POS, Dep e REV em três linhas; à direita, o bloco "Inbound:" com o número e o QR code. As demais zonas não mudam. Esta alteração do layout aprovado está pendente de aprovação do cliente (seção 1.4).

Marcado: Inclusão da inbound: a etiqueta passa a imprimir o número da inbound (aviso de recebimento do EWM ao qual a UC pertence) e um QR code com esse número, para leitura no RF. Como o layout de 105 x 65 mm não tem área livre, as linhas 4 e 5 passam a formar uma faixa única de 12 mm: à esquerda, os dados de Fornecedor, Prc, Cx, PD, POS, Dep e REV em três linhas; à direita, o bloco "Inbound:" com o número e o QR code. As demais zonas não mudam. Esta alteração do layout aprovado está pendente de aprovação do cliente (seção 1.4).

## 15. vermelho

Parágrafo: 4 e 5

Marcado: 4 e 5

## 16. vermelho

Parágrafo: 12,0

Marcado: 12,0

## 17. vermelho

Parágrafo: Coluna 1 (70 mm), em três linhas: "Fornecedor:"; "Prc:" e "Cx:"; "PD:", "POS:", "Dep:" e "REV:". Coluna 2 (31 mm): "Inbound:" + número, com o QR code da inbound à direita

Marcado: Coluna 1 (70 mm), em três linhas: "Fornecedor:"; "Prc:" e "Cx:"; "PD:", "POS:", "Dep:" e "REV:". Coluna 2 (31 mm): "Inbound:" + número, com o QR code da inbound à direita

## 18. vermelho

Parágrafo: NOME_FORN, PROC_IMP, CAIXA, EBELN, EBELP, LGORT, REV, DOCNO, QR_INB

Marcado: NOME_FORN, PROC_IMP, CAIXA, EBELN, EBELP, LGORT, REV, DOCNO, QR_INB

## 19. vermelho

Parágrafo: Negrito ~8,5 pt; QR ~10 mm

Marcado: Negrito ~8,5 pt; QR ~10 mm

## 20. amarelo

Parágrafo: RN03: produto administrado por lote sem lote no item da UC não imprime. A ação PPF é avaliada na criação da UC e a cada nova gravação do aviso; quando o lote for informado e o aviso gravado, a condição é atendida e a etiqueta sai automaticamente (Aditivo Inbound, 6.1.1). A RN04 impede impressão duplicada.

Marcado: RN03: produto administrado por lote sem lote no item da UC não imprime. A ação PPF é avaliada na criação da UC e a cada nova gravação do aviso; quando o lote for informado e o aviso gravado, a condição é atendida e a etiqueta sai automaticamente (Aditivo Inbound, 6.1.1). A RN04 impede impressão duplicada.

## 21. vermelho

Parágrafo: GET_DATA lê a UC e seu item (produto, quantidade, unidade) e o aviso EWM vinculado. Para produto administrado por lote, apenas verifica se o item da UC tem lote (RN03); o lote não é impresso na etiqueta.

Marcado: GET_DATA lê a UC e seu item (produto, quantidade, unidade) e o aviso EWM vinculado. Para produto administrado por lote, apenas verifica se o item da UC tem lote (RN03); o lote não é impresso na etiqueta.

## 22. amarelo

Parágrafo: Se o produto for administrado por lote e o lote estiver vazio, retorna a mensagem ZEWM_ETQ 003 e a ação fica com status de erro (RN03).

Marcado: Se o produto for administrado por lote e o lote estiver vazio, retorna a mensagem ZEWM_ETQ 003 e a ação fica com status de erro (RN03).

## 23. vermelho

Parágrafo: Preenche PROC_IMP e CAIXA a partir dos campos customizados, REV a partir do campo do mestre de material indicado pela frente MM, DOCNO e QR_INB com o número do aviso EWM vinculado à UC, e DATA_IMP com a data do sistema.

Marcado: DOCNO e QR_INB com o número do aviso EWM vinculado à UC,

## 24. amarelo

Parágrafo: Lote obrigatório (RN03)

Marcado: Lote obrigatório (RN03)

## 25. amarelo

Parágrafo: Indicador de administração de lote do material no centro

Marcado: Indicador de administração de lote do material no centro

## 26. amarelo

Parágrafo: Só a caixa destacada é desenvolvimento (módulos de função e formulário); o restante é standard. Material com lote sem lote informado não imprime e volta a ser avaliado quando o lote é informado e o aviso gravado.

Marcado: Só a caixa destacada é desenvolvimento (módulos de função e formulário); o restante é standard. Material com lote sem lote informado não imprime e volta a ser avaliado quando o lote é informado e o aviso gravado.

## 27. amarelo

Parágrafo: Produto com lote tem lote no item da UC (RN03, 003).

Marcado: Produto com lote tem lote no item da UC (RN03, 003).

## 28. amarelo

Parágrafo: Produto &1 com lote sem lote na UC &2; informe o lote para imprimir

Marcado: Produto &1 com lote sem lote na UC &2; informe o lote para imprimir

## 29. amarelo

Parágrafo: Informar o lote no aviso (desktop ou RF) e gravar; a ação é reavaliada.

Marcado: Informar o lote no aviso (desktop ou RF) e gravar; a ação é reavaliada.

## 30. amarelo

Parágrafo: Indicador de lote obrigatório no centro

Marcado: Indicador de lote obrigatório no centro

## 31. amarelo

Parágrafo: Recebimento nacional, material sem lote, tipo com posição fixa (ex.: tipo 1)

Marcado: Recebimento nacional, material sem lote, tipo com posição fixa (ex.: tipo 1)

## 32. amarelo

Parágrafo: Material com lote informado no aviso

Marcado: Material com lote informado no aviso

## 33. amarelo

Parágrafo: Lote no aviso

Marcado: Lote no aviso

## 34. amarelo

Parágrafo: Material com lote sem lote no aviso

Marcado: Material com lote sem lote no aviso

## 35. amarelo

Parágrafo: Lote em branco

Marcado: Lote em branco

## 36. amarelo

Parágrafo: Etiqueta não sai; mensagem 003; após informar o lote e gravar, etiqueta impressa automaticamente

Marcado: Etiqueta não sai; mensagem 003; após informar o lote e gravar, etiqueta impressa automaticamente

## 37. vermelho

Parágrafo: T22

Marcado: T22

## 38. vermelho

Parágrafo: Leitura do QR code da inbound no RF

Marcado: Leitura do QR code da inbound no RF

## 39. vermelho

Parágrafo: Etiqueta do T01 colada

Marcado: Etiqueta do T01 colada

## 40. vermelho

Parágrafo: Na tela inicial do menu "Recebimento UC por fornecimento", a leitura do QR code da inbound identifica o aviso; em seguida o operador lê o QR code da UC. O número impresso em "Inbound:" é igual ao do aviso em /SCWM/PRDI

Marcado: Na tela inicial do menu "Recebimento UC por fornecimento", a leitura do QR code da inbound identifica o aviso; em seguida o operador lê o QR code da UC. O número impresso em "Inbound:" é igual ao do aviso em /SCWM/PRDI

## 41. amarelo

Parágrafo: A impressão automática depois de informar o lote só ocorre se a condição rodar também na alteração do aviso.

Marcado: A impressão automática depois de informar o lote só ocorre se a condição rodar também na alteração do aviso.
