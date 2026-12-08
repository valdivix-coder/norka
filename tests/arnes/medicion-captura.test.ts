import {it,expect} from "vitest";
import {medirCaptura} from "../../src/lib/medicion-captura";
const m={inicio:0,capturar:1000,primeraTecla:1900,ultimaTecla:4800,guardar:4900,recibo:5000,origen:"texto" as const};
it("descompone texto en app y escritura hasta el recibo",()=>{
 expect(medirCaptura(m)).toEqual({origen:"texto",total:5000,app:2100,escritura:2900});
 expect(medirCaptura({...m,inicio:800})).toMatchObject({total:4200,app:1300});
});
it("voz empieza en el pointerdown y conserva el tiempo hasta guardar",()=>{
 expect(medirCaptura({...m,origen:"voz"})).toEqual({origen:"voz",total:4000});
});
it("sin escritura mide todo como app y rechaza marcas inválidas",()=>{
 expect(medirCaptura({inicio:0,capturar:1,guardar:2,recibo:3,origen:"texto"})).toMatchObject({total:3,escritura:0,app:3});
 expect(medirCaptura({...m,recibo:100})).toBeNull();
 expect(medirCaptura({...m,inicio:NaN})).toBeNull();
 expect(medirCaptura({...m,guardar:-1})).toBeNull();
});
