"""Publica la PWA sin alterar el HTML original ni duplicar su carga inicial.

Uso:
  python3 scripts/build_performance.py --output dist/site/Managua.html
  python3 scripts/build_pwa.py --game dist/site/Managua.html --output dist/site

Requiere Pillow (solo durante la construcción) para generar PNG válidos.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont
from build_fast_web import split_web_game

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
ART = ROOT / "presentation/assets/managua-menu-reference.jpg"


def icon(size: int) -> Image.Image:
    # Dibujar a 512 y reducir después conserva contornos nítidos en Android.
    s = 512
    image = Image.new("RGB", (s, s))
    pixels = image.load()
    for y in range(s):
        for x in range(s):
            shade = min(1, ((x - 318) ** 2 + (y - 125) ** 2) ** 0.5 / 570)
            pixels[x, y] = (
                int(35 - 19 * shade), int(62 - 36 * shade), int(66 - 30 * shade)
            )
    drawing = ImageDraw.Draw(image)
    # Marco interior: margen generoso para un recorte maskable circular.
    drawing.rounded_rectangle((49, 49, 463, 463), 78, outline="#aa925c", width=5)
    drawing.rounded_rectangle((59, 59, 453, 453), 70, outline="#354e51", width=2)
    # Horizonte urbano nicaragüense, lago y reflejo.
    skyline = [(87, 339), (87, 290), (108, 290), (108, 260),
               (133, 260), (133, 303), (158, 303), (158, 276),
               (182, 276), (182, 319), (211, 319), (211, 282),
               (246, 282), (246, 308), (273, 308), (273, 255),
               (289, 255), (289, 285), (326, 285), (326, 268),
               (347, 268), (347, 304), (369, 304), (369, 285),
               (400, 285), (400, 339)]
    drawing.polygon(skyline + [(400, 355), (87, 355)], fill="#32575a")
    drawing.line((89, 360, 423, 360), fill="#c9ad76", width=5)
    for offset, opacity in [(26, "#547477"), (44, "#375f64"), (62, "#284a4f")]:
        drawing.arc((118, 344 + offset, 394, 394 + offset), 0, 180, fill=opacity, width=3)
    drawing.ellipse((358, 109, 389, 140), fill="#e6ce9b")
    # Inicial propia de la app (no modifica la imagen de menú aportada).
    try:
        fnt = ImageFont.truetype("DejaVuSans-Bold.ttf", 224)
        small = ImageFont.truetype("DejaVuSans-Bold.ttf", 31)
    except OSError:
        fnt = ImageFont.load_default()
        small = ImageFont.load_default()
    bounds = drawing.textbbox((0, 0), "N", font=fnt, stroke_width=0)
    width = bounds[2] - bounds[0]
    drawing.text(((512 - width) / 2 - bounds[0], 98 - bounds[1]), "N",
                 font=fnt, fill="#efd5a0", stroke_width=2, stroke_fill="#6e6549")
    label = "NAGUA CITY"
    bounds = drawing.textbbox((0, 0), label, font=small)
    drawing.text(((512 - (bounds[2] - bounds[0])) / 2, 392),
                 label, font=small, fill="#efe8d5")
    return image.resize((size, size), Image.Resampling.LANCZOS)


def build(game: Path, output: Path, *, stream_web: bool = True) -> dict:
    game = game.resolve()
    output = output.resolve()
    if not game.is_file():
        raise FileNotFoundError("No existe el juego compilado: " + str(game))
    with game.open("rb") as source:
        start = source.read(256)
    if start.startswith(b"version https://git-lfs.github.com/spec/v1"):
        raise ValueError("El juego es un puntero Git LFS: ejecuta git lfs pull.")
    if b"<" not in start:
        raise ValueError("El juego no parece ser HTML válido.")
    if not ART.is_file():
        raise FileNotFoundError("Falta el arte de menú original.")
    output.mkdir(parents=True, exist_ok=True)
    target = output / "Managua.html"
    if stream_web and game == target:
        raise ValueError('El HTML portátil debe conservarse fuera del directorio web')
    if game != target:
        shutil.copyfile(game, target)
    # Stream assets in the hosted PWA only; leave the standalone HTML intact.
    fast_web = split_web_game(target, output / 'assets' / 'stream') if stream_web else None
    # Sello de versión por build: cambia si cambia el juego o la portada.
    digest = hashlib.sha256()
    digest.update(target.read_bytes())
    for name in ["index.html", "style.css", "app.js", "sw.js"]:
        digest.update((WEB / name).read_bytes())
    build_id = digest.hexdigest()[:12]
    version = "v86"
    for name in ["index.html", "style.css", "app.js", "sw.js",
                 "manifest.webmanifest", "offline.html"]:
        shutil.copyfile(WEB / name, output / name)
    for name in ["index.html", "app.js", "sw.js"]:
        f = output / name
        f.write_text(f.read_text().replace("__BUILD_ID__", build_id).replace("__VERSION__", version))
    (output / "version.json").write_text(json.dumps({"version": version, "build": build_id}))
    # Insignia de versión + aviso de actualización dentro del juego (solo copia web).
    badge = (
        '<div id="nagua-version" title="Tocá para actualizar el juego" style="position:fixed;right:8px;bottom:8px;z-index:99999;'
        'background:rgba(10,20,28,.72);color:#fff;font:600 12px system-ui;padding:4px 8px;'
        'border-radius:999px;pointer-events:auto;cursor:pointer">⟳ ' + version + '</div>'
        '<script>(function(){var b="' + build_id + '";'
        'fetch("./version.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json()})'
        '.then(function(v){if(v.build&&v.build!==b){var d=document.getElementById("nagua-version");'
        'd.textContent="⟳ Actualizar a "+v.version;d.style.pointerEvents="auto";d.style.cursor="pointer";'
        'd.onclick=function(){purge(v.build)}}}).catch(function(){});'
        'var d0=document.getElementById("nagua-version");'
        'function purge(build){var done=function(){location.replace("./Managua.html?v="+build)};'
        'var jobs=[];try{if(navigator.serviceWorker)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}'
        'try{if(window.caches)jobs.push(caches.keys().then(function(ns){return Promise.all(ns.filter(function(n){return n.indexOf("nagua-city-shell-")===0}).map(function(n){return caches.delete(n)}))}))}catch(e){}'
        'Promise.all(jobs).then(done,done)}'
        'if(d0)d0.onclick=function(){purge(b)};})();</script>'
    )
    html = target.read_bytes()
    if b"</body>" in html:
        target.write_bytes(html.replace(b"</body>", badge.encode() + b"</body>", 1))
    assets = output / "assets"
    assets.mkdir(exist_ok=True)
    shutil.copyfile(ART, assets / "managua-menu-reference.jpg")
    # Etapa 68: modelos Blender y sonidos de armas, descarga al equipar.
    for _nombre in ("armas68", "barrio69", "casas70", "animales73", "hacienda74", "vehiculos77"):
        _src = ROOT / "game" / _nombre
        if _src.is_dir():
            _dst = assets / _nombre
            _dst.mkdir(exist_ok=True)
            import base64 as _b64b
            for _f in _src.iterdir():
                if _f.name.endswith((".glb.b64", ".ogg.b64")):
                    (_dst / _f.name[:-4]).write_bytes(_b64b.b64decode(_f.read_text()))
                elif _f.suffix == ".md":
                    shutil.copyfile(_f, _dst / _f.name)
    armas_src = ROOT / "game" / "armas68"
    if armas_src.is_dir():
        armas_dst = assets / "armas68"
        armas_dst.mkdir(exist_ok=True)
        import base64 as _b64
        for f in armas_src.iterdir():
            if f.name.endswith((".glb.b64", ".ogg.b64")):
                # En el repo van en base64 (texto); aquí vuelven a binario.
                (armas_dst / f.name[:-4]).write_bytes(_b64.b64decode(f.read_text()))
            elif f.suffix == ".md":
                shutil.copyfile(f, armas_dst / f.name)
    icons = output / "icons"
    icons.mkdir(exist_ok=True)
    for size in [192, 512]:
        icon(size).save(icons / f"icon-{size}.png", optimize=True)
    (output / ".nojekyll").touch()
    manifest = json.loads((output / "manifest.webmanifest").read_text())
    for entry in manifest["icons"]:
        if not (output / entry["src"].removeprefix("./")).is_file():
            raise ValueError("Falta el icono declarado: " + entry["src"])
    report = {
        "app": manifest["short_name"],
        "game": target.name,
        "gameBytes": target.stat().st_size,
        "streaming": fast_web,
        "shellFiles": 10,
        "startURL": manifest["start_url"],
        "offlineGame": False,
        "offlineShell": True,
        "version": version,
        "build": build_id,
    }
    print(json.dumps(report, ensure_ascii=False))
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--game", type=Path, default=ROOT / "dist/Managua.html")
    parser.add_argument("--output", type=Path, default=ROOT / "dist/site")
    args = parser.parse_args()
    build(args.game, args.output)
