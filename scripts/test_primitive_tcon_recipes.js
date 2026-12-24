// Primitive tools supply only their part materials. TConstruct's ToolStack.verifyTag
// (when loaded) and ModifiableItem.inventoryTick -> ensureInitialized rebuild native
// stats, modifiers, slots, and multipliers; serialized tic_stats would bypass that
// initialization and freeze numbers from a different tool definition/material set.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const root = path.join(__dirname, '..')
const directory = path.join(root, 'kubejs/data/kubejs/recipes/primitive')
const index = fs.readFileSync(path.join(root, 'index.toml'), 'utf8')
const pack = fs.readFileSync(path.join(root, 'pack.toml'), 'utf8')
const indexHash = crypto.createHash('sha256').update(index).digest('hex')
assert.ok(pack.includes(`hash = "${indexHash}"`), 'pack.toml must point to the current index')
const expected = {
    bone: 'tconstruct:bone',
    flint: 'tconstruct:flint',
    rock: 'tconstruct:rock#stone'
}
const tool = {
    hand_axe: ['tconstruct:hand_axe', 'tconstruct:string'],
    butcher_knife: ['additionalweaponry:butcher_knife', null]
}
const ids = fs.readdirSync(directory).filter(name => /^(bone|flint|rock)_(hand_axe|butcher_knife)\.json$/.test(name))
assert.equal(ids.length, 6, 'all six primitive material/tool combinations must be covered')
for (const [material, part] of Object.entries(expected)) {
    for (const [shape, [item, binding]] of Object.entries(tool)) {
        const name = `${material}_${shape}.json`
        assert.ok(ids.includes(name), `missing ${name}`)
        const bytes = fs.readFileSync(path.join(directory, name))
        const recipe = JSON.parse(bytes)
        assert.equal(recipe.type, 'minecraft:crafting_shapeless')
        const shard = material === 'rock' ? 'stone' : material
        assert.deepEqual(recipe.ingredients, [
            {item: `better_compat_fixes:${shard}_shard`},
            ...(binding ? [{item: 'farmersdelight:canvas'}] : []),
            {tag: 'kubejs:primitive_tool_handles'}
        ], `${name} requires one typed shard, a handle and only the axe binding`)
        assert.equal(recipe.result.item, item)
        assert.equal(recipe.result.count, 1)
        const materials = [part, 'tconstruct:wood', binding ?? part]
        assert.equal(recipe.result.nbt, `{tic_materials:${JSON.stringify(materials)}}`,
            `${name} must let TCon compute every derived stat and trait from its parts`)
        const relative = `kubejs/data/kubejs/recipes/primitive/${name}`
        const hash = crypto.createHash('sha256').update(bytes).digest('hex')
        assert.ok(index.includes(`file = "${relative}"\nhash = "${hash}"`),
            `${name} must be packaged with its current hash`)
    }
}
const tag = file => JSON.parse(fs.readFileSync(path.join(root, 'kubejs/data', file), 'utf8')).values
const palette = tag('kubejs/tags/items/grout_linings.json')
const surfaces = new Set(tag('better_compat_fixes/tags/blocks/knapping_surfaces.json'))
for (const block of palette) {
    const excluded = block.endsWith('terracotta') || block === 'minecraft:magma_block' || block.startsWith('subwild:molten_')
    assert.equal(surfaces.has(block), !excluded, `review knapping coverage: ${block}`)
}
console.log(`PASS primitive TCon: six typed recipes, ${palette.length} lining decisions and Packwiz hashes`)
