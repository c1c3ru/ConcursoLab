import type { Question } from "./model.ts";

// Somente servidor: contém gabaritos. Nenhuma questão foi aprovada para publicação ainda.
// A persistência em PostgreSQL prevista no ADR-001 substituirá esta lista.
export const published: readonly Question[] = [];
