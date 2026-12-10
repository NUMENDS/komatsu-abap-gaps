# Control Tower Komatsu

Chame open_factory_control_tower de komatsu-control-tower. Se controlTower.connected
for falso, abra controlTower.url em uma aba lateral do navegador do Cursor.
Use browser_tabs com action "new" e position "side", depois browser_navigate
com o viewId retornado. A abertura inicial apenas exibe dados locais.

Chame wait_control_tower_message e repita se a espera expirar. A ferramenta
entrega ao chat as ações feitas na aba.

Quando a espera retornar status "closed", encerre o fluxo. Se a aba criada por
este comando ainda estiver aberta e a ferramenta de navegador permitir, feche
somente essa aba usando seu viewId.

## Novo GAP

- Para komatsu_control_tower_submission com action "new_gap", chame
  open_factory_wizard de komatsu-factory-wizard com mode "new", intakeOnly true,
  controlTowerUrl com o valor de controlTower.url e sem gapId. Abra a URL
  do Wizard se a aba ainda não estiver conectada. O usuário escolhe Novo GAP
  e envia os documentos na aba. Enquanto estiver no Intake,
  aguarde ações em wait_factory_wizard_message, inclusive após cada devolutiva.
- Para list_assigned_epics e komatsu_factory_wizard_intake, siga as regras de
  documentos, validação e Jira de [gap-init.md](gap-init.md). Ao devolver os
  épicos ou uma validação que impeça o Intake, preserve o modo, os dados já
  carregados, intakeOnly true e controlTowerUrl.
- Quando o Intake criar o GAP, registre os artefatos de análise conforme
  AGENTS.md e o orquestrador. Chame open_factory_control_tower com o gapId
  confirmado. Use a URL retornada se a aba tiver sido fechada. Volte a
  aguardar com wait_control_tower_message e continue a
  análise, o plano e as tarefas pela Control Tower.

## Commit

- Para komatsu_control_tower_submission com action "commit", execute a skill
  [`/adeus`](../skills/adeus/SKILL.md) no escopo recebido. Não grave o
  mapeamento chat → GAP nem leia transcrições por causa desta ação.
- scope "gaps": escopo por item da skill, com `--items` montado pelos `gapId`
  de `gaps` e `git add` só nos `gapPath` recebidos.
- scope "all": escopo global da skill, com todos os arquivos do repositório.
- Ao terminar, informe no chat o hash do commit e o resultado do push. Chame
  open_factory_control_tower sem gapId e volte a wait_control_tower_message.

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
  inclusive a sincronização do Jira e o registro de tarefas com
  save_control_tower_gap_tasks.
- Para desenvolvimento, ajuste, validação e confirmação de tarefas, siga
  AGENTS.md. Na Control Tower, use save_control_tower_gap_tasks com os mesmos
  modos e regras da ferramenta de tarefas do Wizard.
- Ao concluir a ação, chame open_factory_control_tower sem gapId para
  atualizar os dados na aba atual e manter a seção e as etapas abertas.
  Use gapId apenas para abrir intencionalmente outro GAP. Navegue no browser
  somente quando a aba estiver desconectada. Volte a chamar wait_control_tower_message.
