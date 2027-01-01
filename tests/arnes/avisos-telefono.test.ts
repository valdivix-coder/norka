import {createDecipheriv,createECDH,createPublicKey,hkdfSync,verify} from "node:crypto";
import {describe,expect,it,vi} from "vitest";
import {esquemaCambiosAvisos,esServicioDeAvisos} from "../../src/core/contracts/avisos-telefono";
import {enSilencio,planificarEnvios,type PendienteTelefono,type PersonaTelefono} from "../../src/core/usecases/avisos-telefono";
import {instanteSantiago} from "../../src/core/usecases/recordatorios";
import {enviarAlTelefono,procesarAvisosTelefono} from "../../src/data/avisos-telefono-supabase";
import {avisosTelefono as textos} from "../../src/mensajes/es-CL";
const u=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const en=(d:string,h:string)=>instanteSantiago(d,h),iso=(d:string,h:string)=>new Date(en(d,h)).toISOString();
const H="2026-12-23"; // miércoles
const propuesta=(n:number,d:string,h:string,x:Partial<PendienteTelefono>={}):PendienteTelefono=>({clave:"aviso:"+u(n),tipo:"propuesta",desde:iso(d,h),nombre:"QA Pablo",titulo:"Veterinario "+n,estado:"enviada",plazoFecha:null,plazoHora:null,tareaId:null,...x});
const recordar=(n:number,d:string,h:string,x:Partial<PendienteTelefono>={}):PendienteTelefono=>propuesta(n,d,h,{clave:"recordatorio:"+u(n),tipo:"recordatorio",nombre:null,estado:null,plazoFecha:d,tareaId:u(n),...x});
type Extra=Partial<Omit<PersonaTelefono,"ajustes">>&{ajustes?:Partial<PersonaTelefono["ajustes"]>};
const persona=(x:Extra={}):PersonaTelefono=>({familiaId:u(1),integranteId:u(2),desde:iso("2026-12-01","10:00"),enviadosHoy:0,programadosHechos:[],dia:{total:0,primera:null},semana:{mias:0,familia:0},pendientes:[],...x,
 ajustes:{propuestas:"telefono",recordatorios:"telefono",tuDia:"telefono",tuSemana:"telefono",horaTuDia:"07:45",horaTuSemana:"19:00",silencioDesde:"21:00",silencioHasta:"07:30",maximo:6,...x.ajustes}});
const plan=(p:PersonaTelefono,d:string,h:string)=>planificarEnvios(p,en(d,h),textos);

describe("4.3 · silencio",()=>{
 it.each([["20:59",false],["21:00",true],["23:59",true],["00:00",true],["07:29",true],["07:30",false]])("de 21:00 a 07:30, a las %s",(h,v)=>expect(enSilencio(h,"21:00","07:30")).toBe(v));
 it("sirve en el mismo día y con ambas horas iguales no existe",()=>{
  expect(enSilencio("14:00","13:00","15:00")).toBe(true);expect(enSilencio("15:00","13:00","15:00")).toBe(false);expect(enSilencio("03:00","08:00","08:00")).toBe(false);
 });
 it("lo que llega de noche espera y sale junto, en un solo aviso, a la mañana",()=>{
  const p=persona({pendientes:[propuesta(1,H,"21:10"),propuesta(2,H,"23:50"),recordar(3,"2026-12-24","06:30")]});
  expect(plan(p,H,"21:10")).toEqual([]);expect(plan(p,"2026-12-24","07:29")).toEqual([]);
  const e=plan(p,"2026-12-24","07:30");
  expect(e).toHaveLength(1);expect(e[0]).toMatchObject({titulo:"Tienes 3 avisos",ruta:`/familia/${u(1)}/avisos`,cuentaMaximo:true});expect(e[0].claves).toHaveLength(3);
 });
 it("si de noche llegó uno solo, abre ese y no una lista",()=>{
  expect(plan(persona({pendientes:[propuesta(1,H,"22:00")]}),"2026-12-24","07:30")[0]).toMatchObject({cuerpo:"QA Pablo te propone hacerte cargo de Veterinario 1",ruta:`/familia/${u(1)}/avisos#aviso-${u(1)}`});
 });
});
describe("4.3 · máximo diario",()=>{
 it("al llegar al máximo no sale nada más ese día y el resto se junta a la mañana siguiente",()=>{
  const pendientes=[propuesta(1,H,"15:00"),propuesta(2,H,"16:00")];
  expect(plan(persona({enviadosHoy:6,pendientes}),H,"16:00")).toEqual([]);
  expect(plan(persona({pendientes}),"2026-12-24","07:30")).toMatchObject([{titulo:"Tienes 2 avisos"}]);
 });
 it("con un cupo y dos grupos sale el primero",()=>{
  const e=plan(persona({enviadosHoy:5,pendientes:[recordar(3,H,"08:00"),propuesta(1,H,"08:00")]}),H,"08:00");
  expect(e).toHaveLength(1);expect(e[0].claves).toEqual(["aviso:"+u(1)]);
 });
 it("los programados no cuentan ni se detienen por el máximo o el silencio",()=>{
  const p=persona({enviadosHoy:6,dia:{total:3,primera:"Cuota de curso"},ajustes:{horaTuDia:"06:00"}});
  expect(plan(p,H,"06:00")).toMatchObject([{cuentaMaximo:false,cuerpo:"Hoy: 3 cosas tuyas. La primera, Cuota de curso.",claves:["dia:"+H]}]);
 });
});
describe("4.3 · agrupación, canales y destino",()=>{
 it("varios recordatorios del mismo minuto van en un solo aviso",()=>{
  expect(plan(persona({pendientes:[recordar(1,H,"08:00"),recordar(2,H,"08:00")]}),H,"08:00")).toMatchObject([{titulo:"2 recordatorios",cuerpo:"Veterinario 1 · Veterinario 2",ruta:`/familia/${u(1)}/hoy`}]);
 });
 it("un recordatorio abre su tarea y dice para cuándo es",()=>{
  const de=(x:Partial<PendienteTelefono>)=>plan(persona({pendientes:[recordar(1,H,"09:00",x)]}),H,"09:00")[0];
  expect(de({plazoHora:"10:00"})).toMatchObject({titulo:"Veterinario 1",cuerpo:"Para hoy a las 10:00",ruta:`/familia/${u(1)}/hoy#tarea-${u(1)}`});
  expect(de({plazoFecha:"2026-12-24"}).cuerpo).toBe("Para mañana");expect(de({plazoFecha:"2026-12-26"}).cuerpo).toBe("Plazo: 26/12");
 });
 it("declinar usa siempre el mismo texto",()=>expect(plan(persona({pendientes:[propuesta(1,H,"12:00",{tipo:"respuesta",estado:"declinada"})]}),H,"12:00")[0]).toMatchObject({titulo:"Te respondieron",cuerpo:"Por ahora, Veterinario 1 sigue como estaba."}));
 it.each([["acuerdo","QA Pablo",{titulo:"Cambiar el reparto",cuerpo:"QA Pablo propone cambiar lo acordado. Rige cuando todos acepten."}],
  ["acuerdo_vigente",null,{titulo:"Equilibrio",cuerpo:"El nuevo acuerdo del reparto ya rige."}],["acuerdo_declinado",null,{titulo:"Equilibrio",cuerpo:"El reparto sigue como estaba acordado."}]] as const)(
  "«Cambiar lo acordado» (%s) abre donde se responde o su aviso, y sigue el canal, el silencio y el máximo de las propuestas",(tipo,nombre,texto)=>{
  const pendientes=[propuesta(1,H,"12:00",{tipo,nombre,titulo:null,estado:null})];
  expect(plan(persona({pendientes}),H,"12:00")).toEqual([{claves:["aviso:"+u(1)],cuentaMaximo:true,duraSegundos:43200,ruta:tipo==="acuerdo"?`/familia/${u(1)}/equilibrio#acuerdo`:`/familia/${u(1)}/avisos#aviso-${u(1)}`,...texto}]);
  expect(plan(persona({pendientes,ajustes:{propuestas:"solo_app"}}),H,"12:00")).toEqual([]);expect(plan(persona({pendientes,enviadosHoy:6}),H,"12:00")).toEqual([]);
  expect(plan(persona({pendientes}),H,"21:30")).toEqual([]);
 });
 it("solo una propuesta suelta se responde desde el propio aviso",()=>{
  const de=(l:PendienteTelefono[])=>plan(persona({pendientes:l}),H,"12:00")[0].botones;
  expect(de([propuesta(1,H,"12:00")])).toEqual([{action:"aceptar",title:"Aceptar"},{action:"declinar",title:"Declinar"}]);
  for(const l of [[propuesta(1,H,"12:00"),propuesta(2,H,"12:00")],[propuesta(1,H,"12:00",{tipo:"acuerdo",titulo:null,estado:null})],[recordar(1,H,"12:00")]])expect(de(l)).toBeUndefined();
 });
 it.each(["solo_app","apagado"] as const)("con «%s» no llega nada al teléfono",canal=>{
  const p=persona({dia:{total:1,primera:"QA"},pendientes:[propuesta(1,H,"08:00"),recordar(2,H,"08:00")],ajustes:{propuestas:canal,recordatorios:canal,tuDia:canal}});
  expect(plan(p,H,"08:00")).toEqual([]);
 });
});
describe("4.3 · horas programadas",()=>{
 const p=(x:Extra={})=>persona({dia:{total:1,primera:"QA"},semana:{mias:2,familia:5},...x});
 it.each([["07:44",0],["07:45",1],["09:44",1],["09:45",0]])("«Tu día» a las %s",(h,n)=>expect(plan(p(),H,h)).toHaveLength(n));
 it("no se repite, no sale sin tareas y no sale si el teléfono se activó después",()=>{
  expect(plan(p({programadosHechos:["dia:"+H]}),H,"07:45")).toEqual([]);expect(plan(p({dia:{total:0,primera:null}}),H,"07:45")).toEqual([]);
  expect(plan(p({desde:iso(H,"08:00")}),H,"08:01")).toEqual([]);
 });
 it("«Tu semana» sale solo el domingo",()=>{
  expect(plan(p(),H,"19:00")).toEqual([]);
  expect(plan(p(),"2026-12-27","19:00")).toMatchObject([{titulo:"Tu semana",cuerpo:"2 cosas tuyas, 5 de la familia.",claves:["semana:2026-12-27"]}]);
 });
 it("respeta la hora de la familia al cambiar el horario de invierno y verano",()=>{
  for(const d of ["2026-04-04","2026-04-05","2026-09-05","2026-09-06"])expect(plan(p({desde:iso("2026-01-01","10:00")}),d,"07:45").some(e=>e.claves[0]==="dia:"+d),d).toBe(true);
 });
});

describe("4.3 · direcciones y datos",()=>{
 it.each(["https://web.push.apple.com/QA","https://fcm.googleapis.com/fcm/send/QA","https://updates.push.services.mozilla.com/wpush/v2/QA","https://wns2-qa.notify.windows.com/w/"])("acepta %s",d=>expect(esServicioDeAvisos(d)).toBe(true));
 it.each(["http://web.push.apple.com/","https://169.254.169.254/","https://web.push.apple.com.qa.invalid/","https://qa.invalid/web.push.apple.com","https://a@web.push.apple.com/","https://web.push.apple.com:8443/","QA"])("rechaza %s",d=>expect(esServicioDeAvisos(d)).toBe(false));
 it("valida los ajustes",()=>{
  for(const v of [{maximo:6},{silencio_desde:"22:15"},{propuestas:"solo_app"},{permiso_visto:true}])expect(esquemaCambiosAvisos.safeParse(v).success).toBe(true);
  for(const v of [{},{maximo:0},{maximo:21},{hora_tu_dia:"24:00"},{propuestas:"apagado"},{tu_dia:"solo_app"},{permiso_visto:false},{otro:1}])expect(esquemaCambiosAvisos.safeParse(v).success).toBe(false);
 });
});

// Un «teléfono» de prueba descifra lo enviado con su propia clave, sin la librería que lo cifró (RFC 8188 y 8291).
const servidor=createECDH("prime256v1");servidor.generateKeys();
const claves={publica:servidor.getPublicKey("base64url"),privada:servidor.getPrivateKey("base64url").padStart(43,"A"),contacto:"https://qa.invalid"};
const equipo=createECDH("prime256v1");equipo.generateKeys();const auth=Buffer.alloc(16,7);
const telefono={id:u(5),endpoint:"https://web.push.apple.com/QA",p256dh:equipo.getPublicKey("base64url"),auth:auth.toString("base64url")};
function abrir(c:Buffer):unknown{
 const sal=c.subarray(0,16),remota=c.subarray(21,21+c[20]),texto=c.subarray(21+c[20]);
 const ikm=Buffer.from(hkdfSync("sha256",equipo.computeSecret(remota),auth,Buffer.concat([Buffer.from("WebPush: info\0"),equipo.getPublicKey(),remota]),32));
 const llave=Buffer.from(hkdfSync("sha256",ikm,sal,"Content-Encoding: aes128gcm\0",16)),nonce=Buffer.from(hkdfSync("sha256",ikm,sal,"Content-Encoding: nonce\0",12));
 const d=createDecipheriv("aes-128-gcm",llave,nonce);d.setAuthTag(texto.subarray(-16));
 const claro=Buffer.concat([d.update(texto.subarray(0,-16)),d.final()]);
 return JSON.parse(claro.subarray(0,claro.lastIndexOf(2)).toString("utf8"));
}
const envio={claves:["aviso:"+u(1)],cuentaMaximo:true,titulo:"Te proponen algo",cuerpo:"QA Ñandú",ruta:`/familia/${u(1)}/avisos`,duraSegundos:60};
describe("4.3 · envío Web Push",()=>{
 it("cifra para ese teléfono y firma con la clave de remo",async()=>{
  const red=vi.fn<typeof fetch>(async()=>new Response(null,{status:201}));
  expect(await enviarAlTelefono(telefono,envio,claves,red)).toBe("enviado");
  const [destino,o]=red.mock.calls[0],h=new Headers(o!.headers);
  expect(String(destino)).toBe(telefono.endpoint);expect(h.get("content-encoding")).toBe("aes128gcm");expect(h.get("ttl")).toBe("60");
  const cuerpo=Buffer.from(o!.body as Uint8Array);
  expect(cuerpo.includes("Ñandú")).toBe(false);expect(abrir(cuerpo)).toEqual({titulo:envio.titulo,cuerpo:envio.cuerpo,ruta:envio.ruta,etiqueta:envio.claves[0]});
  const jwt=/t=([^,]+)/.exec(h.get("authorization")!)![1],[a,b,f]=jwt.split("."),k=servidor.getPublicKey();
  const llave=createPublicKey({format:"jwk",key:{kty:"EC",crv:"P-256",x:k.subarray(1,33).toString("base64url"),y:k.subarray(33).toString("base64url")}});
  expect(verify("sha256",Buffer.from(a+"."+b),{key:llave,dsaEncoding:"ieee-p1363"},Buffer.from(f,"base64url"))).toBe(true);
  expect(JSON.parse(Buffer.from(b,"base64url").toString())).toMatchObject({aud:"https://web.push.apple.com",sub:claves.contacto});
 });
 it.each([[404,"caducado"],[410,"caducado"],[429,"fallido"],[500,"fallido"]])("respuesta %i es %s",async(status,r)=>expect(await enviarAlTelefono(telefono,envio,claves,async()=>new Response(null,{status}))).toBe(r));
 it("sin red es fallido y a una dirección ajena no llama",async()=>{
  expect(await enviarAlTelefono(telefono,envio,claves,async()=>{throw new Error("red");})).toBe("fallido");
  const red=vi.fn<typeof fetch>();expect(await enviarAlTelefono({...telefono,endpoint:"https://qa.invalid/"},envio,claves,red)).toBe("caducado");expect(red).not.toHaveBeenCalled();
 });
});
describe("4.3 · pasada del proceso",()=>{
 const p=persona({pendientes:[]}),a=p.ajustes;
 const fila={familia_id:u(1),integrante_id:u(2),desde:p.desde,propuestas:a.propuestas,recordatorios:a.recordatorios,tu_dia:a.tuDia,tu_semana:a.tuSemana,hora_tu_dia:a.horaTuDia,hora_tu_semana:a.horaTuSemana,silencio_desde:a.silencioDesde,silencio_hasta:a.silencioHasta,maximo:6,
  enviados_hoy:0,programados_hechos:[],telefonos:[telefono,{...telefono,id:u(6)}],dia:p.dia,semana:p.semana,pendientes:[{clave:"aviso:"+u(1),tipo:"propuesta",desde:iso(H,"12:00"),nombre:"QA",titulo:"QA",estado:"enviada",plazo_fecha:null,plazo_hora:null,tarea_id:null}]};
 const correr=async(reserva:boolean,r:("enviado"|"caducado"|"fallido")[],soloFamilia?:string)=>{
  const llamadas:[string,Record<string,unknown>][]=[],cola=[...r],enviar=vi.fn(async()=>cola.shift()!);
  const solicitar:typeof fetch=async(url,o)=>{const f=String(url).split("/").pop()!;llamadas.push([f,JSON.parse(String(o!.body))]);
   return f==="cerrar_envio"?new Response(null,{status:204}):Response.json(f==="reservar_envio"?reserva:[fila]);};
  return {r:await procesarAvisosTelefono({url:"https://qa.invalid",claveServicio:"qa",solicitar},en(H,"12:00"),claves,textos,enviar,soloFamilia),llamadas,enviar};
 };
 it("reserva antes de enviar, basta un teléfono y retira el que ya no existe",async()=>{
  const {r,llamadas}=await correr(true,["enviado","caducado"]);
  expect(r).toEqual({enviados:1,fallidos:0});expect(llamadas.map(x=>x[0])).toEqual(["leer_pendientes_telefono","reservar_envio","cerrar_envio"]);
  expect(llamadas[2][1]).toMatchObject({p_enviado:true,p_caducadas:[u(6)],p_grupo:llamadas[1][1].p_grupo});
 });
 it("la lectura de la base acepta un cambio de acuerdo y lo envía",async()=>{
  const antes=fila.pendientes;fila.pendientes=[{...antes[0],tipo:"acuerdo",titulo:null,estado:null} as unknown as typeof antes[0]];
  try{const {r,enviar}=await correr(true,["enviado","enviado"]);expect(r.enviados).toBe(1);expect(enviar).toHaveBeenCalledWith(expect.anything(),expect.objectContaining({titulo:"Cambiar el reparto"}),claves);}
  finally{fila.pendientes=antes;}
 });
 it("al instante solo atiende a la familia que lo pidió",async()=>{
  expect((await correr(true,["enviado","enviado"],u(1))).r).toEqual({enviados:1,fallidos:0});
  const {r,llamadas}=await correr(true,[],u(9));expect(r).toEqual({enviados:0,fallidos:0});expect(llamadas.map(x=>x[0])).toEqual(["leer_pendientes_telefono"]);
 });
 it("si otra pasada ya lo tomó, no envía",async()=>{const {r,enviar}=await correr(false,[]);expect(r).toEqual({enviados:0,fallidos:0});expect(enviar).not.toHaveBeenCalled();});
 it("si ninguno lo recibió, queda para reintentar",async()=>expect((await correr(true,["fallido","fallido"])).llamadas[2][1]).toMatchObject({p_enviado:false}));
});
describe("5.4 · «Se viene» al teléfono",()=>{
 const s=propuesta(7,H,"06:00",{clave:"sugerencia:"+u(7),tipo:"sugerencia",nombre:null,titulo:"Se viene Navidad (25 de diciembre). Tengo el plan listo.",estado:null,objetoId:u(8)});
 it("sale al terminar el silencio y lleva directo a su plan",()=>{
  const p=persona({pendientes:[s],ajustes:{sugerencias:"telefono"}});
  expect(plan(p,H,"06:30")).toEqual([]);
  expect(plan(p,H,"07:30")).toMatchObject([{titulo:"Se viene",cuerpo:"Se viene Navidad (25 de diciembre). Tengo el plan listo.",ruta:`/familia/${u(1)}/hoy#se-viene-${u(8)}`,cuentaMaximo:true,claves:["sugerencia:"+u(7)]}]);
 });
 it("respeta el máximo diario y «Solo en la app»",()=>{
  expect(plan(persona({pendientes:[s],enviadosHoy:6,ajustes:{sugerencias:"telefono"}}),H,"07:30")).toEqual([]);
  expect(plan(persona({pendientes:[s],ajustes:{sugerencias:"solo_app"}}),H,"07:30")).toEqual([]);expect(plan(persona({pendientes:[s]}),H,"07:30")).toEqual([]);
 });
});
