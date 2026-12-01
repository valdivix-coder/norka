import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/d2-auditoria/oficial.eval.mjs"],environment:"node",retry:0}});
