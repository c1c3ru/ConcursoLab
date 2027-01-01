# REA 05 — ConcursoLab: follow-up fora da polícia, destinos da PF e persistência

**Data:** 01/01/2027. **Alvo:** https://www.boaresposta.app/comecar
**Método:** navegação funcional observada em navegador, sem criar conta, sem enviar formulário, sem clicar em cadastro Google/e-mail, sem coletar questões. Perfil fictício de teste.
**Continuação de:** REA-04 (20/21 estados). Esta fase fecha as lacunas listadas no §9 do REA-04: `general-career` com Fundamental, `track-follow-up` fora das trilhas policiais, destinos do follow-up da PF e persistência.
**Cobertura de estados:** sem mudança — 20/21. Nenhum estado novo foi encontrado; o único restante continua a ser `processing`, inacessível antes do cadastro.

## 1. Resultado em uma linha

O `track-follow-up` é raro fora da polícia: **1 em 10 trilhas não policiais testadas** tem follow-up [Seguro]. Os 3 cargos da PF testados levam todos a `board-intent` — mas esse destino vem com uma ressalva material (§4): a sessão começou com respostas do REA-04 já marcadas, por isso o fluxo pode ter pulado passos já respondidos em vez de seguir a rota própria da trilha. `general-career` existe com Fundamental. As escolhas persistem após reload, URL direta e ida à homepage — mas a posição no fluxo não é retomada.

## 2. `general-career` com ensino Fundamental — ENCONTRADO

**Caminho:** `education` (Fundamental) → `career` ("Ainda não sei") → **`general-career`** → `state`.

**Comportamento observado:**
- Tela informativa, sem pergunta e sem opções, só botão CONTINUAR. Destino: `state` ("Qual é a sua meta?").
- Texto observado com Fundamental, resumido: tranquiliza quem ainda não sabe, diz que o plano usa o que mais cai em todos os concursos e que a carreira pode ser escolhida quando quiser.
- **Divergência de texto a registar:** a redação observada com Fundamental difere da redação registada no REA-04 para Superior/Médio. Não se sabe se o texto varia por escolaridade, se mudou entre as sessões ou se são duas variantes do mesmo estado [Suposição — não verificado]. Não assumir que o texto é único.

**Implicação:** `general-career` existe nos três níveis de escolaridade. Fecha a lacuna do REA-04.

## 3. `track-follow-up` fora da polícia — mapa ampliado

Escolaridade superior, 2 trilhas por carreira. Contagem: 10 trilhas não policiais testadas, 1 com follow-up.

### 3.1 COM follow-up (1)

| Carreira / trilha | Pergunta (resumida) | Opções (resumidas) | Destino observado |
|---|---|---|---|
| Educação / "Dar aula de uma matéria" | "E qual matéria vai ser a sua?" | Educação Física, Matemática, Língua Portuguesa, História, Geografia, Artes, Inglês, Ciências e Biologia, Ensino Religioso, Física ou Química, Outra | Matemática → `state` |

### 3.2 SEM follow-up — direto para `state` (7)

- Jurídica / Analista judiciário → `state`
- Jurídica / Ministério Público → `state`
- Fiscal e controle / Tribunais de contas e controladorias → `state`
- Saúde / Enfermeiro → `state`
- Saúde / Médico → `state`
- Educação / Pedagogia e coordenação → `state`
- Administrativa / Tribunais → `state`

### 3.3 Desvio para `board-intent`, sem passar por `state` (2)

- Fiscal e controle / Receita Federal → `board-intent` ("Quer escolher sua banca?", "Deixa com vocês!" / "Quero escolher a minha banca") → `general-board` → `experience`
- Administrativa / INSS → `board-intent` (mesma pergunta/opções; não avançado além dele neste caso)

**Leitura provisória, não regra provada:** nestes dois casos o fluxo foi para a banca sem passar por `state`. Ver a ressalva do §4 antes de tratar isto como rota própria da trilha — o `state` pode já estar respondido no perfil persistido da sessão.

### 3.4 Mapa acumulado do follow-up

| Com follow-up | Sem follow-up (vai a `state`) |
|---|---|
| Polícia Militar, Polícia Civil, PRF, Polícia Federal, Educação / Dar aula de uma matéria | Administrativa / Tribunais, Administrativa / Bancos, Jurídica / Analista judiciário, Jurídica / Ministério Público, Fiscal / Tribunais de contas, Saúde / Enfermeiro, Saúde / Médico, Educação / Pedagogia e coordenação |

**Padrão que emerge [Provável]:** o follow-up aparece quando a trilha se divide em subcargos ou matérias que mudam o conteúdo do plano (cargo policial, matéria lecionada). Trilhas de cargo único não perguntam nada a mais. Isto confirma a regra proposta no REA-04 §3.3 e dá-lhe mais um caso fora da polícia.

## 4. Destinos do follow-up da Polícia Federal — e a ressalva da sessão

**Pergunta:** "Qual cargo na PF vai ser seu?" Opções: Qualquer cargo policial!, Agente, Escrivão, Papiloscopista, Delegado (Direito), Área administrativa.

**Destinos observados (Superior):**
- Agente → `board-intent`
- Escrivão → `board-intent`
- Delegado → `board-intent`

Os três levam ao mesmo destino, não a `state` [Seguro, observado nesta sessão].

**Ressalva material — ler antes de usar este dado [Seguro que existe o confundimento; Provável a explicação]:**
- Já no início desta sessão, antes de qualquer escolha, o passo `career` exibia Policial marcado — o estado do REA-04 persistia neste perfil do navegador.
- O fluxo do serviço pula passos já respondidos: no REA-04, o follow-up da PRF levou a `board-intent` porque o `state` já estava respondido antes.
- Por isso, "PF → `board-intent`" pode significar "o `state` já estava respondido neste perfil" e não "cargos da PF saltam o `state` por desenho". O mesmo vale para Receita Federal e INSS (§3.3).
- **Não usar estes destinos como regra de roteamento do ConcursoLab sem um teste com perfil limpo.** O que fica provado é só isto: com este perfil persistido, os três cargos da PF convergem para `board-intent`. A rota com perfil limpo continua por testar.

**Implicação para o ConcursoLab:** o comportamento "pular o que já foi respondido" é em si um padrão a copiar — retomar o fluxo no próximo passo pendente, não recomeçar do zero. Mas a rota exata por trilha exige perfil limpo para ser afirmada.

## 5. Persistência — confirmada e precisada

Perfil de teste: Superior, Policial, Polícia Federal, Delegado, `board-intent` "Deixa com vocês!", `experience` "Nunca fiz", `pain-points` "Não sei por onde começar", `study-time` 1h — até `practice`, sem cadastrar.

- **Reload em `practice`:** continuou em `practice`, mantendo a projeção de 1 hora por dia [Seguro].
- **URL direta a passos anteriores após o reload:** as escolhas continuaram marcadas — `education` com Superior, `track-follow-up` com Delegado, `career` com Policial [Seguro].
- **Homepage e volta a `/comecar`:** a tela inicial "Vamos montar o seu plano" reapareceu — a posição no fluxo **não** é retomada, recomeça em `education` ao clicar em montar o plano — mas as respostas sobreviveram: `education` ainda com Superior e `career` ainda com Policial [Seguro].
- **Persistência entre sessões:** a sessão começou com Policial já marcado, sem nenhuma escolha feita nela — o estado do REA-04 (sessão anterior) persistia no mesmo perfil do navegador [Seguro, observado].
- Mecanismo de armazenamento não inspecionado; fechar o navegador por completo, outro dispositivo, modo privado e duração da retenção continuam não testados.

**Implicação para o ConcursoLab:** guardar as respostas separadas da posição no fluxo é o comportamento certo — o usuário retoma as respostas sem ser obrigado a retomar no mesmo passo. É o que o PRD já pede ("retrocesso preserva resposta") e esta fase confirma que a referência faz assim.

## 6. Limites

- Uma sessão, um navegador, 01/01/2027, 11:42–11:48 -03. Sem conta, sem envio de formulário, sem chamada fabricada a API, sem coleta de questões, sem captura de rede.
- **Perfil não limpo:** a sessão herdou respostas do REA-04 no mesmo perfil do navegador. Todos os destinos de §3.3 e §4 carregam esse confundimento.
- Textos da interface resumidos, não transcritos.
- Só 2 trilhas por carreira foram testadas fora da polícia; outras trilhas podem ter follow-up não mapeado. Os destinos de Papiloscopista, Área administrativa e "Qualquer cargo policial!" na PF não foram percorridos.
- Nada aqui descreve backend, algoritmo de recomendação, área interna ou comportamento pós-cadastro.

## 7. Próximos passos sugeridos

1. **Teste com perfil limpo (uma sessão, navegador sem estado do REA):** refazer PF (Agente/Escrivão/Delegado), Receita Federal e INSS do zero e registar se vão a `state` ou a `board-intent`. Só aí a rota por trilha fica provada. Este é o último teste público com valor antes do cadastro.
2. **Incorporar ao PRD:** follow-up só quando o subcargo/matéria muda o plano (§3.4); retomar no próximo passo pendente, guardando respostas separadas da posição (§4–§5).
3. **Fechar o REA com conta própria (só com autorização explícita):** criar uma conta no serviço de referência, percorrer `processing`, a área interna de prática, revisões, painel e paywall — com conteúdo próprio, sem coleta em massa. Sem essa autorização, o REA público encerra aqui: 20/21 estados, follow-up mapeado em 15 trilhas, persistência confirmada.
4. **Enviar este documento ao repo** como `docs/research/REA-05.md` (PR para aprovação, sem merge direto).
