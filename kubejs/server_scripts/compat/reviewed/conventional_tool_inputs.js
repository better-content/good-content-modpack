// priority: -100007
// After brass and the other input passes. Only change the reviewed production
// recipes, never the old tools' repair, salvage, melting or conversion yields.
ServerEvents.recipes(function (event) {
    var targets = new Set()
    function include(mod, paths) {
        paths.split(' ').forEach(function (path) { targets.add(mod + ':' + path) })
    }
    include('ars_nouveau', 'efficiency_1 efficiency_2 efficiency_3 efficiency_4 efficiency_5 ritual_burrowing ritual_disintegration wilden_summon_alt')
    include('bloodmagic', 'alchemytable/reagent_fastminer downgrade/dig_slowdown downgrade/melee_decrease dungeon_spike_trap')
    include('bloodmagic', 'soulforge/sentientaxe soulforge/sentientpickaxe soulforge/sentientscythe soulforge/sentientshovel soulforge/sentientsword')
    include('dawnoftimebuilder', 'marble_statue_mars')
    ;['wooden', 'stone', 'iron', 'golden', 'diamond'].forEach(function (tier) {
        include('epicfight', tier + '_longsword ' + tier + '_spear ' + tier + '_tachi')
    })
    include('goety', 'enchant/sweeping_edge focus/razor_wind_focus locate/woodland_mansion philosophers_mace thrall/summon_wither_skeleton_thrall')
    include('iceandfire', 'dragonbone_sword_fire dragonbone_sword_ice dragonbone_sword_lightning ghost_sword')
    include('malum', 'spirit_infusion/edge_of_deliverance spirit_infusion/tyrving spirit_infusion/weight_of_worlds')
    include('oc2r', 'block_operations_module')
    include('occultism', 'ritual/familiar_blacksmith')
    include('pneumaticcraft', 'guard_drone')
    include('prettypipes', 'damage_filter_modifier')
    include('protection_pixel', 'pioneerloot')
    include('rats', 'upgrades/crafting_upgrade upgrades/farmer_upgrade upgrades/lumberjack_upgrade upgrades/strength_upgrade upgrades/warrior_upgrade')
    include('the_deep_void', 'animosity')
    include('wom', 'diamond_greataxe golden_greataxe iron_greataxe')

    var shapes = { pickaxe: 'pick_head', axe: 'small_axe_head', sword: 'small_blade',
        shovel: 'adze_head', hoe: 'broad_blade' } // distinguish the Soul Forge scythe from the shovel
    var materials = { wooden: 'wood', stone: 'rock#stone', iron: 'bronze', golden: 'rose_gold' }
    function part(shape, material) {
        return { type: 'forge:partial_nbt', item: 'tconstruct:' + shape, nbt: { Material: 'tconstruct:' + material } }
    }
    function replacement(id, item) {
        var tool = /^minecraft:(wooden|stone|iron|golden)_(pickaxe|axe|sword|shovel|hoe)$/.exec(item)
        if (tool) return part(shapes[tool[2]], materials[tool[1]])
        // The longsword/tachi already pay two diamonds, the greataxe three.
        // Use those finished weapons wherever a single premium slot is available.
        switch (item) {
            case 'minecraft:diamond_sword':
                if (id === 'epicfight:diamond_longsword' || id === 'epicfight:diamond_tachi') return part('small_blade', 'bronze')
                return { item: 'epicfight:diamond_longsword' }
            case 'minecraft:diamond_axe': return part('small_axe_head', 'bronze')
            case 'minecraft:diamond_pickaxe': return { item: 'wom:diamond_greataxe' }
            case 'minecraft:diamond_shovel': return { item: 'minecraft:diamond' }
            case 'minecraft:netherite_sword':
            case 'minecraft:netherite_axe':
                // Pay the ingot directly: smithing templates are filtered from loot.
                return { item: 'minecraft:netherite_ingot' }
            case 'goety:dark_shovel': case 'goety:dark_pickaxe': return { item: 'goety:cursed_ingot' }
            case 'goety:graverobber_shovel': case 'goety:eerie_pickaxe': return { item: 'minecraft:diamond' }
        }
        return null
    }

    function rewrite(id, data) {
        var changes = 0
        function visit(input) {
            if (!input || typeof input !== 'object') return
            if (typeof input.item === 'string') {
                var next = replacement(id, input.item)
                if (next) {
                    Object.keys(next).forEach(function (key) { input[key] = next[key] })
                    changes++
                }
            } else {
                Object.keys(input).forEach(function (key) { visit(input[key]) })
            }
        }
        if (id.startsWith('iceandfire:')) {
            // Unpack the cut sword into its exact native bill of materials.
            var slot = data.ingredients.findIndex(function (i) { return i.item === 'iceandfire:dragonbone_sword' })
            if (slot < 0) return false
            data.ingredients.splice(slot, 1, { item: 'iceandfire:dragonbone' }, { item: 'iceandfire:dragonbone' }, { tag: 'forge:bones/wither' })
            return true
        }
        Object.keys(data).forEach(function (key) {
            if (/^(key|ingredients|input\d*|pedestalItems|activation_item)$/.test(key)) visit(data[key])
        })
        if (changes && id.startsWith('malum:')) {
            data.extra_items.push({ count: 1, item: id.endsWith('/weight_of_worlds') ? 'wom:diamond_greataxe' : 'epicfight:diamond_longsword' })
        }
        return changes > 0
    }

    // KubeJS exact-ID queries don't see replacements queued by earlier passes.
    var queued = new Map()
    if (event.addedRecipes) event.addedRecipes.forEach(function (r) {
        if (!r.removed && targets.has(String(r.getId()))) queued.set(String(r.getId()), r)
    })
    targets.forEach(function (id) {
        var recipe = queued.get(id)
        if (!recipe) event.forEachRecipe({ id: id }, function (r) { if (!r.removed) recipe = r })
        if (!recipe) return // optional provider or deliberately removed recipe
        recipe.serialize()
        var data = JSON.parse(String(recipe.json))
        if (data.type === 'unknown') data.type = String(recipe.getType())
        if (!rewrite(id, data)) throw new Error('[tool inputs] unexpected recipe: ' + id)
        recipe.removed = true
        event.custom(data).id(id)
    })
})
