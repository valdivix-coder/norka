"use client";
// Escucha la salida de la captura sin conexión. El gesto «tirar para actualizar» vive en ActualizarTirando (guía §9.7).
import {useEffect} from "react";
import {escucharSalidaCaptura} from "@/data/captura-offline-web";
export function SalidaCapturaOffline(){
 useEffect(()=>escucharSalidaCaptura(),[]);
 return null;
}
