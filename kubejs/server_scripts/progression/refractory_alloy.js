// priority: -100008
// After stock, compatibility, manufacturing and Lineage recipe replacements.
function bcRefractoryLinings(visit) {
    JsonIO.read('kubejs/data/kubejs/tags/items/grout_linings.json').values.forEach(function (source) {
        var suffix = String(source).replace(':', '_')
        visit('kubejs:crushed_lining_' + suffix, 'kubejs:molten_lining_' + suffix)
    })
}

ServerEvents.tags('fluid', function (event) {
    bcRefractoryLinings(function (item, fluid) { event.add('kubejs:molten_linings', fluid) })
})
ServerEvents.tags('item', function (event) {
    ;['create:create_ingots', 'createdeco:internal/ingots/andesite_ingots'].forEach(function (tag) {
        event.remove(tag, 'create:andesite_alloy')
        event.add(tag, 'tconstruct:seared_brick')
    })
})

ServerEvents.recipes(function (event) {
    var old = 'create:andesite_alloy'
    var alloy = 'tconstruct:seared_brick'
    // replaceInput alone misses nested Forge conditions, custom serializers
    // and recipes queued by the pack. Edit only exact input IDs, never substrings.
    var replacements = new Map()
    function rewrite(recipe) {
        if (recipe.removed) return
        recipe.serialize()
        var text = String(recipe.json)
        if (text.indexOf('"' + old + '"') < 0) return
        var id = String(recipe.getId())
        var data = JSON.parse(text)
        if (data.type === 'unknown') data.type = String(recipe.getType())
        function visit(value) {
            if (!value || typeof value !== 'object') return
            Object.keys(value).forEach(function (key) {
                if (key === 'result' || key === 'results' || key === 'output' || key === 'outputs') return
                if (value[key] === old) value[key] = alloy
                else visit(value[key])
            })
            // Preserve the failed assembly weight without generating free alloy.
            if (id === 'create:sequenced_assembly/precision_mechanism' && Array.isArray(value.results)) {
                value.results.forEach(function (stack) { if (stack.item === old) stack.item = 'minecraft:andesite' })
            }
        }
        visit(data)
        if (JSON.stringify(data).indexOf('"' + old + '"') >= 0) throw new Error('Unexpected Andesite Alloy output: ' + id)
        recipe.removed = true
        replacements.set(id, data)
    }
    // Custom serializers don't all expose ingredients. Prefilter the original
    // JSON before serializing; queued typed recipes don't have JSON yet.
    event.forEachRecipe({}, function (recipe) {
        if (String(recipe.json).indexOf('"' + old + '"') >= 0) rewrite(recipe)
    })
    event.addedRecipes.forEach(rewrite)
    replacements.forEach(function (data, id) { event.custom(data).id(id) })

    // TCon's AlloyRecipe marks matched tank slots as used. A smeltery merges
    // identical fluids, so three slots from this tag require three rock IDs.
    bcRefractoryLinings(function (item, fluid) {
        event.custom({type: 'tconstruct:melting', ingredient: {item: item}, temperature: 600, time: 53,
            result: {fluid: fluid, amount: 250}}).id('kubejs:refractory/melt/' + item.split(':')[1])
    })
    var lining = {tag: 'kubejs:molten_linings', amount: 250}
    event.custom({type: 'tconstruct:alloy', temperature: 600,
        inputs: [lining, lining, lining, {fluid: 'tconstruct:molten_clay', amount: 250}],
        result: {fluid: 'tconstruct:seared_stone', amount: 750}}).id('kubejs:refractory/alloy')

    // One-way recovery for old stacks and tanks. No recipe creates either legacy form.
    event.custom({type: 'tconstruct:melting', ingredient: {item: old}, temperature: 600, time: 53,
        result: {fluid: 'tconstruct:seared_stone', amount: 250}}).id('kubejs:refractory/recover_item')
    event.custom({type: 'tconstruct:casting_table', cast: {tag: 'tconstruct:casts/multi_use/ingot'},
        fluid: {fluid: 'kubejs:molten_andesite_alloy', amount: 90}, result: alloy, cooling_time: 89})
        .id('kubejs:refractory/recover_fluid')
})
