// Run with node scripts/test_nether_heat.js. Model both original and queued KubeJS recipes.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const retired = [...['blaze','piglin','zombie','iron_golem'].map(x=>'smeltery/entity_melting/'+x), 'common/slime/ichor/crystal_growing', ...['ball','block','congealed'].map(x=>'smeltery/melting/slime/ichor/'+x)]
const original = [], addedRecipes=[]
function recipe(id, data) {
    return {getId:()=>id,getType:()=>data.type,serialize(){}, json:JSON.stringify(data),removed:false}
}
for (const name of retired) original.push(recipe('tconstruct:'+name,{type:'tconstruct:melting'}))
const tiers={copper:500,tin:900,zinc:900,bronze:950,brass:950,andesite_alloy:600,iron:1500,gold:1500,cobalt:1500,netherite:1500,stock_iesnium:1500,stock_compressed_iron:1500,thorium:1500,titanium:1500,molybdenum:1500,glass:800}
for (const type of ['melting','ore_melting','damagable_melting','material_melting','alloy']) {
    for (const [name] of Object.entries(tiers)) {
        const d={type:'tconstruct:'+type,temperature:800,time:45,result:{tag:'forge:molten_'+name,amount:90}}
        if(name==='copper') d.byproducts=[{tag:'forge:molten_gold',amount:10}]
        original.push(recipe(type+'/'+name,d))
        addedRecipes.push(recipe('new/'+type+'/'+name,{...d,result:{fluid:'tconstruct:molten_'+name,amount:90}}))
    }
}
original.push(recipe('conditional/tin',{type:'forge:conditional',recipes:[{recipe:{type:'tconstruct:ore_melting',temperature:225,result:{tag:'forge:molten_tin'}}}]}))
const event={addedRecipes,remove({id}){original.filter(r=>r.getId()===id).forEach(r=>r.removed=true)},
    forEachRecipe({type},fn){original.filter(r=>r.getType()===type).forEach(fn)},
    custom(d){return {id(id){addedRecipes.push(recipe(id,d))}}}}
vm.runInNewContext(fs.readFileSync(path.join(root,'kubejs/server_scripts/processing/nether_heat.js'),'utf8'),{ServerEvents:{recipes:f=>f(event)}})
const live=original.concat(addedRecipes).filter(r=>!r.removed)
assert.equal(live.length,10*Object.keys(tiers).length+1)
assert.equal(new Set(live.map(r=>r.getId())).size,live.length)
for(const r of live){
    const d=JSON.parse(r.json), name=r.getId().split('/').at(-1)
    if(d.recipes) assert.equal(d.recipes[0].recipe.temperature,900)
    else {
        assert.equal(d.temperature,tiers[name],r.getId())
        assert.equal(d.time,45);assert.equal(d.result.amount,90);assert.ok(!d.byproducts)
    }
}
const barter=fs.readFileSync(path.join(root,'kubejs/data/tconstruct/mantle/loot_injectors/piglin_bartering.json'),'utf8')
assert.ok(!barter.includes('blazing_blood') && barter.includes('battlesign'))
console.log('Nether heat: '+live.length+' active recipe cases, bootstrap exclusions and barter policy passed')
