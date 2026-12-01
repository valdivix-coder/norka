// Preregistered BEFORE actual comparison. This module is read-only; it never modifies adaptation.
import assert from 'node:assert/strict';
export const UMBRAL=.85;
export const normalizar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const palabras=s=>normalizar(s).split(' ').filter(Boolean);
const dice=(a,b)=>{const x=new Set(palabras(a)),y=new Set(palabras(b));return x.size+y.size?2*[...x].filter(w=>y.has(w)).length/(x.size+y.size):0;};
const similitud=(a,b)=>{a=normalizar(a);b=normalizar(b);let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let k=1;k<=b.length;k++)q[k]=Math.min(q[k-1]+1,p[k]+1,p[k-1]+(a[i-1]===b[k-1]?0:1));p=q;}return 1-p[b.length]/Math.max(a.length,b.length,1);};
const objeto=(c,h)=>c.objetos?.some(a=>h.objetos?.some(b=>normalizar(a)===normalizar(b)||dice(a,b)>=UMBRAL))??false;
const fenomeno=(c,h)=>c.fenomenos?.some(a=>h.fenomenos?.includes(a))??false;
export function compararDuplicados(cs,hs){
 assert(cs.length===80&&hs.length>0);
 const coincidencias=[],dudosas=[];let max=0;
 for(const c of cs)for(const h of hs){const s=similitud(c.texto,h.texto),d=dice(c.texto,h.texto);max=Math.max(max,s,d);const exacto=normalizar(c.texto)===normalizar(h.texto);
 const alto=s>=UMBRAL||d>=UMBRAL;
 const mismaEstructura=fenomeno(c,h)||(c.acciones===h.acciones&&c.verbos?.some(v=>h.verbos?.includes(v)));
 const mismoObjeto=objeto(c,h);
 if(exacto||alto&&mismaEstructura&&mismoObjeto)coincidencias.push({id:c.id,fuente:h.fuente,referencia:h.id,exacto,s,d,mismaEstructura,mismoObjeto});
 else if(alto)dudosas.push({id:c.id,fuente:h.fuente,referencia:h.id,s,d,mismaEstructura,mismoObjeto});
 }
 return {umbral:UMBRAL,comparaciones:cs.length*hs.length,historicas:hs.length,max,coincidencias,dudosas,excluirPrimario:[...new Set([...coincidencias,...dudosas].map(x=>x.id))]};
}
