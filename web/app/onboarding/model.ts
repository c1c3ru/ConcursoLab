export type Choice = { id: string; label: string };
const choices = (pairs: [string, string][]): Choice[] =>
	pairs.map(([id, label]) => ({ id, label }));
export const tracks = choices([
	["general", "TI geral"],
	["support", "Técnico e suporte de TI"],
	["analyst", "Analista generalista"],
	["software", "Desenvolvimento de software"],
	["infra", "Infraestrutura, redes e cloud"],
	["security", "Segurança da informação"],
	["database", "Banco de dados"],
	["data", "Dados e inteligência artificial"],
	["governance", "Governança e auditoria de TI"],
]);
export const regions = choices([
	["BR", "Nacional"],
	["AC", "Acre"],
	["AL", "Alagoas"],
	["AP", "Amapá"],
	["AM", "Amazonas"],
	["BA", "Bahia"],
	["CE", "Ceará"],
	["DF", "Distrito Federal"],
	["ES", "Espírito Santo"],
	["GO", "Goiás"],
	["MA", "Maranhão"],
	["MT", "Mato Grosso"],
	["MS", "Mato Grosso do Sul"],
	["MG", "Minas Gerais"],
	["PA", "Pará"],
	["PB", "Paraíba"],
	["PR", "Paraná"],
	["PE", "Pernambuco"],
	["PI", "Piauí"],
	["RJ", "Rio de Janeiro"],
	["RN", "Rio Grande do Norte"],
	["RS", "Rio Grande do Sul"],
	["RO", "Rondônia"],
	["RR", "Roraima"],
	["SC", "Santa Catarina"],
	["SP", "São Paulo"],
	["SE", "Sergipe"],
	["TO", "Tocantins"],
]);
export const boards = choices([
	["FGV", "FGV"],
	["CEBRASPE", "Cebraspe"],
	["FCC", "FCC"],
	["VUNESP", "Vunesp"],
	["IBFC", "IBFC"],
	["AOCP", "Instituto AOCP"],
	["OTHER", "Outra banca"],
]);
export const catalog = {
	education: choices([
		["fundamental", "Ensino fundamental"],
		["middle", "Ensino médio ou técnico"],
		["higher", "Ensino superior"],
	]),
	track: tracks,
	goal: choices([
		["pre", "Preparação pré-edital"],
		["known", "Já tenho um edital"],
	]),
	region: regions,
	board: boards,
	experience: choices([
		["beginner", "Estou começando"],
		["some", "Já estudei para concursos"],
		["experienced", "Tenho rotina de estudos"],
	]),
	minutes: choices([
		["30", "30 minutos por dia"],
		["60", "1 hora por dia"],
		["120", "2 horas por dia"],
		["180", "3 horas por dia"],
		["240", "4 horas por dia"],
	]),
};
type Field = keyof typeof catalog | "notice";
export type Profile = Record<Field, string>;
export const order = [
	"education",
	"track",
	"goal",
	"region",
	"board",
	"experience",
	"minutes",
	"review",
] as const;
export type Step = (typeof order)[number];
export type State = { step: Step; profile: Profile; message: string };
export type Event =
	{ type: "next" | "back" } | { type: "choose"; field: string; value: string };
export function initial(): State {
	return {
		step: "education",
		profile: {
			education: "",
			track: "",
			goal: "",
			notice: "",
			region: "",
			board: "",
			experience: "",
			minutes: "",
		},
		message: "",
	};
}
function valid(field: Field, value: string): boolean {
	if (field === "notice") return value.length <= 160;
	return value === "" || catalog[field].some((choice) => choice.id === value);
}
function ready(step: Step, p: Profile): boolean {
	if (step === "review" || step === "region" || step === "board") return true;
	if (step === "goal")
		return !!p.goal && (p.goal !== "known" || !!p.notice.trim());
	return !!p[step];
}
export function canAdvance(state: State): boolean {
	return ready(state.step, state.profile);
}
export function transition(state: State, event: Event): State {
	const index = order.indexOf(state.step);
	if (event.type === "back")
		return { ...state, step: order[Math.max(0, index - 1)], message: "" };
	if (event.type === "next")
		return canAdvance(state)
			? {
					...state,
					step: order[Math.min(order.length - 1, index + 1)],
					message: "",
				}
			: state;
	if (event.type !== "choose" || state.step === "review") return state;
	const field = event.field as Field;
	if (
		(field !== state.step &&
			!(
				field === "notice" &&
				state.step === "goal" &&
				state.profile.goal === "known"
			)) ||
		!valid(field, event.value)
	)
		return state;
	if (state.profile[field] === event.value) return state;
	const profile = { ...state.profile, [field]: event.value };
	let message = "";
	if (field === "education" && profile.track && profile.track !== "general") {
		profile.track = "";
		profile.notice = "";
		message =
			"Escolaridade alterada: confirme novamente sua trilha e o edital. Confira os requisitos do edital.";
	}
	if (field === "track" && profile.notice) {
		profile.notice = "";
		message = "Trilha alterada. Informe novamente o edital correspondente.";
	}
	if (field === "goal" && profile.goal !== "known") profile.notice = "";
	return { step: state.step, profile, message };
}
const normalize = (value: string) =>
	value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.trim();
export function searchChoices(options: Choice[], query: string): Choice[] {
	const term = normalize(query);
	return options.filter(
		(x) => normalize(x.label).includes(term) || normalize(x.id) === term,
	);
}
export function restore(raw: string): State {
	try {
		const parsed = JSON.parse(raw);
		if (
			!order.includes(parsed.step) ||
			!parsed.profile ||
			typeof parsed.profile !== "object"
		)
			return initial();
		const profile = initial().profile;
		for (const field of Object.keys(profile) as Field[]) {
			const value = parsed.profile[field];
			if (typeof value !== "string" || !valid(field, value)) return initial();
			profile[field] = value;
		}
		if (profile.goal !== "known" && profile.notice) return initial();
		const index = order.indexOf(parsed.step);
		if (order.slice(0, index).some((step) => !ready(step, profile)))
			return initial();
		return { step: parsed.step, profile, message: "" };
	} catch {
		return initial();
	}
}
