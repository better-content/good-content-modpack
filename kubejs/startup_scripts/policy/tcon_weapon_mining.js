// Standalone fallback only. With Compat Fixes installed its shared client/server policy owns both events.
if (!Platform.isLoaded('better_compat_fixes')) {
    const weapons = {}
    JSON.parse(JsonIO.readString('kubejs/config/tcon_edps_catalogue.json')).weapons.forEach(function (row) {
        weapons[row.item] = true
    })
    ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerInteractEvent$LeftClickBlock', function (event) {
        if (String(event.getAction()) !== 'ABORT' && weapons[String(event.getItemStack().id)]) event.setCanceled(true)
    })
    ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$BreakEvent', function (event) {
        if (weapons[String(event.getPlayer().getMainHandItem().id)]) event.setCanceled(true)
    })
}
