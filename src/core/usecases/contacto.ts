/** Contacto explícito: produce enlaces, nunca envía mensajes ni interpreta datos. */
export type ContextoContacto=
 |{tipo:'perfil'}
 |{tipo:'tarea';titulo:string;plazo:string|null}
 |{tipo:'propuesta';titulo:string};
export function telefonoContacto(valor:string|null):string|null {
 if(valor===null)return null;
 const limpio=valor.replace(/[\s().-]/g,'');
 if(limpio.startsWith('+569')&&!/^\+569\d{8}$/.test(limpio))return null;
 return /^\+[1-9]\d{7,14}$/.test(limpio)?limpio:null;
}
export function enlacesContacto(telefono:string|null,mensaje:string):{tel:string;whatsapp:string}|null {
 const n=telefonoContacto(telefono);if(!n)return null;
 return {tel:`tel:${n}`,whatsapp:`https://wa.me/${n.slice(1)}?text=${encodeURIComponent(mensaje)}`};
}
