package com.goodcontent.tests

import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Tag
import org.junit.jupiter.api.Test
import java.nio.file.Files
import java.nio.file.Path
import java.security.MessageDigest

/** Requested pack membership; source presence alone does not qualify runtime behavior. */
@Tag("fast")
class PackSpaceCompositionTest {
    private val root = Path.of(System.getProperty("bc.repo.root"))

    @Test fun retiredLoadControlHooksShipInTheirNewOwnersWhenCached() {
        val manifest = jacksonObjectMapper().readTree(root.resolve("gradle/active-custom-mods.json").toFile())
        val owners = manifest.path("mods").associateBy { it.path("modId").asText() }
        fun checkJar(owner: String, check: (java.util.jar.JarFile) -> Unit) {
            val jar = root.resolve("mods").resolve(owners.getValue(owner).path("artifact").asText())
            if (Files.exists(jar)) java.util.jar.JarFile(jar.toFile()).use(check)
        }
        checkJar("cross_mod_fixes") { jar ->
            val name = "cross_mod_fixes.incubator.mixins.json"
            assertTrue(name in jar.manifest.mainAttributes.getValue("MixinConfigs").split(','))
            val config = jar.getInputStream(jar.getJarEntry(name)).use { jacksonObjectMapper().readTree(it) }
            assertTrue(config.path("required").asBoolean())
            assertEquals(1, config.path("injectors").path("defaultRequire").asInt())
            val mixins = config.path("mixins").map { it.asText() }
            for (hook in listOf("TFTHIncubatorHabitatMixin", "TFTHIncubatorSpawnMixin")) {
                val mixin = "thefleshthathates.$hook"
                assertTrue(mixin in mixins)
                assertNotNull(jar.getJarEntry((config.path("package").asText() + "." + mixin).replace('.', '/') + ".class"))
            }
        }
        checkJar("recipe_exports") { jar ->
            val base = "com/goodcontent/recipeexports/performance/"
            assertNotNull(jar.getJarEntry(base + "PerformanceGovernorService.class"))
            assertNotNull(jar.getJarEntry(base + "DistantHorizonsGenerationControl\$Monitor.class"))
            assertNull(jar.getJarEntry(base + "ApiOverrideDistantGenerationControl.class"))
        }
    }

    @Test fun activeSourcesAndPinnedCreatingSpaceAreExplicit() {
        val manifest = jacksonObjectMapper().readTree(root.resolve("gradle/active-custom-mods.json").toFile())
        val mods = manifest.path("mods")
        // Settlement Roads retired after World Management replaced Buried Encounters.
        // ChemLib Hazards and Celestial Events are compile-only fixtures and must not ship.
        // Compat Fixes and Runtime Diagnostics now own the former Load Control hooks.
        val retired = mapOf(
            "better-seasonal-daylight" to "better_seasonal_daylight",
            "better-mining-lamp" to "better_mining_lamp"
        )
        val shared = mods.filterNot { it.path("repository").asText() == "first-person-particle-culling" }
        assertEquals(50, shared.size)
        assertEquals(49, shared.count { it.path("repository").asText() != "the-deep-void-the-sleeper" })
        assertEquals(51, mods.size())
        assertTrue(shared.any { it.path("modId").asText() == "unsolicited_advice" })
        val classifications = jacksonObjectMapper().readTree(root.resolve("kubejs/config/crafting_policy.json").toFile()).path("namespaces")
        for (mod in mods) {
            val id = mod.path("modId").asText()
            for (field in listOf("primary_role", "support_state")) {
                assertTrue(classifications.path(id).path(field).asText().isNotBlank(), "$id missing crafting policy $field")
            }
        }
        val goety = shared.single { it.path("repository").asText() == "dynamic-trees-for-goety" }
        assertEquals("dtgoety", goety.path("modId").asText())
        val nuclear = shared.single { it.path("repository").asText() == "nuclearcraft-neohaul-fork-create-fission-reactors-and-turbines" }
        assertEquals("fission_reactors", nuclear.path("modId").asText())
        assertEquals("nuclearcraft-neohaul-fork-create-fission-reactors-and-turbines-0.1.0.jar", nuclear.path("artifact").asText())
        assertEquals(listOf("create-heat-pipes-and-coolant-loops"), nuclear.path("dependsOn").map { it.asText() })
        assertEquals(listOf("check", "stageRuntimeJar"), nuclear.path("tasks").map { it.asText() })
        val drops = shared.single { it.path("modId").asText() == "staaaaaaaaaaaack" }
        assertEquals("staaaaaaaaaaaack-fork-dynamic-item-load-management", drops.path("repository").asText())
        assertEquals("staaaaaaaaaaaack-fork-dynamic-item-load-management-0.1.0.jar", drops.path("artifact").asText())
        val clearance = mods.single { it.path("repository").asText() == "first-person-particle-culling" }
        assertEquals("first_person_particle_culling", clearance.path("modId").asText())
        assertEquals(com.goodcontent.tests.release.PARTICLE_CLIENT_JAR, clearance.path("artifact").asText())
        for (mod in mods) {
            assertFalse(mod.path("modId").asText() in retired.values)
            assertFalse(mod.path("dependsOn").any { it.asText() in retired })
        }
        val rows = mods.associateBy { it.path("repository").asText() }
        assertEquals("midgard", rows.getValue("midgard-fork-overworld-biomes").path("modId").asText())
        assertEquals("seasonal_blooms", rows.getValue("serene-seasons-blooms-and-cut-flowers").path("modId").asText())
        assertEquals(mods.size(), rows.size, "active repository identities must be unique")
        val indexed = Files.readString(root.resolve("index.toml"))
        assertTrue(indexed.contains("mods/zerocore.pw.toml"))
        assertTrue(indexed.contains("mods/${drops.path("artifact").asText()}"))
        assertFalse(indexed.contains("mods/staaaaaaaaaaaack.pw.toml"))
        assertFalse(Files.exists(root.resolve("mods/staaaaaaaaaaaack.pw.toml")))
        assertTrue(indexed.contains("mods/itemphysic-lite.pw.toml"))
        assertTrue(Files.readString(root.resolve("mods/itemphysic-lite.pw.toml")).contains("side = \"client\""))
        for (repository in listOf("better-electrochemistry", "better-arena-trials", "better-buried-encounters", "better-celestial-events", "better-chemlib-hazards", "better-exploration-load-control", "better-settlement-roads", "better-spaceflight") + retired.keys) {
            assertFalse(rows.containsKey(repository), "$repository must remain inactive")
            assertFalse(indexed.contains("mods/$repository-"), "$repository must not be exported")
            Files.list(root.resolve("mods")).use { files ->
                assertFalse(files.anyMatch { it.fileName.toString().startsWith("$repository-") },
                    "$repository must not remain in the runtime mods directory")
            }
        }
        assertFalse(indexed.contains("mods/the-flesh-that-hates.pw.toml"))
        assertFalse(indexed.contains("/the_flesh_that_hates/"))
        assertFalse(indexed.contains("kubejs/data/better_celestial_events/"))
        assertFalse(mods.any { mod -> mod.path("dependsOn").any { it.asText() == "better-celestial-events" } })
        for (recipe in listOf("aqueous_copper_ii_sulfate", "copper_sheet_deposition")) {
            val relative = "kubejs/data/good_content/recipes/chemistry/electrical/$recipe.json"
            assertFalse(Files.exists(root.resolve(relative)), "retired Electrochemistry recipe: $recipe")
            assertFalse(indexed.contains(relative), "retired recipe must not be exported: $recipe")
        }
        for ((repository, id) in listOf(
            "underwater-city-dimension" to "underwater_city",
            "the-deep-void-the-sleeper" to "the_sleeper",
            "complicated-bees-visible-foraging" to "visible_foraging",
            "cross-mod-fixes-and-tweaks" to "cross_mod_fixes",
            "tinkers-construct-and-create-machine-parts-and-performance" to "machine_parts",
            "recipe-exports-and-server-tick-monitor" to "recipe_exports",
            "dynamic-trees-and-serene-seasons-seasonal-foliage" to "seasonal_foliage",
            "lineage-world-succession-and-inheritance" to "lineage"
        )) {
            assertEquals(id, rows.getValue(repository).path("modId").asText())
        }
        for ((repository, row) in rows) {
            val relative = "mods/${row.path("artifact").asText()}"
            val entry = Regex("(?m)^file = \"${Regex.escape(relative)}\"\\r?\\nhash = \"([a-f0-9]{64})\"$").find(indexed)
            assertNotNull(entry, "indexed local-cache SHA-256 is required: $repository")
            // A Git clone contains metadata, not JAR bytes. Validate cached bytes when
            // present; the packager separately requires every selected JAR to exist.
            val cached = root.resolve(relative)
            if (Files.exists(cached)) {
                assertTrue(Files.isRegularFile(cached), repository)
                val sha = MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(cached))
                    .joinToString("") { "%02x".format(it) }
                assertEquals(entry!!.groupValues[1], sha, repository)
            }
        }
        assertFalse(rows.containsKey("dynamic-trees-dimension-compat"))
        assertFalse(Files.exists(root.resolve("mods/dynamic-trees-dimension-compat-0.1.1.jar")))
        val daylight = "mods/simpledaylengthextender.pw.toml"
        val extender = Files.readString(root.resolve(daylight))
        assertTrue(extender.contains("file-id = 6524048"))
        assertTrue(extender.contains("57c847bf42cebf2324b20d22da076f224406840a"))
        assertTrue(extender.contains("side = \"both\""))
        assertTrue(indexed.contains("file = \"$daylight\""))
        assertTrue(indexed.contains("file = \"config/simpledaylengthextender-common.toml\""))
        val dependency = "mods/create-creating-space.pw.toml"
        val pin = Files.readString(root.resolve(dependency))
        assertTrue(pin.contains("13b2545ab6bda86d0851a4f8c127966dc1a3befb"))
        assertTrue(pin.contains("file-id = 8640738"))
        assertTrue(indexed.contains("file = \"$dependency\""))
        for (path in listOf("config/creatingspace-common.toml", "config/creatingspace-client.toml",
            "defaultconfigs/creatingspace-server.toml")) {
            assertFalse(Files.exists(root.resolve(path)), path)
        }
        val policy = jacksonObjectMapper().readTree(root.resolve("kubejs/config/crafting_policy.json").toFile()).path("namespaces")
        assertEquals("world", policy.path("underwater_city").path("primary_role").asText())
        assertEquals("world", policy.path("the_sleeper").path("primary_role").asText())
        assertFalse(policy.has("the_flesh_that_hates"))
        assertEquals("gameplay_system", policy.path("creatingspace").path("primary_role").asText())
        assertFalse(policy.has("better_exploration_load_control"))
        assertFalse(policy.has("better_spaceflight"))
        assertFalse(policy.has("better_electrochemistry"))
        assertFalse(policy.has("better_arena_trials"))
        for (id in retired.values) assertFalse(policy.has(id), id)
        val parser = jacksonObjectMapper()
        val plains = parser.readTree(root.resolve(
            "kubejs/data/creatingspace/worldgen/biome/moon_plains.json").toFile())
        assertEquals(listOf(listOf("creatingspace:moon/aluminum_ore", "creatingspace:moon/cobalt_ore",
            "creatingspace:moon/nickel_ore")), plains.path("features").map { step -> step.map { it.asText() } })
        fun route(ns: String, name: String) = parser.readTree(root.resolve(
            "kubejs/data/$ns/creatingspace/rocket_accessible_dimension/$name.json").toFile())
        val orbit = route("creatingspace", "earth_orbit").path("adjacentDimensions")
        val original = mapOf("minecraft:overworld" to 200, "creatingspace:moon_orbit" to 600,
            "creatingspace:mars_orbit" to 1000, "creatingspace:venus" to 2200)
        val peers = mapOf("twilightforest" to "twilight_forest", "underwater_city" to "abyssal",
            "fallout_wastelands_" to "wastelands")
        assertEquals(original.size + peers.size, orbit.size())
        for ((id, cost) in original) assertEquals(cost, orbit.path(id).path("deltaV").asInt())
        for ((ns, name) in peers) {
            assertEquals(3000, orbit.path("$ns:$name").path("deltaV").asInt())
            val inbound = route(ns, name).path("adjacentDimensions")
            assertEquals(1, inbound.size())
            assertEquals(2000, inbound.path("creatingspace:earth_orbit").path("deltaV").asInt())
        }
    }
}
