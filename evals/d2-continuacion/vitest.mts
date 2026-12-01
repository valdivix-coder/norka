import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-continuacion/continuar.eval.ts","evals/d2-continuacion/runtime.eval.ts"],testTimeout:240000}});
