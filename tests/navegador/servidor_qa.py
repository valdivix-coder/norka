"""REST de prueba local. Datos sintéticos en memoria, sin conexión a Supabase real."""
import os
from pathlib import Path
import semana_qa
import hashlib
import uuid
from threading import Lock
import json
import ssl
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

FAMILIA = "00000000-0000-4000-8000-000000000001"
CUENTA = "00000000-0000-4000-8000-000000000002"
PERSONA = "00000000-0000-4000-8000-000000000003"
HOGAR = "00000000-0000-4000-8000-000000000004"
TOKEN = "a" * 43
ahora = datetime.now(timezone.utc)
base = dict(familia_id=FAMILIA, cumple_dia=None, cumple_mes=None,
            anio_nacimiento=None, va_al_colegio=False, archivada_en=None, revision=0)
capturas = {}
lock = Lock()
tablas = {
    "tareas": [],
    "sesiones": [{"cuenta_id": CUENTA, "hash_token": hashlib.sha256(TOKEN.encode()).hexdigest(),
                  "creada_en": ahora.isoformat(), "caduca_en": (ahora+timedelta(days=1)).isoformat(),
                  "revocada_en": None}],
    "cuentas": [{"id": CUENTA, "nombre": "Cuenta de prueba", "correo": "qa@example.invalid"}],
    "identidades": [{"cuenta_id": CUENTA, "proveedor": "google", "sub": "solo-pruebas"}],
    "familias": [{"id": FAMILIA, "nombre": "Familia de prueba"}],
    "integrantes": [{"id": "00000000-0000-4000-8000-000000000005", "cuenta_id": CUENTA,
                     "familia_id": FAMILIA, "estado": "activo", "rol_familiar": "padre",
                     "rol_etiqueta": None, "permiso": "administrador", "participacion": "corresponsable",
                     "cuota_objetivo": 100, "color": "persona-1", "icono": "persona",
                     "cumple_dia": None, "cumple_mes": None, "telefono": None, "revision": 0,
                     "cuentas": {"nombre": "Cuenta de prueba"}, "familias": {"nombre": "Familia de prueba"}}],
    "personas_a_cargo": [
        dict(base, id=HOGAR, tipo="hogar", nombre="El hogar", color="ambito-hogar", icono="puerta"),
        dict(base, id=PERSONA, tipo="hija_hijo", nombre="Persona de prueba",
             color="persona-2", icono="persona", cumple_dia=12, cumple_mes=3)
    ],
    "ambitos": [
        {"id": f"00000000-0000-4000-8000-{n+100:012d}", "familia_id": FAMILIA,
         "nombre": nombre, "color": "ambito-"+color, "icono": icono,
         "orden": n, "exige_plazo": False, "revision": 0}
        for n, (nombre,color,icono) in enumerate([
            ("Salud","salud","cruz"), ("Colegio","colegio","birrete"),
            ("Pagos y finanzas","pagos","tarjeta"), ("Crianza diaria","crianza","corazon"),
            ("Hogar","hogar","puerta"), ("Mascotas","mascotas","huella"),
            ("Trámites","tramites","documento"), ("Compras","compras","bolsa")
        ])
    ]
}

# Familia adicional exclusiva de 3.1; no cambia la sesión ni los datos de recorridos anteriores.
FAMILIA_PLANTILLAS = "00000000-0000-4000-8000-000000000011"
CUENTA_PLANTILLAS = "00000000-0000-4000-8000-000000000012"
HOGAR_PLANTILLAS = "00000000-0000-4000-8000-000000000014"
TOKEN_PLANTILLAS = "b" * 43
OTRO_PLANTILLAS = "00000000-0000-4000-8000-000000000016"
tablas["sesiones"].append(dict(tablas["sesiones"][0], cuenta_id=CUENTA_PLANTILLAS, hash_token=hashlib.sha256(TOKEN_PLANTILLAS.encode()).hexdigest()))
tablas["cuentas"].extend([{"id":CUENTA_PLANTILLAS,"nombre":"QA Ana","correo":"plantillas-a@example.invalid"}, {"id":"00000000-0000-4000-8000-000000000022","nombre":"QA Bea","correo":"plantillas-b@example.invalid"}])
tablas["familias"].append({"id":FAMILIA_PLANTILLAS,"nombre":"Familia QA plantillas"})
for n,cuenta,nombre in [(15,CUENTA_PLANTILLAS,"QA Ana"),(16,"00000000-0000-4000-8000-000000000022","QA Bea")]:
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=f"00000000-0000-4000-8000-{n:012d}",familia_id=FAMILIA_PLANTILLAS,cuenta_id=cuenta,cuentas={"nombre":nombre},familias={"nombre":"Familia QA plantillas"},cuota_objetivo=50))
tablas["personas_a_cargo"].append(dict(tablas["personas_a_cargo"][0],id=HOGAR_PLANTILLAS,familia_id=FAMILIA_PLANTILLAS))
tablas["ambitos"].extend([dict(a,id=f"00000000-0000-4000-8000-{n+200:012d}",familia_id=FAMILIA_PLANTILLAS) for n,a in enumerate(list(tablas["ambitos"]))])
tablas.update(responsabilidades=[],propuestas=[],actividad=[],recordatorios=[])

# Familia adicional exclusiva de 3.3 (recordatorios en Hoy); no cambia los datos de recorridos anteriores.
FAMILIA_RECORDATORIOS = "00000000-0000-4000-8000-000000000031"
CUENTA_RECORDATORIOS = "00000000-0000-4000-8000-000000000032"
INTEGRANTE_RECORDATORIOS = "00000000-0000-4000-8000-000000000035"
TOKEN_RECORDATORIOS = "c" * 43
tablas["sesiones"].append(dict(tablas["sesiones"][0], cuenta_id=CUENTA_RECORDATORIOS, hash_token=hashlib.sha256(TOKEN_RECORDATORIOS.encode()).hexdigest()))
tablas["cuentas"].append({"id":CUENTA_RECORDATORIOS,"nombre":"QA Rita","correo":"recordatorios@example.invalid"})
tablas["familias"].append({"id":FAMILIA_RECORDATORIOS,"nombre":"Familia QA recordatorios"})
tablas["integrantes"].append(dict(tablas["integrantes"][0],id=INTEGRANTE_RECORDATORIOS,familia_id=FAMILIA_RECORDATORIOS,cuenta_id=CUENTA_RECORDATORIOS,cuentas={"nombre":"QA Rita"},familias={"nombre":"Familia QA recordatorios"}))
tablas["personas_a_cargo"].append(dict(tablas["personas_a_cargo"][0],id="00000000-0000-4000-8000-000000000034",familia_id=FAMILIA_RECORDATORIOS))
tablas["ambitos"].extend([dict(a,id=f"00000000-0000-4000-8000-{n+300:012d}",familia_id=FAMILIA_RECORDATORIOS) for n,a in enumerate(list(tablas["ambitos"])[:8])])
for n,(titulo,fecha,hora,regla,enviar) in enumerate([
    ("Pagar la cuenta de la luz","2026-12-20",None,"pagos_3_dias","2026-12-17T12:00:00+00:00"),
    ("Lavar la loza","2026-12-18","18:30:00","hora_antes","2026-12-18T20:30:00+00:00")]):
    tarea=f"00000000-0000-4000-8000-{n+340:012d}"
    tablas["tareas"].append({"id":tarea,"familia_id":FAMILIA_RECORDATORIOS,"titulo":titulo,"plazo_fecha":fecha,"plazo_hora":hora,
        "estado":"pendiente","por_revisar":False,"captura_id":None,"revision":0,"creado_en":ahora.isoformat(),
        "persona_a_cargo_id":None,"ambito_id":None,"ejecutor_id":INTEGRANTE_RECORDATORIOS})
    tablas["recordatorios"].append({"id":f"00000000-0000-4000-8000-{n+350:012d}","familia_id":FAMILIA_RECORDATORIOS,"tarea_id":tarea,
        "destinatario_id":INTEGRANTE_RECORDATORIOS,"regla":regla,"enviar_en":enviar,"estado":"pendiente"})

# Familia adicional exclusiva de 3.4 (avance de la semana). Las fechas se calculan desde hoy en Chile,
# así la prueba vale cualquier día: lunes hecha, lunes pendiente (vencida salvo que hoy sea lunes),
# domingo pendiente (próxima) y una sin persona a cargo el domingo.
FAMILIA_AVANCE = "00000000-0000-4000-8000-000000000041"
CUENTA_AVANCE = "00000000-0000-4000-8000-000000000042"
INTEGRANTE_AVANCE = "00000000-0000-4000-8000-000000000045"
EMILIA_AVANCE = "00000000-0000-4000-8000-000000000043"
HOGAR_AVANCE = "00000000-0000-4000-8000-000000000044"
TOKEN_AVANCE = "d" * 43
HOY_CHILE = datetime.now(ZoneInfo("America/Santiago")).date()
recordatorios_avisos={}
LUNES = HOY_CHILE - timedelta(days=HOY_CHILE.weekday())
DOMINGO = LUNES + timedelta(days=6)
tablas["sesiones"].append(dict(tablas["sesiones"][0], cuenta_id=CUENTA_AVANCE, hash_token=hashlib.sha256(TOKEN_AVANCE.encode()).hexdigest()))
tablas["cuentas"].append({"id":CUENTA_AVANCE,"nombre":"QA Teo","correo":"avance@example.invalid"})
tablas["familias"].append({"id":FAMILIA_AVANCE,"nombre":"Familia QA avance"})
tablas["integrantes"].append(dict(tablas["integrantes"][0],id=INTEGRANTE_AVANCE,familia_id=FAMILIA_AVANCE,cuenta_id=CUENTA_AVANCE,cuentas={"nombre":"QA Teo"},familias={"nombre":"Familia QA avance"}))
tablas["personas_a_cargo"].extend([
    dict(base,familia_id=FAMILIA_AVANCE,id=HOGAR_AVANCE,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"),
    dict(base,familia_id=FAMILIA_AVANCE,id=EMILIA_AVANCE,tipo="hija_hijo",nombre="Emilia",color="persona-3",icono="persona",cumple_dia=12,cumple_mes=3)])
tablas["ambitos"].extend([dict(a,id=f"00000000-0000-4000-8000-{n+400:012d}",familia_id=FAMILIA_AVANCE) for n,a in enumerate(list(tablas["ambitos"])[:8])])
for n,(titulo,fecha,estado,persona,por_revisar) in enumerate([
    ("Control con la pediatra",LUNES,"hecha",EMILIA_AVANCE,False),
    ("Firmar la libreta",LUNES,"pendiente",EMILIA_AVANCE,False),
    ("Comprar el uniforme",DOMINGO,"pendiente",EMILIA_AVANCE,False),
    ("Regar las plantas",DOMINGO,"pendiente",None,False),
    ("Tarea descartada",LUNES,"descartada",EMILIA_AVANCE,False),
    ("Captura sin confirmar",DOMINGO,"pendiente",EMILIA_AVANCE,True),
    ("Fuera de la semana",DOMINGO+timedelta(days=1),"pendiente",EMILIA_AVANCE,False)]):
    tablas["tareas"].append({"id":f"00000000-0000-4000-8000-{n+440:012d}","familia_id":FAMILIA_AVANCE,"titulo":titulo,
        "plazo_fecha":fecha.isoformat(),"plazo_hora":None,"estado":estado,"por_revisar":por_revisar,"persona_a_cargo_id":persona,
        "ambito_id":None,"ejecutor_id":INTEGRANTE_AVANCE,"captura_id":None,"revision":0,"creado_en":ahora.isoformat()})

# 3.9 (Buscar) usa la misma familia: una responsabilidad y seis tareas fuera de la semana (no cambian el avance).
tablas["responsabilidades"].append({"id":"00000000-0000-4000-8000-000000000460","familia_id":FAMILIA_AVANCE,"titulo":"Llevar a Emilia al colegio",
    "estado":"activa","persona_a_cargo_id":EMILIA_AVANCE,"ambito_id":"00000000-0000-4000-8000-000000000401","titular_id":INTEGRANTE_AVANCE,
    "creado_en":ahora.isoformat(),"revision":0})
for n,cosa in enumerate(["pan","leche","fruta","cuadernos","lápices","pañales"]):
    tablas["tareas"].append({"id":f"00000000-0000-4000-8000-{n+470:012d}","familia_id":FAMILIA_AVANCE,"titulo":"Comprar "+cosa,
        "plazo_fecha":(DOMINGO+timedelta(days=30)).isoformat(),"plazo_hora":None,"estado":"pendiente","por_revisar":False,
        "persona_a_cargo_id":None,"ambito_id":None,"ejecutor_id":None,"captura_id":None,"revision":0,"creado_en":ahora.isoformat()})

# Familia adicional exclusiva de 3.5 (Hoy con gestos): sus tareas cambian durante la prueba, por eso no se comparte.
FAMILIA_GESTOS = "00000000-0000-4000-8000-000000000051"
CUENTA_GESTOS = "00000000-0000-4000-8000-000000000052"
TOMAS_GESTOS = "00000000-0000-4000-8000-000000000053"
HOGAR_GESTOS = "00000000-0000-4000-8000-000000000054"
INTEGRANTE_GESTOS = "00000000-0000-4000-8000-000000000055"
ANA_GESTOS = "00000000-0000-4000-8000-000000000056"
TOKEN_GESTOS = "e" * 43
tablas["sesiones"].append(dict(tablas["sesiones"][0], cuenta_id=CUENTA_GESTOS, hash_token=hashlib.sha256(TOKEN_GESTOS.encode()).hexdigest()))
tablas["cuentas"].extend([{"id":CUENTA_GESTOS,"nombre":"QA Sol","correo":"gestos@example.invalid"},
    {"id":"00000000-0000-4000-8000-000000000057","nombre":"QA Ana","correo":"gestos-ana@example.invalid"}])
tablas["familias"].append({"id":FAMILIA_GESTOS,"nombre":"Familia QA gestos"})
for ident,cuenta,nombre in [(INTEGRANTE_GESTOS,CUENTA_GESTOS,"QA Sol"),(ANA_GESTOS,"00000000-0000-4000-8000-000000000057","QA Ana")]:
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,familia_id=FAMILIA_GESTOS,cuenta_id=cuenta,nombre=nombre,cuentas={"nombre":nombre},familias={"nombre":"Familia QA gestos"}))
tablas["personas_a_cargo"].extend([
    dict(base,familia_id=FAMILIA_GESTOS,id=HOGAR_GESTOS,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"),
    dict(base,familia_id=FAMILIA_GESTOS,id=TOMAS_GESTOS,tipo="hija_hijo",nombre="Tomás",color="persona-2",icono="persona")])
tablas["ambitos"].extend([dict(a,id=f"00000000-0000-4000-8000-{n+500:012d}",familia_id=FAMILIA_GESTOS,exige_plazo=n in (0,1,2,6))
    for n,a in enumerate(list(tablas["ambitos"])[:8])])
SALUD_GESTOS,PAGOS_GESTOS,HOGAR_AMBITO_GESTOS="00000000-0000-4000-8000-000000000500","00000000-0000-4000-8000-000000000502","00000000-0000-4000-8000-000000000504"
for n,(titulo,fecha,hora,ejecutor,persona,ambito) in enumerate([
    ("Sacar la basura",HOY_CHILE,None,INTEGRANTE_GESTOS,HOGAR_GESTOS,HOGAR_AMBITO_GESTOS),
    ("Pagar el gas",HOY_CHILE,"18:00:00",INTEGRANTE_GESTOS,None,PAGOS_GESTOS),
    ("Llamar al dentista",HOY_CHILE-timedelta(days=10),None,INTEGRANTE_GESTOS,TOMAS_GESTOS,SALUD_GESTOS),
    ("Comprar remedios",HOY_CHILE,None,ANA_GESTOS,TOMAS_GESTOS,SALUD_GESTOS),
    ("Regar el jardín",HOY_CHILE,None,INTEGRANTE_GESTOS,HOGAR_GESTOS,HOGAR_AMBITO_GESTOS)]):
    tablas["tareas"].append({"id":f"00000000-0000-4000-8000-{n+540:012d}","familia_id":FAMILIA_GESTOS,"titulo":titulo,
        "plazo_fecha":fecha.isoformat(),"plazo_hora":hora,"estado":"pendiente","por_revisar":False,"persona_a_cargo_id":persona,
        "ambito_id":ambito,"ejecutor_id":ejecutor,"captura_id":None,"revision":0,"cerrada_por":None,"cerrada_en":None,"creado_en":ahora.isoformat()})
# 3.6: familia sintética independiente; no altera las pruebas de Hoy.
FAMILIA_RESOLVER="00000000-0000-4000-8000-000000000701"
CUENTA_RESOLVER="00000000-0000-4000-8000-000000000702"
PERSONA_RESOLVER="00000000-0000-4000-8000-000000000703"
INTEGRANTE_RESOLVER="00000000-0000-4000-8000-000000000705"
OTRO_RESOLVER="00000000-0000-4000-8000-000000000706"
AMBITO_RESOLVER="00000000-0000-4000-8000-000000000704"
TOKEN_RESOLVER="f"*43
RESP_RESOLVER="00000000-0000-4000-8000-000000000710"
tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=CUENTA_RESOLVER,hash_token=hashlib.sha256(TOKEN_RESOLVER.encode()).hexdigest()))
tablas["cuentas"].extend([dict(id=CUENTA_RESOLVER,nombre="QA Mar",correo="gestion@example.invalid"),dict(id="00000000-0000-4000-8000-000000000707",nombre="QA Luz",correo="gestion-luz@example.invalid")])
tablas["familias"].append(dict(id=FAMILIA_RESOLVER,nombre="Familia QA gestión"))
for ident,cuenta,nombre in [(INTEGRANTE_RESOLVER,CUENTA_RESOLVER,"QA Mar"),(OTRO_RESOLVER,"00000000-0000-4000-8000-000000000707","QA Luz")]:
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,cuenta_id=cuenta,familia_id=FAMILIA_RESOLVER,nombre=nombre,cuentas={"nombre":nombre},familias={"nombre":"Familia QA gestión"}))
tablas["personas_a_cargo"].append(dict(base,id=PERSONA_RESOLVER,familia_id=FAMILIA_RESOLVER,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"))
tablas["ambitos"].append(dict(id=AMBITO_RESOLVER,familia_id=FAMILIA_RESOLVER,nombre="Hogar",nombre_base="Hogar",color="ambito-hogar",icono="puerta",orden=1,exige_plazo=False,revision=0,archivada=False))
tablas["responsabilidades"].append(dict(id=RESP_RESOLVER,familia_id=FAMILIA_RESOLVER,titulo="QA ordenar patio",persona_a_cargo_id=PERSONA_RESOLVER,ambito_id=AMBITO_RESOLVER,titular_id=INTEGRANTE_RESOLVER,estado="activa",revision=0,recurrencia=None,minutos_estimados=15,seguimiento_meses=None,telefono="+56911111111",enlace="https://example.invalid/qa",plantilla=None))
for n,titulo in enumerate(["QA llamar al jardín","QA ordenar la mesa","QA preparar materiales"]):
    tablas["tareas"].append(dict(id=f"00000000-0000-4000-8000-{720+n:012d}",familia_id=FAMILIA_RESOLVER,titulo=titulo,persona_a_cargo_id=PERSONA_RESOLVER,ambito_id=AMBITO_RESOLVER,ejecutor_id=INTEGRANTE_RESOLVER,plazo_fecha=(HOY_CHILE+timedelta(days=n-1)).isoformat(),plazo_hora=None,estado="pendiente",por_revisar=False,revision=0,responsabilidad_id=RESP_RESOLVER,minutos_estimados=15,cerrada_por=None,cerrada_en=None,creado_en=ahora.isoformat()))

# 3.7: familia independiente, sin alterar los intentos de Hoy de 3.5.
FAMILIA_GESTION="00000000-0000-4000-8000-000000000801"
CUENTA_GESTION="00000000-0000-4000-8000-000000000802"
PERSONA_GESTION="00000000-0000-4000-8000-000000000803"
INTEGRANTE_GESTION="00000000-0000-4000-8000-000000000805"
OTRO_GESTION="00000000-0000-4000-8000-000000000806"
AMBITO_GESTION="00000000-0000-4000-8000-000000000804"
TOKEN_GESTION="g"*43
RESP_GESTION="00000000-0000-4000-8000-000000000810"
tablas["plantillas_familia"]=[]
tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=CUENTA_GESTION,hash_token=hashlib.sha256(TOKEN_GESTION.encode()).hexdigest()))
tablas["cuentas"].extend([dict(id=CUENTA_GESTION,nombre="QA Mar",correo="gestion@example.invalid"),dict(id="00000000-0000-4000-8000-000000000807",nombre="QA Luz",correo="gestion-luz@example.invalid")])
tablas["familias"].append(dict(id=FAMILIA_GESTION,nombre="Familia QA gestión"))
for ident,cuenta,nombre in [(INTEGRANTE_GESTION,CUENTA_GESTION,"QA Mar"),(OTRO_GESTION,"00000000-0000-4000-8000-000000000807","QA Luz")]:
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,cuenta_id=cuenta,familia_id=FAMILIA_GESTION,nombre=nombre,cuentas={"nombre":nombre},familias={"nombre":"Familia QA gestión"}))
tablas["personas_a_cargo"].append(dict(base,id=PERSONA_GESTION,familia_id=FAMILIA_GESTION,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"))
tablas["ambitos"].append(dict(id=AMBITO_GESTION,familia_id=FAMILIA_GESTION,nombre="Hogar",nombre_base="Hogar",color="ambito-hogar",icono="puerta",orden=1,exige_plazo=False,revision=0,archivada=False))
tablas["responsabilidades"].append(dict(id=RESP_GESTION,familia_id=FAMILIA_GESTION,titulo="QA ordenar patio",persona_a_cargo_id=PERSONA_GESTION,ambito_id=AMBITO_GESTION,titular_id=INTEGRANTE_GESTION,estado="activa",revision=0,recurrencia=None,minutos_estimados=15,seguimiento_meses=None,telefono="+56911111111",enlace="https://example.invalid/qa",plantilla=None))
# Las tres caen siempre en la semana en curso (lunes, hoy y domingo), como en 3.4: el avance «0 de 3» vale cualquier día.
for n,(titulo,fecha) in enumerate([("QA llamar al jardín",LUNES),("QA ordenar la mesa",HOY_CHILE),("QA preparar materiales",LUNES+timedelta(days=6))]):
    tablas["tareas"].append(dict(id=f"00000000-0000-4000-8000-{820+n:012d}",familia_id=FAMILIA_GESTION,titulo=titulo,persona_a_cargo_id=PERSONA_GESTION,ambito_id=AMBITO_GESTION,ejecutor_id=INTEGRANTE_GESTION,plazo_fecha=fecha.isoformat(),plazo_hora=None,estado="pendiente",por_revisar=False,revision=0,responsabilidad_id=RESP_GESTION,minutos_estimados=15,cerrada_por=None,cerrada_en=None,creado_en=ahora.isoformat()))

PERSONA_GESTION_NINA="00000000-0000-4000-8000-000000000813"
SALUD_GESTION="00000000-0000-4000-8000-000000000814"
tablas["personas_a_cargo"].append(dict(base,id=PERSONA_GESTION_NINA,familia_id=FAMILIA_GESTION,tipo="hija_hijo",nombre="QA Emilia",color="persona-2",icono="persona",va_al_colegio=True,cumple_dia=5,cumple_mes=1))
tablas["ambitos"].append(dict(id=SALUD_GESTION,familia_id=FAMILIA_GESTION,nombre="Salud",nombre_base="Salud",color="ambito-salud",icono="cruz",orden=2,exige_plazo=True,revision=0,archivada=False))


# 4.5: Equilibrio con 1, 2, 3 y 6 integrantes. Cada caso es una familia propia; no toca las demás.
FAMILIAS_EQUILIBRIO={}
def equilibrio_qa(caso,corresponsables,apoyos,minutos,sin_titular=True):
    ident=lambda n:f"00000000-0000-4000-8000-0000000b{caso:x}{n:03d}"
    fam,token=ident(1),"QWXY"[caso]*43
    FAMILIAS_EQUILIBRIO[corresponsables+apoyos]=(fam,token)
    tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=ident(10),hash_token=hashlib.sha256(token.encode()).hexdigest()))
    tablas["familias"].append(dict(id=fam,nombre="Familia QA equilibrio"))
    objetivos={1:[100],2:[50,50],3:[34,33,33],4:[25,25,25,25]}[corresponsables]
    nombres=["QA Mar","QA Luz","QA Sol","QA Maximiliano","QA Eva","QA Gil"]
    for n in range(corresponsables+apoyos):
        cor=n<corresponsables;nombre=nombres[n if cor else 4+n-corresponsables]
        tablas["cuentas"].append(dict(id=ident(10+n),nombre=nombre,correo=f"equilibrio-{caso}-{n}@example.invalid"))
        tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident(30+n),cuenta_id=ident(10+n),familia_id=fam,nombre=nombre,cuentas={"nombre":nombre},familias={"nombre":"Familia QA equilibrio"},
            participacion="corresponsable" if cor else "apoyo",cuota_objetivo=objetivos[n] if cor else None,color=f"persona-{n+1}"))
    tablas["personas_a_cargo"].append(dict(base,id=ident(50),familia_id=fam,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"))
    tablas["personas_a_cargo"].append(dict(base,id=ident(51),familia_id=fam,tipo="hija_hijo",nombre="QA Emilia",color="persona-7",icono="persona"))
    for n,(nombre,color,icono) in enumerate([("Hogar","ambito-hogar","puerta"),("Salud","ambito-salud","cruz")]):
        tablas["ambitos"].append(dict(id=ident(60+n),familia_id=fam,nombre=nombre,nombre_base=nombre,color=color,icono=icono,orden=n+1,exige_plazo=False,revision=0,archivada=False))
    for n,(titulo,titular) in enumerate([("QA colaciones",ident(30)),("QA controles médicos",None),("QA basura y reciclaje",None)][:3 if sin_titular else 1]):
        tablas["responsabilidades"].append(dict(id=ident(70+n),familia_id=fam,titulo=titulo,persona_a_cargo_id=ident(51 if n<2 else 50),ambito_id=ident(61 if n<2 else 60),titular_id=titular,estado="activa",revision=0,recurrencia=None,minutos_estimados=15,seguimiento_meses=None,telefono="+56911111111",enlace=None,plantilla=None))
    for n,(quien,m,con_titular) in enumerate(minutos):
        tablas["tareas"].append(dict(id=ident(100+n),familia_id=fam,titulo=f"QA hecha {n}",persona_a_cargo_id=ident(51 if con_titular else 50),ambito_id=ident(61 if con_titular else 60),ejecutor_id=ident(30+quien),plazo_fecha=HOY_CHILE.isoformat(),plazo_hora=None,estado="hecha",
            por_revisar=False,revision=1,responsabilidad_id=ident(70) if con_titular else None,minutos_estimados=m,cerrada_por=ident(30+quien),cerrada_en=ahora.isoformat(),captura_id=None,creado_en=ahora.isoformat(),ocurrencia=None))
# 2: el ejemplo de §7.1 (70 % y 30 %) más otras tareas en la misma proporción, para que traspasar Colaciones sí reparta (4.8).
# 3 y 6 quedan dentro del margen. Una tarea no tiene tiempo estimado.
equilibrio_qa(0,1,0,[(0,60,True),(0,45,False)])
equilibrio_qa(1,2,0,[(0,15,True)]*3+[(1,15,True)]*2+[(1,None,False),(0,140,False),(1,60,False)])
equilibrio_qa(2,3,0,[(0,60,True),(1,75,False),(2,80,False)],sin_titular=False)
equilibrio_qa(3,4,2,[(0,60,True),(1,75,False),(2,70,False),(3,80,False),(4,90,False),(5,20,False)])

# Elegir familia: una cuenta en dos familias independientes (no toca las demás).
CUENTA_DOS="00000000-0000-4000-8000-000000000a02"
FAMILIAS_DOS=[("00000000-0000-4000-8000-000000000a11","Familia QA Ríos"),("00000000-0000-4000-8000-000000000a21","Familia QA Valle")]
TOKEN_DOS="k"*43
tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=CUENTA_DOS,hash_token=hashlib.sha256(TOKEN_DOS.encode()).hexdigest()))
tablas["cuentas"].append(dict(id=CUENTA_DOS,nombre="QA Sol",correo="dos@example.invalid"))
for n,(fam,nombre) in enumerate(FAMILIAS_DOS):
    pre=fam[:-2]
    tablas["familias"].append(dict(id=fam,nombre=nombre))
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=pre+"05",cuenta_id=CUENTA_DOS,familia_id=fam,nombre="QA Sol",cuentas={"nombre":"QA Sol"},familias={"nombre":nombre}))
    tablas["personas_a_cargo"].append(dict(base,id=pre+"03",familia_id=fam,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"))
    tablas["ambitos"].append(dict(id=pre+"04",familia_id=fam,nombre="Hogar",nombre_base="Hogar",color="ambito-hogar",icono="puerta",orden=1,exige_plazo=False,revision=0,archivada=False))

# 3.8: familia independiente para fichas de pago. Datos bancarios inventados (RUT de ejemplo, dominio .invalid).
FAMILIA_PAGOS="00000000-0000-4000-8000-000000000901"
CUENTA_PAGOS="00000000-0000-4000-8000-000000000902"
PERSONA_PAGOS="00000000-0000-4000-8000-000000000903"
AMBITO_PAGOS="00000000-0000-4000-8000-000000000904"
INTEGRANTE_PAGOS="00000000-0000-4000-8000-000000000905"
OTRO_PAGOS="00000000-0000-4000-8000-000000000906"
RESP_PAGOS="00000000-0000-4000-8000-000000000910"
RESP_SIN_FICHA="00000000-0000-4000-8000-000000000911"
FICHA_PAGOS="00000000-0000-4000-8000-000000000930"
TOKEN_PAGOS="p"*43
tablas["fichas_de_pago"]=[dict(id=FICHA_PAGOS,familia_id=FAMILIA_PAGOS,nombre="Cuota de curso",destinatario="Centro de padres QA",banco="Banco QA",
    tipo_cuenta="corriente",numero_cuenta="000-111-222",rut="11111111-1",correo="cuota@example.invalid",monto_habitual=45000,
    enlace_portal="https://example.invalid/portal",revision=0)]
tablas["pagos"]=[dict(id="00000000-0000-4000-8000-000000000940",familia_id=FAMILIA_PAGOS,tarea_id="00000000-0000-4000-8000-000000000929",
    ficha_de_pago_id=FICHA_PAGOS,ambito_id=AMBITO_PAGOS,monto=45000,fecha=(HOY_CHILE-timedelta(days=30)).isoformat(),metodo="manual",
    pagado_por=OTRO_PAGOS,marcado_por=OTRO_PAGOS)]
tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=CUENTA_PAGOS,hash_token=hashlib.sha256(TOKEN_PAGOS.encode()).hexdigest()))
tablas["cuentas"].extend([dict(id=CUENTA_PAGOS,nombre="QA Mar",correo="pagos@example.invalid"),dict(id="00000000-0000-4000-8000-000000000907",nombre="QA Luz",correo="pagos-luz@example.invalid")])
tablas["familias"].append(dict(id=FAMILIA_PAGOS,nombre="Familia QA pagos"))
for ident,cuenta,nombre in [(INTEGRANTE_PAGOS,CUENTA_PAGOS,"QA Mar"),(OTRO_PAGOS,"00000000-0000-4000-8000-000000000907","QA Luz")]:
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,cuenta_id=cuenta,familia_id=FAMILIA_PAGOS,nombre=nombre,cuentas={"nombre":nombre},familias={"nombre":"Familia QA pagos"}))
tablas["personas_a_cargo"].append(dict(base,id=PERSONA_PAGOS,familia_id=FAMILIA_PAGOS,tipo="hogar",nombre="El hogar",color="ambito-hogar",icono="puerta"))
tablas["ambitos"].append(dict(id=AMBITO_PAGOS,familia_id=FAMILIA_PAGOS,nombre="Pagos y finanzas",nombre_base="Pagos y finanzas",color="ambito-pagos",icono="tarjeta",orden=1,exige_plazo=False,revision=0,archivada=False))
for ident,titulo,ficha in [(RESP_PAGOS,"QA cuota de curso",FICHA_PAGOS),(RESP_SIN_FICHA,"QA furgón",None)]:
    tablas["responsabilidades"].append(dict(id=ident,familia_id=FAMILIA_PAGOS,titulo=titulo,persona_a_cargo_id=PERSONA_PAGOS,ambito_id=AMBITO_PAGOS,titular_id=INTEGRANTE_PAGOS,estado="activa",revision=0,recurrencia=None,minutos_estimados=15,seguimiento_meses=None,telefono=None,enlace=None,plantilla=None,ficha_de_pago_id=ficha))
for n,(titulo,resp,dias) in enumerate([("QA cuota diciembre",RESP_PAGOS,0),("QA cuota enero",RESP_PAGOS,0),("QA pagar furgón",RESP_SIN_FICHA,0)]):
    tablas["tareas"].append(dict(id=f"00000000-0000-4000-8000-{920+n:012d}",familia_id=FAMILIA_PAGOS,titulo=titulo,persona_a_cargo_id=PERSONA_PAGOS,ambito_id=AMBITO_PAGOS,ejecutor_id=INTEGRANTE_PAGOS,plazo_fecha=(HOY_CHILE+timedelta(days=dias)).isoformat(),plazo_hora=None,estado="pendiente",por_revisar=False,revision=0,responsabilidad_id=resp,minutos_estimados=15,cerrada_por=None,cerrada_en=None,creado_en=ahora.isoformat()))
llamadas_pago=[]

def autor_de(d):
    return next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)

def registrar_pago(d):
    """Imita public.registrar_pago (0018): revisión, tarea abierta, ficha por la responsabilidad, pagador de la familia; idempotente por id."""
    autor=autor_de(d)
    if autor is None: return 400,{"message":"FUERA_DE_FAMILIA"}
    t=next((x for x in tablas["tareas"] if x["id"]==d["p_tarea"] and x["familia_id"]==d["p_familia"]),None)
    if t is None: return 400,{"message":"TAREA_NO_ENCONTRADA"}
    previo=next((x for x in tablas["pagos"] if x["id"]==d["p_pago"]),None)
    campos=("id","familia_id","titulo","estado","plazo_fecha","plazo_hora","por_revisar","persona_a_cargo_id","ambito_id","ejecutor_id","cerrada_por","cerrada_en","revision")
    if previo:
        if previo["tarea_id"]!=t["id"] or previo["monto"]!=d["p_monto"] or previo["pagado_por"]!=d["p_pagado_por"]: return 400,{"message":"ID_EN_USO"}
        return 200,dict({k:t[k] for k in campos},pago=previo)
    if t["revision"]!=d["p_revision"]: return 400,{"message":"CONFLICTO_REVISION"}
    if t["estado"] not in ("pendiente","pospuesta"): return 400,{"message":"TAREA_CERRADA"}
    r=next((x for x in tablas["responsabilidades"] if x["id"]==t.get("responsabilidad_id") and x["familia_id"]==d["p_familia"]),None)
    if r is None or not r.get("ficha_de_pago_id"): return 400,{"message":"SIN_FICHA"}
    if not any(i["id"]==d["p_pagado_por"] and i["familia_id"]==d["p_familia"] and i["estado"]=="activo" for i in tablas["integrantes"]): return 400,{"message":"PAGADOR_INVALIDO"}
    if not isinstance(d["p_monto"],int) or not 1<=d["p_monto"]<=999999999: return 400,{"message":"DATOS_INVALIDOS"}
    t.update(estado="hecha",cerrada_por=autor["id"],cerrada_en=datetime.now(timezone.utc).isoformat(),revision=t["revision"]+1)
    pago=dict(id=d["p_pago"],familia_id=d["p_familia"],tarea_id=t["id"],ficha_de_pago_id=r["ficha_de_pago_id"],ambito_id=t["ambito_id"] or r["ambito_id"],
        monto=d["p_monto"],fecha=(semana_qa.ahora() if d["p_familia"]==semana_qa.FAMILIA else datetime.now(ZoneInfo("America/Santiago"))).astimezone(ZoneInfo("America/Santiago")).date().isoformat(),metodo="manual",pagado_por=d["p_pagado_por"],marcado_por=autor["id"])
    tablas["pagos"].append(pago)
    return 200,dict({k:t[k] for k in campos},pago=pago)

def vincular_ficha(d):
    if autor_de(d) is None: return 400,{"message":"FUERA_DE_FAMILIA"}
    r=next((x for x in tablas["responsabilidades"] if x["id"]==d["p_responsabilidad"] and x["familia_id"]==d["p_familia"]),None)
    if r is None: return 400,{"message":"REGISTRO_AUSENTE"}
    if r.get("ficha_de_pago_id")==d["p_ficha"]: return 200,{"id":r["id"],"revision":r["revision"],"ficha_de_pago_id":r.get("ficha_de_pago_id")}
    if r["revision"]!=d["p_revision"]: return 400,{"message":"CONFLICTO_REVISION"}
    if d["p_ficha"] and not any(f["id"]==d["p_ficha"] and f["familia_id"]==d["p_familia"] for f in tablas["fichas_de_pago"]): return 400,{"message":"FICHA_INVALIDA"}
    r["ficha_de_pago_id"]=d["p_ficha"];r["revision"]+=1
    return 200,{"id":r["id"],"revision":r["revision"],"ficha_de_pago_id":r["ficha_de_pago_id"]}

def guardar_ficha(d):
    if autor_de(d) is None: return 400,{"message":"FUERA_DE_FAMILIA"}
    datos=d["p_datos"]
    f=next((x for x in tablas["fichas_de_pago"] if x["id"]==d["p_ficha"]),None)
    if d["p_revision"]==-1:
        if f is None:
            f=dict(id=d["p_ficha"],familia_id=d["p_familia"],nombre=None,destinatario=None,banco=None,tipo_cuenta=None,numero_cuenta=None,rut=None,correo=None,monto_habitual=None,enlace_portal=None,revision=0)
            f.update(datos);tablas["fichas_de_pago"].append(f)
        elif f["familia_id"]!=d["p_familia"] or any(f.get(k)!=v for k,v in datos.items()): return 400,{"message":"ID_EN_USO"}
    else:
        if f is None or f["familia_id"]!=d["p_familia"]: return 400,{"message":"REGISTRO_AUSENTE"}
        if f["revision"]!=d["p_revision"]: return 400,{"message":"CONFLICTO_REVISION"}
        f.update(datos);f["revision"]+=1
    salida={"ficha":f,"responsabilidad":None}
    if d.get("p_responsabilidad"):
        estado,v=vincular_ficha(dict(d,p_ficha=f["id"],p_revision=d["p_revision_responsabilidad"]))
        if estado!=200: return estado,v
        salida["responsabilidad"]=v
    return 200,salida

def normalizar_gestion():
    # Columnas reales que los fixtures históricos omitían cuando no se leían en la pantalla.
    for t in tablas["tareas"]:
        for k in ["responsabilidad_id","minutos_estimados","plazo_fecha","plazo_hora","persona_a_cargo_id","ambito_id","ejecutor_id"]: t.setdefault(k,None)
    for r in tablas["responsabilidades"]:
        for k in ["recurrencia","minutos_estimados","seguimiento_meses","telefono","enlace","plantilla","ficha_de_pago_id"]:r.setdefault(k,None)
        r.setdefault("revision",0)
    for a in tablas["ambitos"]:
        a.setdefault("archivada",False);a.setdefault("archivada_en",None);a.setdefault("nombre_base",a["nombre"] if a["nombre"] in ["Hogar","Salud","Colegio","Pagos y finanzas","Crianza diaria","Mascotas","Trámites","Compras"] else None)

# 4.5: un cambio de lo acordado en espera por familia.
acuerdos_qa={}
acuerdos_declinados=[]
# Registro de llamadas a cambiar_tarea y falla programada: así la prueba comprueba cuándo se envía cada cambio.
llamadas_cambio=[]
# Lecturas de avisos por enviar: así la prueba comprueba que el aviso sale al instante.
lecturas_telefono=[]
fallas_cambio=[]

def cambiar_tarea(d):
    """Imita public.cambiar_tarea (0015) en lo que la pantalla necesita: integrante, revisión, estado y plazo obligatorio."""
    autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
    if autor is None: return 400,{"message":"FUERA_DE_FAMILIA"}
    t=next((x for x in tablas["tareas"] if x["id"]==d["p_tarea"] and x["familia_id"]==d["p_familia"]),None)
    if t is None: return 400,{"message":"TAREA_NO_ENCONTRADA"}
    if t["revision"]!=d["p_revision"]: return 400,{"message":"CONFLICTO_REVISION"}
    if t["por_revisar"] is not False: return 400,{"message":"TAREA_POR_REVISAR"}
    accion=d["p_accion"]
    if accion!="restaurar" and t["estado"] not in ("pendiente","pospuesta"): return 400,{"message":"TAREA_CERRADA"}
    nueva=dict(t)
    if accion=="hecha": nueva.update(estado="hecha",cerrada_por=autor["id"],cerrada_en=datetime.now(timezone.utc).isoformat())
    elif accion=="posponer": nueva.update(estado="pospuesta",plazo_fecha=d["p_fecha"],plazo_hora=d["p_hora"])
    elif accion=="cambiar_plazo": nueva.update(plazo_fecha=d["p_fecha"],plazo_hora=d["p_hora"])
    elif accion=="editar": nueva.update(titulo=(d["p_titulo"] or "").strip())
    elif accion=="descartar": nueva.update(estado="descartada")
    elif accion=="restaurar": nueva.update(estado=d["p_estado"],plazo_fecha=d["p_fecha"],plazo_hora=d["p_hora"],cerrada_por=None,cerrada_en=None)
    else: return 400,{"message":"DATOS_INVALIDOS"}
    ambito=next((a for a in tablas["ambitos"] if a["id"]==nueva["ambito_id"]),None)
    if nueva["plazo_fecha"] is None and nueva["estado"] in ("pendiente","pospuesta") and ambito and ambito["exige_plazo"]:
        return 400,{"message":"PLAZO_OBLIGATORIO"}
    nueva["revision"]=t["revision"]+1
    t.update(nueva)
    return 200,{k:t[k] for k in ("id","familia_id","titulo","estado","plazo_fecha","plazo_hora","por_revisar","persona_a_cargo_id","ambito_id","ejecutor_id","cerrada_por","cerrada_en","revision")}

tablas["avisos"]=[]
pedidos_contacto=[]
AJUSTES_TELEFONO=dict(propuestas="telefono",recordatorios="telefono",sugerencias="telefono",tu_dia="telefono",tu_semana="telefono",hora_tu_dia="07:45",hora_tu_semana="19:00",silencio_desde="21:00",silencio_hasta="07:30",maximo=6,permiso_visto=True,con_tareas=True)
ajustes_telefono=dict(AJUSTES_TELEFONO)
telefonos_qa={}

# V8-4: familia sintética aislada; nunca cambia las familias de recorridos anteriores.
FAMILIA_ENTENDI="00000000-0000-4000-8000-000000008101"
CUENTA_ENTENDI="00000000-0000-4000-8000-000000008102"
ANA_ENTENDI="00000000-0000-4000-8000-000000008105"
PABLO_ENTENDI="00000000-0000-4000-8000-000000008106"
TOKEN_ENTENDI="v"*43
ultimo_ajuste_entendi={}
tablas.update(pistas_ambito=[],apodos=[],capturas=[])
tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=CUENTA_ENTENDI,hash_token=hashlib.sha256(TOKEN_ENTENDI.encode()).hexdigest()))
tablas["familias"].append(dict(id=FAMILIA_ENTENDI,nombre="Familia sintética Entendí"))
for ident,cuenta,nombre in [(ANA_ENTENDI,CUENTA_ENTENDI,"Ana"),(PABLO_ENTENDI,"00000000-0000-4000-8000-000000008107","Pablo")]:
    tablas["cuentas"].append(dict(id=cuenta,nombre=nombre,correo=nombre.lower()+"-entendi@example.invalid"))
    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,cuenta_id=cuenta,familia_id=FAMILIA_ENTENDI,cuentas={"nombre":nombre},familias={"nombre":"Familia sintética Entendí"},cuota_objetivo=50))
for n,nombre,tipo,color in [(8104,"El hogar","hogar","persona-hogar"),(8103,"Sofía","hija_hijo","persona-3"),(8108,"Benjamín","hija_hijo","persona-4"),(8109,"Toby","mascota","persona-5")]:
    tablas["personas_a_cargo"].append(dict(base,id=f"00000000-0000-4000-8000-{n:012d}",familia_id=FAMILIA_ENTENDI,nombre=nombre,tipo=tipo,color=color,icono="mascota" if tipo=="mascota" else "puerta" if tipo=="hogar" else "persona"))
for n,a in enumerate(list(tablas["ambitos"])[:8]):
    tablas["ambitos"].append(dict(a,id=f"00000000-0000-4000-8000-{8200+n:012d}",familia_id=FAMILIA_ENTENDI,nombre_base=a["nombre"],archivada=False,exige_plazo=n in (0,1,2,6)))
def reiniciar_entendi():
    for t in ("tareas","responsabilidades","propuestas","capturas","pistas_ambito","apodos"):
        tablas[t][:]=[r for r in tablas[t] if r.get("familia_id")!=FAMILIA_ENTENDI]
    for cap in [k for k,v in capturas.items() if v.get("p_familia")==FAMILIA_ENTENDI]:del capturas[cap]
    tablas["apodos"].append(dict(familia_id=FAMILIA_ENTENDI,persona_a_cargo_id="00000000-0000-4000-8000-000000008103",integrante_id=None,texto="Sofi"))
    ultimo_ajuste_entendi.clear()
reiniciar_entendi()
def objeto_entendi(**valores):
    return dict(dict(id=str(uuid.uuid4()),familia_id=FAMILIA_ENTENDI,persona_a_cargo_id=None,ambito_id=None,ejecutor_id=None,titular_id=None,
        plazo_fecha=None,plazo_hora=None,cerrada_por=None,cerrada_en=None,revision=0,estado="pendiente",por_revisar=False,creado_en=ahora.isoformat(),recurrencia=None,minutos_estimados=None,seguimiento_meses=None),**valores)
def rpc_entendi(nombre,d):
    if d.get("p_familia")!=FAMILIA_ENTENDI:return 404,{"message":"FUERA_DE_FAMILIA"}
    autor=next((i for i in tablas["integrantes"] if i["familia_id"]==FAMILIA_ENTENDI and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
    if not autor:return 400,{"message":"FUERA_DE_FAMILIA"}
    if nombre=="olvidar_pistas":
        previas=len(tablas["pistas_ambito"]);tablas["pistas_ambito"][:]=[p for p in tablas["pistas_ambito"] if p["familia_id"]!=FAMILIA_ENTENDI];return 200,previas-len(tablas["pistas_ambito"])
    if nombre=="guardar_apodos":
        tablas["apodos"][:]=[a for a in tablas["apodos"] if not(a["familia_id"]==FAMILIA_ENTENDI and a["persona_a_cargo_id"]==d["p_persona"] and a["integrante_id"]==d["p_integrante"])]
        tablas["apodos"].extend(dict(familia_id=FAMILIA_ENTENDI,persona_a_cargo_id=d["p_persona"],integrante_id=d["p_integrante"],texto=a) for a in d["p_apodos"]);return 200,d["p_apodos"]
    if nombre=="aplicar_comprension_local":
        cap=next((c for c in tablas["capturas"] if c["familia_id"]==FAMILIA_ENTENDI and c["id"]==d["p_captura"] and c["autor_id"]==autor["id"]),None)
        if not cap:return 400,{"message":"CAPTURA_NO_DISPONIBLE"}
        if cap["estado"]=="interpretada":return 200,{"estado":"ya_aplicada"}
        original=next((t for t in tablas["tareas"] if t.get("captura_id")==cap["id"] and t["revision"]==0 and t["estado"]=="pendiente"),None)
        if not original:return 400,{"message":"CAPTURA_MODIFICADA"}
        objetos=[]
        # 0023: solo quien capturó puede quedar como quien lo hace; nunca en una propuesta.
        if any(e.get("ejecutor_id") and (e["ejecutor_id"]!=autor["id"] or e["tipo"]=="propuesta") for e in d["p_plan"]):return 400,{"message":"PLAN_INVALIDO"}
        for e in d["p_plan"]:
            responsabilidad=e["tipo"]=="responsabilidad" or(e["tipo"]=="propuesta" and e["recurrencia"] and e["persona_a_cargo_id"] and e["ambito_id"])
            tabla="responsabilidades" if responsabilidad else "tareas"
            obj=objeto_entendi(titulo=e["titulo"],captura_id=cap["id"],persona_a_cargo_id=e["persona_a_cargo_id"],ambito_id=e["ambito_id"],plazo_fecha=e["plazo_fecha"],plazo_hora=e["plazo_hora"],recurrencia=e["recurrencia"],por_revisar=e["por_revisar"],**({"titular_id":e.get("ejecutor_id")} if responsabilidad else {"ejecutor_id":e.get("ejecutor_id")}),estado=("pausada" if e["tipo"]=="propuesta" else "activa") if responsabilidad else "pendiente")
            tablas[tabla].append(obj);propuesta=None
            if e["tipo"]=="propuesta":
                propuesta=str(uuid.uuid4());tablas["propuestas"].append(dict(id=propuesta,familia_id=FAMILIA_ENTENDI,de_id=autor["id"],para_id=e["dirigida_a_id"],tipo="nueva_responsabilidad" if responsabilidad else "tarea",responsabilidad_id=obj["id"] if responsabilidad else None,tarea_id=None if responsabilidad else obj["id"],estado="enviada",revision=0))
            objetos.append(dict(tarea_id=None if responsabilidad else obj["id"],responsabilidad_id=obj["id"] if responsabilidad else None,propuesta_id=propuesta))
        original["estado"]="descartada";original["revision"]+=1;cap["estado"]="interpretada";return 200,dict(estado="aplicada",objetos=objetos)
    if nombre=="gestionar_resultados_interpretados":
        cambios=[]
        for cambio in d["p_cambios"]:
            tabla="tareas" if cambio["tipo"]=="tarea" else "responsabilidades"
            obj=next((o for o in tablas[tabla] if o["familia_id"]==FAMILIA_ENTENDI and o["id"]==cambio["id"] and o.get("captura_id")==d["p_captura"]),None)
            if not obj or obj["revision"]!=cambio["revision"]:return 400,{"message":"CONFLICTO_REVISION"}
            cambios.append((obj,cambio))
        for obj,cambio in cambios:
            if d["p_deshacer"]:obj["estado"]="descartada" if cambio["tipo"]=="tarea" else "archivada"
            else:obj["titulo"]=cambio["titulo"]
            obj["revision"]+=1
        return 200,[dict(id=o["id"],tipo=c["tipo"],revision=o["revision"]) for o,c in cambios]
    ultimo_ajuste_entendi.clear();ultimo_ajuste_entendi.update(d)
    tabla="tareas" if d["p_tipo"]=="tarea" else "responsabilidades"
    obj=next((r for r in tablas[tabla] if r["familia_id"]==FAMILIA_ENTENDI and r["id"]==d["p_id"]),None)
    if not obj:return 400,{"message":"REGISTRO_AUSENTE"}
    if obj["revision"]!=d["p_revision"]:return 400,{"message":"CONFLICTO_REVISION"}
    datos=d["p_datos"]
    if tabla=="responsabilidades" and any(k not in("persona_a_cargo_id","ambito_id") for k in datos):return 400,{"message":"DATOS_INVALIDOS"}
    reemplaza=None
    if tabla=="tareas" and datos.get("recurrencia"):
        anterior=obj;anterior["estado"]="descartada";anterior["revision"]+=1;reemplaza=anterior["id"]
        obj=objeto_entendi(titulo=anterior["titulo"],captura_id=anterior["captura_id"],persona_a_cargo_id=datos.get("persona_a_cargo_id",anterior["persona_a_cargo_id"]),ambito_id=datos.get("ambito_id",anterior["ambito_id"]),recurrencia=datos["recurrencia"],estado="activa");tablas["responsabilidades"].append(obj);tabla="responsabilidades"
    else:obj.update(datos);obj["revision"]+=1
    faltan=[]
    if not obj["persona_a_cargo_id"]:faltan.append("persona")
    if not obj["ambito_id"]:faltan.append("ambito")
    ambito=next((a for a in tablas["ambitos"] if a["familia_id"]==FAMILIA_ENTENDI and a["id"]==obj["ambito_id"]),None)
    if tabla=="tareas" and ambito and ambito["exige_plazo"] and not obj["plazo_fecha"]:faltan.append("fecha")
    obj["por_revisar"]=obj["persona_a_cargo_id"] is None or obj["ambito_id"] is None
    if "ambito_id" in datos:
        for palabra in d.get("p_palabras",[]):
            if palabra in obj["titulo"].lower():tablas["pistas_ambito"].append(dict(familia_id=FAMILIA_ENTENDI,palabra=palabra,ambito_id=obj["ambito_id"],veces=1))
    resultado={k:obj[k] for k in("id","revision","persona_a_cargo_id","ambito_id","por_revisar")};resultado.update(tipo="tarea" if tabla=="tareas" else "responsabilidad",faltan=faltan)
    if tabla=="tareas":resultado.update(plazo_fecha=obj["plazo_fecha"],plazo_hora=obj["plazo_hora"])
    if reemplaza:resultado["reemplaza"]=reemplaza
    return 200,resultado


# V8-8 · Modo examen (0024): frases en memoria, solo de la familia sintética de «Entendí».
examen_frases=[]
examen_sello=None
CUPOS_EXAMEN={"diaria":20,"voz":15,"coordinacion":15}
def rpc_examen(nombre,d):
    global examen_sello
    autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d.get("p_familia") and i["cuenta_id"]==d.get("p_cuenta") and i["estado"]=="activo"),None)
    if not autor or d["p_familia"]!=FAMILIA_ENTENDI:return 400,{"message":"NO_ES_INTEGRANTE"}
    propias=lambda:[dict(id=f["id"],grupo=f["grupo"],texto=f["texto"],escrita_el=f["escrita_el"]) for f in examen_frases if f["integrante_id"]==autor["id"]]
    if nombre=="leer_examen":
        return 200,dict(conteo={g:sum(1 for f in examen_frases if f["grupo"]==g) for g in CUPOS_EXAMEN},propias=propias())
    if nombre=="estado_sello_examen":
        return 200,None if examen_sello is None else {k:examen_sello[k] for k in ("huella","sellado_en","version_motor")}
    if nombre=="leer_sello_examen":
        if examen_sello is None:return 400,{"message":"SIN_SELLO"}
        if hashlib.sha256(json.dumps(examen_sello["instantanea"],sort_keys=True).encode()).hexdigest()!=examen_sello["huella"]:return 400,{"message":"SELLO_ALTERADO"}
        return 200,{k:examen_sello[k] for k in ("huella","version_motor","instantanea")}
    if nombre=="retirar_examen":
        n=len(examen_frases);sellos=int(examen_sello is not None)
        examen_frases.clear();examen_sello=None
        return 200,dict(frases=n,sellos=sellos)
    if nombre=="sellar_examen":
        if examen_sello is not None:return 400,{"message":"YA_SELLADO"}
        if d.get("p_confirmaciones")!={"acuerdo":True,"sin_ia":True,"voz_sin_corregir":True}:return 400,{"message":"SIN_CONFIRMAR"}
        if len(examen_frases)!=50 or any(sum(f["grupo"]==g for f in examen_frases)!=n for g,n in CUPOS_EXAMEN.items()):return 400,{"message":"EXAMEN_INCOMPLETO"}
        autores={f["integrante_id"] for f in examen_frases}
        if len(autores)<2:return 400,{"message":"UN_SOLO_AUTOR"}
        if any(sum(f["integrante_id"]==a for f in examen_frases)<10 for a in autores):return 400,{"message":"PARTICIPACION_INSUFICIENTE"}
        if not isinstance(d.get("p_version"),str) or not d["p_version"] or len(d["p_version"])>40:return 400,{"message":"DATOS"}
        personas=[dict(id=p["id"],nombre=p["nombre"],tipo=p["tipo"],archivada=bool(p.get("archivada_en")),apodos=[]) for p in tablas["personas_a_cargo"] if p["familia_id"]==FAMILIA_ENTENDI]
        integrantes=[dict(id=i["id"],nombre=i["cuentas"]["nombre"],activo=i["estado"]=="activo",apodos=[]) for i in tablas["integrantes"] if i["familia_id"]==FAMILIA_ENTENDI]
        ambitos=[{k:a[k] for k in ("id","nombre","nombre_base","exige_plazo","archivada")} for a in tablas["ambitos"] if a["familia_id"]==FAMILIA_ENTENDI]
        inst=dict(formato=1,zona="America/Santiago",personas=sorted(personas,key=lambda x:x["id"]),integrantes=sorted(integrantes,key=lambda x:x["id"]),ambitos=sorted(ambitos,key=lambda x:x["id"]),frases=[dict(f,creada_en=f.get("creada_en",f["escrita_el"]+"T12:00:00Z")) for f in examen_frases])
        h=hashlib.sha256(json.dumps(inst,sort_keys=True).encode()).hexdigest()
        examen_sello=dict(huella=h,version_motor=d["p_version"],instantanea=inst,sellado_en=datetime.now(timezone.utc).isoformat())
        return 200,dict(huella=h,version_motor=d["p_version"],frases=50,autores=len(autores))
    if examen_sello is not None:return 400,{"message":"EXAMEN_SELLADO"}
    if nombre=="borrar_frase_examen":
        antes=len(examen_frases);examen_frases[:]=[f for f in examen_frases if not(f["id"]==d["p_id"] and f["integrante_id"]==autor["id"])];return 200,len(examen_frases)<antes
    if d["p_grupo"] not in CUPOS_EXAMEN:return 400,{"message":"DATOS"}
    for e in d["p_elementos"]:
        if e["tipo"]=="nota" and (e["persona_a_cargo_id"] or e["ejecutor_id"] or e["ambito_id"]):return 400,{"message":"DATOS"}
        if e["tipo"]=="propuesta" and e["ejecutor_id"]==autor["id"]:return 400,{"message":"DATOS"}
    if sum(1 for f in examen_frases if f["grupo"]==d["p_grupo"])>=CUPOS_EXAMEN[d["p_grupo"]]:return 400,{"message":"GRUPO_COMPLETO"}
    if any(f["texto"].strip().lower()==d["p_texto"].strip().lower() for f in examen_frases):return 400,{"message":"REPETIDA"}
    nuevo=str(uuid.uuid4());examen_frases.append(dict(id=nuevo,integrante_id=autor["id"],grupo=d["p_grupo"],intencion=d["p_intencion"],texto=d["p_texto"].strip(),elementos=d["p_elementos"],escrita_el=datetime.now(ZoneInfo("America/Santiago")).date().isoformat()))
    return 200,nuevo

# 5.4: fechas inventadas para la familia de dos, con el reloj del servidor en el 20 de mayo de 2027.
TOKEN_SE_VIENE="Z"*43;llamadas_se_viene=[];se_viene_falla=[]
def datos_se_viene():
    fam=FAMILIAS_EQUILIBRIO[2][0];yo,otra=[i["id"] for i in tablas["integrantes"] if i["familia_id"]==fam];uid=lambda n:f"00000000-0000-4000-8000-0000000c{n:04d}"
    tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=next(i["cuenta_id"] for i in tablas["integrantes"] if i["id"]==yo),hash_token=hashlib.sha256(TOKEN_SE_VIENE.encode()).hexdigest(),caduca_en="2030-01-01T00:00:00+00:00"))
    personas=[p for p in tablas["personas_a_cargo"] if p["familia_id"]==fam];nina=next(p for p in personas if p["tipo"]=="hija_hijo");amb=next(a["id"] for a in tablas["ambitos"] if a["familia_id"]==fam)
    paso=lambda n,dias,titulo:dict(id=uid(n),titulo=titulo,dias_antes=dias,ambito_id=amb,minutos_estimados=20,solo_colegio=False)
    fecha=lambda n,**k:dict(dict(id=uid(n),tipo="cumpleanos",clave=None,titulo=None,persona_a_cargo_id=None,integrante_id=None,regla=None,fecha_inicio=None,activa=True,guion_id=uid(2),revision=0),**k)
    return dict(yo=yo,guardadas=[],
        guiones=[dict(id=uid(1),aparece_dias=37,pasos=[paso(11,30,"Decidir cómo celebrar y cuánto gastar"),paso(12,21,"Lista de invitados y enviar invitaciones"),paso(13,14,"Reservar el lugar o definir que es en casa"),paso(14,10,"Comprar el regalo"),
            paso(15,7,"Encargar la torta"),paso(16,5,"Comprar cotillón y decoración"),paso(17,2,"Compras de comida"),paso(18,1,"Preparar y decorar")]),dict(id=uid(2),aparece_dias=21,pasos=[paso(21,14,"Elegir y comprar el regalo"),paso(22,0,"Saludar")])],
        fechas=[fecha(31,persona_a_cargo_id=nina["id"],guion_id=uid(1)),fecha(32,integrante_id=otra),fecha(33,integrante_id=yo),fecha(34,tipo="propia",titulo="Aniversario",regla=dict(tipo="fija",dia=5,mes=6)),
            fecha(35,tipo="periodo_escolar",clave="vacaciones_de_invierno",titulo="Vacaciones de invierno",regla=dict(tipo="ingresada"))],
        personas=[dict(id=p["id"],nombre=p["nombre"],tipo=p["tipo"],cumple_dia=10 if p is nina else None,cumple_mes=6 if p is nina else None,va_al_colegio=p is nina) for p in personas],
        integrantes=[dict(id=yo,nombre="QA Mar",cumple_dia=25,cumple_mes=5),dict(id=otra,nombre="QA Luz",cumple_dia=30,cumple_mes=5)])
se_viene_qa=datos_se_viene();se_viene_inicial=json.dumps(se_viene_qa)

# 5.6 y 5.7: la misma familia y el mismo reloj. Solo existen mientras corre ayudas.py; las demás rutas leen listas vacías.
ayudas_qa={};llamadas_ayudas=[]
AY=lambda n:f"00000000-0000-4000-8000-0000000d{n:04d}"
# 5.9: casas de la familia de dos; la 0042 se prueba aparte en PostgreSQL. Las demás familias viven en una sola.
casas_qa={"casas":[],"vive":{},"estadias":[],"cambios":[]};llamadas_casas=[];casas_falla=[]
def atender_casas(accion,d):
    fam=d["p_familia"];c=casas_qa if fam==FAMILIAS_EQUILIBRIO[2][0] else {"casas":[],"vive":{},"estadias":[],"cambios":[]}
    ints=[i for i in tablas["integrantes"] if i["familia_id"]==fam];yo=next((i for i in ints if i["cuenta_id"]==d["p_cuenta"]),None)
    if not yo:return 400,{"message":"FUERA_DE_FAMILIA"}
    if accion=="leer_casas":
        nombre=lambda i:next((x["nombre"] for x in tablas["cuentas"] if x["id"]==i["cuenta_id"]),"QA")
        return 200,dict(yo=yo["id"],puede_cambiar=not casas_qa.get("apoyo"),casas=sorted(c["casas"],key=lambda x:x["orden"]),integrantes=[dict(id=i["id"],nombre=nombre(i),casa_id=c["vive"].get(i["id"])) for i in ints],
            personas=[dict(id=x["id"],nombre=x["nombre"],tipo=x["tipo"],color=x.get("color")) for x in tablas["personas_a_cargo"] if x["familia_id"]==fam and x["tipo"]!="hogar" and not x.get("archivada_en")],estadias=c["estadias"],cambios=c["cambios"])
    llamadas_casas.append(dict(d,accion=accion))
    if casas_falla:return 400,{"message":casas_falla.pop()}
    if accion=="guardar_casa":
        k=next((x for x in c["casas"] if x["id"]==d["p_id"]),None)
        if k:k.update(nombre=d["p_nombre"],revision=k["revision"]+1)
        else:c["casas"].append(dict(id=d["p_id"],nombre=d["p_nombre"],orden=next(n for n in range(1,5) if n not in [x["orden"] for x in c["casas"]]),revision=0))
    elif accion=="quitar_casa":
        c["casas"][:]=[x for x in c["casas"] if x["id"]!=d["p_id"]];c["cambios"][:]=[x for x in c["cambios"] if x["casa_id"]!=d["p_id"]];c["vive"]={k:v for k,v in c["vive"].items() if v!=d["p_id"]}
        for e in c["estadias"]:
            if d["p_id"] in e["noches"]:e.update(noches=[],revision=e["revision"]+1)
    elif accion=="elegir_casa":c["vive"][d["p_integrante"]]=d["p_casa"]
    elif accion=="guardar_estadia":
        e=next((x for x in c["estadias"] if x["persona_id"]==d["p_persona"]),None)
        if d["p_revision"]!=(e and e["revision"]):return 400,{"message":"ESTADIA_CAMBIO"}
        if e:e.update(inicio=d["p_inicio"],noches=d["p_noches"],revision=e["revision"]+1)
        else:c["estadias"].append(dict(persona_id=d["p_persona"],inicio=d["p_inicio"],noches=d["p_noches"],revision=0))
    elif accion=="cambiar_noches":c["cambios"].insert(0,dict(id=d["p_id"],persona_id=d["p_persona"],desde=d["p_desde"],hasta=d["p_hasta"],casa_id=d["p_casa"],motivo=d["p_motivo"]))
    elif accion=="quitar_noches":c["cambios"][:]=[x for x in c["cambios"] if x["id"]!=d["p_id"]]
    return 200,dict(revision=0)
def encender_ayudas(si):
    fam=FAMILIAS_EQUILIBRIO[2][0];suyos=lambda x:str(x.get("id","")).startswith(AY(0)[:-4]) or x.get("titulo")=="QA comprar fruta" or x.get("qa_ayudas")
    for tabla in ("tareas","responsabilidades","fichas_de_pago","propuestas"):tablas[tabla][:]=[x for x in tablas[tabla] if not suyos(x) and not str(x.get("objeto_id","")).startswith(AY(0)[:-4])]
    ayudas_qa.clear();llamadas_ayudas.clear()
    if not si:return
    yo,otra=[i["id"] for i in tablas["integrantes"] if i["familia_id"]==fam];hogar,nina=[x["id"] for x in tablas["personas_a_cargo"] if x["familia_id"]==fam];amb,salud=[a["id"] for a in tablas["ambitos"] if a["familia_id"]==fam]
    se_viene_qa["fechas"].clear()
    for n,(titulo,ambito) in enumerate([("QA control de Emilia",salud),("QA vacuna",salud),("QA regar",amb),("QA ordenar fotos",amb)],1):
        tablas["tareas"].append(dict(id=AY(n),familia_id=fam,titulo=titulo,persona_a_cargo_id=nina,ambito_id=ambito,ejecutor_id=yo,plazo_fecha="2027-05-20",plazo_hora=None,estado="pendiente",por_revisar=False,revision=0,responsabilidad_id=None,
            minutos_estimados=None,cerrada_por=None,cerrada_en=None,captura_id=None,creado_en=ahora.isoformat(),ocurrencia=None))
    for n,titulo in [(11,"QA mochilas"),(12,"QA luz")]:
        tablas["responsabilidades"].append(dict(id=AY(n),familia_id=fam,titulo=titulo,persona_a_cargo_id=hogar,ambito_id=amb,titular_id=None if n==11 else yo,estado="activa",revision=0,recurrencia=None,minutos_estimados=None,seguimiento_meses=None,
            telefono=None,enlace=None,plantilla=None,ficha_de_pago_id=None if n==11 else AY(21)))
    for n,nombre,monto in [(21,"QA luz",20000),(22,"QA agua",9000)]:
        tablas["fichas_de_pago"].append(dict(id=AY(n),familia_id=fam,nombre=nombre,destinatario=None,banco=None,tipo_cuenta=None,numero_cuenta=None,rut=None,correo=None,monto_habitual=monto,enlace_portal=None,revision=0))
    pago=lambda monto,fecha:dict(monto=monto,fecha=fecha,plazo=fecha,marcado_por=yo)
    persona=lambda i,nombre,creada="2027-01-01",sin=False,n=1:dict(id=i,nombre=nombre,creada=creada,sin_cumple=sin,responsabilidades=n)
    ayudas_qa.update(yo=yo,familia_creada="2027-01-01",integrantes=[dict(id=i,nombre=n,creada="2027-01-01",sin_cumple=False) for i,n in [(yo,"QA Mar"),(otra,"QA Luz")]],
        personas=[persona(nina,"QA Emilia",sin=True),persona(AY(31),"QA Luna","2027-05-19",n=0)],guardadas=[],sin_titular=[dict(id=AY(11),titulo="QA mochilas",desde="2027-05-01")],
        fichas=[dict(id=AY(21),nombre="QA luz",pagos=[pago(20000,"2027-05-05"),pago(20000,"2027-04-05")]),dict(id=AY(22),nombre="QA agua",pagos=[pago(12500,"2027-05-06"),pago(12500,"2027-03-06")])],
        repetidas=[dict(id=AY(41),titulo="QA comprar fruta",veces=3,ultima="2027-05-18",ejecutor_id=yo,persona_id=hogar,ambito_id=amb,minutos=None)],movidas=[dict(id=AY(4),titulo="QA ordenar fotos",veces=3,ejecutor_id=yo,plazo_hora=None)])
def leer_ayudas_qa():
    """Como la 0041: lo resuelto deja de aparecer solo, porque su condición ya no se cumple."""
    de=lambda tabla,i:next(x for x in tablas[tabla] if x["id"]==i);luz=de("responsabilidades",AY(12))
    return dict(ayudas_qa,sin_titular=[dict(r,revision=de("responsabilidades",r["id"])["revision"]) for r in ayudas_qa["sin_titular"] if not de("responsabilidades",r["id"])["titular_id"] and not any(p.get("objeto_id")==r["id"] for p in tablas["propuestas"])],
        fichas=[dict(f,revision=de("fichas_de_pago",f["id"])["revision"],monto_habitual=de("fichas_de_pago",f["id"])["monto_habitual"],responsabilidad=dict(id=luz["id"],revision=luz["revision"]) if f["id"]==AY(21) and not luz["recurrencia"] else None) for f in ayudas_qa["fichas"]],
        repetidas=[x for x in ayudas_qa["repetidas"] if not any(r["titulo"]==x["titulo"] for r in tablas["responsabilidades"])],movidas=[dict(x,revision=de("tareas",x["id"])["revision"]) for x in ayudas_qa["movidas"]])
def atender_ayudas(accion,d):
    fam=FAMILIAS_EQUILIBRIO[2][0];mia=bool(ayudas_qa) and d["p_familia"]==fam
    if accion=="leer_seguimiento":return 200,{t["id"]:6 if t["id"]==AY(1) else None for t in tablas["tareas"] if t["id"] in (AY(1),AY(2)) and t["estado"]=="pendiente"} if mia else {}
    if accion=="leer_ayudas":return 200,leer_ayudas_qa() if mia else dict(yo=next(i["id"] for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"]),familia_creada="2026-01-01",integrantes=[],personas=[],fichas=[],repetidas=[],sin_titular=[],movidas=[],guardadas=[])
    if not mia:return 400,{"message":"FUERA_DE_FAMILIA"}
    llamadas_ayudas.append(dict(d,accion=accion))
    if accion=="crear_proxima":
        t=next(t for t in tablas["tareas"] if t["id"]==d["p_tarea"])
        if t["estado"]!="hecha":return 400,{"message":"TAREA_CERRADA"}
        if not any(x["id"]==d["p_id"] for x in tablas["tareas"]):tablas["tareas"].append(dict(t,id=d["p_id"],plazo_fecha=d["p_fecha"],estado="pendiente",revision=0,cerrada_por=None,cerrada_en=None,qa_ayudas=True))
        return 200,dict(id=d["p_id"],plazo_fecha=d["p_fecha"],revision=0)
    if accion=="completar_cumpleanos":next(x for x in ayudas_qa["personas"]+ayudas_qa["integrantes"] if x["id"]==d["p_id"]).update(sin_cumple=False);return 200,{"ok":True}
    fila=dict(regla=d["p_regla"],objeto_id=d["p_objeto_id"],anio=d["p_anio"],estado=d["p_estado"],mostrar_desde=d["p_mostrar_desde"],veces_aplazada=d["p_veces"])
    ayudas_qa["guardadas"][:]=[g for g in ayudas_qa["guardadas"] if (g["regla"],g["objeto_id"])!=(fila["regla"],fila["objeto_id"])]+[fila]
    return 200,{"estado":fila["estado"]}

class REST(BaseHTTPRequestHandler):
    def responder_json(self, estado, datos):
        cuerpo = json.dumps(datos).encode()
        self.send_response(estado)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_POST(self):
        ruta = urlparse(self.path)
        if ruta.path == "/qa/entendi-reset":
            with lock:reiniciar_entendi();examen_frases.clear();globals()["examen_sello"]=None
            self.responder_json(200,{});return
        if ruta.path.removeprefix("/rest/v1/rpc/") in ("aplicar_comprension_local","ajustar_resultado","olvidar_pistas","guardar_apodos","gestionar_resultados_interpretados"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:estado,datos=rpc_entendi(ruta.path.rsplit("/",1)[1],d)
            self.responder_json(estado,datos);return
        if ruta.path.removeprefix("/rest/v1/rpc/") in ("leer_examen","guardar_frase_examen","borrar_frase_examen","sellar_examen","estado_sello_examen","leer_sello_examen","retirar_examen"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:estado,datos=rpc_examen(ruta.path.rsplit("/",1)[1],d)
            self.responder_json(estado,datos);return
        if ruta.path == "/qa/examen-relleno":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])) or b"{}")
            with lock:
                examen_frases.clear();globals()["examen_sello"]=None
                # Con «propias» y «otras» reparte los grupos en 20/15/15 por turno; sin ellas, el relleno de 49 de siempre.
                grupos=[g for g,c in CUPOS_EXAMEN.items() for _ in range(c)] if "propias" in d else []
                for n in range(d.get("propias",0)+d.get("otras",0)):
                    examen_frases.append(dict(id=str(uuid.uuid4()),integrante_id=ANA_ENTENDI if n<d["propias"] else PABLO_ENTENDI,grupo=grupos[(n*7)%50],texto="Dato ficticio de reparto "+str(n),intencion="nota",elementos=[dict(tipo="nota",persona_a_cargo_id=None,ejecutor_id=None,ambito_id=None,plazo_fecha=None,plazo_hora=None)],escrita_el="2026-12-15"))
                for n in range(0 if grupos else 49):
                    examen_frases.append(dict(id=str(uuid.uuid4()),integrante_id=ANA_ENTENDI if n<10 else PABLO_ENTENDI,grupo="diaria" if n<20 else "voz" if n<35 else "coordinacion",texto="Dato ficticio de prueba "+str(n),intencion="nota",elementos=[dict(tipo="nota",persona_a_cargo_id=None,ejecutor_id=None,ambito_id=None,plazo_fecha=None,plazo_hora=None)],escrita_el="2026-12-15"))
            self.responder_json(200,{});return
        if ruta.path == "/qa/examen":
            with lock:datos=list(examen_frases)
            self.responder_json(200,datos);return
        if ruta.path == "/qa/semana":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                if d.get("iniciar"):semana_qa.iniciar(tablas)
                if d.get("ahora"):
                    datetime.fromisoformat(d["ahora"])
                    semana_qa.instante=d["ahora"]
                    archivo=Path(os.environ["NORKA_QA_RELOJ"])
                    temporal=archivo.with_suffix('.tmp');temporal.write_text(d["ahora"]);temporal.replace(archivo)
                creadas=semana_qa.proceso(tablas,d["dia"]) if d.get("dia") else 0
                self.responder_json(200,dict(semana_qa.estado(tablas),creadas=creadas));return
        if ruta.path == "/qa/avisos-telefono":
            with lock:
                ajustes_telefono.update(AJUSTES_TELEFONO,permiso_visto=False,con_tareas=True);telefonos_qa.clear()
                # Un aviso que se adelanta a la semana siguiente: mueve el plazo de una tarea y alarga la sesión hasta ese día simulado.
                for idt,fecha in parse_qs(ruta.query).items():
                    next(t for t in tablas["tareas"] if t["id"]==idt and t["familia_id"]==FAMILIA_RESOLVER).update(plazo_fecha=fecha[0])
                    next(x for x in tablas["sesiones"] if x["cuenta_id"]==CUENTA_RESOLVER).update(caduca_en=(ahora+timedelta(days=30)).isoformat())
            self.responder_json(200,{});return
        if ruta.path == "/qa/declinar":
            # La otra persona declina todo lo que espera respuesta en esa familia.
            with lock:
                for p in tablas["propuestas"]:
                    if p["familia_id"]==parse_qs(ruta.query)["familia"][0] and p["estado"]=="enviada":p["estado"]="declinada"
            self.responder_json(200,{});return
        if ruta.path == "/qa/acuerdo":
            # La otra persona propone: así se prueba responder con una sola sesión.
            with lock:
                fam=parse_qs(ruta.query)["familia"][0]
                if "declinar" in ruta.query:
                    # La otra persona declina lo que está en espera.
                    a=acuerdos_qa.pop(fam);acuerdos_declinados.append((fam,a["de_id"],sorted(a["partes"].items())));self.responder_json(200,{});return
                cor=[i["id"] for i in tablas["integrantes"] if i["familia_id"]==fam and i["participacion"]=="corresponsable"]
                acuerdos_qa[fam]=dict(id=str(uuid.uuid4()),de_id=cor[1],partes={cor[0]:40,cor[1]:60},si={cor[1]})
                tablas["avisos"].append(dict(id=str(uuid.uuid4()),familia_id=fam,para_id=cor[0],de_id=cor[1],tipo="acuerdo",objeto_tipo="acuerdo",objeto_id=acuerdos_qa[fam]["id"],leido_en=None,creado_en=datetime.now(timezone.utc).isoformat()))
            self.responder_json(200,{});return
        if ruta.path == "/qa/avisos":
            # Seis propuestas recibidas (la última, de una responsabilidad), cinco respuestas a propuestas mías y once avisos en total sin leer.
            with lock:
                otra=next(i["id"] for i in tablas["integrantes"] if i["familia_id"]==FAMILIA_RESOLVER and i["id"]!=INTEGRANTE_RESOLVER)
                modelo=next(t for t in tablas["tareas"] if t["familia_id"]==FAMILIA_RESOLVER)
                for t in ("avisos","propuestas"):tablas[t][:]=[x for x in tablas[t] if x["familia_id"]!=FAMILIA_RESOLVER]
                tablas["tareas"][:]=[x for x in tablas["tareas"] if not x["titulo"].startswith("QA aviso")]
                casos=[("aceptar","enviada"),("ajustar","enviada"),("declinar","enviada"),("deslizar","enviada"),("tomada","enviada"),("respuesta uno","aceptada"),("respuesta dos","ajustada"),("respuesta tres","declinada"),("respuesta cuatro","aceptada"),("respuesta cinco","aceptada"),("frase","enviada")]
                for n,(titulo,estado) in enumerate(casos):
                    ident=lambda k:f"00000000-0000-4000-8000-{8000+k*100+n:012d}"
                    recibida=estado=="enviada";de,para=(otra,INTEGRANTE_RESOLVER) if recibida else (INTEGRANTE_RESOLVER,otra)
                    tablas["tareas"].append(dict(modelo,id=ident(1),titulo="QA aviso "+titulo,ejecutor_id=str(uuid.uuid4()) if titulo=="tomada" else otra,plazo_fecha="2026-12-30",plazo_hora=None,estado="pendiente",revision=0,responsabilidad_id=None,cerrada_por=None,cerrada_en=None))
                    tablas["propuestas"].append(dict(id=ident(2),familia_id=FAMILIA_RESOLVER,de_id=de,para_id=para,tipo="tarea",tarea_id=ident(1),objeto_id=ident(1),estado=estado,revision=0 if recibida else 1,respuesta_fecha="2027-01-02" if estado=="ajustada" else None,respuesta_nota="QA después de las seis" if estado=="ajustada" else None))
                    if titulo=="frase":
                        tablas["responsabilidades"][:]=[x for x in tablas["responsabilidades"] if x["id"]!=ident(1)]+[dict(id=ident(1),familia_id=FAMILIA_RESOLVER,persona_a_cargo_id=modelo["persona_a_cargo_id"],ambito_id=modelo["ambito_id"],titulo="QA aviso frase",titular_id=otra,minutos_estimados=15,recurrencia=None,hora=None,estado="activa",por_revisar=False,revision=0)]
                        tablas["tareas"].pop();tablas["propuestas"][-1].update(tipo="cambio_titular",tarea_id=None,responsabilidad_id=ident(1))
                    tablas["avisos"].append(dict(id=ident(3),familia_id=FAMILIA_RESOLVER,para_id=INTEGRANTE_RESOLVER,de_id=otra,tipo="propuesta" if recibida else "respuesta",objeto_tipo="propuesta",objeto_id=ident(2),leido_en=None,creado_en=f"2026-12-22T{20-n:02d}:00:00+00:00"))
                nombre=next(i["cuentas"]["nombre"] for i in tablas["integrantes"] if i["id"]==otra)
            self.responder_json(200,dict(otra=nombre));return
        if ruta.path == "/qa/recordatorios-avisos":
            # 0032: uno vencido y uno de hoy, ya llegados. Sus tareas son de esta persona.
            with lock:
                modelo=next(t for t in tablas["tareas"] if t["familia_id"]==FAMILIA_RESOLVER);recordatorios_avisos.clear()
                for n,(titulo,dias) in enumerate([("QA recordatorio vencido",-1),("QA recordatorio de hoy",0)]):
                    idt=f"00000000-0000-4000-8000-{8600+n:012d}";ida=f"00000000-0000-4000-8000-{8650+n:012d}";plazo=(HOY_CHILE+timedelta(days=dias)).isoformat()
                    tablas["tareas"][:]=[x for x in tablas["tareas"] if x["id"]!=idt]+[dict(modelo,id=idt,titulo=titulo,ejecutor_id=INTEGRANTE_RESOLVER,plazo_fecha=plazo,plazo_hora=None,estado="pendiente",revision=0,responsabilidad_id=None,cerrada_por=None,cerrada_en=None)]
                    recordatorios_avisos[ida]=dict(id=ida,tarea_id=idt,plazo=plazo,leido_en=None,archivado_en=None,creado_en=(datetime.now(timezone.utc)-timedelta(minutes=9-n)).isoformat())
            self.responder_json(200,{});return
        if ruta.path == "/qa/fin-recordatorios-avisos":
            with lock:
                ids={a["tarea_id"] for a in recordatorios_avisos.values()};tablas["tareas"][:]=[x for x in tablas["tareas"] if x["id"] not in ids];recordatorios_avisos.clear()
            self.responder_json(200,{});return
        if ruta.path == "/qa/contacto-tarea":
            # Una tarea atrasada con teléfono propio cuya titular es otra persona, también con teléfono.
            with lock:
                otra=next(i for i in tablas["integrantes"] if i["familia_id"]==FAMILIA_RESOLVER and i["id"]!=INTEGRANTE_RESOLVER)
                otra["telefono"]="+56933333333"
                resp=dict(next(r for r in tablas["responsabilidades"] if r["id"]==RESP_RESOLVER),id="00000000-0000-4000-8000-000000000790",titulo="QA control con el pediatra",titular_id=otra["id"],telefono="+56922222222",enlace=None)
                fecha=(HOY_CHILE-timedelta(days=5)).isoformat()
                tarea=dict(next(t for t in tablas["tareas"] if t["familia_id"]==FAMILIA_RESOLVER),id="00000000-0000-4000-8000-000000000791",titulo=resp["titulo"],ejecutor_id=INTEGRANTE_RESOLVER,plazo_fecha=fecha,plazo_hora=None,estado="pendiente",revision=0,responsabilidad_id=resp["id"],cerrada_por=None,cerrada_en=None)
                for tabla,fila in (("responsabilidades",resp),("tareas",tarea)):
                    tablas[tabla][:]=[x for x in tablas[tabla] if x["id"]!=fila["id"]]+[fila]
            self.responder_json(200,dict(titulo=resp["titulo"],fecha=fecha,otra=otra["cuentas"]["nombre"]));return
        if ruta.path == "/qa/contacto":
            with lock:
                next(i for i in tablas["integrantes"] if i["id"]==OTRO_PLANTILLAS)["telefono"]="+56912345678"
                cuenta="00000000-0000-4000-8000-000000001002"
                ident="00000000-0000-4000-8000-000000001005"
                if not any(i["id"]==ident for i in tablas["integrantes"]):
                    tablas["cuentas"].append(dict(id=cuenta,nombre="QA Celeste",correo="contacto@example.invalid"))
                    tablas["integrantes"].append(dict(tablas["integrantes"][0],id=ident,cuenta_id=cuenta,familia_id=FAMILIA_PLANTILLAS,cuentas={"nombre":"QA Celeste"},familias={"nombre":"Familia QA plantillas"}))
                    tablas["sesiones"].append(dict(tablas["sesiones"][0],cuenta_id=cuenta,hash_token=hashlib.sha256(("j"*43).encode()).hexdigest()))
            self.responder_json(200,{});return
        if ruta.path == "/rest/v1/rpc/pedir_telefono":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
                destino=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["id"]==d["p_para"] and i["estado"]=="activo"),None)
                if not autor or not destino:self.responder_json(400,{"message":"PARA_INVALIDO"});return
                previo=next((p for p in pedidos_contacto if p["id"]==d["p_id"]),None)
                if previo:self.responder_json(200,{"estado":"enviado"});return
                if any(p["para_id"]==d["p_para"] and p["familia_id"]==d["p_familia"] for p in pedidos_contacto):self.responder_json(200,{"estado":"ya_pedido"});return
                pedidos_contacto.append(dict(id=d["p_id"],familia_id=d["p_familia"],para_id=d["p_para"]))
                tablas["avisos"].append(dict(id=d["p_id"],familia_id=d["p_familia"],para_id=d["p_para"],de_id=autor["id"],tipo="pedir_telefono",objeto_tipo="integrante",objeto_id=d["p_para"],leido_en=None))
                self.responder_json(200,{"estado":"enviado"});return
        if ruta.path == "/auth/v1/token" and ruta.query == "grant_type=pkce":
            datos = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if datos.get("auth_code") != "codigo-solo-qa" or not datos.get("code_verifier"):
                self.send_error(400)
                return
            self.responder_json(200, {"user": {
                "email": "qa@example.invalid", "email_confirmed_at": ahora.isoformat(),
                "identities": [{"provider": "google", "identity_data": {"sub": "solo-pruebas"}}],
            }})
            return
        if ruta.path == "/rest/v1/sesiones":
            datos = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if datos.get("cuenta_id") != CUENTA:
                self.send_error(403)
                return
            with lock:
                tablas["sesiones"].append(dict(datos, revocada_en=None))
            self.responder_json(201, [datos])
            return
        if self.path in ("/rest/v1/rpc/activar_plantilla","/rest/v1/rpc/activar_plantilla_propia"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                if self.path.endswith("activar_plantilla_propia"):
                    pf=next((p for p in tablas["plantillas_familia"] if p["id"]==d["p_plantilla"] and p["familia_id"]==d["p_familia"] and not p["archivada"]),None)
                    if not pf:self.responder_json(400,{"message":"PLANTILLA_INVALIDA"});return
                    a=next(a for a in tablas["ambitos"] if a["id"]==pf["ambito_id"] and a["familia_id"]==d["p_familia"])
                    d.update(p_plantilla="familia."+pf["id"],p_ambito=a["id"],p_titulo=pf["titulo"],p_recurrencia=pf["recurrencia"],p_minutos=pf["minutos_estimados"],p_seguimiento=pf["seguimiento_meses"])
                integrantes=[i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["estado"]=="activo"]
                autor=next((i for i in integrantes if i["cuenta_id"]==d["p_cuenta"]),None)
                persona=next((p for p in tablas["personas_a_cargo"] if p["id"]==d["p_persona"] and p["familia_id"]==d["p_familia"] and p["archivada_en"] is None),None)
                if not autor:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                if not persona:self.responder_json(400,{"message":"PERSONA_INVALIDA"});return
                if not any(((a.get("nombre_base") or a["nombre"])==d["p_ambito"] or a["id"]==d["p_ambito"]) and a["familia_id"]==d["p_familia"] for a in tablas["ambitos"]):self.responder_json(400,{"message":"AMBITO_INVALIDO"});return
                existente=next((r for r in tablas["responsabilidades"] if r["id"]==d["p_responsabilidad"]),None)
                if existente:
                    if existente["familia_id"]!=d["p_familia"] or existente["persona_a_cargo_id"]!=d["p_persona"] or existente["plantilla"]!=d["p_plantilla"]:self.responder_json(400,{"message":"ID_EN_USO"});return
                    self.responder_json(200,existente["resultado"]);return
                duplicada=next((r for r in tablas["responsabilidades"] if r["familia_id"]==d["p_familia"] and r["persona_a_cargo_id"]==d["p_persona"] and r["plantilla"]==d["p_plantilla"] and r["estado"]!="archivada"),None)
                if duplicada:self.responder_json(200,dict(estado="duplicada",responsabilidad_id=duplicada["id"],titular_id=duplicada["titular_id"],propuesta_id=None));return
                modo="yo" if len(integrantes)==1 else d.get("p_modo")
                if modo not in ("yo","otro","sin_titular"):self.responder_json(400,{"message":"MODO_REQUERIDO"});return
                if modo=="otro" and not any(i["id"]==d.get("p_para") and i["id"]!=autor["id"] for i in integrantes):self.responder_json(400,{"message":"PARA_INVALIDO"});return
                propuesta=str(uuid.uuid4()) if modo=="otro" else None
                titular=autor["id"] if modo=="yo" else None
                resultado=dict(estado="activada",responsabilidad_id=d["p_responsabilidad"],titular_id=titular,propuesta_id=propuesta)
                tablas["responsabilidades"].append(dict(id=d["p_responsabilidad"],familia_id=d["p_familia"],persona_a_cargo_id=d["p_persona"],plantilla=d["p_plantilla"],titulo=d["p_titulo"],titular_id=titular,estado="activa",resultado=resultado,ambito_id=next(a["id"] for a in tablas["ambitos"] if a["familia_id"]==d["p_familia"] and ((a.get("nombre_base") or a["nombre"])==d["p_ambito"] or a["id"]==d["p_ambito"])),recurrencia=d["p_recurrencia"],minutos_estimados=d["p_minutos"],seguimiento_meses=d["p_seguimiento"],revision=0))
                if propuesta:tablas["propuestas"].append(dict(id=propuesta,familia_id=d["p_familia"],de_id=autor["id"],para_id=d["p_para"],responsabilidad_id=d["p_responsabilidad"],tipo="nueva_responsabilidad",estado="enviada"))
                tablas["actividad"].append(dict(familia_id=d["p_familia"],objeto_id=d["p_responsabilidad"],tipo="responsabilidad_agregada",en_actividad=True))
                self.responder_json(200,resultado);return
        if self.path in ("/rest/v1/rpc/leer_avisos","/rest/v1/rpc/marcar_avisos","/rest/v1/rpc/responder_propuesta"):
            # Mismas reglas que la 0026 y la 0033, que se prueban aparte en PostgreSQL.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])));momento=datetime.now(timezone.utc).isoformat()
            with lock:
                yo=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
                if not yo:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                mios=[a for a in tablas["avisos"] if a["familia_id"]==d["p_familia"] and a["para_id"]==yo["id"]]
                prop=lambda a:next((p for p in tablas["propuestas"] if p["id"]==a["objeto_id"]),None)
                if self.path.endswith("leer_avisos"):
                    filas=[]
                    for a in sorted(mios,key=lambda a:a.get("creado_en") or momento,reverse=True):
                        if a.get("archivado_en"):continue
                        p=prop(a) if a["objeto_tipo"]=="propuesta" else None
                        if a["objeto_tipo"]=="propuesta" and not p:continue
                        t=p and next(x for x in tablas["tareas"]+tablas["responsabilidades"] if x["id"]==(p["tarea_id"] or p["responsabilidad_id"]))
                        filas.append(dict(id=a["id"],tipo=a["tipo"],de_id=a["de_id"],leido_en=a.get("leido_en"),creado_en=a.get("creado_en") or momento,propuesta=p and dict(id=p["id"],tipo=p["tipo"],estado=p["estado"],revision=p["revision"],titulo=t["titulo"],plazo_fecha=t.get("plazo_fecha"),respuesta_fecha=p.get("respuesta_fecha"),respuesta_nota=p.get("respuesta_nota"),tarea_id=p["tarea_id"],responsabilidad_id=p.get("responsabilidad_id"))))
                    for f in filas:
                        if f["tipo"]=="estadia":f["persona"]=next(dict(id=x["id"],nombre=x["nombre"]) for x in tablas["personas_a_cargo"] for a in mios if a["id"]==f["id"] and x["id"]==a["objeto_id"])
                    for a in recordatorios_avisos.values():
                        t=next(x for x in tablas["tareas"] if x["id"]==a["tarea_id"])
                        if yo["id"]==INTEGRANTE_RESOLVER and not a["archivado_en"] and t["ejecutor_id"]==yo["id"] and t["estado"] in ("pendiente","pospuesta") and t["plazo_fecha"]==a["plazo"]:
                            filas.append(dict(id=a["id"],tipo="recordatorio",de_id=None,leido_en=a["leido_en"],creado_en=a["creado_en"],propuesta=None,tarea=dict(id=t["id"],titulo=t["titulo"],plazo_fecha=t["plazo_fecha"],plazo_hora=t["plazo_hora"])))
                    filas.sort(key=lambda f:f["creado_en"],reverse=True)
                    self.responder_json(200,dict(sin_leer=sum(not f["leido_en"] for f in filas),avisos=filas[:100]));return
                if self.path.endswith("marcar_avisos"):
                    n=0
                    for a in mios+(list(recordatorios_avisos.values()) if yo["id"]==INTEGRANTE_RESOLVER else []):
                        if d["p_ids"] is not None and a["id"] not in d["p_ids"]:continue
                        n+=1
                        if d["p_accion"]=="leer":a["leido_en"]=a.get("leido_en") or momento
                        else:a["archivado_en"]=momento if d["p_accion"]=="archivar" else None
                    self.responder_json(200,n);return
                p=next((p for p in tablas["propuestas"] if p["id"]==d["p_propuesta"] and p["para_id"]==yo["id"]),None)
                if not p:self.responder_json(400,{"message":"PROPUESTA_NO_ENCONTRADA"});return
                if p["estado"]!="enviada":self.responder_json(400,{"message":"YA_RESPONDIDA"});return
                if d["p_respuesta"]=="ajustada" and not (d["p_fecha"] and d["p_nota"] is None if p["tarea_id"] else d["p_fecha"] is None and d["p_nota"] in ("Me sirve tener los datos","Me sirve ver cómo se hace")):self.responder_json(400,{"message":"DATOS_INVALIDOS"});return
                if not p["tarea_id"]:
                    if d["p_respuesta"]!="declinada":next(x for x in tablas["responsabilidades"] if x["id"]==p["responsabilidad_id"]).update(titular_id=yo["id"])
                    p.update(estado=d["p_respuesta"],revision=p["revision"]+1,respuesta_fecha=None,respuesta_nota=d["p_nota"])
                    self.responder_json(200,dict(id=p["id"],estado=p["estado"],revision=p["revision"]));return
                t=next(x for x in tablas["tareas"] if x["id"]==p["tarea_id"])
                if d["p_respuesta"]!="declinada":
                    if t["ejecutor_id"] not in (None,yo["id"],p["de_id"]):self.responder_json(400,{"message":"OBJETO_TOMADO"});return
                    t.update(ejecutor_id=yo["id"],revision=t["revision"]+1,plazo_fecha=d["p_fecha"] or t["plazo_fecha"])
                p.update(estado=d["p_respuesta"],revision=p["revision"]+1,respuesta_fecha=d["p_fecha"],respuesta_nota=d["p_nota"])
                self.responder_json(200,dict(id=p["id"],estado=p["estado"],revision=p["revision"]));return
        if self.path in ("/rest/v1/rpc/leer_ajustes_avisos","/rest/v1/rpc/guardar_ajustes_avisos","/rest/v1/rpc/guardar_suscripcion","/rest/v1/rpc/quitar_suscripcion"):
            # 4.3: la 0027 se prueba aparte en PostgreSQL. Aquí basta recordar lo guardado.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])));accion=self.path.rsplit("/",1)[1]
            with lock:
                if accion=="guardar_ajustes_avisos":ajustes_telefono.update(d["p_cambios"])
                if accion=="guardar_suscripcion":telefonos_qa[d["p_endpoint"]]=dict(familia=d["p_familia"],sesion=len(d["p_hash_token"]))
                if accion=="quitar_suscripcion":telefonos_qa.pop(d["p_endpoint"],None)
                self.responder_json(200,dict(ajustes_telefono) if "ajustes" in accion else None);return
        if self.path in ("/rest/v1/rpc/leer_anticipacion","/rest/v1/rpc/guardar_sugerencia","/rest/v1/rpc/aceptar_plan","/rest/v1/rpc/guardar_fecha_escolar"):
            # 5.4: la 0036 se prueba aparte en PostgreSQL. Solo esta familia tiene fechas; el servidor corre en mayo de 2027.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])));accion=self.path.rsplit("/",1)[1]
            with lock:
                if d["p_familia"]!=FAMILIAS_EQUILIBRIO[2][0]:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                if accion=="leer_anticipacion":self.responder_json(200,se_viene_qa);return
                llamadas_se_viene.append(dict(d,accion=accion))
                if se_viene_falla:self.responder_json(400,{"message":se_viene_falla.pop()});return
                if accion=="guardar_fecha_escolar":
                    f=next(f for f in se_viene_qa["fechas"] if f["id"]==d["p_fecha_clave"]);f.update(fecha_inicio=d["p_inicio"],revision=f["revision"]+1)
                    self.responder_json(200,dict(revision=f["revision"]));return
                fila=dict(regla=d["p_regla"],objeto_tipo=d.get("p_objeto_tipo","fecha_clave"),objeto_id=d.get("p_objeto_id") or d["p_fecha_clave"],anio=d["p_anio"],
                    estado=d.get("p_estado","aceptada"),mostrar_desde=d.get("p_mostrar_desde","2027-05-20"),veces_aplazada=d.get("p_veces",0))
                se_viene_qa["guardadas"][:]=[g for g in se_viene_qa["guardadas"] if g["objeto_id"]!=fila["objeto_id"]]+[fila]
                self.responder_json(200,dict(estado=fila["estado"]));return
        if self.path.rsplit("/",1)[1] in ("leer_seguimiento","leer_ayudas","guardar_ayuda","crear_proxima","completar_cumpleanos"):
            # 5.6 y 5.7: la 0040 y la 0041 se prueban aparte en PostgreSQL.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:estado,datos=atender_ayudas(self.path.rsplit("/",1)[1],d)
            self.responder_json(estado,datos);return
        if self.path.rsplit("/",1)[1] in ("leer_casas","guardar_casa","quitar_casa","elegir_casa","guardar_estadia","cambiar_noches","quitar_noches"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:estado,datos=atender_casas(self.path.rsplit("/",1)[1],d)
            self.responder_json(estado,datos);return
        if self.path in ("/rest/v1/rpc/leer_fechas_clave","/rest/v1/rpc/activar_fecha_clave","/rest/v1/rpc/guardar_fecha_propia","/rest/v1/rpc/quitar_fecha_propia","/rest/v1/rpc/guardar_guion"):
            # 5.5: la 0039 se prueba aparte en PostgreSQL.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])));accion=self.path.rsplit("/",1)[1]
            with lock:
                if d["p_familia"]!=FAMILIAS_EQUILIBRIO[2][0]:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                fechas,guiones=se_viene_qa["fechas"],se_viene_qa["guiones"]
                if accion=="leer_fechas_clave":
                    self.responder_json(200,dict(anticipacion=se_viene_qa,guiones=[dict(id=g["id"],nombre=g.get("nombre",f"QA guion {n+1}"),revision=g.get("revision",0)) for n,g in enumerate(guiones)],finales=[],
                        ambitos=[dict(id=a["id"],nombre=a["nombre"],archivado=False) for a in tablas["ambitos"] if a["familia_id"]==d["p_familia"]]));return
                llamadas_se_viene.append(dict(d,accion=accion))
                if se_viene_falla:self.responder_json(400,{"message":se_viene_falla.pop()});return
                f=next((f for f in fechas if f["id"]==d.get("p_fecha_clave")),None)
                if accion=="activar_fecha_clave":f.update(activa=d["p_activa"],revision=f["revision"]+1)
                elif accion=="quitar_fecha_propia":fechas.remove(f)
                elif accion=="guardar_guion":
                    g=next(g for g in guiones if g["id"]==d["p_guion"]);g["revision"]=g.get("revision",0)+1
                    g["pasos"]=[dict(p,id=p["id"] or str(uuid.uuid4()),minutos_estimados=None,solo_colegio=False) for p in d["p_pasos"]]
                elif f:f.update(titulo=d["p_titulo"],regla=d["p_regla"],fecha_inicio=d["p_inicio"],revision=f["revision"]+1)
                else:
                    como=next((g for g in guiones if g["id"]==d["p_como"]),None);nuevo=str(uuid.uuid4())
                    guiones.append(dict(id=nuevo,nombre=d["p_titulo"],aparece_dias=21,pasos=[dict(p,id=str(uuid.uuid4())) for p in como["pasos"]] if como else []))
                    fechas.append(dict(id=d["p_fecha_clave"],tipo="propia",clave=None,titulo=d["p_titulo"],persona_a_cargo_id=None,integrante_id=None,regla=d["p_regla"],fecha_inicio=d["p_inicio"],activa=True,guion_id=nuevo,revision=0))
                self.responder_json(200,dict(revision=1));return
        if self.path=="/rest/v1/rpc/leer_pendientes_telefono":
            self.rfile.read(int(self.headers["Content-Length"]))
            with lock:lecturas_telefono.append(1);self.responder_json(200,[])
            return
        if self.path in ("/rest/v1/rpc/leer_acuerdo","/rest/v1/rpc/proponer_acuerdo","/rest/v1/rpc/responder_acuerdo"):
            # Mismas reglas que la 0029 y la 0034, que se prueban aparte en PostgreSQL.
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])));accion=self.path.rsplit("/",1)[1]
            with lock:
                cor=[i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i.get("participacion")=="corresponsable"]
                yo=next((i["id"] for i in cor if i["cuenta_id"]==d["p_cuenta"]),None);a=acuerdos_qa.get(d["p_familia"])
                if accion=="leer_acuerdo":self.responder_json(200,a and yo and dict(id=a["id"],de_id=a["de_id"],partes=a["partes"],acepte=yo in a["si"]));return
                if accion=="proponer_acuerdo":
                    if a:self.responder_json(400,{"message":"YA_HAY_UNO"});return
                    if (d["p_familia"],yo,sorted(d["p_partes"].items())) in acuerdos_declinados:
                        self.responder_json(400,{"message":"ACUERDO_EN_PAUSA","details":(HOY_CHILE+timedelta(days=30)).isoformat()});return
                    acuerdos_qa[d["p_familia"]]=dict(id=d["p_id"],de_id=yo,partes=d["p_partes"],si={yo});self.responder_json(200,dict(id=d["p_id"],estado="enviado"));return
                if not a or a["id"]!=d["p_id"]:self.responder_json(400,{"message":"ACUERDO_NO_ENCONTRADO"});return
                estado={"retirar":"retirado","declinar":"declinado"}.get(d["p_respuesta"])
                if not estado:
                    a["si"].add(yo);estado="vigente" if a["si"]==set(a["partes"]) else "enviado"
                    if estado=="vigente":
                        for i in cor:i["cuota_objetivo"]=a["partes"][i["id"]]
                if estado=="declinado":acuerdos_declinados.append((d["p_familia"],a["de_id"],sorted(a["partes"].items())))
                if estado!="enviado":acuerdos_qa.pop(d["p_familia"])
                self.responder_json(200,dict(id=d["p_id"],estado=estado));return
        if self.path == "/rest/v1/rpc/proponer_objeto":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
                if not autor:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                tabla="tareas" if d["p_objeto"]=="tarea" else "responsabilidades"
                objeto=next((x for x in tablas[tabla] if x["id"]==d["p_objeto_id"] and x["familia_id"]==d["p_familia"]),None)
                if not objeto:self.responder_json(400,{"message":"OBJETO_NO_DISPONIBLE"});return
                anterior=next((p for p in tablas["propuestas"] if p["id"]==d["p_propuesta"]),None)
                if not anterior:
                    if objeto["revision"]!=d["p_revision"]:self.responder_json(400,{"message":"CONFLICTO_REVISION"});return
                    # 0033: lo que esa persona declinó descansa 30 días.
                    if any(p["estado"]=="declinada" and p["de_id"]==autor["id"] and p["para_id"]==d["p_para"] and p.get("objeto_id")==d["p_objeto_id"] for p in tablas["propuestas"]):
                        self.responder_json(400,{"message":"PROPUESTA_EN_PAUSA","details":(HOY_CHILE+timedelta(days=30)).isoformat()});return
                    tablas["propuestas"].append(dict(id=d["p_propuesta"],familia_id=d["p_familia"],de_id=autor["id"],para_id=d["p_para"],tipo="tarea" if tabla=="tareas" else "cambio_titular",objeto_id=d["p_objeto_id"],responsabilidad_id=None if tabla=="tareas" else d["p_objeto_id"],creado_en=datetime.now(timezone.utc).isoformat(),estado="enviada"))
                self.responder_json(200,dict(estado="enviada",propuesta_id=d["p_propuesta"]));return
        if self.path == "/rest/v1/rpc/editar_familia":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                tabla={"tarea":"tareas","responsabilidad":"responsabilidades","ambito":"ambitos","plantilla":"plantillas_familia"}[d["p_tipo"]]
                autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
                if not autor:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                objeto=next((x for x in tablas[tabla] if x["id"]==d["p_id"] and x["familia_id"]==d["p_familia"]),None)
                combinado=dict(objeto or {});combinado.update(d["p_datos"])
                ambito=next((a for a in tablas["ambitos"] if a["id"]==combinado.get("ambito_id") and a["familia_id"]==d["p_familia"]),None)
                if tabla=="tareas" and ambito and ambito.get("exige_plazo") and combinado.get("estado")!="descartada" and not combinado.get("plazo_fecha"):
                    self.responder_json(400,{"message":"PLAZO_OBLIGATORIO"});return
                if objeto is None:
                    if d["p_revision"]!=-1:self.responder_json(400,{"message":"REGISTRO_AUSENTE"});return
                    objeto=dict(id=d["p_id"],familia_id=d["p_familia"],revision=0,estado="activa" if tabla=="responsabilidades" else "pendiente",archivada=False,recurrencia=None,seguimiento_meses=None,minutos_estimados=None,titular_id=None,por_revisar=False,creado_en=ahora.isoformat())
                    objeto.update(d["p_datos"]);objeto.setdefault("nombre_base",None);tablas[tabla].append(objeto)
                elif d["p_revision"]!=-1:
                    if objeto["revision"]!=d["p_revision"]:self.responder_json(400,{"message":"CONFLICTO_REVISION"});return
                    if tabla=="ambitos" and d["p_datos"].get("archivada") and any(r["ambito_id"]==objeto["id"] and r["estado"]!="archivada" for r in tablas["responsabilidades"]):self.responder_json(400,{"message":"AMBITO_EN_USO"});return
                    objeto.update(d["p_datos"]);objeto["revision"]+=1
                    archivo=objeto.get("archivada",False) or objeto.get("estado") in ("archivada","descartada")
                    objeto["archivada_en"]=datetime.now(timezone.utc).isoformat() if archivo else None
                normalizar_gestion();self.responder_json(200,objeto);return
        if self.path == "/rest/v1/rpc/recuperar_archivo":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                autor=next((i for i in tablas["integrantes"] if i["familia_id"]==d["p_familia"] and i["cuenta_id"]==d["p_cuenta"] and i["estado"]=="activo"),None)
                if not autor:self.responder_json(400,{"message":"FUERA_DE_FAMILIA"});return
                tabla={"persona":"personas_a_cargo","tarea":"tareas","responsabilidad":"responsabilidades","ambito":"ambitos","plantilla":"plantillas_familia"}[d["p_tipo"]]
                obj=next((x for x in tablas[tabla] if x["familia_id"]==d["p_familia"] and x["id"]==d["p_id"]),None)
                if not obj or obj["revision"]!=d["p_revision"]:self.responder_json(400,{"message":"CONFLICTO_REVISION"});return
                obj["archivada_en"]=None;obj["archivada"]=False;obj["revision"]+=1
                if tabla=="tareas":obj["estado"]="pendiente"
                if tabla=="responsabilidades":obj["estado"]="activa"
                self.responder_json(200,obj);return
        if self.path in ("/rest/v1/rpc/generar_tareas_recurrentes","/rest/v1/rpc/programar_recordatorios"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if d.get("p_familia")==semana_qa.FAMILIA:
                with lock:semana_qa.programar(tablas)
            self.responder_json(200,{"creadas":0,"creados":0});return
        if self.path == "/rest/v1/rpc/cambiar_tarea":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                llamadas_cambio.append({"tarea":d["p_tarea"],"accion":d["p_accion"],"fecha":d.get("p_fecha"),"revision":d["p_revision"]})
                if fallas_cambio:
                    fallas_cambio.pop(); self.responder_json(503,{"message":"QA_FALLA"}); return
                estado,datos=cambiar_tarea(d)
            self.responder_json(estado,datos); return
        if self.path in ("/rest/v1/rpc/registrar_pago","/rest/v1/rpc/guardar_ficha_pago","/rest/v1/rpc/vincular_ficha_pago"):
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                llamadas_pago.append(self.path.rsplit("/",1)[1])
                estado,datos={"registrar_pago":registrar_pago,"guardar_ficha_pago":guardar_ficha,"vincular_ficha_pago":vincular_ficha}[self.path.rsplit("/",1)[1]](d)
            self.responder_json(estado,datos); return
        if self.path == "/qa/fallar-cambio":
            with lock: fallas_cambio.append(1)
            self.responder_json(200,{}); return
        if self.path == "/rest/v1/rpc/editar_resultado_captura":
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                t=next((x for x in tablas["tareas"] if x["id"]==d["p_tarea"] and x["captura_id"]==d["p_captura"] and x["revision"]==d["p_revision"] and x["estado"]=="pendiente"),None)
                if d["p_familia"]!=FAMILIA or d["p_cuenta"]!=CUENTA or t is None or t.get("capturas",{}).get("autor_id")!=tablas["integrantes"][0]["id"]:
                    self.send_error(409); return
                t["revision"]+=1
                if d["p_descartar"]:t["estado"]="descartada"
                else:t["titulo"]=d["p_titulo"]
                cuerpo=json.dumps(t).encode()
            self.send_response(200)
            self.send_header("Content-Type","application/json")
            self.send_header("Content-Length",str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        if self.path != "/rest/v1/rpc/guardar_captura":
            self.send_error(404); return
        d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if (d["p_familia"],d["p_cuenta"]) not in ((FAMILIA,CUENTA),(FAMILIA_ENTENDI,CUENTA_ENTENDI)):
            self.send_error(403); return
        with lock:
            cap=d["p_captura"]
            if cap not in capturas:
                tarea=str(uuid.uuid4())
                capturas[cap]=dict(d,tarea_id=tarea)
                if d["p_familia"]==FAMILIA_ENTENDI:
                    tablas["capturas"].append(dict(id=cap,familia_id=FAMILIA_ENTENDI,autor_id=ANA_ENTENDI,texto_original=d["p_texto"],estado="pendiente"))
                    tablas["tareas"].append(objeto_entendi(id=tarea,titulo=d["p_texto"],captura_id=cap,por_revisar=True,capturas={"autor_id":ANA_ENTENDI,"estado":"pendiente"}))
                else:
                    tablas["tareas"].append(dict(id=tarea,familia_id=FAMILIA,titulo=d["p_texto"],revision=0,captura_id=cap,estado="pendiente",por_revisar="true",creado_en=datetime.now(timezone.utc).isoformat(),capturas={"autor_id":tablas["integrantes"][0]["id"],"estado":"pendiente"}))
            elif capturas[cap]["p_texto"]!=d["p_texto"]:
                self.send_error(409); return
            cuerpo=json.dumps(dict(captura_id=cap,tarea_id=capturas[cap]["tarea_id"])).encode()
        self.send_response(200)
        self.send_header("Content-Type","application/json")
        self.send_header("Content-Length",str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_PATCH(self):
        u=urlparse(self.path);q=parse_qs(u.query)
        # Escritura sintética del formulario existente, aislada a esta familia QA.
        # Perfil propio (color): solo en la familia sintética de Equilibrio con dos integrantes.
        if u.path=="/rest/v1/integrantes" and q.get("familia_id")==["eq."+FAMILIAS_EQUILIBRIO[2][0]]:
            d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with lock:
                i=next((i for i in tablas["integrantes"] if ["eq."+i["familia_id"]]==q["familia_id"] and q.get("id")==["eq."+i["id"]] and q.get("revision")==["eq."+str(i["revision"])]),None)
                if i:i.update(d)
                self.responder_json(200,[{"id":i["id"]}] if i else [])
            return
        if u.path!="/rest/v1/personas_a_cargo" or q.get("familia_id")!=["eq."+FAMILIA_ENTENDI]:self.send_error(404);return
        d=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        with lock:
            p=next((p for p in tablas["personas_a_cargo"] if p["familia_id"]==FAMILIA_ENTENDI and q.get("id")==["eq."+p["id"]] and q.get("revision")==["eq."+str(p["revision"])]),None)
            if p is None:self.responder_json(200,[]);return
            if d.get("familia_id")!=FAMILIA_ENTENDI or d.get("id")!=p["id"] or d.get("revision")!=p["revision"]+1:self.send_error(400);return
            p.update(d);self.responder_json(200,[p])

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/auth/v1/authorize":
            q = parse_qs(u.query)
            retorno = "http://localhost:3191/api/entrar/retorno"
            if (q.get("redirect_to") != [retorno] or q.get("provider") != ["google"]
                    or q.get("code_challenge_method") != ["s256"] or not q.get("code_challenge")):
                self.send_error(400)
                return
            self.send_response(303)
            self.send_header("Location", retorno + "?code=codigo-solo-qa")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if u.path == "/qa/ultimo-ajuste":
            with lock:self.responder_json(200,ultimo_ajuste_entendi)
            return
        if u.path == "/qa/estado-capturas":
            with lock:self.responder_json(200,[{"id":c["id"],"estado":c["estado"]} for c in tablas["capturas"] if c["familia_id"]==FAMILIA_ENTENDI])
            return
        if u.path == "/qa/semana":
            with lock:self.responder_json(200,semana_qa.estado(tablas))
            return
        if u.path == "/qa/gestion":
            with lock:self.responder_json(200,{t:[x for x in tablas[t] if x.get("familia_id")==FAMILIA_GESTION] for t in ("tareas","responsabilidades","propuestas","plantillas_familia","ambitos")})
            return
        if u.path == "/qa/avisos-telefono":
            with lock:self.responder_json(200,dict(ajustes=ajustes_telefono,telefonos=telefonos_qa));return
        if u.path == "/qa/se-viene":
            # Cada recorrido parte de los datos iniciales: todos comparten este servidor.
            if u.query=="reiniciar=1":
                with lock:se_viene_qa.clear();se_viene_qa.update(json.loads(se_viene_inicial));llamadas_se_viene.clear();se_viene_falla.clear()
            if "falla" in u.query:se_viene_falla.append(parse_qs(u.query)["falla"][0])
            self.responder_json(200,llamadas_se_viene);return
        if u.path == "/qa/casas":
            with lock:
                if u.query=="reiniciar=1":casas_qa.clear();casas_qa.update(casas=[],vive={},estadias=[],cambios=[]);llamadas_casas.clear();casas_falla.clear()
                elif u.query=="aviso=1":
                    fam=FAMILIAS_EQUILIBRIO[2][0];yo,otra=[i["id"] for i in tablas["integrantes"] if i["familia_id"]==fam]
                    tablas["avisos"].append(dict(id=str(uuid.uuid4()),familia_id=fam,para_id=yo,de_id=otra,tipo="estadia",objeto_tipo="persona_a_cargo",objeto_id=next(x["id"] for x in tablas["personas_a_cargo"] if x["familia_id"]==fam and x["tipo"]!="hogar"),creado_en="2027-05-20T14:00:00+00:00"))
                elif u.query=="apoyo=1":casas_qa["apoyo"]=True
                elif u.query.startswith("falla="):casas_falla.append(u.query[6:])
                self.responder_json(200,llamadas_casas)
            return
        if u.path == "/qa/ayudas":
            with lock:
                if u.query:
                    se_viene_qa.clear();se_viene_qa.update(json.loads(se_viene_inicial));encender_ayudas(u.query=="encender=1")
                suyas=lambda tabla:[x for x in tablas[tabla] if x.get("familia_id")==FAMILIAS_EQUILIBRIO[2][0]]
                self.responder_json(200,dict(llamadas=llamadas_ayudas,cambios=[c for c in llamadas_cambio if c["tarea"].startswith(AY(0)[:-4])],**{k:suyas(k) for k in ("tareas","responsabilidades","fichas_de_pago","propuestas")}))
            return
        if u.path == "/qa/lecturas-telefono":
            with lock:self.responder_json(200,len(lecturas_telefono))
            return
        if u.path == "/qa/equilibrio":
            fam=parse_qs(u.query)["familia"][0]
            with lock: self.responder_json(200,{t:[x for x in tablas[t] if x.get("familia_id")==fam] for t in ("responsabilidades","propuestas")})
            return
        if u.path == "/qa/resolver":
            with lock: self.responder_json(200,{t:[x for x in tablas[t] if x.get("familia_id")==FAMILIA_RESOLVER] for t in ("tareas","responsabilidades","propuestas")})
            return
        if u.path == "/qa/pagos":
            with lock: self.responder_json(200,dict({t:[x for x in tablas[t] if x.get("familia_id")==FAMILIA_PAGOS] for t in ("tareas","responsabilidades","fichas_de_pago","pagos")},llamadas=llamadas_pago))
            return
        if u.path == "/qa/llamadas-cambio":
            with lock: self.responder_json(200,llamadas_cambio)
            return
        tabla = u.path.removeprefix("/rest/v1/")
        if u.path != "/rest/v1/"+tabla or tabla not in tablas:
            self.send_error(404); return
        normalizar_gestion()
        filas = tablas[tabla]
        for campo, valores in parse_qs(u.query).items():
          for valor in valores:
            if campo in ("select","order","limit"):
                continue
            if valor.startswith("eq."):
                filas = [f for f in filas if (str(f.get(campo)).lower() if f.get("familia_id")==FAMILIA_ENTENDI and isinstance(f.get(campo),bool) else str(f.get(campo))) == valor[3:]]
            elif valor.startswith("in.(") and valor.endswith(")"):
                ids = set(valor[4:-1].split(","))
                filas = [f for f in filas if str(f.get(campo)) in ids]
            elif valor == "not.is.null":
                filas = [f for f in filas if f.get(campo) is not None]
            elif valor == "is.null":
                filas = [f for f in filas if f.get(campo) is None]
            elif valor == "is.false":
                filas = [f for f in filas if f.get(campo) is False]
            elif valor.startswith("neq."):
                filas = [f for f in filas if str(f.get(campo)) != valor[4:]]
            elif valor.startswith("gte."):
                filas = [f for f in filas if f.get(campo) is not None and str(f[campo]) >= valor[4:]]
            elif valor.startswith("lte."):
                filas = [f for f in filas if f.get(campo) is not None and str(f[campo]) <= valor[4:]]
            elif valor.startswith("lt."):
                filas = [f for f in filas if f.get(campo) is not None and str(f[campo]) < valor[3:]]
        if tabla=="tareas" and parse_qs(u.query).get("order")==["creado_en.desc,id.desc"]:
            filas=sorted(filas,key=lambda f:(f["creado_en"],f["id"]),reverse=True)
        # V8-5: emular la relación que PostgREST devuelve en la lectura autorizada.
        if tabla=="tareas" and "capturas(" in parse_qs(u.query).get("select",[""])[0]:
            filas=[dict(f,capturas=next(({"autor_id":c["autor_id"],"estado":c["estado"]} for c in tablas["capturas"] if c["id"]==f.get("captura_id") and c["familia_id"]==f["familia_id"]),None)) if f.get("familia_id")==FAMILIA_ENTENDI else f for f in filas]
        cuerpo = json.dumps(filas, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

class ServidorQA(ThreadingHTTPServer):
    # La cola de espera de Python es 5: con más conexiones juntas el sistema las descarta
    # y se reintentan tras 1, 3 o 7 s. Esa demora no es de la app y hacía fallar el recorrido.
    request_queue_size = 256

if __name__ == "__main__":
    server = ServidorQA(("127.0.0.1",3193),REST)
    contexto = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    contexto.load_cert_chain(sys.argv[1],sys.argv[2])
    server.socket = contexto.wrap_socket(server.socket,server_side=True)
    server.serve_forever()
