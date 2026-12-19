# Guía para agentes — ALTEPETL-505 / Nagua City

Este documento existe para que cualquier agente de IA (o persona) pueda
abrir el proyecto, reconstruirlo y seguir trabajando sin perder contexto.
El repositorio es **público a propósito**, por decisión de Lenner, el dueño.

- Repositorio: https://github.com/lennersanchez45-web/ALTEPETL-505
- Juego publicado: https://lennersanchez45-web.github.io/ALTEPETL-505/
- Rama de entrega: `main`. Versión publicada al escribir esto: **v77**
  (commit `1089e01`). La versión visible en el juego es `⟳ v77` y
  `version.json` del sitio confirma la build servida.

## 1. Clonar con Git LFS (paso crítico)

El archivo base `Managua_Del_taller_al_lago(1).html` pesa
**183.609.281 bytes** y está almacenado con Git LFS (ver `.gitattributes`).
Si clonás sin Git LFS, ese archivo será un puntero de texto de 134 bytes y
el juego no compilará ni arrancará. No es un archivo vacío ni corrupto:
es el puntero LFS.

```sh
# Instalar Git LFS primero (https://git-lfs.com), luego:
git lfs install
git clone https://github.com/lennersanchez45-web/ALTEPETL-505.git
cd ALTEPETL-505
git lfs pull
```

Verificación obligatoria antes de trabajar:

```sh
wc -c "Managua_Del_taller_al_lago(1).html"        # 183609281
sha256sum "Managua_Del_taller_al_lago(1).html"    # a6c43bcea9fe04e0f227496969dd713b226525b24b914b9bfe3d173683a06e2e
git lfs status                                     # limpio
```

Si el tamaño es 134 bytes, falta `git lfs pull`. No reemplaces el archivo,
no lo reconstruyas desde cero y no inventes su contenido: recuperalo de LFS.

## 2. Reconstruir el juego

El código fuente editable vive en `game/src/` y `game/styles/`, con el
orden de ensamblado en `game/manifest.json`
(ver [ARQUITECTURA.md](ARQUITECTURA.md)). El pipeline completo es el del
CI (`.github/workflows/pages-pwa.yml`):

```sh
python3 scripts/build_modular.py --output dist/Managua-portable.html
python3 scripts/package_original_v4.py --source dist/Managua-portable.html --output dist/Managua-v4.html
mv dist/Managua-v4.html dist/Managua-portable.html
node tests/module-source.cjs dist/Managua-portable.html
python3 scripts/compress_textures.py dist/Managua-portable.html   # Pillow
python3 scripts/build_pwa.py --game dist/Managua-portable.html --output dist/site
python3 scripts/add_radio.py
```

Aviso importante: la salida de `build_modular.py` **sola no arranca**
(muestra «Faltan los 16 modelos V4»). Hay que empaquetar los modelos con
`package_original_v4.py` antes de probar. El portable final verificado
pesa unos 134 MB antes de comprimir texturas.

## 3. Ejecutar localmente

```sh
python3 -m http.server 8000 --directory dist/site
# Abrir http://127.0.0.1:8000/ en un navegador (viewport de teléfono)
```

Arranque correcto = título «Managua · Del taller al lago» y estado
«Todo listo. Entrá a la ciudad.». En un navegador sin GPU (SwiftShader)
el arranque puede tardar minutos; eso no certifica FPS en el teléfono
real de Lenner (ZTE Nubia Neo 2 5G, Android 13).

## 4. Pruebas

- Módulos: `node tests/module-source.cjs`
- Por etapa: `node tests/etapaNN.cjs` (hay etapa57…etapa77).
- El CI corre además pruebas de arranque, PWA y navegador; si tu cambio
  rompe una prueba, se arregla la causa o se actualiza la prueba con
  justificación en el mensaje de commit, nunca se silencia a ciegas.

## 5. Estado del juego (v77)

Ya existe y no se debe dañar ni duplicar:

- Mundo: centro de Managua, Avenida Nicaragua, puerto, lago, aeropuerto,
  Barrio Sandino, Barrio La Quebrada (casas de pueblo con curvas) y
  Hacienda La Quebrada al lado del barrio, en tierra.
- Historia «Cuando vuelve la luz» (6 capítulos), guía de primeros
  10 minutos, rotación anti-farmeo de comisiones.
- Policía vehicular con persecución y multas; armas (pistola, fusil,
  escopeta, machete, bazooka, mochila) con daño, colisiones y sonidos libres.
- 14 negocios de Managua con rótulos propios, señalización vial,
  identidad managua (ver [IDENTIDAD_MANAGUA.md](IDENTIDAD_MANAGUA.md)).
- 35 animales animados (gallo, gallinas, perros, vacas, cerdos en barrios
  rurales; solo perros callejeros en el centro) y ganado en la hacienda.
- 12 vehículos nuevos aprobados en foto (moto delivery con caja
  «NAGUA DELIVERY», taxi, microbús, pickups, SUV, etc.) con ruedas que
  ruedan/giran, tráfico y reparto delivery que paga C$80–150.
- Piruetas de moto (caballito y stoppie), cámara suave, actualización
  por versión con botón visible.

Problemas conocidos / siguiente trabajo:

- Rendimiento pesado: ~1.500 draw calls en el centro (1.400–1.900 según
  zona), ~1,4 M de triángulos. Siguiente cuello: plantas de jardines
  instanciadas y ~1.261 materiales. KTX2 sin aplicar (falta alojar el
  transcodificador WASM de Babylon). FPS en el ZTE sin certificar.
- Árboles de la hacienda son tarjetas de hoja, no foto-realistas.
- Ganado de la hacienda quieto, sin animación propia ahí.
- Modo Historia / Modo Normal: anotado en
  [PLAN_ESTUDIO.md](PLAN_ESTUDIO.md), no implementado; no adelantarlo
  sin que Lenner lo pida.
- Intro «LK Studio IA» (negro y blanco, 3D): producida y mostrada a
  Lenner, pendiente de su aprobación; no integrarla sin su sí.

## 6. Reglas de Lenner (no negociables)

1. Nunca bajar la calidad visual para optimizar.
2. Siempre de día, luz natural clara, colores naturales. Nada low-poly,
   nada esferas feas, nada cuadrado feo.
3. Nada dentro de la carretera: todo en acera o tierra, como el mundo real.
4. No copiar nada de Nicaragua Roleplay / NicaStar Games (ni identidad,
   ni cédula, ni paquetes, ni diseño).
5. Animales y modelos nuevos: foto primero, aprobación de Lenner después.
6. Probar antes de afirmar; si su captura contradice tu reporte, manda
   su pantalla.
7. Calle clara granulizada, texturas no repetitivas, vegetación natural
   solo a los lados en tierra.
8. Cámara suavecita, no dura, sin mareo.
9. Nada se publica roto: tests en verde y versión visible actualizada.
10. Presupuesto cero: nada de servicios pagos sin autorización explícita.

## 7. Coordinación entre agentes

- Trabajar por etapas numeradas (la siguiente sería la 78), una mejora
  por etapa, con medición o captura de evidencia.
- Antes de publicar en `main`, revisar ramas y commits recientes: otro
  agente puede estar trabajando en su propia rama (p. ej. mediciones de
  rendimiento). No pisar, no fusionar ni borrar trabajo ajeno sin
  revisarlo y sin que Lenner lo pida. Nunca force-push a `main`.
- Al publicar, subir la versión visible en `scripts/build_pwa.py`
  (`version = "vNN"`) y verificar que Pages sirva esa versión en
  `https://lennersanchez45-web.github.io/ALTEPETL-505/version.json`.
- Reportar en español simple: qué cambió, números antes/después si es
  rendimiento, y qué falta confirmar en el teléfono de Lenner.
- Este repositorio es público: nunca subir claves, tokens, contraseñas
  ni datos personales. Los sonidos/modelos de terceros deben tener
  licencia libre verificada y registrada (hay `LICENCIAS.md` por carpeta).
