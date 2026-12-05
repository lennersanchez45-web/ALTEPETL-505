"use strict";
/* Bloque 13 revertido: Lenner no quiere bajar calidad. La resolución
   automática conserva su piso original del 85 % y el filtrado anisotrópico
   sigue en 8 en todas las calidades. Prueba pura, sin LFS ni navegador. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const FrameBudget35 = new Function(
  fs.readFileSync(path.join(root, "game/src/engine/0239-frame-budget35.js"), "utf8") +
    ";return FrameBudget35;"
)();

function feed(controller, ms, frames, startAt, target = 30) {
  let now = startAt;
  const decisions = [];
  for (let i = 0; i < frames; i++) {
    now += ms;
    const ratio = controller.observe(ms, now, target);
    if (ratio !== null) decisions.push({ at: now, ratio });
  }
  return { now, decisions };
}

// Carga severa sostenida: baja solo hasta el piso original .85, nunca a .65.
{
  const c = new FrameBudget35();
  c.reset(0);
  const { decisions } = feed(c, 100, 600, 0);
  assert.ok(decisions.length >= 3, "debe decidir bajo carga severa");
  assert.equal(c.ratio, 0.85, "piso original de resolución");
  assert.ok(decisions.every((d) => d.ratio >= 0.85), "nunca bajo el piso original");
}

// Recuperación hasta el 100 % de la calidad elegida.
{
  const c = new FrameBudget35();
  c.ratio = 0.85;
  c.reset(0);
  const { decisions } = feed(c, 16, 3000, 0);
  assert.ok(decisions.length >= 1, "debe recuperar resolución");
  assert.equal(c.ratio, 1, "recupera el 100% de la calidad elegida");
}

// Sin carga no toca nada; muestras inválidas se ignoran.
{
  const c = new FrameBudget35();
  c.reset(0);
  const { decisions } = feed(c, 30, 200, 0);
  assert.equal(decisions.length, 0);
  assert.equal(c.observe(Number.NaN, 99999, 30), null);
  assert.equal(c.observe(1000, 99999, 30), null);
}

// La anisotropía no se recorta fuera de calidad alta.
const qualitySource = fs.readFileSync(
  path.join(root, "game/src/rendering/0272-install-quality38.js"),
  "utf8"
);
assert.match(qualitySource, /anisotropicFilteringLevel=Math\.min\(8,/);
assert.doesNotMatch(qualitySource, /quality==='high'\?8:4/);

console.log(JSON.stringify({
  block: 13,
  scope: "quality reduction reverted; original resolution floor and anisotropy preserved",
  severeLoadFloor: 0.85,
  passed: true,
}));
