"""Inspect a stopped, disposable winter fixture. Saved states do not prove client timing.

Use the normal preset, seed 220033, Serene Seasons starting_sub_season=11,
sub_season_duration=21, and the transition profiles. Check /locate biome
midgard:maple_forest, then /forceload add 384 448 496 544 and stop cleanly.
Supply that fixture's world directory. Never launch or modify a save here.
"""
import argparse
from collections import Counter
import gzip
from pathlib import Path
import struct
import zlib
from structure_loot_inputs import NbtReader


class RegionReader(NbtReader):
    def payload(self, kind, depth=0):
        if kind != 12:
            return super().payload(kind, depth)
        count = self.number('i')
        if not 0 <= count <= 65536:
            raise ValueError('invalid long array')
        return struct.unpack(f'>{count}Q', self.stream.read(8 * count))


def states(section):
    storage = section.get('block_states', {})
    palette = storage.get('palette', [])
    if not any(p['Name'].startswith(('dtmidgard:', 'better_seasonal_flora:')) for p in palette):
        return
    if len(palette) == 1:
        yield palette[0], 4096
        return
    # 1.20.1 does not span a palette index across a long boundary. The palette
    # itself can retain unused entries after shedding, so count actual voxels.
    bits = max(4, (len(palette)-1).bit_length())
    per_long = 64 // bits
    data = storage['data']
    counts = Counter((data[i // per_long] >> (bits * (i % per_long))) & ((1 << bits)-1) for i in range(4096))
    for index, count in counts.items():
        yield palette[index], count


def check(world):
    calendar = NbtReader(gzip.decompress((world/'data/seasons.dat').read_bytes())).root()['data']
    if calendar['SeasonCycleTicks'] // (21 * 24000) != 10:
        raise ValueError('expected a midwinter fixture at the pack calendar length')
    counts = Counter()
    regions = {}
    for x in range(24,32):
        for z in range(28,35):
            key = (x >> 5, z >> 5)
            if key not in regions:
                regions[key] = (world/f'region/r.{key[0]}.{key[1]}.mca').read_bytes()
            data = regions[key]
            slot = 4 * (x % 32 + (z % 32)*32)
            off = int.from_bytes(data[slot:slot+3],'big') * 4096
            length = int.from_bytes(data[off:off+4],'big')
            if not off or data[off+4] != 2:
                raise ValueError(f'missing or unsupported chunk {x},{z}')
            chunk = RegionReader(zlib.decompress(data[off+5:off+4+length])).root()
            if (chunk['xPos'], chunk['zPos'], chunk['Status']) != (x,z,'minecraft:full'):
                raise ValueError(f'incomplete fixture at {x},{z}')
            for section in chunk['sections']:
                for entry, n in states(section):
                    name = entry['Name']
                    if name.startswith('better_seasonal_flora:'):
                        if entry['Properties']['stage'] != '0':
                            raise ValueError(f'non-dormant {name} in winter at chunk {x},{z}')
                        counts['dormant'] += n
                    if name.startswith('dtmidgard:'):
                        counts[name] += n
                        if name.endswith('_leaves') and not name.endswith('pine_leaves'):
                            raise ValueError(f'{n} winter {name} in chunk {x},{z}')
    for required in ('dtmidgard:maple_branch', 'dtmidgard:pine_leaves', 'dormant'):
        if not counts[required]:
            raise ValueError('fixture lacks '+required)
    print('56 saved midwinter chunks:', dict(counts))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('world',type=Path)
    check(parser.parse_args().world)
