"""Pack-side seasonal profiles and client assets; no game or download required."""
import json
from pathlib import Path
import struct
import unittest


PACK = Path(__file__).resolve().parents[1] / 'kubejs'
ASSETS = PACK / 'assets'
PROFILES = PACK / 'data/better_seasonal_trees/seasonal_trees'


class ArchwoodSeasons(unittest.TestCase):
    def test_canopies(self):
        catalogue = json.loads((ASSETS / 'better_seasonal_trees/seasonal_visuals/catalogue.json').read_text())
        textures = set()
        for colour, bloom, fruit_end in [('green', 1.5, 4), ('red', 4.5, 6.67), ('yellow', 5.5, 8),
                                         ('blue', 9.5, None), ('purple', 1.5, None)]:
            with self.subTest(colour=colour):
                profile = json.loads((PROFILES / f'dtarsnouveau__{colour}_archwood.json').read_text())
                self.assertEqual(profile['speciesId'], f'dtarsnouveau:{colour}_archwood')
                self.assertEqual(profile['bloomVisual'], 'archwood_' + colour)
                self.assertLess(profile['bloomStart'], bloom)
                self.assertGreater(profile['bloomEnd'], bloom)
                if fruit_end is None:
                    self.assertEqual(profile['habit'], 'EVERGREEN')
                    self.assertEqual(profile['shedStart'], profile['shedEnd'])
                else:
                    self.assertEqual(profile['habit'], 'TEMPERATE')
                    self.assertLessEqual(profile['leafOutStart'] + profile['leafOutDuration'], profile['bloomStart'])
                    self.assertGreaterEqual(profile['shedStart'], fruit_end, 'root dormancy blocks fruit formation')
                    self.assertLess(profile['shedStart'], profile['shedEnd'])
                    self.assertLessEqual(profile['shedEnd'], 9)
                family = catalogue['families'][catalogue['visuals'][profile['bloomVisual']]]
                for stage in ['greenLeaves', 'sparseLeaves', 'fullLeaves', 'autumnLeaves']:
                    ns, model = family[stage].split(':')
                    block = json.loads((ASSETS / ns / 'models' / (model + '.json')).read_text())
                    ns, path = block['textures']['all'].split(':')
                    if stage == 'greenLeaves':
                        self.assertEqual(ns, 'ars_elemental' if colour == 'yellow' else 'ars_nouveau')
                        self.assertEqual(path, f'block/{colour}_archwood_leaves')
                        continue
                    png = (ASSETS / ns / 'textures' / (path + '.png')).read_bytes()
                    self.assertEqual(png[:8], b'\x89PNG\r\n\x1a\n')
                    self.assertEqual(struct.unpack('>II', png[16:24]), (16, 16))
                    self.assertNotIn(png, textures, stage)
                    textures.add(png)


if __name__ == '__main__':
    unittest.main()
