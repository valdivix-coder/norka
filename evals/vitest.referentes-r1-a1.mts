import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/referentes-r1/evaluador-a1.eval.ts","evals/referentes-r1/capas-a1.eval.ts","evals/referentes-r1/congelacion-a1.eval.ts"],testTimeout:60000}});
