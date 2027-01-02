import { restore } from "../onboarding/model.ts";
export type Topic = {
	id: string;
	label: string;
	kind: "specific" | "common";
	location: string;
};
export type Curriculum = {
	noticeRef: string;
	track: string;
	revision: string;
	source: string;
	topics: Topic[];
};
type Day = {
	topic: Topic;
	reason: string;
	sessions: { kind: "practice" | "explanation" | "review"; minutes: number }[];
};
export type Plan =
	| { status: "invalid-profile" | "curriculum-unavailable"; notice: string }
	| {
			status: "ready";
			mode: "provisional" | "curriculum";
			notice: string;
			source: string;
			revision: string | null;
			policy: string;
			totalMinutes: number;
			days: Day[];
			estimatedQuestions: null;
			completedQuestions: null;
	  };

const source = "PRD §4.1; REA-03-TI (taxonomia própria de preparação)";
const policy = "CL-003 v1";
const labels: Record<string, string> = {
	algorithms: "Algoritmos e programação",
	architecture: "Arquitetura de software",
	databases: "Bancos de dados e SQL",
	engineering: "Engenharia de software e testes",
	systems: "Sistemas operacionais",
	networks: "Redes de computadores",
	cloud: "Virtualização e nuvem",
	security: "Segurança e privacidade",
	governance: "Governança e gestão de TI",
	support: "Suporte e gestão de serviços",
	data: "Análise de dados e IA",
	audit: "Auditoria e contratações de TI",
};
// Primeira taxonomia de preparação, não uma transcrição de edital.
const byTrack: Record<string, string[]> = {
	general: [
		"algorithms",
		"databases",
		"systems",
		"networks",
		"security",
		"governance",
		"data",
	],
	support: ["support", "systems", "networks", "security"],
	analyst: ["engineering", "databases", "networks", "security", "governance"],
	software: ["algorithms", "architecture", "engineering", "databases"],
	infra: ["systems", "networks", "cloud", "security"],
	security: ["security", "networks", "systems", "governance"],
	database: ["databases", "systems", "security", "architecture"],
	data: ["data", "algorithms", "databases", "security"],
	governance: ["governance", "audit", "support", "security"],
};
const record = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === "object" && !Array.isArray(value);
const nonempty = (value: unknown, max: number): value is string =>
	typeof value === "string" && value.trim().length > 0 && value.length <= max;
function httpsUrl(value: unknown): value is string {
	if (!nonempty(value, 2048)) return false;
	try {
		const url = new URL(value);
		return url.protocol === "https:" && !url.username && !url.password;
	} catch {
		return false;
	}
}
function validCurriculum(
	value: unknown,
	track: string,
	notice: string,
): value is Curriculum {
	if (
		!record(value) ||
		value.track !== track ||
		value.noticeRef !== notice ||
		!nonempty(value.revision, 100) ||
		!httpsUrl(value.source) ||
		!Array.isArray(value.topics) ||
		value.topics.length < 1 ||
		value.topics.length > 100
	)
		return false;
	const ids = new Set<string>();
	for (const topic of value.topics) {
		if (
			!record(topic) ||
			!nonempty(topic.id, 80) ||
			!/^[a-z0-9][a-z0-9-]*$/.test(topic.id) ||
			ids.has(topic.id) ||
			!nonempty(topic.label, 160) ||
			!nonempty(topic.location, 200) ||
			(topic.kind !== "specific" && topic.kind !== "common")
		)
			return false;
		ids.add(topic.id);
	}
	return true;
}

export function generatePlan(input: unknown, curriculum?: unknown): Plan {
	const unavailable: Plan = {
		status: "invalid-profile",
		notice: "Complete ou corrija seu perfil para gerar o plano.",
	};
	let state: ReturnType<typeof restore>;
	try {
		state = restore(JSON.stringify({ step: "review", profile: input }));
	} catch {
		return unavailable;
	}
	if (state.step !== "review") return unavailable;
	const profile = state.profile;
	let topics: Topic[];
	let reference = source;
	let revision: string | null = null;
	let mode: "provisional" | "curriculum" = "provisional";
	let notice =
		profile.goal === "known"
			? "Plano provisório: edital informado, mas não confirmado no catálogo."
			: "Plano provisório pré-edital: os tópicos são sugestões da trilha, não um currículo oficial.";
	if (profile.goal === "known" && curriculum !== undefined) {
		if (!validCurriculum(curriculum, profile.track, profile.notice))
			return {
				status: "curriculum-unavailable",
				notice:
					"Currículo ausente, inválido ou diferente do edital/trilha informados. Não foi gerado um plano baseado no edital.",
			};
		topics = [...curriculum.topics].sort((a, b) =>
			a.kind !== b.kind
				? a.kind === "specific"
					? -1
					: 1
				: a.id < b.id
					? -1
					: a.id > b.id
						? 1
						: 0,
		);
		reference = curriculum.source;
		revision = curriculum.revision;
		mode = "curriculum";
		notice =
			"Plano baseado na revisão de currículo recebida do catálogo. Confira as exigências e retificações oficiais.";
	} else {
		topics = byTrack[profile.track].map((id) => ({
			id,
			label: labels[id],
			kind: "specific",
			location: "PRD §4.1",
		}));
	}
	const minutes = Number(profile.minutes);
	const days: Day[] = topics.map((topic) => {
		const practice = Math.floor(minutes * 0.5);
		const explanation = Math.floor(minutes * 0.3);
		return {
			// Copia apenas campos do contrato; não mantém referências mutáveis do catálogo.
			topic: {
				id: topic.id,
				label: topic.label,
				kind: topic.kind,
				location: topic.location,
			},
			reason:
				mode === "provisional"
					? "Tópico sugerido para a trilha selecionada, em ordem pedagógica inicial."
					: topic.kind === "specific"
						? "Conhecimento específico do currículo recebido; precede as matérias comuns nesta política."
						: "Matéria comum incluída explicitamente no currículo recebido.",
			sessions: [
				{ kind: "practice", minutes: practice },
				{ kind: "explanation", minutes: explanation },
				{ kind: "review", minutes: minutes - practice - explanation },
			],
		};
	});
	return {
		status: "ready",
		mode,
		notice,
		source: reference,
		revision,
		policy,
		totalMinutes: minutes * days.length,
		days,
		estimatedQuestions: null,
		completedQuestions: null,
	};
}
