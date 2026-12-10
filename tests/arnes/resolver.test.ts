import { describe, it, expect } from 'vitest';
import { ordenarResolver, gestoResolver, concluirGestoResolver, enlaceSeguro } from '../../src/core/usecases/resolver';
import type { TareaHoy } from '../../src/core/usecases/cambiar-tarea';
const tarea = (id: string, plazo_fecha: string | null, otros: Partial<TareaHoy> = {}): TareaHoy => ({ id, titulo: id, estado: 'pendiente', por_revisar: false, plazo_fecha, plazo_hora: null, ejecutor_id: 'yo', persona_a_cargo_id: null, ambito_id: null, revision: 0, ...otros });
describe('3.6 cola personal', () => {
    it('ordena vencidas, hoy, futuras y sin plazo, excluyendo ajenas, cerradas y por revisar', () => expect(ordenarResolver([tarea('n', null), tarea('b', '2026-12-12'), tarea('a', '2026-12-01'), tarea('otra', '2026-01-01', { ejecutor_id: 'otro' }), tarea('hecha', null, { estado: 'hecha' }), tarea('rev', null, { por_revisar: true })], 'yo').map(t => t.id)).toEqual(['a', 'b', 'n']));
    it('rechaza duplicados, no cuenta dos veces', () => expect(() => ordenarResolver([tarea('a', null), tarea('a', null)], 'yo')).toThrow('TAREA_DUPLICADA'));
    it('gestos: 40%, 120px, velocidad, bloqueo de eje, cancelación y valores no finitos', () => { expect(gestoResolver(119, 0, 300)).toBeNull(); expect(gestoResolver(120, 0, 300)).toBe('hecha'); expect(gestoResolver(-120, 0, 300)).toBe('posponer'); expect(gestoResolver(0, -120, 300)).toBe('proponer'); expect(gestoResolver(0, -119, 300)).toBeNull();
        expect(gestoResolver(0,-1,300,1000)).toBeNull();
        expect(gestoResolver(0,-20,300,1000)).toBe("proponer"); expect(gestoResolver(20, 0, 300, 801)).toBe('hecha'); expect(gestoResolver(1, 0, 300, 900)).toBeNull(); expect(gestoResolver(130, 130, 300)).toBeNull(); expect(gestoResolver(NaN, 0, 300)).toBeNull(); });
    it('enlaces seguros: https sin credenciales, nunca javascript o http', () => { expect(enlaceSeguro('https://example.invalid/a')).toBe('https://example.invalid/a'); for (const s of ['javascript:alert(1)', 'http://example.invalid', 'https://user:pass@example.invalid', null])
        expect(enlaceSeguro(s)).toBeNull(); });
});

it("bloqueo de eje: cambiar la dirección no cambia la acción ni usa la velocidad del otro eje",()=>{
 expect(concluirGestoResolver('x',20,-140,300,400)).toBeNull();
 expect(concluirGestoResolver('y',140,-20,300,400)).toBeNull();
 expect(concluirGestoResolver('x',120,-200,300,400)).toBe('hecha');
 expect(concluirGestoResolver('y',200,-120,300,400)).toBe('proponer');
 expect(concluirGestoResolver(null,200,0,300,1)).toBeNull();
});
