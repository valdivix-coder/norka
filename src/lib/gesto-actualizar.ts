// Guía Remo 4.0 §13: gesto actualizar, 80 px; descartar desplazamientos laterales.
export function esGestoActualizar(dx:number,dy:number):boolean{return Number.isFinite(dx)&&Number.isFinite(dy)&&dy>=80&&Math.abs(dx)<=dy*Math.tan(Math.PI/6);}
