#!/usr/bin/env python3
"""ALTEPETL-505 etapa 74 — Hacienda La Quebrada, bien hecha con amor.

Herramienta correcta buscada/descargada: tree-gen (GPL-3.0, GitHub
friggog/tree-gen) instalado como add-on en ~/workspace/tools/blender-user;
BagaPie/Sapling oficiales no descargaron en este entorno (403 del proxy)
y Biomewright se descartó por troyano reportado. Los árboles de aquí usan
el mismo principio paramétrico (ramas ramificadas + tarjetas de hoja).

Salida: hacienda74-opt.glb.b64 en game/hacienda74 + previews PNG.
Origen en el suelo, centro del predio; frente (portón/rótulo) hacia -Y
en Blender = +Z en Babylon. Predio 64 x 62 m.
"""
import base64, math, os, random, subprocess, sys
import bpy
from mathutils import Vector

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("HACIENDA74_OUT", os.path.expanduser("~/workspace/your_files/altepetl-505-hacienda74"))
GAME = os.path.join(REPO, "game", "hacienda74")
GLTF = os.path.expanduser("~/workspace/tools/nagua-tools/node_modules/.bin/gltf-transform")
os.makedirs(OUT, exist_ok=True); os.makedirs(GAME, exist_ok=True)
R = random.Random(7407)

bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()
for c in list(bpy.data.collections): bpy.data.collections.remove(c)
COL = bpy.data.collections.new("Hacienda74"); bpy.context.scene.collection.children.link(COL)

def adopt(o, m=None):
    for c in list(o.users_collection): c.objects.unlink(o)
    COL.objects.link(o)
    if m and o.type == "MESH":
        o.data.materials.clear(); o.data.materials.append(m)
    return o

def finish(o, m=None, uv=1.4):
    adopt(o, m)
    if o.name.split(".")[0] in ("Hoja", "Hoja arbusto", "Hoja guineo", "Flor",
                                "Flor arbusto", "Reja", "Alambre malla", "Piedra",
                                "Rama", "Raíz", "Tallo arbusto", "Poste cerca",
                                "Travesaño cerca", "Tabla portón", "Hoja portón",
                                "Diagonal portón", "Leña", "Guineo fruto"):
        return o  # piezas chicas: sin proyección UV costosa
    if o.type == "MESH":
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        try: bpy.ops.uv.cube_project(cube_size=uv)
        except Exception: pass
        bpy.ops.object.mode_set(mode="OBJECT")
        try: bpy.ops.object.shade_auto_smooth(angle=0.7)
        except Exception: pass
    return o

# ---------- texturas procedurales ----------
def noise(u, v, s=1.0):
    return (math.sin(u*91.7*s+v*47.3)*.5 + math.sin(u*23.1-v*67.9*s)*.3
            + math.sin((u+v)*151.3*s)*.2)

def image(name, fn, size=160):
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = [0.0]*(size*size*4); rnd = random.Random(hash(name) & 0xffff)
    for y in range(size):
        for x in range(size):
            r, g, b = fn(x/size, y/size, rnd); i = (y*size+x)*4
            q = lambda v: round(max(0., min(1., v))*32)/32
            px[i], px[i+1], px[i+2], px[i+3] = q(r), q(g), q(b), 1.0
    img.pixels = px; img.pack(); return img

def t_encalado(u, v, rnd):
    n = .05*noise(u, v, .6) + rnd.uniform(-.02, .02)
    mancha = .07*max(0., noise(u*.4, v*.4, .3)-.2)
    grieta = .12 if abs(math.sin((u*3+v*7)*math.pi)) > .998 else 0
    return (.93+n-mancha-grieta, .89+n-mancha*.8-grieta, .80+n-mancha*.5-grieta)
def t_zocalo(u, v, rnd):
    fila = int(v*4); jy = abs((v*4)%1-.5) > .42
    jx = abs(((u+(.25 if fila % 2 else 0))*3)%1-.5) > .46
    n = .08*noise(u, v, .9)+rnd.uniform(-.04, .04)
    return (.30+n, .27+n, .23+n) if jy or jx else (.47+n, .45+n, .40+n)
def t_teja(u, v, rnd):
    fila = int(v*5); canal = .5+.5*math.sin((u*8+(.5 if fila % 2 else 0))*math.pi*2)
    borde = abs((v*5)%1-.5) > .42; n = .06*noise(u, v, .8)+rnd.uniform(-.03, .03)
    luz = .72+.38*canal-(.30 if borde else 0)
    return ((.55+n)*luz, (.25+n*.6)*luz, (.15+n*.4)*luz)
def t_madera(u, v, rnd):
    t = .5+.5*math.sin((v*11+.55*math.sin(u*7)+.35*noise(u, v, .4))*math.pi)
    return (.36+.13*t, .22+.08*t, .12+.04*t)
def t_tablon(u, v, rnd):
    tabla = int(v*5); junta = abs((v*5)%1-.5) > .46
    veta = .5+.5*math.sin((v*55+.8*math.sin(u*9+tabla*2)+.5*noise(u, v, .5))*math.pi)
    tono = .85+.18*((tabla*37) % 5)/4
    return (.16, .11, .07) if junta else ((.44+.13*veta)*tono, (.30+.09*veta)*tono, (.18+.05*veta)*tono)
def t_zinc(u, v, rnd):
    onda = .5+.5*math.sin(u*math.pi*2*9)
    ox = max(0., noise(u*.35, v, .3)-.45)*1.1; n = rnd.uniform(-.03, .03)
    g = .54+.20*onda+n
    return (g+ox*.22, g*.97+ox*.02, g*.98-ox*.16)
def t_pasto(u, v, rnd):
    n = .10*noise(u, v, 1.4)+rnd.uniform(-.05, .05)
    seco = .10*max(0., noise(u*.3, v*.3, .25))
    return (.30+n+seco, .45+n, .18+n*.6)
def t_tierra(u, v, rnd):
    n = .09*noise(u, v, 1.1)+rnd.uniform(-.04, .04)
    return (.55+n, .42+n*.8, .29+n*.6)
def t_hoja(u, v, rnd):
    nervio = max(0., 1-abs(u-.5)*14)
    venas = .5+.5*math.sin((v*22+abs(u-.5)*9)*math.pi)
    n = .08*noise(u, v, .7)+rnd.uniform(-.03, .03); b = .52+.07*venas+n
    return (b*(.42+.22*nervio), b, b*(.34+.16*nervio))
def t_corteza(u, v, rnd):
    g = .5+.5*math.sin((u*26+1.6*noise(u, v, .5))*math.pi)
    n = rnd.uniform(-.04, .04); luz = .75+.35*g
    return ((.32+n)*luz, (.23+n)*luz, (.16+n)*luz)
def t_heno(u, v, rnd):
    t = .5+.5*math.sin((u*40+v*6+noise(u, v, .8)*3)*math.pi)
    return (.72+.14*t, .58+.12*t, .30+.07*t)
def t_barro(u, v, rnd):
    n = .07*noise(u, v, .6)+rnd.uniform(-.03, .03)
    return (.56+n, .29+n*.7, .17+n*.5)

def mat(name, fn=None, color=(1,1,1), rough=.92, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if fn:
        tex = m.node_tree.nodes.new("ShaderNodeTexImage"); tex.image = image(name, fn)
        m.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = (*color, 1)
    return m

M = {
 "encalado": mat("Encalado74", t_encalado), "zocalo": mat("Zocalo74", t_zocalo),
 "teja": mat("Teja74", t_teja), "madera": mat("Madera74", t_madera),
 "tablon": mat("Tablon74", t_tablon), "zinc": mat("Zinc74", t_zinc, rough=.55, metal=.4),
 "pasto": mat("Pasto74", t_pasto), "tierra": mat("Tierra74", t_tierra),
 "hoja": mat("Hoja74", t_hoja), "hoja2": mat("Hoja74b", t_hoja),
 "corteza": mat("Corteza74", t_corteza), "heno": mat("Heno74", t_heno),
 "barro": mat("Barro74", t_barro),
 "azul": mat("Azul74", color=(.10, .28, .55), rough=.7),
 "rojo": mat("Rojo74", color=(.55, .16, .12), rough=.7),
 "vidrio": mat("Vidrio74", color=(.35, .55, .62), rough=.15, metal=.3),
 "metal": mat("Metal74", color=(.25, .26, .28), rough=.45, metal=.7),
 "agua": mat("Agua74", color=(.16, .38, .45), rough=.1),
 "blanco": mat("Blanco74", color=(.95, .94, .90)),
 "flor": mat("Flor74", color=(.85, .30, .45), rough=.8),
 "flor2": mat("Flor74b", color=(.95, .65, .15), rough=.8),
}
M["hoja2"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (1,1,1,1)

# ---------- primitivas fusionadas por material (rápido en VM) ----------
from mathutils import Euler, Matrix
GEO = {}
def _geo(m):
    return GEO.setdefault(m.name, ([], [], [], m))
def _push(m, verts, faces, uv=1.4):
    V, F, U, _ = _geo(m); base = len(V); V.extend(verts)
    for f in faces:
        F.append(tuple(base+i for i in f))
        # UV planar simple por cara según extensión
        pts = [verts[i] for i in f]
        xs = [q[0] for q in pts]; ys = [q[1] for q in pts]; zs = [q[2] for q in pts]
        ex, ey, ez = max(xs)-min(xs), max(ys)-min(ys), max(zs)-min(zs)
        for q in pts:
            if ez <= ex and ez <= ey: U.append((q[0]/uv, q[1]/uv))
            elif ey <= ex: U.append((q[0]/uv, q[2]/uv))
            else: U.append((q[1]/uv, q[2]/uv))
def _xform(verts, loc, rot=(0,0,0)):
    Mtx = Matrix.Translation(loc) @ Euler(rot, "XYZ").to_matrix().to_4x4()
    return [tuple(Mtx @ Vector(v)) for v in verts]
def box(name, x, y, z, w, d, h, m, ry=0, rx=0, rz=0, uv=1.4):
    hw, hd, hh = w/2, d/2, h/2
    v = [(-hw,-hd,-hh),(hw,-hd,-hh),(hw,hd,-hh),(-hw,hd,-hh),
         (-hw,-hd,hh),(hw,-hd,hh),(hw,hd,hh),(-hw,hd,hh)]
    f = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    _push(m, _xform(v, (x,y,z), (rx,ry,rz)), f, uv)
def cyl(name, x, y, z, r, h, m, verts=10, rx=0, ry=0, rz=0, r2=None):
    r2 = r if r2 is None else r2; v = []; f = []
    for i in range(verts):
        a = i/verts*math.pi*2
        v.append((math.cos(a)*r, math.sin(a)*r, -h/2))
    for i in range(verts):
        a = i/verts*math.pi*2
        v.append((math.cos(a)*r2, math.sin(a)*r2, h/2))
    for i in range(verts):
        j = (i+1) % verts; f.append((i, j, verts+j, verts+i))
    f.append(tuple(range(verts-1, -1, -1))); f.append(tuple(range(verts, verts*2)))
    _push(m, _xform(v, (x,y,z), (rx,ry,rz)), f, .8)
def beam(name, a, b, r, m, verts=7):
    a, b = Vector(a), Vector(b); d = b-a; L = d.length
    q = Vector((0,0,1)).rotation_difference(d.normalized())
    v = []; f = []
    for i in range(verts):
        t = i/verts*math.pi*2; v.append((math.cos(t)*r, math.sin(t)*r, -L/2))
    for i in range(verts):
        t = i/verts*math.pi*2; v.append((math.cos(t)*r*.82, math.sin(t)*r*.82, L/2))
    for i in range(verts):
        j = (i+1) % verts; f.append((i, j, verts+j, verts+i))
    Mtx = Matrix.Translation((a+b)/2) @ q.to_matrix().to_4x4()
    _push(m, [tuple(Mtx @ Vector(p)) for p in v], f, .7)
def roof(name, x, y, z, w, d, h, m, ridge_along_x=True):
    hw, hd = w/2, d/2
    if ridge_along_x:
        v = [(-hw,-hd,0),(hw,-hd,0),(hw,hd,0),(-hw,hd,0),(-hw,0,h),(hw,0,h)]
        f = [(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(0,3,2,1)]
    else:
        v = [(-hw,-hd,0),(hw,-hd,0),(hw,hd,0),(-hw,hd,0),(0,-hd,h),(0,hd,h)]
        f = [(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5),(0,3,2,1)]
    _push(m, _xform(v, (x,y,z)), f, 2.2)
def card(x, y, z, w, h, m, ry=0, rx=0, rz=0):
    v = [(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)]
    _push(m, _xform(v, (x,y,z), (rx,ry,rz)), [(0,1,2,3),(3,2,1,0)], .8)
def construir_mallas():
    for name, (V, F, U, m) in GEO.items():
        me = bpy.data.meshes.new("Hacienda74 "+name)
        me.from_pydata(V, [], F); me.update()
        uv = me.uv_layers.new(name="UVMap")
        # from_pydata crea loops en orden de caras; U va por vértice de cara
        for i, loop in enumerate(me.loops):
            if i < len(U): uv.data[i].uv = U[i]
        o = bpy.data.objects.new("Hacienda74 "+name, me)
        COL.objects.link(o); me.materials.append(m)
        for p in me.polygons: p.use_smooth = False
    print("MALLAS", len(GEO))

# ---------- terreno del predio (solo preview; en juego lo pone el módulo) ----------
# ---------- casa hacienda ----------
def ventana(x, y, z, ry=0):
    g = []
    g.append(box("Marco ventana", x, y, z, 1.15, .10, 1.45, M["azul"], rz=ry))
    g.append(box("Vidrio", x, y-.03, z, .95, .06, 1.25, M["vidrio"], rz=ry))
    for i in range(-2, 3):
        g.append(cyl("Reja", x+i*.19, y-.09, z, .018, 1.3, M["metal"], verts=6))
    for dz in (-.42, 0, .42):
        g.append(box("Reja h", x, y-.09, z+dz, 1.0, .035, .035, M["metal"]))
    for s in (-1, 1):  # contraventanas de tablón azul abiertas
        g.append(box("Contraventana", x+s*.85, y+.02, z, .5, .05, 1.4, M["tablon"], rz=ry+s*.5))
    g.append(box("Jardinera", x, y-.22, z-.85, 1.2, .3, .28, M["barro"]))
    for i in range(7):
        cyl("Flor", x-.5+i*.17, y-.22, z-.62, .07, .16, M["flor"] if i % 2 else M["flor2"], verts=6, r2=.02)
    return g

def casa():
    cx, cy = -14, 14  # casa al fondo izquierdo; frente a -Y
    box("Cimiento piedra", cx, cy, .3, 17, 8.6, .6, M["zocalo"])
    box("Muros encalados", cx, cy, 2.1, 16, 8, 3.0, M["encalado"])
    box("Zócalo", cx, cy, .85, 16.15, 8.15, .55, M["zocalo"])
    box("Cornisa", cx, cy, 3.68, 16.4, 8.4, .22, M["madera"])
    roof("Techo teja casa", cx, cy, 3.75, 18.4, 10.2, 2.5, M["teja"])
    cyl("Cumbrera", cx, cy, 6.32, .16, 18.4, M["barro"], verts=8, ry=math.pi/2)
    # porche corrido frontal
    box("Piso porche", cx, cy-5.6, .32, 17, 3.2, .28, M["zocalo"])
    for i in range(7):
        px = cx-7.5+i*2.5
        cyl("Poste porche", px, cy-6.9, 1.95, .11, 3.3, M["madera"], verts=8)
        box("Capitel", px, cy-6.9, 3.55, .34, .34, .16, M["madera"])
        beam("Riostra", (px, cy-6.9, 3.0), (px+(.7 if i < 6 else -.7), cy-6.9, 3.62), .045, M["madera"], 6)
    box("Viga porche", cx, cy-6.9, 3.68, 16.6, .18, .22, M["madera"])
    box("Techo porche teja", cx, cy-5.7, 4.05, 17.6, 3.9, .12, M["teja"], rx=.22)
    cyl("Canaleta", cx, cy-7.55, 3.62, .07, 17.4, M["zinc"], verts=8, ry=math.pi/2)
    # puerta doble + ventanas
    box("Puerta doble", cx, cy-4.06, 1.75, 1.7, .1, 2.5, M["tablon"])
    box("Marco puerta", cx, cy-4.1, 3.08, 2.0, .12, .24, M["azul"])
    for s in (-1, 1):
        cyl("Aldaba", cx+s*.18, cy-4.16, 1.7, .07, .05, M["metal"], verts=8, rx=math.pi/2)
    for dx in (-6.2, -3.4, 3.4, 6.2): ventana(cx+dx, cy-4.05, 2.25)
    # escalón, bancas, hamaca, maceteras, faroles
    box("Escalón", cx, cy-7.6, .16, 3.2, .8, .32, M["zocalo"])
    for dx in (-5.5, 5.5):
        box("Banca porche", cx+dx, cy-6.2, .75, 2.2, .5, .1, M["tablon"])
        box("Respaldo banca", cx+dx, cy-5.95, 1.15, 2.2, .08, .7, M["tablon"])
        for s in (-1, 1): box("Pata banca", cx+dx+s*.95, cy-6.2, .45, .1, .45, .6, M["madera"])
    # hamaca entre postes
    for i in range(9):
        t = i/8; hx = cx+1.6+t*3.4; hz = 1.55-math.sin(t*math.pi)*.45
        box("Hamaca", hx, cy-6.7, hz, .44, .85, .04, M["rojo"] if i % 2 else M["blanco"])
    for dx in (-7.6, -1.6, 1.6, 7.6):
        cyl("Macetera barro", cx+dx, cy-7.3, .35, .34, .7, M["barro"], verts=10, r2=.26)
        for i in range(6):
            a = i*1.05; beam("Hoja macetera", (cx+dx, cy-7.3, .7),
                             (cx+dx+math.cos(a)*.42, cy-7.3+math.sin(a)*.42, 1.15), .035, M["hoja"], 5)
    for dx in (-1.4, 1.4):
        box("Farol", cx+dx, cy-4.25, 2.9, .2, .2, .32, M["metal"])
        box("Luz farol", cx+dx, cy-4.25, 2.9, .13, .13, .2, M["flor2"])
    # cocina anexa en L con chimenea y horno de barro
    ax, ay = cx+11.5, cy+1
    box("Cocina anexa", ax, ay, 1.8, 6, 6.4, 3.0, M["encalado"])
    roof("Techo cocina", ax, ay, 3.3, 7.2, 7.6, 1.7, M["teja"], ridge_along_x=False)
    box("Chimenea", ax+1.6, ay+1.8, 4.6, .7, .7, 2.2, M["zocalo"])
    cyl("Horno barro", ax+4.6, ay-2.6, .8, 1.05, 1.6, M["barro"], verts=14, r2=.55)
    box("Boca horno", ax+4.6, ay-3.55, .75, .8, .25, .8, M["metal"])
    ventana(ax, ay-3.25, 2.1)

# ---------- establo / galera ----------
def establo():
    cx, cy = 16, 16
    box("Piso establo", cx, cy, .14, 15, 8, .28, M["tierra"])
    for i in range(6):
        for sy in (-3.6, 3.6):
            cyl("Poste establo", cx-7+i*2.8, cy+sy, 1.9, .12, 3.8, M["madera"], verts=8)
    box("Muro fondo establo", cx, cy+3.85, 1.5, 15, .18, 3.0, M["tablon"])
    for sx in (-7.4, 7.4):
        box("Muro lateral establo", cx+sx, cy+1.8, 1.5, .18, 4.2, 3.0, M["tablon"])
    roof("Techo zinc establo", cx, cy, 3.85, 16.4, 9.6, 1.9, M["zinc"])
    cyl("Cumbrera establo", cx, cy, 5.82, .12, 16.4, M["zinc"], verts=8, ry=math.pi/2)
    for i in range(4):  # divisiones + comederos
        dx = cx-5.25+i*3.5
        box("División establo", dx, cy+1.6, .95, .1, 4.4, 1.5, M["tablon"])
        box("Comedero", dx+1.7, cy+3.1, .55, 2.6, .7, .55, M["madera"])
        box("Forraje", dx+1.7, cy+3.1, .88, 2.4, .55, .18, M["heno"])
    for i in range(3):  # pacas redondas
        cyl("Paca heno", cx-5.5+i*1.7, cy-2.6, .75, .75, 1.1, M["heno"], verts=14, rx=math.pi/2)
    # leña y barriles
    for row in range(3):
        for i in range(6-row):
            cyl("Leña", cx+6.2, cy-2.8+i*.34+row*.17, .22+row*.3, .15, 1.1, M["corteza"], verts=7, ry=math.pi/2)
    for i in range(3):
        cyl("Barril", cx-6.6+i*1.05, cy-3.1, .5, .42, 1.0, M["tablon"], verts=12, r2=.38)
        cyl("Aro barril", cx-6.6+i*1.05, cy-3.1, .78, .44, .07, M["metal"], verts=12)

# ---------- cercas y corrales ----------
def cerca(x0, y0, x1, y1, gate_at=None):
    a, b = Vector((x0, y0)), Vector((x1, y1)); L = (b-a).length
    n = max(1, round(L/2.6)); d = (b-a)/n
    for i in range(n+1):
        p = a+d*i; h = 1.45+R.uniform(-.08, .08)
        cyl("Poste cerca", p.x, p.y, h/2, .085, h, M["corteza"], verts=7,
            rx=R.uniform(-.03, .03), ry=R.uniform(-.03, .03))
    for i in range(n):
        p, q = a+d*i, a+d*(i+1); mid = (p+q)/2
        if gate_at is not None and abs(mid.x-gate_at[0]) < 1.6 and abs(mid.y-gate_at[1]) < 1.6:
            continue
        ang = math.atan2(q.y-p.y, q.x-p.x)
        for z in (.45, .85, 1.25):
            box("Travesaño cerca", mid.x, mid.y, z+R.uniform(-.02, .02),
                d.length+.15, .09, .13, M["madera"], rz=ang)
def porton(x, y, ang, w=3.0):
    for s in (-1, 1):
        px, py = x+math.cos(ang)*s*w/2, y+math.sin(ang)*s*w/2
        cyl("Poste portón", px, py, .95, .13, 1.9, M["madera"], verts=8)
    for z in (.45, .9, 1.35):
        box("Hoja portón", x, y, z, w, .08, .14, M["tablon"], rz=ang)
    box("Diagonal portón", x, y, .9, w*.96, .07, .12, M["tablon"], rz=ang, ry=.32)
    for i in range(5):
        t = -w/2+.3+i*(w-.6)/4
        box("Tabla portón", x+math.cos(ang)*t, y+math.sin(ang)*t, .9, .16, .06, 1.25, M["tablon"], rz=ang)

def corrales():
    # corral grande frente-derecha y corral chico frente-izquierda
    cerca(-2, -2, 26, -2, gate_at=(10, -2)); cerca(26, -2, 26, -24)
    cerca(26, -24, -2, -24); cerca(-2, -24, -2, -2)
    cerca(12, -2, 12, -24, gate_at=(12, -13))
    porton(10, -2, 0); porton(12, -13, math.pi/2, 2.6)
    cerca(-28, -6, -6, -6, gate_at=(-17, -6)); cerca(-6, -6, -6, -22)
    cerca(-6, -22, -28, -22); cerca(-28, -22, -28, -6)
    porton(-17, -6, 0, 2.8)
    # bebederos de piedra con agua y comederos
    for (x, y) in [(20, -6), (4, -20), (-12, -10)]:
        box("Bebedero piedra", x, y, .35, 2.6, .9, .7, M["zocalo"])
        box("Agua bebedero", x, y, .68, 2.35, .68, .08, M["agua"])
    for (x, y) in [(22, -18), (-22, -18)]:
        box("Comedero corral", x, y, .5, 3.0, .8, .6, M["madera"])
        box("Forraje corral", x, y, .85, 2.8, .62, .2, M["heno"])
    # ramada de sombra en corral grande
    for dx in (-3.4, 3.4):
        for dy in (-2.2, 2.2):
            cyl("Poste ramada", 19+dx, -13+dy, 1.6, .1, 3.2, M["madera"], verts=8)
    box("Ramada zinc", 19, -13, 3.35, 8.4, 5.6, .1, M["zinc"], ry=.07)
    for i in range(4):
        cyl("Paca corral", -24+i*1.55, -20, .7, .7, 1.05, M["heno"], verts=14, rx=math.pi/2)

def gallinero_pozo_carreta():
    x, y = -24, 6
    for dx in (-1.3, 1.3):
        for dy in (-1, 1): cyl("Pata gallinero", x+dx, y+dy, .6, .07, 1.2, M["madera"], verts=7)
    box("Gallinero", x, y, 1.75, 3.2, 2.4, 1.1, M["tablon"])
    roof("Techo gallinero", x, y, 2.3, 3.8, 3.0, .8, M["zinc"])
    box("Malla gallinero", x, y-1.25, 1.0, 3.0, .05, 1.5, M["metal"])
    for i in range(9):
        box("Alambre malla", x-1.35+i*.34, y-1.28, 1.0, .025, .025, 1.5, M["metal"])
    box("Rampa gallinero", x+1.9, y-.6, .65, 2.2, .5, .07, M["tablon"], ry=-.5)
    # pozo de piedra con arco y balde
    x, y = -2, 8
    cyl("Brocal pozo", x, y, .55, 1.05, 1.1, M["zocalo"], verts=16, r2=.95)
    cyl("Agua pozo", x, y, .92, .88, .06, M["agua"], verts=16)
    for s in (-1, 1): cyl("Poste pozo", x+s*1.25, y, 1.5, .09, 3.0, M["madera"], verts=8)
    roof("Techo pozo", x, y, 3.0, 3.4, 2.6, .9, M["teja"])
    cyl("Tambor pozo", x, y, 2.55, .14, 2.3, M["madera"], verts=8, ry=math.pi/2)
    cyl("Cuerda", x, y, 1.85, .025, 1.3, M["heno"], verts=6)
    cyl("Balde", x, y, 1.05, .3, .5, M["zinc"], verts=10, r2=.24)
    # carreta de madera
    x, y = 2, 2
    box("Carreta", x, y, 1.05, 3.4, 1.7, .18, M["tablon"], rz=.4)
    for s in (-1, 1):
        box("Baranda carreta", x-math.sin(.4)*s*.8, y+math.cos(.4)*s*.8, 1.45, 3.4, .08, .65, M["tablon"], rz=.4)
        wx, wy = x-math.sin(.4)*s*.95, y+math.cos(.4)*s*.95
        cyl("Rueda carreta", wx, wy, .75, .75, .1, M["madera"], verts=16, rx=math.pi/2, rz=.4)
        cyl("Buje", wx, wy, .75, .16, .16, M["metal"], verts=8, rx=math.pi/2, rz=.4)
    for s in (-1, 1):
        beam("Lanza carreta", (x+1.5, y+s*.5, 1.0), (x+3.6, y+s*.35, .55), .06, M["madera"], 7)
    for i in range(3):
        cyl("Saco", x-.8+i*.8, y, 1.45, .38, .75, M["heno"], verts=9, r2=.3)

# ---------- vegetación paramétrica (principio tree-gen) ----------
def arbol(x, y, escala=1.0, copa=1.0):
    def rama(a, dirv, largo, radio, nivel):
        b = a + dirv*largo
        beam("Rama", a, b, radio, M["corteza"], 7)
        if nivel == 0:
            for i in range(24):
                p = b + Vector((R.uniform(-1,1), R.uniform(-1,1), R.uniform(-.5,.8)))*1.15*copa
                card(p.x, p.y, p.z, .95, .7,
                     M["hoja"] if i % 2 else M["hoja2"],
                     ry=R.uniform(0,3), rx=R.uniform(0,3), rz=R.uniform(0,3))
            return
        for i in range(3 if nivel > 1 else 4):
            nd = (dirv + Vector((R.uniform(-.75,.75), R.uniform(-.75,.75), R.uniform(.15,.65)))).normalized()
            rama(b, nd, largo*R.uniform(.62,.78), radio*.62, nivel-1)
    rama(Vector((x, y, 0)), Vector((R.uniform(-.08,.08), R.uniform(-.08,.08), 1)).normalized(),
         2.6*escala, .34*escala, 3)
    for i in range(7):  # raíces visibles
        a = i*.9; beam("Raíz", (x, y, .45), (x+math.cos(a)*.9, y+math.sin(a)*.9, .02), .09, M["corteza"], 6)

def arbusto(x, y, s=1.0):
    for i in range(9):
        a = R.uniform(0, 6.28)
        beam("Tallo arbusto", (x, y, 0), (x+math.cos(a)*.55*s, y+math.sin(a)*.55*s, R.uniform(.7,1.15)*s), .035, M["corteza"], 5)
    for i in range(42):
        p = (x+R.uniform(-.85,.85)*s, y+R.uniform(-.85,.85)*s, R.uniform(.45,1.35)*s)
        card(p[0], p[1], p[2], .58, .44, M["hoja"] if i % 2 else M["hoja2"],
             ry=R.uniform(0,3), rx=R.uniform(0,3), rz=R.uniform(0,3))
    for i in range(10):
        cyl("Flor arbusto", x+R.uniform(-.8,.8)*s, y+R.uniform(-.8,.8)*s, R.uniform(.8,1.4)*s,
            .07, .12, M["flor"] if i % 2 else M["flor2"], verts=6, r2=.02)

def guineo(x, y):
    cyl("Tallo guineo", x, y, 1.4, .17, 2.8, M["hoja"], verts=9)
    for i in range(9):
        a = i*.7
        for t in (.35, .65, 1.0):
            p = (x+math.cos(a)*2.0*t, y+math.sin(a)*2.0*t, 2.9+math.sin(t*2.2)*.7-t*.8)
            card(p[0], p[1], p[2], 1.25, .55, M["hoja"], ry=-.5+t*.7, rz=a)
    for i in range(8):
        cyl("Guineo fruto", x+.25, y, 2.15-i*.13, .07, .3, M["flor2"], verts=6, rx=.7)

def vegetacion():
    arbol(-27, 20, 1.25, 1.25); arbol(-3, 22, 1.05); arbol(27, 6, 1.15, 1.15)
    arbol(-29, -14, .95); arbol(29, -27, 1.1); arbol(-12, -27, .9)
    for (x, y) in [(-24, 2), (-6, 18), (6, 20), (24, 24), (-30, 10), (30, -8), (-4, -27), (16, -27)]:
        arbusto(x, y, R.uniform(.9, 1.3))
    guineo(-27, 24); guineo(8, 24)
    for i in range(26):  # piedras y matas de orilla
        x, y = R.uniform(-30, 30), R.uniform(-29, 27)
        if -28 < x < 28 and -25 < y < 0: continue
        cyl("Piedra", x, y, .14, R.uniform(.18,.42), .28, M["zocalo"], verts=7, r2=.12)

def rotulo():
    for s in (-1, 1):
        cyl("Poste rótulo", s*2.6, -29.5, 1.6, .13, 3.2, M["madera"], verts=8)
    box("Tabla rótulo", 0, -29.5, 2.85, 6.6, .16, 1.35, M["tablon"])
    box("Marco rótulo", 0, -29.62, 3.58, 6.8, .1, .14, M["azul"])
    box("Marco rótulo b", 0, -29.62, 2.12, 6.8, .1, .14, M["azul"])
    bpy.ops.object.text_add(location=(0, -29.72, 2.85), rotation=(math.pi/2, 0, 0))
    t = bpy.context.active_object; t.name = "Texto rótulo"
    t.data.body = "HACIENDA\nLA QUEBRADA"; t.data.align_x = "CENTER"; t.data.align_y = "CENTER"
    t.data.size = .62; t.data.extrude = .035
    bpy.ops.object.convert(target="MESH")
    finish(bpy.context.active_object, M["blanco"], .8)
    porton(0, -29.5, 0, 4.2)

casa(); establo(); corrales(); gallinero_pozo_carreta(); vegetacion(); rotulo(); construir_mallas()

# ---------- preview ----------
def preview(name, cam_loc, target, lens=42):
    # suelo solo para la foto (no se exporta)
    bpy.ops.mesh.primitive_plane_add(size=90, location=(0, 0, -.02))
    suelo = bpy.context.active_object; suelo.name = "SueloPreview"
    finish(suelo, M["pasto"], 7)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -14, .005))
    camino = bpy.context.active_object; camino.name = "CaminoPreview"
    camino.dimensions = (5.5, 34, 0); finish(camino, M["tierra"], 3)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 960, 600
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("Cielo74"); scene.world = world; world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (.62, .78, .92, 1); bg.inputs[1].default_value = .85
    bpy.ops.object.light_add(type="SUN", location=(30, -25, 45))
    sol = bpy.context.active_object; sol.data.energy = 3.4
    sol.rotation_euler = (math.radians(48), math.radians(12), math.radians(-35))
    bpy.ops.object.camera_add(location=cam_loc)
    cam = bpy.context.active_object; cam.data.lens = lens; scene.camera = cam
    d = Vector(target) - Vector(cam_loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)
    for o in (suelo, camino, sol, cam):
        bpy.data.objects.remove(o, do_unlink=True)
    print("PREVIEW", name)

preview("preview_hacienda74.png", (34, -52, 27), (-2, 2, 1))
preview("preview_hacienda74_casa.png", (-26, -22, 6.5), (-12, 12, 2.4), lens=46)

# ---------- exportar GLB optimizado ----------
bpy.ops.object.select_all(action="SELECT")
raw = os.path.join(OUT, "hacienda74.glb")
bpy.ops.export_scene.gltf(filepath=raw, export_format="GLB", export_yup=True,
                          export_apply=True, export_image_format="WEBP")
opt = os.path.join(OUT, "hacienda74-opt.glb")
subprocess.run([GLTF, "optimize", raw, opt, "--compress", "quantize",
                "--texture-compress", "webp", "--simplify", "false"], check=True)
data = open(opt, "rb").read()
open(os.path.join(GAME, "hacienda74-opt.glb.b64"), "w").write(base64.b64encode(data).decode())
open(os.path.join(GAME, "LICENCIAS.md"), "w").write(
 "# Hacienda La Quebrada (etapa 74)\n\n"
 "Modelado propio en Blender (scripts/blender_hacienda74.py), texturas\n"
 "procedurales propias. Herramienta buscada/descargada: tree-gen\n"
 "(GPL-3.0, https://github.com/friggog/tree-gen) instalado como add-on;\n"
 "los árboles siguen su principio paramétrico de ramas + tarjetas de hoja.\n"
 "BagaPie y Sapling Tree Gen oficiales no descargaron en este entorno\n"
 "(403 del proxy al descargar de extensions.blender.org) y Biomewright\n"
 "se descartó por reporte de troyano. Sin assets de terceros en el GLB.\n")
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
print("HACIENDA74_OK objetos=%d poligonos=%d glbKB=%d" % (len(bpy.data.objects), tris, len(data)//1024))
