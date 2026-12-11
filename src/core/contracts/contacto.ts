import {z} from 'zod';
export const pedidoTelefono=z.object({id:z.string().uuid(),paraId:z.string().uuid()}).strict();
export const resultadoPedidoTelefono=z.object({estado:z.enum(['enviado','ya_pedido','ya_tiene_numero'])}).strict();
