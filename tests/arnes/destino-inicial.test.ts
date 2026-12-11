import {expect,it,vi,afterEach} from "vitest";
import {destinoInicial} from "../../src/lib/familia/destino-inicial";
const ids=[1,2,3,4].map(n=>"00000000-0000-4000-8000-00000000000"+n);
const familias=ids.slice(0,3).map(familia_id=>({familia_id}));
it("resuelve 0, 1 y 3 familias usando solo pertenencias autorizadas",()=>{
 expect(destinoInicial([],ids[0])).toBe("/cuenta");
 expect(destinoInicial([familias[0]],undefined)).toBe("/familia/"+ids[0]+"/hoy");
 expect(destinoInicial(familias,ids[1])).toBe("/familia/"+ids[1]+"/hoy");
 expect(destinoInicial(familias,undefined)).toBe("/cuenta");
 expect(destinoInicial(familias,ids[3])).toBe("/cuenta");
 expect(destinoInicial(familias,"https://ejemplo.invalid")).toBe("/cuenta");
});
const mocks=vi.hoisted(()=>({set:vi.fn(),get:vi.fn(),cuenta:vi.fn(),familias:vi.fn()}));
vi.mock("next/headers",()=>({cookies:async()=>({set:mocks.set,get:mocks.get})}));
vi.mock("../../src/lib/familia/cuenta",()=>({
 cuentaActual:mocks.cuenta,almacenFamilias:()=>({familiasDeCuenta:mocks.familias}),
}));
import {recordarFamiliaAccion} from "../../src/app/familia/ultima-acciones";
afterEach(()=>vi.resetAllMocks());
it("solo recuerda una familia de la cuenta activa con cookie protegida",async()=>{
 mocks.cuenta.mockResolvedValue("cuenta-ficticia");
 mocks.familias.mockResolvedValue(familias);
 await recordarFamiliaAccion(ids[1],"cuenta-ficticia");
 expect(mocks.familias).toHaveBeenCalledWith("cuenta-ficticia");
 expect(mocks.set).toHaveBeenCalledWith("remo-ultima-familia",ids[1],expect.objectContaining({httpOnly:true,sameSite:"lax",maxAge:15552000,path:"/"}));
});
it("rechaza familia ajena, UUID inválido, ausencia y cambio de sesión",async()=>{
 mocks.cuenta.mockResolvedValue("cuenta-ficticia");
 mocks.familias.mockResolvedValue(familias);
 await recordarFamiliaAccion(ids[3],"cuenta-ficticia");
 await recordarFamiliaAccion("invalido","cuenta-ficticia");
 await recordarFamiliaAccion(ids[0],"otra-cuenta");
 mocks.cuenta.mockResolvedValue(null);
 await recordarFamiliaAccion(ids[0],"cuenta-ficticia");
 expect(mocks.set).not.toHaveBeenCalled();
});

it("no reescribe la cookie de la misma familia ni invalida otra vez la entrada",async()=>{
 mocks.cuenta.mockResolvedValue("cuenta-ficticia");
 mocks.familias.mockResolvedValue(familias);
 mocks.get.mockReturnValue({value:ids[0]});
 await recordarFamiliaAccion(ids[0],"cuenta-ficticia");
 expect(mocks.set).not.toHaveBeenCalled();
});
