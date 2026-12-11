"""Modelo REST sintético de 3.11. La implementación PostgreSQL se comprueba por separado.
Se carga solo al iniciar /qa/semana; no altera los fixtures históricos.
"""
import hashlib,uuid
from datetime import datetime,timedelta,timezone
from zoneinfo import ZoneInfo

def ident(n):return f'00000000-0000-4000-8000-{n:012d}'
FAMILIA=ident(3100);CUENTA=ident(3101);YO=ident(3102);OTRO=ident(3103);TERCERO=ident(3104)
HOGAR=ident(3110);SOL=ident(3111);HOGAR_AMBITO=ident(3120);PAGOS_AMBITO=ident(3121)
DIARIA=ident(3130);CUOTA=ident(3131);FICHA=ident(3140);PAGO=ident(3150);POSPONER=ident(3151);PROPONER=ident(3152)
TOKEN='s'*43;INICIO='2026-12-14'
instante=None

def ahora():return datetime.fromisoformat(instante) if instante else datetime.now(timezone.utc)

def tarea(tablas,id,titulo,fecha,persona=HOGAR,ambito=HOGAR_AMBITO,responsabilidad=None):
    t=dict(id=id,familia_id=FAMILIA,titulo=titulo,plazo_fecha=fecha,plazo_hora=None,
      persona_a_cargo_id=persona,ambito_id=ambito,ejecutor_id=YO,estado='pendiente',por_revisar=False,
      responsabilidad_id=responsabilidad,minutos_estimados=15,revision=0,captura_id=None,
      cerrado_en=None,cerrada_en=None,cerrada_por=None,creado_en='2026-12-14T09:00:00+00:00')
    tablas['tareas'].append(t);return t

def iniciar(t):
    if any(f['id']==FAMILIA for f in t['familias']):raise ValueError('SEMANA_YA_INICIADA')
    t['familias'].append(dict(id=FAMILIA,nombre='Familia QA semana'))
    for n,(i,nombre) in enumerate([(YO,'QA Mar'),(OTRO,'QA Luz'),(TERCERO,'QA Alex')]):
        cuenta=CUENTA if n==0 else ident(3105+n)
        t['cuentas'].append(dict(id=cuenta,nombre=nombre,correo=f'semana-{n}@example.invalid'))
        t['integrantes'].append(dict(t['integrantes'][0],id=i,familia_id=FAMILIA,cuenta_id=cuenta,
          rol_familiar='otro',rol_etiqueta='QA',telefono='+56912345678' if n==1 else None,
          cuentas={'nombre':nombre},familias={'nombre':'Familia QA semana'},cuota_objetivo=None,participacion='apoyo'))
    t['sesiones'].append(dict(t['sesiones'][0],cuenta_id=CUENTA,hash_token=hashlib.sha256(TOKEN.encode()).hexdigest(),caduca_en='2099-01-01T00:00:00+00:00'))
    for i,tipo,nombre in [(HOGAR,'hogar','El hogar'),(SOL,'hija_hijo','QA Sol')]:
        t['personas_a_cargo'].append(dict(t['personas_a_cargo'][0],id=i,familia_id=FAMILIA,tipo=tipo,nombre=nombre))
    for i,nombre in [(HOGAR_AMBITO,'Hogar'),(PAGOS_AMBITO,'Pagos y finanzas')]:
        t['ambitos'].append(dict(t['ambitos'][4],id=i,familia_id=FAMILIA,nombre=nombre,exige_plazo=nombre!='Hogar'))
    for i,p,a,titulo,ficha in [(DIARIA,SOL,HOGAR_AMBITO,'QA preparar mochila',None),(CUOTA,HOGAR,PAGOS_AMBITO,'QA cuota',FICHA)]:
        t['responsabilidades'].append(dict(id=i,familia_id=FAMILIA,persona_a_cargo_id=p,ambito_id=a,titulo=titulo,
          titular_id=YO,estado='activa',revision=0,ficha_de_pago_id=ficha,recurrencia={'tipo':'diaria','cada':1,'dias':[],'dia_mes':None} if i==DIARIA else None))
    t['fichas_de_pago'].append(dict(id=FICHA,familia_id=FAMILIA,nombre='QA cuota',monto_habitual=45000,
      destinatario=None,banco=None,tipo_cuenta=None,numero_cuenta=None,rut=None,correo=None,enlace_portal=None,revision=0))
    tarea(t,PAGO,'QA pagar cuota','2026-12-15',ambito=PAGOS_AMBITO,responsabilidad=CUOTA)
    tarea(t,POSPONER,'QA posponer',INICIO)
    tarea(t,PROPONER,'QA proponer','2026-12-20',persona=SOL)

def proceso(t,fecha):
    """Ventana móvil: nunca vuelve a crear una ocurrencia pospuesta o cerrada."""
    d=datetime.fromisoformat(fecha).date();creadas=0
    for n in range(14):
        f=(d+timedelta(days=n)).isoformat()
        if not any(x.get('responsabilidad_id')==DIARIA and x.get('ocurrencia')==f for x in t['tareas']):
            x=tarea(t,str(uuid.uuid4()),'QA preparar mochila',f,SOL,responsabilidad=DIARIA);x['ocurrencia']=f;creadas+=1
    programar(t);return creadas

def programar(t):
    presentes=set()
    for x in t['tareas']:
        if x['familia_id']!=FAMILIA or x['estado'] not in ('pendiente','pospuesta') or not x.get('plazo_fecha'):continue
        f=x['plazo_fecha'];enviar=f+('T12:00:00+00:00' if x['ambito_id']==PAGOS_AMBITO else 'T11:00:00+00:00')
        if enviar<ahora().isoformat():continue
        presentes.add((x['id'],enviar))
        if not any(r['tarea_id']==x['id'] and r['enviar_en']==enviar and r['estado']=='pendiente' for r in t['recordatorios']):
            t['recordatorios'].append(dict(id=str(uuid.uuid4()),familia_id=FAMILIA,tarea_id=x['id'],destinatario_id=YO,regla='pagos_dia' if x['ambito_id']==PAGOS_AMBITO else 'dia_plazo',enviar_en=enviar,estado='pendiente'))
    for r in t['recordatorios']:
        if r['familia_id']==FAMILIA and (r['tarea_id'],r['enviar_en']) not in presentes:r['estado']='cancelado'

def estado(t):
    return dict(ahora=instante,hoy=ahora().astimezone(ZoneInfo('America/Santiago')).date().isoformat(),
      **{k:[x for x in t[k] if x.get('familia_id')==FAMILIA] for k in ['integrantes','personas_a_cargo','tareas','responsabilidades','pagos','propuestas','recordatorios']})
