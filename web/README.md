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
