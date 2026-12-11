import { MarcaDelTema } from "./MarcaDelTema";
import s from "./interfaz.module.css";

// Estado vacío, no un pronóstico: agua en calma con el isotipo oficial (§7.36 y §8.3).
export function CalmaVacia() {
  return (
    <div className={s.calmaVacia} aria-hidden="true" data-ilustracion="calma">
      <div className={s.boteCalma}><MarcaDelTema pieza="isotipo" /></div>
      <svg className={s.aguaCalma} viewBox="0 0 240 38" fill="none" focusable="false">
        <path d="M0 17C32 17 43 6 77 6s52 11 86 11 49-9 77-9v30H0Z" fill="var(--mar-capa3)" />
        <path d="M0 29c33 0 47-9 82-9s52 7 87 7 45-6 71-6v17H0Z" fill="var(--mar-capa2)" />
        <path d="M14 19c24-2 35-9 63-9 34 0 51 11 86 11 30 0 45-7 63-8" stroke="var(--mar-cresta)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
