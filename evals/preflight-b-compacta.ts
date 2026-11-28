// Frozen countTokens evidence. No provider or credential access.
import {createHash} from "node:crypto";
import {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
import {solicitudCompacta,instruccionesCompactas} from "../src/data/solicitud-v7-8-2-compacta";
import {debeOmitirIAV2} from "../src/core/usecases/prefiltro-ia-v7-8-2";
import {debeOmitirIAV3} from "../src/core/usecases/prefiltro-ia-v7-8-3";
export const MODELO="gemini-3.5-flash-lite";
export const HASH_CONTEO="909711faffe6a0fef91b9733807a626b571c89447c2fcdf142cfe9d64be1d9a9";
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
type Contado={id:string;version:string;tokens:number;sha256:string};
export type Cuota={modelo:string;nivel:"Free Tier";proyectoCoincideConClave:true;sinFacturacionActiva:true;verificadaEn:string;restantesDia:number;rpmDisponible:number;tpmEntradaDisponible:number};
export function prepararCompacta(bytes:Buffer){
 if(sha(bytes)!==HASH_CONTEO||instruccionesCompactas.length!==9777)throw Error("HUELLA_CONTEO_INVALIDA");
 const data=JSON.parse(bytes.toString("utf8")) as {resultados:Contado[];resumen:{modelo:string;pares:number;generaciones:number;completa:boolean}};
 if(data.resumen.modelo!==MODELO||data.resumen.pares!==52||data.resumen.generaciones!==0||!data.resumen.completa)throw Error("CONTEO_INVALIDO");
 const p=prepararDesarrollo77();
 if(p.enviables!==52||p.locales.join(",")!=="N06,N07")throw Error("CORPUS_INVALIDO");
 const medidos=data.resultados.filter(x=>x.version==="7.8-compacta"),control=data.resultados.filter(x=>x.version==="6.0");
 if(medidos.length!==52||control.length!==52||new Set(medidos.map(x=>x.id)).size!==52||new Set(control.map(x=>x.id)).size!==52)throw Error("PARES_INVALIDOS");
 const entradas=p.entradas.map(x=>{
  const c=x.corpus,q=c.casos[0],local2=debeOmitirIAV2(q.texto).omitir,local3=debeOmitirIAV3(q.texto).omitir;
  if(x.local!==local2||x.local!==local3)throw Error("PREFILTRO_DISCREPANTE:"+x.id);
  if(x.local)return {...x,cuerpo:null,sha256:null,controlTokens:null,tokens:null};
  const cuerpo=JSON.stringify(solicitudCompacta(c,[{id:q.id,texto:q.texto}]).cuerpo),h=sha(cuerpo),medido=medidos.find(y=>y.id===x.id),v6=control.find(y=>y.id===x.id);
  if(!medido||!v6||h!==medido.sha256||medido.tokens<=0||v6.tokens<=0)throw Error("SOLICITUD_NO_MEDIDA:"+x.id);
  return {...x,cuerpo,sha256:h,controlTokens:v6.tokens,tokens:medido.tokens};
 });
 return {entradas,hashConteo:HASH_CONTEO,maxTokens:Math.max(...medidos.map(x=>x.tokens))};
}
export function verificarCuota(cuota:Cuota|null,ahora:number,maxTokens:number){
 if(!cuota||cuota.modelo!==MODELO||cuota.nivel!=="Free Tier"||cuota.proyectoCoincideConClave!==true||cuota.sinFacturacionActiva!==true)throw Error("CUOTA_GRATUITA_NO_VERIFICADA");
 const t=Date.parse(cuota.verificadaEn);
 if(!Number.isFinite(t)||t>ahora||ahora-t>30*60*1000)throw Error("EVIDENCIA_CUOTA_CADUCADA");
 if(![cuota.restantesDia,cuota.rpmDisponible,cuota.tpmEntradaDisponible].every(Number.isSafeInteger)||cuota.restantesDia<52||cuota.rpmDisponible<1||cuota.tpmEntradaDisponible<maxTokens)throw Error("CUOTA_INSUFICIENTE");
 return {maxSolicitudes:Math.min(104,cuota.restantesDia),pausaMs:Math.max(4500,Math.ceil(60000/cuota.rpmDisponible)+100,Math.ceil(60000*maxTokens/cuota.tpmEntradaDisponible)+100)};
}
