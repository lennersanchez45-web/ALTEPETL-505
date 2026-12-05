"use strict";
/* Bloque 13: la resolución automática debe poder bajar lo suficiente en
   Android y activar la reducción de refresco de sombras ya existente (<.78),
   sin oscilar ni bajar del piso. Prueba pura, sin LFS ni navegador. */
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

// Carga severa sostenida (10 FPS frente a objetivo 30): baja en pasos de .10,
// cruza el umbral de sombras .78 y se detiene en el piso .65.
{
  const c = new FrameBudget35();
  c.reset(0);
  const { decisions } = feed(c, 100, 400, 0);
  assert.ok(decisions.length >= 4, "debe decidir varias veces bajo carga severa");
  assert.ok(decisions[0].ratio <= 0.9, "primer paso severo de .10");
  assert.ok(decisions.some((d) => d.ratio < 0.78), "debe activar el umbral de sombras");
  assert.equal(c.ratio, 0.65, "piso de resolución");
  assert.ok(decisions.every((d) => d.ratio >= 0.65), "nunca bajo el piso");
}

// Carga moderada: pasos suaves de .05.
{
  const c = new FrameBudget35();
  c.reset(0);
  const { decisions } = feed(c, 40, 80, 0); // p50 40ms > 33.3*1.14, < 33.3*1.45
  assert.ok(decisions.length >= 1);
  assert.equal(decisions[0].ratio, 0.95);
}

// Recuperación con histéresis: dos ventanas buenas por paso de subida.
{
  const c = new FrameBudget35();
  c.ratio = 0.65;
  c.reset(0);
  const { decisions } = feed(c, 16, 3000, 0);
  assert.ok(decisions.length >= 2, "debe recuperar resolución");
  assert.ok(decisions.every((d, i) => i === 0 || d.ratio > decisions[i - 1].ratio));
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

// La anisotropía queda acotada fuera de calidad alta.
const qualitySource = fs.readFileSync(
  path.join(root, "game/src/rendering/0272-install-quality38.js"),
  "utf8"
);
assert.match(qualitySource, /quality==='high'\?8:4/);

console.log(JSON.stringify({
  block: 13,
  scope: "adaptive resolution floor/steps and anisotropy cap; not Android FPS",
  severeLoadFloor: 0.65,
  shadowThresholdReachable: true,
  passed: true,
}));
