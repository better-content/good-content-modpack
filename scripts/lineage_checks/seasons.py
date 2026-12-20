"""Three calendar rollovers, two dormant restarts and one genuinely unloaded stand."""
import sys, time
from contextlib import nullcontext
from session import Run, require, nbt
from clients import client, instrument, ask, expect
from peers import place_tree, A

PHASES=[f'{part}_{season}' for season in ('SPRING','SUMMER','AUTUMN','WINTER') for part in ('EARLY','MID','LATE')]
FLOWER='328 240 450'
# This plot borders two parked Rail Beetle consists on seed 424242. Create
# must not pin them (and this plot) after the last real ticket is gone.
REMOTE='10248 240 264'
REMOTE_AREA='10240 256 10255 271'


def set_season(c,peer,phase):
    c.send('season set '+phase.lower())
    expect(c.s,'season',phase)
    if peer:expect(peer,'season',phase)


def canopy(s,x,kind,leafy,*,y=240,z=472):
    end=time.monotonic()+120
    while True:
        wood,leaves,roots=map(int,ask(s,f'wood {x} {y} {z} {kind}').split())
        require(wood>10,'lost '+kind+' skeleton')
        if (leaves>0)==leafy:return [wood,leaves,roots]
        require(time.monotonic()<end,f'{kind} at {x} {y} {z}: leaf count {leaves}, expected leafy={leafy}')
        time.sleep(2)


def tree_work(s):
    status=ask(s,'treeWork 344 239 472').split()
    tick,changes,change_limit,checks,check_limit,roots,chunks=map(int,status[:7])
    require(0<=changes<=change_limit and 0<=checks<=check_limit,'seasonal work exceeded budget')
    return tick,changes,checks,roots,chunks,status[7:]


def settle_transition(run,s,year,phase):
    # The accelerated clock can enqueue >1,200 spawn trees at once. Let that
    # work run before crossing the next phase, without queuing any roots here.
    # Allow at most half a game day and reject two minutes without progress.
    first=None
    quiet=0
    deadline=time.monotonic()+720
    while True:
        tick,changes,checks,roots,chunks,_=tree_work(s)
        # Chunk arrivals and root completion are independent. New chunk scans
        # must not hide hundreds of completed roots in a lexicographic compare.
        if first is None:
            first=progress=tick
            least_chunks,least_roots=chunks,roots
        if chunks<least_chunks or roots<least_roots:
            progress=tick
            least_chunks,least_roots=min(chunks,least_chunks),min(roots,least_roots)
        require(0<=tick-first<=12000 and time.monotonic()<deadline,'transition did not settle')
        require(tick-progress<=2400,'seasonal queues stalled')
        counts={}
        if phase=='EARLY_WINTER':
            # Scans can wait indefinitely on demoted holders outside this
            # stand. Check both actual crowns before advancing to midwinter.
            for tree,pos in [('natural','312 60 104'),('placed','344 240 472')]:
                counts[tree]=tuple(map(int,ask(s,'wood '+pos+' maple').split()))
                require(counts[tree][0]>10,'lost winter wood')
        run.record('tree-work',year=year,phase=phase,elapsed_ticks=tick-first,roots=roots,chunks=chunks,
                   mutations=changes,inspections=checks,**counts)
        if counts:
            if all(tree[1]==0 for tree in counts.values()):return
        else:
            # An unpublished holder costs one availability check, not a
            # scan; Work.tick also polls up to 16 waiting neighbors. Require
            # repeated quiescence and actual foliage on the spawn side of
            # the stand (the full x=320..323 edge is revealed in summer).
            quiet=quiet+1 if not roots and not changes and checks<=chunks+16 else 0
            if quiet>=2:
                wood,leaves,ground=map(int,ask(s,'wood 308 60 104 maple').split())
                require(wood>10 and leaves>10,'no spring canopy at spawn')
                run.record('spawn-canopy',wood=wood,leaves=leaves,ground=ground)
                return
        time.sleep(5)


def spring_recovery(run,s,year):
    # A half-second phase jump skips an entire 168,000-tick growth window.
    # Give the bounded scheduler part of one game day in late spring, before
    # the independent summer checks. Observe only; never queue/grow the trees.
    deadline=time.monotonic()+420
    first=None
    while True:
        tick,changes,checks,roots,chunks,status=tree_work(s)
        if first is None:first=tick
        require(0<=tick-first<=6000 and time.monotonic()<deadline,'late-spring recovery stalled')
        natural=tuple(map(int,ask(s,'wood 312 60 104 maple').split()))
        placed=tuple(map(int,ask(s,'wood 344 240 472 maple').split()))
        require(min(natural[0],placed[0])>10,'lost spring wood')
        run.record('spring-work',year=year,elapsed_ticks=tick-first,roots=roots,chunks=chunks,
                   mutations=changes,inspections=checks,tracked=status[0],queued=status[1],
                   natural=natural,placed=placed)
        if status==['true','false'] and min(natural[1],placed[1])>10:return
        time.sleep(5)


def release(c,area,pos):
    expect(c.s,'watch '+pos,'watching')
    c.command('forceload remove '+area,'Unmarked')
    try:
        expect(c.s,'unloaded '+pos,'true',120)
        expect(c.s,'block '+pos,'unloaded')
    except RuntimeError:
        print('Unreleased chunk:',pos,ask(c.s,'tickets '+pos),flush=True)
        raise


def main(run):
    # The scouted maple forest is an independent natural control for the
    # isolated command-grown tree. Never plant anything in the control area.
    s=run.server('original',seed=424242);instrument(run,s)
    run.record('natural-control',seed=424242,center=[312,60,104])
    for year in range(3):
        with run.boot(s,f'year-{year}') as c:
            c.load(320,448,5)
            if year==0:
                c.send('fill 321 238 449 389 238 491 minecraft:bedrock')
                c.send('fill 321 239 449 389 239 491 minecraft:dirt')
                c.send('fillbiome 324 236 448 332 248 456 minecraft:plains')
                c.send('fillbiome 324 236 460 332 248 468 minecraft:snowy_plains')
                c.send('setblock '+FLOWER+' better_seasonal_flora:cinder_poppy')
            else:
                expect(s,'block '+FLOWER,'better_seasonal_flora:picked_cinder_poppy')
                canopy(s,344,'maple',False)
                c.load(272,64,5)
                canopy(s,312,'maple',False,y=60,z=104)
            with (client(run,c,A,'calendar-peer') if year==0 else nullcontext()) as peer:
                if peer:c.send(f'tp {A} 327 240 452')
                for phase in PHASES:
                    set_season(c,peer,phase)
                    if phase=='EARLY_SPRING' and year==0:
                        c.load(10240,256)
                        c.send('setblock 10248 238 264 minecraft:bedrock')
                        c.send('setblock 10248 239 264 minecraft:dirt')
                        c.send('setblock '+REMOTE+' better_seasonal_flora:cinder_poppy')
                    if phase=='EARLY_WINTER' or (phase=='LATE_SPRING' and year==0):
                        settle_transition(run,s,year,phase)
                    if phase=='LATE_SPRING' and year>0:
                        spring_recovery(run,s,year)
                    if phase=='MID_SUMMER':
                        if year==0:
                            place_tree(c,'maple',344,239,472);place_tree(c,'pine',376,239,472)
                            expect(s,'harvest '+REMOTE,'1')
                        else:
                            expect(s,'block '+REMOTE,'unloaded')
                            c.load(10240,256)
                            require(ask(s,'harvest '+REMOTE)=='1','missed unloaded annual bloom')
                        release(c,REMOTE_AREA,REMOTE)
                        require([ask(s,'harvest '+FLOWER) for _ in range(2)]==['1','0'],'annual harvest count')
                        if peer:expect(peer,'block '+FLOWER,'better_seasonal_flora:picked_cinder_poppy')
                        expect(s,'fertile '+FLOWER+' minecraft:wheat','true')
                    if phase in ('MID_SUMMER','MID_WINTER'):
                        winter=phase=='MID_WINTER'
                        if winter:
                            expect(s,'fertile '+FLOWER+' minecraft:wheat','false')
                            expect(s,'snow 328 240 464','true')
                        if not winter and year==0:
                            c.load(272,64,5)
                            # /dt settree runs after the chunk's root scan. Give it a
                            # real unload/load before advancing through autumn instead
                            # of depending on a lucky random tick in a few seconds.
                            c.send(f'tp {A} 312 110 104')
                            release(c,'320 448 384 512','344 239 472')
                            c.load(320,448,5)
                            c.send(f'tp {A} 327 240 452')
                        natural=canopy(s,312,'maple',not winter,y=60,z=104)
                        run.record('natural-canopy',year=year,phase=phase,counts=natural)
                        run.record('season',year=year,phase=phase,peer=bool(peer),
                                   maple=canopy(s,344,'maple',not winter),pine=canopy(s,376,'pine',True),
                                   snow_eligible=ask(s,'snow 328 240 464'))
                    time.sleep(.5)
                if year==2:set_season(c,peer,'EARLY_SPRING')
        clock=nbt(s/'world/data/better_seasonal_flora_year.dat')['data']
        require(clock['Year']==year+(year==2),'missed/duplicate annual transition')
        run.record('saved-calendar',clock=clock)


if __name__=='__main__':main(Run('seasons',sys.argv[1]))
