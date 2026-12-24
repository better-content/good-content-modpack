"""Package the Codex botanical atlases; never draw new sprites or interpolate pixels.
Run with Pillow from the pack checkout, after staging Better Seasonal Trees.
"""
import io
import json
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'docs/assets/seasonal-trees'
ASSETS = ROOT / 'kubejs/assets'
MOD = 'seasonal_foliage'
ORCHARD = 'apple pear peach hawberry kiwi persimmon orange mangosteen olive mango lychee durian pink_wisteria joshua red_maple maple'
FOREST = 'oak birch acacia mahogany bayberry cinnamon clove cocoa mangrove aspen willow witch_hazel azalea palo_verde blue_wisteria purple_wisteria'
PETALS = 'apple pear peach hawberry kiwi persimmon orange mangosteen olive mango lychee durian azalea cherry witch_hazel acacia'


def atlas(sheet, names):
    src = Image.open(ART / (sheet + '.png')).convert('RGBA')
    for i, name in enumerate(names.split()):
        x, y = i % 4, i // 4
        tile = src.crop((round(x * src.width / 4), round(y * src.height / 4),
                         round((x + 1) * src.width / 4), round((y + 1) * src.height / 4)))
        pixels = tile.load()
        for j in range(tile.height):
            for k in range(tile.width):
                r, g, b, _ = pixels[k, j]
                if min(g, b) - r > 50 and min(g, b) > 135:
                    pixels[k, j] = (0, 0, 0, 0)
        yield name, tile


def save(name, image, kind=None):
    path = ASSETS / MOD / 'textures/block/botanical' / (name + '.png')
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path)
    ref = f'{MOD}:block/botanical/{name}'
    if kind:
        model = ASSETS / MOD / 'models/block/botanical' / (name + '.json')
        model.parent.mkdir(parents=True, exist_ok=True)
        textures = {'all': ref} if kind == 'cube_all' else {'cross': ref, 'particle': ref}
        model.write_text(json.dumps({'parent': 'minecraft:block/' + kind, 'textures': textures}) + '\n')
    return ref


def resize(tile, size):
    return tile.resize((size, size), Image.Resampling.NEAREST)


def overworld(families, visuals):
    names = ('forest_pine jungle river_mulberry windswept marsh river_green windswept_green marsh_green '
             'river_autumn windswept_autumn marsh_autumn winter pine_green jungle_green joshua cocoa')
    tiles = dict(atlas('overworld', names))
    # Crop to the fork so fine branches still meet when sampled on a 16px grid.
    winter = save('winter_twigs', resize(tiles['winter'].crop((48, 48, 266, 266)), 16), 'cube_all')
    for name, base in [('forest_pine', 'pine'), ('jungle', 'jungle'), ('river_mulberry', 'river'),
                       ('windswept', 'windswept'), ('marsh', 'marsh')]:
        normal = resize(tiles[base + '_green'], 16)
        green = save(base + '_green', normal, 'cube_all')
        family = dict(greenLeaves=green, autumnLeaves=green, branchFlowers=None, petalSprite=None)
        if base + '_autumn' in tiles:
            family['autumnLeaves'] = save(base + '_autumn', resize(tiles[base + '_autumn'], 16), 'cube_all')
            family['winterLeaves'] = winter
        for stage, size in [('sparse', 7), ('full', 12)]:
            img = normal.copy()
            img.alpha_composite(resize(tiles[name], size), ((16 - size) // 2,) * 2)
            family[stage + 'Leaves'] = save(name + '_' + stage, img, 'cube_all')
        if name == 'jungle':
            family['branchFlowers'] = save('jungle_branch', resize(tiles[name], 16), 'cross')
            family['petalSprite'] = f'{MOD}:block/botanical/olive_petal'
        families[name] = family
        visuals[name] = name
    families['cocoa'] = dict(families['jungle'], trunkFlowers=True,
                             branchFlowers=save('cocoa_branch', resize(tiles['cocoa'], 16), 'cross'),
                             petalSprite=f'{MOD}:block/botanical/pear_petal')
    visuals['cocoa'] = 'cocoa'
    families['botanical_durian']['trunkFlowers'] = True


def package():
    catalogue = ASSETS / MOD / 'seasonal_visuals/catalogue.json'
    data = json.loads(catalogue.read_text())
    families, visuals = data['families'], data['visuals']
    flowers = dict(atlas('orchard', ORCHARD)) | dict(atlas('forest', FOREST))
    petals = dict(atlas('petals', PETALS))
    jar_path, = (ROOT / 'mods').glob('dynamic-trees-and-serene-seasons-seasonal-foliage-*.jar')
    with zipfile.ZipFile(jar_path) as jar:
        def texture(name):
            return Image.open(io.BytesIO(jar.read(f'assets/{MOD}/textures/block/{name}.png'))).convert('RGBA')
        green = texture('seasonal_green')
        evergreen = texture('evergreen_green')
        cool_petals = {name: texture(name + '_petals') for name in ('blue_wisteria', 'purple_wisteria')}
        # The fantasy palettes stay intact; remove residual chroma key in reused sprites.
        for name in ('pink_blossom_full', 'white_blossom_full', 'yellow_blossom_full',
                     'white_branch_flowers', 'blue_wisteria_full', 'blue_wisteria_sparse'):
            img = texture(name)
            for y in range(16):
                for x in range(16):
                    r, g, b, _ = img.getpixel((x, y))
                    if min(r, b) > 105 and min(r, b) - g > 90 and g < 80:
                        img.putpixel((x, y), (0, 0, 0, 0))
            if name == 'yellow_blossom_full':
                img = Image.alpha_composite(green, img)
            if name == 'blue_wisteria_sparse':
                img = green.copy()
                img.alpha_composite(resize(flowers['blue_wisteria'], 8), (4, 4))
            img.save(ASSETS / MOD / 'textures/block' / (name + '.png'))
    # Reused fantasy effects need real cutouts, not translucent square backgrounds.
    for name, key in [('white', 'pear'), ('yellow', 'acacia'), ('pink', 'cherry'), ('pink_wisteria', 'cherry')]:
        resize(petals[key], 16).save(ASSETS / MOD / f'textures/block/{name}_petals.png')
    # Keep the frosty blue and lavender fantasy particle colors; key out the gray backing.
    for name, img in cool_petals.items():
        for y in range(16):
            for x in range(16):
                r, g, b, _ = img.getpixel((x, y))
                if b - min(r, g) < 14:
                    img.putpixel((x, y), (0, 0, 0, 0))
        img.save(ASSETS / MOD / f'textures/block/{name}_petals.png')
    for name, tile in petals.items():
        save(name + '_petal', resize(tile, 16))
    families['cherry']['petalSprite'] = f'{MOD}:block/botanical/cherry_petal'
    # White and blue racemes have the same shape; tint only blue florets, not stems.
    white = flowers['blue_wisteria'].copy()
    for y in range(white.height):
        for x in range(white.width):
            r, g, b, a = white.getpixel((x, y))
            if a and b > max(r, g):
                shade = min(255, (r + g + b) // 3 + 45)
                white.putpixel((x, y), (shade, shade, min(255, shade + 4), a))
    flowers['white_wisteria'] = white
    # Quark's warm/frosty variants retain their original families, not real wisteria.
    for name, tile in flowers.items():
        if name in {'cocoa', 'aspen', 'red_maple', 'maple'}:
            continue
        dark = name in {'orange', 'mango', 'lychee', 'mangosteen', 'durian', 'bayberry', 'cinnamon', 'clove', 'mangrove', 'azalea', 'olive', 'joshua'}
        base = 'evergreen' if dark else 'generic'
        family = {k: families[base][k] for k in ('greenLeaves', 'autumnLeaves')}
        size = 14 if name in {'apple', 'pear', 'peach', 'azalea', 'palo_verde', 'joshua'} or 'wisteria' in name else 10
        if name in {'oak', 'birch', 'bayberry', 'lychee', 'olive', 'mahogany', 'willow'}:
            size = 8
        for stage, scale in [('sparse', max(5, size - 4)), ('full', size)]:
            img = (evergreen if dark else green).copy()
            img.alpha_composite(resize(tile, scale), ((16 - scale) // 2, (16 - scale) // 2))
            family[stage + 'Leaves'] = save(name + '_' + stage, img, 'cube_all')
        family.update(branchFlowers=None, petalSprite=None)
        branch = save(name + '_branch', resize(tile, 16), 'cross')
        if name in {'oak', 'birch', 'bayberry', 'willow'}:
            family['branchCatkins'] = branch
        else:
            family['branchFlowers'] = branch
            particle = {'pink_wisteria': 'cherry', 'white_wisteria': 'pear', 'joshua': 'pear', 'mangrove': 'orange', 'cinnamon': 'olive',
                        'mahogany': 'lychee', 'palo_verde': 'acacia', 'clove': 'peach'}.get(name, name)
            family['petalSprite'] = (f'{MOD}:block/{name}_petals' if name in {'blue_wisteria', 'purple_wisteria'}
                                     else f'{MOD}:block/botanical/{particle}_petal')
        families['botanical_' + name] = family
        visuals[name] = 'botanical_' + name
    visuals['hexerei_willow_catkin'] = visuals['willow_catkin'] = visuals['willow']
    for name in ('aspen', 'maple', 'red_maple'):
        save(name + '_branch', resize(flowers[name], 16), 'cross')
    for name in ('maple', 'orange_maple', 'red_maple', 'yellow_maple', 'aspen', 'yellow_aspen'):
        family = families['midgard_' + name]
        key = 'aspen' if 'aspen' in name else ('red_maple' if name == 'red_maple' else 'maple')
        family['branchCatkins'] = f'{MOD}:block/botanical/{key}_branch'
        folder = ASSETS / 'dtmidgard/textures/block/seasonal'
        for stage, scale in [('sparse', 6), ('full', 9)]:
            img = Image.open(folder / (name + '_green.png')).convert('RGBA')
            img.alpha_composite(resize(flowers[key], scale), ((16 - scale) // 2, (16 - scale) // 2))
            img.save(folder / f'{name}_{stage}.png')
    overworld(families, visuals)
    catalogue.write_text(json.dumps(data, indent=2) + '\n')


if __name__ == '__main__':
    package()
