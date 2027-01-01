# REA 03 — ConcursoLab: concursos exclusivamente de TI

**Data:** 31/12/2026 (horário de Fortaleza). Fase de investigação pública, sem criar conta. Continuação de [REA 01](REA-01.md) e [REA 02](REA-02.md). A REA CLI 7.2.0 analisou o módulo público na fase 1; nesta fase as transições foram observadas em navegador, não em nova captura REA ou análise de backend.

## Evidência nova de interface

Em `/comecar?step=track`, a carreira TI apresenta seis alternativas: preparação geral, suporte/manutenção, analista generalista, desenvolvimento, infraestrutura/redes e dados. São categorias funcionais observadas, não copiadas como design de produto.

| Experimento | Transição observada |
|---|---|
| Infraestrutura/redes, em vez de desenvolvimento | track → state |
| Abrangência nacional em vez de UF | state → general-state → board-intent |
| Banca ainda desconhecida | board-intent → general-board → experience |
| Voltar até track | escolha de infraestrutura permaneceu selecionada |
| Trocar por preparação geral de TI | track → general-track → state; opção nacional permaneceu |

Três estados antes apenas estáticos foram percorridos nesta rodada: general-track, general-state e general-board. Cobertura acumulada: 18/21 chaves declaradas. Permanecem não observados: general-career, track-follow-up e processing. O primeiro não se aplica ao produto exclusivo de TI; não inferimos a condição de ativação de track-follow-up ou o processamento autenticado. Não foi efetuada coleta de questões, autenticação ou chamada direta a API. A interface não confirma quais matérias ou pesos compõem o plano final.

## Corroboração com editais oficiais

Uma plataforma especializada deve usar fontes oficiais, não apenas a taxonomia do serviço de referência. Exemplos verificados em documentos/páginas das organizadoras:

- [TJPB, FGV, edital retificado de 2026](https://conhecimento.fgv.br/sites/default/files/concursos/edital-retificado-tjpb_11.11.pdf): diferencia sete especialidades de analista de TI, cobrindo software, bancos, infraestrutura, governança, segurança, IA e análise de dados.
- [TCE/RN, Cebraspe, edital 2025](https://cdn.cebraspe.org.br/concursos/TCE_RN_25/arquivos/396F9190B44FB2741EF67D9340D44027247611E0939FB1BF9C6944F7BE3B5CDF.pdf): recortes de desenvolvimento/inteligência e infraestrutura/segurança/suporte; o segundo inclui administração de sistemas, redes e proteção da informação.
- [TCE/PE, FGV, edital 01/2025](https://conhecimento.fgv.br/sites/default/files/concursos/tce-pe-edital-de-abertura-30.05.2025.pdf): exemplos de governança, gestão de serviços, segurança, privacidade e computação em nuvem.
- [CGU, Cebraspe, edital 2026 e retificações](https://www.cebraspe.org.br/concursos/cgu_26_affc): especialidades de auditoria em ciência de dados, infraestrutura e desenvolvimento.

Essa amostra sustenta a existência das trilhas, não suas frequências, pesos, cobertura nacional ou exigência universal. A redação dos editais não deve ser copiada no catálogo de questões; guardar referência e normalizar tópicos. Confirmar versão e requisitos no edital selecionado.

## Decisão de produto (independente)

ConcursoLab será exclusivamente para cargos de TI: técnico/suporte, analista geral, desenvolvimento, infraestrutura/redes/cloud, segurança, banco de dados, engenharia/ciência de dados e IA, governança/contratações/auditoria de TI. Especialidades podem coexistir. Conhecimentos comuns entram somente quando relevantes ao edital de TI; sem outras carreiras.

Onboarding proposto: escolaridade → cargo/especialidade (ou plano geral TI) → edital conhecido ou preparação pré-edital → região/banca opcionais → experiência/disponibilidade → plano com fontes e versão. A carreira é fixa; não exibir seletor de áreas externas. Sem edital, usar uma base de TI declaradamente provisória e nunca inventar pesos. Preservar escolhas válidas no retorno e limpar/informar dependências incompatíveis ao mudar cargo/edital.

### Prioridade de entrega
1. CL-001 arquitetura e CI.
2. CL-002 máquina de estados e catálogo próprio de tipos de cargos.
3. CL-003 alocação explicável por tempo e edital, sem inferências de frequência.
4. CL-004 modelagem e importação de edital/currículo e questões próprias/licenciadas; integrar com motor de plano antes de aceitar fluxo completo.
5. CL-005 a CL-009 prática, revisão, indicadores, identidade e piloto com cenários TI.

Não houve implementação do produto. Provas de execução de área autenticada e algoritmos internos da referência permanecem ausentes e não são necessárias para iniciar uma implementação original.
