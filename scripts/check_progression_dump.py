"""Targeted loaded-graph regressions. Pass generated/runtime-dumps, not a source tree."""
import json
import re
import sys
from base64 import b64decode
from collections import Counter
from fractions import Fraction
from pathlib import Path


def check(root):
    snapshot = json.loads((root / 'snapshot.json').read_bytes())['snapshot_id']

    def load(name):
        data = json.loads((root / (name + '.json')).read_bytes())
        assert data['snapshot_id'] == snapshot and not data['error_count'], name
        return data

    tags = load('tags')['item_tags']
    recipes = {r['id']: r for r in load('recipes')['recipes']}

    def counts(key, field='inputs'):
        result = Counter()
        for entry in recipes[key][field]:
            result[entry['id']] += entry['count']
        return result

    def produces(key, item):
        result = counts(key, 'outputs')
        assert set(result) == {item}, (key, result)
        return result[item]  # includes every chance roll: bound the best case

    def melt(path, metal):
        fluids = counts('tconstruct:smeltery/melting/' + path, 'fluids_out')
        assert set(fluids) == {'tconstruct:molten_' + metal}, path
        return sum(fluids.values())

    cut = 'powergrid:cutting/copper_wire_cutting'
    assert counts(cut) == {'forge:plates/copper': 1} and 'powergrid:wire' in tags['forge:wires/copper']
    assert produces(cut, 'powergrid:wire') * melt('metal/copper/wire', 'copper') == melt('metal/copper/plate', 'copper')
    diesel = 'createdieselgenerators:'
    mold = diesel + 'compression_molding/'
    bronze = 'metal/iron/'
    chain = counts(mold + 'chain')
    assert chain == {'forge:ingots/bronze': 1, 'forge:nuggets/bronze': 2}
    cost = melt('metal/bronze/ingot', 'bronze') + 2 * melt('metal/bronze/nugget', 'bronze')
    assert produces(mold + 'chain', 'minecraft:chain') * melt(bronze + 'chain', 'bronze') == cost
    for part in ('helmet', 'chestplate', 'leggings', 'boots'):
        armor = 'minecraft:chainmail_' + part
        assert produces(armor, armor) * melt(bronze + 'chain_' + part, 'bronze') <= cost * counts(armor)['minecraft:chain']
    assert counts(mold + 'bucket') == {'forge:plates/iron': 3}
    assert produces(mold + 'bucket', 'minecraft:bucket') * melt(bronze + 'bucket', 'copper') == 3 * melt(bronze + 'plate', 'bronze')
    assert counts('kubejs:hand_workshop/copper_bucket') == {'forge:ingots/copper': 3, 'minecraft:string': 1}

    for metal, prefix, stock, unit in [('diamond', 'diamond', 'gems/diamond', 100), ('gold', 'golden', 'ingots/gold', 90)]:
        tag = 'tconstruct:melting/' + metal + '/tools_costing_'
        path = 'metal/gold/' if metal == 'gold' else 'diamond/'
        assert 'minecraft:' + prefix + '_boots' in tags[tag + '4'] and melt(path + 'boots', metal) == 4 * unit
        for suffix in ('longsword', 'tachi'):
            weapon = 'epicfight:' + prefix + '_' + suffix
            assert weapon in tags[tag + '2'] and weapon not in tags[tag + '4'], weapon
            assert counts(weapon)['tconstruct:small_blade'] == 1
            assert melt(path + 'sword', metal) == counts(weapon)['forge:' + stock] * unit

    chip = diesel + 'wood_chip'
    crush = diesel + 'crushing/wood_chip_'
    assert 'minecraft:stick' in tags['forge:rods/wooden']
    assert produces(mold + 'stick', 'minecraft:stick') * produces(crush + 'sticks', chip) == counts(mold + 'stick')[chip]
    assert diesel + 'chip_wood_slab' in tags['minecraft:wooden_slabs']
    cost = Fraction(1)
    for kind, ingredient in [('block', chip), ('slab', diesel + 'chip_wood_block')]:
        name = 'chip_wood_' + kind
        recipe = diesel + 'crafting/' + name
        cost *= Fraction(counts(recipe)[ingredient], produces(recipe, diesel + name))
    assert cost * counts('minecraft:composter')['minecraft:wooden_slabs'] == produces(crush + 'composter', chip)
    slab = 'goety:silt/cobbled_siltstone_slab_from_cobbled_siltstone_slab_stonecutting'
    assert counts(slab) == {'goety:cobbled_siltstone': 1} and produces(slab, 'goety:cobbled_siltstone_slab') == 2

    assert produces('occultism:crushing/nickel_dust_from_ingot', 'creatingspace:nickel_dust') == 1
    for size in ('64k', '256k'):
        assert counts('arseng:portable_source_cell_' + size) == {
            'ae2:cell_component_' + size: 1, 'arseng:source_cell_housing': 1, 'ae2:chest': 1, 'ae2:energy_cell': 1}
    assert 'arseng:source_cell_housing' in recipes
    assert produces('goety:focus/call_focus', 'goety:call_focus') == 1
    assert counts('goety:cursed_cage') == {'bloodmagic:demonslate': 8}
    assert counts('goety:focus/sensing_focus') == {'goety:cursed_cage': 1, 'bloodmagic:demonslate': 1}
    assert counts('goety:focus/burrowing_focus') == {'bloodmagic:demonslate': 9}
    assert recipes['goety:focus/sensing_focus']['input_groups'][0]['ingredient']['type'] == 'forge:nbt'
    assert 'goety:focus/recall_focus' not in recipes and 'goety:empty_focus_burner' not in recipes
    assert 'goety:command_focus' in counts('goety:esoteric_tesseract')
    for key, shape in [('powergrid:crafting/pins', (1, 2)), ('iceandfire:copper_pile', (2, 1)),
                       ('createdeco:andesite_trapdoor', (3, 2)), ('tconstruct:smeltery/seared/seared_bricks_from_brick', (2, 2))]:
        assert recipes[key]['serializer'] == 'minecraft:crafting_shaped'
        assert tuple(b64decode(recipes[key]['serializer_payload']['base64'])[:2]) == shape, key

    # Native infusion selects before looking at pedestals; distinct extras
    # aren't enough. Also catch a later brass rewrite losing the glass color.
    for kind, color in [('aqueous', 'blue'), ('earthen', 'brown'), ('arcane', 'purple'), ('infernal', 'red')]:
        name = kind + '_spirited_glass'
        key = 'malum:spirit_infusion/' + name
        assert counts(key) == {'minecraft:' + color + '_stained_glass': 1}, key  # normalized ingredient, not stack size
        assert produces(key, 'malum:' + name) == 16

    # Malum 1.6.7 writes spirit lists last: int length, then untagged stacks
    # (present, item registry VarInt, count, null NBT). Compare identities,
    # not counts: a cheaper recipe accepts a larger stack of the same spirit.
    def payload(key):
        return b64decode(recipes[key]['serializer_payload']['base64'])

    seen = set()
    for name, quantity, amounts in [('redstone', 8, [1]), ('glowstone_dust', 8, [1]), ('gunpowder', 8, [1]),
                                    ('blazing_quartz', 4, [4]), ('quartz', 4, [2, 2]),
                                    ('amethyst_shard', 8, [2, 2]), ('prismarine_shard', 8, [2, 2])]:
        key = 'malum:spirit_crucible/' + name
        assert counts(key) == {'malum:alchemical_impetus': 1}
        assert produces(key, ('malum:' if name == 'blazing_quartz' else 'minecraft:') + name) == quantity
        raw = payload(key)
        assert raw.startswith(bytes.fromhex('0000012c00000001')), key  # 300 ticks, one durability
        pattern = len(amounts).to_bytes(4, 'big') + b''.join(
            rb'\x01([\x80-\xff]*[\x00-\x7f])' + bytes([n, 0]) for n in amounts)
        match = re.search(pattern + rb'\Z', raw)
        assert match, key
        signature = tuple(sorted(match.groups()))
        assert signature not in seen, key
        seen.add(signature)

    for kind, plain, inlaid in [('tainted_rock', 'aliment_cleansing', 'reactive_shielding'),
                                ('tainted_rock', 'fervor', 'reinforcement'), ('void', 'igneous_solace', 'spell_mastery'),
                                ('void', 'toughness', 'twinned_duration'), ('runewood', 'loyalty', 'warding'),
                                ('soulwood', 'the_arena', 'the_seas')]:
        tablet = 'malum:' + kind + '_tablet'
        prep = 'kubejs:malum/inlay_' + kind + '_tablet'
        assert counts(prep)[tablet] == produces(prep, tablet) == 1
        for name in (plain, inlaid):
            key = 'malum:runeworking/rune_of_' + name
            assert produces(key, 'malum:rune_of_' + name) == 1
            primary = recipes[key]['input_groups'][0]['ingredient']
            assert primary['item'] == tablet and primary['type'] == 'forge:nbt'
            assert ('bc_inlaid:1' in primary.get('nbt', '')) == (name == inlaid), key
            # Lodestone writes the secondary count immediately before the
            # output stack. Normalized ingredient counts omit this value.
            amount = 32 if kind in ('runewood', 'soulwood') else 16
            assert re.search(bytes([amount]) + rb'\x01[\x80-\xff]*[\x00-\x7f]\x01\x00\Z', payload(key)), key
            if name == inlaid:
                assert b'bc_inlaid' in payload(prep), prep

    loot = load('loot')['tables']
    for key, chest in [('simplekey', 'simple_dungeon/entrance_chest'), ('minekey', 'mines/mine_key_loot'),
                       ('mineentrancekey', 'standard_dungeon/mines_key')]:
        item = 'bloodmagic:' + key
        assert item in json.dumps(loot['bloodmagic:chests/' + chest])
        assert not any(item in counts(r, 'outputs') for r in recipes), item
    print('PASS', snapshot, 'loaded recycling and progression recipes; loot tables before modifiers')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
