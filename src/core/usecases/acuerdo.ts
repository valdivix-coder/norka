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
/** Mueve la división entre la persona `i` y la siguiente: lo que una deja, lo toma la otra. La suma no cambia. */
export function moverDivision(partes:readonly Parte[],i:number,limite:number):Parte[]{
 const antes=sumaPartes(partes.slice(0,i)),par=sumaPartes(partes.slice(i,i+2)),a=Math.min(par,Math.max(0,Math.round(limite)-antes));
 return partes.map((p,n)=>n===i?{...p,proporcion:a}:n===i+1?{...p,proporcion:par-a}:p);
}
/** La división que corresponde a un toque: la más cercana que tenga algo que repartir. Si coinciden, la del lado tocado. */
export function divisionCercana(partes:readonly Parte[],punto:number):number|null{
 let mejor:number|null=null,cerca=Infinity;
 for(let i=0;i<partes.length-1;i++){
  if(partes[i].proporcion+partes[i+1].proporcion===0)continue;
  const d=Math.abs(punto-sumaPartes(partes.slice(0,i+1)));
  if(d<cerca||(d===cerca&&punto>=sumaPartes(partes.slice(0,i+1)))){mejor=i;cerca=d;}
 }
 return mejor;
}
