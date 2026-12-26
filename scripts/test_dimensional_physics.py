"""Static candidate checks only. Never installs these profiles or touches a save."""
import json
from pathlib import Path
import sys
import tomllib
from zipfile import ZipFile

PACK = Path(__file__).resolve().parents[1]
RBP = PACK / 'config/rbp'
FIXTURE = PACK / 'test-support/dimensional-physics'


def read(path):
    return tomllib.loads(path.read_text())


def check():
    template = read(RBP / 'world_definitions/overworld.toml')
    assert template['PhysicsEnabled'] and template['ChunkAnalysis']['Enabled']
    assert template['Physics']['PhysicsEngine'] == 'realistic'
    assert read(RBP / 'rbp-common.toml')['Defaults']['DefaultWorldDefinition'] == ''
    for name, dim in [('bumblezone', 'the_bumblezone:the_bumblezone'), ('nether', 'minecraft:the_nether')]:
        actual = read(FIXTURE / f'world_definitions/{name}.toml')
        assert actual == {**template, 'Dimensions': [dim]}, name
    for base in (RBP, FIXTURE):
        for f in (base / 'world_definitions').glob('*.toml'):
            assert 'aether:the_aether' not in read(f)['Dimensions'], f
    seen = set()
    for f in (FIXTURE / 'block_definitions').glob('*.toml'):
        profile = read(f)
        assert profile['ChunkAnalysis']['Enabled'], f
        assert profile['Physics']['Mass'] > 0 and profile['Physics']['SupportStrength'] > 0, f
        assert 0 <= profile['Physics']['BeamStrength'] < 1, f
        for block in profile['Blocks']:
            assert block.startswith('the_bumblezone:') and block not in seen, block
            seen.add(block)
    assert {'the_bumblezone:'+name for name in ('porous_honeycomb_block','filled_porous_honeycomb_block',
            'honeycomb_brood_block','honey_crystal','beehive_beeswax','sugar_infused_stone')} <= seen
    if len(sys.argv) > 1:
        with ZipFile(sys.argv[1]) as jar:
            for block in seen:
                json.loads(jar.read('assets/the_bumblezone/blockstates/'+block.split(':')[1]+'.json'))
    print(f'{len(seen)} hive blocks; candidate worlds match Overworld. No runtime stability claim.')


if __name__ == '__main__':
    check()
