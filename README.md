# ConcursoLab

Plataforma independente para preparação exclusivamente para concursos públicos de Tecnologia da Informação (TI), com planejamento de estudos, prática por questões, revisão e indicadores de evolução.

## Estado atual

**Fase 1 — base executável.** A stack está decidida: Next.js App Router + React + TypeScript, ver [ADR-001](docs/architecture/ADR-001.md) e [web/README.md](web/README.md). O esqueleto em `web/` abre uma home própria em PT-BR e expõe apenas a rota de bootstrap `/api/health`; ainda não há banco, login, questões, plano ou prática. PostgreSQL e Better Auth estão previstos na arquitetura, não provisionados. O domínio será implementado em módulos TypeScript por capacidade, um por issue, sem lógica de regras no navegador. A investigação funcional utiliza apenas informações e interface públicas de referência; código, marca, conteúdo e ativos de terceiros não integram este projeto.

- [Decisão de arquitetura ADR-001](docs/architecture/ADR-001.md)
- [Relatório REA 01: superfície pública](docs/research/REA-01.md)
- [Relatório REA 02: jornada de onboarding](docs/research/REA-02.md)
- [Relatório REA 03: trilhas de TI e recorte curricular](docs/research/REA-03-TI.md)
- [Complemento do REA 03: escolaridade, projeção e persistência](docs/research/REA-03-TI-complemento.md)
- [PRD inicial](docs/PRD.md)
- [Plano de desenvolvimento](docs/BACKLOG.md)
- [Práticas de engenharia e qualidade](AGENTS.md)
- [CI e segurança inicial](docs/CI.md)

## Objetivos do MVP

- Perfil e objetivo do candidato de TI, cargo, especialidade, região, banca, edital e disponibilidade.
- Plano de estudos explicável e ajustável.
- Questões de TI e de matérias comuns exigidas em editais de TI, próprias ou com direitos de uso verificados, com feedback pedagógico.
- Revisão espaçada e painel de desempenho com dados reais.
- Autenticação segura, privacidade LGPD e acessibilidade desde o início.

## Desenvolvimento

A implementação segue SDD, TDD, integração contínua e revisão independente. Sem aceite por mera inspeção estática, sem merge de alterações relevantes antes dos checks, sem deploy automático de produção. Para rodar a base, ver [web/README.md](web/README.md).

Veja a [fila de issues](https://github.com/c1c3ru/ConcursoLab/issues).

## Licença

A licença de distribuição do código e dos materiais será definida pelo mantenedor. Visibilidade pública não implica licença de reutilização. Dados, questões e imagens exigem proveniência e direitos próprios.
