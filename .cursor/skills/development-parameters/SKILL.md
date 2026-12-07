
---
name: development-parameters
description: >
  Identifica necessidades de parametrização em desenvolvimentos SAP,
  determina a hierarquia de grupos, processos, constantes e parâmetros
  do aplicativo Development Parameters, verifica possibilidades de
  reutilização e orienta a implementação ABAP utilizando exclusivamente
  a classe ZCL_XX_CONSTANTES.
---

# Development Parameters

## 1. Objetivo

Esta skill é responsável por identificar, determinar, padronizar
e documentar a utilização de parâmetros e constantes configuráveis
nos desenvolvimentos SAP da Komatsu.

Toda parametrização deve utilizar a solução corporativa
Development Parameters.

Informações da solução:

- Aplicativo Fiori: Development Parameters
- Aplicação UI5: ZUI5_PARAM_DEV
- Service Binding: ZUI_PARAMETROS_O2
- Classe ABAP: ZCL_XX_CONSTANTES
- Pacote: ZPKG_CONSTANTES

A classe ZCL_XX_CONSTANTES é a única classe autorizada
para leitura dos parâmetros desta solução.

É proibido:

- Criar outra classe para substituir esta solução.
- Copiar ou renomear a classe existente.
- Criar tabelas de parametrização paralelas para necessidades
  atendidas pela solução.
- Utilizar TVARVC como alternativa para essas necessidades.
- Acessar diretamente as tabelas ou views de parametrização
  no código de negócio.
- Realizar INSERT, UPDATE, MODIFY ou DELETE no cadastro
  de parâmetros pelo código ABAP.
- Inventar nomes definitivos ou valores de parametrização.

O cadastro e a manutenção dos parâmetros devem ocorrer
exclusivamente pelo aplicativo Development Parameters.

---

## 2. Quando executar esta skill

Executar durante:

- Análise de especificações funcionais.
- Elaboração do plano de desenvolvimento.
- Elaboração de especificações técnicas.
- Implementação de objetos ABAP.
- Revisão de código.
- Alterações em desenvolvimentos existentes.
- Identificação de valores hardcoded no código.

Sempre executar antes da implementação de uma regra de negócio
que dependa de valores potencialmente configuráveis.

Caso seja identificada uma necessidade de parametrização
durante a implementação, executar novamente esta skill.

---

## 3. Identificação da necessidade de parametrização

Analisar a especificação funcional, especificação técnica,
plano de desenvolvimento e código existente.

Identificar valores que representam regras de negócio
ou configurações passíveis de alteração sem transporte ABAP.

Exemplos:

- Empresas.
- Centros.
- Depósitos.
- Organizações de compras.
- Organizações de vendas.
- Tipos de documentos.
- Tipos de movimentos.
- Grupos de mercadorias.
- Valores mínimos e máximos.
- Limites de processamento.
- Quantidades configuráveis.
- Prazos de execução.
- Ativação e desativação de funcionalidades.
- Filtros de seleção.
- Combinações entre dois parâmetros.
- Determinações de valores dependentes de outro valor.
- Exceções de regras de negócio.

Não transformar automaticamente todo valor literal
em um parâmetro configurável.

Valores técnicos invariáveis, constantes matemáticas,
constantes standard e valores estruturais da linguagem
podem permanecer no código quando devidamente justificados.

Se não houver necessidade de parametrização, registrar:

"Não foram identificadas necessidades de parametrização
através do Development Parameters."

Encerrar a execução da skill neste caso.

---

## 4. Hierarquia de parametrização

O aplicativo possui quatro níveis:

1. Grupo.
2. Processo.
3. Constante.
4. Valores da constante.

A estrutura hierárquica é:

Grupo
  Processo
    Constante
      Intervalos ou valores compostos

A identificação única de uma constante é composta por:

- Group Name
- Process Name
- Constant Name

O Parameter Name identifica um item dentro das linhas
da constante e não substitui o Constant Name.

### 4.1. Grupo

Campos:

- Group Name
- Group Description

O grupo representa o contexto funcional de alto nível,
geralmente associado a um módulo SAP ou domínio de negócio.

Exemplos ilustrativos:

| Group Name | Group Description |
|------------|-------------------|
| MM_PARAMETERS | Gestão de Materiais |
| SD_PARAMETERS | Vendas e Distribuição |
| FI_PARAMETERS | Contabilidade Financeira |
| PP_PARAMETERS | Planejamento da Produção |
| EWM_PARAMETERS | Gestão de Armazéns |

Antes de propor um grupo:

1. Identificar o contexto funcional do desenvolvimento.
2. Consultar os grupos existentes, quando possível.
3. Priorizar a reutilização de um grupo compatível.
4. Não criar grupos específicos para cada GAP.
5. Não determinar o grupo exclusivamente pelo pacote
   técnico do desenvolvimento.

Se não for possível determinar o módulo ou domínio,
solicitar confirmação ao usuário.

### 4.2. Processo

Campos:

- Process Name
- Process Description

O processo representa uma funcionalidade ou processo
de negócio pertencente ao grupo.

O Group Name é obrigatoriamente o pai do processo.

Exemplos ilustrativos:

| Group | Process Name | Process Description |
|-------|--------------|---------------------|
| MM | PURCHASE_ORDER | Pedido de Compra |
| MM | GOODS_RECEIPT | Recebimento de Mercadorias |
| SD | SALES_ORDER | Pedido de Venda |
| FI | INVOICE_POSTING | Lançamento de Faturas |

O processo deve:

- Representar uma responsabilidade funcional.
- Possuir significado para outros desenvolvedores.
- Permitir reutilização por desenvolvimentos relacionados.
- Evitar dependência de um programa ou classe específica.
- Evitar utilização do número do GAP como nome,
  salvo quando existir uma convenção corporativa aprovada.

### 4.3. Constante

Campos:

- Constant Name
- Active
- Constant Description

A constante representa uma configuração específica
dentro de um processo.

Exemplos ilustrativos:

| Constant Name | Constant Description |
|---------------|----------------------|
| ALLOWED_PLANTS | Centros permitidos |
| ALLOWED_DOC_TYPES | Tipos de documentos permitidos |
| MIN_ORDER_VALUE | Valor mínimo do pedido |
| BLOCKED_COMPANIES | Empresas bloqueadas |
| ENABLE_VALIDATION | Ativação da validação |
| PLANT_STORAGE_MAP | Determinação de centro e depósito |

A constante deve possuir uma responsabilidade clara.

Não agrupar configurações funcionalmente independentes
em uma mesma constante apenas para reduzir cadastros.

O campo Active deve ser definido conforme a necessidade
funcional e validado com o responsável pela configuração.

Não assumir automaticamente que uma nova constante
deve estar ativa em todos os ambientes.

O Constant Name deve ser extraído exclusivamente
da documentação funcional aprovada.

O agente não possui autonomia para propor, traduzir
ou inventar nomes de constantes.

Os exemplos desta skill são exclusivamente ilustrativos
e não devem ser utilizados como fonte para determinação
de nomes de constantes em desenvolvimentos reais.

Na ausência do nome, solicitar ao usuário sua definição.


### 4.4. Parameter Name

O Parameter Name representa a identificação do item
dentro de uma constante.

Corresponde ao campo ItemName nas estruturas técnicas.

Pode ser utilizado para:

- Identificar semanticamente uma linha.
- Agrupar linhas relacionadas.
- Permitir filtragem através de i_item_name.
- Diferenciar conjuntos de valores de uma mesma constante.

Quando múltiplas linhas representam o mesmo conjunto lógico,
podem compartilhar o mesmo Parameter Name, desde que
isso seja compatível com o cadastro existente.

Exemplos ilustrativos:

- BUKRS
- WERKS
- BSART
- VALID_PLANTS
- DOMESTIC
- INTERNATIONAL

Não criar nomes genéricos como PARAM1, VALUE1 ou TEST
quando houver um significado funcional identificável.

---

## 5. Regras obrigatórias de nomenclatura

Todos os identificadores técnicos devem obedecer
às seguintes regras:

- Utilizar exclusivamente letras maiúsculas.
- Não utilizar espaços.
- Separar palavras por underscore (_).
- Não utilizar acentos ou caracteres especiais.
- Respeitar o comprimento máximo de cada campo.
- Não truncar identificadores automaticamente.

### 5.1. Group Name

Formato obrigatório:

{MODULO}_PARAMETERS

Comprimento máximo: 20 caracteres, incluindo o sufixo.

O módulo deve ser determinado a partir do contexto
funcional do desenvolvimento.

Exemplos válidos:

| Group Name | Group Description |
|------------|-------------------|
| MM_PARAMETERS | Gestão de Materiais |
| SD_PARAMETERS | Vendas e Distribuição |
| FI_PARAMETERS | Contabilidade Financeira |
| PP_PARAMETERS | Planejamento da Produção |
| EWM_PARAMETERS | Gestão de Armazéns |

Regras:

- O sufixo _PARAMETERS é obrigatório.
- Não criar grupos específicos para cada GAP.
- Não utilizar nomes de programas, classes ou pacotes.
- Priorizar a reutilização do grupo existente.
- Não assumir o módulo quando houver ambiguidade.
- Solicitar confirmação ao usuário caso o módulo
  não possa ser determinado com segurança.

### 5.2. Process Name

Formato obrigatório:

Nome do processo de negócio em inglês, em caixa alta,
com palavras separadas por underscore (_).

Comprimento máximo: 40 caracteres.

Exemplos válidos:

| Process Name | Process Description |
|--------------|---------------------|
| SUBSEQUENT_DEBIT | Débito Posterior |
| PURCHASE_ORDER | Pedido de Compra |
| GOODS_RECEIPT | Recebimento de Mercadorias |
| INVOICE_VERIFICATION | Verificação de Faturas |
| STOCK_TRANSFER | Transferência de Estoque |

Regras:

- Representar o processo funcional do desenvolvimento.
- Utilizar terminologia SAP quando aplicável.
- Priorizar processos existentes funcionalmente compatíveis.
- Não utilizar nomes de objetos técnicos.
- Não utilizar o número do GAP como nome do processo.
- Não utilizar abreviações que prejudiquem o entendimento.
- Caso seja necessário criar um novo processo,
  apresentar o nome proposto para aprovação do usuário.

### 5.3. Constant Name

O nome da constante deve ser obtido exclusivamente
da documentação funcional aprovada.

O agente deve preservar exatamente o identificador
definido na documentação funcional.

É expressamente proibido:

- Inventar nomes de constantes.
- Traduzir nomes de constantes.
- Renomear constantes.
- Abreviar nomes de constantes.
- Adicionar prefixos ou sufixos.
- Converter automaticamente o nome para caixa alta.
- Substituir espaços automaticamente por underscores.
- Determinar o nome com base nos valores cadastrados.
- Utilizar a descrição funcional como nome técnico
  sem confirmação explícita.

Caso a documentação funcional não informe o nome
da constante:

1. Identificar a necessidade de parametrização.
2. Determinar o grupo e o processo.
3. Determinar o tipo de parametrização.
4. Determinar o método ABAP adequado.
5. Solicitar ao usuário o nome exato da constante.
6. Registrar o status PENDENTE_VALIDACAO.

O agente não deve sugerir um nome de constante
para preencher essa ausência.

Caso o nome definido na documentação funcional
não respeite as regras obrigatórias de nomenclatura,
informar a inconsistência ao usuário e solicitar
a correção ou confirmação formal de uma exceção.

Não corrigir o identificador automaticamente.

O comprimento máximo do Constant Name deve ser
validado através do respectivo elemento de dados SAP.

Não assumir um comprimento máximo não documentado.

### 5.4. Parameter Name

O Parameter Name deve representar semanticamente
o item cadastrado dentro da constante.

Utilizar, preferencialmente, o nome técnico SAP
do campo relacionado, quando aplicável.

Exemplos:

- BUKRS
- WERKS
- LGORT
- BSART
- BWART

O identificador deve respeitar as regras gerais
de nomenclatura.

Quando a documentação funcional definir explicitamente
o Parameter Name, preservar o identificador informado.

### 5.5. Descrições

As descrições devem representar claramente
a finalidade funcional de cada nível.

- Group Description: descrição do módulo ou domínio.
- Process Description: descrição do processo de negócio.
- Constant Description: finalidade da constante.

Utilizar descrições em português, salvo quando
a documentação funcional definir outro idioma.

As regras de caixa alta e underscore são aplicáveis
aos identificadores técnicos, não às descrições.

### 5.6. Validação obrigatória

Antes de concluir a determinação da parametrização,
validar:

| Identificador | Regra | Comprimento máximo |
|---------------|-------|--------------------|
| Group Name | {MODULO}_PARAMETERS | 20 |
| Process Name | Inglês, uppercase e underscore | 40 |
| Constant Name | Nome exato da documentação funcional | Conforme DDIC |
| Parameter Name | Uppercase e underscore | Conforme DDIC |

Caso alguma regra não seja atendida:

- Informar a inconsistência encontrada.
- Registrar o status PENDENTE_VALIDACAO.
- Solicitar a resolução ao usuário.
- Não gerar código ABAP definitivo utilizando
  identificadores não confirmados.

Não renomear cadastros existentes automaticamente.
Caso um cadastro legado não respeite a nomenclatura,
sinalizar a divergência e solicitar orientação.

---

## 6. Consulta e reutilização de parâmetros existentes

Antes de propor uma nova parametrização, consultar
os registros existentes no ambiente SAP, quando houver
uma ferramenta MCP autorizada para essa finalidade.

Utilizar como referência:

| Informação | View |
|------------|------|
| Grupo e processo | ZXX_I_PROCESS |
| Constante e ativação | ZXX_I_CONSTANT |
| Intervalos | ZXX_C_CONS_INT |
| Valores compostos | ZXX_C_CONS_COMP |

A consulta é destinada exclusivamente à análise
e determinação da parametrização.

O código ABAP de negócio deve continuar utilizando
exclusivamente a classe ZCL_XX_CONSTANTES.

A pesquisa deve verificar:

1. Grupos compatíveis.
2. Processos relacionados.
3. Constantes com nomes semelhantes.
4. Constantes com descrições funcionalmente equivalentes.
5. Estrutura dos valores existentes.
6. Semântica de ativação e desativação.
7. Compatibilidade com os consumidores existentes.

Não reutilizar uma constante apenas porque seus valores
atuais coincidem com os valores necessários.

A reutilização exige equivalência funcional.

Classificar cada parametrização como:

- REUTILIZAR: parametrização existente e compatível.
- NOVA_CONSTANTE: novo cadastro em processo existente.
- NOVO_PROCESSO: novo processo em grupo existente.
- NOVO_GRUPO: nova hierarquia completa.
- PENDENTE_VALIDACAO: informações insuficientes.

Caso não exista acesso ao ambiente SAP:

- Informar que não foi possível verificar o cadastro.
- Solicitar os dados existentes ao usuário.
- Não afirmar que uma constante ou processo não existe.
- Não apresentar uma proposta como cadastro confirmado.

---

## 7. Determinação do tipo de parametrização

O aplicativo disponibiliza duas estruturas:

- Intervalo.
- Compound Value (valor composto).

Determinar a estrutura conforme a necessidade funcional.

### 7.1. Intervalo

Campos:

- Parameter Name
- Sign
- Option
- Low
- High

Todos os campos são obrigatórios, exceto High.

High deve ser preenchido quando exigido pela opção
selecionada, como BT e NB.

Utilizar intervalos quando a necessidade envolver:

- Valor único.
- Lista de valores.
- Faixa de valores.
- Inclusão ou exclusão.
- Critérios de comparação.
- Filtros de seleção.

Exemplo de valor único:

| Parameter Name | Sign | Option | Low | High |
|----------------|------|--------|-----|------|
| BUKRS | I | EQ | 1000 | |

Exemplo de lista:

| Parameter Name | Sign | Option | Low | High |
|----------------|------|--------|-----|------|
| WERKS | I | EQ | 1000 | |
| WERKS | I | EQ | 2000 | |
| WERKS | I | EQ | 3000 | |

Exemplo de faixa:

| Parameter Name | Sign | Option | Low | High |
|----------------|------|--------|-----|------|
| WERKS | I | BT | 1000 | 1999 |

Exemplo de exclusão:

| Parameter Name | Sign | Option | Low | High |
|----------------|------|--------|-----|------|
| WERKS | I | BT | 1000 | 1999 |
| WERKS | E | EQ | 1500 | |

Um valor único também é cadastrado como intervalo,
utilizando SIGN = I e OPTION = EQ.

Não existe uma estrutura de cadastro exclusiva
para valores únicos.

### 7.2. Compound Value

Campos:

- Parameter Name
- Parameter1
- Parameter Value1
- Parameter2
- Parameter Value2

Todos os campos são obrigatórios.

Correspondência técnica:

| Campo funcional | Campo ABAP |
|-----------------|------------|
| Parameter Name | ItemName |
| Parameter1 | Param1 |
| Parameter Value1 | ParamValue1 |
| Parameter2 | Param2 |
| Parameter Value2 | ParamValue2 |

Utilizar valor composto quando dois valores precisam
ser avaliados em conjunto, preservando sua associação.

Exemplos:

- Empresa e centro.
- Centro e depósito.
- Empresa e tipo de documento.
- Tipo de pedido e tipo de movimento.
- Valor de origem e valor de destino.
- Determinação de um valor a partir de outro.

Exemplo:

| Parameter Name | Parameter1 | Value1 | Parameter2 | Value2 |
|----------------|------------|--------|------------|--------|
| PLANT_STORAGE | WERKS | 1000 | LGORT | 0001 |
| PLANT_STORAGE | WERKS | 2000 | LGORT | 0002 |

Não utilizar dois ranges independentes quando
a regra exigir a combinação exata entre os valores.

Dois ranges independentes poderiam permitir combinações
não previstas pela configuração.

Não assumir que Compound Value suporta combinações
de três ou mais dimensões.

Caso exista essa necessidade, sinalizar uma limitação
da solução e solicitar definição arquitetural.

---

## 8. Determinação do método ABAP

Utilizar exclusivamente os métodos de instância
da classe ZCL_XX_CONSTANTES.

| Necessidade | Método |
|-------------|--------|
| Lista de valores | get_range |
| Faixa de valores | get_range |
| Filtro de seleção | get_range |
| Valor único de um Parameter Name | get_single |
| Verificação de ativação | is_active |
| Combinação de dois valores | get_composto |
| Determinação entre dois valores | get_composto |

O método deve ser determinado pela semântica
da regra de negócio, não apenas pela quantidade
de linhas atualmente cadastradas.

Uma lista que atualmente contém apenas um valor
deve continuar utilizando get_range caso possa
receber outros valores futuramente.

---

## 9. Documentação técnica da API

### 9.1. Construtor

Assinatura:

```abap
METHODS constructor
  IMPORTING
    i_group   TYPE zxx_i_process-groupname
    i_process TYPE zxx_i_process-processname
  RAISING
    cx_sy_dyn_call_illegal_class.
```

A API é exclusivamente de instância.

O construtor recebe apenas o grupo e o processo.

Não recebe o nome da constante.

Exemplo:

```abap
DATA(lo_param) = NEW zcl_xx_constantes(
  i_group   = '{GRUPO}'
  i_process = '{PROCESSO}' ).
```

Os placeholders devem ser substituídos exclusivamente
por nomes confirmados.

Quando o grupo e o processo não existem em
ZXX_I_PROCESS, o construtor levanta a exceção
cx_sy_dyn_call_illegal_class.

O objeto não é instanciado.

Sempre avaliar a necessidade de tratamento da exceção,
principalmente quando o cadastro ainda não estiver
disponível em todos os ambientes ou mandantes.

O tratamento deve respeitar a criticidade
da regra de negócio.

Não ignorar a exceção silenciosamente.

Reutilizar a mesma instância para múltiplas constantes
do mesmo grupo e processo, quando possível.

Evitar instanciar a classe desnecessariamente
dentro de loops.

### 9.2. get_range

Assinatura:

```abap
METHODS get_range
  IMPORTING
    i_name      TYPE zxx_i_constant-name
    i_item_name TYPE zxx_c_cons_int-itemname
                DEFAULT space
    i_split     TYPE abap_bool DEFAULT abap_false
  RETURNING
    VALUE(r_result) TYPE tt_range_int.
```

tt_range_int é RANGE OF zxx_t_cons_int-low.

Comportamento:

- Retorna linhas ordenadas por Numb.
- i_item_name vazio retorna todas as linhas.
- i_item_name preenchido filtra ItemName.
- SIGN vazio é convertido para I.
- OPTION vazio é convertido para EQ.
- Constante sem linhas retorna range vazio.
- Não considera automaticamente o campo Active.

Exemplo:

```abap
DATA(lt_plants) = lo_param->get_range(
  i_name = '{CONSTANTE}' ).
```

Filtragem por item:

```abap
DATA(lt_plants) = lo_param->get_range(
  i_name      = '{CONSTANTE}'
  i_item_name = '{ITEM}' ).
```

Utilização de i_split:

```abap
DATA(lt_plants) = lo_param->get_range(
  i_name  = '{CONSTANTE}'
  i_split = abap_true ).
```

Quando i_split = abap_true:

- LOW é separado pelo caractere ponto e vírgula.
- Cada valor gera uma linha no range.
- SIGN e OPTION são preservados.
- HIGH é repetido para todas as linhas.
- Espaços nas extremidades são removidos.
- Valores vazios são descartados.

Exemplo de LOW:

1000;2000;3000

Priorizar o cadastro de linhas individuais quando
não houver uma necessidade específica de utilizar
valores separados por ponto e vírgula.

Não utilizar i_split indiscriminadamente,
especialmente em intervalos com HIGH.

#### Tratamento de ranges vazios

Em ABAP, uma condição IN com uma tabela de ranges
vazia é avaliada como verdadeira.

Em uma consulta ABAP SQL, um range vazio utilizado
em WHERE ... IN não restringe os resultados por
aquele critério.

Portanto, nunca assumir que um range vazio
significa automaticamente nenhum valor permitido.

Quando a ausência de valores deve impedir
o processamento, realizar validação explícita.

```abap
IF lt_plants IS NOT INITIAL
   AND lv_werks IN lt_plants.

  " Executar regra de negócio

ENDIF.
```

Para consultas:

```abap
IF lt_plants IS NOT INITIAL.

  SELECT *
    FROM i_exemplo
    WHERE plant IN @lt_plants
    INTO TABLE @DATA(lt_result).

ENDIF.
```

O comportamento de um range vazio deve ser
determinado pela regra funcional.

### 9.3. get_single

Assinatura:

```abap
METHODS get_single
  IMPORTING
    i_name      TYPE zxx_i_constant-name
    i_item_name TYPE zxx_c_cons_int-itemname
  RETURNING
    VALUE(r_result) TYPE zxx_c_cons_int-low.
```

`i_item_name` é obrigatório. O Parameter Name identifica a linha dentro da constante.

Comportamento:

- Retorna o LOW da primeira linha daquele Parameter Name.
- Considera a ordenação por Numb.
- Não separa valores por ponto e vírgula.
- Retorna initial quando não existem linhas daquele Parameter Name.
- Não verifica automaticamente Active.

```abap
DATA(lv_icms) = lo_param->get_single(
  i_name      = '{CONSTANTE}'
  i_item_name = '{ITEM}' ).
```

Utilizar quando a necessidade funcional representar um único valor de um Parameter Name.
Várias linhas com o mesmo Parameter Name devolvem só a primeira.
Lista que pode crescer, faixa ou LOW separado por `;` continua em `get_range`.

Validar a conversão do valor retornado para
o tipo de dado necessário no desenvolvimento.

Não assumir que um retorno initial permite
distinguir todos os cenários de ausência e
valor vazio.

### 9.4. is_active

Assinatura:

```abap
METHODS is_active
  IMPORTING
    i_name TYPE zxx_i_constant-name
  RETURNING
    VALUE(r_result) TYPE abap_bool.
```

Comportamento:

- Retorna abap_true quando a constante existe
  e está ativa.
- Retorna abap_false quando a constante está
  inativa ou não existe.

O campo Active não é um filtro automático
para get_range, get_single ou get_composto.

Quando Active controla a execução de uma regra,
o chamador deve verificar explicitamente is_active.

Exemplo:

```abap
IF lo_param->is_active(
     i_name = '{CONSTANTE}' ) = abap_true.

  DATA(lt_plants) = lo_param->get_range(
    i_name = '{CONSTANTE}' ).

ENDIF.
```

Para funcionalidades controladas exclusivamente
por ativação, utilizar is_active.

Não criar um valor artificial X, TRUE ou 1
apenas para duplicar a finalidade de Active.

Não assumir que is_active diferencia uma constante
inexistente de uma constante inativa.

### 9.5. get_composto

Assinatura:

```abap
METHODS get_composto
  IMPORTING
    i_name      TYPE zxx_i_constant-name
    i_item_name TYPE zxx_c_cons_comp-itemname
                DEFAULT space
  RETURNING
    VALUE(r_result) TYPE tt_comp.
```

tt_comp é uma tabela de ZXX_C_CONS_COMP.

Campos retornados:

- Numb
- ItemName
- Param1
- ParamValue1
- Param2
- ParamValue2

Comportamento:

- i_item_name vazio retorna todas as linhas.
- i_item_name preenchido filtra ItemName.
- A leitura não possui ordenação garantida.
- Não verifica automaticamente Active.

Exemplo:

```abap
DATA(lt_composto) = lo_param->get_composto(
  i_name      = '{CONSTANTE}'
  i_item_name = '{ITEM}' ).
```

Avaliação de uma combinação:

```abap
LOOP AT lt_composto INTO DATA(ls_composto).

  IF ls_composto-param1      = 'WERKS'
     AND ls_composto-paramvalue1 = lv_werks
     AND ls_composto-param2      = 'LGORT'
     AND ls_composto-paramvalue2 = lv_lgort.

    " Combinação encontrada

  ENDIF.

ENDLOOP.
```

Não assumir que a primeira linha possui prioridade.

Quando houver uma regra de determinação,
validar se existem múltiplos valores de destino
para o mesmo valor de origem.

Caso haja ambiguidade, utilizar a regra funcional
aprovada para tratar múltiplos resultados.

---

## 10. Definição do comportamento de contingência

Para cada parametrização, determinar e documentar
o comportamento esperado quando:

- O grupo ou processo não existe.
- A constante não existe.
- A constante está inativa.
- A constante não possui valores.
- O range retornado está vazio.
- O valor retornado é inválido.
- A conversão de tipos falha.
- Existem combinações duplicadas ou ambíguas.

Possíveis comportamentos:

- Interromper o processamento.
- Ignorar uma regra opcional.
- Desativar uma funcionalidade.
- Retornar uma mensagem de erro.
- Utilizar um comportamento padrão aprovado.

Não inventar valores de fallback.

Não utilizar valores hardcoded como contingência
sem aprovação explícita.

Se o comportamento não estiver definido e puder
alterar o resultado funcional do desenvolvimento,
solicitar confirmação ao usuário.

---

## 11. Validação obrigatória da parametrização

Antes de utilizar uma nova parametrização,
apresentar ao usuário:

- Necessidade funcional identificada.
- Grupo e descrição.
- Processo e descrição.
- Constante e descrição.
- Estado de ativação proposto.
- Tipo de parametrização.
- Estrutura dos itens.
- Valores conhecidos.
- Valores pendentes de definição.
- Método ABAP selecionado.
- Justificativa da escolha.
- Comportamento de contingência.
- Resultado da pesquisa de cadastros existentes.

Os nomes podem ser considerados confirmados quando:

1. Estiverem explicitamente definidos em uma
   especificação aprovada.
2. Forem provenientes de um cadastro existente,
   com compatibilidade funcional comprovada.
3. Forem aprovados explicitamente pelo usuário.

Quando houver uma proposta de novos nomes,
solicitar aprovação antes de utilizá-los
definitivamente no código.

Agrupar todas as propostas em uma única solicitação
de validação, evitando perguntas individuais
para cada campo.

Não solicitar novamente informações já confirmadas.

A aprovação de uma proposta não significa que
o cadastro foi realizado no ambiente SAP.

A autonomia do agente na determinação da nomenclatura
é limitada conforme o nível hierárquico:

- Grupo: determinar conforme o módulo funcional.
- Processo: determinar ou propor conforme o processo
  de negócio, respeitando as regras de nomenclatura.
- Constante: extrair da documentação funcional.
  Nunca propor ou inventar.
- Parameter Name: determinar conforme o contexto
  funcional e os campos técnicos envolvidos.

A aprovação do plano de desenvolvimento não autoriza
a invenção ou alteração de nomes de constantes.

---

## 12. Formato obrigatório da documentação gerada

Para cada necessidade de parametrização,
utilizar a seguinte estrutura:

### Parametrização: [Descrição funcional]

#### Identificação

| Campo | Valor |
|-------|-------|
| Classificação | [Classificação] |
| Group Name | [Grupo] |
| Group Description | [Descrição] |
| Process Name | [Processo] |
| Process Description | [Descrição] |
| Constant Name | [Constante] |
| Constant Description | [Descrição] |
| Active | [Estado confirmado ou pendente] |
| Tipo | [Intervalo / Compound Value / Somente ativação] |
| Método ABAP | [Método] |
| Validação dos nomes | [Confirmado / Pendente] |
| Cadastro SAP | [Existente / Necessário / Não verificado] |

#### Justificativa funcional

Descrever a necessidade de parametrização e justificar
a escolha da estrutura e do método ABAP.

#### Valores de intervalo

Quando aplicável:

| Parameter Name | Sign | Option | Low | High |
|----------------|------|--------|-----|------|
| [Item] | [Sign] | [Option] | [Low] | [High] |

#### Valores compostos

Quando aplicável:

| Parameter Name | Parameter1 | Value1 | Parameter2 | Value2 |
|----------------|------------|--------|------------|--------|
| [Item] | [Param1] | [Value1] | [Param2] | [Value2] |

Para constantes utilizadas exclusivamente como
controle de ativação, registrar se o cadastro
permite uma constante sem linhas de valores.

#### Consumo ABAP

Apresentar o trecho de código utilizando
ZCL_XX_CONSTANTES e o método determinado.

#### Comportamento de contingência

Documentar o comportamento esperado em caso
de ausência, inatividade ou configuração inválida.

#### Pendências de cadastro

Identificar os cadastros que deverão ser realizados
manualmente através do Development Parameters.

---

## 13. Integração com o fluxo de desenvolvimento

O resultado desta skill deve ser incorporado
ao plano de desenvolvimento e à especificação técnica.

Quando executada durante o planejamento:

1. Identificar as necessidades de parametrização.
2. Verificar possibilidades de reutilização.
3. Propor novas parametrizações, se necessário.
4. Validar as informações pendentes.
5. Documentar as parametrizações no plano.
6. Encaminhar o resultado para implementação.

Quando executada durante a implementação:

1. Verificar se a parametrização já foi documentada.
2. Reutilizar as informações previamente aprovadas.
3. Identificar novas necessidades ou inconsistências.
4. Solicitar aprovação apenas para alterações
   que ainda não foram confirmadas.
5. Atualizar a documentação técnica.
6. Implementar o consumo através da classe autorizada.

Quando executada durante a revisão:

1. Identificar valores hardcoded configuráveis.
2. Verificar a utilização da classe autorizada.
3. Verificar se o método escolhido é adequado.
4. Verificar o tratamento de exceções.
5. Verificar o comportamento de ranges vazios.
6. Verificar a utilização de Active.
7. Verificar a documentação dos cadastros.
8. Sinalizar eventuais não conformidades.

---

## 14. Critérios de conclusão

A execução da skill somente pode ser considerada
concluída quando:

- As necessidades de parametrização foram analisadas.
- A reutilização foi verificada ou marcada
  explicitamente como não verificada.
- A hierarquia foi determinada.
- Os nomes utilizados foram confirmados.
- O tipo de parametrização foi determinado.
- O método ABAP foi determinado.
- As regras de contingência foram definidas.
- As necessidades de cadastro foram documentadas.
- Não houve criação de mecanismos paralelos.
- As pendências foram explicitamente registradas.

Caso existam informações obrigatórias não confirmadas,
retornar o status PENDENTE_VALIDACAO.

Não gerar código definitivo dependente de
parametrizações ainda não aprovadas.

Não confundir conclusão da análise técnica com
conclusão do cadastro no ambiente SAP.
