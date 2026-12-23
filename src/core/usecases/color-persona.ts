// Color de cada persona: uno de los ocho de la guía 4.4 («persona-1» a «persona-8») o uno libre («#rrggbb»),
// por decisión de la propietaria (23-dic-2026). Lo que no calza con esas dos formas nunca llega a la pantalla.
type Rgb=readonly [number,number,number];
const TOKEN=/^persona-[1-8]$/,LIBRE=/^#[0-9a-f]{6}$/;
export const esColorLibre=(c:string)=>LIBRE.test(c);
/** Acepta también «var(--persona-3)» y mayúsculas. Null si no es un color de persona. */
export function normalizarColor(c:string):string|null{
 const v=(/^var\(--(persona-[1-8])\)$/.exec(c)?.[1]??c).trim().toLowerCase();
 return TOKEN.test(v)||LIBRE.test(v)?v:null;
}
/** Relleno de avatares: igual en ambos modos. */
export function rellenoPersona(color:string):string{
 const c=normalizarColor(color)??"persona-1";return LIBRE.test(c)?c:`var(--${c})`;
}
/** Trazo de barras, anillos y puntos. Uno libre se aclara u oscurece lo justo para verse sobre cada fondo (3:1). */
export function trazoPersona(color:string):string{
 const c=normalizarColor(color)??"persona-1";if(!LIBRE.test(c))return `var(--${c}-trazo)`;
 return `color-mix(in srgb, ${acercar(c,"#000000","#f6f4fb")} var(--mezcla-claro), ${acercar(c,"#ffffff","#211e40")})`;
}
/** Texto sobre el color: noche (guía 4.4), salvo que uno libre no llegue a 4,5:1; ahí blanco o, en el punto medio, negro. */
export const textoSobre=(color:string)=>!LIBRE.test(color)||contraste(color,"#0b0a1a")>=4.5?undefined:contraste(color,"#ffffff")>=4.5?"#ffffff":"#000000";

/** Color propuesto para alguien nuevo a cargo: el primero sin usar, con rosa y celeste al final del orden. */
export function colorSugerido(usados:readonly string[]):string{
 const u=usados.map(normalizarColor),orden=[3,6,8,5,4,7,2,1].map(n=>`persona-${n}`);
 return orden.find(c=>!u.includes(c))??orden[usados.length%8];
}

export const aRgb=(hex:string):Rgb=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)) as unknown as Rgb;
const aHex=(c:readonly number[])=>"#"+c.map(n=>Math.round(Math.min(255,Math.max(0,n))).toString(16).padStart(2,"0")).join("");
const luz=(hex:string)=>{const [r,g,b]=aRgb(hex).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
export function contraste(a:string,b:string){const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function acercar(color:string,hacia:string,fondo:string):string{
 const a=aRgb(color),b=aRgb(hacia);
 for(let t=0;t<1;t+=.02){const c=aHex(a.map((n,i)=>n+(b[i]-n)*t));if(contraste(c,fondo)>=3)return c;}
 return hacia;
}

/** Tono 0–360, saturación y brillo 0–100: lo que mueve el cuadro del selector. */
export type Hsv={h:number;s:number;v:number};
export function deHsv({h,s,v}:Hsv):string{
 const V=v/100,C=V*s/100,x=C*(1-Math.abs((h/60)%2-1)),m=V-C,i=Math.floor(h/60)%6;
 return aHex([[C,x,0],[x,C,0],[0,C,x],[0,x,C],[x,0,C],[C,0,x]][i].map(n=>(n+m)*255));
}
export function aHsv(hex:string):Hsv{
 const [r,g,b]=aRgb(hex).map(n=>n/255),max=Math.max(r,g,b),d=max-Math.min(r,g,b);
 const h=d===0?0:max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4;
 return {h:h*60,s:max?d/max*100:0,v:max*100};
}
