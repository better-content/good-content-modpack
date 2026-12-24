"""Five genuine supervised restarts plus an independent FTB restore."""
import shutil, sys, time, zipfile
from pathlib import Path
from session import Run, STATE, SEED, require, nbt, chunk, sha, check_snapshot
from check_midgard_winter import states


def plant(c):
    c.send('fill 321 239 449 334 239 462 minecraft:dirt')
    c.send('setblock 322 240 450 minecraft:barrel{Items:[{Slot:7b,id:"minecraft:emerald",Count:17b}]}')
    c.send('setblock 323 240 450 minecraft:furnace{Items:[{Slot:2b,id:"minecraft:brick",Count:5b}]}')
    c.send('setblock 324 240 450 create:fluid_tank')
    c.send('setblock 325 240 450 create:shaft[axis=x]')
    c.send('setblock 326 239 450 minecraft:farmland[moisture=7]')
    c.send('setblock 327 239 450 minecraft:water')
    c.send('setblock 326 240 450 minecraft:wheat[age=7]')
    c.send('setblock 328 240 450 seasonal_blooms:cinder_poppy')
    c.send('setblock 331 240 450 create:creative_motor[facing=east]')
    c.send('setblock 332 240 450 create:shaft[axis=x]')
    c.send('scoreboard objectives add continuity dummy')
    c.send('scoreboard players set Anchor continuity 731')
    c.send('data modify storage lineage:probe stamp set value "lineage-check"')
    path='trees/dtmidgard/jo_codes/white_pine.txt'
    with zipfile.ZipFile(next((c.s/'mods').glob('midgard-fork-overworld-biomes-*.jar'))) as z:
        code=max(row[2:] for row in z.read(path).decode().splitlines() if row.startswith('8:'))
    c.send(f'dt settree 344 239 472 dtmidgard:white_pine "{code}" 0 15')


def verify(c):
    c.load(320,448,3)
    for test in ['block 322 240 450 minecraft:barrel{Items:[{Slot:7b,id:"minecraft:emerald",Count:17b}]}',
                 'block 323 240 450 minecraft:furnace{Items:[{Slot:2b,id:"minecraft:brick",Count:5b}]}',
                 'block 324 240 450 create:fluid_tank','block 325 240 450 create:shaft[axis=x]',
                 'block 326 240 450 minecraft:wheat[age=7]','block 328 240 450 seasonal_blooms:cinder_poppy',
                 'block 331 240 450 create:creative_motor','block 332 240 450 create:shaft[axis=x]',
                 'block 344 240 472 dtmidgard:pine_branch', 'score Anchor continuity matches 731',
                 'data storage lineage:probe {stamp:"lineage-check"}']:
        c.check('if '+test)
    c.command('dt gettree 344 240 472',r'Species: White Pine JoCode:',15)


def backup(c):
    prior=set(c.s.rglob('*.zip'))
    c.send('backup start')
    for i in range(180):
        time.sleep(2)
        for f in set(c.s.rglob('*.zip'))-prior:
            if not zipfile.is_zipfile(f):continue
            with zipfile.ZipFile(f) as z:
                if any(Path(p).name=='level.dat' for p in z.namelist()):
                    require(z.testzip() is None,'bad FTB zip')
                    return f
    raise RuntimeError('no new complete FTB ZIP')


def restore_world(archive,target):
    require(not (target/'world').exists(), 'refusing to overlay a world')
    with zipfile.ZipFile(archive) as z:
        level,=[p for p in z.namelist() if Path(p).name=='level.dat' and len(Path(p).parts)<=2]
        prefix=level[:-len('level.dat')]
        for info in z.infolist():
            if info.is_dir() or not info.filename.startswith(prefix):continue
            name=Path(info.filename[len(prefix):])
            require(not name.is_absolute() and '..' not in name.parts, 'unsafe backup path')
            if name.name=='session.lock' or STATE in name.parts:continue
            dest=target/'world'/name
            dest.parent.mkdir(parents=True,exist_ok=True)
            with z.open(info) as src,dest.open('xb') as dst:shutil.copyfileobj(src,dst)
        return any(STATE+'/lineage-v5.tsv' in n for n in z.namelist())


def saved_workshop(world):
    check_snapshot(world,[(20,28),(21,29)])
    cells=chunk(world,20,28)['block_entities']
    machines={cell['x']:cell for cell in cells if cell['y']==240 and cell['z']==450}
    motor,shaft=machines[331],machines[332]
    require(motor['Network']['Id']==shaft['Network']['Id'] and motor['Speed']==shaft['Speed']!=0,
            'motor and shaft are not transmitting power')
    require('TankContent' in machines[324],'missing tank data')
    roots=radius=0
    for section in chunk(world,21,29)['sections']:
        if section['Y']<15:continue
        for block,count in states(section):
            if block['Name']=='dtmidgard:pine_root':roots+=count
            if block['Name']=='dtmidgard:pine_branch':radius=max(radius,int(block['Properties']['radius']))
    require(radius>8 and roots>0,'missing thick white pine or surface roots')
    return dict(speed=shaft['Speed'],radius=radius,roots=roots)


def main(run):
    s=run.server('original'); world=s/'world'; identity=s/STATE/'lineage-v5.tsv'
    for cycle in range(6):
        with run.boot(s,f'cycle-{cycle}') as c:
            if cycle==0:
                c.load(320,448,3)
                c.send('fill 320 238 448 352 238 480 minecraft:bedrock')
                c.send('fill 340 239 468 348 239 476 minecraft:dirt')
                plant(c)
            verify(c)
            c.send('forceload remove 320 448 352 480')
            c.command('save-all flush','Saved the game',240)
            if cycle==5:
                verify(c)
                archive=backup(c)
        state=(sha(identity),nbt(world/'level.dat')['Data']['WorldGenSettings']['seed'])
        if cycle==0:
            # No players, visits or season commands: weather alone must not create side clocks.
            clocks=sorted(str(path.relative_to(world)) for path in world.rglob('data/seasons.dat'))
            run.record('first-save-calendars',paths=clocks)
            require(clocks==['data/seasons.dat'],f'unexpected first-save calendars: {clocks}')
        ticks=nbt(world/'data/seasons.dat')['data']['SeasonCycleTicks']
        workshop=saved_workshop(world)
        require(state[1]==SEED,'wrong seed')
        if cycle:
            require(state==initial and ticks>previous,'seed, lineage or season regressed')
            require(workshop==baseline,'machine or tree changed across restart')
        else:initial,baseline=state,workshop
        previous=ticks
        run.record('verified',restarts=cycle,season_ticks=ticks,seed=state[1],lineage=state[0],workshop=workshop)
    target=run.server('restore')
    included=restore_world(archive,target)
    run.record('ftb-backup',file=str(archive),sha256=sha(archive),lineage_in_zip=included)
    # Capture as a matched pair while stopped; never silently generate a replacement lineage.
    shutil.copytree(s/STATE,target/STATE,ignore=shutil.ignore_patterns('supervisor.lock'))
    require(saved_workshop(target/'world')==baseline,'backup already differs before restart')
    with run.boot(target,'restore') as c:verify(c)
    require(sha(target/STATE/'lineage-v5.tsv')==initial[0],'restored wrong lineage')
    require(nbt(target/'world/level.dat')['Data']['WorldGenSettings']['seed']==SEED,'wrong restored seed')
    require(saved_workshop(target/'world')==baseline,'machine or tree changed on restore')
    run.record('paired-restore-verified',ftb_standalone_includes_lineage=included,workshop=baseline)


if __name__=='__main__':main(Run('persistence',sys.argv[1]))
