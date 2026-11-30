// Diagnostic lexical evidence only, not a product validator or a new oracle.
// A loss is a review signal; synonyms, scope and ambiguous titles need human adjudication.
export type Perdida={indice:number;tipo:"numero"|"monto"|"condicion"|"objeto";fragmento:string};
const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
const words=(s:string)=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
const numeros:Record<string,string>={cero:"0",uno:"1",dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",dieciseis:"16",diecisiete:"17",dieciocho:"18",diecinueve:"19",veinte:"20"};
const stop=new Set("el la los las un una unos unas de del al a en y e o u que se le lo les me te su sus mi mis para por con sin si este esta estos estas ese esa otra otro cada".split(" "));
const singular=(w:string)=>w.length>4&&w.endsWith("ces")?w.slice(0,-3)+"z":w.length>4&&w.endsWith("es")&&/[^aeiou]es$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith("s")?w.slice(0,-1):w;
const montos=(s:string)=>[...canon(s).matchAll(/\$\s*(\d+(?:[. ]\d{3})*(?:,\d+)?)/g)].map(x=>({literal:x[0],valor:x[1].replace(/[. ]/g,"")}));
const sinMontos=(s:string)=>canon(s).replace(/\$\s*\d+(?:[. ]\d{3})*(?:,\d+)?/g," ");
const cantidades=(s:string)=>words(sinMontos(s)).filter(w=>/^\d+$/.test(w)||w in numeros).map(w=>({literal:w,valor:numeros[w]??w}));
const condicion=(s:string)=>canon(s).match(/\b(?:si|siempre que|a condicion de que|solo si|en caso de que|a menos que)\s+[^;.!?\n]+(?:\.\d{3})*/g)??[];
const condicionCanon=(s:string)=>canon(s).replace(/\$\s*(\d+(?:[. ]\d{3})*)/g,(_,n:string)=>"$"+n.replace(/[. ]/g,"")).replace(/\s+/g," ").replace(/[.!?]+$/,"");
const objetos=(s:string)=>words(sinMontos(s).split(/\b(?:si|siempre que|a condicion de que|solo si|en caso de que|a menos que)\s+/)[0]).slice(1).filter(w=>!stop.has(w)&&!(w in numeros)&&!/\d/.test(w)).map(w=>({literal:w,valor:singular(w)}));
export function detectarPerdidas(texto:string,titulo:string,anclas:readonly string[],indice:number):Perdida[]{
 if(!anclas.length)return []; // E1 explicitly has no normative title for ambiguous cases.
 const out:Perdida[]=[];
 const add=(tipo:Perdida["tipo"],fragmento:string)=>{if(!out.some(x=>x.tipo===tipo&&x.fragmento===fragmento))out.push({indice,tipo,fragmento});};
 const comunes=(xs:{literal:string;valor:string}[],fn:(s:string)=>{valor:string}[])=>xs.filter(x=>anclas.every(a=>fn(a).some(y=>y.valor===x.valor))&&fn(texto).some(y=>y.valor===x.valor));
 for(const n of comunes(cantidades(anclas[0]),cantidades))if(!cantidades(titulo).some(x=>x.valor===n.valor))add("numero",n.literal);
 for(const n of comunes(montos(anclas[0]),montos))if(!montos(titulo).some(x=>x.valor===n.valor))add("monto",n.literal);
 for(const f of condicion(anclas[0]))if(anclas.every(a=>condicion(a).some(g=>condicionCanon(f)===condicionCanon(g)))&&condicion(texto).some(g=>condicionCanon(f)===condicionCanon(g))&&!condicion(titulo).some(g=>condicionCanon(f)===condicionCanon(g)))add("condicion",f);
 const fuente=new Set(words(texto).map(singular)),salida=new Set(words(titulo).map(singular));
 for(const w of objetos(anclas[0]))if(fuente.has(w.valor)&&anclas.every(a=>objetos(a).some(x=>x.valor===w.valor))&&!salida.has(w.valor))add("objeto",w.literal);
 return out;
}
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const coord=(t:string,a:string,b:string)=>new RegExp("\\b"+esc(canon(a))+"\\s+(?:y|e)\\s+"+esc(canon(b))+"\\b|\\b"+esc(canon(b))+"\\s+(?:y|e)\\s+"+esc(canon(a))+"\\b","u").test(canon(t));
type Accion={titulo:string;persona_a_cargo:string|null;tipo:string};
export function divisionCoordinada(texto:string,elementos:readonly Accion[],esperadas:number){
 if(esperadas!==1)return false; // do not confuse two legitimate requested actions with a split.
 const firma=(x:Accion)=>canon(x.titulo).replace(new RegExp("\\b(?:(?:de|para|a)\\s+)?"+esc(canon(x.persona_a_cargo??""))+"\\b","gu")," ").replace(/\s+/g," ").trim();
 return elementos.some((a,i)=>a.persona_a_cargo!==null&&elementos.slice(i+1).some(b=>b.persona_a_cargo!==null&&b.persona_a_cargo!==a.persona_a_cargo&&a.tipo===b.tipo&&coord(texto,a.persona_a_cargo!,b.persona_a_cargo)&&firma(a)===firma(b)));
}
