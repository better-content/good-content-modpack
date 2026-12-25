package com.goodcontent.lineagecheck;

import java.lang.reflect.Field;
import java.util.*;
import net.minecraft.core.BlockPos;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.npc.WanderingTrader;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.crafting.RecipeType;
import net.minecraft.world.item.trading.Merchant;
import net.minecraft.world.item.trading.MerchantOffers;
import net.minecraft.world.phys.AABB;
import net.minecraftforge.common.ForgeHooks;
import net.minecraftforge.registries.ForgeRegistries;

/** Disposable Lineage probe only. No commands, callbacks or time overrides in the shipping mod. */
final class AdviceChecks {
    private static final String AD = "com.goodcontent.advice.";
    private static Field field(Class<?> type, String name) throws ReflectiveOperationException {
        var f = type.getDeclaredField(name);
        f.setAccessible(true);
        return f;
    }
    private static String offers(ServerLevel level, String theme, int start) throws ReflectiveOperationException {
        var ensure = Class.forName("com.goodcontent.spiritshardtrading.trader.WanderingTraderCatalogue")
                .getMethod("ensureThemedOffers", WanderingTrader.class, MerchantOffers.class);
        var seen = new TreeSet<String>();
        for (int i=start; i<start+8; i++) {
            var t = Objects.requireNonNull(EntityType.WANDERING_TRADER.create(level));
            t.setUUID(new UUID(123456789L, i * 0x9e3779b97f4a7c15L));
            t.getPersistentData().putString("spirit_shard_trading:wandering_trader_theme",theme);
            var menu = new MerchantOffers();
            ensure.invoke(null,t,menu);
            if (menu.size() < 13) throw new IllegalStateException("short market: " + menu.size());
            for (var offer : menu) {
                var item=offer.getResult();
                if (item.isEmpty() || offer.getBaseCostA().isEmpty()) throw new IllegalStateException("invalid offer: " + item);
                if (item.getCount()>item.getMaxStackSize()) seen.add("!"+ForgeRegistries.ITEMS.getKey(item.getItem())+"="+item.getCount()+"/"+item.getMaxStackSize());
                seen.add(ForgeRegistries.ITEMS.getKey(item.getItem()).toString());
            }
            var first = menu.get(0);
            first.increaseUses();
            ensure.invoke(null,t,menu);
            if (menu.get(0).getUses()!=1 || !ItemStack.isSameItemSameTags(first.getResult(),menu.get(0).getResult()))
                throw new IllegalStateException("stock changed on reopen");
        }
        return String.join(",",seen);
    }
    static String check(ServerLevel level, String[] args) {
        try {
            if (args[2].equals("offers")) return offers(level,args[3],Integer.parseInt(args[4]));
            if (args[2].equals("limits")) {
                var limits = new ArrayList<String>();
                for (int i=3; i<args.length; i++) {
                    var id=net.minecraft.resources.ResourceLocation.tryParse(args[i]);
                    var item=ForgeRegistries.ITEMS.getValue(id);
                    limits.add(item==null || item.getDefaultInstance().isEmpty() ? "0" : String.valueOf(item.getDefaultInstance().getMaxStackSize()));
                }
                return String.join(",",limits);
            }
            if (args[2].equals("referrals")) {
                var circular=Class.forName(AD+"Circular");
                var dealer=field(circular,"dealer");
                var product=field(circular,"product");
                var entries=new TreeSet<String>();
                for (var edition : circular.getEnumConstants()) if (args[3].equalsIgnoreCase((String)dealer.get(edition)))
                    entries.add((String)product.get(edition));
                return String.join(",",entries);
            }
            if (args[2].equals("sign-recipe")) return Boolean.toString(level.getRecipeManager().byKey(
                    net.minecraft.resources.ResourceLocation.fromNamespaceAndPath("unsolicited_advice","no_soliciting")).isPresent());
            if (args[2].equals("zone")) {
                var type = Class.forName(AD+"Exclusions");
                var get = type.getDeclaredMethod("get",ServerLevel.class);
                var covers = type.getDeclaredMethod("covers",BlockPos.class);
                get.setAccessible(true); covers.setAccessible(true);
                return covers.invoke(get.invoke(null,level),new BlockPos(Integer.parseInt(args[3]),250,448)).toString();
            }
            var p=Objects.requireNonNull(level.getServer().getPlayerList().getPlayerByName(args[3]));
            var online=(Map<?,?>)field(Class.forName(AD+"Visits"),"online").get(null);
            var customer=Objects.requireNonNull(online.get(p.getUUID()),"customer not loaded");
            var type=customer.getClass();
            var active=field(type,"active");
            var quiet=field(type,"quiet");
            var history=(CompoundTag)field(type,"history").get(customer);
            return switch (args[2]) {
                case "advance" -> {
                    if (field(type,"busy").getBoolean(customer) || field(type,"pending").get(customer)!=null)
                        throw new IllegalStateException("visit outstanding");
                    active.setLong(customer,Math.max(active.getLong(customer),quiet.getLong(customer)));
                    yield "ready";
                }
                case "status" -> {
                    var safe=Class.forName(AD+"Visits").getDeclaredMethod("safe",ServerPlayer.class,type);
                    safe.setAccessible(true);
                    var visitors=level.getEntities(p,new AABB(p.blockPosition()).inflate(64),
                            mob -> mob.isAlive() && mob.getClass().getName().equals(AD+"Runner"));
                    var state = new StringBuilder().append("active=").append(active.getLong(customer))
                            .append(" quiet=").append(quiet.getLong(customer)).append(" pending=").append(field(type,"pending").get(customer))
                            .append(" busy=").append(field(type,"busy").get(customer)).append(" safe=").append(safe.invoke(null,p,customer))
                            .append(" tickMs=").append(level.getServer().getAverageTickTime());
                    for (var r : visitors) state.append(" runner=").append(r.getId()).append(" distance=").append(r.distanceTo(p))
                            .append(" age=").append(r.tickCount);
                    yield state.toString();
                }
                case "pending" -> String.valueOf(field(type,"pending").get(customer));
                case "busy" -> field(type,"busy").get(customer).toString();
                case "delivered" -> Boolean.toString(history.getLong(args[4])>active.getLong(customer));
                case "suspended" -> Boolean.toString(history.getLong("Until")>System.currentTimeMillis());
                case "fuel" -> Integer.toString(ForgeHooks.getBurnTime(p.getMainHandItem(),RecipeType.SMELTING));
                case "strike" -> {
                    var list=level.getEntities(p,new AABB(p.blockPosition()).inflate(60),
                            mob -> mob.isAlive() && mob.getClass().getName().equals(AD+"Runner"));
                    if (list.isEmpty()) yield "waiting";
                    if (list.size()!=1 || list.get(0) instanceof Merchant) throw new IllegalStateException("wrong representative");
                    yield list.get(0).hurt(p.damageSources().playerAttack(p),1000) ? "hit" : "waiting";
                }
                default -> throw new IllegalArgumentException(args[2]);
            };
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e.getCause()==null?e:e.getCause()); }
    }
}
