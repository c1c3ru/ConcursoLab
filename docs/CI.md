# CI e segurança: fase inicial

Recorte da CL-001, risco R2 (controle automatizado de contribuição). Ainda não existe aplicativo ou stack de produto definida; não declarar build, testes funcionais ou SAST do aplicativo aprovados.

| Workflow | Executa | Condição de falha |
|---|---|---|
| CI inicial | Sintaxe dos workflows com actionlint, diff sem whitespace inválido, testes unitários do validador e documentos obrigatórios/links simples do README | Ferramenta indisponível ou checksum incorreto, erro de lint, diff inválido, teste ausente/falho ou todos pulados, documento/link inválido |
| Segurança inicial | Gitleaks no histórico alcançável pelo commit verificado, com saída redactada | Achado de credencial, erro na ferramenta ou checksum incorreto |

Ambos executam em PRs e pushes para main e podem ser disparados manualmente após integração. Utilizam runners Ubuntu padrão do GitHub, tokens somente leitura e checkout sem persistir credenciais; sem secrets de repositório, runners próprios, publicação, deploy ou execução privilegiada de PRs externos. Actions fixadas por SHA e binários por versão e SHA-256. Dependabot acompanha GitHub Actions semanalmente; versões dos binários exigem atualização revisada de versão e checksum.

## Reprodução local

Python 3.12, sem dependências adicionais para o validador:

```sh
python3 -m unittest discover -s tests -v
python3 scripts/check_repository.py
git diff --check
```

O pipeline recusa suíte vazia. Para reproduzir os demais passos, use as mesmas versões e hashes nos YAMLs e execute actionlint e Gitleaks com os argumentos dos workflows, a partir da raiz.

## Limites e próximas entregas

- O verificador de documentação não é um parser Markdown completo; verifica os quatro documentos obrigatórios e links relativos simples do README, sem acessar sites de terceiros.
- Gitleaks é detecção de padrões, não garantia de ausência de segredos; não substitui revisão, rotação de chaves nem GitHub Secret Protection. Não publicar saídas brutas com valores.
- CL-001 ainda exige ADR, scaffold reproduzível, lint/build/testes reais do produto que falhem se ausentes, configuração de ambiente sem segredos e análise de dependências adequada à stack. Adicionar essas verificações antes de integrar código do produto.
- CodeQL/SCA e E2E dependem da linguagem e arquitetura; não criar jobs vazios nem releases/deploy antes de maturidade. Recomenda-se tornar checks aprovados obrigatórios na proteção de main após verificação, sem liberar PRs de forks para uso de segredos.
- Sem autorização de merge nesta rodada; seguir governança do AGENTS.md.
