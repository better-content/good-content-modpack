"""Cross-check the transition's actual local mod builds against pack inputs."""
import hashlib
import json
from pathlib import Path
import tomllib
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'mod_source'
PACK_DATA = ROOT / 'datapacks/worldgen_compat_fixes/data/minecraft/worldgen'


def read(path):
    return json.loads(path.read_text())


class MidgardTransition(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        manifest = read(ROOT / 'gradle/active-custom-mods.json')['mods']
        cls.artifacts = {m['repository']: m['artifact'] for m in manifest}
        cls.index = {f['file']: f['hash'] for f in tomllib.loads((ROOT / 'index.toml').read_text())['files']}

    def jar(self, repo):
        source = SOURCE / repo / 'build/libs' / self.artifacts[repo]
        deployed = ROOT / 'mods' / source.name
        file = deployed if deployed.exists() else source
        self.assertEqual(self.index['mods/' + file.name], hashlib.sha256(file.read_bytes()).hexdigest())
        jar = self.enterContext(zipfile.ZipFile(file))
        if file != source and file.read_bytes() != source.read_bytes():
            # The release runner rewrites only its own provenance entry after reobf.
            metadata = 'META-INF/better-content-source.properties'
            with zipfile.ZipFile(source) as original:
                self.assertCountEqual(jar.namelist(), [*original.namelist(), metadata])
                for entry in original.namelist():
                    self.assertEqual(original.read(entry), jar.read(entry), entry)
            props = dict(line.split('=', 1) for line in jar.read(metadata).decode().splitlines())
            self.assertEqual(props['repository'], repo)
            self.assertEqual(props['schema'], 'bc.custom_mod_source.v1')
            self.assertRegex(props['production_fingerprint'], '^[0-9a-f]{64}$')
        return jar

    def test_fruit_stand_repair_matches_midgard_replacements(self):
        jar = self.jar('midgard-fork-overworld-biomes')
        rules = json.loads(jar.read('trees/dtmidgard/world_gen/default.json'))
        repair = read(ROOT / 'kubejs/data/wild_fruit_trees/tags/worldgen/biome/replaced_stands.json')
        self.assertFalse(repair['replace'])
        self.assertCountEqual(repair['values'], [rule['select']['name'] for rule in rules
                              if rule['apply']['species'].get('method', 'REPLACE') == 'REPLACE'])

    def test_fresh_world_preset(self):
        jar = self.jar('midgard-fork-overworld-biomes')
        world = 'data/midgard/worldgen/'
        preset = read(PACK_DATA/'world_preset/normal.json')
        self.assertEqual(preset, json.loads(jar.read(world+'world_preset/midgard.json')))
        generator = preset['dimensions']['minecraft:overworld']['generator']
        self.assertEqual(generator['settings'], 'midgard:midgard_noise_settings')
        self.assertNotIn('minecraft:mushroom_fields', {row['biome'] for row in generator['biome_source']['biomes']})
        baseline = read(PACK_DATA/'noise_settings/overworld.json')
        runtime = json.loads(jar.read(world+'noise_settings/midgard_noise_settings.json'))
        self.assertNotEqual(runtime.pop('surface_rule'), baseline.pop('surface_rule'))
        self.assertEqual(runtime, baseline)
        all_ids = {'midgard:'+Path(f).stem for f in jar.namelist() if f.startswith(world+'biome/') and f.endswith('.json')}
        config = tomllib.loads((ROOT/'config/coldsweat/world.toml').read_text())
        covered = [b for group,*_ in config['Biomes']['Biome Temperatures'] for b in group.split(',') if b.startswith('midgard:')]
        self.assertCountEqual(covered, all_ids)
        self.assertEqual(len(all_ids),22)
        selected = {row['biome'] for row in generator['biome_source']['biomes'] if row['biome'].startswith('midgard:')}
        self.assertEqual(len(selected),17)
        self.assertTrue(selected <= all_ids)

    def test_native_climate_and_stair_models(self):
        jar = self.jar('midgard-fork-overworld-biomes')
        def resource(path):
            return json.loads(jar.read(path + '.json'))

        for family, variants, temperature in (
            ('pine', ('', 'sparse_'), 0.25),
            ('aspen', ('', 'sparse_', 'autumnal_', 'sparse_autumnal_'), 0.6),
        ):
            for prefix in variants:
                name = prefix + family + '_forest'
                biome = resource('data/midgard/worldgen/biome/' + name)
                self.assertTrue(biome['has_precipitation'], name)
                self.assertEqual(biome['temperature'], temperature, name)

        for family in ('maple', 'pine', 'aspen'):
            variants = resource(f'assets/midgard/blockstates/{family}_stairs')['variants']
            self.assertEqual(len(variants), 40)
            for key, entry in variants.items():
                shape = dict(part.split('=') for part in key.split(','))['shape']
                suffix = '' if shape == 'straight' else '_' + shape.split('_')[0]
                model = f'block/{family}/{family}_stairs{suffix}'
                self.assertEqual(entry['model'], 'midgard:' + model, key)
                self.assertIn(f'assets/midgard/models/{model}.json', jar.namelist())

    def test_species_profiles_and_art(self):
        jar = self.jar('midgard-fork-overworld-biomes')
        species = {Path(p).stem for p in jar.namelist() if p.startswith('trees/dtmidgard/species/') and p.endswith('.json')}
        self.assertEqual(len(species),8)
        assets = ROOT / 'kubejs/assets'
        visuals = read(assets/'seasonal_foliage/seasonal_visuals/catalogue.json')
        for name in species:
            profile = read(ROOT/f'kubejs/data/seasonal_foliage/seasonal_trees/dtmidgard__{name}.json')
            self.assertEqual(profile['speciesId'],'dtmidgard:'+name)
            self.assertEqual(profile['habit'], 'EVERGREEN' if name.endswith('pine') else 'TEMPERATE')
            family = visuals['families'][visuals['visuals'][profile['bloomVisual']]]
            textures = []
            for key in ['greenLeaves','sparseLeaves','fullLeaves','autumnLeaves']:
                ns,path = family[key].split(':')
                model = read(assets/ns/'models'/(path+'.json'))
                ns,path = model['textures']['all'].split(':')
                textures.append((assets/ns/'textures'/(path+'.png')).read_bytes())
            self.assertEqual(len(set(textures[:3])),3,name)
            self.assertEqual(textures[0] == textures[3], name.endswith('pine'), name)

    def test_flora_registration_and_retirement(self):
        jar = self.jar('serene-seasons-blooms-and-cut-flowers')
        self.assertFalse(any('florafixture' in path for path in jar.namelist()))
        catalogue = json.loads(jar.read('flora_catalogue.json'))
        self.assertEqual(len(catalogue),46)
        tag = json.loads(jar.read('data/seasonal_blooms/tags/blocks/plants.json'))
        self.assertCountEqual(tag['values'], ['seasonal_blooms:'+prefix+slug for slug in catalogue for prefix in ('','picked_')])
        for slug in catalogue:
            self.assertIn(f'data/seasonal_blooms/forge/biome_modifier/{slug}.json',jar.namelist())
            for stage in ['dormant','leafy','budding','bloom','fading','cut']:
                self.assertIn(f'assets/seasonal_blooms/textures/block/flora/{slug}/{stage}.png',jar.namelist())
        self.assertFalse(any('regions-unexplored' in name or '/dtru' in name for name in self.index))
        self.assertIn('mods/oh-the-trees-youll-grow.pw.toml',self.index)


if __name__ == '__main__':
    unittest.main()
