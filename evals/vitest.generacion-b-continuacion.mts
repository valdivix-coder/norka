import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/generacion-b-continuacion.eval.ts"],testTimeout:3900000}});
