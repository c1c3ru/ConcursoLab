# REA — Boa Resposta | Fase 1: superfície pública

**Data:** 31/12/2026. **Alvo:** https://www.boaresposta.app/comecar?step=signup  
**Escopo:** interface pública e artefatos frontend entregues normalmente; sem conta, autenticação, envio de formulários, acesso à área restrita ou coleta de questões. Análise de interoperabilidade e arquitetura funcional, não reprodução do código, marca ou conteúdo proprietário.

## 1. Evidências observadas

| Item | Observação | Confiança |
|---|---|---|
| Cadastro público | Alternativas Google ou e-mail; o botão de e-mail abre formulário obrigatório com nome e e-mail, seguido de envio de código. Não foi submetido. | Alta — navegador |
| Linguagem | Documento pt-BR, interface responsiva declarada por meta viewport. | Alta — DOM |
| Frontend | Vue/Nuxt: caminhos `/_nuxt/`, imports ESM, preload de módulos, referências Nuxt/Vue no arquivo de entrada. | Alta — corroborado por DOM e artefato |
| Distribuição | Frontend estático em `boaresposta-assets.b-cdn.net`; imagens da página inicial em `grq-concurso-site.b-cdn.net`. Um script de métricas Cloudflare é carregado/referenciado. | Alta — DOM/links; não identifica o backend |
| Onboarding | 21 chaves de tela declaradas pelo módulo público da rota `/comecar`. Nem todas foram abertas; algumas são ramificações. | Alta para declaração estática; execução parcial |
| Produto | A página pública apresenta prática de questões, explicações, progressão, revisão e desempenho por matéria. | Alta — apresentação, não validação funcional |
| IA | A política de privacidade declara processamento de redações por provedores de IA, citando Gemini, OpenAI e OpenRouter. | Declaração do fornecedor; não verificado em execução |

## 2. Fluxo funcional reconstruído (sem executar o cadastro)

```text
Onboarding de perfil e objetivo
  ├─ Escolaridade / carreira / trilha
  ├─ Estado e banca de concurso
  ├─ Experiência / dificuldades / disponibilidade
  ├─ Prática inicial
  └─ Cadastro
       ├─ Google (opção observada; não acionada)
       └─ E-mail -> nome + e-mail -> código (formulário observado; não enviado)
                         -> processamento do plano (declarado no JS)
```

As 21 chaves foram agrupadas por finalidade, não definem uma sequência linear obrigatória. A interface interna, persistência e algoritmo de recomendação são desconhecidos.

## 3. Inventário REA e limites

REA CLI 7.2.0. Técnica: análise JavaScript inerte em dois artefatos explicitamente referenciados pela página, sem precipitar chamadas a APIs.

| Artefato | Bytes | SHA-256 |
|---|---:|---|
| `/_nuxt/Bn3c3Y-0.js` (entrada) | 810.789 | `f7f9862c9e733e491823f5756b02d9d014c0e3bbc3eae83920f2b83b1c8aadcc` |
| `/_nuxt/wCtgGAOW.js` (módulo do onboarding) | 31.101 | `82b628de139bbc661b0b9c0bfb952674746334b11fc71eb92271e20550d4657a` |

O módulo de entrada referencia a rota pública `/comecar` e o carregamento do segundo artefato. A análise do arquivo de entrada atingiu o limite de relações semânticas da REA (524.288 estados de alias); não produziu cobertura de grafo suficiente. Evidência: `ev_52bcba897725f8566ad47eebc1e066170434ce73d046c0f597d71673a03143a2`.

O módulo focado foi analisado sem falha de parsing: 8.095 nós AST visitados, 155 achados, 73 nós e 157 relações no grafo (150 relações de importação, não 150 módulos únicos). Há referências a 3 nós de endpoint, apenas candidatos estáticos: não foram consultados nem comprovados em execução. Várias importações apontam para módulos não incluídos na amostra; cobertura explícita parcial. Evidência: `ev_47417f1f69d92d499a138d19d260ae91a4669ecfaad7891cdc56b3c45cef7fa5`.

A captura automatizada de cenário REA não iniciou porque o launcher Chromium presente não tinha seu executável de destino. O fluxo público foi observado no navegador conectado; não há HAR ou captura REA de rede. Os resultados estáticos foram efetivamente produzidos pela REA. Não se infere tecnologia de servidor, persistência, contrato HTTP, custo, segurança ou algoritmo interno a partir de nomes de bibliotecas.

## 4. Próximas fases

1. **Onboarding público:** mapear telas e bifurcações, campos, validações, retorno e prática sem registrar conta.
2. **Área do aluno (com conta própria e autorização):** mapear funcionalidades observáveis de prática, revisões, painel, recomendações e planos; utilizar conteúdo próprio/de demonstração, sem coleta em massa.
3. **Especificação independente:** transformar necessidades funcionais em requisitos e arquitetura original, com dados próprios/licenciados e testes. Separar frontend observado, backend hipotético e decisões de implementação.
4. **Validação:** cobrir jornada, acessibilidade, privacidade e desempenho em ambiente próprio/sintético, sem investigar proteções do serviço ou reproduzir seus ativos.

## 5. Referências

- [Cadastro](https://www.boaresposta.app/comecar?step=signup)
- [Página pública](https://www.boaresposta.app/)
- [Login](https://www.boaresposta.app/entrar)
- [Política de privacidade](https://www.boaresposta.app/privacidade)
- [Termos de uso](https://www.boaresposta.app/termos)

A apresentação atual a concursos públicos e a descrição de ENEM/TRI nos termos podem indicar atualização desigual do produto e da documentação. Não assumimos que a funcionalidade TRI esteja disponível no fluxo de concurso atual.
