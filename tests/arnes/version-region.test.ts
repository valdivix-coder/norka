import {afterEach,expect,it,vi} from "vitest";
import {GET} from "../../src/app/version/route";
afterEach(()=>vi.unstubAllEnvs());
it("informa la región de ejecución conservando la compilación y sin caché",async()=>{
 vi.stubEnv("VERCEL_REGION","gru1");
 vi.stubEnv("REMO_COMPILACION","revision-ficticia");
 const r=GET();
 expect(await r.json()).toEqual({compilacion:"revision-ficticia",region:"gru1"});
 expect(r.headers.get("Cache-Control")).toBe("no-store");
});
it("permite comprobar una ejecución local sin variables de Vercel",async()=>{
 vi.stubEnv("VERCEL_REGION",undefined);
 vi.stubEnv("REMO_COMPILACION",undefined);
 expect(await GET().json()).toEqual({compilacion:"local",region:"local"});
});
