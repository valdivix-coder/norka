// Preload exclusivo del proceso Next de QA. Sin configuración no altera el reloj.
import fs from 'node:fs';
const archivo = process.env.NORKA_QA_RELOJ;
if (archivo) {
  if (process.env.SUPABASE_URL !== 'https://127.0.0.1:3193' || process.env.SUPABASE_SECRET_KEY !== 'qa-local') throw new Error('RELOJ_SOLO_QA_LOCAL');
  const RealDate = Date;
  function ahora() {
    try {
      const ms = RealDate.parse(fs.readFileSync(archivo, 'utf8').trim());
      if (!Number.isFinite(ms)) throw new Error('RELOJ_QA_INVALIDO');
      return ms;
    } catch (e) { if (e.code === 'ENOENT') return RealDate.now(); throw e; }
  }
  global.Date = class extends RealDate {
    constructor(...args) { if (args.length) super(...args); else super(ahora()); }
    static now() { return ahora(); }
    static parse(valor) { return RealDate.parse(valor); }
    static UTC(...args) { return RealDate.UTC(...args); }
  };
}
