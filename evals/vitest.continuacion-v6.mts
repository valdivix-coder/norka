import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/continuacion-v6.eval.ts"],testTimeout:600000}});
