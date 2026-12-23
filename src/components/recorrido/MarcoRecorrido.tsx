"use client";
import { esColorLibre, textoSobre } from "@/core/usecases/color-persona";
import { useEffect, useRef, type ReactNode, type CSSProperties } from "react";
import Link from "@/components/interfaz/Enlace";
import { usePathname, useRouter } from "next/navigation";
import { BotonCaptura } from "./BotonCaptura";
import { Icono } from "@/components/Icono";
import { interfaz as m,gestionFamilia as mg , avisosFamilia as textosAvisos } from "@/mensajes/es-CL";
import { textoContador } from "@/core/usecases/propuestas";
import { movimientoReducido, valorToken, volverConResorte } from "@/lib/movimiento";
import { Boton } from "@/components/interfaz/Elementos";
import { ContextoRecorrido, useRecorrido } from "./ContextoRecorrido";
import { HojasRecorrido } from "./HojasRecorrido";
import s from "@/components/interfaz/interfaz.module.css";

import { transicionActiva, cambiarPantalla } from "@/lib/transicion";
import { destinoRecorrido, rutaRecorrido, movimientoEntre, gestoVolver } from "@/lib/rutas-recorrido";

const destinos = [
  "hoy",
  "familia",
  "capturar",
  "equilibrio",
  "actividad",
] as const;
const titulos: Record<string, string> = {
  hoy: m.hoy,
  familia: m.familia,
  equilibrio: m.equilibrio,
  actividad: m.actividad,
  buscar: m.buscar,
  avisos: m.avisos,
  perfil: m.perfil,
  persona: m.persona,
  ajustes:mg.ajustes,
};
export function Marco({
  children,
  logotipo,
  isotipo,
  baseRuta, nombrePerfil, colorPerfil, abrirCaptura, extra, sinLeer = 0,
}: {
  children: ReactNode;
  logotipo: ReactNode;
  isotipo: ReactNode;
  baseRuta: string; nombrePerfil: string; colorPerfil?: string; abrirCaptura: () => void; extra?: ReactNode; sinLeer?: number;
}) {
  const ruta = usePathname();
  const router = useRouter();
  const historial = useRef<string[]>([]);
  useEffect(() => {
    const actual = location.pathname + location.search;
    const rutas = historial.current;
    if (rutas.at(-1) === actual) return;
    if (rutas.at(-2) === actual) rutas.pop();
    else rutas.push(actual);
  }, [ruta]);
  function volver() {
    const previa = historial.current.at(-2);
    if (previa) cambiarPantalla(() => router.back(), previa);
    else router.replace(destinoRecorrido(baseRuta, ["persona","perfil","ajustes","plantillas"].includes(pantalla) ? "familia" : "hoy"));
  }
  const pantalla = rutaRecorrido(ruta)?.pantalla ?? "hoy";
  const subpantalla = !["hoy", "familia", "equilibrio", "actividad"].includes(
    pantalla,
  );
  const raiz = useRef<HTMLDivElement>(null);
  const contenido = useRef<HTMLElement>(null);
  const anterior = useRef(pantalla);
  const gesto = useRef<{x:number;y:number;activo:boolean} | null>(null);
  const cancelarGesto = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => cancelarGesto.current?.(), []);
  useEffect(() => {
    const elemento = raiz.current!;
    let cuadro = 0;
    const actualizar = () => {
      const y = window.scrollY;
      elemento.style.setProperty(
        "--recogida",
        String(
          Math.min(1, Math.max(0, y / valorToken("--cabecera-recorrido"))),
        ),
      );
      elemento.style.setProperty(
        "--paralaje",
        `${movimientoReducido() ? 0 : Math.min(y, valorToken("--resplandor-lado")) * 0.3}px`,
      );
    };
    const scroll = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(actualizar);
    };
    actualizar();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(cuadro);
    };
  }, []);
  useEffect(() => {
    const fue = anterior.current;
    anterior.current = pantalla;
    if (fue === pantalla || transicionActiva()) return;
    const nodo = contenido.current!;
    const { detalle, sentido: direccion } = movimientoEntre(fue, pantalla);
    const distancia = valorToken(detalle ? "--traslado-detalle" : "--traslado-pestana");
    const animacion = nodo.animate(
      movimientoReducido()
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: `translateX(${distancia * direccion}px)` },
            { opacity: 1, transform: "translateX(0)" },
          ],
      {
        duration: valorToken(
          movimientoReducido()
            ? "--mov-micro"
            : detalle
              ? "--mov-pantalla"
              : "--mov-estandar",
        ),
        easing: getComputedStyle(document.documentElement).getPropertyValue(
          "--curva-salida",
        ),
      },
    );
    window.scrollTo({ top: 0, behavior: "instant" });
    nodo.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    return () => animacion.cancel();
  }, [pantalla, subpantalla]);
  const titulo = titulos[pantalla] ?? m.hoy;
  return (
    <div className={s.app} ref={raiz}>
      <a className={`${s.boton} ${s.principal} ${s.saltar}`} href="#contenido">
        {m.saltar}
      </a>
      <header className={s.cabecera}>
        <div className={s.fondoCabecera} />
        <div className={s.filaCabecera}>
          {subpantalla ? (
            <Boton
              className={`${s.iconoBoton} ${s.volverCabecera}`}
              onClick={volver}
              aria-label={m.volver}
            >
              <Icono tipo="volver" />
            </Boton>
          ) : (
            <button
              className={s.marcaBoton}
              aria-label={m.irInicio}
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: movimientoReducido() ? "instant" : "smooth",
                })
              }
            >
              <span className={s.logoCabecera} aria-hidden="true" data-marca-cabecera="extendida">
                <span className={s.horizonteCabecera}>{isotipo}</span>
                <span className={s.palabraCabecera}>{logotipo}</span>
              </span>
              <span className={s.marcaRecogida} aria-hidden="true">
                <span className={s.isotipo}>{isotipo}</span>
                <span className={s.marcaTexto}>{titulo}</span>
              </span>
            </button>
          )}
          <nav className={s.accionesCabecera} aria-label={m.perfil}>
            <Link
              href={destinoRecorrido(baseRuta, "buscar")}
              className={`${s.boton} ${s.iconoBoton}`}
              aria-label={m.buscar}
            >
              <Icono tipo="buscar" />
            </Link>
            <Link
              href={destinoRecorrido(baseRuta, "avisos")}
              prefetch={baseRuta.startsWith("/familia/") ? true : undefined}
              className={`${s.boton} ${s.iconoBoton}`}
              aria-label={sinLeer > 0 ? textosAvisos.contador(sinLeer) : m.avisos}
            >
              <Icono tipo="avisos" />
              {sinLeer > 0 && <span className={s.contadorAvisos} aria-hidden="true">{textoContador(sinLeer)}</span>}
            </Link>
            <Link
              href={destinoRecorrido(baseRuta, "perfil")}
              className={`${s.boton} ${s.iconoBoton}`}
              aria-label={m.perfil}
            >
              <span className={s.avatarMini} data-libre={esColorLibre(colorPerfil ?? "") || undefined} style={{ "--color-avatar-cabecera": colorPerfil, color: textoSobre(colorPerfil ?? "") } as CSSProperties}>{nombrePerfil.slice(0, 1).toLocaleUpperCase("es-CL")}</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className={s.principalContenido} id="contenido" ref={contenido}
        onTouchStart={e=>{
          const t=e.touches[0];
          if (!subpantalla || movimientoReducido() || e.touches.length!==1 ||
              t.clientX>valorToken("--traslado-detalle") ||
              (e.target instanceof Element && e.target.closest("input, textarea, select, button, a, [contenteditable]"))) return;
          cancelarGesto.current?.();
          gesto.current={x:t.clientX,y:t.clientY,activo:false};
        }}
        onTouchMove={e=>{
          const g=gesto.current, nodo=contenido.current;
          if (!g || !nodo || e.touches.length!==1) return;
          const dx=e.touches[0].clientX-g.x, dy=e.touches[0].clientY-g.y;
          if (!g.activo && Math.abs(dy)>valorToken("--traslado-pestana") && Math.abs(dy)>Math.abs(dx)) {
            gesto.current=null;return;
          }
          if (dx>valorToken("--traslado-pestana") && dx>Math.abs(dy)) g.activo=true;
          if (g.activo) nodo.style.transform=`translateX(${Math.max(0,dx)}px)`;
        }}
        onTouchEnd={e=>{
          const g=gesto.current,nodo=contenido.current;
          gesto.current=null;
          if(!g?.activo || !nodo) return;
          const t=e.changedTouches[0], dx=Math.max(0,t.clientX-g.x),dy=t.clientY-g.y;
          if(gestoVolver(dx,dy,nodo.clientWidth)){
            nodo.style.transform="";
            volver();
          }else cancelarGesto.current=volverConResorte(nodo,dx,undefined,"X");
        }}
        onTouchCancel={()=>{
          gesto.current=null; cancelarGesto.current?.();
          if(contenido.current) contenido.current.style.transform="";
        }}>
        {children}
      </main>
      <nav className={s.nav} aria-label={m.navegacion}>
        {destinos.map((destino) =>
          destino === "capturar" ? (
            <BotonCaptura key={destino} abrir={abrirCaptura}/>
          ) : (
            <Link
              key={destino}
              className={s.destino}
              href={destinoRecorrido(baseRuta, destino)}
              prefetch={baseRuta.startsWith("/familia/") && destino !== "familia" ? true : undefined}
              aria-current={pantalla === destino ? "page" : undefined}
            >
              <Icono tipo={destino} />
              <span>{m[destino]}</span>
            </Link>
          ),
        )}
      </nav>
      {extra}
    </div>
  );
}
type MarcoMuestraProps = Pick<Parameters<typeof Marco>[0], "children" | "logotipo" | "isotipo">;
function MarcoMuestra(props: MarcoMuestraProps) {
  const { perfil, abrir } = useRecorrido();
  return <Marco {...props} baseRuta="/muestra/pantallas" nombrePerfil={perfil.nombre}
    abrirCaptura={() => abrir({tipo:"capturar"})} extra={<HojasRecorrido/>}/>;
}
export function MarcoRecorrido(props: MarcoMuestraProps) {
  return <ContextoRecorrido><MarcoMuestra {...props}/></ContextoRecorrido>;
}
export function OpcionesMuestra() {
  const { estado, cambiarEstado, ejemplos, tema, cambiarTema } = useRecorrido();
  return (
    <details className={s.pruebas}>
      <summary>{m.opcionesMuestra}</summary>
      <div className={s.pila}>
        <p>{m.limiteMuestra}</p>
        <fieldset className={s.grupo}>
          <legend>{m.estado}</legend>
          <div className={s.opciones}>
            {(Object.keys(m.estados) as (keyof typeof m.estados)[]).map((e) => (
              <Boton
                className={s.opcion}
                aria-pressed={estado === e}
                key={e}
                onClick={() => cambiarEstado(e)}
              >
                {m.estados[e]}
              </Boton>
            ))}
          </div>
        </fieldset>
        <div className={s.opciones}>
          <Boton onClick={() => void ejemplos()}>{m.ejemplos}</Boton>
          <Boton
            onClick={() => cambiarTema(tema === "oscuro" ? "claro" : "oscuro")}
          >
            {tema === "oscuro" ? m.claro : m.oscuro}
          </Boton>
          <Link className={s.boton} href="/">
            {m.revisarEntrada}
          </Link>
        </div>
      </div>
    </details>
  );
}
