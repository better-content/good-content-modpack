#!/usr/bin/env python3
"""Check the shipped Mellow default and its ore lighting policy."""
import hashlib
from pathlib import Path
import re
import tomllib
import unittest
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SHADER = 'shaderpacks/Mellow-v3.5.1.zip'
SETTINGS = SHADER + '.txt'


class OreGlowDisabledTests(unittest.TestCase):
    def test_only_lit_redstone_ore_gets_a_special_material(self):
        with ZipFile(ROOT / SHADER) as archive:
            self.assertIsNone(archive.testzip())
            mappings = archive.read('shaders/block.properties').decode().replace('\\\r\n', ' ').replace('\\\n', ' ')
        blocks = [block for row in mappings.splitlines() if row.startswith('block.')
                  for block in row.split('=', 1)[1].split()]
        self.assertEqual({block for block in blocks if '_ore' in block},
                         {'minecraft:redstone_ore:lit=true', 'minecraft:deepslate_redstone_ore:lit=true'})

    def test_mellow_uses_stock_dh_transition(self):
        stock = ('bool transition_to_dh(vec3 PlayerPos, const bool IsDHPass, float Dither) { '
                 'float Bias = float(IsDHPass) * far / 32; float Fade = Dither * 8; '
                 'return length(PlayerPos) > far - DH_CUTOFF - Bias + Fade; }')
        programs = ('dh_terrain', 'dh_water', 'gbuffers_terrain', 'gbuffers_water',
                    'gbuffers_entities', 'gbuffers_textured_lit', 'clrwl_gbuffers')
        with ZipFile(ROOT / SHADER) as archive:
            for path in ['shaders/lib/distant_horizons.glsl',
                         *(f'shaders/program/{name}.fsh' for name in programs)]:
                with self.subTest(path=path):
                    source = re.sub(r'//[^\n]*', '', archive.read(path).decode())
                    code = ' '.join(source.split())
                    self.assertEqual(code.count(stock), 1)
                    if path.endswith('.fsh'):
                        self.assertRegex(source, r'(?m)^#define DH_CUTOFF 16\b')
                        dh = Path(path).name.startswith('dh_')
                        condition = ('!transition_to_dh(PlayerPos, true, Dither)' if dh
                                     else 'transition_to_dh(PlayerPos, false, Dither)')
                        self.assertEqual(code.count(f'if ({condition})'), 1)
        self.assertNotRegex((ROOT / SETTINGS).read_text(), r'(?m)^\s*DH_CUTOFF\s*=')

    def test_overworld_particles_use_dh_depth_not_terrain_cutoff(self):
        with ZipFile(ROOT / SHADER) as archive:
            base = 'shaders/world0/gbuffers_particles.'
            self.assertEqual(archive.read(base + 'vsh'),
                             archive.read('shaders/world0/gbuffers_textured_lit.vsh'))
            self.assertIn(b'#include "/program/gbuffers_particles.fsh"', archive.read(base + 'fsh'))
            main = archive.read('shaders/program/gbuffers_particles.fsh').decode().split('void main() {')[1]
            self.assertNotIn('transition_to_dh(', main)
            self.assertIn('texelFetch(dhDepthTex1,', main)
            self.assertIn('terrainDepth < 1.0 && screen_view(vec3(ScreenPos.xy, terrainDepth), true).z > ViewPos.z', main)
            self.assertIn('Color.a < alphaTestRef', main)

    def test_held_lighting_uses_emission_in_either_hand_without_a_palette_entry(self):
        with ZipFile(ROOT / SHADER) as archive:
            palette = archive.read('shaders/item.properties').decode()
            orange = next(row.split('=', 1)[1].split() for row in palette.splitlines() if row.startswith('item.10022='))
            self.assertIn('aether:ambrosium_torch', orange)
            self.assertIn('minecraft:torch', orange)
            for name in archive.namelist():
                if not name.endswith(('.fsh', '.vsh', '.glsl')):
                    continue
                source = archive.read(name).decode()
                if 'uniform int heldBlockLightValue;' in source:
                    self.assertEqual(1, source.count('uniform int heldBlockLightValue2;'), name)
                if 'float HandheldLight =' in source:
                    self.assertIn('max(heldBlockLightValue, heldBlockLightValue2) - Dist', source, name)
                if 'vec3 ItemColor = hardcoded_light_colors' in source:
                    self.assertIn('if(max(heldBlockLightValue, heldBlockLightValue2) > 0)', source, name)
                    self.assertIn('lightId == -1 ? 10022 : lightId', source, name)
                    self.assertNotIn('heldItemId != -1 || heldItemId2 != -1', source, name)

    def test_mellow_is_only_shader_and_enabled(self):
        self.assertEqual({path.name for path in (ROOT / 'shaderpacks').iterdir()},
                         {Path(SHADER).name, Path(SETTINGS).name})
        config = (ROOT / 'config/oculus.properties').read_text().splitlines()
        self.assertEqual([row for row in config if row.startswith('shaderPack=')],
                         ['shaderPack=' + Path(SHADER).name])
        self.assertEqual([row for row in config if row.startswith('enableShaders=')],
                         ['enableShaders=true'])

    def test_shader_files_are_hash_pinned(self):
        pack = tomllib.loads((ROOT / 'pack.toml').read_text())
        index_data = (ROOT / pack['index']['file']).read_bytes()
        self.assertEqual(pack['index']['hash'], hashlib.sha256(index_data).hexdigest())
        records = tomllib.loads(index_data.decode())['files']
        for name in (SHADER, SETTINGS, 'config/oculus.properties'):
            matches = [record for record in records if record['file'] == name]
            self.assertEqual(len(matches), 1, name)
            self.assertEqual(matches[0]['hash'], hashlib.sha256((ROOT / name).read_bytes()).hexdigest())


if __name__ == '__main__':
    unittest.main()
