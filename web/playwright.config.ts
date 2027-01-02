import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",
	workers: 1,
	use: { baseURL: "http://127.0.0.1:39171", browserName: "chromium" },
	webServer: [
		{
			command: "npm run start -- --hostname 127.0.0.1 --port 39171",
			url: "http://127.0.0.1:39171/api/health",
			env: { CONCURSOLAB_DEMO: "1" },
			reuseExistingServer: false,
			timeout: 30000,
		},
		{
			// Sem a demonstração: o catálogo real, hoje vazio.
			command: "npm run start -- --hostname 127.0.0.1 --port 39172",
			url: "http://127.0.0.1:39172/api/health",
			env: { CONCURSOLAB_DEMO: "" },
			reuseExistingServer: false,
			timeout: 30000,
		},
	],
});
