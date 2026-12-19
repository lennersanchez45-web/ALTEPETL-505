#!/usr/bin/env python3
"""
ALTEPETL-505 etapa 70 — fachadas, patios y vegetación de casas de todo el mapa, por script.

Uso (desde la raíz del repo):
  ~/workspace/tools/blender/blender -b --factory-startup \
      --python scripts/blender_casas70.py

Variables de entorno opcionales:
  CASAS70_OUT      carpeta de los .glb crudos y previews
                    (def.: ~/workspace/your_files/altepetl-505-casas70)
  CASAS70_GAME     carpeta destino de los -opt.glb.b64
                    (def.: <repo>/game/barrio69)
  CASAS70_PREVIEW  "none" para saltar los renders PNG
  CASAS70_ONLY     lista separada por comas de modelos a construir

Pipeline (idéntico al de armas68, verificado contra pistola-opt.glb):
  1. Blender exporta GLB con texturas procedurales embebidas en WebP.
  2. gltf-transform optimize --compress quantize --texture-compress webp
     --simplify false   ->  <nombre>-opt.glb
  3. Ese -opt.glb se guarda en base64 como game/barrio69/<nombre>-opt.glb.b64
     (sin saltos de línea, igual que game/armas68/*.glb.b64).

Convención de ejes / origen (importante para quien los coloca en el juego):
  * Tamaños reales en metros. Origen en el suelo (z=0 en Blender = y=0 en
    glTF/Babylon), centrado en la huella del prop.
  * En Blender el FRENTE del prop mira a -Y (puerta y porche de la casa,
    respaldo de la banca hacia +Y, etc.). Con export_yup=True eso queda
    en glTF/Babylon como frente hacia +Z, arriba +Y, derecha +X.
    Para que el frente mire a -Z en Babylon: rotar 180° en Y.
  * La cerca corre a lo largo de X (segmento de 4 m, repetible).
  * El tendedero corre a lo largo de X; la ropa cuelga hacia -Y/+Y.

Modelos: casa-rustica, pozo, tendedero, cerca-madera, banca,
macetera-grande, arbusto, arbol-guanacaste, mata-guineo, planta-patio.
Vegetación sin esferas: ramas cilíndricas ramificadas + tarjetas de hoja
individuales (doble cara) agrupadas en una sola malla por material.
"""
import base64
import math
import os
import random
import shutil
import subprocess
import sys

import bpy
from mathutils import Vector

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get(
    "CASAS70_OUT",
    os.path.expanduser("~/workspace/your_files/altepetl-505-casas70"))
GAME = os.environ.get("CASAS70_GAME", os.path.join(REPO, "game", "casas70"))
GLTF_TRANSFORM = os.path.expanduser(
    "~/workspace/tools/nagua-tools/node_modules/.bin/gltf-transform")
ONLY = [s.strip() for s in os.environ.get("CASAS70_ONLY", "").split(",") if s.strip()]

# ---------------------------------------------------------------- escena
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
for coll in list(bpy.data.collections):
    bpy.data.collections.remove(coll)

COL = None


def new_collection(name):
    global COL
    COL = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(COL)
    return COL


def adopt(obj, mat=None):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    COL.objects.link(obj)
    if mat is not None and obj.type == "MESH":
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    return obj


def finish(obj, mat=None, uv_size=0.9, smooth_angle=0.7):
    """UV por proyección cúbica (uv_size = metros por repetición de textura)."""
    adopt(obj, mat)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    if obj.type == "MESH":
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        try:
            bpy.ops.uv.cube_project(cube_size=uv_size)
        except Exception:
            pass
        bpy.ops.object.mode_set(mode="OBJECT")
        try:
            bpy.ops.object.shade_auto_smooth(angle=smooth_angle)
        except Exception:
            try:
                bpy.ops.object.shade_smooth_by_angle(angle=smooth_angle)
            except Exception:
                pass
    return obj


# ---------------------------------------------------------------- texturas procedurales
def make_image(name, size, fn):
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = [0.0] * (size * size * 4)
    rnd = random.Random(hash(name) & 0xFFFF)
    for y in range(size):
        for x in range(size):
            r, g, b = fn(x / size, y / size, x, y, rnd)
            i = (y * size + x) * 4
            q = lambda v: round(max(0.0, min(1.0, v)) * 32) / 32
            px[i], px[i + 1], px[i + 2], px[i + 3] = q(r), q(g), q(b), 1.0
    img.pixels = px
    img.pack()
    return img


def _noise(u, v, s=1.0):
    return (math.sin(u * 91.7 * s + v * 47.3) * 0.5
            + math.sin(u * 23.1 - v * 67.9 * s) * 0.3
            + math.sin((u + v) * 151.3 * s) * 0.2)


def _adobe(u, v, x, y, rnd):
    # bloques de adobe: hiladas con junta de barro, tono terroso irregular
    fila = int(v * 6)
    junta_y = abs((v * 6) % 1.0 - 0.5) > 0.44
    junta_x = abs(((u + (0.25 if fila % 2 else 0.0)) * 3) % 1.0 - 0.5) > 0.465
    n = 0.10 * _noise(u, v, 0.7) + rnd.uniform(-0.045, 0.045)
    if junta_y or junta_x:
        base = (0.34, 0.24, 0.16)
    else:
        base = (0.58, 0.42, 0.28)
    mancha = 0.08 * _noise(u, v, 0.18)  # humedad / desgaste amplio
    return (base[0] + n + mancha, base[1] + n * 0.8 + mancha * 0.7,
            base[2] + n * 0.6 + mancha * 0.4)


def _tablones(u, v, x, y, rnd):
    # tablas horizontales de madera aserrada, veta y clavos de sombra
    tabla = int(v * 5)
    junta = abs((v * 5) % 1.0 - 0.5) > 0.46
    veta = 0.5 + 0.5 * math.sin((v * 55.0 + 0.8 * math.sin(u * 9.0 + tabla * 2.0)
                                 + 0.5 * _noise(u, v, 0.5)) * math.pi)
    tono = 0.85 + 0.18 * ((tabla * 37) % 5) / 4.0
    if junta:
        return (0.16, 0.11, 0.07)
    return ((0.42 + 0.13 * veta) * tono, (0.29 + 0.09 * veta) * tono,
            (0.17 + 0.05 * veta) * tono)


def _madera(u, v, x, y, rnd):
    t = 0.5 + 0.5 * math.sin((v * 11.0 + 0.55 * math.sin(u * 7.0)
                              + 0.35 * _noise(u, v, 0.4)) * math.pi)
    return (0.34 + 0.12 * t, 0.21 + 0.07 * t, 0.11 + 0.035 * t)


def _zinc(u, v, x, y, rnd):
    # lámina corrugada: onda vertical + óxido en manchas y bordes
    onda = 0.5 + 0.5 * math.sin(u * math.pi * 2 * 9)
    oxido = max(0.0, _noise(u * 0.35, v, 0.3) - 0.45) * 1.1
    n = rnd.uniform(-0.03, 0.03)
    gris = 0.52 + 0.20 * onda + n
    return (gris + oxido * 0.22, gris * 0.97 + oxido * 0.02,
            gris * 0.98 - oxido * 0.16)


def _teja(u, v, x, y, rnd):
    # tejas de barro en filas, canal curvo por columna
    fila = int(v * 5)
    canal = 0.5 + 0.5 * math.sin((u * 8 + (0.5 if fila % 2 else 0)) * math.pi * 2)
    borde = abs((v * 5) % 1.0 - 0.5) > 0.42
    n = 0.06 * _noise(u, v, 0.8) + rnd.uniform(-0.03, 0.03)
    luz = 0.75 + 0.35 * canal - (0.30 if borde else 0.0)
    return ((0.52 + n) * luz, (0.24 + n * 0.6) * luz, (0.14 + n * 0.4) * luz)


def _piedra(u, v, x, y, rnd):
    # piedra / ladrillo rústico del brocal y cimientos
    fila = int(v * 5)
    junta_y = abs((v * 5) % 1.0 - 0.5) > 0.42
    junta_x = abs(((u + (0.2 if fila % 2 else 0.0)) * 4) % 1.0 - 0.5) > 0.45
    n = 0.09 * _noise(u, v, 0.9) + rnd.uniform(-0.05, 0.05)
    if junta_y or junta_x:
        return (0.30 + n, 0.27 + n, 0.23 + n)
    gris = 0.48 + n + 0.05 * ((fila * 13 + int(u * 4) * 7) % 3 - 1)
    return (gris, gris * 0.96, gris * 0.90)


def _barro(u, v, x, y, rnd):
    n = 0.07 * _noise(u, v, 0.6) + rnd.uniform(-0.035, 0.035)
    banda = 0.05 if abs((v * 7) % 1.0 - 0.5) > 0.46 else 0.0  # torno
    return (0.55 + n - banda, 0.28 + n * 0.7 - banda, 0.16 + n * 0.5 - banda * 0.7)


def _corteza(u, v, x, y, rnd):
    grieta = 0.5 + 0.5 * math.sin((u * 26.0 + 1.6 * _noise(u, v, 0.5)) * math.pi)
    n = rnd.uniform(-0.04, 0.04)
    luz = 0.78 + 0.32 * grieta
    return ((0.30 + n) * luz, (0.22 + n) * luz, (0.15 + n) * luz)


def _hoja(u, v, x, y, rnd):
    # hoja: nervio central y venas, verde variable (se tiñe por material)
    nervio = max(0.0, 1.0 - abs(u - 0.5) * 14)
    venas = 0.5 + 0.5 * math.sin((v * 22 + abs(u - 0.5) * 9) * math.pi)
    n = 0.08 * _noise(u, v, 0.7) + rnd.uniform(-0.03, 0.03)
    base = 0.80 + 0.07 * venas + n
    return (base * (0.55 + 0.25 * nervio), base, base * (0.45 + 0.2 * nervio))


def _tela(u, v, x, y, rnd):
    n = 0.85 + (0.12 if (x // 2 + y // 2) % 2 == 0 else -0.04) + rnd.uniform(-0.03, 0.03)
    return (n, n, n)


def _tierra(u, v, x, y, rnd):
    n = 0.05 * _noise(u, v, 0.5) + rnd.uniform(-0.03, 0.03)
    return (0.26 + n, 0.18 + n * 0.8, 0.11 + n * 0.6)


TEX = {
    "adobe": make_image("tex_adobe", 256, _adobe),
    "tablones": make_image("tex_tablones", 256, _tablones),
    "madera": make_image("tex_madera69", 256, _madera),
    "zinc": make_image("tex_zinc", 256, _zinc),
    "teja": make_image("tex_teja", 256, _teja),
    "piedra": make_image("tex_piedra", 256, _piedra),
    "barro": make_image("tex_barro", 256, _barro),
    "corteza": make_image("tex_corteza", 256, _corteza),
    "hoja": make_image("tex_hoja", 128, _hoja),
    "tela": make_image("tex_tela69", 128, _tela),
    "tierra": make_image("tex_tierra", 128, _tierra),
}


def material(name, color, metallic=0.0, roughness=0.8, tex=None, double=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if double:
        try:
            m.use_backface_culling = False
        except Exception:
            pass
    if tex:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = TEX[tex]
        node.extension = "REPEAT"
        mix = m.node_tree.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = 1.0
        mix.inputs["Color1"].default_value = (*color, 1.0)
        m.node_tree.links.new(node.outputs["Color"], mix.inputs["Color2"])
        m.node_tree.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
    return m


M = {
    "adobe": material("adobe", (1.05, 1.0, 0.95), 0, 0.95, "adobe"),
    "adobe_claro": material("adobe_enjalbegado", (1.25, 1.18, 1.05), 0, 0.95, "adobe"),
    "tablones": material("tablones", (1.0, 0.95, 0.88), 0, 0.85, "tablones"),
    "madera": material("madera", (1.0, 0.92, 0.85), 0, 0.75, "madera"),
    "madera_oscura": material("madera_oscura", (0.55, 0.45, 0.38), 0, 0.8, "madera"),
    "madera_gris": material("madera_grisacea", (0.85, 0.85, 0.82), 0, 0.9, "madera"),
    "zinc": material("zinc", (1.0, 1.0, 1.02), 0.55, 0.5, "zinc"),
    "teja": material("teja_barro", (1.05, 1.0, 0.95), 0, 0.85, "teja"),
    "piedra": material("piedra", (1.0, 1.0, 0.98), 0, 0.95, "piedra"),
    "barro": material("barro_cocido", (1.05, 1.0, 0.95), 0, 0.85, "barro"),
    "barro_oscuro": material("barro_oscuro", (0.7, 0.62, 0.58), 0, 0.9, "barro"),
    "corteza": material("corteza", (1.0, 0.95, 0.9), 0, 0.95, "corteza"),
    "corteza_clara": material("corteza_clara", (1.35, 1.25, 1.1), 0, 0.95, "corteza"),
    "tierra": material("tierra", (1.0, 0.95, 0.9), 0, 1.0, "tierra"),
    "concreto": material("concreto", (0.38, 0.38, 0.36), 0, 0.95),
    "hierro": material("hierro_negro", (0.05, 0.05, 0.055), 0.7, 0.55),
    "vidrio": material("vidrio_oscuro", (0.05, 0.10, 0.12), 0.2, 0.18),
    "hueco": material("interior_oscuro", (0.012, 0.010, 0.008), 0, 1.0),
    "agua": material("agua_pozo", (0.03, 0.09, 0.10), 0.1, 0.12),
    "cuerda": material("cuerda", (0.45, 0.36, 0.22), 0, 0.95, "tela"),
    "hoja": material("hoja", (0.09, 0.29, 0.06), 0, 0.75, "hoja", double=True),
    "hoja_clara": material("hoja_clara", (0.17, 0.40, 0.09), 0, 0.75, "hoja", double=True),
    "hoja_guineo": material("hoja_guineo", (0.12, 0.37, 0.08), 0, 0.65, "hoja", double=True),
    "tallo_verde": material("tallo_verde", (0.15, 0.33, 0.11), 0, 0.8, "tela"),
    "flor_roja": material("flor_roja", (0.55, 0.06, 0.05), 0, 0.7, double=True),
    "flor_amarilla": material("flor_amarilla", (0.65, 0.42, 0.04), 0, 0.7, double=True),
    "flor_morada": material("flor_morada", (0.32, 0.08, 0.30), 0, 0.7, double=True),
    "guineo": material("guineo_verde", (0.42, 0.52, 0.14), 0, 0.6),
    "guineo_maduro": material("guineo_maduro", (0.68, 0.50, 0.08), 0, 0.6),
    "vaina": material("vaina_guanacaste", (0.16, 0.10, 0.05), 0, 0.85, "madera"),
}
for _n, _c in (("ropa_blanca", (0.85, 0.84, 0.80)), ("ropa_azul", (0.08, 0.20, 0.55)),
               ("ropa_roja", (0.55, 0.07, 0.06)), ("ropa_amarilla", (0.72, 0.50, 0.06)),
               ("ropa_verde", (0.10, 0.38, 0.16)), ("ropa_rosa", (0.72, 0.35, 0.42)),
               ("ropa_rayas", (0.55, 0.62, 0.72))):
    M[_n] = material(_n, _c, 0, 0.95, "tela", double=True)


# ---------------------------------------------------------------- primitivas
def box(name, loc, dims, mat, rot=(0, 0, 0), bevel=0.0, uv=0.9):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0.0005:
        mod = o.modifiers.new("bisel", "BEVEL")
        mod.width = min(bevel, min(dims) * 0.45)
        mod.segments = 1
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    o.location = loc
    o.rotation_euler = rot
    return finish(o, mat, uv_size=uv)


def cyl(name, loc, r_top, depth, mat, axis="Z", r_bot=None, verts=16, uv=0.9):
    if r_bot is None:
        r_bot = r_top
    if axis == "Y":
        rot, r1, r2 = (math.pi / 2, 0, 0), r_top, r_bot
    elif axis == "X":
        rot, r1, r2 = (0, math.pi / 2, 0), r_bot, r_top
    else:
        rot, r1, r2 = (0, 0, 0), r_bot, r_top
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2,
                                    depth=depth, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = rot
    return finish(o, mat, uv_size=uv)


def branch(name, p1, p2, r1, r2, mat, verts=7, uv=0.5):
    """Segmento cónico entre dos puntos: ramas, troncos, cuerdas, barrotes."""
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2,
                                    depth=d.length, location=(p1 + p2) / 2)
    o = bpy.context.active_object
    o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return finish(o, mat, uv_size=uv)


def lathe(name, profile, mat, seg=24, uv=0.9, loc=(0, 0, 0)):
    """Revolución alrededor de Z. profile = [(radio, z), ...] de abajo a arriba."""
    verts, faces = [], []
    for r, z in profile:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            verts.append((loc[0] + r * math.cos(a), loc[1] + r * math.sin(a), loc[2] + z))
    for j in range(len(profile) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            faces.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    return finish(o, mat, uv_size=uv)


def prism_x(name, points_yz, x0, x1, mat, uv=1.4):
    """Perfil (y,z) extruido entre x0 y x1: techo a dos aguas, hastiales."""
    n = len(points_yz)
    verts = [(x0, y, z) for y, z in points_yz] + [(x1, y, z) for y, z in points_yz]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    return finish(o, mat, uv_size=uv)


class Accum:
    """Acumula tarjetas de hoja / pétalos / paños en una sola malla."""

    def __init__(self, name, mat):
        self.name, self.mat = name, mat
        self.verts, self.faces, self.uvs = [], [], []

    def quad(self, a, b, c, d, uv=((0, 0), (1, 0), (1, 1), (0, 1))):
        i = len(self.verts)
        self.verts += [tuple(a), tuple(b), tuple(c), tuple(d)]
        self.uvs += list(uv)
        self.faces.append((i, i + 1, i + 2, i + 3))

    def leaf(self, base, direction, length, width, droop=0.35, rnd=None):
        """Hoja puntiaguda de 2 triángulos con pliegue central (4 vértices
        + centro elevado = 6 vértices, 4 triángulos, silueta de hoja)."""
        d = Vector(direction).normalized()
        side = d.cross(Vector((0, 0, 1)))
        if side.length < 0.05:
            side = d.cross(Vector((0, 1, 0)))
        side.normalize()
        up = side.cross(d).normalized()
        b = Vector(base)
        mid = b + d * (length * 0.45) + up * (width * 0.22)
        tip = b + d * length - Vector((0, 0, droop * length * 0.35))
        lft = b + d * (length * 0.42) + side * width
        rgt = b + d * (length * 0.42) - side * width
        i = len(self.verts)
        self.verts += [tuple(b), tuple(lft), tuple(mid), tuple(rgt), tuple(tip)]
        self.uvs += [(0.5, 0), (0, 0.45), (0.5, 0.45), (1, 0.45), (0.5, 1)]
        self.faces += [(i, i + 1, i + 2), (i, i + 2, i + 3),
                       (i + 1, i + 4, i + 2), (i + 2, i + 4, i + 3)]

    def flower(self, center, r, rnd):
        c = Vector(center)
        for k in range(5):
            a = 2 * math.pi * k / 5 + rnd.uniform(-0.2, 0.2)
            d = Vector((math.cos(a), math.sin(a), rnd.uniform(0.1, 0.6)))
            self.leaf(c, d, r, r * 0.55, droop=0.1)

    def build(self):
        if not self.faces:
            return None
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.verts, [], self.faces)
        me.update()
        uv = me.uv_layers.new(name="UVMap")
        for loop in me.loops:
            uv.data[loop.index].uv = self.uvs[loop.vertex_index]
        o = bpy.data.objects.new(self.name, me)
        COL.objects.link(o)
        adopt(o, self.mat)
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        try:
            bpy.ops.object.shade_auto_smooth(angle=1.1)
        except Exception:
            pass
        return o


def grow_branches(rnd, start, direction, length, radius, depth, mat, anchors,
                  spread=0.55, up_bias=0.25, name="rama"):
    """Ramificación recursiva; guarda puntas en anchors para poner hojas."""
    p1 = Vector(start)
    d = Vector(direction).normalized()
    p2 = p1 + d * length
    branch(f"{name}_{depth}_{len(anchors)}", p1, p2, radius, radius * 0.68,
           mat, verts=7 if depth > 1 else 6, uv=0.45)
    if depth == 0:
        anchors.append((p2, d))
        return
    anchors.append((p2, d))
    n = 2
    for _ in range(n):
        nd = d + Vector((rnd.uniform(-spread, spread), rnd.uniform(-spread, spread),
                         rnd.uniform(-0.1, up_bias)))
        grow_branches(rnd, p2, nd, length * rnd.uniform(0.62, 0.8),
                      radius * 0.62, depth - 1, mat, anchors,
                      spread, up_bias, name)


def leaf_cloud(rnd, anchors, per_anchor, leaf_len, leaf_w, mats, jitter=0.16):
    accs = [Accum(f"hojas_{i}", m) for i, m in enumerate(mats)]
    for pos, d in anchors:
        for _ in range(per_anchor):
            base = Vector(pos) + Vector((rnd.uniform(-jitter, jitter),
                                         rnd.uniform(-jitter, jitter),
                                         rnd.uniform(-jitter * 0.7, jitter * 0.7)))
            direction = Vector(d) + Vector((rnd.uniform(-0.9, 0.9),
                                            rnd.uniform(-0.9, 0.9),
                                            rnd.uniform(-0.45, 0.55)))
            accs[rnd.randrange(len(accs))].leaf(
                base, direction, leaf_len * rnd.uniform(0.75, 1.3),
                leaf_w * rnd.uniform(0.8, 1.25), droop=rnd.uniform(0.1, 0.6))
    for a in accs:
        a.build()
    return accs


# ---------------------------------------------------------------- casa rústica
# ---------------------------------------------------------------- etapa 70
# Props de fachada/patio para casas de todo el mapa. Frente = -Y en
# Blender (= +Z en Babylon). Origen en el suelo salvo ventana/puerta/
# enredadera, cuyo origen es el centro de la pieza (se pegan a la pared).

def porche_teja():
    new_collection("porche-teja")
    # Piso de piedra/concreto, 4 postes de madera, viga y techo de teja
    # inclinado hacia el frente, con canaleta de zinc.
    box("piso_porche", (0, 0, 0.09), (4.4, 1.9, 0.18), M["piedra"], bevel=0.02)
    box("escalon", (0, -1.12, 0.05), (1.6, 0.42, 0.1), M["concreto"], bevel=0.015)
    for sx in (-2.0, 2.0):
        cyl("poste", (sx, -0.78, 1.35), 0.075, 2.35, M["madera_oscura"], verts=10)
        box("zapata", (sx, -0.78, 0.24), (0.26, 0.26, 0.14), M["piedra"])
        branch("tornapunta", (sx, -0.78, 1.95), (sx * 0.82, -0.78, 2.42),
               0.035, 0.03, M["madera_oscura"], verts=6)
    box("viga", (0, -0.78, 2.5), (4.5, 0.14, 0.16), M["madera_oscura"])
    for i in range(7):  # cabios
        x = -2.1 + i * 0.7
        box("cabio", (x, 0.05, 2.64), (0.09, 2.15, 0.09), M["madera"],
            rot=(math.radians(13), 0, 0))
    box("techo_teja", (0, 0.02, 2.78), (4.7, 2.3, 0.09), M["teja"],
        rot=(math.radians(13), 0, 0), uv=0.55)
    cyl("canaleta", (0, -1.06, 2.52), 0.055, 4.6, M["zinc"], axis="X", verts=10)
    cyl("bajante", (2.18, -1.06, 1.3), 0.04, 2.4, M["zinc"], verts=8)


def ventana_rejas():
    new_collection("ventana-rejas")
    # Marco de madera, vidrio oscuro, rejas de hierro, contraventanas de
    # tablón abiertas y jardinera con flores bajo el alféizar.
    box("hueco", (0, 0.03, 0), (1.24, 0.06, 1.34), M["hueco"])
    box("vidrio", (0, -0.015, 0), (1.1, 0.03, 1.2), M["vidrio"])
    for sx in (-0.62, 0.62):
        box("jamba", (sx, -0.03, 0), (0.1, 0.1, 1.44), M["madera_oscura"])
    box("dintel", (0, -0.03, 0.72), (1.34, 0.1, 0.1), M["madera_oscura"])
    box("alféizar", (0, -0.09, -0.72), (1.44, 0.22, 0.09), M["piedra"], bevel=0.015)
    box("travesaño", (0, -0.04, 0), (1.16, 0.05, 0.07), M["madera_oscura"])
    for i in range(7):  # barrotes
        x = -0.48 + i * 0.16
        cyl("barrote", (x, -0.1, 0), 0.016, 1.3, M["hierro"], verts=6)
    for z in (-0.42, 0.42):
        cyl("barra_reja", (0, -0.1, z), 0.016, 1.16, M["hierro"], axis="X", verts=6)
    for sx in (-1, 1):  # contraventanas abiertas contra la pared
        box("contraventana", (sx * 0.98, 0.02, 0), (0.58, 0.05, 1.32),
            M["tablones"], uv=0.5)
        box("bisagra", (sx * 0.7, -0.02, 0.45), (0.06, 0.04, 0.12), M["hierro"])
    # Jardinera con flores
    box("jardinera", (0, -0.22, -0.88), (1.2, 0.26, 0.24), M["barro"], bevel=0.02)
    rnd = random.Random(7001)
    acc = Accum("flores_ventana", M["hoja_clara"])
    accf = Accum("flores_rojas70", M["flor_roja"])
    acca = Accum("flores_amarillas70", M["flor_amarilla"])
    for i in range(26):
        x = rnd.uniform(-0.52, 0.52)
        base = Vector((x, -0.22 + rnd.uniform(-0.07, 0.07), -0.76))
        acc.leaf(base, Vector((rnd.uniform(-0.5, 0.5), -0.5, 0.8)),
                 rnd.uniform(0.16, 0.26), 0.05)
        if i % 3 == 0:
            (accf if i % 2 else acca).flower(base + Vector((0, -0.05, 0.14)),
                                              0.055, rnd)
    acc.build(); accf.build(); acca.build()


def puerta_tablon():
    new_collection("puerta-tablon")
    # Puerta de tablones con marco, bisagras, manija, aldaba, escalón y
    # farolito de pared. Origen en el centro de la puerta.
    box("marco_izq", (-0.56, 0, 0), (0.12, 0.14, 2.24), M["madera_oscura"])
    box("marco_der", (0.56, 0, 0), (0.12, 0.14, 2.24), M["madera_oscura"])
    box("marco_sup", (0, 0, 1.12), (1.24, 0.14, 0.12), M["madera_oscura"])
    for i in range(4):
        x = -0.375 + i * 0.25
        box("tablon", (x, -0.02, 0), (0.235, 0.055, 2.12), M["tablones"], uv=0.45)
    for z in (-0.82, 0.82):
        box("travesaño_puerta", (0, -0.07, z), (0.98, 0.04, 0.18),
            M["madera_oscura"])
    box("diagonal", (0, -0.07, 0), (0.16, 0.04, 1.9), M["madera_oscura"],
        rot=(0, math.radians(24), 0))
    for z in (-0.82, 0.82):
        box("bisagra", (-0.5, -0.09, z), (0.3, 0.03, 0.09), M["hierro"])
    cyl("manija", (0.4, -0.13, 0), 0.028, 0.16, M["hierro"], axis="Y", verts=8)
    lathe("perilla", [(0.001, -0.05), (0.05, -0.02), (0.055, 0.03),
                      (0.001, 0.06)], M["hierro"], seg=12, loc=(0.4, -0.2, 0))
    box("escalon_puerta", (0, -0.32, -1.16), (1.5, 0.55, 0.14), M["piedra"],
        bevel=0.02)
    # Farolito
    branch("brazo_farol", (0.78, 0, 0.95), (0.78, -0.3, 0.95), 0.02, 0.02,
           M["hierro"], verts=6)
    box("farol", (0.78, -0.34, 0.78), (0.17, 0.17, 0.26), M["hierro"])
    box("farol_vidrio", (0.78, -0.34, 0.78), (0.13, 0.13, 0.2),
        material("farol_calido70", (0.95, 0.72, 0.35), 0, 0.4))
    prism_x("techo_farol", [(-0.46, 0.92), (-0.22, 0.92), (-0.34, 1.04)],
            0.66, 0.9, M["zinc"])


def cerca_patio():
    new_collection("cerca-patio")
    # Segmento de 4 m de cerca de estacas de madera con portón bajo en el
    # centro; corre a lo largo de X, frente -Y.
    for x in (-2.0, -0.62, 0.62, 2.0):
        cyl("poste_cerca", (x, 0, 0.55), 0.055, 1.1, M["madera_oscura"], verts=8)
    for z in (0.32, 0.78):
        box("larguero_izq", (-1.31, 0.05, z), (1.42, 0.05, 0.1), M["madera"])
        box("larguero_der", (1.31, 0.05, z), (1.42, 0.05, 0.1), M["madera"])
    for i in range(13):
        x = -1.92 + i * 0.32
        if abs(x) < 0.58:
            continue  # hueco del portón
        h = 0.92 + (0.05 if i % 2 else 0)
        box("estaca", (x, -0.02, h / 2), (0.13, 0.04, h), M["tablones"], uv=0.4)
        prism_x("punta", [(-0.045, h), (0.005, h), (-0.02, h + 0.09)],
                x - 0.065, x + 0.065, M["tablones"])
    # Portón entreabierto
    for i in range(3):
        box("estaca_porton", (-0.42 + i * 0.3, -0.16 - i * 0.05, 0.46),
            (0.13, 0.04, 0.92), M["madera_gris"], rot=(0, 0, math.radians(-14)),
            uv=0.4)
    box("larguero_porton", (-0.12, -0.22, 0.72), (0.95, 0.04, 0.09),
        M["madera_oscura"], rot=(0, 0, math.radians(-14)))


def arbusto_flores70():
    new_collection("arbusto-flores70")
    rnd = random.Random(7010)
    anchors = []
    for k in range(7):
        a = k * 2.399
        grow_branches(rnd, (0, 0, 0.05),
                      (math.cos(a) * 0.55, math.sin(a) * 0.55, 1.0),
                      0.55, 0.035, 2, M["corteza"], anchors, name="arbusto70")
    leaf_cloud(rnd, anchors, 26, 0.3, 0.09,
               [M["hoja"], M["hoja_clara"]], jitter=0.22)
    accf = Accum("flores_arbusto70", M["flor_morada"])
    accr = Accum("flores_arbusto70r", M["flor_roja"])
    for pos, _d in anchors[::2]:
        p = Vector(pos) + Vector((rnd.uniform(-0.25, 0.25),
                                  rnd.uniform(-0.25, 0.25), rnd.uniform(0, 0.2)))
        (accf if rnd.random() < 0.5 else accr).flower(p, 0.09, rnd)
    accf.build(); accr.build()
    lathe("monticulo", [(0.55, 0), (0.42, 0.09), (0.2, 0.16), (0.001, 0.2)],
          M["tierra"], seg=14)


def arbol_patio70():
    new_collection("arbol-patio70")
    # Árbol de patio tipo mango: tronco grueso ramificado, copa ancha de
    # hojas individuales y frutitos colgando. Nada de esferas.
    rnd = random.Random(7020)
    anchors = []
    grow_branches(rnd, (0, 0, 0), (0.06, 0.03, 1), 1.7, 0.19, 3,
                  M["corteza"], anchors, spread=0.62, up_bias=0.12,
                  name="mango70")
    leaf_cloud(rnd, anchors, 34, 0.42, 0.11,
               [M["hoja"], M["hoja_clara"], M["hoja_guineo"]], jitter=0.34)
    for pos, _d in anchors[::4]:
        p = Vector(pos) + Vector((rnd.uniform(-0.3, 0.3),
                                  rnd.uniform(-0.3, 0.3), -0.25))
        lathe("fruto", [(0.001, -0.11), (0.055, -0.05), (0.06, 0.03),
                        (0.001, 0.08)], M["guineo_maduro"], seg=10,
              loc=tuple(p))
        branch("tallo_fruto", tuple(p + Vector((0, 0, 0.22))),
               tuple(p + Vector((0, 0, 0.06))), 0.012, 0.01,
               M["tallo_verde"], verts=5)
    lathe("raiz", [(0.62, 0), (0.4, 0.14), (0.22, 0.3), (0.001, 0.38)],
          M["corteza"], seg=14)


def enredadera70():
    new_collection("enredadera70")
    # Panel de enredadera para pared lateral: tallos trepadores + hojas y
    # flores. Origen en el centro; plano XY, frente -Y.
    rnd = random.Random(7030)
    acc = Accum("hojas_enredadera70", M["hoja"])
    acc2 = Accum("hojas_enredadera70b", M["hoja_clara"])
    accf = Accum("flores_enredadera70", M["flor_roja"])
    for k in range(9):
        x0 = -1.0 + k * 0.25
        pts = [(x0, 0, -1.15)]
        x = x0
        for j in range(5):
            x += rnd.uniform(-0.16, 0.16)
            pts.append((x, rnd.uniform(-0.05, 0.02), -1.15 + (j + 1) * 0.46))
        for a, b in zip(pts, pts[1:]):
            branch("tallo_enredadera", a, b, 0.018, 0.013,
                   M["tallo_verde"], verts=5)
        for p in pts[1:]:
            for _ in range(7):
                base = Vector(p) + Vector((rnd.uniform(-0.2, 0.2),
                                           -0.06, rnd.uniform(-0.18, 0.18)))
                (acc if rnd.random() < 0.6 else acc2).leaf(
                    base, Vector((rnd.uniform(-0.7, 0.7), -0.8,
                                  rnd.uniform(-0.2, 0.6))),
                    rnd.uniform(0.18, 0.3), 0.075)
            if rnd.random() < 0.4:
                accf.flower(Vector(p) + Vector((0, -0.14, 0.05)), 0.07, rnd)
    acc.build(); acc2.build(); accf.build()


def hamaca_patio():
    new_collection("hamaca-patio")
    # Hamaca entre dos postes de madera con paño curvo de colores.
    for sx in (-1.55, 1.55):
        cyl("poste_hamaca", (sx, 0, 0.75), 0.06, 1.5, M["madera_oscura"],
            verts=9)
        branch("cuerda", (sx, 0, 1.42), (sx * 0.72, 0, 1.18), 0.016, 0.014,
               M["cuerda"], verts=5)
    acc = Accum("paño_hamaca70", material("hamaca_rayas70", (0.1, 0.35, 0.5),
                                          0, 0.95, "tela", double=True))
    acc2 = Accum("paño_hamaca70b", material("hamaca_roja70", (0.6, 0.12, 0.1),
                                            0, 0.95, "tela", double=True))
    n = 14
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        def punto(t, lado):
            x = -1.12 + t * 2.24
            z = 1.18 - math.sin(t * math.pi) * 0.42
            ancho = 0.42 * math.sin(min(1, t * 3) * math.pi / 2) * \
                math.sin(min(1, (1 - t) * 3) * math.pi / 2)
            return Vector((x, lado * ancho, z - abs(lado) * 0.06))
        a, b = punto(t0, -1), punto(t1, -1)
        c, d = punto(t1, 1), punto(t0, 1)
        (acc if i % 2 == 0 else acc2).quad(a, b, c, d)
    acc.build(); acc2.build()


BUILDERS = [
    ("porche-teja", porche_teja),
    ("ventana-rejas", ventana_rejas),
    ("puerta-tablon", puerta_tablon),
    ("cerca-patio", cerca_patio),
    ("arbusto-flores70", arbusto_flores70),
    ("arbol-patio70", arbol_patio70),
    ("enredadera70", enredadera70),
    ("hamaca-patio", hamaca_patio),
]


# ---------------------------------------------------------------- previews + export
def stats(coll):
    verts = tris = 0
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    for o in coll.objects:
        if o.type != "MESH":
            continue
        verts += len(o.data.vertices)
        tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
    return verts, tris, hi - lo, lo, hi


def render_previews(collections):
    if os.environ.get("CASAS70_PREVIEW") == "none":
        return
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"  # sin GPU/EGL en el VM, igual que armas68
    scene.cycles.samples = 14
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 960
    scene.render.resolution_y = 720
    if scene.world is None:
        scene.world = bpy.data.worlds.new("mundo")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.55, 0.68, 0.82, 1.0)  # cielo diurno
    bg.inputs["Strength"].default_value = 1.05
    sun_data = bpy.data.lights.new("sol_preview", "SUN")
    sun_data.energy = 4.2
    sun = bpy.data.objects.new("sol_preview", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(48), math.radians(12), math.radians(-38))
    # suelo de tierra solo para el preview (no entra en ningún GLB)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.01))
    suelo = bpy.context.active_object
    suelo.name = "suelo_preview"
    suelo.data.materials.append(material("tierra_preview", (0.46, 0.38, 0.25), 0, 1.0))
    cam_data = bpy.data.cameras.new("cam_preview")
    cam_data.type = "ORTHO"
    cam = bpy.data.objects.new("cam_preview", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    for name, coll in collections:
        for _, other in collections:
            other.hide_render = other is not coll
        _, _, dims, lo, hi = stats(coll)
        centro = (lo + hi) / 2
        centro.z = hi.z * 0.42
        dist = max(dims.x, dims.y, dims.z) * 2.2 + 2
        cam.location = centro + Vector((dist * 0.62, -dist * 0.78, dist * 0.42))
        suelo.scale = (max(dims.x, dims.y) * 0.045,) * 2 + (1,)
        cam_data.ortho_scale = max(dims.x * 0.98, dims.z * 1.38) * 1.27
        direccion = centro - cam.location
        cam.rotation_euler = direccion.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(OUT, f"preview_{name}.png")
        bpy.ops.render.render(write_still=True)
    for _, coll in collections:
        coll.hide_render = False
    bpy.data.objects.remove(cam)
    bpy.data.objects.remove(sun)
    bpy.data.objects.remove(suelo)


def optimize_and_pack(name, raw_glb):
    """gltf-transform (mismo comando que armas68) + base64 a game/casas70."""
    opt_glb = os.path.join(OUT, "modelos", name + "-opt.glb")
    os.makedirs(os.path.dirname(opt_glb), exist_ok=True)
    if not os.path.exists(GLTF_TRANSFORM):
        print(f"CASAS70 AVISO: no existe {GLTF_TRANSFORM}; se salta -opt de {name}")
        return None, None
    subprocess.run([GLTF_TRANSFORM, "optimize", raw_glb, opt_glb,
                    "--compress", "quantize", "--texture-compress", "webp",
                    "--simplify", "false"], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)
    os.makedirs(GAME, exist_ok=True)
    b64_path = os.path.join(GAME, name + "-opt.glb.b64")
    with open(opt_glb, "rb") as f:
        data = f.read()
    with open(b64_path, "wb") as f:
        f.write(base64.b64encode(data))
    return opt_glb, b64_path


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.join(OUT, "modelos"), exist_ok=True)
    collections = []
    for name, fn in BUILDERS:
        if ONLY and name not in ONLY:
            continue
        fn()
        collections.append((name, COL))
    render_previews(collections)
    for name, coll in collections:
        verts, tris, dims, lo, hi = stats(coll)
        bpy.ops.object.select_all(action="DESELECT")
        for o in coll.objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = coll.objects[0]
        raw = os.path.join(OUT, "modelos", name + ".glb")
        bpy.ops.export_scene.gltf(filepath=raw, export_format="GLB",
                                  use_selection=True, export_apply=True,
                                  export_image_format="WEBP",
                                  export_image_quality=82,
                                  export_yup=True, export_cameras=False,
                                  export_lights=False)
        opt, b64 = optimize_and_pack(name, raw)
        print(f"CASAS70 {name}: objetos={len(coll.objects)} vertices={verts} "
              f"triangulos={tris} dims_m x={dims.x:.2f} y={dims.y:.2f} "
              f"z_alto={dims.z:.2f} glb={os.path.getsize(raw)} "
              f"opt={os.path.getsize(opt) if opt else -1} "
              f"b64={os.path.getsize(b64) if b64 else -1} -> {b64}")


if __name__ == "__main__":
    main()
