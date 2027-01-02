#!/usr/bin/env python3
"""Valida o catálogo de provas de TI e baixa os PDFs das páginas oficiais.

Uso:
  python3 scripts/provas_ti.py validar
  python3 scripts/provas_ti.py baixar [--banca FGV] [--trilha dados]

Os PDFs ficam em acervo/, fora do Git. Só a biblioteca padrão é usada.
"""
import argparse
import csv
import hashlib
import json
import re
import sys
import time
import urllib.request
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

RAIZ = Path(__file__).resolve().parents[1]
CATALOGO = RAIZ / "data/provas_ti/provas.csv"
ACERVO = RAIZ / "acervo"
INICIO = date(2021, 1, 1)
COLUNAS = ["id", "banca", "orgao", "cargo", "trilha", "nivel", "ano", "data_aplicacao",
           "url_prova", "url_gabarito", "pagina_concurso", "observacao"]
TRILHAS = {"generalista", "suporte", "desenvolvimento", "infraestrutura", "seguranca",
           "dados", "governanca", "comum"}
NIVEIS = {"medio", "superior"}
# Ampliar somente com o domínio oficial da banca.
HOSTS = {"conhecimento.fgv.br", "www.cebraspe.org.br", "cdn.cebraspe.org.br"}
LIMITE = 30 * 1024 * 1024


def carregar(caminho):
    with open(caminho, newline="", encoding="utf-8") as arq:
        leitor = csv.DictReader(arq)
        if leitor.fieldnames != COLUNAS:
            raise ValueError(f"cabeçalho inesperado em {caminho}: {leitor.fieldnames}")
        linhas = list(leitor)
    if any(None in linha or None in linha.values() for linha in linhas):
        raise ValueError(f"linha com número errado de colunas em {caminho}")
    return linhas


def url_permitida(url, hosts=HOSTS, esquemas=("https",)):
    partes = urlsplit(url)
    return partes.scheme in esquemas and partes.hostname in hosts and "@" not in partes.netloc


def _erros_da_linha(linha):
    for campo in ("banca", "orgao", "cargo", "url_prova"):
        if not linha[campo].strip():
            yield f"{campo} vazio"
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", linha["id"]):
        yield "id inválido"
    if linha["trilha"] not in TRILHAS:
        yield "trilha desconhecida"
    if linha["nivel"] not in NIVEIS:
        yield "nível desconhecido"
    if not re.fullmatch(r"\d{4}", linha["ano"]) or int(linha["ano"]) < INICIO.year:
        yield "ano inválido ou fora da janela"
    if linha["data_aplicacao"]:
        try:
            if date.fromisoformat(linha["data_aplicacao"]) < INICIO:
                yield "data fora da janela"
        except ValueError:
            yield "data inválida"
    for campo in ("url_prova", "url_gabarito", "pagina_concurso"):
        if linha[campo] and not url_permitida(linha[campo]):
            yield f"{campo} não é de domínio oficial com https"


def validar(linhas):
    erros, vistos = [], set()
    for linha in linhas:
        erros += [f"{linha['id']}: {e}" for e in _erros_da_linha(linha)]
        for chave in (("id", linha["id"]), ("url_prova", linha["url_prova"])):
            if chave in vistos:
                erros.append(f"{linha['id']}: {chave[0]} repetido")
            vistos.add(chave)
    return erros


def _obter(url, hosts, esquemas, limite):
    class SomenteOficial(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            if not url_permitida(newurl, hosts, esquemas):
                raise ValueError("redirecionamento para fora do domínio oficial")
            return super().redirect_request(req, fp, code, msg, headers, newurl)

    if not url_permitida(url, hosts, esquemas):
        raise ValueError("URL fora do domínio oficial")
    pedido = urllib.request.Request(url, headers={"User-Agent": "ConcursoLab/0.1 (catalogo de provas)"})
    with urllib.request.build_opener(SomenteOficial).open(pedido, timeout=60) as resposta:
        corpo = resposta.read(limite + 1)
    if len(corpo) > limite:
        raise ValueError("arquivo acima do limite")
    if not corpo.startswith(b"%PDF"):
        raise ValueError("a resposta não é um PDF")
    return corpo


def baixar(linhas, destino, hosts=HOSTS, esquemas=("https",), pausa=2.0, limite=LIMITE):
    """Baixa prova e gabarito. Retorna (novos, falhas) e continua após cada falha."""
    destino = Path(destino)
    destino.mkdir(parents=True, exist_ok=True)
    arq_manifesto = destino / "manifesto.json"
    manifesto = json.loads(arq_manifesto.read_text(encoding="utf-8")) if arq_manifesto.exists() else {}
    novos, falhas = 0, []
    for linha in linhas:
        for tipo in ("prova", "gabarito"):
            url, nome = linha[f"url_{tipo}"], f"{linha['id']}.{tipo}.pdf"
            if not url or (manifesto.get(nome, {}).get("url") == url and (destino / nome).exists()):
                continue
            try:
                corpo = _obter(url, hosts, esquemas, limite)
            except (OSError, ValueError) as erro:
                falhas.append(f"{nome}: {erro}")
                continue
            (destino / nome).write_bytes(corpo)
            manifesto[nome] = {"url": url, "sha256": hashlib.sha256(corpo).hexdigest(),
                               "bytes": len(corpo), "baixado_em": date.today().isoformat()}
            arq_manifesto.write_text(json.dumps(manifesto, ensure_ascii=False, indent=2), encoding="utf-8")
            novos += 1
            time.sleep(pausa)
    return novos, falhas


def main():
    ap = argparse.ArgumentParser(description="Catálogo de provas de TI")
    ap.add_argument("acao", choices=["validar", "baixar"])
    ap.add_argument("--banca")
    ap.add_argument("--trilha", choices=sorted(TRILHAS))
    args = ap.parse_args()
    linhas = carregar(CATALOGO)
    erros = validar(linhas)
    if erros:
        print("\n".join(erros), file=sys.stderr)
        return 1
    com_gabarito = sum(bool(linha["url_gabarito"]) for linha in linhas)
    print(f"Catálogo válido: {len(linhas)} provas, {com_gabarito} com gabarito definitivo")
    if args.acao == "validar":
        return 0
    escolhidas = [linha for linha in linhas if args.banca in (None, linha["banca"])
                  and args.trilha in (None, linha["trilha"])]
    novos, falhas = baixar(escolhidas, ACERVO)
    print(f"{novos} arquivos novos, {len(falhas)} falhas")
    print("\n".join(falhas), file=sys.stderr)
    return bool(falhas)


if __name__ == "__main__":
    sys.exit(main())
