import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",
	workers: 1,
	use: { baseURL: "http://127.0.0.1:39171", browserName: "chromium" },
	webServer: {
		command: "npm run start -- --hostname 127.0.0.1 --port 39171",
		url: "http://127.0.0.1:39171/api/health",
		reuseExistingServer: false,
		timeout: 30000,
	},
});
