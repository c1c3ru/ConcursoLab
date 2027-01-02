# CL-005 — Sessão de prática e correção

Risco R2 · [issue #5](https://github.com/c1c3ru/ConcursoLab/issues/5) · depende de CL-004.

## Regras

- **Sessão:** 5 questões por padrão, no máximo 10, sorteadas sem repetição e filtradas pela trilha do perfil, se houver. O servidor guarda uma cópia das questões: mudar o catálogo não altera a correção em andamento.
- **Identificação:** código aleatório de 256 bits em cookie HttpOnly e SameSite=Strict, com Secure em HTTPS. Não identifica a pessoa. Expira em 24 horas.
- **Tentativa:** uma por questão, na ordem da sessão. Reenviar a mesma resposta devolve o mesmo resultado (200). Trocar a resposta após a correção é recusado (409) e vale a primeira.
- **Gabarito:** correção no servidor. Resposta, explicação e fonte só são enviadas para questões já respondidas, com a versão usada.
- **Retomada:** recarregar a página abre a próxima questão sem resposta; as correções anteriores aparecem no resultado final.

| Rota | Uso | Respostas |
|---|---|---|
| `GET /api/practice/session` | Retomar | 200, com `session` nula se não houver |
| `POST /api/practice/session` | Iniciar; substitui a anterior | 201, 400, 403, 404 `no-questions` |
| `POST /api/practice/answers` | Responder | 201, 200, 400, 403, 404 `session-lost`, 409 |

## Demonstração

`CONCURSOLAB_DEMO=1` habilita 5 questões escritas para o projeto, somente enquanto não houver questões publicadas. A tela avisa que não têm revisão. Um teste garante que elas não passam pela importação do catálogo sem revisão humana.

## Limites

- **Memória do servidor:** até 1.000 sessões; a mais antiga é descartada no limite. Reiniciar apaga tudo e não funciona com mais de uma instância. A interface `SessionStore` será trocada pelo PostgreSQL do ADR-001, com restrição única por sessão e questão.
- Não há limitação de taxa por cliente. Necessária antes de publicar.
- Sem conta não há histórico entre sessões, o que limita a revisão (#6) e o painel (#7).
- Acessibilidade testada: teclado, foco, nomes dos elementos e largura de 360 px. Falta avaliação com leitor de tela e auditoria automática de contraste.

## Verificação

`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:smoke` e `npm run test:e2e`.
