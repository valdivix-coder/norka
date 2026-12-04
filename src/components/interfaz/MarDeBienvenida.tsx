import s from "./bienvenida.module.css";

// §8.4: tres capas con paralaje. El segundo armónico se ajusta a media
// longitud de onda para que cada capa pueda repetirse sin un salto visible.
function ola(longitud: number, amplitud: number, base: number, fase: number) {
  const fin = Math.ceil(280 / longitud + 2) * longitud;
  const pasos = Math.ceil(fin / 2);
  const puntos = Array.from({ length: pasos + 1 }, (_, i) => {
    const x = fin * i / pasos;
    const a = 2 * Math.PI * x / longitud + fase;
    const y = base + amplitud * (Math.sin(a) + 0.35 * Math.sin(2 * a));
    return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");
  return { cresta: puntos, cuerpo: `${puntos} V44 H0 Z` };
}

const fondo = ola(230, 2.2, 7, 1.3);
const medio = ola(170, 4.6, 14, 0);
const frente = ola(106, 2.8, 24, 2.1);

export function MarDeBienvenida() {
  return (
    <>
      <svg aria-hidden="true" focusable="false" className={`${s.mar} ${s.marFondo}`} viewBox="0 0 280 44" preserveAspectRatio="none">
        <g className={s.capaFondo} data-ola="fondo">
          <path className={s.rellenoFondo} d={fondo.cuerpo} />
          <path className={s.crestaFondo} d={fondo.cresta} />
        </g>
      </svg>
      <svg aria-hidden="true" focusable="false" className={`${s.mar} ${s.marFrente}`} viewBox="0 0 280 44" preserveAspectRatio="none">
        <g className={s.capaMedia} data-ola="media">
          <path className={s.rellenoMedio} d={medio.cuerpo} />
          <path className={s.crestaMedia} d={medio.cresta} />
        </g>
        <g className={s.capaFrente} data-ola="frente">
          <path className={s.rellenoFrente} d={frente.cuerpo} />
          <path className={s.crestaFrente} d={frente.cresta} />
        </g>
      </svg>
    </>
  );
}
