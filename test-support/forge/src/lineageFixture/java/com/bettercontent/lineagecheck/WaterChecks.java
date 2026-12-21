package com.bettercontent.lineagecheck;

import com.mojang.authlib.GameProfile;
import java.util.BitSet;
import java.util.UUID;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.alchemy.PotionUtils;
import net.minecraft.world.item.alchemy.Potions;
import net.minecraft.world.level.GameType;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.DispenserBlock;
import net.minecraft.world.level.block.entity.DispenserBlockEntity;
import net.minecraft.world.level.material.FlowingFluid;
import net.minecraftforge.fluids.FluidStack;
import net.minecraftforge.fluids.capability.IFluidHandler;
import net.minecraft.world.level.material.Fluids;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import net.minecraftforge.common.capabilities.Capability;
import net.minecraftforge.common.util.FakePlayerFactory;
import net.minecraftforge.registries.ForgeRegistries;

/** Destructive probes for an instrumented, disposable server only. */
final class WaterChecks {
    private static final InteractionHand HAND = InteractionHand.MAIN_HAND;

    static String check(ServerLevel overworld, String[] args) {
        var level = args.length > 6 && args[6].equals("nether") ? overworld.getServer().getLevel(Level.NETHER) : overworld;
        BlockPos p = Probe.pos(args);
        if (level == null || !level.hasChunkAt(p)) throw new IllegalStateException("unloaded");
        try {
            return switch (args[5]) {
                case "ocean" -> Boolean.toString(level.getChunkAt(p).getNoiseBiome(p.getX()>>2,p.getY()>>2,p.getZ()>>2)
                        .is(net.minecraft.tags.BiomeTags.IS_OCEAN));
                case "mask" -> {
                    var chunk = level.getChunkAt(p);
                    BitSet bits = (BitSet) chunk.getClass().getMethod("bettercontent$renewal").invoke(chunk);
                    if (bits == null) yield "empty";
                    int i = bits.length() - 1;
                    yield bits.cardinality()+" "+bits.hashCode()+" "+(chunk.getPos().getMinBlockX()+(i&15))+" "
                            +(chunk.getMinBuildHeight()+(i>>>8))+" "+(chunk.getPos().getMinBlockZ()+((i>>>4)&15));
                }
                case "source" -> {
                    var fluid = level.getFluidState(p);
                    yield fluid.isSource() ? "source" : fluid.is(Fluids.FLOWING_WATER) && fluid.getValue(FlowingFluid.FALLING)
                            ? "falling" : "other";
                }
                case "pump" -> pump(level,p);
                case "dispenser" -> dispenser(level,p);
                case "transfer" -> transfer(level,p);
                case "renew", "single", "unsupported" -> {
                    // Hold the same support and neighbor arrangement at every test destination.
                    level.setBlock(p.below(), Blocks.STONE.defaultBlockState(), 2);
                    level.setBlock(p.above(), Blocks.AIR.defaultBlockState(), 2);
                    for (Direction d : Direction.Plane.HORIZONTAL)
                        level.setBlock(p.relative(d), (d.getAxis()==Direction.Axis.X ? Blocks.WATER : Blocks.STONE).defaultBlockState(), 2);
                    if (args[5].equals("single")) level.setBlock(p.west(), Blocks.STONE.defaultBlockState(), 2);
                    if (args[5].equals("unsupported")) level.setBlock(p.below(), Blocks.AIR.defaultBlockState(), 2);
                    level.setBlock(p, Fluids.FLOWING_WATER.getFlowing(7, false).createLegacyBlock(), 2);
                    level.getFluidState(p).tick(level,p);
                    yield level.getFluidState(p).isSource() ? "source" : "finite";
                }
                case "collect" -> collector(level,p);
                case "bottles" -> bottles(level,p);
                default -> throw new IllegalArgumentException(args[5]);
            };
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    }

    private static ServerPlayer player(ServerLevel level, BlockPos p, String name) {
        var player = FakePlayerFactory.get(level, new GameProfile(UUID.randomUUID(), name));
        player.setGameMode(GameType.SURVIVAL);
        player.moveTo(p.getX()+0.5,p.getY()+1,p.getZ()+0.5,0,90);
        return player;
    }

    private static String collector(ServerLevel level, BlockPos p) throws ReflectiveOperationException {
        var first = player(level,p,"RainA");
        var other = player(level,p,"RainB");
        var block = ForgeRegistries.BLOCKS.getValue(ResourceLocation.fromNamespaceAndPath("better_drinking_water","rain_collector"));
        var prop = (net.minecraft.world.level.block.state.properties.IntegerProperty) block.getStateDefinition().getProperty("level");
        var full = block.defaultBlockState().setValue(prop,4);
        var hit = new BlockHitResult(Vec3.atCenterOf(p),Direction.UP,p,false);
        String cap = "dev.ghen.thirst.foundation.common.capability.";
        var key = (Capability<?>) Class.forName(cap+"ModCapabilities").getField("PLAYER_THIRST").get(null);
        var thirst = first.getCapability(key).resolve().orElseThrow();
        Class<?> api = Class.forName(cap+"IThirst");
        api.getMethod("setThirst",int.class).invoke(thirst,19);
        api.getMethod("setQuenched",int.class).invoke(thirst,0);
        level.setBlock(p,full,3);
        first.setItemInHand(HAND,ItemStack.EMPTY);
        full.use(level,first,HAND,hit);
        if (!api.getMethod("getThirst").invoke(thirst).equals(20) || level.getBlockState(p).getValue(prop)!=3)
            throw new IllegalStateException("full collector sip");
        for (int i=2;i>=0;i--) {
            other.setItemInHand(HAND,new ItemStack(Items.GLASS_BOTTLE));
            level.getBlockState(p).use(level,other,HAND,hit);
            if (PotionUtils.getPotion(other.getMainHandItem())!=Potions.WATER || level.getBlockState(p).getValue(prop)!=i)
                throw new IllegalStateException("shared charge "+i);
        }
        other.setItemInHand(HAND,new ItemStack(Items.GLASS_BOTTLE));
        level.getBlockState(p).use(level,other,HAND,hit);
        if (!other.getMainHandItem().is(Items.GLASS_BOTTLE)) throw new IllegalStateException("empty fill");
        level.setBlock(p,full,3);
        full.use(level,other,HAND,hit);
        if (level.getBlockState(p).getValue(prop)!=3 || !other.gameMode.destroyBlock(p) || !level.isEmptyBlock(p))
            throw new IllegalStateException("partial break");
        level.setBlock(p,full,3);
        if (!first.gameMode.destroyBlock(p) || !level.getFluidState(p).is(Fluids.WATER))
            throw new IllegalStateException("full break");
        return "ok";
    }

    private static String pump(ServerLevel level, BlockPos p) throws ReflectiveOperationException {
        level.setBlock(p.below(),Blocks.STONE.defaultBlockState(),2);
        for (BlockPos at : new BlockPos[]{p,p.west(),p.east()}) level.setBlock(at,Blocks.WATER.defaultBlockState(),2);
        Class<?> face = Class.forName("net.createmod.catnip.math.BlockFace");
        Class<?> pipe = Class.forName("com.simibubi.create.content.fluids.OpenEndedPipe");
        var endpoint = pipe.getConstructor(face).newInstance(face.getConstructor(BlockPos.class,Direction.class)
                .newInstance(p.above(),Direction.DOWN));
        pipe.getMethod("manageSource",Level.class).invoke(endpoint,level);
        var opt = (net.minecraftforge.common.util.LazyOptional<?>) pipe.getMethod("provideHandler").invoke(endpoint);
        var handler = (IFluidHandler) opt.resolve().orElseThrow();
        var simulated = handler.drain(1000,IFluidHandler.FluidAction.SIMULATE);
        if (simulated.getAmount()!=1000 || !level.getFluidState(p).isSource()) throw new IllegalStateException("simulation");
        var drawn = handler.drain(1000,IFluidHandler.FluidAction.EXECUTE);
        if (drawn.getFluid()!=Fluids.WATER || drawn.getAmount()!=1000 || level.getFluidState(p).isSource())
            throw new IllegalStateException("Create pump failed to debit");
        if (!handler.drain(1000,IFluidHandler.FluidAction.EXECUTE).isEmpty()) throw new IllegalStateException("double drain");
        return "ok";
    }

    private static String dispenser(ServerLevel level, BlockPos p) {
        var state = Blocks.DISPENSER.defaultBlockState().setValue(DispenserBlock.FACING,Direction.DOWN);
        level.setBlock(p.above(),state,3);
        var inventory = (DispenserBlockEntity) level.getBlockEntity(p.above());
        int drained=0;
        for (int i=0;i<100;i++) {
            level.setBlock(p,Blocks.WATER.defaultBlockState(),2);
            inventory.setItem(0,new ItemStack(Items.GLASS_BOTTLE));
            state.tick(level,p.above(),level.random);
            if (PotionUtils.getPotion(inventory.getItem(0))!=Potions.WATER) throw new IllegalStateException("dispense "+i);
            if (!level.getFluidState(p).isSource()) drained++;
        }
        return Integer.toString(drained);
    }

    // Measure conversion routes separately: they are not source-block pickups.
    private static String transfer(ServerLevel level, BlockPos p) throws ReflectiveOperationException {
        var user = player(level,p,"Transfer");
        level.setBlock(p,Blocks.WATER.defaultBlockState(),2);
        user.setItemInHand(HAND,new ItemStack(Items.GLASS_BOTTLE));
        var water = Items.GLASS_BOTTLE.use(level,user,HAND).getObject();
        if (PotionUtils.getPotion(water)!=Potions.WATER) throw new IllegalStateException("sample");
        var emptying = Class.forName("com.simibubi.create.content.fluids.transfer.GenericItemEmptying");
        var pair = emptying.getMethod("emptyItem",Level.class,ItemStack.class,boolean.class).invoke(null,level,water.copy(),false);
        var fluid = (FluidStack) pair.getClass().getMethod("getFirst").invoke(pair);
        level.setBlock(p,Blocks.CAULDRON.defaultBlockState(),3);
        var hit = new BlockHitResult(Vec3.atCenterOf(p),Direction.UP,p,false);
        for (int i=0;i<3;i++) {
            user.setItemInHand(HAND,water.copy());
            level.getBlockState(p).use(level,user,HAND,hit);
        }
        user.setItemInHand(HAND,new ItemStack(Items.BUCKET));
        level.getBlockState(p).use(level,user,HAND,hit);
        return "waterMB="+(fluid.getFluid()==Fluids.WATER ? fluid.getAmount() : 0)+" cauldronBucket="+user.getMainHandItem().is(Items.WATER_BUCKET);
    }

    private static String bottles(ServerLevel level, BlockPos p) {
        var user = player(level,p,"WaterProbe");
        level.setBlock(p.above(),Blocks.AIR.defaultBlockState(),2);
        level.setBlock(p.above(2),Blocks.AIR.defaultBlockState(),2);
        int drained=0;
        for (int i=0;i<100;i++) {
            level.setBlock(p,Blocks.WATER.defaultBlockState(),2);
            user.setItemInHand(HAND,new ItemStack(Items.GLASS_BOTTLE));
            var result=Items.GLASS_BOTTLE.use(level,user,HAND);
            if (PotionUtils.getPotion(result.getObject())!=Potions.WATER) throw new IllegalStateException("bottle failed "+i);
            if (!level.getFluidState(p).isSource()) drained++;
        }
        level.setBlock(p,Blocks.WATER.defaultBlockState(),2);
        user.setItemInHand(HAND,new ItemStack(Items.BUCKET));
        var result=Items.BUCKET.use(level,user,HAND);
        if (!result.getObject().is(Items.WATER_BUCKET) || level.getFluidState(p).isSource())
            throw new IllegalStateException("bucket failed");
        return Integer.toString(drained);
    }
}
