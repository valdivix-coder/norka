'use client';
import {ContactoIntegrante,ContactoTelefono} from './ContactoFamilia';
import {useRouter} from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Boton } from '@/components/interfaz/Elementos';
import { Icono } from '@/components/Icono';
import Link from '@/components/interfaz/Enlace';
import { cambiarTareaAccion } from '@/app/familia/tareas-acciones';
import { proponerObjetoAccion } from '@/app/familia/propuestas-acciones';
import { ordenarResolver, concluirGestoResolver, enlaceSeguro } from '@/core/usecases/resolver';
import { sumarDias } from '@/core/usecases/recurrencia';
import type { CambioTarea, TareaHoy } from '@/core/usecases/cambiar-tarea';
import type { DatosResolver } from '@/lib/familia/resolver';
import { diaYMes } from '@/lib/familia/formato-entendi';
import { movimientoReducido } from '@/lib/movimiento';
import { sonar } from '@/data/sonidos';
import { vibrar } from '@/data/haptica';
import { resolver as m, pagos as mp, propuestaEnPausa } from '@/mensajes/es-CL';
import { HojaPago } from './PagoTarea';
import s from '@/components/interfaz/interfaz.module.css';
import e from './ResolverFamilia.module.css';
type Operacion = {
    tarea: TareaHoy;
    cambio: CambioTarea;
} | {
    tarea: TareaHoy;
    para: string;
    id: string;
};
type Pendiente = {
    op: Operacion;
    reloj?: ReturnType<typeof setTimeout>;
    enviando: boolean;
};
export function ResolverFamilia({ familiaId, datos, calma }: {
    familiaId: string;
    datos: DatosResolver;
    calma: ReactNode;
}) {
    const router=useRouter();
    const [cola] = useState(() => ordenarResolver(datos.tareas, datos.yo));
    const [resueltas, resolver] = useState<string[]>([]);
    const [acciones, registrar] = useState<Record<string, 'hecha' | 'pospuesta' | 'propuesta'>>({});
    const [opciones, abrir] = useState<'fecha' | 'para' | null>(null);
    const [fecha, cambiarFecha] = useState(sumarDias(datos.hoy, 1));
    const [aviso, avisar] = useState('');
    const [contactoPropuesta,ponerContactoPropuesta]=useState<{id:string;titulo:string}|null>(null);
    const [fallo, fallar] = useState(false);
    const [ocupada, ocupar] = useState(false);
    const [undo, permitirUndo] = useState(false);
    // 3.8: hoja de pago abierta para la tarea actual.
    const [pagando, ponerPagando] = useState(false);
    const pendiente = useRef<Pendiente | null>(null);
    const tarjeta = useRef<HTMLElement>(null);
    const titulo = useRef<HTMLHeadingElement>(null);
    const gesto = useRef<{
        id: number;
        x: number;
        y: number;
        t: number;
        dx: number;
        dy: number;
        bloqueo: 'x' | 'y' | null;
    } | null>(null);
    const actual = cola.find(t => !resueltas.includes(t.id));
    async function enviar(p: Pendiente) {
        if (p.enviando || pendiente.current !== p)
            return;
        clearTimeout(p.reloj);
        p.enviando = true;
        permitirUndo(false);
        ocupar(true);
        avisar(m.pendiente);
        try {
            const op = p.op;
            const r = 'cambio' in op ? await cambiarTareaAccion(familiaId, datos.cuentaId, { tareaId: op.tarea.id, revision: op.tarea.revision, cambio: op.cambio }) : await proponerObjetoAccion(familiaId, datos.cuentaId, { objeto: 'tarea', objetoId: op.tarea.id, revision: op.tarea.revision, paraId: op.para, propuestaId: op.id });
            if (!r.ok && 'desde' in r && r.desde) {
                // 4.8: no es una falla. La tarea vuelve a la cola para resolverla de otra forma.
                pendiente.current = null;
                resolver(v => v.filter(id => id !== op.tarea.id));
                registrar(v => { const n = { ...v }; delete n[op.tarea.id]; return n; });
                fallar(false);
                avisar(propuestaEnPausa(op.tarea.titulo, diaYMes(r.desde), true));
                return;
            }
            if (!r.ok) {
                fallar(true);
                avisar(r.motivo === 'conflicto' || r.motivo === 'CONFLICTO_REVISION' ? m.conflicto : m.error);
                p.enviando = false;
                return;
            }
            pendiente.current = null;
            if('para' in op)ponerContactoPropuesta({id:op.para,titulo:op.tarea.titulo});
            fallar(false);
            avisar('cambio' in op ? op.cambio.accion === 'hecha' ? m.avisoHecha : m.avisoPospuesta : m.propuesta);
        }
        catch {
            fallar(true);
            avisar(m.error);
            p.enviando = false;
        }
        finally {
            ocupar(false);
        }
    }
    function actuar(op: Operacion) {
        if (ocupada || fallo)
            return;
        if (pendiente.current) {
            const previa = pendiente.current;
            void enviar(previa).then(() => { if (!pendiente.current)
                actuar(op); });
            return;
        }
        const p: Pendiente = { op, enviando: false };
        pendiente.current = p;
        fallar(false);
        permitirUndo(true);
        abrir(null);
        resolver(v => [...v, op.tarea.id]);
        registrar(v => ({ ...v, [op.tarea.id]: 'cambio' in op ? op.cambio.accion === 'hecha' ? 'hecha' : 'pospuesta' : 'propuesta' }));
        avisar('cambio' in op ? op.cambio.accion === 'hecha' ? m.avisoHecha : m.avisoPospuesta : m.avisoPropuesta);
        if ('cambio' in op && op.cambio.accion === 'hecha') {
            sonar('hecho');
            vibrar();
        }
        p.reloj = setTimeout(() => void enviar(p), 5000);
    }
    function deshacer() { const p = pendiente.current; if (!p || p.enviando)
        return; clearTimeout(p.reloj); pendiente.current = null; resolver(v => v.filter(id => id !== p.op.tarea.id)); registrar(v => { const n = { ...v }; delete n[p.op.tarea.id]; return n; }); permitirUndo(false); fallar(false); avisar(''); }
    // No se pierden las operaciones si se navega dentro de la aplicación. La pantalla informa el envío pendiente.
    const enviarActual = useRef(enviar);
    useLayoutEffect(() => { enviarActual.current = enviar; });
    useEffect(() => { const salir = () => { const p = pendiente.current; if (p)
        void enviarActual.current(p); }; window.addEventListener('pagehide', salir); return () => { window.removeEventListener('pagehide', salir); const p = pendiente.current; if (p) {
        clearTimeout(p.reloj);
        void enviarActual.current(p);
    } }; }, []);
    useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, [actual?.id]);
    function pagar() {
        if (!actual || ocupada || fallo)
            return;
        abrir(null);
        // Lo que esperaba «Deshacer» se envía antes de pagar.
        const previa = pendiente.current;
        if (previa)
            void enviar(previa).then(() => { if (!pendiente.current)
                ponerPagando(true); });
        else
            ponerPagando(true);
    }
    function pagado(id: string, titulo: string) {
        ponerPagando(false);
        resolver(v => [...v, id]);
        registrar(v => ({ ...v, [id]: 'hecha' }));
        fallar(false);
        permitirUndo(false);
        avisar(mp.pagado(titulo));
    }
    function mostrar(tipo: 'hecha' | 'posponer' | 'proponer') { if (!actual || ocupada || fallo)
        return; if (tipo === 'hecha' && ficha) { pagar(); return; } if (tipo === 'hecha')
        actuar({ tarea: actual, cambio: { accion: 'hecha' } });
    else
        abrir(tipo === 'posponer' ? 'fecha' : 'para'); }
    function limpiar() { gesto.current = null; if (tarjeta.current) {
        tarjeta.current.style.transform = '';
        tarjeta.current.style.setProperty('--progreso-gesto', '0');
    } }
    function inicio(ev: PointerEvent<HTMLElement>) {
        if (!ev.isPrimary || gesto.current || pendiente.current?.enviando || fallo || ev.clientX < 24 || ev.clientX > window.innerWidth - 24 || ((ev.target as HTMLElement).closest('button,a,input'))) {
            limpiar();
            return;
        }
        gesto.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: ev.timeStamp, dx: 0, dy: 0, bloqueo: null };
        ev.currentTarget.setPointerCapture(ev.pointerId);
    }
    function mover(ev: PointerEvent<HTMLElement>) {
        const g = gesto.current;
        if (!g || g.id !== ev.pointerId)
            return;
        g.dx = ev.clientX - g.x;
        g.dy = ev.clientY - g.y;
        if (!g.bloqueo && Math.hypot(g.dx, g.dy) >= 10) {
            if (Math.abs(g.dx) >= Math.abs(g.dy) * 1.73)
                g.bloqueo = 'x';
            else if (g.dy < 0 && -g.dy >= Math.abs(g.dx) * 1.73)
                g.bloqueo = 'y';
            else {
                limpiar();
                return;
            }
        }
        if (!g.bloqueo)
            return;
        const n = ev.currentTarget;
        const dx = g.bloqueo === 'x' ? g.dx : 0, dy = g.bloqueo === 'y' ? Math.min(g.dy, 0) : 0;
        const progreso = Math.min(1, g.bloqueo === 'x' ? Math.abs(dx) / (n.clientWidth * .4) : -dy / 120);
        n.style.setProperty('--progreso-gesto', String(progreso));
        n.style.setProperty('--sobre-gesto',g.bloqueo==='y'?'var(--sobre-marca)':'var(--sobre-acento)');
        n.style.setProperty('--color-gesto', g.bloqueo === 'y' ? 'var(--marca)' : dx > 0 ? 'var(--acento)' : 'var(--proximas)');
        n.dataset.gesto = g.bloqueo === 'y' ? 'proponer' : dx > 0 ? 'hecha' : 'posponer';
        if (!movimientoReducido())
            n.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-6, Math.min(6, dx / 10))}deg)`;
    }
    function fin(ev: PointerEvent<HTMLElement>) { const g = gesto.current; if (!g || g.id !== ev.pointerId)
        return; const tipo = concluirGestoResolver(g.bloqueo,g.dx,g.dy,ev.currentTarget.clientWidth,ev.timeStamp-g.t); limpiar(); if (tipo)
        mostrar(tipo); }
    const responsabilidad = datos.responsabilidades.find(r => r.id === (actual && datos.tareas.find(t => t.id === actual.id)?.responsabilidad_id));
    const fichaId = responsabilidad ? datos.pagos?.fichaDeResponsabilidad[responsabilidad.id] : undefined;
    const ficha = fichaId ? datos.pagos?.fichas.find(f => f.id === fichaId) : undefined;
    const enlace = enlaceSeguro(responsabilidad?.enlace);
    const telefono = responsabilidad?.telefono?.replace(/[^+\d]/g, '');
    const ambito = datos.ambitos.find(a => a.id === actual?.ambito_id);
    return <section className={e.pantalla} data-resolver>
  <div className={e.cabecera}><Link href={`/familia/${familiaId}/hoy`} onClick={ev=>{const p=pendiente.current;if(!p)return;ev.preventDefault();void enviar(p).then(()=>{if(!pendiente.current)router.push(`/familia/${familiaId}/hoy`);});}} className={s.boton} aria-label={m.volver}><Icono tipo="volver"/></Link><h1>{m.titulo}</h1><span>{m.progreso(Math.min(resueltas.length + 1, cola.length), cola.length)}</span></div>
  <progress className={e.progreso} max={Math.max(1, cola.length)} value={resueltas.length} aria-label={m.titulo}/>
  {actual ? <>
   <div className={e.pila}>
    {cola.some(t => t.id !== actual.id && !resueltas.includes(t.id)) && <div className={e.siguiente} aria-hidden="true"/>}
    <article className={e.tarjeta} ref={tarjeta} onPointerDown={ev => inicio(ev)} onPointerMove={ev => mover(ev)} onPointerUp={ev => fin(ev)} onPointerCancel={() => limpiar()} style={{ '--color-gesto': 'var(--acento)','--ambito-resolver':ambito?.color??'var(--marca)' } as CSSProperties}>
     <div className={e.contenido}><span className={e.ambito}>{ambito?.nombre}</span><div className={e.circulo}><Icono tipo={ambito?.icono??"hoy"}/></div><h2 ref={titulo} tabIndex={-1}>{actual.titulo}</h2><p>{[actual.plazo_fecha ? diaYMes(actual.plazo_fecha) : m.sinPlazo, actual.plazo_hora?.slice(0, 5), datos.personas.find(p => p.id === actual.persona_a_cargo_id)?.nombre].filter(Boolean).join(' · ')}</p><span>{datos.integrantes.find(i => i.id === actual.ejecutor_id)?.nombre ?? m.sinTitular}</span></div>
     <div className={e.overlay} aria-hidden="true"><span data-gesto="hecha"><Icono tipo={ficha ? 'pagos' : 'hecho'}/> {ficha ? mp.pagar : m.hecha}</span><span data-gesto="posponer"><Icono tipo="reloj"/> {m.posponer}</span><span data-gesto="proponer"><Icono tipo="enviar"/> {m.proponer}</span></div>
    </article>
   </div>
   {enlace && <a className={s.boton} href={enlace} target="_blank" rel="noopener noreferrer">{m.abrir}</a>}
   {telefono&&<ContactoTelefono nombre={null} telefono={telefono} contexto={{tipo:'tarea',titulo:actual.titulo,plazo:actual.plazo_fecha}}/>}
   {responsabilidad?.titular_id&&responsabilidad.titular_id!==datos.yo&&<ContactoIntegrante id={responsabilidad.titular_id} contexto={{tipo:'tarea',titulo:actual.titulo,plazo:actual.plazo_fecha}}/>}
   <Boton principal className={`${e.hecho} ${s.botonHecho}`} disabled={fallo || ocupada} onClick={() => mostrar('hecha')} data-pagar={ficha ? '' : undefined}>{ficha ? mp.pagar : m.hecha}</Boton>
   <div className={s.opciones}><Boton texto disabled={fallo || ocupada} onClick={() => mostrar('posponer')}>{m.posponer}</Boton><Boton texto disabled={fallo || ocupada || datos.integrantes.length < 2} onClick={() => mostrar('proponer')}>{m.proponer}</Boton></div>
   {opciones === 'fecha' && <fieldset className={s.grupo}><legend>{m.posponer}</legend><div className={s.opciones}>{[1, 3].map(n => <Boton key={n} onClick={() => actuar({ tarea: actual, cambio: { accion: 'posponer', fecha: sumarDias(datos.hoy, n), hora: actual.plazo_hora } })}>{n === 1 ? m.manana : m.tresDias}</Boton>)}</div><label>{m.fecha}<input type="date" min={sumarDias(datos.hoy, 1)} value={fecha} onChange={v => cambiarFecha(v.target.value)}/></label><Boton disabled={!fecha || fecha <= datos.hoy} onClick={() => actuar({ tarea: actual, cambio: { accion: 'posponer', fecha, hora: actual.plazo_hora } })}>{m.guardar}</Boton><Boton texto onClick={() => abrir(null)}>{m.cancelar}</Boton></fieldset>}
   {opciones === 'para' && <fieldset className={s.grupo}><legend>{m.proponerTitulo}</legend>{datos.integrantes.filter(i => i.id !== datos.yo).map(i => <Boton key={i.id} onClick={() => actuar({ tarea: actual, para: i.id, id: crypto.randomUUID() })}>{i.nombre}</Boton>)}<Boton texto onClick={() => abrir(null)}>{m.cancelar}</Boton></fieldset>}
  </> : <div className={e.cierre}>{calma}<h2 ref={titulo} tabIndex={-1}>{cola.length ? Object.values(acciones).includes('propuesta') ? m.revisionTerminada : m.cierre : m.vacio}</h2><p>{m.completadas(resueltas.length)}</p><p>{m.resumen(Object.values(acciones).filter(a => a === 'hecha').length, Object.values(acciones).filter(a => a === 'pospuesta').length, Object.values(acciones).filter(a => a === 'propuesta').length)}</p><Link className={s.boton} href={`/familia/${familiaId}/hoy`}>{m.volver}</Link></div>}
  {pagando && actual && ficha && <HojaPago key={actual.id} familiaId={familiaId} cuentaId={datos.cuentaId} tarea={actual} ficha={ficha}
    pagos={datos.pagos?.pagos ?? []} integrantes={datos.integrantes} yo={datos.yo} cerrar={() => ponerPagando(false)} alPagar={() => pagado(actual.id, actual.titulo)}/>}
  {contactoPropuesta&&<ContactoIntegrante id={contactoPropuesta.id} contexto={{tipo:"propuesta",titulo:contactoPropuesta.titulo}}/>}
  <div role="status" aria-live="polite" className={e.estado}>{aviso}{undo && <Boton onClick={deshacer}>{m.deshacer}</Boton>}{fallo && <><Boton disabled={ocupada} onClick={() => { if (pendiente.current)
        void enviar(pendiente.current); }}>{m.reintentar}</Boton><Boton disabled={ocupada} onClick={deshacer}>{m.descartarCambio}</Boton></>}</div>
 </section>;
}
