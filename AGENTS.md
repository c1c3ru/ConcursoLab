# AGENTS.md — ConcursoLab

## Escopo
Construir produto original de preparação exclusivamente para concursos de TI. Matérias comuns entram somente quando pertinentes a um cargo de TI; não adicionar carreiras externas à TI. Usar editais oficiais, distinguir cargo, especialidade e conteúdo programático e versionar a proveniência. Não copiar código, marca, questionários, questões, imagens, bancos de dados ou ativos de terceiros. Pesquisa externa documenta aspectos observáveis, não licença nem backend confirmado. Nunca contornar login/paywall ou usar credenciais de terceiros.

## Fluxo de engenharia
- Antes de começar, conferir issue, PR, branch e trabalhos concorrentes. Criar branch isolada, especificação/critério de aceite e plano pequeno.
- No código, TDD com RED/GREEN, Clean Code, SOLID quando úteis, validação de entradas e segurança por padrão. Manter escopo cirúrgico.
- Proteger testes existentes: alterações de teste só com justificativa explícita na issue/PR, sem enfraquecer asserções para esconder falhas. Quando implementar testes de regressão, demonstrar que detectam o defeito.
- Executar testes relacionados e suíte aplicável em cada mudança; registrar resultados reais, falhas, skips e limites. Docs sem código = NOT_APPLICABLE; pedido de pressa não dispensa testes.
- Classificar risco R0–R4. Segredos fora do Git; dependências fixadas, escaneadas e atualizadas com evidência de compatibilidade. CI deve falhar diante de testes quebrados ou ausentes.
- Review independente antes de merge de implementação relevante. CI verde não equivale a aceite em dispositivo ou produção. Sem merge/deploy sem autorização aplicável.
- Atualizar documentação e issue, referenciar commit e PR; fechar somente após aceite e integração verificáveis.

## Segurança e dados
Minimização, autorização server-side, isolamento de sessões, proteção contra injeções, rate limits e logs sem dados pessoais/credenciais. Questões e explicações precisam de fonte e licença verificadas. Fixtures sintéticas e dados privados permanecem fora de commits públicos.

## Layout e UX
PT-BR padrão, design próprio, responsividade, teclado, focus states, feedback não técnico, estados vazios/erro/carregando, acessibilidade testável. Não prometer resultados de aprovação.
