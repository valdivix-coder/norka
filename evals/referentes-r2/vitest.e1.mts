import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/referentes-r2/adjudicacion-e1.eval.ts"],testTimeout:120000,fileParallelism:false}});
