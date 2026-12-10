# ATC — GAP020

Sistema `KOMATSU_DS4_100`. Worklist `002248379B461FE1BD808891A129104C`, lida com `adt_read_atc_results` em 09/12/2026, depois do ajuste pedido na tarefa 4.1.

Objetos: `ZMMR_FORECAST_SEMANAL`, `ZMMT_GAP020_EMP`, `ZMMT_GAP020_TPO`, `ZMMT_GAP020_AMB`, `ZMME_FOREC_CODE`, `ZMME_DIR_PATH`, `ZMME_FORECAST_WKS`.

| Prioridade | Quantidade |
|---|---|
| P1 | 0 |
| P2 | 0 |
| P3 | 3 |
| P4 | 0 |

O programa e os três elementos de dados não geraram achado. Os testes unitários do programa passaram 9/9.

## O que saiu

Os 14 P2 do programa foram tratados sem mudar a regra de negócio: `WHERE` nas leituras SM30 de tipo e empresa, subconsulta no lugar de `FOR ALL ENTRIES` em item, divisão, preço e histórico, um `CATCH` com leitura da exceção, `DATE_INVALID` em `DATE_GET_WEEK`, e o teste de idioma passando a língua no método em vez de gravar `SY-LANGU`.

Os 93 P3 de literal sem elemento de texto saíram com `##NO_TEXT` em cada rótulo. Os rótulos continuam nas constantes PT e EN.

## P3 que ficou

Um aviso em cada tabela SM30: buffer inicial com classe de entrega C. A classe C permanece, porque a tabela é de customizing. A anotação de buffer completo no fonte da tabela não ficou gravada: a releitura do dicionário volta sem ela. O ajuste desse buffer é técnico, na SE11.

## Leitura

O resumo imediato do `adt_run_atc` desta execução veio com zero achados. A worklist é a que traz os 3 P3 acima.

## Reexecução da tarefa 4.2

Worklist `002248379B461FE1BD80E2997CD8504C`, lida com `adt_read_atc_results` em 09/12/2026. P1 0, P2 0, P3 3, P4 0. O programa e os elementos de dados continuam sem achado.

Não há prioridade 1 nem 2 para corrigir. Os três P3 permanecem, um em cada tabela SM30 (`ZMMT_GAP020_EMP`, `ZMMT_GAP020_TPO`, `ZMMT_GAP020_AMB`): tipo de armazenamento do buffer inicial com classe de entrega C.

Justificativa: a classe C fica, porque as três tabelas são de customizing e a manutenção é pela SM30. Trocar a classe mudaria o papel da tabela. A anotação de buffer completo no fonte do dicionário não persiste: a releitura volta sem ela. O ajuste do buffer é técnico, na SE11, e fica fora desta correção.
