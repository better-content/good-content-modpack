"""Three real Prestige transactions, never a command against a supplied process/world."""
import contextlib, gzip, sys, zipfile
from clients import client, instrument, expect, uid
from session import Run, Console, STATE, require, sha, RegionReader, nbt, check_snapshot

PREFIX='better_world_management '
NAMES=('LineageOne','LineageTwo')


def identity(state,n):
    rows=(state/'lineage-v5.tsv').read_text().splitlines()
    fields=dict(row.split('\t',1) for row in rows[1:])
    require(int(fields['generation'])==int(fields['total_prestiges'])==n,'duplicate or missing succession')
    return fields['lineage']


def stage(c,n):
    c.command(PREFIX+'status',f'Prestige generation={n} total={n} ')
    c.command('scoreboard objectives add lineageOld dummy',r'Created new objective \[lineageOld\]')
    c.send(f'scoreboard players set Previous lineageOld {n+1}')
    c.check(f'if score Previous lineageOld matches {n+1}')
    if 'biome_selection' not in c.command(PREFIX+'perks',r'Upcoming prestige perks .*')[0]:
        c.command(PREFIX+'perks allocate biome_selection','Allocated biome_selection',20)
    c.command(PREFIX+'select minecraft:plains','Selected Prestige biomes minecraft:plains',20)
    c.command(PREFIX+'stage','Staged prestige reset',60)
    if n==0:
        c.command(PREFIX+'cancel','Cancelled staged prestige request',30)
        c.command(PREFIX+'commit','Prestige commit failed:',30)
        c.check('if score Previous lineageOld matches 1')
        c.command(PREFIX+'stage','Staged prestige reset',60)


def verify(run,c,n,lineage,tx,previous_seed):
    state=c.s/STATE
    require(identity(state,n)==lineage,'wrong successor family')
    require('biome_selection' in (state/'perks-v2.tsv').read_text(),'active perk missing')
    require(not (state/'control/reset-request-v5.tsv').exists(),'reset still pending')
    c.command(PREFIX+'status',f'Prestige generation={n} total={n} ')
    # An unknown objective makes `execute unless score` a command error, not
    # a negative match. Creation must succeed without removing any old state.
    c.command('scoreboard objectives add lineageOld dummy',r'Created new objective \[lineageOld\]')
    c.check('unless score Previous lineageOld matches 1..')
    c.command('scoreboard objectives remove lineageOld',r'Removed objective \[lineageOld\]')
    require(not any((c.s/'world/playerdata').glob('*.dat')),'successor inherited player files')
    seed=int(c.command('seed',r'Seed: \[(-?\d+)\]')[1]);require(seed!=previous_seed,'seed reused')
    archive,=(state/'archives').glob('*-'+tx+'.zip')
    require(len(list((state/'archives').glob('*.zip')))==n,'wrong archive count')
    with zipfile.ZipFile(archive) as z:
        require(z.testzip() is None,'archive CRC failure')
        def read(suffix):
            key,=[p for p in z.namelist() if p.endswith('/'+suffix)]
            return RegionReader(gzip.decompress(z.read(key))).root()
        require(read('level.dat')['Data']['WorldGenSettings']['seed']==previous_seed,'archived wrong world')
        scores=read('data/scoreboard.dat')['data']['PlayerScores']
        require(any(row['Name']=='Previous' and row['Objective']=='lineageOld' and row['Score']==n for row in scores),'lost score marker')
        if n==1:
            for name in NAMES:
                player=read(f'playerdata/{uid(name)}.dat')
                require(any(i['id']=='minecraft:emerald' and i['Count']==13 for i in player['Inventory']),'missing archived player')
    run.record('promotion',transaction=tx,generation=n,seed=seed,previous=previous_seed,archive=sha(archive))
    return seed


def verify_interruption(run,c,staged,start,clients):
    # Shutdown can finish saving everyone without broadcasting every departure.
    # Require a fresh reply from each client after its connection closes and inspect both
    # player files and their surrounding chunks before the supervisor resumes.
    with c.log.open('rb') as f:
        f.seek(start);shutdown=f.read().decode(errors='replace')
    require('All dimensions are saved' in shutdown,'incomplete source shutdown')
    for name,peer in clients.items():
        expect(peer,'disconnected',str(uid(name)))
        player=nbt(staged/'playerdata'/f'{uid(name)}.dat')
        require(player['Dimension']=='minecraft:overworld' and player['ForgeCaps'],'missing player state')
        require(sum(i['Count'] for i in player['Inventory'] if i['id']=='minecraft:emerald')==13,'staged inventory drift')
        x,_,z=player['Pos']
        tick=check_snapshot(staged,[(int(x//16)+i,int(z//16)+j) for i in range(-2,3) for j in range(-2,3)])
        run.record('confirmed-logout',player=name,level_tick=tick,server_broadcast=name+' left the game' in shutdown)


def main(run):
    s=run.server('original');instrument(run,s)
    state=s/STATE
    c=Console(s,run.root/'before-interruption.log',interrupt=True)
    try:
        c.wait(r'Done \([\d.]+s\)!',1500)
        lineage=identity(state,0)
        seed=int(c.command('seed',r'Seed: \[(-?\d+)\]')[1])
        for n in range(3):
            with contextlib.ExitStack() as stack:
                if n==0:
                    clients={}
                    for name in NAMES:
                        peer=stack.enter_context(client(run,c,name,name))
                        clients[name]=peer
                        c.send('clear '+name);c.send('give '+name+' minecraft:emerald 13')
                        expect(peer,'emeralds','13')
                stage(c,n)
                if n==0:
                    for name,peer in clients.items():expect(peer,'watch-disconnect',str(uid(name)))
                    c.check(' '.join(f'if entity @a[name={name}]' for name in NAMES))
                start=c.log.stat().st_size
                tx=c.command(PREFIX+'commit',r'Prestige commit accepted: ([^;]+);',60)[1]
                if n==0:
                    c.wait('test interruption at phase=world-staged',600,start)
                    require(c.proc.wait(60)==86 and not (s/'world').exists(),'interruption did not isolate original')
                    staged=state/'transactions'/tx/'archive-input/world'
                    require(identity(state,0)==lineage and nbt(staged/'level.dat')['Data']['WorldGenSettings']['seed']==seed,'staging corrupt')
                    verify_interruption(run,c,staged,start,clients)
                    run.record('interruption',phase='world-staged',transaction=tx)
            if n==0:
                c=Console(s,run.root/'resumed.log');start=0
            c.wait('transaction='+tx+' committed; successor world is active',3600,start)
            seed=verify(run,c,n+1,lineage,tx,seed)
            if n==0:
                with client(run,c,NAMES[0],'successor-player') as peer:
                    expect(peer,'emeralds','0')
    finally:
        if c.proc.poll() is None:
            c.send('stop');c.proc.wait(360)
    require(c.proc.returncode==0 and 'All dimensions are saved' in c.log.read_text(errors='replace'),'unclean exit')
    with run.boot(s,'final-restart') as final:
        final.command(PREFIX+'status','Prestige generation=3 total=3 ')
        require(identity(state,3)==lineage,'lineage drift on restart')
    run.record('three-successions-reopened')


if __name__=='__main__':main(Run('succession',sys.argv[1]))
