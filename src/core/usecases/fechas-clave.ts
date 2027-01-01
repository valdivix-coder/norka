// 5.2 · Cálculo de fechas clave (prompt maestro §6.9). Solo aritmética: la fecha de hoy entra como texto.
export type ReglaFecha={tipo:"fija";dia:number;mes:number}|{tipo:"domingo";n:number;mes:number}|{tipo:"pascua"}|{tipo:"ingresada"};
const texto=(anio:number,mes:number,dia:number)=>`${anio}-${String(mes).padStart(2,"0")}-${String(dia).padStart(2,"0")}`;
const bisiesto=(a:number)=>a%4===0&&(a%100!==0||a%400===0);

/** Día y mes en un año dado. Un 29 de febrero se celebra el 28 cuando el año no es bisiesto. */
export const fechaFija=(anio:number,mes:number,dia:number)=>texto(anio,mes,mes===2&&dia===29&&!bisiesto(anio)?28:dia);

/** Domingo número n de un mes. */
export function domingoDelMes(anio:number,mes:number,n:number):string{
 const primero=new Date(Date.UTC(anio,mes-1,1)).getUTCDay();
 return texto(anio,mes,1+(7-primero)%7+7*(n-1));
}

/** Domingo de Pascua, algoritmo gregoriano estándar (Computus, versión anónima). */
export function domingoDePascua(anio:number):string{
 const a=anio%19,b=Math.floor(anio/100),c=anio%100,d=Math.floor(b/4),e=b%4,g=Math.floor((8*b+13)/25);
 const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
 const suma=h+l-7*m+114;
 return texto(anio,Math.floor(suma/31),suma%31+1);
}

/** Fecha de una regla en un año. Las que ingresa la familia no se calculan: nunca se suponen. */
export function fechaDeRegla(regla:ReglaFecha,anio:number):string|null{
 if(regla.tipo==="fija")return fechaFija(anio,regla.mes,regla.dia);
 if(regla.tipo==="domingo")return domingoDelMes(anio,regla.mes,regla.n);
 return regla.tipo==="pascua"?domingoDePascua(anio):null;
}
