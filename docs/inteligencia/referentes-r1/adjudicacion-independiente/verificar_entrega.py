"""Verificación de integridad de una entrega documental. Sin red ni proveedor.
Desde la raíz: python3 docs/inteligencia/referentes-r1/adjudicacion-independiente/verificar_entrega.py
No decide semántica, no aplica etiquetas y no modifica archivos.
"""
import collections
import hashlib
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[4]
DIR = pathlib.Path(__file__).resolve().parent
BASE = 'b7bcbb8ba34735b0cb20dec6fb9b67bedf43ae3a'
STATUS = {'docs/AHORA.md', 'docs/IMPLEMENTATION_STATUS.md', 'docs/fases/FASE-2.md'}


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text())


seal = read(DIR / 'SELLO-ENTREGA.json')
for rel, expected in seal['archivos'].items():
    assert sha(ROOT / rel) == expected, f'SELLO_ALTERADO:{rel}'

preserved = 0
additive = []
for record in git('ls-tree', '-r', '-z', BASE).split(b'\0'):
    if not record:
        continue
    meta, name = record.split(b'\t', 1)
    rel = name.decode()
    blob = meta.decode().split()[2]
    original = git('cat-file', 'blob', blob)
    actual = (ROOT / rel).read_bytes()
    if rel in STATUS:
        assert actual.startswith(original), f'HISTORIA_MODIFICADA:{rel}'
        assert len(actual) > len(original), f'ANOTACION_FALTANTE:{rel}'
        additive.append(rel)
    else:
        assert actual == original, f'ORIGINAL_MODIFICADO:{rel}'
        preserved += 1

r = ROOT / 'docs/inteligencia/referentes-r1'
source = read(r / 'CONTRASTES.json')
matrix = read(DIR / 'ADJUDICACION-96.json')
assert len(source['casos']) == len(matrix['casos']) == 24
assert matrix['aplicada'] is False and matrix['habilitaProveedor'] is False
assert sha(r / 'CONTRASTES.json') == read(r / 'SELLO-CONTRASTES.json')['sha256']
for rel, expected in matrix['fuentes'].items():
    assert sha(ROOT / rel) == expected, f'FUENTE_ALTERADA:{rel}'
for original, adjudicated in zip(source['casos'], matrix['casos']):
    assert original['id'] == adjudicated['id']
    assert original['texto'] == adjudicated['texto']
    expected = original['titulosFieles'] + [m['titulo'] for m in original['mutacionesAdjudicadas']]
    assert [t['titulo'] for t in adjudicated['titulos']] == expected
    assert adjudicated['contratoCompletoAdjudicado'] is False
counts = dict(collections.Counter(t['dictamen'] for c in matrix['casos'] for t in c['titulos']))
assert counts == matrix['resumen']['clasificaciones']
assert sum(counts.values()) == 96
roles = dict(collections.Counter(c['rol']['baseRecomendada'] for c in matrix['casos']))
assert roles == matrix['resumen']['basesRecomendadas']
assert read(DIR / 'PROPUESTA-OVERLAY-R1-A1.json')['habilitaProveedor'] is False
v = read(DIR / 'VERIFICACION.json')
assert v['archivosBaseIntactos'] == preserved
assert v['archivosEstadoSoloAdiciones'] == sorted(additive)
assert all(s['exit'] == 0 for s in v['suites'])
assert sum(s['tests'] for s in v['suites']) == v['pruebasOfflineReproducidas'] == 597
for s in v['suites']:
    assert sha(ROOT / s['log']) == s['sha256Log']
print(json.dumps({'integridad': 'APROBADA', 'archivosBaseIntactos': preserved,
                  'anotacionesAditivas': len(additive), 'archivosSellados': len(seal['archivos']),
                  'capturas': 24, 'titulos': 96, 'clasificaciones': counts,
                  'pruebasOfflineReproducidas': 597, 'gemini': 0, 'countTokens': 0,
                  'limite': 'Verifica integridad, no la verdad de los juicios semánticos.'},
                 ensure_ascii=False, indent=2))
