import {describe,it,expect} from 'vitest';
import {esGestoActualizar} from '../../src/lib/gesto-actualizar';
describe('actualización por gesto',()=>{it('exige 80 px hacia abajo y predominio vertical',()=>{expect(esGestoActualizar(0,80)).toBe(true);expect(esGestoActualizar(20,100)).toBe(true);expect(esGestoActualizar(0,79)).toBe(false);expect(esGestoActualizar(0,-100)).toBe(false);expect(esGestoActualizar(100,80)).toBe(false);expect(esGestoActualizar(0,Infinity)).toBe(false);});});
