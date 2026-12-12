import {it,expect} from "vitest";
import {fechaCorta,repeticionTexto} from "../../src/lib/familia/formato-entendi";
import type {Recurrencia} from "../../src/core/usecases/comprension";
it("fecha corta chilena sin punto y sin desplazamiento de día por zona",()=>{expect(fechaCorta("2026-12-14")).toBe("lun 14");});
it.each([
 [{tipo:"diaria",cada:1,dias:[]},"Todos los días"], [{tipo:"diaria",cada:2,dias:[]},"Día por medio"], [{tipo:"diaria",cada:3,dias:[]},"Cada 3 días"],
 [{tipo:"semanal",cada:1,dias:["lunes","sábado","domingo"]},"Todos los lunes, sábados y domingos"], [{tipo:"semanal",cada:1,dias:[]},"Todas las semanas"],
 [{tipo:"semanal",cada:2,dias:[]},"Semana por medio"], [{tipo:"semanal",cada:2,dias:["domingo"]},"Semana por medio los domingos"], [{tipo:"semanal",cada:3,dias:[]},"Cada 3 semanas"],
 [{tipo:"mensual",cada:1,dias:[]},"Todos los meses"], [{tipo:"mensual",cada:3,dias:[]},"Cada 3 meses"],
 [{tipo:"anual",cada:1,dias:[]},"Todos los años"], [{tipo:"anual",cada:2,dias:[]},"Cada 2 años"], [{tipo:"cada_n",cada:5,dias:[]},"Cada 5 días"]
] as [Recurrencia,string][])("formato %j → %s",(r,texto)=>{expect(repeticionTexto(r)).toBe(texto);});
