---
name: adobe-form-layout
description: >-
  Grava, confere e corrige layout de Adobe Forms SAP (SFPF, XDP, XFA, DANFE)
  sem LiveCycle Designer. A interface recebe estrutura ou tabela de estrutura,
  nunca a tabela genérica de texto do FP_TEST_00. Use ao criar ou alterar
  formulário Adobe, posição, fonte, texto, caixa, interface, parâmetro,
  set_layout_data, ADS ou PDF de formulário.
---

# Layout de Adobe Form

Antes de gravar, consulte o `knowledge_graph` com `query_falhas` para `adt_create_adobe_form` (e `danfe_reforma` quando for DANFE). As regras aprovadas desta skill estão lá e valem para todo agente com o MCP. Lição nova que vale fora deste projeto vai para o grafo com `registrar_falha`, na ferramenta `adt_create_adobe_form`, e fica pendente até o gatekeeper aprovar.

Leia [LESSONS.md](LESSONS.md) antes de desenhar ou gravar um XDP. É o histórico com números e hashes de cada prova. Quando esta sessão ensinar algo que a próxima não deve repetir, acrescente uma entrada lá antes de encerrar.

## Arquivos desta skill

Os caminhos abaixo são relativos à pasta desta skill. Rode os scripts com a raiz do projeto como pasta atual: o XDP gerado vai para `forms/` do projeto, o ABAP do classrun para a pasta temporária do usuário, e o `mcp-call.mjs` lê `.cursor/mcp.json` e grava a resposta em `logs/`. Precisa de Python 3 com `pymupdf` e Node 18 ou mais novo.

- `examples/ZAFP_DANFE_RTC.xdp`: o exemplo a copiar, com campo ligado a `IS_DOC`, `IS_TOT` e `IT_ITEM`.
- `examples/ZAFP_DANFE_LAY.xdp`: a mesma página só com texto desenhado. `examples/ZAFP_POS_PROVA.xdp`: três caixas lado a lado e a grade. `examples/danfe-measure.json`: medidas da imagem de referência da DANFE.
- `scripts/emit_adobe_run.py <operacao>`: **o gerador genérico**. Escreve o ABAP do classrun para qualquer formulário e qualquer cliente, com o form, a interface e o XDP por argumento. Funciona sem MCP. Ver "Sem MCP" abaixo.
- `scripts/run_adobe_class.ps1 -Obj CLASSE -Src arquivo.abap -Stamp CARIMBO`: salva, ativa, executa e confere o carimbo. Usa o MCP local.
- `scripts/build_rtc_danfe.py [saida.xdp]`: gera o XDP do exemplo. `scripts/emit_rtc_run.py [entrada.xdp] [saida.abap]`: grava o `ZAFP_DANFE_RTC` do zero, para reproduzir a prova. Tem os nomes cravados no DANFE: para outro formulário, use o `emit_adobe_run.py`.
- `scripts/build_danfe_lay.py` e `scripts/build_pos_prova.py`: geram os outros dois XDP de exemplo.
- `scripts/decode_pdf.py saida.txt renders/NOME.pdf`: monta o PDF das linhas `PDF n/total` e grava o PNG da página. `scripts/pdf_to_png.py renders/NOME.pdf`: PNG e spans com fonte e posição.
- `scripts/decode-xdp.mjs log.txt forms/NOME.xdp` monta o XDP das linhas `XDP n/total`. `scripts/diff-xdp.mjs a.xdp b.xdp` mostra a primeira diferença.
- `scripts/mcp-call.mjs ferramenta=args.json`: chama o MCP local quando o Cursor não mostra o namespace. Não imprime a chave.

Os geradores refazem os XDP de `examples/` byte a byte. Servem de molde: copie para o projeto antes de trocar nome, campo ou geometria.

## Parâmetro da interface

Não entregue o formulário com a interface do `FP_TEST_00`. O import dela é `TEXTLINES`, a tabela genérica "Smart forms: texto". Ela só serve para a aba de layout abrir quando o formulário ainda não tem interface. Antes de considerar o formulário pronto, troque por uma interface cuja importação seja dado de negócio.

O import é um parâmetro com tipo do dicionário, o mesmo que o programa já passa no `CALL FUNCTION`:

- Um registro: estrutura. Exemplo `IS_SKU TYPE /LMB/SEWM_ED_LBL_SKU`.
- Várias linhas: tabela cujo tipo de linha é uma estrutura. Exemplo `IT_TAX TYPE ZAFP_TT_TAX`.

`TYPING` = `TYPE`. Não invente outro nome de parâmetro. Não use `TSFTEXT`, `TLINE` nem qualquer tabela de linhas de texto no lugar desses campos.

No XDP, rótulo fica em `<draw><value><text>`. Campo de dado é `<field>` com `bind` `$record.PARAMETRO.CAMPO` e sem `<value><text>` de exemplo. Texto de exemplo no field aparece no Designer como valor fixo e imprime quando o parâmetro não chega.

## Onde gravar

O laboratório que provou os passos abaixo é o `NUMEN_S4H_100_BA`, pacote `$TMP`, sem request. Noutro sistema, o pacote e a request são os do trabalho. Formulário novo: cópia de `FP_TEST_00` com nome `ZAFP_*` livre, e em seguida a interface de verdade. Não grave `FP_TEST_00` nem outro SFPF já existente. Confira o SHA-256 do standard depois de cada gravação. O valor estável desta base é `EC51C16463EDEC8E0608FBC10DAF45C2A429715BA81652F5A400EA5FB30D3977`.

`adt_read_source` e `adt_create_object` não aceitam SFPF. O caminho que funciona é classrun chamando `CL_FP_WB_FORM`.

`get_layout_data` devolve só o layout da língua original do formulário. Zero bytes nessa língua não é página vazia: o XDP pode estar noutra língua, em `FPLAYOUTT`. Com `FPLAYOUT-TYPE` `S`, os bytes de `FPLAYOUT-LAYOUT` são o XML do `CL_FP_LAYOUT`, não o XDP.

## Sequência que já funcionou

1. `load` do standard em `c_mode_read` com `i_dark = abap_true`. Leia o layout, calcule SHA-256, `free`.
2. Se a cópia não existe: `copy` com `i_source` = origem, `i_name` = novo, `i_devclass = '$TMP'`, `i_dark = abap_true`. `COMMIT WORK AND WAIT`. `activate`. `free` também no erro, antes do `activate`.
3. `load` da cópia em `c_mode_write`. `set_layout_data` com `i_set_xliff_ids = abap_false`. `save`. `free`. `COMMIT WORK AND WAIT`. `activate`.
4. Leia de volta. Procure o texto no XML. Não compare byte a byte: o Workbench aumenta o XDP e reordena atributo.
5. PDF: `FP_FUNCTION_MODULE_NAME`, `FP_JOB_OPEN` com `NODIALOG` e `GETPDF`, sem `DEST` e sem `PREVIEW`. Feche com `FP_JOB_CLOSE` mesmo se o render falhar. O PDF está em `FPFORMOUTPUT-PDF`.
6. Antes de `adt_execute_class` numa classe recém-ativada, `adt_switch_system` para o sistema em que a classe foi ativada.

O `COMMIT` fica no classrun. A classe de negócio futura só faz `save` e `free`.

## Como desenhar a página

Texto que precisa aparecer na página vai em `<draw><value><text>`. Legenda de XLIFF, `<desc>` e caption não saem no PDF.

O modelo que imprime neste ADS é o `ZAF_DANFE_ADT`, layout em português. Página A4. `contentArea` em `x="0.25in"` `y="0.25in"`, cerca de `197.3mm` por `284.3mm`.

A folha empilha as faixas com `layout="tb"`. Dentro da faixa o atributo `layout` fica de fora, que no XFA é posição, e cada retângulo, texto e campo leva o próprio `x` e `y` em milímetro. Rótulo é `<draw>` em Courier New 7 pt negrito. Valor é `<field>` com `bind` `$.ESTRUTURA.CAMPO`.

`layout="table"` com várias `columnWidths` aparece só na grade que repete, a dos itens. A soma das colunas fica um pouco abaixo da largura da faixa (`196.49mm` contra `196.85mm`). O cabeçalho da grade é `overflowLeader` com `layout="row"`. A linha de dados é `layout="row"` e o campo repete com `$.DATA[*].CAMPO`. Duplicata fixa não entra nessa grade: o formulário abre `DATA[0]` até `DATA[7]`, cada um com o seu `x`.

`layout="lr-tb"` quebra a última coluna quando a soma encosta na largura. `layout="position"` escrito na folha inteira foi gravado e o PDF continuou empilhado. O formulário que imprime não faz isso: omite o atributo na faixa e põe `x` e `y` em cada objeto.

Coordenada de filho é relativa ao `contentArea`. Margem da página no `contentArea`. Não some a mesma margem de novo no filho.

Arial vira Helvetica no PDF. Sem `size`, o campo saiu a 10 pt. Com `size="14pt"`, saiu 14 pt. O formulário de referência que imprime usa Courier New.

Destaque amarelo desta DANFE: `255,243,180`. O print da referência não é amarelo puro. No `ZAFP_DANFE_LAY` esse amarelo saiu no bloco de IBS/CBS.

Acento vai no XDP em UTF-8, em Base64. No `ZAFP_DANFE_LAY` o caractere acentuado estava no XDP lido de volta e o PDF mostrou a letra sem o acento, com `typeface="Arial"`. No `ZAFP_REF_PROVA`, Courier New imprimiu `Açúcar`. O caractere entrou no XDP em tempo de execução, a partir do xstring UTF-8 `41C3A7C3BA636172`, sem o acento no fonte ABAP. Conferir o texto do PDF, não só o XML. Literal ABAP tem teto de 255 caracteres: fatie o Base64 em pedaços de 200, `APPEND`, `concat_lines_of`, `decode_x_base64`. Não converta o XDP para string ABAP só para gravar.

Rótulo longo numa caixa estreita estoura a borda. A largura da caixa tem de caber o texto naquele `size`.

A prova curta é o `ZAFP_POS_PROVA`: três caixas lado a lado e a grade numa linha. A página inteira da imagem é o `ZAFP_DANFE_LAY`. Uma gravação só, sem `FP_FUNCTION_DELETE`. Segunda gravação no mesmo formulário aumentou o XDP lido de volta.

## Reforma no item, sem coluna nova

No `ZAF_SD_DANFE` a reforma não abriu coluna de IBS nem de CBS. A grade do item continua com oito `columnWidths`. O valor entra numa célula que já existia, como texto de várias linhas.

Campos do XDP, com `textEdit multiLine="1"` e bind `$.CAMPO` na linha do item: `DESC_PRODUTO`, `CST_CFOP`, `QTD_UN`, `BASE_CALC`, `ALIQUOTAS`, `VLR_TRIBUTOS`. `CCLASSTRIB` não é campo do formulário. Os rótulos IBS e CBS estão desenhados no XDP. O número chega dentro do texto, não num field com esse nome.

A linha de impressão inclui `J_1BNFLIN` e acrescenta esses char. `BASE_CALC` cabe 200. `ALIQUOTAS` e `VLR_TRIBUTOS` cabem 100.

Quem monta o texto lê o item e a `J_1BNFSTX` daquele item:

- `CCLASSTRIB` vem de `J_1BNFLIN` e entra na descrição, numa linha depois do NCM.
- `TAXGRP` `CBS` é CBS. `IBSS` é IBS da UF. O código lia `IBSN` como IBS do município. O grupo sai da `J_1BAJ` do cliente; no roteiro o município é `IBSM`, e filtrar `IBSN` deixou esse imposto de fora. `ICMS` e `IPI` continuam no mesmo texto.
- Alíquota de CBS e de IBS é `RATE4DEC`. IPI continua em `RATE`. Usar `RATE` para IBS deixa a alíquota vazia.
- Cada linha do char é um rótulo fixo mais o valor, separada por newline. A célula multilinha empilha essas linhas.

A montagem tem de rodar antes do `CALL FUNCTION` do formulário. Nesta DANFE a classe que faz isso é a `ZSDCL_DANFE`, método `m_items_mapping`. O programa `ZJ_1BNFPR` só copia a linha standard com `MOVE-CORRESPONDING` e não chama a classe. Antes de copiar o padrão, ache o ponto que realmente preenche esses char.

## Reforma no próximo formulário

Antes de alterar o DANFE de um cliente, a análise está na skill [danfe-reforma-analise](../danfe-reforma-analise/SKILL.md). O checklist é o `roteiro-danfe-reforma-tributaria.md`, na pasta dela.

A NT mantém oito colunas. Bases, alíquotas e valores saem em pares dentro da célula, não numa coluna nova: ICMS com CBS, IBS UF com IPI, IBS município com IS. O subform repetido é o jeito de pôr o rótulo no XDP e o número num campo alinhado à direita, com máscara. A prova `ZAFP_REF_PROVA` imprimiu isso. Sem máscara, a alíquota `dec(7,4)` saiu com quatro casas (`1.1100`).

O grupo vem da `J_1BAJ`, não de um literal. Alíquota de CBS e IBS sai de `RATE4DEC` quando não há redução. Com redução, a impressa é a efetiva. IPI e ICMS saem de `RATE`. O bloco de totais de IBS, CBS e IS fica depois do bloco de ICMS/IPI e não entra na grade do item.

`CCLASSTRIB` fica numa linha própria, debaixo do NCM. O rótulo fica no XDP. O campo leva só o código de `J_1BNFLIN-CCLASSTRIB`.

A classe que lê a NF devolve os números. O programa que imprime chama a classe antes do `CALL FUNCTION`. A classe não formata texto.

Se a interface não puder crescer, o texto empilhado continua. Courier só nas células `BASE_CALC`, `ALIQUOTAS` e `VLR_TRIBUTOS`. O char da alíquota e do valor passam de 100. A chamada da classe continua antes do formulário. Arial com rótulo e número na mesma string não alinha.

## Interface e contexto

Prova `ZAFP_REF_IF` e `ZAFP_REF_PROVA`, `$TMP`.

`CL_FP_INTERFACE=>CREATE` mais `SET_IMPORT_PARAMETERS`. A linha é `SFPIOPAR`: `NAME`, `TYPING` = `TYPE`, `TYPENAME` da estrutura ou da tabela de estrutura. `CL_FP_WB_INTERFACE=>CREATE` não tem `i_dark`. Sem dark o `RS_ACCESS_PERMISSION` abre o dynpro `SAPLSEWORKINGAREA` 0205 e a classrun recebe que não há janela. A gravação pode ter ficado mesmo assim. Ativar a interface com `RS_WORKING_OBJECT_ACTIVATE`, `OBJECT` = `SFPI`, `ACTIVATE_ONLY_THIS_OBJECT` = `X`, `UI_DECOUPLED` = `X`. Subrc 0. Isso não grava `FPCONTEXT` nem `TADIR`.

`adt_dictionary_save` não aceita `TTYP` (HTTP 404). `ZAFP_TT_TAX` foi ativado com `DDIF_TTYP_GET` de `TSFTEXT`, `DDIF_TTYP_PUT` (`ROWTYPE` = `ZAFP_S_TAX`, chave default) e `DDIF_TTYP_ACTIVATE`. `TSFTEXT` aqui é só o molde da tabela de tipos. A linha gravada é `ZAFP_S_TAX`, não texto genérico.

No formulário: `set_interface_name`, `create_structure`, `create_loop`, `create_data`. O campo do nó é `PARAMETRO-COMPONENTE` (`IS_CAB-CCLASSTRIB`, `IT_TAX-GRUPO`). O bind do XDP é só o componente (`CCLASSTRIB`, `GRUPO`) dentro de `$record.IS_CAB` e de `DATA[*]`. Os campos do loop ficam no nó tipo 13 que `get_loop_data` devolve.

Nome repetido trava a ativação. `cl_fp_wb_form=>check` devolve "Node name CCLASSTRIB is not unique". `RS_WORKING_OBJECT_ACTIVATE` do `SFPF` volta subrc 3, EU 202 "Editing canceled", o estado fica `I` e `FP_FUNCTION_MODULE_NAME` diz que o objeto não existe. Criar o nó na mão depois que a interface já gerou o mesmo nome duplica. Ou a interface gera, ou o código cria, e o `check` tem de voltar vazio antes de ativar. Com os cinco nós repetidos removidos, o check ficou vazio, o subrc foi 0 e o módulo foi `/1BCDWB/SM00000219`.

O PDF do `ZAFP_REF_PROVA` tem 6666 bytes, uma página, SHA-256 `CA515ABE69F1017B01479082DC411D9D4E3318DB2CA384841BB28AB42D306147`. A página mostra `Açúcar`, `cClassTrib` `000001`, e as linhas `CBS`, `IBSS` e `IBSN` com base, alíquota e valor cada um no próprio campo. O `FP_TEST_00` ficou no hash estável.

## Exemplo bom

O exemplo a copiar é o `ZAFP_DANFE_RTC` no `NUMEN_S4H_100_BA`, pacote `$TMP`. Interface `ZAFP_RTC_IF`. Parâmetros `IS_DOC` (`ZAFP_S_RTC_DOC`), `IS_TOT` (`ZAFP_S_RTC_TOT`) e `IT_ITEM` (`ZAFP_TT_RTC_ITM`). O desenho é o do `ZAFP_DANFE_LAY`: canhoto, emitente, chave, destinatário, duplicata, totais, grade de oito colunas e o bloco amarelo de IBS/CBS/IS. O número entra em campo. O `ZAFP_DANFE_LAY` continua só com texto desenhado. Para experimentar, copie. Não altere esses dois.

O XDP que geramos fica em `examples/ZAFP_DANFE_RTC.xdp`, nesta skill, feito por `scripts/build_rtc_danfe.py`. O classrun que gravou e renderizou sai de `scripts/emit_rtc_run.py`. Serve para ler a geometria sem ir ao sistema. O Workbench reescreve o XDP ao gravar, então o arquivo não é cópia byte a byte do que está no SAP. Interface, contexto, módulo e o que o ADS imprimiu se leem no sistema. Se o arquivo e o formulário divergirem, vale o que `get_layout_data` devolver.

O PDF do `ZAFP_DANFE_RTC` tem uma página, 18516 bytes, SHA-256 `580DAFD485107FB98B6ACD59A34D520E071266A2C51A53ABD132D8AA53E702FA`. A página mostra `USINA MODELO RTC`, NF `559901`, `Açúcar de cana`, `200001` e os totais `228.00`, `50.00`, `12.60` e `1.40`. Sem máscara, a alíquota `dec(7,4)` continua com quatro casas.

## Sem MCP

`emit_adobe_run.py` e os decodificadores rodam sem o MCP. Só o `run_adobe_class.ps1`, o `mcp-call.mjs` e o `sf_cycle.ps1` precisam dele. O que o MCP faz é salvar a classe, ativar e executar; isso se faz à mão em qualquer sistema.

Operações do gerador. Cada uma aceita `--class` (nome da classe global, padrão `ZCL_AFP_ADOBE_RUN`), `--package` (padrão `$TMP`) e `--out` (arquivo `.abap`).

```
read_form          --form ZSD_DANFE
get_layout         --form ZSD_DANFE [--language P]
copy_form          --source FP_TEST_00 --target ZAFP_NOVO
create_interface   --interface ZAFP_IF --param IS_DOC=ZAFP_S_DOC --param IT_ITEM=ZAFP_TT_ITEM
set_layout         --form ZAFP_NOVO --xdp forms/x.xdp [--interface ZAFP_IF [--rebuild-context]]
                   [--expect-text "PALAVRA"]
activate           --form ZAFP_NOVO [--activate-interface]
render             --form ZAFP_NOVO --data dados.json [--language E]
```

O gerador termina com `STAMP=<12 hex>`. O ABAP escreve `AFP_OP <operacao> <stamp>` como primeira linha da saída. É assim que se sabe que o classrun rodou o fonte novo: a sessão stateful devolve a versão anterior da classe mesmo depois do `activate`, e a saída velha parece sucesso. Sem o carimbo na saída, a execução não vale.

O ciclo à mão, num sistema sem MCP:

1. `python emit_adobe_run.py <op> ... --class ZCL_AFP_ADO_<ALGO>`.
2. Crie a classe global em SE24/ADT, implementando `IF_OO_ADT_CLASSOUT`, e cole o fonte. Ative.
3. Rode com F9 (Console Application). Copie a saída inteira para um `.txt` em UTF-8.
4. Confira o `AFP_OP <op> <stamp>` no começo e o `AFP_DONE` no fim.
5. `python decode_pdf.py saida.txt renders/NOME.pdf` e `node decode-xdp.mjs saida.txt forms/NOME.xdp`.

`create_loop` e `create_structure` recebem `FPNODENAME` e `FPFIELD`, não `STRING`. Passar `CONV STRING( )` ou `lv_npar` num `i_field` quebra o save. Use variável tipada `fpnodename` para nome e `fpfield` para campo.

Trocar a interface de um formulário que já tem contexto exige `--rebuild-context`: o contexto antigo continua com os campos da interface anterior e o `check` reclama de `Field TEXTLINES does not exist`. O rebuild lê os parâmetros de importação, limpa o contexto e recria estrutura, loop e data pelo tipo do RTTI. A prova no `ZAFP_GEN_TESTE` deu `DEDUP=84`, `CHK=EMPTY`, `FORM_ACT=0`, `STATE=A`.

`render` recebe um JSON com **um membro por parâmetro de importação**. O Python separa cada membro e serializa sozinho: nada de parser de JSON em ABAP. Campo `dec` vai como string (`"1400.00"`), não como número.

Prova deste gerador no `NUMEN_S4H_100_BA`, `$TMP`, formulário `ZAFP_GEN_TESTE` (cópia do `FP_TEST_00`):

- `copy_form`: `FORM_COPIED`, `FORM_ACT=0`, `FP_TEST_00` no hash estável.
- `set_layout` com `--interface ZAFP_RTC_IF --rebuild-context --expect-text DESTINAT`: `FORM_SAVED`, `CHK=EMPTY`, `FORM_ACT=0 EU 832`, `STATE=A`, `BACK_BYTES=60243`, `EXPECT_HIT=YES`.
- `render` com dado de exemplo: `FM=/1BCDWB/SM00000261`, `JOB_CLOSE=0`, `PDF_LEN=16725`, `PDF_PAGES=1`, SHA-256 `5AD3CCCE9F847F84489CBF433F5D456A52392147A56CD6A1CE39796754FBD0D6`. A página mostra `USINA MODELO PROVA`, `778899`, `Acucar de cana`, `1400.00`, `228.00`, `12.60` e `1.40`.

## Conferência

Gere o PNG com PyMuPDF e olhe a página. Uma palavra nova no XDP tem de aparecer nessa página. O hash do PDF muda com o carimbo mesmo quando o layout não mudou. `activate` e `generate` sem essa palavra na página não provam que o ADS soltou o layout anterior.

`ZCL_AFP_DANFE_RUN` regrava `ZAFP_DANFE_VIS` e chama o ADS toda vez que executa. `ZCL_AFP_FORM_RUN` também chama o ADS.
