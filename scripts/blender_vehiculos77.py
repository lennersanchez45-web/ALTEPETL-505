"""Etapa 77: prepara los 12 vehículos aprobados por Lenner para el juego.

Entrada: ~/workspace/your_files/altepetl-505-vehiculos/modelos/<nombre>.glb
(modelos CC0 de Mint, una sola malla, largo normalizado ~1.9, frente -Y).
Salida: game/vehiculos77/<nombre>-opt.glb.b64 con:
  - escala real (largo en metros, ancho corregido sin deformar feo)
  - ruedas separadas como objetos rueda_* con origen en su centro,
    para que rueden y las delanteras giren con la dirección
  - emblemas de marca cubiertos con placa propia en pickup/SUV/van
  - origen en el suelo, centro del vehículo
Uso: blender -b --factory-startup -noaudio --python scripts/blender_vehiculos77.py
"""
import bpy, os, math, base64, json
from collections import defaultdict
from mathutils import Vector

REPO = os.path.expanduser("~/workspace/altepetl-505-trabajo")
SRC = os.path.expanduser("~/workspace/your_files/altepetl-505-vehiculos/modelos")
OUT = os.path.join(REPO, "game", "vehiculos77")
os.makedirs(OUT, exist_ok=True)

# nombre -> (largo_m, ancho_m, alto_m, es_moto, placa_frente)
VEH = {
    "moto-delivery": (2.05, 0.75, 1.50, True, False),
    "moto-roja": (2.00, 0.72, 1.18, True, False),
    "scooter": (1.90, 0.70, 1.22, True, False),
    "moto-cross": (2.10, 0.80, 1.28, True, False),
    "pickup-azul": (5.10, 1.95, 1.88, False, True),
    "pickup-campo": (5.00, 1.90, 2.05, False, False),
    "taxi": (4.50, 1.75, 1.48, False, False),
    "sedan": (4.60, 1.78, 1.45, False, False),
    "hatchback": (4.10, 1.75, 1.52, False, False),
    "suv": (4.40, 1.85, 1.68, False, True),
    "van-reparto": (4.80, 1.90, 1.98, False, True),
    "microbus": (5.20, 1.95, 2.00, False, False),
}

def clean():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images,
                 bpy.data.cameras, bpy.data.lights, bpy.data.curves):
        for item in list(coll):
            if item.users == 0:
                coll.remove(item)

def islands(me, obj):
    parent = list(range(len(me.polygons)))
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]; a = parent[a]
        return a
    vpoly = {}
    for i, p in enumerate(me.polygons):
        for v in p.vertices:
            if v in vpoly:
                ra, rb = find(i), find(vpoly[v])
                if ra != rb:
                    parent[ra] = rb
            else:
                vpoly[v] = i
    comps = defaultdict(list)
    for i in range(len(me.polygons)):
        comps[find(i)].append(i)
    out = []
    for polys in comps.values():
        vs = set()
        for i in polys:
            vs.update(me.polygons[i].vertices)
        pts = [obj.matrix_world @ me.vertices[v].co for v in vs]
        mn = [min(p[k] for p in pts) for k in range(3)]
        mx = [max(p[k] for p in pts) for k in range(3)]
        out.append({"polys": polys, "mn": mn, "mx": mx,
                    "dims": [mx[k] - mn[k] for k in range(3)],
                    "ctr": [(mx[k] + mn[k]) / 2 for k in range(3)]})
    return out

def es_rueda(isl, moto):
    dx, dy, dz = isl["dims"]; cx, cy, cz = isl["ctr"]
    if abs(dy - dz) > 0.10 or dy < 0.16 or dy > 0.68:
        return False
    if cz > -0.05:            # centro bajo (el modelo viene centrado en 0)
        return False
    if abs(cy) < 0.32:        # cerca de un extremo
        return False
    if moto:
        return dx < 0.16 and abs(cx) < 0.22
    return dx < 0.14 and abs(cx) > 0.16

resumen = {}
for name, (largo, ancho, alto_t, moto, placa) in VEH.items():
    clean()
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + ".glb"))
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert len(objs) == 1, (name, len(objs))
    obj = objs[0]
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = obj.data
    isls = islands(me, obj)
    ruedas = [i for i in isls if es_rueda(i, moto)]
    # Centro de cada rueda = isla rueda más grande de su esquina; el resto
    # de islas solo se suma si está pegada a ese centro (rin, buje, disco),
    # para no robar pedazos de carrocería cuadrados y bajos.
    esquinas = defaultdict(list)
    for isl in ruedas:
        key = (0 if moto else (1 if isl["ctr"][0] > 0 else -1),
               1 if isl["ctr"][1] > 0 else -1)
        esquinas[key].append(isl)
    grupos = defaultdict(list)
    centros = {}
    for key, lst in esquinas.items():
        big = max(lst, key=lambda i: len(i["polys"]))
        centros[key] = (big["ctr"], max(big["dims"][1], big["dims"][2]) / 2)
    asignadas = set()
    for isl in isls:
        for key, (c, r) in centros.items():
            if (abs(isl["ctr"][1] - c[1]) < r * 0.55 and
                    abs(isl["ctr"][2] - c[2]) < r * 0.55 and
                    isl["dims"][1] < r * 2.05 and isl["dims"][2] < r * 2.05 and
                    abs(isl["ctr"][0] - c[0]) < 0.13 and
                    isl["dims"][0] < 0.16):
                grupos[key].append(isl)
                asignadas.add(id(isl))
                break
    print(f"VEH77 {name} islas={len(isls)} grupos_rueda={len(grupos)} "
          f"polys_rueda={sum(len(i['polys']) for g in grupos.values() for i in g)}")
    assert len(grupos) == (2 if moto else 4), (name, list(grupos))

    # Separar: crear objeto por rueda con sus polígonos, borrarlos del cuerpo.
    bpy.ops.object.mode_set(mode='OBJECT')
    wheel_objs = []
    quitar = set()
    for (sx, sy), lst in sorted(grupos.items()):
        polys = sorted({p for isl in lst for p in isl["polys"]})
        quitar.update(polys)
        c, r = centros[(sx, sy)]
        verts = {}
        faces = []
        for pi in polys:
            f = []
            for v in me.polygons[pi].vertices:
                if v not in verts:
                    verts[v] = len(verts)
                f.append(verts[v])
            faces.append(f)
        wme = bpy.data.meshes.new("rueda")
        wme.from_pydata([tuple(me.vertices[v].co) for v in verts], [], faces)
        wme.update()
        # UV y material del cuerpo
        if me.uv_layers:
            src_uv = me.uv_layers.active.data
            dst_uv = wme.uv_layers.new(name="UVMap").data
            # mapa loop: reconstruir por polígono en el mismo orden
            loop_i = 0
            for pi in polys:
                for li in me.polygons[pi].loop_indices:
                    dst_uv[loop_i].uv = src_uv[li].uv
                    loop_i += 1
        for m in me.materials:
            wme.materials.append(m)
        wob = bpy.data.objects.new(
            f"rueda_{'del' if sy < 0 else 'tra'}_{'c' if moto else ('d' if sx > 0 else 'i')}",
            wme)
        bpy.context.collection.objects.link(wob)
        # Origen en el centro de la rueda
        wob.data.transform(wob.matrix_world.inverted())
        bpy.context.view_layer.objects.active = wob
        wob.select_set(True)
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
        wob.select_set(False)
        wheel_objs.append(wob)
    # Borrar polígonos de rueda del cuerpo
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='DESELECT')
    bpy.ops.object.mode_set(mode='OBJECT')
    for pi in quitar:
        me.polygons[pi].select = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.delete(type='FACE')
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.name = "carroceria"

    # Escala real: largo en Y, ancho en X corregido, alto proporcional al largo.
    bpy.context.view_layer.update()
    mins = Vector((1e9,) * 3); maxs = Vector((-1e9,) * 3)
    for o in [obj] + wheel_objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mins = Vector(map(min, mins, w)); maxs = Vector(map(max, maxs, w))
    size = maxs - mins
    sy = largo / size.y
    sx = ancho / size.x
    # No deformar feo: ancho dentro de ±18% de la escala del largo.
    sx = max(sy * 0.82, min(sy * 1.18, sx))
    sz = alto_t / size.z
    sz = max(sy * 0.78, min(sy * 1.15, sz))
    for o in [obj] + wheel_objs:
        o.scale = (o.scale.x * sx, o.scale.y * sy, o.scale.z * sz)
        o.location = Vector((o.location.x * sx, o.location.y * sy,
                             o.location.z * sz))
    bpy.context.view_layer.update()
    mins = Vector((1e9,) * 3); maxs = Vector((-1e9,) * 3)
    for o in [obj] + wheel_objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mins = Vector(map(min, mins, w)); maxs = Vector(map(max, maxs, w))
    centro = (mins + maxs) / 2
    for o in [obj] + wheel_objs:
        o.location.x -= centro.x
        o.location.y -= centro.y
        o.location.z -= mins.z
    bpy.context.view_layer.update()

    if placa:
        # Placa propia sobre el emblema del frente (frente = -Y).
        alto = (maxs.z - mins.z)
        bpy.ops.mesh.primitive_cube_add(
            location=(0, -(largo / 2) - 0.005, alto * 0.52))
        pl = bpy.context.object
        pl.name = "placa_nagua"
        pl.scale = (0.20, 0.012, 0.07)
        m = bpy.data.materials.new("placa")
        m.use_nodes = True
        bsdf = m.node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Base Color"].default_value = (0.05, 0.10, 0.12, 1)
        bsdf.inputs["Roughness"].default_value = 0.5
        pl.data.materials.append(m)

    bpy.ops.object.select_all(action='SELECT')
    tmp = os.path.join("/tmp", name + "77.glb")
    bpy.ops.export_scene.gltf(filepath=tmp, export_format='GLB',
                              export_apply=True)
    # Optimizar para teléfono sin Draco/meshopt (Babylon los cargaría con
    # decodificador extra): weld + quantize + textura WebP 512 + prune.
    import subprocess
    GT = os.path.expanduser("~/workspace/tools/nagua-tools/node_modules/.bin/gltf-transform")
    paso = tmp
    for i, cmd in enumerate((["weld"], ["simplify", "--ratio", "0.5", "--error", "0.002"], ["quantize"],
                             ["resize", "--width", "512", "--height", "512"],
                             ["webp"], ["prune"], ["dedup"])):
        salida = f"/tmp/{name}77-{i}.glb"
        subprocess.run([GT] + cmd + [paso, salida], check=True,
                       capture_output=True)
        paso = salida
    data = open(paso, "rb").read()
    open(os.path.join(OUT, name + "-opt.glb.b64"), "w").write(
        base64.b64encode(data).decode())
    dims = maxs - mins
    resumen[name] = {"kb": len(data) // 1024,
                     "dims": [round(dims.x * (sx / sy) if False else dims.x, 2),
                              round(largo, 2), round(dims.z, 2)],
                     "ruedas": len(wheel_objs)}
    print(f"VEH77_OK {name} kb={len(data)//1024} alto={dims.z:.2f} ruedas={len(wheel_objs)}")

print("RESUMEN77", json.dumps(resumen))
