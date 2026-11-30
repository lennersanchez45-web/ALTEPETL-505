import base64
import io
import json
import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

try:
    from PIL import Image
    from compress_textures import compress
except ImportError:  # Pillow solo se instala donde se construye la web.
    Image = compress = None


def noisy_png(mode="RGB"):
    random.seed(505)
    channels = len(mode)
    # Ruido suave: pesa mucho en PNG y poco con compresión con pérdida.
    small = Image.frombytes(mode, (64, 64), random.randbytes(64 * 64 * channels))
    output = io.BytesIO()
    small.resize((256, 256), Image.Resampling.BICUBIC).save(output, "PNG")
    return base64.b64encode(output.getvalue())


def block(identifier, body):
    return b'<script type="application/octet-stream" id="' + identifier + b'">' + body + b"</script>"


@unittest.skipIf(compress is None, "Pillow no está instalado")
class CompressTexturesTest(unittest.TestCase):
    def test_keeps_size_and_picks_format_by_use(self):
        png = noisy_png()
        pack = json.dumps({"wall": {"diff": {"resource48": "resource48-surfaces34-0"},
                                    "normal": {"resource48": "resource48-surfaces34-1"}}}).encode()
        model = block(b"v4-original-hilux", b"H4sIAAAA")
        page = (b"<html>" + block(b"pack48-surfaces34", pack)
                + block(b"resource48-surfaces34-0", b"data:image/png;base64," + png)
                + block(b"resource48-surfaces34-1", b"data:image/png;base64," + png)
                + block(b"image48-world-0", png) + model + b"</html>")
        result, report = compress(page)
        self.assertEqual(report["replaced"], 3)
        self.assertLess(len(result), len(page))
        self.assertIn(b'id="resource48-surfaces34-0">data:image/webp;base64,', result)
        self.assertIn(b'id="resource48-surfaces34-1">data:image/jpeg;base64,', result)
        self.assertIn(b'id="image48-world-0">UklGR', result)
        self.assertIn(model, result)
        raw = result.split(b'id="image48-world-0">')[1].split(b"<")[0]
        self.assertEqual(Image.open(io.BytesIO(base64.b64decode(raw))).size, (256, 256))

    def test_second_pass_changes_nothing_large(self):
        page = b"<html>" + block(b"image48-world-0", noisy_png()) + b"</html>"
        once, _ = compress(page)
        twice, report = compress(once)
        self.assertEqual(report["replaced"], 0)
        self.assertEqual(once, twice)


if __name__ == "__main__":
    unittest.main()
