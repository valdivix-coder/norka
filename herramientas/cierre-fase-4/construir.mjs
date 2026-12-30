// Arma la página: node herramientas/cierre-fase-4/construir.mjs <carpeta de salida>. Copia el logotipo de la marca y las letras de probar-remo.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=resolve(aqui,"../.."),salida=resolve(process.argv[2]??join(aqui,"salida"));mkdirSync(salida,{recursive:true});
const logo=readFileSync(join(raiz,"src/components/marca/logotipo.svg"),"utf8").replace(/LETRAS/g,"#F4F2FF").replace(/TRAZO/g,"#A594FF").replace(/PUNTO/g,"#C8F135");
writeFileSync(join(salida,"index.html"),readFileSync(join(aqui,"index.html"),"utf8").replace("LOGOTIPO",()=>logo));
copyFileSync(join(aqui,"cierre.js"),join(salida,"cierre.js"));
const letra=(familia,peso,archivo)=>`@font-face{font-family:${familia};font-weight:${peso};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(raiz,"herramientas/probar-remo",archivo)).toString("base64")}) format("woff2")}`;
writeFileSync(join(salida,"fuentes.css"),letra("Figtree","300 900","figtree.woff2")+letra("'Bricolage Grotesque'","200 800","bricolage.woff2"));
