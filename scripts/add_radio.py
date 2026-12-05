"""Añade la radio de vehículos: copia las pistas a la web y las incrusta en el HTML portátil.

Web (dist/site): assets/radio/*.mp3, pedidas solo al subir a un carro.
HTML portátil: bloques <script id="radio53-NOMBRE"> con base64, que no se leen hasta usarlos.
"""
from __future__ import annotations

import argparse
import base64
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--portable", default=str(ROOT / "dist/Managua-portable.html"))
    parser.add_argument("--site", default=str(ROOT / "dist/site"))
    args = parser.parse_args()
    tracks = sorted((ROOT / "radio").glob("*.mp3"))
    if not tracks:
        raise SystemExit("No hay pistas en radio/")
    site = Path(args.site) / "assets" / "radio"
    site.mkdir(parents=True, exist_ok=True)
    for track in tracks:
        shutil.copyfile(track, site / track.name)
    portable = Path(args.portable)
    html = portable.read_bytes()
    if b'id="radio53-' in html:
        print("radio ya incrustada")
        return
    end = html.rindex(b"</body>")
    blocks = b"".join(
        b'<script type="application/octet-stream" id="radio53-' + t.stem.encode() + b'">'
        + base64.b64encode(t.read_bytes()) + b"</script>\n"
        for t in tracks
    )
    portable.write_bytes(html[:end] + blocks + html[end:])
    print(f"radio: {len(tracks)} pistas, {sum(t.stat().st_size for t in tracks)} bytes")


if __name__ == "__main__":
    main()
