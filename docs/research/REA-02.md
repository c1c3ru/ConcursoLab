# REA — Boa Resposta | Fase 2: onboarding público

**Data:** 31/12/2026. **Alvo:** https://www.boaresposta.app/comecar  
**Método:** navegação funcional observada pelo navegador, correlacionada com as 21 chaves estáticas da Fase 1. Perfil fictício de teste, sem cadastro, credenciais, conteúdo protegido ou acesso à área interna. Não é uma captura REA de rede.

## 1. Caminho observado

A entrada pelo botão da página inicial passa por 14 estados públicos em um fluxo específico. Os nomes de estado abaixo correspondem ao parâmetro `step` observado, exceto a tela inicial da rota `/comecar`.

| Estado | Função e resultado observado |
|---|---|
| Entrada | Apresenta a personalização e permite começar. |
| `education` | Escolaridade: fundamental, médio, superior; teste escolheu superior. |
| `career` | 13 opções de carreira, incluindo alternativa indecisa; teste TI. |
| `track` | Seis trilhas específicas para TI, incluindo uma generalista; teste desenvolvimento de sistemas. |
| `state` | Nacional ou escolha de estado; teste escolheu a segunda opção. |
| `state-pick` | Lista com 27 unidades federativas e pesquisa; busca parcial `pern` retornou Pernambuco. |
| `board-intent` | Seleção automática sugerida ou banca conhecida; teste escolheu banca conhecida. |
| `boards` | Estado de carregamento seguido de lista pesquisável de bancas; pesquisa `FGV` manteve a opção correspondente e a alternativa “Outra”. |
| `experience` | Três níveis de experiência em concursos; teste sem experiência prévia. |
| `pain-points` | Cinco dificuldades de estudo, seleção única; teste falta de tempo. |
| `encouragement` | Mensagem contextual de incentivo relacionada à dificuldade escolhida. |
| `study-time` | Cinco faixas: 30 min, 1 h, 2 h, 3 h, 4 h ou mais. |
| `practice` | Projeção de volume de prática no tempo; não mostrou questão interativa. |
| `signup` | Cadastro necessário para conhecer o plano e efetivamente iniciar a prática. Nenhuma opção de cadastro foi acionada nesta rodada. |

Na Fase 1, a tela adicional `signup-email` também foi observada, sem envio de formulário. Total acumulado: 15 das 21 chaves declaradas, considerando a entrada como `welcome`. Os outros seis estados permanecem **apenas estáticos/não percorridos**: `general-career`, `track-follow-up`, `general-track`, `general-state`, `general-board`, `processing`.

## 2. Regras de UX confirmadas

- Escolhas de perfil são de seleção única com controle acessível do tipo radio.
- O avanço fica desabilitado antes de escolher uma opção e é habilitado após a escolha.
- As listas de estado e banca permitem filtrar por texto; a banca possui uma opção alternativa para itens não listados.
- A trilha depende da carreira escolhida; escolher estado/banca específica abre subetapas correspondentes.
- Voltar pelo navegador de `practice` para `study-time` manteve a escolha de 30 minutos marcada. Foi possível alterá-la para 1 hora e prosseguir. Persistência após fechar navegador e em outros dispositivos **não testada**.
- A configuração do perfil e estimativa acontece antes de pedir identidade. O plano final não foi mostrado sem cadastro.

## 3. Projeção de volume (teste diferencial)

| Tempo diário | Dia 1 | Dia 2 | Um mês | Três meses |
|---|---:|---:|---:|---:|
| 30 minutos | 20 | 40 | 600 | 1.800 |
| 1 hora | 40 | 80 | 1.200 | 3.600 |

A duplicação do tempo duplicou todos os números mostrados. Esses dois pontos são compatíveis com a hipótese de 40 questões/hora e períodos de 30 e 90 dias. **É uma projeção de engajamento**, não uma medição de desempenho, garantia de aprendizagem ou comprovação do algoritmo de recomendação. Não extrapolamos a fórmula para escolhas não testadas.

## 4. Especificação independente sugerida

Para projeto próprio, o onboarding pode ser implementado como máquina de estados finitos com id do passo, opções, validação, próximo passo condicional e retorno preservando dados. Um catálogo de carreiras/trilhas, lista de estados e bancas, experiência, dificuldade e tempo alimentaria um planejador com regras próprias e explicáveis. Um estimador de volume deve ser separado da pontuação real e do progresso comprovado.

Critérios de aceite sugeridos:
- bloquear avanço sem resposta obrigatória;
- carregar apenas trilhas compatíveis com a carreira;
- permitir seleção nacional/genérica sem campo artificial obrigatório;
- filtrar listas pesquisáveis e tratar carregamento, vazio, falha e alternativa;
- manter seleção ao voltar e recalcular a projeção ao alterar tempo;
- não exigir cadastro para a etapa pública; nenhuma identidade enviada sem consentimento;
- usar design, textos, materiais e algoritmos próprios, não copiar elementos proprietários.

## 5. Limites e próxima fase

O passo “practice” mostrado no fluxo era uma projeção, e não a prática propriamente dita. Ausência de sessão autorizada impede verificar a experiência interna de questões, explicações, revisões, ranking, painel, planos e backend. A próxima fase pode mapear as outras bifurcações públicas ou, com autorização do usuário para uma conta própria, percorrer as funcionalidades gratuitas reais. Não usar credenciais de terceiros nem coletar questões em massa.

Relatório anterior: REA-BoaResposta-01.md. Referência: [Página inicial](https://www.boaresposta.app/) e [onboarding público](https://www.boaresposta.app/comecar).
