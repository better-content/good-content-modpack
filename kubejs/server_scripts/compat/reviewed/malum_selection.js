// priority: -100003
// Before ingot_rewrites: it also processes queued recipes and replaces
// the glass pedestal's iron with brass without losing the selected color.
// Malum selects the first matching primary + spirits BEFORE looking at
// pedestals. Increasing counts is not a discriminator: matches uses >=.
ServerEvents.recipes(event => {
    function revise(path, change) {
        const id = 'malum:' + path
        event.forEachRecipe({ id: id }, recipe => {
            recipe.serialize()
            const data = JSON.parse('' + recipe.json)
            change(data)
            event.remove({ id: id })
            event.custom(data).id(id)
        })
    }
    // One Power would also shadow four Power (blazing quartz). Keep the
    // alchemical impetus, durability, time and total number of spirits.
    revise('spirit_crucible/glowstone_dust', data => { data.spirits = [{ type: 'sacred', count: 1 }] })
    revise('spirit_crucible/redstone', data => { data.spirits = [{ type: 'wicked', count: 1 }] })
    revise('spirit_crucible/prismarine_shard', data => {
        data.spirits = [{ type: 'aqueous', count: 2 }, { type: 'aerial', count: 2 }]
    })
    const glass = { aqueous: 'blue', earthen: 'brown', arcane: 'purple', infernal: 'red' }
    Object.keys(glass).forEach(kind => {
        revise('spirit_infusion/' + kind + '_spirited_glass', data => {
            data.input = { count: 16, item: 'minecraft:' + glass[kind] + '_stained_glass' }
        })
    })

    // The bench has no third slot. Mark an existing tablet in the grid;
    // strict NBT on BOTH alternatives prevents the plain one matching a mark.
    function tablet(kind, reagent, pairs) {
        const item = 'malum:' + kind + '_tablet'
        const plain = { type: 'forge:nbt', item: item, count: 1 }
        const title = kind.replace('_', ' ') + ' tablet'
        const mark = { display: { Name: JSON.stringify({ text: 'Inlaid ' + title, italic: false }) }, bc_inlaid: 1 }
        event.custom({
            type: 'minecraft:crafting_shapeless', ingredients: [plain, { item: 'minecraft:' + reagent }],
            result: { item: item, count: 1, nbt: mark }
        }).id('kubejs:malum/inlay_' + kind + '_tablet')
        pairs.forEach(pair => {
            revise('runeworking/rune_of_' + pair[0], data => { data.primaryInput = plain })
            revise('runeworking/rune_of_' + pair[1], data => {
                data.primaryInput = { type: 'forge:nbt', item: item, count: 1, nbt: mark }
            })
        })
    }
    tablet('tainted_rock', 'iron_nugget', [['aliment_cleansing', 'reactive_shielding'], ['fervor', 'reinforcement']])
    tablet('void', 'lapis_lazuli', [['igneous_solace', 'spell_mastery'], ['toughness', 'twinned_duration']])
    tablet('runewood', 'gold_nugget', [['loyalty', 'warding']])
    tablet('soulwood', 'clay_ball', [['the_arena', 'the_seas']])
})
