# Memoria (v98 y v99)

## Dónde se iba la memoria (v98, proceso de la página, memory-infra de Chromium)
ArrayBuffers (datos de modelos) ~336 MB, JavaScript ~387 MB, malloc ~233 MB, copia de buffers WebGL ~223 MB, lienzos ~74 MB.

## Cambios
v98
- Sectores: los bloques estáticos lejanos se descargan y se recrean al acercarse, con anticipación según la dirección (`sectoresPaso98`). Se cargan a menos de radio+30 m y se descargan a más de radio+65 m.
- Las casas de origen ya fusionadas se destruyen en modo ligero.
- Se restauraron texturas y paredes originales.

v99 (`0396-shadow-list42.js`)
- Normales en 8 bits, colores en 16 bits, índices en 16 bits cuando caben.
- Se sueltan ~1 millón de puntos duplicados que solo usa el cálculo de disparos (se rehacen al disparar).
- Los lienzos de letreros ya subidos a la gráfica se liberan; queda un PNG por si se reinicia la gráfica.
- Fuga corregida: las zonas recargadas en v98 se volvían a pintar y copiaban material y texturas en cada visita (también podía cambiar el color de una casa).

## Medición (Chromium sin GPU, 844x390, punto de inicio, tras unir bloques y GC; una corrida por versión)
| | v97 | v98 | v99 |
|---|---|---|---|
| Proceso de la página (RSS) | 1250 MB | 1229 MB | 967 MB |
| Proceso gráfico (RSS, emulado) | 1327 MB | 1403 MB | 1413 MB |
| JavaScript (heap) | 386 MB | 371 MB | 298 MB |
| ArrayBuffers | 342 MB | 332 MB | 258 MB |
| Geometría CPU / GPU | 335 / 323 MB | 277 / 267 MB | 200 / 196 MB |
| Texturas GPU (estimado) | 180 MB | 287 MB | 290 MB |

Fuga, texturas tras cada vuelta completa: antes 745 → 922 → 1066; ahora 668 → 731 → 731 → 734.

No son cifras del teléfono.

## Limitaciones
- La meta de 400-600 MB NO se alcanzó.
- El pico durante el arranque sigue alto: la ciudad entera se construye al iniciar.
- Los sectores y el compactado terminan de actuar un rato después de entrar al juego.
- Peatones y vehículos no usan sectores. No hay compresión de texturas para GPU.
- Si el teléfono reinicia la gráfica, la ciudad no se vuelve a dibujar (ya pasaba antes; hay que recargar la página).
- No se probó en un teléfono real.

## Siguientes pasos
1. Construir la ciudad por sectores desde el arranque (cambio grande; baja el pico).
2. Compresión de texturas para GPU.
3. Crear animaciones solo para peatones cercanos.
4. Recuperar el juego tras un reinicio de la gráfica.
