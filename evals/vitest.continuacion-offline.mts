import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/continuacion-offline.eval.ts","evals/replay-finanzas.eval.ts"],testTimeout:60000}});
