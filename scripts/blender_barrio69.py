#!/usr/bin/env python3
"""
ALTEPETL-505 etapa 69 — props de barrio / patio nicaragüense, por script.

Uso (desde la raíz del repo):
  ~/workspace/tools/blender/blender -b --factory-startup \
      --python scripts/blender_barrio69.py

Variables de entorno opcionales:
  BARRIO69_OUT      carpeta de los .glb crudos y previews
                    (def.: ~/workspace/your_files/altepetl-505-barrio69)
  BARRIO69_GAME     carpeta destino de los -opt.glb.b64
                    (def.: <repo>/game/barrio69)
  BARRIO69_PREVIEW  "none" para saltar los renders PNG
  BARRIO69_ONLY     lista separada por comas de modelos a construir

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
    "BARRIO69_OUT",
    os.path.expanduser("~/workspace/your_files/altepetl-505-barrio69"))
GAME = os.environ.get("BARRIO69_GAME", os.path.join(REPO, "game", "barrio69"))
GLTF_TRANSFORM = os.path.expanduser(
    "~/workspace/tools/nagua-tools/node_modules/.bin/gltf-transform")
ONLY = [s.strip() for s in os.environ.get("BARRIO69_ONLY", "").split(",") if s.strip()]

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
def casa_rustica():
    new_collection("casa-rustica")
    rnd = random.Random(6901)
    W, D, H = 6.0, 4.4, 2.55          # ancho X, fondo Y, alto de pared
    yf, yb = -D / 2, D / 2            # frente -Y
    # cimiento de piedra + piso
    box("cimiento", (0, 0, 0.14), (W + 0.25, D + 0.25, 0.28), M["piedra"], uv=1.6)
    box("piso", (0, -0.55, 0.30), (W + 0.1, D + 1.35, 0.06), M["concreto"], uv=1.6)
    # paredes: frente y laterales de adobe, trasera de tablones
    box("pared_frente", (0, yf, 0.28 + H / 2), (W, 0.22, H), M["adobe"], uv=1.25)
    box("pared_trasera", (0, yb, 0.28 + H / 2), (W, 0.18, H), M["tablones"], uv=2.2)
    for s in (-1, 1):
        box(f"pared_lateral_{s}", (s * (W / 2 - 0.1), 0, 0.28 + H / 2),
            (0.2, D, H), M["adobe_claro"] if s > 0 else M["adobe"], uv=1.25)
    # zócalo pintado y franja superior en el frente
    box("zocalo_frente", (0, yf - 0.125, 0.55), (W + 0.02, 0.03, 0.55),
        material("zocalo_azul", (0.06, 0.22, 0.45), 0, 0.85, "adobe"), uv=2.2)
    # hastiales (triángulos bajo el techo) de tablones
    for s in (-1, 1):
        prism_x(f"hastial_{s}", [(yf, 0.28 + H), (yb, 0.28 + H), (0, 0.28 + H + 1.25)],
                s * (W / 2 - 0.2), s * (W / 2 - 0.02), M["tablones"], uv=1.8)
    # techo principal de zinc a dos aguas con aleros
    ridge_z = 0.28 + H + 1.32
    for s, yy in ((-1, yf - 0.55), (1, yb + 0.45)):
        largo = math.hypot(abs(yy), ridge_z - (0.28 + H - 0.05))
        ang = math.atan2(ridge_z - (0.28 + H - 0.05), abs(yy))
        box(f"techo_zinc_{s}", (0, yy / 2, (ridge_z + 0.28 + H - 0.05) / 2 + 0.03),
            (W + 0.9, largo + 0.15, 0.045), M["zinc"],
            rot=(ang if s < 0 else -ang, 0, 0), uv=1.1)
    # caballete de tejas de barro sobre la cumbrera
    for i in range(15):
        cyl(f"caballete_{i}", (-W / 2 - 0.3 + i * 0.47, 0, ridge_z + 0.05),
            0.11, 0.42, M["teja"], axis="X", verts=10, uv=0.5)
    # vigas vistas bajo el alero frontal
    for i in range(9):
        box(f"viga_{i}", (-W / 2 + 0.3 + i * 0.68, yf - 0.42, 0.28 + H - 0.02),
            (0.09, 0.85, 0.11), M["madera_oscura"], rot=(0.42, 0, 0), uv=0.5)
    # ---- porche frontal: techo de teja a un agua, postes, baranda baja
    py = yf - 1.25
    box("techo_porche", (0, (yf + py) / 2 - 0.12, 2.62), (W + 0.5, 1.75, 0.05),
        M["teja"], rot=(-0.30, 0, 0), uv=1.0)
    for i, xx in enumerate((-W / 2 + 0.25, -1.0, 1.0, W / 2 - 0.25)):
        cyl(f"poste_porche_{i}", (xx, py + 0.12, 1.25), 0.065, 2.5,
            M["madera"], verts=10, uv=0.5)
        box(f"base_poste_{i}", (xx, py + 0.12, 0.36), (0.24, 0.24, 0.16),
            M["piedra"], uv=0.6)
    for s in (-1, 1):  # barandas laterales del porche
        box(f"baranda_porche_{s}", (s * (W / 2 - 0.25), (yf + py) / 2, 0.95),
            (0.05, 1.15, 0.06), M["madera"], uv=0.5)
        for j in range(4):
            box(f"balaustre_{s}_{j}", (s * (W / 2 - 0.25), yf - 0.25 - j * 0.3, 0.62),
                (0.04, 0.04, 0.62), M["madera"], uv=0.4)
    # gradas de entrada
    box("grada_1", (0, py - 0.28, 0.10), (1.5, 0.42, 0.20), M["concreto"], uv=0.8)
    box("grada_2", (0, py - 0.05, 0.22), (1.5, 0.30, 0.24), M["concreto"], uv=0.8)
    # ---- puerta de tablones con marco, bisagras y aldaba
    dx = -0.85
    box("marco_puerta", (dx, yf - 0.10, 1.32), (1.06, 0.10, 2.12), M["madera_oscura"], uv=0.6)
    box("puerta", (dx, yf - 0.14, 1.30), (0.92, 0.06, 1.98), M["tablones"], uv=1.0)
    for i, zz in enumerate((0.55, 1.30, 2.05)):
        box(f"travesano_puerta_{i}", (dx, yf - 0.185, zz), (0.92, 0.03, 0.14),
            M["madera_oscura"], uv=0.5)
    box("diagonal_puerta", (dx, yf - 0.19, 1.30), (0.13, 0.03, 1.85),
        M["madera_oscura"], rot=(0, 0.46, 0), uv=0.5)
    cyl("aldaba", (dx + 0.34, yf - 0.24, 1.25), 0.055, 0.025, M["hierro"],
        axis="Y", verts=14, uv=0.3)
    # ---- ventanas frontales con marco, vidrio, barrotes y contraventanas
    def ventana(cx, cy, cz, rot_y=0.0, nombre="ventana"):
        g = []
        g.append(box(f"{nombre}_marco", (cx, cy, cz), (0.98, 0.09, 1.18),
                     M["madera_oscura"], rot=(0, 0, rot_y), uv=0.6))
        g.append(box(f"{nombre}_vidrio", (cx, cy, cz), (0.84, 0.11, 1.04),
                     M["vidrio"], rot=(0, 0, rot_y), uv=0.6))
        # cruceta + barrotes (en el plano de la pared)
        dxu, dyu = math.cos(rot_y), -math.sin(rot_y)
        for i, off in enumerate((-0.28, 0.0, 0.28)):
            box(f"{nombre}_barrote_{i}",
                (cx + dxu * off, cy + dyu * off, cz), (0.035, 0.13, 1.04),
                M["hierro"], rot=(0, 0, rot_y), uv=0.3)
        box(f"{nombre}_cruceta", (cx, cy, cz), (0.84, 0.13, 0.045),
            M["madera_oscura"], rot=(0, 0, rot_y), uv=0.4)
        box(f"{nombre}_alfiz", (cx, cy, cz - 0.65), (1.12, 0.16, 0.08),
            M["concreto"], rot=(0, 0, rot_y), uv=0.6)
    ventana(1.35, yf - 0.10, 1.72, nombre="ventana_frente_1")
    ventana(-2.25, yf - 0.10, 1.72, nombre="ventana_frente_2")
    ventana(W / 2 - 0.02, 0.6, 1.72, rot_y=math.pi / 2, nombre="ventana_lateral")
    # contraventanas abiertas en una ventana frontal
    for s in (-1, 1):
        box(f"contraventana_{s}", (1.35 + s * 0.72, yf - 0.22, 1.72),
            (0.44, 0.04, 1.12), M["tablones"], rot=(0, 0, s * -0.5), uv=0.8)
    # respiradero / ventanita alta trasera y canaleta frontal
    box("ventanita_trasera", (1.6, yb + 0.08, 2.25), (0.6, 0.06, 0.5),
        M["hueco"], uv=0.5)
    cyl("canaleta", (0, yf - 0.62, 2.72), 0.055, W + 0.7, M["zinc"],
        axis="X", verts=10, uv=0.7)
    cyl("bajante", (W / 2 + 0.32, yf - 0.62, 1.35), 0.04, 2.7, M["zinc"],
        verts=10, uv=0.7)
    # leña apilada junto a la pared lateral
    for fila in range(3):
        for i in range(5 - fila):
            cyl(f"lena_{fila}_{i}", (-W / 2 - 0.35, 0.9 + i * 0.17 + fila * 0.08,
                                     0.16 + fila * 0.15), 0.075, 0.85,
                M["corteza"], axis="X", verts=9, uv=0.5)


# ---------------------------------------------------------------- pozo
def pozo():
    new_collection("pozo")
    # brocal de piedra: anillo exterior, borde, interior oscuro y agua
    lathe("brocal", [(0.62, 0.0), (0.66, 0.12), (0.63, 0.55), (0.68, 0.78),
                     (0.70, 0.88), (0.52, 0.92), (0.48, 0.80)], M["piedra"],
          seg=26, uv=1.3)
    lathe("interior_pozo", [(0.47, 0.86), (0.47, 0.34)], M["hueco"], seg=26, uv=0.8)
    cyl("agua", (0, 0, 0.36), 0.46, 0.03, M["agua"], verts=26, uv=0.8)
    # base / acera de piedra
    cyl("base_pozo", (0, 0, 0.035), 0.95, 0.07, M["piedra"], verts=26, uv=1.4)
    # postes, travesaño con tambor, manivela
    for s in (-1, 1):
        box(f"poste_pozo_{s}", (s * 0.78, 0, 1.05), (0.11, 0.11, 2.1),
            M["madera"], uv=0.5)
        branch(f"riostra_pozo_{s}", (s * 0.78, 0, 1.55), (s * 0.30, 0, 2.02),
               0.035, 0.035, M["madera_oscura"], verts=8)
    cyl("tambor", (0, 0, 1.78), 0.085, 1.5, M["madera_oscura"], axis="X",
        verts=14, uv=0.5)
    for i in range(6):  # cuerda enrollada en el tambor
        cyl(f"vuelta_cuerda_{i}", (-0.16 + i * 0.055, 0, 1.78), 0.098, 0.045,
            M["cuerda"], axis="X", verts=14, uv=0.3)
    branch("manivela_1", (0.82, 0, 1.78), (0.98, 0, 1.78), 0.025, 0.025,
           M["hierro"], verts=8)
    branch("manivela_2", (0.98, 0, 1.78), (0.98, 0, 1.52), 0.025, 0.025,
           M["hierro"], verts=8)
    cyl("mango_manivela", (0.98, 0, 1.46), 0.032, 0.16, M["madera"], verts=10, uv=0.4)
    # cuerda colgando y balde de zinc
    branch("cuerda", (0.02, 0, 1.78), (0.02, 0, 1.06), 0.016, 0.016,
           M["cuerda"], verts=7)
    lathe("balde", [(0.001, 0.0), (0.13, 0.0), (0.16, 0.26), (0.175, 0.30),
                    (0.16, 0.30), (0.145, 0.05)], M["zinc"], seg=20, uv=0.6,
          loc=(0.02, 0, 0.72))
    cyl("agua_balde", (0.02, 0, 0.985), 0.15, 0.02, M["agua"], verts=20, uv=0.5)
    for s in (-1, 1):
        branch(f"asa_balde_{s}", (0.02 + s * 0.165, 0, 1.0), (0.02, 0, 1.14),
               0.011, 0.011, M["hierro"], verts=6)
    # tejadito de zinc a dos aguas
    for s in (-1, 1):
        box(f"techo_pozo_{s}", (0, s * 0.34, 2.28), (1.85, 0.85, 0.04),
            M["zinc"], rot=(s * 0.52, 0, 0), uv=0.8)
    cyl("caballete_pozo", (0, 0, 2.50), 0.07, 1.85, M["teja"], axis="X",
        verts=10, uv=0.5)


# ---------------------------------------------------------------- tendedero
def _prenda(acc, cx, cy, cz, ancho, alto, tipo, rnd):
    """Prenda colgada: paño ondulado (rejilla 6x5) con silueta según tipo."""
    cols, rows = 6, 5
    pts = []
    for j in range(rows + 1):
        fila = []
        for i in range(cols + 1):
            u = i / cols
            x = cx + (u - 0.5) * ancho
            z = cz - alto * j / rows
            if tipo == "camisa" and j == 0:      # mangas: hombros caídos
                z -= abs(u - 0.5) * 0.22
            if tipo == "pantalon" and j >= 3 and abs(u - 0.5) < 0.09:
                z += alto * 0.34                  # entrepierna
            if tipo == "vestido":
                x = cx + (u - 0.5) * ancho * (0.55 + 0.75 * j / rows)
            onda = math.sin(u * math.pi * 3 + rnd.uniform(0, 0.4)) * 0.045 * (j / rows)
            fila.append(Vector((x, cy + onda, z)))
        pts.append(fila)
    for j in range(rows):
        for i in range(cols):
            if tipo == "pantalon" and j >= 3 and i == cols // 2:
                continue
            acc.quad(pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i],
                     uv=((i / cols, 1 - j / rows), ((i + 1) / cols, 1 - j / rows),
                         ((i + 1) / cols, 1 - (j + 1) / rows), (i / cols, 1 - (j + 1) / rows)))


def tendedero():
    new_collection("tendedero")
    rnd = random.Random(6903)
    L = 3.6
    for s in (-1, 1):  # postes en T
        cyl(f"poste_tendedero_{s}", (s * L / 2, 0, 0.95), 0.045, 1.9,
            M["madera"], verts=10, uv=0.5)
        box(f"travesano_t_{s}", (s * L / 2, 0, 1.86), (0.06, 0.85, 0.06),
            M["madera"], uv=0.5)
        branch(f"riostra_t_{s}", (s * L / 2, 0, 1.15), (s * (L / 2 - 0.45), 0, 0.02),
               0.028, 0.028, M["madera_oscura"], verts=7)
        cyl(f"base_t_{s}", (s * L / 2, 0, 0.05), 0.16, 0.1, M["concreto"],
            verts=12, uv=0.6)
    lineas = (-0.34, 0.0, 0.34)
    for i, yy in enumerate(lineas):
        branch(f"cuerda_tendedero_{i}", (-L / 2, yy, 1.86), (0, yy, 1.78),
               0.008, 0.008, M["cuerda"], verts=5)
        branch(f"cuerda_tendedero_b_{i}", (0, yy, 1.78), (L / 2, yy, 1.86),
               0.008, 0.008, M["cuerda"], verts=5)
    prendas = [
        ("ropa_blanca", -1.25, -0.34, 0.95, 0.85, "sabana"),
        ("ropa_azul", -0.15, -0.34, 0.62, 0.72, "camisa"),
        ("ropa_roja", 0.72, -0.34, 0.55, 0.95, "vestido"),
        ("ropa_rayas", 1.42, -0.34, 0.5, 0.62, "camisa"),
        ("ropa_verde", -1.35, 0.34, 0.55, 0.95, "pantalon"),
        ("ropa_amarilla", -0.45, 0.34, 0.6, 0.7, "camisa"),
        ("ropa_rosa", 0.45, 0.34, 0.8, 0.55, "toalla"),
        ("ropa_blanca", 1.35, 0.34, 0.52, 0.9, "pantalon"),
        ("ropa_azul", -0.85, 0.0, 0.45, 0.5, "camisa"),
        ("ropa_roja", 0.15, 0.0, 0.42, 0.45, "toalla"),
    ]
    accs = {}
    for mat, cx, cy, ancho, alto, tipo in prendas:
        acc = accs.setdefault(mat, Accum(f"ropa_{mat}", M[mat]))
        _prenda(acc, cx, cy, 1.82, ancho, alto, tipo, rnd)
        for s in (-1, 1):  # prensas de madera
            box(f"prensa_{mat}_{cx}_{s}", (cx + s * ancho * 0.38, cy, 1.86),
                (0.025, 0.03, 0.09), M["madera_gris"], uv=0.2)
    for acc in accs.values():
        acc.build()


# ---------------------------------------------------------------- cerca de madera
def cerca_madera():
    new_collection("cerca-madera")
    rnd = random.Random(6904)
    L = 4.0
    # postes gruesos en los extremos y al centro (segmento repetible)
    for i, xx in enumerate((-L / 2, 0.0, L / 2)):
        box(f"poste_cerca_{i}", (xx, 0, 0.62), (0.13, 0.13, 1.24),
            M["madera_oscura"], rot=(0, rnd.uniform(-0.015, 0.015), 0),
            bevel=0.015, uv=0.5)
        box(f"cap_poste_{i}", (xx, 0, 1.27), (0.17, 0.17, 0.06),
            M["madera"], uv=0.4)
    # dos largueros horizontales (lado trasero +Y)
    for i, zz in enumerate((0.42, 0.92)):
        box(f"larguero_{i}", (0, 0.075, zz), (L, 0.045, 0.13),
            M["madera"], uv=0.7)
    # estacas verticales irregulares, alguna torcida o más corta
    n = 17
    for i in range(n):
        xx = -L / 2 + 0.18 + i * (L - 0.36) / (n - 1)
        alto = rnd.uniform(1.02, 1.22)
        if i == 11:
            alto = 0.82  # estaca quebrada
        box(f"estaca_{i}", (xx, -0.02, alto / 2), (0.115, 0.035, alto),
            M["madera"] if i % 3 else M["madera_gris"],
            rot=(rnd.uniform(-0.02, 0.02), rnd.uniform(-0.035, 0.035), 0),
            bevel=0.008, uv=0.55)
        # punta triangular de la estaca
        prism_x(f"punta_estaca_{i}", [(-0.038, alto), (0.0, alto + 0.09),
                                      (0.0, alto)], xx - 0.055, xx + 0.055,
                M["madera_gris"], uv=0.4)
    # alambre de púas flojo arriba (solo el hilo, sin púas: barato y legible)
    for i in range(4):
        x0 = -L / 2 + i * L / 4
        branch(f"alambre_{i}", (x0, 0, 1.34), (x0 + L / 4, 0, 1.30),
               0.006, 0.006, M["hierro"], verts=5)


# ---------------------------------------------------------------- banca
def banca():
    new_collection("banca")
    L = 1.8
    # patas de concreto con apoyabrazos de madera
    for s in (-1, 1):
        box(f"pata_banca_{s}", (s * (L / 2 - 0.18), 0, 0.22), (0.14, 0.52, 0.44),
            M["concreto"], bevel=0.02, uv=0.7)
        box(f"apoyabrazos_{s}", (s * (L / 2 - 0.18), -0.02, 0.66), (0.09, 0.62, 0.05),
            M["madera"], bevel=0.015, uv=0.5)
        box(f"soporte_brazo_{s}", (s * (L / 2 - 0.18), -0.26, 0.55),
            (0.07, 0.07, 0.24), M["hierro"], uv=0.4)
        box(f"soporte_respaldo_{s}", (s * (L / 2 - 0.18), 0.26, 0.60),
            (0.07, 0.07, 0.52), M["hierro"], rot=(0.16, 0, 0), uv=0.4)
    # asiento de tablillas
    for i in range(4):
        box(f"tablilla_asiento_{i}", (0, -0.20 + i * 0.135, 0.46),
            (L, 0.115, 0.04), M["madera"], bevel=0.012, uv=0.6)
    # respaldo de tablillas inclinado
    for i in range(3):
        zz = 0.68 + i * 0.17
        box(f"tablilla_respaldo_{i}", (0, 0.245 + (zz - 0.46) * 0.16, zz),
            (L, 0.035, 0.13), M["madera"], rot=(0.16, 0, 0), bevel=0.012, uv=0.6)
    # tornillos visibles
    for s in (-1, 1):
        for i in range(4):
            cyl(f"tornillo_{s}_{i}", (s * (L / 2 - 0.18), -0.20 + i * 0.135, 0.485),
                0.014, 0.012, M["hierro"], verts=8, uv=0.2)


# ---------------------------------------------------------------- macetera grande
def macetera_grande():
    new_collection("macetera-grande")
    rnd = random.Random(6906)
    # maceta grande de barro torneada con borde y banda decorativa
    lathe("maceta", [(0.001, 0.02), (0.34, 0.02), (0.40, 0.10), (0.52, 0.55),
                     (0.56, 0.68), (0.62, 0.72), (0.62, 0.84), (0.54, 0.86),
                     (0.50, 0.74)], M["barro"], seg=28, uv=1.1)
    lathe("banda_maceta", [(0.545, 0.60), (0.565, 0.65), (0.545, 0.70)],
          M["barro_oscuro"], seg=28, uv=0.8)
    cyl("tierra_maceta", (0, 0, 0.76), 0.51, 0.06, M["tierra"], verts=28, uv=0.9)
    for i in range(10):  # piedritas sobre la tierra
        a = rnd.uniform(0, 6.28)
        r = rnd.uniform(0.15, 0.44)
        cyl(f"piedrita_{i}", (r * math.cos(a), r * math.sin(a), 0.80),
            rnd.uniform(0.025, 0.045), 0.035, M["piedra"], verts=7, uv=0.3)
    # planta frondosa: tallos desde el centro + hojas + flores
    anchors = []
    for i in range(7):
        a = 2 * math.pi * i / 7 + rnd.uniform(-0.3, 0.3)
        d = Vector((math.cos(a) * 0.75, math.sin(a) * 0.75, 1.0))
        grow_branches(rnd, (0, 0, 0.78), d, 0.34, 0.022, 2, M["tallo_verde"],
                      anchors, spread=0.6, up_bias=0.35, name="tallo_maceta")
    leaf_cloud(rnd, anchors, 11, 0.26, 0.085, [M["hoja"], M["hoja_clara"]], jitter=0.13)
    flores = Accum("flores_maceta", M["flor_roja"])
    flores2 = Accum("flores_maceta_2", M["flor_amarilla"])
    for pos, _d in anchors[::3]:
        (flores if rnd.random() < 0.6 else flores2).flower(
            Vector(pos) + Vector((0, 0, 0.06)), 0.075, rnd)
    flores.build()
    flores2.build()


# ---------------------------------------------------------------- arbusto
def arbusto():
    new_collection("arbusto")
    rnd = random.Random(6907)
    # base de tierra y piedras
    cyl("monticulo", (0, 0, 0.05), 0.55, 0.10, M["tierra"], verts=20, uv=1.0)
    for i in range(7):
        a = 2 * math.pi * i / 7 + rnd.uniform(-0.2, 0.2)
        cyl(f"piedra_arbusto_{i}", (0.58 * math.cos(a), 0.58 * math.sin(a), 0.045),
            rnd.uniform(0.08, 0.12), 0.09, M["piedra"], verts=8, uv=0.5)
    # tronco corto que se abre en ramas (nada de esfera)
    branch("tronco_arbusto", (0, 0, 0.02), (0.03, -0.02, 0.34), 0.075, 0.05,
           M["corteza"], verts=9, uv=0.45)
    anchors = []
    for i in range(6):
        a = 2 * math.pi * i / 6 + rnd.uniform(-0.35, 0.35)
        d = Vector((math.cos(a) * rnd.uniform(0.55, 0.95),
                    math.sin(a) * rnd.uniform(0.55, 0.95), rnd.uniform(0.55, 1.0)))
        grow_branches(rnd, (0.03, -0.02, 0.32), d, 0.42, 0.034, 3,
                      M["corteza"], anchors, spread=0.62, up_bias=0.30,
                      name="rama_arbusto")
    leaf_cloud(rnd, anchors, 9, 0.23, 0.085, [M["hoja"], M["hoja_clara"]],
               jitter=0.15)
    flores = Accum("flores_arbusto", M["flor_morada"])
    for pos, _d in anchors[::4]:
        flores.flower(Vector(pos) + Vector((0, 0, 0.05)), 0.065, rnd)
    flores.build()


# ---------------------------------------------------------------- árbol guanacaste joven
def arbol_guanacaste():
    new_collection("arbol-guanacaste")
    rnd = random.Random(6908)
    cyl("monticulo_arbol", (0, 0, 0.04), 0.85, 0.08, M["tierra"], verts=22, uv=1.2)
    # raíces tabulares (contrafuertes típicos del guanacaste/ceiba)
    for i in range(5):
        a = 2 * math.pi * i / 5 + 0.3
        dx, dy = math.cos(a), math.sin(a)
        prism_x(f"raiz_{i}", [(0, 0), (0.62, 0), (0.10, 0.85)], -0.05, 0.05,
                M["corteza_clara"], uv=0.6)
        o = bpy.context.view_layer.objects.active
        # el prism_x sale en el plano YZ; girarlo a su ángulo y desplazar
        o.rotation_euler = (0, 0, a - math.pi / 2)
    # tronco ahusado con leve curva (3 segmentos)
    pts = [(0, 0, 0), (0.05, 0.02, 1.1), (-0.03, -0.03, 2.2), (0.04, 0.02, 3.1)]
    radios = (0.34, 0.27, 0.21, 0.15)
    for i in range(3):
        branch(f"tronco_{i}", pts[i], pts[i + 1], radios[i], radios[i + 1],
               M["corteza_clara"], verts=12, uv=0.8)
    # copa ancha tipo sombrilla: ramas principales casi horizontales
    anchors = []
    for i in range(7):
        a = 2 * math.pi * i / 7 + rnd.uniform(-0.25, 0.25)
        d = Vector((math.cos(a), math.sin(a), rnd.uniform(0.28, 0.5)))
        grow_branches(rnd, pts[3], d, 1.15, 0.105, 3, M["corteza_clara"],
                      anchors, spread=0.5, up_bias=0.22, name="rama_copa")
    # rama central hacia arriba
    grow_branches(rnd, pts[3], (0.1, -0.05, 1.0), 0.9, 0.09, 2,
                  M["corteza_clara"], anchors, spread=0.55, up_bias=0.2,
                  name="rama_copa")
    leaf_cloud(rnd, anchors, 11, 0.36, 0.13, [M["hoja"], M["hoja_clara"]],
               jitter=0.34)
    # vainas oreja de guanacaste colgando del borde de la copa
    for i in range(14):
        pos, _d = anchors[rnd.randrange(len(anchors))]
        p = Vector(pos) + Vector((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3),
                                  rnd.uniform(-0.35, -0.1)))
        branch(f"tallo_vaina_{i}", p + Vector((0, 0, 0.16)), p, 0.008, 0.008,
               M["tallo_verde"], verts=5)
        cyl(f"vaina_{i}", p + Vector((0, 0, -0.07)), 0.075, 0.035, M["vaina"],
            axis="Y", verts=12, uv=0.3)


# ---------------------------------------------------------------- mata de guineo
def _hoja_guineo(acc, base, azimuth, largo, ancho, rnd):
    """Hoja grande de guineo: cinta curva que sube y cae, con pliegue en V."""
    segs = 7
    dir_h = Vector((math.cos(azimuth), math.sin(azimuth), 0))
    side = Vector((-math.sin(azimuth), math.cos(azimuth), 0))
    filas = []
    for j in range(segs + 1):
        t = j / segs
        centro = (Vector(base) + dir_h * (largo * 0.82 * t)
                  + Vector((0, 0, largo * (0.62 * t - 0.78 * t * t))))
        w = ancho * math.sin(math.pi * min(1.0, 0.12 + t * 0.95)) * (1 - 0.55 * t)
        rasgo = 0.03 * math.sin(t * 19 + azimuth * 3)  # bordes rasgados
        izq = centro + side * w + Vector((0, 0, -w * 0.38 + rasgo))
        der = centro - side * w + Vector((0, 0, -w * 0.38 - rasgo))
        filas.append((izq, centro + Vector((0, 0, 0.02)), der))
    for j in range(segs):
        for k in range(2):
            acc.quad(filas[j][k], filas[j][k + 1], filas[j + 1][k + 1],
                     filas[j + 1][k],
                     uv=((k * 0.5, j / segs), ((k + 1) * 0.5, j / segs),
                         ((k + 1) * 0.5, (j + 1) / segs), (k * 0.5, (j + 1) / segs)))


def mata_guineo():
    new_collection("mata-guineo")
    rnd = random.Random(6909)
    cyl("monticulo_guineo", (0, 0, 0.04), 0.6, 0.08, M["tierra"], verts=20, uv=1.0)
    # pseudotallo de vainas envolventes
    lathe("pseudotallo", [(0.20, 0.0), (0.23, 0.35), (0.19, 1.1), (0.155, 1.85),
                          (0.13, 2.25)], M["tallo_verde"], seg=16, uv=0.7)
    for i, zz in enumerate((0.5, 1.05, 1.6, 2.05)):  # anillos de vaina seca
        cyl(f"anillo_vaina_{i}", (0, 0, zz), 0.205 - i * 0.018, 0.09,
            M["cuerda"], verts=16, uv=0.5)
    # hojas grandes en corona + una hoja nueva enrollada (cigarro)
    acc = Accum("hojas_guineo", M["hoja_guineo"])
    for i in range(8):
        a = 2 * math.pi * i / 8 + rnd.uniform(-0.25, 0.25)
        base = Vector((0.10 * math.cos(a), 0.10 * math.sin(a),
                       2.18 + rnd.uniform(-0.12, 0.18)))
        _hoja_guineo(acc, base, a, rnd.uniform(1.7, 2.25), 0.34, rnd)
        branch(f"peciolo_{i}", (0, 0, 2.2), base + Vector((0.25 * math.cos(a),
               0.25 * math.sin(a), 0.10)), 0.035, 0.025, M["tallo_verde"], verts=7)
    acc.build()
    branch("hoja_cigarro", (0, 0, 2.25), (0.18, 0.10, 3.15), 0.055, 0.018,
           M["hoja_guineo"], verts=9, uv=0.4)
    # hijo / retoño al pie
    lathe("retono", [(0.09, 0.0), (0.10, 0.3), (0.07, 0.75)], M["tallo_verde"],
          seg=12, uv=0.5, loc=(0.42, 0.25, 0))
    acc2 = Accum("hojas_retono", M["hoja_guineo"])
    for i in range(4):
        _hoja_guineo(acc2, (0.42, 0.25, 0.78), i * 1.7 + 0.4, 0.85, 0.17, rnd)
    acc2.build()
    # racimo: tallo curvo, manos de guineos y bellota morada
    branch("tallo_racimo", (0, 0, 2.3), (-0.42, -0.30, 2.02), 0.04, 0.032,
           M["tallo_verde"], verts=8)
    centro = Vector((-0.48, -0.34, 1.92))
    for mano in range(4):
        zz = centro.z - mano * 0.17
        n = 7
        for i in range(n):
            a = 2 * math.pi * i / n + mano * 0.45
            p = Vector((centro.x + 0.13 * math.cos(a),
                        centro.y + 0.13 * math.sin(a), zz))
            punta = p + Vector((0.10 * math.cos(a), 0.10 * math.sin(a), 0.13))
            branch(f"guineo_{mano}_{i}", p + Vector((0, 0, -0.10)), punta,
                   0.032, 0.020,
                   M["guineo_maduro"] if mano < 2 else M["guineo"], verts=7, uv=0.3)
    branch("tallo_bellota", (centro.x, centro.y, centro.z - 0.62),
           (centro.x, centro.y, centro.z - 0.78), 0.025, 0.02,
           M["tallo_verde"], verts=7)
    lathe("bellota", [(0.001, -0.30), (0.07, -0.22), (0.095, -0.08), (0.06, 0.02),
                      (0.001, 0.05)], M["flor_morada"], seg=14, uv=0.4,
          loc=(centro.x, centro.y, centro.z - 0.78))


# ---------------------------------------------------------------- planta de patio
def planta_patio():
    new_collection("planta-patio")
    rnd = random.Random(6910)
    # maceta de barro mediana sobre platillo, con franja pintada
    lathe("platillo", [(0.001, 0.0), (0.30, 0.0), (0.36, 0.05), (0.34, 0.07)],
          M["barro_oscuro"], seg=24, uv=0.8)
    lathe("maceta_patio", [(0.001, 0.05), (0.24, 0.05), (0.28, 0.12),
                           (0.36, 0.42), (0.40, 0.50), (0.42, 0.58),
                           (0.36, 0.60), (0.34, 0.50)], M["barro"], seg=24, uv=0.9)
    lathe("franja_pintada", [(0.375, 0.44), (0.395, 0.49), (0.375, 0.54)],
          material("pintura_azul", (0.05, 0.20, 0.50), 0, 0.7),
          seg=24, uv=0.7)
    cyl("tierra_patio", (0, 0, 0.53), 0.35, 0.05, M["tierra"], verts=24, uv=0.8)
    # tallos con hojas anchas tipo heliconia / ave de patio y brácteas rojas
    anchors = []
    for i in range(6):
        a = 2 * math.pi * i / 6 + rnd.uniform(-0.3, 0.3)
        d = Vector((math.cos(a) * 0.55, math.sin(a) * 0.55, 1.0))
        grow_branches(rnd, (0, 0, 0.55), d, 0.30, 0.020, 2, M["tallo_verde"],
                      anchors, spread=0.55, up_bias=0.4, name="tallo_patio")
    leaf_cloud(rnd, anchors, 8, 0.37, 0.125, [M["hoja_guineo"], M["hoja"]],
               jitter=0.11)
    bracteas = Accum("bracteas", M["flor_roja"])
    for pos, _d in anchors[::5]:
        p = Vector(pos) + Vector((0, 0, 0.10))
        for k in range(4):  # brácteas en abanico
            bracteas.leaf(p + Vector((0, 0, k * 0.055)),
                          Vector((rnd.uniform(-0.4, 0.4), -0.5, 0.55 - k * 0.12)),
                          0.17, 0.075, droop=0.05)
    bracteas.build()


BUILDERS = [
    ("casa-rustica", casa_rustica),
    ("pozo", pozo),
    ("tendedero", tendedero),
    ("cerca-madera", cerca_madera),
    ("banca", banca),
    ("macetera-grande", macetera_grande),
    ("arbusto", arbusto),
    ("arbol-guanacaste", arbol_guanacaste),
    ("mata-guineo", mata_guineo),
    ("planta-patio", planta_patio),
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
    if os.environ.get("BARRIO69_PREVIEW") == "none":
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
    """gltf-transform (mismo comando que armas68) + base64 a game/barrio69."""
    opt_glb = os.path.join(OUT, "modelos", name + "-opt.glb")
    os.makedirs(os.path.dirname(opt_glb), exist_ok=True)
    if not os.path.exists(GLTF_TRANSFORM):
        print(f"BARRIO69 AVISO: no existe {GLTF_TRANSFORM}; se salta -opt de {name}")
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
        print(f"BARRIO69 {name}: objetos={len(coll.objects)} vertices={verts} "
              f"triangulos={tris} dims_m x={dims.x:.2f} y={dims.y:.2f} "
              f"z_alto={dims.z:.2f} glb={os.path.getsize(raw)} "
              f"opt={os.path.getsize(opt) if opt else -1} "
              f"b64={os.path.getsize(b64) if b64 else -1} -> {b64}")


if __name__ == "__main__":
    main()
