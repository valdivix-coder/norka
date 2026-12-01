import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-continuacion/real.eval.ts"],testTimeout:6500000,fileParallelism:false}});
