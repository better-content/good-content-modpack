"""Run one standalone phase through the pack test lock. No acceptance receipts."""
import argparse
import json
import subprocess
import traceback
from pathlib import Path

import advice, aquifer, load, peers, persistence, seasons, succession, water
from session import PACK, Run, require, sha


def build_probe(run):
    import zipfile
    work=PACK/'test-support/forge'
    api=run.root/'compile-only'
    api.mkdir()
    with zipfile.ZipFile(run.zip['server']) as archive:
        for prefix in ('SereneSeasons-', 'GlitchCore-', 'dynamic-trees-and-serene-seasons-seasonal-foliage-'):
            entry,=[n for n in archive.namelist() if n.startswith('good-content-server/mods/'+prefix) and n.endswith('.jar')]
            (api/Path(entry).name).write_bytes(archive.read(entry))
    with (run.root/'build.log').open('w') as log:
        subprocess.run(['./gradlew','--offline','--no-daemon','--max-workers=2','-PlineageApiDir='+str(api),
                        'reobfLineageFixtureJar'],cwd=work,stdout=log,stderr=subprocess.STDOUT,check=True)
    jar=work/'build/reobfLineageFixtureJar/output.jar'
    run.probe=run.root/'probe.jar'
    run.probe.write_bytes(jar.read_bytes())
    with zipfile.ZipFile(run.probe) as archive:
        for name in ('LocalWorld','Probe','Peer'):
            require('com/goodcontent/lineagecheck/'+name+'.class' in archive.namelist(),'bad fixture')
    run.record('built-probe',sha256=sha(run.probe))


if __name__=='__main__':
    phases={'advice':advice.main,'persistence':persistence.main,'peers':peers.main,'succession':succession.main,
            'split':lambda run:peers.main(run,True),'aquifer':aquifer.main,'aquifer-continuity':aquifer.continuity,
            'seasons':seasons.main,'load':load.main,'water':water.main}
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('phase',choices=phases)
    parser.add_argument('build',type=int)
    args=parser.parse_args()
    run=Run(args.phase,args.build)
    hashes=json.loads((run.dist/'ready.json').read_text())['candidates']
    try:
        try:
            if args.phase not in ('persistence','aquifer','aquifer-continuity'):build_probe(run)
            phases[args.phase](run)
        finally:
            for side,archive in run.zip.items():require(sha(archive)==hashes[side+'_sha256'],'artifact changed: '+side)
    except BaseException:
        run.record('failed',error=traceback.format_exc())
        raise
    run.record('completed',diagnostic=True,phase=args.phase)
