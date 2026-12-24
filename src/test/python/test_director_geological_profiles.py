"""Pack-side migration contract. Forge separately checks live tags, actors and sound IDs."""
import json
from pathlib import Path
import unittest


DATA = Path(__file__).resolve().parents[3] / 'kubejs/data/depth_scaled_cave_encounters'


class DirectorGeologicalProfilesTest(unittest.TestCase):
    def test_boss_separation_and_native_spawn_rules(self):
        import tomllib
        pack = DATA.parents[2]
        known = {'born_in_chaos_v1:' + name for name in ('nightmare_stalker', 'missioner', 'lifestealer')}
        found = set()
        for path in (DATA / 'geological_ecologies').glob('*.json'):
            actors = json.loads(path.read_text())['director']
            self.assertTrue(any(a['role'] == 'heavy' and not a.get('condition') for a in actors), path)
            self.assertTrue(any(a['role'] == 'boss' for a in actors), path)
            for actor in actors:
                self.assertNotIn('krampus', actor['entity'])
                self.assertEqual(actor['role'] == 'boss', actor['entity'] in known)
                if actor['role'] == 'boss':
                    found.add(actor['entity'])
                    self.assertEqual(actor['minimum_depth'], .5)
                    self.assertEqual((actor['maximum_per_packet'], actor['maximum_per_encounter']), (1, 1))
        self.assertEqual(found, known)
        def rules(node):
            for name, value in node.items():
                if isinstance(value, dict):
                    yield from rules(value)
                else:
                    yield name, value
        actual = dict(rules(tomllib.loads((pack / 'config/globalgamerules-common.toml').read_text())))
        for name in ('lifestealerSpawn', 'missionarySpawn', 'krampusSpawn', 'theappearanceoftheNightmareStalker'):
            self.assertIs(actual[name], False)
        self.assertIs(actual['naughtinessMechanics'], True)

    def test_every_habitat_owns_its_encounter_behavior(self):
        habitats = {p.stem: json.loads(p.read_text()) for p in (DATA / 'geological_ecologies').glob('*.json')}
        self.assertEqual(len(habitats), 10)
        self.assertEqual(set(habitats), {p.stem for p in (DATA / 'tags/blocks/geology').glob('*.json')})
        for name, habitat in habitats.items():
            with self.subTest(habitat=name):
                self.assertEqual(habitat['schema_version'], 2)
                self.assertEqual(habitat['raw_rock_tag'], f'depth_scaled_cave_encounters:geology/{name}')
                self.assertTrue(habitat['director'])
                profile = habitat['encounter']
                self.assertNotIn('noise_scale', profile)
                self.assertTrue(profile['warning_sounds'])
                self.assertIsInstance(profile['maximize_directions'], bool)
                for key in ('cadence_seconds', 'warning_seconds'):
                    self.assertGreater(profile[key]['minimum'], 0)
                    self.assertLessEqual(profile[key]['minimum'], profile[key]['maximum'])
                for key in ('surge_seconds', 'recovery_seconds', 'packet_interval_ticks',
                            'deep_budget_per_player', 'deep_active_target_per_player'):
                    self.assertGreater(profile[key], 0)
