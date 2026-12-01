import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-4-offline/mecanismo.eval.ts"],testTimeout:60000}});
