import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/replay-v7-8-2.eval.ts","evals/auditoria-v7-8-2.eval.ts","evals/contrastes-v7-8-2.eval.ts"],testTimeout:60000}});
