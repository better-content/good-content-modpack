package com.bettercontent.lineagecheck;

import net.minecraft.core.BlockPos;
import net.minecraft.world.level.Level;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.registries.ForgeRegistries;
import sereneseasons.api.season.SeasonHelper;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.function.Function;

/** Local, single-request mailbox per disposable process. No network channel. */
@Mod("bc_lineage_fixture")
public final class Probe {
    static final Path REQUEST = Path.of("lineage.request");
    static final Path RESPONSE = Path.of("lineage.response");
    static void poll(Function<String[], String> action) {
        if (!Files.exists(REQUEST)) return;
        try {
            String[] request = Files.readString(REQUEST).strip().split(" ");
            Files.delete(REQUEST);
            String reply;
            try { reply = action.apply(request); }
            catch (RuntimeException error) { reply = "ERROR " + error; }
            Path tmp = Path.of("lineage.tmp");
            Files.writeString(tmp, request[0]+" "+reply);
            Files.move(tmp, RESPONSE, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException failure) { throw new UncheckedIOException(failure); }
    }
    static BlockPos pos(String[] args) {
        return new BlockPos(Integer.parseInt(args[2]),Integer.parseInt(args[3]),Integer.parseInt(args[4]));
    }
    static String block(Level level, BlockPos pos) {
        if (!level.hasChunkAt(pos)) return "unloaded";
        return String.valueOf(ForgeRegistries.BLOCKS.getKey(level.getBlockState(pos).getBlock()));
    }
    static String season(Level level) { return SeasonHelper.getSeasonState(level).getSubSeason().name(); }
}
