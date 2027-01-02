import { randomBytes } from "node:crypto";
import {
	type PublicQuestion,
	type Question,
	toPublic,
} from "../catalog/model.ts";

/** Questões de demonstração não têm revisão humana registrada, por isso o campo fica de fora. */
export type PracticeQuestion = Omit<Question, "review">;
export type Result = {
	questionId: string;
	version: number;
	statement: string;
	chosen: string;
	correctOption: string;
	isCorrect: boolean;
	explanation: string;
	source: { url: string; locator: string };
};
export type Session = {
	/** Cópia feita no início: mudar o catálogo não altera uma sessão em andamento. */
	questions: PracticeQuestion[];
	attempts: Map<string, string>;
	createdAt: number;
};
export type SessionView = {
	total: number;
	answered: number;
	correct: number;
	finished: boolean;
	current: PublicQuestion | null;
	results: Result[];
};
export type Reply =
	| { kind: "recorded" | "replayed" | "conflict"; result: Result }
	| { kind: "invalid" };

export function createSession(
	pool: readonly PracticeQuestion[],
	options: { track?: string; size: number },
	random: () => number,
	now: number,
): Session | null {
	const { track, size } = options;
	const found = pool.filter((q) => !track || q.tracks.includes(track));
	if (!found.length) return null;
	// Fisher-Yates: cada ordem é igualmente provável.
	for (let i = found.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[found[i], found[j]] = [found[j], found[i]];
	}
	return {
		questions: structuredClone(found.slice(0, size)),
		attempts: new Map(),
		createdAt: now,
	};
}

function resultOf(q: PracticeQuestion, chosen: string): Result {
	return {
		questionId: q.id,
		version: q.version,
		statement: q.statement,
		chosen,
		correctOption: q.answer,
		isCorrect: chosen === q.answer,
		explanation: q.explanation,
		source: q.source,
	};
}

const currentOf = (session: Session) =>
	session.questions.find((q) => !session.attempts.has(q.id));

/** Uma tentativa por questão. Repetir é seguro; trocar após a correção é recusado. */
export function answer(
	session: Session,
	questionId: string,
	option: string,
): Reply {
	const question = session.questions.find((q) => q.id === questionId);
	if (!question?.options.some((x) => x.id === option))
		return { kind: "invalid" };
	const previous = session.attempts.get(questionId);
	if (previous)
		return {
			kind: previous === option ? "replayed" : "conflict",
			result: resultOf(question, previous),
		};
	if (currentOf(session) !== question) return { kind: "invalid" };
	session.attempts.set(questionId, option);
	return { kind: "recorded", result: resultOf(question, option) };
}

export function view(session: Session): SessionView {
	const results = session.questions.flatMap((q) => {
		const chosen = session.attempts.get(q.id);
		return chosen ? [resultOf(q, chosen)] : [];
	});
	const current = currentOf(session);
	return {
		total: session.questions.length,
		answered: results.length,
		correct: results.filter((x) => x.isCorrect).length,
		finished: !current,
		current: current ? toPublic(current) : null,
		results,
	};
}

export interface SessionStore {
	add(session: Session): string;
	get(id: string): Session | null;
	remove(id: string): void;
}

/** Provisório até o PostgreSQL do ADR-001: reiniciar o servidor apaga as sessões. */
export class MemoryStore implements SessionStore {
	#sessions = new Map<string, Session>();
	#ttl: number;
	#max: number;
	#now: () => number;
	constructor(
		options: { ttl?: number; max?: number; now?: () => number } = {},
	) {
		this.#ttl = options.ttl ?? 24 * 60 * 60 * 1000;
		this.#max = options.max ?? 1000;
		this.#now = options.now ?? Date.now;
	}
	add(session: Session): string {
		const oldest = this.#sessions.keys().next().value;
		if (this.#sessions.size >= this.#max && oldest)
			this.#sessions.delete(oldest);
		const id = randomBytes(32).toString("base64url");
		this.#sessions.set(id, session);
		return id;
	}
	get(id: string): Session | null {
		const session = this.#sessions.get(id);
		if (!session) return null;
		if (this.#now() - session.createdAt <= this.#ttl) return session;
		this.#sessions.delete(id);
		return null;
	}
	remove(id: string): void {
		this.#sessions.delete(id);
	}
}
