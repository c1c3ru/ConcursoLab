# ConcursoLab Web

Scaffold inicial, em português, sem autenticação, banco ou catálogo operacional. [Decisão arquitetura](../docs/architecture/ADR-001.md).

## Executar localmente

Node 24.24.0 e npm, a partir de `web/`:

```sh
npm ci --strict-peer-deps --no-audit --no-fund
npm run dev
```

Abra http://localhost:3000. Nenhum cadastro de referência ou conta externa é necessário. A rota `/api/health` informa somente disponibilidade do scaffold.

## Verificação completa

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:smoke
npm audit --audit-level=high
```

Os testes de smoke iniciam o build local em 127.0.0.1:39170 e encerram o processo. Use essa porta livre. O runner rejeita ausência de testes reais, todos pulados ou falhas. A auditoria de dependências necessita do registro npm; falhas não são ignoradas.

O `.env.example` reserva nomes vazios para CL-008; não é necessário preencher para rodar a base. Não registrar valores reais em Git. Não há deploy nem migração nesta fase.

### Onboarding (CL-002)

Com o servidor local iniciado, abra `/onboarding` (ou “Montar meu perfil” na home).
O rascunho permanece apenas no navegador; ver [especificação](../docs/specs/CL-002-onboarding.md).
Para E2E: `npx playwright install --with-deps chromium`, `npm run build` e `npm run test:e2e`.

### Plano de estudo (CL-003)

Conclua o onboarding para ver um ciclo provisório de TI, com divisão explícita do
tempo de prática, explicação e revisão. É possível editar disponibilidade e
objetivo sem refazer o perfil. Não há banco de questões, métricas reais nem
currículo oficial conectado nesta etapa. Ver [especificação](../docs/specs/CL-003-study-plan.md).

### Prática (CL-005)

A rota `/practice` resolve uma sessão curta e mostra a correção após cada resposta.
O catálogo real está vazio; para ver o fluxo com questões de demonstração:

```sh
CONCURSOLAB_DEMO=1 npm run dev
```

As sessões ficam na memória do servidor e somem quando ele reinicia. Ver
[especificação](../docs/specs/CL-005-sessao-pratica.md).
