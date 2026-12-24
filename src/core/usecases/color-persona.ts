// Color de cada persona: uno de los ocho de la guía 4.4, «persona-1» a «persona-8».
const TOKEN=/^persona-[1-8]$/;
/** Acepta también «var(--persona-3)». Null si no es uno de los ocho. */
export function normalizarColor(c:string):string|null{
 const v=/^var\(--(persona-[1-8])\)$/.exec(c)?.[1]??c;return TOKEN.test(v)?v:null;
}
// Entre el 23 y el 24-dic-2026 se pudo guardar un color libre («#rrggbb»). Se muestra como el más parecido de la guía.
const GUIA=["#ff6fa0","#4cc9f0","#7bd88f","#ff9f5a","#c4a7ff","#ffe066","#2dd4bf","#8fa6ff"];
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
export function colorGuia(c:string):string{
 const token=normalizarColor(c);if(token)return token;
 if(!/^#[0-9a-f]{6}$/i.test(c))return "persona-1";
 const a=rgb(c),lejos=GUIA.map(g=>rgb(g).reduce((t,n,i)=>t+(n-a[i])**2,0));
 return `persona-${lejos.indexOf(Math.min(...lejos))+1}`;
}
/** Relleno de avatares: igual en ambos modos. */
export const rellenoPersona=(color:string)=>`var(--${colorGuia(color)})`;
/** Trazo de barras, anillos y puntos: en modo claro usa la columna «Trazo en claro». */
export const trazoPersona=(color:string)=>`var(--${colorGuia(color)}-trazo)`;
/** Color propuesto para alguien nuevo a cargo: el primero sin usar, con rosa y celeste al final del orden. */
export function colorSugerido(usados:readonly string[]):string{
 const u=usados.map(colorGuia),orden=[3,6,8,5,4,7,2,1].map(n=>`persona-${n}`);
 return orden.find(c=>!u.includes(c))??orden[usados.length%8];
}
