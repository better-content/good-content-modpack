// priority: 50
// Generated from scripts/loot/rewards.json. Exact IDs only; the progression filters run separately.
// These supplements run after Forge additions, not in the raw tables shared with mob backpacks.
LootJS.modifiers(event => {
    function roll(ctx, probability, total, choices) {
        const random = ctx.getRandom()
        if (probability < 1 && random.nextFloat() >= probability) return
        let ticket = random.nextInt(total)
        for (let i = 0; i < choices.length; ++i) {
            const option = choices[i]
            ticket -= option[3]
            if (ticket < 0) {
                const count = option[1] === option[2] ? option[1] : option[1] + random.nextInt(option[2] - option[1] + 1)
                ctx.getLoot().add(Item.of(option[0], count))
                return
            }
        }
    }
    const field = Java.loadClass('com.goodcontent.partaffixes.FieldLoot')
    function fieldSite(id, tools, toolRate, partRate, reagentRate) {
        event.addLootTableModifier(id).apply(ctx => {
            const loot = ctx.getLoot()
            if (!field.prepare(ctx.getLevel(), loot)) return
            const random = ctx.getRandom()
            let targets = tools.join(',')
            if (random.nextFloat() < toolRate) {
                const id = tools[random.nextInt(tools.length)]
                const tool = field.tool(random, id)
                if (!tool.isEmpty()) {
                    loot.add(tool)
                    targets = id
                }
            }
            if (random.nextFloat() < partRate) {
                const count = partRate === 1 && random.nextFloat() < 0.25 ? 2 : 1
                for (let i = 0; i < count; ++i) {
                    const part = field.part(random, targets)
                    if (!part.isEmpty()) loot.add(part)
                }
            }
            if (random.nextFloat() < reagentRate) loot.add(field.reagent(random))
        })
    }
    function generalEquipment(rate, surfaceOnly) {
        return function addFieldEquipment(ctx) {
            if (surfaceOnly && !field.isOverworld(ctx.getLevel())) return
            const random = ctx.getRandom()
            const loot = ctx.getLoot()
            for (const id of fieldTools) {
                // Don't crowd an existing prize out of a full single chest or barrel.
                if (surfaceOnly && loot.size() >= 27) return
                if (random.nextFloat() >= rate) continue
                const tool = field.tool(random, id)
                if (!tool.isEmpty()) loot.add(tool)
            }
            // Starcatcher 5.0 supplies the basic hook and bobber. Wear 13–25 of 128 uses.
            if ((!surfaceOnly || loot.size() < 27) && random.nextFloat() < rate) {
                const rod = Item.of('starcatcher:starcatcher_rod', 1, '{Damage:' + (13 + random.nextInt(13)) + '}')
                if (!rod.isEmpty()) loot.add(rod)
            }
            // Fired bowls, already filled to the same purity as the campfire recipe.
            if ((!surfaceOnly || loot.size() < 27) && random.nextFloat() < rate) {
                loot.add(Item.of('thirst:terracotta_water_bowl', 1 + random.nextInt(4), '{Purity:3}'))
            }
            if (!surfaceOnly) field.addGeneralParts(random, rate, loot)
        }
    }
    event.addLootTableModifier(
        "aether:chests/dungeon/bronze/bronze_dungeon",
        "aether:chests/dungeon/bronze/bronze_dungeon_reward",
        "aether:chests/dungeon/gold/gold_dungeon_reward",
        "aether:chests/dungeon/silver/silver_dungeon",
        "aether:chests/dungeon/silver/silver_dungeon_reward",
        "aether:chests/ruined_portal",
        "alexscaves:chests/abyssal_ruins",
        "alexscaves:chests/caveman_house",
        "alexscaves:chests/forlorn_ruins",
        "alexscaves:chests/gingerbread_town",
        "alexscaves:chests/licowitch_tower",
        "alexscaves:chests/licowitch_tower_secret",
        "alexscaves:chests/magnetic_ruins",
        "alexscaves:chests/toxic_ruins",
        "alexscaves:chests/underground_cabin_abyssal_chasm",
        "alexscaves:chests/underground_cabin_candy_cavity",
        "alexscaves:chests/underground_cabin_forlorn_hollows",
        "alexscaves:chests/underground_cabin_magnetic_caves",
        "alexscaves:chests/underground_cabin_primordial_caves",
        "alexscaves:chests/underground_cabin_toxic_caves",
        "alexscaves:chests/witch_hut",
        "artifacts:chests/campsite_barrel",
        "artifacts:chests/campsite_chest",
        "good_content:expeditions/beach_command",
        "good_content:expeditions/challenge_tower",
        "good_content:expeditions/coven_post",
        "good_content:expeditions/dungeon_core",
        "good_content:expeditions/garrison",
        "good_content:expeditions/lab_reserve",
        "good_content:expeditions/lookout",
        "good_content:expeditions/monastery_reliquary",
        "good_content:expeditions/ocean_mothership"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "good_content:expeditions/osprey",
        "good_content:expeditions/ossuary",
        "good_content:expeditions/penitentiary",
        "good_content:expeditions/trapped_monolith",
        "good_content:expeditions/village_trade",
        "good_content:expeditions/void_archive",
        "good_content:expeditions/void_workshop",
        "good_content:expeditions/watch_library",
        "good_content:expeditions/watchtower",
        "good_content:expeditions/wilden_den",
        "bloodmagic:chests/mines/decent_loot",
        "bloodmagic:chests/mines/food_loot",
        "bloodmagic:chests/mines/mine_key_loot",
        "bloodmagic:chests/mines/ore_loot",
        "bloodmagic:chests/simple_dungeon/bastion",
        "bloodmagic:chests/simple_dungeon/crypt",
        "bloodmagic:chests/simple_dungeon/entrance_chest",
        "bloodmagic:chests/simple_dungeon/farm_parts",
        "bloodmagic:chests/simple_dungeon/farm_tools",
        "bloodmagic:chests/simple_dungeon/food",
        "bloodmagic:chests/simple_dungeon/library",
        "bloodmagic:chests/simple_dungeon/nether",
        "bloodmagic:chests/simple_dungeon/potion_ingredients",
        "bloodmagic:chests/simple_dungeon/simple_armoury",
        "bloodmagic:chests/simple_dungeon/simple_blacksmith",
        "bloodmagic:chests/standard_dungeon/decent_alchemy",
        "bloodmagic:chests/standard_dungeon/decent_loot",
        "bloodmagic:chests/standard_dungeon/enchanting_loot",
        "bloodmagic:chests/standard_dungeon/great_loot",
        "bloodmagic:chests/standard_dungeon/mines_key",
        "bloodmagic:chests/standard_dungeon/poor_loot",
        "bloodmagic:chests/standard_dungeon/strong_alchemy"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "fallout_wastelands_:chests/ammotier_1",
        "fallout_wastelands_:chests/bo_stier_1",
        "fallout_wastelands_:chests/cannibaltier_1",
        "fallout_wastelands_:chests/civiliantier_1",
        "fallout_wastelands_:chests/factorytier_1",
        "fallout_wastelands_:chests/foodtier_1",
        "fallout_wastelands_:chests/hospitaltier_1",
        "fallout_wastelands_:chests/industrialtier_1",
        "fallout_wastelands_:chests/lobocheststier_1",
        "fallout_wastelands_:chests/militarytier_1",
        "fallout_wastelands_:chests/militarytier_2",
        "fallout_wastelands_:chests/militarytier_3",
        "fallout_wastelands_:chests/raider",
        "fallout_wastelands_:chests/raiderchest",
        "fallout_wastelands_:chests/raidertier_1",
        "fallout_wastelands_:chests/scavangertier_1",
        "fallout_wastelands_:chests/sciencetier_1",
        "fallout_wastelands_:chests/scraptier_1",
        "fallout_wastelands_:chests/trashtier_1",
        "goety:chests/assembly_treasure",
        "goety:chests/crypt_book",
        "goety:chests/crypt_loot",
        "goety:chests/crypt_tomb",
        "goety:chests/crypt_urn",
        "goety:chests/dark_manor_apothecary",
        "goety:chests/dark_manor_attic",
        "goety:chests/dark_manor_clutter",
        "goety:chests/dark_manor_loom",
        "goety:chests/dark_manor_treasure",
        "goety:chests/graveyard_loot",
        "goety:chests/graveyard_treasure",
        "goety:chests/ruined_monastery_alchemy"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "goety:chests/ruined_monastery_clutter",
        "goety:chests/ruined_monastery_crypt",
        "goety:chests/ruined_monastery_loot",
        "goety:chests/shack_attic",
        "goety:chests/shack_basement",
        "goety:chests/shack_book",
        "goety:chests/shack_loot",
        "goety:chests/shack_potion",
        "goety:chests/shack_treasure",
        "goety:chests/shrine_loot",
        "goety:chests/shrine_treasure",
        "goety:chests/sorcerous_keep_barrel",
        "goety:chests/sorcerous_keep_loom",
        "goety:chests/sorcerous_keep_loot",
        "goety:chests/sorcerous_keep_treasure",
        "goety:chests/spider_den_loot",
        "goety:chests/spider_den_sac",
        "goety:chests/spider_den_treasure",
        "hexerei:chests/courier_package",
        "hexerei:chests/dark_coven_basic",
        "hexerei:chests/dark_coven_coffer",
        "hexerei:chests/nature_coven_coffer",
        "hexerei:chests/nature_coven_crow",
        "hexerei:chests/nature_coven_herbs",
        "lootr:chests/elytra",
        "minecraft:chests/abandoned_mineshaft",
        "minecraft:chests/ancient_city",
        "minecraft:chests/ancient_city_ice_box",
        "minecraft:chests/basic_chest",
        "minecraft:chests/bastion_bridge",
        "minecraft:chests/bastion_hoglin_stable",
        "minecraft:chests/bastion_other"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "minecraft:chests/bastion_treasure",
        "minecraft:chests/buried_treasure",
        "minecraft:chests/chest_level_1",
        "minecraft:chests/chest_level_2",
        "minecraft:chests/chest_level_3",
        "minecraft:chests/desert_pyramid",
        "minecraft:chests/end_city_treasure",
        "minecraft:chests/farm_drop",
        "minecraft:chests/firewell_d",
        "minecraft:chests/igloo_chest",
        "minecraft:chests/jungle_temple",
        "minecraft:chests/nether_bridge",
        "minecraft:chests/pillager_outpost",
        "minecraft:chests/ruined_portal",
        "minecraft:chests/shater",
        "minecraft:chests/shipwreck_map",
        "minecraft:chests/shipwreck_supply",
        "minecraft:chests/shipwreck_treasure",
        "minecraft:chests/simple_dungeon",
        "minecraft:chests/spawn_bonus_chest",
        "minecraft:chests/stronghold_corridor",
        "minecraft:chests/stronghold_crossing",
        "minecraft:chests/stronghold_library",
        "minecraft:chests/underwater_ruin_big",
        "minecraft:chests/underwater_ruin_small",
        "minecraft:chests/village/village_butcher",
        "minecraft:chests/village/village_cartographer",
        "minecraft:chests/village/village_desert_house",
        "minecraft:chests/village/village_fisher",
        "minecraft:chests/village/village_fletcher",
        "minecraft:chests/village/village_mason",
        "minecraft:chests/village/village_plains_house"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "minecraft:chests/village/village_savanna_house",
        "minecraft:chests/village/village_shepherd",
        "minecraft:chests/village/village_snowy_house",
        "minecraft:chests/village/village_taiga_house",
        "minecraft:chests/village/village_tannery",
        "minecraft:chests/village/village_temple",
        "minecraft:chests/woodland_mansion",
        "pneumaticcraft:chests/mechanic_house",
        "savage_and_ravage:chests/enclosure",
        "takesapillage:chests/bastille/center",
        "takesapillage:chests/bastille/church",
        "takesapillage:chests/bastille/farm",
        "takesapillage:chests/bastille/gallows",
        "takesapillage:chests/bastille/graveyard",
        "the_deep_void:chests/cult_temple",
        "the_deep_void:chests/hunter_cabin",
        "the_deep_void:chests/void_chest_common",
        "the_deep_void:chests/void_chest_treasure",
        "twilightforest:chests/aurora_cache",
        "twilightforest:chests/aurora_room",
        "twilightforest:chests/basement",
        "twilightforest:chests/darktower_boss",
        "twilightforest:chests/darktower_cache",
        "twilightforest:chests/darktower_key",
        "twilightforest:chests/fancy_well",
        "twilightforest:chests/foundation_basement",
        "twilightforest:chests/graveyard",
        "twilightforest:chests/hedge_maze",
        "twilightforest:chests/hill_1",
        "twilightforest:chests/hill_2",
        "twilightforest:chests/hill_3",
        "twilightforest:chests/labyrinth_dead_end"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier(
        "twilightforest:chests/labyrinth_room",
        "twilightforest:chests/labyrinth_vault",
        "twilightforest:chests/labyrinth_vault_jackpot",
        "twilightforest:chests/quest_grove_dropper",
        "twilightforest:chests/stronghold_boss",
        "twilightforest:chests/stronghold_cache",
        "twilightforest:chests/stronghold_room",
        "twilightforest:chests/tower_library",
        "twilightforest:chests/tower_room",
        "twilightforest:chests/tree_cache",
        "twilightforest:chests/troll_garden",
        "twilightforest:chests/troll_vault",
        "twilightforest:chests/troll_vault_with_lamp",
        "twilightforest:chests/well",
        "wares:chests/village/desert_warehouse",
        "wares:chests/village/plains_warehouse",
        "wares:chests/village/savanna_warehouse",
        "wares:chests/village/snowy_warehouse",
        "wares:chests/village/taiga_warehouse",
        "wythers:chests/village/forest_ruins_big_house"
    )
        .removeLoot('part_affixes:affixed_part_cache')
        .removeLoot('part_affixes:recasting_flux')
        .removeLoot('part_affixes:shearing_flux')
        .removeLoot('part_affixes:grafting_flux')
        .removeLoot('part_affixes:ruinous_flux')
    event.addLootTableModifier('bloodmagic:chests/mines/smithy_loot').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('bloodmagic:chests/standard_dungeon/decent_smithy').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('goety:chests/blacksmith_loot').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('goety:chests/blacksmith_treasure').apply(ctx => {
        roll(ctx, 1, 7, [["goety:jade", 1, 2, 2], ["minecraft:copper_ingot", 2, 4, 3], ["minecraft:emerald", 1, 2, 2]])
        roll(ctx, 0.055, 1, [["relics:rage_glove", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/abandoned_mineshaft').apply(ctx => {
        roll(ctx, 0.6, 9, [["minecraft:rail", 7, 12, 4], ["minecraft:powered_rail", 2, 3, 1], ["minecraft:torch", 6, 12, 2], ["minecraft:coal", 4, 7, 2]])
    })
    event.addLootTableModifier('minecraft:chests/ancient_city').apply(ctx => {
        roll(ctx, 0.4, 3, [["minecraft:echo_shard", 1, 1, 1], ["minecraft:experience_bottle", 2, 4, 1], ["minecraft:amethyst_shard", 3, 6, 1]])
        roll(ctx, 0.015, 1, [["relics:shadow_glaive", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/ancient_city_ice_box').apply(ctx => {
        roll(ctx, 1, 4, [["farmersdelight:hot_cocoa", 1, 1, 1], ["farmersdelight:apple_cider", 1, 1, 1], ["heat_pipes:dried_mutton", 2, 4, 1], ["minecraft:charcoal", 5, 8, 1]])
    })
    event.addLootTableModifier('minecraft:chests/bastion_bridge').apply(ctx => {
        roll(ctx, 0.09, 5, [["relics:bastion_ring", 1, 1, 3], ["relics:blazing_flask", 1, 1, 1], ["relics:space_dissector", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/bastion_hoglin_stable').apply(ctx => {
        roll(ctx, 0.6, 7, [["minecraft:gold_nugget", 6, 12, 3], ["minecraft:leather", 2, 4, 2], ["minecraft:cooked_porkchop", 2, 4, 2]])
    })
    event.addLootTableModifier('minecraft:chests/bastion_other').apply(ctx => {
        roll(ctx, 0.4, 7, [["minecraft:gold_nugget", 6, 12, 3], ["minecraft:leather", 2, 4, 2], ["minecraft:cooked_porkchop", 2, 4, 2]])
    })
    event.addLootTableModifier('minecraft:chests/bastion_treasure').apply(ctx => {
        roll(ctx, 1, 7, [["minecraft:emerald", 1, 3, 2], ["minecraft:gold_ingot", 1, 2, 2], ["minecraft:amethyst_shard", 3, 5, 2], ["minecraft:experience_bottle", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/buried_treasure').apply(ctx => {
        roll(ctx, 1, 3, [["minecraft:gold_ingot", 1, 2, 1], ["minecraft:prismarine_crystals", 4, 7, 1], ["minecraft:nautilus_shell", 1, 1, 1]])
        roll(ctx, 0.12, 2, [["artifacts:lucky_scarf", 1, 1, 1], ["relics:amphibian_boot", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/desert_pyramid').apply(ctx => {
        roll(ctx, 0.24, 7, [["minecraft:emerald", 1, 3, 2], ["minecraft:gold_ingot", 1, 2, 2], ["minecraft:amethyst_shard", 3, 5, 2], ["minecraft:experience_bottle", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/end_city_treasure').apply(ctx => {
        roll(ctx, 0.027, 4, [["relics:enders_hand", 1, 1, 1], ["relics:shadow_glaive", 1, 1, 1], ["relics:elytra_booster", 1, 1, 1], ["relics:chorus_inhibitor", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/jungle_temple').apply(ctx => {
        roll(ctx, 1, 3, [["minecraft:cocoa_beans", 4, 8, 1], ["minecraft:emerald", 2, 3, 1], ["minecraft:bamboo", 5, 9, 1]])
    })
    event.addLootTableModifier('minecraft:chests/nether_bridge').apply(ctx => {
        roll(ctx, 0.7, 5, [["minecraft:fire_charge", 2, 4, 1], ["minecraft:magma_cream", 1, 2, 1], ["minecraft:crying_obsidian", 1, 2, 1], ["minecraft:gold_nugget", 5, 10, 2]])
    })
    event.addLootTableModifier('minecraft:chests/pillager_outpost').apply(ctx => {
        roll(ctx, 0.35, 5, [["heat_pipes:dried_porkchop", 2, 4, 2], ["minecraft:baked_potato", 3, 6, 2], ["farmersdelight:bacon_sandwich", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/ruined_portal').apply(ctx => {
        roll(ctx, 0.6, 7, [["minecraft:flint", 3, 6, 2], ["kubejs:bronze_nugget", 6, 12, 2], ["minecraft:obsidian", 1, 1, 2], ["minecraft:fire_charge", 1, 3, 1]])
    })
    event.addLootTableModifier('minecraft:chests/shipwreck_supply').apply(ctx => {
        roll(ctx, 1, 6, [["heat_pipes:dried_cod", 3, 5, 3], ["heat_pipes:dried_salmon", 2, 4, 2], ["minecraft:dried_kelp", 5, 9, 1]])
        roll(ctx, 0.45, 5, [["farmersdelight:rope", 3, 6, 3], ["minecraft:string", 4, 8, 1], ["minecraft:leather", 2, 3, 1]])
    })
    event.addLootTableModifier('minecraft:chests/shipwreck_treasure').apply(ctx => {
        roll(ctx, 1, 3, [["minecraft:gold_ingot", 1, 2, 1], ["minecraft:prismarine_crystals", 4, 7, 1], ["minecraft:nautilus_shell", 1, 1, 1]])
        roll(ctx, 0.11, 2, [["relics:amphibian_boot", 1, 1, 1], ["relics:jellyfish_necklace", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/simple_dungeon').apply(ctx => {
        roll(ctx, 0.36, 7, [["minecraft:torch", 6, 12, 4], ["minecraft:lantern", 1, 1, 2], ["minecraft:coal", 3, 5, 1]])
        roll(ctx, 0.012, 2, [["artifacts:night_vision_goggles", 1, 1, 1], ["artifacts:panic_necklace", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/spawn_bonus_chest').apply(ctx => {
        roll(ctx, 1, 7, [["minecraft:torch", 6, 12, 4], ["minecraft:lantern", 1, 1, 2], ["minecraft:coal", 3, 5, 1]])
        roll(ctx, 1, 4, [["heat_pipes:dried_beef", 2, 4, 1], ["heat_pipes:dried_chicken", 2, 4, 1], ["farmersdelight:egg_sandwich", 1, 1, 1], ["minecraft:bread", 2, 4, 1]])
    })
    event.addLootTableModifier('minecraft:chests/stronghold_corridor').apply(ctx => {
        roll(ctx, 0.5, 8, [["minecraft:paper", 4, 9, 3], ["minecraft:book", 1, 2, 2], ["minecraft:ink_sac", 2, 4, 2], ["minecraft:feather", 2, 4, 1]])
    })
    event.addLootTableModifier('minecraft:chests/stronghold_crossing').apply(ctx => {
        roll(ctx, 0.58, 6, [["heat_pipes:dried_cod", 3, 5, 3], ["heat_pipes:dried_salmon", 2, 4, 2], ["minecraft:dried_kelp", 5, 9, 1]])
    })
    event.addLootTableModifier('minecraft:chests/stronghold_library').apply(ctx => {
        roll(ctx, 0.6, 3, [["minecraft:book", 2, 4, 1], ["minecraft:lapis_lazuli", 3, 6, 1], ["minecraft:experience_bottle", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/underwater_ruin_big').apply(ctx => {
        roll(ctx, 1, 6, [["minecraft:dried_kelp", 4, 7, 3], ["minecraft:prismarine_shard", 2, 5, 2], ["minecraft:glass_bottle", 1, 3, 1]])
        roll(ctx, 0.038, 5, [["artifacts:snorkel", 1, 1, 2], ["artifacts:charm_of_sinking", 1, 1, 2], ["relics:aqua_walker", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/underwater_ruin_small').apply(ctx => {
        roll(ctx, 1, 6, [["minecraft:dried_kelp", 4, 7, 3], ["minecraft:prismarine_shard", 2, 5, 2], ["minecraft:glass_bottle", 1, 3, 1]])
        roll(ctx, 0.038, 5, [["artifacts:snorkel", 1, 1, 2], ["artifacts:charm_of_sinking", 1, 1, 2], ["relics:aqua_walker", 1, 1, 1]])
    })
    event.addLootTableModifier('minecraft:chests/village/village_armorer').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/village/village_toolsmith').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/village/village_weaponsmith').apply(ctx => {
        roll(ctx, 1, 10, [["kubejs:bronze_nugget", 8, 15, 3], ["minecraft:coal", 3, 6, 2], ["minecraft:leather", 2, 3, 2], ["minecraft:copper_ingot", 1, 3, 2], ["kubejs:bronze_ingot", 1, 2, 1]])
    })
    event.addLootTableModifier('minecraft:chests/woodland_mansion').apply(ctx => {
        roll(ctx, 1, 3, [["minecraft:book", 2, 4, 1], ["minecraft:lapis_lazuli", 3, 6, 1], ["minecraft:experience_bottle", 1, 2, 1]])
        roll(ctx, 0.023, 6, [["relics:midnight_robe", 1, 1, 3], ["artifacts:villager_hat", 1, 1, 2], ["relics:magic_mirror", 1, 1, 1]])
    })
    event.addLootTableModifier('twilightforest:chests/labyrinth_room').apply(ctx => {
        roll(ctx, 1, 7, [["twilightforest:maze_wafer", 2, 4, 2], ["twilightforest:red_thread", 4, 7, 3], ["minecraft:paper", 5, 8, 2]])
        roll(ctx, 0.08, 1, [["twilightforest:maze_map_focus", 1, 1, 1]])
    })
    fieldSite('artifacts:chests/campsite_chest', ["tconstruct:hand_axe", "tconstruct:pickaxe", "additionalweaponry:butcher_knife"], 0.3, 0, 0)
    fieldSite('forgottenruins:chest/exterior', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.35, 0.6, 0.45)
    fieldSite('minecraft:chests/abandoned_mineshaft', ["tconstruct:pickaxe", "tconstruct:pickadze", "tinkers_things:shovel"], 0.3, 0.5, 0.35)
    fieldSite('minecraft:chests/pillager_outpost', ["tconstruct:sword", "tconstruct:dagger", "additionalweaponry:cutlass", "tinker_rapier:estoc_tic", "tinkers_battle_spades:battle_spade", "tinkersweaponry:lance", "tinkersweaponry:pike", "tinkersweaponry:greatsword"], 0.5, 0.8, 0.6)
    fieldSite('minecraft:chests/simple_dungeon', ["tconstruct:sword", "tconstruct:dagger", "additionalweaponry:cutlass", "tinker_rapier:estoc_tic", "tinkers_battle_spades:battle_spade", "tinkersweaponry:lance", "tinkersweaponry:pike", "tinkersweaponry:greatsword"], 0.5, 1, 0.75)
    fieldSite('minecraft:chests/village/village_desert_house', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.25, 0.35, 0.25)
    fieldSite('minecraft:chests/village/village_plains_house', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.25, 0.35, 0.25)
    fieldSite('minecraft:chests/village/village_savanna_house', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.25, 0.35, 0.25)
    fieldSite('minecraft:chests/village/village_snowy_house', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.25, 0.35, 0.25)
    fieldSite('minecraft:chests/village/village_taiga_house', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.25, 0.35, 0.25)
    fieldSite('minecraft:chests/village/village_armorer', ["tconstruct:pickaxe", "tconstruct:hand_axe", "tconstruct:pickadze", "tconstruct:mattock", "additionalweaponry:wrench", "tconstruct:sword"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_butcher', ["additionalweaponry:butcher_knife", "tconstruct:dagger"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_mason', ["tconstruct:pickaxe", "tconstruct:pickadze", "tinkers_things:shovel"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_fisher', ["tconstruct:hand_axe", "tconstruct:pickaxe", "additionalweaponry:butcher_knife"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_fletcher', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_shepherd', ["tconstruct:hand_axe", "tconstruct:mattock", "tconstruct:kama", "tinkers_things:shovel", "additionalweaponry:butcher_knife"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_tannery', ["additionalweaponry:butcher_knife", "tconstruct:dagger"], 0.5, 0.6, 0.4)
    fieldSite('minecraft:chests/village/village_toolsmith', ["tconstruct:pickaxe", "tconstruct:hand_axe", "tconstruct:pickadze", "tconstruct:mattock", "additionalweaponry:wrench", "tconstruct:sword"], 0.75, 1, 0.75)
    fieldSite('minecraft:chests/village/village_weaponsmith', ["tconstruct:sword", "tconstruct:dagger", "additionalweaponry:cutlass", "tinker_rapier:estoc_tic", "tinkers_battle_spades:battle_spade", "tinkersweaponry:lance", "tinkersweaponry:pike", "tinkersweaponry:greatsword"], 0.75, 1, 0.75)
    fieldSite('kaisyn:village/exclusives/village_classic_blacksmith', ["tconstruct:pickaxe", "tconstruct:hand_axe", "tconstruct:pickadze", "tconstruct:mattock", "additionalweaponry:wrench", "tconstruct:sword"], 0.75, 1, 0.75)
    fieldSite('takesapillage:chests/villager_campsite/tent', ["tconstruct:hand_axe", "tconstruct:pickaxe", "additionalweaponry:butcher_knife"], 0.4, 0.5, 0.35)
    fieldSite('takesapillage:chests/villager_campsite/storage', ["tconstruct:hand_axe", "tconstruct:pickaxe", "additionalweaponry:butcher_knife"], 0.4, 0.5, 0.35)
    const fieldTools = ["additionalweaponry:butcher_knife", "additionalweaponry:cutlass", "additionalweaponry:wrench", "tconstruct:dagger", "tconstruct:hand_axe", "tconstruct:kama", "tconstruct:mattock", "tconstruct:pickadze", "tconstruct:pickaxe", "tconstruct:sword", "tinker_rapier:estoc_tic", "tinkers_battle_spades:battle_spade", "tinkers_things:shovel", "tinkersweaponry:greatsword", "tinkersweaponry:lance", "tinkersweaponry:pike"]
    event.addLootTableModifier(
        "aether:chests/dungeon/bronze/bronze_dungeon",
        "aether:chests/dungeon/silver/silver_dungeon",
        "aether:chests/ruined_portal",
        "alexscaves:chests/abyssal_ruins",
        "alexscaves:chests/caveman_house",
        "alexscaves:chests/forlorn_ruins",
        "alexscaves:chests/gingerbread_town",
        "alexscaves:chests/licowitch_tower",
        "alexscaves:chests/magnetic_ruins",
        "alexscaves:chests/toxic_ruins",
        "alexscaves:chests/witch_hut",
        "artifacts:chests/campsite_barrel",
        "bloodmagic:chests/mines/decent_loot",
        "bloodmagic:chests/mines/food_loot",
        "bloodmagic:chests/mines/ore_loot",
        "bloodmagic:chests/mines/smithy_loot",
        "bloodmagic:chests/simple_dungeon/bastion",
        "bloodmagic:chests/simple_dungeon/crypt",
        "bloodmagic:chests/simple_dungeon/farm_parts",
        "bloodmagic:chests/simple_dungeon/farm_tools",
        "bloodmagic:chests/simple_dungeon/food",
        "bloodmagic:chests/simple_dungeon/library",
        "bloodmagic:chests/simple_dungeon/nether",
        "bloodmagic:chests/simple_dungeon/potion_ingredients",
        "bloodmagic:chests/simple_dungeon/simple_armoury",
        "bloodmagic:chests/simple_dungeon/simple_blacksmith",
        "bloodmagic:chests/standard_dungeon/decent_alchemy",
        "bloodmagic:chests/standard_dungeon/decent_loot",
        "bloodmagic:chests/standard_dungeon/decent_smithy",
        "bloodmagic:chests/standard_dungeon/enchanting_loot",
        "bloodmagic:chests/standard_dungeon/poor_loot",
        "bloodmagic:chests/standard_dungeon/strong_alchemy"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "fallout_wastelands_:chests/ammotier_1",
        "fallout_wastelands_:chests/bo_stier_1",
        "fallout_wastelands_:chests/cannibaltier_1",
        "fallout_wastelands_:chests/civiliantier_1",
        "fallout_wastelands_:chests/factorytier_1",
        "fallout_wastelands_:chests/foodtier_1",
        "fallout_wastelands_:chests/hospitaltier_1",
        "fallout_wastelands_:chests/industrialtier_1",
        "fallout_wastelands_:chests/lobocheststier_1",
        "fallout_wastelands_:chests/militarytier_1",
        "fallout_wastelands_:chests/militarytier_2",
        "fallout_wastelands_:chests/raider",
        "fallout_wastelands_:chests/raiderchest",
        "fallout_wastelands_:chests/raidertier_1",
        "fallout_wastelands_:chests/scavangertier_1",
        "fallout_wastelands_:chests/sciencetier_1",
        "fallout_wastelands_:chests/scraptier_1",
        "fallout_wastelands_:chests/trashtier_1",
        "forgottenruins:chest/exterior",
        "forgottenruins:chest/farming",
        "forgottenruins:chest/interior",
        "goety:chests/blacksmith_loot",
        "goety:chests/crypt_loot",
        "goety:chests/dark_manor_apothecary",
        "goety:chests/dark_manor_attic",
        "goety:chests/dark_manor_clutter",
        "goety:chests/dark_manor_loom",
        "goety:chests/graveyard_loot",
        "goety:chests/ruined_monastery_alchemy",
        "goety:chests/ruined_monastery_clutter",
        "goety:chests/ruined_monastery_crypt",
        "goety:chests/ruined_monastery_loot"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "goety:chests/shack_attic",
        "goety:chests/shack_basement",
        "goety:chests/shack_book",
        "goety:chests/shack_loot",
        "goety:chests/shack_potion",
        "goety:chests/shrine_loot",
        "goety:chests/sorcerous_keep_barrel",
        "goety:chests/sorcerous_keep_loom",
        "goety:chests/sorcerous_keep_loot",
        "goety:chests/spider_den_loot",
        "good_content:expeditions/coven_post",
        "good_content:expeditions/ocean_mothership",
        "good_content:expeditions/village_trade",
        "good_content:expeditions/void_workshop",
        "good_content:expeditions/watch_library",
        "hexerei:chests/dark_coven_basic",
        "hexerei:chests/nature_coven_crow",
        "hexerei:chests/nature_coven_herbs",
        "iceandfire:chest/myrmex_desert_food_chest",
        "iceandfire:chest/myrmex_jungle_food_chest",
        "iceandfire:chest/village_scribe",
        "kaisyn:outpost/common/armory",
        "kaisyn:outpost/common/food",
        "kaisyn:outpost/exclusives/outpost_beach_barrel",
        "kaisyn:outpost/exclusives/outpost_mediterranean_barrel",
        "kaisyn:outpost/exclusives/outpost_rustic_barrel",
        "kaisyn:village/exclusives/village_classic_blacksmith",
        "kaisyn:village/exclusives/village_mediterranean_house",
        "kaisyn:village/exclusives/village_piglin_barrel",
        "kaisyn:village/exclusives/village_piglin_house",
        "kaisyn:village/exclusives/village_wandering_trader_hut",
        "kaisyn:village/village_badlands_house"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "kaisyn:village/village_birch_forest_house",
        "kaisyn:village/village_forest_ruins/forest_ruins_butcher",
        "kaisyn:village/village_forest_ruins/forest_ruins_library",
        "kaisyn:village/village_forest_ruins/forest_ruins_temple",
        "kaisyn:village/village_jungle_house",
        "kaisyn:village/village_mushroom_house",
        "kaisyn:village/village_swamp_house",
        "kaleidoscope_cookery:chest/village_chest",
        "minecraft:chests/ancient_city_ice_box",
        "minecraft:chests/basic_chest",
        "minecraft:chests/bastion_hoglin_stable",
        "minecraft:chests/bastion_other",
        "minecraft:chests/chest_level_1",
        "minecraft:chests/chest_level_2",
        "minecraft:chests/farm_drop",
        "minecraft:chests/nether_bridge",
        "minecraft:chests/pillager_outpost",
        "minecraft:chests/shater",
        "minecraft:chests/shipwreck_supply",
        "minecraft:chests/simple_dungeon",
        "minecraft:chests/stronghold_corridor",
        "minecraft:chests/stronghold_crossing",
        "minecraft:chests/underwater_ruin_big",
        "minecraft:chests/underwater_ruin_small",
        "minecraft:chests/village/village_armorer",
        "minecraft:chests/village/village_butcher",
        "minecraft:chests/village/village_cartographer",
        "minecraft:chests/village/village_desert_house",
        "minecraft:chests/village/village_fisher",
        "minecraft:chests/village/village_fletcher",
        "minecraft:chests/village/village_mason",
        "minecraft:chests/village/village_plains_house"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "minecraft:chests/village/village_savanna_house",
        "minecraft:chests/village/village_shepherd",
        "minecraft:chests/village/village_snowy_house",
        "minecraft:chests/village/village_tannery",
        "minecraft:chests/village/village_temple",
        "minecraft:chests/village/village_toolsmith",
        "minecraft:chests/village/village_weaponsmith",
        "pneumaticcraft:chests/mechanic_house",
        "rats:chest/pet_shop",
        "rats:chest/pet_shop_upstairs",
        "takesapillage:chests/bastille/farm",
        "takesapillage:chests/bastille/gallows",
        "takesapillage:chests/bastille/graveyard",
        "the_bumblezone:structures/battle_cubes",
        "the_bumblezone:structures/bee_dungeon",
        "the_bumblezone:structures/bee_house",
        "the_bumblezone:structures/bumbling_beepartments/housing",
        "the_bumblezone:structures/bumbling_beepartments/shop_cash_drawer",
        "the_bumblezone:structures/candle_parkour",
        "the_bumblezone:structures/cannon_range",
        "the_bumblezone:structures/floaters",
        "the_bumblezone:structures/honey_cave_room",
        "the_bumblezone:structures/honitel",
        "the_bumblezone:structures/mite_fortress_barrel",
        "the_bumblezone:structures/pirate_ship/storage",
        "the_bumblezone:structures/sempiternal_sanctum/blue_generic",
        "the_bumblezone:structures/sempiternal_sanctum/green_generic",
        "the_bumblezone:structures/sempiternal_sanctum/purple_generic",
        "the_bumblezone:structures/sempiternal_sanctum/red_generic",
        "the_bumblezone:structures/sempiternal_sanctum/white_generic",
        "the_bumblezone:structures/sempiternal_sanctum/yellow_generic",
        "the_bumblezone:structures/spider_infested_bee_dungeon"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "the_bumblezone:structures/subway_tunnel",
        "the_bumblezone:structures/tree_dungeon",
        "the_deep_void:chests/hunter_cabin",
        "the_deep_void:chests/void_chest_common",
        "the_deep_void:chests/void_chest_treasure",
        "twilightforest:chests/aurora_cache",
        "twilightforest:chests/basement",
        "twilightforest:chests/darktower_cache",
        "twilightforest:chests/foundation_basement",
        "twilightforest:chests/labyrinth_dead_end",
        "twilightforest:chests/stronghold_cache",
        "twilightforest:chests/tower_library",
        "twilightforest:chests/tower_room",
        "twilightforest:chests/tree_cache",
        "wythers:chests/village/forest_ruins_big_house"
    ).apply(generalEquipment(0.03))
    event.addLootTableModifier(
        "minecraft:chests/abandoned_mineshaft"
    ).apply(generalEquipment(0.035))
    event.addLootTableModifier(
        "minecraft:chests/ruined_portal",
        "minecraft:chests/village/village_taiga_house"
    ).apply(generalEquipment(0.025))
    event.addLootTableModifier(
        "artifacts:chests/campsite_chest",
        "forgottenruins:chest/burial_chamber",
        "forgottenruins:chest/corrupted_garden",
        "forgottenruins:chest/sacred_ruin",
        "forgottenruins:chest/sanctuary_golem",
        "goety:chests/assembly_treasure",
        "goety:chests/blacksmith_treasure",
        "goety:chests/crypt_book",
        "goety:chests/dark_manor_treasure",
        "goety:chests/graveyard_treasure",
        "goety:chests/ruined_monastery_barrel",
        "goety:chests/shack_treasure",
        "goety:chests/shrine_treasure",
        "goety:chests/sorcerous_keep_treasure",
        "goety:chests/spider_den_treasure",
        "good_content:expeditions/beach_command",
        "good_content:expeditions/lookout",
        "good_content:expeditions/monastery_reliquary",
        "good_content:expeditions/osprey",
        "good_content:expeditions/watchtower",
        "good_content:expeditions/wilden_den",
        "hexerei:chests/dark_coven_coffer",
        "hexerei:chests/nature_coven_coffer",
        "iceandfire:chest/cyclops_cave",
        "iceandfire:chest/fire_dragon_roost",
        "iceandfire:chest/graveyard",
        "iceandfire:chest/hydra_cave",
        "iceandfire:chest/ice_dragon_roost",
        "iceandfire:chest/lightning_dragon_roost",
        "iceandfire:chest/mausoleum_chest",
        "kaleidoscope_cookery:chest/village_hide_chest",
        "minecraft:chests/buried_treasure"
    ).apply(generalEquipment(0.03, true))
    event.addLootTableModifier(
        "minecraft:chests/chest_level_3",
        "minecraft:chests/desert_pyramid",
        "minecraft:chests/firewell_d",
        "minecraft:chests/igloo_chest",
        "minecraft:chests/jungle_temple",
        "minecraft:chests/shipwreck_map",
        "minecraft:chests/shipwreck_treasure",
        "minecraft:chests/spawn_bonus_chest",
        "minecraft:chests/stronghold_library",
        "minecraft:chests/woodland_mansion",
        "savage_and_ravage:chests/enclosure",
        "takesapillage:chests/bastille/center",
        "takesapillage:chests/bastille/church",
        "takesapillage:chests/pillager_campsite/abandoned",
        "takesapillage:chests/pillager_campsite/supply",
        "takesapillage:chests/pillager_campsite/tent",
        "takesapillage:chests/pillager_temple/ritual_brewing",
        "takesapillage:chests/pillager_temple/ritual_conversion",
        "takesapillage:chests/pillager_temple/ritual_enchant",
        "takesapillage:chests/pillager_temple/ritual_nether",
        "takesapillage:chests/pillager_temple/ritual_undying",
        "takesapillage:chests/pillager_temple/shrine",
        "takesapillage:chests/villager_campsite/abandoned",
        "takesapillage:chests/villager_campsite/market",
        "takesapillage:chests/villager_campsite/storage",
        "takesapillage:chests/villager_campsite/tent",
        "takesapillage:chests/villager_campsite/tradepost",
        "wares:chests/village/desert_warehouse",
        "wares:chests/village/plains_warehouse",
        "wares:chests/village/savanna_warehouse",
        "wares:chests/village/snowy_warehouse",
        "wares:chests/village/taiga_warehouse"
    ).apply(generalEquipment(0.03, true))
    // Optional plant integrations register only with their ingredient mods present.
    const drinks = [
        'water_collection:apple_juice',
        'water_collection:bayberry_juice',
        'water_collection:beetroot_juice',
        'water_collection:belladonna_juice',
        'water_collection:bittergold_tonic',
        'water_collection:blackbough_cordial',
        'water_collection:blackwake_reserve',
        'water_collection:blueberry_juice',
        'water_collection:bluehour_cordial',
        'water_collection:bluewind_infusion',
        'water_collection:blushpetal_tea',
        'water_collection:bogclear_tonic',
        'water_collection:bramblefoot_fizz',
        'water_collection:cabbage_juice',
        'water_collection:cane_juice',
        'water_collection:canefire_brew',
        'water_collection:carrot_juice',
        'water_collection:cascara_tonic',
        'water_collection:chorus_juice',
        'water_collection:clearbrook_infusion',
        'water_collection:cloudbreak_cordial',
        'water_collection:cloudwhite_remedy',
        'water_collection:coconut_juice',
        'water_collection:coconut_milk',
        'water_collection:coffee_cherry_juice',
        'water_collection:copperpetal_tea',
        'water_collection:corn_milk',
        'water_collection:cranberry_juice',
        'water_collection:dawnheart_cordial',
        'water_collection:desert_turnip_juice',
        'water_collection:dockside_bitter',
        'water_collection:dreamwalker_tea',
        'water_collection:duneward_kvass',
        'water_collection:durian_juice',
        'water_collection:duskberry_cordial',
        'water_collection:duskmelon_juice',
        'water_collection:duskmelon_tonic',
        'water_collection:earlight_juice',
        'water_collection:earlight_kvass',
        'water_collection:embergold_tonic',
        'water_collection:emberpetal_tea',
        'water_collection:enchanted_cloudbreak',
        'water_collection:enchanted_skyberry_juice',
        'water_collection:evening_lilac_tea',
        'water_collection:featherfall_nectar',
        'water_collection:fig_juice',
        'water_collection:firethorn_guard',
        'water_collection:firethorn_juice',
        'water_collection:garlic_juice',
        'water_collection:ginger_juice',
        'water_collection:glow_berry_juice',
        'water_collection:goldeneye_tonic',
        'water_collection:goldrush_fizz',
        'water_collection:gravebloom_draught',
        'water_collection:greenbound_fizz',
        'water_collection:greenward_kvass',
        'water_collection:grimberry_juice',
        'water_collection:grimberry_rush',
        'water_collection:groveguard_tonic',
        'water_collection:hamimelon_juice',
        'water_collection:harvestgold_brew',
        'water_collection:hawberry_juice',
        'water_collection:hearthfire_ginger_tea',
        'water_collection:hearthroot_infusion',
        'water_collection:ivorypetal_tea',
        'water_collection:kelp_juice',
        'water_collection:kiwi_juice',
        'water_collection:lemon_juice',
        'water_collection:lemongrass_infusion',
        'water_collection:lychee_juice',
        'water_collection:mandrake_fortifier',
        'water_collection:mango_juice',
        'water_collection:mangosteen_juice',
        'water_collection:marshlight_infusion',
        'water_collection:meadowrest_tea',
        'water_collection:melon_juice',
        'water_collection:mulberry_juice',
        'water_collection:nightshade_veil',
        'water_collection:olive_juice',
        'water_collection:onion_juice',
        'water_collection:orange_juice',
        'water_collection:orchard_soother',
        'water_collection:palmshelter_cordial',
        'water_collection:peach_juice',
        'water_collection:pear_juice',
        'water_collection:peony_heartcordial',
        'water_collection:persimmon_juice',
        'water_collection:pineapple_juice',
        'water_collection:potato_juice',
        'water_collection:pumpkin_juice',
        'water_collection:pumpkin_seed_milk',
        'water_collection:redpetal_tea',
        'water_collection:rice_milk',
        'water_collection:rose_hip_juice',
        'water_collection:salmonberry_cordial',
        'water_collection:salmonberry_juice',
        'water_collection:skyberry_juice',
        'water_collection:sourceberry_juice',
        'water_collection:spellbloom_tonic',
        'water_collection:stillwater_infusion',
        'water_collection:summerheart_cordial',
        'water_collection:summerheart_reserve',
        'water_collection:suncrest_tonic',
        'water_collection:sungrain_kvass',
        'water_collection:sunward_tea',
        'water_collection:sweet_berry_juice',
        'water_collection:thornhide_brew',
        'water_collection:tideward_infusion',
        'water_collection:tomato_juice',
        'water_collection:torchberry_juice',
        'water_collection:torchlight_tonic',
        'water_collection:ube_milk',
        'water_collection:violetguard_tea',
        'water_collection:voidstep_elixir',
        'water_collection:warped_veil',
        'water_collection:wheat_milk',
        'water_collection:white_apple_juice',
        'water_collection:whiteclove_tonic',
        'water_collection:widows_whisper'
    ].filter(id => Item.exists(id))
    if (!drinks.length) return
    function addDrink(ctx) {
        const random = ctx.getRandom()
        if (random.nextFloat() < 0.15) {
            ctx.getLoot().add(Item.of(drinks[random.nextInt(drinks.length)], 1))
        }
    }
    event.addLootTableModifier(
        "aether:chests/dungeon/bronze/bronze_dungeon",
        "aether:chests/dungeon/silver/silver_dungeon",
        "aether:chests/ruined_portal",
        "alexscaves:chests/abyssal_ruins",
        "alexscaves:chests/caveman_house",
        "alexscaves:chests/forlorn_ruins",
        "alexscaves:chests/gingerbread_town",
        "alexscaves:chests/licowitch_tower",
        "alexscaves:chests/magnetic_ruins",
        "alexscaves:chests/toxic_ruins",
        "alexscaves:chests/witch_hut",
        "artifacts:chests/campsite_barrel",
        "bloodmagic:chests/mines/decent_loot",
        "bloodmagic:chests/mines/food_loot",
        "bloodmagic:chests/mines/ore_loot",
        "bloodmagic:chests/mines/smithy_loot",
        "bloodmagic:chests/simple_dungeon/bastion",
        "bloodmagic:chests/simple_dungeon/crypt",
        "bloodmagic:chests/simple_dungeon/farm_parts",
        "bloodmagic:chests/simple_dungeon/farm_tools",
        "bloodmagic:chests/simple_dungeon/food",
        "bloodmagic:chests/simple_dungeon/library",
        "bloodmagic:chests/simple_dungeon/nether",
        "bloodmagic:chests/simple_dungeon/potion_ingredients",
        "bloodmagic:chests/simple_dungeon/simple_armoury",
        "bloodmagic:chests/simple_dungeon/simple_blacksmith",
        "bloodmagic:chests/standard_dungeon/decent_alchemy",
        "bloodmagic:chests/standard_dungeon/decent_loot",
        "bloodmagic:chests/standard_dungeon/decent_smithy",
        "bloodmagic:chests/standard_dungeon/enchanting_loot",
        "bloodmagic:chests/standard_dungeon/poor_loot",
        "bloodmagic:chests/standard_dungeon/strong_alchemy"
    ).apply(addDrink)
    event.addLootTableModifier(
        "fallout_wastelands_:chests/ammotier_1",
        "fallout_wastelands_:chests/bo_stier_1",
        "fallout_wastelands_:chests/cannibaltier_1",
        "fallout_wastelands_:chests/civiliantier_1",
        "fallout_wastelands_:chests/factorytier_1",
        "fallout_wastelands_:chests/foodtier_1",
        "fallout_wastelands_:chests/hospitaltier_1",
        "fallout_wastelands_:chests/industrialtier_1",
        "fallout_wastelands_:chests/lobocheststier_1",
        "fallout_wastelands_:chests/militarytier_1",
        "fallout_wastelands_:chests/militarytier_2",
        "fallout_wastelands_:chests/raider",
        "fallout_wastelands_:chests/raiderchest",
        "fallout_wastelands_:chests/raidertier_1",
        "fallout_wastelands_:chests/scavangertier_1",
        "fallout_wastelands_:chests/sciencetier_1",
        "fallout_wastelands_:chests/scraptier_1",
        "fallout_wastelands_:chests/trashtier_1",
        "forgottenruins:chest/exterior",
        "forgottenruins:chest/farming",
        "forgottenruins:chest/interior",
        "goety:chests/blacksmith_loot",
        "goety:chests/crypt_loot",
        "goety:chests/dark_manor_apothecary",
        "goety:chests/dark_manor_attic",
        "goety:chests/dark_manor_clutter",
        "goety:chests/dark_manor_loom",
        "goety:chests/graveyard_loot",
        "goety:chests/ruined_monastery_alchemy",
        "goety:chests/ruined_monastery_clutter",
        "goety:chests/ruined_monastery_crypt",
        "goety:chests/ruined_monastery_loot"
    ).apply(addDrink)
    event.addLootTableModifier(
        "goety:chests/shack_attic",
        "goety:chests/shack_basement",
        "goety:chests/shack_book",
        "goety:chests/shack_loot",
        "goety:chests/shack_potion",
        "goety:chests/shrine_loot",
        "goety:chests/sorcerous_keep_barrel",
        "goety:chests/sorcerous_keep_loom",
        "goety:chests/sorcerous_keep_loot",
        "goety:chests/spider_den_loot",
        "good_content:expeditions/coven_post",
        "good_content:expeditions/ocean_mothership",
        "good_content:expeditions/village_trade",
        "good_content:expeditions/void_workshop",
        "good_content:expeditions/watch_library",
        "hexerei:chests/dark_coven_basic",
        "hexerei:chests/nature_coven_crow",
        "hexerei:chests/nature_coven_herbs",
        "iceandfire:chest/myrmex_desert_food_chest",
        "iceandfire:chest/myrmex_jungle_food_chest",
        "iceandfire:chest/village_scribe",
        "kaisyn:outpost/common/armory",
        "kaisyn:outpost/common/food",
        "kaisyn:outpost/exclusives/outpost_beach_barrel",
        "kaisyn:outpost/exclusives/outpost_mediterranean_barrel",
        "kaisyn:outpost/exclusives/outpost_rustic_barrel",
        "kaisyn:village/exclusives/village_classic_blacksmith",
        "kaisyn:village/exclusives/village_mediterranean_house",
        "kaisyn:village/exclusives/village_piglin_barrel",
        "kaisyn:village/exclusives/village_piglin_house",
        "kaisyn:village/exclusives/village_wandering_trader_hut",
        "kaisyn:village/village_badlands_house"
    ).apply(addDrink)
    event.addLootTableModifier(
        "kaisyn:village/village_birch_forest_house",
        "kaisyn:village/village_forest_ruins/forest_ruins_butcher",
        "kaisyn:village/village_forest_ruins/forest_ruins_library",
        "kaisyn:village/village_forest_ruins/forest_ruins_temple",
        "kaisyn:village/village_jungle_house",
        "kaisyn:village/village_mushroom_house",
        "kaisyn:village/village_swamp_house",
        "kaleidoscope_cookery:chest/village_chest",
        "minecraft:chests/abandoned_mineshaft",
        "minecraft:chests/ancient_city_ice_box",
        "minecraft:chests/basic_chest",
        "minecraft:chests/bastion_hoglin_stable",
        "minecraft:chests/bastion_other",
        "minecraft:chests/chest_level_1",
        "minecraft:chests/chest_level_2",
        "minecraft:chests/farm_drop",
        "minecraft:chests/nether_bridge",
        "minecraft:chests/pillager_outpost",
        "minecraft:chests/ruined_portal",
        "minecraft:chests/shater",
        "minecraft:chests/shipwreck_supply",
        "minecraft:chests/simple_dungeon",
        "minecraft:chests/stronghold_corridor",
        "minecraft:chests/stronghold_crossing",
        "minecraft:chests/underwater_ruin_big",
        "minecraft:chests/underwater_ruin_small",
        "minecraft:chests/village/village_armorer",
        "minecraft:chests/village/village_butcher",
        "minecraft:chests/village/village_cartographer",
        "minecraft:chests/village/village_desert_house",
        "minecraft:chests/village/village_fisher",
        "minecraft:chests/village/village_fletcher"
    ).apply(addDrink)
    event.addLootTableModifier(
        "minecraft:chests/village/village_mason",
        "minecraft:chests/village/village_plains_house",
        "minecraft:chests/village/village_savanna_house",
        "minecraft:chests/village/village_shepherd",
        "minecraft:chests/village/village_snowy_house",
        "minecraft:chests/village/village_taiga_house",
        "minecraft:chests/village/village_tannery",
        "minecraft:chests/village/village_temple",
        "minecraft:chests/village/village_toolsmith",
        "minecraft:chests/village/village_weaponsmith",
        "pneumaticcraft:chests/mechanic_house",
        "rats:chest/pet_shop",
        "rats:chest/pet_shop_upstairs",
        "takesapillage:chests/bastille/farm",
        "takesapillage:chests/bastille/gallows",
        "takesapillage:chests/bastille/graveyard",
        "the_bumblezone:structures/battle_cubes",
        "the_bumblezone:structures/bee_dungeon",
        "the_bumblezone:structures/bee_house",
        "the_bumblezone:structures/bumbling_beepartments/housing",
        "the_bumblezone:structures/bumbling_beepartments/shop_cash_drawer",
        "the_bumblezone:structures/candle_parkour",
        "the_bumblezone:structures/cannon_range",
        "the_bumblezone:structures/floaters",
        "the_bumblezone:structures/honey_cave_room",
        "the_bumblezone:structures/honitel",
        "the_bumblezone:structures/mite_fortress_barrel",
        "the_bumblezone:structures/pirate_ship/storage",
        "the_bumblezone:structures/sempiternal_sanctum/blue_generic",
        "the_bumblezone:structures/sempiternal_sanctum/green_generic",
        "the_bumblezone:structures/sempiternal_sanctum/purple_generic",
        "the_bumblezone:structures/sempiternal_sanctum/red_generic"
    ).apply(addDrink)
    event.addLootTableModifier(
        "the_bumblezone:structures/sempiternal_sanctum/white_generic",
        "the_bumblezone:structures/sempiternal_sanctum/yellow_generic",
        "the_bumblezone:structures/spider_infested_bee_dungeon",
        "the_bumblezone:structures/subway_tunnel",
        "the_bumblezone:structures/tree_dungeon",
        "the_deep_void:chests/hunter_cabin",
        "the_deep_void:chests/void_chest_common",
        "the_deep_void:chests/void_chest_treasure",
        "twilightforest:chests/aurora_cache",
        "twilightforest:chests/basement",
        "twilightforest:chests/darktower_cache",
        "twilightforest:chests/foundation_basement",
        "twilightforest:chests/labyrinth_dead_end",
        "twilightforest:chests/stronghold_cache",
        "twilightforest:chests/tower_library",
        "twilightforest:chests/tower_room",
        "twilightforest:chests/tree_cache",
        "wythers:chests/village/forest_ruins_big_house"
    ).apply(addDrink)
})
