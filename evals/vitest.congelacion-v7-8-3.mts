import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/congelacion-v7-8-3.eval.ts"],testTimeout:60000}});
