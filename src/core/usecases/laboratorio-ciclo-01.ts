// L6-C01: experimental only. V7.5 public dirigida_a means delegation, not author agency.
// One narrow change at the laboratory projection, no alteration of the public contract.
export function responsablePropio(texto:string,titulo:string,autor:string,quien:string|null,tipo:string,total:number):string|null {
 if(quien!==null||!autor.trim()||tipo!=="tarea"||total!==1)return quien;
 const n=(s:string)=>s.normalize("NFC").toLowerCase().trim().replace(/[.!]$/,"").trim();
 const t=n(texto), h=n(titulo);
 const m=/^(?:yo\s+)?(?:tengo que|debo|voy a|me toca)\s+([\p{L}]+(?:ar|er|ir)\s+[^.!?;,:]+)$/u.exec(t);
 if(!m||m[1]!==h||/\b(?:y|e|o|ni|si|cuando|que|pero|aunque|no|nunca)\b/u.test(m[1]))return quien;
 return autor;
}
