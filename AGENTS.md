# AGENTS.md — ALTEPETL-505 / Nagua City

Guía obligatoria para cualquier agente de IA o persona que trabaje en este
repositorio. El detalle completo está en
[docs/GUIA_AGENTES.md](docs/GUIA_AGENTES.md); leelo antes de tocar código.

## Qué es

- Juego de mundo abierto en Managua (Nicaragua), motor Babylon.js, pensado
  para teléfono Android gama media (ZTE Nubia Neo 2 5G). El dueño es Lenner.
- Repositorio público: https://github.com/lennersanchez45-web/ALTEPETL-505
- Juego publicado: https://lennersanchez45-web.github.io/ALTEPETL-505/
- Rama de entrega: `main` (sin force-push). Versión publicada: **v77**.

## Primero: Git LFS o no hay juego

El HTML base `Managua_Del_taller_al_lago(1).html` (183.609.281 bytes) vive
en Git LFS. Sin Git LFS solo verás un puntero de 134 bytes y nada compila.

```sh
git lfs install
git clone https://github.com/lennersanchez45-web/ALTEPETL-505.git
cd ALTEPETL-505
git lfs pull
```

Verificación: el archivo debe pesar 183.609.281 bytes y su SHA-256 debe ser
`a6c43bcea9fe04e0f227496969dd713b226525b24b914b9bfe3d173683a06e2e`.

## Reconstruir y ejecutar

Pipeline real (el mismo del CI en `.github/workflows/pages-pwa.yml`):

```sh
python3 scripts/build_modular.py --output dist/Managua-portable.html
python3 scripts/package_original_v4.py --source dist/Managua-portable.html --output dist/Managua-v4.html
mv dist/Managua-v4.html dist/Managua-portable.html
python3 scripts/compress_textures.py dist/Managua-portable.html   # requiere Pillow
python3 scripts/build_pwa.py --game dist/Managua-portable.html --output dist/site
python3 -m http.server 8000 --directory dist/site
```

La salida modular sola NO arranca («Faltan los 16 modelos V4»): hay que
pasar por `package_original_v4.py`. Prueba rápida de módulos:
`node tests/module-source.cjs`.

## Reglas que no se rompen

1. Nunca bajar la calidad visual para optimizar. Fluidez y calidad suben juntas.
2. Siempre de día, luz natural clara, colores naturales. Nada low-poly,
   nada esferas feas, nada cuadrado feo.
3. Nada dentro de la carretera: árboles, objetos y negocios van en acera
   o tierra, como el mundo real.
4. No copiar nada de la competencia Nicaragua Roleplay / NicaStar Games.
5. Animales y modelos nuevos se enseñan en foto y Lenner los aprueba antes
   de integrarlos.
6. No afirmar que algo funciona sin probarlo en navegador con captura o
   medición. Si la captura de Lenner contradice tu reporte, su pantalla manda.
7. Calle clara granulizada y viva, texturas no repetitivas. Vegetación
   natural, árboles solo a los lados en tierra.
8. Cámara suavecita, no dura, sin mareo.
9. Nada se publica roto: tests en verde, versión visible actualizada
   (v78, v79…) y botón de actualización funcionando.
10. No subir secretos, claves ni tokens al repositorio. Es público.

## Cómo se trabaja

- Por etapas numeradas: una mejora por etapa, probar, capturar/medir,
  subir a `main` sin force-push y verificar que Pages sirva la versión nueva
  (`version.json` en el sitio publicado).
- Antes de publicar, revisar ramas y commits recientes: puede haber otro
  agente trabajando en su propia rama. No pisar ni fusionar trabajo ajeno
  sin revisarlo y sin que Lenner lo pida.
- Editar el código en `game/src/` y `game/styles/` (ver
  [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)), nunca el bloque
  `appSource` del HTML a mano. El HTML base de LFS no se modifica.
- Prioridad: 1) rendimiento medido, 2) realismo, 3) animaciones.
- Estado y plan: [docs/PLAN_ESTUDIO.md](docs/PLAN_ESTUDIO.md) y
  [docs/GUIA_AGENTES.md](docs/GUIA_AGENTES.md).
