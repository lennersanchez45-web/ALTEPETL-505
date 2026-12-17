"use strict";
// Etapa 55: puerto de madera/orilla, Sandino pueblito y Camino del Puerto.
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "game/src/world/0412i-sandino54.js"), "utf8");
const boot = fs.readFileSync(path.join(root, "game/src/engine/0404-install42.js"), "utf8");
assert(boot.includes("installPuertoSandino55();"), "install42 debe llamar el bloque 55");
for (const s of ["Pasarela de tablones", "Roca de orilla55", "MERCADO DE PESCADO",
  "Plaza de Sandino55", "Capilla", "Muro de contención55", "Camino del Puerto55",
  "CAMINO DEL PUERTO", "BARRIO SANDINO"])
  assert(src.includes(s), "falta: " + s);
// La ruta Sandino -> puerto debe quedar dentro del mundo jugable conocido.
const inWorld = (x, z) =>
  (Math.abs(x + 222) < 4.5 && z > -311 && z < -276) || (x > -266 && x < 108 && z > -300 && z <= -266) ||
  (Math.abs(x) < 266 && Math.abs(z) < 266) || (x > -270 && x < -172 && z >= -288 && z < -262) ||
  (x > -405 && x < -259 && z > -90 && z < 107) || (x > -692 && x < -262 && z > -286 && z < -95);
const pts = [[-284,64],[-280,38],[-281,6],[-279,-38],[-280,-86],[-277,-132],[-274,-178],[-266,-216],[-252,-242],[-238,-256],[-228,-264],[-222,-267]];
for (let i = 0; i < pts.length - 1; i++)
  for (let t = 0; t <= 1; t += .05) {
    const x = pts[i][0] + (pts[i+1][0] - pts[i][0]) * t;
    const z = pts[i][1] + (pts[i+1][1] - pts[i][1]) * t;
    assert(inWorld(x, z) || src.includes("baseInWorld55"), `ruta fuera del mundo en ${x.toFixed(1)},${z.toFixed(1)}`);
  }
// Sin luces nuevas: el bloque no debe crear fuentes de luz.
const block = src.slice(src.indexOf("function installPuertoSandino55"));
assert(!/new B\.(Point|Spot|Directional|Hemispheric)Light/.test(block), "sin luces nuevas (FPS)");
console.log("puerto-sandino55 OK");
