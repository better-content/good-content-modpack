"""Fresh, disposable dedicated-server diagnostic. Not a release receipt.
./pack-test-lock.main.kts run test me-industry -- python3 scripts/lineage_checks/me_industry.py BUILD
"""
import re
import time
from session import Run, require


def setup(c):
    c.load(0, 0, 2)
    for cmd in (
        'fill 0 199 0 15 199 15 bedrock',
        'setblock 6 200 1 tconstruct:seared_table',
        'setblock 5 200 1 hopper[facing=east]{Items:[{Slot:0b,id:"ae2:cell_component_1k",Count:1b}]}',
        'setblock 7 201 1 tconstruct:seared_fuel_tank{tank:{FluidName:"minecraft:water",Amount:32000}}',
        'setblock 6 201 1 tconstruct:seared_faucet[facing=west]',
        'setblock 6 202 1 redstone_block',
        'setblock 9 200 3 create:basin',
        'setblock 9 202 3 create:mechanical_press[facing=east]',
        'setblock 8 202 3 create:creative_motor[facing=east]{ScrollValue:128}',
        'setblock 10 200 3 hopper[facing=west]{Items:[{Slot:0b,id:"ae2:matter_ball",Count:8b},'
        '{Slot:1b,id:"ae2:cell_component_64k",Count:1b}]}',
        'setblock 12 200 7 create:depot',
        'setblock 11 200 7 hopper[facing=east]{Items:[{Slot:0b,id:"minecraft:gold_ingot",Count:1b}]}',
        'setblock 12 202 7 create:deployer[facing=down,axis_along_first=true]',
        'setblock 12 203 7 hopper{Items:[{Slot:0b,id:"ae2:logic_processor_press",Count:1b}]}',
        'setblock 11 202 7 create:creative_motor[facing=east]{ScrollValue:128}',
        'setblock 2 200 2 ae2:energy_acceptor',
        'setblock 3 200 2 ae2:creative_energy_cell',
        'setblock 2 200 3 ae2:drive',
        'setblock 3 200 3 ae2:chest',
        'setblock 1 200 2 ars_nouveau:source_jar{source:5000,max_source:10000}',
    ):
        c.send(cmd)


def supply(c, x):
    pos = f'{x} 200 2'
    pattern = re.escape(pos.replace(' ', ', ')) + r' has the following block data: .*?source: (\d+)'
    return int(c.command('data get block '+pos, pattern)[1])


def exercise(c):
    setup(c)
    c.check('if data block 12 200 7 {HeldItem:{Item:{id:"ae2:printed_logic_processor"}}} '
            'if data block 12 202 7 {HeldItem:{id:"ae2:logic_processor_press"}}', 45)
    c.check('if data block 9 200 3 {OutputItems:{Items:[{id:"ae2:singularity",Count:1b}]}} '
            'unless data block 9 200 3 InputItems.Items[0]', 45)
    first = supply(c, 1)
    time.sleep(3)
    require(0 < supply(c, 1) < first <= 5000, 'controllerless idle did not spend Source')
    c.send('setblock 4 200 2 ae2:controller')
    c.check('if block 4 200 2 ae2:controller[state=online]')
    c.send('setblock 1 200 2 air')
    c.check('if block 4 200 2 ae2:controller[state=offline]')
    c.send('setblock 5 200 2 ars_nouveau:source_jar{source:5000,max_source:10000}')
    c.check('if block 4 200 2 ae2:controller[state=online]')
    require(supply(c, 5) < 5000, 'controller jar not used')
    c.send('setblock 3 200 2 air')
    c.check('if block 4 200 2 ae2:controller[state=offline]')
    remaining = supply(c, 5)
    time.sleep(3)
    require(supply(c, 5) == remaining, 'Source spent without energy')
    c.send('setblock 3 200 2 ae2:creative_energy_cell')
    c.check('if block 4 200 2 ae2:controller[state=online]')
    c.check('if data block 6 200 1 {Items:[{Slot:0b,id:"ae2:cell_component_1k"},'
            '{Slot:1b,id:"ae2:matter_ball"}]} unless data block 7 201 1 tank.FluidName', 270)
    c.send('setblock 6 199 1 hopper')
    c.check('if data block 6 199 1 {Items:[{id:"ae2:matter_ball",Count:1b}]} '
            'if data block 6 200 1 {Items:[{Slot:0b,id:"ae2:cell_component_1k"}]} '
            'unless data block 6 200 1 Items[1]')


def offline_balance(c):
    c.check('if block 4 200 2 ae2:controller[state=offline]')
    row = c.command('data get block 4 200 2', r'4, 200, 2 has the following block data: ([^\n]+)')[1]
    match = re.search(r'"cross_mod_fixes:prepaid_source": ([0-9.eE-]+)d', row)
    return supply(c, 5), float(match[1]) if match else 0


def check(run, server):
    with run.boot(server, 'industry') as c:
        exercise(c)
        # Stop after a fractional debit, without letting restart work spend the sample.
        for _ in range(4):
            c.send('setblock 3 200 2 air')
            balance = offline_balance(c)
            if 0 < balance[1] < 1:
                break
            c.send('setblock 3 200 2 ae2:creative_energy_cell')
            c.check('if block 4 200 2 ae2:controller[state=online]')
        require(0 < balance[1] < 1, 'no prepaid fractional sample')
    require(not list((server/'crash-reports').glob('*')), 'diagnostic crashed')
    with run.boot(server, 'restart') as c:
        c.load(0, 0, 2)
        require(offline_balance(c) == balance, 'jar or credit changed at restart')
        c.send('setblock 3 200 2 ae2:creative_energy_cell')
        c.check('if block 4 200 2 ae2:controller[state=online]')
        require(supply(c, 5) < balance[0], 'network did not resume consumption')
    require(not list((server/'crash-reports').glob('*')), 'restart crashed')
    run.record('completed', diagnostic=True, phase='me-industry')


if __name__ == '__main__':
    import sys
    run = Run('me-industry', int(sys.argv[1]))
    check(run, run.server('fixture', 3))
