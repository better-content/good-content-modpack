package com.bettercontent.tests

import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.time.Duration

class TeleSoakLifecycleTest {
    private class Clock : SessionClock {
        var now = 0L
        override fun nanos() = now
        override fun sleep(duration: Duration) { now += duration.toNanos() }
    }

    private class Driver(val clock: Clock, val dimensions: MutableList<String> = mutableListOf(
        "minecraft:overworld", "minecraft:the_nether", "test:third")) : TeleSoakDriver {
        var current = "minecraft:overworld"
        var connection = true
        var serverStarts = 0
        var clientJoins = 0
        var heartbeats = 0
        var saves = 0
        var teleports = 0
        val prepared = mutableSetOf<String>()
        val positionIndex = mutableMapOf<String, Int>()
        var failTpsIn: String? = null
        var tpsProbeLatency = Duration.ZERO
        var rosterProbeLatency = Duration.ZERO
        val events = mutableListOf<Pair<String, Map<String, Any>>>()
        override fun startServer() { serverStarts++ }
        override fun awaitServerReady() { clock.now += Duration.ofMinutes(3).toNanos() }
        override fun connectClient() { clientJoins++ }
        override fun awaitClientJoined() { clock.now += Duration.ofMinutes(2).toNanos() }
        override fun heartbeat() { ensureConnected(); heartbeats++ }
        override fun ensureConnected() { check(connection) { "disconnected" } }
        override fun disconnectClient() { ensureConnected(); connection = false }
        override fun saveAndStopServer() { saves++ }
        override fun validate() { check(saves == 1) }
        override fun registeredDimensions(progress: () -> Unit): List<String> {
            repeat(rosterProbeLatency.seconds.toInt()) {
                clock.sleep(Duration.ofSeconds(1))
                progress()
            }
            return dimensions.toList()
        }
        override fun prepareLanding(dimension: String, progress: () -> Unit) {
            progress()
            check(prepared.add(dimension))
        }
        override fun heartbeatDuringArrival() = heartbeat()
        override fun teleportTo(dimension: String) {
            ensureConnected(); check(dimension in prepared); current = dimension; teleports++
        }
        override fun verifyArrival(dimension: String, progress: () -> Unit) {
            check(current == dimension); progress()
            val index = (positionIndex[dimension] ?: 0) + 1
            positionIndex[dimension] = index
            val x = 10000.5 * index
            teleSoakEvent("landing_verified", mapOf("dimension" to dimension, "x" to x, "z" to 0.5,
                "chunk_x" to kotlin.math.floor(x / 16).toInt(), "chunk_z" to 0, "novel_chunk" to true,
                "route" to "remote_ungenerated_chunk"))
        }
        override fun ensureInDimension(dimension: String) { check(current == dimension) }
        override fun currentTps(): Double {
            clock.now += tpsProbeLatency.toNanos()
            return if (current == failTpsIn) 18.9 else 19.8
        }
        override fun teleSoakEvent(name: String, fields: Map<String, Any>) { events += name to fields }
    }

    @Test fun thirtyMinuteSweepCoversEachDimensionInOneClientLifecycle() {
        val clock = Clock(); val driver = Driver(clock)
        runLifecycle(SessionRequest(SessionTier.TELE_SOAK), driver, clock)
        assertEquals(1, driver.serverStarts)
        assertEquals(1, driver.clientJoins)
        assertEquals(1, driver.saves)
        assertEquals(6, driver.teleports, "one arrival and one remote relocation per dimension")
        assertEquals(driver.dimensions.toSet(), driver.prepared)
        assertTrue(driver.heartbeats >= 80)
        assertFalse(driver.connection)
        val dwells = driver.events.filter { it.first == "dwell_completed" }
        assertEquals(driver.dimensions.toSet(), dwells.map { it.second.getValue("dimension") }.toSet())
        assertTrue(dwells.all { (it.second.getValue("actual_seconds") as Double) >= 30.0 })
        assertEquals(1800.0, driver.events.single { it.first == "tele_soak_complete" }.second["sweep_seconds"])
        assertEquals(3, driver.events.count { it.first == "tps_stable" })
        assertEquals(3, driver.events.count { it.first == "relocation_tps_stable" })
        assertFalse(driver.events.any { it.first.startsWith("circuit_") })
        assertTrue(driver.events.filter { it.first == "tps_sample" }.all { (it.second.getValue("tps") as Double) >= 19.0 })
    }

    @Test fun sweepPacesSixteenDimensionsButNeverSkipsRecoveryWhenBehind() {
        for (count in listOf(16, 32)) {
            val clock = Clock()
            val roster = mutableListOf("minecraft:overworld")
            (1 until count).forEach { roster += "test:world_$it" }
            val driver = Driver(clock, roster)
            runTeleSoak(driver, clock)
            assertEquals(count * 2, driver.teleports)
            assertEquals(roster.sortedDescending(), driver.events.filter { it.first == "relocation_tps_stable" }
                .map { it.second.getValue("dimension") })
            val elapsed = driver.events.single { it.first == "tele_soak_complete" }.second["sweep_seconds"] as Double
            if (count == 16) assertEquals(1800.0, elapsed) else assertTrue(elapsed >= 32 * 60.0)
        }
    }

    @Test fun blacklistedDimensionsAreExcludedWithoutLosingTheLiveRegistryCheck() {
        val clock = Clock()
        val driver = Driver(clock, mutableListOf("minecraft:overworld", "minecraft:the_nether",
            "minecraft:the_end", "rats:ratlantis", "ae2:spatial_storage"))
        runTeleSoak(driver, clock)
        assertEquals(setOf("minecraft:overworld", "minecraft:the_nether"), driver.prepared)
        assertEquals(4, driver.teleports)
        val roster = driver.events.single { it.first == "dimension_roster" }.second
        assertEquals(setOf("minecraft:the_end", "rats:ratlantis", "ae2:spatial_storage"),
            (roster["excluded_dimensions"] as List<*>).toSet())
        assertEquals(driver.dimensions.toSet(), (roster["registered_dimensions"] as List<*>).toSet())
        assertTrue(driver.events.none { (type, fields) ->
            type == "landing_verified" && fields["dimension"] in TELE_SOAK_DIMENSION_BLACKLIST
        })
    }

    @Test fun slowDwellTickCrossingScheduledRelocationNeverSleepsNegativeTime() {
        val clock = Clock(); val driver = Driver(clock)
        val delayed = object : TeleSoakDriver by driver {
            override fun ensureInDimension(dimension: String) {
                driver.ensureInDimension(dimension)
                if (driver.events.lastOrNull()?.first == "dwell_started") {
                    clock.now += Duration.ofSeconds(31).toNanos()
                }
            }
        }
        runTeleSoak(delayed, clock)
        assertEquals(3, driver.events.count { it.first == "dwell_completed" })
    }

    @Test fun overworldHalfHourIsIndependentOfFullDimensionSweep() {
        val clock = Clock(); val driver = Driver(clock)
        runLifecycle(SessionRequest(SessionTier.OVERWORLD_TELE_SOAK), driver, clock)
        assertEquals(1, driver.serverStarts)
        assertEquals(1, driver.clientJoins)
        assertEquals(1, driver.saves)
        assertFalse(driver.connection)
        assertEquals(setOf("minecraft:overworld"), driver.prepared)
        assertEquals(11, driver.teleports)
        assertEquals(0, driver.events.count { it.first == "circuit_completed" })
        assertEquals(1800L, driver.events.single { it.first == "dwell_started" }.second["required_seconds"])
        assertTrue((driver.events.single { it.first == "dwell_completed" }.second["actual_seconds"] as Double) >= 1800.0)
        assertEquals(10, driver.events.count { it.first == "relocation_tps_stable" })
        assertEquals(1, driver.events.count { it.first == "overworld_tele_soak_complete" })
    }

    @Test fun diagnosticReplaySkipsPriorWorkButNeverEmitsAcceptanceCompletion() {
        val clock = Clock(); val driver = Driver(clock)
        val roster = driver.dimensions.sortedDescending()
        val replay = DiagnosticReplay("failed-run", java.nio.file.Path.of("failed/run.json"), emptyMap(),
            roster, HopCursor(roster[1], 0), 0, 0)
        runTeleSoak(driver, clock, replay)
        assertEquals(roster.toSet(), driver.prepared, "fresh fixture still prepares the live complete roster")
        assertEquals(2, driver.events.count { it.first == "dwell_completed" })
        assertEquals(4, driver.teleports, "replay failed hop and one relocation per remaining visit")
        assertEquals(0, driver.events.count { it.first == "tele_soak_complete" || it.first == "circuit_completed" })
        assertEquals(1, driver.events.count { it.first == "diagnostic_itinerary_complete" })
        assertEquals(1, driver.events.count { it.first == "diagnostic_itinerary_complete" })
        assertThrows(IllegalArgumentException::class.java) {
            runTeleSoak(Driver(Clock()), Clock(), replay.copy(roster = listOf("minecraft:overworld")))
        }
    }

    @Test fun unstableTpsCannotBeCountedTowardDwellOrRelease() {
        val clock = Clock(); val driver = Driver(clock).apply { failTpsIn = "minecraft:the_nether" }
        val failure = assertThrows(IllegalStateException::class.java) { runTeleSoak(driver, clock) }
        assertTrue(failure.message!!.contains("failed to recover"))
        assertFalse(driver.events.any { it.first == "tele_soak_complete" })
        assertFalse(driver.events.any { it.first == "dwell_completed" && it.second["dimension"] == "minecraft:the_nether" })
    }

    @Test fun slowRegistryDiscoveryKeepsOneClientResponsiveBeforeDwell() {
        val clock = Clock(); val driver = Driver(clock).apply { rosterProbeLatency = Duration.ofSeconds(31) }
        runTeleSoak(driver, clock)
        assertTrue(driver.heartbeats >= 4, "live registry probes must service connection heartbeats")
        assertEquals(1, driver.events.count { it.first == "dimension_roster" })
    }

    @Test fun delayedProbesCannotMasqueradeAsThirtyContinuousGoodSeconds() {
        val clock = Clock(); val driver = Driver(clock).apply { tpsProbeLatency = Duration.ofSeconds(3) }
        assertThrows(IllegalStateException::class.java) { runTeleSoak(driver, clock) }
        assertFalse(driver.events.any { it.first == "tps_stable" })
        assertFalse(driver.events.any { it.first == "dwell_completed" })
    }

    @Test fun aChangedOrIncompleteRosterFailsClosed() {
        val clock = Clock()
        assertThrows(IllegalArgumentException::class.java) {
            runTeleSoak(Driver(clock, mutableListOf("minecraft:overworld", "minecraft:overworld")), clock)
        }
        // Reject missing Overworld rather than silently interpreting a partial registry as complete.
        assertThrows(IllegalArgumentException::class.java) {
            runTeleSoak(Driver(Clock(), mutableListOf("minecraft:the_end")), Clock())
        }
    }

    @Test fun receiptCannotPromoteIncompleteOrFailedEvidence() {
        val clock = Clock(); val driver = Driver(clock)
        val receipt = TeleSoakReceipt()
        val observed = object : TeleSoakDriver by driver {
            override fun verifyArrival(dimension: String, progress: () -> Unit) {
                val before = driver.events.size
                driver.verifyArrival(dimension, progress)
                driver.events.drop(before).filter { it.first == "landing_verified" }.forEach { (name, fields) ->
                    receipt.record(name, fields)
                }
            }
            override fun teleSoakEvent(name: String, fields: Map<String, Any>) {
                receipt.record(name, fields)
                driver.teleSoakEvent(name, fields)
            }
        }
        runTeleSoak(observed, clock)
        assertEquals(true, receipt.result(true)["scenario_completed"])
        assertEquals(false, receipt.result(false)["scenario_completed"])
        assertEquals(3, (receipt.result(true)["dimension_results"] as List<*>).size)
        assertEquals(false, TeleSoakReceipt().result(true)["scenario_completed"])
        val short = TeleSoakReceipt()
        val missing = TeleSoakReceipt()
        driver.events.forEach { (name, fields) ->
            short.record(name, if (name == "tele_soak_complete") fields + ("sweep_seconds" to 1799.9) else fields)
            if (name != "relocation_tps_stable" || fields["dimension"] != "minecraft:overworld") missing.record(name, fields)
        }
        assertEquals(false, short.result(true)["scenario_completed"])
        assertEquals(false, missing.result(true)["scenario_completed"])
        val hourClock = Clock(); val hourDriver = Driver(hourClock)
        val hourReceipt = TeleSoakReceipt(overworldOnly = true)
        val observedHour = object : TeleSoakDriver by hourDriver {
            override fun verifyArrival(dimension: String, progress: () -> Unit) {
                val before = hourDriver.events.size
                hourDriver.verifyArrival(dimension, progress)
                hourDriver.events.drop(before).filter { it.first == "landing_verified" }.forEach { (name, fields) ->
                    hourReceipt.record(name, fields)
                }
            }
            override fun teleSoakEvent(name: String, fields: Map<String, Any>) {
                hourReceipt.record(name, fields)
                hourDriver.teleSoakEvent(name, fields)
            }
        }
        runTeleSoak(observedHour, hourClock, overworldOnly = true)
        assertEquals(true, hourReceipt.result(true)["scenario_completed"])
        assertEquals(false, hourReceipt.result(false)["scenario_completed"])
        assertEquals(1800, hourReceipt.result(true)["dwell_seconds_per_dimension"])
        assertEquals(0, hourReceipt.result(true)["circuits"])
        val incomplete = TeleSoakReceipt(overworldOnly = true)
        hourDriver.events.filterNot { (name, fields) ->
            name == "relocation_tps_stable" && fields["relocation"] == 10
        }.forEach { (name, fields) -> incomplete.record(name, fields) }
        assertEquals(false, incomplete.result(true)["scenario_completed"],
            "nine of ten successful recoveries cannot promote a half-hour receipt")
    }

    @Test fun lostPlayerDuringSweepCannotPassOrReconnect() {
        val clock = Clock(); val driver = Driver(clock)
        val base = object : TeleSoakDriver by driver {
            override fun teleportTo(dimension: String) {
                driver.teleportTo(dimension)
                if (driver.teleports == 4) driver.connection = false
            }
        }
        assertThrows(IllegalStateException::class.java) { runTeleSoak(base, clock) }
        assertFalse(driver.events.any { it.first == "tele_soak_complete" })
        assertEquals(0, driver.clientJoins, "a protocol failure must not reconnect the client")
    }
}
