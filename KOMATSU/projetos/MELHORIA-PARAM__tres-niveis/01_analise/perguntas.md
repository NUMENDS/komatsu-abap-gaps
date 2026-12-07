# Respostas de 27/11/2026

Estas respostas não aprovam o plano. Nenhum objeto SAP foi alterado.

1. O behavior do processo é o que já existe no pacote: `ZXX_R_GROUP_C` e a projeção `ZXX_C_GROUP_C`. Não criar outro behavior.

2. O campo do processo tem 40 caracteres. O `name` da constante continua com 20. O `name` das tabelas de intervalo e de valor único continua com 40.

3. O construtor recebe módulo + processo. A constante não entra no construtor. Com o objeto instanciado, `get_range` recebe o nome da constante e lê o valor ligado a ela. `is_active` informa se essa constante está ativa. O campo lido é `active` de `ZXX_T_CONSTANT`. `get_single` também recebe o nome da constante, porque ela não está no construtor.

4. `get_single` lê só o `low` do primeiro registro da constante.

5. O método se chama `get_range`, não `get_list`. Com o flag ligado, se `low` tiver vários valores separados por `;`, cada valor vira uma linha do range.

6. A gravação continua direta. Sem draft.

7. Ver nota abaixo. Os métodos estáticos não foram apagados nem mantidos por decisão: a pergunta era se alguém os usa.

8. A instância existe para a classe buscar constantes daquele módulo e processo. Se a combinação processo + módulo não existe, o construtor não instancia o objeto. A constante é informada depois, no método.

9. As constantes não têm valor em intervalo, valor único nem valor composto. O que existe no cliente 100 foi copiado para `01_analise/dados-cliente-100.md`. A carga do processo e dos valores fica manual.

10. Traduzir para EN, além do PT que já é o idioma mestre do binding.

## Nota da pergunta 7

Não apareceu chamador.

- A tabela `CROSS`, com `name = 'ZCL_XX_CONSTANTES'`, devolveu 0 linhas.
- A ferramenta de where-used do ADT não devolveu lista, nas duas tentativas.
- No repositório, a única menção fora deste plano é a regra `.cursor/rules/parametros-komatsu.mdc`, que descreve como um desenvolvimento futuro deve chamar `get_unicos`, `get_intervalos` e `get_compostos`. Não há programa ABAP chamando.

## Ajuste de 27/11/2026 nas respostas 3 e 8

O construtor recebe só módulo e processo. A instância serve para buscar as constantes dessa combinação. O nome da constante entra em `get_range` (e nos outros métodos de leitura), que traz o valor ligado a essa constante. Se módulo + processo não existem, o objeto não é instanciado.
