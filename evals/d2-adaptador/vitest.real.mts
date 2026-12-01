import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-adaptador/real.eval.ts"],testTimeout:6000000,fileParallelism:false}});
