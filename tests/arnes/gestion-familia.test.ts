import { describe, it, expect, vi, beforeEach } from 'vitest';
import { esquemaEdicionFamilia } from '../../src/core/contracts/edicion-familia';
import { leerGestion, editarGestion, leerPlantillasActivas, leerPlantillasPropias } from '../../src/data/gestion-familia-supabase';
import { proponerObjeto } from '../../src/data/propuestas-objetos-supabase';
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const config = { url: 'https://qa.example.invalid', claveServicio: 'solo-qa', familiaId: id(1), cuentaId: id(2) };
const tarea = { id: id(3), familia_id: id(1), titulo: 'QA', estado: 'pendiente', plazo_fecha: null, plazo_hora: null, por_revisar: false, persona_a_cargo_id: null, ambito_id: null, ejecutor_id: id(2), revision: 0, responsabilidad_id: null, minutos_estimados: null };
const entrada = { tipo: 'tarea', id: id(3), revision: 0, datos: { titulo: 'QA cambio' } };
describe('3.7 contrato estricto y fronteras', () => {
    it('solo permite los campos editables y rechaza cualquier cuenta/familia o revisión en datos', () => { expect(esquemaEdicionFamilia.safeParse(entrada).success).toBe(true); for (const datos of [{}, { familia_id: id(99) }, { revision: 99 }, { titular_id: id(8) }, { minutos_estimados: -1 }, { titulo: ' ' }, { titulo: 'a'.repeat(201) }])
        expect(esquemaEdicionFamilia.safeParse({ ...entrada, datos }).success).toBe(false); expect(esquemaEdicionFamilia.safeParse({ ...entrada, cuentaId: id(9) }).success).toBe(false); });
    it('recurrencias incompletas válidas, sin inventar días; URL insegura no entra', () => { const d = { ...entrada, tipo: 'responsabilidad', datos: { recurrencia: { tipo: 'semanal', cada: 1, dias: [] } } }; expect(esquemaEdicionFamilia.safeParse(d).success).toBe(true); for (const enlace of ['javascript:alert(1)', 'http://example.invalid', 'https://u:p@example.invalid'])
        expect(esquemaEdicionFamilia.safeParse({ ...d, datos: { enlace } }).success).toBe(false); });
    it('lecturas exigen familia de cada fila, límites y respuestas válidas', async () => { const solicitar = vi.fn(async (u: RequestInfo | URL) => { const v = new URL(String(u)); expect(v.searchParams.get('familia_id')).toBe('eq.' + id(1)); return Response.json(v.pathname.endsWith('/tareas') ? [tarea] : []); }); expect((await leerGestion({ ...config, solicitar })).tareas).toHaveLength(1); await expect(leerGestion({ ...config, solicitar: async () => Response.json([{ ...tarea, familia_id: id(99) }]) })).rejects.toThrow(); await expect(leerGestion({ ...config, solicitar: async () => Response.json(Array(1001).fill(tarea)) })).rejects.toThrow('GESTION_INCOMPLETA'); });
    it('edición envía solo sesión/configuración y datos estrictos; valida familia e id de vuelta', async () => { const solicitar = vi.fn<typeof fetch>(async () => Response.json({ ...tarea, titulo: 'QA cambio', revision: 1 })); await editarGestion({ ...config, solicitar }, esquemaEdicionFamilia.parse(entrada)); expect(JSON.parse(String(solicitar.mock.calls[0]?.[1]?.body))).toEqual({ p_familia: id(1), p_cuenta: id(2), p_tipo: 'tarea', p_id: id(3), p_revision: 0, p_datos: { titulo: 'QA cambio' } }); await expect(editarGestion({ ...config, solicitar: async () => Response.json({ ...tarea, familia_id: id(99) }) }, esquemaEdicionFamilia.parse(entrada))).rejects.toThrow('RESPUESTA_INVALIDA'); });
    it('códigos PostgREST conocidos; no propaga mensajes privados', async () => { for (const message of ['CONFLICTO_REVISION', 'AMBITO_EN_USO', 'REQUIERE_PROPUESTA'])
        await expect(editarGestion({ ...config, solicitar: async () => Response.json({ message }, { status: 400 }) }, esquemaEdicionFamilia.parse(entrada))).rejects.toThrow(message); await expect(editarGestion({ ...config, solicitar: async () => Response.json({ message: 'dato privado' }, { status: 500 }) }, esquemaEdicionFamilia.parse(entrada))).rejects.toThrow('NO_GUARDADO'); });
    it('plantillas activas: no transmite títulos ni datos de otra familia', async () => { expect(await leerPlantillasActivas({ ...config, solicitar: async () => Response.json([{ id: id(3), familia_id: id(1), persona_a_cargo_id: id(4), plantilla: 'hogar.basura', estado: 'activa' }]) })).toEqual([{ personaId: id(4), plantillaId: 'hogar.basura' }]); await expect(leerPlantillasPropias({ ...config, solicitar: async () => Response.json(Array(1001).fill({})) })).rejects.toThrow('GESTION_INCOMPLETA'); });
    it('propuesta conserva UUID al reintentar y nunca manda asignación directa', async () => { const solicitar = vi.fn<typeof fetch>(async () => Response.json({ estado: 'enviada', propuesta_id: id(7) })); const d = { objeto: 'tarea' as const, objetoId: id(3), revision: 0, paraId: id(6), propuestaId: id(7) }; await proponerObjeto({ ...config, solicitar }, d); await proponerObjeto({ ...config, solicitar }, d); expect(solicitar.mock.calls[0][1]?.body).toBe(solicitar.mock.calls[1][1]?.body); expect(solicitar.mock.calls[0][1]).toMatchObject({ redirect: 'error', cache: 'no-store' }); });
});
const dobles = vi.hoisted(() => ({ cuenta: vi.fn(), almacen: vi.fn(), editar: vi.fn(), propias: vi.fn() }));
vi.mock('../../src/lib/familia/cuenta', () => ({ cuentaActual: dobles.cuenta }));
vi.mock('../../src/lib/familia/servidor', () => ({ almacenFamiliaActual: dobles.almacen }));
vi.mock('../../src/lib/entrada/servidor', () => ({ configuracion: () => config, reloj: { ahoraMs: () => Date.parse('2026-12-10T15:00:00Z') } }));
// Los adaptadores se prueban arriba con fetch inyectado; aquí se usa fetch falso, sin red.
import { editarFamiliaAccion } from '../../src/app/familia/gestion-acciones';
beforeEach(() => { vi.resetAllMocks(); dobles.cuenta.mockResolvedValue(id(2)); dobles.almacen.mockResolvedValue({}); });
describe('acción de edición', () => {
    it('sin sesión no lee familia ni llama al RPC', async () => { dobles.cuenta.mockResolvedValue(null); expect(await editarFamiliaAccion(id(1),id(2), entrada)).toEqual({ ok: false, motivo: 'SESION_INVALIDA' }); expect(dobles.almacen).not.toHaveBeenCalled(); });
    it('rechaza sobrepublicación antes de leer', async () => { expect(await editarFamiliaAccion(id(1),id(2), { ...entrada, cuentaId: id(9) })).toEqual({ ok: false, motivo: 'DATOS_INVALIDOS' }); expect(dobles.almacen).not.toHaveBeenCalled(); });
    it('cuenta de otra familia no llega al RPC', async () => { dobles.almacen.mockRejectedValue(new Error('FUERA_DE_FAMILIA')); const fetch = vi.fn(); vi.stubGlobal('fetch', fetch); expect(await editarFamiliaAccion(id(1),id(2), entrada)).toEqual({ ok: false, motivo: 'FUERA_DE_FAMILIA' }); expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals(); });
});

import {recuperarArchivoAccion,usarPlantillaPropiaAccion} from '../../src/app/familia/gestion-acciones';
it('una sesión cambiada no edita, recupera ni activa desde una pantalla de otra cuenta',async()=>{
 dobles.cuenta.mockResolvedValue(id(99));
 expect(await editarFamiliaAccion(id(1),id(2),entrada)).toEqual({ok:false,motivo:'SESION_INVALIDA'});
 expect(await recuperarArchivoAccion(id(1),id(2),{tipo:'tarea',id:id(3),revision:0})).toEqual({ok:false,motivo:'SESION_INVALIDA'});
 expect(await usarPlantillaPropiaAccion(id(2),{familiaId:id(1),plantillaId:id(7),personaId:id(8),responsabilidadId:id(9)})).toEqual({ok:false,motivo:'SESION_INVALIDA'});
 expect(dobles.almacen).not.toHaveBeenCalled();
});
it('plantilla propia no acepta título ni otros datos suministrados por el navegador',async()=>{expect(await usarPlantillaPropiaAccion(id(2),{familiaId:id(1),plantillaId:id(7),personaId:id(8),responsabilidadId:id(9),titulo:'no autorizado'})).toEqual({ok:false,motivo:'DATOS_INVALIDOS'});expect(dobles.almacen).not.toHaveBeenCalled();});
it('recuperar rechaza campos extra antes de leer y cuenta ajena sin RPC',async()=>{expect(await recuperarArchivoAccion(id(1),id(2),{tipo:'tarea',id:id(3),revision:0,familia_id:id(99)})).toEqual({ok:false,motivo:'DATOS_INVALIDOS'});expect(dobles.almacen).not.toHaveBeenCalled();dobles.almacen.mockRejectedValue(new Error('FUERA_DE_FAMILIA'));const fetch=vi.fn();vi.stubGlobal('fetch',fetch);expect(await recuperarArchivoAccion(id(1),id(2),{tipo:'tarea',id:id(3),revision:0})).toEqual({ok:false,motivo:'FUERA_DE_FAMILIA'});expect(fetch).not.toHaveBeenCalled();vi.unstubAllGlobals();});
it('no acredita una respuesta que dejó el dato o la revisión anterior',async()=>{for(const v of [{...tarea,revision:0},{...tarea,revision:1,titulo:'QA anterior'}])await expect(editarGestion({...config,solicitar:async()=>Response.json(v)},esquemaEdicionFamilia.parse(entrada))).rejects.toThrow('RESPUESTA_INVALIDA');});
