// Tinkers supplies the alloy, tools and tag-conditional casting recipes, but no solids.
StartupEvents.registry('item', event => {
    event.create('bronze_ingot').displayName('Bronze Ingot').tag('forge:ingots')
    event.create('bronze_nugget').displayName('Bronze Nugget').tag('forge:nuggets')
})
StartupEvents.registry('block', event => {
    event.create('bronze_block').displayName('Block of Bronze').hardness(5).resistance(6)
        .soundType('metal').requiresTool(true)
})
