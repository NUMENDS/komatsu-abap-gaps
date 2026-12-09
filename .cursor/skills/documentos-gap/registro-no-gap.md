# Registrar o PDF no gap.json

Ao gerar um PDF final do GAP, registre a evidência antes de entregar. Use o GAP
confirmado e o mapeamento do chat exigido por AGENTS.md.

| PDF confirmado | Etapa que recebe a evidência |
| --- | --- |
| RT em `04_atc/` | 4 · ATC |
| RT em `05_testes/` | 5 · Testes + bugs |
| ET em `06_doc/` | 6 · Documentação |
| CO em `06_doc/` | 7 · Encerramento |

## Registrar a evidência local

1. Confirme que o PDF existe e não está vazio dentro da pasta do GAP. Valide
   o `gap_id` no `gap.json` local antes de escrever.
2. Releia o arquivo local mais recente. Acrescente o caminho do PDF relativo à
   raiz do workspace, com `/`, em `stages["<etapa>"].gate.evidence`. Preserve
   as evidências existentes e evite duplicar a mesma referência. Atualize
   `updated_at` em UTC se houver alteração. Se a estrutura da etapa não
   existir no registro, informe a pendência e consulte o orquestrador para
   regularizá-la. Não inicialize uma etapa fictícia.
3. Salve o JSON como UTF-8 e releia para verificar que o caminho foi persistido
   na etapa correta. Nessa gravação, preserve `current_stage`, `status`,
   `gate.passed`, o checklist e as datas de início e conclusão da etapa.

O caminho do RT documenta o relatório produzido. O resultado dos testes
vem das evidências de execução. O caminho do CO documenta o plano produzido.
A implantação e o encerramento exigem suas próprias evidências.

## Atualizar o estado oficial quando o gate estiver pronto

Use `factory_orchestrator` com `workspace_root` absoluto, `gap_path` do GAP
confirmado e o conteúdo integral do `gap.json` local mais recente em `gap_json`.
Consulte `get_step` para a etapa oficial. Quando ela for a etapa do documento,
os critérios estiverem comprovados e a conclusão fizer parte do pedido,
chame `submit_gate` com os nomes exatos dos itens verificados em
`completed_items` e as evidências da etapa, incluindo o PDF, em `evidence`.
Para o Encerramento, use a sequência indicada no guia oficial. Só chame
`close` com os pré-requisitos satisfeitos e autorização para encerrar o GAP.

Em toda operação que devolver um `gap.json` atualizado, salve **o conteúdo
integral retornado** no caminho local indicado. O servidor MCP pode estar
em outra máquina, portanto a resposta da ferramenta não garante a gravação
local. Confira a versão local antes de substituir e preserve alterações
concorrentes. Releia para verificar a evidência e o estado devolvido. Use
essa versão nas chamadas seguintes.

Se a etapa do PDF ainda não estiver ativa, o gate não estiver pronto ou o
orquestrador estiver indisponível, mantenha o registro documental e informe
qual etapa oficial ainda está pendente. Se estiver no fluxo da Control Tower,
chame `open_factory_control_tower` depois da gravação para atualizar a aba.
