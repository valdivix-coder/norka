import {z} from "zod";
import {partesValidas} from "../usecases/acuerdo";
// Quién propone o responde sale de la sesión, nunca del navegador.
const partes=z.array(z.strictObject({id:z.guid(),proporcion:z.number().int().min(0).max(100)})).max(20).refine(partesValidas);
export const esquemaProponerAcuerdo=z.strictObject({id:z.uuid(),partes});
export const esquemaResponderAcuerdo=z.strictObject({id:z.uuid(),respuesta:z.enum(["aceptar","declinar","retirar"])});
export const filaAcuerdo=z.object({id:z.guid(),de_id:z.guid(),partes:z.record(z.guid(),z.number().int().min(0).max(100)),acepte:z.boolean()}).nullable();
export const filaEstadoAcuerdo=z.object({id:z.guid(),estado:z.enum(["enviado","vigente","declinado","retirado","vencido"])});
