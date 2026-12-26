"""Dedicated-server diagnostic on a fresh packaged server; no overlays or world reuse.

./pack-test-lock.main.kts run test lineage-industry -- python scripts/lineage_checks/industry.py BUILD
Requires a Smoke pair containing the dimensional economies. Not a release tier.
"""
import json
import sys
import time
from session import Run, require


def workshop(c):
    c.load(0, 0, 2)
    for command in (
        'fill 0 199 0 15 199 15 minecraft:bedrock',
        'fill 0 200 0 4 202 4 tconstruct:scorched_bricks',
        'fill 1 201 1 3 202 3 minecraft:air',
        'setblock 1 201 0 tconstruct:scorched_fuel_tank',
        'setblock 3 202 0 tconstruct:scorched_chute[facing=north]',
        'setblock 0 201 2 tconstruct:scorched_drain[facing=west]',
        'setblock 2 201 0 tconstruct:foundry_controller[facing=north]',
        'setblock 7 200 1 tconstruct:seared_fuel_tank{tank:{FluidName:"minecraft:lava",Amount:1000}}',
        'setblock 7 201 1 tconstruct:seared_melter[facing=north]',
        'setblock 7 202 1 hopper{Items:[{Slot:0b,id:"tconstruct:blaze_head",Count:1b}]}',
    ):
        c.send(command)
    c.check('if data block 2 201 0 {inventory:{size:18b},multiblock:{}}')
    c.send('setblock 3 203 0 hopper{Items:[{Slot:0b,id:"tconstruct:ichor_slime_crystal",Count:18b}]}')
    blood = '{tank:{FluidName:"tconstruct:blazing_blood",Amount:100}}'
    c.check('if data block 7 201 1 '+blood, 60)
    c.check('if data block 2 201 0 inventory.items[17]')
    c.send('setblock 6 200 1 tconstruct:scorched_fuel_tank')
    c.send('setblock 6 201 1 tconstruct:seared_faucet[facing=west]')
    c.send('setblock 6 202 1 minecraft:redstone_block')
    c.check('if data block 6 200 1 '+blood)
    c.check('if data block 7 201 1 {tank:{Amount:0}}')
    c.command('clone 6 200 1 6 200 1 1 201 0 replace move', 'Successfully cloned 1 block')
    c.check('if data block 2 201 0 {tank:{fluids:[{Amount:180,FluidName:"tconstruct:blazing_blood"},'
            '{Amount:3600,FluidName:"tconstruct:ichor"}]}} unless data block 2 201 0 inventory.items[0] '
            'unless data block 1 201 0 tank.FluidName', 60)
    c.load(-3, 2)
    c.send('setblock -1 200 2 tconstruct:scorched_fuel_tank')
    c.send('setblock -1 201 2 tconstruct:scorched_faucet[facing=west]')
    c.send('setblock -1 202 2 redstone_block')
    c.check('if data block -1 200 2 {tank:{Amount:180,FluidName:"tconstruct:blazing_blood"}}')
    c.send('setblock -1 202 2 air')
    c.send('setblock -1 201 2 air')
    c.command('clone -1 200 2 -1 200 2 6 200 5 replace move', 'Successfully cloned 1 block')
    c.send('setblock -1 200 2 tconstruct:seared_table')
    c.send('setblock -2 200 2 hopper[facing=east]{Items:[{Slot:0b,id:"minecraft:charcoal",Count:1b}]}')
    c.check('if data block -1 200 2 {Items:[{Slot:0b,id:"minecraft:charcoal"}]}')
    c.send('setblock -1 201 2 tconstruct:seared_faucet[facing=west]')
    c.send('setblock -1 202 2 redstone_block')
    c.check('if data block -1 200 2 {Items:[{Slot:1b,id:"automated_excavation_fuel:excavation_charge",Count:1b}]} '
            'if data block 2 201 0 {tank:{fluids:[{Amount:3400,FluidName:"tconstruct:ichor"}]}}', 30)


def wait_ticks(c, count):
    def tick():
        return int(c.command('time query gametime', r'The time is (\d+)')[1])
    start = tick()
    deadline = time.monotonic()+90
    while tick()-start < count:
        require(time.monotonic() < deadline, 'server ticks stalled')
        time.sleep(1)


def breakers(c):
    c.send('setblock 11 200 10 automated_excavation_fuel:excavation_feed')
    for z, machine in ((10, 'drill'), (12, 'saw')):
        c.send(f'setblock 8 200 {z} create:creative_motor[facing=east]{{ScrollValue:64}}')
        c.send(f'setblock 9 200 {z} create:mechanical_{machine}[facing=east]')
    c.send('setblock 10 200 10 stone')
    c.send('fill 10 200 12 10 203 12 oak_log')
    c.send('fill 9 204 11 11 204 13 oak_leaves[persistent=true]')
    wait_ticks(c, 100)
    for z in (10, 12):
        c.check(f'if data block 9 200 {z} {{Speed:64.0f,Progress:0}}')
    c.check('if block 10 200 10 stone if block 10 200 12 oak_log if data block 11 200 10 {Breaks:0}')
    c.send('setblock -1 199 2 hopper')
    c.check('if data block -1 199 2 {Items:[{id:"automated_excavation_fuel:excavation_charge",Count:1b}]}')
    c.command('clone -1 199 2 -1 199 2 11 201 10 replace move', 'Successfully cloned 1 block')
    c.check('if block 10 200 10 air if block 10 200 12 air if block 10 203 12 air '
            'if block 10 204 12 air if data block 11 200 10 {Breaks:186}')
    c.send('setblock 10 200 10 bedrock')
    wait_ticks(c, 60)
    c.check('if block 10 200 10 bedrock if data block 11 200 10 {Breaks:186}')
    c.send('setblock 10 200 10 stone')
    c.check('if block 10 200 10 air if data block 11 200 10 {Breaks:185}')


def blasts(c):
    c.send('fill 20 199 20 30 199 30 bedrock')
    c.send('setblock 11 200 10 air')
    for units in (0, 3):
        if units:
            c.send('setblock 11 200 10 automated_excavation_fuel:excavation_feed{Breaks:3}')
        c.send('fill 24 200 24 26 200 26 dirt')
        c.command('summon tnt 25.5 201 25.5 {Fuse:20s}', 'Summoned new')
        wait_ticks(c, 80)
        c.command('fill 24 200 24 26 200 26 stone replace dirt', f'Successfully filled {9-units} block')
    c.check('if data block 11 200 10 {Breaks:0}')
    c.send('setblock 11 200 10 air')


def remote(c):
    c.send('execute in aether:the_aether run forceload add 40 0')
    c.send('execute in minecraft:the_nether run forceload add 22 34')
    c.check('in aether:the_aether if loaded 40 160 1', 120)
    c.check('in minecraft:the_nether if loaded 22 106 34', 120)
    for x, block in enumerate(('powered_chunk_loaders:aethereum_supplier', 'powered_chunk_loaders:aetheric_diffuser',
                               'ars_nouveau:source_jar{source:10000}'), 40):
        c.send(f'execute in aether:the_aether run setblock {x} 160 1 {block}')
    c.send('execute in minecraft:the_nether run setblock 22 106 34 powered_chunk_loaders:aethereum_anchor')
    c.command('execute in minecraft:the_nether run forceload remove 22 34', 'Unmarked chunk')
    wait_ticks(c, 100)
    return identity(c)


def identity(c):
    c.command('list', 'There are 0 of a max')
    c.command('execute in minecraft:the_nether run forceload query', 'No force loaded chunks')
    c.check('in minecraft:the_nether if loaded 22 106 34', 60)
    def source():
        return int(c.command('execute in aether:the_aether run data get block 42 160 1 source',
                             r'following block data: (\d+)')[1])
    before = source()
    wait_ticks(c, 80)
    cost = before-source()
    require(cost >= 72 and cost % 18 == 0, f'unexpected 3x3 payment: {cost}')
    return c.command('execute in minecraft:the_nether run data get block 22 106 34 Node',
                     r'following block data: (\[I; [\d, -]+\])')[1]


def main(build):
    run = Run('industry', build)
    server = run.server('fixture', 6)
    with run.boot(server, 'initial') as c:
        for dimension in ('overworld', 'nether', 'aether', 'bumblezone'):
            font = server/'config/timed_expeditions/fonts'/f'{dimension}.json'
            require(json.loads(font.read_text()).get('coordinateScale') == 1.0,
                    f'expected a fresh 1:1 Font configuration: {font}')
        workshop(c)
        blasts(c)
        breakers(c)
        node = remote(c)
        run.record('preloaded batch and stationary breakers', node=node)
    with run.boot(server, 'restart') as c:
        require(identity(c) == node, 'different anchor after restart')
        c.check('if data block 11 200 10 {Breaks:185}')
        c.send('execute in aether:the_aether run forceload remove 40 0')
        c.check('in aether:the_aether unless loaded 42 160 1', 120)
        c.check('in minecraft:the_nether unless loaded 22 106 34', 120)
        wait_ticks(c, 100)
        c.check('in minecraft:the_nether unless loaded 22 106 34')
        c.send('execute in aether:the_aether run forceload add 40 0')
        require(identity(c) == node, 'different anchor after recovery')
    run.record('industry diagnostic complete')


if __name__ == '__main__':
    main(int(sys.argv[1]))
