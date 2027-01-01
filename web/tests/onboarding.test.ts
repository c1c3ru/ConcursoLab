import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
	initial,
	transition,
	searchChoices,
	regions,
	boards,
	tracks,
	restore,
} from "../app/onboarding/model.ts";

function steps(...events: Parameters<typeof transition>[1][]) {
	return events.reduce(transition, initial());
}
const education = {
	type: "choose",
	field: "education",
	value: "higher",
} as const;
const track = { type: "choose", field: "track", value: "software" } as const;
const next = { type: "next" } as const;
const back = { type: "back" } as const;
const choose = (field: string, value: string) =>
	({ type: "choose", field, value }) as const;
test("required fields block advance; invalid fields and choices cannot skip steps", () => {
	assert.equal(transition(initial(), next).step, "education");
	assert.deepEqual(transition(initial(), track).profile, initial().profile);
	assert.equal(steps(choose("education", "invented"), next).step, "education");
	assert.equal(steps(education, next).step, "track");
	assert.equal(steps(education, next, next).step, "track");
});
test("TI generic choice and optional region and board complete pre-edital path", () => {
	const state = steps(
		education,
		next,
		choose("track", "general"),
		next,
		choose("goal", "pre"),
		next,
		next,
		next,
		choose("experience", "beginner"),
		next,
		choose("minutes", "60"),
		next,
	);
	assert.equal(state.step, "review");
	assert.equal(state.profile.track, "general");
	assert.equal(state.profile.region, "");
	assert.equal(state.profile.board, "");
});
test("return preserves compatible profile; changing track invalidates known notice", () => {
	const state = steps(
		education,
		next,
		track,
		next,
		choose("goal", "known"),
		choose("notice", "Edital de exemplo"),
		next,
		choose("region", "CE"),
		next,
		choose("board", "FGV"),
		back,
		back,
		back,
		choose("track", "security"),
	);
	assert.equal(state.profile.track, "security");
	assert.equal(state.profile.notice, "");
	assert.equal(state.profile.region, "CE");
	assert.equal(state.profile.board, "FGV");
	assert.ok(state.message);
});
test("education change explicitly revalidates specialty without asserting eligibility", () => {
	const state = steps(
		education,
		next,
		track,
		back,
		choose("education", "middle"),
	);
	assert.equal(state.profile.track, "");
	assert.ok(state.message);
	assert.equal(transition(state, next).step, "track");
	const reselected = steps(
		education,
		next,
		track,
		back,
		choose("education", "middle"),
		next,
		track,
	);
	assert.equal(reselected.profile.track, "software");
});
test("known edital is required and switching to pre-edital clears it", () => {
	const state = steps(
		education,
		next,
		track,
		next,
		choose("goal", "known"),
		next,
	);
	assert.equal(state.step, "goal");
	assert.equal(
		transition(state, choose("notice", "x".repeat(161))).profile.notice,
		"",
	);
	const selected = transition(state, choose("notice", "  Edital 1  "));
	assert.equal(transition(selected, next).step, "region");
	assert.equal(transition(selected, choose("goal", "pre")).profile.notice, "");
});
test("catalog is IT only; region and board search handle accents and empty results", () => {
	assert.deepEqual(
		tracks.map((x) => x.id),
		[
			"general",
			"support",
			"analyst",
			"software",
			"infra",
			"security",
			"database",
			"data",
			"governance",
		],
	);
	assert.deepEqual(
		searchChoices(regions, "sao paulo").map((x) => x.id),
		["SP"],
	);
	assert.deepEqual(
		searchChoices(boards, "fgv").map((x) => x.id),
		["FGV"],
	);
	assert.equal(searchChoices(boards, "inexistente").length, 0);
});
test("restore rejects corrupted or forged drafts and keeps valid choices", () => {
	const state = steps(
		education,
		next,
		track,
		next,
		choose("goal", "pre"),
		next,
	);
	assert.deepEqual(restore(JSON.stringify(state)), state);
	assert.deepEqual(restore("broken"), initial());
	assert.deepEqual(
		restore(JSON.stringify({ ...state, step: "review" })),
		initial(),
	);
	assert.deepEqual(
		restore(
			JSON.stringify({ ...state, profile: { ...state.profile, track: "law" } }),
		),
		initial(),
	);
});

test("review rejects arbitrary choose events and retains valid completed profile", () => {
	const state = steps(
		education,
		next,
		choose("track", "general"),
		next,
		choose("goal", "pre"),
		next,
		next,
		next,
		choose("experience", "beginner"),
		next,
		choose("minutes", "60"),
		next,
	);
	assert.deepEqual(transition(state, choose("review", "fake")), state);
});
