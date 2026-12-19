# Animales etapa 73 — fuentes y licencias

Modelos CC0 1.0 Universal de Mint (uso comercial, modificar y
redistribuir, sin atribución), catálogo:
https://mint.gg/free-3d-models/catalog.json

- Gallo: Red Rooster — https://mint.gg/free-3d-models/red-rooster
- Gallina: Brown Hen — https://mint.gg/free-3d-models/brown-hen
- Perro: German Shepherd Dog — https://mint.gg/free-3d-models/german-shepherd-dog
- Vaca: Brahman Cow — https://mint.gg/free-3d-models/brahman-cow
- Cerdo: Spotted Pig — https://mint.gg/free-3d-models/spotted-pig

Optimizados con gltf-transform (simplify 0.25, WebP 512, quantize).
La hacienda ganadera NO se integró en esta etapa (queda para después).
# Sonidos de animales — ALTEPETL-505 (etapa 73)

Todos los sonidos son **CC0 1.0 Universal** (dominio público: uso comercial
permitido, sin atribución obligatoria). La licencia se verificó en la página
de cada sonido en Freesound el 2026-12-19; cada página muestra
"Creative Commons 0 — You can copy, modify, distribute and perform the sound,
even for commercial purposes, all without the need of asking permission to
the author."

Nota de descarga: Freesound pide login para bajar el archivo original, así que
se descargó la **preview MP3 HQ (128 kbps)** que sirve su CDN público. Es el
mismo sonido CC0, sin modificar (sin recortes ni normalización). Las
duraciones coinciden con las del original publicado.

| Archivo | Sonido original | Autor | Fuente | Licencia | Duración | Tamaño | Pico |
|---|---|---|---|---|---|---|---|
| `gallo.mp3` | Rooster Crow 2 | BenjaminNelan | https://freesound.org/people/BenjaminNelan/sounds/435507/ | CC0 1.0 | 2,05 s | 50.198 B | −0,6 dB |
| `gallina.mp3` | Chicken clucking 1 («a soft chicken cluck») | MBPL | https://freesound.org/people/MBPL/sounds/668805/ | CC0 1.0 | 1,00 s | 28.224 B | −9,4 dB |
| `perro.mp3` | Single Dog Bark | kwahmah_02 | https://freesound.org/people/kwahmah_02/sounds/277058/ | CC0 1.0 | 0,39 s | 6.864 B | −2,2 dB |
| `vaca.mp3` | Moo 3 - Moo Moo the Cow | manofham | https://freesound.org/people/manofham/sounds/700380/ | CC0 1.0 | 1,98 s | 52.811 B | −0,3 dB |
| `cerdo.mp3` | Pig Grunt (remix de un sonido CC0 de josepharaoh99, https://freesound.org/people/josepharaoh99/sounds/352698/) | qubodup | https://freesound.org/people/qubodup/sounds/442907/ | CC0 1.0 | 0,38 s | 11.326 B | −7,3 dB |

Texto de licencia CC0: https://creativecommons.org/publicdomain/zero/1.0/

URLs directas descargadas (CDN de Freesound):

- gallo: https://cdn.freesound.org/previews/435/435507_1196020-hq.mp3
- gallina: https://cdn.freesound.org/previews/668/668805_14585550-hq.mp3
- perro: https://cdn.freesound.org/previews/277/277058_4486188-hq.mp3
- vaca: https://cdn.freesound.org/previews/700/700380_13818935-hq.mp3
- cerdo: https://cdn.freesound.org/previews/442/442907_71257-hq.mp3

SHA-256 de los archivos entregados:

```
d821376dc869c8c208ff51663fbb4d9f1cc860d07922881a414178808e32382e  gallo.mp3
1fae7cb912471f28204c5e200883f1362a6bf452da4605be5514e24821c0cf19  gallina.mp3
af621c68568e6c5178d38e2a464eddd21be8b5822475b29f5ebfe10f5feb1a25  perro.mp3
f3fc2e3f5ee5bd0ed7ccc8852a0761d28dcc4748520ff2c94c2a09ac19d33d81  vaca.mp3
67a440bc20d248aa0c695170d20741b0962bef4b151c3c9ec498e02ef530edd3  cerdo.mp3
```

Notas para integración:

- Todos < 80 KB (total ≈ 149 KB). MP3 128 kbps; gallina y perro a 48 kHz,
  el resto a 44,1 kHz; cerdo es mono, el resto estéreo.
- La gallina es un cloqueo suave (pico −9,4 dB) y el cerdo un gruñido corto
  (pico −7,3 dB): conviene darles algo más de ganancia en el juego que al
  gallo/vaca/perro, que ya vienen cerca de 0 dB.
- Se descartó una primera vaca CC0 (invertedturtle, sounds/546481) por venir
  casi inaudible (pico −33,7 dB); la entregada es la de manofham.
