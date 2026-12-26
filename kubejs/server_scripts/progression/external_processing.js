// priority: -100013
// External production before the first ME network. Do not remove saved machines or their drops.
ServerEvents.recipes(event => {
    const root = 'kubejs:industry/'
    const item = id => ({item: id})
    const tag = id => ({tag: id})
    const ae = name => item('ae2:' + name)
    const redstone = item('minecraft:redstone')
    event.shapeless('ae2:guide', ['minecraft:book', 'minecraft:redstone']).id(root + 'guide')
    event.custom({type: 'create:compacting', ingredients: [item('minecraft:compass'), redstone],
        results: [ae('meteorite_compass')]}).id(root + 'meteorite_compass')
    event.custom({type: 'powergrid:magnetization', ingredients: [ae('certus_quartz_crystal')],
        results: [ae('charged_certus_quartz_crystal')]}).id(root + 'charge_certus')

    function imprint(name, base, die, output) {
        event.custom({type: 'create:deploying', ingredients: [base, die], keepHeldItem: true,
            results: [output]}).id(root + name)
    }
    function die(name, base) {
        const tool = ae(name + '_press')
        imprint('copy/' + name, item('kubejs:bronze_block'), tool, tool)
        imprint('print/' + name, base, tool, ae('printed_' + name))
    }
    die('silicon', tag('forge:silicon'))
    die('logic_processor', tag('forge:ingots/gold'))
    die('engineering_processor', tag('forge:gems/diamond'))
    die('calculation_processor', ae('certus_quartz_crystal'))
    event.custom({type: 'create:mechanical_crafting', acceptMirrored: false, pattern: ['P', 'R', 'S'],
        key: {P: ae('printed_calculation_processor'), R: redstone, S: ae('printed_silicon')},
        result: ae('calculation_processor')}).id(root + 'mechanical/ae2/calculation_processor')

    // The cast stays on the table; the separate compression step consumes a loose
    // component, never a populated cell. Keep both explosion/link operations native.
    event.custom({type: 'tconstruct:casting_table', cast: ae('cell_component_1k'), cast_consumed: false,
        fluid: {fluid: 'minecraft:water', amount: 32000}, cooling_time: 100,
        result: 'ae2:matter_ball'}).id(root + 'matter_ball')
    event.custom({type: 'create:compacting', ingredients: Array(8).fill(ae('matter_ball')).concat([ae('cell_component_64k')]),
        results: [ae('singularity')]}).id(root + 'singularity')

    // One counted input per program. The first PCB still comes from etching, not the arms.
    event.custom({type: 'pneumaticcraft:assembly_laser', program: 'laser',
        input: {type: 'pneumaticcraft:stacked_item', tag: 'forge:silicon', count: 5},
        result: {item: 'oc2r:raw_silicon_wafer', count: 2}}).id(root + 'laser/wafers')
    event.custom({type: 'pneumaticcraft:assembly_drill', program: 'drill',
        input: item('pneumaticcraft:printed_circuit_board'),
        result: {item: 'oc2r:circuit_board', count: 12}}).id(root + 'drill/boards')
    const plastic = item('pneumaticcraft:plastic')
    event.custom({type: 'create:compacting', ingredients: [plastic, tag('forge:plates/iron'),
        item('minecraft:dried_kelp'), item('minecraft:dried_kelp')],
        results: [{item: 'kubejs:pressure_seal', count: 2}]}).id(root + 'plastic/seals')
    event.custom({type: 'create:compacting', ingredients: Array(4).fill(tag('forge:wires/copper')).concat([plastic]),
        results: [{item: 'powergrid:insulated_copper_wire', count: 4}]}).id(root + 'plastic/insulation')

    // Exact replacements only. Never quarantine the blocks: legacy fitted Inscribers must
    // still drop their settings, and the unrelated Lineage World Condenser stays available.
    const retired = new Set()
    function retire(prefix, names) {
        names.split(' ').forEach(name => retired.add('ae2:' + prefix + '/' + name))
    }
    retire('charger', 'guide meteorite_compass charged_certus_quartz_crystal')
    retire('inscriber', 'certus_quartz_dust ender_dust fluix_dust sky_stone_dust')
    retire('inscriber', 'calculation_processor engineering_processor logic_processor')
    ;['silicon', 'calculation_processor', 'engineering_processor', 'logic_processor'].forEach(name => {
        retire('inscriber', name + '_press ' + name + '_print')
    })
    retire('network/blocks', 'crystal_processing_charger inscribers io_condenser')
    retired.forEach(id => event.remove({id: id}))
    // The material passes have already queued replacements for the three machines
    // and four copies. KubeJS remove() only sees the original manager entries.
    event.addedRecipes.forEach(r => {
        if (!r.removed && retired.has(String(r.getId()))) r.removed = true
    })
})
