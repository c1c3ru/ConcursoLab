import { boards, tracks } from "../onboarding/model.ts";
import { type Filters, isSlug, listQuestions, type Question } from "./model.ts";

const integer = (min: number, max: number) => (v: string) =>
	/^\d{1,4}$/.test(v) && Number(v) >= min && Number(v) <= max;
// Lista fechada: qualquer outro parâmetro, como answer, é recusado.
const PARAMS: Record<string, (v: string) => boolean> = {
	track: (v) => tracks.some((x) => x.id === v),
	board: (v) => boards.some((x) => x.id === v),
	subject: isSlug,
	topic: isSlug,
	level: (v) => v === "middle" || v === "higher",
	year: integer(2021, 2100),
	limit: integer(1, 100),
	cursor: isSlug,
};
const reply = (body: unknown, status = 200) =>
	Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function createQuestionsHandler(questions: readonly Question[]) {
	return async function handle(request: Request): Promise<Response> {
		const params = new URL(request.url).searchParams;
		const keys = [...params.keys()];
		const invalid = keys.filter(
			(k, i) =>
				keys.indexOf(k) !== i ||
				!Object.hasOwn(PARAMS, k) ||
				!PARAMS[k](params.get(k) ?? ""),
		);
		if (invalid.length)
			return reply(
				{ error: "Parâmetros inválidos", fields: [...new Set(invalid)] },
				400,
			);
		const { limit, cursor, year, ...rest } = Object.fromEntries(params);
		const filters: Filters = { ...rest, ...(year && { year: Number(year) }) };
		return reply(
			listQuestions(questions, filters, {
				cursor,
				...(limit && { limit: Number(limit) }),
			}),
		);
	};
}
