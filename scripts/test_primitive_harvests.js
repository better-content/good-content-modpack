// Verify the pack tables together with the knapping tags in the staged provider.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const root = path.join(__dirname, '..')
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'kubejs/data', name), 'utf8'))
const rewards = {
    rocks: ['subwild:pebble', 'minecraft:flint'],
    mossy_rocks: ['subwild:pebble', 'minecraft:moss_block'],
    sandstone_rocks: ['subwild:sandstone_pebble', 'subwild:sand_pile'],
    red_sandstone_rocks: ['subwild:red_sandstone_pebble', 'subwild:red_sand_pile'],
    twigs: ['minecraft:stick', 'farmersdelight:tree_bark'],
    bones: ['minecraft:bone', 'minecraft:bone_meal'],
    charred_bones: ['minecraft:bone', 'minecraft:charcoal'],
    muddy_bones: ['minecraft:bone', 'minecraft:mud']
}
const cover = read('better_compat_fixes/tags/blocks/break_only_groundcover.json')
const hand = read('kubejs/tags/blocks/hand_breakable.json').values
assert.deepEqual(cover.values.slice().sort(), Object.keys(rewards).map(k => `projectvibrantjourneys:${k}`).sort())
const silk = {condition:'minecraft:match_tool',predicate:{enchantments:[{enchantment:'minecraft:silk_touch',levels:{min:1}}]}}
for (const [name, [base, bonus]] of Object.entries(rewards)) {
    const block = `projectvibrantjourneys:${name}`
    assert(hand.includes(block), block)
    const {pools} = read(`projectvibrantjourneys/loot_tables/blocks/${name}.json`)
    assert.equal(pools.length, 2)
    const [main, extra] = pools
    assert.equal(main.rolls, 1)
    assert.deepEqual(main.entries, [{type:'minecraft:alternatives', children:[
        {type:'minecraft:item', name:block, conditions:[silk]},
        {type:'minecraft:item', name:base, functions:[{function:'minecraft:set_count',count:{type:'minecraft:uniform',min:1,max:2}}]}
    ]}])
    assert.equal(extra.rolls, 1)
    assert.deepEqual(extra.entries, [{type:'minecraft:item',name:bonus}])
    assert.deepEqual(extra.conditions, [
        {condition:'minecraft:inverted',term:silk},
        {condition:'minecraft:survives_explosion'},
        {condition:'minecraft:random_chance',chance:0.5}
    ])
}
const jar = fs.readdirSync(path.join(root,'mods')).filter(f => /^better-compat-fixes-[\d.]+\.jar$/.test(f))
assert.equal(jar.length, 1)
function inputs(name) {
    const file = `data/better_compat_fixes/tags/items/knappable_${name}.json`
    return JSON.parse(execFileSync('unzip',['-p',path.join(root,'mods',jar[0]),file])).values.map(v => v.id || v).sort()
}
assert.deepEqual(inputs('rocks'), ['subwild:pebble','subwild:red_sandstone_pebble','subwild:sandstone_pebble'])
assert.deepEqual(inputs('bones'), ['minecraft:bone'])
console.log('PASS eight ground-cover harvests, bare hands, bonus rates, Silk Touch and staged knapping tags')
