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

    def test_renewable_fruit_sites(self):
        for name, anchor in {
            'fruitsdelight/lemon_tree': 'fruitsdelight:lemon_tree',
            'fruitsdelight/pineapple': 'fruitsdelight:pineapple',
            'fruitsdelight/hamimelon': 'fruitsdelight:hamimelon_stem',
            'minecraft/patch_melon': 'minecraft:melon_stem',
            'aether/berry_bush_patch': 'aether:berry_bush',
            'better_wild_fruit_trees/firethorn': 'goety:firethorn',
        }.items():
            namespace, key = name.split('/')
            feature = read(DATA / namespace / 'worldgen/configured_feature' / (key + '.json'))
            self.assertEqual(feature, {'type': 'better_wild_fruit_trees:bush_field', 'config': {'block': anchor}})
        soil = read(DATA / 'fruitsdelight/tags/blocks/pineapple_grows_on.json')
        self.assertFalse(soil['replace'])
        self.assertIn('midgard:white_sand', soil['values'])
        moss = read(DATA / 'goety/worldgen/configured_feature/red_moss_bonemeal.json')
        self.assertEqual({row['data']['Name']: row['weight'] for row in moss['config']['state_provider']['entries']},
                         {'goety:sienna_grass': 50, 'goety:sienna_fern': 30, 'goety:windswept_dead_bush': 10})
        wild = DATA / 'better_wild_fruit_trees'
        modifier = read(wild / 'forge/biome_modifier/firethorn.json')
        self.assertEqual(modifier['biomes'], '#goety:has_windswept_tree')
        self.assertEqual(modifier['features'], 'better_wild_fruit_trees:firethorn')
        self.assertEqual(read(wild / 'worldgen/placed_feature/firethorn.json')['feature'], modifier['features'])

    def test_overworld_fruit_fallback_covers_the_complement_of_tree_habitats(self):
        rules = read(ROOT / 'trees/minecraft/world_gen/overworld.json')
        fruits = 'apple bayberry durian fig hawberry kiwi lychee mango mangosteen orange peach pear persimmon'
        habitats = {f'#fruitsdelight:plants/{name}_biomes' for name in fruits.split()}
        fallback = rules[0]
        self.assertEqual(fallback['select']['name'], '.*')  # Dimension-scoped, including modded IDs.
        self.assertCountEqual(fallback['select']['tags'], ['!' + tag for tag in habitats])
        self.assertEqual(fallback['apply'], {'species': {'method': 'SPLICE_BEFORE',
                                                        'random': {'...': 40, 'apple_oak': 1}}})
        self.assertCountEqual([rule['select']['tags'][1] for rule in rules[1:]], habitats)
        for rule in rules[1:]:
            self.assertEqual(rule['select']['tags'][0], '#better_wild_fruit_trees:replaced_stands')
            self.assertEqual(set(rule['apply']), {'species'})
            self.assertEqual(rule['apply']['species']['method'], 'SPLICE_BEFORE')

    def test_temperate_and_cold_fruit_trees(self):
        folder = DATA / 'fruitsdelight/tags/worldgen/biome/plants'
        temperate = {'maple_forest', 'autumnal_maple_forest', 'forest_edge', 'aspen_forest',
                     'autumnal_aspen_forest', 'sparse_aspen_forest', 'sparse_autumnal_aspen_forest'}
        cold = {'boreal_forest', 'pine_forest', 'sparse_pine_forest'}
        for fruit, sites in {
            'apple': temperate | {'riverbank'}, 'pear': temperate,
            'fig': {'maple_forest', 'forest_edge', 'riverbank'},
            'hawberry': cold, 'persimmon': cold,
        }.items():
            with self.subTest(fruit=fruit):
                tag = read(folder / (fruit + '_biomes.json'))
                self.assertCountEqual(tag['values'], ['midgard:' + site for site in sites])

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
