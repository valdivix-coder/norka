import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/count-tokens-v7-8-2.eval.ts"],testTimeout:180000}});
