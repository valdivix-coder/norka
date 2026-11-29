import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/v784-estructural/diagnostico.eval.ts"],testTimeout:60000}});
