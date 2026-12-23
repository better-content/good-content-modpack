// Exercise the shipping LootJS callback: Sky Stone is not an extra drop and
// the exception must not exempt the whole meteor table from progression policy.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.join(__dirname, '..')
const rules = []
const builder = matches => ({
  removeLoot: id => rules.push({ id, matches }),
  apply: () => {}, // separate potion delivery predicate
})
vm.runInNewContext(fs.readFileSync(path.join(root, 'kubejs/server_scripts/policy/global_loot_progression.js'), 'utf8'), {
  Java: { loadClass: () => ({ ITEM: { keySet: () => ({ iterator: () => ({ hasNext: () => false }) }) } }) },
  JsonIO: { read: p => JSON.parse(fs.readFileSync(path.join(root, p))) },
  Item: { exists: () => true },
  LootJS: { modifiers: callback => callback({
    addLootTableModifier: pattern => builder(table => pattern.test(table)),
    addLootTypeModifier: () => builder(() => false),
  }) },
})
const sky = 'ae2:sky_stone_block', own = 'ae2:blocks/sky_stone_block'
const removes = (table, id) => rules.some(rule => rule.id === id && rule.matches(table))
assert.equal(removes(own, sky), false)
assert.equal(removes(own, 'ae2:certus_quartz_crystal'), true)
const cluster = 'ae2:blocks/quartz_cluster'
assert.equal(removes(cluster, 'ae2:certus_quartz_crystal'), false)
assert.equal(removes(cluster, 'ae2:charged_certus_quartz_crystal'), true)
assert.equal(removes(cluster, sky), true)
for (const table of [cluster + '_other', 'ae2:blocks/sky_stone_block_other', 'minecraft:chests/simple_dungeon']) {
  assert.equal(removes(table, sky), true, table)
  assert.equal(removes(table, 'ae2:certus_quartz_crystal'), true, table)
}
assert.equal(removes('minecraft:empty', sky), false)
for (const id of ['ae2:energy_acceptor', 'ae2:controller', 'ae2:cell_workbench', 'ae2:quartz_glass',
  'minecraft:netherite_block', 'create:netherite_backtank', 'sophisticatedbackpacks:netherite_backpack',
  ...['chest', 'barrel', 'shulker_box'].map(k => 'sophisticatedstorage:netherite_' + k),
  ...[1,2,3,4].map(n => 'sophisticatedstorage:limited_netherite_barrel_' + n)]) {
  const table = id.replace(':', ':blocks/')
  assert.equal(removes(table, id), false, id)
  assert.equal(removes(table + '_other', id), true, id)
  assert.equal(removes(table, 'minecraft:netherite_ingot'), true)
  assert.equal(removes('minecraft:chests/simple_dungeon', id), true, id)
}
const template = 'minecraft:netherite_upgrade_smithing_template'
for (const table of ['occultism:entities/possessed_hoglin',
  ...['bridge','hoglin_stable','other','treasure'].map(k => 'minecraft:chests/bastion_' + k)]) {
  assert.equal(removes(table, template), false, table)
  assert.equal(removes(table + '_other', template), true, table)
  assert.equal(removes(table, 'minecraft:netherite_ingot'), true)
}
// A key opens an internal seal, not a portal. Travel items stay filtered
// even in the same chest. Call moves the servant; Recall moves the caster.
for (const [chest, key] of [['simple_dungeon/entrance_chest', 'simplekey'],
  ['standard_dungeon/mines_key', 'mineentrancekey'], ['mines/mine_key_loot', 'minekey']]) {
  const table = 'bloodmagic:chests/' + chest
  assert.equal(removes(table, 'bloodmagic:' + key), false, key)
  assert.equal(removes(table, 'bloodmagic:teleposer'), true)
  assert.equal(removes(table, 'goety:call_focus'), false)
  assert.equal(removes(table, 'goety:recall_focus'), true)
}
console.log('Sky Stone, Certus, chest controls and dungeon key policy passed')
