# Control Tower Komatsu

Chame open_factory_control_tower de komatsu-factory-wizard. Se controlTower.connected
for falso, abra controlTower.url em uma aba lateral do navegador do Cursor.
Use browser_tabs com action "new" e position "side", depois browser_navigate
com o viewId retornado. A abertura inicial apenas exibe dados locais.

Chame wait_factory_wizard_message e repita se a espera expirar. A ferramenta
entrega ao chat as ações feitas na aba.

## Novo GAP

- Para komatsu_control_tower_submission com action "new_gap", chame
  open_factory_wizard com mode "new", intakeOnly true e sem gapId. Abra a
  URL do Wizard se a aba ainda não estiver conectada. O usuário escolhe
  “Novo GAP” para iniciar o fluxo de documentos e Jira.
- Para list_assigned_epics e komatsu_factory_wizard_intake, siga as regras de
  documentos, validação e Jira de [gap-init.md](gap-init.md). Ao devolver os
  épicos, preserve o modo e passe novamente intakeOnly true.
- Quando o Intake criar o GAP, registre os artefatos de análise conforme
  AGENTS.md e o orquestrador. Chame open_factory_control_tower com o gapId
  confirmado. Continue a análise, o plano e as tarefas pela Control Tower.

## GAP existente

- Use o GAP explicitamente identificado na ação. Siga o mapeamento chat → GAP
  e leia as transcrições exigidas por AGENTS.md antes de atuar.
- Para submit_analysis_answers, grave somente as respostas enviadas, incluindo
  remoções explícitas. Preserve as demais. Use os artefatos de análise e os gates
  existentes para preparar ou atualizar o plano.
- Para request_plan_changes, aplique somente o ajuste solicitado. Se houver
  mudança em um plano aprovado, apresente a revisão para aprovação novamente.
- Para approve_development_plan, confirme explicitApproval true. O campo
  revision é o SHA-256 do plano aprovado pelo usuário. Confira se corresponde
  à versão armazenada antes de implementar ou sincronizar. Siga AGENTS.md,
  inclusive a sincronização do Jira e o registro de tarefas.
- Para desenvolvimento, ajuste, validação e confirmação de tarefas, siga
  AGENTS.md e [gap-init.md](gap-init.md), mantendo a Control Tower como interface.
- Ao concluir a ação, chame open_factory_control_tower para atualizar a mesma
  aba e volte a chamar wait_factory_wizard_message.
