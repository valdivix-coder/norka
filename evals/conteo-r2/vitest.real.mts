import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/conteo-r2/real.eval.ts"],testTimeout:180000}});
