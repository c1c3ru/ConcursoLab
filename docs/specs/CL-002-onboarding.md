# CL-002 — Perfil de estudo de TI

Risco R2 · [issue #2](https://github.com/c1c3ru/ConcursoLab/issues/2) · dependência CL-001.

## Critérios e decisões

O fluxo é independente, restrito a TI e não exige conta. A máquina de estados aceita apenas eventos da etapa atual. Escolaridade → trilha → objetivo (pré-edital ou referência informada) → região opcional → banca opcional → experiência → minutos/dia → resumo. Voltar preserva respostas; uma troca de escolaridade com especialidade selecionada exige nova confirmação e limpa a referência de edital, sem bloquear o estudo. TI geral permanece compatível. Troca de trilha invalida a referência antiga, mas preserva preferências de região/banca. Pré-edital limpa a referência; edital conhecido não avança sem referência (até 160 caracteres). Referência escrita pelo candidato não comprova existência, currículo nem elegibilidade. CL-004 deve oferecer seleção de editais versionados, e CL-003 usará o perfil para gerar o plano.

Busca local por nome/sigla sem acentos; catálogo estático não depende de requisição, logo não simula carregamento de rede ou erro de servidor. Enquanto lê o perfil local, exibe carregamento; armazenamento indisponível informa perda possível de persistência sem impedir o fluxo. Estado vazio da busca e escolha anterior fora do filtro são explícitos. A interface usa controles nativos, foco na etapa, rótulos e progresso. Rascunho versionado em localStorage, limitado aos campos do perfil, revalidado na recarga; nada enviado ao servidor. Recomeçar substitui o perfil. Não coletar identificadores, credenciais ou dados pessoais no campo de edital.

## Proveniência do catálogo

Normalização própria com base no PRD e nas fontes de [REA-03-TI](../research/REA-03-TI.md), sem replicar a taxonomia do produto de referência:
- TJPB/FGV: analista, desenvolvimento, banco de dados, infraestrutura, governança, segurança, IA e dados.
- TCE/RN/Cebraspe: desenvolvimento, inteligência, infraestrutura, redes, segurança e suporte.
- TCE/PE/FGV: governança, serviços, segurança, privacidade e cloud.
- CGU/Cebraspe: auditoria de TI, dados, infraestrutura, desenvolvimento.
- TI geral e técnico/suporte são categorias de preparação, não nomes universais de cargos. A lista inicial de bancas é editável e não exaustiva; "Outra banca" e "Sem preferência" evitam presumir disponibilidade de questões. Região inclui 27 UFs mais nacional; não corresponde a um edital específico.

## Verificação

Testes unitários de transição, rejeição de campos/eventos indevidos, busca, revalidação e restauração; cenários Playwright mobile (360 px, teclado, busca vazia, retorno, revalidação, persistência/recomeço e overflow) e desktop (referência obrigatória e volta). Rodar `npm ci --strict-peer-deps`, lint, tipagem, unitários, build, smoke, auditoria; `npx playwright install --with-deps chromium` e `npm run test:e2e` em ambiente com Chromium. Não modificar asserções existentes. Os testes E2E foram escritos antes da tela, porém a instalação local do Chromium retornou HTTP 403 no CDN do Playwright; execução em CI necessária para validar os dois cenários. Sem leitor de tela real, autenticação, plano ou deploy neste PR. Revisão independente e integração antes de fechar.
