"""Contrato do catálogo de provas e download contra um servidor HTTP real."""
import csv
import http.server
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import provas_ti  # noqa: E402

BASE = {
    "id": "fgv-x-2024-dev", "banca": "FGV", "orgao": "X", "cargo": "Analista de TI",
    "trilha": "desenvolvimento", "nivel": "superior", "ano": "2024", "data_aplicacao": "2024-11-17",
    "url_prova": "https://conhecimento.fgv.br/a.pdf", "url_gabarito": "", "pagina_concurso": "",
    "observacao": "",
}


class Validacao(unittest.TestCase):
    def erros(self, *mudancas):
        return provas_ti.validar([{**BASE, **m} for m in mudancas])

    def test_catalogo_versionado_e_valido(self):
        linhas = provas_ti.carregar(RAIZ / "data/provas_ti/provas.csv")
        self.assertGreater(len(linhas), 0)
        self.assertEqual(provas_ti.validar(linhas), [])

    def test_aceita_linha_valida_e_inicio_exato_da_janela(self):
        self.assertEqual(self.erros({}), [])
        self.assertEqual(self.erros({"ano": "2021", "data_aplicacao": "2021-01-01"}), [])

    def test_rejeita_dado_invalido(self):
        casos = {
            "fora da janela": {"ano": "2020", "data_aplicacao": ""},
            "data fora da janela": {"ano": "2021", "data_aplicacao": "2020-12-31"},
            "data impossível": {"data_aplicacao": "2024-02-31"},
            "ano não numérico": {"ano": "dois mil"},
            "espelho de terceiros": {"url_prova": "https://arquivos.qconcursos.com/a.pdf"},
            "host parecido": {"url_prova": "https://conhecimento.fgv.br.exemplo.com/a.pdf"},
            "credencial na URL": {"url_prova": "https://conhecimento.fgv.br@exemplo.com/a.pdf"},
            "sem TLS": {"url_gabarito": "http://conhecimento.fgv.br/a.pdf"},
            "sem prova": {"url_prova": ""},
            "trilha desconhecida": {"trilha": "culinaria"},
            "id perigoso": {"id": "../fora"},
            "sem órgão": {"orgao": " "},
        }
        for nome, mudanca in casos.items():
            with self.subTest(nome):
                self.assertTrue(self.erros(mudanca))

    def test_rejeita_id_e_prova_repetidos(self):
        outra = {"id": "outro", "url_prova": "https://conhecimento.fgv.br/b.pdf"}
        self.assertEqual(self.erros({}, outra), [])
        self.assertTrue(self.erros({}, {**outra, "id": BASE["id"]}))
        self.assertTrue(self.erros({}, {**outra, "url_prova": BASE["url_prova"]}))

    def test_rejeita_cabecalho_incompleto(self):
        with tempfile.TemporaryDirectory() as d:
            arq = Path(d) / "x.csv"
            arq.write_text("id,banca\na,FGV\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                provas_ti.carregar(arq)


class Servidor(http.server.BaseHTTPRequestHandler):
    pedidos = []

    def do_GET(self):
        type(self).pedidos.append(self.path)
        if self.path == "/sai.pdf":
            self.send_response(302)
            self.send_header("Location", "http://localhost:1/x.pdf")
            self.end_headers()
            return
        corpo = {"/ok.pdf": b"%PDF-1.7 sintetico", "/gab.pdf": b"%PDF-1.4 gabarito",
                 "/html.pdf": b"<html>bloqueado</html>", "/grande.pdf": b"%PDF" + b"x" * 5000}.get(self.path)
        self.send_response(200 if corpo else 404)
        self.end_headers()
        self.wfile.write(corpo or b"")

    def log_message(self, *args):
        pass


class Download(unittest.TestCase):
    def setUp(self):
        Servidor.pedidos = []
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Servidor)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.addCleanup(self.srv.server_close)
        self.addCleanup(self.srv.shutdown)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.destino = Path(tmp.name)

    def baixar(self, prova, gabarito="", **kw):
        base = f"http://127.0.0.1:{self.srv.server_port}"
        linha = {**BASE, "url_prova": base + prova, "url_gabarito": gabarito and base + gabarito}
        return provas_ti.baixar([linha], self.destino, hosts={"127.0.0.1"}, esquemas={"http"}, pausa=0, **kw)

    def test_baixa_com_manifesto_e_nao_repete(self):
        self.assertEqual(self.baixar("/ok.pdf", "/gab.pdf"), (2, []))
        manifesto = json.loads((self.destino / "manifesto.json").read_text(encoding="utf-8"))
        self.assertEqual(len(manifesto), 2)
        self.assertTrue(all(len(m["sha256"]) == 64 and m["url"] for m in manifesto.values()))
        self.assertEqual(self.baixar("/ok.pdf", "/gab.pdf"), (0, []))
        self.assertEqual(len(Servidor.pedidos), 2)

    def test_falha_nao_deixa_arquivo_e_nao_impede_os_demais(self):
        for caminho in ("/html.pdf", "/nada.pdf", "/grande.pdf", "/sai.pdf"):
            with self.subTest(caminho), tempfile.TemporaryDirectory() as d:
                self.destino = Path(d)
                novos, falhas = self.baixar(caminho, "/gab.pdf", limite=1000)
                self.assertEqual((novos, len(falhas)), (1, 1))
                self.assertEqual([p.name for p in self.destino.glob("*.p*")], [f"{BASE['id']}.gabarito.pdf"])


if __name__ == "__main__":
    unittest.main()
