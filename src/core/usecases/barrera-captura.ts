// Adenda A4 (V8-4.1, dictamen S-10 D1, D4 y D5): decide si el plan local se aplica solo o si la captura queda «Por revisar».
// No cambia el motor local: lee su salida y el texto. Ante la duda no aplica nada; la captura original ya está guardada.
import type { ElementoLocal } from "./entender-cl";
import type { ContextoComprension } from "./comprension";

export type MotivoRevision = "consulta" | "hecho" | "cambio" | "nota" | "negacion" | "destinatario" | "rectificacion" | "limite";
type Contexto = Pick<ContextoComprension, "autorId" | "integrantes">;

// Minúsculas sin tildes; conserva la puntuación para reconocer comas y signos.
const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const palabra = (s: string) => "(?<![a-z0-9])" + escapar(s) + "(?![a-z0-9])";
const articulo = "(?:(?:el|la) )?";

const CONSULTA = /^¿|\?\s*$/;
// 8.1: por voz la pregunta llega sin signos («a qué hora era la reunión»).
const CONSULTA_VOZ = /^(?:a |en |para )?(?:que hora (?:era|es|son|fue|sera)|cuando (?:era|es|fue|sera|toca|vence)|donde (?:esta|estan|quedo|deje|dejaste|dejamos|guarde)|cuanto (?:era|es|sale|cuesta|costo|fue))(?![a-z])/;
const HECHO_ESTADO = /^ya (?:esta|estan) (?:list|pagad|hech|comprad|firmad|enviad)/;
const HECHO = /^(?:ya\s+\p{L}+(?:é|ó|amos|aron|ieron|imos|aste|iste)|ayer)(?=[\s,.;:!]|$)/iu;
const CAMBIO = [
  /^marca(?:r|la|lo)? (?:como )?(?:hech|list|termin)/,
  /^(?:cambia|mueve|cancela|anula|borra|elimina|posterga|reprograma)(?:r)? (?:la|el|lo|las|los) (?:tarea|cita|hora|control|recordatorio|pendiente|reunion|turno)s?(?![a-z])/,
];
const NOTA = /^(?:(?:guarda|anota|apunta|toma)(?:r)? (?:una )?nota(?![a-z])|nota ?:|(?:anot|apunt|registr)(?:a|ar|en|e) que(?![a-z]))/;
const NO_OLVIDAR = /^no (?:te |se )?olvid/;
const TITULO_RECTIFICA = /^(?:ah,? )?(?:olvida(?:lo)?|borra|cancela|cambia|deja(?:lo)?|lo (?:primero|segundo|tercero|ultimo|anterior)|mejor|perdon|digo|corrijo)(?![a-z])/;
const RECTIFICA_INTERNA = /, ?(?:no|mejor|perdon|digo),? /;

function nombres(c: Contexto) {
  return c.integrantes.filter(i => i.id !== c.autorId).map(i => ({ id: i.id, nombres: [i.nombre, ...i.apodos].map(plano).filter(n => /[a-z0-9]/.test(n)) }));
}
// Un integrante que no es el autor aparece como sujeto, destinatario o vocativo del mensaje.
function mencionado(texto: string, nombre: string) {
  const n = palabra(nombre);
  return [
    new RegExp("^" + articulo + n),
    new RegExp("(?<![a-z0-9])que " + articulo + n),
    new RegExp(n + " ?,"),
    new RegExp("(?<![a-z0-9])(?:pidele|dile|avisale|recuerdale|encargale|preguntale) a " + articulo + n),
    new RegExp("(?<![a-z0-9])a " + articulo + n + " que(?![a-z0-9])"),
  ].some(r => r.test(texto));
}

export function motivoRevision(texto: string, plan: readonly ElementoLocal[], c: Contexto): MotivoRevision | null {
  const crudo = texto.trim(), t = plano(texto), titulos = plan.map(e => plano(e.titulo));
  if (CONSULTA.test(crudo) || CONSULTA_VOZ.test(t)) return "consulta";
  if (HECHO.test(crudo) || HECHO_ESTADO.test(t)) return "hecho";
  if (CAMBIO.some(r => r.test(t))) return "cambio";
  if (NOTA.test(t)) return "nota";
  if (/^no /.test(t) && !NO_OLVIDAR.test(t) && titulos.some(x => /^no /.test(x))) return "negacion";
  // El motor vuelve a la captura entera con más de diez instrucciones: no se colapsan sin avisar.
  if (plan.some(e => /[;\n]/.test(e.titulo))) return "limite";
  if (titulos.some(x => TITULO_RECTIFICA.test(x) || RECTIFICA_INTERNA.test(x))) return "rectificacion";
  for (const i of nombres(c)) if (i.nombres.some(n => mencionado(t, n)) && !plan.some(e => e.dirigida_a_id === i.id)) return "destinatario";
  return null;
}

// Montos escritos con cifras: «35 lucas», «35 mil», «$35.000», «35.000». Las cifras en palabras y «y media» no se confirman.
function montosConCifras(texto: string): number[] {
  const salida: number[] = [];
  for (const m of plano(texto).matchAll(/(\$ ?)?(?<![\d.])(\d{1,3}(?:\.\d{3})+|\d+)(?: ?(lucas?|lukas?|mil)(?![a-z]))?(?! ?y medi)/g)) {
    const n = Number(m[2].replace(/\./g, ""));
    if (m[3]) salida.push(n * 1000); else if (m[1] || m[2].includes(".") || n >= 1000) salida.push(n);
  }
  return salida;
}

// Lo que se aplica no muestra un monto que el texto no respalda con cifras, y una hora dudosa deja la tarea «Por revisar».
export function planSeguro(texto: string, plan: readonly ElementoLocal[]): ElementoLocal[] {
  const montos = montosConCifras(texto);
  return plan.map(e => ({
    ...e, dudas: [...e.dudas],
    monto: e.monto !== null && montos.includes(e.monto) ? e.monto : null,
    por_revisar: e.por_revisar || e.dudas.includes("hora"),
  }));
}
