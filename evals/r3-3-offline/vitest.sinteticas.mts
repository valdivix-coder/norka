import {defineConfig} from "vitest/config";
export default defineConfig({test:{include:["evals/r3-3-offline/sinteticas.eval.ts"],testTimeout:240000}});
