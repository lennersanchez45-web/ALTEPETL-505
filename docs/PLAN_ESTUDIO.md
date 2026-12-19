# ALTEPETL-505 · Plan de estudio por etapas

Objetivo: juego pequeño, funcional y divertido. Regla: cada etapa se prueba en navegador,
se captura, se sube a `main` y solo entonces se pasa a la siguiente. Día permanente,
fluidez en el ZTE de Lenner sin bajar calidad.

## Lo que ya existe (no duplicar)
- Mundo: Avenida Nicaragua, puerto, Barrio Sandino, Camino del Puerto, aeropuerto, lago.
- Movimiento, vehículos (Hilux, Land Cruiser, motos, mototaxi, caponera), lanchas, natación.
- Tiendas, entregas repetibles (C$90/140/170), economía C$, guardado parcial en localStorage.
- Combate, armas, territorios, peatones con rutinas, tráfico con semáforos.
- Policía a pie: búsqueda 0–3★, advertencia, detención, combate, memoria de última posición.
- Historia escrita «Cuando vuelve la luz»: 6 capítulos, 14 pasos, diálogos y guardado propio.
- Radio, sonido, mapa/minimapa, HUD, streaming por zonas y bloques de rendimiento 1–20.

## Etapa A — Aviones del aeropuerto ✅ (esta entrega)
Equipo de rampa, conos, calzos, carro de equipaje, sombra de contacto.
Aceptación: captura del avión de día, sin errores, sin luces nuevas.

## Etapa B — Texturas de casas según foto ✅ (esta entrega)
Teja terracota a escala fina, paredes claras desgastadas, asfalto oscuro con grano,
acera cálida, tierra seca amarillenta. Aceptación: captura de calle comparable a la foto.

## Etapa D — Historia + misiones + policía vehicular ✅ (esta entrega)
Historia reactivada con HUD, marcador, recompensa por capítulo y guardado;
patrulla que persigue con búsqueda y detiene con multa.
Aceptación: iniciar misión, completar objetivo, cobrar; subir búsqueda, persecución y detención.

## Siguientes etapas (en orden)
1. **Compras que no roben:** rifle/pala quedan poseídos al comprar; ropa visible o fuera de tienda.
   Aceptación: comprar, equipar, recargar y seguir teniéndolo; segunda compra bloqueada.
2. **Primeros 10 minutos:** objetivo inicial guiado a la primera entrega; rotación/cooldown
   de trabajos para no farmear la ruta corta. Aceptación: jugador nuevo cobra sin buscar a ciegas.
3. **Policía creíble:** uniforme distintivo, indicador de enfriamiento, arresto ≠ hospital,
   delitos por choque/robo de vehículo. Aceptación: escapar ocultándose baja estrellas claro.
4. **Guardado completo:** esquema v2 con migración; posición, equipo, vehículo y daño;
   nueva partida con confirmación. Aceptación: recargar restaura todo lo acordado.
5. **Mapa útil:** iconos de taller/farmacia/puerto/garaje, tocar para destino, borrar destino,
   zonas fuera de encuadre indicadas. Aceptación: marcar destino desde el mapa y llegar.
6. **Progresión económica:** niveles de repartidor, rutas largas mejor pagadas, pintura completa,
   propiedad/mejora simple de vehículo. Aceptación: objetivo de ahorro alcanzable en una sesión.
7. **Actividades (una por vez):** pasajeros en caponera, carrera corta, pesca, coleccionables.
   Aceptación por actividad: inicio, final, recompensa, récord persistente, sin caída de FPS.
8. **Certificación Android:** ruta fija en el ZTE (a pie, moto, carro, puerto, Sandino),
   FPS/arranque medidos. Aceptación: 30 FPS estables antes de prometer 60.

## Bugs conocidos a vigilar
- Rifle/pala se cobran sin entregar; ropa sin cambio visual; policía sin uniforme.
- Muerte y arresto comparten consecuencia; radio suena en motos y no obedece mute general.
- Entrega de almuerzo (16 m, C$90) es granja de dinero dominante.
- Mapa no cubre aeropuerto/playa; ruta de destino es línea recta.

## Etapa futura — Modo Historia / Modo Normal (pedido de Lenner, para después)
Pantalla principal con dos botones: **Modo Historia** carga las misiones de
«Cuando vuelve la luz» y **Modo Normal** es solo exploración y conducir, sin
historia. No implementar hasta que Lenner lo pida; ahora prioridad es
rendimiento, calle, vegetación, nado y lago (etapa 57).

## Etapa 57 — Rendimiento, calle clara, vegetación, nado/lago y compras ✅
Culling diferido, candidatos lejanos fuera, calle clara granulizada con
baches/parches/gravilla, 622 montes en aceras y patios, 50 árboles Sapling
extra, juncos de orilla, nado más rápido con salto de delfín y trepada al
muelle, agua más clara con brillo. Compras que no roben: el arma comprada
queda poseída (segunda compra bloqueada) y la ropa tiñe camisa/pantalón.
Draw calls antes→después: calle 638→603, puerto 564→515, Sandino 461→456,
lago 466→394, aeropuerto 219→217. Siguiente: primeros 10 minutos guiados.

## Etapa 60 — Señalización, identidad Managua, trucos visibles
Señales ALTO/CEDA EL PASO/SIGA/curva/bache/escuela/30/parada con atlas único
en cruces de la retícula, rotonda, Sandino y Camino del Puerto. Identidad:
árboles de colores genéricos, paradas de bus, rótulos de referencia al estilo
managua, fritanga callejera en Sandino (ver docs/IDENTIDAD_MANAGUA.md).
Cemento con relieve y juntas de losa. Botones grandes Caballito/Stoppie
siempre visibles al montar moto; animación subir/bajar con caminata y
orientación al movimiento, arco reducido.

## Etapa 71 — Primeros 10 minutos guiados + rotación anti-farmeo ✅
Jugador nuevo (jobsDone=0): HUD paso a paso con marcador y distancia —
Taller de Motos → aceptar repuesto → entregar en puesto de cacao →
segunda comisión distinta (medicina, Farmacia Sandino) → entregar y la
guía se cierra. Progreso en `guia71` dentro del guardado esquema 1
(campo aditivo); partidas viejas con jobsDone>0 nacen con guía cerrada.
Rotación: la última comisión cobrada (`ultimaComision71`, persistente)
no se repite de inmediato — la tienda la muestra deshabilitada como
«disponible tras otra comisión»; mata la granja almuerzo 16 m/C$90 sin
tocar precios ni recompensas. Guía evaluada a 5 Hz, sin mallas nuevas.
