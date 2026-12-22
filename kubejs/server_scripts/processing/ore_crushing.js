// One chunk, one pass. Leave core and host recipes untouched.
ServerEvents.recipes(event => {
    const geo = 'better_ore_geology:'
    const products = JSON.parse(String(JsonIO.readString('kubejs/config/ore_products.json')))
    Object.keys(products.families).forEach(family => {
        const chunk = {item: geo + 'ore_chunk_' + family}
        const feed = geo + 'crushed_' + family
        const basic = 2, advanced = 4
        // Preserve native recipe settings and all secondary Ars rolls.
        ;['kaleidoscope_cookery/millstone/ore_chunks/', 'ars_nouveau/separation/'].forEach(path => {
            const id = geo + 'compat/' + path + family
            event.forEachRecipe({id: id}, recipe => {
                recipe.serialize()
                const data = JSON.parse(String(recipe.json))
                if (data.type === 'ars_nouveau:crush') data.output[0].count = advanced
                else data.result.count = basic
                event.remove({id: id})
                event.custom(data).id(id)
            })
        })
        ;['milling', 'crushing'].forEach(method => {
            const id = geo + 'compat/create/' + method + '/ore_chunks/' + family
            event.remove({id: id})
            event.custom({type: 'create:' + method, ingredients: [chunk], processingTime: 400,
                results: [{item: feed, count: method === 'milling' ? basic : advanced}]}).id(id)
        })
        // Tier filtering is native to Occultism. Never change the global spirit
        // multipliers, which would change every other mod's crushing recipes.
        event.remove({id: geo + 'compat/occultism/separation/' + family})
        ;[1, 2].forEach(tier => {
            event.custom({type: 'occultism:crushing', ingredient: chunk, crushing_time: 200,
                min_tier: tier, max_tier: tier === 1 ? 1 : 4, ignore_crushing_multiplier: true,
                result: {item: feed, count: tier === 1 ? basic : advanced}}).id('kubejs:geology/spirit_' + tier + '/' + family)
        })
        event.custom({type: 'ae2:inscriber', ingredients: {middle: chunk}, mode: 'inscribe',
            result: {item: feed, count: basic}}).id('kubejs:geology/inscriber/' + family)
        event.custom({type: 'hexerei:pestle_and_mortar', ingredients: [chunk], grindingTime: 300,
            output: {item: feed, count: basic}}).id('kubejs:geology/mortar/' + family)

        // Pulverize works on placed blocks, not inventory items. Only process
        // the two native hosts for which the exact replacement is known.
        ;['stone', 'deepslate'].forEach(host => {
            const ore = (host === 'stone' ? '' : 'deepslate_') + family
            event.custom({type: 'goety:pulverize', ingredient: [{item: geo + ore}],
                block_result: 'minecraft:' + host, item_result: {item: feed, count: basic}})
                .id('kubejs:geology/pulverize/' + ore)
        })
    })
})
