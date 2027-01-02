# REA 09 — ConcursoLab: regeneração do plano e o passo processing

**Data:** 02/01/2027, 14:21–14:31 -03. **Alvo:** https://www.boaresposta.app/app/plano
**Método:** navegação funcional observada em navegador interativo, com a conta própria do usuário (sessão ativa, sem novo login). Regeneração do plano com autorização explícita dele, que escolheu Ceará quando o fluxo o exigiu. Sem pagar nada, sem assinar Premium, sem responder questões, sem alterar nada além do plano regenerado.
**Continuação de:** REA-08 (o `processing` não tinha sido visto porque o plano já existia).

## 1. Resultado em uma linha

**Na regeneração não há tela de `processing`** [Seguro]. Ao confirmar, o app volta direto para `/app/plano` com o aviso "Trilha salva" e um breve "Carregando" (cerca de 1 segundo) — sem texto de geração, sem barra de progresso, sem animação de processamento, sem passo intermediário. O plano mudou como autorizado: de Nacional para Ceará, e as bancas de 9 para 4. Cobertura: `processing` continua sem ser visto como tela própria — agora com evidência de que não aparece na regeneração.

## 2. O que foi feito e o que mudou

**Plano ANTES (registado em `/app/plano`):** trilha TI · Analista de TI — Tecnologia da Informação; abrangência Nacional; bancas AMEOSC, IBAM, IFCE, IGEDUC, Instituto AOCP, Instituto Consulplan, Instituto Verbena/UFG, Legalle Concursos, Prefeitura de Belo Horizonte - MG, Todas as bancas; escolaridade Superior (completo); treino Todas · 5 por bloco; revisão Repetição espaçada · Padrão; matérias Língua Portuguesa, Raciocínio Lógico Matemático, Noções de Direito Administrativo, Tecnologia da Informação.

**Caminho:** não há botão literal "EDITAR PLANO" na página; a regeneração foi feita por "Trocar" na trilha (`/app/plano/trilha`), mantendo TI e Analista de TI. No 3º passo o editor obrigou a escolher um estado ("E em qual estado você quer trabalhar?") — sem opção "Nacional" nem pular. Por decisão do próprio usuário, foi escolhido **Ceará**. A tela de confirmação mostrou TI · Analista de TI, Tecnologia da Informação · Ceará e as mesmas 4 matérias; clicado CONFIRMAR.

**Plano DEPOIS (confirmado em `/app/plano`):** trilha TI · Analista de TI — Tecnologia da Informação · Ceará; bancas **CEBRASPE, FCC, FGV, VUNESP**; escolaridade, treino, revisão e matérias inalterados. Nenhum pagamento, nenhum Premium assinado, nenhum paywall no fluxo.

## 3. Processing — o que (não) apareceu

Ao confirmar, transição praticamente instantânea: volta a `/app/plano`, aviso "Trilha salva", "Carregando" de cerca de 1 segundo. **Nenhuma tela de geração** [Seguro]. Hipóteses, sem prova: a chave declarada `processing` pode corresponder a esse "Carregando" transitório, ou a uma tela que só existe no fluxo inicial de cadastro (conta nova, primeiro plano). Distinguir as duas exigiria uma conta nova — o que não foi feito.

## 4. Divergências com o REA-08 — registadas, não resolvidas

Duas divergências entre esta sessão e o REA-08 (02/01, 14:04–14:11 -03) ficam em aberto e afetam a confiança nos dados do plano registados lá:

1. **Horas/semana, semanas, datas e horas totais:** o REA-08 registou "5h/semana, 25 semanas (20/01/2027–31/07/2027), 125h, 28h de revisões, 7 revisões/semana" como vistos em `/app/plano`. Nesta sessão, a página `/app/plano` **não exibe esses dados, nem antes nem depois** da regeneração. Ou os números do REA-08 vieram de outra vista da mesma tela (ou de outro passo do fluxo), ou a página mudou entre as sessões — não verificado.
2. **Lista de bancas:** são três listas diferentes em três leituras — REA-08 (AMEOSC, CEBRASP, CEBRASPE, FCC, FGV, FUNDEP, IBFC, IDECAN, Instituto AOCP, Quadrix, VUNESP), antes desta regeneração (AMEOSC, IBAM, IFCE, IGEDUC, Instituto AOCP, Instituto Consulplan, Instituto Verbena/UFG, Legalle, Prefeitura de BH, Todas as bancas) e depois dela (CEBRASPE, FCC, FGV, VUNESP). A mudança antes→depois explica-se pela troca Nacional→Ceará; a diferença entre o REA-08 e o "antes" desta sessão, com o plano supostamente igual, não se explica com os dados disponíveis.

**Consequência:** os números do plano no REA-08 §4 (horas, semanas, datas, horas totais e a lista de bancas então registada) ficam marcados como **não confirmados por segunda leitura** até uma verificação dedicada. Nada disto muda as conclusões de produto do REA-08 (mapa da área interna, fronteira grátis vs Premium, rota de configurações), que foram observadas diretamente.

## 5. Cobertura e limites

- **Cobertura: 20/21, com ressalva.** `processing` continua sem ser visto como tela própria. A novidade é negativa e útil: na regeneração ele não existe como passo visível. Só o fluxo inicial de cadastro (conta nova) poderia mostrar outra coisa — por verificar, se valer uma conta nova.
- Uma sessão, um navegador, conta própria do usuário, 02/01/2027 14:21–14:31 -03. Sem pagamento, sem assinatura, sem resposta a questões. Sem coleta de questões, sem captura de rede, sem chamada fabricada a API.
- Textos da interface resumidos, não transcritos.
- Nada aqui descreve backend, algoritmo de recomendação ou custos internos.

## 6. Próximos passos sugeridos

1. **Enviar este documento ao repo** como `docs/research/REA-09.md` (PR para aprovação, sem merge direto).
2. **Verificar as divergências do §4** numa sessão dedicada de leitura do plano (sem regenerar): abrir `/app/plano` e registar exatamente que campos e listas aparecem, para confirmar ou corrigir os números do REA-08.
3. **Decidir se o `processing` vale uma conta nova.** Se não valer, o REA fecha em 20/21 com a ressalva registada — o que, para o ConcursoLab, basta: o nosso gerador de plano é nosso, e o comportamento observado (regeneração instantânea, sem tela de espera) já é a especificação que interessa.
