"use client";
// Botón central «Capturar» de la barra inferior: un toque abre la hoja de captura. La voz se graba dentro de
// la hoja con la misma grabadora del laboratorio (decisión de la propietaria, 9-dic-2026); se eliminó el
// gesto de mantener presionado este botón para dictar.
import {Icono} from "@/components/Icono";
import {interfaz as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
export function BotonCaptura({abrir}:{abrir:()=>void}){
 return <button type="button" className={s.capturar} aria-label={m.capturar} onClick={abrir}><Icono tipo="capturar"/></button>;
}
