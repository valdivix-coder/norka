// Solo servidor, devuelve únicamente conteos.
import {createHash} from "node:crypto";
import huellas from "./huellas-desarrollo.json";
const conocidas=new Set(huellas);
export function copiasDesarrollo(frases:readonly {texto:string}[]):number{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 return frases.filter(f=>conocidas.has(createHash("sha256").update(f.texto.normalize("NFC").toLowerCase().replace(/\s+/g," ").trim()).digest("hex"))).length;
}
