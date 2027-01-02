import { published } from "../catalog/store.ts";
import { demoQuestions } from "./demo.ts";
import { createPracticeHandlers } from "./http.ts";
import { MemoryStore } from "./model.ts";

// Demonstração só com variável explícita e enquanto não há questões publicadas.
const demo = published.length === 0 && process.env.CONCURSOLAB_DEMO === "1";

// As rotas são empacotadas em separado; globalThis garante um único armazenamento.
const shared = globalThis as typeof globalThis & {
	practiceStore?: MemoryStore;
};
shared.practiceStore ??= new MemoryStore();

export const practice = createPracticeHandlers({
	pool: () => (demo ? demoQuestions : published),
	demo,
	store: shared.practiceStore,
});
