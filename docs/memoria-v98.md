# Memoria v98

## Cambios
- Sectores: los bloques estáticos lejanos se descargan (mallas y buffers de GPU) y se recrean al acercarse, con anticipación según la dirección (`0396-shadow-list42.js`, `sectoresPaso98`). Se cargan a menos de radio+30 m y se descargan a más de radio+65 m.
- Las casas de origen ya fusionadas se destruyen en modo ligero (antes solo se ocultaban).
- Se restauraron las texturas originales y las paredes/techos con textura (se revierten las reducciones de v94 y v97).

## Medición (Chromium sin GPU, 844x390, punto de inicio, tras unir bloques y GC; una corrida por versión)
| | v97 | v98 |
|---|---|---|
| Proceso de la página (RSS) | 1250 MB | 1229 MB |
| Proceso gráfico (RSS, emulado) | 1327 MB | 1403 MB |
| JS heap | 386 MB | 371 MB |
| ArrayBuffers | 342 MB | 332 MB |
| Mallas | 6102 | 4762 |
| Geometría CPU / GPU | 335 / 323 MB | 277 / 267 MB |
| Texturas GPU (estimado) | 180 MB | 287 MB |

No son cifras del teléfono.

## Limitaciones
- La meta de 400-600 MB NO se alcanzó. La RAM total casi no cambió.
- El pico inicial no baja: la ciudad entera se construye al arrancar.
- Los sectores empiezan a descargarse solo cuando termina la unión de bloques.
- Los datos de geometría siguen en RAM; peatones y vehículos no usan sectores.
- No hay compresión de texturas para GPU.

## Siguientes pasos
1. Buscar texturas duplicadas y compartirlas.
2. Crear animaciones solo para peatones cercanos (1677 grupos hoy).
3. Construir la ciudad por sectores desde el arranque (cambio grande).
