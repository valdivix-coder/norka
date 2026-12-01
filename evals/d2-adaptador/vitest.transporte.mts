import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-adaptador/transporte.eval.ts"],testTimeout:240000}});
