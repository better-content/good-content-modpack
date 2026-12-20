"""Pack-specific Midgard eligibility, not proof of placement or harvest."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'kubejs/data'


def read(path):
    return json.loads(path.read_text())


class MidgardHabitats(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        preset = read(ROOT / 'datapacks/worldgen_compat_fixes/data/minecraft/worldgen/world_preset/normal.json')
        rows = preset['dimensions']['minecraft:overworld']['generator']['biome_source']['biomes']
        cls.selected = {row['biome'] for row in rows if row['biome'].startswith('midgard:')}

    def test_fruit_extensions(self):
        folder = DATA / 'fruitsdelight/tags/worldgen/biome/plants'
        fruits = 'apple bayberry blueberry cranberry durian fig hamimelon hawberry kiwi lemon lychee mango mangosteen orange peach pear persimmon pineapple'.split()
        self.assertCountEqual([p.name for p in folder.glob('*.json')], [f + '_biomes.json' for f in fruits])
        for fruit in fruits:
            tag = read(folder / (fruit + '_biomes.json'))
            self.assertFalse(tag['replace'], fruit)
            sites = set(tag['values'])
            self.assertTrue(sites and sites <= self.selected, fruit)
            self.assertEqual(len(sites), len(tag['values']))
            if fruit in ('durian', 'mango', 'lychee', 'mangosteen', 'peach', 'bayberry'):
                self.assertEqual(sites, {'midgard:monsoon_forest'})
            if fruit == 'pineapple':
                self.assertEqual(sites, {'midgard:white_shore'})
            if fruit == 'hamimelon':
                self.assertEqual(sites, {'midgard:xeric_shrubland'})
            if fruit in ('blueberry', 'hawberry', 'persimmon'):
                self.assertTrue(sites <= {'midgard:boreal_forest', 'midgard:pine_forest', 'midgard:sparse_pine_forest'})

    def test_crops_and_nests(self):
        folder = DATA / 'kubejs/forge/biome_modifier/midgard'
        expected = {'ubesdelight:patch_wild_' + crop for crop in ('ube', 'lemongrass', 'garlic', 'ginger')}
        expected.update('complicated_bees:' + name for name in ('birch_forest_bees', 'desert_bee_nest', 'jungle_bee_nest', 'plains_bee_nest'))
        placed = [read(p) for p in folder.glob('*.json')]
        self.assertCountEqual([m['features'] for m in placed], expected)
        for m in placed:
            self.assertEqual(m['type'], 'forge:add_features')
            self.assertEqual(m['step'], 'vegetal_decoration')
            self.assertTrue(m['biomes'] and set(m['biomes']) <= self.selected)
            if m['features'].startswith('ubesdelight:') or 'jungle' in m['features']:
                self.assertEqual(m['biomes'], ['midgard:monsoon_forest'])
        tags = DATA / 'kubejs/tags/worldgen/biome'
        rice = read(tags / 'forage_rice.json')['values']
        for site in ('#minecraft:is_river', 'minecraft:swamp', 'minecraft:mangrove_swamp', 'midgard:riverbank'):
            self.assertIn(site, rice)
        for animal in ('camel', 'monitor', 'snake'):
            sites = read(tags / 'untamed_spawn' / (animal + '.json'))['values']
            self.assertIn('midgard:xeric_shrubland', sites)
            self.assertIn('#forge:is_desert', sites)

    def test_tropical_calendar(self):
        tag = read(DATA / 'sereneseasons/tags/worldgen/biome/tropical_biomes.json')
        self.assertFalse(tag['replace'])
        self.assertEqual(tag['values'], ['midgard:monsoon_forest'])


if __name__ == '__main__':
    unittest.main()
