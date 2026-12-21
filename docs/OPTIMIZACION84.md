# Etapa 84 — Herramientas y optimización para 30/60 FPS fijos

Meta de Lenner: 60 o 30 FPS **fijos, sin tirones**, en su ZTE Nubia Neo 2 5G
(pantalla 120 Hz). Un 30 fijo se siente mejor que oscilar 25–60 y calienta
menos el teléfono, así que el objetivo por defecto sigue siendo 30; 45 y 60
quedan elegibles en Opciones → Imagen y fluidez.

## Herramientas investigadas (qué desglosa cada una)

| Herramienta | Qué desglosa | Uso en ALTEPETL |
|---|---|---|
| Babylon Inspector + Performance Profiler (Statistics) | FPS, draw calls, mallas activas, tiempo por cuadro en el tiempo | Ya hay diagnóstico propio (Medir 15 segundos); Inspector solo en desarrollo, no se embarca |
| Spector.js (BabylonJS) | Cada llamada WebGL de un cuadro: draws, shaders, texturas, estado | Para cazar draws redundantes en una captura de cuadro |
| Chrome DevTools Performance | Flame chart JS/render/GPU, GC, long tasks | Detectó el patrón: escaneos largos en plena partida |
| Docs Babylon "Optimizing Your Scene" | freezeWorldMatrix/material.freeze, thin instances, skipPointerMovePicking, hardware scaling, SceneOptimizer | Aplicado: picking, scaling, pacing; freeze/instancias ya venían de etapas 75–83 |
| gltf-transform / gltfpack / KTX-Software | Geometría y texturas GLB, KTX2/Basis (VRAM) | Instalados; KTX2 sigue bloqueado por el transcodificador WASM en el HTML único |
| Lighthouse | Carga/PWA | Ya instalado; no mide FPS de juego |

Fuentes: doc.babylonjs.com/features/featuresDeepDive/scene/optimize_your_scene ·
doc.babylonjs.com/legacy/inspector/performanceProfiler ·
forum.babylonjs.com (best practices low-end) · guías móviles Babylon
(hardware scaling, presupuesto móvil 100–300 draw calls a 60 FPS).

## Diagnóstico (por qué se trababa en v83)

1. **Sin tope de FPS en pantalla 120 Hz**: el bucle renderizaba cada RAF
   (hasta 120/s), saturando GPU y calentando; al bajar por calor, tirones.
2. **Resolución base excesiva**: calidad media renderizaba al 150% de los
   píxeles CSS (`1/min(dpr,1.5)`), y el gobernador tardaba ~10 s en bajar
   (decisión cada 1.5 s, pasos de 0.05, piso 50%) y se **reseteaba durante
   el streaming**, justo cuando más se traba.
3. **Postproceso con MSAA** (nitidez, 2 muestras en media) sobre un motor ya
   con antialias, y anisotropía 8 en todas las texturas repetidas.
4. **Árboles PNG alfa con translucidez PBR** (subSurface) y recibiendo
   sombras: shader caro en cada píxel de copa.
5. **Lista de sombras**: escaneo de ~10.000 mallas con regex cada 0.65 s.
6. **Optimizadores en reposo forzados** a los 18/30/42/54 s con
   `requestIdleCallback({timeout:6000})`: escaneos/fusiones en plena partida.
7. `camera.maxZ=1100` con niebla hasta ~330; picking por movimiento activo
   pese a input propio.

Cuello estructural que queda: ~1.300–1.700 draw calls según zona (medido en
etapas 75–81), muy por encima del presupuesto móvil de 100–300 a 60 FPS.
Por eso 60 fijos no se prometen sin bajar draw calls de raíz (fusionar/
instanciar casas y detalle por supercelda); 30 fijos es la meta realista hoy.

## Cambios v84

- **Pacing fijo** 30/45/60 según objetivo: no renderizar por encima; sin
  ráfagas de recuperación tras un cuadro largo.
- **Gobernador rápido**: decisión cada 0.7 s, paso proporcional (hasta
  0.28), piso 42%, techo 120% si sobra, sin reset por streaming, arranque
  móvil sostenible (85% a 30 FPS, 78% a 45, 68% a 60) y sube solo si hay
  holgura sostenida.
- **Escala base**: media = 100% CSS (antes 150%), baja 1.55, alta tope 1.75×.
- Nitidez sin MSAA extra en media; anisotropía 4 en media.
- Árboles cruzados sin translucidez y sin recibir sombras.
- Lista de sombras con caché (reusar si se movió <10 m y pasaron <2.2 s).
- Optimizadores idle: nunca conduciendo ni con el gobernador bajo presión,
  sin timeout forzado.
- `skipPointerMovePicking=true`, `camera.maxZ=420`.

## Verificación

- `node tests/etapa84-fps.cjs` (incluye simulación del gobernador).
- Build completa + prueba en navegador pantalla de teléfono.
- FPS real: solo el ZTE de Lenner lo certifica (Opciones → Medir 15 s).
