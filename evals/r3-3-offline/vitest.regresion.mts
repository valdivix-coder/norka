import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-3-offline/*.eval.ts"],testTimeout:240000,fileParallelism:false}});
