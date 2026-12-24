// Se agrega al final de axe. Una pantalla entra con un fundido de 220 ms (guía 9.4): medir el contraste a mitad de camino
// da colores mezclados que nadie alcanza a leer. Espera a que terminen las animaciones con fin y audita lo mismo de siempre.
// Las que no terminan nunca no se esperan; si algo tarda más de 2 s, audita igual.
(()=>{const correr=axe.run.bind(axe);axe.run=async(...a)=>{
 const finitas=document.getAnimations().filter(x=>x.playState==="running"&&Number.isFinite(x.effect?.getComputedTiming().endTime));
 await Promise.race([Promise.allSettled(finitas.map(x=>x.finished)),new Promise(r=>setTimeout(r,2000))]);
 return correr(...a);
};})();
