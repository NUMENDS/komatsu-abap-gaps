# Respostas — GAP042

Registradas em 23/11/2026, antes da Análise. Não aprovam o plano de desenvolvimento.

## Sistema

`KOMATSU_DEV_110`, cadastrado para consulta. A EF cita o mandante de testes DS4/110.

## Nomenclatura

Em 23/11/2026 os nomes seguiam a EF. Em 24/11/2026 essa decisão foi substituída: os nomes seguem o workbook.

Em 25/11/2026 a coleta e a impressão passaram para a classe `ZEWMCL_ETQ_SEP_DADOS`. A EF pede o grupo `ZEWM_ETQ_SEP` e os módulos `Z_EWM_ETQ_SEP_GET_DATA` e `Z_EWM_ETQ_SEP_PRINT`. Esse tipo de objeto foi substituído. O grupo `ZEWMG_ETQ_SEP`, se já existir no pacote, sai.

Em 25/11/2026 a interface Adobe passou a ser `ZAFIEWM_ETQ_DADOS` e o formulário `ZAFEWM_ETQ_DADOS`.

Estrutura `ZEWMS_ETQ_SEP`. Tipo de tabela `ZEWMT_ETQ_SEP`. Mensagem `ZEWMM_ETQ_SEP`. Classe `ZEWMCL_ETQ_SEP_DADOS`. Custom entity `ZEWM_C_ETQ_SEP`. Query `ZEWMCL_ETQ_SEP_QUERY`. Behavior pool `ZEWMCL_ETQ_SEP`. Abstract entity `ZEWM_I_ETQ_SEP_PRINT`. Service definition `ZEWM_UI_ETQ_SEP`. Binding `ZEWM_UI_ETQ_SEP_O4`. Formulário `ZAFEWM_ETQ_DADOS`. Interface Adobe `ZAFIEWM_ETQ_DADOS`. App `ZUI5_ETQ_SEP`. Catálogo `ZBC_ETQ_SEP`. Grupo de lançamento `ZBG_ETQ_SEP`. Objeto semântico `ZEWM_UI5_ETQ_SEP`. A role não tem máscara no workbook.

## Parâmetros

Depósito `3700`, tipo de destino `AAP` e idioma `PT` começam fixos no código. Criar um card para cadastrá-los depois na tabela de parâmetros. Os nomes das constantes ainda não foram informados.

Em 01/12/2026: o que está cadastrado no cliente 100 é código de teste e não se reutiliza. O grupo do Development Parameters é `EWM_PARAMETERS`. Ele vale nos outros ambientes. No cliente 100 esse grupo não existe.

No mesmo dia: as três constantes nascem ativas. Se o grupo, o processo ou um valor obrigatório não existir, o código não executa a seleção. Se o valor for da etiqueta ou do texto, o campo fica em branco. Não permanece literal de depósito, tipo ou idioma no código.

Nomes em uso no código: processo `PICKING_LABEL`, constantes `WAREHOUSE`, `DEST_STORAGE_TYPE` e `DESCRIPTION_LANGUAGE`. `DESTINATION_STORAGE_TYPE` foi trocado porque o nome da constante cabe em 20 caracteres.

## Dados de teste

Política `strict`. A EF pede ordens reais da Komatsu. O desenvolvimento não avança para o Dev enquanto os cenários com fonte do usuário estiverem sem dado.

## Request

`DS4K900663`, informada em 23/11/2026 no wizard. Vale para a criação dos objetos.
