import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/v784-focal.eval.ts","evals/replay-v784-focal-historico.eval.ts"],testTimeout:60000}});
