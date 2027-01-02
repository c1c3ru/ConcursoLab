import { createQuestionsHandler } from "../../catalog/http.ts";
import { published } from "../../catalog/store.ts";

export const dynamic = "force-dynamic";
export const GET = createQuestionsHandler(published);
