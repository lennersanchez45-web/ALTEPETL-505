import gzip
import hashlib
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import repair_cast_heads as heads  # noqa: E402


class CastHeadsTest(unittest.TestCase):
    def test_every_character_has_a_complete_head_and_matching_hash(self):
        specifications = json.loads((heads.ASSETS / "specifications.json").read_text(encoding="utf-8"))
        for entry in specifications["characters"]:
            with self.subTest(entry["id"]):
                data = gzip.decompress((heads.ASSETS / (entry["id"] + ".glb.gz")).read_bytes())
                self.assertEqual(len(data), entry["bytes"])
                self.assertEqual(hashlib.sha256(data).hexdigest(), entry["sha256"])
                body = heads.Body(entry["id"])
                triangles = body.head()
                self.assertGreaterEqual(len(triangles), heads.COMPLETE_HEAD_TRIANGLES)
                height = [body.points[i][1] for triangle in triangles for i in triangle]
                self.assertGreater(max(height) - min(height), .25)

    def test_repair_is_idempotent(self):
        for identifier, donor in heads.REPAIRS.items():
            self.assertIsNone(heads.repair(identifier, donor))


if __name__ == "__main__":
    unittest.main()
