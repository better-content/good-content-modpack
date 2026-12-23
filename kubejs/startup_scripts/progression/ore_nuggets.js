// Keep fallback IDs registered. Nuclear Engineering owns thorium stock in Lineage.
StartupEvents.registry('item', event => {
    const products = JSON.parse(String(JsonIO.readString('kubejs/config/ore_products.json')))
    Object.keys(products.tints).forEach(metal => {
        const builder = event.create(products.nuggets[metal])
            .displayName(metal.charAt(0).toUpperCase() + metal.slice(1) + ' Nugget')
            .texture('kubejs:item/ore_nugget_base').color(0, products.tints[metal])
        if (metal !== 'thorium' || !Platform.isLoaded('better_nuclear_engineering')) {
            builder.tag('forge:nuggets').tag('forge:nuggets/' + metal)
        }
    })
})
