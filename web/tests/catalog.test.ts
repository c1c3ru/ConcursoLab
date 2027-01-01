import { strict as assert } from "node:assert";
import { test } from "node:test";
import { GET } from "../app/api/questions/route.ts";
import { createQuestionsHandler } from "../app/catalog/http.ts";
import {
	fromExtraction,
	importQuestions,
	listQuestions,
	type Question,
	type Taxonomy,
} from "../app/catalog/model.ts";

// Conteúdo sintético: nenhuma questão, edital ou órgão real.
const taxonomy: Taxonomy = {
	subjects: [
		{ id: "databases", label: "Bancos de dados", kind: "specific" },
		{ id: "portuguese", label: "Português", kind: "common" },
	],
	topics: [
		{ id: "sql", subject: "databases", label: "SQL" },
		{ id: "syntax", subject: "portuguese", label: "Sintaxe" },
	],
};
const SECRET = "explicação-sigilosa";
function question(change: Record<string, unknown> = {}): Question {
	return {
		id: "q-1",
		version: 1,
		subject: "databases",
		topic: "sql",
		tracks: ["database", "software"],
		level: "higher",
		exam: {
			board: "FGV",
			agency: "Órgão Fictício",
			role: "Analista",
			year: 2024,
		},
		context: "",
		statement: "Enunciado sintético 1",
		options: ["A", "B", "C", "D", "E"].map((id) => ({
			id,
			text: `Opção ${id}`,
		})),
		answer: "C",
		explanation: SECRET,
		source: {
			url: "https://example.org/prova.pdf",
			locator: "questão 1, página 2",
		},
		rights: { basis: "own", evidence: "Autoria própria, registro 1" },
		review: { by: "revisor-1", at: "2026-12-31" },
		media: [],
		...change,
	} as Question;
}
const many = (n: number) =>
	Array.from({ length: n }, (_, i) =>
		question({
			id: `q-${String(i + 1).padStart(2, "0")}`,
			statement: `Enunciado sintético ${i + 1}`,
			answer: "ABCDE"[i % 5],
		}),
	);
const reasons = (...records: unknown[]) =>
	importQuestions(records, taxonomy).rejected.flatMap((x) => x.reasons);

test("importa questão completa e matéria comum ligada a trilha de TI", () => {
	const common = question({
		id: "q-2",
		statement: "Outro",
		subject: "portuguese",
		topic: "syntax",
	});
	const result = importQuestions([question(), common], taxonomy);
	assert.deepEqual(result.rejected, []);
	assert.deepEqual(
		result.accepted.map((x) => x.id),
		["q-1", "q-2"],
	);
});

test("rejeita registro incompleto ou inválido com o motivo do campo", () => {
	const exam = question().exam;
	const cases: [string, Record<string, unknown>][] = [
		["id", { id: "../fora" }],
		["version", { version: 0 }],
		["subject", { subject: "law" }],
		["topic", { topic: "syntax" }],
		["tracks", { tracks: [] }],
		["tracks", { tracks: ["police"] }],
		["level", { level: "fundamental" }],
		["exam", { exam: { ...exam, board: "INVENTADA" } }],
		["exam", { exam: { ...exam, year: 2020 } }],
		["statement", { statement: "  " }],
		["options", { options: question().options.slice(0, 1) }],
		[
			"options",
			{ options: [...question().options.slice(0, 4), { id: "A", text: "x" }] },
		],
		[
			"options",
			{ options: question().options.map((x) => ({ ...x, text: "igual" })) },
		],
		["answer", { answer: "F" }],
		["answer", { answer: null }],
		["explanation", { explanation: "" }],
		["source", { source: { url: "http://example.org/a.pdf", locator: "q1" } }],
		[
			"source",
			{ source: { url: "https://u:p@example.org/a.pdf", locator: "q1" } },
		],
		["rights", { rights: { basis: "public-download", evidence: "site" } }],
		["rights", { rights: { basis: "licensed", evidence: "" } }],
		["review", { review: null }],
		["review", { review: { by: "r", at: "2026-02-31" } }],
		[
			"media",
			{ media: [{ url: "https://example.org/a.png", alt: "x", rights: null }] },
		],
		[
			"media",
			{
				media: [
					{
						url: "https://example.org/a.png",
						alt: "",
						rights: question().rights,
					},
				],
			},
		],
		["campo desconhecido", { gabarito: "C" }],
	];
	for (const [field, change] of cases) {
		const found = reasons(question(change));
		assert.ok(
			found[0]?.startsWith(field) &&
				(found.length === 1 || field === "subject"),
			`${field} ${JSON.stringify(change)}: ${found}`,
		);
	}
	for (const junk of [null, [], "texto", 3])
		assert.equal(reasons(junk).length, 1);
});

test("duplicata: mantém a primeira se idêntica e recusa todas se a resposta diverge", () => {
	const copy = question({ id: "q-2", statement: "  ENUNCIADO   sintetico 1 " });
	const same = importQuestions([question(), copy], taxonomy);
	assert.deepEqual(
		same.accepted.map((x) => x.id),
		["q-1"],
	);
	assert.match(same.rejected[0].reasons[0], /duplicada de q-1/);

	const shuffled = [...question().options]
		.reverse()
		.map((x, i) => ({ id: "ABCDE"[i], text: x.text }));
	assert.equal(
		importQuestions(
			[question(), question({ id: "q-2", options: shuffled })],
			taxonomy,
		).accepted.length,
		1,
		"a mesma resposta em outra ordem é a mesma questão",
	);

	const conflict = importQuestions(
		[question(), question({ id: "q-2", answer: "A" })],
		taxonomy,
	);
	assert.equal(conflict.accepted.length, 0);
	assert.ok(conflict.rejected.every((x) => /ambígua/.test(x.reasons[0])));

	const sameId = importQuestions(
		[question(), question({ statement: "Outro" })],
		taxonomy,
	);
	assert.equal(sameId.accepted.length, 0);
});

test("extração de PDF nunca entra sem classificação, explicação, direitos e revisão", () => {
	const extracted = {
		id: "fgv-x-2024-dados",
		banca: "FGV",
		orgao: "X",
		cargo: "Analista",
		ano: "2024",
		trilha: "dados",
		url_prova: "https://example.org/p.pdf",
		url_gabarito: "https://example.org/g.pdf",
		tipo: 1,
		revisada: false,
		questoes: [
			{
				numero: 1,
				pagina: 2,
				contexto: "",
				enunciado: "Texto",
				alternativas: { A: "a", B: "b", C: "c", D: "d", E: "e" },
				resposta: "B",
				anulada: false,
				problemas: [],
			},
			{
				numero: 2,
				pagina: 2,
				contexto: "",
				enunciado: "Nula",
				alternativas: { A: "a", B: "b", C: "c", D: "d", E: "e" },
				resposta: null,
				anulada: true,
				problemas: [],
			},
			{
				numero: 3,
				pagina: 3,
				contexto: "",
				enunciado: "Figura",
				alternativas: { A: "a", B: "b", C: "c", D: "d", E: "e" },
				resposta: "A",
				anulada: false,
				problemas: ["possível imagem"],
			},
		],
	};
	const { drafts, skipped } = fromExtraction(extracted, "higher");
	assert.deepEqual(skipped, [
		{ number: 2, reason: "anulada" },
		{ number: 3, reason: "possível imagem" },
	]);
	assert.equal(drafts.length, 1);
	const pending = reasons(drafts[0]).map((x) => x.split(":")[0]);
	assert.deepEqual(pending, [
		"subject",
		"topic",
		"explanation",
		"rights",
		"review",
	]);
	const { subject, topic, explanation, rights, review } = question();
	const done = { ...drafts[0], subject, topic, explanation, rights, review };
	assert.deepEqual(reasons(done), []);
	assert.match(drafts[0].source.locator, /questão 1, página 2, tipo 1/);
	assert.throws(() =>
		fromExtraction({ ...extracted, trilha: "culinaria" }, "higher"),
	);
	assert.throws(() => fromExtraction({ questoes: [] }, "higher"));
});

test("consulta filtra, pagina sem perder nem repetir e não expõe a resposta", () => {
	const all = many(7);
	const seen: string[] = [];
	let cursor: string | undefined;
	do {
		const page = listQuestions(
			all,
			{ track: "software" },
			{ limit: 3, cursor },
		);
		assert.equal(page.total, 7);
		assert.ok(page.items.length <= 3);
		seen.push(...page.items.map((x) => x.id));
		cursor = page.next ?? undefined;
		const text = JSON.stringify(page);
		assert.ok(
			!/answer|explanation|review|rights/.test(text) && !text.includes(SECRET),
		);
	} while (cursor);
	assert.deepEqual(
		seen,
		all.map((x) => x.id),
	);
	const removed = all.filter((x) => x.id !== "q-03");
	assert.equal(
		listQuestions(removed, {}, { limit: 1, cursor: "q-03" }).items[0].id,
		"q-04",
	);
	assert.equal(listQuestions(all, { track: "infra" }, {}).total, 0);
	assert.equal(
		listQuestions(all, { board: "FGV", year: 2024, subject: "databases" }, {})
			.total,
		7,
	);
});

test("trocar o gabarito não altera nada do que o candidato recebe", () => {
	const before = listQuestions(many(5), {}, {});
	const after = listQuestions(
		many(5).map((x) => ({ ...x, answer: "E", explanation: "outra" })),
		{},
		{},
	);
	assert.equal(before.items.length, 5);
	assert.deepEqual(before, after);
});

test("HTTP: valida parâmetros, recusa filtro por resposta e não usa cache", async () => {
	const get = createQuestionsHandler(many(3));
	const call = (query: string) =>
		get(new Request(`http://localhost/api/questions${query}`));
	const ok = await call("?track=database&limit=2");
	assert.equal(ok.status, 200);
	assert.equal(ok.headers.get("cache-control"), "no-store");
	const body = await ok.json();
	assert.equal(body.items.length, 2);
	assert.equal(
		(await (await call(`?limit=2&cursor=${body.next}`)).json()).items.length,
		1,
	);
	for (const bad of [
		"?answer=C",
		"?explanation=x",
		"?track=police",
		"?limit=0",
		"?limit=101",
		"?limit=2.5",
		"?limit=",
		"?year=abc",
		"?cursor=../x",
		"?track=data&track=infra",
	]) {
		const response = await call(bad);
		assert.equal(response.status, 400, bad);
		assert.ok(!(await response.text()).includes(SECRET));
	}
});

test("a rota publicada começa vazia, sem inventar questões", async () => {
	const response = await GET(new Request("http://localhost/api/questions"));
	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { items: [], total: 0, next: null });
});
