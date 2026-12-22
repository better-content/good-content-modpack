// Realistic Ores host families are geological feedstocks, not generic ores.
// Excavated Variants mirrors its generated block attachments into item tags,
// so remove those generated item forms after the data-pack tags are assembled.
ServerEvents.tags('item', function (event) {
    var hostedFamily = /^excavated_variants:.*_(black_shale|brassroot|coal_measures|copper_bloom|highland_skarn|ghostpitch|embercrown|ironstone|tin_quartz)$/
    event.remove('forge:ores', hostedFamily)
    event.remove('c:ores', hostedFamily)
})

// EV attaches pickaxe to every generated ore. For soft hosts, switch only
// the effective tool; leave the ore's harvest tier and drops alone.
ServerEvents.tags('block', function (event) {
    var shovel = event.get('minecraft:mineable/shovel')
    var pickaxe = event.get('minecraft:mineable/pickaxe')
    var hosts = new Set()
    shovel.getObjectIds().forEach(function (id) { hosts.add(String(id)) })

    var ModifiedOre = Java.loadClass('dev.lukebemish.excavatedvariants.impl.ModifiedOreBlock')
    var blocks = Java.loadClass('net.minecraftforge.registries.ForgeRegistries').BLOCKS
    blocks.getEntries().forEach(function (entry) {
        var ore = entry.getValue()
        if (ore instanceof ModifiedOre && hosts.has(String(ore.stone.blockId))) {
            var id = String(entry.getKey().location())
            pickaxe.remove(id)
            shovel.add(id)
            hosts.add(id)
        }
    })

    // Tinkers' copper heads mine at iron tier. Add a floor, never remove
    // stricter requirements. Copper Bloom, Coal Measures and Black Shale
    // aren't metal targets even when processing yields metal byproducts.
    var ironTier = event.get('minecraft:needs_iron_tool')
    var metals = 'iron|gold|zinc|tin|aluminum|nickel|lead|silver|cobalt|osmium|tungsten|titanium|uranium|thorium|iesnium|bismuth|dark_steel|voidrium|oratchalcum'
    var tagged = new Set()
    metals.split('|').forEach(function (metal) {
        event.get('forge:ores/' + metal).getObjectIds().forEach(function (id) { tagged.add(String(id)) })
    })
    // Not every dimension or generated variant supplies Forge ore tags.
    var ordinary = new RegExp('(?:[:_])(' + metals + ')_ore$')
    var deposit = /^(better_ore_geology:(core_|deepslate_)?|excavated_variants:.*_)(ironstone|brassroot|tin_quartz|highland_skarn|ghostpitch|embercrown)$/
    pickaxe.getObjectIds().forEach(function (key) {
        var id = String(key)
        if (!hosts.has(id) && (tagged.has(id) || ordinary.test(id) || deposit.test(id))) {
            ironTier.add(id)
        }
    })
})
