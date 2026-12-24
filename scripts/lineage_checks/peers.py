"""Two real clients. Interact through client game modes; no headless protocol substitutes."""
import sys, time, zipfile
from clients import client, instrument, ask, expect, uid
from session import Run, require, check_snapshot, nbt, STATE, sha
from persistence import backup, restore_world
import shutil

A,B='LineageOne','LineageTwo'
SITES=[(10000,0),(-10000,2000)]


def place_tree(c,kind,x,y,z):
    with zipfile.ZipFile(next((c.s/'mods').glob('midgard-fork-overworld-biomes-*.jar'))) as jar:
        pool=jar.read(f'trees/dtmidgard/jo_codes/{kind}.txt').decode().splitlines()
    code=max((row[2:] for row in pool if row.startswith('8:')),key=len)
    c.command(f'dt settree {x} {y} {z} dtmidgard:{kind} "{code}" 0 15','Successfully set tree',30)


def interact(run,c,a,b):
    c.load(320,448,3)
    c.send('gamerule keepInventory true')
    # RBP correctly collapses an unanchored floating dirt slab when players arrive.
    c.send('fill 321 238 449 354 238 478 minecraft:bedrock')
    c.send('fill 321 239 449 354 239 478 minecraft:dirt')
    c.send('setblock 326 240 450 minecraft:barrel{Items:[{Slot:0b,id:"minecraft:emerald",Count:17b}]}')
    c.send('setblock 328 240 450 create:creative_motor[facing=east]')
    c.send('setblock 329 240 450 create:shaft[axis=x]')
    c.send('setblock 324 240 450 minecraft:gold_block')
    for name,x in [(A,325),(B,327)]:
        c.send('gamemode creative '+name)
        c.send('clear '+name)
        c.send(f'tp {name} {x}.5 240 452.5')
    for peer in (a,b):
        expect(peer,'block 326 240 450','minecraft:barrel',120)
        expect(peer,'block 329 240 450','create:shaft')
        c.check('if block 326 240 450 minecraft:barrel{Items:[{Slot:0b,id:"minecraft:emerald",Count:17b}]}')
        ask(peer,'open 326 240 450')
        expect(peer,'count','17')
    require(ask(a,'take')=='clicked','no live container')
    for peer in (a,b):
        expect(peer,'count','0');ask(peer,'close')
    expect(a,'emeralds','17');expect(b,'emeralds','0')
    c.check(f'if entity @a[name={A},nbt={{Inventory:[{{id:"minecraft:emerald",Count:17b}}]}}] unless data block 326 240 450 Items[0]')
    for actor,xyz in [(a,'324 240 450'),(b,'329 240 450')]:
        expect(actor,'break '+xyz,'true');c.check('if block '+xyz+' minecraft:air')
        for observer in (a,b):expect(observer,'block '+xyz,'minecraft:air')
    run.record('shared-container-and-block-updates',emeralds=[17,0])
    place_tree(c,'white_pine',344,239,467)
    c.send(f'tp {A} 344.5 240 470.5');c.send(f'tp {B} 346.5 240 470.5')
    for peer in (a,b):expect(peer,'block 344 240 467','dtmidgard:pine_branch')
    wood=ask(c.s,'wood 344 240 467 pine')
    expect(a,'break 344 240 467','true')
    for peer in (a,b,c.s):expect(peer,'block 344 240 467','minecraft:air')
    expect(c.s,'wood 344 240 467 pine','0 0 0',120)
    run.record('felling',before=wood)
    c.send('gamerule doImmediateRespawn false')
    c.send('spawnpoint '+B+' 323 240 453')
    c.send('scoreboard objectives add died deathCount')
    c.send('kill '+B)
    c.check('if score '+B+' died matches 1',90)
    expect(b,'respawn','requested',90)
    # A fresh character's food modifier reduces max health from 20 to 8.
    c.check(f'if entity @a[name={B},x=323,y=240,z=453,distance=..3,nbt={{Health:8.0f}}]',90)
    expect(b,'respawn','alive')
    c.send('execute in minecraft:the_nether run tp '+B+' 0 160 0')
    expect(b,'dimension','minecraft:the_nether',180);expect(a,'dimension','minecraft:overworld')
    c.send('execute in minecraft:overworld run tp '+B+' 323 240 453')
    expect(b,'dimension','minecraft:overworld',180)
    run.record('respawn-and-dimensions')


def generate(run,c,a,b):
    # Send both commands in one write; don't pre-generate the sites or use sequential loads.
    for x,z in SITES:
        require(not (c.s/f'world/region/r.{x//512}.{z//512}.mca').exists(),'not fresh')
    t=time.monotonic()
    c.send('\n'.join(f'tp {n} {x} 234 {z}' for n,(x,z) in zip((A,B),SITES)))
    for n,p,(x,z) in zip((A,B),(a,b),SITES):
        c.check(f'if entity @a[name={n},x={x},y=234,z={z},distance=..300] if loaded {x} 0 {z}',300)
        c.send(f'setblock {x+2} 234 {z} minecraft:bedrock')
        c.send(f'setblock {x+2} 235 {z} minecraft:emerald_block')
        expect(p,f'block {x+2} 235 {z}','minecraft:emerald_block',180)
    ready=time.monotonic()
    for _ in range(4):
        first=time.monotonic();start=int(c.command('time query gametime',r'The time is (\d+)')[1]);time.sleep(30)
        last=time.monotonic();stop=int(c.command('time query gametime',r'The time is (\d+)')[1])
        tps=(stop-start)/(last-first)
        run.record('split-regions',arrival=ready-t,recovery_window=last-ready,tps=tps)
        if 19<=tps<=20.5:break
    else:raise RuntimeError('TPS did not recover')
    for p in (a,b):expect(p,'dimension','minecraft:overworld')


def check_player(s,name,count):
    data=nbt(s/'world/playerdata'/f'{uid(name)}.dat')
    require(sum(i['Count'] for i in data['Inventory'] if i['id']=='minecraft:emerald')==count,'inventory drift '+name)
    require(data['Dimension']=='minecraft:overworld' and 'ForgeCaps' in data,'missing dimension/capabilities')
    x,_,z=data['Pos']
    check_snapshot(s/'world',[(int(x//16)+i,int(z//16)+j) for i in range(-2,3) for j in range(-2,3)])
    return sorted(data['ForgeCaps'])


def main(run,split=False):
    s=run.server('original');instrument(run,s)
    with run.boot(s,'server') as c:
        with client(run,c,A,'first') as a,client(run,c,B,'second') as b:
            if split:generate(run,c,a,b)
            else:interact(run,c,a,b)
            c.check('if entity @a[name='+A+'] if entity @a[name='+B+']')
        if not split:
            with client(run,c,A,'reconnect') as again:
                expect(again,'emeralds','17')
                expect(again,'block 329 240 450','minecraft:air')
                c.command('save-all flush','Saved the game',180)
                archive=backup(c)
    if split:
        for x,z in SITES:
            check_snapshot(s/'world',[(x//16+i,z//16+j) for i in range(-2,3) for j in range(-2,3)])
        with run.boot(s,'reopen') as c:
            for x,z in SITES:
                c.load(x,z);c.check(f'if block {x+2} 235 {z} minecraft:emerald_block')
        run.record('concurrent-regions-reopened',chunks=50)
    else:
        caps=[check_player(s,A,17),check_player(s,B,0)]
        target=run.server('recovered');instrument(run,target)
        included=restore_world(archive,target)
        shutil.copytree(s/STATE,target/STATE,ignore=shutil.ignore_patterns('supervisor.lock'))
        require(caps==[check_player(target,A,17),check_player(target,B,0)],'capability keys changed')
        with run.boot(target,'recovered') as c:
            with client(run,c,A,'restored-player') as again:
                expect(again,'emeralds','17');expect(again,'block 329 240 450','minecraft:air')
                c.check('if score '+B+' died matches 1')
        require(sha(s/STATE/'lineage-v5.tsv')==sha(target/STATE/'lineage-v5.tsv'),'identity changed')
        run.record('restored-player',capabilities=caps,ftb_includes_lineage=included)


if __name__=='__main__':
    split=sys.argv[2:] == ['split']
    main(Run('split' if split else 'peers',sys.argv[1]),split)
