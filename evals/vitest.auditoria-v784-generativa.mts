import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['evals/auditoria-v784-generativa/*.eval.ts'],testTimeout:60000}});
