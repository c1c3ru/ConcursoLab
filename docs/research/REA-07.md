# REA 07 — ConcursoLab: resto dos follow-ups da PF e o que vem depois de board-intent

**Data:** 02/01/2027, 08:44–08:45 -03. **Alvo:** https://www.boaresposta.app/comecar
**Método:** navegação funcional observada em navegador interativo, com cliques em cada opção e em CONTINUAR, sem criar conta, sem enviar formulário, sem clicar em cadastro Google/e-mail, sem coletar questões. Perfil fictício de teste.
**Continuação de:** REA-06 (os 5 fluxos PF/Receita/INSS → `board-intent`). Faltavam os 3 follow-ups da PF não percorridos e o passo seguinte a `board-intent`, que até aqui nunca tinha sido atravessado.

## 1. Resultado em uma linha

**Mapa de follow-up da PF completo: os 5 cargos vão para `board-intent`** [Seguro]. E, pela primeira vez, o caminho depois de `board-intent` foi percorrido: com "Deixa com vocês!" vai para `general-board` → `experience`; com "Já sei a minha banca" vai para `boards`, com busca e lista longa de bancas. Nenhum fluxo chegou a `signup` nesta rodada. Cobertura sem mudança: **20/21** — `processing` continua o único estado não observado.

## 2. Follow-ups da PF — os 3 que faltavam

Sempre com "Tenho ensino superior" → Policial → Polícia Federal.

| Follow-up | Destino | Observação |
|---|---|---|
| Papiloscopista | `board-intent` | Tela de banca, "Deixa com vocês!" vinha marcada |
| Área administrativa | `board-intent` | Mesma tela de banca |
| Qualquer cargo policial! | `general-track` → `board-intent` | `general-track` é tela intermediária sem opções, só CONTINUAR ("Boa! Mais portas abertas pra você — Seu plano junta o que mais cai nas provas dessa área…"), e daí vai para `board-intent` |

Com o REA-06 (Agente, Escrivão, Delegado → `board-intent`), **os 5 cargos da PF estão mapeados e todos terminam em `board-intent`** [Seguro].

**Rota nova:** "Qualquer cargo policial!" é o primeiro caso observado em que `general-track` é alcançado a partir de um follow-up de cargo específico — no REA-03 ele vinha da preparação geral de TI (`track` → `general-track` → `state`). E a saída também difere: aqui `general-track` → `board-intent`, sem passar por `state`; no REA-03 era `general-track` → `state`. A saída de `general-track` depende do contexto, não é fixa [Seguro que difere; regra exata não verificada].

## 3. Depois de board-intent — percorrido pela primeira vez

Fluxo completo: Superior → Policial → PF → Agente.

| Escolha em `board-intent` | Caminho | O que aparece (resumido) |
|---|---|---|
| "Deixa com vocês!" + CONTINUAR | `board-intent` → `general-board` → `experience` | `general-board`: intermediária sem opções, só CONTINUAR ("Pode deixar com a gente! Escolhemos as bancas que mais aplicam provas como a sua…"). `experience`: "Você já fez alguma prova de concurso?" — "Nunca fiz" vinha marcada, "Fiz uma ou duas vezes", "Já fiz várias vezes". Nenhum dos dois é `signup`. |
| "Já sei a minha banca" + CONTINUAR | `board-intent` → `boards` | "Qual é a banca da sua prova?" — campo de busca "Buscar banca" e lista longa de bancas em botões de rádio, mais "Outra — Minha banca não está na lista." Nada selecionado, CONTINUAR desabilitado. Parado aqui, sem selecionar nada. |

**Corroborações, não novidades:** `general-board` e `experience` já tinham sido percorridos no REA-03 (trilha de TI, banca desconhecida: `board-intent` → `general-board` → `experience`); aqui confirma-se o mesmo caminho para trilhas policiais. `boards` já tinha sido observado no REA-02 (com busca por FGV); aqui confirma-se o acesso a partir de trilhas policiais e regista-se a lista observada: dezenas de bancas — entre elas QUADRIX, CEBRASPE, FUNDATEC, VUNESP, FGV, CONSULPLAN, FCC, IDECAN, AOCP, IBFC, CESGRANRIO, CONSULPAM e CEV UECE (as duas últimas relevantes para o Ceará) — mais a opção "Outra". Não se transcreve a lista completa; o que importa para o ConcursoLab é que o catálogo de bancas é longo e pesquisável, com alternativa explícita.

## 4. Perfil herdado — o que vinha marcado, e o que isto prova

No início desta sessão, `education` vinha com "Tenho ensino superior" marcado, mas `career` vinha com **"Administrativa"** — não "Policial", como o perfil herdado descrito na tarefa previa. Clicou-se explicitamente em "Policial". Depois da troca de carreira, `track` abriu **totalmente limpo** (nada marcado, CONTINUAR desabilitado — o "Polícia Federal" herdado não estava marcado) e `track-follow-up` também abriu **totalmente limpo** (o "Delegado" herdado não estava marcado).

Isto reforça duas regras já anotadas e agora vistas pela terceira vez em sessões diferentes: **trocar de carreira limpa a trilha seguinte** [Seguro], e **o estado herdado entre sessões não é fiável como ponto de partida** — varia sem aviso (no REA-06 a sessão abriu com Policial/PF/Delegado marcados; aqui abriu com Administrativa e trilha limpa). Qualquer conclusão de rota deve assentar nos cliques desta sessão, não no que vinha marcado.

## 5. Variação de texto — terceira variante confirmada

O texto de `board-intent` nesta sessão ("Sua prova tem banca? — Vamos usar as questões no estilo da banca que mais cai na sua prova. Não sabe qual é? Sem problema: a gente escolhe por você.") é uma **terceira variante distinta** das vistas no REA-04/05 e no REA-06 [Seguro que varia; causa não verificada — conteúdo dependente do caminho ou variantes A/B]. A regra R5 do PRD v0.3 (PR #26 — textos fixos por passo e versão, sem variantes silenciosas) ganha aqui a sua terceira evidência.

## 6. Cobertura e limites

- **Cobertura sem mudança: 20/21.** Nenhum estado novo; `processing` continua inacessível antes do cadastro.
- Uma sessão, um navegador, 02/01/2027 08:44–08:45 -03. Sem conta, sem envio de formulário, sem chamada fabricada a API, sem coleta de questões, sem captura de rede.
- Textos da interface resumidos, não transcritos; a lista de bancas é resumida por contagem e exemplos, não transcrita.
- O caminho depois de `experience` (`pain-points` → `encouragement` → `study-time` → `practice` → `signup`) já era conhecido do REA-02 e não foi repetido aqui; a sessão parou em `experience` (via "Deixa com vocês!") e em `boards` (via "Já sei a minha banca").
- Nada aqui descreve backend, algoritmo de recomendação, área interna ou comportamento pós-cadastro.

## 7. Próximos passos sugeridos

1. **Enviar este documento ao repo** como `docs/research/REA-07.md` (PR para aprovação, sem merge direto).
2. **REA público encerrado.** Com o mapa de follow-up da PF completo e o caminho pós-`board-intent` percorrido, não resta teste público com valor antes do cadastro — só `processing` e a área interna, que exigem conta com autorização explícita dele (decisão de 01/01: "só o PRD por agora, sem conta").
3. Se um dia houver conta autorizada, o ponto de entrada natural é retomar em `experience` e seguir até `practice` → `signup` → `processing` com o perfil já montado.
