---
name: danfe-reforma-analise
description: >-
  Analisa o DANFE de um cliente SAP para a reforma (IBS, CBS, IS, NT 2026.010)
  antes de alterar formulário, interface ou programa. Use ao analisar DANFE de
  cliente, grupos de imposto, J_1BAJ, J_1BNFSTX, XML autorizado, Smartform,
  SAPscript ou Adobe Form de NF-e.
---

# Análise de DANFE da reforma

O checklist, o mapa de campos, os ajustes fora da NT e a especificação da classe estão em [roteiro-danfe-reforma-tributaria.md](roteiro-danfe-reforma-tributaria.md), nesta pasta. Siga esta ordem. Não reescreva o roteiro.

Um projeto por cliente. O checklist preenchido fica nesse projeto. Este repositório guarda o método. Não copie o formulário nem o código do cliente para o NUMEN.

A nota SAP não entrega layout de DANFE. Entrega campo na NF e mapeamento do XML. O formulário é do cliente. O desenho do XDP, quando for Adobe, continua em [adobe-form-layout](../adobe-form-layout/SKILL.md). O exemplo impresso, com o número em campo, é o `ZAFP_DANFE_RTC` na NUMEN. O XDP está em `examples/ZAFP_DANFE_RTC.xdp`, na skill de layout. O formulário vivo se lê no sistema.

O `roteiro-implementacao-reforma-tributaria.md` e o `exemplo-layout-danfe-nt2026010.html` citados no roteiro não acompanham esta skill.

## Antes de alterar o form

0. `knowledge_graph` `query_falhas` para `danfe_reforma` e para `adt_create_adobe_form`.
1. Fase A no sistema do cliente, só `SELECT` e leitura de código. Sem gravar formulário.
2. Preencher o checklist da fase A no projeto do cliente, com o que o `SELECT` devolveu.
3. Item marcado `[A VALIDAR]` no roteiro continua em aberto. Não vire regra.
4. A classe de dados (seção 8 do roteiro) devolve número separado. Não formata texto, não imprime, não dá `COMMIT` nem `UPDATE`. O form só posiciona.
5. Comparar cada valor com o XML autorizado. Sem XML no SAP, pedir o arquivo a quem faz a mensageria.

## O que o diagnóstico tem de achar

- Tecnologia: Adobe, Smartform, SAPscript, PDF montado do XML, ou misto. `TNAPR` com `kappl = 'NF'` traz programa, rotina e formulário.
- Grupos reais na `J_1BAJ`. O código novo não fixa `'IBSN'` nem `'IBSM'`. No `ZAF_SD_DANFE` o filtro era `IBSN`. O roteiro registra NF em que o grupo do município é `IBSM` e esse filtro deixou o IBS do município de fora.
- Literais de grupo ou de tipo no código Z (`IBSN`, `CBS1`, `CBS5`).
- Se a NF já grava os grupos novos.
- CRT da filial (`J_1BBRANCH-CRTN`).
- Se existe redução, compra governamental, monofásico ou IS. Em 2026 a alíquota do IBS município é zero: o erro não aparece. O cenário de 2027 pede NF com data de 2027 em QA.
- Uma NF autorizada por cenário, com XML, para servir de gabarito.

```sql
SELECT kschl, pgnam, ronam, fonam, sform FROM tnapr WHERE kappl = 'NF'
SELECT taxtyp, taxgrp FROM j_1baj WHERE taxgrp IN ('CBS','IBSS','IBSM','IS')
SELECT taxgrp, COUNT(*) AS cnt FROM j_1bnfstx WHERE taxgrp LIKE 'IBS%' OR taxgrp IN ('CBS','IS') GROUP BY taxgrp
SELECT bukrs, branch, crtn FROM j_1bbranch
```

A amostra de `J_1BNFLIN` (`PREDALIQCBS` e os campos vizinhos) e a leitura do código Z fecham a fase A. Os nomes de campo estão na seção 4 do roteiro.

## O que muda no layout

Retrato, oito colunas. A descrição leva NCM e `cClassTrib` embaixo. Bases, alíquotas e valores saem em pares dentro da célula que já existe: ICMS com CBS, IBS UF com IPI, IBS município com IS. Uma base de IBS/CBS no modelo.

O bloco "TOTAL DO IBS / CBS / IS" fica depois de "TOTAL DO ICMS / IPI". CBS, IBS UF, IBS município e IS saem sempre. Monofásico e retenção só quando houver. Quadro sem dado no XML fica vazio ou some. Não preencher por inferência.

CRT no emitente. A área do regime de apuração do IBS e da CBS fica vazia até a NT publicar a tag.

Alíquota com redução ou compra governamental: a efetiva, `p × (1 − redução/100)`, quatro casas. Sem redução, a vigente de `J_1BNFLIN` (`PCBS`, `PIBSUF`, `PIBSMUN`). IS sempre a vigente. Compra governamental e o conteúdo de `vCBS` frente ao monofásico estão `[A VALIDAR]` contra o XML.

Totais são a soma de `J_1BNFSTX-TAXVAL` por grupo. A `J_1BNFDOC` não tem total de IBS/CBS. Não usar essa soma para recompor `NFTOT`. Tipos monofásicos (inicial CBS5, CBSA, IB9S, IBAS, conferir na `J_1BAJ`) não entram de novo no total regular.

`J_1BB2-TPIMP` = 6 é DANFE simplificado tipo 2. Não está na `J_1BNFDOC`.

## O que não copiar da CMAA

O cálculo dentro do mapeamento de itens gerou dezenas de transportes do form. A classe separada, com ABAP Unit, absorve o ajuste sem novo transporte de layout. Texto concatenado no ABAP (`CBS......0,90`) prende a página ao código.
