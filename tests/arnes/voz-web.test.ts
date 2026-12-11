import {afterEach,describe,expect,it,vi} from "vitest";
import {vozWeb} from "../../src/data/voz-web";
class Reconocimiento {
 static ultimo:Reconocimiento;
 onstart:(()=>void)|null=null;onend:(()=>void)|null=null;onerror:(()=>void)|null=null;
 onresult:((e:{results:unknown[]})=>void)|null=null;
 constructor(){Reconocimiento.ultimo=this;}
 start(){this.onstart?.();}
 stop(){this.onend?.();}
 abort(){this.onend?.();}
}
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});
describe("voz web sin servicios externos",()=>{
 it("entrega parcial y final una vez",()=>{vi.stubGlobal("window",{SpeechRecognition:Reconocimiento});const inicio=vi.fn(),texto=vi.fn(),fin=vi.fn(),error=vi.fn();const s=vozWeb.iniciar({inicio,texto,fin,error});Reconocimiento.ultimo.onresult?.({results:[[{transcript:"pagar mañana"}]]});s.terminar();s.terminar();expect(inicio).toHaveBeenCalledOnce();expect(texto).toHaveBeenCalledWith("pagar mañana");expect(fin).toHaveBeenCalledExactlyOnceWith("pagar mañana");expect(error).not.toHaveBeenCalled();});
 it("cancelar descarta parciales y callbacks tardíos",()=>{vi.stubGlobal("window",{SpeechRecognition:Reconocimiento});const fin=vi.fn(),error=vi.fn();const s=vozWeb.iniciar({texto:vi.fn(),fin,error});s.cancelar();Reconocimiento.ultimo.onresult?.({results:[[{transcript:"cancelado"}]]});Reconocimiento.ultimo.onend?.();expect(fin).not.toHaveBeenCalled();expect(error).not.toHaveBeenCalled();});
 it("silencio no se considera éxito",()=>{vi.stubGlobal("window",{SpeechRecognition:Reconocimiento});const fin=vi.fn(),error=vi.fn();vozWeb.iniciar({texto:vi.fn(),fin,error}).terminar();expect(fin).not.toHaveBeenCalled();expect(error).toHaveBeenCalledExactlyOnceWith("","sin-texto");});
});
