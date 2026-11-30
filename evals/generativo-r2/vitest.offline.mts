import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/generativo-r2/ejecutor.eval.ts"],testTimeout:240000,fileParallelism:false}});
