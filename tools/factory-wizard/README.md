# Komatsu Factory Wizard e Control Tower

O servidor MCP local atende duas interfaces React no navegador do Cursor.
Abra a **Control Tower** com **/control-tower**. O botão **Novo GAP** abre
o Intake do Factory Wizard. A Control Tower reúne visão geral, análise,
plano e tarefas para os GAPs existentes.

O servidor reutiliza a leitura de gap.json, jira-reference.json, do plano Markdown
e de tarefas.json. As ações chegam ao agente pelo wait_factory_wizard_message
e a aba recebe avisos de atualização pela mesma conexão local. As regras de
gravação no Jira, no SAP e nas tarefas seguem AGENTS.md.

Os componentes de tarefas e prévia Markdown são compartilhados. A pasta
src/control-tower concentra a apresentação, o estado de navegação e o acesso
aos dados da Control Tower.

Com as dependências instaladas, execute **npm run build** nesta pasta e
reinicie o MCP **komatsu-factory-wizard** no Cursor.
