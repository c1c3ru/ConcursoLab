# Banco de questões de TI

**Status:** catálogo inicial e extrator prontos. Nenhuma questão foi importada ainda. Relaciona-se com a issue #4 (CL-004).

## Escopo
- Provas de TI aplicadas ou de concursos abertos desde **01/01/2021** (janela de seis anos em 31/12/2026).
- Meta: todas as bancas com prova pública online. A cobertura atual é parcial e está descrita abaixo.
- Fonte: site oficial da banca. Sites de terceiros servem só como indício de que a prova existe.

## Arquivos
| Caminho | Conteúdo |
|---|---|
| `data/provas_ti/provas.csv` | Provas com link oficial, trilha, nível, ano e gabarito definitivo quando localizado |
| `data/provas_ti/fila.csv` | Provas identificadas que ainda precisam do link oficial ou de confirmação |
| `scripts/provas_ti.py` | Valida o catálogo e baixa os PDFs para `acervo/`, fora do Git |
| `scripts/extrair_questoes.py` | Lê os PDFs baixados, separa as questões e cruza com o gabarito |

```sh
python3 scripts/provas_ti.py validar
python3 scripts/provas_ti.py baixar --banca FGV
python3 scripts/extrair_questoes.py
python3 -m unittest discover -s tests -v
```

## Cobertura em 31/12/2026
- Catalogadas: 38 provas de 12 órgãos, todas da FGV; 35 com gabarito definitivo.
- Na fila: 34 provas de FGV, Cebraspe, FCC, Cesgranrio, Quadrix, Instituto AOCP, IBFC e Vunesp.
- Os links vieram das páginas oficiais ou de busca restrita a elas. **Os PDFs não foram baixados**: o ambiente de trabalho não tem acesso aos sites das bancas.
- A trilha é uma classificação inicial pelo nome do cargo, a revisar com o conteúdo da prova.

## Extração
- Requer `pdftotext` e `pdfinfo` (pacote poppler-utils). Formato atendido: FGV, alternativas de A a E, tipo 1.
- Grava `acervo/extraido/<id>.json`, fora do Git, com origem, página, resposta, anuladas e `revisada: false`.
- Recusa a prova quando a quantidade de questões não bate com o gabarito, o cargo é ambíguo ou o PDF não tem texto.
- Sinaliza alternativa vazia, possível imagem e ordem de leitura divergente. **Ausência de alerta não substitui revisão humana.**
- Só foi testado com PDFs sintéticos. O formato real pode exigir ajustes.

## Direitos de uso
- O TJ-SP decidiu, por maioria, que questões de prova não têm, por si só, proteção autoral, por falta de originalidade ([ConJur, 2024](https://conjur.com.br/2024-abr-08/questoes-de-prova-nao-tem-protecao-de-direito-autoral-diz-tj-sp/)). O caso era de certificação privada e não vincula outros tribunais.
- Textos literários, jornalísticos e imagens usados nas provas podem ter titular próprio. Tratar separadamente, com link ou descarte.
- Comentários de professores, classificações e bases de outros sites não devem ser copiados.
- Antes do uso comercial, obter parecer jurídico e conferir edital e termos da banca.

## Conteúdo do boaResposta
Não extrair do aplicativo. Se o mantenedor for o titular, o caminho é exportar do banco de dados ou do painel, em formato estruturado, com registro da origem de cada questão e do direito de uso. Comentários e conteúdo feitos por terceiros exigem autorização.

## Próximas etapas
1. Baixar os PDFs da FGV e conferir prova contra gabarito.
2. Rodar o extrator nos PDFs reais e ajustar o que divergir.
3. Revisar por amostragem e classificar por matéria e assunto.
4. Repetir por banca, começando por Cebraspe, que usa itens de certo ou errado.
