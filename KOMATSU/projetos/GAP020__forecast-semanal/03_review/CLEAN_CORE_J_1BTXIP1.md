# Exceção de Clean Core — J_1BTXIP1

O programa `ZMMR_FORECAST_SEMANAL` lê a alíquota de IPI direto na tabela `J_1BTXIP1`. Essa leitura é a exceção de Clean Core deste GAP. Pedido, item, divisão, preço, histórico, comércio exterior do produto e texto do material continuam nas CDS C1 citadas na seção 4.1 da especificação.

## Fonte na especificação

`00_spec/EF_GAP-020_v1.docx`, versão 2.1.

Seção 4.1, linha da alíquota de IPI:

> J_1BTXIP1 (Tabela Transparente). COUNTRY ('BR'), NBMCODE, VALIDFROM, RATE, EXEMPT (não há CDS C1 para esta regra fiscal).

Seção de evidência técnica:

> Tabela J_1BTXIP1 validada (chaves NBMCODE, VALIDFROM; campos RATE, EXEMPT). Sem CDS C1 equivalente; leitura direta autorizada.

O plano aprovado (`01_analise/DEVELOPMENT_PLAN.md`) registra a mesma exceção: não há CDS C1, e a leitura direta fica documentada.

## O que o programa faz

O NCM vem de `I_ProductPlantIntlTrd`. A tabela não tem coluna de país. O código lê só NCM e vigência, e fica com a alíquota mais recente até a data de execução.

```abap
*   Leitura direta: a especificacao registra que nao ha CDS C1 para o IPI.
*   J_1BTXIP1 nao tem coluna de pais; o NCM ja e o codigo brasileiro.
SELECT nbmcode, validfrom, rate, exempt
  FROM j_1btxip1
  WHERE nbmcode IN @lr_ncm
    AND validfrom <= @sy-datum.
```
