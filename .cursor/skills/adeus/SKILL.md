---
name: adeus
description: >-
  Encerra o dia de trabalho em qualquer repositório: exporta a transcrição dos
  chats de hoje para a pasta de cada item mapeado (GAP, ticket, feature) no
  arquivo de mapeamento da raiz, faz commit de tudo que foi alterado e push.
  Pastas, nomes, branch e mensagem vêm do `config.json` da skill ou do
  `.cursor/adeus.json` do repositório. Use quando o usuário digitar /adeus,
  pedir para encerrar o dia, salvar o contexto dos chats, exportar transcrições
  ou fazer commit e push do repositório.
---

# /adeus — transcrições + commit + push

Fecha o dia: salva o contexto dos chats de hoje dentro da pasta de cada item de
trabalho e envia tudo para o remoto.

## 0. Configuração

Tudo que muda de projeto para projeto fica fora do script. Ordem de busca (a
primeira encontrada vale, mesclada sobre os padrões do script):

1. `--config <arquivo>`
2. `<repo>/.cursor/adeus.json` (override do repositório, útil quando a skill
   está instalada no nível do usuário em `~/.cursor/skills`)
3. `config.json` desta skill

Para ver a configuração efetiva (repositório, arquivo usado, branch, remoto):

```bash
node .cursor/skills/adeus/scripts/export_transcripts.mjs --print-config
```

| Chave | Significado | Placeholders |
|-----|-----|-----|
| `mappingFile` | Arquivo de mapeamento chat → item, relativo à raiz | — |
| `itemLabel` | Nome do item nas mensagens (`GAP`, `ticket`) | — |
| `itemGlob` | Onde achar a pasta do item quando o mapeamento não traz o caminho. `null` desliga | `{id}` |
| `transcriptDir` | Pasta das transcrições, relativa à pasta do item | — |
| `fileName` | Nome do arquivo do dia | `{id}`, `{slug}`, `{prefix}`, `{date}` |
| `prefixParts` | Quantas partes do `{slug}` entram no `{prefix}` (`EWM-021-FOR` com 2 → `ewm_021`) | — |
| `transcriptsRoot` | Pasta `agent-transcripts` fixa. `null` procura em todas de `~/.cursor/projects` | — |
| `assistantLabel` | Rótulo das respostas do agente no markdown | — |
| `git.branch` | Branch obrigatória. `null` usa a branch atual | — |
| `git.remote` | Remoto do pull/push | — |
| `git.commitMessage` | Primeira linha do commit | `{date}`, `{ids}` |

`{slug}` é o ID em minúsculas com tudo que não é letra ou número trocado por
`_`. `{prefix}` são as primeiras `prefixParts` partes do slug.

Para levar a skill a outro projeto: copiar a pasta `adeus/` inteira e ajustar o
`config.json` (ou criar o `.cursor/adeus.json` no repositório de destino).

## Escopo

- **Global** (padrão, `/adeus` sem item): exporta as transcrições de todos os
  itens mapeados e commita tudo que mudou no repositório.
- **Por item** (`/adeus GAP020 GAP019`, ou a ação de commit da Control Tower com
  `scope: "gaps"`): exporta só as transcrições dos itens pedidos e commita só
  as pastas deles. Skills, rules, commands e outros itens ficam fora do commit.

As diferenças do escopo por item estão marcadas em cada passo.

## 1. Mapeamento chat → item

O arquivo `mappingFile` fica na raiz, fora do versionamento (`.gitignore`), e é
gravado pelo agente quando o chat começa a trabalhar num item (a regra de
quando gravar fica no `AGENTS.md` ou nas rules do projeto). Uma entrada por par
chat + item:

```json
{
  "chats": [
    { "chat_id": "<uuid do jsonl>", "item_id": "EWM-021-FOR", "item_path": "CLIENTE/projetos/EWM-021-FOR__slug", "data": "2026-10-07" }
  ]
}
```

- Aceita também `gap_id`/`gap_path` ou `id`/`path` como nomes das chaves.
- Sem caminho, a pasta sai do `itemGlob`. Sem ID, o ID é o nome da pasta.
- Chat relevante = chat mapeado cujo JSONL foi modificado no dia. Vale para
  todos os itens do arquivo, não só para o chat em que o `/adeus` foi digitado.
- Chats do dia fora do mapeamento ficam de fora.

Se não houver mapeamento ou nenhum item tiver chat do dia, informar e seguir
para o commit (pode haver outras alterações).

## 2. Exportar as transcrições

Na raiz do repositório:

```bash
node .cursor/skills/adeus/scripts/export_transcripts.mjs
```

Se a skill estiver em `~/.cursor/skills`, rodar o script desse caminho com o
terminal na raiz do repositório (ou passar `--repo`).

O script:

- Descobre a raiz pelo `git rev-parse --show-toplevel` do diretório atual.
- Pega só os turnos do dia (data lida do `<timestamp>` de cada mensagem do
  usuário), então um chat que atravessa vários dias gera um arquivo por dia.
- Grava em `<pasta do item>/<transcriptDir>/<fileName>`, no formato
  `**User**` / `**<assistantLabel>**` do export do Cursor. Vários chats do
  mesmo item no mesmo dia vão para o mesmo arquivo, um bloco `## Chat <id>`
  por chat.
- Sobrescreve o arquivo do dia: rodar `/adeus` de novo no mesmo dia é seguro.
- Termina com a lista de itens exportados e a mensagem de commit sugerida.

Por item: acrescentar `--items GAP020,GAP019`. Só esses itens são exportados e
o `{ids}` do commit sugerido passa a ser a lista pedida.

Opções: `--date AAAA-MM-DD` (outro dia), `--dry-run` (só lista),
`--transcripts <pasta>` (pasta `agent-transcripts` específica),
`--repo <raiz>`, `--config <arquivo>`, `--print-config`.

Avisos `transcrição do chat ... não encontrada` indicam chat de outra máquina:
ignorar.

## 3. Commit

```bash
git rev-parse --abbrev-ref HEAD
git add -A
git status --short
git commit -m "<mensagem>"
```

- Com `git.branch` definido e branch atual diferente: parar e avisar o
  usuário. Não trocar de branch com alteração pendente.
- `git add -A` inclui tudo que foi alterado no dia, não só as transcrições.
  O `mappingFile` precisa estar no `.gitignore`; se aparecer no
  `git status`, tirar do stage e avisar.
- Antes do commit, conferir `git status --short` e não commitar credencial
  (`.env`, chave, senha, token). Se aparecer, parar e avisar.
- Mensagem: a linha sugerida pelo script (`git.commitMessage`) + uma linha por
  item com o resumo do que mudou (estágio, artefatos, transcrição).
- Nada para commitar: pular para o push (pode haver commit local pendente).

Por item, trocar o `git add -A` por:

```bash
git diff --cached --name-only
git add -A -- <pasta do item 1> <pasta do item 2>
git diff --cached --name-only
```

- Se já houver arquivo no stage fora das pastas pedidas antes do `git add`,
  parar e avisar: o commit levaria arquivos que o usuário não escolheu.
- Depois do `git add`, conferir que o stage só tem arquivos das pastas pedidas.
- O resto do repositório continua alterado e sem commit.

## 4. Push

```bash
git pull --rebase <git.remote> <branch>
git push <git.remote> <branch>
```

- Por item, usar `git pull --rebase --autostash` para preservar as
  alterações que ficaram fora do commit.
- Sem remoto configurado: avisar e encerrar depois do commit.
- Conflito no rebase: parar, mostrar os arquivos em conflito e perguntar ao
  usuário. Não usar `--force`.
- Push recusado por autenticação ou proteção de branch: informar o erro, sem
  tentar contornar.

## 5. Fechamento

Responder em uma frase: itens com transcrição exportada, hash do commit e
resultado do push. Mencionar só avisos ou erros relevantes.
