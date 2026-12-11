import {z} from "zod";

// Forma guardada en responsabilidades.recurrencia (§6.7). Compatible con el catálogo v1
// ({tipo,cada,dias,dia_mes}) y con la interpretación ({tipo,cada,dias}); `mes` e `inicio` son opcionales.
export const diasSemana=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"] as const;
export const esquemaRecurrencia=z.object({
 tipo:z.enum(["diaria","semanal","mensual","anual","cada_n"]),
 cada:z.number().int().min(1).max(366),
 dias:z.array(z.enum(diasSemana)).default([]),
 dia_mes:z.number().int().min(1).max(31).nullable().default(null),
 mes:z.number().int().min(1).max(12).nullable().default(null),
 inicio:z.iso.date().nullable().default(null),
});
export type Recurrencia=z.infer<typeof esquemaRecurrencia>;
