"""Check the effective staged JAR + KubeJS resources, not just either half."""
import io
import json
from pathlib import Path
import unittest
import zipfile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / 'kubejs'
DATA = 'data/better_seasonal_trees/seasonal_trees/'


class SeasonalTreeBlooms(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        jar, = (ROOT / 'mods').glob('better-seasonal-trees-*.jar')
        cls.jar = zipfile.ZipFile(jar)
        cls.addClassCleanup(cls.jar.close)
        paths = {n for n in cls.jar.namelist() if n.startswith(DATA) and n.endswith('.json')}
        paths.update(p.relative_to(PACK).as_posix() for p in (PACK / DATA).glob('*.json'))
        cls.profiles = [json.loads(cls.read(n)) for n in sorted(paths)]
        cls.species = {p['speciesId']: p for p in cls.profiles}
        cls.visuals = json.loads(cls.read('assets/better_seasonal_trees/seasonal_visuals/catalogue.json'))

    @classmethod
    def read(cls, name):
        path = PACK / name
        return path.read_bytes() if path.is_file() else cls.jar.read(name)

    def image(self, ref, model=True):
        if model:
            obj = json.loads(self.read('assets/' + ref.replace(':', '/models/') + '.json'))
            textures = obj['textures']
            ref = textures.get('all') or textures['cross']
        raw = self.read('assets/' + ref.replace(':', '/textures/') + '.png')
        image = Image.open(io.BytesIO(raw)).convert('RGBA')
        self.assertEqual(image.size, (16, 16), ref)
        return image

    def test_no_duplicate_species_or_invalid_windows(self):
        self.assertEqual(len(self.profiles), len(self.species))
        for p in self.profiles:
            with self.subTest(species=p['speciesId']):
                self.assertTrue(0 <= p['bloomStart'] <= p['bloomEnd'] <= 12)
                self.assertEqual(p['bloomStart'] == p['bloomEnd'], p['bloomVisual'] == 'none')
                self.assertTrue(0 <= p['leafOutStart'] <= p['leafOutStart'] + p['leafOutDuration'] <= 12)
                self.assertTrue(0 <= p['shedStart'] <= p['shedEnd'] <= 12)
                deciduous = p['habit'] in {'TROPICAL', 'TEMPERATE'}
                self.assertEqual(deciduous, p['leafOutDuration'] > 0)
                self.assertEqual(deciduous, p['shedStart'] < p['shedEnd'])

    def test_overworld_assets(self):
        for species, p in self.species.items():
            if p['bloomVisual'] == 'none' or species.startswith('dtnatures_spirit:'):
                continue
            with self.subTest(species=species):
                family = self.visuals['families'][self.visuals['visuals'][p['bloomVisual']]]
                sparse = self.image(family['sparseLeaves'])
                full = self.image(family['fullLeaves'])
                self.assertNotEqual(sparse.tobytes(), full.tobytes())
                if family.get('branchCatkins'):
                    self.assertIsNone(family['petalSprite'])
                    self.assertIsNone(family['branchFlowers'])
                    self.image(family['branchCatkins'])
                if family['branchFlowers']:
                    self.image(family['branchFlowers'])
                    petal = self.image(family['petalSprite'], model=False)
                    lo, hi = petal.getchannel('A').getextrema()
                    self.assertEqual(lo, 0)
                    self.assertGreater(hi, 128)
                if not species.startswith('dtarsnouveau:'):
                    for image in (sparse, full):
                        self.assertFalse(any(a >= 128 and min(r, b) > 175 and g < 65
                                             for _, (r, g, b, a) in image.getcolors(256)))

    def test_overworld_inventory(self):
        # Reviewed Dynamic Trees paths, including native controls (not a worldgen assertion).
        roster = {
            'dynamictrees': 'acacia apple_oak azalea birch cherry cocoa dark_oak jungle jungle_undergrowth mangrove mega_jungle mega_spruce oak oak_undergrowth spruce swamp_oak tall_birch',
            'dtfruitsdelight': 'bayberry durian fig hawberry kiwi lychee mango mangosteen orange peach pear persimmon',
            'better_hexerei_dynamic_trees': 'mahogany willow witch_hazel',
            'better_malum_dynamic_trees': 'runewood azure_runewood',
            'better_spicy_farmers': 'cinnamon clove',
            'dtarsnouveau': 'blue_archwood green_archwood purple_archwood red_archwood yellow_archwood',
            'dtmidgard': 'aspen yellow_aspen maple orange_maple red_maple yellow_maple pine white_pine',
            'dtquark': 'ancient fiery_blossom frosty_blossom serene_blossom sunny_blossom warm_blossom',
        }
        expected = {ns + ':' + species for ns, names in roster.items() for species in names.split()}
        self.assertEqual(expected, {s for s in self.species if not s.startswith('dtnatures_spirit:')})
        for species in ('mega_spruce', 'spruce'):
            self.assertEqual(self.species['dynamictrees:' + species]['habit'], 'UNCHANGED')
        for species in ('jungle', 'jungle_undergrowth', 'mega_jungle', 'cocoa'):
            self.assertEqual(self.species['dynamictrees:' + species]['habit'], 'EVERGREEN')
        for key in ('cocoa', 'durian'):
            self.assertTrue(self.visuals['families'][self.visuals['visuals'][key]]['trunkFlowers'])

    def test_static_canopies(self):
        for name in ('forest_pine', 'river_mulberry', 'marsh', 'windswept'):
            family = self.visuals['families'][self.visuals['visuals'][name]]
            self.assertIsNone(family['petalSprite'])
            self.assertNotEqual(self.image(family['fullLeaves']).tobytes(), self.image(family['sparseLeaves']).tobytes())
            if name == 'forest_pine':
                self.assertNotIn('winterLeaves', family)
            else:
                self.assertNotEqual(family['autumnLeaves'], family['greenLeaves'])
                self.assertEqual(self.image(family['winterLeaves']).getchannel('A').getextrema(), (0, 255))

    def test_species_separation(self):
        self.assertEqual(self.species['dynamictrees:spruce']['habit'], 'UNCHANGED')
        for species in ('dynamictrees:spruce', 'dtfruitsdelight:fig'):
            self.assertEqual(self.species[species]['bloomVisual'], 'none')
        orchard = ['dynamictrees:apple_oak'] + ['dtfruitsdelight:' + n for n in
                    ('hawberry', 'pear', 'peach', 'kiwi', 'orange', 'persimmon', 'bayberry')]
        self.assertEqual(len({self.visuals['visuals'][self.species[s]['bloomVisual']] for s in orchard}), len(orchard))
        for s in ('better_spicy_farmers:clove', 'better_spicy_farmers:cinnamon', 'dynamictrees:mangrove'):
            self.assertEqual(self.species[s]['habit'], 'EVERGREEN')
        for s in ('dtmidgard:red_maple', 'dtmidgard:aspen', 'dtfruitsdelight:peach'):
            self.assertLess(self.species[s]['bloomStart'], self.species[s]['leafOutStart'])


if __name__ == '__main__':
    unittest.main()
