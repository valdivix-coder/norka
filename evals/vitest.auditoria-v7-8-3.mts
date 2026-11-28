import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/auditoria-independiente-v7-8-3.eval.ts","evals/replay-v7-8-3.eval.ts","evals/auditoria-anterior-v7-8-3.eval.ts"],testTimeout:60000}});
