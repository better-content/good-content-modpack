// Run from any directory with node. Executes the pack callbacks, not a live Forge server.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const json = name => JSON.parse(read(name))
const data = name => json('kubejs/data/' + name + '.json')
const copy = obj => JSON.parse(JSON.stringify(obj))

function run(manufacturing) {
  const output = new Map()
  const original = new Map()
  const event = {
    addedRecipes: [], remove() {}, replaceInput() {},
    smelting: () => ({ id() {} }), blasting: () => ({ id() {} }),
    forEachRecipe({ id }, visit) { if (original.has(id)) visit(original.get(id)) },
    custom(recipe) { return { id(id) { output.set(id, copy(recipe)) } } },
    shaped(result, pattern, key) { return this.custom({ result, pattern, key }) },
    shapeless(result, ingredients) { return this.custom({ result, ingredients }) }
  }
  const context = vm.createContext({ global: {}, JsonIO: { read: json }, Item: { exists: () => true },
    Platform: { isLoaded: mod => mod !== 'better_manufacturing' || manufacturing },
    ServerEvents: { recipes: apply => apply(event) } })
  function execute(file) { vm.runInContext(read('kubejs/server_scripts/' + file + '.js'), context, { filename: file }) }
  execute('utility/10_recipe_surface_helpers')
  execute('progression/10_hand_workshop')
  execute('progression/20_powered_works')
  const works = id => output.get('kubejs:powered_works/' + id)
  const cog = works('workshop/hand_cogwheel')
  const mill = works('direct_root/millstone')
  const crank = output.get('kubejs:hand_workshop/hand_crank')
  function bill(recipe) {
    return [...recipe.pattern.join('')].filter(c => c !== ' ').map(c => {
      const value = recipe.key[c]
      return value.item || (value.tag ? '#' + value.tag : value)
    })
  }
  assert.equal(cog.result, 'create:cogwheel')
  assert.equal(mill.result.item || mill.result, 'create:millstone')
  assert.equal(crank.result, 'create:hand_crank')
  // Craft one cog into the mill and leave a second for the crank to drive.
  const materials = [...bill(cog), ...bill(cog), ...bill(crank), ...bill(mill)]
  const expected = { '#minecraft:planks': 12, 'minecraft:stick': 1, 'minecraft:stone': 4,
    'minecraft:smooth_stone': 2, 'create:cogwheel': 1 }
  if (manufacturing) {
    expected['tconstruct:tool_handle'] = 3
    expected['tconstruct:large_plate'] = 1
    assert.equal(mill.type, 'better_manufacturing:part_variant')
    assert.equal(mill.function, 'better_manufacturing:create/milling')
    assert.deepEqual(mill.parts, [{ role: 'working_surface', slot: 6 }])
    assert.equal(mill.key[mill.pattern.join('')[6]].item, 'tconstruct:large_plate')
  }
  assert.deepEqual(materials.sort(), Object.entries(expected).flatMap(([id, n]) => Array(n).fill(id)).sort())
  assert.ok(bill(output.get('createhorsepower:horse_crank')).includes('create:shaft'))
  assert.ok(output.get('create:crafting/kinetics/large_cogwheel_from_little').ingredients.includes('create:shaft'))
  for (const id of ['sifter', 'crushing_wheels']) assert.ok(bill(works('refinement/' + id)).includes('minecraft:nether_brick'))
  for (const id of ['water_wheel', 'large_water_wheel', 'windmill_bearing']) {
    assert.ok(bill(works('direct_root/' + id)).includes('aether:skyroot_log'))
  }
  execute('progression/20_meteor_logistics')
  execute('progression/80_tech_palette')
  execute('progression/81_pneumaticcraft_progression')
  const acceptor = output.get('kubejs:meteor_logistics/ae2_energy_acceptor').ingredients
  const proofs = json('kubejs/config/crafting_policy.json').capability_roots.find(r => r.capability === 'ae2.network').required_proofs
  for (const id of proofs.filter(id => id !== 'ae2:energy_acceptor')) assert.ok(acceptor.includes(id), id)
  const controller = output.get('kubejs:tech/ae2/controller_meteor_core')
  assert.equal(controller.pressure, 4)
  assert.equal(controller.inputs.find(i => i.item === 'ae2:energy_acceptor').count, 1)
  assert.equal(controller.results[0].item, 'ae2:controller')
  assert.equal(controller.results[0].count || 1, 1)
  assert.equal(controller.inputs.find(i => i.item === 'create:electron_tube').count, 2)
  const assembly = output.get('kubejs:tech/pneumatic/assembly_controller')
  assert.equal(assembly.pressure, 5)
  const components = assembly.inputs.map(i => i.item)
  assert.ok(components.includes('pneumaticcraft:reinforced_pressure_tube'))
  assert.ok(!components.includes('pneumaticcraft:advanced_pressure_tube'))
  assert.equal(components.includes('tconstruct:large_plate'), manufacturing)
  assert.ok(output.get('kubejs:tech/pneumatic/advanced/jet_boots_upgrade_5').inputs.some(i => i.tag === 'forge:bloods/dragon'))
  execute('compat/retained/refactor__balance__127_ars_manuscript_progression')
  const catalyst = glyph => output.get('kubejs:formal_magic/ars/glyph/' + glyph).inputItems[3].item
  assert.equal(catalyst('break').nbt.Material, 'tconstruct:iron')
  assert.equal(catalyst('amplify').item, 'wom:diamond_greataxe')

  // One altar entry preserves the Axiom's tier override for both legacy and new swords.
  const altars = []
  context.Ingredient = { of: copy }
  event.recipes = { bloodmagic: { altar(result, input) {
    const recipe = { result, input }
    const builder = {}
    for (const field of ['upgradeLevel', 'altarSyphon', 'consumptionRate', 'drainRate', 'id']) {
      builder[field] = value => { recipe[field] = value; return builder }
    }
    altars.push(recipe)
    return builder
  } } }
  execute('compat/retained/refactor__balance__82_blood_magic_lifeforce_rework')
  assert.deepEqual(altars, [{ result: 'bloodmagic:daggerofsacrifice', input: ['epicfight:diamond_longsword', 'minecraft:diamond_sword'],
    upgradeLevel: 4, altarSyphon: 120000, consumptionRate: 80, drainRate: 80, id: 'kubejs:bloodmagic/deep_dagger_of_sacrifice' }])

  function fixture(id, data, queued = false) {
    const row = { getId: () => id, serialize() {}, json: JSON.stringify(data) }
    if (queued) event.addedRecipes.push(row)
    else original.set(id, row)
    return row
  }
  for (const [tool, product] of [['hoe', 'scythe'], ['shovel', 'shovel']]) {
    fixture('bloodmagic:soulforge/sentient' + product, { input1: { item: 'minecraft:iron_' + tool } })
  }
  const moduleId = 'oc2r:block_operations_module'
  const stale = fixture(moduleId, { key: { G: { item: 'minecraft:gold_ingot' } } })
  const live = fixture(moduleId, { key: { G: { tag: 'forge:ingots/brass' }, P: { item: 'minecraft:diamond_pickaxe' } } }, true)
  fixture('epicfight:diamond_longsword', { key: { S: { item: 'minecraft:diamond_sword' } } })
  fixture('wom:diamond_greataxe', { key: { A: { item: 'minecraft:diamond_axe' } } })
  fixture('ars_nouveau:efficiency_1', { pedestalItems: [{ item: { item: 'minecraft:iron_pickaxe' } }] })
  fixture('iceandfire:ghost_sword', { ingredients: [{ item: 'iceandfire:dragonbone_sword' }, { item: 'iceandfire:ghost_ingot' }] })
  const skull = 'tconstruct:tools/armor/slime_skull/dragon_scale'
  fixture(skull, { cast: { item: 'minecraft:dragon_head' }, cast_purpose: 'consumed_offset' })
  execute('policy/closed_end_dragon_replacements')
  assert.deepEqual(output.get(skull), { cast: { tag: 'forge:skulls/dragon' }, cast_purpose: 'consumed_offset' })
  fixture('malum:spirit_infusion/tyrving', { input: { count: 1, item: 'minecraft:netherite_sword' }, extra_items: [{ count: 4, item: 'malum:hex_ash' }] })
  fixture('tconstruct:tables/recycling/stone_shovel', { input: { item: 'minecraft:stone_shovel' } })
  execute('compat/reviewed/conventional_tool_inputs')
  assert.ok(live.removed && !stale.removed)
  assert.equal(output.get(moduleId).key.G.tag, 'forge:ingots/brass')
  assert.equal(output.get(moduleId).key.P.item, 'wom:diamond_greataxe')
  assert.equal(output.get('epicfight:diamond_longsword').key.S.item, 'tconstruct:small_blade')
  assert.equal(output.get('wom:diamond_greataxe').key.A.item, 'tconstruct:small_axe_head')
  assert.equal(output.get('ars_nouveau:efficiency_1').pedestalItems[0].item.nbt.Material, 'tconstruct:iron')
  assert.notDeepEqual(output.get('bloodmagic:soulforge/sentientscythe'), output.get('bloodmagic:soulforge/sentientshovel'))
  assert.deepEqual(output.get('iceandfire:ghost_sword').ingredients.map(i => i.item || i.tag),
    ['iceandfire:dragonbone', 'iceandfire:dragonbone', 'forge:bones/wither', 'iceandfire:ghost_ingot'])
  assert.deepEqual(output.get('malum:spirit_infusion/tyrving'), { input: { count: 1, item: 'minecraft:netherite_ingot' },
    extra_items: [{ count: 4, item: 'malum:hex_ash' }, { count: 1, item: 'epicfight:diamond_longsword' }] })
  assert.ok(!output.has('tconstruct:tables/recycling/stone_shovel'))
}
run(true)
run(false)
const cell = data('ae2/recipes/network/blocks/energy_energy_cell')
assert.equal(cell.type, 'create:mechanical_crafting')
assert.equal([...cell.pattern.join('')].filter(k => cell.key[k]?.item === 'ae2:energy_acceptor').length, 1)
for (const { recipe } of data('complicated_bees/recipes/gyrofuge_advanced_extraction_unit').recipes)
  assert.ok(Object.values(recipe.key).some(i => i.tag === 'forge:bloods/dragon'))
console.log('PASS progression gates, nested tool inputs, preserved costs and dragon blood')
