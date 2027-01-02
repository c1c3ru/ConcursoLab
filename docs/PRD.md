# PRD — ConcursoLab (v0.3 — TI exclusiva)

Status: proposta inicial, sem implementação. A documentação de pesquisa registra observações de um serviço de referência; decisões deste PRD são próprias do ConcursoLab. v0.3 incorpora apenas as implicações dos REAs 04, 05 e 06 (docs/research/REA-04.md, REA-05.md, REA-06.md — nas PRs abertas #23, #24 e #25, não mergeadas); sem mudança de escopo do MVP.

## 1. Problema e objetivos
Candidatos a concursos de TI precisam saber o que estudar, praticar com material confiável, revisar no tempo certo e perceber evolução sem depender de volume excessivo ou métricas ilusórias.

**Público:** candidatos brasileiros a cargos técnicos, analistas e especialistas de TI, iniciantes ou experientes, em dispositivos móveis e desktop. Idioma inicial PT-BR.

**Proposta:** plano ajustável ao cargo de TI, especialidade, edital e disponibilidade, questões com explicações fundamentadas, rotina de revisão e métricas transparentes. O MVP deve funcionar com um conjunto pequeno de questões próprias/licenciadas e dados sintéticos de testes.

## 2. Escopo do MVP
| Área | Requisito | Aceite mínimo |
|---|---|---|
| Perfil | Escolaridade, cargo e especialidade de TI, região/banca/edital opcionais, experiência, disponibilidade | Fluxo ramificado, retrocesso preserva resposta, sem bloqueio de preferências opcionais. Troca de escolaridade revalida trilhas/cargos incompatíveis, com aviso (regra R2, §4.2). Respostas guardadas separadas da posição no fluxo; retomar no próximo passo pendente (regra R4, §4.2). |
| Planejamento | Plano explicável a partir de objetivos e tempo | Mesmo perfil/regras gera mesmo plano; edição recalcula sem apagar histórico; explicitar dados ausentes. |
| Questões | Catálogo de TI com matéria/assunto, tipo, opções, resposta, explicação, fonte/licença e vínculo curricular | Importar apenas registros válidos; sem vazamento antecipado da resposta. |
| Prática | Sessões curtas com resposta, correção e explicação | Uma tentativa por resposta submetida de forma idempotente; resultado e explicação após responder. |
| Revisão | Programar recuperação de conhecimento com regra inicial simples | Datas previsíveis, testes de relógio/limites, distinção entre prática e revisão. |
| Painel | Acertos, volume, assuntos e constância | Métricas calculadas a partir de eventos, períodos e denominadores claros; ausência de dados explicitada. |
| Conta | Autenticação segura, preferências, logout | Autorização server-side, isolamento entre usuários, recuperação segura e exclusão/exportação de dados. |
| QA | Mobile, teclado, acessibilidade, falhas e recuperação | Testes unitários, integração, e2e, smoke e CI com execução verificável. |

## 3. Fora do MVP
Carreiras não relacionadas à TI, marketplace, assinatura/pagamento, ranking competitivo, TRI, correção de redação por IA, importação em massa de bancos de terceiros, geração automática de questões sem revisão. Podem surgir como fases futuras após aprovação e evidência de qualidade, não são capacidades confirmadas da referência.

## 4. Modelo de domínio inicial (proposta, não engenharia reversa do backend)
- Profile, JobRole, Track, Region, ExamBoard, ExamNotice, NoticeRevision, SyllabusTopic, Subject, Topic.
- StudyPlan, PlanItem, Question, AnswerOption, Explanation, SourceLicense.
- PracticeSession, Attempt, ReviewSchedule, ProgressEvent.
- Account, Consent, DataRequest; identidade e perfis separados de dados públicos.

Decisões sobre banco, autenticação, API e frontend serão registradas em ADR antes da construção. Preferir componentes simples e serviços portáveis, não assumir stack do site pesquisado.

## 4.1 Recorte de TI

- Trilhas propostas: técnico/suporte, analista generalista, desenvolvimento, infraestrutura/redes/cloud, segurança, banco de dados, dados/IA e governança/contratações/auditoria de TI. Uma opção de preparação geral em TI não abrange outras carreiras. Permitir cargo e especialidade definidos ou ainda desconhecidos.
- Conhecimentos específicos: algoritmos, engenharia de software, testes e arquitetura; sistemas operacionais, redes, virtualização e nuvem; segurança e privacidade; bancos de dados e SQL; dados/IA; governança e gestão. São exemplos de taxonomia, não um edital universal.
- Conhecimentos comuns (Português, raciocínio lógico, legislação e outros) somente quando definidos no edital de TI escolhido ou em base geral explicitamente identificada. Não gerar pesos ou frequências de prova sem evidência.
- Cada item curricular tem órgão, banca, cargo/especialidade, URL do edital oficial, data/versão de retificação e local da referência. Separar tópicos normalizados da redação original; validar direitos das questões independentemente de sua disponibilidade pública. Sem edital, apresentar plano provisório claramente rotulado.
- Perfil não é prova de elegibilidade; conferir exigências do edital e não presumir que escolaridade selecionada habilite automaticamente o candidato.

## 4.2 Regras do onboarding — implicações dos REAs (v0.3)

As regras abaixo derivam apenas da observação pública do serviço de referência (REA-04, REA-05 e REA-06; cobertura 20/21 estados do onboarding; o estado `processing` não foi observado porque exige cadastro). Cada regra traz a sua proveniência; nenhuma altera o escopo do MVP (§3).

- **R1 — Subcargo/especialidade só quando muda o plano.** Perguntar o subcargo ou a especialidade dentro de uma trilha apenas quando a resposta muda matérias, banca ou edital. "Tanto faz / qualquer um / ainda não sei" é resposta válida e leva ao plano generalista da trilha, nunca a um beco sem saída. Nunca perguntar o subcargo duas vezes. *Proveniência: REA-04 §3.3; REA-05 §3.4 (follow-up confirmado em 5 trilhas policiais e em Educação / "Dar aula de uma matéria"; 7 trilhas sem follow-up vão direto a `state`).*
- **R2 — Revalidar a trilha quando a escolaridade mudar, com aviso.** Ao baixar ou subir a escolaridade depois de escolher trilha/cargo, revalidar a escolha: se ficar incompatível, avisar e oferecer manter ou trocar — nunca manter em silêncio uma escolha incompatível com CONTINUAR habilitado. *Proveniência: REA-04 §5 — na referência, a trilha incompatível continuava marcada sem aviso em 3 trocas testadas; isto é um defeito observado, não um padrão a copiar.*
- **R3 — Ordem região ↔ banca por regra explícita.** Órgão/banca conhecido (cargo específico com banca definida) → perguntar a banca primeiro; preparação geral → perguntar a região primeiro. *Proveniência: REA-06 §2 e §4 — os 5 fluxos testados (PF Agente/Escrivão/Delegado, Receita Federal, INSS) foram todos para `board-intent` sem passar por `state`. **Ressalva:** a rota vem com a ressalva estreita do REA-06 §3 — a limpeza total do perfil não foi possível, por isso uma hipotética resposta de `state` herdada de sessão anterior não foi descartada; a regra é [Provável], não provada sem ressalva. A ordem deve ser decidida por esta regra explícita, não por acidente de estado persistido.*
- **R4 — Respostas separadas da posição no fluxo.** Guardar as respostas separadas da posição no fluxo; ao voltar, retomar no próximo passo pendente, sem recomeçar do zero e sem repetir perguntas já respondidas. *Proveniência: REA-05 §5 (reload, URL direta e homepage mantêm as respostas; a posição no fluxo não é retomada) e REA-06 §4.*
- **R5 — Textos fixos por passo e versão.** O texto de cada passo do onboarding é fixo por versão; sem variantes silenciosas entre sessões ou caminhos. *Proveniência: REA-06 §4 — o mesmo passo (`board-intent`) mostrou textos e opções diferentes entre sessões; causa não verificada (caminho ou variante A/B).*
- **R6 — Cargo ainda desconhecido não recolhe dado.** Quem ainda não sabe o cargo vai para a trilha generalista de TI, sem pergunta adicional nesse passo. *Proveniência: REA-04 §2; REA-05 §2 (`general-career` existe nos três níveis de escolaridade, tela informativa, sem pergunta).*

**Sem alteração de escopo:** os REAs confirmam as exclusões do §3 — assinatura/pagamento, ranking competitivo e correção de redação por IA continuam fora do MVP (REA-04 §7). Nenhum peso, frequência ou fórmula foi acrescentado: os REAs não fornecem esses dados.

## 5. Segurança, LGPD, acessibilidade
Minimização, consentimento específico quando aplicável, retenção e exclusão; não guardar senha em texto ou segredos no repositório. Isolamento de usuário e autorização no servidor. WCAG como objetivo de engenharia, com teste de teclado, contraste, foco e leitor de tela; não declarar conformidade sem evidência.

## 6. Métricas e riscos
Progresso real: tentativas, taxa de acerto por assunto e revisão cumprida. Projeções rotuladas, nunca confundidas com aprovação prevista. Riscos: licença e qualidade do catálogo, viés da recomendação, baixa cobertura de testes, dependências, dados de menores e abandono. Mitigar por fonte, revisão pedagógica, critérios explícitos e testes.

## 7. Implantação incremental
F0 requisitos/governança; F1 núcleo de onboarding e plano; F2 catálogo e prática; F3 revisão/painel; F4 autenticação/segurança e integração; F5 aceitação, acessibilidade e piloto. Cada entrega com issue, especificação, regressão, CI e evidência.
