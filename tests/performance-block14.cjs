"use strict";
/* Bloque 14: fusionar detalles por material para eliminar llamadas de dibujo
   innecesarias sin bajar calidad. Una mata de guineo31 se crea con 15 piezas
   (33 con fruto) de 2-3 materiales; antes la fusión multimaterial dejaba una
   submesh por pieza y ahora queda una malla por material. Prueba pura con un
   Babylon simulado que registra las fusiones; no mide FPS de Android. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(
  path.join(root, "game/src/rendering/0102-merge-detail23.js"),
  "utf8"
);

function harness() {
  const merges = [];
  class MultiMaterial {}
  const B = {
    MultiMaterial,
    Mesh: {
      MergeMeshes(list, disposeSource, allow32, subclass, subdivide, multi) {
        merges.push({ list: list.slice(), disposeSource, allow32, subdivide, multi });
        return { name: "joined", material: null, parent: null, isPickable: true, receiveShadows: false };
      },
    },
  };
  const mergeDetail23 = new Function("B", source + ";return mergeDetail23;")(B);
  return { B, merges, mergeDetail23 };
}

let nextId = 1;
function piece(material, extra = {}) {
  return {
    material,
    overrideMaterialSideOrientation: null,
    isPickable: true,
    receiveShadows: false,
    getTotalVertices: () => 24,
    computeWorldMatrix() {},
    ...extra,
  };
}
function mat(name) {
  return { name, uniqueId: nextId++ };
}
function detailRoot(meshes) {
  return { getChildMeshes: () => meshes.slice(), computeWorldMatrix() {} };
}

// Mata con fruto: 1 tallo + 7 hojas + 7 nervios + 18 guineos = 33 piezas,
// 3 materiales -> 3 fusiones y 3 llamadas de dibujo en vez de 33 submeshes.
{
  const { merges, mergeDetail23 } = harness();
  const leaf = mat("leaf"), bark = mat("bark"), fruit = mat("fruit");
  const meshes = [piece(bark)];
  for (let i = 0; i < 7; i++) meshes.push(piece(leaf), piece(bark));
  for (let i = 0; i < 18; i++) meshes.push(piece(fruit));
  assert.equal(meshes.length, 33);
  const rootNode = detailRoot(meshes);
  mergeDetail23(rootNode);
  assert.equal(merges.length, 3, "una fusión por material");
  assert.deepEqual(merges.map((m) => m.list.length).sort((a, b) => a - b), [7, 8, 18]);
  assert.ok(merges.every((m) => m.disposeSource && m.allow32 && !m.subdivide && !m.multi),
    "sin multimaterial ni submeshes por pieza");
  assert.ok(merges.every((m) => new Set(m.list.map((x) => x.material)).size === 1),
    "cada grupo comparte un solo material");
}

// Las 18 matas de Sandino (install-district31): 12 sin fruto (15 piezas,
// 2 materiales) y 6 con fruto (33 piezas, 3 materiales).
const piecesBefore = 12 * 15 + 6 * 33;
const drawsAfter = 12 * 2 + 6 * 3;
assert.equal(piecesBefore, 378);
assert.equal(drawsAfter, 42);

// Piezas únicas por material no se refusionan; animadas/instancias/multimaterial
// quedan intactas.
{
  const { B, merges, mergeDetail23 } = harness();
  const a = mat("a"), b = mat("b");
  const single = piece(a);
  const instanced = piece(b, { isAnInstance: true });
  const skinned = piece(b, { skeleton: {} });
  const multi = piece(new B.MultiMaterial());
  mergeDetail23(detailRoot([single, instanced, skinned, multi]));
  assert.equal(merges.length, 0);
  assert.equal(single.isPickable, false);
  assert.equal(single.receiveShadows, true);
}

// Las plantillas de guineo modelado y árboles Sapling se fusionan por material
// antes de crear instancias, para no instanciar cada pieza suelta.
const plants = fs.readFileSync(path.join(root, "game/src/core/0259-plants37.js"), "utf8");
assert.match(plants, /mergeDetail23\(template\);template\.setEnabled\(false\)/);
const vegetation = fs.readFileSync(path.join(root, "game/src/core/0265-vegetation38.js"), "utf8");
assert.match(vegetation, /mergeDetail23\(root\);root\.setEnabled\(false\);stage38\.treeSources\.push\(root\)/);

console.log(JSON.stringify({
  block: 14,
  scope: "merge static details by material; banana draw calls estimated from code, not Android FPS",
  bananaPiecesBefore: piecesBefore,
  bananaDrawsAfter: drawsAfter,
  passed: true,
}));
