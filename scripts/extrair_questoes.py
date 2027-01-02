#!/usr/bin/env python3
"""Extrai questões de provas em PDF (formato FGV, alternativas A a E) e cruza com o gabarito.

Uso: python3 scripts/extrair_questoes.py [id ...]

Lê acervo/<id>.prova.pdf e acervo/<id>.gabarito.pdf e grava acervo/extraido/<id>.json.
Requer pdftotext (poppler-utils). Divergência entre prova e gabarito interrompe a prova:
nada é adivinhado, e o resultado sai sempre como não revisado.
"""
import json
import re
import subprocess
import sys
import unicodedata
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import provas_ti  # noqa: E402

LETRAS = "ABCDE"
IMAGEM = re.compile(r"\b(figura|imagem|gr[áa]fico|diagrama|ilustra[çc][ãa]o)\b", re.I)


def _executar(*comando):
    return subprocess.run(comando, capture_output=True, check=True, timeout=120).stdout.decode("utf-8")


def texto_do_pdf(caminho, *opcoes):
    texto = _executar("pdftotext", "-enc", "UTF-8", *opcoes, str(caminho), "-")
    if not texto.strip():
        raise ValueError(f"{Path(caminho).name}: sem camada de texto, exige OCR")
    return texto


def texto_em_colunas(caminho):
    """Lê a metade esquerda e depois a direita de cada página; cada metade termina em \\f."""
    largura, altura = re.search(r"Page size:\s+([\d.]+) x ([\d.]+)", _executar("pdfinfo", str(caminho))).groups()
    meio, altura = round(float(largura) / 2), str(round(float(altura)))
    metades = [texto_do_pdf(caminho, "-x", str(x), "-y", "0", "-W", str(meio), "-H", altura).split("\f")
               for x in (0, meio)]
    return "\f".join(metade for pagina in zip(*metades) for metade in pagina)


def _linhas(texto):
    """Devolve [(página, linha)] sem cabeçalhos e rodapés repetidos."""
    paginas = [[x.strip() for x in p.split("\n")] for p in texto.split("\f")]
    molde = [[re.sub(r"\d+", "#", x) for x in p] for p in paginas]
    # Só a borda da página conta, e só linhas com letras: número isolado pode ser questão.
    borda = Counter()
    for p in molde:
        cheias = [x for x in p if x]
        borda.update({x for x in cheias[:3] + cheias[-3:] if re.search(r"[^\W\d_]{3}", x)
                      and not re.match(r"\([A-E]\)", x)})
    repetidas = {x for x, n in borda.items() if n >= 3 and n * 2 > len(paginas)}
    return [(i, x) for i, (p, m) in enumerate(zip(paginas, molde), 1)
            for x, forma in zip(p, m) if forma not in repetidas]


def _juntar(linhas):
    return re.sub(r"\n{2,}", "\n\n", "\n".join(linhas)).strip()


def ler_prova(texto, colunas=1):
    """Lê as questões; com colunas=2, cada trecho entre \\f é meia página."""
    questoes, atual, campo, contexto = [], None, None, []
    for trecho, linha in _linhas(texto):
        pagina = (trecho - 1) // colunas + 1
        proximo = len(questoes) + 1
        completa = atual is None or campo == "E"
        # Uma questão só começa depois que a anterior chegou à alternativa E.
        if completa and re.fullmatch(r"\d{1,3}", linha) and int(linha) == proximo:
            atual = {"numero": proximo, "pagina": pagina, "contexto": _juntar(contexto), "enunciado": [],
                     "alternativas": {}}
            questoes.append(atual)
            campo, contexto = "enunciado", []
            continue
        if atual is None:
            continue
        marca = re.match(r"\(([A-E])\)\s*(.*)", linha)
        esperada = LETRAS[len(atual["alternativas"])] if len(atual["alternativas"]) < 5 else None
        if marca and marca[1] == esperada:
            campo = marca[1]
            atual["alternativas"][campo] = [marca[2]]
        elif campo == "enunciado" and linha == str(atual["numero"]) and not any(atual["enunciado"]):
            # O número anterior era o da página; este é o da questão.
            atual["pagina"] = pagina
        elif campo == "enunciado":
            atual["enunciado"].append(linha)
        elif campo == "E" and (contexto or (not linha and any(atual["alternativas"]["E"]))):
            # Após a linha em branco que encerra a E vem título de matéria ou texto-base.
            contexto.append(linha)
        else:
            atual["alternativas"][campo].append(linha)
    if not questoes:
        raise ValueError("nenhuma questão reconhecida")
    for q in questoes:
        q["enunciado"] = _juntar(q["enunciado"])
        q["alternativas"] = {k: _juntar(v) for k, v in q["alternativas"].items()}
        q["problemas"] = _problemas(q)
    return questoes


def _problemas(q):
    achados = []
    if not q["enunciado"]:
        achados.append("enunciado vazio")
    if len(q["alternativas"]) != 5:
        achados.append("faltam alternativas")
    if not all(q["alternativas"].values()):
        achados.append("alternativa vazia")
    if IMAGEM.search(q["enunciado"] + " " + q["contexto"]):
        achados.append("possível imagem")
    return achados


def _termos(titulo):
    plano = unicodedata.normalize("NFKD", titulo).encode("ascii", "ignore").decode().lower()
    plano = re.sub(r"\bti\b", "tecnologia da informacao", plano)
    return set(re.findall(r"[a-z0-9]+", plano)) - {"de", "da", "do", "e", "em", "a", "o"}


def ler_gabarito(texto, cargo, tipo):
    secoes, atual = [], None
    for linha in texto.replace("\f", "\n").split("\n"):
        titulo = re.fullmatch(r"\s*(.*?)\W*\btipo\s*(\d)\b\W*(?:\w+)?\s*", linha, re.I)
        if titulo:
            atual = (titulo[1], int(titulo[2]), [])
            secoes.append(atual)
        elif atual and linha.strip():
            atual[2].append(linha.split())
    alvo = _termos(cargo)
    candidatas = [s for s in secoes if s[1] == tipo and alvo <= _termos(s[0])]
    exatas = [s for s in candidatas if _termos(s[0]) == alvo]
    escolhidas = exatas or candidatas
    if len(escolhidas) != 1:
        raise ValueError(f"gabarito: {len(escolhidas)} seções para '{cargo}' tipo {tipo}")
    respostas, numeros = {}, None
    for itens in escolhidas[0][2]:
        if all(x.isdigit() for x in itens):
            if numeros:
                raise ValueError("gabarito: números sem respostas")
            numeros = [int(x) for x in itens]
        elif numeros:
            if len(itens) != len(numeros) or not all(re.fullmatch(r"[A-E*]", x) for x in itens):
                raise ValueError("gabarito: tabela desalinhada")
            respostas.update(zip(numeros, itens))
            numeros = None
    if numeros or not respostas:
        raise ValueError("gabarito: tabela incompleta")
    return respostas


def cruzar(questoes, respostas):
    numeros = {q["numero"] for q in questoes}
    if numeros != set(respostas):
        raise ValueError(f"prova com {len(numeros)} questões e gabarito com {len(respostas)}")
    for q in questoes:
        letra = respostas[q["numero"]]
        q["anulada"] = letra == "*"
        q["resposta"] = None if q["anulada"] else letra
    return questoes


def _conteudo(q):
    return re.sub(r"\s+", "", q["enunciado"] + "".join(q["alternativas"].values()))


def questoes_do_pdf(caminho, respostas):
    """Usa a leitura que bate com o gabarito e sinaliza onde as duas leituras divergem."""
    validas, erros = [], []
    for ler in (lambda: ler_prova(texto_do_pdf(caminho)), lambda: ler_prova(texto_em_colunas(caminho), 2)):
        try:
            validas.append(cruzar(ler(), respostas))
        except ValueError as erro:
            erros.append(str(erro))
    if not validas:
        raise ValueError("; ".join(dict.fromkeys(erros)))
    if len(validas) == 2:
        for q, outra in zip(*validas):
            if _conteudo(q) != _conteudo(outra):
                q["problemas"].append("ordem de leitura divergente")
    return validas[0]


def extrair(linha, acervo=provas_ti.ACERVO, tipo=1):
    acervo = Path(acervo)
    respostas = ler_gabarito(texto_do_pdf(acervo / f"{linha['id']}.gabarito.pdf", "-layout"),
                             linha["cargo"], tipo)
    dados = {k: linha[k] for k in ("id", "banca", "orgao", "cargo", "ano", "trilha", "url_prova", "url_gabarito")}
    dados |= {"tipo": tipo, "revisada": False, "questoes": questoes_do_pdf(acervo / f"{linha['id']}.prova.pdf", respostas)}
    saida = acervo / "extraido" / f"{linha['id']}.json"
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    return saida


def main(ids):
    linhas = {linha["id"]: linha for linha in provas_ti.carregar(provas_ti.CATALOGO)}
    desconhecidos = set(ids) - set(linhas)
    if desconhecidos:
        print("id fora do catálogo:", ", ".join(sorted(desconhecidos)), file=sys.stderr)
        return 1
    prontas, falhas = 0, 0
    for i in ids or linhas:
        if not ids and not (provas_ti.ACERVO / f"{i}.prova.pdf").exists():
            continue
        try:
            questoes = json.loads(extrair(linhas[i]).read_text(encoding="utf-8"))["questoes"]
        except (OSError, ValueError, subprocess.SubprocessError) as erro:
            falhas += 1
            print(f"{i}: FALHA, {erro}", file=sys.stderr)
            continue
        prontas += 1
        pendentes = sum(bool(q["problemas"]) for q in questoes)
        print(f"{i}: {len(questoes)} questões, {sum(q['anulada'] for q in questoes)} anuladas, "
              f"{pendentes} com alerta")
    print(f"{prontas} provas extraídas, {falhas} falhas")
    return int(bool(falhas) or not prontas)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
