import {beforeEach,expect,it,vi} from "vitest";
import {readFileSync,readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {examen as t} from "../../src/mensajes/es-CL";
import {copiasDesarrollo} from "../../src/lib/examen/anticopia";
import conocidas from "../../src/lib/examen/huellas-desarrollo.json";
const m=vi.hoisted(()=>({cuenta:vi.fn(),fetch:vi.fn<typeof fetch>()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:m.cuenta}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-local",solicitar:m.fetch})}));
import {sellarExamen,leerSelloExamen,estadoSelloExamen,retirarExamen,ErrorExamen} from "../../src/data/examen-supabase";
import {sellarExamenAccion,retirarExamenAccion} from "../../src/app/familia/examen-acciones";
const id=(n:number)=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const c={url:"https://qa.example.invalid",claveServicio:"qa-local",familiaId:id(1),cuentaId:id(2),solicitar:m.fetch};
const conf={acuerdo:true,sin_ia:true,voz_sin_corregir:true} as const;
const h="a".repeat(64),version="8.1-local";
const inst={formato:1,zona:"America/Santiago",personas:[],integrantes:[],ambitos:[],frases:[]};
const respuesta={huella:h,version_motor:version,instantanea:inst};
beforeEach(()=>{vi.restoreAllMocks();m.cuenta.mockReset().mockResolvedValue(c.cuentaId);m.fetch.mockReset();});
const ok=(v:unknown)=>new Response(JSON.stringify(v),{status:200});
const envio=(n=0)=>JSON.parse(m.fetch.mock.calls[n][1]?.body as string);

it("RPC exactos, sin datos de cliente adicionales",async()=>{
 m.fetch.mockResolvedValueOnce(ok({huella:h,version_motor:version,frases:50,autores:2}));
 await sellarExamen(c,version,conf);
 expect(envio()).toEqual({p_familia:c.familiaId,p_cuenta:c.cuentaId,p_version:version,p_confirmaciones:conf});
 expect(String(m.fetch.mock.calls[0][0])).toBe("https://qa.example.invalid/rest/v1/rpc/sellar_examen");
 expect(m.fetch.mock.calls[0][1]).toMatchObject({method:"POST",cache:"no-store",redirect:"error"});
 m.fetch.mockResolvedValueOnce(ok(null));expect(await estadoSelloExamen(c)).toBeNull();
 m.fetch.mockResolvedValueOnce(ok({huella:h,sellado_en:"2026-12-22",version_motor:version}));
 expect(await estadoSelloExamen(c)).toMatchObject({huella:h});
 m.fetch.mockResolvedValueOnce(ok(respuesta));expect(await leerSelloExamen(c)).toEqual(respuesta);
 m.fetch.mockResolvedValueOnce(ok({frases:50,sellos:1}));expect(await retirarExamen(c)).toEqual({frases:50,sellos:1});
 for(const n of [1,2,3,4])expect(envio(n)).toEqual({p_familia:c.familiaId,p_cuenta:c.cuentaId});
 expect(m.fetch.mock.calls.slice(1).map(x=>String(x[0]).split("/").at(-1))).toEqual(["estado_sello_examen","estado_sello_examen","leer_sello_examen","retirar_examen"]);
});
it.each([["EXAMEN_SELLADO","sellado"],["YA_SELLADO","sellado"],["EXAMEN_INCOMPLETO","incompleto"],["UN_SOLO_AUTOR","un_autor"],["PARTICIPACION_INSUFICIENTE","participacion"],["SIN_CONFIRMAR","confirmar"],["SELLO_ALTERADO","alterado"],["SIN_SELLO","no_disponible"]])("traduce %s sin propagar el cuerpo",async(message,motivo)=>{
 m.fetch.mockResolvedValue(new Response(JSON.stringify({message}),{status:400}));
 await expect(leerSelloExamen(c)).rejects.toEqual(new ErrorExamen(motivo as ConstructorParameters<typeof ErrorExamen>[0]));
});
it.each([null,{},[],{...conf,extra:true},{...conf,acuerdo:false},{sin_ia:true}])("confirmaciones incompletas o extra no llaman al RPC",async(x)=>{
 expect(await sellarExamenAccion(c.familiaId,c.cuentaId,x)).toEqual({ok:false,motivo:"confirmar"});expect(m.fetch).not.toHaveBeenCalled();
});
it("sesión incorrecta no llama",async()=>{
 m.cuenta.mockResolvedValue(id(9));
 expect(await sellarExamenAccion(c.familiaId,c.cuentaId,conf)).toEqual({ok:false,motivo:"sesion"});
 expect(await retirarExamenAccion(c.familiaId,c.cuentaId)).toEqual({ok:false,motivo:"sesion"});expect(m.fetch).not.toHaveBeenCalled();
});
it.each([{...inst,formato:2},{...inst,personas:null},{...inst,frases:null},{...inst,integrantes:null},{...inst,ambitos:null}])("instantánea incompleta falla con categoría",async(instantanea)=>{
 m.fetch.mockResolvedValue(ok({...respuesta,instantanea}));await expect(leerSelloExamen(c)).rejects.toEqual(new ErrorExamen("conexion"));
});
it("registros de sello y retirada contienen solo las claves autorizadas",async()=>{
 const log=vi.spyOn(console,"info").mockImplementation(()=>{});
 m.fetch.mockResolvedValueOnce(ok({huella:h,frases:50,autores:2,version_motor:version})).mockResolvedValueOnce(ok(respuesta));
 const r=await sellarExamenAccion(c.familiaId,c.cuentaId,conf);
 expect(r).toMatchObject({ok:true,sello:{huella:h,version_sello:version,version_motor:version,copiasDesarrollo:0}});
 expect(log).toHaveBeenNthCalledWith(1,"examen_sello",JSON.stringify({huella:h,version_motor:version,frases:0,autores:0,copiasDesarrollo:0}));
 m.fetch.mockResolvedValueOnce(ok({frases:50,sellos:1,extra:"CENTINELA_NO_REGISTRAR"})).mockResolvedValueOnce(ok({conteo:{diaria:0,voz:0,coordinacion:0},propias:[]}));
 expect(await retirarExamenAccion(c.familiaId,c.cuentaId)).toMatchObject({ok:true,estado:{propias:[]}});
 expect(log).toHaveBeenNthCalledWith(2,"examen_retirado",JSON.stringify({frases:50,sellos:1}));
 for(const call of log.mock.calls){const data=JSON.parse(call[1] as string);expect(Object.keys(data)).not.toContain("instantanea");expect(JSON.stringify(data)).not.toContain(c.familiaId);}
});
it("un error inesperado no se registra ni expone",async()=>{
 const log=vi.spyOn(console,"info").mockImplementation(()=>{});m.fetch.mockRejectedValue(new Error("DATO_CENTINELA"));
 expect(await sellarExamenAccion(c.familiaId,c.cuentaId,conf)).toEqual({ok:false,motivo:"conexion"});expect(log).not.toHaveBeenCalled();
});
it("anticopia con placeholder y frase nueva",()=>{
 expect(copiasDesarrollo([{texto:t.placeholder}])).toBe(1);
 expect(copiasDesarrollo([{texto:"qazwsx-qa-independiente-22-12"}])).toBe(0);
});
it("huellas recalculadas idénticas, solo hashes en JSON",()=>{
 const textos=readdirSync("evals").filter(f=>/^desarrollo-.*\.json$/.test(f)||["sintetico-v8-8.json","captura-cl.json"].includes(f)).flatMap(f=>JSON.parse(readFileSync("evals/"+f,"utf8")).casos.map((x:{texto:string})=>x.texto)) as string[];
 textos.push(t.placeholder,...Object.values(t.placeholders),...t.hojas.flatMap(h=>JSON.stringify(h).match(/«[^»]+»/g)??[]).map(x=>x.slice(1,-1)));
 const hs=[...new Set(textos.map(x=>createHash("sha256").update(x.normalize("NFC").toLowerCase().replace(/\s+/g," ").trim()).digest("hex")))].sort();
 expect(conocidas).toEqual(hs);expect(conocidas.every(x=>/^[a-f0-9]{64}$/.test(x))).toBe(true);
});
