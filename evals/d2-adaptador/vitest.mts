import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-adaptador/preflight.eval.ts"],testTimeout:240000}});
