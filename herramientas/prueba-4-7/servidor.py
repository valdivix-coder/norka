"""Servidor local del recorrido con la familia inventada de la prueba 4.7: Ana, Pablo y Emilia, con los colores que hoy recibe una familia nueva (0030)."""
import ssl,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/"tests/navegador"))
import servidor_qa as q
familia,_=q.FAMILIAS_EQUILIBRIO[2]
NOMBRES={"QA Mar":("Ana","persona-7"),"QA Luz":("Pablo","persona-4")}
for i in q.tablas["integrantes"]:
    if i["familia_id"]==familia:
        nombre,color=NOMBRES[i["nombre"]];i.update(nombre=nombre,color=color,cuentas={"nombre":nombre})
        next(c for c in q.tablas["cuentas"] if c["id"]==i["cuenta_id"])["nombre"]=nombre
for p in q.tablas["personas_a_cargo"]:
    if p["familia_id"]==familia:p["nombre"]=p["nombre"].removeprefix("QA ")
for r in q.tablas["responsabilidades"]:
    if r["familia_id"]==familia:r["titulo"]=r["titulo"].removeprefix("QA ").capitalize()
# La tarea sin tiempo estimado agrega una nota que no es parte de lo que se pregunta.
q.tablas["tareas"][:]=[t for t in q.tablas["tareas"] if t["familia_id"]!=familia or t["minutos_estimados"] is not None]
if __name__=="__main__":
    s=q.ServidorQA(("127.0.0.1",3193),q.REST);c=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);c.load_cert_chain(sys.argv[1],sys.argv[2])
    s.socket=c.wrap_socket(s.socket,server_side=True);s.serve_forever()
