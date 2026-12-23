// 4.5 · «Cambiar lo acordado» (§7.2). Las mismas reglas que la base (0029), para no pedir algo que se va a rechazar.
export type Parte={id:string;proporcion:number};
export type Acuerdo={id:string;deId:string;partes:Parte[];acepte:boolean};
export type RespuestaAcuerdo="aceptar"|"declinar"|"retirar";
const entero=(n:number)=>Number.isInteger(n)&&n>=0&&n<=100;
export const sumaPartes=(partes:readonly Parte[])=>partes.reduce((a,p)=>a+p.proporcion,0);
export const partesValidas=(partes:readonly Parte[])=>partes.length>1&&new Set(partes.map(p=>p.id)).size===partes.length&&partes.every(p=>entero(p.proporcion))&&sumaPartes(partes)===100;
export const mismoAcuerdo=(a:readonly Parte[],b:readonly Parte[])=>a.length===b.length&&a.every(p=>b.some(x=>x.id===p.id&&x.proporcion===p.proporcion));
/** Con dos personas, cambiar una completa la otra. Con más, cada una se ajusta por separado. */
export function cambiarParte(partes:readonly Parte[],id:string,valor:number):Parte[]{
 const n=Math.min(100,Math.max(0,Math.round(Number.isFinite(valor)?valor:0)));
 return partes.map(p=>p.id===id?{...p,proporcion:n}:partes.length===2?{...p,proporcion:100-n}:p);
}
