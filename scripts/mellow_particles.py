"""Apply the particle-depth and held-light fixes to a stock Mellow 3.5.1 archive."""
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


def held_lights(name, data):
    if name == 'shaders/item.properties':
        return data.replace(b'item.10022=', b'item.10022=aether:ambrosium_torch ')
    if not name.endswith(('.glsl', '.vsh', '.fsh')) or b'heldBlockLightValue' not in data:
        return data
    # Mellow ships both its library and expanded program sources. Oculus supplies
    # emission independently of item.properties: the latter is a palette, not a whitelist.
    data = data.replace(b'uniform int heldBlockLightValue;',
                        b'uniform int heldBlockLightValue;\n    uniform int heldBlockLightValue2;')
    data = data.replace(b'if(heldBlockLightValue > 0 && (heldItemId != -1 || heldItemId2 != -1)) {',
                        b'if(max(heldBlockLightValue, heldBlockLightValue2) > 0) {')
    data = data.replace(b'vec3 ItemColor = hardcoded_light_colors(heldItemId, vec3(0));',
                        b'int lightId = heldBlockLightValue2 > heldBlockLightValue ? heldItemId2 : heldItemId;\n'
                        b'                vec3 ItemColor = hardcoded_light_colors(lightId == -1 ? 10022 : lightId, vec3(0));')
    data = data.replace(b'if(heldItemId2 != -1) {',
                        b'if(heldItemId2 != -1 && heldBlockLightValue2 == heldBlockLightValue && heldItemId != -1) {')
    for old in (b'heldBlockLightValue - Dist', b'heldBlockLightValue / 15.0', b'float HandheldLight = heldBlockLightValue;'):
        data = data.replace(old, old.replace(b'heldBlockLightValue', b'max(heldBlockLightValue, heldBlockLightValue2)'))
    return data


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
    with ZipFile(source) as stock, Path(output).open('xb') as target, ZipFile(target, 'w') as archive:
        particles = particle_files(stock)
        for entry in stock.infolist():
            archive.writestr(entry, held_lights(entry.filename, stock.read(entry)))
        for name, content in particles.items():
            archive.writestr(ZipInfo(name), held_lights(name, content), compress_type=ZIP_DEFLATED)
