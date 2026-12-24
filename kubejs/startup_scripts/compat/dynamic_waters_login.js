// Dynamic Waters 14.1.0 sends this separately from its configurable welcome message.
if (Platform.isClientEnvironment()) {
  ForgeEvents.onEvent('net.minecraftforge.client.event.ClientChatReceivedEvent$System', function (event) {
    if (String(event.getMessage().getString()) === '\u00a7a[Dynamic Waters] Tectonic underground rivers were automatically disabled for better performance.') {
      event.setCanceled(true)
    }
  })
}
