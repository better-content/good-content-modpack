"""Instrumented checks for the packaged market and actual representative delivery, never Smoke."""
import json
import time
from zipfile import ZipFile

from clients import ask, client, expect, instrument
from session import require

A, B = 'MailOne', 'MailTwo'


def markets(run, s):
    with ZipFile(next((s/'mods').glob('malum-spirit-shard-trading-*.jar'))) as jar:
        rows = json.loads(jar.read('data/spirit_shard_trading/spiritcommerce/wandering_pool.json'))['rows']
    goods = {r['result']['id']:r['result']['count'] for r in rows if r['bucket']!='CAMPFIRE'}
    limits = map(int,ask(s,'advice limits '+' '.join(goods)).split(','))
    issues = [f'{k}={n}/{limit}' for (k,n),limit in zip(goods.items(),limits,strict=True) if n>limit]
    run.record('registry-limits',checked=len(goods),issues=issues)
    for theme in ('power', 'motion', 'endurance', 'control', 'renewal'):
        referrals = set(ask(s, 'advice referrals '+theme).split(','))
        utilities = {r['result']['id'] for r in rows if r['spirit']==theme and r['id'].startswith('utility-')}
        require(len(referrals)==12 and len(utilities)==5, 'incomplete market '+theme)
        wanted = referrals | utilities
        seen = set()
        for start in range(0,256,8):
            seen.update(ask(s,f'advice offers {theme} {start}').split(','))
            if wanted <= seen: break
        run.record('market',theme=theme,sampled=start+8,seen=sorted(seen),missing=sorted(wanted-seen))
        issues.extend(sorted(wanted-seen))
        issues.extend(x for x in seen if x.startswith('!'))
    return issues


def pickup(c, name, item, count):
    # A slow server can merge multiple summons before pickup. Confirm each addition
    # separately; the trigger counts pickup events, not units in a stack.
    c.send(f'clear {name} minecraft:{item}')
    for n in range(1,count+1):
        c.send(f'execute at {name} run summon item ~ ~ ~ {{PickupDelay:0s,Item:{{id:"minecraft:{item}",Count:1b}}}}')
        c.check(f'if entity @a[name={name},nbt={{Inventory:[{{id:"minecraft:{item}",Count:{n}b}}]}}]')


def site(c):
    c.send('difficulty peaceful')
    c.send('gamerule doMobSpawning false')
    c.send('time set noon')
    c.send('weather clear 20000')
    c.load(272,400,7)
    c.send('fill 272 249 400 373 249 501 minecraft:bedrock')
    c.check('if block 320 249 448 minecraft:bedrock')
    expect(c.s,'advice sign-recipe','true')
    for x in (314,320):
        c.send(f'setblock {x} 250 448 unsolicited_advice:no_soliciting')
    expect(c.s,'advice zone 384','true')
    expect(c.s,'advice zone 385','false')
    c.send('setblock 314 250 448 air')
    expect(c.s,'advice zone 322','true')


def prepare(c,name,x):
    c.send('clear '+name)
    c.send(f'tp {name} {x}.5 250 448.5')
    c.send('gamemode survival '+name)
    c.send('effect give '+name+' minecraft:regeneration 600 2 true')
    c.send('effect give '+name+' minecraft:saturation 600 1 true')
    c.check(f'if entity @a[name={name},gamemode=survival,nbt={{OnGround:1b}}]')
    expect(c.s,'advice advance '+name,'ready')


def delivery(run,c,a):
    prepare(c,A,322)
    pickup(c,A,'dandelion',4)
    expect(c.s,'advice pending '+A,'null')
    c.send('setblock 320 250 448 air')
    expect(c.s,'advice zone 322','false')
    pickup(c,A,'dandelion',4)
    expect(c.s,'advice pending '+A,'CAMERA',10)
    c.send('clear '+A)
    deadline=time.monotonic()+260
    while ask(c.s,'advice delivered '+A+' camera')!='true':
        state=ask(c.s,'advice status '+A)
        run.record('approach',state=state)
        require(time.monotonic()<deadline, 'delivery timeout: '+state)
        time.sleep(.5 if 'runner=' in state else 2)
    # Collect the actual tossed leaflet, including cases where it lands a couple of blocks away.
    c.send('execute at '+A+' run tp @e[type=item,distance=..8,nbt={Item:{id:"unsolicited_advice:circular"}}] ~ ~ ~')
    c.check('if entity @a[name='+A+',nbt={Inventory:[{id:"unsolicited_advice:circular",tag:{Edition:"camera"}}]}]')
    expect(c.s,'advice fuel '+A,'100')
    expect(a,'read-leaflet','used')
    expect(a,'leaflet-open','true')
    time.sleep(2)
    expect(a,'close-leaflet','closed')
    expect(c.s,'advice busy '+A,'false',30)
    run.record('sign-delivery-reader-fuel',edition='camera',burn_ticks=100)
    c.send('gamemode creative '+A)
    c.send('clear '+A)


def turnover(run,c):
    prepare(c,B,328)
    prepare(c,A,322)
    for n,(item,count,edition) in enumerate([('poppy',3,'FLORIST'),('apple',4,'GOLD'),('bone',5,'BONES')],1):
        expect(c.s,'advice advance '+A,'ready')
        pickup(c,A,item,count)
        expect(c.s,'advice pending '+A,edition,10)
        expect(c.s,'advice pending '+B,'null')
        expect(c.s,'advice strike '+A,'hit',225)
        expect(c.s,'advice busy '+A,'false',35)
        expect(c.s,'advice suspended '+A,str(n==3).lower())
        expect(c.s,'advice suspended '+B,'false')
        run.record('credited-strike',number=n,edition=edition)
    pickup(c,B,'dandelion',4)
    expect(c.s,'advice pending '+B,'CAMERA',10)
    c.send('setblock 320 250 448 unsolicited_advice:no_soliciting')
    expect(c.s,'advice pending '+B,'null',10)
    run.record('second-customer-independent',suspended=False)


def main(run):
    s=run.server('original',distance=6)
    instrument(run,s)
    with run.boot(s,'server') as c:
        issues=markets(run,s)
        site(c)
        with client(run,c,A,'first') as a:
            delivery(run,c,a)
            with client(run,c,B,'second'):
                turnover(run,c)
        with client(run,c,A,'reconnect'):
            expect(s,'advice suspended '+A,'true')
            run.record('suspension-on-reconnect')
        require(not issues, f'invalid market: {issues}')
