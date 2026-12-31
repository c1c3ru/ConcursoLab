# Backlog inicial

Prioridade P0 = bloqueador do MVP; P1 = essencial depois da base; P2 = posterior. As issues GitHub são a fila viva. Estado inicial: não implementado.

| ID | Prioridade | Entrega | Dependência |
|---|---|---|---|
| CL-001 | P0 | ADR de arquitetura e governança CI | — |
| CL-002 | P0 | Onboarding e máquina de estados | CL-001 |
| CL-003 | P0 | Motor de planejamento explicável | CL-002 |
| CL-004 | P0 | Catálogo de questões e proveniência/licença | CL-001 |
| CL-005 | P0 | Sessão de prática e correção | CL-004 |
| CL-006 | P1 | Revisão espaçada com relógio testável | CL-005 |
| CL-007 | P1 | Painel de evolução, acertos e constância | CL-005, CL-006 |
| CL-008 | P0 | Conta, autorização, privacidade e exclusão | CL-001 |
| CL-009 | P1 | QA ponta a ponta, acessibilidade e piloto | CL-002–008 |

Não promover as projeções de tempo da referência a um algoritmo próprio comprovado. Documentar cada decisão e conferir o backend por testes próprios. Priorizar do simples ao complexo sem duplicar branches/issues.
