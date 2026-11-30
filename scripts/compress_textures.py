"""Aligera las imágenes embebidas del juego ya compilado, sin cambiar su tamaño en píxeles.

Uso:
  python3 scripts/compress_textures.py dist/Managua-portable.html

Los colores pasan a WebP. Los mapas de relieve y rugosidad guardan datos por
canal, así que quedan en JPEG sin reducir el color (4:4:4). Una imagen solo se
reemplaza cuando la copia nueva ahorra al menos un 15 %. Requiere Pillow.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import re
from pathlib import Path

from PIL import Image

BLOCK = re.compile(
    rb'(<script\b[^>]*\bid="((?:image48|resource48-(?:surfaces|surfaces34|materials42))-[a-z0-9-]*\d+)"[^>]*>)'
    rb'(.*?)(</script>)', re.S)
PACK = re.compile(rb'<script\b[^>]*\bid="pack48-[a-z0-9]+"[^>]*>(.*?)</script>', re.S)
PREFIX = re.compile(rb'^data:image/(?:png|jpeg|webp);base64,')
COLOR_KEYS = {"diff", "diffuse", "albedo", "color"}
MIN_SOURCE = 20_000
MIN_SAVING = .85


def data_maps(document: bytes) -> set[str]:
    """Identificadores de recursos que no son color (relieve, rugosidad, etc.)."""
    found: set[str] = set()

    def walk(value, key=""):
        if isinstance(value, dict):
            if "resource48" in value:
                if key.lower() not in COLOR_KEYS:
                    found.add(value["resource48"])
                return
            for name, item in value.items():
                walk(item, name)
        elif isinstance(value, list):
            for item in value:
                walk(item, key)

    for match in PACK.finditer(document):
        walk(json.loads(match.group(1)))
    return found


def encode(raw: bytes, is_data: bool) -> tuple[bytes, str]:
    image = Image.open(io.BytesIO(raw))
    alpha = image.mode in ("RGBA", "LA", "PA") or "transparency" in image.info
    output = io.BytesIO()
    if is_data and not alpha:
        image.convert("RGB").save(output, "JPEG", quality=91, subsampling=0)
        return output.getvalue(), "image/jpeg"
    # exact conserva el color bajo los píxeles transparentes: evita bordes oscuros en hojas.
    image.convert("RGBA" if alpha else "RGB").save(
        output, "WEBP", quality=92 if is_data else 90, method=4,
        alpha_quality=100, exact=alpha, lossless=bool(is_data and alpha))
    return output.getvalue(), "image/webp"


def compress(document: bytes) -> tuple[bytes, dict]:
    technical = data_maps(document)
    report = {"images": 0, "replaced": 0, "bytesBefore": 0, "bytesAfter": 0}

    def replace(match: re.Match[bytes]) -> bytes:
        opening, identifier, body, closing = match.groups()
        packed = body.strip()
        prefix = PREFIX.match(packed)
        encoded = packed[prefix.end():] if prefix else packed
        if len(encoded) < MIN_SOURCE or not encoded.startswith((b"/9j/", b"iVBORw0KGgo", b"UklGR")):
            return match.group(0)
        raw = base64.b64decode(encoded, validate=True)
        smaller, mime = encode(raw, identifier.decode() in technical)
        result = base64.b64encode(smaller)
        report["images"] += 1
        report["bytesBefore"] += len(encoded)
        if len(result) >= len(encoded) * MIN_SAVING:
            report["bytesAfter"] += len(encoded)
            return match.group(0)
        report["replaced"] += 1
        report["bytesAfter"] += len(result)
        if prefix:
            result = b"data:" + mime.encode() + b";base64," + result
        return opening + result + closing

    rewritten = BLOCK.sub(replace, document)
    return rewritten, report


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, help="HTML compilado; se reescribe en el mismo lugar")
    args = parser.parse_args()
    document = args.game.read_bytes()
    if document.startswith(b"version https://git-lfs.github.com/spec/v1"):
        raise ValueError("El juego es un puntero Git LFS: ejecuta git lfs pull.")
    rewritten, report = compress(document)
    if not report["images"]:
        raise ValueError("No se encontraron imágenes embebidas")
    args.game.write_bytes(rewritten)
    report.update(htmlBefore=len(document), htmlAfter=len(rewritten))
    print(json.dumps(report))


if __name__ == "__main__":
    main()
