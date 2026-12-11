import {enlacesContacto,type ContextoContacto} from '../core/usecases/contacto';
import {contactoFamilia as m} from '../mensajes/es-CL';
export function mensajeContacto(nombre:string,c:ContextoContacto):string{return c.tipo==='perfil'?m.perfil(nombre):c.tipo==='propuesta'?m.propuesta(nombre,c.titulo):m.tarea(nombre,c.titulo,c.plazo);}
export function contactoContextual(nombre:string,telefono:string|null,c:ContextoContacto){return enlacesContacto(telefono,mensajeContacto(nombre,c));}
