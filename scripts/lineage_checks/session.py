"""Non-release diagnostics. Use pack-test-lock.main.kts; never point at an installed server."""
import contextlib, gzip, hashlib, json, os, re, secrets, shutil, socket, subprocess, sys, tempfile, time, zipfile, zlib
from pathlib import Path

PACK = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PACK / 'scripts'))
from check_midgard_winter import RegionReader

SEED = 2035470883242020178
STATE = '.better_world_management'
JAVA = Path(os.getenv('JAVA_HOME', Path.home()/'.sdkman/candidates/java/17.0.17-tem'))/'bin'


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def port():
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]


def nbt(path):
    return RegionReader(gzip.decompress(path.read_bytes())).root()


def chunk(world, x, z):
    with (world/f'region/r.{x//32}.{z//32}.mca').open('rb') as f:
        f.seek(4*(x%32+32*(z%32)))
        sector = int.from_bytes(f.read(3), 'big')
        require(sector >= 2, f'missing chunk {x},{z}')
        f.seek(4096*sector)
        size = int.from_bytes(f.read(4), 'big')
        require(f.read(1) == b'\x02', 'expected zlib chunk')
        data = RegionReader(zlib.decompress(f.read(size-1))).root()
    require((data['xPos'], data['zPos'], data['Status']) == (x,z,'minecraft:full'), f'incomplete {x},{z}')
    return data


def check_snapshot(world, positions):
    """A parseable chunk can still be newer than the last completed level save."""
    clock=nbt(world/'level.dat')['Data']['Time']
    updates=[chunk(world,x,z)['LastUpdate'] for x,z in positions]
    require(updates and max(updates)<=clock,
            f'inconsistent snapshot: level Time={clock}, chunk LastUpdate={min(updates)}..{max(updates)}')
    return clock


class Run:
    def __init__(self, phase, build):
        owner=os.environ.get('BC_PACK_TEST_LOCK_OWNER')
        token=os.environ.get('BC_PACK_TEST_LOCK_TOKEN')
        require(token and owner and json.loads(Path(owner).read_text()).get('token')==token,
                'launch via pack-test-lock.main.kts run test')
        require(shutil.disk_usage(PACK).free > 12*1024**3, 'insufficient disk headroom')
        self.dist = PACK/f'dist/build-{int(build)}'
        ready = json.loads((self.dist/'ready.json').read_text())
        require(ready['status']=='passed' and ready['tiers']['smoke']['status']=='passed', 'need Smoke pair')
        self.zip = {}
        for side in ('client','server'):
            path = self.dist/side/'better-content.zip'
            require(sha(path)==ready['candidates'][side+'_sha256'], 'artifact mismatch: '+side)
            self.zip[side] = path
        self.root = Path(tempfile.mkdtemp(prefix=f'lineage-{phase}-',dir=PACK/'generated/test-evidence'))
        print(self.root, flush=True)
        self.record('started', build=build, phase=phase, candidates=ready['candidates'], diagnostic=True)

    def record(self, event, **fields):
        line=json.dumps(dict(time=time.time(),event=event,**fields))
        with (self.root/'events.jsonl').open('a') as f: print(line,file=f)
        print(line,flush=True)

    def server(self, name, distance=4, *, seed=SEED):
        dest = self.root/name
        dest.mkdir()
        with zipfile.ZipFile(self.zip['server']) as z: z.extractall(dest)
        s = dest/'better-content-server'
        require(not (s/'world').exists() and not (s/STATE).exists(), 'not pristine')
        for n in ('run.sh','run-forge.sh','better-world-management-server.sh'): (s/n).chmod(0o755)
        props = s/'server.properties'
        text = props.read_text()
        for k,v in {'server-ip':'127.0.0.1','server-port':port(),'online-mode':'false','enable-query':'false',
                    'enable-rcon':'false','level-name':'world','level-seed':seed,'spawn-protection':0,
                    'gamemode':'creative','view-distance':distance,'simulation-distance':distance}.items():
            text = re.sub('(?m)^'+k+'=.*\n?', '',text).rstrip()+f'\n{k}={v}\n'
        props.write_text(text)
        (s/'eula.txt').write_text('eula=true\n')
        (s/'user_jvm_args.txt').write_text('-Xms2G\n-Xmx8G\n-XX:+UseG1GC\n-Dfile.encoding=UTF-8\n')
        return s

    @contextlib.contextmanager
    def boot(self, s, label):
        require(s.resolve().is_relative_to(self.root) and s.parent.parent==self.root, 'not owned')
        require(shutil.disk_usage(s).free > 4*1024**3,'disk space low')
        server = Console(s,self.root/(label+'.log'))
        try:
            server.wait(r'Done \([\d.]+s\)!', 1500)
            server.command('list','players online')
            self.record('ready', label=label)
            yield server
        finally:
            if server.proc.poll() is None:
                server.send('stop')
                server.proc.wait(360)
            log=server.log.read_text(errors='replace')
            require(server.proc.returncode==0 and 'All dimensions are saved' in log and 'reset_pending=no' in log,
                    f'unclean stop: {server.log}')
            self.record('stopped', label=label, ticks=nbt(s/'world/level.dat')['Data']['Time'])


class Console:
    def __init__(self,s,log,interrupt=False):
        require(s.resolve().is_relative_to(PACK/'generated/test-evidence') and s.parent.parent.name.startswith('lineage-'), 'not a Lineage fixture')
        require(re.findall(r'^server-ip=(.*)$',(s/'server.properties').read_text(),re.M)==['127.0.0.1'],'must be loopback only')
        self.s,self.log=s,log
        env={**os.environ,'JAVA_HOME':str(JAVA.parent),'BC_JAVA':str(JAVA/'java')}
        env.pop('PRESTIGE_TEST_INTERRUPT_AT',None)
        if interrupt:env['PRESTIGE_TEST_INTERRUPT_AT']='world-staged'
        with log.open('xb') as f:
            self.proc=subprocess.Popen(['./run.sh','nogui'],cwd=s,stdin=subprocess.PIPE,stdout=f,
                                       stderr=subprocess.STDOUT,text=True,env=env)

    def send(self,text):
        self.proc.stdin.write(text+'\n'); self.proc.stdin.flush()

    def wait(self, pattern, timeout=120, offset=0):
        deadline=time.monotonic()+timeout
        with self.log.open('rb') as f:
            f.seek(offset); text=''
            while True:
                text += f.read().decode(errors='replace')
                m=re.search(pattern,text,re.M)
                if m: return m
                if self.proc.poll() is not None or time.monotonic()>deadline:
                    raise RuntimeError(f'exit/timeout waiting for {pattern}: {self.log}')
                time.sleep(.25)

    def command(self,command,pattern,timeout=120):
        offset=self.log.stat().st_size
        self.send(command)
        return self.wait(pattern,timeout,offset)

    def check(self,condition,timeout=15):
        marker='CHECK_'+secrets.token_hex(6)
        deadline=time.monotonic()+timeout
        while True:
            try:
                self.command('execute '+condition+' run say '+marker,r'\[Server\] '+marker,2)
                return
            except RuntimeError as exc:
                if self.proc.poll() is not None or time.monotonic()>deadline: raise RuntimeError(condition) from exc

    def load(self,x,z,width=1):
        self.send(f'forceload add {x} {z} {x+16*(width-1)} {z+16*(width-1)}')
        self.check(' '.join(f'if loaded {x+16*i} 0 {z+16*j}' for i in range(width) for j in range(width)),300)
