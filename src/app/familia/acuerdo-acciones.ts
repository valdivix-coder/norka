"use server";
import {esquemaProponerAcuerdo,esquemaResponderAcuerdo} from "../../core/contracts/acuerdo";
import {esUuid} from "../../core/usecases/personas-reales";
import {ErrorAcuerdo,proponerAcuerdo,responderAcuerdo,type MotivoAcuerdo} from "../../data/acuerdo-supabase";
import {configuracion} from "../../lib/entrada/servidor";
import {avisarAhora} from "../../lib/familia/avisar-ahora";
import {cuentaActual} from "../../lib/familia/cuenta";

type Resultado={ok:true;estado:string}|{ok:false;motivo:MotivoAcuerdo|"sesion";desde?:string};
async function con(familiaId:string,cuentaEsperada:string,hacer:(c:{url:string;claveServicio:string;familiaId:string;cuentaId:string})=>Promise<string>):Promise<Resultado>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
 if(!esUuid(familiaId))return {ok:false,motivo:"datos"};
 try{const {url,claveServicio}=configuracion();const estado=await hacer({url,claveServicio,familiaId,cuentaId});avisarAhora(familiaId);return {ok:true,estado};}
 catch(e){return e instanceof ErrorAcuerdo?{ok:false,motivo:e.motivo,desde:e.desde}:{ok:false,motivo:"conexion"};}
}
export async function proponerAcuerdoAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<Resultado>{
 const d=esquemaProponerAcuerdo.safeParse(pedido);
 return d.success?con(familiaId,cuentaEsperada,c=>proponerAcuerdo(c,d.data)):{ok:false,motivo:"datos"};
}
export async function responderAcuerdoAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<Resultado>{
 const d=esquemaResponderAcuerdo.safeParse(pedido);
 return d.success?con(familiaId,cuentaEsperada,c=>responderAcuerdo(c,d.data)):{ok:false,motivo:"datos"};
}
