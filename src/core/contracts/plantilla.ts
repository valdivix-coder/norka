import {z} from "zod";
import fuente from "./catalogo-plantillas.v1.json";

export const tiposPersonaPlantilla=z.enum(["hija_hijo","mascota","adulto_dependiente","hogar"]);
const ambitos=z.enum(["Salud","Colegio","Pagos y finanzas","Crianza diaria","Hogar","Mascotas","Trámites","Compras"]);
const seguimientos:Record<string,number>={"salud.dentista":6,"mascotas.veterinario":12,"mascotas.antiparasitario":3,"tramites.revision-tecnica":12,"tramites.permiso-circulacion":12};
export const esquemaPlantilla=z.strictObject({
 id:z.string().regex(/^[a-z]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/),titulo:z.string().trim().min(1),ambito:ambitos,
 tipos_persona:z.array(tiposPersonaPlantilla).min(1),requiere_colegio:z.boolean(),
 recurrencia_sugerida:z.strictObject({tipo:z.enum(["diaria","semanal","mensual","anual","cada_n"]),cada:z.number().int().positive(),dias:z.array(z.enum(["lunes","martes","miércoles","jueves","viernes","sábado","domingo"])),dia_mes:z.number().int().min(1).max(31).nullable()}).nullable(),
 minutos_estimados:z.union([z.literal(5),z.literal(15),z.literal(30),z.literal(60),z.literal(120)]),
 seguimiento_meses:z.number().int().positive().nullable(),obligatoria_5_3:z.boolean(),
}).superRefine((p,ctx)=>{
 const error=(message:string)=>ctx.addIssue({code:"custom",message});
 if(new Set(p.tipos_persona).size!==p.tipos_persona.length)error("TIPOS_DUPLICADOS");
 if(p.requiere_colegio&&(p.tipos_persona.length!==1||p.tipos_persona[0]!=="hija_hijo"))error("COLEGIO_TIPO_INVALIDO");
 if(p.seguimiento_meses!==(seguimientos[p.id]??null))error("SEGUIMIENTO_INVALIDO");
 if(p.seguimiento_meses!==null&&p.recurrencia_sugerida!==null)error("SEGUIMIENTO_CON_RECURRENCIA");
});
export const esquemaCatalogoPlantillas=z.strictObject({version:z.literal("1.0"),fuente:z.string().min(1),plantillas:z.array(esquemaPlantilla).length(60)}).superRefine((c,ctx)=>{
 if(new Set(c.plantillas.map(p=>p.id)).size!==c.plantillas.length)ctx.addIssue({code:"custom",message:"IDS_DUPLICADOS"});
});
export type Plantilla=z.infer<typeof esquemaPlantilla>;
export type TipoPersonaPlantilla=z.infer<typeof tiposPersonaPlantilla>;
export const catalogoPlantillas=esquemaCatalogoPlantillas.parse(fuente);

// M1: la fuente validada se comparte, pero ninguna referencia puede cambiarla.
function congelar<T>(valor:T):T{
 if(valor!==null&&typeof valor==="object"){
  for(const hijo of Object.values(valor))congelar(hijo);
  Object.freeze(valor);
 }
 return valor;
}
congelar(catalogoPlantillas);

export const esquemaActivarPlantilla=z.strictObject({
 familiaId:z.uuid(),personaId:z.uuid(),plantillaId:z.string().min(1).max(100),
 responsabilidadId:z.uuid(),modo:z.enum(["yo","otro","sin_titular"]).optional(),paraId:z.uuid().nullable().optional(),
});
export type EntradaActivarPlantilla=z.infer<typeof esquemaActivarPlantilla>;
