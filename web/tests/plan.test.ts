import { strict as assert } from "node:assert";
import { test } from "node:test";
import { generatePlan, type Curriculum, type Plan } from "../app/plan/model.ts";
import { tracks, type Profile } from "../app/onboarding/model.ts";

const profile: Profile = {
	education: "higher",
	track: "software",
	goal: "pre",
	notice: "",
	region: "CE",
	board: "FGV",
	experience: "beginner",
	minutes: "60",
};
const known = { ...profile, goal: "known", notice: "Edital sintético 1" };
const curriculum: Curriculum = {
	noticeRef: known.notice,
	track: "software",
	revision: "r1",
	source: "https://example.invalid/edital-sintetico",
	topics: [
		{
			id: "portugues",
			label: "Português",
			kind: "common",
			location: "Anexo I (fixture)",
		},
		{
			id: "testing",
			label: "Testes de software",
			kind: "specific",
			location: "Anexo II (fixture)",
		},
		{
			id: "algorithms",
			label: "Algoritmos",
			kind: "specific",
			location: "Anexo II (fixture)",
		},
	],
};
function ready(plan: Plan) {
	assert.equal(plan.status, "ready");
	if (plan.status !== "ready") throw new Error("Plano não disponível");
	return plan;
}

test("all nine tracks have non-empty provisional TI topics with traceable source and no common subjects", () => {
	for (const { id } of tracks) {
		const result = ready(generatePlan({ ...profile, track: id }));
		assert.equal(result.mode, "provisional");
		assert.ok(result.days.length > 0);
		assert.ok(result.source.includes("PRD"));
		assert.ok(
			result.days.every(
				(day) => day.topic.kind === "specific" && day.reason.includes("trilha"),
			),
		);
		assert.match(result.notice, /provisório/i);
		assert.equal(result.estimatedQuestions, null);
		assert.equal(result.completedQuestions, null);
	}
});
test("a free-text known notice cannot turn a provisional plan into a verified curriculum", () => {
	const result = ready(generatePlan(known));
	assert.equal(result.mode, "provisional");
	assert.match(result.notice, /não confirmado/i);
	assert.equal(result.revision, null);
	assert.ok(result.days.every((day) => day.topic.kind === "specific"));
});
test("exact catalog match includes only its specific and common topics, with rule reasons and source revision", () => {
	const result = ready(generatePlan(known, curriculum));
	assert.equal(result.mode, "curriculum");
	assert.equal(result.source, curriculum.source);
	assert.equal(result.revision, "r1");
	assert.deepEqual(
		result.days.map((day) => day.topic.id),
		["algorithms", "testing", "portugues"],
	);
	assert.ok(result.days.every((day) => day.reason && day.topic.location));
});
test("identical inputs and reordering the catalog produce the same plan; no timestamp or input mutation", () => {
	const snapshot = JSON.stringify(curriculum);
	const result = generatePlan(known, curriculum);
	assert.deepEqual(
		result,
		generatePlan(known, {
			...curriculum,
			topics: [...curriculum.topics].reverse(),
		}),
	);
	assert.equal(JSON.stringify(curriculum), snapshot);
});
test("daily budget is exact and all phases nondecreasing as time increases, for every track", () => {
	for (const { id } of tracks) {
		let previous = [0, 0, 0];
		for (const minutes of ["30", "60", "120", "180", "240"]) {
			const plan = ready(generatePlan({ ...profile, track: id, minutes }));
			assert.equal(plan.totalMinutes, Number(minutes) * plan.days.length);
			for (const day of plan.days) {
				const actual = day.sessions.map((s) => s.minutes);
				assert.deepEqual(
					day.sessions.map((s) => s.kind),
					["practice", "explanation", "review"],
				);
				assert.ok(
					actual.every(
						(n, i) => Number.isInteger(n) && n > 0 && n >= previous[i],
					),
				);
				assert.equal(
					actual.reduce((a, b) => a + b, 0),
					Number(minutes),
				);
			}
			previous = plan.days[0].sessions.map((s) => s.minutes);
		}
	}
});
test("incomplete, forged or out of range profile fails closed", () => {
	for (const input of [
		null,
		{},
		{ ...profile, minutes: "0" },
		{ ...profile, minutes: "60.5" },
		{ ...profile, minutes: "999999" },
		{ ...profile, track: "law" },
		{ ...known, notice: "   " },
		{ ...profile, notice: "unexpected" },
	]) {
		assert.equal(generatePlan(input).status, "invalid-profile");
	}
});
test("mismatched, empty, malformed or duplicated curriculum is not treated as a zero-content official plan", () => {
	for (const input of [
		{ ...curriculum, track: "infra" },
		{ ...curriculum, noticeRef: "outro" },
		{ ...curriculum, revision: "" },
		{ ...curriculum, source: "javascript:alert(1)" },
		{ ...curriculum, topics: [] },
		{ ...curriculum, topics: [curriculum.topics[0], curriculum.topics[0]] },
		{ ...curriculum, topics: [{ ...curriculum.topics[0], kind: "other" }] },
		{ ...curriculum, topics: [{ ...curriculum.topics[0], location: "" }] },
	]) {
		assert.equal(generatePlan(known, input).status, "curriculum-unavailable");
	}
});
test("changed notice/revision and availability regenerate without altering input or fabricating progress", () => {
	const p = ready(generatePlan(known, curriculum));
	const newNotice = { ...known, notice: "Edital sintético 2", minutes: "120" };
	assert.equal(
		generatePlan(newNotice, curriculum).status,
		"curriculum-unavailable",
	);
	const regenerated = ready(
		generatePlan(newNotice, {
			...curriculum,
			noticeRef: newNotice.notice,
			revision: "r2",
			topics: [curriculum.topics[0]],
		}),
	);
	assert.equal(regenerated.revision, "r2");
	assert.equal(regenerated.totalMinutes, 120);
	assert.equal(regenerated.completedQuestions, null);
	assert.equal(p.revision, "r1");
	assert.equal(p.totalMinutes, 180);
	assert.equal(known.minutes, "60");
});
