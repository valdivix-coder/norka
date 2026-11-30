import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/referentes-r2/auditoria-r2.eval.ts","evals/referentes-r2/preparacion-r2.eval.ts"],testTimeout:120000,fileParallelism:false}});
