import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-4-offline/regresion-e4.eval.ts"],testTimeout:600000}});
