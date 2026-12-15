# Lições deste ambiente

Sistema `NUMEN_S4H_100_BA`, SAP_BASIS 758, mandante 100. Cada item foi visto numa execução, não só na documentação.

## 2026-12-02 — Cópia e gravação

- `CL_FP_WB_FORM=>COPY`: `i_source` é a origem, `i_name` é o formulário novo. Com `i_dark = abap_true` e `$TMP`, `ZAFP_POC_FPTEST00` nasceu ativo, interface ainda `FP_TEST_00`.
- A cópia regravou o `timeStamp` do XDP e manteve o `uuid`. O tamanho continuou 5056 bytes e o hash mudou.
- `set_layout_data` com `i_set_xliff_ids = abap_false` trocou `Text line` por `Linha AFP`, aplicou 14 pt e devolveu o hash exato quando a alteração foi desfeita. No meio do caminho reordenou a fonte de `typeface` + `size` para `size` + `typeface`.
- O XDP enviado da DANFE tinha 55622 bytes. O que voltou do `get_layout_data` tinha cerca de 76457. Compare texto e página, não o hash do arquivo enviado.
- Carimbo escrito com `sy-datum` e `sy-uzeit` mais um `Z` usa o relógio do sistema, não UTC.

## 2026-12-02 — O que aparece no PDF

- `<draw><value><text>` sai na página. Acentos UTF-8 sobreviveram ao Base64: `ç`, `ã`, `é`, `º`.
- Texto em XLIFF, `<desc>` ou caption não sai. `Linha AFP` estava gravado e a página mostrou só o dado `AFP probe line`.
- Arial foi impresso como Helvetica. Sem tamanho, 10 pt. Com `size="14pt"`, 14 pt.
- `FP_JOB_OPEN` com `NODIALOG` e `GETPDF`, sem destino e sem preview, devolveu o PDF em memória. `FP_JOB_CLOSE` voltou `sy-subrc = 0`.

## 2026-12-02 — Posição

- Em `layout="tb"`, `x` e `y` não ancoram a caixa. A borda flui, o texto flui em seguida e o restante da página cai para baixo. A primeira DANFE ficou só com o canhoto empilhado.
- `layout="position"` no subform `SHEET` foi gravado. A leitura de volta trouxe `STORED_POSITION=OK` e o atributo no XML. O PDF continuou empilhado. Não repetir essa estratégia neste ADS.
- `layout="lr-tb"` coloca as colunas lado a lado. Se a soma das larguras é igual à largura da linha, a última coluna quebra para baixo. A linha continua com a altura declarada, então a coluna quebrada é desenhada em cima da faixa seguinte.
- Folga de 2 mm não resolveu. O XDP gravado tinha a primeira célula a 162 mm e `cl_fp_wb_form=>generate` voltou sem erro. O PDF manteve a caixa a 164 mm e a última coluna quebrada.
- Trocar o layout para `table`/`columnWidths` e trocar uma palavra do canhoto (`EXEMPLO` por `PROVA`) mudou o hash do XDP lido de volta. O PDF continuou com `EXEMPLO`, as mesmas caixas e 14446 bytes. `activate` mais `generate` não bastam para o ADS soltar o layout anterior. A prova de que o PDF é novo é a palavra que acabou de entrar no XDP aparecer na página. O hash do PDF muda só com o carimbo.
- `FP_FUNCTION_DELETE` seguido de outro `generate`, na mesma execução que já grava o layout e chama o ADS, estourou o tempo de 60 s. A chamada seguinte ao sistema também estourou. Não repetir os dois generates na mesma classrun.
- Coordenada do filho é relativa ao `contentArea`. Margem nos dois lugares empurra o conteúdo duas vezes.
- A imagem de referência chegou 832×844, quase quadrada. A página é A4. Não mapear o pixel direto em milímetro.

## 2026-12-02 — Execução

- A sessão stateful do classrun repetiu `Class does not implement if_oo_adt_classrun~main` mesmo com a interface em `VSEOIMPLEM`. `adt_switch_system` para o NUMEN abriu outra sessão e a classe rodou.
- O checklist de `adt_activate` pode vir com `activationExecuted="false"` e a classe mesmo assim executa o fonte novo depois do switch. A prova é a saída, não o checklist.
- Literal de string no ABAP passa de 255 e quebra. Base64 em fatias de 200.

## 2026-12-02 — ZAF_DANFE_ADT

- Formulario ativo em `$TMP`, lingua `E`, sem descricao. Interface `EDOC_BR_DANFE_OP_INTERFACE` (standard, on premise). Sem codigo de inicializacao e sem parametro de saida.
- `get_layout_data` sem lingua so le o layout da lingua original do formulario. Aqui a original e `E` e essa chamada voltou 0 bytes. O layout ativo esta em `FPLAYOUTT` na lingua `P`. Nao tratar 0 bytes nessa chamada como formulario sem pagina.
- Contexto lido: 228 nos. Entradas, todas opcionais e por valor: `NFE_HEADER` (`EDOC_BR_DANFE_HEADER`), `EMIT_C01` / `DEST_E01` / `TRANSP_X08` (`EDOC_BR_DANFE_PARTNER`), `NFE_IDE`, `NFE_FAT`, `NFE_DUP` (tabela `EDOC_BR_DANFE_DUP_TAB`), `NFE_ICMSTOT`, `NFE_INFADIC`, `NFE_ISSQNTOT`, `NFE_TRANSP`, `NFE_VOL`, `NFE_ITEMS_WITH_TAXES` (tabela `EDOC_BR_DANFE_ITEM_TAB`), `NFE_DANFE_ADD_FIELDS`.
- A linha da tabela aparece como no tipo 13, sem nome, e os campos ficam abaixo dele. Itens lidos: produto, NCM, CST, CFOP, quantidade, valores, ICMS e IPI. Nao ha IBS nem CBS nesse contexto.
- `cl_fp_wb_form=>load` devolve `IF_FP_WB_OBJECT`, nao `REF TO cl_fp_wb_form`. `get_object` fica na interface.
- Layout `P` lido de `FPLAYOUTT`, 234730 bytes, SHA-256 `5C343F2AD85F7231B1ACAEFA42D29719FC344C223FC00E5002860D7260E5750D`. Pagina A4. `contentArea` `x="0.25in"` `y="0.25in"` `w="197.3002mm"` `h="284.3001mm"`.
- Contagem no XDP: 20 subforms, 109 fields, 151 draws, 13 captions, 2 `layout="table"`, 6 `layout="tb"`, 0 `layout="lr-tb"`, 0 ocorrencia do texto `layout="position"`.
- Faixas de cabecalho, destinatario, imposto e transporte empilham em `layout="tb"`. O subform da faixa nao declara `layout`. Cada retangulo e cada texto tem `x` e `y` em mm. Rotulo em Courier New 7pt bold, como `draw`. Valor em `field` com `$.EMIT_C01.IE`, `$.NFE_IDE.N_NF` e o mesmo padrao.
- `Table1` e tabela de uma coluna, `columnWidths="196.85mm"`. A grade dos itens e `NFE_ITEMS_WITH_TAXESSet`, `layout="table"`, colunas `16.67mm 43.9mm 12.4861mm 6.22mm 7.054mm 8.468mm 12.7mm 12.965mm 12.965mm 12.965mm 12.87mm 12.93mm 12.3mm 12mm`. Cabecalho `overflowLeader` `layout="row"`. Linha `layout="row"` com `$.DATA[*].C_PROD` e os demais campos do item. Duplicata fica fora dessa grade: `$.NFE_DUP.DATA[0]` ate `DATA[7]`, cada bloco no proprio `x`.
- `get_layout_datat` de `CL_FP_LAYOUT` e protegido. A leitura da lingua `P` foi `SELECT` em `FPLAYOUTT`. Sem `INSERT`, `UPDATE`, `MODIFY` ou `DELETE`.

## 2026-12-02 — ZAFP_POS_PROVA

- Formulario novo, copia de `FP_TEST_00`, `$TMP`. `FP_TEST_00` ficou no hash `EC51C16463EDEC8E0608FBC10DAF45C2A429715BA81652F5A400EA5FB30D3977`.
- Faixa sem atributo `layout`, cada caixa com `x` e `y`. PDF: tres retangulos lado a lado (90 mm, 40 mm amarelo, 62,5 mm), textos `METODO POSICAO`, `DANFE` e `CHAVE AO LADO` dentro deles. Segunda faixa, `FAIXA DOIS` e `CAIXA DIREITA`, ficou abaixo.
- Grade `layout="table"` com `columnWidths="40mm 80.5mm 36mm 40mm"` (soma 196,5 mm, faixa 196,85 mm). `CODIGO`, `DESCRICAO`, `QTDE` e `VALOR` sairam na mesma linha, e `001` / `ITEM LADO A LADO` / `10` / `0,00` na linha de baixo, cada um na sua coluna. Essa grade nao desenhou borda de celula.
- PDF `renders/ZAFP_POS_PROVA.pdf`, 6311 bytes, 1 pagina, SHA-256 `8025D97F5A60FD6BF36F34FC8C1E3D03F57E108B0B480C13870DF4FA3772B208`. Uma geracao so, sem `FP_FUNCTION_DELETE`.

## 2026-12-02 — ZAFP_DANFE_LAY

- Formulario novo, copia de `FP_TEST_00`, `$TMP`. O standard ficou no hash `EC51C16463EDEC8E0608FBC10DAF45C2A429715BA81652F5A400EA5FB30D3977`.
- A pagina do PDF e o DANFE da imagem: canhoto, tres caixas no cabecalho, faixas de imposto, bloco amarelo de IBS/CBS, dois itens e o rodape. Tudo na mesma folha, caixas lado a lado.
- PDF `renders/ZAFP_DANFE_LAY.pdf`, 13280 bytes, SHA-256 `6531F67A5A3C335B9CB276137BE86AFF1C9BE3C0927038F89D10293E586B999F`.
- A segunda gravacao no mesmo formulario aumentou o XDP lido de volta (60915 para 61041 bytes). Os acentos estavam nesse XDP. No PDF a letra saiu sem o acento.

## 2026-12-02 — ZAF_SD_DANFE no DS4

- Formulario ativo, pacote `ZSD_1124`, interface `ZIF_SD_DANFE`. Lingua original do formulario: `P`. `get_layout_data` voltou 0 bytes. Nao e formulario sem pagina.
- `FPLAYOUT-TYPE` = `S` (`IF_FP_LAYOUT=>C_LAYOUT_TYPE_STANDARD`). Os 641 bytes de `FPLAYOUT-LAYOUT` sao o XML do objeto `CL_FP_LAYOUT` (tipo S, cache `pt_BR`), nao o XDP.
- O XDP esta em `FPLAYOUTT`, estado `A`, lingua `E`, 954045 bytes. LiveCycle Designer 11, 160 subforms, 149 fields, 278 draws, texto DANFE. `contentArea` com `y="62.793mm"` (cabecalho fora da area de conteudo). Grade `layout="table"` com `columnWidths`.
- A aba de layout abre a lingua original `P`, que nao tem linha. A impressao usa o XDP da lingua `E`. Saida `ZNFE`, programa `ZJ_1BNFPR`, formulario em `TNAPR-SFORM`.
- Reforma sem coluna nova. O XDP tem as palavras IBS (40) e CBS (27) como texto desenhado. Nao ha field `CCLASSTRIB`. Os valores cabem em `DESC_PRODUTO`, `CST_CFOP`, `QTD_UN`, `BASE_CALC`, `ALIQUOTAS` e `VLR_TRIBUTOS`, com `textEdit multiLine="1"`. O contexto do formulario tem esses seis nomes. Grade `columnWidths="52.08mm 20.165mm 17.813mm 19.58mm 23.633mm 28.193mm 17.287mm 21.167mm"`.
- `ZMMS_J_1BPRNFLI` inclui `J_1BNFLIN` e acrescenta os char. `ZSDCL_DANFE=>m_items_mapping` le `J_1BNFSTX` do item com `TAXGRP` `ICMS`, `IPI`, `CBS`, `IBSS`, `IBSN`. `IBSS` vira rotulo IBS UF, `IBSN` vira IBS MUN. CBS e IBS usam `RATE4DEC`. `CCLASSTRIB` entra na descricao, depois do NCM, com newline.
- O programa de impressao faz `MOVE-CORRESPONDING` de `J_1BPRNFLI` para essa estrutura e nao chama a classe. A where-used da classe nao tem chamador fora dela. O layout esta pronto. O preenchimento que imprime ainda nao esta ligado nessa copia.
- Decisao para o proximo formulario: mesma grade, celula do imposto como subform repetido, rotulo no XDP e numero em campo proprio. Interface com tabela por item (grupo, base, aliquota, valor). `CCLASSTRIB` em linha propria sob o NCM. O char pronto fica so quando a interface nao puder crescer, com Courier nessas celulas e char acima de 100.

## 2026-12-02 — ZAFP_REF_PROVA

- Interface `ZAFP_REF_IF` em `$TMP`. Import `IS_CAB TYPE ZAFP_S_CAB` e `IT_TAX TYPE ZAFP_TT_TAX`, `TYPING=TYPE`. `CL_FP_WB_INTERFACE=>CREATE` nao tem `i_dark`. Sem dark, o dynpro `SAPLSEWORKINGAREA` 0205 derruba a classrun. `RS_WORKING_OBJECT_ACTIVATE` com `UI_DECOUPLED` ativou a SFPI, subrc 0.
- `adt_dictionary_save` de `TTYP` voltou HTTP 404. `ZAFP_TT_TAX` ficou ativo por `DDIF_TTYP_GET` de `TSFTEXT`, `DDIF_TTYP_PUT` com `ROWTYPE` `ZAFP_S_TAX` e `DDIF_TTYP_ACTIVATE`.
- Campo do no: `IS_CAB-CCLASSTRIB` e `IT_TAX-GRUPO`. Bind do XDP: `CCLASSTRIB` e `GRUPO` dentro de `$record.IS_CAB` e de `DATA[*]`. Campos do loop no no tipo 13 de `get_loop_data`.
- O mesmo nome nasceu duas vezes. `cl_fp_wb_form=>check`: "Node name CCLASSTRIB is not unique" (e `GRUPO`, `BASE`, `ALIQUOTA`, `VALOR`). Ativar o SFPF voltou subrc 3, EU 202 "Editing canceled". Estado `I`. `FP_FUNCTION_MODULE_NAME` disse que `ZAFP_REF_PROVA` nao existe. Cinco nos repetidos removidos, check vazio, subrc 0, modulo `/1BCDWB/SM00000219`.
- PDF `renders/ZAFP_REF_PROVA.pdf`, 6666 bytes, 1 pagina, SHA-256 `CA515ABE69F1017B01479082DC411D9D4E3318DB2CA384841BB28AB42D306147`. Texto: `Açúcar` em CourierStd-Bold, `cClassTrib` `000001`, e `CBS` / `IBSS` / `IBSN` com `111.11` `1.1100` `11.11`, `222.22` `2.2200` `22.22`, `333.33` `3.3300` `33.33`, cada numero num span proprio. O acento veio do xstring UTF-8 `41C3A7C3BA636172`, nao de literal ABAP. Sem picture, `dec(7,4)` saiu com quatro casas. `FP_TEST_00` no hash estavel.

## 2026-12-02 — Roteiro da reforma, ainda sem execucao

- O arquivo `roteiro-danfe-reforma-tributaria.md` entra no projeto. A ordem de analise fica na skill `danfe-reforma-analise`. Nenhuma destas regras foi executada no NUMEN nesta sessao.
- A nota SAP nao entrega o layout do DANFE. O form e do cliente.
- O grupo do imposto sai da `J_1BAJ`. O `IBSN` lido no `ZAF_SD_DANFE` nao e a regra: o roteiro tem caso em que o municipio e `IBSM` e o filtro `IBSN` escondeu o valor.
- A NT pede pares dentro das oito colunas e um bloco de totais depois do ICMS/IPI. CRT no emitente. Regime de apuracao do IBS/CBS nao se imprime ate a NT publicar a tag.
- Totais de IBS/CBS/IS sao soma de `J_1BNFSTX-TAXVAL`. `J_1BNFDOC` nao tem esses totais. Nao recompor `NFTOT`. Monofasico nao entra duas vezes.
- Alíquota com reducao e a efetiva. Em 2026 o IBS municipio e zero; o cenario de 2027 pede data de 2027 em QA.
- Itens do roteiro marcados `[A VALIDAR]` continuam em aberto: CRT vazio, compra governamental, se `vCBS` inclui o monofasico, codigo de barras da chave com letra.

## 2026-12-02 — ZAFP_DANFE_RTC

- `ZAFP_DANFE_LAY` nao tem `bind`. Todo numero daquela pagina e texto desenhado.
- Exemplo novo: interface `ZAFP_RTC_IF`, parametros `IS_DOC` (`ZAFP_S_RTC_DOC`), `IS_TOT` (`ZAFP_S_RTC_TOT`) e `IT_ITEM` (`ZAFP_TT_RTC_ITM` / `ZAFP_S_RTC_ITM`). O XDP so tem rotulo. O valor entra no `<field>`.
- Nome de no unico no contexto. O total nao pode se chamar `VCBS` porque o item ja usa esse nome. Ficou `VCBS_T`, `VICMS_T` e o mesmo sufixo nos outros totais. O bind do XDP e esse nome.
- `set_interface_name` duplicou os 35 campos. A remocao do segundo de cada nome, o check e o `RS_WORKING_OBJECT_ACTIVATE` com `UI_DECOUPLED` ativaram. Modulo `/1BCDWB/SM00000220`.
- PDF `renders/ZAFP_DANFE_RTC.pdf`, 11206 bytes, SHA-256 `5EC5FCF74214F7A241B028A0181F7FC24CFD94F0559E9B6104A0E0A50C6E9470`. Texto vindo so da execucao: `USINA MODELO RTC`, `559901`, `Açúcar de cana`, `200001`, `200002`, totais `228.00`, `50.00`, `12.60`, `1.40`. `FP_TEST_00` no hash estavel.
- Esse primeiro desenho ficou esparso. O template visual continua o `ZAFP_DANFE_LAY`, que nao foi alterado. O `ZAFP_DANFE_RTC` passou a repetir as faixas dele, com o valor em campo. PDF novo: 18516 bytes, uma pagina, SHA-256 `580DAFD485107FB98B6ACD59A34D520E071266A2C51A53ABD132D8AA53E702FA`. Campo de inscricao municipal que fica fora do subform `IS_DOC` precisa do bind `$record.IS_DOC.INSC_MUN`. `CL_ABAP_GZIP` recusou o gzip do Python (`IctDecompressStream` 30). `CL_ABAP_ZIP` leu o zip.
- Este e o exemplo a copiar. O XDP fica em `examples/ZAFP_DANFE_RTC.xdp`, nesta skill, para ler a geometria. Interface, contexto e o que o ADS imprimiu se leem na NUMEN. Se o arquivo e o formulario divergirem, vale `get_layout_data`.

## 2026-12-02 — Interface nao e TEXTLINES

- `FP_TEST_00` abre a aba de layout. O import dela e `TEXTLINES`, tabela generica de texto. O formulario nao esta pronto enquanto essa for a interface.
- O import definitivo e uma estrutura, para um registro, ou uma tabela cujo tipo de linha e uma estrutura, para varias linhas. `TYPING` = `TYPE`. O nome e o que o `CALL FUNCTION` ja passa. `TSFTEXT` so serviu de molde para criar `ZAFP_TT_TAX`; a linha gravada foi `ZAFP_S_TAX`.
- `<value><text>` dentro de `<field>` e valor fixo. No Designer aparece o exemplo e, sem dado, e isso que imprime. Campo de dado fica so com o `bind`. Rotulo continua em `<draw>`.
- No W4D, `CL_FP_WB_FORM=>COPY` de `FP_TEST_00` voltou erro interno da SAFP API. `CREATE` com `i_dark` gravou. A interface nao tem `i_dark`. `LOAD` em escrita do formulario que ja existe usa o numero da request, nao o da task. Picture `DD.MM.YY` foi recusada pelo campo data; o que ficou foi `DD.MM.YYYY` com `<value><date/></value>`. Destino ADS ausente e Basis, nao defeito do layout.

## 2026-12-03 — Report chamador e grafo

- `ZAFP_RTC_PRINT` (PROG, `$TMP`) chama o `ZAFP_DANFE_RTC` com dado de exemplo: `FP_FUNCTION_MODULE_NAME`, `FP_JOB_OPEN` com `NODIALOG` e `GETPDF`, o modulo `/1BCDWB/SM00000220`, `FP_JOB_CLOSE`. Saida: `PDF_LEN 18.516 PAGES 1`. Com `P_PREV`, `PREVIEW` so quando `GUI_IS_AVAILABLE` volta `X`.
- `adt_check_syntax` no PROG disse que faltava o `REPORT`, com o fonte comecando por `REPORT`. O programa ativou e rodou. A prova e a execucao.
- As licoes deste arquivo viraram 18 regras aprovadas no `knowledge_graph`: 13 em `adt_create_adobe_form`, 2 em `danfe_reforma`, 1 em `adt_dictionary_save`, 1 em `adt_execute_class`, 1 em `adt_check_syntax`. Licao nova que vale para outro projeto vai tambem para o grafo.

## 2026-12-07 — Smart Forms

- As licoes de Smart Forms (SSFO) estao no `LESSONS.md` da skill [smartform-layout](../smartform-layout/SKILL.md).

## 2026-12-14 — Gerador generico, sem MCP

- `scripts/emit_adobe_run.py` escreve o classrun por operacao (`read_form`, `get_layout`, `copy_form`, `create_interface`, `set_layout`, `activate`, `render`) com form, interface, XDP e dados por argumento. Substitui os nomes cravados do `emit_rtc_run.py`, que so servia para o `ZAFP_DANFE_RTC`.
- O classrun de uma classe recem-ativada pode rodar o fonte anterior. Na prova, `adt_execute_class` devolveu a saida do `read_form` tres vezes depois do save do `copy_form`, e `adt_read_source` ja mostrava o fonte novo. Cada fonte agora escreve `AFP_OP <operacao> <stamp>` na primeira linha, e o `run_adobe_class.ps1 -Stamp` repete ativacao e execucao ate o carimbo aparecer. Sem isso, a saida velha passa por sucesso.
- `adt_activate` volta `activationExecuted="false"` com o objeto ativo. A prova e a saida com o carimbo, nao o checklist.
- `IF_FP_CONTEXT~CREATE_LOOP` e `CREATE_STRUCTURE` pedem `FPNODENAME` e `FPFIELD`. `CONV STRING( )`, `lv_npar` em `i_field` e `i_field = i_name` quebram o save com `is not type-compatible with formal parameter`. Variavel `fpnodename` para nome, `fpfield` para campo.
- Trocar a interface num formulario que ja tem contexto nao basta. O contexto antigo guarda os campos da interface anterior e `cl_fp_wb_form=>check` devolve `Field TEXTLINES does not exist` para cada um. `--rebuild-context` le os parametros de importacao, limpa o contexto e recria pelo RTTI: `kind_table` vira loop com os componentes do rowtype, `kind_struct` vira estrutura, o resto vira data. No `ZAFP_GEN_TESTE` deu `DEDUP=84` e `CHK=EMPTY`.
- `get_loop_data` devolve o no tipo 13 e e nele que os campos do item entram, nao no no do loop.
- O parser manual de JSON em ABAP (`json_member`) cortava o objeto no primeiro `}` interno: `IS_DOC` chegou com 11 caracteres em vez de 867 e o PDF saiu zerado. O gerador agora separa um payload Base64 por parametro no Python e nao precisa de parser. Campo `dec` vai como string.
- Prova completa do gerador no `$TMP`: copia, `set_layout` com contexto recriado, PDF de 16725 bytes com `USINA MODELO PROVA`, `778899`, `Acucar de cana`, `1400.00`, `228.00`, `12.60`, `1.40`. `FP_TEST_00` no hash `EC51C16463EDEC8E0608FBC10DAF45C2A429715BA81652F5A400EA5FB30D3977` no comeco e no fim de cada execucao.
- `--expect-text` so acha rotulo desenhado no XDP. `USINA MODELO RTC` e dado de execucao, nao esta no XDP, e deu `EXPECT_HIT=NO` sem o layout ter problema. Use palavra do layout (`DESTINAT`, `DANFE`, `CHAVE`) para provar gravacao, e o texto do PDF para provar dado.
- O XDP lido de volta veio 0 bytes no `set_layout` do `ZAFP_GEN_TESTE` depois da ativacao e precisou do `SELECT` em `FPLAYOUTT` para o `--expect-text`. Mesmo comportamento do `get_layout_data` na lingua original.
