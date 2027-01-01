import { expect, test } from "@playwright/test";

test("mobile: perfil TI sem conta, busca opcional, volta e revalidação", async ({
	page,
}) => {
	await page.setViewportSize({ width: 360, height: 800 });
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.goto("/");
	await page.getByRole("link", { name: "Montar meu perfil" }).click();
	const next = page.getByRole("button", { name: "Continuar" });
	const back = page.getByRole("button", { name: "Voltar" });
	await expect(next).toBeDisabled();
	await page.getByRole("radio", { name: "Ensino superior" }).focus();
	await page.keyboard.press("Space");
	await next.click();
	await expect(
		page.getByRole("heading", { name: "Qual trilha de TI?" }),
	).toBeFocused();
	await page
		.getByRole("radio", { name: "Desenvolvimento de software" })
		.check();
	await back.click();
	await page.getByRole("radio", { name: "Ensino médio ou técnico" }).check();
	await expect(page.getByRole("status")).toContainText("confirme novamente");
	await next.click();
	await expect(next).toBeDisabled();
	await page.getByRole("radio", { name: "TI geral" }).check();
	await next.click();
	await page.getByRole("radio", { name: "Preparação pré-edital" }).check();
	await next.click();
	await page
		.getByRole("searchbox", { name: "Buscar região" })
		.fill("inexistente");
	await expect(page.getByText("Nenhuma opção encontrada.")).toBeVisible();
	await page.getByRole("searchbox", { name: "Buscar região" }).fill("ceara");
	await page.getByRole("radio", { name: "Ceará" }).check();
	await next.click();
	await page.getByRole("searchbox", { name: "Buscar banca" }).fill("fgv");
	await page.getByRole("radio", { name: "FGV" }).check();
	await next.click();
	await page.getByRole("radio", { name: "Estou começando" }).check();
	await next.click();
	await page.getByRole("radio", { name: "1 hora por dia" }).check();
	await next.click();
	await expect(
		page.getByRole("heading", { name: "Seu perfil de estudo" }),
	).toBeVisible();
	await expect(page.getByText("Ceará", { exact: true })).toBeVisible();
	await expect(page.getByText("FGV", { exact: true })).toBeVisible();
	await page.reload();
	await expect(
		page.getByRole("heading", { name: "Seu perfil de estudo" }),
	).toBeVisible();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBeTruthy();
	await page.getByRole("button", { name: "Recomeçar" }).click();
	await expect(
		page.getByRole("heading", { name: "Qual sua escolaridade?" }),
	).toBeVisible();
	expect(errors).toEqual([]);
});

test("desktop: edital conhecido precisa de referência e permite voltar", async ({
	page,
}) => {
	await page.goto("/onboarding");
	await page.getByRole("radio", { name: "Ensino superior" }).check();
	const next = page.getByRole("button", { name: "Continuar" });
	await next.click();
	await page.getByRole("radio", { name: "Segurança da informação" }).check();
	await next.click();
	await page.getByRole("radio", { name: "Já tenho um edital" }).check();
	await expect(next).toBeDisabled();
	await page
		.getByRole("textbox", { name: "Referência do edital" })
		.fill("Edital de exemplo");
	await next.click();
	await page.getByRole("button", { name: "Voltar" }).click();
	await expect(
		page.getByRole("textbox", { name: "Referência do edital" }),
	).toHaveValue("Edital de exemplo");
});
