import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-offline/factorial.eval.ts"],testTimeout:240000,fileParallelism:false}});
