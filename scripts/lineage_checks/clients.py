"""Real local Forge peers, each with its own work directory and X display."""
import hashlib, json, os, re, secrets, shutil, signal, subprocess, sys, time, uuid
from contextlib import contextmanager
from pathlib import Path
from session import PACK, JAVA, require, port, sha


def instrument(run, root):
    jar=getattr(run,'probe',PACK/'test-support/forge/build/reobfLineageFixtureJar/output.jar')
    target=root/'mods/lineage-check.jar'
    require(not target.exists() and root.resolve().is_relative_to(run.root),'unexpected instrumentation target')
    shutil.copyfile(jar,target)
    policy=root/'kubejs/config/crafting_policy.json'
    text=policy.read_text()
    require(text.count('    "chunky": {')==1,'unknown namespace policy')
    policy.write_text(text.replace('    "chunky": {','    "bc_lineage_fixture": {"primary_role":"infrastructure","support_state":"not_applicable"},\n    "chunky": {'))
    run.record('instrumented',target=str(root),sha256=sha(target))


def ask(root,cmd,timeout=30):
    token=secrets.token_hex(8)
    tmp=root/'request.tmp'
    tmp.write_text(token+' '+cmd)
    tmp.replace(root/'lineage.request')
    limit=time.monotonic()+timeout
    while time.monotonic()<limit:
        if (root/'lineage.response').exists():
            key,answer=(root/'lineage.response').read_text().split(' ',1)
            if key==token:
                require(not answer.startswith('ERROR'),cmd+': '+answer)
                return answer
        time.sleep(.1)
    raise RuntimeError(f'probe timeout: {root} {cmd}')


def expect(root,cmd,value,timeout=40):
    end=time.monotonic()+timeout
    while True:
        got=ask(root,cmd)
        if got==value:return
        require(time.monotonic()<end,f'{root.name} {cmd}: {got}, expected {value}')
        time.sleep(.45)


def uid(name):
    return uuid.UUID(bytes=hashlib.md5(('OfflinePlayer:'+name).encode()).digest(),version=3)


def materialize(run,root):
    with (root.parent/'materialize.log').open('w') as log:
        subprocess.run([sys.executable,PACK/'src/main/resources/materialize_client.py',run.zip['client'],root],
                       cwd=root.parent,check=True,stdout=log,stderr=subprocess.STDOUT)
    instrument(run,root)
    options=root/'options.txt'
    text=options.read_text()
    for k,v in dict(renderDistance=4,simulationDistance=5,maxFps=260,enableVsync='false',pauseOnLostFocus='false',
                    graphicsMode=0,ao='false',entityShadows='false').items():
        text=re.sub('(?m)^'+k+':.*$',k+':'+str(v),text)
    options.write_text(text)
    dh=root/'config/DistantHorizons.toml';text=dh.read_text()
    for section,entry in [('multiThreading','numberOfThreads = 1'),('worldGenerator','generatorPlan = "DISABLED"')]:
        if '[common.'+section+']' not in text:text+=f'\n[common.{section}]\n{entry}\n'
    dh.write_text(re.sub('(?m)numberOfThreads = [0-9]+','numberOfThreads = 1',re.sub('(?m)generatorPlan = ".*?"','generatorPlan = "DISABLED"',text)).replace('enableDistantGeneration = true','enableDistantGeneration = false'))


@contextmanager
def client(run,c,name,label):
    main=Path(os.environ['BC_TEST_CLIENT_MAIN']).resolve(strict=True)
    out=run.root/label;out.mkdir()
    root=out/'client'
    materialize(run,root)
    serverport=re.search(r'^server-port=(\d+)',(c.s/'server.properties').read_text(),re.M)[1]
    display=port()-6000
    address='127.0.0.1:'+str(display);auth=out/'Xauthority'
    subprocess.run(['xauth','-f',auth,'add',address,'MIT-MAGIC-COOKIE-1',secrets.token_hex(16)],check=True)
    env=dict(os.environ,DISPLAY=address,XAUTHORITY=str(auth),LIBGL_ALWAYS_SOFTWARE='1',MESA_GL_VERSION_OVERRIDE='4.6',
             MESA_GLSL_VERSION_OVERRIDE='460',ALSOFT_DRIVERS='null')
    procs=[]
    def launch(cmd,filename):
        with (out/filename).open('wb') as f:
            procs.append(subprocess.Popen(cmd,cwd=root,env=env,stdout=f,stderr=subprocess.STDOUT,start_new_session=True))
    try:
        launch(['Xvfb',':'+str(display),'-screen','0','1280x720x24','-nolisten','unix','-listen','tcp','-nolock','-auth',auth],'display.log')
        time.sleep(1)
        with (out/'renderer.txt').open('w') as renderer:
            subprocess.run([sys.executable,Path(__file__).resolve().with_name('display.py'),main],cwd=out,env=env,
                           timeout=90,check=True,stdout=renderer)
        offset=c.log.stat().st_size
        launch(['pipx','run','--spec','portablemc==4.4.1','portablemc','--main-dir',main,'--work-dir',root,'--timeout','120',
                'start','--jvm',JAVA/'java','--jvm-args=-Xms2G -Xmx8G -XX:+UseG1GC -Dfile.encoding=UTF-8 -Djava.net.preferIPv6Addresses=false',
                '--resolution','1280x720','-u',name,'-i',uid(name).hex,'-s','127.0.0.1','-p',serverport,'forge:1.20.1-47.4.29'],'launcher.log')
        deadline=time.monotonic()+1500
        while True:
            require(all(p.poll() is None for p in procs) and c.proc.poll() is None and time.monotonic()<deadline,'peer failed: '+label)
            with c.log.open('rb') as f:
                f.seek(offset);events=f.read().decode(errors='replace')
            require(name+' left the game' not in events,'lost peer: '+label)
            latest=root/'logs/latest.log'
            if latest.exists():
                text=latest.read_text(errors='replace')
                require('Timed out trying to setup the Game Window' not in text,'Forge window initialization failed: '+label)
                if name+' joined the game' in events and 'Renderer setup complete' in text:break
            time.sleep(2)
        expect(root,'dimension','minecraft:overworld')
        run.record('joined',client=name,label=label)
        yield root
    finally:
        if c.proc.poll() is None and len(procs)==2 and procs[-1].poll() is None:
            c.send('kick '+name+' End of disposable session')
            time.sleep(2)
        for p in reversed(procs):
            if p.poll() is None:
                os.killpg(p.pid,signal.SIGTERM)
                try:p.wait(30)
                except subprocess.TimeoutExpired:
                    os.killpg(p.pid,signal.SIGKILL);p.wait()
    # A client can keep responding even after DH has lost render worker threads.
    log=latest.read_text(errors='replace')
    require(not re.search(r'DH-Render Loader Thread.*(?:NoClassDefFoundError|LinkageError|NoSuchMethodError|NoSuchFieldError)',log),
            'DH render worker linkage failure: '+label)
