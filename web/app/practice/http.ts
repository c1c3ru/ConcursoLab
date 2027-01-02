import { tracks } from "../onboarding/model.ts";
import {
	answer,
	createSession,
	type PracticeQuestion,
	type Session,
	type SessionStore,
	view,
} from "./model.ts";

const COOKIE = "concursolab_practice";
const MAX_BODY = 2000;
const DEFAULT_SIZE = 5;
const MAX_SIZE = 10;

const reply = (
	body: unknown,
	status = 200,
	headers: Record<string, string> = {},
) =>
	Response.json(body, {
		status,
		headers: { "Cache-Control": "no-store", ...headers },
	});

function sameOrigin(request: Request): boolean {
	const site = request.headers.get("sec-fetch-site");
	if (site && site !== "same-origin" && site !== "none") return false;
	const origin = request.headers.get("origin");
	if (!origin) return true;
	const host =
		request.headers.get("x-forwarded-host") ?? request.headers.get("host");
	return URL.canParse(origin) && new URL(origin).host === host;
}

/** Aceita somente objeto JSON com os campos previstos. */
async function readBody(
	request: Request,
	allowed: string[],
): Promise<Record<string, unknown> | null> {
	if (!request.headers.get("content-type")?.startsWith("application/json"))
		return null;
	if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY)
		return null;
	const raw = await request.text();
	if (raw.length > MAX_BODY) return null;
	try {
		const body = JSON.parse(raw);
		if (!body || typeof body !== "object" || Array.isArray(body)) return null;
		return Object.keys(body).every((k) => allowed.includes(k)) ? body : null;
	} catch {
		return null;
	}
}

function sessionId(request: Request): string {
	const pair = (request.headers.get("cookie") ?? "")
		.split(";")
		.map((x) => x.trim())
		.find((x) => x.startsWith(`${COOKIE}=`));
	return pair?.slice(COOKIE.length + 1) ?? "";
}

function setCookie(request: Request, id: string): string {
	const secure =
		request.headers.get("x-forwarded-proto") === "https" ||
		new URL(request.url).protocol === "https:";
	return `${COOKIE}=${id}; Path=/api/practice; HttpOnly; SameSite=Strict; Max-Age=86400${secure ? "; Secure" : ""}`;
}

export function createPracticeHandlers(options: {
	pool: () => readonly PracticeQuestion[];
	demo: boolean;
	store: SessionStore;
	random?: () => number;
	now?: () => number;
}) {
	const { pool, demo, store, random = Math.random, now = Date.now } = options;
	const present = (session: Session) => ({ ...view(session), demo });

	async function resume(request: Request): Promise<Response> {
		const session = store.get(sessionId(request));
		return reply({
			session: session && present(session),
			available: pool().length > 0,
		});
	}

	async function start(request: Request): Promise<Response> {
		if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
		const body = await readBody(request, ["track", "size"]);
		const size = body?.size ?? DEFAULT_SIZE;
		const track = body?.track;
		if (
			!body ||
			!Number.isInteger(size) ||
			(size as number) < 1 ||
			(size as number) > MAX_SIZE ||
			(track !== undefined && !tracks.some((x) => x.id === track))
		)
			return reply({ error: "invalid" }, 400);
		const session = createSession(
			pool(),
			{ size: size as number, track: track as string | undefined },
			random,
			now(),
		);
		if (!session) return reply({ error: "no-questions" }, 404);
		store.remove(sessionId(request));
		const id = store.add(session);
		return reply({ session: present(session) }, 201, {
			"Set-Cookie": setCookie(request, id),
		});
	}

	async function submit(request: Request): Promise<Response> {
		if (!sameOrigin(request)) return reply({ error: "forbidden" }, 403);
		const body = await readBody(request, ["questionId", "option"]);
		if (
			!body ||
			typeof body.questionId !== "string" ||
			typeof body.option !== "string"
		)
			return reply({ error: "invalid" }, 400);
		const session = store.get(sessionId(request));
		if (!session) return reply({ error: "session-lost" }, 404);
		// Sem await entre ler e gravar: envios simultâneos não criam duas tentativas.
		const outcome = answer(session, body.questionId, body.option);
		if (outcome.kind === "invalid") return reply({ error: "invalid" }, 400);
		const status = { recorded: 201, replayed: 200, conflict: 409 }[
			outcome.kind
		];
		return reply({ result: outcome.result, session: present(session) }, status);
	}

	return { start, resume, submit };
}
