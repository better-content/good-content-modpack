// priority: -100013
// Use final stock identities and fitted bills, including replacements queued by earlier scripts.
// Only first manufacture changes station. Keep installation, conversion and repair recipes intact.
ServerEvents.recipes(event => {
    const root = 'kubejs:industry/'
    const item = id => ({item: id})
    const targets = new Map()
    function select(prefix, names, action) {
        names.split(' ').forEach(name => targets.set(prefix + name, action))
    }
    function grid(ingredients, result) {
        const key = {}, pattern = []
        ingredients.forEach((ingredient, i) => {
            const symbol = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]
            key[symbol] = ingredient
            const row = Math.floor(i / 3)
            pattern[row] = (pattern[row] || '') + symbol
        })
        const last = pattern.length - 1
        while (pattern[last].length < pattern[0].length) pattern[last] += ' '
        return {type: 'create:mechanical_crafting', acceptMirrored: false, pattern: pattern, key: key, result: result}
    }
    function inputs(d) {
        if (d.ingredients) return d.ingredients.slice()
        return d.pattern.join('').split('').filter(c => c !== ' ').map(c => d.key[c])
    }
    function mechanical(d) {
        if (d.function || d.parts) throw new Error('Cannot discard settings for ' + d.result.item)
        if (!d.pattern) return grid(inputs(d), d.result)
        return {type: 'create:mechanical_crafting', acceptMirrored: false, pattern: d.pattern, key: d.key, result: d.result}
    }
    function compact(d) {
        return {type: 'create:compacting', ingredients: inputs(d), results: [d.result]}
    }
    function generation(d) {
        if (!d.function) return mechanical(d)
        return {type: 'machine_parts:powergrid_mechanical_variant', acceptMirrored: false,
            pattern: d.pattern, key: d.key, result: d.result, function: d.function, parts: d.parts}
    }
    // MechanicalPartVariantRecipe requires three columns and a bound part in the last row.
    // Reposition the paid parts rather than adding filler. Keep nested bindings (e.g. prior engine).
    function fitted(d) {
        if (!d.function) return mechanical(d)
        const symbols = d.pattern.join('').split('')
        const parts = d.parts.map(p => ({role: p.role, slot: p.slot}))
        const last = parts[0]
        const partKey = symbols[last.slot]
        symbols[last.slot] = ' '
        if (symbols.length > 9 || d.pattern[0].length !== 3) throw new Error('Unexpected fitted layout: ' + d.result.item)
        while (symbols.length < 9) symbols.push(' ')
        // Empty outside rows/columns are trimmed by Create. Spread the original cost over the grid.
        const occupied = []
        symbols.forEach((c, i) => { if (c !== ' ') occupied.push(i) })
        const layout = '            '.split('')
        const slots = [0, 2, 4, 6, 8, 1, 3, 5, 7]
        occupied.forEach((old, i) => { layout[slots[i]] = symbols[old] })
        parts.forEach(p => { p.slot = p === last ? 10 : slots[occupied.indexOf(p.slot)] })
        layout[10] = partKey
        return {type: 'machine_parts:mechanical_part_variant', acceptMirrored: false,
            pattern: layout.join('').match(/.../g), key: d.key, result: d.result, function: d.function, parts: parts}
    }
    function pneumatic(id, ingredients, result) {
        event.custom({type: 'pneumaticcraft:pressure_chamber', pressure: 2,
            inputs: ingredients, results: [result]}).id(root + 'pressure/' + id.replace(':', '/'))
    }
    function reactor(d, id) {
        const parts = inputs(d)
        if (parts.length !== 2) return mechanical(d)
        if (parts[0].item !== undefined && ['create:fluid_valve', 'create:brass_funnel'].includes(parts[1].item)) {
            pneumatic(id, parts, d.result)
            return {type: 'create:deploying', ingredients: parts, results: [d.result]}
        }
        throw new Error('Unreviewed reactor fitting: ' + id)
    }
    function flight(d, id) {
        const parts = inputs(d)
        if (id.endsWith('/oxygen_sealer')) pneumatic(id, parts, d.result)
        if (id.endsWith('/flow_meter')) return grid(parts.concat([item('kubejs:electrical_instrumentation_module')]), d.result)
        if (id.endsWith('/flight_recorder')) return grid(parts.concat([item('kubejs:electrical_control_module')]), d.result)
        return mechanical(d)
    }
    select('kubejs:thermal_pressure/', 'pressure_seal', compact)
    select('powergrid:crafting/', 'generator_clutch copper_coil resistive_coil', generation)
    select('powergrid:crafting/', 'electromagnet capacitor relay', mechanical)
    select('pneumaticcraft:', 'printed_circuit_board', mechanical)
    select('kubejs:meteor_logistics/', 'pipe_batch blank_module', compact)
    select('creatingspace:crafting/machines/', 'clamps oxygen_sealer flow_meter flight_recorder air_liquefier mechanical_electrolyzer catalyst_carrier', flight)
    select('creatingspace:crafting/misc/', 'copper_coil sturdy_propeller', mechanical)
    const grades = 'andesite copper iron brass reinforced_copper copronickel monel inconel hastelloy'
    grades.split(' ').forEach(grade => select('creatingspace:crafting/rocket_ingredients/' + grade + '_', 'rib blisk turbine_shaft', mechanical))

    select('oc2r:', 'cpu_tier_1 cpu_tier_2 cpu_tier_3 cpu_tier_4 flash_memory', mechanical)
    ;['memory_', 'hard_drive_'].forEach(name => select('oc2r:' + name, 'small medium large extra_large', mechanical))
    select('oc2r:', 'raw_silicon_wafer', compact)
    select('oc2r:', 'transistor', d => {
        d.key.C = [item('powergrid:bjt_npn'), item('powergrid:bjt_pnp')]
        return mechanical(d)
    })
    select('oc2r:', 'circuit_board', d => grid(inputs(d).map(i => i.item === 'minecraft:clay_ball' ? item('minecraft:brick') : i), d.result))

    select('create:crafting/kinetics/', 'controls', mechanical)
    select('kubejs:precision_factory/transport_root/', 'track_station', mechanical)
    select('kubejs:transport/precision_factory/trackwork/', 'level_controller', mechanical)
    select('kubejs:transport/precision_factory/rail_beetle/', 'engine_cradle module_frame', mechanical)
    select('kubejs:transport/precision_factory/rail_beetle/', 'steam_drive lifeforce_ram soul_combustor source_impeller spirit_warping_engine', fitted)
    select('kubejs:transport/electrical_control/rail_beetle/', 'flux_traction_motor', fitted)
    select('kubejs:transport/thermal_pressure/rail_beetle/', 'pneumatic_expansion_motor', fitted)
    select('vs_clockwork:crafting/', 'kinetics/brass_propeller_bearing physics/gyro kinetics/sterling_engine pneumatics/gas_engine', fitted)
    select('kubejs:transport/precision_factory/clockwork/', 'brass_propeller_bearing', mechanical)
    select('kubejs:transport/electrical_control/clockwork/', 'gyro', mechanical)
    select('createdieselgenerators:crafting/', 'engine_piston engine_piston_from_rods diesel_engine large_diesel_engine', fitted)
    function beetleUpgrade(d) {
        d.key.A = item('kubejs:brass_machine_block')
        if (d.key.S.item === 'pneumaticcraft:pressure_tube') d.key.S = item('create:fluid_pipe')
        if (d.key.S.item === 'pneumaticcraft:compressed_iron_gear') d.key.S = item('create:large_cogwheel')
        return fitted(d)
    }
    select('kubejs:transport/thermal_pressure/rail_beetle/', 'high_speed_governor_2 brake_manifold_2 adhesion_sanders_2 compound_torque_clutch_2 reinforced_drawgear_2 trestle_erector_2', beetleUpgrade)

    // Duplicate the actual counted chamber bill, not an earlier grid recipe or one slot per stack.
    function conventional(d, id) {
        const parts = []
        d.inputs.forEach(i => {
            for (let n = 0; n < (i.count || 1); n++) {
                if (i.item === 'kubejs:airtight_machine_block') parts.push(item('powergrid:conductive_casing'))
                else if (i.item === 'pneumaticcraft:printed_circuit_board') parts.push(item('minecraft:brick'), item('powergrid:wire'))
                else if (i.item === 'minecraft:gold_ingot') parts.push(item('ae2:printed_logic_processor'))
                else if (i.item === 'minecraft:diamond') parts.push(item('ae2:printed_engineering_processor'))
                else parts.push(i.tag ? {tag: i.tag} : item(i.item))
            }
        })
        const output = d.results[0]
        event.custom(grid(parts, output)).id(root + 'mechanical/' + output.item.replace(':', '/'))
        if (id === 'kubejs:aerospace/cryogenic_tank') {
            let liner = parts.filter(i => i.item !== 'minecraft:red_wool')
            liner.push(item('pneumaticcraft:plastic'), item('minecraft:red_wool'))
            event.custom(grid(liner, output)).id(root + 'plastic/tank_liner')
        }
    }
    select('kubejs:electrical_control/', 'electrical_machine_block direct_root/first_stationary_generator', conventional)
    select('kubejs:transition/electrical_control/', 'electrical_control_module electrical_instrumentation_module', conventional)
    select('kubejs:transition/ae2/', 'ae_logic_package', conventional)
    select('kubejs:aerospace/', 'rocket_controls cryogenic_tank', conventional)
    select('kubejs:tech/ae2/', 'controller_meteor_core logic_processor_pressure_palette engineering_processor_meteor_palette', conventional)
    select('kubejs:electrical_control/direct_root/', 'circuit_design_station', d => {
        d.key.M = item('powergrid:integrated_circuit')
        event.custom(grid(inputs(d).concat([item('minecraft:brick')]), d.result)).id(root + 'mechanical/morered/soldering_table')
    })

    // Retain finished-cell installation and cable/block conversions. Never flatten the
    // opposed housing layouts which distinguish the two products after metal rewrites.
    // A commissioned computer may contain players' disks. Match the pack's exact factory
    // flash image (including tag types), not a partial NBT match that permits extra media.
    const computer = JsonIO.read('kubejs/data/oc2r/recipes/computer.json').recipes[0].recipe.result
    select('kubejs:meteor_logistics/', 'ae2_energy_acceptor', d => {
        if (!computer.nbt) throw new Error('Missing factory OC2R flash image')
        return grid(inputs(d).map(i => i.item === 'oc2r:computer'
            ? {type: 'forge:nbt', item: computer.item, nbt: computer.nbt} : i), d.result)
    })
    select('kubejs:extreme_y_rewards/deepslate/', 'spatial_anchor', mechanical)
    select('ae2:materials/', 'annihilationcore formationcore', mechanical)
    select('ae2:network/blocks/', 'energy_dense_energy_cell energy_dense_energy_cell_from_blank crystal_processing_growth_accelerator pattern_providers_interface storage_drive storage_chest interfaces_interface io_port quantum_ring quantum_link spatial_io_pylon spatial_io_port', mechanical)
    select('ae2:network/parts/', 'export_bus import_bus storage_bus tunnels_me terminals terminals_crafting terminals_pattern_access terminals_pattern_encoding monitors_conversion monitors_storage', mechanical)
    select('ae2:network/', 'wireless_part wireless_access_point wireless_booster wireless_terminal wireless_crafting_terminal', mechanical)
    select('ae2:network/crafting/', 'cpu_crafting_unit cpu_crafting_accelerator cpu_crafting_monitor patterns_blank molecular_assembler', mechanical)
    select('ae2:network/cells/', 'item_cell_housing fluid_cell_housing spatial_components spatial_components_0 spatial_components_1', mechanical)
    function retire() { return {retire: true} }
    select('ae2:network/cells/', 'view_cell spatial_storage_cell_2_cubed spatial_storage_cell_16_cubed spatial_storage_cell_128_cubed', retire)
    ;['1k', '4k', '16k', '64k', '256k'].forEach(size => {
        select('ae2:network/crafting/', size + '_cpu_crafting_storage', mechanical)
        select('ae2:network/cells/', 'item_storage_components_cell_' + size + '_part', mechanical)
        select('ae2:network/cells/', 'item_storage_cell_' + size + ' fluid_storage_cell_' + size, retire)
    })

    // Forge may still expose a conditional wrapper here. Never select the first branch
    // ourselves: preserve mod predicates and tag availability for the recipe manager.
    function convert(d, id, transform) {
        if (d.type === 'forge:conditional') {
            d.recipes.forEach(branch => { branch.recipe = convert(branch.recipe, id, transform) })
            return d
        }
        const next = transform(d, id)
        if (next && next.key && id.startsWith('ae2:')) {
            // Static outputs cannot transfer stored energy. Require fresh, untagged cells.
            Object.keys(next.key).forEach(k => {
                const i = next.key[k]
                if (i.item === 'ae2:energy_cell' || i.item === 'ae2:dense_energy_cell') i.type = 'forge:nbt'
            })
        }
        if (next && d.conditions) next.conditions = d.conditions
        return next
    }
    const active = new Map()
    function collect(r) {
        if (r.removed) return
        const id = String(r.getId())
        if (targets.has(id) || id.startsWith('fission_reactors:fabrication/')) active.set(id, r)
    }
    event.forEachRecipe({}, collect)
    event.addedRecipes.forEach(collect)
    active.forEach((r, id) => {
        r.serialize()
        const d = JSON.parse(String(r.json))
        if (d.type === 'unknown') d.type = String(r.getType())
        const transform = targets.get(id)
        if (!transform && d.type !== 'minecraft:crafting_shaped') return
        const next = convert(d, id, transform || reactor)
        if (!next) return // parallel route; keep the original
        if (transform === beetleUpgrade) {
            event.custom(next).id(root + 'rail_beetle/' + id.split('/').pop())
            return
        }
        r.removed = true
        if (!next.retire) event.custom(next).id(id)
    })
})
