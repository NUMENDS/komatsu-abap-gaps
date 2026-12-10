# GAP Init Komatsu

Conduza o usuário pelo fluxo usando o Factory Wizard do servidor `komatsu-factory-wizard`. A interface fica numa aba do navegador do Cursor, fora do chat, e continua aberta durante todo o fluxo.

## Regras de execução

1. Ao receber `/gap-init`, não use o contexto da conversa, arquivos, Jira ou mapeamento chat → GAP para decidir qual GAP abrir. O usuário pode alternar entre GAPs simultâneos; a seleção é sempre feita na interface.
2. Leia `AGENTS.md` e preserve as skills existentes para qualquer trabalho realizado após o usuário selecionar e submeter um GAP.
3. Não inicie kickoff, gravações ou ações SAP como consequência automática de abrir o wizard. Não consulte o Jira ao abrir a tela inicial: a interface consulta somente depois de “Novo GAP” ou quando “Trocar épico relacionado” é marcado ao continuar um GAP.
4. Não considere respostas comuns como aprovação. Somente a ação explícita de aprovação enviada pelo usuário constitui aprovação.
5. Depois de receber uma submissão do wizard, processe-a segundo `AGENTS.md`, as skills e os gates vigentes, usando o GAP selecionado explicitamente na submissão.
6. Antes da aprovação explícita do plano, qualquer consulta ao Jira para o seletor é somente leitura: listar épicos não concluídos do projeto Jira atual atribuídos ao usuário autenticado, sem buscar pelo nome e sem criar, editar, excluir, atribuir, comentar ou mudar status/prioridade.
   Consulte somente após a ação explícita do wizard e uma vez por processo de GAP. Ao reabrir o wizard após selecionar/enviar a especificação, preserve `workflow.jiraEpics` e não pesquise novamente.
7. Selecionar um épico no wizard apenas o associa como referência informada pelo usuário. Não identifica automaticamente um GAP e não constitui aprovação do plano nem autorização para gravar no Jira.
8. Se não houver ferramenta Jira disponível ou a consulta falhar, não invente resultados; retorne `workflow.jiraEpics: []` e informe essa limitação no resumo.

## Abrir a interface

Ao iniciar `/gap-init`, não consulte o Jira. Não procure GAP atual, não leia `chats.tmp.json`, transcrições, `gap.json` ou `jira-reference.json`, e não consulte o `factory_orchestrator` antes da escolha do usuário. Chame `open_factory_wizard` do servidor `komatsu-factory-wizard` com `mode: "new"`, sem `gapId`; a interface consulta os épicos somente se o usuário escolher “Novo GAP”.

Na abertura inicial, passe:

- `mode: "new"`, sem `gapId`, para sempre mostrar primeiro as opções “Novo GAP” e “Continuar GAP”.
- `workflow.summary` somente para informar que o usuário deve escolher um GAP existente ou iniciar um novo.

Não passe etapa, perguntas ou ações de um GAP nessa abertura inicial. Esses dados serão carregados depois que o usuário selecionar um GAP.

## Aba do wizard

`open_factory_wizard` não renderiza nada no chat: ele atualiza a aba e devolve `wizardTab.url` e `wizardTab.connected`.

- Se `wizardTab.connected` for `false`, abra a aba: `browser_tabs` (`action: "new"`, `position: "side"`) e depois `browser_navigate` com `url: wizardTab.url` e o `viewId` retornado. Se ela já estiver conectada, não abra outra.
- Toda reabertura do wizard citada abaixo é uma nova chamada a `open_factory_wizard`, que atualiza a mesma aba.

## Aguardar o usuário

As ações feitas na aba não aparecem no chat sozinhas. Depois de abrir ou atualizar o wizard, chame `wait_factory_wizard_message`. Ela devolve exatamente a mensagem que o wizard envia (`list_assigned_epics`, `komatsu_factory_wizard_intake` ou `komatsu_factory_wizard_submission`); trate-a como se o usuário a tivesse enviado no chat.

- Ao terminar de processar a mensagem, reabra `open_factory_wizard` e chame `wait_factory_wizard_message` de novo.
- Se ela retornar `status: "no_message"` ou falhar por tempo limite, chame de novo. Se `wizardTab.connected` vier `false`, reabra a aba antes.
- Se o usuário interromper e escrever no chat, atenda o pedido e, se o GAP continuar no wizard, volte a chamar `wait_factory_wizard_message`. Ações feitas na aba enquanto ninguém aguardava ficam na fila e são entregues na próxima chamada.

- Ao receber `list_assigned_epics`, consulte com o `jql` da mensagem, sem alterar: épicos dos projetos Jira em `projectKeys` (tirados dos épicos já vinculados aos GAPs), atribuídos ao usuário autenticado e fora da categoria de status Concluído. Se `jql` vier nulo, pergunte ao usuário a chave do projeto antes de consultar. Retorne `workflow.jiraEpics`, incluindo `[]` quando não houver resultados. Reabra o wizard no mesmo modo, preservando `gapId`, fase e demais dados atuais; não reinicie `/gap-init` nem repita a consulta nesse processo.
- Ao receber `komatsu_factory_wizard_intake`, use `primarySpecPath` como EF principal, `technicalSpecPath` como especificação técnica opcional e `supportingDocumentPaths` como anexos. Leia os documentos e siga `AGENTS.md` e as skills antes de iniciar o `factory_orchestrator`. Reutilize os épicos já retornados em `workflow.jiraEpics`; não consulte o Jira ao selecionar ou analisar a especificação. O envio dos arquivos não aprova o plano.
- Ao receber `komatsu_factory_wizard_submission`, retome o GAP explicitamente selecionado na submissão e processe as respostas e a ação escolhida conforme `AGENTS.md`, o estado real do orquestrador e as skills aplicáveis. Ao reabrir o wizard depois de uma submissão, use `mode: "continue"` com o `gapId` confirmado.
- Quando a submissão for a aprovação do plano, depois da `jira-story-sync` grave as tarefas de cada etapa com `save_factory_gap_tasks` (`mode: "replace"`), conforme "Tarefas por etapa" em `AGENTS.md`. Durante o desenvolvimento, atualize o status com `mode: "update"`; a aba recebe a mudança sem trocar de tela.
- Ao receber `komatsu_factory_wizard_task_develop`, `komatsu_factory_wizard_task_continue` ou `komatsu_factory_wizard_task_adjust`, execute só aquela tarefa com o contexto da mensagem e entregue com `aguardando_confirmacao`. Ao receber `komatsu_factory_wizard_task_validate`, valide no SAP só com leitura e grave `concluido` ou `pendente`. Ao receber `komatsu_factory_wizard_task_confirmed`, apenas registre e volte a aguardar.

Para a abertura inicial de `/gap-init`, sempre chame `open_factory_wizard` assim:
{
  "mode": "new",
  "workflow": {
    "summary": "Aguardando a especificação funcional para iniciar o Intake.",
    "dependencies": [],
    "questions": [],
    "availableActions": []
  }
}

O `mode: "new"` significa iniciar a interface na tela de seleção; não significa que o agente já decidiu iniciar um desenvolvimento novo. Só use `mode: "continue"` para reabrir uma sessão depois que o usuário selecionou um GAP ou submeteu uma ação referente a ele.

Ao iniciar um GAP novo, consulte os épicos somente quando a interface solicitar `list_assigned_epics`; ao continuar um GAP, só consulte quando o usuário marcar “Trocar épico relacionado”. Faça uma consulta por processo e preserve `workflow.jiraEpics` ao reabrir o wizard. Não consulte o Jira novamente ao selecionar/enviar a especificação. Não use busca por nome para inferir identidade. A seleção feita pelo usuário deve ser enviada ao agente como referência do GAP selecionado. A skill `jira-story-sync` e qualquer escrita Jira só podem ocorrer após a aprovação explícita do plano de desenvolvimento, conforme `AGENTS.md`.
