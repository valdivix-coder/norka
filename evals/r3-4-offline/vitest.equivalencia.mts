import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-4-offline/equivalencia.eval.ts"],testTimeout:240000}});
