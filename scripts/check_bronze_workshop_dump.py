"""Check the workshop against one fresh /runtimedata dump, not a source-only recipe mock."""
import json
import re
import sys
from collections import Counter
from pathlib import Path


def check(root):
    snapshot = json.loads((root / 'snapshot.json').read_bytes())['snapshot_id']

    def load(name):
        data = json.loads((root / (name + '.json')).read_bytes())
        assert data['snapshot_id'] == snapshot and not data['error_count'], name
        return data

    tags = load('tags')['item_tags']
    for form, item in [('ingots', 'tiningot'), ('nuggets', 'tinnugget'), ('storage_blocks', 'tin_block')]:
        assert 'fallout_wastelands_:' + item in tags['forge:' + form + '/tin'], form
    registries = load('registries')
    for key in ('items', 'blocks'):
        assert not [k for k in registries[key] if 'ironstone' in k], key
    recipes = {r['id']: r for r in load('recipes')['recipes']}
    assert not [k for k in recipes if 'ironstone' in k]
    assert len([k for k in recipes if k.startswith('better_ore_geology:compat/createsifter/sifting/')]) == 64

    def ids(recipe, field='inputs'):
        return {x['id'] for x in recipes[recipe][field]}

    def fluid(recipe, name, volume, field='fluids_out'):
        assert [(x['id'], x['count']) for x in recipes[recipe][field]] == [('tconstruct:molten_' + name, volume)], recipe

    sift = 'better_ore_geology:compat/createsifter/sifting/'
    nuclear = 'better_nuclear_engineering:'
    for family, metal in [('ghostpitch', 'uranium'), ('embercrown', 'thorium')]:
        for mesh in ('string', 'andesite', 'zinc', 'brass'):
            for state in ('dry', 'wet'):
                name = f'{sift}{family}/{mesh}_{state}'
                assert recipes[name]['outputs'][0]['id'] == nuclear + metal + '_nugget', name
    assert nuclear+'mineral_sample' not in registries['items']
    assert nuclear+'mixing/graphite_dust' not in recipes
    assert 'fallout_wastelands_:lead_ingot' in ids(nuclear+'mixing/enderium_blend')
    for part in ('fission_reactor_casing', 'heat_exchanger_casing', 'turbine_casing',
                 'lead_steel_reflector', 'steel_turbine_rotor_blade'):
        assert 'forge:ingots/bronze' in ids(nuclear + 'fabrication/' + part), part
    assert 'forge:ingots/bronze' in ids(nuclear + 'mixing/thermoconducting_alloy')
    for metal in ('lead', 'aluminum'):
        paths = [f'fabrication/{metal}_fission_heat_sink', f'fabrication/{metal}_fission_coolant_heater',
                 f'mixing/{metal}_nak']
        if metal == 'lead':
            paths += ['fabrication/fission_reactor_casing', 'fabrication/lead_steel_reflector',
                      'fabrication/californium_source', 'compacting/radiation_lining']
        for path in paths:
            assert f'fallout_wastelands_:{metal}_ingot' in ids(nuclear + path), path
    for family in ('brassroot', 'highland_skarn'):
        assert 'creatingspace:nickel_nugget' in ids(sift + family + '/andesite_dry', 'outputs')
    for name in ('occultism:ritual/summon_foliot_crusher', 'goety:empty_focus_craft2',
                 'twilightforest:material/raw_ironwood'):
        assert 'better_ore_geology:ore_chunk_tin_quartz' in ids(name), name
    alloy = 'tconstruct:smeltery/alloys/molten_bronze'
    assert ids(alloy) == {'forge:molten_copper', 'forge:molten_tin'}
    fluid(alloy, 'bronze', 360)
    for method in ('mixing', 'fluid_mixer'):
        fluid('kubejs:geology/' + method + '/bronze', 'bronze', 360)
    mixer = recipes['kubejs:geology/mixing/bronze']
    assert {x['id']: x['count'] for x in mixer['fluids_in']} == {'tconstruct:molten_copper': 270, 'tconstruct:molten_tin': 90}
    for form, amount in [('ingot', 90), ('nugget', 10), ('block', 810)]:
        fluid('tconstruct:smeltery/melting/metal/bronze/' + form, 'bronze', amount)
        assert 'tconstruct:smeltery/melting/metal/iron/' + form not in recipes
        tag = 'storage_blocks' if form == 'block' else form+'s'
        assert tags['forge:'+tag+'/bronze'] == ['kubejs:bronze_'+form]
        for suffix in ([''] if form == 'block' else ['_sand_cast', '_gold_cast']):
            cast = 'tconstruct:smeltery/casting/metal/bronze/' + form + suffix
            fluid(cast, 'bronze', amount, 'fluids_in')
            assert ids(cast, 'outputs') == {'kubejs:bronze_' + form}, cast
    assert ids('tconstruct:tools/materials/bronze/ingot', 'outputs') == {'tconstruct:bronze'}
    assert 'tconstruct:tools/materials/casting/bronze' in recipes
    assert 'forge:molten_bronze' in ids('tconstruct:smeltery/alloys/molten_invar')
    bucket = recipes['kubejs:hand_workshop/copper_bucket']
    assert Counter(i['id'] for i in bucket['inputs']) == {'minecraft:string': 1, 'forge:ingots/copper': 3}
    fluid('tconstruct:smeltery/melting/metal/iron/bucket', 'copper', 270)

    for name in ('sophisticatedstorage:double_iron_chest', 'sophisticatedbackpacks:iron_backpack',
                 'adpother:iron_vacuum_tube', 'quark:building/crafting/iron_plate',
                 'dawnoftimebuilder:cast_iron_teacup_decorated', 'kubejs:fonts/companions/iron_collar'):
        assert ids(name) & {'forge:ingots/brass', 'create:brass_ingot'}, name
        assert not ids(name) & {'forge:ingots/iron', 'forge:storage_blocks/iron', 'forge:nuggets/iron'}, name
    for name in ('ae2/sky_steel_ingot', 'geology/tungsten_carbide_insert', 'aerospace/titanium_thermal_plate'):
        assert 'kubejs:bronze_ingot' in ids('kubejs:transition/' + name), name
    assert 'forge:storage_blocks/bronze' in ids('fallout_wastelands_:craft_pa_frame')
    assert 'kubejs:bronze_ingot' in ids('kubejs:fonts/nether/boiler_heater')
    assert 'create:iron_sheet' in ids('kubejs:tacz/pressure/tacz/gun/deagle')
    retired = set(json.loads((Path(__file__).parents[1] / 'kubejs/config/retired_workshop_items.json').read_bytes()))
    relics = {'aether:iron_ring', 'aether:iron_gloves', 'aether:iron_pendant', 'fallout_wastelands_:tire_iron'}
    relics.update('armoroftheages:iron_plate_armor_' + part for part in ('head','chest','legs','feet'))
    for name, row in recipes.items():
        ingredients = ids(name)
        assert not ids(name,'outputs') & retired, name
        if name != 'aether:iron_gloves_repairing':
            assert not ids(name, 'outputs') & relics, name
        if ingredients & relics:
            assert not row['fluids_out'] and not any(re.search(r'_(ingot|nugget|dust)$', i) for i in ids(name,'outputs')), name
        assert not (ingredients | ids(name,'fluids_in') | ids(name,'fluids_out')) & {
            'forge:molten_iron', 'tconstruct:molten_iron', 'forge:molten_steel', 'tconstruct:molten_steel'}, name
        if 'melting' not in row['type']:
            assert not ingredients & {'forge:ingots/steel', 'forge:nuggets/steel', 'forge:storage_blocks/steel'}, name
    loot = json.dumps(load('loot')['tables'])
    assert all(('"' + relic + '"') in loot for relic in relics)
    print(f'PASS {snapshot}: tin, bronze casting and alloying, first bucket, tiers, relics and retirements ({len(recipes)} recipe IDs)')


if __name__ == '__main__':
    check(Path(sys.argv[1]))
