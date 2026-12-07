/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  // Identificador de esta compilación (commit en Vercel; marca de tiempo en local). Lo usan /version y
  // «tirar para actualizar» para detectar una versión nueva. No es secreto.
  env: { REMO_COMPILACION: process.env.VERCEL_GIT_COMMIT_SHA ?? `local-${Date.now()}` },
};

export default nextConfig;
