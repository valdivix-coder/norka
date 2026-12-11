import {erroresGestion,mismoValor} from '../core/usecases/gestion-familia';
import { tareaGestion, responsabilidadGestion,ambitoGestion, type TareaGestion, type ResponsabilidadGestion } from '../core/contracts/gestion-familia';
import { esUuid } from '../core/usecases/personas-reales';
export type ConexionFamilia = {
    url: string;
    claveServicio: string;
    familiaId: string;
    solicitar?: typeof fetch;
};
/** Solo servidor, familia explícita, límite verificable: nunca presenta un total truncado como completo. */
export async function leerGestion(c: ConexionFamilia): Promise<{
    tareas: TareaGestion[];
    responsabilidades: ResponsabilidadGestion[];
}> {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !c.claveServicio || !esUuid(c.familiaId))
        throw new Error('CONFIGURACION_INVALIDA');
    const [tareas, responsabilidades] = await Promise.all(['tareas', 'responsabilidades'].map(async (tabla) => {
        const d = new URL('/rest/v1/' + tabla, c.url);
        d.search = new URLSearchParams({ familia_id: 'eq.' + c.familiaId, ...(tabla === 'tareas' ? { por_revisar: 'is.false' } : {}), select: '*', limit: '1001', order: 'id.asc' }).toString();
        const r = await (c.solicitar ?? fetch)(d, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio } });
        if (!r.ok)
            throw new Error('GESTION_NO_DISPONIBLE');
        const filas: unknown = await r.json();
        if (!Array.isArray(filas) || filas.length > 1000)
            throw new Error('GESTION_INCOMPLETA');
        return filas.map(f => { const v = (tabla === 'tareas' ? tareaGestion : responsabilidadGestion).parse(f); if (v.familia_id !== c.familiaId)
            throw new Error('FUERA_DE_FAMILIA'); return v; });
    }));
    return { tareas: tareas as TareaGestion[], responsabilidades: responsabilidades as ResponsabilidadGestion[] };
}
import { esquemaEdicionFamilia, esquemaPlantillaPropia, type EdicionFamilia, type PlantillaPropia } from '../core/contracts/edicion-familia';
export async function leerPlantillasPropias(c: ConexionFamilia): Promise<PlantillaPropia[]> {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !esUuid(c.familiaId) || !c.claveServicio)
        throw new Error('CONFIGURACION_INVALIDA');
    const u = new URL('/rest/v1/plantillas_familia', c.url);
    u.search = new URLSearchParams({ familia_id: 'eq.' + c.familiaId, select: '*', limit: '1001', order: 'titulo.asc,id.asc' }).toString();
    const r = await (c.solicitar ?? fetch)(u, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio } });
    if (!r.ok)
        throw new Error('GESTION_NO_DISPONIBLE');
    const lista: unknown = await r.json();
    if (!Array.isArray(lista) || lista.length > 1000)
        throw new Error('GESTION_INCOMPLETA');
    return lista.map(v => { const p = esquemaPlantillaPropia.parse(v); if (p.familia_id !== c.familiaId)
        throw new Error('FUERA_DE_FAMILIA'); return p; });
}
export async function editarGestion(c: ConexionFamilia & {
    cuentaId: string;
}, entrada: EdicionFamilia) {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !esUuid(c.familiaId) || !esUuid(c.cuentaId) || !c.claveServicio)
        throw new Error('CONFIGURACION_INVALIDA');
    const d = esquemaEdicionFamilia.parse(entrada);
    const r = await (c.solicitar ?? fetch)(new URL('/rest/v1/rpc/editar_familia', c.url), { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_familia: c.familiaId, p_cuenta: c.cuentaId, p_tipo: d.tipo, p_id: d.id, p_revision: d.revision, p_datos: d.datos }) });
    if (!r.ok) {
        let m: unknown;
        try {
            m = (await r.json()).message;
        }
        catch { }
        throw new Error(typeof m === 'string' && (erroresGestion as readonly string[]).includes(m) ? m : 'NO_GUARDADO');
    }
    const v = await r.json();
    if (!v || v.familia_id !== c.familiaId || v.id !== d.id)
        throw new Error('RESPUESTA_INVALIDA');
    if(d.revision>=0&&Number(v.revision)!==d.revision+1)throw new Error('RESPUESTA_INVALIDA');
    for(const [campo,valor] of Object.entries(d.datos)){const recibido=campo==='plazo_hora'&&typeof v[campo]==='string'?v[campo].slice(0,5):v[campo];if(!mismoValor(recibido,valor))throw new Error('RESPUESTA_INVALIDA');}
    if (d.tipo === 'tarea')
        return tareaGestion.parse(v);
    if (d.tipo === 'responsabilidad')
        return responsabilidadGestion.parse(v);
    if (d.tipo === 'plantilla')
        return esquemaPlantillaPropia.parse(v);
    return ambitoGestion.parse(v);
}
import { esquemaPlantillaActiva } from '../core/contracts/gestion-familia';
export async function leerPlantillasActivas(c: ConexionFamilia) {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !esUuid(c.familiaId) || !c.claveServicio)
        throw new Error('CONFIGURACION_INVALIDA');
    const d = new URL('/rest/v1/responsabilidades', c.url);
    d.search = new URLSearchParams({ familia_id: 'eq.' + c.familiaId, estado: 'neq.archivada', select: 'id,familia_id,persona_a_cargo_id,plantilla,estado', limit: '1001' }).toString();
    const r = await (c.solicitar ?? fetch)(d, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio } });
    if (!r.ok)
        throw new Error('GESTION_NO_DISPONIBLE');
    const filas: unknown = await r.json();
    if (!Array.isArray(filas) || filas.length > 1000)
        throw new Error('GESTION_INCOMPLETA');
    return filas.map(f => { const v = esquemaPlantillaActiva.parse(f); if (v.familia_id !== c.familiaId || v.estado === 'archivada')
        throw new Error('FUERA_DE_FAMILIA'); return { personaId: v.persona_a_cargo_id, plantillaId: v.plantilla }; });
}
import { esquemaUsarPlantillaPropia } from '../core/contracts/edicion-familia';
export async function activarPropia(c: ConexionFamilia & {
    cuentaId: string;
}, entrada: unknown) {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !c.claveServicio || !esUuid(c.cuentaId))
        throw new Error('CONFIGURACION_INVALIDA');
    const d = esquemaUsarPlantillaPropia.parse(entrada);
    if (d.familiaId !== c.familiaId)
        throw new Error('FUERA_DE_FAMILIA');
    const r = await (c.solicitar ?? fetch)(new URL('/rest/v1/rpc/activar_plantilla_propia', c.url), { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_familia: c.familiaId, p_cuenta: c.cuentaId, p_plantilla: d.plantillaId, p_persona: d.personaId, p_responsabilidad: d.responsabilidadId, p_modo: d.modo ?? null, p_para: d.paraId ?? null }) });
    if (!r.ok)
        throw new Error('NO_GUARDADO');
    const v = await r.json();
    if (!v || !['activada', 'duplicada'].includes(v.estado) || !esUuid(v.responsabilidad_id) || (v.estado === 'activada' && v.responsabilidad_id !== d.responsabilidadId) || !(v.propuesta_id === null || esUuid(v.propuesta_id)))
        throw new Error('RESPUESTA_INVALIDA');
    return { estado: v.estado as 'activada' | 'duplicada', propuesta: v.propuesta_id !== null };
}

import {esquemaRecuperarArchivo} from '../core/contracts/edicion-familia';
export async function recuperarArchivo(c:ConexionFamilia&{cuentaId:string},entrada:unknown){
 if(typeof window!=='undefined'||new URL(c.url).protocol!=='https:'||!c.claveServicio||![c.familiaId,c.cuentaId].every(esUuid))throw new Error('CONFIGURACION_INVALIDA');
 const d=esquemaRecuperarArchivo.parse(entrada);
 const r=await(c.solicitar??fetch)(new URL('/rest/v1/rpc/recuperar_archivo',c.url),{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio,'Content-Type':'application/json'},body:JSON.stringify({p_familia:c.familiaId,p_cuenta:c.cuentaId,p_tipo:d.tipo,p_id:d.id,p_revision:d.revision})});
 if(!r.ok){let m:unknown;try{m=(await r.json()).message;}catch{}throw new Error(typeof m==='string'&&(erroresGestion as readonly string[]).includes(m)?m:'NO_GUARDADO');}
 const v=await r.json();if(!v||v.id!==d.id||v.familia_id!==c.familiaId||Number(v.revision)!==d.revision+1)throw new Error('RESPUESTA_INVALIDA');return {id:v.id as string,revision:Number(v.revision)};
}
