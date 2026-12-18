#!/usr/bin/env python3
"""
ALTEPETL-505 etapa 68 — armas y mochila propias, modeladas por script.

Uso:
  blender -b --factory-startup --python scripts/blender_armas68.py
  ARMAS68_OUT=/ruta/modelos blender -b --factory-startup --python scripts/blender_armas68.py

Convención de ejes (importante):
  * En Blender se modela con +Y = hacia donde apunta el arma, +Z = arriba.
  * El exportador glTF (export_yup=True) convierte eso a glTF/Three.js:
    arma apuntando a -Z, arriba +Y. Es la orientación pedida para el juego.
  * El origen queda en la empuñadura principal (parte alta de la empuñadura,
    junto al gatillo); la culata queda hacia +Z en glTF y la boca hacia -Z.
  * Mochila: origen en el centro del cuerpo; bolsillo frontal hacia +Z en
    glTF (hacia afuera de la espalda) y panel dorsal hacia -Z (hacia el
    personaje, que mira a -Z). Correas en el lado dorsal.
  * Tamaños reales en metros.

Materiales: texturas procedurales generadas en el propio script (ruido de
metal pavonado, veta de madera, punteado/diamante de polímero, tejido de
tela, cepillado de acero) embebidas en cada GLB como WebP
(el gltfpack de Node no trae WebP/BasisU; la geometría se comprime
después con gltfpack -cc, meshopt).
"""
import bpy
import math
import os
import random
import sys
from mathutils import Vector

OUT = os.environ.get(
    "ARMAS68_OUT",
    os.path.expanduser("~/workspace/your_files/altepetl-505-armas68/modelos"),
)
PREVIEW_DIR = os.path.dirname(os.path.abspath(OUT.rstrip("/")))
random.seed(68)

# ---------------------------------------------------------------- escena
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
for coll in list(bpy.data.collections):
    bpy.data.collections.remove(coll)

COL = None  # colección activa de la pieza en construcción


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


def finish(obj, mat=None, smooth_angle=0.65):
    """UV por proyección cúbica (escala consistente) + sombreado suave por ángulo."""
    adopt(obj, mat)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    if obj.type == "MESH":
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        try:
            bpy.ops.uv.cube_project(cube_size=0.30)
        except Exception:
            pass
        bpy.ops.object.mode_set(mode="OBJECT")
        try:
            bpy.ops.object.shade_auto_smooth(angle=smooth_angle)
        except Exception:
            bpy.ops.object.shade_smooth_by_angle(angle=smooth_angle)
    return obj


# ---------------------------------------------------------------- texturas procedurales
def make_image(name, size, fn):
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = [0.0] * (size * size * 4)
    for y in range(size):
        for x in range(size):
            r, g, b = fn(x / size, y / size, x, y)
            i = (y * size + x) * 4
            q = lambda v: round(max(0.0, min(1.0, v)) * 32) / 32
            px[i], px[i + 1], px[i + 2], px[i + 3] = q(r), q(g), q(b), 1.0
    img.pixels = px
    img.pack()
    return img


def _noise(x, y, s=1.0):
    return (math.sin(x * 91.7 * s + y * 47.3) * 0.5
            + math.sin(x * 23.1 - y * 67.9 * s) * 0.3
            + math.sin((x + y) * 151.3 * s) * 0.2)


TEX = {}
TEX["ruido"] = make_image("tex_ruido_metal", 256, lambda u, v, x, y: (
    (lambda n: (n, n, n * 1.03))(0.86 + 0.10 * _noise(u, v) + random.uniform(-0.03, 0.03))))
TEX["madera"] = make_image("tex_madera", 256, lambda u, v, x, y: (
    (lambda t: (0.30 + 0.11 * t, 0.175 + 0.065 * t, 0.09 + 0.03 * t))(
        0.5 + 0.5 * math.sin((v * 11.0 + 0.55 * math.sin(u * 7.0)
                              + 0.35 * _noise(u, v, 0.4)) * math.pi))))
TEX["polimero"] = make_image("tex_polimero", 256, lambda u, v, x, y: (
    (lambda n: (n, n, n))(
        0.80 + (0.16 if (abs(((x + y) % 16) - 8) + abs(((x - y) % 16) - 8)) < 3 else 0.0)
        + random.uniform(-0.05, 0.05))))
TEX["tela"] = make_image("tex_tela", 256, lambda u, v, x, y: (
    (lambda n: (n, n, n))(
        0.82 + (0.13 if (x // 2 + y // 2) % 2 == 0 else -0.05)
        + random.uniform(-0.04, 0.04))))
TEX["cepillado"] = make_image("tex_acero_cepillado", 256, lambda u, v, x, y: (
    (lambda n: (n, n, n * 1.02))(
        0.88 + 0.07 * math.sin(y * 2.7) + random.uniform(-0.035, 0.035))))


def material(name, color, metallic=0.0, roughness=0.6, tex=None, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if tex:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = TEX[tex]
        node.extension = "REPEAT"
        # la textura modula el color base (multiplicar)
        mix = m.node_tree.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = 1.0
        mix.inputs["Color1"].default_value = (*color, 1.0)
        m.node_tree.links.new(node.outputs["Color"], mix.inputs["Color2"])
        m.node_tree.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
    if emission:
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = (*emission, 1.0)
                break
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = 0.4
    return m


M = {
    "pavonado": material("metal_pavonado", (0.055, 0.065, 0.085), 0.85, 0.38, "ruido"),
    "metal_negro": material("metal_negro", (0.030, 0.032, 0.036), 0.80, 0.46, "ruido"),
    "acero": material("acero", (0.42, 0.46, 0.50), 0.92, 0.27, "cepillado"),
    "acero_oscuro": material("acero_oscuro", (0.16, 0.18, 0.20), 0.88, 0.36, "cepillado"),
    "hueco": material("hueco_oscuro", (0.004, 0.004, 0.005), 0.2, 0.95),
    "madera": material("madera", (1.0, 0.92, 0.85), 0.0, 0.58, "madera"),
    "madera_oscura": material("madera_oscura", (0.62, 0.50, 0.42), 0.0, 0.62, "madera"),
    "polimero": material("polimero_negro", (0.022, 0.023, 0.026), 0.0, 0.72, "polimero"),
    "polimero_verde": material("polimero_verde", (0.10, 0.12, 0.085), 0.0, 0.74, "polimero"),
    "goma": material("goma", (0.018, 0.018, 0.020), 0.0, 0.92, "ruido"),
    "laton": material("laton", (0.45, 0.30, 0.10), 0.92, 0.34, "ruido"),
    "oliva_metal": material("oliva_metal", (0.16, 0.19, 0.11), 0.35, 0.55, "ruido"),
    "oliva_oscuro": material("oliva_oscuro", (0.10, 0.12, 0.07), 0.30, 0.60, "ruido"),
    "tela_oliva": material("tela_oliva", (0.20, 0.23, 0.13), 0.0, 0.95, "tela"),
    "tela_negra": material("tela_negra", (0.045, 0.047, 0.050), 0.0, 0.95, "tela"),
    "tela_arena": material("tela_arena", (0.38, 0.32, 0.21), 0.0, 0.95, "tela"),
    "rojo": material("rojo_cartucho", (0.35, 0.045, 0.035), 0.0, 0.5, "ruido"),
    "amarillo": material("amarillo_marca", (0.55, 0.38, 0.04), 0.1, 0.55),
    "blanco": material("blanco_marca", (0.75, 0.75, 0.72), 0.0, 0.6),
    "azul": material("azul_parche", (0.05, 0.16, 0.42), 0.0, 0.8, "tela"),
    "lente": material("lente_mira", (0.02, 0.10, 0.13), 0.1, 0.12,
                      emission=(0.0, 0.10, 0.12)),
}

# ---------------------------------------------------------------- primitivas con detalle
def box(name, loc, dims, mat, rot=(0, 0, 0), bevel=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = bevel if bevel is not None else min(dims) * 0.28
    b = min(b, min(dims) * 0.48)
    if b > 0.0004:
        mod = o.modifiers.new("bisel", "BEVEL")
        mod.width = b
        mod.segments = 2
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    o.location = loc
    o.rotation_euler = rot
    return finish(o, mat)


def cyl(name, loc, r_front, depth, mat, axis="Y", r_rear=None, verts=24, rot_extra=(0, 0, 0)):
    """Cilindro/cono. axis Y: r_front = extremo +Y (boca), r_rear = extremo -Y."""
    if r_rear is None:
        r_rear = r_front
    # cono de Blender: radius1 = abajo (-Z local), radius2 = arriba (+Z local)
    if axis == "Y":      # rot X +90: -Z local -> +Y
        rot, r1, r2 = (math.pi / 2, 0, 0), r_front, r_rear
    elif axis == "X":    # rot Y +90: +Z local -> +X ; r_front = extremo +X
        rot, r1, r2 = (0, math.pi / 2, 0), r_rear, r_front
    else:                # Z: r_front = arriba
        rot, r1, r2 = (0, 0, 0), r_rear, r_front
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2,
                                    depth=depth, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = (rot[0] + rot_extra[0], rot[1] + rot_extra[1],
                        rot[2] + rot_extra[2])
    return finish(o, mat)


def sphere(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1.0,
                                         location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    return finish(o, mat)


def torus(name, loc, major, minor, mat, axis="Y", scale=(1, 1, 1)):
    rot = {"Y": (math.pi / 2, 0, 0), "X": (0, math.pi / 2, 0), "Z": (0, 0, 0)}[axis]
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8,
                                     major_radius=major, minor_radius=minor,
                                     location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    return finish(o, mat)


def prism(name, points_yz, thickness, mat, bevel=0.003, x=0.0):
    """Perfil lateral (y,z) extruido en X: culatas, cargador curvo, hoja..."""
    n = len(points_yz)
    verts = [(x - thickness / 2, y, z) for y, z in points_yz] + \
            [(x + thickness / 2, y, z) for y, z in points_yz]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    if bevel > 0:
        mod = o.modifiers.new("bisel", "BEVEL")
        mod.width = min(bevel, thickness * 0.45)
        mod.segments = 2
        mod.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(o, mat)


def lathe_y(name, profile, mat, z0=0.0, x0=0.0, seg=28):
    """Revolución alrededor del eje Y. profile = [(y, radio), ...]"""
    verts, faces = [], []
    for y, r in profile:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            verts.append((x0 + r * math.cos(a), y, z0 + r * math.sin(a)))
    for k in range(len(profile) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            faces.append((k * seg + i, k * seg + j,
                          (k + 1) * seg + j, (k + 1) * seg + i))
    for k, flip in ((0, True), (len(profile) - 1, False)):
        if profile[k][1] > 0.0005:
            ci = len(verts)
            verts.append((x0, profile[k][0], z0))
            for i in range(seg):
                j = (i + 1) % seg
                faces.append((ci, k * seg + j, k * seg + i) if flip
                             else (ci, k * seg + i, k * seg + j))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    return finish(o, mat)


def tube(name, points, radius, mat, cyclic=False):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.resolution_u = 6
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(points) - 1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    sp.use_cyclic_u = cyclic
    o = bpy.data.objects.new(name, cu)
    COL.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    return finish(bpy.context.active_object, mat)


def ribbon(name, points_yz, width, thick, mat, x0=0.0):
    """Correa plana que sigue un camino (y,z), ancho en X."""
    verts, faces = [], []
    for y, z in points_yz:
        verts += [(x0 - width / 2, y, z), (x0 + width / 2, y, z)]
    for i in range(len(points_yz) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    mod = o.modifiers.new("grosor", "SOLIDIFY")
    mod.thickness = thick
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return finish(o, mat)


def screw(name, loc, mat=None, r=0.004):
    cyl(name, loc, r, 0.003, mat or M["acero_oscuro"], axis="X", verts=14)
    box(name + "_ranura", (loc[0] * 1.04, loc[1], loc[2]),
        (0.0035, r * 1.5, 0.0016), M["hueco"], bevel=0.0005)


def trigger_group(prefix, y0, z_top, mat=None, esc=1.0):
    mat = mat or M["metal_negro"]
    tube(prefix + "_guardamonte",
         [(0, y0 + 0.052 * esc, z_top), (0, y0 + 0.058 * esc, z_top - 0.028 * esc),
          (0, y0 + 0.032 * esc, z_top - 0.042 * esc),
          (0, y0 - 0.004 * esc, z_top - 0.038 * esc)],
         0.0036, mat)
    tube(prefix + "_gatillo",
         [(0, y0 + 0.018 * esc, z_top - 0.002), (0, y0 + 0.024 * esc, z_top - 0.020 * esc),
          (0, y0 + 0.017 * esc, z_top - 0.034 * esc)], 0.0032, M["acero_oscuro"])


def buckle(prefix, center, w, h, facing="Y"):
    """Hebilla: marco rectangular de polímero con travesaño."""
    cx, cy, cz = center
    t = 0.006
    if facing == "Y":
        box(prefix + "_heb_a", (cx, cy, cz + h / 2), (w, t, t), M["polimero"])
        box(prefix + "_heb_b", (cx, cy, cz - h / 2), (w, t, t), M["polimero"])
        box(prefix + "_heb_c", (cx - w / 2, cy, cz), (t, t, h), M["polimero"])
        box(prefix + "_heb_d", (cx + w / 2, cy, cz), (t, t, h), M["polimero"])
        box(prefix + "_heb_e", (cx, cy, cz), (w, t * 0.8, t * 0.8), M["polimero"])
    else:  # facing X
        box(prefix + "_heb_a", (cx, cy, cz + h / 2), (t, w, t), M["polimero"])
        box(prefix + "_heb_b", (cx, cy, cz - h / 2), (t, w, t), M["polimero"])
        box(prefix + "_heb_c", (cx, cy - w / 2, cz), (t, t, h), M["polimero"])
        box(prefix + "_heb_d", (cx, cy + w / 2, cz), (t, t, h), M["polimero"])
        box(prefix + "_heb_e", (cx, cy, cz), (t * 0.8, w, t * 0.8), M["polimero"])


# ---------------------------------------------------------------- pistola
def pistola():
    new_collection("pistola")
    p, mn = M["pavonado"], M["metal_negro"]
    # corredera
    box("corredera", (0, 0.052, 0.014), (0.030, 0.196, 0.034), p, bevel=0.007)
    box("corredera_lomo", (0, 0.045, 0.0325), (0.017, 0.175, 0.005), p, bevel=0.002)
    box("corredera_trasera", (0, -0.047, 0.012), (0.028, 0.006, 0.030), mn)
    # boca: cañón y agujero
    cyl("canon_boca", (0, 0.1505, 0.016), 0.0095, 0.004, M["acero_oscuro"], verts=20)
    cyl("boca_agujero", (0, 0.1525, 0.016), 0.0058, 0.003, M["hueco"], verts=16)
    # ventana de expulsión (lado derecho) con cañón visible
    box("ventana_expulsion", (0.0148, 0.030, 0.019), (0.003, 0.048, 0.017), M["hueco"])
    box("canon_visible", (0.0158, 0.028, 0.020), (0.0025, 0.038, 0.011), M["acero"])
    box("extractor", (0.0155, 0.002, 0.026), (0.003, 0.016, 0.006), mn)
    # serraduras de agarre traseras y delanteras, ambos lados
    for lado in (-1, 1):
        for i in range(6):
            box(f"serradura_tras_{lado}_{i}", (lado * 0.0152, -0.040 + i * 0.0055, 0.013),
                (0.0022, 0.0028, 0.025), mn, rot=(0.38, 0, 0), bevel=0.0008)
        for i in range(5):
            box(f"serradura_del_{lado}_{i}", (lado * 0.0152, 0.112 + i * 0.0055, 0.013),
                (0.0022, 0.0028, 0.025), mn, rot=(0.38, 0, 0), bevel=0.0008)
    # miras
    for lado in (-1, 1):
        box(f"mira_trasera_{lado}", (lado * 0.0085, -0.040, 0.039),
            (0.007, 0.010, 0.010), mn)
    box("mira_delantera", (0, 0.140, 0.039), (0.004, 0.006, 0.010), mn)
    cyl("punto_mira", (0, 0.1365, 0.041), 0.0016, 0.002, M["blanco"], verts=10)
    # armazón y riel de accesorios
    box("armazon", (0, 0.038, -0.011), (0.028, 0.172, 0.024), M["polimero"], bevel=0.006)
    box("riel_accesorios", (0, 0.098, -0.026), (0.024, 0.064, 0.011), M["polimero"])
    for i in range(3):
        box(f"riel_ranura_{i}", (0, 0.080 + i * 0.020, -0.030),
            (0.026, 0.006, 0.004), mn, bevel=0.001)
    box("cola_castor", (0, -0.048, -0.006), (0.026, 0.018, 0.014), M["polimero"],
        rot=(0.35, 0, 0))
    # empuñadura (origen junto a su parte alta)
    prism("empunadura", [(0.010, -0.014), (0.005, -0.068), (-0.001, -0.112),
                         (-0.050, -0.104), (-0.047, -0.055), (-0.038, -0.006)],
          0.031, M["polimero"], bevel=0.007)
    for lado in (-1, 1):
        prism(f"cacha_{lado}", [(0.004, -0.026), (0.000, -0.068), (-0.005, -0.102),
                                (-0.043, -0.096), (-0.041, -0.055), (-0.033, -0.020)],
              0.0035, M["polimero"], bevel=0.0015, x=lado * 0.0160)
        screw(f"tornillo_cacha_{lado}", (lado * 0.0182, -0.026, -0.090))
    for i in range(3):  # surcos frontales para los dedos
        box(f"surco_dedo_{i}", (0, 0.001 - i * 0.003, -0.046 - i * 0.026),
            (0.028, 0.005, 0.004), mn, bevel=0.0015)
    box("base_cargador", (0, -0.025, -0.109), (0.036, 0.058, 0.013), mn,
        rot=(-0.10, 0, 0), bevel=0.004)
    trigger_group("pistola", 0.002, -0.018, esc=0.92)
    # mandos
    box("reten_corredera", (-0.0155, 0.010, -0.002), (0.003, 0.034, 0.008), mn)
    cyl("liberador_cargador", (-0.0165, -0.004, -0.026), 0.006, 0.004,
        M["acero_oscuro"], axis="X", verts=16)
    cyl("pasador_desarme", (0.0155, 0.052, -0.008), 0.004, 0.003,
        M["acero_oscuro"], axis="X", verts=14)
    box("seguro_gatillo", (0, 0.021, -0.040), (0.006, 0.005, 0.016), mn, rot=(0.3, 0, 0))


# ---------------------------------------------------------------- fusil
def fusil():
    new_collection("fusil")
    p, mn, mad = M["pavonado"], M["metal_negro"], M["madera"]
    # culata de madera (perfil lateral)
    prism("culata", [(-0.355, 0.038), (-0.10, 0.046), (-0.065, 0.012),
                     (-0.115, -0.030), (-0.295, -0.078), (-0.350, -0.072)],
          0.037, mad, bevel=0.008)
    box("cantonera", (0, -0.358, -0.017), (0.040, 0.012, 0.122), M["goma"],
        rot=(0.06, 0, 0), bevel=0.005)
    box("apoyamejilla", (0, -0.235, 0.044), (0.040, 0.150, 0.009), M["madera_oscura"],
        bevel=0.004)
    torus("anilla_correa_culata", (0, -0.300, -0.085), 0.014, 0.003, mn, axis="X")
    # cajón de mecanismos y tapa redondeada
    box("cajon_mecanismos", (0, -0.005, 0.022), (0.042, 0.250, 0.056), p, bevel=0.008)
    cyl("tapa_cajon", (0, -0.008, 0.046), 0.026, 0.235, p, verts=24).scale = (0.82, 1, 1)
    box("ventana_expulsion", (0.0215, 0.035, 0.030), (0.003, 0.070, 0.022), M["hueco"])
    for lado in (-1, 1):
        for i, yy in enumerate((-0.095, -0.045, 0.075, 0.105)):
            cyl(f"remache_{lado}_{i}", (lado * 0.0215, yy, 0.012), 0.0035, 0.003,
                M["acero_oscuro"], axis="X", verts=12)
    # palanca selectora y palanca de carga
    box("selector", (0.024, -0.055, 0.028), (0.004, 0.075, 0.013), mn,
        rot=(-0.5, 0, 0), bevel=0.002)
    cyl("palanca_carga", (0.034, 0.010, 0.034), 0.005, 0.026, mn, axis="X", verts=14)
    sphere("pomo_carga", (0.050, 0.010, 0.034), (0.009, 0.011, 0.009), mn)
    # mira trasera
    box("base_mira_trasera", (0, -0.085, 0.066), (0.030, 0.045, 0.014), mn)
    box("alza", (0, -0.098, 0.078), (0.022, 0.005, 0.018), mn, rot=(0.45, 0, 0))
    # empuñadura, gatillo, cargador curvo
    box("cuello_empunadura", (0, -0.030, -0.014), (0.032, 0.048, 0.030), mn, bevel=0.006)
    box("empunadura", (0, -0.040, -0.066), (0.034, 0.042, 0.108), M["polimero"],
        rot=(-0.30, 0, 0), bevel=0.010)
    box("tapa_empunadura", (0, -0.056, -0.120), (0.036, 0.046, 0.010), mn,
        rot=(-0.30, 0, 0))
    trigger_group("fusil", -0.020, -0.010, esc=0.82)
    prism("cargador", [(0.078, -0.005), (0.098, -0.090), (0.128, -0.168),
                       (0.150, -0.208), (0.078, -0.218), (0.046, -0.140),
                       (0.026, -0.058), (0.022, -0.005)],
          0.027, mn, bevel=0.005)
    for i, (yy, zz, rr) in enumerate(((0.066, -0.070, 0.18), (0.082, -0.130, 0.30),
                                      (0.104, -0.185, 0.42))):
        box(f"cargador_nervio_{i}", (0, yy, zz), (0.030, 0.062, 0.008),
            mn, rot=(rr, 0, 0), bevel=0.002)
    box("cargador_base", (0, 0.113, -0.218), (0.031, 0.078, 0.012), p,
        rot=(0.45, 0, 0), bevel=0.003)
    box("liberador_cargador", (0, 0.012, -0.045), (0.014, 0.010, 0.030), mn, rot=(0.4, 0, 0))
    # guardamanos de madera con ranuras de ventilación
    box("guardamanos", (0, 0.205, 0.016), (0.050, 0.205, 0.054), mad, bevel=0.016)
    for lado in (-1, 1):
        for i in range(3):
            box(f"ventilacion_{lado}_{i}", (lado * 0.0255, 0.150 + i * 0.052, 0.020),
                (0.0025, 0.034, 0.009), M["hueco"], bevel=0.001)
    cyl("tubo_gas", (0, 0.205, 0.062), 0.0155, 0.200, mn, verts=20)
    box("cubretubo_gas", (0, 0.205, 0.066), (0.034, 0.150, 0.020), M["madera_oscura"],
        bevel=0.008)
    box("bloque_gas", (0, 0.322, 0.052), (0.030, 0.032, 0.052), p, bevel=0.006)
    # cañón, varilla de limpieza, punto de mira con aro protector
    cyl("canon", (0, 0.395, 0.034), 0.0095, 0.300, p, r_rear=0.0115, verts=20)
    cyl("varilla_limpieza", (0, 0.380, 0.012), 0.003, 0.270, M["acero_oscuro"], verts=10)
    box("base_punto_mira", (0, 0.500, 0.052), (0.026, 0.028, 0.048), mn, bevel=0.005)
    cyl("punto_mira", (0, 0.500, 0.088), 0.0028, 0.030, mn, axis="Z", verts=10)
    torus("aro_punto_mira", (0, 0.500, 0.088), 0.019, 0.0035, mn, axis="Y")
    # bocacha / freno de boca con ranuras
    cyl("freno_boca", (0, 0.562, 0.034), 0.016, 0.072, mn, verts=20)
    for i in range(3):
        torus(f"freno_anillo_{i}", (0, 0.540 + i * 0.020, 0.034), 0.0162, 0.0022,
              M["hueco"], axis="Y")
    cyl("boca_agujero", (0, 0.599, 0.034), 0.006, 0.003, M["hueco"], verts=14)
    torus("anilla_correa_delantera", (0, 0.300, -0.018), 0.013, 0.003, mn, axis="X")


# ---------------------------------------------------------------- escopeta
def escopeta():
    new_collection("escopeta")
    p, mn, mad = M["pavonado"], M["metal_negro"], M["madera"]
    prism("culata", [(-0.360, 0.040), (-0.085, 0.048), (-0.055, 0.010),
                     (-0.085, -0.045), (-0.130, -0.070), (-0.300, -0.082),
                     (-0.355, -0.075)], 0.038, mad, bevel=0.009)
    box("cantonera", (0, -0.363, -0.017), (0.041, 0.014, 0.126), M["goma"],
        rot=(0.05, 0, 0), bevel=0.006)
    # empuñadura integrada en la culata + gatillo
    # la muneca de la culata hace de empunadura (origen junto a ella)
    trigger_group("escopeta", -0.012, -0.012, esc=1.12)
    # cajón de mecanismos
    box("cajon_mecanismos", (0, 0.030, 0.020), (0.040, 0.205, 0.062), p, bevel=0.009)
    box("ventana_expulsion", (0.0205, 0.065, 0.032), (0.003, 0.062, 0.024), M["hueco"])
    box("ventana_carga", (0, 0.055, -0.012), (0.024, 0.070, 0.004), M["hueco"])
    cyl("pasador_cajon", (0.021, -0.030, 0.015), 0.004, 0.003,
        M["acero_oscuro"], axis="X", verts=12)
    # canana lateral con cartuchos (lado izquierdo)
    box("canana", (-0.024, 0.020, 0.020), (0.008, 0.110, 0.052), M["tela_negra"])
    for i in range(3):
        yy = -0.018 + i * 0.038
        cyl(f"cartucho_{i}", (-0.030, yy, 0.014), 0.0095, 0.042, M["rojo"],
            axis="Z", verts=16)
        cyl(f"cartucho_base_{i}", (-0.030, yy, 0.041), 0.010, 0.014, M["laton"],
            axis="Z", verts=16)
    # cañón con banda ventilada y punto de mira de latón
    cyl("canon", (0, 0.395, 0.047), 0.0115, 0.540, p, r_rear=0.0145, verts=22)
    box("banda_canon", (0, 0.400, 0.062), (0.009, 0.500, 0.006), mn, bevel=0.002)
    for i in range(9):
        box(f"banda_poste_{i}", (0, 0.180 + i * 0.055, 0.056),
            (0.007, 0.010, 0.008), mn, bevel=0.001)
    sphere("punto_mira_laton", (0, 0.648, 0.068), (0.0045, 0.0045, 0.0045), M["laton"])
    cyl("boca_agujero", (0, 0.666, 0.047), 0.0085, 0.003, M["hueco"], verts=16)
    # tubo cargador y guardamanos de corredera (bombeo) acanalado
    cyl("tubo_cargador", (0, 0.360, 0.010), 0.012, 0.470, mn, verts=20)
    cyl("tapa_tubo", (0, 0.600, 0.010), 0.0145, 0.018, p, verts=20)
    box("guardamanos_corredera", (0, 0.275, 0.010), (0.052, 0.180, 0.052), mad,
        bevel=0.018)
    for i in range(7):
        torus(f"corredera_acanalado_{i}", (0, 0.205 + i * 0.023, 0.010),
              0.0275, 0.0032, M["madera_oscura"], axis="Y", scale=(0.96, 1, 0.94))
    for lado in (-1, 1):  # varillas de acción
        box(f"varilla_accion_{lado}", (lado * 0.020, 0.155, 0.018),
            (0.004, 0.090, 0.010), M["acero_oscuro"])
    torus("anilla_correa_delantera", (0, 0.585, -0.012), 0.013, 0.003, mn, axis="X")
    torus("anilla_correa_culata", (0, -0.305, -0.090), 0.013, 0.003, mn, axis="X")


# ---------------------------------------------------------------- machete
def machete():
    new_collection("machete")
    # hoja: perfil lateral con lomo recto, filo curvo y punta
    prism("hoja", [(0.055, 0.026), (0.300, 0.028), (0.430, 0.024),
                   (0.500, 0.006), (0.505, -0.004), (0.440, -0.020),
                   (0.300, -0.030), (0.150, -0.031), (0.055, -0.026)],
          0.0046, M["acero"], bevel=0.0018)
    # filo pulido (banda clara siguiendo el borde inferior)
    prism("filo", [(0.058, -0.020), (0.300, -0.024), (0.438, -0.015),
                   (0.500, -0.003), (0.440, -0.020), (0.300, -0.030),
                   (0.150, -0.031), (0.058, -0.026)],
          0.0050, M["acero"], bevel=0.0012)
    # vaceo / canal central en ambas caras
    for lado in (-1, 1):
        box(f"vaceo_{lado}", (lado * 0.0026, 0.225, 0.007),
            (0.0012, 0.270, 0.0055), M["acero_oscuro"], bevel=0.0005)
    # guarda de latón y virola
    box("guarda", (0, 0.048, 0.0), (0.014, 0.010, 0.082), M["laton"], bevel=0.004)
    cyl("virola", (0, 0.036, 0.0), 0.017, 0.016, M["laton"], verts=18).scale = (0.62, 1, 1.25)
    # mango de madera con cachas y remaches (origen en el centro del mango)
    box("mango", (0, -0.028, 0.0), (0.024, 0.125, 0.034), M["madera_oscura"],
        bevel=0.010)
    for lado in (-1, 1):
        box(f"cacha_{lado}", (lado * 0.0130, -0.028, 0.0),
            (0.0035, 0.112, 0.028), M["madera"], bevel=0.0015)
        for i, yy in enumerate((0.012, -0.028, -0.068)):
            cyl(f"remache_{lado}_{i}", (lado * 0.0152, yy, 0.0), 0.0042, 0.0025,
                M["laton"], axis="X", verts=14)
    for i in range(4):  # surcos de agarre
        torus(f"surco_mango_{i}", (0, 0.008 - i * 0.026, 0.0), 0.0145, 0.0014,
              M["hueco"], axis="Y", scale=(0.80, 1, 1.12))
    # pomo con agujero y cordón fiador
    cyl("pomo", (0, -0.096, 0.0), 0.016, 0.012, M["laton"], verts=18).scale = (0.66, 1, 1.1)
    tube("cordon_fiador", [(0, -0.104, 0.0), (0.012, -0.140, -0.020),
                           (0.0, -0.168, -0.055), (-0.014, -0.140, -0.030),
                           (0, -0.104, -0.004)], 0.0032, M["tela_negra"])


# ---------------------------------------------------------------- bazooka
def bazooka():
    new_collection("bazooka")
    ol, od, mn = M["oliva_metal"], M["oliva_oscuro"], M["metal_negro"]
    zc = 0.070  # eje del tubo; el origen queda en la empuñadura principal
    # tubo principal y bocacha trasera (venturi) torneada
    cyl("tubo", (0, 0.085, zc), 0.046, 0.790, ol, verts=30)
    lathe_y("venturi_trasero", [(-0.435, 0.088), (-0.405, 0.072), (-0.350, 0.054),
                                (-0.305, 0.047)], od, z0=zc, seg=30)
    cyl("salida_trasera", (0, -0.433, zc), 0.072, 0.004, M["hueco"], verts=26)
    torus("aro_boca", (0, 0.478, zc), 0.0465, 0.004, od, axis="Y")
    # fundas térmicas con anillos
    cyl("funda_termica_trasera", (0, -0.150, zc), 0.053, 0.300, M["madera_oscura"],
        verts=28)
    cyl("funda_termica_delantera", (0, 0.240, zc), 0.051, 0.210, M["polimero_verde"],
        verts=28)
    for i, yy in enumerate((-0.295, -0.150, -0.005, 0.138, 0.240, 0.342, 0.430)):
        torus(f"anillo_tubo_{i}", (0, yy, zc), 0.0525, 0.0035, mn, axis="Y")
    torus("banda_marca_amarilla", (0, 0.392, zc), 0.0475, 0.006, M["amarillo"], axis="Y")
    torus("banda_marca_blanca", (0, -0.320, zc), 0.0485, 0.004, M["blanco"], axis="Y")
    # cohete asomando por la boca: ojiva torneada con bandas
    lathe_y("ojiva_cohete", [(0.440, 0.020), (0.500, 0.052), (0.565, 0.059),
                             (0.630, 0.052), (0.695, 0.024), (0.725, 0.004)],
            od, z0=zc, seg=28)
    torus("ojiva_banda_roja", (0, 0.545, zc), 0.0585, 0.005, M["rojo"], axis="Y")
    cyl("espoleta", (0, 0.728, zc), 0.0035, 0.016, M["laton"], verts=12)
    # empuñadura principal con gatillo (origen) y empuñadura delantera
    box("empunadura_principal", (0, -0.005, -0.055), (0.036, 0.046, 0.115),
        M["polimero"], rot=(-0.22, 0, 0), bevel=0.011)
    box("soporte_empunadura", (0, 0.0, 0.012), (0.034, 0.070, 0.030), mn, bevel=0.006)
    trigger_group("bazooka", 0.000, -0.006, esc=1.35)
    box("martillo_percusor", (0, -0.045, 0.018), (0.020, 0.030, 0.035), mn,
        rot=(0.4, 0, 0))
    box("empunadura_delantera", (0, 0.275, -0.038), (0.034, 0.042, 0.100),
        M["polimero"], rot=(-0.15, 0, 0), bevel=0.010)
    box("soporte_delantero", (0, 0.275, 0.014), (0.032, 0.055, 0.028), mn, bevel=0.006)
    # mira óptica lateral (lado derecho) con lente, torretas y ocular
    box("soporte_mira", (0.052, 0.045, 0.085), (0.030, 0.090, 0.045), mn, bevel=0.006)
    cyl("mira_optica", (0.072, 0.045, 0.115), 0.023, 0.165, mn, verts=24)
    cyl("mira_campana", (0.072, 0.122, 0.115), 0.027, 0.022, mn, r_rear=0.023, verts=24)
    cyl("lente_mira", (0.072, 0.134, 0.115), 0.022, 0.003, M["lente"], verts=24)
    cyl("ocular", (0.072, -0.045, 0.115), 0.017, 0.026, M["goma"], r_rear=0.024, verts=20)
    cyl("torreta_elevacion", (0.072, 0.045, 0.145), 0.013, 0.020, mn, axis="Z", verts=16)
    cyl("torreta_deriva", (0.098, 0.045, 0.115), 0.013, 0.018, mn, axis="X", verts=16)
    # miras abiertas y asa de transporte
    box("mira_delantera", (0, 0.420, 0.132), (0.005, 0.008, 0.032), mn)
    box("mira_trasera", (0, -0.270, 0.132), (0.026, 0.008, 0.030), mn)
    tube("asa_transporte", [(0, -0.060, 0.118), (0, -0.020, 0.165),
                            (0, 0.120, 0.165), (0, 0.165, 0.118)],
         0.009, M["polimero"])
    for i, yy in enumerate((-0.060, 0.165)):
        box(f"asa_base_{i}", (0, yy, 0.112), (0.030, 0.035, 0.020), mn)


# ---------------------------------------------------------------- mochila
def mochila():
    new_collection("mochila")
    ol, neg, are = M["tela_oliva"], M["tela_negra"], M["tela_arena"]
    # cuerpo principal ahusado (bolsillo hacia -Y en Blender = +Z en glTF)
    cuerpo = box("cuerpo", (0, 0, 0), (0.340, 0.200, 0.460), ol, bevel=0.055)
    for v in cuerpo.data.vertices:
        t = (v.co.z + 0.23) / 0.46
        s = 1.0 - 0.14 * t
        v.co.x *= s
        v.co.y *= 1.0 - 0.10 * t
    box("fondo_reforzado", (0, 0, -0.222), (0.320, 0.190, 0.045), neg, bevel=0.018)
    # tapa superior con cremallera y asa
    box("tapa_superior", (0, -0.008, 0.238), (0.300, 0.180, 0.068), ol, bevel=0.026)
    box("cremallera_tapa", (0, -0.098, 0.218), (0.260, 0.008, 0.014), neg, bevel=0.003)
    tube("asa_superior", [(-0.055, 0.010, 0.282), (-0.030, 0.010, 0.322),
                          (0.030, 0.010, 0.322), (0.055, 0.010, 0.282)],
         0.011, neg)
    # bolsillo frontal grande con solapa
    box("bolsillo_frontal", (0, -0.128, -0.045), (0.245, 0.075, 0.295), ol, bevel=0.028)
    box("solapa_bolsillo", (0, -0.138, 0.112), (0.255, 0.058, 0.045), are, bevel=0.016)
    box("cremallera_bolsillo", (0, -0.168, 0.082), (0.210, 0.006, 0.012), neg, bevel=0.002)
    torus("tirador_cremallera", (0.085, -0.172, 0.062), 0.011, 0.0028,
          M["acero_oscuro"], axis="Y")
    # sistema MOLLE: correas horizontales + costuras verticales
    for i in range(4):
        zz = 0.035 - i * 0.055
        box(f"molle_fila_{i}", (0, -0.168, zz), (0.215, 0.007, 0.026), are, bevel=0.003)
        for j in range(5):
            box(f"molle_costura_{i}_{j}", (-0.086 + j * 0.043, -0.172, zz),
                (0.009, 0.004, 0.028), neg, bevel=0.001)
    # parche azul-blanco-azul
    for i, (zz, mm) in enumerate(((0.168, M["azul"]), (0.150, M["blanco"]),
                                  (0.132, M["azul"]))):
        box(f"parche_{i}", (-0.040, -0.096, zz), (0.062, 0.006, 0.017), mm, bevel=0.002)
    box("parche_nombre", (0.042, -0.096, 0.150), (0.072, 0.006, 0.030), are, bevel=0.002)
    # cordón elástico en cruz sobre el bolsillo
    tube("cordon_elastico_1", [(-0.105, -0.172, 0.055), (0.0, -0.180, -0.045),
                               (0.105, -0.172, -0.150)], 0.004, neg)
    tube("cordon_elastico_2", [(0.105, -0.172, 0.055), (0.0, -0.180, -0.045),
                               (-0.105, -0.172, -0.150)], 0.004, neg)
    # bolsillos laterales con correa de compresión y hebilla
    for lado in (-1, 1):
        box(f"bolsillo_lateral_{lado}", (lado * 0.183, -0.010, -0.085),
            (0.075, 0.145, 0.215), ol, bevel=0.026)
        box(f"bolsillo_lateral_tapa_{lado}", (lado * 0.188, -0.010, 0.032),
            (0.078, 0.150, 0.040), are, bevel=0.016)
        box(f"correa_compresion_{lado}", (lado * 0.224, -0.010, -0.060),
            (0.008, 0.038, 0.300), neg, bevel=0.003)
        buckle(f"hebilla_lateral_{lado}", (lado * 0.230, -0.010, 0.045),
               0.055, 0.065, facing="X")
    # panel dorsal acolchado (+Y en Blender, hacia el personaje)
    for lado in (-1, 1):
        box(f"acolchado_dorsal_{lado}", (lado * 0.082, 0.102, 0.045),
            (0.125, 0.035, 0.300), neg, bevel=0.016)
    box("acolchado_lumbar", (0, 0.104, -0.165), (0.260, 0.040, 0.110), neg, bevel=0.018)
    # correas de hombro (cinta plana siguiendo curva) con acolchado y hebillas
    for lado in (-1, 1):
        x0 = lado * 0.098
        ribbon(f"correa_hombro_{lado}",
               [(0.095, 0.215), (0.165, 0.150), (0.195, 0.020),
                (0.180, -0.110), (0.120, -0.205)],
               0.062, 0.010, neg, x0=x0)
        ribbon(f"correa_acolchado_{lado}",
               [(0.100, 0.205), (0.168, 0.140), (0.196, 0.030)],
               0.070, 0.020, ol, x0=x0)
        buckle(f"hebilla_hombro_{lado}", (x0, 0.188, -0.135), 0.058, 0.070, facing="Y")
        box(f"correa_ajuste_{lado}", (x0, 0.165, -0.195), (0.038, 0.008, 0.085),
            are, bevel=0.003)
    # correa de pecho con hebilla
    box("correa_pecho", (0, 0.200, 0.045), (0.200, 0.008, 0.028), neg, bevel=0.003)
    buckle("hebilla_pecho", (0.045, 0.206, 0.045), 0.055, 0.042, facing="Y")
    # correas inferiores de la tapa con hebillas frontales
    for lado in (-1, 1):
        box(f"correa_tapa_{lado}", (lado * 0.095, -0.108, 0.150),
            (0.036, 0.008, 0.150), neg, bevel=0.003)
        buckle(f"hebilla_tapa_{lado}", (lado * 0.095, -0.114, 0.085),
               0.050, 0.060, facing="Y")


BUILDERS = [("pistola", pistola), ("fusil", fusil), ("escopeta", escopeta),
            ("machete", machete), ("bazooka", bazooka), ("mochila", mochila)]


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
    if os.environ.get("ARMAS68_PREVIEW", "cycles") == "none":
        return
    scene = bpy.context.scene
    # Cycles CPU: el VM no tiene GPU/EGL para Workbench/Eevee headless.
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 1000
    scene.render.resolution_y = 560
    scene.render.film_transparent = False
    if scene.world is None:
        scene.world = bpy.data.worlds.new("mundo")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.16, 0.17, 0.19, 1.0)
    bg.inputs["Strength"].default_value = 0.85
    sun_data = bpy.data.lights.new("sol_preview", "SUN")
    sun_data.energy = 3.2
    sun = bpy.data.objects.new("sol_preview", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(52), math.radians(18), math.radians(35))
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
        if name == "mochila":  # vista 3/4 desde el bolsillo frontal
            cam.location = centro + Vector((0.85, -1.15, 0.42))
            cam_data.ortho_scale = 1.18
        else:  # vista lateral derecha
            cam.location = centro + Vector((2.0, 0, 0.02))
            cam_data.ortho_scale = max(dims.y * 1.12, dims.z * 2.0)
        direccion = centro - cam.location
        cam.rotation_euler = direccion.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(PREVIEW_DIR, f"preview_{name}.png")
        bpy.ops.render.render(write_still=True)
    for _, coll in collections:
        coll.hide_render = False
    bpy.data.objects.remove(cam)
    bpy.data.objects.remove(sun)


def main():
    os.makedirs(OUT, exist_ok=True)
    collections = []
    for name, fn in BUILDERS:
        fn()
        collections.append((name, COL))
    render_previews(collections)
    for name, coll in collections:
        verts, tris, dims, lo, hi = stats(coll)
        bpy.ops.object.select_all(action="DESELECT")
        for o in coll.objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = coll.objects[0]
        path = os.path.join(OUT, name + ".glb")
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB",
                                  use_selection=True, export_apply=True,
                                  export_image_format="WEBP",
                                  export_image_quality=82,
                                  export_yup=True, export_cameras=False,
                                  export_lights=False)
        print(f"ARMAS68 {name}: objetos={len(coll.objects)} vertices={verts} "
              f"triangulos={tris} dims_m x={dims.x:.3f} y_largo={dims.y:.3f} "
              f"z_alto={dims.z:.3f} glb={os.path.getsize(path)} bytes -> {path}")


if __name__ == "__main__":
    main()
