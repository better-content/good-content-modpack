"""Build-matched C2ME OFF/ON fluid masks. No writes to release inputs or earlier fixtures."""
import hashlib, json, re, sys, time, tomllib
from session import Run, chunk, nbt, require, SEED, PACK, check_snapshot

SITES=((-80,-160),(10000,0),(320,448))


def mask(section):
    storage=section['block_states']
    palette=[{'minecraft:water':1,'minecraft:lava':2}.get(p['Name'],0) for p in storage['palette']]
    if len(palette)==1:return bytes(palette)*4096
    bits=max(4,(len(palette)-1).bit_length());per=64//bits
    return bytes(palette[(storage['data'][i//per]>>(bits*(i%per)))&((1<<bits)-1)] for i in range(4096))


def masks(world):
    require(nbt(world/'level.dat')['Data']['WorldGenSettings']['seed']==SEED,'wrong seed')
    result={}
    for x,z in SITES:
        for cx in range(x//16,x//16+3):
            for cz in range(z//16,z//16+3):
                for sec in chunk(world,cx,cz)['sections']:
                    if -8<=sec['Y']<2:result[cx,cz,sec['Y']]=mask(sec)
    require(len(result)==270,'incomplete underground sample')
    return result


def sample(run,on,*,configured=False):
    label='configured' if configured else ('on' if on else 'off')
    s=run.server(label);cfg=s/'config/c2me.toml'
    text=cfg.read_text()
    current=tomllib.loads(text)['vanillaWorldGenOptimizations']['optimizeAquifer']
    require(type(current) is bool,'expected explicit aquifer setting')
    if configured:
        require(current is on,'unexpected candidate aquifer setting')
    else:
        # Keep the strict experiment runnable even if a candidate ships OFF.
        source='optimizeAquifer = '+str(current).lower()
        require(text.count(source)==1,'ambiguous aquifer setting')
        if current!=on:cfg.write_text(text.replace(source,'optimizeAquifer = '+str(on).lower()))
    with run.boot(s,label) as c:
        config=tomllib.loads(cfg.read_text())
        require(config['vanillaWorldGenOptimizations']['optimizeAquifer'] is on,'switch ignored')
        for key,value in [('async',True),('replaceImpl',True),('gcFreeChunkSerializer',False)]:
            require(config['ioSystem'][key] is value,key)
        for x,z in SITES:c.load(x,z,3)
        if configured:
            # A newly generated cave may have flowing water and lava in flight.
            # Take the restart baseline after a fixed minute of simulation, not
            # while those first updates are running. Never retry for equality.
            def ticks():return int(c.command('time query gametime',r'The time is (\d+)')[1])
            start=ticks();deadline=time.monotonic()+180
            while (elapsed:=ticks()-start)<1200:
                require(time.monotonic()<deadline,'fluid settling stalled')
                time.sleep(min(10,(1200-elapsed)/20))
            run.record('settled-baseline',ticks=elapsed)
        c.command('save-all flush','Saved the game',240)
    debug=(s/'logs/debug.log').read_text(errors='replace')
    require('Mixing aquiferfix.AquiferMixin' in debug,'missing Better Caves mixin')
    for mixin in ('MixinAquiferSamplerImpl','MixinNoiseChunkGenerator'):
        require(('Mixing aquifer.'+mixin+' from c2me_opts_worldgen_vanilla' in debug)==on,mixin)
    issues=[]
    for row in c.log.read_text(errors='replace').splitlines():
        # A launcher warning can quote the absolute fixture directory, including the phase name.
        message=row.replace(str(run.root),'<run>')
        if re.search(r'(ERROR|FATAL|WARN).*aquifer|Mixin apply failed|Exception generating new chunk|Encountered an unexpected exception',message,re.I):issues.append(row)
    require(not issues,str(issues[:8]))
    data=masks(s/'world');raw=b''.join(data[key] for key in sorted(data))
    (run.root/(label+'.mask')).write_bytes(raw)
    run.record('fluid-mask',enabled=on,sections=len(data),sha256=hashlib.sha256(raw).hexdigest(),water=raw.count(1),lava=raw.count(2))
    require(raw.count(1)>0 and raw.count(2)>0,'uninformative sample')
    return data


def continuity(run):
    """Restart with the configured setting. Never a substitute for OFF/ON equivalence."""
    settings=[tomllib.loads((PACK/path).read_text())['vanillaWorldGenOptimizations']['optimizeAquifer']
              for path in ('config/c2me.toml','server-config/config-overrides/c2me.toml')]
    require(type(settings[0]) is bool and settings[0] is settings[1],'aquifer configs disagree')
    original=sample(run,settings[0],configured=True)
    s=run.root/'configured/better-content-server'
    positions=sorted({(x,z) for x,z,y in original})
    check_snapshot(s/'world',positions)
    pending=[tick for x,z in positions for tick in chunk(s/'world',x,z)['fluid_ticks'] if -128<=tick['y']<=31]
    run.record('scheduled-fluids',count=len(pending))
    with run.boot(s,'reopen') as c:
        config=tomllib.loads((s/'config/c2me.toml').read_text())
        require(config['vanillaWorldGenOptimizations']['optimizeAquifer'] is settings[0],'aquifer switch drift')
        for x,z in SITES:c.load(x,z,3)
        c.command('save-all flush','Saved the game',240)
    check_snapshot(s/'world',positions)
    after=masks(s/'world')
    require(after.keys()==original.keys(),'different coverage after restart')
    changed=sum(a!=b for k in original for a,b in zip(original[k],after[k]))
    (run.root/'reopened.mask').write_bytes(b''.join(after[key] for key in sorted(after)))
    run.record('fluid-reopen',cells=len(original)*4096,changed=changed)
    require(not changed,'fluid masks changed after reopening')


def main(run):
    off=sample(run,False);on=sample(run,True)
    require(off.keys()==on.keys(),'different coverage')
    differences={str(k):sum(a!=b for a,b in zip(off[k],on[k])) for k in off if off[k]!=on[k]}
    (run.root/'differences.json').write_text(json.dumps(differences,indent=2))
    run.record('compared',cells=len(off)*4096,changed=sum(differences.values()))
    require(not differences,'divergent fluid masks: repeat matched control before attributing')


if __name__=='__main__':main(Run('aquifer',sys.argv[1]))
