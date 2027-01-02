import { strict as assert } from "node:assert";
import { test } from "node:test";
import { importQuestions, type Question } from "../app/catalog/model.ts";
import { demoQuestions } from "../app/practice/demo.ts";
import { createPracticeHandlers } from "../app/practice/http.ts";
import {
	answer,
	createSession,
	MemoryStore,
	view,
} from "../app/practice/model.ts";

const SECRET = "explicação-sigilosa";
const pool = (n: number): Question[] =>
	Array.from({ length: n }, (_, i) => ({
		id: `q-${i + 1}`,
		version: 3,
		subject: "databases",
		topic: "sql",
		tracks: i % 2 ? ["software"] : ["software", "database"],
		level: "higher",
		exam: {
			board: "FGV",
			agency: "Órgão Fictício",
			role: "Analista",
			year: 2024,
		},
		context: "",
		statement: `Enunciado ${i + 1}`,
		options: ["A", "B", "C"].map((id) => ({ id, text: `Opção ${id}` })),
		answer: "B",
		explanation: `${SECRET}-${i + 1}`,
		source: { url: "https://example.org/p.pdf", locator: `questão ${i + 1}` },
		rights: { basis: "own", evidence: "Autoria própria" },
		review: { by: "r", at: "2026-12-31" },
		media: [],
	}));
const fixed = () => 0;

test("sorteia sem repetir, respeita trilha e tamanho e avisa quando não há questões", () => {
	const session = createSession(pool(9), { size: 5 }, fixed, 1);
	assert.ok(session);
	assert.equal(new Set(session.questions.map((q) => q.id)).size, 5);
	const database = createSession(
		pool(9),
		{ track: "database", size: 10 },
		fixed,
		1,
	);
	assert.deepEqual(database?.questions.map((q) => q.id).sort(), [
		"q-1",
		"q-3",
		"q-5",
		"q-7",
		"q-9",
	]);
	assert.equal(
		createSession(pool(9), { track: "infra", size: 5 }, fixed, 1),
		null,
	);
	const orders = new Set(
		[0, 0.3, 0.6, 0.99].map((r) =>
			createSession(pool(9), { size: 9 }, () => r, 1)
				?.questions.map((q) => q.id)
				.join(),
		),
	);
	assert.ok(orders.size > 1);
});

test("antes de responder nada revela gabarito; depois só a questão respondida", () => {
	const session = createSession(pool(3), { size: 3 }, fixed, 1);
	assert.ok(session);
	const before = JSON.stringify(view(session));
	assert.ok(
		!before.includes(SECRET) &&
			!/"(answer|explanation|correctOption)"/.test(before),
	);
	const current = session.questions[0];
	const reply = answer(session, current.id, "A");
	assert.equal(reply.kind, "recorded");
	const after = view(session);
	assert.deepEqual(after.results, [
		{
			questionId: current.id,
			version: 3,
			statement: current.statement,
			chosen: "A",
			correctOption: "B",
			isCorrect: false,
			explanation: current.explanation,
			source: current.source,
		},
	]);
	assert.equal(JSON.stringify(after).split(SECRET).length - 1, 1);
	assert.equal(after.current?.id, session.questions[1].id);
});

test("repetir a resposta devolve o mesmo resultado; trocar depois da correção é recusado", () => {
	const session = createSession(pool(2), { size: 2 }, fixed, 1);
	assert.ok(session);
	const id = session.questions[0].id;
	const first = answer(session, id, "B");
	assert.deepEqual(answer(session, id, "B"), { ...first, kind: "replayed" });
	const changed = answer(session, id, "A");
	assert.equal(changed.kind, "conflict");
	assert.equal(view(session).results.length, 1);
	assert.equal(view(session).results[0].chosen, "B");
	assert.equal(answer(session, session.questions[1].id, "Z").kind, "invalid");
	assert.equal(answer(session, "outra", "A").kind, "invalid");
});

test("gabarito alterado durante a sessão não muda a correção já iniciada", () => {
	const source = pool(1);
	const session = createSession(source, { size: 1 }, fixed, 1);
	assert.ok(session);
	source[0].answer = "C";
	source[0].version = 4;
	const reply = answer(session, "q-1", "B");
	assert.ok(
		"result" in reply && reply.result.isCorrect && reply.result.version === 3,
	);
	const done = view(session);
	assert.deepEqual(
		[done.finished, done.current, done.answered, done.correct],
		[true, null, 1, 1],
	);
});

test("armazenamento expira por tempo e descarta a sessão mais antiga no limite", () => {
	let now = 0;
	const store = new MemoryStore({ ttl: 100, max: 2, now: () => now });
	const make = () => createSession(pool(1), { size: 1 }, fixed, now);
	const ids = [make(), make(), make()].map((s) => {
		assert.ok(s);
		return store.add(s);
	});
	assert.equal(store.get(ids[0]), null);
	assert.ok(store.get(ids[2]));
	assert.ok(
		ids.every((id) => /^[\w-]{43}$/.test(id)) && new Set(ids).size === 3,
	);
	now = 101;
	assert.equal(store.get(ids[2]), null);
});

function client(questions = pool(3)) {
	const handlers = createPracticeHandlers({
		pool: () => questions,
		demo: true,
		store: new MemoryStore(),
		random: fixed,
	});
	let cookie = "";
	const call = async (
		method: "start" | "resume" | "submit",
		body?: unknown,
		headers: Record<string, string> = {},
	) => {
		const response = await handlers[method](
			new Request("http://localhost/api/practice", {
				method: method === "resume" ? "GET" : "POST",
				headers: {
					"content-type": "application/json",
					origin: "http://localhost",
					host: "localhost",
					...(cookie && { cookie }),
					...headers,
				},
				body:
					method === "resume"
						? undefined
						: typeof body === "string"
							? body
							: JSON.stringify(body),
			}),
		);
		const set = response.headers.get("set-cookie");
		if (set) cookie = set.split(";")[0];
		return {
			status: response.status,
			set,
			cache: response.headers.get("cache-control"),
			body: await response.json(),
		};
	};
	return {
		call,
		clear: () => {
			cookie = "";
		},
	};
}

test("HTTP: inicia, responde em paralelo sem gravar duas vezes, retoma e conclui", async () => {
	const { call } = client();
	assert.equal((await call("resume")).body.session, null);
	const started = await call("start", { size: 3 });
	assert.equal(started.status, 201);
	assert.match(started.set ?? "", /HttpOnly/i);
	assert.match(started.set ?? "", /SameSite=Strict/i);
	assert.ok(!/Secure/i.test(started.set ?? ""));
	assert.equal(started.cache, "no-store");
	assert.equal(started.body.session.demo, true);
	assert.ok(!JSON.stringify(started.body).includes(SECRET));

	const send = { questionId: started.body.session.current.id, option: "B" };
	const replies = await Promise.all([
		call("submit", send),
		call("submit", send),
		call("submit", send),
	]);
	assert.deepEqual(replies.map((r) => r.status).sort(), [200, 200, 201]);
	assert.ok(replies.every((r) => r.body.result.isCorrect));
	const conflict = await call("submit", { ...send, option: "A" });
	assert.equal(conflict.status, 409);
	assert.equal(conflict.body.result.chosen, "B");

	let session = (await call("resume")).body.session;
	assert.equal(session.answered, 1);
	while (session.current)
		session = (
			await call("submit", { questionId: session.current.id, option: "A" })
		).body.session;
	assert.deepEqual(
		[session.finished, session.answered, session.correct],
		[true, 3, 1],
	);
});

test("HTTP: entradas inválidas, origem externa, sessão perdida e catálogo vazio", async () => {
	const { call, clear } = client();
	for (const body of [
		"{",
		"[]",
		{ size: 0 },
		{ size: 11 },
		{ size: "3" },
		{ track: "police" },
		{ answer: "B" },
		"x".repeat(5000),
	])
		assert.equal(
			(await call("start", body)).status,
			400,
			JSON.stringify(body).slice(0, 30),
		);
	assert.equal(
		(await call("start", {}, { origin: "https://mal.example" })).status,
		403,
	);
	assert.equal(
		(await call("start", {}, { "sec-fetch-site": "cross-site" })).status,
		403,
	);
	assert.equal(
		(await call("start", {}, { "content-type": "text/plain" })).status,
		400,
	);
	const started = await call("start", {}, { "x-forwarded-proto": "https" });
	assert.match(started.set ?? "", /Secure/i);
	for (const body of [
		{},
		{ questionId: "q-1" },
		{ questionId: 1, option: "A" },
		{ questionId: "q-999", option: "A" },
	]) {
		const r = await call("submit", body);
		assert.equal(r.status, 400);
		assert.ok(!JSON.stringify(r.body).includes(SECRET));
	}
	clear();
	const lost = await call("submit", { questionId: "q-1", option: "A" });
	assert.deepEqual([lost.status, lost.body.error], [404, "session-lost"]);
	const empty = await client([]).call("start", {});
	assert.deepEqual([empty.status, empty.body.error], [404, "no-questions"]);
});

test("questões de demonstração são próprias, completas e nunca publicáveis sem revisão", () => {
	assert.ok(demoQuestions.length >= 5);
	const taxonomy = {
		subjects: demoQuestions.map((q) => ({
			id: q.subject,
			label: q.subject,
			kind: "specific" as const,
		})),
		topics: demoQuestions.map((q) => ({
			id: q.topic,
			subject: q.subject,
			label: q.topic,
		})),
	};
	const { accepted, rejected } = importQuestions(demoQuestions, taxonomy);
	assert.equal(accepted.length, 0);
	for (const r of rejected)
		assert.deepEqual(r.reasons, ["review: sem revisão humana registrada"]);
});
