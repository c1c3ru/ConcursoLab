# REA 04 — ConcursoLab: fecho do onboarding público do boaresposta.app

**Data:** 01/01/2027. **Alvo:** https://www.boaresposta.app/comecar
**Método:** navegação funcional observada em navegador, sem criar conta, sem enviar formulário, sem clicar em cadastro Google/e-mail, sem coletar questões. Perfil fictício de teste.
**Continuação de:** REA-01 (superfície pública), REA-02 (onboarding) e REA-03 + complemento (recorte TI).
**Estado anterior:** 18/21 chaves de onboarding declaradas observadas. Faltavam `general-career`, `track-follow-up` e `processing`.

## 1. Resultado em uma linha

Cobertura do onboarding público passa de **18/21 para 20/21** [Seguro].
`general-career` e `track-follow-up` foram encontrados e mapeados. `processing` existe como chave, mas é inacessível antes do cadastro — acesso direto por URL redireciona para `signup` [Seguro]. É o único estado público restante não observado.

## 2. `general-career` — ENCONTRADO

**Caminho exato:**
`/comecar` → "Montar o meu plano" → `education` (superior) → `career` → "Ainda não sei" → ** `general-career` **

**Comportamento observado:**
- Tela informativa, sem pergunta e sem opções.
- Conteúdo resumido: confirma que o serviço vai decidir junto com o usuário e que, por enquanto, vai estudar os assuntos que mais caem.
- Botão CONTINUAR leva a `state`.
- Confirmado também com escolaridade "ensino médio": mesmo estado, mesmo texto.
- Não testado com ensino fundamental [Suposição: mesmo comportamento, pois a opção "Ainda não sei" existe em todos os níveis — não verificado].

**Implicação para o ConcursoLab:** o estado de "indeciso" não recolhe dado nenhum — é só um interstitial de tranquilização antes de `state`. Num produto só de TI, o equivalente seria a trilha generalista de TI, que já existe no PRD. Não há nada a copiar aqui além do padrão "informar antes de pedir o próximo dado".

## 3. `track-follow-up` — ENCONTRADO (não é um estado único)

**Descoberta central:** `track-follow-up` não é uma tela fixa. É uma pergunta de aprofundamento que varia por trilha, e só existe para trilhas com subcargos [Seguro, 4 ocorrências confirmadas, 7 combinações sem ocorrência].

### 3.1 Ocorrências confirmadas

| Trilha | Pergunta (resumida) | Opções (resumidas) | Destino observado |
|---|---|---|---|
| Polícia Militar | Soldado ou oficial? | Soldado (praça, exige médio); Tanto faz; Oficial combatente / CFO (exige superior) | Soldado → `state`; Oficial → `state` (com aviso de nível, se escolaridade abaixo); Tanto faz → `general-track` |
| Polícia Civil | Qual cargo na PC? | Agente/investigador/inspetor; Escrivão; Papiloscopista; Qualquer um; Delegado (Direito) | Escrivão → `state` |
| PRF | Patrulhar rodovias ou administrativo? | Área administrativa (superior); Policial rodoviário federal | Policial rodoviário → `board-intent` (o `state` já estava respondido antes e foi pulado) |
| Polícia Federal | Qual cargo na PF? | Qualquer cargo policial; Agente; Escrivão; Papiloscopista; Delegado (Direito); Área administrativa | — (opções mapeadas; destino por opção não percorrido em todas) |

Com escolaridade superior, o follow-up da PRF aparece direto, sem modal de aviso. Com escolaridade fundamental, a escolha de PM/Policial abre modal "Esse cargo pede ensino médio" com confirmar ("Quero esse mesmo") antes do follow-up.

### 3.2 Combinações que NÃO geram follow-up

Todas foram direto para `state` (ou para `general-track` / `board-intent` quando o passo seguinte já estava respondido):
- Superior + Administrativa + Tribunais
- Superior + Administrativa + TJ (troca de trilha específica para específica)
- Superior + Administrativa + generalista ("Em qualquer lugar!") → `general-track`
- Generalista → Bancos (troca de generalista para específica)
- Médio + Administrativa + Bancos
- Fundamental + Administrativa + Bancos

Acesso direto por URL a `?step=track-follow-up` com uma trilha sem follow-up (Bancos) redirecionou para `?step=welcome` [Seguro]. Ou seja: o estado é condicional à trilha, não acessível por URL arbitrária.

### 3.3 Implicação para o ConcursoLab

O padrão é "trilha → subcargo, só quando o subcargo muda o plano". Para TI, o equivalente são as especialidades dentro de uma trilha (ex.: Infraestrutura → redes / segurança / cloud; Dados → engenharia / ciência / IA). Regra proposta, a validar no PRD:
- só perguntar o subcargo quando ele muda matérias, banca ou edital;
- "tanto faz / qualquer um" é resposta válida e leva ao plano generalista da trilha, não a um beco sem saída;
- nunca perguntar o subcargo duas vezes: se `state` já foi respondido, o fluxo pula para o próximo passo pendente.

## 4. `processing` — NÃO ENCONTRADO antes do cadastro

Dois fluxos completos até o cadastro, sem `processing` em nenhum ponto:
- (a) generalista: Superior → "Ainda não sei" → `general-career` → `state` "Qualquer lugar" → `general-state` → `board-intent` "Deixa com vocês" → `general-board` → `experience` "Nunca fiz" → `pain-points` → `encouragement` → `study-time` "1h" → `practice` → **`signup`**;
- (b) específico: Policial → PRF → `track-follow-up` → `board-intent` → `general-board` → `experience` → `pain-points` → `encouragement` → `study-time` → `practice` → **`signup`**.

Acesso direto por URL a `?step=processing` redirecionou para `?step=signup` [Seguro]. A hipótese de que `processing` exige cadastro continua sem confirmação direta — só se sabe que é inacessível antes dele [Suposição]. Não foi avançado além do `signup`, por limite do escopo.

**Implicação:** nada no onboarding público depende de `processing`. Para o ConcursoLab, o "processamento do plano" pode ser uma tela própria pós-perfil, sem precisar imitar um estado que nem foi observado.

## 5. Troca de escolaridade depois de escolher trilha — falha confirmada e ampliada

REA-03-complemento já tinha notado que uma trilha de nível superior continuava marcada após trocar para ensino médio. O REA-04 confirma e amplia [Seguro, 3 trocas testadas]:

- Superior → Médio → Fundamental com a trilha "Bancos" (Administrativa): Bancos continuou marcada em `track` nas três visitas; nenhum aviso; a lista de trilhas não mudou.
- Fundamental → Superior com a trilha "PRF": PRF continuou marcada; nenhum aviso.
- Superior → Fundamental com a trilha "Polícia Federal" (que pede ensino superior): PF continuou marcada em `track`, sem aviso e com CONTINUAR habilitado.
- A escolaridade também não limpa a carreira (Policial continuou marcada ao trocar o nível).
- Contraste: trocar a carreira zera a trilha — ao trocar de Administrativa para Policial, `track` voltou sem nenhuma opção marcada e com CONTINUAR desabilitado.
- Contraste 2: o aviso de nível ("Esse cargo pede ensino médio/superior", com "Quero esse mesmo" / "Escolher outro") só aparece ao SELECIONAR uma carreira/trilha acima do nível atual — nunca ao BAIXAR a escolaridade depois da escolha.

**Isto é um defeito do serviço de referência, não um padrão a copiar.** O ConcursoLab deve fazer o oposto, como já recomendado no complemento do REA-03: revalidar a trilha quando a escolaridade mudar, com aviso, em vez de manter em silêncio uma escolha incompatível.

## 6. Persistência

As escolhas ficam salvas ao navegar: voltar por URL direta mantém as opções anteriores marcadas [Seguro, observado nesta sessão; corrobora REA-02 e REA-03]. Persistência após fechar o navegador ou em outro dispositivo continua não testada; mecanismo de armazenamento não inspecionado.

## 7. Termos, privacidade e preço — divergências registadas em 01/01/2027

Verificação por leitura direta das páginas públicas, não do fluxo de onboarding:

- **Termos ≠ produto atual [Seguro]:** os termos descrevem ENEM, TRI e simulados; a homepage vende concursos. Documento desatualizado em relação ao produto, ou produto que mudou de foco sem atualizar os termos.
- **Operador [Seguro]:** GRQTECH SISTEMAS DE INFORMAÇÃO LTDA, CNPJ 33.841.042/0001-04, Rio de Janeiro, contato `contato@boaresposta.app`.
- **Preço Premium [Seguro, App Store BR]:** R$ 34,90/mês ou R$ 214,90/ano (US$ 4,99 / US$ 34,99). O anual fica R$ 0,02 abaixo do anual do Qconcursos (R$ 214,92) — preço ancorado no líder da categoria [Provável].
- **Contradição nos termos [Seguro que há contradição]:** os termos dizem que o Premium "não é renovado automaticamente", mas assinatura de App Store renova sozinha. Qual das duas afirmações está certa não foi verificado.
- **IA nas redações [Seguro, política de privacidade]:** redações processadas por Gemini e OpenAI via OpenRouter, para transcrição e correção; nome e e-mail não são compartilhados com esses provedores. Política em vigor desde 06/01/2025, atualizada em 29/10/2026.
- **Cronologia do produto [Seguro, lojas + imprensa]:** web em setembro/2026, Android 30/10/2026, iOS 03/11/2026, versão 1.1.2 em 11/12/2026. Gratuito com limite diário; Premium libera resoluções ilimitadas, mais correções de redação e estatísticas detalhadas.

**Implicação para o ConcursoLab:** o PRD já exclui assinatura/pagamento, ranking e correção de redação por IA do MVP — correto. Não há razão para mudar isso com base nestes achados. O que o REA-04 acrescenta é: não prometer renovação / não-renovação sem verificar na loja, e não descrever TRI nos termos se o produto não a oferece no fluxo atual.

## 8. Cobertura final do onboarding público

| Estado | Status |
|---|---|
| welcome / entrada, education, career, track, state, state-pick, board-intent, boards, experience, pain-points, encouragement, study-time, practice, signup, signup-email, general-track, general-state, general-board, general-career, track-follow-up | Observado (20) |
| processing | Declarado, inacessível antes do cadastro (1) |

**20/21 observados. 1 restante (`processing`), bloqueado pelo cadastro.**

## 9. Limites

- Uma sessão, um navegador, 01/01/2027. Sem conta, sem envio de formulário, sem chamada fabricada a API, sem coleta de questões, sem captura de rede.
- Textos da interface resumidos, não transcritos.
- Nada aqui descreve backend, algoritmo de recomendação, área interna, preços dentro do app ou o comportamento pós-cadastro.
- A condição exata de ativação do `track-follow-up` por trilha não foi mapeada exaustivamente — só as 4 trilhas policiais acima foram confirmadas com follow-up e 7 combinações sem. Outras trilhas (ex.: Tribunais com subcargos, carreiras jurídicas) podem ter follow-up não testado.
- O destino de cada opção do follow-up da PF não foi percorrido em todas as opções.

## 10. Próximos passos sugeridos

1. **Incorporar ao PRD:** regra do subcargo condicional (§3.3) e revalidação de trilha ao mudar escolaridade (§5). Não copiar o defeito da referência.
2. **Fechar o REA com conta própria (só com autorização explícita):** criar uma conta do ConcursoLab no serviço de referência, percorrer `processing`, a área interna de prática, revisões, painel e paywall gratuito vs Premium — com conteúdo próprio, sem coleta em massa. Sem essa autorização, o REA público está encerrado em 20/21.
3. **Enviar este documento ao repo** como `docs/research/REA-04.md` (PR para aprovação, sem merge direto), junto com a atualização da cobertura no README/BACKLOG se for o caso.
