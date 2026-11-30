import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/referentes-r2/auditoria-r2.eval.ts"],testTimeout:60000,fileParallelism:false}});
