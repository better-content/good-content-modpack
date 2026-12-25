package com.goodcontent.lineagecheck;

import com.goodcontent.seasonalfoliage.runtime.SeasonalRuntime;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.level.ChunkPos;
import net.minecraftforge.event.level.ChunkEvent;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.common.util.FakePlayerFactory;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.registries.ForgeRegistries;
import sereneseasons.init.ModFertility;

@Mod.EventBusSubscriber(modid="bc_lineage_fixture", value=Dist.DEDICATED_SERVER)
public final class LocalWorld {
    private static volatile ChunkPos watched;
    private static volatile boolean sawUnload;

    @SubscribeEvent public static void unloaded(ChunkEvent.Unload event) {
        if (event.getLevel() instanceof ServerLevel level && level == level.getServer().overworld()
                && event.getChunk().getPos().equals(watched)) sawUnload = true;
    }

    @SubscribeEvent public static void tick(TickEvent.ServerTickEvent event) {
        if (event.phase != TickEvent.Phase.END) return;
        var level = event.getServer().overworld();
        Probe.poll(args -> switch(args[1]) {
            case "season" -> Probe.season(level);
            case "water" -> WaterChecks.check(level, args);
            case "advice" -> AdviceChecks.check(level,args);
            case "watch" -> {
                var pos=Probe.pos(args);
                if (!level.hasChunkAt(pos)) throw new IllegalStateException("not loaded");
                sawUnload=false;
                watched=new ChunkPos(pos);
                yield "watching";
            }
            case "tickets" -> {
                try {
                    var path=java.nio.file.Files.createTempDirectory(java.nio.file.Path.of("."),"tickets-");
                    level.saveDebugReport(path);
                    yield path+" sawUnload="+sawUnload+" held="+level.hasChunkAt(Probe.pos(args));
                } catch (java.io.IOException e) { throw new java.io.UncheckedIOException(e); }
            }
            case "unloaded" -> {
                var pos=Probe.pos(args);
                if (!new ChunkPos(pos).equals(watched)) throw new IllegalStateException("wrong chunk");
                // Don't request block state while waiting for a chunk to leave memory.
                yield String.valueOf(sawUnload && !level.hasChunkAt(pos));
            }
            case "block" -> Probe.block(level, Probe.pos(args));
            case "harvest" -> harvest(level,Probe.pos(args));
            case "fertile" -> String.valueOf(ModFertility.isCropFertile(args[5],level,Probe.pos(args)));
            case "snow" -> {
                var pos=Probe.pos(args);
                yield String.valueOf(level.getBiome(pos).value().shouldSnow(level,pos));
            }
            case "treeWork" -> {
                var budget=SeasonalRuntime.budgetSnapshot();
                var tree=SeasonalRuntime.inspectSnapshot(level,Probe.pos(args));
                yield level.getGameTime()+" "+budget.mutations()+" "+budget.mutationLimit()+" "
                        +budget.inspections()+" "+budget.inspectionLimit()+" "+tree.rootBacklog()+" "
                        +tree.chunkBacklog()+" "+tree.tracked()+" "+tree.queued();
            }
            case "wood" -> {
                var root=Probe.pos(args);
                int leaves=0, branches=0, roots=0;
                for (var p:BlockPos.betweenClosed(root.offset(-11,0,-11),root.offset(11,40,11))) {
                    var id=Probe.block(level,p);
                    if (id.equals("unloaded")) throw new IllegalStateException("missing tree chunk");
                    if (id.equals("dtmidgard:"+args[5]+"_leaves")) leaves++;
                    if (id.equals("dtmidgard:"+args[5]+"_branch")) branches++;
                    if (id.equals("dtmidgard:"+args[5]+"_root")) roots++;
                }
                yield branches+" "+leaves+" "+roots;
            }
            default -> throw new IllegalArgumentException(args[1]);
        });
    }
    private static String harvest(ServerLevel level, BlockPos pos) {
        var player=FakePlayerFactory.getMinecraft(level);
        var cut=ForgeRegistries.ITEMS.getValue(ResourceLocation.fromNamespaceAndPath("seasonal_blooms","cut_cinder_poppy"));
        player.getInventory().clearContent();
        level.getBlockState(pos).randomTick(level,pos,level.random);
        level.getBlockState(pos).use(level,player,InteractionHand.MAIN_HAND,new BlockHitResult(Vec3.atCenterOf(pos),Direction.UP,pos,false));
        int n=player.getInventory().countItem(cut);
        player.getInventory().clearContent();
        return String.valueOf(n);
    }
}
