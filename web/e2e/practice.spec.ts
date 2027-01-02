import { expect, test } from "@playwright/test";

test("mobile e teclado: sessão completa, retomada e gabarito só após responder", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	const early: string[] = [];
	let answered = false;
	page.on("response", async (r) => {
		if (r.url().includes("/api/practice") && !answered)
			early.push(await r.text().catch(() => ""));
	});
	await page.goto("/");
	await page.getByRole("link", { name: "Praticar questões" }).click();
	await page.getByRole("button", { name: "Começar" }).click();
	const title = page.getByRole("heading", { level: 1 });
	await expect(title).toHaveText("Questão 1 de 5");
	await expect(title).toBeFocused();
	await expect(page.getByText("Não são de provas reais")).toBeVisible();
	const send = page.getByRole("button", { name: "Responder" });
	await expect(send).toBeDisabled();
	expect(early.join("")).toContain("statement");
	expect(early.join("")).not.toMatch(/explanation|correctOption|"answer"/);

	await page.keyboard.press("Tab");
	await page.keyboard.press("Space");
	await expect(page.getByRole("radio").first()).toBeChecked();
	answered = true;
	await page.keyboard.press("Tab");
	await page.keyboard.press("Enter");
	await expect(title).toHaveText(/Você (acertou|errou)/);
	await expect(title).toBeFocused();
	await expect(page.getByRole("region", { name: "Correção" })).toContainText(
		"Gabarito:",
	);
	await expect(
		page.getByRole("link", { name: /PostgreSQL|RFC|OWASP|NIST/ }),
	).toBeVisible();
	await expect(page.getByRole("radio").first()).toBeDisabled();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBeTruthy();

	await page.reload();
	await expect(title).toHaveText("Questão 2 de 5");
	await expect(page.getByText("Sessão retomada")).toBeVisible();
	for (let n = 2; n <= 5; n++) {
		await expect(title).toHaveText(`Questão ${n} de 5`);
		await page.getByRole("radio").nth(1).check();
		await send.click();
		await page
			.getByRole("button", {
				name: n < 5 ? "Próxima questão" : "Ver resultado",
			})
			.click();
	}
	await expect(title).toHaveText("Sessão concluída");
	await expect(page.getByText(/\d de 5 corretas nesta sessão/)).toBeVisible();
	await expect(page.getByRole("listitem")).toHaveCount(5);
	await page.getByRole("button", { name: "Nova sessão" }).click();
	await expect(title).toHaveText("Questão 1 de 5");
});

test("resposta gravada com a conexão perdida: reenviar não duplica", async ({
	page,
}) => {
	await page.goto("/practice");
	await page.getByRole("button", { name: "Começar" }).click();
	await page.getByRole("radio").nth(2).check();
	const statuses: number[] = [];
	await page.route("**/api/practice/answers", async (route) => {
		const response = await route.fetch();
		statuses.push(response.status());
		if (statuses.length === 1) await route.abort();
		else await route.fulfill({ response });
	});
	await page.getByRole("button", { name: "Responder" }).click();
	await expect(
		page.getByRole("alert").filter({ hasText: "Não foi possível enviar" }),
	).toBeVisible();
	await expect(page.getByRole("radio").nth(2)).toBeChecked();
	await page.getByRole("button", { name: "Tentar novamente" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		/Você (acertou|errou)/,
	);
	expect(statuses).toEqual([201, 200]);
	await page.getByRole("button", { name: "Próxima questão" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Questão 2 de 5",
	);
});

test("sessão perdida e falha ao carregar têm saída clara", async ({
	page,
	context,
}) => {
	await page.goto("/practice");
	await page.getByRole("button", { name: "Começar" }).click();
	await page.getByRole("radio").first().check();
	await context.clearCookies();
	await page.getByRole("button", { name: "Responder" }).click();
	await expect(page.getByText("Sua sessão expirou")).toBeVisible();
	await expect(page.getByRole("button", { name: "Começar" })).toBeVisible();
	await page.route("**/api/practice/session", (route) => route.abort());
	await page.reload();
	await expect(
		page.getByText("Não foi possível carregar a prática"),
	).toBeVisible();
	await page.unroute("**/api/practice/session");
	await page.getByRole("button", { name: "Tentar novamente" }).click();
	await expect(page.getByRole("button", { name: "Começar" })).toBeVisible();
});

test("sem questões publicadas, avisa e não oferece começar", async ({
	page,
}) => {
	await page.goto("http://127.0.0.1:39172/practice");
	await expect(
		page.getByText("Ainda não há questões disponíveis"),
	).toBeVisible();
	await expect(page.getByRole("button", { name: "Começar" })).toHaveCount(0);
});
