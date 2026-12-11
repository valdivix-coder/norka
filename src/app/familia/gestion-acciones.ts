'use server';
import {erroresGestion} from '../../core/usecases/gestion-familia';
import { esquemaEdicionFamilia, esquemaUsarPlantillaPropia,esquemaRecuperarArchivo } from '../../core/contracts/edicion-familia';
import { esUuid,cambiarPersonaReal } from '../../core/usecases/personas-reales';
import { cuentaActual } from '../../lib/familia/cuenta';
import { almacenFamiliaActual } from '../../lib/familia/servidor';
import { configuracion, reloj } from '../../lib/entrada/servidor';
import { editarGestion, activarPropia,recuperarArchivo } from '../../data/gestion-familia-supabase';
import {programarRecordatorios} from '../../data/recordatorios-supabase';
import { generarTareasRecurrentes } from '../../data/recurrencia-supabase';
import { fechaFamilia } from '../../core/usecases/recurrencia';
async function actualizarRepeticiones(familiaId:string){
 const ahoraMs=reloj.ahoraMs();await generarTareasRecurrentes({...configuracion(),familiaId,hoy:fechaFamilia(ahoraMs)});
 await programarRecordatorios({...configuracion(),familiaId,ahora:new Date(ahoraMs).toISOString()});
}
export async function editarFamiliaAccion(familiaId: string, cuentaEsperada:string,pedido: unknown) {
    const cuentaId = await cuentaActual();
    if (!cuentaId||cuentaId!==cuentaEsperada)
        return { ok: false as const, motivo: 'SESION_INVALIDA' };
    const d = esquemaEdicionFamilia.safeParse(pedido);
    if (!esUuid(familiaId) || !d.success)
        return { ok: false as const, motivo: 'DATOS_INVALIDOS' };
    try {
        await almacenFamiliaActual(familiaId);
        const valor = await editarGestion({ ...configuracion(), familiaId, cuentaId }, d.data);
        if (d.data.tipo === 'responsabilidad')
            try {
                await actualizarRepeticiones(familiaId);
            }
            catch { /* Se repone a las 06:00. No repetir una edición ya guardada. */ }
        return { ok: true as const, valor };
    }
    catch (e) {
        const m = e instanceof Error ? e.message : '';
        return { ok: false as const, motivo: (erroresGestion as readonly string[]).includes(m) ? m : 'NO_GUARDADO' };
    }
}
/** El RPC copia datos de la plantilla familiar: el navegador solo envía ids y elección. */
export async function usarPlantillaPropiaAccion(cuentaEsperada:string,entrada: unknown) {
    const cuentaId = await cuentaActual();
    if (!cuentaId||cuentaId!==cuentaEsperada)
        return { ok: false as const, motivo: 'SESION_INVALIDA' };
    const dato = esquemaUsarPlantillaPropia.safeParse(entrada);
    if (!dato.success)
        return { ok: false as const, motivo: 'DATOS_INVALIDOS' };
    const { familiaId } = dato.data;
    try {
        await almacenFamiliaActual(familiaId);
        const valor = await activarPropia({ ...configuracion(), familiaId, cuentaId }, dato.data);
        try {
            await actualizarRepeticiones(familiaId);
        }
        catch { /* Se repone a las 06:00. */ }
        return { ok: true as const, valor };
    }
    catch {
        return { ok: false as const, motivo: 'NO_GUARDADO' };
    }
}

export async function recuperarArchivoAccion(familiaId:string,cuentaEsperada:string,entrada:unknown){
 const cuentaId=await cuentaActual();if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false as const,motivo:'SESION_INVALIDA'};
 const d=esquemaRecuperarArchivo.safeParse(entrada);if(!esUuid(familiaId)||!d.success)return {ok:false as const,motivo:'DATOS_INVALIDOS'};
 try{await almacenFamiliaActual(familiaId);const valor=await recuperarArchivo({...configuracion(),familiaId,cuentaId},d.data);if(['responsabilidad','persona','ambito'].includes(d.data.tipo))try{await actualizarRepeticiones(familiaId);}catch{/* Se repone a las 06:00. */}return {ok:true as const,valor};}
 catch(e){const m=e instanceof Error?e.message:'';return {ok:false as const,motivo:(erroresGestion as readonly string[]).includes(m)?m:'NO_GUARDADO'};}
}

export async function deshacerRecuperacionAccion(familiaId:string,cuentaEsperada:string,entrada:unknown){
 const cuentaId=await cuentaActual();if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false as const,motivo:'SESION_INVALIDA'};
 const d=esquemaRecuperarArchivo.safeParse(entrada);if(!esUuid(familiaId)||!d.success)return {ok:false as const,motivo:'DATOS_INVALIDOS'};
 try{const almacen=await almacenFamiliaActual(familiaId);
 if(d.data.tipo==='persona'){const {actual}=await cambiarPersonaReal(almacen,familiaId,{tipo:'archivar',id:d.data.id,revision:d.data.revision},()=>crypto.randomUUID(),()=>new Date(reloj.ahoraMs()).toISOString(),new Date(reloj.ahoraMs()).getUTCFullYear());return {ok:true as const,valor:{id:actual.id,revision:actual.revision}};}
 const tipo=d.data.tipo;const datos=tipo==='tarea'?{estado:'descartada'}:tipo==='responsabilidad'?{estado:'archivada'}:{archivada:true};
 const r=await editarFamiliaAccion(familiaId,cuentaId,{tipo,id:d.data.id,revision:d.data.revision,datos});return r.ok?{ok:true as const,valor:{id:r.valor.id,revision:r.valor.revision}}:r;
 }catch{return {ok:false as const,motivo:'NO_GUARDADO'};}
}
