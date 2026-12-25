// Marca.tsx lee sus SVG del disco. Aquí van incluidos, sin tocarlos.
import logotipo from "../../../src/components/marca/logotipo.svg?raw";
import horizonte from "../../../src/components/marca/isotipo-horizonte.svg?raw";
import reducido from "../../../src/components/marca/isotipo-reducido.svg?raw";
const svg:Record<string,string>={"logotipo.svg":logotipo,"isotipo-horizonte.svg":horizonte,"isotipo-reducido.svg":reducido};
export const join=(...partes:string[])=>partes.join("/");
export const readFileSync=(ruta:string)=>svg[ruta.split("/").at(-1)!];
