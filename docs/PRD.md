# PRD — ConcursoLab (v0.1)

Status: proposta inicial, sem implementação. A documentação de pesquisa registra observações de um serviço de referência; decisões deste PRD são próprias do ConcursoLab.

## 1. Problema e objetivos
Candidatos a concursos precisam saber o que estudar, praticar com material confiável, revisar no tempo certo e perceber evolução sem depender de volume excessivo ou métricas ilusórias.

**Público:** candidatos brasileiros, iniciantes ou experientes, em dispositivos móveis e desktop. Idioma inicial PT-BR.

**Proposta:** plano ajustável à carreira e disponibilidade, questões com explicações fundamentadas, rotina de revisão e métricas transparentes. O MVP deve funcionar com um conjunto pequeno de questões próprias/licenciadas e dados sintéticos de testes.

## 2. Escopo do MVP
| Área | Requisito | Aceite mínimo |
|---|---|---|
| Perfil | Escolaridade, carreira/trilha, região/banca opcional, experiência, disponibilidade | Fluxo ramificado, retrocesso preserva resposta, sem bloqueio de preferências opcionais. |
| Planejamento | Plano explicável a partir de objetivos e tempo | Mesmo perfil/regras gera mesmo plano; edição recalcula sem apagar histórico; explicitar dados ausentes. |
| Questões | Catálogo com matéria/assunto, tipo, opções, resposta, explicação, fonte/licença | Importar apenas registros válidos; sem vazamento antecipado da resposta. |
| Prática | Sessões curtas com resposta, correção e explicação | Uma tentativa por resposta submetida de forma idempotente; resultado e explicação após responder. |
| Revisão | Programar recuperação de conhecimento com regra inicial simples | Datas previsíveis, testes de relógio/limites, distinção entre prática e revisão. |
| Painel | Acertos, volume, assuntos e constância | Métricas calculadas a partir de eventos, períodos e denominadores claros; ausência de dados explicitada. |
| Conta | Autenticação segura, preferências, logout | Autorização server-side, isolamento entre usuários, recuperação segura e exclusão/exportação de dados. |
| QA | Mobile, teclado, acessibilidade, falhas e recuperação | Testes unitários, integração, e2e, smoke e CI com execução verificável. |

## 3. Fora do MVP
Marketplace, assinatura/pagamento, ranking competitivo, TRI, correção de redação por IA, importação em massa de bancos de terceiros, geração automática de questões sem revisão. Podem surgir como fases futuras após aprovação e evidência de qualidade, não são capacidades confirmadas da referência.

## 4. Modelo de domínio inicial (proposta, não engenharia reversa do backend)
- Profile, Career, Track, Region, ExamBoard, Subject, Topic.
- StudyPlan, PlanItem, Question, AnswerOption, Explanation, SourceLicense.
- PracticeSession, Attempt, ReviewSchedule, ProgressEvent.
- Account, Consent, DataRequest; identidade e perfis separados de dados públicos.

Decisões sobre banco, autenticação, API e frontend serão registradas em ADR antes da construção. Preferir componentes simples e serviços portáveis, não assumir stack do site pesquisado.

## 5. Segurança, LGPD, acessibilidade
Minimização, consentimento específico quando aplicável, retenção e exclusão; não guardar senha em texto ou segredos no repositório. Isolamento de usuário e autorização no servidor. WCAG como objetivo de engenharia, com teste de teclado, contraste, foco e leitor de tela; não declarar conformidade sem evidência.

## 6. Métricas e riscos
Progresso real: tentativas, taxa de acerto por assunto e revisão cumprida. Projeções rotuladas, nunca confundidas com aprovação prevista. Riscos: licença e qualidade do catálogo, viés da recomendação, baixa cobertura de testes, dependências, dados de menores e abandono. Mitigar por fonte, revisão pedagógica, critérios explícitos e testes.

## 7. Implantação incremental
F0 requisitos/governança; F1 núcleo de onboarding e plano; F2 catálogo e prática; F3 revisão/painel; F4 autenticação/segurança e integração; F5 aceitação, acessibilidade e piloto. Cada entrega com issue, especificação, regressão, CI e evidência.
