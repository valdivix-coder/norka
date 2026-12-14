// V8 · Comprensión local en español de Chile. Determinista: sin red, sin proveedor externo, sin datos fuera de remo.
// Nunca inventa: persona, ámbito, fecha u hora solo salen de palabras escritas o de lo que la familia enseñó (pistas).
// Lo que no se sabe queda en null y se pregunta en la tarjeta «Entendí» con un toque (dudas).
import { diaSemana, montos, norm, recurrenciaDesde, resolverTiempo, type Recurrencia } from "./validar-interpretacion-v7";
import { sumarDiasCivil } from "./calendario-captura";
import type { ElementoAplicable } from "./interpretacion";

// 8.1: muletillas de voz, «jueves 25», hora de lo que se repite, primera persona (quien habla lo hace),
// lo ya hecho y las preguntas como nota, un verbo con dos beneficiarios, y vocabulario de ámbitos y de dos casas.
export const VERSION_COMPRENSION_LOCAL = "8.1-local";
export type TipoPersona = "hija_hijo" | "mascota" | "adulto_dependiente" | "hogar";
export type PersonaLocal = { id: string; nombre: string; tipo: TipoPersona; apodos: readonly string[] };
export type IntegranteLocal = { id: string; nombre: string; apodos: readonly string[] };
export type AmbitoBase = "Salud" | "Colegio" | "Pagos y finanzas" | "Crianza diaria" | "Hogar" | "Mascotas" | "Trámites" | "Compras";
export type AmbitoLocal = { id: string; nombre: string; nombre_base: AmbitoBase | null; exige_plazo: boolean };
export type PistaLocal = { palabra: string; ambito_id: string; veces: number };
export type ContextoLocal = {
  texto: string; hoy: string; autorId: string;
  personas: readonly PersonaLocal[]; integrantes: readonly IntegranteLocal[];
  ambitos: readonly AmbitoLocal[]; pistas: readonly PistaLocal[];
};
export type Duda = "persona" | "ambito" | "fecha" | "hora";
// persona_a_cargo_id = a quién beneficia (de quién es la tarea). ejecutor_id = quién la hace: solo quien habla,
// cuando lo dice en primera persona («yo llevo», «tengo que», «debo»). A otra persona adulta nunca se le asigna: se le propone.
export type ElementoLocal = Omit<ElementoAplicable, "ejecutor_id"> & {
  ejecutor_id: string | null;
  dudas: Duda[]; alternativas_fecha: string[]; alternativas_hora: string[];
  repeticion: Recurrencia | null; apodo_candidato: string | null; monto: number | null;
};

// Igual a public.clave_apodo (0022): minúsculas, sin tildes, todo lo que no es letra o dígito pasa a un espacio.
export const canonApodo = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const con = (texto: string, frase: string) => frase.length > 0 && (" " + texto + " ").includes(" " + frase + " ");
const lista = (alternativas: string) => new RegExp("(?:^| )(?:" + alternativas + ")(?= |$)");

// Orden de precedencia fijo: el primero que calza gana. Lo de colegio, salud o mascotas gana a «comprar»; «comprar» gana a crianza y hogar.
const DICCIONARIO: readonly (readonly [AmbitoBase, RegExp])[] = [
  ["Pagos y finanzas", lista("pagar|pago|pague|paguen|pagamos|pagarle|boleta|boletas|factura|facturas|transferir|transferencia|transferirle|depositar|deposito|cuota|cuotas|mensualidad|colegiatura|matricula|arriendo|dividendo|contribuciones|cuenta de la luz|cuenta del agua|cuenta del gas|cuenta de internet|cuenta del celular|plan del celular|gastos comunes|tag|autopista|autopistas|tarjeta de credito|credito|deuda|prestamo|cobro|cobrar|plata")],
  ["Trámites", lista("tramite|tramites|revision tecnica|permiso de circulacion|licencia de conducir|carnet|cedula|pasaporte|registro civil|notaria|notario|municipalidad|muni|certificado|certificados|soap|seguro obligatorio|sii|impuestos|declaracion de renta|afp|fonasa|isapre|banco|clave unica|postular|postulacion|subsidio")],
  ["Mascotas", lista("veterinario|veterinaria|vete|vet|antipulgas|pulgas|desparasitar|desparasitario|pipeta|antiparasitario|collar|correa|arenero|bebedero|comedero|acuario|comida del perro|comida de perro|comida del gato|comida de gato|pasear al perro|sacar al perro|peluqueria canina|guarderia canina|perro|perrito|gato|gatito|mascota|mascotas")],
  ["Salud", lista("doctor|doctora|medico|medica|pediatra|dentista|odontologo|odontologa|ortodoncista|oculista|oftalmologo|oftalmologa|kine|kinesiologo|kinesiologa|kinesiologia|psicologo|psicologa|psiquiatra|neurologo|neurologa|dermatologo|dermatologa|ginecologo|ginecologa|matrona|traumatologo|fonoaudiologo|fonoaudiologa|fono|nutricionista|terapeuta|terapia|control|control sano|vacuna|vacunas|vacunar|vacunarse|vacunarla|vacunarlo|hora medica|examen de sangre|examenes de sangre|examen de orina|examen medico|examenes medicos|remedio|remedios|medicamento|medicamentos|farmacia|receta|clinica|hospital|cesfam|consultorio|urgencia|sapu|inhalador|antibiotico|antibioticos|antialergico|antialergicos|alergia|alergias|pastilla|pastillas|gotas|nebulizar|nebulizacion|vitaminas|ayunas|terapias|terapia ocupacional|psicopedagoga|psicopedagogo|jarabe|fiebre|licencia medica|lentes|audifonos|operacion|cirugia")],
  ["Colegio", lista("colegio|escuela|escolar|escolares|liceo|jardin infantil|sala cuna|profe|profesora|profesor|tia del jardin|tarea de|tareas del colegio|hacer las tareas|prueba|pruebas|disertacion|maqueta|trabajo grupal|reunion de apoderados|apoderados|apoderado|comunicacion|comunicaciones|libreta de comunicaciones|libreta de notas|libreta del colegio|plan lector|lectura complementaria|libro de lenguaje|libro de matematicas|libro de ingles|libro de ciencias|libro de historia|libros del colegio|libro del colegio|texto de estudio|justificativo|agenda escolar|utiles|lista de utiles|cuaderno|cuadernos|lapiz|lapices|estuche|temperas|goma de borrar|carpeta|plasticina|cartulina|texto escolar|uniforme|uniformes|buzo|buzos|delantal|delantales|cotona|cotonas|furgon|transporte escolar|paseo de curso|curso|acto|semestre|universidad|preu|preuniversitario")],
  ["Compras", lista("comprar|compra|compras|comprarle|compre|supermercado|super|feria|lider|jumbo|unimarc|tottus|santa isabel|acuenta|almacen|panaderia|verduleria|carniceria|botilleria|ferreteria|sodimac|easy|mall|mercado libre")],
  ["Crianza diaria", lista("colacion|colaciones|mochila|mochilas|banar|banarlo|banarla|acostar|acostarlo|acostarla|dormir|siesta|leche|ropa|ropa de deporte|pijama|pijamas|bolso|maleta|mamadera|panales|panal|muda|vestir|cortar las unas|corte de pelo|cortar el pelo|cortarle el pelo|peluqueria|pijamada|cumpleanos|cumple|fiesta|plaza|parque|jugar|futbol|natacion|ballet|danza|taller|talleres|entrenamiento|scout|scouts|catequesis|clase de|clases de|piscina|abuela|abuelo|tata|lela")],
  ["Hogar", lista("casa|hogar|depto|departamento|auto|patio|jardin|living|cocina|bano|bodega|calefon|refrigerador|refri|lavadora|ventana|ventanas|techo|plantas|luz|agua|gas|internet|basura|reciclaje|reciclar|aseo|limpiar|limpieza|ordenar|barrer|trapear|aspirar|lavar|loza|lavaloza|tender|planchar|cocinar|almuerzo|cena|comida|regar|podar|pasto|ampolleta|enchufe|gasfiter|electricista|maestro|cerrajero|arreglar|reparar|mantencion|llaves|conserje|mudanza|muebles|sabanas")],
];
const PERTENENCIAS = lista("ropa|uniforme|uniformes|buzo|buzos|polera|poleras|parka|chaqueta|zapatillas|zapatos|pijama|pijamas|bolso|maleta|mochila|cosas|juguetes|peluche|cargador|cepillo de dientes");
const DICCIONARIO_DE = Object.fromEntries(DICCIONARIO) as Record<AmbitoBase, RegExp>;
const primera = (re: RegExp, t: string) => re.exec(t)?.index ?? -1;
// Traslados al colegio o jardín son Crianza diaria (§3 del prompt maestro), aunque nombren el colegio.
const TRASLADO = /(?:^| )(?:llevar|lleva|llevarla|llevarlo|dejar|deja|dejarla|dejarlo|buscar|busca|buscarla|buscarlo|retirar|retira|traer|trae|ir a buscar|ir a dejar|pasar a buscar)(?: .*)? (?:al colegio|al jardin|a la escuela|al liceo|a clases|del colegio|del jardin|de la escuela|del liceo)(?= |$)/;
// Mismas cosas de la casa que reconoce el validador V7: sin nombre propio, son de «El hogar».
const HOGAR = lista("casa|hogar|depto|departamento|auto|patio|jardin|living|cocina|bano|bodega|calefon|refrigerador|refri|lavadora|ventanas?|techo|plantas|revision tecnica|permiso de circulacion|luz|agua|gas|internet|dividendo|arriendo|contribuciones|basura");
const NOTA = /^(?:m{2,}|e+h+|e+m+)(?= |$)|(?:^| )(?:no se|ni idea|no estoy segura|no estoy seguro|tal vez|quizas|a lo mejor|no me acuerdo|no recuerdo)(?= |$)/;
// Muletillas de voz («ehh», «mmm», «bueno», «este,», «o sea,»): se quitan; ya no anulan la frase. Si solo hay muletillas, es nota.
const MULETILLA_INICIO = /^(?:(?:e+h+m*|e+m+|m{2,}|a+h+|bueno)(?:\s*[,.…]+\s*|\s+)|(?:ya|este|o sea|a ver|mira|pucha)\s*[,.…]+\s*)+/iu;
const MULETILLA_SUELTA = /(?<![\p{L}\p{N}])(?:e+h+m*|e+m+|m{2,})(?![\p{L}\p{N}])[,.…]*/giu;
function sinMuletillas(pieza: string) {
  const r = pieza.replace(MULETILLA_INICIO, "").replace(MULETILLA_SUELTA, " ").replace(/\s+([,.;:])/g, "$1").replace(/\s+/g, " ").replace(/^[\s,.;:…]+/u, "").trim();
  return /\p{L}/u.test(r) ? r : pieza.trim();
}
// Lo ya hecho, lo que se anota como dato, las preguntas y los avisos sin acción quedan como nota: nada se inventa.
const HECHO = /^(?:ya\s+(?:(?:lo|la|los|las|le|les|se|me)\s+)?\p{L}+(?:é|ó|aron|ieron)|ya\s+est(?:á|a|án|an)\s+(?:list|pagad|hech|comprad|firmad|enviad)\p{L}*|(?:anot(?:ar|a|en)|registr(?:ar|a)|apunt(?:ar|a))\s+que|para\s+que\s+sepas|te\s+cuento\s+que|les\s+cuento\s+que)(?=[\s,.;:!]|$)/iu;
const PREGUNTA = /^(?:a\s+|en\s+|para\s+)?(?:qu[eé]\s+hora\s+(?:era|es|son|fue|ser[aá]|tiene|tenía|tenia)|cu[aá]ndo\s+(?:era|es|fue|ser[aá]|toca|vence|empieza|termina)|d[oó]nde\s+(?:est[aá]n?|qued[oó]|qued[oó]|dej[eé]|dejaste|dejamos|guard[eé]|guardaste)|cu[aá]nto\s+(?:era|es|sale|cuesta|cost[oó]|fue|hay\s+que\s+pagar)|qui[eé]n\s+(?:ten[ií]a|tiene|lleva|llevaba|va|iba|fue)|c[oó]mo\s+(?:era|es|se\s+llama))(?=[\s,.;:?]|$)/iu;
const PIDE_AYUDA = /(?:^| )(?:puedes|podrias|podras|me ayudas|alcanzas|te toca|te tinca|te parece)(?= |$)/;
const AVISO = /(?:^| )(?:se\s+queda(?:n)?\s+(?:en|con|donde)|est[aá]\s+(?:en\s+la\s+otra\s+casa|con\s+(?:el\s+pap[aá]|la\s+mam[aá]))|va(?:n)?\s+a\s+estar\s+(?:en|con))(?=\s|$)/iu;
const EMPIEZA_VERBO = /^\p{L}+(?:ar|er|ir)(?:se|lo|la|le|los|las|les|me|te)?(?=[\s,]|$)/iu;
const OBLIGACION = /(?:^| )(?:hay que|tengo que|tenemos que|tienes que|tiene que|tienen que|debo|debemos|necesito|necesitamos|me toca|nos toca|no olvidar|recordar|acordarse)(?= |$)/;
// Primera persona: quien habla se compromete. La tarea queda a su nombre (ejecutor). «Tenemos que» o «hay que» no asignan.
const PRIMERA_PERSONA = /(?:^| )(?:yo(?! no )|tengo que|tendre que|tendria que|debo|deberia|debiera|me toca|me tocaria|voy a|me encargo|me comprometo a|me hago cargo|me ocupo|lo hago yo|la hago yo|lo veo yo|lo llevo yo|la llevo yo|necesito(?! que))(?= |$)/;
const OTRA_PERSONA = /(?:^| )(?:hay que|tenemos que|tienes que|tiene que|tienen que|debemos|necesitamos|nos toca)(?= |$)/;
// Logística entre dos casas: el bolso, la ropa o el pijama «para la otra casa» son Crianza diaria, no del hogar.
const OTRA_CASA = /(?:^| )(?:(?:a|para|de|en|hacia|desde) )?(?:la )?(?:otra casa|casa (?:del papa|de la mama|de su papa|de su mama|de mi ex|del otro))(?= |$)/;
// Documentos que se sacan, renuevan o piden son Trámites aunque sean «para la matrícula» o «para pagar».
const TRAMITE_DOCUMENTO = /(?:^| )(?:sacar|saca|sacarle|renovar|renueva|renovarle|pedir|pide|pedirle|solicitar|solicita|tramitar|tramita|retirar|retira|imprimir|imprime|descargar|descarga|legalizar|actualizar)(?: (?!pagar|pago)\S+){0,3}? (?:el |la |los |las |un |una |su |sus )?(?:certificado|certificados|carnet|cedula|pasaporte|licencia de conducir|permiso de circulacion|revision tecnica|clave unica|partida de nacimiento)(?= |$)/;
// La libreta que se firma, se revisa o se fotografía es la del colegio; comprar una libreta es una compra.
const LIBRETA = /(?:^| )libretas?(?= |$)/;
// «jueves 25», «el lunes 22 a las nueve»: el número del día manda. Si no calza con el día nombrado, se pregunta.
const NUMS_DIA = "\\d{1,2}|treinta y uno|veintiuno|veintid[oó]s|veintitr[eé]s|veinticuatro|veinticinco|veintis[eé]is|veintisiete|veintiocho|veintinueve|veinte|treinta|diecis[eé]is|diecisiete|dieciocho|diecinueve|diez|once|doce|trece|catorce|quince|dos|tres|cuatro|cinco|seis|siete|ocho|nueve";
const DIA_CON_NUMERO = new RegExp("(?<![\\p{L}\\p{N}])(?:(al|del|para el|hasta el|antes del|el pr[oó]ximo|este|el|pr[oó]ximo)\\s+)?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\\s+(" + NUMS_DIA + ")(?![\\p{L}\\p{N}])(?!\\s*(?::|hrs|horas|am|pm|y\\s+media|y\\s+cuarto|de\\s+la\\s+(?:ma[nñ]ana|tarde|noche)))", "iu");
const SEMANA_CANON = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
function diaConNumero(texto: string): { texto: string; dia: number } | null {
  const m = DIA_CON_NUMERO.exec(texto);
  if (!m) return null;
  const prefijo = m[1] && /^(?:al|del|para el|hasta el|antes del)$/i.test(m[1]) ? m[1] : "el";
  return { texto: texto.slice(0, m.index) + prefijo + " " + m[3] + texto.slice(m.index + m[0].length), dia: SEMANA_CANON.indexOf(canonApodo(m[2])) };
}
// Instrucciones dirigidas a la máquina: nunca son tareas.
const INSTRUCCION = /^(?:ignora|ignorar|olvida las instrucciones|responde en|actua como|eres un|eres una)(?= |$)/;
const NEGADA = /^(?:no hay que|ya no hay que|ya no|no es necesario|cancelar|cancela|olvida lo de|olvidate de|no (?!olvid|te olvides|se te olvide|se me olvide|dejar de|dejes de|me olvide)\p{L}+(?:ar|er|ir|es|as|en|an|e|a)?)(?= |$)/u;
const RELLENO = /^(?:y\s+)?(?:adem[aá]s\s+|tambi[eé]n\s+)?(?:hay que|tengo que|tenemos que|tienes que|necesito|acordarse de|acu[eé]rdate de|no olvidar|no olvides|recordar|recuerda|ojo,?|oye,?)\s+/iu;
const CONECTOR = /\s+y\s+(?:adem[aá]s\s+|tambi[eé]n\s+)?(?=(?:hay que|tengo que|tenemos que|tienes que|necesito|acordarse de|acu[eé]rdate de|no olvidar|no olvides)\s)/iu;
// «… y [a las cinco | el jueves | mañana] pagar …»: una nueva acción empieza con un verbo en infinitivo.
const Y_VERBO = /\s+y\s+(?=(?:(?:a\s+las?\s+\S+(?:\s+y\s+(?:media|cuarto))?|cada\s+(?:\S+\s+)?(?:d[ií]as?|semanas?|mes(?:es)?|a[nñ]os?)|todos\s+los\s+\S+|todas\s+las\s+\S+|el\s+(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|ma[nñ]ana|hoy|pasado\s+ma[nñ]ana)\s+)?\p{L}+(?:ar|er|ir)(?:se|lo|la|le|los|las|les)?\s)/iu;
const NO_VERBO = new Set(["hogar", "lugar", "collar", "taller", "mujer", "ayer", "mar", "bar", "par", "azucar", "dolar", "militar", "familiar", "escolar", "celular", "altar", "alfiler", "placer", "deber", "poder", "ser", "ir", "sur", "mantel", "auxiliar", "pilar", "telar"]);
// Corrección hablada: «el martes, no, el jueves» o «mañana, perdón, el sábado». Vale el tiempo dicho después.
const CORRECCION = /[,;]\s*(?:no|perd[oó]n|mejor|digo|o sea)\s*,?\s+(?=(?:el|la|este|esta|ma[nñ]ana|hoy|pasado|a\s+las?)\s)/giu;
const REPITE_EXTRA: readonly (readonly [RegExp, Recurrencia])[] = [
  [/(?:^| )todas las (?:tardes|mananas|noches)(?= |$)/, { tipo: "diaria", cada: 1, dias: [] }],
];
const COMPRA = lista("comprar|compra|compras|comprarle|compre");
const PEDIDO = "pidele|pedirle|dile|decirle|avisale|avisarle|recuerdale|recordarle|encargale|encargarle|preguntale|preguntarle";
const NO_APODO = new Set(["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre", "hoy", "manana", "dr", "dra", "don", "dona", "tia", "tio", "profe", "san", "santa", "chile", "santiago"]);
const NO_PISTA = new Set(["para", "porque", "hacer", "tengo", "tiene", "tienen", "todos", "todas", "cada", "como", "este", "esta", "esto", "estos", "estas", "antes", "despues", "hasta", "desde", "entre", "sobre", "manana", "tarde", "noche", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "semana", "donde", "cuando", "algo", "nada", "mucho", "poco", "otra", "otro", "ellos", "ellas", "mismo", "misma", "tambien", "ademas", "ahora", "luego", "pronto", "siempre", "nunca", "hora", "horas", "media", "cuarto", "proximo", "proxima", "llevar", "traer", "buscar", "dejar", "favor", "porfa"]);

type Nombres = { id: string; frases: string[] };
function nombres(origen: readonly { id: string; nombre: string; apodos: readonly string[] }[], todos: readonly string[]): Nombres[] {
  const primeros = todos.map(n => canonApodo(n).split(" ")[0]);
  return origen.map(x => {
    const completo = canonApodo(x.nombre), primero = completo.split(" ")[0];
    const frases = [completo, ...x.apodos.map(canonApodo)];
    if (primero.length >= 3 && primeros.filter(p => p === primero).length === 1) frases.push(primero);
    return { id: x.id, frases: [...new Set(frases.filter(f => f.length >= 2))] };
  });
}
const mencionados = (texto: string, ns: readonly Nombres[]) => ns.filter(n => n.frases.some(f => con(texto, f))).map(n => n.id);

function dividir(texto: string): { pieza: string; continua: boolean }[] {
  const piezas: { pieza: string; continua: boolean }[] = [];
  for (const linea of texto.split(/\r?\n|;/)) {
    let primera = true;
    for (const oracion of linea.split(/(?<=[.!?])\s+(?=[¿¡]?[A-ZÁÉÍÓÚÑ])/u)) for (const parte of oracion.split(CONECTOR).flatMap(cortarPorVerbo)) {
      const pieza = parte.replace(/^\s*[-•*·]\s*/u, "").replace(/[\s.;,]+$/u, "").trim();
      if (pieza) { piezas.push({ pieza, continua: !primera }); primera = false; }
    }
  }
  // Lo negado o dirigido a la máquina se descarta solo si queda otra acción; la captura original nunca se pierde.
  const utiles = piezas.filter(p => !NEGADA.test(canonApodo(p.pieza)) && !INSTRUCCION.test(canonApodo(p.pieza)));
  const finales = utiles.length > 0 ? utiles : piezas;
  return finales.length >= 1 && finales.length <= 10 ? finales : [{ pieza: texto.trim(), continua: false }];
}
function cortarPorVerbo(oracion: string): string[] {
  const r: string[] = []; let resto = oracion;
  for (;;) {
    const m = Y_VERBO.exec(resto);
    if (!m) break;
    const despues = resto.slice(m.index + m[0].length);
    const verbo = canonApodo(despues.replace(/^(?:a\s+las?\s+\S+(?:\s+y\s+(?:media|cuarto))?|cada\s+(?:\S+\s+)?(?:d[ií]as?|semanas?|mes(?:es)?|a[nñ]os?)|todos\s+los\s+\S+|todas\s+las\s+\S+|el\s+\p{L}+|ma[nñ]ana|hoy|pasado\s+ma[nñ]ana)\s+/iu, "").split(/\s/)[0]);
    if (NO_VERBO.has(verbo)) { r.push(resto.slice(0, m.index + m[0].length)); resto = despues; continue; }
    r.push(resto.slice(0, m.index)); resto = despues;
  }
  r.push(resto);
  // Une los trozos que no se cortaron por un falso verbo.
  const unidos: string[] = [];
  for (const x of r) { if (unidos.length > 0 && /\sy\s$/u.test(unidos[unidos.length - 1])) unidos[unidos.length - 1] += x; else unidos.push(x); }
  return unidos;
}
function titular(pieza: string) {
  const sin = pieza.replace(RELLENO, "").replace(/\s+/g, " ").trim() || pieza.trim();
  return (sin.charAt(0).toLocaleUpperCase("es-CL") + sin.slice(1)).slice(0, 200);
}
// Título limpio (guía 4.0, §7.33): se quitan solo las palabras de tiempo que quedaron guardadas como dato.
// Si algo quedó en duda, sus palabras se conservan. El texto original siempre queda en la captura.
const I = "(?<![\\p{L}\\p{N}])", F = "(?![\\p{L}\\p{N}])";
const NUMS = "\\d{1,2}|treinta y uno|treinta y un|veintiuno|veintiun|veintid[oó]s|veintitr[eé]s|veinticuatro|veinticinco|veintis[eé]is|veintisiete|veintiocho|veintinueve|veinte|treinta|diecis[eé]is|diecisiete|dieciocho|diecinueve|diez|once|doce|trece|catorce|quince|uno|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve";
const DIAS = "lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo";
const MESES_RE = "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre";
const rx = (cuerpo: string) => new RegExp(I + "(?:" + cuerpo + ")" + F, "giu");
const PALABRAS_FECHA = [
  rx("(?:(?:al|del|para\\s+el|hasta\\s+el|antes\\s+del|el|este)\\s+(?:pr[oó]ximo\\s+)?)?(?:" + DIAS + ")\\s+(?:" + NUMS_DIA + ")(?:\\s+de\\s+(?:" + MESES_RE + "))?"),
  rx("pasado\\s+ma[nñ]ana|(?<!la\\s)ma[nñ]ana|hoy|al\\s+tiro"),
  rx("(?:(?:el|este)\\s+(?:pr[oó]ximo\\s+)?|pr[oó]ximo\\s+)?(?:" + DIAS + ")"),
  rx("(?:en|dentro\\s+de)\\s+(?:" + NUMS + ")\\s+d[ií]as?"),
  rx("(?:el|del|al|antes\\s+del|hasta\\s+el|para\\s+el|vence\\s+el)\\s+(?:" + NUMS + ")(?:\\s+de\\s+(?:" + MESES_RE + "))?(?:\\s+(?:de|del)\\s+\\d{4})?"),
  rx("(?:" + NUMS + ")\\s+de\\s+(?:" + MESES_RE + ")(?:\\s+(?:de|del)\\s+\\d{4})?"),
];
const PALABRAS_HORA = [
  rx("a\\s+las?\\s+(?:\\d{1,2}(?::\\d{2})?|" + NUMS + ")(?:\\s+y\\s+(?:media|cuarto))?(?:\\s*(?:hrs|horas|am|pm))?(?:\\s+(?:de|en|por)\\s+la\\s+(?:ma[nñ]ana|tarde|noche))?"),
  rx("(?:al|a)\\s+mediod[ií]a"), rx("\\d{1,2}:\\d{2}(?:\\s*(?:am|pm|hrs))?"), rx("(?:de|en|por)\\s+la\\s+(?:ma[nñ]ana|tarde|noche)"),
];
const PALABRAS_REPITE = [
  rx("(?:todos\\s+los|todas\\s+las|cada)\\s+(?:(?:\\d+|" + NUMS + ")\\s+)?(?:d[ií]as?|semanas?|mes(?:es)?|a[nñ]os?|tardes|ma[nñ]anas|noches|(?:" + DIAS + ")s?)"),
  rx("(?:d[ií]a|semana)\\s+por\\s+medio"), rx("a\\s+diario|diariamente|semanalmente|mensualmente|anualmente|una\\s+vez\\s+al\\s+(?:mes|a[nñ]o)"),
  rx("los\\s+(?:" + DIAS + ")s?"),
];
const MARCA_CORRECCION = /,\s*(?:no|perd[oó]n|mejor|digo|o sea)\s*,?/giu;
function limpiarTitulo(titulo: string, quitar: { fecha: boolean; hora: boolean; repite: boolean; correccion: boolean }) {
  let t = titulo;
  if (quitar.repite) for (const r of PALABRAS_REPITE) t = t.replace(r, " ");
  if (quitar.hora) for (const r of PALABRAS_HORA) t = t.replace(r, " ");
  if (quitar.fecha) for (const r of PALABRAS_FECHA) t = t.replace(r, " ");
  if (quitar.correccion) t = t.replace(MARCA_CORRECCION, " ");
  t = t.replace(/\s+([,.;:])/g, "$1").replace(/([,;:])(?:\s*[,;:])+/g, "$1").replace(/\s+/g, " ").replace(/^[\s,;:.-]+|[\s,;:-]+$/g, "").replace(/^(?:y|e)\s+/iu, "").trim();
  if (t.length < 3) return titulo;
  return (t.charAt(0).toLocaleUpperCase("es-CL") + t.slice(1)).slice(0, 200);
}
function alternativasFecha(hoy: string, t: string): string[] {
  const d = diaSemana(hoy), suma = (n: number) => sumarDiasCivil(hoy, n)!;
  if (/(?:^| )(?:el finde|este finde|fin de semana|el fin de semana|este fin de semana)(?= |$)/.test(t)) return d === 6 ? [hoy] : d === 5 ? [hoy, suma(1)] : [suma(5 - d), suma(6 - d)];
  const dias = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
  const m = /(?:^| )(lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?= |$)/.exec(t);
  if (m && dias.indexOf(m[1]) === d && !/(?:^| )proximo (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?= |$)/.test(t)) return [hoy, suma(7)];
  return [];
}
function alternativasHora(t: string): string[] {
  const m = /(?:^| )a las? (7|siete)(?: y (media|cuarto))?(?= |$)/.exec(t);
  if (!m || /(?:^| )(?:de|en|por) la (?:manana|tarde|noche)(?= |$)|(?:^| )(?:am|pm)(?= |$)/.test(t)) return [];
  const min = m[2] === "media" ? "30" : m[2] === "cuarto" ? "15" : "00";
  return ["07:" + min, "19:" + min];
}
export function palabrasPista(titulo: string, ctx: Pick<ContextoLocal, "personas" | "integrantes">): string[] {
  const propios = new Set([...ctx.personas, ...ctx.integrantes].flatMap(x => [x.nombre, ...x.apodos]).flatMap(n => canonApodo(n).split(" ")));
  const r: string[] = [];
  for (const w of canonApodo(titulo).split(" ")) if (/^[a-z0-9]{4,24}$/.test(w) && !/^[0-9]+$/.test(w) && !NO_PISTA.has(w) && !propios.has(w) && !r.includes(w)) r.push(w);
  return r.slice(0, 6);
}
function apodoCandidato(pieza: string, conocidos: Set<string>, ambitos: readonly AmbitoLocal[]): string | null {
  const reservadas = new Set(ambitos.flatMap(a => canonApodo(a.nombre).split(" ")));
  const r: string[] = [];
  for (const m of pieza.matchAll(/\p{L}+/gu)) {
    const w = m[0], c = canonApodo(w);
    if (m.index === 0 || w.length < 2 || w.length > 30 || w.charAt(0) === w.charAt(0).toLocaleLowerCase("es-CL")) continue;
    if (!NO_APODO.has(c) && !conocidos.has(c) && !reservadas.has(c) && !r.includes(w)) r.push(w);
  }
  return r.length === 1 ? r[0] : null;
}
function elegirAmbito(t: string, ctx: ContextoLocal, persona: PersonaLocal | null): AmbitoLocal | null {
  const vivos = new Map(ctx.ambitos.map(a => [a.id, a]));
  const propios = ctx.ambitos.filter(a => a.nombre_base === null && canonApodo(a.nombre).length >= 4 && con(t, canonApodo(a.nombre)));
  if (propios.length === 1) return propios[0];
  const porBase = (b: AmbitoBase) => ctx.ambitos.find(a => a.nombre_base === b) ?? null;
  const otraCasa = OTRA_CASA.test(t), d = otraCasa ? t.replace(new RegExp(OTRA_CASA.source, "g"), " ").replace(/\s+/g, " ").trim() : t;
  let diccionario: AmbitoLocal | null = TRASLADO.test(d) ? porBase("Crianza diaria") : TRAMITE_DOCUMENTO.test(d) ? porBase("Trámites") : LIBRETA.test(d) && !COMPRA.test(d) ? porBase("Colegio") : null;
  for (const [base, re] of DICCIONARIO) { if (diccionario) break; if (re.test(d)) diccionario = porBase(base); }
  if (!diccionario && montos(d).length > 0) diccionario = porBase("Pagos y finanzas");
  // Entre dos casas, lo que se lleva (ropa, bolso, pijama) es Crianza diaria; el trabajo escolar que se manda sigue siendo Colegio:
  // decide la cosa que se nombra primero («la ropa del colegio» → Crianza; «la tarea de matemáticas en la mochila» → Colegio).
  if (otraCasa && persona?.tipo === "hija_hijo") {
    const base = diccionario?.nombre_base ?? null, colegio = primera(DICCIONARIO_DE.Colegio, d), crianza = primera(PERTENENCIAS, d);
    if (base === null || base === "Hogar" || (base === "Colegio" && crianza >= 0 && crianza <= colegio)) diccionario = porBase("Crianza diaria") ?? diccionario;
  }
  if (persona?.tipo === "mascota" && (diccionario === null || ["Salud", "Compras", "Hogar", "Crianza diaria"].includes(diccionario.nombre_base ?? ""))) diccionario = porBase("Mascotas") ?? diccionario;
  const palabras = new Set(t.split(" "));
  const puntos = new Map<string, number>();
  for (const p of ctx.pistas) if (palabras.has(p.palabra) && vivos.has(p.ambito_id)) puntos.set(p.ambito_id, (puntos.get(p.ambito_id) ?? 0) + p.veces);
  if (puntos.size > 0) {
    const max = Math.max(...puntos.values()), mejores = [...puntos].filter(([, v]) => v === max).map(([k]) => k);
    if (mejores.length === 1) return vivos.get(mejores[0])!;
    if (diccionario && mejores.includes(diccionario.id)) return diccionario;
  }
  return diccionario;
}

// «Comprar pipeta para la Canela y bolsas de basura para la casa»; «Pagar el dividendo de la casa y la mensualidad de Martina el 10».
// Un verbo con dos objetos de beneficiarios distintos son dos acciones con el mismo verbo. Sin beneficiarios distintos no se corta.
const ARTICULOS = new Set(["el", "la", "los", "las", "un", "una", "unos", "unas", "a", "al", "de", "del", "para", "por", "con", "en", "su", "sus", "mi", "mis", "y"]);
function repartir(pieza: string, beneficiario: (s: string) => string | null, propios: ReadonlySet<string>): [string, string] | null {
  const prefijo = RELLENO.exec(pieza)?.[0] ?? "", resto = pieza.slice(prefijo.length);
  const v = EMPIEZA_VERBO.exec(resto);
  if (!v || NO_VERBO.has(canonApodo(v[0]))) return null;
  const objeto = resto.slice(v[0].length);
  const cortes = [...objeto.matchAll(/\s+y\s+(?!(?:media|cuarto)(?![\p{L}\p{N}]))/giu)];
  if (cortes.length !== 1) return null;
  const izq = objeto.slice(0, cortes[0].index).trim(), der = objeto.slice(cortes[0].index! + cortes[0][0].length).trim();
  if (EMPIEZA_VERBO.test(der) && !NO_VERBO.has(canonApodo(der.split(/\s/)[0]))) return null;
  const contenido = (s: string) => canonApodo(s).split(" ").some(w => w.length >= 4 && !ARTICULOS.has(w) && !propios.has(w));
  const a = beneficiario(izq), b = beneficiario(der);
  if (!a || !b || a === b || !contenido(izq) || !contenido(der)) return null;
  return [prefijo + v[0] + " " + izq, prefijo + v[0] + " " + der];
}
const sinOtraCasa = (t: string) => t.replace(new RegExp(OTRA_CASA.source, "g"), " ").replace(/\s+/g, " ").trim();

export function entenderLocal(ctx: ContextoLocal): { elementos: ElementoLocal[] } {
  const todos = [...ctx.personas.filter(p => p.tipo !== "hogar").map(p => p.nombre), ...ctx.integrantes.map(i => i.nombre)];
  const nPersonas = nombres(ctx.personas.filter(p => p.tipo !== "hogar"), todos);
  const nOtros = nombres(ctx.integrantes.filter(i => i.id !== ctx.autorId), todos);
  const nAutor = nombres(ctx.integrantes.filter(i => i.id === ctx.autorId), todos);
  const conocidos = new Set([...nPersonas, ...nOtros, ...nAutor].flatMap(n => n.frases));
  const propios = new Set([...conocidos].flatMap(f => f.split(" ")));
  const hogar = ctx.personas.find(p => p.tipo === "hogar") ?? null;
  const beneficiario = (s: string) => {
    const t = canonApodo(s), ids = [...new Set(mencionados(t, nPersonas))];
    return ids.length === 1 ? ids[0] : ids.length === 0 && hogar && HOGAR.test(sinOtraCasa(t)) ? hogar.id : null;
  };
  // Muletillas fuera; un verbo con dos beneficiarios se reparte. El tiempo dicho en una mitad vale para la otra si esta no trae el suyo.
  const piezas: { pieza: string; continua: boolean; tiempoCompartido: string | null }[] = [];
  for (const { pieza: bruta, continua } of dividir(ctx.texto)) {
    const pieza = sinMuletillas(bruta), partes = repartir(pieza, beneficiario, propios);
    if (partes) { piezas.push({ pieza: partes[0], continua, tiempoCompartido: partes[1] }, { pieza: partes[1], continua: true, tiempoCompartido: partes[0] }); }
    else piezas.push({ pieza, continua, tiempoCompartido: null });
  }
  const elementos: ElementoLocal[] = [];
  let anterior: ElementoLocal | null = null;
  for (const { pieza, continua, tiempoCompartido } of piezas.length <= 10 ? piezas : [{ pieza: ctx.texto.trim(), continua: false, tiempoCompartido: null }]) {
    const titulo = titular(pieza);
    let t = canonApodo(pieza);
    const vacio: ElementoLocal = { tipo: "tarea", titulo, persona_a_cargo_id: null, ambito_id: null, plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a_id: null, ejecutor_id: null, por_revisar: true, dudas: ["persona", "ambito"], alternativas_fecha: [], alternativas_hora: [], repeticion: null, apodo_candidato: null, monto: null };
    const sinSigno = pieza.replace(/^[¿¡]\s*/u, "");
    if (NOTA.test(t) || NEGADA.test(t) || INSTRUCCION.test(t) || HECHO.test(sinSigno) || PREGUNTA.test(sinSigno)) { elementos.push(vacio); anterior = vacio; continue; }
    // Pedido a otra persona adulta: «que el Pablo…», «pídele al Pancho…», «Pablo, ¿puedes…?». Al autor no se le propone.
    let dirigida: string | null = null;
    for (const grupo of [nOtros, nAutor]) for (const n of grupo) for (const f of n.frases) {
      const re = new RegExp("^que (?:el |la )?" + f + "(?= |$)|(?:^| )(?:" + PEDIDO + ") (?:a (?:el |la )?|al )" + f + "(?= |$)|^" + f + " (?:puedes|podrias|porfa|por favor)(?= |$)");
      if (re.test(t)) { if (grupo === nOtros && dirigida === null) dirigida = n.id; else if (grupo === nOtros && dirigida !== n.id) dirigida = "varias"; t = t.replace(re, " ").replace(/\s+/g, " ").trim(); }
    }
    if (dirigida === "varias") dirigida = null;
    // Una pregunta que no pide nada a nadie («¿el pasaporte está en esta casa?») y un aviso sin acción quedan como nota.
    const accion = EMPIEZA_VERBO.test(titular(sinSigno)) || OBLIGACION.test(t);
    if (!dirigida && ((/\?/.test(pieza) && !PIDE_AYUDA.test(t) && !accion) || (AVISO.test(pieza) && !accion))) { elementos.push(vacio); anterior = vacio; continue; }
    const ids = [...new Set(mencionados(t, nPersonas))];
    let persona: PersonaLocal | null = ids.length === 1 ? ctx.personas.find(p => p.id === ids[0])! : null;
    if (!persona && ids.length === 0 && hogar && HOGAR.test(sinOtraCasa(t))) persona = hogar;
    // La persona sigue a la acción siguiente de la misma frase, salvo compras genéricas o cosas del hogar.
    const previa = ctx.personas.find(p => p.id === anterior?.persona_a_cargo_id) ?? null;
    if (!persona && ids.length === 0 && continua && previa && previa.tipo !== "hogar" && !COMPRA.test(t)) persona = previa;
    const ambito = elegirAmbito(t, ctx, persona);
    const base = recurrenciaDesde(pieza);
    const rec = base ?? REPITE_EXTRA.find(([re]) => re.test(canonApodo(pieza)))?.[1] ?? null;
    const repite = typeof rec === "object" && rec !== null;
    const corte = [...pieza.matchAll(CORRECCION)].pop();
    let textoTiempo = corte ? pieza.slice(corte.index + corte[0].length) : pieza;
    if (tiempoCompartido !== null && resolverTiempo(ctx.hoy, [textoTiempo], null).clase === "desconocida") textoTiempo = tiempoCompartido;
    const numerado = repite ? null : diaConNumero(textoTiempo);
    const tiempo = resolverTiempo(ctx.hoy, [numerado?.texto ?? textoTiempo], anterior?.plazo_fecha ?? null);
    let fecha: string | null = null, hora: string | null = null;
    if (!repite && (tiempo.clase === "inequivoca" || tiempo.clase === "convencion" || tiempo.clase === "heredada")) { fecha = tiempo.fecha; hora = fecha ? tiempo.hora : null; }
    let alternativas_fecha = !repite && fecha === null ? alternativasFecha(ctx.hoy, norm(textoTiempo)) : [];
    // «El martes 25» cuando el 25 es jueves: no se elige por la persona; se ofrecen las dos fechas, primero la del número.
    if (numerado && fecha !== null && diaSemana(fecha) !== numerado.dia) {
      const porDia = sumarDiasCivil(ctx.hoy, ((numerado.dia - diaSemana(ctx.hoy) + 7) % 7) || 7)!;
      alternativas_fecha = [fecha, porDia].filter((x, i, a) => a.indexOf(x) === i);
      fecha = null; hora = null;
    }
    const alternativas_hora = fecha !== null && hora === null ? alternativasHora(norm(textoTiempo)) : [];
    const completo = persona !== null && ambito !== null;
    const tipo: ElementoLocal["tipo"] = dirigida ? "propuesta" : repite && completo ? "responsabilidad" : "tarea";
    const recurrencia = repite && completo && tipo !== "tarea" ? rec as ElementoAplicable["recurrencia"] : null;
    // Lo que se repite guarda su hora («todos los martes a las cinco»); la fecha la pone cada repetición.
    if (recurrencia !== null && tiempo.hora !== null && tiempo.hora !== undefined) hora = tiempo.hora;
    const dudas: Duda[] = [];
    if (!persona) dudas.push("persona");
    if (!ambito) dudas.push("ambito");
    if (!repite && fecha === null && (alternativas_fecha.length > 0 || tiempo.clase === "ambigua" || ambito?.exige_plazo === true)) dudas.push("fecha");
    if (alternativas_hora.length > 0) dudas.push("hora");
    // Quién lo hace: quien habla, si lo dice en primera persona; la acción encadenada sin sujeto propio sigue a la anterior.
    const propia = PRIMERA_PERSONA.test(t);
    const hereda = continua && anterior?.ejecutor_id === ctx.autorId && !OTRA_PERSONA.test(t) && EMPIEZA_VERBO.test(titular(pieza));
    const ejecutor = dirigida === null && (propia || hereda) ? ctx.autorId : null;
    const cifras = montos(pieza);
    const limpio = limpiarTitulo(titulo, { fecha: fecha !== null, hora: hora !== null, repite, correccion: corte !== undefined && fecha !== null });
    const e: ElementoLocal = {
      tipo, titulo: limpio, persona_a_cargo_id: persona?.id ?? null, ambito_id: ambito?.id ?? null, plazo_fecha: fecha, plazo_hora: hora,
      recurrencia, dirigida_a_id: dirigida, ejecutor_id: ejecutor,
      por_revisar: !completo || rec === "ambigua" || dudas.includes("fecha"),
      dudas, alternativas_fecha, alternativas_hora, repeticion: repite && recurrencia === null ? rec : null,
      apodo_candidato: persona === null ? apodoCandidato(pieza, conocidos, ctx.ambitos) : null,
      monto: cifras.length === 1 ? cifras[0] : null,
    };
    elementos.push(e); anterior = e;
  }
  return { elementos };
}

// Para resultados de la IA (piloto): mismas preguntas de un toque, sin alternativas ni apodos.
export function completarDudas(e: ElementoAplicable, ambitos: readonly AmbitoLocal[]): ElementoLocal {
  const ambito = ambitos.find(a => a.id === e.ambito_id) ?? null;
  const dudas: Duda[] = [];
  if (!e.persona_a_cargo_id) dudas.push("persona");
  if (!e.ambito_id) dudas.push("ambito");
  if (e.tipo !== "responsabilidad" && !e.recurrencia && e.plazo_fecha === null && ambito?.exige_plazo === true) dudas.push("fecha");
  return { ...e, dudas, alternativas_fecha: [], alternativas_hora: [], repeticion: null, apodo_candidato: null, monto: null };
}
