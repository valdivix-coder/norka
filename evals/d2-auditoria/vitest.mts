import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-auditoria/*.eval.ts"],environment:"node"}});
