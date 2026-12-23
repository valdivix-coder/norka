import {enlacesContacto,type ContextoContacto} from '../core/usecases/contacto';
import {fechaValida} from '../core/usecases/cambiar-tarea';
import {contactoFamilia as m} from '../mensajes/es-CL';
import {diaYMes} from './familia/formato-entendi';
// Aquí y no en cada pantalla: así ningún mensaje sale con la fecha en formato AAAA-MM-DD.
const legible=(plazo:string|null)=>fechaValida(plazo)?diaYMes(plazo):plazo;
/** `nombre` null: el teléfono es de la propia tarea (pediatra, colegio) y no se sabe quién contesta. */
export function mensajeContacto(nombre:string|null,c:ContextoContacto):string{return c.tipo==='perfil'?m.perfil(nombre):c.tipo==='propuesta'?m.propuesta(nombre,c.titulo):m.tarea(nombre,c.titulo,legible(c.plazo));}
export function contactoContextual(nombre:string|null,telefono:string|null,c:ContextoContacto){return enlacesContacto(telefono,mensajeContacto(nombre,c));}
