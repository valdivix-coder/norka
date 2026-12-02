import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-4-offline/d2-metricas.eval.ts"],testTimeout:60000}});
