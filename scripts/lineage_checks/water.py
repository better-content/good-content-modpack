"""Finite extraction on disposable generated terrain, including a clean restart."""
import re
from clients import ask, instrument
from session import require


def main(run):
    s = run.server('water')
    instrument(run, s)
    failures = []

    def trial(name, command, expected):
        try:
            actual = ask(s, command, 90)
            passed = bool(re.fullmatch(expected, actual))
        except RuntimeError as error:
            actual, passed = str(error), False
        run.record('water-test', name=name, command=command, result=actual, passed=passed)
        if not passed:
            failures.append(name)
        return actual

    def boundary(c, kind, x, z):
        c.load(x-16, z-16, 3)
        for dx in (0,-16,16):
            for dz in (0,-16,16):
                mask = ask(s, f'water {x+dx} 64 {z+dz} mask')
                if mask == 'empty':
                    continue
                _, _, a, b, d = map(int, mask.split())
                if kind == 'mountain' and b <= 62:
                    continue
                if kind == 'ocean' and (b!=62 or ask(s, f'water {a} {b} {d} ocean')!='true'):
                    continue
                run.record('natural-water',kind=kind,mask=mask,block=ask(s,f'block {a} {b} {d}'))
                trial(kind+'-single',f'water {a} {b} {d} single','finite')
                trial(kind+'-unsupported',f'water {a} {b} {d} unsupported','finite')
                trial(kind+'-renew',f'water {a} {b} {d} renew','source')
                trial(kind+'-above',f'water {a} {b+15} {d} renew','finite')
                trial(kind+'-below',f'water {a} -42 {d} renew','finite')
                return a,b,d,mask
        failures.append('no eligible '+kind)
        run.record('no-boundary',kind=kind,x=x,z=z)

    with run.boot(s,'generate') as c:
        c.load(8,8)
        trial('artificial','water 8 250 8 renew','finite')
        trial('collector','water 8 250 11 collect','ok')
        trial('bottles-and-bucket','water 11 250 8 bottles',r'[1-9]\d?')
        trial('dispenser','water 4 250 4 dispenser',r'[1-9]\d?')
        trial('create-pipe','water 5 250 12 pump','ok')
        # An audit, not a claim that bottle transfer is volume-neutral.
        run.record('conversion-audit',result=ask(s,'water 12 250 12 transfer'))
        c.send('execute in minecraft:the_nether run forceload add 8 8')
        c.check('in minecraft:the_nether if loaded 8 80 8',300)
        trial('nether','water 8 80 8 renew nether','finite')
        m=c.command('dynamicwaters locate waterfall',r'nearest waterfall to -?\d+ -?\d+ at (-?\d+) (-?\d+) (-?\d+),',360)
        river=boundary(c,'mountain',int(m[1]),int(m[3]))
        # Known natural positions on the fixture seed, independent of the mask lookup.
        c.load(777,-157)
        trial('falling-observed','water 777 79 -157 source','falling')
        trial('falling-column','water 777 79 -157 renew','finite')
        trial('upstream-observed','water 781 80 -159 source','source')
        trial('upstream-renew','water 781 80 -159 renew','source')
        m=c.command('dynamicwaters locate delta',r'nearest delta to -?\d+ -?\d+ at (-?\d+) (-?\d+) (-?\d+),',360)
        x,y,z=map(int,m.groups())
        c.load(x,z)
        trial('delta-observed',f'water {x} {y} {z} source','source')
        trial('delta-renew',f'water {x} {y} {z} renew','source')
        m=c.command('locate biome #minecraft:is_ocean',r'nearest .*?is_ocean.*? at \[(-?\d+), .+?, (-?\d+)\]',360)
        ocean=boundary(c,'ocean',int(m[1]),int(m[2]))
    with run.boot(s,'restart') as c:
        c.load(8,8)
        trial('artificial-restart','water 8 250 8 renew','finite')
        for name,point in [('mountain',river),('ocean',ocean)]:
            if point is None:
                continue
            x,y,z,mask=point
            c.load(x,z)
            trial(name+'-unchanged',f'water {x} {y} {z} mask',re.escape(mask))
            trial(name+'-restart',f'water {x} {y} {z} renew','source')
            trial(name+'-above-restart',f'water {x} {y+15} {z} renew','finite')
    require(not failures, 'failed water probes: '+str(failures))
