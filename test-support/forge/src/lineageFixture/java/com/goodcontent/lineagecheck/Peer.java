package com.goodcontent.lineagecheck;

import net.minecraft.client.Minecraft;
import net.minecraft.core.Direction;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.inventory.ChestMenu;
import net.minecraft.world.inventory.ClickType;
import net.minecraft.world.item.Items;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

@Mod.EventBusSubscriber(modid="bc_lineage_fixture", value=Dist.CLIENT)
public final class Peer {
    private static java.util.List<Long> frames;
    private static net.minecraft.network.Connection watchedConnection;
    private static String watchedPlayer;
    @SubscribeEvent public static void render(TickEvent.RenderTickEvent event) {
        if (frames != null && event.phase == TickEvent.Phase.END) frames.add(System.nanoTime());
    }
    @SubscribeEvent public static void tick(TickEvent.ClientTickEvent event) {
        if (event.phase != TickEvent.Phase.END) return;
        var mc = Minecraft.getInstance();
        var player = mc.player;
        if (watchedConnection != null && !watchedConnection.isConnected()
                && mc.getConnection() == null && mc.level == null && player == null) {
            Probe.poll(args -> args[1].equals("disconnected") ? watchedPlayer : "ERROR disconnected");
            return;
        }
        if (player == null || mc.level == null || mc.gameMode == null) return;
        Probe.poll(args -> switch (args[1]) {
            case "read-leaflet" -> {
                if (!"unsolicited_advice:circular".equals(String.valueOf(net.minecraftforge.registries.ForgeRegistries.ITEMS.getKey(player.getMainHandItem().getItem())))) yield "waiting";
                mc.gameMode.useItem(player, InteractionHand.MAIN_HAND);
                yield "used";
            }
            case "leaflet-open" -> Boolean.toString(mc.screen != null && mc.screen.getClass().getName().equals("com.goodcontent.advice.Reader") && !mc.screen.isPauseScreen());
            case "close-leaflet" -> {
                if (mc.screen == null || !mc.screen.getClass().getName().equals("com.goodcontent.advice.Reader")) yield "absent";
                mc.setScreen(null);
                yield "closed";
            }
            case "watch-disconnect" -> {
                watchedConnection = player.connection.getConnection();
                if (!watchedConnection.isConnected()) throw new IllegalStateException("peer not connected");
                watchedPlayer = player.getUUID().toString();
                yield watchedPlayer;
            }
            case "disconnected" -> "still connected";
            case "block" -> Probe.block(mc.level, Probe.pos(args));
            case "season" -> Probe.season(mc.level);
            case "start" -> { frames = new java.util.ArrayList<>(); yield Long.toString(System.nanoTime()); }
            case "finish" -> {
                var captured = frames;
                frames = null;
                try { java.nio.file.Files.write(java.nio.file.Path.of("frames.ns"), captured.stream().map(String::valueOf).toList()); }
                catch (java.io.IOException e) { throw new java.io.UncheckedIOException(e); }
                yield Long.toString(System.nanoTime());
            }
            case "dimension" -> mc.level.dimension().location().toString();
            case "emeralds" -> String.valueOf(player.getInventory().countItem(Items.EMERALD));
            case "open" -> {
                var pos = Probe.pos(args);
                yield mc.gameMode.useItemOn(player, InteractionHand.MAIN_HAND,
                    new BlockHitResult(Vec3.atCenterOf(pos), Direction.UP, pos, false)).name();
            }
            case "count" -> {
                if (!(player.containerMenu instanceof ChestMenu menu)) yield "closed";
                var stack = menu.getSlot(0).getItem();
                yield stack.isEmpty() ? "0" : stack.is(Items.EMERALD) ? String.valueOf(stack.getCount()) : "wrong item";
            }
            case "take" -> {
                if (!(player.containerMenu instanceof ChestMenu menu)) yield "closed";
                mc.gameMode.handleInventoryMouseClick(menu.containerId, 0, 0, ClickType.QUICK_MOVE, player);
                yield "clicked";
            }
            case "close" -> { player.closeContainer(); yield "closed"; }
            case "break" -> String.valueOf(mc.gameMode.startDestroyBlock(Probe.pos(args), Direction.UP));
            case "respawn" -> {
                if (player.isDeadOrDying()) { player.respawn(); mc.setScreen(null); yield "requested"; }
                yield "alive";
            }
            default -> throw new IllegalArgumentException(args[1]);
        });
    }
}
