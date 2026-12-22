// Keep each rock distinct in the smeltery. Tank-only: no placeable blocks or buckets.
StartupEvents.registry('fluid', function (event) {
    var colors = JsonIO.read('kubejs/config/grout_tints.json')
    JsonIO.read('kubejs/data/kubejs/tags/items/grout_linings.json').values.forEach(function (source) {
        var rock = String(source)
        var name = rock.split(':')[1].split('_').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
        event.create('molten_lining_' + rock.replace(':', '_')).displayName('Molten Crushed ' + name)
            .thickTexture(parseInt(String(colors[rock]).slice(1), 16)).noBucket().noBlock()
    })
})
