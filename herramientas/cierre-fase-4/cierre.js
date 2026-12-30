{
// Una sola persona usa esta página. Guarda en su base privada; si no se puede, en el teléfono y con «Copiar resultado».
const $=id=>document.getElementById(id),crear=(e,c,t)=>{const n=document.createElement(e);if(c)n.className=c;if(t)n.textContent=t;return n;};
const COPIA="cierre-fase-4",CINCO=[1,2,3,4,5].map(n=>"persona-"+n);
const datos={},pendientes=new Set();let base=null,falla=false,cola=Promise.resolve();
const de=id=>datos[id]??{};
const PASOS=[
 {clave:"propuesta",texto:"En Hoy, toque «Resolver» y, en una tarea poco importante, «Proponer a…». Elija a la otra persona, espere 5 segundos y cierre remo.",opciones:[["Ya está","sí"]]},
 {clave:"declinada",texto:"En el otro teléfono, abran Avisos, toquen «Declinar» y esperen 5 segundos.",opciones:[["Ya declinó","sí"]]},
 {clave:"aviso",texto:"¿Le llegó a usted el aviso «Respondieron tu propuesta»? Puede tardar un par de minutos.",opciones:[["Sí, llegó","sí"],["No llegó","no"]]},
 {clave:"acuerdo",texto:"En Equilibrio, toque «Cambiar lo acordado», mueva la barra y proponga. ¿Le llegó el aviso a la otra persona?",opciones:[["Sí, llegó","sí"],["No llegó","no"]]},
 {clave:"igual",texto:"La otra persona lo abre, toca «Declinar» y espera 5 segundos. ¿Lo acordado quedó como estaba?",opciones:[["Sí","sí"],["No","no"]]},
];
const pasoActual=()=>PASOS.findIndex(p=>!de("telefonos")[p.clave]);
const persona=id=>{const {a,b}=de(id);return !a||!b?"":a==="no"||b==="sí"?"no":b==="parecido"?"revisar":"pasa";};

// ---- guardar ----
function guardar(id,cambio){
 datos[id]={...de(id),...cambio};pendientes.add(id);
 try{localStorage.setItem(COPIA,JSON.stringify(datos));}catch{/* queda en memoria */}
 enviar(id);pintar();
}
function enviar(id){
 if(!base)return;
 cola=cola.then(async()=>{if(!pendientes.has(id))return;const v=JSON.stringify(datos[id]);
  try{await base.doc("cierre/"+id).set(JSON.parse(v));falla=false;if(JSON.stringify(datos[id])===v)pendientes.delete(id);}catch{falla=true;}pintarGuardado();});
}
async function conectar(){
 const db=await Promise.resolve(self.claude?.use?.("db")).catch(()=>null);
 if(!db){falla=true;pintarGuardado();return;}
 try{
  // Lo guardado manda, salvo lo que se tocó mientras cargaba.
  for(const d of (await db.collection("cierre").get()).docs)if(!pendientes.has(d.id)&&(d.id==="telefonos"||CINCO.includes(d.id)))datos[d.id]={...d.data()};
  base=db;for(const id of [...pendientes])enviar(id);
 }catch{falla=true;}
 pintar();
}

// ---- dos teléfonos ----
function minutos(){const t=de("telefonos"),m=Math.round((Date.parse(t.avisoEn)-Date.parse(t.declinadaEn))/60000);return !(m>=0)||m>30?"":m<1?" El aviso tardó menos de un minuto.":` El aviso tardó cerca de ${m} minuto${m===1?"":"s"}.`;}
function pintarTelefonos(){
 const t=de("telefonos"),n=pasoActual(),listo=n<0,bien=listo&&t.aviso==="sí"&&t.acuerdo==="sí"&&t.igual==="sí";
 $("puntos").replaceChildren(...PASOS.map((p,i)=>crear("i",listo||i<n?"ya":"")));
 $("paso").textContent=!listo?PASOS[n].texto:bien?`Funciona.${minutos()}`:"Algo no funcionó. Vuelva al chat y lo reviso.";
 $("acciones").replaceChildren(...(listo?[]:PASOS[n].opciones.map(([texto,valor],i)=>{
  const b=crear("button",i?"borde":"principal",texto);b.type="button";
  b.onclick=()=>{guardar("telefonos",{[PASOS[n].clave]:valor,[PASOS[n].clave+"En"]:new Date().toISOString()});$("paso").focus({preventScroll:true});};return b;})));
 $("acciones").hidden=listo;$("cuando").hidden=n!==0;$("atras").hidden=n===0;$("telefonos").toggleAttribute("data-lista",bien);
 return bien;
}
$("atras").onclick=()=>{const n=pasoActual(),p=PASOS[(n<0?PASOS.length:n)-1];if(p){guardar("telefonos",{[p.clave]:null,[p.clave+"En"]:null});$("paso").focus({preventScroll:true});}};

// ---- cinco personas ----
const VISTO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
for(const [i,id] of CINCO.entries()){const li=crear("li"),b=crear("button");b.type="button";b.id="ver-"+id;b.onclick=()=>abrir(i);li.append(b);$("personas").append(li);}
function pintarPersonas(){
 const r=CINCO.map(persona),pasan=r.filter(x=>x==="pasa").length,faltan=r.filter(x=>!x).length,no=r.filter(x=>x==="no").length,dudas=r.filter(x=>x==="revisar").length;
 r.forEach((x,i)=>{const b=$("ver-"+CINCO[i]);b.dataset.r=x;if(x==="pasa")b.innerHTML=VISTO;else b.textContent=String(i+1);
  b.setAttribute("aria-label",`Persona ${i+1}: ${x==="pasa"?"la entendió":x==="no"?"no la entendió":x==="revisar"?"por revisar":"sin respuesta"}`);});
 $("cuenta").textContent=no?`${no===1?"Una persona no la entendió":no+" personas no la entendieron"}. Vuelva al chat: corrijo la pantalla antes de seguir.`
  :dudas?`${dudas===1?"Una respuesta queda":dudas+" respuestas quedan"} por revisar. Vuelva al chat y la${dudas===1?"":"s"} miro.`
  :pasan===5?"La entendieron 5 de 5.":pasan?`La entendieron ${pasan}. Falta${faltan===1?"":"n"} ${faltan}.`:"Todavía no hay audios revisados.";
 $("cinco").toggleAttribute("data-lista",pasan===5);
 return {bien:pasan===5,faltan,no,dudas};
}
let abierta=0;
const PREGUNTAS=[["oa","a",[["Sí","sí"],["No","no"]]],["ob","b",[["No","no"],["Sí","sí"],["Algo parecido","parecido"]]]];
function abrir(i){abierta=i;$("quien").textContent="Persona "+(i+1);$("palabras").value=de(CINCO[i]).palabras??"";pintarHoja();if(!$("hoja").open)$("hoja").showModal();$("hoja").scrollTop=0;$("quien").focus({preventScroll:true});}
function pintarHoja(){
 const id=CINCO[abierta],v=de(id);
 for(const [caja,clave,opciones] of PREGUNTAS)$(caja).replaceChildren(...opciones.map(([texto,valor])=>{
  const b=crear("button","opcion",texto);b.type="button";b.setAttribute("aria-pressed",String(v[clave]===valor));
  b.onclick=()=>{guardar(id,{[clave]:valor,cuando:new Date().toISOString()});pintarHoja();[...$(caja).children].find(x=>x.textContent===texto).focus({preventScroll:true});};return b;}));
 $("dijo").hidden=!(v.a==="no"||v.b==="sí"||v.b==="parecido");
 $("borrar").hidden=!v.a&&!v.b;
 $("sigue").textContent=CINCO.some((x,i)=>i!==abierta&&!persona(x))&&persona(id)?"Siguiente persona":"Listo";
}
let espera;
$("palabras").oninput=()=>{const id=CINCO[abierta],palabras=$("palabras").value.slice(0,500);clearTimeout(espera);datos[id]={...de(id),palabras};try{localStorage.setItem(COPIA,JSON.stringify(datos));}catch{/* queda en memoria */}pendientes.add(id);espera=setTimeout(()=>enviar(id),600);};
$("sigue").onclick=()=>{const n=[1,2,3,4].map(k=>(abierta+k)%5).find(i=>!persona(CINCO[i]));if(n!==undefined&&persona(CINCO[abierta]))abrir(n);else $("hoja").close();};
$("borrar").onclick=()=>{guardar(CINCO[abierta],{a:null,b:null,palabras:""});$("palabras").value="";pintarHoja();$("quien").focus({preventScroll:true});};
$("cerrar").onclick=()=>$("hoja").close();
$("hoja").onclick=e=>{if(e.target===$("hoja"))$("hoja").close();};
$("hoja").addEventListener("close",()=>{for(const id of [...pendientes])enviar(id);$("ver-"+CINCO[abierta]).focus({preventScroll:true});});

// ---- copiar ----
async function copiar(boton,texto){const antes=boton.dataset.texto??=boton.textContent;let bien=true;try{await navigator.clipboard.writeText(texto);}catch{bien=false;}
 boton.textContent=bien?"Copiado":"No se pudo copiar";setTimeout(()=>{boton.textContent=antes;},2000);}
$("mensaje").onclick=()=>copiar($("mensaje"),"Hola, ¿me ayudas con un audio de 2 minutos? En el PDF están la pantalla y tres preguntas cortas. No hay respuestas malas. ¡Gracias!");
$("frase").onclick=()=>copiar($("frase"),"apruebo la fase 4");
$("copiar").onclick=()=>copiar($("copiar"),["Cierre de la fase 4","Teléfonos: "+PASOS.map(p=>`${p.clave} ${de("telefonos")[p.clave]??"—"}`).join(", "),...CINCO.map((id,i)=>`Persona ${i+1}: explicó ${de(id).a??"—"}, nota o castigo ${de(id).b??"—"}${de(id).palabras?`, dijo «${de(id).palabras}»`:""}`)].join("\n"));

// ---- todo junto ----
function pintar(){
 const telefonos=pintarTelefonos(),p=pintarPersonas(),listo=telefonos&&p.bien,falta=[];
 if(!telefonos)falta.push("la prueba entre dos teléfonos");
 if(!p.bien)falta.push(p.faltan?`${p.faltan} audio${p.faltan===1?"":"s"}`:"revisar los audios");
 $("resumen").textContent=listo?"Todo listo. Solo queda su aprobación.":`Falta${falta.length>1||p.faltan>1&&telefonos?"n":""} ${falta.join(" y ")}. Puede hacerlo por partes: se guarda solo.`;
 $("final").textContent=listo?"Escriba en el chat «apruebo la fase 4» y empiezo con la fase 5, que se adelanta a cumpleaños, colegio y celebraciones.":"Se activa cuando las dos partes de arriba estén listas.";
 $("copia-frase").hidden=!listo;$("aprobar").toggleAttribute("data-lista",listo);pintarGuardado();
}
function pintarGuardado(){const hay=Object.keys(datos).length>0;$("guardado").textContent=falla&&hay?"No pude guardar aquí. Copie el resultado y péguelo en el chat.":"";$("respaldo").hidden=!(falla&&hay);}
try{const v=JSON.parse(localStorage.getItem(COPIA)??"{}");for(const id of ["telefonos",...CINCO])if(v[id]&&typeof v[id]==="object")datos[id]=v[id];}catch{/* sin copia */}
pintar();conectar();
}
