# Perguntas bloqueantes — GAP020

A EF `00_spec/EF_GAP-020_v1.docx` (versão 2.1, 2026-12-02) descreve desenvolvimento novo. O plano não fecha enquanto estas respostas não existirem. Nenhuma pergunta abaixo é respondida pela EF.

## Q1 — Sistema de desenvolvimento

Seção 1, campo Sistema-Alvo:

> NUMEN_S4H_100_BA / mandante 100 — SAP S/4HANA 2023 (S4CORE 108, EXTRELEASE 0001)

Esse sistema não está entre os sistemas cadastrados para consulta. Os sistemas Komatsu cadastrados são `KOMATSU_DS4_100`, `KOMATSU_DS4_110`, `KOMATSU_DS4_120` e `KOMATSU_DS4_130`.

Decisão: em qual sistema e mandante o GAP020 será desenvolvido.

## Q2 — Onde cadastrar tipo de pedido, diretório, horizonte, condição e código Forec

Seção 4.2:

> ZMMT_GAP020_EMP — Código Forec da Komatsu por Empresa (manutenção SM30 pelo Consultor MM).
> ZMMT_GAP020_TPO — Tipos de Pedido elegíveis (conteúdo inicial: NB).
> ZMMT_GAP020_AMB — Parâmetros gerais (1 registro): diretório AL11, horizonte semanas (inicial: 24) e condição preço (inicial: PB00).

A EF pede três tabelas com SM30. No padrão Komatsu, valor de negócio configurável é lido só por `ZCL_XX_CONSTANTES`. A EF não traz nome de constante.

Decisão: manter as três tabelas da EF, ou usar o aplicativo Development Parameters. Se for o aplicativo, informar o nome exato de cada constante. O grupo proposto para confirmação é `MM_PARAMETERS`. O processo proposto para aprovação é `SUPPLIER_FORECAST`. Esses dois nomes ainda não estão confirmados. Nome de constante não foi proposto.

## Q3 — Revisão, Rese e Recof no material

Seção 4.2:

> ZZ_MARC_GAP020 — Append Structure (MARC). Campos na visão de centro do material. ZZREVISAO (CHAR 4), ZZRESE (CHAR 1), ZZRECOF (CHAR 1).

A EF pede append em tabela standard. Em desenvolvimento novo, campo novo de objeto standard entra por custom field.

Decisão: criar o append como a EF escreve, ou criar os três campos como custom fields.

## Q4 — Nomes dos objetos

Seção 1 e seção 4.2:

> Transação: ZMM020 | Programa: ZMMR_GAP020
> Classe de mensagem ZMM_GAP020

Objeto novo segue a máscara do workbook (`ZMMR_{DESC}`, transação `ZMM{DESC}`, mensagem `ZMMM_{DESC}`). A EF publica outros nomes, inclusive a transação que o comprador vai usar.

Decisão: gravar os nomes da EF ou seguir o workbook. Se for o workbook, informar o texto de `{DESC}` de cada objeto.

## Q5 — Formato do arquivo .xls

Seção 6, DC-01:

> o programa deve gerar o arquivo no formato SpreadsheetML (XML 2003) ou HTML Table estruturado com extensão .xls (padrão idêntico ao arquivo modelo 1204 (1).xls).

A mesma EF, evidência EV-15, diz que o modelo inspecionado é HTML Excel. DC-01 deixa as duas técnicas.

Decisão: HTML Table, no padrão do modelo, ou SpreadsheetML XML 2003.

## Q6 — Request de transporte

A EF não informa a request. Sem ela o desenvolvimento não grava objeto.

Decisão: qual é a request.

## Q7 — Massa dos cenários CT-01 a CT-21

Seção 8 cita documentos do ambiente da seção 1, por exemplo o pedido 4500000030, o fornecedor 17300001 e o centro 1710. A política registrada no GAP está estrita: o desenvolvimento não avança sem essa massa.

Decisão: esses documentos existem no sistema escolhido em Q1, ou o funcional vai informar a massa equivalente.

## Pendência SE63 — ZMME_AMBIENTE

O inglês está gravado (DD04T, idioma E): descrição Forecast environment, rótulos Env. code, Environment, Forecast environment. O português (idioma P) ficou só com a descrição em inglês e os rótulos vazios. A gravação pelo ADT não atualizou o idioma P. Traduzir na SE63: descrição Ambiente do forecast; curto Ambiente; médio Ambiente forecast; longo e cabeçalho Ambiente do forecast.
