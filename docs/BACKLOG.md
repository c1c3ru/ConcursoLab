# Backlog inicial

Prioridade P0 = bloqueador do MVP; P1 = essencial depois da base; P2 = posterior. As issues GitHub são a fila viva. Estado inicial: não implementado.

| ID | Prioridade | Entrega | Dependência |
|---|---|---|---|
| CL-001 | P0 | ADR de arquitetura e governança CI | — |
| CL-002 | P0 | Onboarding e máquina de estados — TI exclusiva | CL-001 |
| CL-003 | P0 | Motor de planejamento explicável por especialidade/edital | CL-002 |
| CL-004 | P0 | Catálogo de TI, edital versionado e proveniência/licença | CL-001 |
| CL-005 | P0 | Sessão de prática e correção | CL-004 |
| CL-006 | P1 | Revisão espaçada com relógio testável | CL-005 |
| CL-007 | P1 | Painel de evolução, acertos e constância | CL-005, CL-006 |
| CL-008 | P0 | Conta, autorização, privacidade e exclusão | CL-001 |
| CL-009 | P1 | QA ponta a ponta, acessibilidade e piloto | CL-002–008 |

## Pesquisa (REA)

| ID | Prioridade | Entrega | Issue |
|---|---|---|---|
| REA-03 | P1 | Bifurcações do onboarding, recorte TI | #10 |
| REA-04 | P2 | Captura de rede e cobertura estática | #11 |
| REA-05 | P1 | Consolidação da arquitetura e rastreio até requisitos | #12 |
| REA-06 | P2 | Área do aluno, bloqueada até autorização | #13 |

O recorte curricular é exclusivamente TI. CL-002 fixa a carreira; CL-003 considera cargo e edital versionado (incluindo ausência de edital); CL-004 mantém tópicos específicos e comuns pertinentes, com fontes oficiais e questões de direitos verificados. CL-005–009 conservam suas dependências e passam a usar fixtures de TI. Não promover as projeções de tempo da referência a um algoritmo próprio comprovado. Documentar cada decisão e conferir o backend por testes próprios. Priorizar do simples ao complexo sem duplicar branches/issues.
