# Plano de execução: parâmetros em três níveis

Status: respostas registradas em 27/11/2026. O plano não está aprovado. Nenhum objeto SAP foi alterado.

As respostas estão em `perguntas.md`. Elas não aprovam este plano. O texto abaixo descreve o que foi lido no `KOMATSU_DEV_100` e o que as respostas mudaram.

## 1. O que existe hoje

Leitura em 27/11/2026 no cliente 100, pacote `ZPKG_CONSTANTES`.

O app é o binding `ZUI_PARAMETROS_O2`, OData V2, publicado, idioma mestre PT. A service definition `ZXX_SRV_APP_PARAMETROS` expõe `ZXX_C_GROUP_C`, `ZXX_I_CONSTANT`, `ZXX_C_CONS_INT`, `ZXX_C_UNIC` e `ZXX_C_CONS_COMP`.

A composição atual tem dois níveis de navegação:

```
Grupo (ZXX_R_GROUP_C / ZXX_T_GROUP_C)
  -> Constante (ZXX_I_CONSTANT / ZXX_T_CONSTANT)
       -> Intervalo (ZXX_C_CONS_INT / ZXX_T_CONS_INT)
       -> Valor único (ZXX_C_UNIC / ZXX_T_CONS_UNIC)
       -> Valor composto (ZXX_C_CONS_COMP / ZXX_T_CONS_COMP)
```

O behavior `ZXX_R_GROUP_C` é managed, `strict ( 2 )`, sem `with draft`. A projeção `ZXX_C_GROUP_C` também não tem draft. O handler é `ZBP_XX_R_GROUP_C`.

A classe `ZCL_XX_CONSTANTES` não tem construtor. Os métodos públicos são estáticos e recebem só o nome da constante:

| Método | Lê | Devolve |
|---|---|---|
| `get_unicos` | `ZXX_C_UNIC` | range |
| `get_intervalos` | `ZXX_C_CONS_INT` | range |
| `get_compostos` | `ZXX_C_CONS_COMP` | tabela |

O método privado `monta_range` separa `low` e `high` por vírgula. Sign vazio vira `I`. Option vazia vira `EQ`.

Chaves lidas nas tabelas:

| Tabela | Chave além do mandante | Tamanho do nome |
|---|---|---|
| `ZXX_T_GROUP_C` | `group_name` char 20 | — |
| `ZXX_T_CONSTANT` | `group_name` + `name` | `name` char 20 |
| `ZXX_T_CONS_INT` | `group_name` + `name` + `numb` | `name` char 40 |
| `ZXX_T_CONS_UNIC` | `group_name` + `name` + `numb` | `name` char 40 |
| `ZXX_T_CONS_COMP` | não relida nesta passagem; o behavior mapeia `group_name`, `name`, `numb` | — |

`active` fica em `ZXX_T_CONSTANT` (`abap_boolean`). As duas constantes do cliente 100 estão com `X`.

Dados no cliente 100:

| Tabela | Linhas |
|---|---|
| `ZXX_T_GROUP_C` | 4: Constantes EWM, Constantes MM, Contas a Pagar, teste |
| `ZXX_T_CONSTANT` | 2, as duas no grupo Constantes MM: `GAP022_EMPRESA` e `DEP_ANDT_EMPRESA`, as duas ativas |
| `ZXX_T_CONS_UNIC` | 0 |
| `ZXX_T_CONS_INT` | 0 |
| `ZXX_T_CONS_COMP` | 0 |

A lista de onde a classe é usada não voltou do ADT. Os métodos estáticos atuais permanecem até essa lista ser refeita e até a resposta da pergunta 7.

O catálogo técnico do app no 100 é `ZXX_TC_PARAM_DEV`. A role `ZXX_BR_PARAMETROS` no 100 aponta para esse catálogo. Isso fica fora desta melhoria.

## 2. O que muda

O grupo de hoje passa a ser o módulo. O processo entra entre o módulo e a constante.

```
Módulo (grupo que já existe)
  -> Processo (novo)
       -> Constante
            -> Intervalo
            -> Valor composto
```

Valor único sai da tela. `get_single` lê o `low` do primeiro registro do intervalo. A tabela `ZXX_T_CONS_UNIC` não é apagada neste plano: no cliente 100 ela está vazia, e o índice `CROSS` não mostrou chamador de `get_unicos`.

## 3. Passos de execução

Todos os saves vão para a request `DS4K900495`, task `DS4K900735`. Antes do primeiro save no ADT, a task precisa estar selecionada na sessão.

Os objetos novos ficam no pacote `ZPKG_CONSTANTES` e no prefixo `ZXX_` que o pacote já usa. O behavior do processo é o que já existe: `ZXX_R_GROUP_C` e a projeção `ZXX_C_GROUP_C`. Não nasce outro behavior. O campo do processo tem 40 caracteres. O `name` da constante permanece com 20, e o das tabelas filhas permanece com 40.

### 3.1 Processo entre módulo e constante

1. A tabela do processo já existe e está ativa: `ZXX_T_PROCESS`, no pacote `ZPKG_CONSTANTES`, task `DS4K900735`. Chave `group_name` (20) + `process_name` (40), descrição `process_description` (50) e os mesmos campos de auditoria do grupo. O behavior dessa entidade entra em `ZXX_R_GROUP_C` e em `ZXX_C_GROUP_C`.
2. A chave `process_name` (40) já entrou em `ZXX_T_CONSTANT`, `ZXX_T_CONS_INT`, `ZXX_T_CONS_UNIC` e `ZXX_T_CONS_COMP`. As quatro tabelas estão ativas.
3. Feito. A raiz `ZXX_R_GROUP_C` compõe `ZXX_I_PROCESS` (`_process`). O processo compõe `ZXX_I_CONSTANT` (`_constant`). A constante continua compondo intervalo e valor composto. A associação `header` da constante aponta para o grupo e serve ao bloqueio do behavior.
4. Feito. O facet Valor Único e a composição `_unic` saíram de `ZXX_I_CONSTANT`. `ZXX_C_UNIC` permanece, sem `association to parent`, porque `get_unicos` lê essa view. O serviço `ZXX_SRV_APP_PARAMETROS` expõe `ZXX_I_PROCESS` e não expõe mais `ZXX_C_UNIC`. A facet do grupo aponta para `_process`, com o rótulo Lista de Processos.
5. Feito junto com a cadeia: a constante não ativava enquanto o behavior ainda a ligava direto ao grupo. `ZXX_R_GROUP_C` e `ZXX_C_GROUP_C` têm a entidade do processo, com create/update/delete no padrão que já existia e sem draft. `ProcessName` entrou no mapping. O handler perdeu só a classe local de `ZXX_C_UNIC`. `validateNoSpaces`, o `setFieldsDefault` do intervalo e a autorização vazia do grupo permanecem.
6. Feito. O binding `ZUI_PARAMETROS_O2` foi republicado e o metadata respondeu. O entity set do processo é `ZXX_I_PROCESS`. A navigation property do grupo para o processo é `to_process`. A do processo para a constante é `to_constant`. `ZXX_C_UNIC` não aparece mais no serviço.
7. Feito no projeto do app. O `manifest.json` tem a object page do processo entre o módulo e a constante: navigation property `to_process`, entity set `ZXX_I_PROCESS`. A constante segue em `to_constant`. O `Component.js` não mudou. O preview local abriu módulo, processo e constante. O BSP `ZUI5_PARAM_DEV` no sistema ainda não recebeu esse manifest: o deploy não rodou.

O app `ZUI5_PARAM_DEV` é Fiori Elements V2. Os arquivos são `manifest.json`, `Component.js`, `annotations/annotation.xml` e `i18n/i18n.properties`, sem view própria. Facet, coluna e rótulo seguem a annotation. A navegação entre páginas está no `manifest.json`, então o processo novo precisa de uma object page ali. Tirar Valor Único continua sendo só annotation, na CDS da constante.

Passo manual, depois da mudança de chave: preencher processo e valores a partir de `01_analise/dados-cliente-100.md`. No cliente 100 as duas constantes (`GAP022_EMPRESA` e `DEP_ANDT_EMPRESA`) não têm linha em intervalo, valor único nem valor composto. A coluna processo do arquivo está em branco para preenchimento manual.

### 3.2 Valor único sai da visão

1. Remover o facet e a tabela Valor Único da object page da constante.
2. Manter Intervalo e Valor Composto.
3. `get_single` lê só o `low` do primeiro registro da constante.
4. `get_unicos` permanece no fonte. O índice `CROSS` não mostrou chamador, e ninguém pediu para apagá-lo.

### 3.3 Três métodos na classe

A classe hoje é só estática. Os três métodos novos são de instância. O construtor guarda módulo e processo. O nome da constante entra no método.

| Método | Função |
|---|---|
| `get_single` | recebe o nome da constante e devolve o `low` do primeiro registro |
| `get_range` | recebe o nome da constante e devolve o range ligado a ela; com o flag ligado, cada valor de `low` separado por `;` vira uma linha |
| `is_active` | recebe o nome da constante e devolve se ela está ativa (`active` de `ZXX_T_CONSTANT`) |

`monta_range` hoje separa por vírgula para os métodos estáticos. `get_range` usa `;` quando o flag está ligado. A vírgula dos métodos estáticos não foi trocada.

### 3.4 Draft

A gravação continua direta na tabela ativa. O behavior não ganha `with draft`.

### 3.5 Construtor

A instância nasce com módulo e processo e serve para buscar as constantes dessa combinação. A constante não entra no construtor. Se módulo + processo não existem, o objeto não é instanciado. Com o objeto instanciado, `get_range` recebe o nome da constante e lê o valor ligado a ela. `get_single` e `is_active` recebem o mesmo nome.

### 3.6 Tradução

Os rótulos visíveis estão em português dentro das anotações `@UI` e `@EndUserText` das CDS. O binding tem idioma mestre PT. O idioma adicional é EN.

Passo manual, depois dos textos novos estarem estáveis:

1. Traduzir no ADT, ou na SE63, os textos das CDS, da metadata extension, do binding e da classe de mensagem `ZXX_CLM_CONSTANTES`.
2. Traduzir `i18n/i18n.properties` do app `ZUI5_PARAM_DEV` se esse arquivo tiver texto próprio. O app tem esse arquivo.
3. Entrar no Launchpad em PT e em EN e conferir lista de módulos, object page do processo e object page da constante.

## 4. Fora deste plano

- Apagar `ZXX_T_CONS_UNIC` ou o método `get_unicos`.
- Trocar o catálogo ou a role.
- Igualar o tamanho do campo `name` entre constante e filhas.
- Levar a mesma carga de dados para o cliente 110. A role do 110 aponta para o catálogo `ZXX_TC_CONSTANTES`, que não existe no repositório.

## 5. Ordem depois da aprovação

A aprovação ainda não aconteceu.

1. Task `DS4K900735` selecionada.
2. Processo dentro de `ZXX_R_GROUP_C` e `ZXX_C_GROUP_C`, campo de 40 caracteres, e ajuste de chave.
3. Tela sem valor único.
4. Construtor, `get_single`, `get_range` e `is_active`, mais teste ABAP Unit da classe.
5. Tradução manual para EN.
6. Ajustar o `manifest.json` de `ZUI5_PARAM_DEV` com a página do processo, publicar o binding e percorrer as três telas no Launchpad.
7. Carga manual a partir de `01_analise/dados-cliente-100.md`.
