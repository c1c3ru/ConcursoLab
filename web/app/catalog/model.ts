import { boards, tracks } from "../onboarding/model.ts";

export type Taxonomy = {
	subjects: { id: string; label: string; kind: "specific" | "common" }[];
	topics: { id: string; subject: string; label: string }[];
};
type Rights = { basis: "own" | "authorized" | "licensed"; evidence: string };
export type Question = {
	id: string;
	version: number;
	subject: string;
	topic: string;
	tracks: string[];
	level: "middle" | "higher";
	exam: { board: string; agency: string; role: string; year: number };
	context: string;
	statement: string;
	options: { id: string; text: string }[];
	answer: string;
	explanation: string;
	source: { url: string; locator: string };
	rights: Rights;
	review: { by: string; at: string };
	media: { url: string; alt: string; rights: Rights }[];
};
export type Draft = Omit<Question, "explanation" | "rights" | "review"> & {
	explanation: string;
	rights: Rights | null;
	review: Question["review"] | null;
};
/** Único formato enviado antes da resposta: lista explícita, sem gabarito nem explicação. */
export type PublicQuestion = Pick<
	Question,
	| "id"
	| "version"
	| "subject"
	| "topic"
	| "tracks"
	| "level"
	| "exam"
	| "context"
	| "statement"
	| "options"
> & { media: { url: string; alt: string }[] };
export type Filters = Partial<{
	track: string;
	subject: string;
	topic: string;
	board: string;
	level: string;
	year: number;
}>;
type Rejection = { index: number; id: string | null; reasons: string[] };

const FIRST_YEAR = 2021;
const FIELDS = [
	"id",
	"version",
	"subject",
	"topic",
	"tracks",
	"level",
	"exam",
	"context",
	"statement",
	"options",
	"answer",
	"explanation",
	"source",
	"rights",
	"review",
	"media",
];
const BASES = ["own", "authorized", "licensed"];
const TRACK_BY_TRILHA: Record<string, string> = {
	generalista: "general",
	suporte: "support",
	desenvolvimento: "software",
	infraestrutura: "infra",
	seguranca: "security",
	dados: "data",
	governanca: "governance",
	comum: "general",
};

const record = (v: unknown): v is Record<string, unknown> =>
	!!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max = 20000): v is string =>
	typeof v === "string" && v.trim().length > 0 && v.length <= max;
export const isSlug = (v: unknown): v is string =>
	typeof v === "string" &&
	v.length <= 120 &&
	/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v);
const isTrack = (v: unknown) => tracks.some((x) => x.id === v);
const isBoard = (v: unknown) => boards.some((x) => x.id === v);
const spaces = (v: string) => v.replace(/\s+/g, " ").trim();
const plain = (v: string) =>
	spaces(v)
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase();

function httpsUrl(v: unknown): boolean {
	if (!text(v, 2048)) return false;
	try {
		const url = new URL(v);
		return url.protocol === "https:" && !url.username && !url.password;
	} catch {
		return false;
	}
}
function isoDate(v: unknown): boolean {
	if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
	const date = new Date(`${v}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(v);
}
const validRights = (v: unknown) =>
	record(v) && BASES.includes(v.basis as string) && text(v.evidence, 500);
function validOptions(v: unknown): v is Question["options"] {
	if (!Array.isArray(v) || v.length < 2 || v.length > 5) return false;
	if (
		!v.every((x) => record(x) && /^[A-E]$/.test(String(x.id)) && text(x.text))
	)
		return false;
	return (
		new Set(v.map((x) => x.id)).size === v.length &&
		new Set(v.map((x) => spaces(x.text))).size === v.length
	);
}

function problems(q: Record<string, unknown>, taxonomy: Taxonomy): string[] {
	const { exam, source, review, media } = q;
	const checks: [string, boolean][] = [
		["id: inválido", isSlug(q.id)],
		[
			"version: inteiro a partir de 1",
			Number.isInteger(q.version) && (q.version as number) >= 1,
		],
		[
			"subject: matéria fora da taxonomia",
			taxonomy.subjects.some((x) => x.id === q.subject),
		],
		[
			"topic: assunto fora da matéria",
			taxonomy.topics.some((x) => x.id === q.topic && x.subject === q.subject),
		],
		[
			"tracks: informe trilhas de TI válidas",
			Array.isArray(q.tracks) && q.tracks.length > 0 && q.tracks.every(isTrack),
		],
		["level: nível inválido", q.level === "middle" || q.level === "higher"],
		[
			"exam: banca, órgão, cargo ou ano inválido",
			record(exam) &&
				isBoard(exam.board) &&
				text(exam.agency, 200) &&
				text(exam.role, 300) &&
				Number.isInteger(exam.year) &&
				(exam.year as number) >= FIRST_YEAR,
		],
		["context: deve ser texto", typeof q.context === "string"],
		["statement: vazio", text(q.statement)],
		[
			"options: de 2 a 5, com letras e textos distintos",
			validOptions(q.options),
		],
		[
			"answer: não corresponde a uma alternativa",
			Array.isArray(q.options) &&
				q.options.some((x) => record(x) && x.id === q.answer),
		],
		["explanation: vazia", text(q.explanation)],
		[
			"source: URL https e localização obrigatórias",
			record(source) && httpsUrl(source.url) && text(source.locator, 300),
		],
		["rights: base de uso sem comprovação", validRights(q.rights)],
		[
			"review: sem revisão humana registrada",
			record(review) && text(review.by, 120) && isoDate(review.at),
		],
		[
			"media: exige URL https, descrição e direitos",
			Array.isArray(media) &&
				media.every(
					(x) =>
						record(x) &&
						httpsUrl(x.url) &&
						text(x.alt, 1000) &&
						validRights(x.rights),
				),
		],
	];
	const invalid = checks.filter(([, ok]) => !ok).map(([reason]) => reason);
	// Alternativas quebradas já explicam a resposta sem correspondência.
	const noise = invalid.some((x) => x.startsWith("options"));
	return [
		...invalid.filter((x) => !(noise && x.startsWith("answer"))),
		...Object.keys(q)
			.filter((k) => !FIELDS.includes(k))
			.map((k) => `campo desconhecido: ${k}`),
	];
}

const contentKey = (q: Question) =>
	JSON.stringify([
		plain(q.context),
		plain(q.statement),
		q.options.map((x) => spaces(x.text)).sort(),
	]);
const answerText = (q: Question) =>
	spaces(q.options.find((x) => x.id === q.answer)?.text ?? "");

/** Aceita só registros completos. Conflito de resposta ou de id recusa todos os envolvidos. */
export function importQuestions(records: unknown[], taxonomy: Taxonomy) {
	const rejected: Rejection[] = [];
	const valid: { index: number; q: Question }[] = [];
	records.forEach((value, index) => {
		if (!record(value)) {
			rejected.push({
				index,
				id: null,
				reasons: ["registro: não é um objeto"],
			});
			return;
		}
		const reasons = problems(value, taxonomy);
		if (reasons.length)
			rejected.push({
				index,
				id: typeof value.id === "string" ? value.id : null,
				reasons,
			});
		else valid.push({ index, q: value as Question });
	});
	const group = (key: (q: Question) => string) =>
		Map.groupBy(valid, ({ q }) => key(q));
	const byId = group((q) => q.id);
	const byContent = group(contentKey);
	const accepted: Question[] = [];
	for (const { index, q } of valid) {
		const twins = byContent.get(contentKey(q)) ?? [];
		const first = twins[0].q;
		let reason = "";
		if ((byId.get(q.id) ?? []).length > 1) reason = "id: repetido no lote";
		else if (new Set(twins.map((x) => answerText(x.q))).size > 1)
			reason = `duplicata ambígua: respostas diferentes em ${twins.map((x) => x.q.id).join(", ")}`;
		else if (first !== q) reason = `duplicada de ${first.id}`;
		if (reason) rejected.push({ index, id: q.id, reasons: [reason] });
		else accepted.push(q);
	}
	return { accepted, rejected: rejected.sort((a, b) => a.index - b.index) };
}

/** Converte a saída de scripts/extrair_questoes.py em rascunhos, ainda não importáveis. */
export function fromExtraction(data: unknown, level: Question["level"]) {
	if (
		!record(data) ||
		!Array.isArray(data.questoes) ||
		!isSlug(data.id) ||
		!text(data.banca)
	)
		throw new Error("Arquivo de extração inválido");
	const track = TRACK_BY_TRILHA[String(data.trilha)];
	if (!track) throw new Error(`Trilha desconhecida: ${data.trilha}`);
	const board = data.banca.toUpperCase();
	const drafts: Draft[] = [];
	const skipped: { number: number; reason: string }[] = [];
	for (const q of data.questoes) {
		if (!record(q) || !record(q.alternativas) || !Array.isArray(q.problemas))
			throw new Error("Questão extraída inválida");
		const number = Number(q.numero);
		if (q.anulada || q.problemas.length) {
			skipped.push({
				number,
				reason: q.anulada ? "anulada" : q.problemas.join("; "),
			});
			continue;
		}
		drafts.push({
			id: `${data.id}-${number}`,
			version: 1,
			subject: "",
			topic: "",
			tracks: [track],
			level,
			exam: {
				board: isBoard(board) ? board : "OTHER",
				agency: String(data.orgao),
				role: String(data.cargo),
				year: Number(data.ano),
			},
			context: String(q.contexto ?? ""),
			statement: String(q.enunciado),
			options: Object.entries(q.alternativas).map(([id, value]) => ({
				id,
				text: String(value),
			})),
			answer: String(q.resposta),
			explanation: "",
			source: {
				url: String(data.url_prova),
				locator: `questão ${number}, página ${q.pagina}, tipo ${data.tipo}`,
			},
			rights: null,
			review: null,
			media: [],
		});
	}
	return { drafts, skipped };
}

export function toPublic(q: Omit<Question, "review">): PublicQuestion {
	return {
		id: q.id,
		version: q.version,
		subject: q.subject,
		topic: q.topic,
		tracks: q.tracks,
		level: q.level,
		exam: q.exam,
		context: q.context,
		statement: q.statement,
		options: q.options.map(({ id, text }) => ({ id, text })),
		media: q.media.map(({ url, alt }) => ({ url, alt })),
	};
}

/** Página ordenada por id. O cursor é o último id recebido, mesmo que ele já não exista. */
export function listQuestions(
	questions: readonly Question[],
	filters: Filters,
	page: { limit?: number; cursor?: string },
) {
	const limit = page.limit ?? 20;
	const found = questions
		.filter(
			(q) =>
				(!filters.track || q.tracks.includes(filters.track)) &&
				(!filters.subject || q.subject === filters.subject) &&
				(!filters.topic || q.topic === filters.topic) &&
				(!filters.board || q.exam.board === filters.board) &&
				(!filters.level || q.level === filters.level) &&
				(!filters.year || q.exam.year === filters.year),
		)
		.sort((a, b) => (a.id < b.id ? -1 : 1));
	const { cursor } = page;
	const rest = cursor ? found.filter((q) => q.id > cursor) : found;
	const items = rest.slice(0, limit).map(toPublic);
	return {
		items,
		total: found.length,
		next: rest.length > limit ? items[items.length - 1].id : null,
	};
}
