"""Extração com provas sintéticas. Nenhum conteúdo real de banca é usado aqui."""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import extrair_questoes as ex  # noqa: E402


def questao(n, corpo="Enunciado sintético.", e="opção E"):
    return f"{n}\n{corpo}\n(A) opção A\n(B) opção B\n(C) opção C\n(D) opção D\n(E) {e}\n\n"


GABARITO = """ÓRGÃO FICTÍCIO
GABARITO DEFINITIVO

Analista de Tecnologia da Informação - Dados - TIPO 1
 1    2    3
 A    *    C
 4    5
 D    E
(*) Questão anulada

Analista de Tecnologia da Informação - Dados - TIPO 2
 1    2    3    4    5
 E    D    *    B    A

Analista de Tecnologia da Informação - Dados Espaciais - TIPO 1
 1    2    3    4    5
 B    B    B    B    B
"""


def pdf(paginas):
    """PDF mínimo: cada página é uma lista de (x, y, texto)."""
    objs = ["<</Type/Catalog/Pages 2 0 R>>", "", "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>"]
    filhos = []
    for itens in paginas:
        fluxo = "".join("BT /F1 10 Tf %d %d Td (%s) Tj ET\n" % (
            x, y, t.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)")) for x, y, t in itens)
        objs.append(f"<</Length {len(fluxo.encode('cp1252'))}>>stream\n{fluxo}endstream")
        objs.append(f"<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents {len(objs)} 0 R"
                    "/Resources<</Font<</F1 3 0 R>>>>>>")
        filhos.append(f"{len(objs)} 0 R")
    objs[1] = f"<</Type/Pages/Count {len(filhos)}/Kids[{' '.join(filhos)}]>>"
    saida, pos = b"%PDF-1.4\n", []
    for i, o in enumerate(objs, 1):
        pos.append(len(saida))
        saida += f"{i} 0 obj\n{o}\nendobj\n".encode("cp1252")
    xref = len(saida)
    saida += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    saida += b"".join(b"%010d 00000 n \n" % p for p in pos)
    return saida + f"trailer<</Size {len(objs) + 1}/Root 1 0 R>>\nstartxref\n{xref}\n%%EOF".encode()


class Prova(unittest.TestCase):
    def test_separa_enunciado_alternativas_e_pagina(self):
        q = ex.ler_prova(questao(1) + "\f" + questao("02", "Duas\nlinhas."))
        self.assertEqual([(x["numero"], x["pagina"]) for x in q], [(1, 1), (2, 2)])
        self.assertEqual(q[1]["enunciado"], "Duas\nlinhas.")
        self.assertEqual(q[0]["alternativas"]["E"], "opção E")
        self.assertEqual([x["problemas"] for x in q], [[], []])

    def test_numero_solto_no_enunciado_nao_abre_questao(self):
        q = ex.ler_prova(questao(1, "Considere a tabela:\n1\n2\n3") + questao(2))
        self.assertEqual([x["numero"] for x in q], [1, 2])
        self.assertIn("2\n3", q[0]["enunciado"])

    def test_titulo_entre_questoes_vira_contexto_da_seguinte(self):
        q = ex.ler_prova(questao(1) + "Banco de Dados\n\n" + questao(2))
        self.assertEqual(q[0]["alternativas"]["E"], "opção E")
        self.assertEqual(q[1]["contexto"], "Banco de Dados")

    def test_cabecalho_e_rodape_repetidos_sao_removidos(self):
        paginas = [f"ÓRGÃO FICTÍCIO\n\n{questao(n)}Página {n}" for n in (1, 2, 3)]
        texto = json.dumps(ex.ler_prova("\f".join(paginas)), ensure_ascii=False)
        self.assertNotIn("FICTÍCIO", texto)
        self.assertNotIn("Página", texto)

    def test_numero_da_pagina_igual_ao_da_proxima_questao(self):
        q = ex.ler_prova(questao(1) + "2\n\f" + questao(2))
        self.assertEqual((q[1]["enunciado"], q[1]["pagina"]), ("Enunciado sintético.", 2))

    def test_sinaliza_o_que_exige_revisao(self):
        casos = {"alternativa vazia": questao(1, e=""), "possível imagem": questao(1, "Observe a figura a seguir."),
                 "enunciado vazio": questao(1, "")}
        for esperado, texto in casos.items():
            with self.subTest(esperado):
                self.assertIn(esperado, ex.ler_prova(texto)[0]["problemas"])

    def test_texto_sem_questoes_falha_em_vez_de_devolver_vazio(self):
        with self.assertRaises(ValueError):
            ex.ler_prova("   \f  ")


class Gabarito(unittest.TestCase):
    def test_escolhe_cargo_e_tipo_exatos(self):
        self.assertEqual(ex.ler_gabarito(GABARITO, "Analista de TI - Dados", 1),
                         {1: "A", 2: "*", 3: "C", 4: "D", 5: "E"})
        self.assertEqual(ex.ler_gabarito(GABARITO, "Analista de TI - Dados", 2)[1], "E")

    def test_cargo_ausente_ou_ambiguo_falha(self):
        for cargo in ("Analista de TI - Redes", "Analista de TI"):
            with self.subTest(cargo), self.assertRaises(ValueError):
                ex.ler_gabarito(GABARITO, cargo, 1)

    def test_tabela_desalinhada_falha(self):
        with self.assertRaises(ValueError):
            ex.ler_gabarito("Dados - TIPO 1\n 1  2  3\n A  B\n", "Dados", 1)


class Cruzamento(unittest.TestCase):
    def test_marca_resposta_e_anulada(self):
        q = ex.cruzar(ex.ler_prova(questao(1) + questao(2)), {1: "C", 2: "*"})
        self.assertEqual([(x["resposta"], x["anulada"]) for x in q], [("C", False), (None, True)])

    def test_divergencia_de_quantidade_falha(self):
        q = ex.ler_prova(questao(1) + questao(2))
        for gab in ({1: "A"}, {1: "A", 2: "B", 3: "C"}):
            with self.subTest(gab), self.assertRaises(ValueError):
                ex.cruzar(q, gab)


@unittest.skipUnless(shutil.which("pdftotext"), "pdftotext não instalado")
class FluxoCompleto(unittest.TestCase):
    def test_pdf_em_duas_colunas_ate_json(self):
        def coluna(x, numeros):
            itens, y = [], 800
            for n in numeros:
                for linha in questao(n, f"Enunciado sintético número {n} com texto.").split("\n"):
                    if linha:
                        itens.append((x, y, linha))
                    y -= 13
                y -= 13
            return itens

        gab = [(50, 800 - 14 * i, linha) for i, linha in enumerate(GABARITO.split("\n")) if linha]
        linha = {"id": "ficticia", "cargo": "Analista de TI - Dados", "url_prova": "https://exemplo/p",
                 "url_gabarito": "https://exemplo/g", "banca": "X", "orgao": "Y", "ano": "2024", "trilha": "dados"}
        with tempfile.TemporaryDirectory() as d:
            acervo = Path(d)
            (acervo / "ficticia.prova.pdf").write_bytes(pdf([coluna(50, (1, 2, 3)) + coluna(320, (4, 5))]))
            (acervo / "ficticia.gabarito.pdf").write_bytes(pdf([gab]))
            saida = ex.extrair(linha, acervo)
            dados = json.loads(saida.read_text(encoding="utf-8"))
        self.assertEqual([q["resposta"] for q in dados["questoes"]], ["A", None, "C", "D", "E"])
        self.assertIn("número 4", dados["questoes"][3]["enunciado"])
        self.assertEqual(dados["url_prova"], linha["url_prova"])
        self.assertFalse(dados["revisada"])

    def test_leituras_divergentes_sao_sinalizadas(self):
        itens = [(50, 800 - 14 * i, t) for i, t in enumerate(
            questao(1, "Linha longa que atravessa o meio da página inteira e seria cortada em duas partes na leitura").split("\n")) if t]
        with tempfile.TemporaryDirectory() as d:
            arq = Path(d) / "x.pdf"
            arq.write_bytes(pdf([itens]))
            q = ex.questoes_do_pdf(arq, {1: "A"})
        self.assertIn("meio da página", q[0]["enunciado"])
        self.assertIn("ordem de leitura divergente", q[0]["problemas"])

    def test_pdf_sem_texto_pede_ocr(self):
        with tempfile.TemporaryDirectory() as d:
            arq = Path(d) / "x.pdf"
            arq.write_bytes(pdf([[]]))
            with self.assertRaisesRegex(ValueError, "OCR"):
                ex.texto_do_pdf(arq)


if __name__ == "__main__":
    unittest.main()
