# REA 06 — ConcursoLab: teste de perfil limpo dos 5 fluxos (PF, Receita, INSS)

**Data:** 01/01/2027, 19:30–19:35 -03. **Alvo:** https://www.boaresposta.app/comecar
**Método:** navegação funcional observada em navegador interativo, com cliques em cada opção e em CONTINUAR, sem criar conta, sem enviar formulário, sem clicar em cadastro Google/e-mail, sem coletar questões. Perfil fictício de teste.
**Continuação de:** REA-05 (§7, item 1 — o teste de perfil limpo era "o último teste público com valor antes do cadastro"). A primeira tentativa (18:27–18:30 -03, duas sessões somente leitura) não correu por falta de cliques; esta é a segunda tentativa, no navegador interativo.

## 1. Resultado em uma linha

**Os 5 fluxos foram todos para `board-intent`; nenhum foi para `state`** [Seguro]. Em nenhum dos 5 o passo `state` foi visitado ou respondido durante o fluxo — o destino foi alcançado sem passar por `state`. A ressalva do REA-05 fica estreitada, não eliminada (§3): a limpeza total do perfil não foi possível neste navegador, por isso não se pode afirmar nem descartar que houvesse uma resposta de `state` herdada de sessão anterior — só que ela não foi dada neste fluxo.

## 2. Os 5 fluxos

Sempre com "Tenho ensino superior". Parado no passo de destino, sem clicar em CONTINUAR em `board-intent`.

| # | Fluxo | Destino | Tela de destino (resumida) |
|---|---|---|---|
| 1 | Superior → Policial → Polícia Federal → Agente | `board-intent` | "Quer escolher sua banca?", "Deixa com vocês!" marcado, "Já sei a minha banca" como alternativa |
| 2 | Superior → Policial → Polícia Federal → Escrivão | `board-intent` | Mesma tela de escolha de banca |
| 3 | Superior → Policial → Polícia Federal → Delegado | `board-intent` | Mesma tela de escolha de banca |
| 4 | Superior → Fiscal e controle → Receita Federal | `board-intent` | Mesma tela; sem passo intermediário de cargo — de `track` direto para `board-intent` |
| 5 | Superior → Administrativa e controle → INSS | `board-intent` | Mesma tela; também direto de `track` para `board-intent` |

**Sobre o `state`:** em nenhum fluxo o passo foi visitado ou respondido por quem executou o teste. O acesso direto a `/comecar?step=state` redireciona para `/comecar?step=welcome` — a aplicação não permite saltar para esse passo por URL — por isso não foi possível inspecionar se havia resposta herdada nele.

**Texto do `board-intent`:** a variante observada nos 5 fluxos ("Quer escolher sua banca? Cada banca tem seu jeito de cobrar. Você pode trocar quando quiser.") é a mesma da sessão 2 do teste somente leitura — e difere da variante vista no REA-04/05 ("Deixa com vocês!" / "Quero escolher a minha banca"). A variação de texto entre sessões, já notada na tentativa anterior, confirma-se: o conteúdo do passo varia com o caminho ou há variantes A/B [Seguro que varia; causa não verificada].

## 3. Perfil limpo — o que foi tentado, o que funcionou, o que ficou

**Situação inicial:** ao abrir o teste, `education` já vinha com "Superior" marcado, `career` com "Policial", `track` com "Polícia Federal", `track-follow-up` com "Delegado" e `board-intent` com "Deixa com vocês!" — respostas herdadas da sessão anterior neste navegador [Seguro].

**Limpeza tentada, sem sucesso:** abrir `chrome://settings/clearBrowserData` (bloqueado — só URLs http/https aceites), Ctrl+Shift+Delete (bloqueado pela ferramenta), janela anónima com Ctrl+Shift+N (não abriu), consola DevTools com Ctrl+Shift+J (não abriu). A limpeza total não foi possível neste navegador [Seguro].

**Mitigação aplicada, e comprovada na tela:** cada opção foi clicada explicitamente em cada fluxo, sobrescrevendo a resposta armazenada — e a mudança foi visível: após o fluxo 1, o follow-up mostrava "Agente"; após o fluxo 2, mostrava "Escrivão". Além disso, nos fluxos 4 e 5, ao trocar de área em `career`, o passo `track` abriu totalmente limpo — nada marcado, CONTINUAR desabilitado — confirmando que a seleção de `track` não herda nada entre áreas diferentes. Entre fluxos, voltou-se ao início (`/comecar` → MONTAR PLANO) e conferiu-se o que vinha marcado antes de clicar: `education` e `career` repetiam a escolha do fluxo anterior (esperado, pois tinha sido clicada), mas cada passo seguinte foi definido por clique explícito.

**Ressalva que permanece, estreita:** só sobre o passo `state`, que não é visitado nestes fluxos e não pôde ser inspecionado diretamente. Tudo o resto foi definido por clique nesta sessão. Por isso os destinos acima valem como rota observada nestes fluxos — com a ressalva de que uma hipotética resposta herdada de `state` não foi descartada, só não foi dada aqui.

## 4. Leitura para o ConcursoLab

- **Regra de roteamento observada [Provável, com a ressalva do §3]:** trilhas de órgão/cargo específico com banca definida no imaginário do candidato (PF, Receita Federal, INSS) vão direto para a escolha de banca, sem perguntar o estado. Trilhas genéricas ou por matéria passam por `state` primeiro. Isto é coerente com o mapa do REA-05: o `state` só aparece quando a região muda o plano; quando o órgão/banca domina, a banca vem primeiro.
- **Não copiar sem o teste de regressão próprio:** no ConcursoLab, a ordem `state` ↔ `board-intent` deve ser decidida por regra explícita (órgão conhecido → banca primeiro; preparação geral → região primeiro), não por acidente de estado persistido.
- **Variação de texto:** o mesmo passo mostra textos e opções diferentes entre sessões/caminhos. Textos do ConcursoLab devem ser fixos por passo e versão, não variantes silenciosas.

## 5. Cobertura e limites

- **Cobertura sem mudança: 20/21.** Nenhum estado novo; `processing` continua inacessível antes do cadastro.
- Uma sessão, um navegador, 01/01/2027 19:30–19:35 -03. Sem conta, sem envio de formulário, sem chamada fabricada a API, sem coleta de questões, sem captura de rede.
- Textos da interface resumidos, não transcritos.
- Os destinos de Papiloscopista, Área administrativa e "Qualquer cargo policial!" na PF continuam não percorridos.
- Nada aqui descreve backend, algoritmo de recomendação, área interna ou comportamento pós-cadastro.

## 6. Próximos passos sugeridos

1. **REA público encerrado.** Com esta fase, o que podia ser observado sem conta está observado: 20/21 estados, follow-up mapeado em 15 trilhas, persistência confirmada, rotas PF/Receita/INSS resolvidas com a ressalva estreita do §3.
2. **Fechar o REA com conta própria (só com autorização explícita):** criar uma conta no serviço de referência, percorrer `processing`, a área interna de prática, revisões, painel e paywall — com conteúdo próprio, sem coleta em massa. Sem essa autorização, não há mais teste público com valor.
3. **Enviar este documento ao repo** como `docs/research/REA-06.md` (PR para aprovação, sem merge direto).
