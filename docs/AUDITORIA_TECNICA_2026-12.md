# Auditoría técnica de Nagua City — 19 de diciembre de 2026

## Alcance y limitaciones reproducibles

Auditoría de estructura, configuración de construcción, fuentes modulares, historial disponible y pruebas locales. No se pudo inspeccionar ni ejecutar el HTML jugable completo: `Managua_Del_taller_al_lago(1).html` contiene únicamente un puntero Git LFS (134 bytes; objeto declarado de 183.609.281 bytes) y el entorno no tiene instalado `git-lfs`. Por ello no se afirma que el juego arranque en navegador ni que se hayan medido FPS, memoria gráfica o rendimiento en Android. La construcción de `scripts/build_modular.py` se detiene expresamente con “Descargá el archivo real de Git LFS”.

## Inventario y arquitectura

- Código modular en `game/src/` y `game/styles/`, ensamblado según `game/manifest.json`; recursos V4 y modelos optimizados en `game/`.
- Parches históricos de construcción en `performance/` y `physics/`; portal PWA en `web/`; 101 archivos de prueba CJS.
- La construcción del juego exige el HTML base LFS para componer y validar `appSource`. No existe salida `dist/` en el checkout limpio.
- La suite incorpora pruebas con distintos prerrequisitos: pruebas modulares autocontenidas, pruebas que leen el HTML LFS y pruebas que esperan productos previos en `dist/`. `scripts/run-tests.cjs` actualmente las mezcla en una sola batería, por lo que un fallo global no equivale a una regresión única del código.

## Comprobaciones ejecutadas

1. `python3 -m py_compile scripts/*.py`: correcta.
2. `node scripts/run-tests.cjs`: 65 pasaron y 19 fallaron (84 incluidas; se excluyen `html-script.cjs` y `module-source.cjs`). Resultados detallados más abajo.
3. `python3 scripts/build_modular.py`: bloqueada por la ausencia del HTML real de LFS; no produjo juego verificable.
4. `node tests/module-source.cjs`: sin errores, pero devuelve código de salida cero sin salida útil al no hallar `dist/Managua.html`; no debe contarse como validación del bundle existente.
5. Estado Git al iniciar limpio. No se hicieron modificaciones al runtime: faltan el recurso fuente y una reproducción visual que permitan validar con seguridad cambios de comportamiento.

### Fallos y clasificación observada

- 14 casos dependen de `appSource`, `asset-babylon`, `asset-vehicles` o de `dist/` ausentes; su error inmediato es el puntero LFS o la falta de artefacto, no evidencia directa de defecto runtime.
- `etapa58.cjs`: verifica el literal `-.24`, mientras que `game/src/vehicles/0005-driving.js` contiene `-.30` para el ángulo de stoppie. La intención conductual de la prueba no se valida: la aserción textual está desfasada respecto a la fuente actual.
- `overpass-two-levels.cjs`: busca literalmente `sameLevel=snapshots.filter` en `0116-step-traffic25.js`; el código obtiene los vehículos mediante `trafficLevel25` y `level.vehicles`. La prueba está acoplada a una implementación anterior; su error no demuestra por sí solo que la separación vertical falle.
- `performance-block13.cjs`: espera un valor anisotrópico distinto del fuente actual. Hay además documentación que afirma “8” y el fallo muestra una implementación con tope 16 en calidad alta. Requiere resolver cuál política vigente es la correcta y alinear fuente, prueba y documentación; no se cambió calidad automáticamente.
- `performance-block14.cjs`: el objeto falso de prueba no implementa `getVerticesDataKinds`, que invoca `mergeDetail23`. Debe actualizarse el fixture al contrato del motor antes de inferir un fallo del motor.
- `v4-traffic-and-animation.cjs`: falla con 2 en lugar de 1 en una comprobación de sombra dentro de un escenario de cuadros de 0,5 s. Requiere aislar si el doble conteo viene del tick grande o del fixture; no se atribuye ni se oculta como resuelto.
- Los otros fallos de rendimiento/vehículos necesitan el arte LFS y/o bundles generados para una conclusión causal.

## Riesgos y plan priorizado

### P0 — Restaurar la fuente jugable

Instalar/configurar Git LFS en el entorno y recuperar el objeto base exacto; verificar el OID SHA-256 `a6c43bcea9fe04e0f227496969dd713b226525b24b914b9bfe3d173683a06e2e`. Compilar `build_modular.py`, revisar que la base pasa el hash exigido y producir `dist/Managua.html`. Sin esto, no se puede demostrar que cambios al código lleguen al juego distribuido.

### P1 — Hacer la validación fiable

Separar las pruebas en grupos por prerrequisito (fuentes independientes, build LFS, navegador, artefactos V4); hacer que `module-source.cjs` falle claramente cuando falte el bundle en lugar de terminar silenciosamente. Reconciliar las aserciones literales de Etapa 58, viaducto y calidad con comportamiento/protocolo vigente. Añadir una comprobación de no regresión con el bundle real y la misma fixture en cada cambio.

### P2 — Resolver la regresión/fixture de simulación

Reproducir `v4-traffic-and-animation.cjs` con granularidad temporal fija y variable; confirmar una sola colisión por acción y asegurar un límite o consumo del evento independiente del tamaño de `dt`, si la prueba demuestra duplicación real. Verificar además separación de niveles del tráfico con entradas de vehículos a dos alturas, no solo inspección textual.

### P3 — Perfil de desempeño medible

Tras desbloquear el bundle, ejecutar los bloques de rendimiento y perfil de navegador existentes con build identificada por hash. Medir arranque, carga de zonas, heap, buffers/GPU, coste de actualización y llamadas de dibujo separadamente. Repetir perfiles en Android; las pruebas NullEngine/Chrome software no prueban FPS del teléfono. Mantener invariantes de geometría, animación, física y calidad.

## Cambios de fuente realizados en la pasada móvil

Sin acceder al HTML LFS ni reconstruir o ejecutar el juego, se aplicaron cambios locales de bajo riesgo a las fuentes:

- `game/src/world/0430-update-houses44.js`: selección top-N de viviendas cercanas en un recorrido, con distancias al cuadrado y sin `map`/`filter`/`sort` de toda la ciudad ni objetos temporales por edificio. Se conserva el radio, el límite de viviendas, el descarte de casas cubiertas y el orden estable ante empates; construcción, caché y retiro de geometrías mantienen sus mecanismos previos.
- `game/src/world/0085-tick-city.js`: recorridos de territorios, policías, tiendas y patrullas sin arrays intermedios, ordenamiento ni distancias calculadas repetidamente; usa comparación de distancia al cuadrado y calcula la raíz solo donde se presenta la distancia del encargo o se valida la línea de visión. Conserva los radios y efectos existentes. La emisión de luces de baliza escribe en el color existente con `scaleToRef` en vez de asignar un `Color3` nuevo por baliza y tick.
- `game/src/vehicles/0115-fleet-snapshot25.js`: snapshot de flota en un array y objetos reutilizados en lugar de generar `filter`, `map` y un objeto por vehículo en cada actualización.
- `game/src/vehicles/0369-step-fleet13.js`: los candidatos de vías se preparan una sola vez por pasada de streaming, no una vez por vehículo; se sustituyeron raíces cuadradas en comparaciones de radio y recorridos con callbacks para validar cruces y ocupación.
- `game/src/characters/0126-update-people25.js`: se reutiliza y ordena una tabla de carriles por pasada de streaming en vez de crear y ordenar ocho registros por peatón; radios de colocación y búsqueda de ocupación usan distancia al cuadrado y un bucle directo.
- `game/src/rendering/0396-shadow-list42.js`: consulta el total de vértices una sola vez por malla durante el filtro de sombras.

No se ejecutaron pruebas, verificaciones, compilaciones, juego, navegador ni emuladores en esta pasada, de acuerdo con la instrucción. Por lo tanto, estos cambios son optimizaciones estructurales razonadas a partir del código, no mejoras de FPS cuantificadas ni comportamiento confirmado en ejecución. Aún falta reconciliar las pruebas desfasadas y poder verificar el bundle; la validación queda pendiente deliberadamente.
