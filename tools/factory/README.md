# Komatsu Factory Wizard e Control Tower

O workspace compila dois MCPs locais, cada um com sua interface React,
seu processo e sua fila de ações no navegador do Cursor.
Abra a **Control Tower** com **/control-tower**. O botão **Novo GAP** abre
o Intake do Factory Wizard. A Control Tower reúne visão geral, análise,
plano e tarefas para os GAPs existentes. O botão **Commit** lista as alterações
pendentes por GAP e pede ao agente o commit pela skill /adeus, só dos GAPs
escolhidos ou de todo o repositório.

Os servidores compartilham a leitura de gap.json, jira-reference.json, do plano Markdown
e de tarefas.json. A Control Tower usa wait_control_tower_message e o Wizard usa
wait_factory_wizard_message. O comando /control-tower alterna entre os dois
servidores durante o Intake e volta à Control Tower quando o GAP é criado. As regras de
gravação no Jira, no SAP e nas tarefas seguem AGENTS.md.

A etapa oficial vem de current_stage em gap.json e tem o status do seu gate.
A Control Tower também mostra atividade registrada em etapas posteriores, com
base no status dessas etapas e em tarefas.json. Arquivos de código e entregáveis
identificados nas pastas das etapas aparecem como evidência local. Relatórios
RT aparecem como entregas documentais em Testes + bugs (ou ATC quando
salvos em 04_atc), a ET em Documentação e o plano CO em Encerramento. O
check se refere ao documento encontrado. Os estados de tarefas, gates e
etapas oficiais seguem os registros do orquestrador.

As duas aplicações compartilham o cabeçalho, os painéis, o acesso às ações
de tarefas, o checklist de etapas e a prévia Markdown. Cada pasta em apps
mantém as telas, a navegação e o acesso aos dados do seu próprio fluxo.
No Wizard, use-factory-wizard mantém o fluxo e wizard-data acessa o MCP.

Com as dependências instaladas, execute **npm run build** nesta pasta e
reinicie **komatsu-factory-wizard** e **komatsu-control-tower** no Cursor.
