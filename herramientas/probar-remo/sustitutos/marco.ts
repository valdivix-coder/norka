// PantallaReal solo necesita estos dos accesos de MarcoReal. La captura no forma parte de esta prueba.
export const useCapturaReal=()=>null as (()=>void)|null;
export const useGestionCaptura=()=>null as {abrir:(t:unknown,descartar:boolean)=>void;bloqueada:boolean}|null;
