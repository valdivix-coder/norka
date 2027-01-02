'use client';
import {ContactoIntegrante,ContactoDeTarea} from './ContactoFamilia';
import { useEffect,useRef, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {HojaInferior} from '@/components/interfaz/HojaInferior';
import {Icono} from '@/components/Icono';
import {colorPersona} from '@/core/usecases/personas-reales';
import {diasParaCumple} from '@/core/usecases/gestion-familia';
import {ambitoEnHoy} from '@/lib/familia/hoy-presentacion';
import { Boton, AvatarPersona } from '@/components/interfaz/Elementos';
import { AnilloAvance } from '@/components/AnilloAvance';
import { EncabezadoReal } from './PantallaReal';
import { FichaPagoGestion } from './FichaPagoGestion';
import { editarFamiliaAccion, usarPlantillaPropiaAccion } from '@/app/familia/gestion-acciones';
import { cambiarTareaAccion } from '@/app/familia/tareas-acciones';
import { proponerObjetoAccion } from '@/app/familia/propuestas-acciones';
import { calcularAvance, periodoSemana } from '@/core/usecases/avance';
import { clasificarRecurrencia } from '@/core/usecases/recurrencia';
import { diasSemana, type Recurrencia } from '@/core/contracts/recurrencia';
import type { EdicionFamilia, PlantillaPropia } from '@/core/contracts/edicion-familia';
import type { ResponsabilidadGestion, TareaGestion } from '@/core/contracts/gestion-familia';
import type { GestionEnPantalla } from '@/lib/familia/gestion';
import { diaYMes } from '@/lib/familia/formato-entendi';
import { gestionFamilia as m, interfaz as mi, plantillas, propuestaEnPausa } from '@/mensajes/es-CL';
import s from '@/components/interfaz/interfaz.module.css';
import e from './GestionFamilia.module.css';
const minutos = [5, 15, 30, 60, 120];
type Valor = string | number | boolean | null | Recurrencia;
type Tipo = EdicionFamilia['tipo'];
type Guardar = (campo: string, valor: Valor) => Promise<boolean>;
function Campo({ nombre, valor, guardar, opciones, tipo = 'text' }: {
    nombre: string;
    valor: Valor;
    guardar: (valor: Valor) => Promise<boolean>;
    opciones?: {
        id: string;
        nombre: string;
    }[];
    tipo?: string;
}) {
    const [abierto, abrir] = useState(false);
    const [texto, cambiar] = useState(String(valor ?? ''));
    const [ocupado, ocupar] = useState(false);
    const boton = useRef<HTMLDivElement>(null);
    const aplicar = async (v: Valor) => { ocupar(true); if (await guardar(v)) {
        abrir(false);
        boton.current?.querySelector("button")?.focus();
    } ocupar(false); };
    return <div className={e.campo} ref={boton}><Boton aria-expanded={abierto} onClick={() => { cambiar(String(valor ?? '')); abrir(!abierto); }}>{nombre}: {opciones ? opciones.find(o => o.id === String(valor ?? ''))?.nombre ?? m.sinTitular : String(valor ?? (nombre===m.plazo?m.sinPlazo:nombre===m.minutos?m.sinEsfuerzo:m.sinDefinir))}</Boton>
 {abierto && <div className={s.opciones}>{opciones ? opciones.map(o => <Boton key={o.id} disabled={ocupado} onClick={() => void aplicar(o.id || null)}>{o.nombre}</Boton>) : <><label>{nombre}<input type={tipo} value={texto} maxLength={tipo === 'text' ? nombre===m.nombre?60:200 : undefined} onChange={v => cambiar(v.target.value)}/></label><Boton disabled={ocupado||(tipo==='text'&&!texto.trim())} onClick={() => void aplicar(tipo === 'number' ? texto?Number(texto):null : texto || null)}>{m.guardar}</Boton></>}<Boton texto onClick={() => { abrir(false); boton.current?.querySelector("button")?.focus(); }}>{m.cancelar}</Boton></div>}
 </div>;
}
function Esfuerzo({ valor, guardar }: {
    valor: number | null;
    guardar: (v: Valor) => Promise<boolean>;
}) { const [otro, abrir] = useState(false); return <fieldset className={s.grupo}><legend>{m.minutos}</legend><p className={s.suave}>{valor===null?m.sinEsfuerzo:m.min(valor)}</p><div className={s.opciones}><Boton aria-pressed={valor===null} onClick={()=>void guardar(null)}>{m.sinEsfuerzo}</Boton>{minutos.map(n => <Boton key={n} aria-pressed={valor === n} onClick={() => void guardar(n)}>{m.min(n)}</Boton>)}<Boton onClick={() => abrir(!otro)}>{m.otro}</Boton></div>{otro && <Campo nombre={m.minutos} valor={valor} tipo="number" guardar={guardar}/>}</fieldset>; }
function RecurrenciaCampo({ valor, guardar }: {
    valor: Recurrencia | null;
    guardar: (v: Valor) => Promise<boolean>;
}) {
    const [abierta, abrir] = useState(false);
    const [rec, cambiar] = useState<Recurrencia>(valor ?? { tipo: 'semanal', cada: 1, dias: [], dia_mes: null, mes: null, inicio: null });
    const tipo = (t: Recurrencia['tipo']) => cambiar({ ...rec, tipo: t });
    return <div className={e.campo}><Boton aria-expanded={abierta} onClick={() => { cambiar(valor ?? { tipo: 'semanal', cada: 1, dias: [], dia_mes: null, mes: null, inicio: null }); abrir(!abierta); }}>{m.recurrencia}: {valor ? m[valor.tipo] : m.sinRecurrencia}</Boton>{abierta && <fieldset className={s.grupo}><legend>{m.recurrencia}</legend><div className={s.opciones}><Boton onClick={() => void guardar(null).then(ok => ok && abrir(false))}>{m.sinRecurrencia}</Boton>{(['diaria', 'semanal', 'mensual', 'anual', 'cada_n'] as const).map(t => <Boton key={t} aria-pressed={rec.tipo === t} onClick={() => tipo(t)}>{m[t]}</Boton>)}</div>
 <label>{m.cada}<input type="number" min="1" max="366" value={rec.cada} onChange={v => cambiar({ ...rec, cada: Number(v.target.value) })}/></label>
 {rec.tipo === 'semanal' && <fieldset className={s.grupo}><legend>{m.dias}</legend><div className={s.opciones}>{diasSemana.map(d => <Boton key={d} aria-pressed={rec.dias.includes(d)} onClick={() => cambiar({ ...rec, dias: rec.dias.includes(d) ? rec.dias.filter(v => v !== d) : [...rec.dias, d] })}>{d}</Boton>)}</div></fieldset>}
 {(rec.tipo === 'mensual' || rec.tipo === 'anual') && <label>{m.diaMes}<input type="number" min="1" max="31" value={rec.dia_mes ?? ''} onChange={v => cambiar({ ...rec, dia_mes: v.target.value ? Number(v.target.value) : null })}/></label>}
 {rec.tipo === 'anual' && <label>{m.mes}<input type="number" min="1" max="12" value={rec.mes ?? ''} onChange={v => cambiar({ ...rec, mes: v.target.value ? Number(v.target.value) : null })}/></label>}
 {(rec.tipo === 'cada_n' || rec.tipo === 'anual') && <label>{m.inicio}<input type="date" value={rec.inicio ?? ''} onChange={v => cambiar({ ...rec, inicio: v.target.value || null })}/></label>}
 {clasificarRecurrencia(rec).estado !== 'completa' && <p>{m.incompleta}</p>}<p className={s.suave}>{m.notaRecurrencia}</p><Boton onClick={() => void guardar(rec).then(ok => ok && abrir(false))}>{m.guardar}</Boton><Boton texto onClick={() => abrir(false)}>{m.cancelar}</Boton></fieldset>}</div>;
}
function useGuardar(familiaId: string,datosActuales:GestionEnPantalla) {
    const cuentaId=datosActuales.cuentaId;
    const [vuelta,ponerVuelta]=useState<{tipo:Tipo;id:string;revision:number;datos:Record<string,Valor>;tarea?:TareaGestion}|null>(null);const relojVuelta=useRef<ReturnType<typeof setTimeout>|null>(null);
    useEffect(()=>()=>{if(relojVuelta.current)clearTimeout(relojVuelta.current);},[]);
    const router = useRouter();
    const [aviso, avisar] = useState('');
    const [ocupado, transicion] = useTransition();
    const bloqueado = useRef(false);const revisiones=useRef(new Map<string,number>());
    async function guardar(tipo: Tipo, id: string, revision: number, datos: Record<string, Valor>) { if (bloqueado.current)
        return false; bloqueado.current = true; avisar(m.guardando); try {
        const r = await editarFamiliaAccion(familiaId,cuentaId, { tipo, id, revision:revision===-1?-1:Math.max(revision,revisiones.current.get(id)??revision), datos });
        if (!r.ok) {
            avisar(r.motivo === 'CONFLICTO_REVISION'||r.motivo==='ID_EN_USO' ? m.conflicto : r.motivo === 'AMBITO_EN_USO' ? m.ambitoEnUso : r.motivo === 'REQUIERE_PROPUESTA' ? m.requierePropuesta:r.motivo==='PLAZO_OBLIGATORIO'?m.plazoNecesario:r.motivo==='DATOS_INVALIDOS'?m.datoInvalido : m.error);
            return false;
        }
        revisiones.current.set(id,r.valor.revision);avisar(m.guardado);ponerVuelta(null);if(relojVuelta.current)clearTimeout(relojVuelta.current);
        const anterior=tipo==='tarea'?datosActuales.tareas.find(t=>t.id===id):tipo==='responsabilidad'?datosActuales.responsabilidades.find(r=>r.id===id):tipo==='ambito'?datosActuales.ambitos.find(a=>a.id===id):datosActuales.plantillas.find(p=>p.id===id);
        if(anterior&&('estado' in datos||'archivada' in datos)){
          const inverso:Record<string,Valor>='estado' in datos&&'estado' in anterior?{estado:anterior.estado}:{archivada:'archivada' in anterior?!!anterior.archivada:false};
          ponerVuelta({tipo,id,revision:r.valor.revision,datos:inverso,tarea:tipo==='tarea'&&datos.estado==='descartada'?anterior as TareaGestion:undefined});
          if(relojVuelta.current)clearTimeout(relojVuelta.current);relojVuelta.current=setTimeout(()=>ponerVuelta(null),5000);
        }
        transicion(() => router.refresh());
        return true;
    }
    catch {
        avisar(m.error);
        return false;
    }
    finally {
        bloqueado.current = false;
    } }
    async function deshacer(){if(!vuelta||bloqueado.current)return;bloqueado.current=true;if(relojVuelta.current)clearTimeout(relojVuelta.current);avisar(m.guardando);try{
      const t=vuelta.tarea;const r=t?await cambiarTareaAccion(familiaId,cuentaId,{tareaId:t.id,revision:vuelta.revision,cambio:{accion:'restaurar',estado:t.estado==='pospuesta'?'pospuesta':'pendiente',fecha:t.plazo_fecha,hora:t.plazo_hora}}):await editarFamiliaAccion(familiaId,cuentaId,{tipo:vuelta.tipo,id:vuelta.id,revision:vuelta.revision,datos:vuelta.datos});
      if(r.ok){revisiones.current.set(vuelta.id,'valor' in r?r.valor.revision:r.tarea.revision);ponerVuelta(null);avisar(m.deshEcho);transicion(()=>router.refresh());}else avisar(m.conflicto);
    }catch{avisar(m.error);}finally{bloqueado.current=false;}}
    return { guardar, aviso, avisar, ocupado, router,cancelarDeshacer:()=>{ponerVuelta(null);if(relojVuelta.current)clearTimeout(relojVuelta.current);},deshacer:()=>void deshacer(),puedeDeshacer:!!vuelta };
}
type Edicion = {
    tipo: 'tarea' | 'responsabilidad' | 'plantilla';
    item: ResponsabilidadGestion | TareaGestion | PlantillaPropia;
    datos: GestionEnPantalla;
    familiaId: string;
    guardar: (tipo: Tipo, id: string, revision: number, d: Record<string, Valor>) => Promise<boolean>;
    avisar: (s: string) => void;
    aviso:string;deshacer?:()=>void;puedeDeshacer?:boolean;cancelarDeshacer?:()=>void;
};
function ObjetoEditable({ tipo, item, datos, familiaId, guardar, avisar,aviso,deshacer,puedeDeshacer,cancelarDeshacer }: Edicion) {
    const cambiar: Guardar = (campo, valor) => guardar(tipo, item.id, item.revision, { [campo]: valor });
    const [ver, abrir] = useState(false);
    const [para, elegir] = useState(false);
    const [destinatarioContacto,ponerDestinatarioContacto]=useState<string|null>(null);
    const intento = useRef<{
        para: string;
        id: string;
    } | null>(null);
    const [enviando, enviar] = useState(false);
    const [propuestaEnEspera,esperarPropuesta]=useState(false);const timerPropuesta=useRef<ReturnType<typeof setTimeout>|null>(null);const envioPendiente=useRef<(()=>void)|null>(null);
    useEffect(()=>()=>{if(timerPropuesta.current){clearTimeout(timerPropuesta.current);envioPendiente.current?.();}},[]);
    const copia = useRef<{
        revision: number;
        id: string;
    } | null>(null);
    const r = tipo === 'responsabilidad' ? item as ResponsabilidadGestion : null;
    const t = tipo === 'tarea' ? item as TareaGestion : null;const padre=t?.responsabilidad_id?datos.responsabilidades.find(r=>r.id===t.responsabilidad_id):null;
    const titular = r ? r.titular_id : t?.ejecutor_id;
    async function proponer(paraId: string) { if (enviando)
        return; enviar(true);avisar(m.guardando); if (!intento.current || intento.current.para !== paraId)
        intento.current = { para: paraId, id: crypto.randomUUID() }; try {
        const resultado = await proponerObjetoAccion(familiaId, datos.cuentaId, { objeto: tipo, objetoId: item.id, revision: item.revision, paraId, propuestaId: intento.current.id });
        avisar(resultado.ok ? m.propuesta : 'desde' in resultado && resultado.desde ? propuestaEnPausa(item.titulo, diaYMes(resultado.desde), tipo === 'tarea') : m.error);
        if (resultado.ok) {
            ponerDestinatarioContacto(paraId);
            elegir(false);
            intento.current = null;
        }
    }
    catch {
        avisar(m.error);
    }
    finally {
        enviar(false);
    } }
    function prepararPropuesta(paraId:string){if(propuestaEnEspera||enviando)return;cancelarDeshacer?.();esperarPropuesta(true);avisar(m.propuestaPreparada);elegir(false);const enviar=()=>{timerPropuesta.current=null;envioPendiente.current=null;esperarPropuesta(false);void proponer(paraId);};envioPendiente.current=enviar;timerPropuesta.current=setTimeout(enviar,5000);}
    function cancelarPropuesta(){if(timerPropuesta.current)clearTimeout(timerPropuesta.current);timerPropuesta.current=null;envioPendiente.current=null;esperarPropuesta(false);avisar(m.deshEcho);}
    const cerrada = t ? ['hecha', 'descartada'].includes(t.estado) : r?.estado === 'archivada';
    return <article className={e.objeto} data-objeto={item.id} data-tipo={tipo}><h3><Boton aria-label={m.nombreAccion(m.tipos[tipo],item.titulo)} aria-expanded={ver} onClick={() => abrir(!ver)}>{item.titulo}</Boton></h3><p className={s.suave}>{m.tipos[tipo]} · {r ? m.estados[r.estado] : t ? m.estados[t.estado] : ''}{tipo !== 'plantilla' && ` · ${datos.integrantes.find(i => i.id === titular)?.nombre ?? m.sinTitular}`}</p>
 {ver && <HojaInferior titulo={item.titulo} cerrar={()=>{if(timerPropuesta.current){clearTimeout(timerPropuesta.current);envioPendiente.current?.();}abrir(false);}}><div className={s.pila}>
 <Campo nombre={m.tituloCampo} valor={item.titulo} guardar={v => cambiar('titulo', v)}/>
 {'persona_a_cargo_id' in item && <Campo nombre={m.persona} valor={item.persona_a_cargo_id} guardar={v => cambiar('persona_a_cargo_id', v)} opciones={datos.personas.map(p => ({ id: p.id, nombre: p.nombre }))}/>}
 <Campo nombre={m.ambito} valor={item.ambito_id} guardar={v => cambiar('ambito_id', v)} opciones={datos.ambitos.filter(a => !a.archivada).map(a => ({ id: a.id, nombre: a.nombre }))}/>
 <Esfuerzo valor={item.minutos_estimados} guardar={v => cambiar('minutos_estimados', v)}/>
 {'seguimiento_meses' in item && <Campo nombre={m.seguimiento} tipo="number" valor={item.seguimiento_meses} guardar={v => guardar(tipo, item.id, item.revision, { seguimiento_meses: v === null ? null : Number(v), recurrencia: null })}/>}
 {'recurrencia' in item && <RecurrenciaCampo valor={item.recurrencia} guardar={v => guardar(tipo, item.id, item.revision, { recurrencia: v, seguimiento_meses: null })}/>}
 {padre&&<RecurrenciaCampo valor={padre.recurrencia} guardar={v=>guardar('responsabilidad',padre.id,padre.revision,{recurrencia:v,seguimiento_meses:null})}/>}
 {t && <><Campo nombre={m.plazo} tipo="date" valor={t.plazo_fecha} guardar={v => guardar(tipo, item.id, item.revision, { plazo_fecha: v, ...(!v ? { plazo_hora: null } : {}) })}/><Campo nombre={m.hora} tipo="time" valor={t.plazo_hora?.slice(0, 5) ?? null} guardar={v => cambiar('plazo_hora', v)}/></>}
 {r && <><Campo nombre={m.telefono} tipo="tel" valor={r.telefono} guardar={v => cambiar('telefono', v)}/><Campo nombre={m.enlace} tipo="url" valor={r.enlace} guardar={v => cambiar('enlace', v)}/>{r.estado !== 'archivada' && <FichaPagoGestion familiaId={familiaId} cuentaId={datos.cuentaId} responsabilidad={{ id: r.id, revision: r.revision }} pagos={datos.pagos} avisar={avisar}/>}</>}
 {r&&titular&&titular!==datos.yo&&<ContactoIntegrante id={titular} contexto={{tipo:'tarea',titulo:item.titulo,plazo:t?.plazo_fecha??null}}/>}
 {t&&<ContactoDeTarea tareaId={t.id} titulo={t.titulo} plazo={t.plazo_fecha}/>}
 {destinatarioContacto&&<ContactoIntegrante id={destinatarioContacto} contexto={{tipo:'propuesta',titulo:item.titulo}}/>}
 {tipo !== 'plantilla' && !cerrada && <div className={s.opciones}>
 <Boton onClick={() => void cambiar(r ? 'titular_id' : 'ejecutor_id', datos.yo)}>{m.yo}</Boton>
 {(!titular || titular === datos.yo) && <Boton onClick={() => void cambiar(r ? 'titular_id' : 'ejecutor_id', null)}>{m.sinTitular}</Boton>}
 {datos.integrantes.length > 1 && <Boton aria-expanded={para} onClick={() => elegir(!para)}>{m.proponer}</Boton>}
 {para && datos.integrantes.filter(i => i.id !== datos.yo).map(i => <Boton key={i.id} disabled={enviando} onClick={() => prepararPropuesta(i.id)}>{i.nombre}</Boton>)}
 </div>}
 {r && <div className={s.opciones}><Boton onClick={() => void cambiar('estado', r.estado === 'activa' ? 'pausada' : 'activa')}>{r.estado === 'activa' ? m.pausar : m.reanudar}</Boton><Boton onClick={() => void cambiar('estado', r.estado === 'archivada' ? 'activa' : 'archivada')}>{r.estado === 'archivada' ? m.restaurar : m.archivar}</Boton><Boton onClick={() => { if (copia.current?.revision !== r.revision)
            copia.current = { revision: r.revision, id: crypto.randomUUID() }; void guardar('plantilla', copia.current.id, -1, { titulo: r.titulo, ambito_id: r.ambito_id, recurrencia: r.recurrencia, minutos_estimados: r.minutos_estimados, seguimiento_meses: r.seguimiento_meses }); }}>{m.guardarPlantilla}</Boton></div>}
 {t?.estado === 'descartada' && <Boton onClick={() => void cambiarTareaAccion(familiaId, datos.cuentaId, { tareaId: t.id, revision: t.revision, cambio: { accion: 'restaurar', estado: 'pendiente', fecha: t.plazo_fecha, hora: t.plazo_hora } }).then(r => { avisar(r.ok ? m.guardado : m.error); if (r.ok)
            window.location.reload(); })}>{m.restaurar}</Boton>}
 {t && !cerrada && <Boton onClick={() => void cambiar('estado', 'descartada')}>{m.descartar}</Boton>}
 {tipo === 'plantilla' && <Boton onClick={() => void cambiar('archivada', !(item as PlantillaPropia).archivada)}>{(item as PlantillaPropia).archivada ? m.restaurar : m.archivar}</Boton>}
 <p role="status" aria-live="polite">{propuestaEnEspera?m.propuestaPreparada:aviso}{propuestaEnEspera&&<Boton onClick={cancelarPropuesta}>{m.deshacer}</Boton>}{!propuestaEnEspera&&puedeDeshacer&&<Boton onClick={deshacer}>{m.deshacer}</Boton>}</p></div></HojaInferior>}</article>;
}
function Agregar({ tipo, personaId, ambitoId, guardar, yo, exigePlazo = false }: {
    exigePlazo?: boolean;
    tipo: Tipo;
    personaId?: string;
    ambitoId?: string;
    guardar: ReturnType<typeof useGuardar>['guardar'];
    yo: string;
}) {
    const [abierto, abrir] = useState(false);
    const [titulo, cambiar] = useState('');
    const [plazo, cambiarPlazo] = useState('');const [minutosNuevos,ponerMinutos]=useState<number|null>(null);
    const intento = useRef<string | null>(null);
    const agregar = async () => { intento.current ??= crypto.randomUUID(); const datos: Record<string, Valor> = tipo === 'ambito' ? { nombre: titulo, color: 'ambito-hogar', icono: 'puerta', orden: 99 } : { titulo, ambito_id: ambitoId ?? null, minutos_estimados: minutosNuevos, ...(tipo !== 'plantilla' ? { persona_a_cargo_id: personaId ?? null } : {}), ...(tipo === 'responsabilidad' ? { titular_id: yo } : tipo === 'tarea' ? { ejecutor_id: yo, plazo_fecha: plazo || null } : {}) }; if (await guardar(tipo, intento.current, -1, datos)) {
        abrir(false);
        cambiar('');
        intento.current = null;
    } };
    const texto = tipo === 'tarea' ? m.agregarTarea : tipo === 'responsabilidad' ? m.agregarResponsabilidad : tipo === 'plantilla' ? m.agregarPlantilla : m.agregarAmbito;
    return <div className={e.campo}><Boton aria-expanded={abierto} onClick={() => abrir(!abierto)}>{texto}</Boton>{abierto && <div className={s.opciones}><label>{tipo === 'ambito' ? m.nombre : m.tituloCampo}<input maxLength={tipo === 'ambito' ? 60 : 200} value={titulo} onChange={v => cambiar(v.target.value)}/></label>{tipo!=='ambito'&&<Esfuerzo valor={minutosNuevos} guardar={async(v)=>{ponerMinutos(typeof v==='number'?v:null);return true;}}/>}{(tipo==='responsabilidad'||tipo==='tarea')&&<p className={s.suave}>{tipo==='responsabilidad'?m.titular:m.ejecutor}: {m.yo}</p>}{tipo === 'tarea' && <label>{m.plazo}<input type="date" required={exigePlazo} value={plazo} onChange={v => cambiarPlazo(v.target.value)}/></label>}<Boton disabled={!titulo.trim() || (tipo === 'tarea' && exigePlazo && !plazo)} onClick={() => void agregar()}>{m.guardar}</Boton><Boton texto onClick={() => abrir(false)}>{m.cancelar}</Boton></div>}</div>;
}
export function FichaPersonaFamilia({ familiaId, personaId, datos, casa }: {
    /** 5.9: dónde duerme. Ausente con una sola casa. */
    casa?: ReactNode;
    familiaId: string;
    personaId: string;
    datos: GestionEnPantalla;
}) {
    const { guardar, aviso, avisar, router,deshacer,puedeDeshacer,cancelarDeshacer } = useGuardar(familiaId,datos);
    const persona = datos.personas.find(p => p.id === personaId)!;
    const [ambito, abrir] = useState<string | null>(null);
    const [plantillaElegida, elegirPlantilla] = useState<string | null>(null);
    useEffect(()=>{if(aviso&&document.activeElement===document.body)document.querySelector<HTMLElement>('[data-ficha-persona] h1')?.focus();},[datos,aviso]);
    const tareas = datos.tareas.filter(t => t.persona_a_cargo_id === personaId);
    const responsabilidades = datos.responsabilidades.filter(r => r.persona_a_cargo_id === personaId);
    const avance = (lista: TareaGestion[]) => calcularAvance(lista, periodoSemana(datos.hoy), datos.hoy).familia;
    const cifras = avance(tareas);
    const crear = (tipo: Edicion['tipo'], item: Edicion['item']): ReactNode => <ObjetoEditable key={item.id} tipo={tipo} item={item} datos={datos} familiaId={familiaId} guardar={guardar} avisar={avisar} aviso={aviso} deshacer={deshacer} puedeDeshacer={puedeDeshacer} cancelarDeshacer={cancelarDeshacer}/>;
    const intentos = useRef(new Map<string, string>());
    const enUso = useRef(new Set<string>());
    const [usando, ponerUsando] = useState<string | null>(null);
    const sugerido = datos.integrantes.find(i => i.id === datos.sugerido);
    const marca = (plantillaId: string, integranteId: string) => sugerido?.id === integranteId ? { className: s.opcionSugerida, 'aria-describedby': `sugerido-${plantillaId}` } : {};
    async function usar(p: PlantillaPropia, modo?: 'yo' | 'otro' | 'sin_titular', paraId?: string) { if (enUso.current.has(p.id))
        return; enUso.current.add(p.id); ponerUsando(p.id); avisar(m.guardando); const id = intentos.current.get(p.id) ?? crypto.randomUUID(); intentos.current.set(p.id, id); try {
        const r = await usarPlantillaPropiaAccion(datos.cuentaId,{ familiaId, plantillaId: p.id, personaId, responsabilidadId: id, modo, paraId });
        avisar(r.ok ? r.valor.estado === 'duplicada' ? m.yaActiva : r.valor.propuesta ? m.propuesta : m.guardado : m.error);
        if (r.ok) {
            elegirPlantilla(null);
            intentos.current.delete(p.id);
            router.refresh();
        }
    }
    catch {
        avisar(m.error);
    }
    finally {
        enUso.current.delete(p.id);
        ponerUsando(null);
    } }
    return <section data-ficha-persona className={`${s.pila} ${e.pantalla}`}><EncabezadoReal pantalla="persona" titulo={persona.nombre} contexto={mi.tipos[persona.tipo]}/><AvatarPersona nombre={persona.nombre} tipo={persona.tipo} color={colorPersona(persona.color,persona.tipo)}/>{casa}<AnilloAvance tamano="grande" nombre={persona.nombre} alDia={cifras.alDia} proximas={cifras.proximas} vencidas={cifras.vencidas} destino="#ambitos-persona"/>

 <div id="ambitos-persona" className={s.pila}>{datos.ambitos.filter(a => !a.archivada&&(a.id===ambito||responsabilidades.some(r=>r.ambito_id===a.id&&r.estado!=='archivada')||tareas.some(t=>t.ambito_id===a.id&&t.estado!=='descartada'))).sort((a, b) => a.orden - b.orden).map(a => {
            const lista = responsabilidades.filter(r => r.ambito_id === a.id&&r.estado!=='archivada');
            const ts = tareas.filter(t => t.ambito_id === a.id);
            const c = avance(ts);
            const proximo = ts.filter(t => ['pendiente', 'pospuesta'].includes(t.estado) && t.plazo_fecha).sort((a, b) => a.plazo_fecha!.localeCompare(b.plazo_fecha!))[0];
            return <section key={a.id} className={e.ambito}>
 <h2><span className={s.ambitoIcono} style={{color:ambitoEnHoy(a).color}}><Icono tipo={ambitoEnHoy(a).icono??'persona'}/></span><Boton aria-expanded={ambito === a.id} onClick={() => abrir(ambito === a.id ? null : a.id)}>{a.nombre}</Boton></h2><AnilloAvance tamano="pequeno" nombre={a.nombre} alDia={c.alDia} proximas={c.proximas} vencidas={c.vencidas} destino={`#ambito-${a.id}`}/><p className={s.suave}>{m.siguientes}: {proximo?.plazo_fecha ?? m.sinPlazo} · {[...new Set(lista.filter(r => r.estado !== 'archivada').map(r => datos.integrantes.find(i => i.id === r.titular_id)?.nombre ?? m.sinTitular))].join(', ')}</p>
 <div id={`ambito-${a.id}`}>{ambito === a.id && <div className={s.pila}>{lista.map(r => crear('responsabilidad', r))}{ts.filter(t => t.estado !== 'descartada').map(t => crear('tarea', t))}{lista.length + ts.length === 0 && <p>{m.sinResponsabilidades}</p>}{!a.archivada && <><Agregar tipo="responsabilidad" personaId={personaId} ambitoId={a.id} guardar={guardar} yo={datos.yo}/><Agregar tipo="tarea" exigePlazo={a.exige_plazo} personaId={personaId} ambitoId={a.id} guardar={guardar} yo={datos.yo}/><Agregar tipo="plantilla" ambitoId={a.id} guardar={guardar} yo={datos.yo}/></>}
 {datos.plantillas.filter(p => p.ambito_id === a.id&&!p.archivada).map(p => <div key={p.id}>{crear('plantilla', p)}{!p.archivada && <><Boton disabled={usando === p.id} onClick={() => { if (datos.integrantes.length === 1)
                    void usar(p);
                else
                    elegirPlantilla(plantillaElegida === p.id ? null : p.id); }}>{m.nombreAccion(m.usar, p.titulo)}</Boton>{plantillaElegida === p.id && <div className={s.opciones}>{sugerido && <p id={`sugerido-${p.id}`} className={`${s.suave} ${e.sugerido}`}>{plantillas.sugerido(sugerido.id === datos.yo ? null : sugerido.nombre)}</p>}<Boton {...marca(p.id, datos.yo)} onClick={() => void usar(p, 'yo')}>{m.yo}</Boton>{datos.integrantes.filter(i => i.id !== datos.yo).map(i => <Boton key={i.id} {...marca(p.id, i.id)} onClick={() => void usar(p, 'otro', i.id)}>{i.nombre}</Boton>)}<Boton onClick={() => void usar(p, 'sin_titular')}>{m.sinTitular}</Boton></div>}</>}</div>)}
 </div>}</div></section>;
        })}</div>
 <details className={e.ambito}><summary>{m.agregarEnAmbito}</summary><div className={s.opciones}>{datos.ambitos.filter(a=>!a.archivada).map(a=><Boton key={a.id} onClick={()=>abrir(a.id)}>{a.nombre}</Boton>)}</div></details>
 {persona.cumple_dia&&persona.cumple_mes&&<section><h2>{m.fechasClave}</h2><p>{m.cumple}: {persona.cumple_dia} {mi.meses[persona.cumple_mes-1]} · {m.diasParaCumple(diasParaCumple(persona.cumple_dia,persona.cumple_mes,datos.hoy))}</p></section>}
 <div role="status" aria-live="polite" className={e.aviso}>{aviso}{puedeDeshacer&&<Boton onClick={deshacer}>{m.deshacer}</Boton>}{aviso === m.conflicto && <Boton onClick={() => router.refresh()}>{m.recargar}</Boton>}</div></section>;
}
export function AmbitosFamilia({ familiaId, datos }: {
    familiaId: string;
    datos: GestionEnPantalla;
}) {
    const { guardar, aviso,deshacer,puedeDeshacer } = useGuardar(familiaId,datos);
    return <section data-ambitos-familia className={s.pila}><h2>{m.ambitos}</h2>{datos.ambitos.filter(a=>!a.archivada).slice().sort((a, b) => a.orden - b.orden).map(a => <details key={a.id} className={e.ambito}><summary>{a.nombre}{a.archivada ? ` · ${m.archivada}` : ''}</summary><Campo nombre={m.nombre} valor={a.nombre} guardar={v => guardar('ambito', a.id, a.revision, { nombre: v })}/><Campo nombre={m.orden} valor={a.orden} tipo="number" guardar={v => guardar('ambito', a.id, a.revision, { orden: v })}/><Campo nombre={m.color} valor={a.color} opciones={m.colores} guardar={v => guardar('ambito', a.id, a.revision, { color: v })}/><Campo nombre={m.icono} valor={a.icono} opciones={m.iconos} guardar={v => guardar('ambito', a.id, a.revision, { icono: v })}/><Boton onClick={() => void guardar('ambito', a.id, a.revision, { archivada: !a.archivada })}>{a.archivada ? m.restaurar : m.archivar}</Boton></details>)}<Agregar tipo="ambito" guardar={guardar} yo={datos.yo}/><p role="status">{aviso}{puedeDeshacer&&<Boton onClick={deshacer}>{m.deshacer}</Boton>}</p></section>;
}

export function ObjetosSinContexto({familiaId,datos}:{familiaId:string;datos:GestionEnPantalla}){
 const {guardar,aviso,avisar,deshacer,puedeDeshacer,cancelarDeshacer}=useGuardar(familiaId,datos);const tareas=datos.tareas.filter(t=>t.estado!=='descartada'&&(!t.persona_a_cargo_id||!t.ambito_id));
 if(!tareas.length)return null;
 return <section className={s.pila}><h2>{m.tareasSinContexto}</h2>{tareas.map(t=><ObjetoEditable key={t.id} tipo="tarea" item={t} datos={datos} familiaId={familiaId} guardar={guardar} avisar={avisar} aviso={aviso} deshacer={deshacer} puedeDeshacer={puedeDeshacer} cancelarDeshacer={cancelarDeshacer}/>)}<p role="status">{aviso}</p></section>;
}
