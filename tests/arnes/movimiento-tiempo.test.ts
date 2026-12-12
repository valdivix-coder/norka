import {afterEach,it,expect,vi} from 'vitest';
import {valorToken,msToken} from '../../src/lib/movimiento';
afterEach(()=>vi.unstubAllGlobals());

it.each([
 ['--mov-pantalla','.32s',320],
 ['--mov-estandar','0.22s',220],
 ['--mov-micro','120ms',120],
 ['--resorte-rigidez','380',380],
 ['--traslado-detalle','24px',24],
 ['--gesto-fila-umbral','0.5',0.5],
])('H-3.5-1: el lector compartido interpreta %s calculado como %s',(nombre,calculado,esperado)=>{
 const raiz={};vi.stubGlobal('document',{documentElement:raiz});
 const estilo=vi.fn((elemento:unknown)=>{expect(elemento).toBe(raiz);return {getPropertyValue:(propiedad:string)=>{expect(propiedad).toBe(nombre);return calculado;}};});
 vi.stubGlobal('getComputedStyle',estilo);
 expect(valorToken(nombre)).toBe(esperado);expect(msToken(nombre)).toBe(esperado);
});
