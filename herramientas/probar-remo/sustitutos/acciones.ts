// Reemplaza a las acciones de servidor (src/app/familia/*-acciones.ts). Los nombres son los mismos.
import {llamar} from "../puente";
const accion=(que:string)=>(...args:unknown[])=>llamar<never>(que,args);
export const leerAvisosAccion=accion("leerAvisosAccion"),marcarAvisosAccion=accion("marcarAvisosAccion"),responderPropuestaAccion=accion("responderPropuestaAccion"),
 proponerObjetoAccion=accion("proponerObjetoAccion"),editarFamiliaAccion=accion("editarFamiliaAccion"),proponerAcuerdoAccion=accion("proponerAcuerdoAccion"),responderAcuerdoAccion=accion("responderAcuerdoAccion"),
 cambiarTareaAccion=accion("cambiarTareaAccion"),activarPlantillaAccion=accion("activarPlantillaAccion"),referentesTareaAccion=accion("referentesTareaAccion"),pedirTelefonoAccion=accion("pedirTelefonoAccion"),
 // Fuera de esta prueba: responden que no se pudo.
 ajustarResultadoAccion=accion("ajustarResultadoAccion"),olvidarPistasAccion=accion("olvidarPistasAccion"),registrarPagoAccion=accion("registrarPagoAccion");
