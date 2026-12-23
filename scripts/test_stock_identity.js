// Final pass over native and queued recipes, including nested Forge branches.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const root = __dirname + '/../kubejs/'
const rows = [], queued = [], updated = new Map()
function add(id, data, list=rows) {
    const row = {getId:()=>id, getType:()=>'minecraft:crafting_shaped', serialize(){}, json:JSON.stringify(data)}
    list.push(row)
    return row
}
const tags=[]
global.ServerEvents = {
    tags:(type,cb)=>cb({add:(tag,item)=>tags.push([type,tag,item]),remove:()=>{}}),
    recipes:cb=>cb({addedRecipes:queued, forEachRecipe:(_,visit)=>rows.forEach(visit),
        custom:d=>({id:id=>{assert(!updated.has(id));updated.set(id,d)}})})
}
const old='tconstruct:smeltery/casting/metal/iron/ingot_gold_cast'
const cast=add(old,{result:'minecraft:iron_ingot'})
const melt='tconstruct:smeltery/melting/metal/'
add(melt+'bronze/ingot',{temperature:700,result:{amount:90,tag:'forge:molten_bronze'}})
add(melt+'uranium/nugget',{temperature:950,result:{amount:10,tag:'forge:molten_uranium'}})
add('alexscaves:uranium_rod',{key:{U:{tag:'forge:raw_materials/uranium'},B:{tag:'forge:ingots/brass'}}})
const obsolete=add('test:stale',{input:{item:'minecraft:iron_ingot'}});obsolete.removed=true
const preserved=add('test:decor',{result:{item:'create:industrial_iron_block'}})
const payload={type:'forge:conditional',recipes:[{conditions:[{item:'minecraft:iron_block'}],recipe:{
    key:{A:{tag:'forge:nuggets/iron'},B:{item:'minecraft:iron_ingot'},C:{tag:'forge:storage_blocks/iron'}},
    result:{item:'minecraft:iron_nugget',count:2,nbt:{item:'minecraft:iron_ingot'}}}}]}
add('test:batch',payload,queued)
add('test:brass',{type:'unknown',key:{C:{item:'create:brass_ingot'},I:{item:'minecraft:iron_block'}}},queued)
require(root+'server_scripts/compat/reviewed/stock_identity.js')
assert(cast.removed && !updated.has(old) && !updated.has('test:stale') && !preserved.removed)
assert.equal(updated.get(melt+'bronze/ingot').temperature,800)
assert.deepEqual(updated.get(melt+'uranium/nugget').result,{fluid:'better_nuclear_engineering:molten_uranium',amount:10})
assert.deepEqual(updated.get('alexscaves:uranium_rod').key,{U:{item:'better_nuclear_engineering:uranium_ingot'},B:{tag:'forge:ingots/brass'}})
assert.deepEqual(updated.get('test:brass'),{type:'minecraft:crafting_shaped',key:{C:{item:'create:brass_ingot'},I:{item:'kubejs:bronze_block'}}})
const expected=payload.recipes[0].recipe
expected.key={A:{tag:'forge:nuggets/bronze'},B:{item:'kubejs:bronze_ingot'},C:{tag:'forge:storage_blocks/bronze'}}
expected.result.item='kubejs:bronze_nugget'
assert.deepEqual(updated.get('test:batch'),payload)
for(const [path,form] of [['items/ingots','ingot'],['items/nuggets','nugget'],['items/storage_blocks','block'],['blocks/storage_blocks','block']]) {
    const tag=JSON.parse(fs.readFileSync(root+'data/forge/tags/'+path+'/bronze.json'))
    assert.deepEqual(tag.values,['kubejs:bronze_'+form])
}
for(const metal of ['uranium','thorium']) {
    const tag=JSON.parse(fs.readFileSync(root+'data/forge/tags/fluids/molten_'+metal+'.json'))
    assert(tag.replace); assert.equal(tag.values[0],'better_nuclear_engineering:molten_'+metal)
}
assert(tags.some(([type,tag,item])=>type==='block'&&tag==='minecraft:mineable/pickaxe'&&item==='kubejs:bronze_block'))
console.log('PASS final stock identities, brass exclusions, native melts, nested outputs, tags and preserved NBT')
