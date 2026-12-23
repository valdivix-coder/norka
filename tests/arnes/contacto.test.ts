import {describe,it,expect} from 'vitest';
import {telefonoContacto,type ContextoContacto} from '../../src/core/usecases/contacto';
import {mensajeContacto,contactoContextual as enlacesContacto} from '../../src/lib/contacto';
describe('3.10 contacto explícito por contexto',()=>{
 const nombre='Ángela “Sol”',telefono='+56912345678';
 const casos:[ContextoContacto,string][]=[
  [{tipo:'perfil'},'Hola Ángela “Sol”'],
  [{tipo:'tarea',titulo:'Llamar a “Tía”',plazo:'11 de diciembre'},'Hola Ángela “Sol”, te escribo por “Llamar a “Tía”” (11 de diciembre).'],
  [{tipo:'tarea',titulo:'Llamar a “Tía”',plazo:null},'Hola Ángela “Sol”, te escribo por “Llamar a “Tía””.'],
  [{tipo:'propuesta',titulo:'Preparar colación'},'Hola Ángela “Sol”, te propuse “Preparar colación” en remo.'],
 ];
 for(const [contexto,mensaje] of casos)it(`enlaces y texto exactos: ${contexto.tipo}${contexto.tipo==='tarea'?String(contexto.plazo):''}`,()=>{
  expect(mensajeContacto(nombre,contexto)).toBe(mensaje);
  const enlaces=enlacesContacto(nombre,telefono,contexto)!;
  expect(enlaces.tel).toBe('tel:+56912345678');
  expect(enlaces.whatsapp).toBe('https://wa.me/56912345678?text='+encodeURIComponent(mensaje));
  expect(new URL(enlaces.whatsapp).searchParams.get('text')).toBe(mensaje);
 });
 it('sin teléfono no inventa enlaces: la pantalla debe ofrecer pedir el número',()=>{for(const [contexto] of casos)expect(enlacesContacto(nombre,null,contexto)).toBeNull();});
 it('normaliza números guardados y rechaza esquemas, extensiones y valores ambiguos',()=>{expect(telefonoContacto('+56 9 1234 5678')).toBe(telefono);for(const n of ['javascript:alert(1)','56912345678','+56912345678?text=x','+56912345678\nX',''])expect(telefonoContacto(n)).toBeNull();});
 // A5-7: el plazo llega de la base como AAAA-MM-DD y el teléfono de la propia tarea no tiene nombre.
 it.each([
  ['Ana','2026-12-20','Hola Ana, te escribo por “Control” (20 de diciembre).'],
  ['Ana','2027-01-01','Hola Ana, te escribo por “Control” (1 de enero).'],
  [null,'2026-12-20','Hola, te escribo por “Control” (20 de diciembre).'],
  [null,null,'Hola, te escribo por “Control”.'],
 ])('desde una tarea, con nombre %s y plazo %s',(nombre,plazo,mensaje)=>{
  expect(new URL(enlacesContacto(nombre,telefono,{tipo:'tarea',titulo:'Control',plazo})!.whatsapp).searchParams.get('text')).toBe(mensaje);
 });
});
