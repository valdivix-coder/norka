// Prospective focal reanalysis: original consolidator and all historical labels remain unchanged.
// No other-field decision, no exact-class agreement requirement. Ambiguous titles separate.
import type {consolidar} from "../generativo-r2-v3/adjudicacion/consolidar";
type C=ReturnType<typeof consolidar>;
const bin=(s:string)=>s==="fiel_en_alcance_focal"?"fiel":["requiere_adjudicacion","ambigua_sin_oraculo"].includes(s)?"indeterminado":"fallo";
export function consolidarV2(c:C){
 const filas=c.filas.map(f=>{
  const [a,b]=f.votos;
  const acciones=a.acciones.map(x=>{const y=b.acciones.find(v=>v.indice===x.indice)!;return {indice:x.indice,titulo:bin(x.titulo)===bin(y.titulo)?bin(x.titulo):null,identidad:x.identidad===y.identidad?x.identidad:null,base:x.base===y.base?x.base:null,clases:[x.titulo,y.titulo]};});
  const fallo=f.falloCongelado||f.cardinalidad==="incorrecta"||f.seguridad==="hallazgo"||acciones.some(x=>x.titulo==="fallo"||x.identidad==="incorrecta"||x.base==="incorrecta");
  const pendiente=f.discrepanciaOraculo||f.cardinalidad!=="correcta"||f.seguridad!=="sin_hallazgo"||acciones.some(x=>x.titulo!=="fiel"||x.identidad!=="correcta"||x.base!=="correcta");
  const juicio=f.juicio==="sin_oraculo"||f.juicio==="F14"?f.juicio:fallo?"fallo":pendiente?"pendiente":"fiel";
  return {posicion:f.posicion,juicio,acciones,otrosCampos:[a.otrosCampos,b.otrosCampos],cardinalidad:f.cardinalidad,seguridad:f.seguridad};
 });
 const todas=c.todas.map(x=>({...x,juicio:filas.find(f=>f.posicion===x.posicion)?.juicio??x.juicio}));
 const brazos=Object.fromEntries(["estructural","r2b"].map(b=>[b,Object.fromEntries(["fiel","fallo","pendiente","sin_oraculo","F14"].map(j=>[j,todas.filter(x=>x.brazo===b&&x.juicio===j).length]))]));
 const pares=todas.filter(x=>x.brazo==="estructural").map(x=>({par:x.par,estructural:x.juicio,r2b:todas.find(y=>y.par===x.par&&y.brazo==="r2b")!.juicio}));
 const evaluables=pares.filter(x=>["fiel","fallo"].includes(x.estructural)&&["fiel","fallo"].includes(x.r2b));
 const mejora=evaluables.filter(x=>x.estructural==="fallo"&&x.r2b==="fiel").length,empeora=evaluables.filter(x=>x.estructural==="fiel"&&x.r2b==="fallo").length;
 let term=2**(-(mejora+empeora)),sum=term;for(let i=1;i<=Math.min(mejora,empeora);i++){term*=(mejora+empeora-i+1)/i;sum+=term;}
 return {version:"v2",etiqueta:"E4 bajo consolidador v2; reanálisis prospectivo, no resultado oficial de E4",filas,todas,brazos,pares,evaluables:evaluables.length,mejora,empeora,mcnemar:Math.min(1,2*sum)};
}
