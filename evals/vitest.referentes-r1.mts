import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/referentes-r1/preparacion.eval.ts"],testTimeout:60000}});
