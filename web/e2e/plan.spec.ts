import { expect, test } from "@playwright/test";

test("mobile: plano provisório, orçamento e edição sem perda do perfil", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto("/onboarding");
	const next = page.getByRole("button", { name: "Continuar" });
	await page.getByRole("radio", { name: "Ensino superior" }).check();
	await next.click();
	await page
		.getByRole("radio", { name: "Desenvolvimento de software" })
		.check();
	await next.click();
	await page.getByRole("radio", { name: "Preparação pré-edital" }).check();
	await next.click();
	await page.getByRole("searchbox", { name: "Buscar região" }).fill("ceara");
	await page.getByRole("radio", { name: "Ceará" }).check();
	await next.click();
	await next.click();
	await page.getByRole("radio", { name: "Estou começando" }).check();
	await next.click();
	await page.getByRole("radio", { name: "1 hora por dia" }).check();
	await next.click();
	await expect(
		page.getByRole("heading", { name: "Seu plano de estudos" }),
	).toBeVisible();
	const plan = page.getByRole("region", { name: "Seu plano de estudos" });
	await expect(plan).toContainText("Plano provisório pré-edital");
	await expect(plan).toContainText("240 minutos no ciclo");
	await expect(plan).toContainText("Questões respondidas: ainda sem dados");
	await expect(plan).toContainText("Prática: 30 min");
	await expect(plan).toContainText("Explicação: 18 min");
	await expect(plan).toContainText("Revisão: 12 min");
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBeTruthy();
	await page.getByRole("button", { name: "Editar disponibilidade" }).click();
	await expect(
		page.getByRole("heading", { name: "Quanto tempo você pode estudar?" }),
	).toBeFocused();
	await page.getByRole("radio", { name: "2 horas por dia" }).check();
	await next.click();
	await expect(plan).toContainText("480 minutos no ciclo");
	await expect(page.getByText("Ceará", { exact: true })).toBeVisible();
	await page.reload();
	await expect(plan).toContainText("480 minutos no ciclo");
	await page.getByRole("button", { name: "Editar objetivo" }).click();
	await page.getByRole("radio", { name: "Já tenho um edital" }).check();
	await page
		.getByRole("textbox", { name: "Referência do edital" })
		.fill("Edital fictício");
	await next.click();
	await next.click();
	await next.click();
	await next.click();
	await next.click();
	await expect(plan).toContainText("edital informado, mas não confirmado");
	await expect(plan).toContainText("480 minutos no ciclo");
});
