import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/generativo-r2-v3/real.eval.ts"],testTimeout:6000000,fileParallelism:false}});
