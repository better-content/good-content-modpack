// Forge syncs both tags to clients. One catalogue drives tooltips, input and block protection.
ServerEvents.tags('item', function (event) {
    const catalogue = JSON.parse(JsonIO.readString('kubejs/config/tcon_edps_catalogue.json'))
    catalogue.weapons.forEach(row => event.add('better_compat_fixes:combat_first', row.item))
    catalogue.tools.forEach(row => event.add('better_compat_fixes:adaptive_tools', row.item))
})
