// Evaluate the actual pack scripts against the shipped standalone recipes.
// This checks registration, not a Forge launch or a survival playthrough.
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const geo = 'ore_deposits:'
const products = require('../kubejs/config/ore_products.json')
assert.equal(fs.readFileSync(__dirname+'/../docs/ore-sifting.md','utf8'),require('./ore_sifting_table.js'), 'regenerate the player table')
const item = item => ({item})
const tag = tag => ({tag})
const ritual = 'occultism:ritual/summon_foliot_crusher'
const fixtures = {
    [ritual]: {ingredients: ['iron','gold','copper','silver'].map(m => tag('forge:raw_materials/' + m)), pentacle_id:'test:keep'},
    'goety:empty_focus_craft2': {key:{i:tag('forge:raw_materials/iron'), x:item('bloodmagic:demonslate')}},
    'twilightforest:material/raw_ironwood': {ingredients:[item('twilightforest:liveroot'),item('minecraft:raw_iron'),tag('forge:nuggets/gold')]},
    'prettypipes:tag_filter_modifier': {key:{H:item('minecraft:iron_ore')}},
    'twilightforest:carminite_reactor': {key:{'%':tag('forge:ores/redstone')}},
    'rats:upgrades/idol_upgrade': {key:{R:tag('forge:storage_blocks/raw_gold')}}
}
const shipped = JSON.parse(execFileSync('python3', ['-c', `
import json,zipfile,glob
jar,=glob.glob('mods/ore-deposits-and-surface-samples-*.jar')
with zipfile.ZipFile(jar) as z:
    base='data/ore_deposits/recipes/'
    print(json.dumps({'ore_deposits:'+n[len(base):-5]:json.loads(z.read(n)) for n in z.namelist() if n.startswith(base) and n.endswith('.json')}))
`], {cwd:__dirname+'/..'}))
Object.assign(fixtures, shipped)
const recipes = new Map(), removedIds = new Set()
const put = data => ({id(id) {assert(!recipes.has(id), id); recipes.set(id,data)}})
const localTags = new Map()
global.Platform = {isLoaded: () => false}
global.Item = {exists:id => typeof id === 'string' && id.includes(':')}
global.JsonIO = {readString:path => fs.readFileSync(__dirname+'/../'+path,'utf8')}
global.ServerEvents = {tags(type, fn) {
    assert.equal(type,'item')
    fn({add(id, selector) {
        assert(/^(kubejs:geology_payment|ore_deposits:radioactive_forms)\//.test(id))
        if (!localTags.has(id)) localTags.set(id, [])
        localTags.get(id).push(selector)
    }})
}, recipes: fn => fn({remove({id}) {removedIds.add(id)}, custom: put, shapeless:(output,ingredients) => put({output,ingredients}), forEachRecipe({id},fn) {assert(fixtures[id],id);fn({serialize(){},json:JSON.stringify(fixtures[id])})}})}
require('../kubejs/server_scripts/processing/family_splits.js')
require('../kubejs/server_scripts/processing/ore_crushing.js')
const sifts = [...recipes.values()].filter(r => r.type === 'createsifter:sifting')
assert.equal(sifts.length, 64)
assert.equal(new Set(sifts.map(r => JSON.stringify([r.ingredients, !!r.waterlogged]))).size, 64)
assert(!Object.keys(shipped).some(id=>id.includes('ironstone')))
const primary = {coal_measures:'coal',copper_bloom:'copper',tin_quartz:'tin',brassroot:'zinc',highland_skarn:'tungsten',ghostpitch:'uranium',embercrown:'thorium',black_shale:'redstone'}
const product = key => products.nuggets[key] || products.minerals[key]
const prefix = geo + 'compat/'
const sift = (family, select) => recipes.get(prefix+'createsifter/sifting/'+family+'/'+select).results
for (const [family, material] of Object.entries(primary)) {
    const feed = geo+'crushed_'+family, chunk = geo+'ore_chunk_'+family
    const core = 'core_' + family
    const wheels = prefix + 'create/crushing/' + core
    const mill = prefix + 'kaleidoscope_cookery/millstone/' + core
    assert(!removedIds.has(wheels) && !removedIds.has(mill))
    assert.deepEqual(shipped[wheels].ingredients, [item(geo + core)])
    assert.deepEqual(shipped[wheels].results, [{item: chunk, count: 3}])
    assert.deepEqual(shipped[mill].ingredient, item(geo + core))
    assert.deepEqual(shipped[mill].result, {item: chunk, count: 3})
    assert(!shipped[mill].results && !shipped[geo + 'crafting/ore_reassembly/' + core])
    assert(!recipes.has('kubejs:geology/pulverize/' + core))
    const secondary = new Set()
    for (const mesh of ['string','andesite','zinc','brass']) for (const moisture of ['dry','wet']) {
        const id = prefix+'createsifter/sifting/'+family+'/'+mesh+'_'+moisture
        const r = recipes.get(id)
        assert(removedIds.has(id) && shipped[id], id)
        assert.deepEqual(r.ingredients, [item(feed),item('createsifter:'+mesh+'_mesh')])
        assert(!r.minimumSpeed && !r.advanced)
        assert.equal(!!r.waterlogged, moisture === 'wet')
        assert.equal(r.processingTime, 500)
        assert.equal(r.processingTime, shipped[id].processingTime)
        assert.deepEqual(r.results.map(o=>o.chance), [undefined,undefined,0.1,0.05])
        assert.equal(new Set(r.results.map(o=>o.item)).size,4)
        assert.deepEqual(r.results[0], item(product(material)))
        secondary.add(r.results[1].item)
        for (const o of r.results.slice(1)) {
            assert.notEqual(o.item,product('zinc'),id)
            if (['gold','cobalt','copper','tin'].map(product).includes(o.item)) assert.equal(o.chance,0.05,id)
        }
        for (const o of r.results) {
            assert.equal(o.count ?? 1,1)
            assert(!/(_block|_concentrate|:gravel|:sand|:calcite|:soul_sand)$/.test(o.item),o.item)
            if (o.item === product('uranium') || o.item === product('thorium')) assert.equal(o.item, product(material))
        }
    }
    assert.equal(secondary.size,8,family)
    assert.deepEqual(recipes.get('kubejs:geology/recover/'+family), {output:feed, ingredients:[geo+'rinsed_'+family]})
    for (const method of ['milling','crushing']) {
        const id = prefix+'create/'+method+'/ore_chunks/'+family, r=recipes.get(id)
        assert(removedIds.has(id)); assert.deepEqual(r.ingredients,[item(chunk)])
        assert.equal(r.processingTime,shipped[id].processingTime)
        assert.deepEqual(r.results,[{item:feed,count:method==='milling'?2:4}])
    }
    assert.deepEqual(shipped[prefix+'kaleidoscope_cookery/millstone/ore_chunks/'+family].result,item(feed))
    const ars = shipped[prefix+'ars_nouveau/separation/'+family].output
    assert.deepEqual(ars[0],{item:feed,count:2,chance:1,maxRange:1})
    const millId = prefix+'kaleidoscope_cookery/millstone/ore_chunks/'+family
    const arsId = prefix+'ars_nouveau/separation/'+family
    assert(removedIds.has(millId) && removedIds.has(arsId))
    assert.deepEqual(recipes.get(millId), {...shipped[millId], result:{item:feed,count:2}})
    assert.deepEqual(recipes.get(arsId), {...shipped[arsId], output:[{...ars[0],count:4}, ...ars.slice(1)]})
    assert(ars.slice(1).every(o=>o.item.startsWith('ars_nouveau:')))
    assert(removedIds.has(prefix+'occultism/separation/'+family))
    for (const tier of [1,2,3,4]) {
        const matching = [...recipes.values()].filter(r=>r.type==='occultism:crushing' && r.ingredient.item===chunk && r.min_tier<=tier && tier<=r.max_tier)
        assert.equal(matching.length,1); assert(matching[0].ignore_crushing_multiplier)
        assert.deepEqual(matching[0].result,{item:feed,count:tier===1?2:4}); assert.equal(matching[0].crushing_time,200)
    }
    assert.equal(recipes.has('kubejs:geology/inscriber/'+family),false, family+' must not require the retired Inscriber')
    assert.deepEqual(recipes.get('kubejs:geology/mortar/'+family).output,{item:feed,count:2})
    for (const host of ['stone','deepslate']) {
        const ore = (host==='stone'?'':'deepslate_') + family
        const join = shipped[geo+'crafting/ore_reassembly/'+ore]
        assert.deepEqual(join.ingredients, [item(chunk), item('minecraft:'+host)])
        assert.deepEqual(join.result, item(geo+ore))
        const r = recipes.get('kubejs:geology/pulverize/'+ore)
        assert.deepEqual(r.ingredient,[item(geo+ore)]);assert.equal(r.block_result,'minecraft:'+host)
        assert.deepEqual(r.item_result,{item:feed,count:2})
    }
}
for (const id of Object.keys(shipped)) if (/^ore_deposits:compat\/(create\/rinsing|pneumaticcraft\/separation|bloodmagic\/separation|hexerei\/(diamond_assay|separation))\//.test(id)) {
    assert(removedIds.has(id) && !recipes.has(id),id)
}
assert.equal(Object.keys(products.nuggets).length,17)
assert.equal(Object.keys(products.tints).length,6)
for (const [metal,nugget] of Object.entries(products.nuggets)) {
    const melt=shipped[prefix+'tconstruct/melting/concentrate_'+metal]
    const count=metal==='tungsten'?1:melt.result.amount/10
    assert.deepEqual(recipes.get('kubejs:geology/recover/'+metal),{output:count+'x '+nugget,ingredients:[geo+metal+'_concentrate']})
}
for(const m of ['uranium','thorium']) assert.deepEqual(localTags.get(geo+'radioactive_forms/'+m+'/final_forms'),[product(m)])
for (const [family,variant,key] of [['copper_bloom','andesite_wet','nickel'],['brassroot','andesite_wet','silver'],['highland_skarn','andesite_wet','molybdenum'],['brassroot','andesite_dry','nickel'],['embercrown','andesite_wet','calcite'],['black_shale','andesite_wet','sand'],['brassroot','zinc_dry','lead'],['tin_quartz','zinc_dry','aluminum'],['copper_bloom','zinc_dry','aluminum']]) assert.deepEqual(sift(family,variant)[1],item(product(key)))
assert.deepEqual(sift('embercrown','string_wet')[3],{item:product('cobalt'),chance:0.05})
assert.deepEqual(sift('copper_bloom','brass_wet')[3],{item:product('gold'),chance:0.05})
assert.deepEqual(sift('tin_quartz','brass_wet')[3],{item:geo+'diamond_chip',chance:0.05})
const [embercrownNative, embercrownHosted] = localTags.get('kubejs:geology_payment/embercrown')
assert.deepEqual(embercrownNative, [geo+'embercrown', geo+'deepslate_embercrown'])
assert(embercrownHosted.test('excavated_variants:sandstone_embercrown'))
assert(!embercrownHosted.test('excavated_variants:sandstone_ghostpitch'))
for (const [id,key] of [['prettypipes:tag_filter_modifier','H'],['twilightforest:carminite_reactor','%']]) assert(localTags.has(recipes.get(id).key[key][1].tag))
const slots = recipes.get(ritual).ingredients
const raw = fixtures[ritual].ingredients
assert.deepEqual(slots, [[raw[0],item(geo+'ore_chunk_tin_quartz')],raw[1],[raw[2],item(geo+'ore_chunk_copper_bloom')],raw[3]])
assert.deepEqual(recipes.get('kubejs:geology/foliot_crusher_nuggets'), {pentacle_id:'test:keep',ingredients:[slots[0],...Array(4).fill(item(product('gold'))),slots[2],slots[3]]})
assert.deepEqual(recipes.get('kubejs:geology/raw_silver_assay'), {output:'occultism:raw_silver', ingredients:['#forge:ingots/silver',...Array(7).fill(product('silver'))]})
assert.equal(sift('brassroot','brass_dry')[1].item,'occultism:silver_dust')
assert.equal(recipes.get(ritual).pentacle_id,'test:keep');assert.deepEqual(recipes.get('goety:empty_focus_craft2').key.x,item('bloodmagic:demonslate'))
// The mixers mirror only active Tinkers recipes, even if the existing
// alloy is ingotless. Never turn a missing or retired source into a recipe.
const alloys = {brass:['copper',1,'zinc'],rose_gold:['copper',1,'gold'],constantan:['copper',1,'nickel'],electrum:['gold',1,'silver'],invar:['bronze',2,'nickel'],bronze:['copper',3,'tin']}
global.ServerEvents = {recipes:fn => fn({custom:put, forEachRecipe({id},cb) {
    const metal = id.split('/molten_')[1]
    if (metal in alloys) cb({removed:false})
    else if (metal==='duralumin') cb({removed:true})
}})}
require('../kubejs/server_scripts/processing/ore_alloys.js')
const fluid = (name,amount) => ({fluid:'tconstruct:molten_'+name,amount})
for (const [metal,[first,n,second]] of Object.entries(alloys)) {
    const charge = [fluid(first,n*90),fluid(second,90)], result=fluid(metal,(n+1)*90)
    const mixer=recipes.get('kubejs:geology/mixing/'+metal), pneumatic=recipes.get('kubejs:geology/fluid_mixer/'+metal)
    assert.deepEqual(mixer,{type:'create:mixing',heatRequirement:'heated',ingredients:charge,results:[result]})
    assert.equal(pneumatic.type,'pneumaticcraft:fluid_mixer');assert.equal(pneumatic.pressure,2)
    assert.deepEqual([pneumatic.input1,pneumatic.input2],charge.map(f=>({type:'pneumaticcraft:fluid',...f})))
    assert.deepEqual(pneumatic.fluid_output,result)
}
assert(![...recipes.keys()].some(id=>id.endsWith('/duralumin')))
console.log('PASS 64 shared sifts, eight crushing chains, host returns, fuel isolation, recovery, ritual payments and molten alloy charges')
