import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/conteo-r2/conteo.eval.ts"],testTimeout:120000}});
