import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/preflight-b-compacta.eval.ts","evals/alertas-b-compacta.eval.ts"],testTimeout:60000}});
