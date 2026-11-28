import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/auditoria-independiente-v7-8-2.eval.ts"],testTimeout:60000}});
