// Arma la página: node herramientas/probar-remo/construir.mjs <carpeta de salida>
// Usa las pantallas de src/ sin modificarlas; solo reemplaza Next, las acciones de servidor y el disco.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {build} from "vite";
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=resolve(aqui,"../.."),salida=resolve(process.argv[2]??join(aqui,"salida")),s=n=>join(aqui,"sustitutos",n);
mkdirSync(salida,{recursive:true});
const remo={name:"remo",enforce:"pre",
 resolveId(id){
  if(id==="next/navigation")return s("navegacion.ts");
  if(id==="next/link")return s("enlace.tsx");
  if(id==="node:fs"||id==="node:path")return s("archivos.ts");
  if(/\/app\/.*acciones$/.test(id))return s("acciones.ts");
  if(id==="./MarcoReal")return s("marco.ts");
 },
 transform(codigo,id){
  if(!id.startsWith(join(raiz,"src"))||!/\.tsx?$/.test(id))return;
  return codigo.replaceAll("window.history.replaceState(","globalThis.__ruta.reemplazar(").replaceAll("window.history.state","null").replaceAll("window.location","globalThis.__ruta")
   .replace(/(?<![\w.$])location\.(pathname|search|hash|href|reload)/g,"globalThis.__ruta.$1").replace(/(?<![\w.$])localStorage\./g,"globalThis.__guardado.");
 }};
const una=(entrada,nombre)=>build({configFile:false,root:raiz,logLevel:"error",publicDir:false,plugins:[remo],resolve:{alias:{"@":join(raiz,"src")}},
 define:{"process.env.NODE_ENV":'"production"'},oxc:{jsx:{runtime:"automatic"}},
 build:{outDir:salida,emptyOutDir:false,minify:true,cssMinify:true,target:"es2022",lib:{entry:join(aqui,entrada),formats:["iife"],name:"remo_"+nombre,fileName:()=>nombre+".js",cssFileName:nombre}}});
await Promise.all([una("telefono.tsx","telefono"),una("guia.ts","guia")]);
copyFileSync(join(aqui,"telefono.html"),join(salida,"telefono.html"));
// Los SVG de la marca se copian tal cual, solo con los colores de la tabla 3.6 (fondo noche).
const marca=n=>readFileSync(join(raiz,"src/components/marca",n),"utf8").replace(/LETRAS|VELA/g,"#F4F2FF").replace(/TRAZO|CASCO/g,"#A594FF").replace(/PUNTO|HORIZONTE/g,"#C8F135");
const volver=/volver:\s*"([^"]+)"/.exec(readFileSync(join(raiz,"src/components/Icono.tsx"),"utf8"))[1];
writeFileSync(join(salida,"index.html"),readFileSync(join(aqui,"index.html"),"utf8").replace("LOGOTIPO",()=>marca("logotipo.svg")).replace("ISOTIPO",()=>marca("isotipo-horizonte.svg")).replace('d="VOLVER"',()=>`d="${volver}"`));
const fuente=(familia,peso,archivo)=>`@font-face{font-family:${familia};font-weight:${peso};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(aqui,archivo)).toString("base64")}) format("woff2")}`;
writeFileSync(join(salida,"fuentes.css"),fuente("Figtree","300 900","figtree.woff2")+fuente("'Bricolage Grotesque'","200 800","bricolage.woff2"));
