# REA 03 — Complemento: escolaridade, projeção e persistência

**Data:** 31/12/2026. **Alvo:** https://www.boaresposta.app/comecar. **Issue:** #10.
**Método:** navegação em navegador na nuvem, sem login, com perfil fictício. Sem cadastro, envio de formulário, chamada fabricada à API ou coleta de questões. Textos da interface são resumidos, não transcritos.

Complementa o [REA 03](REA-03-TI.md), feito em sessão separada no mesmo dia. As duas sessões chegaram aos mesmos três estados novos.

**Recorte:** por decisão do mantenedor em 31/12/2026, o ConcursoLab atende somente concursos de TI. As demais carreiras não foram percorridas.

## 1. Estados alcançados nesta fase

| Estado | Origem e condição | Comportamento | Próximo |
|---|---|---|---|
| `general-track` | `track`, ao escolher a opção generalista de TI | Tela informativa, sem pergunta | `state` |
| `general-state` | `state`, ao escolher abrangência nacional | Tela informativa | `board-intent` |
| `general-board` | `board-intent`, ao deixar a banca por conta do serviço | Tela informativa | `experience` |

Total acumulado: **18 das 21 chaves** declaradas. Não alcançadas:

- `general-career`: associada, pelo nome, à carreira indecisa; fora do recorte TI e não percorrida.
- `track-follow-up`: não apareceu em nenhuma das seis trilhas de TI com escolaridade superior. A condição de entrada é desconhecida.
- `processing`: não alcançado. A hipótese de que exige cadastro continua sem confirmação.

## 2. Fluxo de TI observado

```text
education -> career (TI) -> track
  ├─ generalista -> general-track ─┐
  └─ trilha específica ────────────┴─> state
state
  ├─ nacional -> general-state ──────────┐
  └─ escolher estado -> state-pick (*) ──┴─> board-intent
board-intent
  ├─ automática -> general-board ──┐
  └─ banca conhecida -> boards (*) ┴─> experience
experience -> pain-points -> encouragement -> study-time -> practice -> signup (*)
```

(*) Observado no REA-02, não repetido aqui.

## 3. Trilhas de TI e escolaridade

| Trilha | Destino após escolher (superior) | Apresentação com ensino médio |
|---|---|---|
| Generalista | `general-track` | Disponível |
| Técnico em informática | `state` | Disponível |
| Analista de TI | `state` | Separada como "pede ensino superior" |
| Desenvolvimento de sistemas | `state` (REA-02) | Separada |
| Infraestrutura e redes (inclui segurança) | `state` | Separada |
| Dados | `state` | Separada |

- Com ensino médio, as trilhas de nível superior são **agrupadas, não bloqueadas**: seguem no DOM como opções selecionáveis. Uma trilha superior já escolhida **continuou marcada** após a troca para ensino médio, com o avanço habilitado. Não foi testado o que acontece ao prosseguir.
- Ensino fundamental não foi testado.
- A carreira TI é descrita por cargos de técnico e analista. Cargos de outras carreiras com especialidade em TI (por exemplo, auditoria fiscal ou controle) não aparecem como opção nas trilhas de TI.

## 4. Projeção de volume

| Tempo diário | Dia 1 | Dia 2 | Um mês | Três meses | Fonte |
|---|---:|---:|---:|---:|---|
| 30 min | 20 | 40 | 600 | 1.800 | REA-02 |
| 1 h | 40 | 80 | 1.200 | 3.600 | REA-02 |
| 2 h | 80 | 160 | 2.400 | 7.200 | REA-03 |
| 3 h | 120 | 240 | 3.600 | 10.800 | REA-03 |
| 4 h ou mais | 160 | 320 | 4.800 | 14.400 | REA-03 |

As cinco faixas são compatíveis com **40 questões por hora**, com meses de 30 dias. A faixa aberta "4 h ou mais" é calculada como 4 h. Isso equivale a 90 segundos por questão; nenhuma parcela para explicação ou revisão é exibida. Só um perfil foi usado em cada faixa, então não se pode afirmar que a projeção ignora trilha ou experiência.

## 5. Persistência

Recarregar a página pela URL da etapa manteve trilha, tempo e escolaridade. Persistência após fechar o navegador ou em outro dispositivo **não testada**; mecanismo de armazenamento não inspecionado.

## 6. Implicações para o ConcursoLab (a validar)

O escopo e as trilhas estão no [PRD](../PRD.md). Este complemento acrescenta:

1. Revalidar a trilha quando a escolaridade mudar, com aviso em vez de manter em silêncio uma escolha incompatível.
2. Não adotar ritmo fixo de questões por hora; separar tempo de prática, explicação e revisão.
3. Prever cargos de outras carreiras com especialidade em TI, como auditoria.

## 7. Limites

Uma sessão, um navegador, 31/12/2026. Não houve captura de rede (ver #11). Nada aqui descreve backend, algoritmo de recomendação ou área interna.

## Rodada de fechamento
Veja [estados residuais e retomada](REA-03-TI-fechamento.md) para a classificação estática das três chaves restantes e o controle de encerramento/reabertura de aba.
