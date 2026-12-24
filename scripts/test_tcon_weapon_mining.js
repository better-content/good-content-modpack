// Exercise the synced tags, the single-owner handoff, and both fallback Forge callbacks.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8')
function register(compat) {
    const handlers = new Map()
    vm.runInNewContext(read('kubejs/startup_scripts/policy/tcon_weapon_mining.js'), {
        Platform: { isLoaded: id => compat && id === 'better_compat_fixes' },
        JsonIO: { readString: read },
        ForgeEvents: { onEvent: (type, callback) => handlers.set(type, callback) }
    })
    return handlers
}
assert.equal(register(true).size, 0, 'Java owns block events in the pack')
const handlers = register(false)
assert.equal(handlers.size, 2)
const tags = new Map()
vm.runInNewContext(read('kubejs/server_scripts/policy/combat_first.js'), {
    JsonIO: { readString: read },
    ServerEvents: { tags: (kind, callback) => {
        assert.equal(kind, 'item')
        callback({ add(tag, item) {
            assert.ok(!tags.has(item), `duplicate classification: ${item}`)
            tags.set(item, tag)
        } })
    } }
})

const knife = 'additionalweaponry:butcher_knife'
const catalogue = JSON.parse(read('kubejs/config/tcon_edps_catalogue.json'))
assert.equal(tags.size, catalogue.tools.length + catalogue.weapons.length)
for (const row of catalogue.tools) assert.equal(tags.get(row.item), 'better_compat_fixes:adaptive_tools')
for (const row of catalogue.weapons) assert.equal(tags.get(row.item), 'better_compat_fixes:combat_first')
for (const weapon of ['tconstruct:cleaver', 'additionalweaponry:cutlass', 'construct_arsenal:helix_blade',
    'additionalweaponry:pitchfork', 'tconstruct:swasher', 'tinker_rapier:estoc_tic', 'tinker_rapier:rapier_tic']) {
    assert.equal(tags.get(weapon), 'better_compat_fixes:combat_first')
}
assert.equal(tags.get('tinkers_battle_spades:battle_spade'), 'better_compat_fixes:adaptive_tools')
assert.equal(catalogue.tools.filter(row => row.item === knife).length, 1)
assert.ok(!catalogue.weapons.some(row => row.item === knife))
const data = p => JSON.parse(read(`kubejs/data/${p}.json`))
// The knife still has its native harvesting hook as well as adaptive input.
assert.ok(data('additionalweaponry/tinkering/tool_definitions/butcher_knife').modules
    .some(module => module.type === 'tconstruct:is_effective'))
assert.ok(data('farmersdelight/tags/items/straw_harvesters').values.includes(knife))
assert.ok(data('forge/tags/items/tools/knives').values.includes(knife))
const cuts = new Set(data('kubejs/tags/blocks/butcher_knife_cuts').values.map(v => v.id || v))
const straw = new Set()
const active = data('forge/loot_modifiers/global_loot_modifiers').entries
for (const source of ['grass', 'tall_grass', 'sandy_shrub']) {
    const name = `straw_from_${source}`
    assert.ok(active.includes(`farmersdelight:${name}`))
    const loot = data(`farmersdelight/loot_modifiers/${name}`)
    assert.equal(loot.item, 'farmersdelight:straw')
    for (const condition of loot.conditions) {
        for (const term of condition.terms || [condition]) {
            if (term.condition === 'minecraft:block_state_property') straw.add(term.block)
        }
    }
}
assert.deepEqual(straw, new Set([
    'minecraft:grass', 'minecraft:tall_grass', 'farmersdelight:sandy_shrub',
    'projectvibrantjourneys:short_grass', 'projectvibrantjourneys:beach_grass', 'projectvibrantjourneys:watergrass',
    'midgard:beach_grass', 'midgard:golden_grass'
]))
assert.deepEqual(cuts, new Set([...straw, 'minecraft:fern', 'minecraft:large_fern']))
for (const [type, stackAccess] of [
    ['net.minecraftforge.event.entity.player.PlayerInteractEvent$LeftClickBlock', id => ({ getItemStack: () => ({ id }) })],
    ['net.minecraftforge.event.level.BlockEvent$BreakEvent', id => ({ getPlayer: () => ({ getMainHandItem: () => ({ id }) }) })]
]) {
    function check(item, block, denied) {
        const pos = {}
        let canceled = false
        handlers.get(type)({
            ...stackAccess(item), getAction: () => 'START', getPos: () => pos,
            getLevel: () => ({ getBlock: p => { assert.equal(p, pos); return {
                id: block, hasTag: tag => tag === 'kubejs:butcher_knife_cuts' && cuts.has(block)
            } } }),
            setCanceled: flag => { assert.equal(flag, true); canceled = flag }
        })
        assert.equal(canceled, denied, `${type}: ${item} on ${block}`)
    }
    for (const plant of ['minecraft:grass', 'minecraft:tall_grass', 'minecraft:fern', 'minecraft:large_fern',
        'projectvibrantjourneys:short_grass', ...straw]) {
        check(knife, plant, false)
        check('additionalweaponry:cutlass', plant, true)
    }
    for (const other of ['minecraft:grass_block', 'minecraft:stone', 'minecraft:seagrass']) {
        assert.ok(!cuts.has(other))
        check(knife, other, false)
        check('additionalweaponry:cutlass', other, true)
    }
    for (const row of catalogue.tools) check(row.item, 'minecraft:dirt', false)
    for (const row of catalogue.weapons) check(row.item, 'minecraft:dirt', true)
    check('minecraft:iron_pickaxe', 'minecraft:stone', false)
}
handlers.get('net.minecraftforge.event.entity.player.PlayerInteractEvent$LeftClickBlock')({
    getAction: () => 'ABORT', getItemStack: () => ({ id: 'tconstruct:cleaver' }), setCanceled: () => assert.fail('abort suppressed')
})
console.log(`Verified ${tags.size} combat classifications, single-owner routing, fallback handlers and vegetation targets`)
