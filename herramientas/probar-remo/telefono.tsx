import {mostrarTelefono} from "./entorno";
import {useEffect,useState} from "react";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import "@/app/tokens.css";
import {CalmaVacia} from "@/components/interfaz/CalmaVacia";
import {MarcaDelTema} from "@/components/interfaz/MarcaDelTema";
import {Boton,Vacio} from "@/components/interfaz/Elementos";
import {AvisosFamilia,useAvisos} from "@/components/familia/AvisosFamilia";
import {ContactosFamilia} from "@/components/familia/ContactoFamilia";
import {PantallaAvisos} from "@/components/familia/PantallaAvisos";
import {PantallaEquilibrio} from "@/components/familia/PantallaEquilibrio";
import {PantallaRealVacia} from "@/components/familia/PantallaReal";
import {PlantillasFamilia} from "@/components/familia/PlantillasFamilia";
import {Marco} from "@/components/recorrido/MarcoRecorrido";
import {interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import {fijarVuelta,recibir} from "./puente";
import type {Pagina} from "./servidor";
import {empezar,router as enrutador,useRouter,useVista} from "./sustitutos/navegacion";

const FUERA="Esta parte no está en la prueba.";
function Contenido({pagina}:{pagina:Pagina}){
 const router=useRouter(),{marco}=pagina;
 switch(pagina.pantalla){
  case "hoy":return <PantallaRealVacia pantalla="hoy" familiaId={marco.familiaId} personas={[]} hoy={pagina.hoy} calma={<CalmaVacia/>}/>;
  case "equilibrio":return <PantallaEquilibrio familiaId={marco.familiaId} datos={pagina.equilibrio}/>;
  case "avisos":return <PantallaAvisos/>;
  case "plantillas":return <PlantillasFamilia {...pagina.plantillas}/>;
  case "actividad":return <PantallaRealVacia pantalla="actividad" familiaId={marco.familiaId} personas={[]}/>;
  default:return <Vacio tipo="familia" titulo={FUERA}><Boton principal onClick={()=>router.push(`/familia/${marco.familiaId}/hoy`)}>{mi.volverHoy}</Boton></Vacio>;
 }
}
function ConMarco({pagina}:{pagina:Pagina}){
 const {marco}=pagina,sinLeer=useAvisos().bandeja?.sinLeer??0,[aviso,avisar]=useState("");
 useEffect(()=>{if(!aviso)return;const r=setTimeout(()=>avisar(""),3000);return()=>clearTimeout(r);},[aviso]);
 useEffect(()=>{parent.postMessage({remo:"sinLeer",sinLeer},"*");},[sinLeer]);
 return <Marco sinLeer={sinLeer} baseRuta={`/familia/${marco.familiaId}`} nombrePerfil={marco.nombre} colorPerfil={marco.color} logotipo={<MarcaDelTema pieza="logotipo"/>} isotipo={<MarcaDelTema pieza="isotipo"/>}
  abrirCaptura={()=>avisar(FUERA)}>
  {aviso&&<p role="status" className={`${s.aviso} ${s.avisoCaptura}`}>{aviso}</p>}
  <Contenido key={pagina.pantalla} pagina={pagina}/>
 </Marco>;
}
function Telefono(){
 const vista=useVista();
 if(!vista)return null;
 const {marco}=vista.pagina;
 return <ContactosFamilia familiaId={marco.familiaId} cuentaId={marco.cuentaId} yoId={marco.yo} personas={marco.personas}>
  <AvisosFamilia familiaId={marco.familiaId} cuentaId={marco.cuentaId} conTelefono={false} inicial={marco.bandeja} integrantes={marco.personas}><ConMarco pagina={vista.pagina}/></AvisosFamilia>
 </ContactosFamilia>;
}
addEventListener("message",e=>{
 if(e.source!==parent)return;
 const m=e.data;
 if(m?.remo==="respuesta")recibir(m);
 // `null` desmonta la pantalla anterior antes de empezar: lo que quedó pendiente es de la vuelta pasada.
 if(m?.remo==="empezar"){globalThis.__guardado.clear();flushSync(()=>raiz.render(null));fijarVuelta(m.vuelta);empezar(m.ruta);raiz.render(<Telefono key={m.vuelta}/>);}
 if(m?.remo==="visible"){mostrarTelefono(m.si);if(m.si)enrutador.refresh();}
 if(m?.remo==="ir")enrutador.push(m.ruta);
});
const raiz=createRoot(document.getElementById("telefono")!);
parent.postMessage({remo:"listo"},"*");
