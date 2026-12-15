# Roteiro DANFE — Reforma Tributária (IBS, CBS e IS)

Roteiro genérico para adequar o DANFE customizado de qualquer cliente SAP. Complementa a seção 8 do `roteiro-implementacao-reforma-tributaria.md`.

Exemplo visual do layout: `exemplo-layout-danfe-nt2026010.html` (não acompanha a skill).

---

## 1. Base legal e técnica

| Documento | O que define | Produção |
|---|---|---|
| **NT 2026.010 v1.00** — DANFE Reforma Tributária | Leiaute obrigatório do DANFE modelo 55 (papel e PDF) com IBS, CBS e IS. Modelos retrato (principal) e paisagem (alternativo). | **01/12/2026**, sem fase de teste |
| NT 2025.002 (v1.52 em diante) | Grupos do XML (`IBSCBS`, `gIBSCBS`, `IBSCBSTot`, `IS`, `ISTot`). Fonte dos valores impressos. | – |
| NT 2026.002 v1.11 e NT 2026.003 v1.00 | DANFE Simplificado Tipo 2 (`tpImp` = 6), NF-e emitida no lugar de NFC-e | Ver NT |
| Ato Técnico Conjunto RFB/SUFIS/CGIBS nº 8/2026 | Aprova as NTs acima | – |

- [NT 2026.010 (PDF)](https://www.reformatributaria.com/wp-content/uploads/2026/10/NFe_NT_2026.010_v1_00_DANFE_RTC.pdf)
- [NT 2026.002 (PDF)](https://www.reformatributaria.com/wp-content/uploads/2026/10/NT_2026.002_v1.11_DANFE_Simpl_Tp2_Emi_Offline_Autoriz_Alerta.pdf)
- Modelos "DANFE - Modelo55 - Vertical" e "Horizontal": anexos da NT no [Portal Nacional da NF-e](https://www.nfe.fazenda.gov.br/portal).

**Nenhuma nota SAP entrega layout de DANFE.** As notas entregam os campos na NF (`J_1BNFLIN`, `J_1BNFSTX`) e o mapeamento do XML. O formulário é sempre do cliente.

---

## 2. Princípios

1. **O DANFE representa o XML.** Nada impresso pode faltar no XML ou divergir dele. Quadro sem dado no XML fica vazio ou é suprimido (NT 2026.010, item 4.4).
2. **Não somar à mão o que o standard já calcula.** Em 2026 CBS/IBS são estatísticos e não entram no total da NF; em 2027 entram. Usar `NFTOT` e os valores da NF, não recompor.
3. **Ler grupos de imposto da configuração, não por nome digitado.** Grupo (`TAXGRP`) vem da `J_1BAJ` do cliente. Erro real visto: código filtrando `IBSN` quando o grupo é `IBSM`, e o IBS Município nunca saía.
4. **A lógica fica numa classe, o formulário só exibe.** Cálculo no Adobe Form, Smartform ou SAPscript não é testável e gera dezenas de transportes de cópia.

---

## 3. O que muda no DANFE

### 3.1 Quadro do emitente

| Campo | Tag — ID | Regra |
|---|---|---|
| Código do Regime Tributário | CRT — C21 | Obrigatório. Ex.: "3 - REGIME NORMAL". |
| Tipo de Regime de Apuração do IBS e da CBS | Sem tag publicada | Área reservada. **Não imprimir** até sair a NT. |

### 3.2 Bloco novo "TOTAL DO IBS / CBS / IS"

Logo depois de "TOTAL DO ICMS / IPI".

| Campo | Tag — ID | Exibição |
|---|---|---|
| Valor da CBS | vCBS — W56 | Sempre |
| Valor do IBS UF | vIBSUF — W41 | Sempre |
| Valor do IBS Município | vIBSMun — W46 | Sempre |
| Valor do Imposto Seletivo | vIS — W33 | Sempre |
| Valor do IBS Monofásico | vIBSMono — W58 | Só com gMono |
| Valor da CBS Monofásica | vCBSMono — W59 | Só com gMono |
| Valor do IBS Monofásico por Retenção | vIBSMonoReten — W59a | Só com monofásico com retenção |
| Valor da CBS Monofásica por Retenção | vCBSMonoReten — W59b | Só com monofásico com retenção |

### 3.3 Bloco "TOTAL DO ICMS / IPI" (campos condicionados)

FCP (W04h), FCP retido por ST (W06a), DIFAL UF destino (W04e), FCP UF destino (W04c), BC e valor do ICMS monofásico (W06b.1, W06c), BC e valor do ICMS monofásico por retenção (W06c.1, W06d). Só quando houver no XML.

### 3.4 Quadro "DADOS DOS PRODUTOS / SERVIÇOS"

Colunas do modelo retrato:

| # | Coluna | Conteúdo |
|---|---|---|
| 1 | Descrição | Descrição + `[NCM ...]` + `[cClassTrib ...]` (UB14) |
| 2 | CST / CFOP | Como hoje |
| 3 | Qtd / Un | Como hoje |
| 4 | Vlr unit. | Como hoje |
| 5 | Vlr total | Como hoje |
| 6 | Bases de cálculo | ICMS / IBS-CBS (UB16) / IS (UB05) / IPI |
| 7 | Alíquotas | Pares: ICMS / CBS — IBS UF / IPI — IBS MUN / IS |
| 8 | Valor dos tributos | Pares: ICMS / CBS — IBS UF / IPI — IBS MUN / IS |

**Regra da alíquota:** com redução (`gRed`) ou compra governamental (`gCompraGov`), imprimir a **alíquota efetiva** (`pAliqEfet`: UB28 IBS UF, UB47 IBS Mun, UB66 CBS). Sem `gRed`, imprimir a vigente (`pIBSUF`, `pIBSMun`, `pCBS`). Para o IS, sempre `pIS`.

### 3.5 Quadros facultativos

Canhoto, fatura/duplicatas, ISSQN, transportador/volumes e QR Code podem ser suprimidos quando não se aplicam. Nunca preencher por inferência.

### 3.6 QR Code (modelo 55)

Área prevista no modelo; regras do grupo ZX para retrato e paisagem ainda dependem de NT específica. Não obrigatório hoje.

---

## 4. De onde vem cada campo no SAP

| Campo do DANFE | Fonte SAP | Observação |
|---|---|---|
| CRT | `J_1BBRANCH-CRTN` | Se vazio, conferir no XML autorizado o que foi enviado (o mapeamento standard pode assumir 3). `[A VALIDAR]` por cliente. |
| cClassTrib | `J_1BNFLIN-CCLASSTRIB` | |
| CST IBS/CBS | `J_1BNFLIN-CST` | Não é exigido no DANFE; o CST impresso continua o do ICMS. |
| Base IBS/CBS | `J_1BNFSTX-BASE` das linhas de grupo `CBS`/`IBSS`/`IBSM` | Uma base só no modelo. |
| Alíquota vigente | `J_1BNFLIN-PIBSUF`, `PIBSMUN`, `PCBS` | Conferir se `J_1BNFSTX-RATE4DEC` é igual em NF sem redução. |
| % de redução | `J_1BNFLIN-PREDALIQIBSUF`, `PREDALIQIBSMUN`, `PREDALIQCBS` | |
| Alíquota efetiva | p × (1 − pRedAliq/100) | Mesma fórmula do `pAliqEfet` da NT 2025.002. Validar contra o XML. |
| Compra governamental | `J_1BNFLIN-PIBSUFGOVPUR`, `PIBSMUNGOVPUR`, `PCBSGOVPUR` | `[A VALIDAR]` qual alíquota sai em `pAliqEfet` no XML. |
| Valor IBS UF / Mun / CBS no item | `J_1BNFSTX-TAXVAL` por grupo | |
| IS no item | `J_1BNFSTX` grupo `IS`; `J_1BNFLIN-CSTIS`, `CCLASSTRIBIS` | |
| Totais vCBS, vIBSUF, vIBSMun, vIS | **Soma da `J_1BNFSTX` por grupo.** A `J_1BNFDOC` não tem campo de total de IBS/CBS. | Separar os tipos monofásicos (abaixo) para não somar duas vezes. |
| vIBSMono / vCBSMono | `J_1BNFSTX` dos tipos monofásicos | Na leva atual: CBS5, CBSA (grupo CBS), IB9S (IBSS), IBAS (IBSM). Conferir a `J_1BAJ` do cliente. `[A VALIDAR]` se o vCBS do XML inclui ou exclui o monofásico. |
| vIBSMonoReten / vCBSMonoReten | `J_1BNFLIN-VIBSMONORET`, `VCBSMONORET` | |
| ICMS monofásico | `J_1BNFLIN-QBCMONORET`, `VICMSMONORET`, `VICMSMONOOP` | |
| Tipo de impressão | `J_1BB2-TPIMP` (configuração de numeração por empresa, filial, modelo e série) | 6 = Simplificado Tipo 2. Não existe na `J_1BNFDOC`. |

**Regra de ouro:** quando o cliente tem o XML autorizado no SAP (DRC/eDocument, GRC), compare cada valor do DANFE com o XML numa NF de cada cenário. Quando a mensageria é de terceiros, peça o XML ao fornecedor.

---

## 5. Roteiro passo a passo

### Fase A — Diagnóstico

| ID | Atividade | Como verificar | Status |
|---|---|---|---|
| DANF-A01 | Identificar a tecnologia do DANFE: Adobe Form, Smartform, SAPscript, gerado pela mensageria a partir do XML, ou misto | `TNAPR` (programa e formulário por mensagem), `SE38`, `SFP`, `SMARTFORMS`, `SE71` | [ ] |
| DANF-A02 | Listar os objetos do DANFE: form, interface, programa de impressão, classes, estruturas, BAdIs (`CL_NFE_PRINT`, `BADI_J_1BSD` `SET_OUTPUT_PARAMS_NF_PDF`) | `SELECT kschl, pgnam, ronam, fonam, sform FROM tnapr WHERE kappl = 'NF'` | [ ] |
| DANF-A03 | Confirmar os grupos de imposto reais da reforma no cliente | `SELECT taxtyp, taxgrp FROM j_1baj WHERE taxgrp IN ('CBS','IBSS','IBSM','IS')` | [ ] |
| DANF-A04 | Procurar nomes de grupo ou tipo fixos no código Z (ex.: `'IBSN'`, `'CBS1'`) | Code Inspector / `SCI` com busca de literais, ou leitura do código | [ ] |
| DANF-A05 | Conferir se as NFs já gravam os grupos novos | `SELECT taxgrp, COUNT(*) FROM j_1bnfstx WHERE taxgrp LIKE 'IBS%' OR taxgrp IN ('CBS','IS') GROUP BY taxgrp` | [ ] |
| DANF-A06 | Conferir CRT da filial | `SELECT bukrs, branch, crtn FROM j_1bbranch` | [ ] |
| DANF-A07 | Ver se há cenários com redução de alíquota, compra governamental, monofásico, IS | `SELECT COUNT(*) FROM j_1bnflin WHERE predaliqcbs <> 0` e similares | [ ] |
| DANF-A08 | Separar uma NF autorizada por cenário (com XML) para servir de gabarito | – | [ ] |
| DANF-A09 | Conferir os tipos de imposto da especificação funcional contra a `J_1BAJ`, lendo por grupo (`CBS`, `IBSS`, `IBSM`). Na G-KTB a especificação pedia `CB1S`/`CB2S`, que não existem, e ignorava `IB3M` e `IB1M` | Resultado do DANF-A03 lado a lado com a especificação | [ ] |
| DANF-A10 | Incluir no escopo a NF própria emitida por MM (saída ou entrada própria com formulário NF55). Ela carrega `CBS1`/`CBS2`, não `CBS3` | `SELECT nftype, direct, doctyp, form FROM j_1baa WHERE form <> ' '` | [ ] |
| DANF-A11 | Se a `J_1BTAX_SITN` tem situação com redução (ex.: 30%), o DANFE imprime a alíquota efetiva, mesmo que a especificação não peça | `SELECT * FROM j_1btax_sitn` | [ ] |
| DANF-A12 | Conferir que tipos de imposto e situações a NF de teste da especificação cobre. Normalmente cobre só a venda regular; os cenários de A07, A10 e A11 entram na fase D | – | [ ] |

### Fase B — Dados (classe)

| ID | Atividade | Status |
|---|---|---|
| DANF-B01 | Criar ou adaptar uma classe de dados do DANFE que devolva: CRT; bloco de totais IBS/CBS/IS (com monofásico separado); por item, cClassTrib, base, alíquota (efetiva quando houver redução) e valor de CBS, IBS UF, IBS Mun e IS | [ ] |
| DANF-B02 | Grupos e tipos lidos da `J_1BAJ`, sem literais de nome | [ ] |
| DANF-B03 | Campos novos na interface do form (estrutura de cabeçalho e de item) | [ ] |
| DANF-B04 | ABAP Unit por cenário: sem redução, com redução, compra governamental, monofásico, IS, 2026 (estatístico) e 2027 | [ ] |

### Fase C — Layout

| ID | Atividade | Status |
|---|---|---|
| DANF-C01 | Emitente: campo CRT e área reservada vazia do regime de apuração | [ ] |
| DANF-C02 | Bloco "TOTAL DO IBS / CBS / IS" depois de "TOTAL DO ICMS / IPI", com as linhas de monofásico condicionadas | [ ] |
| DANF-C03 | Bloco ICMS/IPI com FCP, DIFAL e ICMS monofásico condicionados | [ ] |
| DANF-C04 | Itens: NCM e cClassTrib embaixo da descrição; colunas de bases, alíquotas e valores em pares | [ ] |
| DANF-C05 | Verificar quebra de página e legibilidade com NF de muitos itens (A4, sem fonte minúscula) | [ ] |
| DANF-C06 | Simplificado Tipo 2, se o cliente usar: leiaute da NT 2026.003 com a divisão III-A | [ ] |

### Fase C2 — Outros ajustes do DANFE e dos demais documentos auxiliares

Vieram da seção 8 do roteiro geral. Não são exigência da NT 2026.010, mas mudam o que o DANFE lê.

| ID | Ajuste | Fonte técnica | Nota | Status |
|---|---|---|---|---|
| DANF-C07 | **Textos automáticos** tipo 6 (CBS/IBS) e tipo 7 (IS) em informações complementares | `J_1BNFFTX`, `LOGBR_NF_TEXTTYPE` | 3632130, 3842871 | [ ] |
| DANF-C08 | **Total da NF (vNFTot) e valor do item (vItem)**: a soma de vItem tem que bater com vNFTot (rejeição 1094 em algumas SEFAZ) | Campos da 3634646 | 3634646 | [ ] |
| DANF-C09 | **Valor líquido do produto** (VPRODLIQ, NT 2026.008) e antecipação de ICMS, se o cliente quiser exibir | `J_1BNFLIN` | 3839777 | [ ] |
| DANF-C10 | **vIBS** e indicador de dedução de crédito presumido | `J_1BNFLIN` | 3641679 | [ ] |
| DANF-C11 | **NF de crédito e débito**: finalidade 5/6, `TPNFCREDITO` / `TPNFDEBITO`, título, quadro de referências (NFref), várias NFs de débito referenciadas em adiantamento | `J_1BNFDOC`, `J_1BNFREF` | 3664725, 3771113, 3773472 | [ ] |
| DANF-C12 | **cStat de 4 dígitos**: programa que compara cStat "100" com campo CHAR3 ou faz offset no texto do protocolo | `J_1BNFE_ACTIVE` / `J_1BNFDOC` | 3605421, 3618602 | [ ] |
| DANF-C13 | **CNPJ alfanumérico**: máscara sem conversão numérica (sem `CONVERSION_EXIT_ALPHA` nem tipo N), chave de acesso com letras, código de barras da chave (CODE-128C só codifica dígitos; avaliar CODE-128 B ou Auto) `[A VALIDAR]` | `J_1BNFDOC-CGC`, parceiro, chave | 3714871, 3583627 | [ ] |
| DANF-C14 | **ZFM / áreas incentivadas**: CBS 0%, SUFRAMA emitente, crédito presumido | `J_1BNFLIN` / `J_1BNFDOC` | 3766181 | [ ] |
| DANF-C15 | **DACTE**: tipo de pagamento (`TPPAGANT`), vínculo de pagamento, entidade governamental | `J_1BNFDOC`, `J_1BNFPAYMENTLINK` | 3784874, 3794688, 3736831 | [ ] |
| DANF-C16 | **NBS** no item de serviço (NFS-e / DANFSE) | `J_1BNFLIN` | 3616500, 3670965 | [ ] |
| DANF-C17 | DANFE gerado a partir do **XML** (DRC/eDocument ou mensageria) e não das tabelas: incluir os XPaths `IBSCBS`, `gIBSCBS`, `IBSCBSTot`, `IS`, `ISTot` | XML autorizado | 3631499, 3691111, 3778055 | [ ] |

### Fase D — Testes

| ID | Cenário | Conferir | Status |
|---|---|---|---|
| DANF-D01 | Venda normal | Todos os campos contra o XML | [ ] |
| DANF-D02 | Venda com redução de alíquota | Alíquota efetiva impressa | [ ] |
| DANF-D03 | Venda a governo | Alíquota efetiva; grupo gCompraGov | [ ] |
| DANF-D04 | Monofásico (combustível) | Totais monofásicos; item sem duplicar CBS/IBS | [ ] |
| DANF-D05 | Operação com IS | Base, alíquota e valor do IS | [ ] |
| DANF-D06 | Devolução, complemento, crédito/débito | Título, finalidade e referências | [ ] |
| DANF-D07 | ZFM / áreas incentivadas | CBS 0%, SUFRAMA | [ ] |
| DANF-D08 | NF de muitos itens | Paginação | [ ] |
| DANF-D09 | Virada 2027 (NF com data de 2027 em QA) | Total da NF com CBS/IBS somados | [ ] |

---

## 6. O que é replicável entre clientes

| Item | Replicável? | Como |
|---|---|---|
| Este roteiro e o checklist | Sim | Copiar e preencher por cliente |
| SELECTs de diagnóstico (fase A) | Sim | Iguais em todo S/4 com as notas da reforma |
| Regras de cálculo (alíquota efetiva, totais, monofásico) | Sim | Seção 4 |
| Classe de dados do DANFE | Sim, se for genérica | Classe-kit da seção 8. Cada cliente chama a partir do seu programa de impressão. A classe atual de cada cliente costuma ter legado próprio e não serve copiada. |
| Layout Adobe Form | Parcial | Blocos (emitente, totais IBS/CBS/IS, colunas de item) podem ir como fragmento XDP; o binding muda conforme a interface do cliente |
| Layout Smartform / SAPscript | Não | Refazer seguindo o exemplo visual e a NT |
| Casos de teste | Sim | Fase D |

---

## 7. Lições de projeto

- Na CMAA foram 62 transportes de cópia para o DANFE em duas semanas, a maior parte no método de itens e no form. Causa: cálculo e formatação dentro do mapeamento de itens, testado só imprimindo NF. Com classe separada e ABAP Unit, a maior parte dos ajustes sai sem transporte do form.
- Em 2026 o IBS Município tem alíquota zero. Erro no IBS Município não aparece em teste de 2026; testar com data de 2027 em QA.
- Na G-KTB a especificação do DANFE foi escrita a partir de nomes de tipo de imposto que não existiam no sistema e de uma NF de venda só. Ler a especificação contra a `J_1BAJ` e os tipos de NF antes de construir (DANF-A09 a A12).
- Montar o texto dos impostos concatenando strings no ABAP ("CBS......0,90") prende o layout ao código. Melhor devolver campos separados e deixar o form posicionar.

---

## 8. Especificação da classe-kit de dados do DANFE

Especificação apenas; a classe ainda não existe. Nome sugerido: `<prefixo do cliente>CL_DANFE_RTC_DATA`.

### 8.1 Responsabilidade

Receber uma NF e devolver, em campos numéricos separados, tudo o que a NT 2026.010 pede além do DANFE atual. Não formata texto, não imprime, não altera dado. O formulário de cada cliente só posiciona os campos.

### 8.2 Interface

```abap
CLASS zcl_danfe_rtc_data DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    TYPES:
      BEGIN OF ty_header,
        crt   TYPE c LENGTH 1,          " C21
        tpimp TYPE j_1bb2-tpimp,
      END OF ty_header,
      BEGIN OF ty_totals,
        vcbs          TYPE j_1bnfstx-taxval,   " W56
        vibsuf        TYPE j_1bnfstx-taxval,   " W41
        vibsmun       TYPE j_1bnfstx-taxval,   " W46
        vis           TYPE j_1bnfstx-taxval,   " W33
        vibsmono      TYPE j_1bnfstx-taxval,   " W58
        vcbsmono      TYPE j_1bnfstx-taxval,   " W59
        vibsmonoreten TYPE j_1bnfstx-taxval,   " W59a
        vcbsmonoreten TYPE j_1bnfstx-taxval,   " W59b
        has_mono      TYPE abap_bool,
        has_mono_ret  TYPE abap_bool,
      END OF ty_totals,
      BEGIN OF ty_item,
        itmnum      TYPE j_1bnflin-itmnum,
        cclasstrib  TYPE j_1bnflin-cclasstrib, " UB14
        vbc_ibscbs  TYPE j_1bnfstx-base,       " UB16
        pcbs        TYPE j_1bnfstx-rate4dec,   " UB56 ou UB66
        pibsuf      TYPE j_1bnfstx-rate4dec,   " UB18 ou UB28
        pibsmun     TYPE j_1bnfstx-rate4dec,   " UB37 ou UB47
        vcbs        TYPE j_1bnfstx-taxval,     " UB67
        vibsuf      TYPE j_1bnfstx-taxval,     " UB35
        vibsmun     TYPE j_1bnfstx-taxval,     " UB54
        vbcis       TYPE j_1bnfstx-base,       " UB05
        pis         TYPE j_1bnfstx-rate4dec,   " UB06
        vis         TYPE j_1bnfstx-taxval,     " UB11
        rate_is_eff TYPE abap_bool,            " alíquota impressa é a efetiva
      END OF ty_item,
      ty_items TYPE STANDARD TABLE OF ty_item WITH KEY itmnum,
      BEGIN OF ty_result,
        header TYPE ty_header,
        totals TYPE ty_totals,
        items  TYPE ty_items,
      END OF ty_result.

    METHODS get_data
      IMPORTING iv_docnum        TYPE j_1bdocnum
      RETURNING VALUE(rs_result) TYPE ty_result.
ENDCLASS.
```

### 8.3 Regras

| # | Regra |
|---|---|
| R1 | Grupos de imposto lidos da `J_1BAJ`: `CBS` → CBS, `IBSS` → IBS UF, `IBSM` → IBS Município, `IS` → IS. Nenhum literal de grupo fora de constantes da classe. |
| R2 | Tipos monofásicos parametrizados (TVARVC ou tabela Z), valor inicial CBS5, CBSA, IB9S, IBAS. Linhas desses tipos vão para `vibsmono` / `vcbsmono` e **não** para `vcbs` / `vibsuf` / `vibsmun` `[A VALIDAR contra o XML]`. |
| R3 | Totais = soma de `J_1BNFSTX-TAXVAL` por grupo, com R2 aplicada. Nunca usar esses totais para recompor `NFTOT`. |
| R4 | Retenção monofásica: `vibsmonoreten` = soma de `J_1BNFLIN-VIBSMONORET`; `vcbsmonoreten` = soma de `J_1BNFLIN-VCBSMONORET`. |
| R5 | Alíquota do item: se `PREDALIQ*` ≠ 0, imprimir p × (1 − PREDALIQ/100) com 4 casas e marcar `rate_is_eff`; senão, a alíquota vigente da `J_1BNFLIN` (`PCBS`, `PIBSUF`, `PIBSMUN`). |
| R6 | Compra governamental: regra de alíquota igual à R5 até validar no XML qual valor vai em `pAliqEfet` `[A VALIDAR]`. |
| R7 | IS: alíquota sempre a vigente (`pIS`). |
| R8 | CRT: `J_1BBRANCH-CRTN` da filial da NF. Se vazio, devolver o mesmo valor que o mapeamento standard do XML usa `[A VALIDAR]`. |
| R9 | Campo de regime de apuração do IBS/CBS: não existe na estrutura até sair a NT. |
| R10 | Só leitura (SELECT). Sem `COMMIT`, sem `UPDATE`. |

### 8.4 Testes unitários mínimos

Com dublê de acesso a dados (interface de leitura injetável), para não depender de NF no sistema:

| Teste | Esperado |
|---|---|
| Item sem redução | Alíquotas vigentes, `rate_is_eff` falso |
| Item com redução de 60% (CBS 0,90%, IBS UF 0,10%) | 0,3600% e 0,0400%, `rate_is_eff` verdadeiro |
| IBS Município com grupo `IBSM` | Valor preenchido (regressão do erro `IBSN`) |
| NF com CBS regular e CBS5 | CBS5 em `vcbsmono`, fora de `vcbs` |
| NF com retenção monofásica | `has_mono_ret` verdadeiro e valores somados |
| NF com IS | Base, alíquota e valor do IS |
| NF sem nenhum imposto novo | Totais zerados, sem dump |
| Filial com `CRTN` vazio | Valor de R8 |

### 8.5 Uso no programa de impressão

1. Chamar `get_data( iv_docnum )` uma vez por NF.
2. Passar `header`, `totals` e `items` para a interface do formulário (campos novos).
3. No formulário, ligar os campos aos blocos da seção 3 e esconder as linhas condicionadas quando o valor ou o indicador estiver vazio.
