import {leerContextoComprension} from "../../data/comprension-supabase";
// El interruptor se evalúa en el servidor, antes de leer datos para cualquier interfaz.
export async function contextoComprensionHabilitado(config:Parameters<typeof leerContextoComprension>[0]){
 if(process.env.COMPRENSION_LOCAL==="0")return null;
 return leerContextoComprension(config);
}
