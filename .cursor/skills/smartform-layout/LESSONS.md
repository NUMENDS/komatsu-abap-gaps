# Lições deste ambiente

Sistema `NUMEN_S4H_100_BA`, SAP_BASIS 758, mandante 100. Cada item foi visto numa execução, não só na documentação. Até 2026-12-08 esta seção ficava no `LESSONS.md` da skill `adobe-form-layout`.

## 2026-12-07 — Smart Forms (SSFO) sem Form Painter

- Leitura: `FB_CONVERT_FORM_TO_XML` com `i_formname` do tipo `string` devolve o XML ativo (cerca de 697 KB para a copia do `SF_EXAMPLE_01`).
- Gravacao sem popup: `TR_TADIR_INTERFACE` em `$TMP` antes, depois `CL_SSF_FB_SMART_FORM`: `xml_upload`, `enqueue` com `mode = 'MODIFY'` e `suppress_corr_check = 'X'`, `store` com `im_active = 'X'`, `dequeue`, `COMMIT WORK`. Sem o TADIR, `RS_CORR_INSERT` abre a tela `SAPLSTRD` e o classrun cai.
- O texto de um no aparece varias vezes no XML: no proprio no e em `T_TEXT`, um item por `SPRAS` (idioma sem traducao repete o texto ingles). `REPLACE` de uma ocorrencia trocou um item que nao imprime; o PDF em ingles continuou com o texto antigo. Usar `REPLACE ALL OCCURRENCES` ou mirar o item `SPRAS` do idioma impresso. Prova: `dear=4` trocados, PDF com `PROVA EDITADA PELO AGENTE`.
- Depois do `store`, `SSF_FUNCTION_MODULE_NAME` regenerou o `/1BCDWB/SF00000059` sozinho; nao precisou `FB_GENERATE_FORM`.
- Render: `control_parameters` com `no_dialog`, `getotf`, `device = 'PRINTER'`; `output_options-tddest = 'LP01'`. Com `tdprinter = 'PDF1'` o modulo voltou `SEND_ERROR` (3). O OTF vem em `job_output_info-otfdata`; nao existe `TABLES otf`. `CONVERT_OTF` com `format = 'PDF'` deu 13570 bytes, 1 pagina (`renders/ZSF_MCP_UPLOAD.pdf`).
- Segunda execucao: `NO_CHANGE`, nada gravado, PDF com o mesmo texto (o SHA muda a cada render). A troca so grava quando o XML muda.
- `execute` recebe o formulario, o idioma, o destino, as trocas (`old_text` / `new_text`) e os imports do formulario em `abap_func_parmbind_tab`. O metodo nao conhece `CUSTOMER` nem o texto. Prova no PDF: `CLIENTE PARAMETRO`, `TEXTO VINDO DO PARAMETRO`, `SEGUNDA LINHA DO PARAMETRO`. `adt_check_syntax` voltou sem mensagem.
- `FB_GENERATE_FORM` devolve SMARTFORMS 210 sem detalhe. A causa aqui foi campo usado no texto (`IS_TOT`) ausente da interface. `check` passou mesmo assim. O include `LSTXBU07` so faz `message e210` quando `load` volta `no_source` ou quando `perform generate` devolve diferente de zero.
- Texto de janela com `NOLANGUAGE` e sem `T_TEXT` nao imprime. `TKEY` de modulo de texto (endereco `SF_ADRS_SENDER`) ignora a linha inline. Tirar `NOLANGUAGE`, gravar `T_TEXT` no idioma de logon e remover o `TKEY`.

## 2026-12-08 — DANFE com a geometria do Adobe

- Primeira versao (tres janelas do exemplo de voo e estilo `SF_STYLE_01`) saiu muito inferior ao Adobe. Nao era limite do Smart Forms. O `build_sf_danfe.py` importa o `build_rtc_danfe.py`, troca `rect`/`label`/`field`/`alias` por marcadores, roda o mesmo `build()` e faz de cada retangulo, rotulo e campo uma janela na mesma posicao em mm (192 janelas). Itens viram a tabela do MAIN com as 8 colunas; `INFORMACOES COMPLEMENTARES` vira o rodape da tabela.
- Estilo sem SE72: `SSF_READ_STYLE` do `SF_STYLE_01` como molde, `TR_TADIR_INTERFACE` com `SSST` em `$TMP`, `SSF_SAVE_STYLE` (cabecalho `SSFCATS`, paragrafos `SSFPARAS`, formatos `SSFSTRINGS`, tabs `STXSTAB`), `SSF_ACTIVATE_STYLE` com `redirect_error_msg = 'X'`, `COMMIT WORK`. `tdheight` em decimos de ponto (`060` = 6 pt), `tdpjustify` `LEFT`/`CENTER`/`RIGHT`, tab `tdtjustify` `RIGHT`. Na PDF1, `HELVE` e `COURIER` sao escalaveis (`TFO03` tamanho `000`).
- Janela secundaria sem saida nao imprime moldura nem fundo. Linha vazia ou so tab (`,,`) conta como vazia. Um espaco nao separavel (U+00A0) imprime a moldura. No PDF ele sai como `#` de 1 pt; com a cor do paragrafo igual ao fundo da caixa (branco ou o amarelo `255,243,180`) nao aparece. Prova: 350 desenhos, 56 `#` todos em `0xffffff` ou `0xfff3b4`.
- `store(): DB INSERT failed` vinha de `insert stxfobjt`: os `T_CAPTION` dos nos clonados repetiam chave por idioma. Tirar todo `T_CAPTION` do XML. O `cx_ssf_fb` traz a tabela em `table_dref`; listar as chaves repetidas mostrou a causa.
- Fundo colorido de janela: `WSHADING` `100` mais `SHADINGCOL` (RGB). Celula de tabela: `INTENSITY` `100` e `FILLCOLOR` com `USED = X`. Janela e no RC novos levam atributo `ID` unico, como no molde.
- O molde pode ser o `SF_EXAMPLE_01` lido direto (`emit_sf_dump.py`, zip e Base64, 698489 bytes em 420 partes). A diferenca para a copia `ZSF_MCP_UPLOAD` e so o cabecalho: `CAPTION`, `MASTERLANG` `D`, `DEVCLASS` `SMART` e autor SAP. O gerador tira esses campos e poe `$TMP`; `store` gravou, gerou o `/1BCDWB/SF00000067` e o PDF saiu com todos os textos.
- PDF final: `renders/ZSF_DANFE_RTC.pdf`, 1 pagina, 43696 bytes. Mostra `USINA MODELO RTC`, NF `559901`, `228,00`, `12,60`, `1,40`, `cClassTrib` e as faixas amarelas. Diferencas para o Adobe: Arial vira Helvetica, valor sai no formato do usuario (`1.400,00`), e o rodape da tabela desce com os itens.
