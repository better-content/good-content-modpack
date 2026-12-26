// Static callback regression against a packaged server's mod resources and checkout overrides.
// Run: node scripts/test_industrial_fabrication.js dist/build-186/server/good-content.zip [fresh-runtime-dump/recipes.json]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const {execFileSync} = require('node:child_process')
const archive = path.resolve(process.argv[2])
const root = path.resolve(__dirname, '..')
const base = JSON.parse(execFileSync('python3', ['-c', `
import io,json,pathlib,re,sys,zipfile
pack=zipfile.ZipFile(sys.argv[1]); recipes={}
for f in pack.namelist():
 if not re.match(r'good-content-server/mods/(appliedenergistics2-|oc2r-1|nuclearcraft-|creatingspace-|create-1|trackwork-|clockwork-|createdieselgenerators-|pneumaticcraft-repressurized-|powergrid-|rail-beetle-|[Pp]retty[Pp]ipes).*jar$',f):continue
 jar=zipfile.ZipFile(io.BytesIO(pack.read(f)))
 for n in jar.namelist():
  if re.match('data/[^/]+/recipes/.*[.]json$',n):recipes[n]=json.loads(jar.read(n))
for n in pathlib.Path('kubejs/data').glob('*/recipes/**/*.json'):
 if n.parts[2] in ('kubejs','rail_beetle','ae2','create','oc2r','vs_clockwork','trackwork','createdieselgenerators','powergrid','prettypipes'):recipes[str(n)[7:]]=json.loads(n.read_bytes())
print(json.dumps({k[5:-5].replace('/recipes/',':'):v for k,v in recipes.items()}))
`, archive], {cwd: root, maxBuffer: 32 * 1024 * 1024}))
const bill = d => d.ingredients || [...d.pattern.join('')].filter(k => k !== ' ').map(k => d.key[k])
const stock = d => bill(d).map(i => JSON.stringify(i.type==='forge:nbt' ? {item:i.item} : i)).sort()
const item = id => id.startsWith('#') ? {tag:id.slice(1)} : {item:id}
function result(value) {
    const [count, id] = value.split('x ')
    return id ? {item:id, count:Number(count)} : {item:value}
}
function run(fitted, wrapped) {
    const loaded = name => name === 'machine_parts' ? fitted : name !== 'lineage'
    const condition = c => c.type === 'forge:not' ? !condition(c.value) : c.type === 'forge:mod_loaded' ? loaded(c.modid) : c.type !== 'forge:tag_empty'
    const resolve = raw => raw.type === 'forge:conditional' ? raw.recipes.find(b=>b.conditions.every(condition))?.recipe : raw
    const original = new Map(), added = []
    function recipe(id, data) { return {getId:()=>id, serialize(){}, json:JSON.stringify(data)} }
    for (const [id, raw] of Object.entries(base)) {
        const data = wrapped ? raw : resolve(raw)
        if (data) original.set(id,recipe(id,data))
    }
    const event = {
        addedRecipes:added, replaceOutput(){}, replaceInput(){},
        remove(q){for(const [id,r] of original) if (id === q.id || (q.output && JSON.parse(r.json).result?.item === q.output)) r.removed=true},
        forEachRecipe(q,f){for (const r of original.values()) if (!r.removed && (!q.id || r.getId()===q.id)) f(r)},
        custom(data){return {id(id){added.push(recipe(id,data))}}},
        shaped(out,pattern,key){return this.custom({type:'minecraft:crafting_shaped',result:result(out),pattern,key:Object.fromEntries(Object.entries(key).map(([k,v])=>[k,item(v)]))})},
        shapeless(out,ingredients){return this.custom({type:'minecraft:crafting_shapeless',result:result(out),ingredients:ingredients.map(item)})}
    }
    const ctx=vm.createContext({global:{},JsonIO:{read:name=>JSON.parse(fs.readFileSync(path.join(root,name),'utf8'))},Platform:{isLoaded:loaded},ServerEvents:{tags(){},recipes:f=>f(event)},Item:{exists:()=>true}})
    function execute(name) {vm.runInContext(fs.readFileSync(path.join(root,'kubejs/server_scripts',name+'.js'),'utf8'),ctx,{filename:name})}
    execute('utility/10_recipe_surface_helpers')
    for (const file of ['20_meteor_logistics','30_precision_factory','40_thermal_pressure','50_electrical_control','60_aerospace','70_transition_components','80_tech_palette']) execute('progression/'+file)
    execute('transport/10_optional_engineering_roots')
    function active(){return new Map([...original.values(),...added].filter(r=>!r.removed).map(r=>[r.getId(),resolve(JSON.parse(r.json))]).filter(([,d])=>d))}
    // Simulate stock_identity and earlier material passes replacing the originals.
    // A remove(filter) call alone cannot remove those queued replacements on Forge.
    if (wrapped) for (const [id,r] of original) {
        if (/^ae2:(network\/blocks\/(crystal_processing_charger|io_condenser|inscribers)|inscriber\/.*_press)$/.test(id)) {
            r.removed = true
            added.push(recipe(id,JSON.parse(r.json)))
        }
    }
    const before=active()
    execute('progression/industrial_fabrication')
    execute('progression/external_processing')
    const after=active(), list=[...after], industry=name=>after.get('kubejs:industry/'+name)
    const mechanical = /^(create:mechanical_crafting|machine_parts:(mechanical_part_variant|powergrid_mechanical_variant))$/
    for (const [id,d] of list) {
        if (!mechanical.test(d.type) || JSON.stringify(d)===JSON.stringify(before.get(id))) continue
        assert.ok(d.pattern.every(row=>row.length===d.pattern[0].length), id)
        assert.ok(bill(d).every(Boolean),id)
        if (!before.has(id)) continue
        const old=before.get(id)
        assert.deepEqual(d.result,old.result,id)
        if (!['oc2r:transistor','oc2r:circuit_board'].includes(id) && !/\/(flight_recorder|flow_meter)$/.test(id)) assert.deepEqual(stock(d),stock(old),id)
        if (old.parts) {
            assert.equal(d.function,old.function,id)
            const roles=x=>x.parts.map(p=>[p.role,x.key[x.pattern.join('')[p.slot]]])
            assert.deepEqual(roles(d),roles(old),id)
            if (d.type==='machine_parts:mechanical_part_variant') assert.ok(d.pattern.length===4 && d.parts.some(p=>p.slot>=9),id)
        }
    }
    const nuclear=list.filter(([id])=>id.startsWith('fission_reactors:fabrication/'))
    assert.equal(nuclear.length,193)
    assert.equal(nuclear.filter(([,d])=>d.type==='create:deploying').length,52)
    assert.equal(nuclear.filter(([,d])=>mechanical.test(d.type)).length,141)
    assert.equal(list.filter(([id])=>id.startsWith('kubejs:industry/pressure/fission_reactors/')).length,52)
    assert.equal(list.filter(([id,d])=>id.startsWith('creatingspace:crafting/') && mechanical.test(d.type) && before.get(id).type==='minecraft:crafting_shaped').length,36)
    assert.equal(list.filter(([id,d])=>id.startsWith('kubejs:industry/rail_beetle/') && !JSON.stringify(d).includes('pneumaticcraft:')).length,6)
    for(const output of ['ae2/controller','ae2/logic_processor','ae2/engineering_processor','powergrid/generator_housing','kubejs/electrical_machine_block','kubejs/ae_logic_package','kubejs/electrical_control_module','kubejs/electrical_instrumentation_module','creatingspace/rocket_controls','creatingspace/cryogenic_tank','morered/soldering_table']) {
        const d=industry('mechanical/'+output)
        assert.equal(d?.type,'create:mechanical_crafting',output)
        assert.doesNotMatch(JSON.stringify(d),/pneumaticcraft:|airtight_machine_block/)
    }
    assert.equal(bill(industry('mechanical/creatingspace/cryogenic_tank')).length,11)
    const housing = bill(industry('mechanical/powergrid/generator_housing'))
    assert.equal(housing.filter(i=>i.item==='powergrid:conductive_casing').length,2)
    assert.equal(housing.filter(i=>i.item==='tconstruct:large_plate').length,fitted?1:0)
    assert.equal(housing.length,fitted?12:11)
    assert.equal(bill(industry('mechanical/ae2/controller')).filter(i=>i.item==='ae2:energy_acceptor').length,1)
    assert.equal(bill(after.get('kubejs:meteor_logistics/blank_module')).filter(i=>i.item==='ae2:certus_quartz_crystal').length,5)
    assert.equal(after.get('kubejs:meteor_logistics/pipe_batch').results[0].count,8)
    assert.doesNotMatch(JSON.stringify(after.get('prettypipes:item_terminal')),/high_|diamond/)
    assert.equal(after.get('kubejs:thermal_pressure/pressure_seal').results[0].count,2)
    const factory = bill(after.get('kubejs:meteor_logistics/ae2_energy_acceptor')).find(i=>i.item==='oc2r:computer')
    assert.equal(factory.type,'forge:nbt')
    assert.deepEqual(factory.nbt,before.get('oc2r:computer').result.nbt)
    assert.equal(bill(after.get('ae2:network/blocks/energy_dense_energy_cell')).filter(i=>i.item==='ae2:energy_cell' && i.type==='forge:nbt').length,8)
    assert.equal(after.get('ae2:network/crafting/molecular_assembler').type,'create:mechanical_crafting')
    assert.equal(list.filter(([id])=>id.startsWith('ae2:network/cells/') && id.endsWith('_storage')).length,14)
    assert.equal([...before.keys()].filter(id=>id.startsWith('ae2:network/cells/') && !after.has(id)).length,14)
    assert.equal(list.filter(([id,d])=>id.startsWith('kubejs:industry/') && d.keepHeldItem).length,8)
    for (const id of ['crystal_processing_charger','inscribers','io_condenser']) {
        const key = 'ae2:network/blocks/'+id
        assert.ok(before.has(key) && !after.has(key), key)
    }
    assert.equal(list.filter(([id])=>/^ae2:(charger|inscriber)\//.test(id)).length,0)
    assert.equal(industry('singularity').ingredients.length,9)
    assert.equal(industry('singularity').ingredients.filter(i=>i.item==='ae2:matter_ball').length,8)
    assert.equal(industry('singularity').ingredients[8].item,'ae2:cell_component_64k')
    assert.equal(industry('matter_ball').fluid.amount,32000)
    assert.equal(industry('matter_ball').cast.item,'ae2:cell_component_1k')
    if(fitted) assert.deepEqual(after.get('createdieselgenerators:crafting/diesel_engine').parts.map(p=>p.role).sort(),['chamber','piston_left','piston_right','rod'])
    assert.equal(industry('matter_ball').cast_consumed,false)
    assert.equal(industry('laser/wafers').input.count,5)
    const tracks = [...before].filter(([,d])=>d.result?.item==='create:track' || d.results?.some?.(s=>s.item==='create:track'))
    assert.ok(tracks.length)
    for (const [id,d] of tracks) assert.deepEqual(after.get(id),d,id)
    for (const id of ['powergrid:crafting/copper_coil','powergrid:crafting/generator_clutch','createdieselgenerators:crafting/engine_piston','createdieselgenerators:crafting/large_diesel_engine','kubejs:transport/precision_factory/rail_beetle/steam_drive','vs_clockwork:crafting/pneumatics/gas_engine']) {
        assert.match(after.get(id).type,mechanical,id)
        assert.equal(!!after.get(id).parts,fitted,id)
    }
    console.log('PASS static industrial callbacks, Manufacturing:',fitted,'conditional wrappers:',wrapped)
    if (process.argv[3] && fitted && !wrapped) {
        const dump = JSON.parse(fs.readFileSync(process.argv[3],'utf8'))
        const live = new Map(dump.recipes.map(row=>[row.id,row]))
        function sameSnapshot(name) {
            const file = JSON.parse(fs.readFileSync(path.join(path.dirname(process.argv[3]),name+'.json'),'utf8'))
            assert.equal(file.snapshot_id,dump.snapshot_id,name)
            return file
        }
        const tags = sameSnapshot('tags').item_tags
        const tables = sameSnapshot('loot').tables
        const trades = JSON.stringify(sameSnapshot('trades'))
        for (const block of ['charger','inscriber','condenser']) {
            const item = 'ae2:'+block, drop='ae2:blocks/'+block
            const literal = JSON.stringify(item)
            assert.deepEqual(dump.recipes.filter(r=>r.outputs.some(o=>o.id===item)).map(r=>r.id),[],item)
            assert.deepEqual(Object.keys(tables).filter(k=>JSON.stringify(tables[k]).includes(literal)),[drop],item)
            assert.ok(!trades.includes(literal),'sampled trade for '+item)
        }
        assert.ok(JSON.stringify(tables['ae2:blocks/inscriber']).includes('machine_parts:settings'))
        assert.equal(dump.recipes.filter(r=>['ae2:charger','ae2:inscriber'].includes(r.type)).length,0)
        assert.equal(dump.recipes.filter(r=>r.id.startsWith('ae2:tools/paintballs_') && r.inputs.some(i=>i.id==='ae2:matter_ball')).length,16)
        assert.ok(live.has('ae2:matter_cannon/matter_ball'))
        for (const suffix of ['','_from_pearl']) {
            const linked = live.get('ae2:transform/entangled_singularity'+suffix)
            assert.equal(linked.outputs[0].id,'ae2:quantum_entangled_singularity')
            assert.equal(linked.outputs[0].count,2)
        }
        for (const [feed,dust] of Object.entries({certus_quartz:'certus_quartz',ender_pearl:'ender',fluix_crystal:'fluix',sky_stone_block:'sky'})) {
            const route=live.get('create:milling/compat/ae2/'+feed)
            assert.equal(route.outputs[0].id,'ae2:'+dust+'_dust')
            assert.equal(route.outputs[0].count,1)
        }
        for (const row of live.values()) {
            if (!/^(creatingspace:crafting\/|fission_reactors:fabrication\/|oc2r:|ae2:network\/|kubejs:industry\/mechanical\/)/.test(row.id)) continue
            for (const input of row.inputs) assert.doesNotMatch(input.id || '',/^(pneumaticcraft:|kubejs:airtight_machine_block$)/,row.id)
        }
        for (const id of ['kubejs:industry/mechanical/ae2/controller','kubejs:tech/ae2/controller_meteor_core','ae2:network/blocks/energy_energy_cell']) {
            assert.equal(live.get(id).inputs.filter(i=>i.id==='ae2:energy_acceptor').reduce((n,i)=>n+i.count,0),1,id)
        }
        const acceptor = live.get('kubejs:meteor_logistics/ae2_energy_acceptor')
        assert.ok(acceptor.inputs.some(i=>i.id==='kubejs:impossible_support_matrix' && i.count===1))
        const computer = live.get('oc2r:computer').outputs.find(o=>o.id==='oc2r:computer')
        assert.ok(computer.nbt)
        assert.equal(acceptor.inputs.find(i=>i.id==='oc2r:computer').nbt,computer.nbt)
        const differences = []
        let checked = 0
        for (const id of new Set([...before.keys(), ...after.keys()])) {
            const expected = after.get(id)
            if (JSON.stringify(expected)===JSON.stringify(before.get(id))) continue
            const found = live.get(id)
            checked++
            if (id==='createdieselgenerators:crafting/engine_piston_from_rods' && !tags['forge:rods/iron']?.length) {
                assert.equal(found,undefined,'empty rod tag must disable the alternative')
                continue
            }
            if (found?.serializer !== expected?.type) {
                differences.push([id,expected?.type,found?.serializer,found?.incomplete])
                continue
            }
            if (!found) continue
            // PNCR exposes inputs through getInput()/getInputs(), not vanilla getIngredients().
            // Check those actual stacks rather than accepting the generic incomplete flag as proof.
            if (expected.type.startsWith('pneumaticcraft:')) {
                const stacks = entries => entries.map(i=>[i.item||i.tag||i.id,i.count||1]).sort()
                assert.deepEqual(stacks(found.inputs),stacks(expected.inputs || [expected.input]),id)
                assert.deepEqual(stacks(found.outputs),stacks(expected.results || [expected.result]),id)
            } else assert.equal(found.incomplete,false,id)
            for (const i of found.inputs) if(i.kind==='tag') assert.ok(tags[i.id]?.length,`${id}: empty ${i.id}`)
            if (id.startsWith('kubejs:industry/')) assert.deepEqual(found.issues,[],id)
        }
        assert.deepEqual(differences,[],'loaded mismatches (ID, expected, actual, incomplete): '+JSON.stringify(differences))
        console.log('PASS loaded recipe serializers/removals:',checked,'snapshot:',dump.snapshot_id,'whole dump complete:',dump.complete)
    }
}
for (const fitted of [true,false]) for (const wrapped of [true,false]) run(fitted,wrapped)
