// Buscar (prompt maestro §6.17). Núcleo puro: sin IA, sin red y sin alias. Recibe un índice que el
// servidor ya armó SOLO con datos de la familia de la sesión (cerrojo de ámbito) y lo filtra.

export type GrupoBusqueda="tareas"|"responsabilidades"|"personas"|"integrantes"|"fechas"|"pagos";
/** Orden fijo de los grupos en pantalla. «pagos»: fichas de pago por nombre y destinatario (3.8). */
export const ORDEN_GRUPOS:readonly GrupoBusqueda[]=["tareas","responsabilidades","personas","integrantes","fechas","pagos"];
export const MINIMO_LETRAS=2;
export const POR_GRUPO=5;
export const MAXIMO_RECIENTES=5;
const LARGO_RECIENTE=80;

export type EntradaIndice={
 grupo:GrupoBusqueda;id:string;titulo:string;
 /** Textos adicionales que también se buscan (nombre de la persona, ámbito, «cumpleaños»…). */
 extras?:readonly string[];
};
export type ResultadoGrupo<E extends EntradaIndice>={grupo:GrupoBusqueda;total:number;entradas:E[]};

/** Sin mayúsculas, sin tildes ni diéresis (ñ → n), espacios colapsados. */
export function normalizar(texto:string):string{
 return texto.normalize("NFD").replace(/[̀-ͯ]/g,"").toLocaleLowerCase("es-CL").replace(/\s+/g," ").trim();
}

/** Prioridad de una coincidencia: 0 el título empieza con la consulta, 1 una palabra del título empieza con ella,
 *  2 el título la contiene, 3 solo coincide en los extras. null si no coincide. */
function prioridad(e:EntradaIndice,q:string,palabras:string[]):number|null{
 const titulo=normalizar(e.titulo);
 const todo=[titulo,...(e.extras??[]).map(normalizar)].join(" \u0000 ");
 if(!palabras.every(p=>todo.includes(p)))return null;
 if(titulo.startsWith(q))return 0;
 if((" "+titulo).includes(" "+q))return 1;
 if(titulo.includes(q))return 2;
 return 3;
}

/** Filtra el índice. Con menos de 2 letras no busca (devuelve []). Cada grupo trae todas sus coincidencias
 *  ordenadas; la pantalla muestra 5 y «Ver más». Nunca agrega entradas que no estén en el índice. */
export function buscar<E extends EntradaIndice>(indice:readonly E[],consulta:string):ResultadoGrupo<E>[]{
 const q=normalizar(consulta);
 if(q.length<MINIMO_LETRAS)return [];
 const palabras=q.split(" ");
 const porGrupo=new Map<GrupoBusqueda,{e:E;p:number}[]>();
 for(const e of indice){
  const p=prioridad(e,q,palabras);
  if(p===null)continue;
  const l=porGrupo.get(e.grupo)??[];l.push({e,p});porGrupo.set(e.grupo,l);
 }
 const comparar=new Intl.Collator("es-CL",{sensitivity:"base",numeric:true}).compare;
 return ORDEN_GRUPOS.flatMap(grupo=>{
  const l=porGrupo.get(grupo);
  if(!l)return [];
  l.sort((a,b)=>a.p-b.p||comparar(a.e.titulo,b.e.titulo)||(a.e.id<b.e.id?-1:a.e.id>b.e.id?1:0));
  return [{grupo,total:l.length,entradas:l.map(x=>x.e)}];
 });
}

/** Últimas búsquedas: la más reciente primero, sin repetir (sin importar tildes ni mayúsculas), máximo 5. */
export function recordarBusqueda(recientes:readonly string[],consulta:string):string[]{
 const limpia=consulta.replace(/\s+/g," ").trim().slice(0,LARGO_RECIENTE);
 if(normalizar(limpia).length<MINIMO_LETRAS)return recientes.slice(0,MAXIMO_RECIENTES);
 const clave=normalizar(limpia);
 return [limpia,...recientes.filter(r=>normalizar(r)!==clave)].slice(0,MAXIMO_RECIENTES);
}

/** Lee lo guardado en el teléfono sin confiar en su forma. */
export function leerRecientes(valor:unknown):string[]{
 if(!Array.isArray(valor))return [];
 // Se recorre de la más antigua a la más reciente para conservar el orden guardado.
 return valor.filter((v):v is string=>typeof v==="string").slice(0,20).reverse().reduce<string[]>((l,v)=>recordarBusqueda(l,v),[]);
}
