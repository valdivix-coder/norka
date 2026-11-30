import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/generativo-r2-v3/*.eval.ts"],exclude:["**/real.eval.ts"],testTimeout:240000,fileParallelism:false}});
