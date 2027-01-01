# REA 03 — Estados residuais e retomada do onboarding de TI

**Data:** 31/12/2026, Fortaleza. **Issue:** #10. Continuação dos relatórios [REA 03](REA-03-TI.md) e [complemento](REA-03-TI-complemento.md). Escopo exclusivamente TI; perfil fictício, sem cadastro ou envio de credenciais. Observação de interface pública e análise estática inerte de módulos já distribuídos ao navegador.

## 1. Evidência de execução

- Alterar a escolaridade de superior para fundamental mantém TI selecionável, mas a carreira e as seis trilhas são agrupadas entre opções que exigem médio/superior.
- Selecionar Dados com escolaridade fundamental dispara diálogo de incompatibilidade: exigência de nível superior, opção de estudar desde já e necessidade do diploma para posse. A confirmação explícita mantém Dados selecionado, e continuar leva a `state`, sem subetapa de trilha. Isso não confirma requisitos reais de qualquer edital.
- Perfil do experimento: fundamental, TI, Dados, abrangência nacional, banca não definida, sem experiência prévia, tempo diário de 3 h. A projeção permaneceu 120/dia, 240 em dois dias, 3.600/mês e 10.800/trimestre, igual à observação anterior em outro contexto. Não é evidência de desempenho real ou garantia de que todos os perfis usem a mesma regra.
- Encerramos a aba original de teste e confirmamos que ela não constava mais no inventário de abas. Em nova aba do mesmo perfil de navegador, a URL observada da projeção recuperou as 3 h e os quatro valores numéricos. Retornando pela entrada normal, a escolaridade fundamental, carreira TI e trilha Dados continuavam selecionadas, sem preencher novamente.
- A entrada normal começa pela tela inicial, mesmo mantendo respostas. Não houve login nem envio de formulário de inscrição.

**Limite de persistência:** fechamento e reabertura da aba foram demonstrados, além da recarga já registrada no complemento. O processo Chrome completo não foi encerrado/reiniciado de maneira controlada e não se deve declarar esse teste como realizado. Outros perfis, dispositivos, modo privado, limpeza de armazenamento e duração de retenção não foram testados.

## 2. Evidência estática reproduzível

REA CLI 7.2.0 analisou inerte os três módulos da rota e suas duas dependências focadas: 37.869 bytes, 3/3 JavaScript analisados, 9.787 nós AST, 201 achados e zero falhas de parsing. Evidence ID: `ev_4c4dd3b209745438cceb8a6ac80d8715c1b073916b61c94ffc8924692097d225`. Importações externas permanecem parcialmente resolvidas. O arquivo de entrada maior foi examinado somente em regiões específicas, mediante leitura estática; não foi reanalisado integralmente pela REA e nenhum JavaScript do alvo foi executado por esse método.

| Artefato público | Bytes | SHA-256 |
|---|---:|---|
| wCtgGAOW.js | 31.101 | `82b628de139bbc661b0b9c0bfb952674746334b11fc71eb92271e20550d4657a` |
| B8yJGJRf.js | 3.894 | `912f5ba2d0d5e70b0ae54a33390b47cb12e96268ab1e81700a8378d20033a9fb` |
| CBNKB2G2.js | 2.874 | `337ee03dad61e5e3170453df609130fa496058da1457ee9dd6cc2848b2adf0ec` |
| Bn3c3Y-0.js | 810.789 | `f7f9862c9e733e491823f5756b02d9d014c0e3bbc3eae83920f2b83b1c8aadcc` |

Todos em `/_nuxt/` no CDN já identificado no REA 01. Os hashes dos dois artefatos anteriormente analisados permanecem idênticos. Offsets abaixo são bytes UTF-8, base zero, aproximando o início das expressões relevantes; não publicar ou copiar código do fornecedor.

| Achado | Evidência estática | Conclusão |
|---|---|---|
| Subetapa `track-follow-up` | CBNKB2G2.js offset 1354; resolução da trilha no arquivo Bn3c3Y-0.js offsets 529593 e 535569; construtor da opção geral offset 507771 | A subetapa só entra na sequência quando a opção anterior resolve uma configuração de seguimento. Nenhuma das seis opções do bloco TI possui essa configuração, inclusive a opção geral. Fora do fluxo TI **na versão examinada**, compatível com os seis destinos já observados. |
| `general-career` | CBNKB2G2.js, construtor da sequência no mesmo trecho 1354 | Rota de carreira indecisa, fora do escopo exclusivamente TI. |
| `processing` | wCtgGAOW.js offsets 25803 e 29557; B8yJGJRf.js offset 2865; CBNKB2G2.js offset 2402 | Destino após registro bem-sucedido; fluxo sem sessão redireciona a etapa de processamento para cadastro. Condição de autenticação é evidência **estática**, não houve tentativa de abrir etapa restrita ou executar processamento. Mapear seu comportamento real somente na #13, se autorizado. |
| Persistência local | B8yJGJRf.js offsets 2049 e 2286 | Respostas são lidas e gravadas no armazenamento local persistente do navegador, não apenas em memória da aba. Corrobora a retomada observada. A durabilidade após encerrar todo o processo é esperada para armazenamento normal, mas permanece não testada diretamente. |

## 3. Reconciliação de cobertura

18/21 chaves declaradas foram vistas no navegador; as três restantes estão classificadas, sem inflar cobertura:

- 1 fora de escopo por definição de produto: carreira indecisa.
- 1 comprovadamente ausente das seis opções TI no artefato analisado: subetapa de trilha.
- 1 condicionada à autenticação segundo análise estática: processamento.

Portanto o recorte público de TI tem caminho funcional identificado até a fronteira de cadastro; não se exige percorrer outras carreiras ou criar conta para o MVP independente. A matriz das cinco projeções e recarga já consta do complemento. O encerramento/reabertura da aba foi confirmado nesta fase. Se for exigido teste literal de encerramento do processo navegador, registrar como validação adicional da #11 (ferramenta de captura e ambiente); não tratá-lo como teste concluído.

## 4. Implicações próprias

- CL-002 (#2): aviso explicável de incompatibilidade, sem prometer elegibilidade e sem bloquear preparação pré-edital por si só. Validar conforme requisito real do edital; alterar escolaridade/cargo revalida dependências.
- CL-003 (#3): separar projeções de prática, leitura de explicações e revisão; não copiar o ritmo exibido.
- CL-008 (#8): rascunho local sem identidade, recuperação explícita, limpeza e retenção documentadas; armazenamento local não substitui isolamento e autorização pós-login.

Nenhum dado privado, código minificado, questões ou credenciais foi versionado. Este parecer é documental R0; testes de aplicação não se aplicam.
