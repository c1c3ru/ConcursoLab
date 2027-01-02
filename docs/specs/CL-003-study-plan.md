# CL-003 — Motor de plano explicável

Risco R2 · [issue #3](https://github.com/c1c3ru/ConcursoLab/issues/3) · depende de CL-002; catálogo real CL-004 ainda pendente.

## Especificação e aceite

- Entrada: perfil concluído revalidado pelo mesmo contrato do onboarding. Escolaridade, objetivo e disponibilidade válidos; não inferir elegibilidade. Região e banca são preferências; não alteram pesos sem evidência.
- Política `CL-003 v1`: uma matéria por dia sugerido, ciclo com todos os tópicos. Na taxonomia própria pré-edital, a ordem pedagógica é explicitamente proposta, não classificação por incidência. Para currículo recebido, primeiro conhecimentos específicos e depois comuns presentes no próprio currículo; empate por ID em ordem lexicográfica. Nenhum peso de prova presumido.
- Orçamento diário: piso(50% prática), piso(30% explicação), saldo para revisão. Soma exata, minutos inteiros, sem estimar velocidade ou número de questões. Todos os tempos aceitos (30, 60, 120, 180, 240) mantêm cada fase não decrescente.
- A elaboração não lê ou grava tentativas. Valores de questões estimadas e respondidas permanecem `null` (ausência de dados, não zero). UI exibe atividades propostas, não prática implementada; edição de disponibilidade/objetivo recalcula pelo perfil local, preservando escolhas válidas. Não existe ainda histórico real para testar; persistência/isolamento e manutenção de tentativas exigirão CL-005/006/008.
- Perfil pré-edital ou edital digitado sem correspondência: plano provisório, apenas tópicos de TI. Não incluir matérias comuns genéricas sem currículo validado.
- Contrato de entrada opcional de currículo: referência do edital, trilha, revisão, URL HTTPS sem credenciais, 1 a 100 tópicos com ID único estável, título, categoria específica/comum e localização no edital. Correspondência é exata (sem busca fuzzy). Currículo fornecido inválido, divergente ou vazio não produz plano oficial nem resultado zero. A validação estrutural não autentica a origem; CL-004 deve fornecer adaptador com proveniência oficial verificada e identidade/versionamento do cargo/edital. A interface atual deliberadamente não envia currículo ao motor: somente modo provisório ativo. O modo currículo é testado com fixtures sintéticas, não conteúdo de concurso importado.

## Proveniência e limites

A base própria de TI parte da seção 4.1 do [PRD](../PRD.md) e da síntese de fontes oficiais em [REA-03-TI](../research/REA-03-TI.md), que cita TJPB/FGV, TCE/RN/Cebraspe, TCE/PE/FGV e CGU/Cebraspe. São categorias de preparação, não transcrição oficial, promessa de cobertura ou evidência de frequência. Não copiar questões. A ordem e a divisão 50/30/20 são regras editoriais iniciais do ConcursoLab, não uma afirmação sobre eficácia pedagógica.

## Verificação

Testes escritos antes da implementação da função: 6 falhas esperadas de 8 contra scaffold sem comportamento; 8 aprovados após implementação. O teste metamórfico testa as 9 trilhas × 5 disponibilidades, verifica orçamento exato e monotonicidade das fases. Também cobre catálogo vazio, erro de dados, IDs duplicados, mudança de edital/revisão, reordenação do catálogo, não mutação e ausência de dados reais. Novo cenário E2E mobile percorre perfil, tempo, busca, plano, edição, recarga e edital não confirmado, mantendo os 2 E2E anteriores e smoke intactos. O CI usa Chromium real; não há novo serviço, credenciais, dependências ou deploy. Revisão independente antes do merge e integração com CL-004/CL-005 antes do aceite completo da issue.
