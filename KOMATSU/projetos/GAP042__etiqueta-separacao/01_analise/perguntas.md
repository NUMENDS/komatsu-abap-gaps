# Perguntas — GAP042

Registradas em 23/11/2026. Não inventam resposta.

## Q1 — Nomes que a EF não traz

Seção 2, Design da Solução: "Parâmetro da ação (Abstract entity)" e "Comportamento (Behavior definition unmanaged + behavior pool)". A EF nomeia a custom entity, o query provider, os módulos, o formulário e a role. Não nomeia a abstract entity nem a classe do behavior pool.

Decisão necessária antes de criar esses dois objetos: qual nome técnico usar.

## Q2 — Identificador do produto na posição da AAP

Seção 2.8.3: a posição de destino vem da atribuição da transação `/SCWM/PSASTAGE`. No DS4 a tabela é `/SCWM/TPSASTAGE`. A posição está em `LGPLA`. A chave do produto é `MATID`, não o número do material, e inclui `ENTITLED`.

Decisão necessária antes do `SELECT`: qual objeto standard converte o produto em `MATID`. Enquanto houver mais de uma posição para a mesma AAP e produto, a EF já define o resultado: posição em branco e mensagem 033, sem escolher.
