package com.bettercontent.tests

import java.time.Duration

/** Bounded, one-client Tele Soak protocol. Runtime probes must be real server/client observations. */
interface TeleSoakDriver : SessionDriver {
    /** The complete live ServerLevel registry, before applying the Tele Soak blacklist. */
    fun registeredDimensions(progress: () -> Unit): List<String>
    /** Confirm a live destination and spectator safety without generating its remote chunk. */
    fun prepareLanding(dimension: String, progress: () -> Unit)
    /** A fresh, unvisited chunk at least 10,000 blocks from the last landing in this dimension.
     * The disposable test player is a spectator; remote terrain is not pre-generated. */
    fun teleportTo(dimension: String)
    /** A live-client receipt during a hop; arrival is separately proven by a dimension-conditional marker. */
    fun heartbeatDuringArrival()
    /** Wait for both server-player dimension and a fresh receipt in the connected client; call heartbeat while waiting. */
    fun verifyArrival(dimension: String, progress: () -> Unit)
    /** Refuse a vanished player, changed dimension, or stale client receipt. */
    fun ensureInDimension(dimension: String)
    /** Actual server TPS measured over a current sample; no warmup trimming or fabricated 20 TPS. */
    fun currentTps(): Double
    fun teleSoakEvent(name: String, fields: Map<String, Any>)
}

private val SECOND = Duration.ofSeconds(1).toNanos()
// Target 12s client receipts; allow a bounded 30s delayed server console response.
// A gap >2s still resets the continuous TPS stability window.
private val HEARTBEAT = Duration.ofSeconds(12).toNanos()
private const val OVERWORLD_RELOCATIONS = 10
private val RECOVERY = Duration.ofSeconds(120).toNanos()
private val STABILITY = Duration.ofSeconds(30).toNanos()
private const val MIN_TPS = 19.0
private val DIMENSION_ID = Regex("[a-z0-9_.-]+:[a-z0-9_./-]+")
internal val TELE_SOAK_DIMENSION_BLACKLIST = setOf("minecraft:the_end", "rats:ratlantis", "ae2:spatial_storage")

/** Full sweep: one initial landing and one relocation per eligible dimension.
 * Absolute slots absorb travel jitter; recovery is mandatory even after the target. */
internal fun runTeleSoak(driver: TeleSoakDriver, clock: SessionClock, replay: DiagnosticReplay? = null,
    overworldOnly: Boolean = false) {
    require(!overworldOnly || replay == null) { "30-minute Overworld Tele Soak cannot replay a partial dwell" }
    var nextHeartbeat = clock.nanos() + HEARTBEAT
    fun maintainConnection() {
        driver.ensureConnected()
        if (clock.nanos() >= nextHeartbeat) {
            driver.heartbeat()
            nextHeartbeat = clock.nanos() + HEARTBEAT
        }
    }
    val registered = driver.registeredDimensions(::maintainConnection)
    require(registered.size in 1..64 && registered.size == registered.toSet().size &&
        "minecraft:overworld" in registered && registered.all(DIMENSION_ID::matches)) {
        "invalid or incomplete live dimension roster: $registered"
    }
    val dimensions = (if (overworldOnly) listOf("minecraft:overworld")
        else registered.filterNot { it in TELE_SOAK_DIMENSION_BLACKLIST }.sortedDescending()).let { discovered ->
        replay?.roster?.let { previous ->
            require(previous.size == discovered.size && previous.toSet() == discovered.toSet()) {
                "diagnostic replay roster changed; skipped dimensions cannot be trusted"
            }
            previous
        } ?: discovered
    }
    driver.teleSoakEvent("dimension_roster", mapOf("dimensions" to dimensions, "count" to dimensions.size,
        "registered_dimensions" to registered.sorted(),
        "excluded_dimensions" to registered.filter { it !in dimensions }.sorted()))
    // Register destinations without generating or pre-loading remote target chunks.
    dimensions.forEach { driver.prepareLanding(it, ::maintainConnection) }
    fun tick(dimension: String) {
        driver.ensureConnected()
        // A delayed /forge tps result can outlive the prior 30s arrival receipt.
        // Refresh the server-conditional client receipt before enforcing its age;
        // the >2s TPS sample gap still resets stability independently.
        if (clock.nanos() >= nextHeartbeat) {
            driver.heartbeat()
            nextHeartbeat = clock.nanos() + HEARTBEAT
        }
        driver.ensureInDimension(dimension)
    }
    fun visit(dimension: String, circuit: Int, relocation: Int = 0) {
        driver.ensureConnected()
        val started = clock.nanos()
        val fields = mapOf("dimension" to dimension, "circuit" to circuit, "relocation" to relocation)
        driver.teleSoakEvent(if (relocation == 0) "hop_started" else "relocation_started", fields)
        driver.teleportTo(dimension)
        driver.verifyArrival(dimension) {
            driver.ensureConnected()
            if (clock.nanos() >= nextHeartbeat) {
                driver.heartbeatDuringArrival()
                nextHeartbeat = clock.nanos() + HEARTBEAT
            }
        }
        tick(dimension)
        val arrival = clock.nanos()
        driver.teleSoakEvent(if (relocation == 0) "arrival_verified" else "relocation_arrival_verified",
            fields + ("hop_seconds" to (arrival - started) / 1e9))
        var stableSince = -1L
        var priorSample = -1L
        val deadline = started + RECOVERY
        while (true) {
            tick(dimension)
            val tps = driver.currentTps()
            require(tps.isFinite() && tps >= 0.0 && tps <= 20.0001) { "invalid TPS sample for $dimension: $tps" }
            val at = clock.nanos()
            check(at <= deadline) { "TPS recovery deadline exceeded after hop to $dimension (relocation $relocation)" }
            driver.teleSoakEvent(if (relocation == 0) "tps_sample" else "relocation_tps_sample",
                fields + mapOf("elapsed_seconds" to (at - arrival) / 1e9, "tps" to tps))
            stableSince = if (tps >= MIN_TPS) {
                if (stableSince < 0 || (priorSample >= 0 && at - priorSample > 2 * SECOND)) at else stableSince
            } else -1L
            priorSample = at
            if (stableSince >= 0 && at - stableSince >= STABILITY) break
            check(at + SECOND <= deadline) {
                "TPS failed to recover to $MIN_TPS for 30 continuous seconds within 120 seconds in $dimension (relocation $relocation)"
            }
            clock.sleep(Duration.ofSeconds(1))
        }
        driver.teleSoakEvent(if (relocation == 0) "tps_stable" else "relocation_tps_stable",
            fields + ("recovery_seconds" to (clock.nanos() - arrival) / 1e9))
    }
    if (!overworldOnly) driver.teleSoakEvent("sweep_started", mapOf("required_seconds" to SOAK_DURATION.seconds))
    val sweepStart = clock.nanos()
    val budget = SOAK_DURATION.toNanos()
    fun dwell(index: Int, dimension: String) {
        visit(dimension, circuit = 0)
        val from = clock.nanos()
        val count = if (overworldOnly) OVERWORLD_RELOCATIONS else 1
        val end = if (overworldOnly) from + budget else sweepStart + budget * (index + 1) / dimensions.size
        driver.teleSoakEvent("dwell_started", mapOf("dimension" to dimension,
            "required_seconds" to if (overworldOnly) SOAK_DURATION.seconds else STABILITY / SECOND,
            "required_fresh_relocations" to count))
        fun waitUntil(next: Long) {
            while (clock.nanos() < next) {
                tick(dimension)
                val remaining = next - clock.nanos()
                if (remaining > 0) clock.sleep(Duration.ofNanos(minOf(SECOND, remaining)))
            }
        }
        (1..count).forEach { relocation ->
            waitUntil(if (overworldOnly) from + budget * relocation / count
                else sweepStart + budget * (2 * index + 1) / (2 * dimensions.size))
            visit(dimension, circuit = 0, relocation = relocation)
        }
        waitUntil(end)
        tick(dimension)
        driver.teleSoakEvent("dwell_completed", mapOf("dimension" to dimension,
            "actual_seconds" to (clock.nanos() - from) / 1e9, "fresh_relocations" to count))
    }
    val cursor = replay?.failedHop
    if (cursor != null) driver.teleSoakEvent("diagnostic_checkpoint", mapOf(
        "source_run_id" to replay.sourceRunId, "dimension" to cursor.dimension,
        "circuit" to cursor.circuit, "acceptance_eligible" to false))
    val first = cursor?.let { dimensions.indexOf(it.dimension) } ?: 0
    check(first >= 0) { "missing diagnostic dwell checkpoint" }
    for (index in first until dimensions.size) dwell(index - first, dimensions[index])
    val elapsed = clock.nanos() - sweepStart
    if (overworldOnly) {
        check(dimensions == listOf("minecraft:overworld")) {
            "Overworld-only Tele Soak must complete its own fresh 30-minute itinerary"
        }
        check(driver.registeredDimensions(::maintainConnection).toSet() == registered.toSet()) {
            "live dimension roster changed during Overworld Tele Soak"
        }
        driver.ensureConnected()
        driver.heartbeat()
        driver.teleSoakEvent("overworld_tele_soak_complete", mapOf("dimension_count" to 1,
            "dwell_seconds" to SOAK_DURATION.seconds, "fresh_relocations" to OVERWORLD_RELOCATIONS))
        return
    }
    check(replay != null || elapsed >= budget) { "incomplete 30-minute Tele Soak" }
    check(driver.registeredDimensions(::maintainConnection).toSet() == registered.toSet()) {
        "live dimension roster changed during Tele Soak"
    }
    driver.ensureConnected()
    driver.heartbeat()
    driver.teleSoakEvent(if (replay == null) "tele_soak_complete" else "diagnostic_itinerary_complete",
        mapOf("dimension_count" to dimensions.size, "circuits" to 0, "sweep_seconds" to elapsed / 1e9))
}
