// priority: -100020
// Run after stock normalization, salvage and the refractory alloy recipes.
ServerEvents.recipes(event => {
    // Fungus (including blood fungus) grows congealed Ichor. It remains useful
    // for slime crafts, but neither it nor its compacted forms feed industry.
    const retired = new Set([
        'tconstruct:smeltery/entity_melting/blaze',
        // Living entities have no temperature field. These would yield molten
        // gold and iron directly, bypassing the hot feed for alternative alloys.
        'tconstruct:smeltery/entity_melting/piglin',
        'tconstruct:smeltery/entity_melting/iron_golem',
        'tconstruct:smeltery/entity_melting/zombie',
        'tconstruct:common/slime/ichor/crystal_growing',
        'tconstruct:smeltery/melting/slime/ichor/ball',
        'tconstruct:smeltery/melting/slime/ichor/congealed',
        'tconstruct:smeltery/melting/slime/ichor/block'
    ])
    retired.forEach(id => event.remove({id: id}))
    const early = {copper:500, tin:900, zinc:900, bronze:950, brass:950, andesite_alloy:600}
    const advanced = new Set(('aluminum amethyst_bronze bendalloy boxite cadmium chromium cinderslime cobalt constantan dawnstone debris duralumin electrum enderium gold hepatizon invar iron knightmetal knightslime lead lumium manyullyn netherite nickel nicrosil osmium pewter pig_iron platinum queens_slime refined_glowstone refined_obsidian rose_gold signalum silver slimesteel steel steeleaf thorium titanium molybdenum tungsten uranium').split(' '))
    function heat(stack) {
        if (!stack) return 0
        const name = String(stack.tag || stack.fluid || '').split(':molten_')[1]
        return advanced.has(name) || (name && name.startsWith('stock_')) ? 1500 : early[name] || 0
    }
    function adjust(d) {
        if (d.type === 'forge:conditional') {
            var touched = false
            d.recipes.forEach(branch => { if (adjust(branch.recipe)) touched = true })
            return touched
        }
        if (typeof d.temperature !== 'number') return false
        var target = heat(d.result)
        var changed = false
        if (target && target !== d.temperature) {
            d.temperature = target
            changed = true
        }
        // Copper ore normally pays gold in a Foundry; keep copper early without
        // letting low-temperature charges mint higher-tier metal as a side output.
        if (d.byproducts) {
            var allowed = d.byproducts.filter(s => heat(s) <= d.temperature)
            if (allowed.length !== d.byproducts.length) {
                if (allowed.length) d.byproducts = allowed
                else delete d.byproducts
                changed = true
            }
        }
        return changed
    }
    const types = ['tconstruct:melting','tconstruct:ore_melting','tconstruct:damagable_melting',
        'tconstruct:material_melting','tconstruct:alloy','forge:conditional']
    const candidates = new Map()
    types.forEach(type => event.forEachRecipe({type:type}, r => {
        if (!r.removed) candidates.set(String(r.getId()), r)
    }))
    // In this KubeJS version original recipe filters miss queued replacements.
    event.addedRecipes.forEach(r => {
        if (r.removed) return
        const id = String(r.getId())
        if (retired.has(id)) r.removed = true
        else if (types.indexOf(String(r.getType())) !== -1) candidates.set(id,r)
    })
    candidates.forEach((r,id) => {
        if (r.removed || retired.has(id)) return
        r.serialize()
        const d = JSON.parse(String(r.json))
        if (d.type === 'unknown') d.type = String(r.getType())
        if (!adjust(d)) return
        r.removed = true
        event.custom(d).id(id)
    })
})
