import "@/app/tokens.css";
import "./guia.css";
import {hecho,PRUEBAS,type Prueba} from "./pruebas";
import {crearServidor,type Notificacion,type Quien,type Servidor} from "./servidor";

const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const QUIENES=["ana","pablo"] as const,NOMBRE={ana:"Ana",pablo:"Pablo"};
const RESPUESTAS=["Sí","Más o menos","No"] as const;
type Respuesta={respuesta:string|null;comentario:string};

// ---- respuestas: un documento por prueba ----
type Documento={id:string;exists:boolean;data():Record<string,unknown>|undefined};
type Base={collection(r:string):{get():Promise<{docs:Documento[]}>};doc(r:string):{set(d:Record<string,unknown>):Promise<void>}};
const respuestas=new Map<string,Respuesta>(),tocadas=new Set<string>();
const COPIA="remo-probar-respuestas";
let base:Base|null=null,falla=false,cola=Promise.resolve();
try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem(COPIA)??"{}") as Record<string,Respuesta>))respuestas.set(k,v);}catch{/* sin copia local */}
const de=(id:string):Respuesta=>respuestas.get(id)??{respuesta:null,comentario:""};
const documento=(id:string)=>({prueba:PRUEBAS.find(p=>p.id===id)!.titulo,pregunta:PRUEBAS.find(p=>p.id===id)!.pregunta,...de(id),cuando:new Date().toISOString()});
function guardar(id:string,cambio:Partial<Respuesta>){
 respuestas.set(id,{...de(id),...cambio});tocadas.add(id);
 try{localStorage.setItem(COPIA,JSON.stringify(Object.fromEntries(respuestas)));}catch{/* queda en memoria */}
 enviar(id);pintarLista();
}
function enviar(id:string){
 if(!base)return;
 cola=cola.then(async()=>{try{await base!.doc("evaluacion/"+id).set(documento(id));falla=false;tocadas.delete(id);}catch{falla=true;}pintarEstado();});
}
async function conectar(){
 const usar=(self as unknown as {claude?:{use(n:string):Promise<unknown>}}).claude?.use;
 const db=await Promise.resolve(usar?.("db")).catch(()=>null) as Base|null|undefined;
 if(!db){falla=true;pintarEstado();return;}
 try{
  // Lo guardado manda, salvo lo que se respondió mientras cargaba.
  for(const d of (await db.collection("evaluacion").get()).docs){const v=d.data();if(v&&!tocadas.has(d.id))respuestas.set(d.id,{respuesta:typeof v.respuesta==="string"?v.respuesta:null,comentario:typeof v.comentario==="string"?v.comentario:""});}
  base=db;for(const id of [...tocadas])enviar(id);
 }catch{falla=true;}
 pintarLista();
}

// ---- la lista ----
const evaluadas=()=>PRUEBAS.filter(p=>de(p.id).respuesta);
const siguientePrueba=()=>PRUEBAS.find(p=>!de(p.id).respuesta);
function pintarLista(){
 const n=evaluadas().length,s=siguientePrueba();
 $("empezar").textContent=!s?"Volver a probar":n?`Seguir con «${s.titulo}»`:"Empezar";
 $("pruebas").replaceChildren(...PRUEBAS.map((p,i)=>{
  const li=document.createElement("li"),b=document.createElement("button"),r=de(p.id).respuesta;
  b.type="button";b.className="fila";b.innerHTML='<span class="numero"></span><span class="que"><strong></strong><small></small></span><span class="marca"></span>';
  b.querySelector(".numero")!.textContent=String(i+1);b.querySelector("strong")!.textContent=p.titulo;b.querySelector("small")!.textContent=p.resumen;
  b.querySelector(".marca")!.textContent=r??"";b.toggleAttribute("data-lista",!!r);b.onclick=()=>probar(p);li.append(b);return li;
 }));
 pintarEstado();
}
function pintarEstado(){
 const n=evaluadas().length,todas=n===PRUEBAS.length;
 $("estado").textContent=falla&&n?"No pude guardar sus respuestas aquí. Tóquelas en «Copiar» y péguelas en el chat."
  :todas?"Listo, quedó todo guardado. Vuelva al chat y escriba «ya evalué».":n?`${n} de ${PRUEBAS.length} evaluadas. Se guardan solas: puede cerrar y seguir después.`:"Toma unos 10 minutos. Puede cerrar y seguir después.";
 $("copiar").hidden=!n||!(falla||todas);
}
$("copiar").onclick=async()=>{
 const texto=PRUEBAS.filter(p=>de(p.id).respuesta||de(p.id).comentario).map(p=>`${p.titulo}: ${de(p.id).respuesta??"sin responder"}${de(p.id).comentario?" · "+de(p.id).comentario:""}`).join("\n");
 try{await navigator.clipboard.writeText(texto);$("copiar").textContent="Copiado";}catch{$("copiar").textContent="No se pudo copiar";}
 setTimeout(()=>{$("copiar").textContent="Copiar mis respuestas";},2500);
};
$("empezar").onclick=()=>probar(siguientePrueba()??PRUEBAS[0]);

// ---- los dos teléfonos ----
const marcos={ana:$<HTMLIFrameElement>("tel-ana"),pablo:$<HTMLIFrameElement>("tel-pablo")};
const listos=new Set<Quien>(),sinLeer={ana:0,pablo:0};
let servidor:Servidor|null=null,vuelta=0,actual:Prueba|null=null,paso=0,visible:Quien="ana",reloj:ReturnType<typeof setTimeout>|undefined;
const decir=(q:Quien,m:object)=>marcos[q].contentWindow?.postMessage(m,"*");
function arrancar(q:Quien){if(actual&&listos.has(q)){decir(q,{remo:"empezar",vuelta,ruta:actual.rutas[q]});decir(q,{remo:"visible",si:q===visible});}$("cargando").hidden=listos.has(visible);}
function probar(p:Prueba){
 actual=p;paso=0;vuelta++;visible=p.quien;cerrarAviso();
 servidor=crearServidor(p.escena,recibirAviso);
 for(const q of QUIENES)sinLeer[q]=servidor.sinLeer(q);
 document.body.dataset.vista="prueba";for(const q of QUIENES)arrancar(q);
 pintarPaso();pintarTelefonos();$("cual").focus({preventScroll:true});
}
function pintarPaso(){
 if(!actual)return;
 $("cual").textContent=`Prueba ${PRUEBAS.indexOf(actual)+1} de ${PRUEBAS.length} · ${actual.titulo}`;$("texto").textContent=actual.pasos[paso].texto;
 $("evaluar").toggleAttribute("data-lista",paso===actual.pasos.length-1);
}
function pintarTelefonos(){
 for(const q of QUIENES){
  marcos[q].toggleAttribute("data-visible",q===visible);marcos[q].tabIndex=q===visible?0:-1;marcos[q].setAttribute("aria-hidden",String(q!==visible));
  const b=$("ver-"+q),n=q===visible?0:sinLeer[q];b.setAttribute("aria-pressed",String(q===visible));
  b.querySelector("i")!.textContent=n?String(n):"";b.setAttribute("aria-label",`Teléfono de ${NOMBRE[q]}${n?`, ${n} sin leer`:""}`);
 }
}
function ver(q:Quien,ruta?:string){
 if(q!==visible){const otro=visible;visible=q;decir(otro,{remo:"visible",si:false});decir(q,{remo:"visible",si:true});pintarTelefonos();cerrarAviso();avanzar(["ver:"+q]);}
 if(ruta)decir(q,{remo:"ir",ruta});
}
/** Avanza al paso que sigue al que se acaba de cumplir. Si alguien se adelanta, la guía lo alcanza. */
function avanzar(hechos:string[]){
 if(!actual)return;
 const i=actual.pasos.findIndex((p,n)=>n>=paso&&p.hasta&&hechos.includes(p.hasta));
 if(i>=0){paso=i+1;pintarPaso();}
}
let llegado:Notificacion|null=null;
function recibirAviso(n:Notificacion){
 llegado=n;clearTimeout(reloj);
 $("para").textContent=`Al teléfono de ${NOMBRE[n.para]}`;$("titulo-aviso").textContent=n.titulo;$("cuerpo-aviso").textContent=n.cuerpo;
 $("llego").hidden=false;if(n.para===visible)reloj=setTimeout(cerrarAviso,8000);
}
function cerrarAviso(){clearTimeout(reloj);llegado=null;$("llego").hidden=true;}
$("llego").onclick=()=>{const n=llegado;if(!n)return;cerrarAviso();ver(n.para,n.ruta);};
for(const q of QUIENES)$("ver-"+q).onclick=()=>ver(q);
addEventListener("message",e=>{
 const q=QUIENES.find(q=>marcos[q].contentWindow===e.source),m=e.data;
 if(!q||!m?.remo)return;
 if(m.remo==="listo"){listos.add(q);arrancar(q);}
 if(m.remo==="sinLeer"){sinLeer[q]=m.sinLeer;pintarTelefonos();}
 if(m.remo!=="pedir"||m.vuelta!==vuelta||!servidor)return;
 const valor=m.que==="pagina"?servidor.pagina(q,m.args[0]):servidor.pedir(q,m.que,m.args);
 decir(q,{remo:"respuesta",vuelta,n:m.n,valor});
 if(m.que!=="pagina"){for(const x of QUIENES)sinLeer[x]=servidor.sinLeer(x);pintarTelefonos();avanzar(hecho(q,m.que,m.args));}
});

// ---- evaluar ----
const hoja=$<HTMLDialogElement>("hoja"),comentario=$<HTMLTextAreaElement>("comentario");
let escribiendo:ReturnType<typeof setTimeout>|undefined;
function pintarHoja(){
 if(!actual)return;
 const r=de(actual.id);
 $("titulo-hoja").textContent=actual.titulo;$("pregunta").textContent=actual.pregunta;
 $("opciones").replaceChildren(...RESPUESTAS.map(t=>{const b=document.createElement("button");b.type="button";b.className="opcion";b.textContent=t;b.setAttribute("aria-pressed",String(r.respuesta===t));b.onclick=()=>{guardar(actual!.id,{respuesta:t});pintarHoja();$("opciones").querySelectorAll<HTMLElement>("button")[RESPUESTAS.indexOf(t)].focus();};return b;}));
 const s=PRUEBAS[PRUEBAS.indexOf(actual)+1];
 $("seguir").textContent=s?"Siguiente prueba":"Terminar";($("seguir") as HTMLButtonElement).disabled=!r.respuesta;
}
// La hoja recuerda de qué prueba es: el comentario nunca pasa a la siguiente.
let enHoja="";
const soltarComentario=()=>{clearTimeout(escribiendo);if(enHoja&&comentario.value.trim()!==de(enHoja).comentario)guardar(enHoja,{comentario:comentario.value.trim()});};
const cerrarHoja=()=>{soltarComentario();enHoja="";hoja.close();};
$("evaluar").onclick=()=>{if(!actual)return;enHoja=actual.id;pintarHoja();comentario.value=de(enHoja).comentario;hoja.showModal();};
comentario.oninput=()=>{clearTimeout(escribiendo);escribiendo=setTimeout(soltarComentario,700);};
hoja.addEventListener("cancel",soltarComentario);
hoja.addEventListener("click",e=>{if(e.target===hoja)cerrarHoja();});
$("cerrar-hoja").onclick=cerrarHoja;
$("seguir").onclick=()=>{const s=PRUEBAS[PRUEBAS.indexOf(actual!)+1];cerrarHoja();if(s)probar(s);else salir();};
$("repetir").onclick=()=>{cerrarHoja();probar(actual!);};
function salir(){cerrarAviso();for(const q of QUIENES)decir(q,{remo:"visible",si:false});actual=null;document.body.dataset.vista="lista";pintarLista();scrollTo({top:0,behavior:"instant"});$("titulo").focus({preventScroll:true});}
$("salir").onclick=salir;

pintarLista();void conectar();
