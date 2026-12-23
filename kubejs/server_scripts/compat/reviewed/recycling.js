// priority: -100010
// Match the cheapest production route, including reusable molds and chainmail.
ServerEvents.recipes(event => {
    function revise(id, change) {
        event.forEachRecipe({ id: id }, recipe => {
            recipe.serialize()
            const data = JSON.parse('' + recipe.json)
            change(data)
            event.remove({ id: id })
            event.custom(data).id(id)
        })
    }
    revise('powergrid:cutting/copper_wire_cutting', data => { data.results[0].count = 2 })
    const diesel = 'createdieselgenerators:'
    revise(diesel + 'compression_molding/chain', data => {
        // 110 mB bronze without requiring eleven basin inputs.
        data.ingredients = [{ tag: 'forge:ingots/bronze' }, { tag: 'forge:nuggets/bronze' }, { tag: 'forge:nuggets/bronze' }]
    })
    revise(diesel + 'compression_molding/bucket', data => {
        data.ingredients = [{ tag: 'forge:plates/iron' }, { tag: 'forge:plates/iron' }, { tag: 'forge:plates/iron' }]
    })
    // 84 chips -> 21 blocks -> 42 slabs -> 6 composters. Sticks cost one chip.
    ;['composter', 'sticks'].forEach(kind => {
        revise(diesel + 'crushing/wood_chip_' + kind, data => {
            data.results = [{ item: diesel + 'wood_chip', count: kind === 'composter' ? 14 : 1 }]
        })
    })
    revise('goety:silt/cobbled_siltstone_slab_from_cobbled_siltstone_slab_stonecutting', data => {
        data.ingredient = { item: 'goety:cobbled_siltstone' }
    })
})

// Keep damage scaling and legitimate four-unit armor salvage. The fitted Small
// Blade isn't two more diamonds/gold ingots.
ServerEvents.tags('item', event => {
    ;['diamond', 'gold'].forEach(metal => {
        const tag = 'tconstruct:melting/' + metal + '/tools_costing_'
        ;['longsword', 'tachi'].forEach(weapon => {
            const item = 'epicfight:' + (metal === 'gold' ? 'golden' : metal) + '_' + weapon
            event.remove(tag + '4', item)
            event.add(tag + '2', item)
        })
    })
})
