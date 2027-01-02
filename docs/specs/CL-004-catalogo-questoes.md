# CL-004 — Catálogo de questões e proveniência

Risco R2 · [issue #4](https://github.com/c1c3ru/ConcursoLab/issues/4) · depende de CL-001. Complementa o PR #18, que cataloga provas oficiais e extrai questões dos PDFs.

## Fluxo

```text
PDF oficial -> extrair_questoes.py (PR #18) -> fromExtraction -> rascunho
rascunho + matéria, assunto, explicação, direitos e revisão -> importQuestions -> publicável
publicável -> GET /api/questions (sem gabarito)
```

## Regras

- **Importação:** só entra registro completo. Cada recusa traz o campo e o motivo. Campos desconhecidos são recusados.
- **Direitos:** base `own`, `authorized` ou `licensed`, com comprovação. Estar disponível na internet não é base de uso. Mídia exige direitos próprios e descrição.
- **Revisão humana:** autor e data obrigatórios. Uma questão extraída de PDF nunca é publicável diretamente.
- **Extração:** anuladas e questões com alerta são puladas e listadas.
- **Duplicatas:** conteúdo igual com a mesma resposta mantém a primeira, mesmo com alternativas em outra ordem. Resposta divergente ou id repetido recusa todas as envolvidas.
- **Consulta:** filtros por trilha, matéria, assunto, banca, nível e ano; página de 1 a 100, ordenada por id. O cursor é o último id recebido.
- **Gabarito:** a saída pública é uma lista explícita de campos, sem resposta, explicação, direitos ou revisão. Parâmetros fora da lista, como `answer`, recebem 400.

## Limites

- O catálogo publicado está **vazio**. `web/app/catalog/store.ts` é temporário até o PostgreSQL do ADR-001.
- A taxonomia é recebida por parâmetro. Falta defini-la a partir de editais, com a fonte de cada item, e alinhá-la aos ids do motor de plano (PR #22).
- Faltam edital, retificação e tópico curricular vinculados à questão.
- `importQuestions` verifica se há comprovação registrada, não se ela é verdadeira.
- A correção após a resposta pertence à CL-005.

## Verificação

`npm test`, `npm run lint`, `npm run typecheck`, `npm run build` e `npm run test:smoke`, com Node 24.24.0. Só há conteúdo sintético nos testes.
