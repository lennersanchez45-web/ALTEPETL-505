#!/usr/bin/env python3
"""Repone la cara baja, el cuello y el pecho que faltan en cinco personajes v4.

Todos los cuerpos comparten el mismo despiece UV. La cabeza de un modelo
completo se ajusta (escala y traslado por eje) a la del modelo incompleto con
los vértices que ambos conservan, y reemplaza la cabeza recortada. Los brazos,
los pies, el esqueleto, las texturas y las animaciones no cambian.
Volver a ejecutarlo no modifica un modelo ya reparado.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import math
import struct
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / "game/assets-v4"
REPAIRS = {
    "03_daniel": "02_ernesto", "05_rafael": "02_ernesto",
    "07_marisol": "06_valeria", "08_xiomara": "06_valeria", "10_elena": "06_valeria",
}
# Registro de vértice del cuerpo: nombre -> (desplazamiento, tipo, formato).
LAYOUT = {
    "JOINTS_0": (0, 5121, "4B"), "POSITION": (4, 5122, "3h"), "NORMAL": (12, 5122, "3h"),
    "TEXCOORD_0": (20, 5123, "2H"), "TANGENT": (24, 5122, "4h"), "WEIGHTS_0": (32, 5123, "4H"),
}
STRIDE = 40
COMPLETE_HEAD_TRIANGLES = 1800


def matrix(node: dict) -> list:
    x, y, z, w = node.get("rotation", [0, 0, 0, 1])
    s = node.get("scale", [1, 1, 1])
    t = node.get("translation", [0, 0, 0])
    r = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    if "matrix" in node:
        return [[node["matrix"][c * 4 + i] for c in range(4)] for i in range(4)]
    return [[r[i][c] * s[c] for c in range(3)] + [t[i]] for i in range(3)] + [[0, 0, 0, 1]]


def multiply(a: list, b: list) -> list:
    return [[sum(a[i][k] * b[k][c] for k in range(4)) for c in range(4)] for i in range(4)]


class Body:
    def __init__(self, identifier: str):
        self.path = ASSETS / (identifier + ".glb.gz")
        data = gzip.decompress(self.path.read_bytes())
        size = struct.unpack_from("<I", data, 12)[0]
        self.doc = json.loads(data[20:20 + size])
        binary = data[28 + size:]
        doc = self.doc
        self.views = [binary[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
                      for v in doc["bufferViews"]]
        meshes = [m for m in doc["meshes"] if m["name"] == identifier + "_body"]
        if len(meshes) != 1 or len(meshes[0]["primitives"]) != 1:
            raise ValueError("Cuerpo inesperado: " + identifier)
        self.primitive = meshes[0]["primitives"][0]
        attributes = self.primitive["attributes"]
        accessors = [doc["accessors"][attributes[name]] for name in LAYOUT]
        self.vertex_view = accessors[0]["bufferView"]
        for name, accessor in zip(LAYOUT, accessors):
            offset, kind, _ = LAYOUT[name]
            if (accessor["bufferView"] != self.vertex_view or accessor.get("byteOffset", 0) != offset
                    or accessor["componentType"] != kind):
                raise ValueError(f"Formato de vértice inesperado: {identifier} {name}")
        if doc["bufferViews"][self.vertex_view].get("byteStride") != STRIDE:
            raise ValueError("Paso de vértice inesperado: " + identifier)
        if sum(a.get("bufferView") == self.vertex_view for a in doc["accessors"]) != len(LAYOUT):
            raise ValueError("El bloque de vértices está compartido: " + identifier)
        raw = self.views[self.vertex_view]
        count = accessors[0]["count"]
        self.records = [bytes(raw[i * STRIDE:(i + 1) * STRIDE]).ljust(STRIDE, b"\0") for i in range(count)]
        indices = doc["accessors"][self.primitive["indices"]]
        fmt = {5123: "H", 5125: "I"}[indices["componentType"]]
        self.indices = struct.unpack_from(f"<{indices['count']}{fmt}", self.views[indices["bufferView"]],
                                          indices.get("byteOffset", 0))
        # Matriz que devuelve las coordenadas cuantizadas a metros.
        node = next(n for n in doc["nodes"] if n.get("mesh") is not None
                    and doc["meshes"][n["mesh"]] is meshes[0])
        skin = doc["skins"][node["skin"]]
        self.joints = [doc["nodes"][i]["name"] for i in skin["joints"]]
        parent = {c: i for i, n in enumerate(doc["nodes"]) for c in n.get("children", [])}
        joint = skin["joints"][0]
        world = matrix(doc["nodes"][joint])
        while joint in parent:
            joint = parent[joint]
            world = multiply(matrix(doc["nodes"][joint]), world)
        inverse = doc["accessors"][skin["inverseBindMatrices"]]
        values = struct.unpack_from("<16f", self.views[inverse["bufferView"]], inverse.get("byteOffset", 0))
        self.dequantize = multiply(world, [[values[c * 4 + i] for c in range(4)] for i in range(4)])
        d = self.dequantize
        if any(abs(d[i][c]) > 1e-5 for i in range(3) for c in range(3) if i != c):
            raise ValueError("La escala del cuerpo incluye un giro: " + identifier)
        self.points = [self.metres(r) for r in self.records]
        self.uvs = [tuple(v / 65535 for v in struct.unpack_from("<2H", r, 20)) for r in self.records]

    def metres(self, record: bytes) -> tuple:
        d = self.dequantize
        q = [v / 32767 for v in struct.unpack_from("<3h", record, 4)]
        return tuple(d[i][i] * q[i] + d[i][3] for i in range(3))

    def head(self) -> list:
        """Triángulos de la pieza conectada que contiene el punto más alto."""
        keys: dict = {}
        weld = [keys.setdefault(tuple(round(c, 4) for c in p), i) for i, p in enumerate(self.points)]
        root = list(range(len(self.points)))

        def find(x: int) -> int:
            while root[x] != x:
                root[x] = root[root[x]]
                x = root[x]
            return x

        triangles = [self.indices[i:i + 3] for i in range(0, len(self.indices), 3)]
        for a, b, c in triangles:
            root[find(weld[b])] = find(weld[a])
            root[find(weld[c])] = find(weld[a])
        top = max(range(len(self.points)), key=lambda i: self.points[i][1])
        group = find(weld[top])
        return [t for t in triangles if find(weld[t[0]]) == group]


def fit(target: Body, donor: Body) -> list:
    """Escala y traslado por eje que llevan la cabeza donante sobre la recortada."""
    grid: dict = {}
    for i in {v for t in donor.head() for v in t}:
        u, v = donor.uvs[i]
        grid.setdefault((int(u * 100), int(v * 100)), []).append(i)
    pairs = []
    for i in {v for t in target.head() for v in t}:
        u, v = target.uvs[i]
        near = [k for dx in (-1, 0, 1) for dy in (-1, 0, 1)
                for k in grid.get((int(u * 100) + dx, int(v * 100) + dy), [])]
        if near:
            k = min(near, key=lambda k: math.dist(target.uvs[i], donor.uvs[k]))
            if math.dist(target.uvs[i], donor.uvs[k]) < .0006:
                pairs.append((i, k))
    if len(pairs) < 100:
        raise ValueError("Muy pocos puntos comunes para ajustar la cabeza")
    for _ in range(2):
        axes = []
        for axis in range(3):
            x = [donor.points[k][axis] for _, k in pairs]
            y = [target.points[i][axis] for i, _ in pairs]
            mx, my = sum(x) / len(x), sum(y) / len(y)
            scale = sum((a - mx) * (b - my) for a, b in zip(x, y)) / sum((a - mx) ** 2 for a in x)
            axes.append((scale, my - scale * mx))
        error = {p: math.dist(target.points[p[0]],
                              [axes[a][0] * donor.points[p[1]][a] + axes[a][1] for a in range(3)])
                 for p in pairs}
        pairs = [p for p in pairs if error[p] < .002]
    residual = sorted(error[p] for p in pairs)
    if residual[len(residual) // 2] > .001 or any(abs(s - 1) > .1 for s, _ in axes):
        raise ValueError("La cabeza donante no coincide con el modelo")
    return axes


def unit(values: list) -> list:
    length = math.sqrt(sum(v * v for v in values)) or 1
    return [round(v / length * 32767) for v in values]


def repair(identifier: str, donor_id: str) -> bytes | None:
    target, donor = Body(identifier), Body(donor_id)
    old_head = target.head()
    if len(old_head) >= COMPLETE_HEAD_TRIANGLES:
        return None
    if target.joints != donor.joints:
        raise ValueError("Los esqueletos no usan el mismo orden de huesos")
    axes = fit(target, donor)
    removed = {tuple(t) for t in old_head}
    kept = [t for t in (target.indices[i:i + 3] for i in range(0, len(target.indices), 3))
            if tuple(t) not in removed]
    records: list = []
    renumber: dict = {}

    def add(key, record) -> int:
        if key not in renumber:
            renumber[key] = len(records)
            records.append(record)
        return renumber[key]

    indices = [add(("own", i), target.records[i]) for t in kept for i in t]
    d = target.dequantize
    for triangle in donor.head():
        for i in triangle:
            record = bytearray(donor.records[i])
            point = [axes[a][0] * donor.points[i][a] + axes[a][1] for a in range(3)]
            quantized = [max(-32767, min(32767, round((point[a] - d[a][3]) / d[a][a] * 32767))) for a in range(3)]
            struct.pack_into("<3h", record, 4, *quantized)
            normal = struct.unpack_from("<3h", record, 12)
            struct.pack_into("<3h", record, 12, *unit([normal[a] / axes[a][0] for a in range(3)]))
            tangent = struct.unpack_from("<3h", record, 24)
            struct.pack_into("<3h", record, 24, *unit([tangent[a] * axes[a][0] for a in range(3)]))
            indices.append(add(("donor", i), bytes(record)))

    doc = target.doc
    views = list(target.views)
    views[target.vertex_view] = b"".join(records)
    for name in LAYOUT:
        accessor = doc["accessors"][target.primitive["attributes"][name]]
        accessor["count"] = len(records)
        if "min" in accessor:
            rows = [struct.unpack_from("<" + LAYOUT[name][2], r, LAYOUT[name][0]) for r in records]
            accessor["min"] = [min(column) for column in zip(*rows)]
            accessor["max"] = [max(column) for column in zip(*rows)]
    wide = len(records) > 65535
    views.append(struct.pack(f"<{len(indices)}{'I' if wide else 'H'}", *indices))
    doc["bufferViews"].append({"buffer": 0, "byteLength": 0, "target": 34963})
    accessor = doc["accessors"][target.primitive["indices"]]
    accessor.update(bufferView=len(views) - 1, byteOffset=0, count=len(indices),
                    componentType=5125 if wide else 5123)
    accessor.pop("min", None)
    accessor.pop("max", None)

    binary = bytearray()
    for view, data in zip(doc["bufferViews"], views):
        binary.extend(b"\0" * (-len(binary) % 4))
        view["byteOffset"] = len(binary)
        view["byteLength"] = len(data)
        binary.extend(data)
    binary.extend(b"\0" * (-len(binary) % 4))
    doc["buffers"][0]["byteLength"] = len(binary)
    text = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    text += b" " * (-len(text) % 4)
    total = 28 + len(text) + len(binary)
    return (struct.pack("<4sII", b"glTF", 2, total) + struct.pack("<I4s", len(text), b"JSON") + text
            + struct.pack("<I4s", len(binary), b"BIN\0") + bytes(binary))


def main() -> None:
    manifest = ASSETS / "specifications.json"
    source = manifest.read_text(encoding="utf-8")
    specifications = json.loads(source)
    for identifier, donor in REPAIRS.items():
        glb = repair(identifier, donor)
        if glb is None:
            print(identifier, "ya está completo")
            continue
        (ASSETS / (identifier + ".glb.gz")).write_bytes(gzip.compress(glb, 9, mtime=0))
        entry = next(m for m in specifications["characters"] if m["id"] == identifier)
        for key, value in (("bytes", len(glb)), ("sha256", hashlib.sha256(glb).hexdigest())):
            source = source.replace(json.dumps(entry[key]), json.dumps(value), 1)
        print(identifier, "reparado con", donor)
    manifest.write_text(source, encoding="utf-8")


if __name__ == "__main__":
    main()
