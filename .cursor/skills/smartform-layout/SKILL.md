---
name: smartform-layout
description: >-
  Lê, grava, gera e renderiza Smart Forms SAP (SSFO, SMARTFORMS) e Smart
  Styles (SSST, SMARTSTYLES) por classrun, sem Form Painter e sem SE72.
  Converte um layout do Adobe Form para Smart Form na mesma geometria. Use ao
  criar, copiar ou alterar Smart Form, estilo, janela, tabela, caixa, faixa
  colorida, DANFE em Smart Forms, ou PDF de Smart Form.
---

# Layout de Smart Form

Antes de SQL ou de gravar, consulte o `knowledge_graph` com `query_falhas` (`adt_save_source`, `adt_execute_class`). O MCP não tem ferramenta para SSFO nem SSST: tudo passa por classrun. Lição nova que vale fora deste projeto vai para o grafo com `registrar_falha`, na ferramenta `adt_execute_class`, e fica pendente até o gatekeeper aprovar.

Leia [LESSONS.md](LESSONS.md) antes de montar ou gravar um formulário. Quando esta sessão ensinar algo que a próxima não deve repetir, acrescente uma entrada lá antes de encerrar.

Esta skill usa a [adobe-form-layout](../adobe-form-layout/SKILL.md): o `build_rtc_danfe.py` dela é a fonte da geometria, e o `mcp-call.mjs` e o `decode_pdf.py` dela fazem a chamada ao MCP e a montagem do PDF. As duas pastas andam juntas.

## Arquivos desta skill

Rode da raiz do projeto. Precisa de Python 3 com `pymupdf`, Node 18 ou mais novo e PowerShell.

- `scripts/emit_sf_dump.py FORMULARIO [saida.abap]`: escreve o classrun `ZCL_SF_XML_DUMP`, que lê o XML ativo com `FB_CONVERT_FORM_TO_XML` e imprime zip em Base64 nas linhas `X n/total`. Só lê.
- `scripts/decode_sf_xml.py saida.txt molde.xml`: monta o XML a partir dessas linhas.
- `scripts/build_sf_danfe.py [molde.xml]`: gera o `ZSF_DANFE_RTC` com a geometria do `ZAFP_DANFE_RTC`. Molde padrão `logs/sf/SF_EXAMPLE_01.xml`. Grava `forms/ZSF_DANFE_RTC.xml` e o classrun `ZCL_SF_DANFE_RUN` na pasta temporária. O classrun grava o estilo `ZSF_DANFE_ST`, grava e gera o formulário, chama com dado de exemplo e imprime o PDF nas linhas `PDF n/total`.
- `scripts/sf_cycle.ps1 -Src arquivo.abap -Obj CLASSE [-System NUMEN_S4H_100_BA] [-Out logs\sf\out.txt]`: grava a classe, ativa, faz `adt_switch_system` e executa. A saída vai para o arquivo, sem eco do Base64.
- `examples/ZSF_DANFE_RTC.xml`: o XML que o gerador produziu e que imprimiu. Serve para ler a estrutura sem ir ao sistema.

A classe já precisa existir antes do `sf_cycle.ps1` (`adt_create_object` `CLAS` em `$TMP`, nome até 30 caracteres). Ciclo completo do exemplo:

```
python .cursor/skills/smartform-layout/scripts/emit_sf_dump.py SF_EXAMPLE_01
powershell -File .cursor/skills/smartform-layout/scripts/sf_cycle.ps1 -Src $env:TEMP\zcl_sf_xml_dump.abap -Obj ZCL_SF_XML_DUMP -Out logs\sf\dump.txt
python .cursor/skills/smartform-layout/scripts/decode_sf_xml.py logs/sf/dump.txt logs/sf/SF_EXAMPLE_01.xml
python .cursor/skills/smartform-layout/scripts/build_sf_danfe.py
powershell -File .cursor/skills/smartform-layout/scripts/sf_cycle.ps1 -Src $env:TEMP\zcl_sf_danfe_run.abap -Obj ZCL_SF_DANFE_RUN
python .cursor/skills/adobe-form-layout/scripts/decode_pdf.py logs/sf/out.txt renders/ZSF_DANFE_RTC.pdf
```

## Onde gravar

Laboratório `NUMEN_S4H_100_BA`, pacote `$TMP`, sem request. Não altere `SF_EXAMPLE_01`, `SF_STYLE_01` nem Smart Form ou estilo que já exista: leia, copie para nome `Z*` livre e grave a cópia. Pesquise o nome antes de criar. O `COMMIT WORK` fica no classrun.

## Sequência que já funcionou

1. Ler: `FB_CONVERT_FORM_TO_XML` (`i_formname` do tipo `string`) devolve o XML ativo em xstring.
2. Estilo: `SSF_READ_STYLE` do molde, troca de nome, cabeçalho e parágrafos, `TR_TADIR_INTERFACE` `R3TR SSST` em `$TMP`, `SSF_SAVE_STYLE` com `i_lock_style = 'X'`, `SSF_ACTIVATE_STYLE` com `redirect_error_msg = 'X'`, `COMMIT WORK`.
3. Formulário: `TR_TADIR_INTERFACE` `R3TR SSFO` em `$TMP`. `CL_SSF_FB_SMART_FORM`: `xml_upload`, `check`, `enqueue` com `mode = 'MODIFY'` e `suppress_corr_check = 'X'`, `store` com `im_active = 'X'`, `dequeue`, `COMMIT WORK`.
4. `FB_GENERATE_FORM`, depois `SSF_FUNCTION_MODULE_NAME`. Chamada dinâmica do módulo com `PARAMETER-TABLE`.
5. Render: `control_parameters` com `no_dialog`, `getotf`, `device = 'PRINTER'`, `output_options-tddest = 'LP01'`. O OTF vem em `job_output_info-otfdata`. `CONVERT_OTF` com `format = 'PDF'`.
6. Leia de volta: monte o PDF, gere o PNG, procure o texto novo na página. `CHECK_OK` e `GEN_OK` sem a palavra na página não provam a gravação.

## Como montar a página

O Smart Form posiciona por janela, não por fluxo. Para repetir um layout do Adobe, cada retângulo, rótulo e campo vira uma janela secundária com `WLEFT`, `WTOP`, `WWIDTH` e `WHEIGHT` em `MM`. A grade que repete (itens) fica numa tabela da janela `MAIN`; o rodapé fixo da grade vai no `TABLE_FOOTER`.

- Caixa: janela com `BORDER` e as quatro linhas. Fundo: `WSHADING` `100` e `SHADINGCOL` RGB. Célula de tabela: `INTENSITY` `100` e `FILLCOLOR` com `USED = X`.
- Janela sem saída é pulada, moldura e fundo junto. A caixa precisa de um texto: espaço não separável num parágrafo de 1 pt com a cor do fundo.
- Fonte e tamanho vêm do estilo. Crie um estilo próprio com um parágrafo por combinação de fonte, tamanho, negrito, alinhamento, cor e tab. `HELVE` e `COURIER` são escaláveis na PDF1.
- Campo no texto: `&IS_DOC-CAMPO&`; valor com `(C)` para tirar os espaços. Tab é `,,`. Formato de caractere: `<LB>texto</>`. `TDLINE` tem até 132 caracteres.
- Nó clonado: tire todo `T_CAPTION` e dê `ID` único a janela e nó novos. Sem isso, `store` falha com `DB INSERT failed` na `STXFOBJT`.
- Texto sem `NOLANGUAGE` e com `T_TEXT` no idioma de logon. `TKEY` de módulo de texto ignora a linha inline.
- Todo campo usado num texto precisa estar na interface ou nos dados globais. Sem isso, `FB_GENERATE_FORM` volta SMARTFORMS 210 e o `check` passa.

## Exemplo bom

`ZSF_DANFE_RTC` no `NUMEN_S4H_100_BA`, `$TMP`, estilo `ZSF_DANFE_ST`, módulo `/1BCDWB/SF00000067`. Interface `IS_DOC` (`ZAFP_S_RTC_DOC`), `IS_TOT` (`ZAFP_S_RTC_TOT`) e `IT_ITEM` (`ZAFP_TT_RTC_ITM`), as mesmas do `ZAFP_DANFE_RTC`. O PDF fica em `renders/ZSF_DANFE_RTC.pdf`, fora do git. Para experimentar, copie para outro nome.

A troca de texto por parâmetro, sem gerador, está no `ZCL_SF_MCP_PROBE` (método `execute`: formulário, idioma, destino, trocas e imports em `abap_func_parmbind_tab`).

## Conferência

O PDF de Smart Form sai no próprio SAP, sem ADS. Gere o PNG e olhe a página. Conte desenhos (`page.get_drawings()`) para saber se as molduras saíram, e confira a cor dos `#` que o espaço não separável deixa no texto do PDF.
