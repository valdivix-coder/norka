/* Pantalla pública, sin nombres, sesión ni datos del servidor en caché.
   El contexto identifica exclusivamente el destino de la cola, no autentica.
   La cola IndexedDB usa exactamente las mismas claves que la app. */
(function(){
  "use strict";
  const clave="norka-contexto-captura-v1";
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const $=id=>document.getElementById(id);
  const ayudaConDestino=$("ayuda").textContent;
  const ayudaSinDestino="Puedes capturar ahora. Tus borradores quedan en este teléfono hasta que confirmes su destino al volver a entrar.";
  let ocupada=false,conteo=0;
  function leer(almacen){
    try{
      const c=JSON.parse(window[almacen].getItem(clave)||"null");
      return c&&uuid.test(c.cuentaId)&&uuid.test(c.familiaId)&&Number.isFinite(c.hasta)&&Date.now()<c.hasta?c:null;
    }catch{return null;}
  }
  function actualizarDestino(){
    const pestana=leer("sessionStorage"),persistente=leer("localStorage");
    const familia=location.pathname.split("/")[2];
    const entrada=["/","/cuenta","/cuenta/","/entrar","/entrar/"].includes(location.pathname);
    const coincide=c=>c&&(entrada||c.familiaId===familia);
    const destino=pestana&&persistente&&pestana.cuentaId!==persistente.cuentaId?null:
      (coincide(pestana)?pestana:coincide(persistente)?persistente:null);
    $("ayuda").textContent=destino?ayudaConDestino:ayudaSinDestino;
    return destino;
  }
  const capturas={base:"norka-capturas",almacen:"pendientes"},orden={base:"norka-capturas-orden",almacen:"orden"};
  function abrir({base,almacen}){
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open(base,1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(almacen))r.result.createObjectStore(almacen,{keyPath:"llave"});};
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error("bloqueado"));
    });
  }
  async function operar(modo,hacer,donde=capturas){
    const db=await abrir(donde);
    try{return await new Promise((resolve,reject)=>{
      const tx=db.transaction(donde.almacen,modo),r=hacer(tx.objectStore(donde.almacen));
      tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });}finally{db.close();}
  }
  // Mismo turno y mismo día de Santiago que src/data/cola-capturas-web.ts: se envían en el orden en que se
  // escribieron y «mañana» se cuenta desde el día en que se escribió.
  const diaCaptura=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  async function darTurno(llave){
    try{await operar("readwrite",s=>{
      const r=s.getAll();
      r.onsuccess=()=>{
        if(r.result.some(t=>t.llave===llave))return;
        s.put({llave,secuencia:r.result.reduce((n,t)=>Math.max(n,t.secuencia),0)+1,capturadaEl:diaCaptura()});
      };
      return r;
    },orden);}catch{/* La captura se guarda igual. */}
  }
  const sinDestino={cuentaId:"sin-contexto",familiaId:"sin-contexto"};
  async function contar(){
    const consulta=++conteo;
    const destino=actualizarDestino()??sinDestino;
    const prefijo=destino.cuentaId+":"+destino.familiaId+":";
    const n=await operar("readonly",s=>s.count(IDBKeyRange.bound(prefijo,prefijo+"\uffff")));
    if(consulta!==conteo)return;
    $("pendientes").textContent=n===1?"1 captura por enviar":n+" capturas por enviar";
  }
  function volver(){
    if(ocupada||$("texto").value.trim()){
      $("estado").textContent="Guarda el texto antes de volver.";return;
    }
    if(!navigator.onLine){$("estado").textContent="Todavía no hay conexión.";return;}
    const destino=actualizarDestino();
    if(destino&&location.pathname.split("/")[2]!==destino.familiaId)location.replace("/familia/"+destino.familiaId+"/hoy");else location.reload();
  }
  $("volver").addEventListener("click",volver);
  window.addEventListener("online",()=>{
    // El evento online solo indica conectividad del dispositivo, no del origen.
    // No provocar una recarga automática mientras se reconcilian contextos o borradores.
    $("estado").textContent="Volvió la conexión. Vuelve a tu familia para enviar las capturas.";
  });
  window.addEventListener("storage",e=>{
    if(e.key!==null&&e.key!==clave)return;
    if(e.storageArea===localStorage&&(e.key===null||e.newValue===null)){
      try{sessionStorage.removeItem(clave);}catch{/* no hay contexto de pestaña */}
    }
    void contar().catch(()=>{});
  });
  $("captura").hidden=false;
  contar().catch(()=>{$("estado").textContent="No se pudo abrir el almacenamiento local.";});
  $("form").addEventListener("submit",async e=>{
    e.preventDefault();
    const texto=$("texto").value;
    if(ocupada||!texto.trim())return;
    const destino=actualizarDestino()??sinDestino;
    ocupada=true;$("guardar").disabled=true;
    try{
      const id=crypto.randomUUID(),p={id,texto,origen:"texto",cuentaId:destino.cuentaId,familiaId:destino.familiaId};
      const llave=[p.cuentaId,p.familiaId,p.id].join(":");
      await darTurno(llave);
      await operar("readwrite",s=>s.put({...p,llave}));
      $("texto").value="";$("estado").textContent=destino===sinDestino?"Borrador guardado en este teléfono. Confirma su destino al entrar.":"Guardada en este teléfono. Se enviará cuando sea posible.";
      await contar().catch(()=>{});
    }catch{$("estado").textContent="No se pudo guardar. Conservamos el texto: vuelve a intentarlo.";}
    finally{ocupada=false;$("guardar").disabled=false;}
  });
})();
