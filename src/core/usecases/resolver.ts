import { abierta, type TareaHoy } from './cambiar-tarea';
/** Cola personal: todas las abiertas clasificadas, vencidas/hoy/próximas y al final sin plazo. */
export function ordenarResolver(tareas: readonly TareaHoy[], yo: string): TareaHoy[] {
    const vistos = new Set<string>();
    return tareas.filter(t => { if (vistos.has(t.id))
        throw new Error('TAREA_DUPLICADA'); vistos.add(t.id); return t.ejecutor_id === yo && abierta(t) && !t.por_revisar; })
        .sort((a, b) => (a.plazo_fecha ?? '9999-99-99').localeCompare(b.plazo_fecha ?? '9999-99-99') || (a.plazo_hora ?? '99').localeCompare(b.plazo_hora ?? '99') || a.id.localeCompare(b.id));
}
export function gestoResolver(dx: number, dy: number, ancho: number, velocidad = 0): 'hecha' | 'posponer' | 'proponer' | null {
    if (!Number.isFinite(dx + dy + ancho + velocidad) || ancho <= 0)
        return null;
    if (dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.73)
        return -dy >= 120 || (velocidad >= 800 && -dy >= 10) ? 'proponer' : null;
    if (Math.abs(dx) < Math.abs(dy) * 1.73)
        return null;
    return Math.abs(dx) >= ancho * .4 || (velocidad >= 800 && Math.abs(dx) >= 10) ? dx > 0 ? 'hecha' : 'posponer' : null;
}
export function enlaceSeguro(enlace: unknown): string | null { try {
    if (typeof enlace !== 'string')
        return null;
    const u = new URL(enlace);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : null;
}
catch {
    return null;
} }

/** Una vez fijado el eje, el cambio de dirección del dedo no puede cambiar la acción ni acelerar el otro eje. */
export function concluirGestoResolver(eje:'x'|'y'|null,dx:number,dy:number,ancho:number,duracionMs:number){
 if(!eje||!Number.isFinite(duracionMs)||duracionMs<0)return null;
 const x=eje==='x'?dx:0,y=eje==='y'?dy:0;
 return gestoResolver(x,y,ancho,Math.abs(eje==='x'?x:y)/Math.max(.001,duracionMs/1000));
}
