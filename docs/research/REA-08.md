# REA 08 — ConcursoLab: área interna autenticada (processing, painel, prática, plano, paywall)

**Data:** 02/01/2027, 14:04–14:11 -03. **Alvo:** https://www.boaresposta.app/app
**Método:** navegação funcional observada em navegador interativo, com a conta própria do usuário (criada por ele minutos antes, e-mail pessoal, login por código). Sem pagar nada, sem assinar Premium, sem responder questões, sem escrever redação, sem alterar o plano. Nenhuma coleta de questões.
**Continuação de:** REA-07 (REA público encerrado). Esta é a primeira fase autenticada.

## 1. Resultado em uma linha

**A área interna está mapeada; o `processing` continua sem ser visto** [Seguro]. O login por e-mail funcionou (código de 6 dígitos), a conta abriu direto em `/app`, e o plano já existia — por isso não houve tela de geração de plano. Cobertura sem mudança: **20/21**. A fronteira grátis vs Premium está registada com os pontos exatos onde aparece.

## 2. Login — o que funcionou e o que não funcionou

- **E-mail + código: funciona.** `/entrar/email` pede só o e-mail, envia um código de 6 dígitos e entra com ele. Não pede senha nesta etapa.
- **Google: recusado pelo Google.** A tentativa com "CONTINUAR COM GOOGLE" levou a accounts.google.com, que recusou ("Esse navegador ou app pode não ser seguro") — sem conta salva nem seletor. O fluxo foi abandonado por instrução e o login seguiu por e-mail. [Seguro que a recusa foi do Google neste navegador; noutro navegador pode comportar-se de outra forma.]

## 3. Processing — não observado

Ao abrir `/comecar` já logado, o site apenas carregou e redirecionou direto para `/app` — sem tela de geração de plano, sem tempo de espera, sem mensagem de fim. O plano já existia (criado na conta minutos antes), por isso **não há evidência aqui de como é o `processing` nem de quanto dura** [Seguro]. Para o ver seria preciso um perfil novo ou uma regeneração do plano — o que não foi feito nesta sessão, para não alterar os dados do usuário.

## 4. Mapa da área interna (tudo em /app)

Barra inferior: TREINAR, APRENDER, RANKING, MAIS.

| Secção | O que foi visto (resumido) |
|---|---|
| Treinar (`/app`) — painel | "Treino rápido" (bloco de 5 questões), "Caderno de revisão" (vazio), abas "Suas matérias" e "Assuntos", link "GERENCIAR PLANO", cartões por matéria: Língua Portuguesa, Raciocínio Lógico Matemático, Noções de Direito Administrativo e Tecnologia da Informação. Topo: sequência 0, moedas 0, 0 pontos. |
| Prática (`/app/treinar/<materia>?rapido=1`) | Cabeçalho com matéria, "NV 1", cronômetro (ex.: 15:00), botão de sair; texto-base e enunciado, opções "Certo / Errado" (estilo CEBRASPE — a questão vista era de banca CEBRASPE 2025, conteúdo não copiado), "QUESTÃO 1 DE 5", "ANTERIOR"/"PRÓXIMA", barra de andamento, "FINALIZAR", dica de arrastar para destacar o texto. Nenhuma questão respondida. |
| Assuntos (`/app/assuntos`) | Lista de assuntos por matéria, cada um com total de questões, botão "COMEÇAR" e acerto por assunto — todos com cadeado (ver §5). |
| Aprender (`/app/aprender`) | "Aprenda do zero" — lições curtas por matéria, progresso 0%, filtros "Recomendadas"/"Todas". "COMEÇAR" abre introdução em 7 etapas (`/app/aprender/comecar`); etapa 1 explica as lições; etapa 2 pede as matérias (todas já marcadas, com nível e assuntos). Parado na etapa 2, sem concluir. |
| Ranking (`/app/ranking`) | "Meu ranking": posição #--, "Novato 0/50 XP", 0 pontos, 0 questões; abas "Geral" e "Minha turma" (turma vazia, convite com link). O restante do ranking não apareceu. |
| Redação (`/app/redacao`) | Nota média –/10, "0 redações enviadas", aviso de que as correções usam o método ENEM; "ESCREVER REDAÇÃO" (diálogo: "Escrever no app" ou "Enviar foto ou PDF") e "ENVIAR REDAÇÃO". Editor (`/app/redacao/escrever?modo=texto`): escolha de tema, estrutura Introdução / Desenvolvimento 1 / Desenvolvimento 2 / Conclusão, contador de 0/900 palavras, mínimo de 100. Nada escrito. |
| Plano (`/app/plano`, via "GERENCIAR PLANO") | "Trilha TI Analista de TI", 5h/semana, 25 semanas (20/01/2027–31/07/2027), 125h, nível Iniciante, 28h de revisões, 7 revisões/semana; "O que vamos estudar" com as 4 matérias e horas/semana; Bancas: AMEOSC, CEBRASP (grafia como exibida — provável gralha de CEBRASPE, que também aparece na lista), CEBRASPE, FCC, FGV, FUNDEP, IBFC, IDECAN, Instituto AOCP, Quadrix, VUNESP; Escolaridade: Superior; "Preferências do treino": Todas · 5 por bloco; "Revisão": ciclo de 5 dias (1, 3, 7, 15, 30 dias), "Revisão espaçada — Baseada na curva do esquecimento". Botão "EDITAR PLANO" (não usado). |
| Estatísticas (`/app/estatistica`, via MAIS → "MÉTRICAS") | "Visão geral do desempenho", abas "Visão geral"/"Por matéria", "Total de questões 0", "Taxa de acerto —", "Taxa de erro —", gráfico de "Acerto (%)" por dia (vazio), "Ranking das matérias". |
| Caderno de revisão | Segundo o diálogo "Como funciona o caderno": questões erradas entram no caderno, voltam depois de um tempo e, ao acertar na revisão, saem dele; questões certas não entram. |

## 5. Fronteira grátis vs Premium — pontos exatos

- **Diálogo "Desbloqueie o Premium"** (ao tocar no cadeado de Estatísticas, e ao tocar em "VER PLANOS"): incluído no grátis — "Questões ilimitadas"; marcado como Premium — "Resoluções detalhadas", "Lições ilimitadas", "Estatísticas completas" e "Correções de redação". Botões "CONTINUAR" (não clicado) e "AGORA NÃO".
- **Assuntos:** tocar em "COMEÇAR" de qualquer assunto abre o diálogo "Treinar por assunto é Premium" ("Treine questões de um assunto específico com foco total"), com "VER PLANOS" (não clicado) e "AGORA NÃO". Os acertos por assunto também mostram cadeado.
- **Grátis na prática:** treino rápido por matéria (bloco de 5 questões) abriu sem paywall; a página de Redação e o editor com escolha de tema também abriram sem paywall — o envio/correção não foi testado e a tabela indica-o como Premium. Aprender mostra as lições e a introdução em 7 etapas sem paywall até à etapa 2; "Lições ilimitadas" consta como Premium na tabela.
- **Leitura para o ConcursoLab:** o grátis deles é "questões ilimitadas, mas sem resolução detalhada, sem treino por assunto, sem estatísticas completas e sem correção de redação". O nosso MVP (PRD v0.3) não promete nenhum desses quatro como grátis — coerente, mas vale decidir explicitamente o que o nosso grátis inclui antes de o prometer.

## 6. Defeito observado — rota de configurações não carrega

A rota `/app/configuracoes` (link "Configurações" do menu, "GERENCIAR PLANO — Assinatura, perfil e preferências") devolveu **"Página não encontrada"** ao ser carregada diretamente (duas tentativas); nas aberturas posteriores o menu MAIS listou apenas "REDAÇÃO" e "MÉTRICAS". A tela de gestão da assinatura **não foi alcançada** — não é um paywall, é uma rota que não carregou [Seguro que não carregou nestas tentativas; causa não verificada]. Consequência para o REA: o cancelamento/gestão da assinatura não foi observado.

## 7. Cobertura e limites

- **Cobertura sem mudança: 20/21.** `processing` continua o único estado não observado — agora por falta de ocasião (plano já existia), não por bloqueio de cadastro.
- Uma sessão, um navegador, conta própria do usuário, 02/01/2027 14:04–14:11 -03. Sem pagamento, sem assinatura, sem resposta a questões, sem envio de redação, sem alteração do plano, das matérias ou das questões. Sem coleta de questões, sem captura de rede, sem chamada fabricada a API.
- Textos da interface resumidos, não transcritos; nenhum conteúdo de questão copiado.
- Não verificado: envio/correção de redação, conclusão das 7 etapas de Aprender, funcionamento do treino após responder, ranking com outros usuários, gestão/cancelamento da assinatura.
- Nada aqui descreve backend, algoritmo de recomendação ou custos internos.

## 8. Próximos passos sugeridos

1. **Enviar este documento ao repo** como `docs/research/REA-08.md` (PR para aprovação, sem merge direto).
2. **Observar o `processing` sem estragar o plano dele:** só com uma decisão explícita — ou regenerar o plano na conta dele (altera os dados dele), ou criar um perfil de teste separado. Não fazer nenhuma das duas sem ele decidir.
3. Com a área interna mapeada, o REA está materialmente completo; o que falta é pontual (processing, envio de redação, gestão da assinatura). O próximo trabalho de produto é o ConcursoLab em si (CL-004 em curso, PR #27 draft).
