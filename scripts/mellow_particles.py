"""Add only the Overworld particle pass to a stock Mellow 3.5.1 archive."""
from hashlib import sha256
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

STOCK = '6bc01807b1b7792d9bbbebea33dae7d8ee7154d505e8209ae288246b8d9dcc81'
CUTOFF = b'''        if (transition_to_dh(PlayerPos, false, Dither)) {
            discard;
        }'''
DEPTH_TEST = b'''        // Good Content: DH replaces terrain, not Weather2 cloud particles.
        if (length(PlayerPos) > far - DH_CUTOFF) {
            float terrainDepth = texelFetch(dhDepthTex1, ivec2(gl_FragCoord.xy), 0).r;
            if (terrainDepth < 1.0 && screen_view(vec3(ScreenPos.xy, terrainDepth), true).z > ViewPos.z) {
                discard;
            }
        }'''


def particle_files(archive):
    base = 'shaders/world0/gbuffers_textured_lit.'
    fragment = archive.read('shaders/program/gbuffers_textured_lit.fsh')
    if fragment.count(CUTOFF) != 1:
        raise ValueError('Unexpected Mellow DH transition')
    return {
        'shaders/world0/gbuffers_particles.vsh': archive.read(base + 'vsh'),
        'shaders/world0/gbuffers_particles.fsh': archive.read(base + 'fsh').replace(
            b'/program/gbuffers_textured_lit.fsh', b'/program/gbuffers_particles.fsh'),
        'shaders/program/gbuffers_particles.fsh': fragment.replace(CUTOFF, DEPTH_TEST),
    }


if __name__ == '__main__':
    _, source, output = argv
    data = Path(source).read_bytes()
    if sha256(data).hexdigest() != STOCK:
        raise SystemExit('Expected stock Mellow 3.5.1')
    with Path(output).open('xb+') as target:
        target.write(data)
        with ZipFile(target, 'a') as archive:
            for name, content in particle_files(archive).items():
                archive.writestr(ZipInfo(name), content, compress_type=ZIP_DEFLATED)
