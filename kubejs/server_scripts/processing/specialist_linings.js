// priority: -100012
// A Brass pass consumes the same feed as ordinary recovery. The nuclear JAR
// supplies the other exact Unearthed hosts (geology/*); never use #stone.
ServerEvents.recipes(event => {
    const groups = {
        'minecraft:quartz': 'unearthed:quartzite minecraft:diorite',
        'minecraft:flint': 'unearthed:conglomerate unearthed:deep_conglomerate',
        'better_nuclear_engineering:zirconium_dust': 'minecraft:granite',
        'bloodmagic:sulfur': 'minecraft:blackstone minecraft:basalt',
        'minecraft:gray_dye': 'minecraft:cobbled_deepslate',
        'subwild:gravel_pile': 'minecraft:mossy_cobblestone minecraft:andesite',
        'subwild:sand_pile': 'minecraft:sandstone minecraft:smooth_sandstone midgard:white_sandstone midgard:smooth_white_sandstone midgard:cut_white_sandstone',
        'minecraft:red_dye': 'minecraft:red_sandstone',
        'minecraft:clay_ball': 'minecraft:terracotta minecraft:brown_terracotta minecraft:light_gray_terracotta minecraft:orange_terracotta minecraft:red_terracotta minecraft:white_terracotta minecraft:yellow_terracotta',
        'minecraft:prismarine_shard': 'minecraft:prismarine'
    }
    // Fired clay is salvage, not a way to turn one dye into eight. Renewable
    // basalt and sandstone never pay the scarce gabbro or granite fractions.
    const products = {'minecraft:stone':'subwild:gravel_pile'}
    Object.keys(groups).forEach(item => groups[item].split(' ').forEach(host => { products[host] = item }))
    const roster = JSON.parse(String(JsonIO.readString('kubejs/data/kubejs/tags/items/grout_linings.json')))
    roster.values.forEach(host => {
        const parent = host.replace(/^subwild:(hot|molten|wet|mossy)_/, 'minecraft:')
        const item = products[parent]
        // Whole obsidian goes to Wheels, smooth red sandstone is color-held,
        // and magma already has a deterministic dry Brass recipe.
        if (!item) return
        const feed = 'kubejs:crushed_lining_' + host.replace(':','_')
        ;[false,true].forEach(wet => {
            event.custom({type:'createsifter:sifting', ingredients:[{item:feed},{item:'createsifter:brass_mesh'}],
                waterlogged:wet, processingTime:500, results:[{item:item}]})
                .id('kubejs:specialist/'+host.replace(':','/')+(wet ? '_wet' : '_dry'))
        })
    })

    // Restrict synthesis, not cobble restoration, finishing, matching pebble
    // assembly, conventional sandstones or fired clay. Cover queued rewrites too.
    const blocked = new Set([
        'unearthed:granodiorite','unearthed:rhyolite','unearthed:weathered_rhyolite',
        'unearthed:mudstone','unearthed:siltstone','unearthed:conglomerate',
        'unearthed:beige_limestone','unearthed:grey_limestone',
        'unearthed:limestone_from_dead_bubble_coral','unearthed:limestone_from_dead_fire_coral',
        'unearthed:grey_limestone_from_dead_tube_coral','unearthed:beige_limestone_from_dead_horn_coral_block',
        'malum:spirit_transmutation/basalt','create:haunting/blackstone',
        'kaleidoscope_cookery:millstone/smooth_red_sandstone_from_red_sand',
        'create:crushing/tuff_recycling'
    ])
    ;['andesite','diorite','granite'].forEach(rock => {
        blocked.add('minecraft:'+rock)
        blocked.add('create:compacting/'+rock+'_from_flint')
        blocked.add('ars_nouveau:manipulation_essence_to_'+rock)
        blocked.add('tconstruct:smeltery/casting/quartz/'+rock)
    })
    ;['asurine','crimsite','ochrum','veridium'].forEach(rock => {
        blocked.add('create:crushing/'+rock)
        blocked.add('create:crushing/'+rock+'_recycling')
    })
    // Goety's reverse polish recipe also accepts unrelated raw andesite.
    const polish = 'goety:pulverize/diorite_pulverize'
    event.remove({id:polish})
    event.custom({type:'goety:pulverize',ingredient:[{item:'minecraft:polished_diorite'}],
        block_result:'minecraft:diorite'}).id(polish)
    blocked.forEach(id => event.remove({id:id}))
    if (event.addedRecipes) event.addedRecipes.forEach(r => {
        if (blocked.has(String(r.getId()))) r.removed = true
    })
})
