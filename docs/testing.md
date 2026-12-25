# Smoke, Overworld Tele Soak, Tele Soak and fresh distributions

The incomplete automated gameplay progression suite was removed without qualification. Existing release gates are unchanged. Smoke does not verify onboarding, early progression, two-player interaction or save continuity across restart. Check those separately on an exact candidate before drawing conclusions about them.

## What progression checks can establish

Automated tests protect specific contracts; exhaustive survival progression verification is neither realistic nor a prerequisite for starting Lineage. Startup, soak and Font round trips do not prove that players can acquire every input. A registered recipe can have an empty tag, require its own output somewhere upstream, or rely on loot removed after table generation. Inspect the final recipes, tags and serializer data, not only registration callbacks.

For progression repairs, check the affected routes on an isolated candidate. Harvest and relocate valuable blocks with identifiable contents, check first-template drops before duplication, try a glyph and the aerospace press chain, and check altar tier transitions. Exercise variant recipes and confirm quarantined outputs are absent. Record what was actually attempted, including failures and untested paths. These checks complement, not replace, the required release tiers. Player observations are needed for pacing, discovery and whether newcomers can supply work that established players want. Local preparation is not friends' playtest evidence.

For a fresh server `/runtimedata dump`, run `python3 scripts/check_progression_dump.py /path/to/generated/runtime-dumps` alongside `python3 scripts/check_bronze_workshop_dump.py /path/to/generated/runtime-dumps`. These check loaded material cycles, selectors and recipe inputs, not actual machine execution. `node scripts/test_sky_stone_loot.js` exercises the LootJS removal rules separately. Check the actual entrance chest, both mine key tables, seals, first Tau and continued key supply in an isolated world. For Malum check the plain and inlaid tablet for each pair, including after a restart; check the colored glass with brass on the pedestal, and verify four Power still selects blazing quartz.

## Existing runtime tiers and releases

There are three release-selectable pack-level runtime tiers; the focused Dimension Fonts and EMI index suites below are standalone. Ordinary configurable-duration Soak is retired; historical Soak receipts remain unchanged, but new commands reject it. They share one lifecycle and consume existing packaged inputs; they do not build mods, deploy JARs, refresh Packwiz, package a release, or run repository-local verification. Current authorization comes from workspace `AGENTS.md` and the user's requested operation, not historical consolidation instructions. A disposable fixture requires the selected command and exact candidate pair, and the run receipt must still prove its lifecycle.

| Tier | Acceptance |
| --- | --- |
| **Smoke** | Start one fresh dedicated server; connect one real full-pack client; wait for the client’s Distant Horizons renderer setup to complete, then verify current membership and a fresh message received by that client; disconnect; save and stop the server; validate the save, crash artifacts, process cleanup and unchanged ZIP hashes. |
| **Overworld Tele Soak** (`overworld-tele-soak`) | A separate fixed **30-minute responsive Overworld dwell** after verified remote arrival and TPS recovery, with one client in spectator mode, ten fresh ≥10,000-block Overworld relocations about three minutes apart, fresh server-position/client-arrival proof and ≥19 overall TPS for 30 continuous seconds within 120 seconds after the initial hop and each relocation. Preserve Smoke save/stop/hash/cleanup. It does **not** visit other dimensions or satisfy full Tele Soak. |
| **Tele Soak** | On one client connection, discover every live registered dimension; use spectator-mode, non-pre-generated remote chunks and prove each server dimension, fresh client arrival and server player coordinates. Spread one sweep across **30 minutes** from the first hop. Give each eligible dimension an equal time slot with an initial landing and one fresh horizontal relocation of at least 10,000 blocks near the midpoint. Recover official Forge overall TPS to ≥19.0 for 30 continuously sampled seconds within 120 seconds of **every** dimension hop and remote relocation; never reuse a previously visited landing chunk. There are no repeat circuits. Slow hops can extend the sweep; never skip a destination or shorten recovery. Record raw samples and preserve the Smoke save/stop/hash/cleanup gates. |

Tele Soak allocates remote X coordinates across the entire connected itinerary, rather than restarting at the same X in each dimension. This prevents a later real Font entry into Bumblezone from mapping to a chunk already visited during its initial dwell; the Font guard and interaction remain intact. Actual native Font arrivals must still be fresh and at least 10,000 blocks from the previous Bumblezone landing. No remote target is pre-generated.

No reconnect, second client, feature tour, multiplayer campaign, integrated-server branch or restart campaign is part of these tiers. Only the full Tele Soak sweeps dimensions; neither Smoke nor the Overworld-only half hour implies it. A failed connection is a failure, not an invitation to reconnect until green. For Overworld only, initial preparation, arrival and initial TPS recovery do not count toward dwell; relocation recovery can extend its duration but cannot omit any of the ten relocations.

## Run existing artifacts

Use Java 17 and the repository's Gradle wrapper. The command requires Kotlin, Python 3.11+, pipx, Xvfb and xauth. PortableMC is pinned to 4.4.1 and downloads launcher/runtime dependencies into a reusable user cache. Software OpenGL is used when running the headless client. No pointer movement or mouse clicks are synthesized.

```sh
./test.main.kts smoke
./test.main.kts overworld-tele-soak

# Explicit paths avoid any ambiguity in candidate discovery:
./test.main.kts smoke --client /path/client.zip --server /path/server.zip
./test.main.kts overworld-tele-soak --client /path/client.zip --server /path/server.zip
./test.main.kts tele-soak --client /path/client.zip --server /path/server.zip
```

**Industrial heat (standalone, instrumented; not Smoke or a release gate).** With authorization to run:

```sh
./test.main.kts industrial-heat --client /path/client.zip --server /path/server.zip
```

Requires a warm offline ForgeGradle cache for `test-support/forge`, two simultaneous clients (8 GiB heap each) and a 6 GiB server. The runner compiles only test instrumentation against APIs from the extracted server, installs the reobfuscated fixture on all three disposable instances and classifies only `bc_heat_fixture` as infrastructure in their crafting policies. Never install it into a real pack. Seed 424242, fixed noon/clear weather, paired plains platforms 16 blocks apart. The harness changes players, chunks, inventories, fuel and initial temperatures **only in its own fresh world**. It starts two clients, saves, stops and boots that same world once more with both clients. This tier needs its own explicit run request.

- **23 first-boot cases + 1 restart case.** Power Grid → HeatSync → PneumaticCraft in both directions against broken paths, isolated HU balance, saturation and stale handles, rated TCon/Manufacturing surfaces, branching, firebox → Create demand and disconnection, reserved face, coolant and Create tank backpressure, AE2, Cold Sweat/Weather2, player exposure and body episodes, food storage, drying, cooking gates, cups, placed bites and Curios. Recovery requires observed chunk absence, new transfers from saved endpoints, and both clients independently reading retained heat, ratings, water and coal on both boots.
- **Limits:** live server ticks drive networks. Capability edge cases deliberately call the interfaces. Recipe grids use supplied ingredients, not survival acquisition. The firebox is fixture-placed when `captive_hearth` is off. Fluid collection uses Forge transfer into real Create tanks, not a powered pump. AE2 uses a finite test source and a competing injection, not a production source. Pot/mat gates use deliberately broad fixture recipes. The drink test enters at the Water receipt boundary. Cold Sweat WORLD response and seeded BODY transitions are separate tests, not proof of thermal damage. No physical GUI actions or scale qualification.
- **Evidence:** `generated/test-evidence/<run-id>/industrial-heat/` contains `run.json`, `events.jsonl`, `heat-results.json`, `heat-{qualify,restore}.json`, client snapshots and process logs. Missing mods, cases, controls, fresh receipts, saves or unchanged ZIP hashes cannot pass. Per-case status is not the terminal lifecycle result. The Power Grid surplus and stale-handle checks are mandatory.
- **Build 130, local disposable run:** `heat-130-b-1797120789/industrial-heat` passed all 24 cases and four client receipts on the same ZIP hashes as `20261212T235233Z-1295449/smoke`. At 1300 °C, extracting one heat unit left 1296.0734 °C (Build 129: 1196.0734 °C). The connected Create boiler reached heat level 2 while the cut rig stayed at 0, then returned to 0 after disconnection. This run did not test migration from an older save.

**EMI index pages (standalone client suite).** With authorization to run:

```sh
./test.main.kts emi-pages --client /path/client.zip --server /path/server.zip
```

The runner adds a test-only KubeJS probe to the disposable client, opens the inventory and scrolls the visible, unfiltered EMI item index one notch per rendered page. It reads the entry count and cells per page from the live sidebar. Success requires page 1 through the calculated last page in order (including any partial page), then a rendered wrap to page 1. An ignored scroll, skipped or repeated page, changed grid size, missing frame or lost client fails the run. Per-page counts and the total visited are in `generated/test-evidence/<run-id>/emi-pages/events.jsonl`; `run.json` records the terminal result after the normal lifecycle checks. This exercises EMI's wheel handler, not physical mouse delivery, pixel correctness or every recipe detail screen. It does not run with Smoke or gate releases.

**Dimension Fonts (standalone gameplay suite).** For example, with authorization to run:

```sh
./test.main.kts dimension-fonts --client dist/build-106/client/good-content.zip --server dist/build-106/server/good-content.zip
```

One fresh dedicated world and one connected full-pack client. The suite checks the live `/font audit` candidate roster against the expected Aether, Bumblezone and Nether routes (Overworld and End definitions are disabled in this pack). A missing or unexpected route fails the suite. For each route the server-only fixture command creates a charged origin and invokes the block's empty-hand use on the connected player. The suite requires fresh client receipt in the expected destination, native return-seal use, receipt back in the Overworld near that exact origin, and no remaining active/pending Font run. Evidence: `generated/test-evidence/<run-id>/dimension-fonts/{run.json,events.jsonl,server.log,client.log}`. Normal save, cleanup and ZIP hash checks still apply. This is a travel test, not proof of natural generation, survival acquisition, physical mouse input, or visual quality. It neither runs as part of Smoke nor writes a release marker.

Without explicit paths, `dist/` must contain exactly one matching `client/good-content.zip` and `server/good-content.zip` pair in the same release directory. Supply both explicit paths or neither. None of these tiers accepts `--minutes`. Overworld Tele Soak has a fixed 30-minute Overworld dwell; full Tele Soak has a 30-minute total sweep including arrivals and recovery. The standing approval covers these runs; neither `BC_PACK_EULA_ACCEPTED` nor `BC_PACK_EULA_AUTHORIZATION` is needed. A later user revocation supersedes the approval.

### Non-acceptance diagnostic replay after a failure

A code or JAR change cannot be hot-patched into a running Java client/server. After a failed run, use a **fresh disposable session** to investigate only the remaining work, without replaying every completed Tele Soak hop:

```sh
./test.main.kts tele-soak --client /path/new/client.zip --server /path/new/server.zip \
  --diagnose-from /absolute/path/generated/test-evidence/FAILED_RUN/tele-soak/run.json
./test.main.kts smoke --client /path/new/client.zip --server /path/new/server.zip \
  --diagnose-from /absolute/path/generated/test-evidence/FAILED_RUN/smoke/run.json
```

The source must be a terminal **failed** run of the same tier; the new candidate may differ after a fix. A Tele Soak replay discovers and prepares the entire fresh live roster, checks that it matches the failed roster, then starts at the last attempted dimension visit (or the beginning if no visit was reached), repeating that visit and its relocation before the remaining itinerary. Overworld Tele Soak has no partial diagnostic replay: retry the entire 30-minute dwell in a fresh session. Smoke reruns its short fresh lifecycle because startup and connection cannot be skipped. None reconnects to or mutates the failed fixture.

Diagnostic output lives in a separate `<tier>-diagnostic/` evidence directory, records its predecessor and checkpoint, and ends with `status: diagnostic` rather than `passed`; partial sweeps and skipped dwells never generate acceptance completion. Even when all diagnostic work succeeds, **it cannot satisfy Smoke, Overworld Tele Soak, full Tele Soak or a release gate**. To accept a candidate, rerun the ordinary tier from the beginning with no `--diagnose-from`. The fail-fast runner lock, unique evidence, unchanged-ZIP hashes, fresh world and process cleanup still apply.

Old `dev`, `dist`, `debug`, targets, retry/handoff protocols and queue commands are removed, not supported aliases. `./gradlew test` remains an ordinary implementation-local check, not a third runtime tier and not a prerequisite of runtime-tier execution.

## Exact inputs and disposable profile

Each run hashes both ZIPs before starting and checks those hashes again after execution, including failure paths. The server is extracted into a new fixture, never into a player's installation. The client is assembled from its exported manifest, packaged overrides and the embedded `good-content-artifacts.json` lock. Downloads use the lock's exact URLs, filenames and digests. The runner does not consult current checkout configs/recipes/mod JARs, import another pack, or invoke `package.sh` as a fallback.

The packager creates the client artifact lock while packaging. Older exports lacking it are not silently supplemented from live source: explicitly prepare a new distribution.

Fixture-only settings are recorded in evidence: offline authentication on loopback, an ephemeral server port, reduced render/simulation distance, bounded JVM heaps (the full client uses 2–8 GiB for every tier so its initial resource reload does not exhaust a 4 GiB Smoke heap), disabled scheduled backups and disabled background Distant Horizons generation. The fixture preserves the packaged DH renderer mode even on software OpenGL; Smoke requires a renderer setup receipt in the fresh game log. Both Tele Soak tiers use a spectator client to land safely in fresh, ungenerated terrain without a prepared pad at the remote destination; the loaded-dimension probe and client/server position receipts are still mandatory. The complete packaged mod set remains installed. This profile proves this local dedicated session, not authenticated public-server login or production graphics performance.

A heartbeat executes only for the named connected player and sends a fresh unpredictable marker. Acceptance requires that marker in the real client's current output, not merely the command echoed in the server console. During an in-flight Tele Soak hop, an actual received marker may precede its dimension-conditioned arrival receipt; the independent release validator accepts that temporary unqualified marker only within the hop's existing 120-second budget. Between arrivals it requires live, dimension-qualified client evidence within 30 seconds. The separate ≥19 TPS for 30 continuously sampled seconds within 120 seconds of **every** hop and relocation remains unchanged. After the connected interval, a server kick ends the network session; the client/display processes are closed before normal server `stop`, which performs Minecraft's complete save itself. A normal run must observe a fresh all-dimensions-saved acknowledgement and a zero server exit; forced teardown cannot substitute for successful shutdown. The runner does not redundantly force a full console flush while the tick watchdog is still active.

Startup, response and shutdown deadlines bound hangs. They are not TPS, FPS, memory or performance acceptance thresholds. WARN records and nonfatal ERROR messages are retained for diagnosis, not blanket-failed. Crashes, unexpected disconnects, lost responsiveness, incomplete saves, unsuccessful shutdown, surviving owned processes and candidate mutation are failures.

## Evidence and process ownership

Evidence is retained at `generated/test-evidence/<run-id>/<smoke|overworld-tele-soak|tele-soak>/`:

- terminal `run.json`, exact candidate paths/hashes and status;
- ordered `events.jsonl`, heartbeat and diagnostic memory observations;
- full server, client, materialization and display logs;
- disposable extracted installations and saved world;
- process/thread diagnostics on failure and cleanup outcome.

Run IDs cannot overwrite an existing tier result. Inspect the first useful error and retained fixture before retrying. Reruns get fresh identities/worlds; there is no automatic retry campaign. Neither success nor failure prunes old evidence, player worlds or launcher state. Manual cleanup of known disposable runs is a separate operation.

Smoke, Overworld Tele Soak, full Tele Soak and fresh releases share a fail-fast kernel-backed runner lock. Contention exits 75 with owner metadata. The lock is a safety primitive, not a coordinator/queue service. Do not bypass the supported facade to run heavyweight Gradle tasks.

## Standalone Lineage checks (diagnostic only)

Run one phase at a time from the pack checkout. Use a Smoke-passed local build,
Java 17, Python 3.11+, the normal Forge client launcher cache (`BC_TEST_CLIENT_MAIN`),
`pipx`, `xauth`, Xvfb, Mesa, and a warm offline `test-support/forge` cache.
The fixtures accept the workspace Minecraft EULA, bind offline servers to loopback,
and retain new evidence in `generated/test-evidence/lineage-<phase>-*/`. Allow
room for several separate client/server extractions. No existing server or world
path is accepted. Do not reuse extracted historical fixtures or patch their JARs
in place: identical files in stopped runs may share inodes.

```sh
python3 -B -m unittest discover -s scripts/lineage_checks
phase=persistence
./pack-test-lock.main.kts run test "lineage-$phase" -- \
  python3 -B -u scripts/lineage_checks/run.py "$phase" 155
```

- `persistence`: plant markers, check five supervised reopens, restore a real
  manual FTB ZIP with separately preserved lifecycle state, recheck markers.
- `advice`: two real clients and a reconnect. Check all wandering good stack limits, sample native trader offers for all 60 utility referrals and 25 new goods, and check spent uses on reopening. Exercise overlapping signs, real pickups, approach, leaflet collection, reader and fuel, then three credited kills and personal suspension. The test advances the customer's eligibility clock, supplies a flat platform and controlled drops, and attributes lethal damage to the test player. It does not measure natural visit cadence, perform paid purchases, visually review the page or qualify a Lineage generation change. Use a Smoke-passed build with the expanded catalogue.
- `peers`: two real Forge players, shared barrel transfer, shaft and block
  changes, tree felling, respawn, dimensions, reconnect and restored player.
- `succession`: three operator commits, cancellation, both players online at
  first commit, supervisor interruption **after** the source is stopped and
  staged, continuation, archived markers, active perk and reset checks.
- `split`: simultaneous generation in two fresh regions, client-visible blocks,
  recovery sampling, full chunk reads and restart. `aquifer` independently
  compares 27 same-seed chunks with optimization off/on from Y −128 to 31.
  That strict comparison reports differences as failures, not a playability
  gate. `aquifer-continuity` checks the configured setting across a restart;
  it does not compare two generators.
- `seasons`: accelerate the calendar through three years, two winter restarts,
  an unloaded flower patch, maple/pine, fertility, snow eligibility and first-year
  client calendar checks. Eligibility does not prove accumulation in a storm.
- `load`: synthetic Create shafts, power, hoppers, crops and cattle. Separate
  quiet-server and stationary software-client recordings, each after five
  minutes of warmup for ten minutes. Not a GPU benchmark or a capacity limit.

The runner builds the nonshipping Forge probe from source when needed, checks
both archive hashes, and records phase results in `events.jsonl`. Inspect failures
before rerunning. These are not release tiers, player journeys, or proof of
friends' gameplay. See [backup precautions](world-and-player.md#new-worlds-and-backups).

### Build 155 diagnostic results (not friends' playtest results)

- `lineage-persistence-vz5ngdmg`: five clean reopens and a paired FTB restore
  succeeded on seed `2035470883242020178`. The final original and restored
  regions both showed a powered two-member Create network at speed 16, a
  white pine with maximum radius 20 and 16 surface root blocks in its trunk
  chunk. These extended NBT checks were applied after the run, not at every
  intermediate stop. No player was present. The ZIP did not include Lineage.
- Three same-seed [aquifer comparisons](implementation.md) failed equivalence.
  Keep optimization enabled unless underground gameplay reveals a problem.
- Both clients joined `lineage-peers-a7qfyqda`, but the unsupported elevated
  test structure disappeared; the shaft was saved at Y −2 instead of Y 240.
  The replacement setup includes a bedrock foundation. No container pass.
- **Autosave watchdog failure:** `lineage-peers-1_ou5uhq` stopped at the first
  autosave with one player connected while preparing the second. The 60-second
  watchdog found the server thread in directory `force(true)` at
  `AxiomContracts.atomic:202`. The host was under high I/O pressure; this
  stack does not time the individual flush or identify the cause of that pressure.
  The stopped `level.dat` had `Time=0`, but all 25 sampled chunks around the
  saved player had `LastUpdate=5552..6000`. Inspect copies **before reboot**:
  `lineage-crash-reopen-r2faugdi` reopened and saved with matching player-file
  digest and Lineage, but rewrote the sampled timestamps to 15. This is a
  mixed save point, not proof of intact recovery. Keep the original stopped;
  reproduce on representative storage without weakening atomic writes or
  increasing the watchdog. Multiplayer and subsequent load-dependent phases
  are unqualified.

### First-autosave fix (diagnostic fixtures, not a new distribution)

On Serene Seasons 9.1.0.3 the weather handler reads the season before checking
which dimensions have seasons. `lineage-force-trace-omms3_y4` traced 17 empty
calendars to that read. The first save forced 18 files and 18 directories.
For the native provider and fixed early-spring start, Cross-Mod Fixes & Tweaks now
uses the initial season for weather in excluded dimensions **only if** no
calendar exists. The persistence diagnostic expects only `data/seasons.dat`
after the first no-player cycle; don't apply that invariant to visited worlds
or worlds with explicit calendars.

With the rebuilt server mod substituted into disposable Build 155 fixtures:

- `lineage-clock-fix-vedhr0jx`: weather received early spring in all 18
  dimensions. At tick 6000 only the Overworld calendar was written (two
  forces). An explicit Nether mid-summer calendar then survived restart
  byte-for-byte and drove Nether weather. The Overworld kept advancing.
- `lineage-clock-peers-mgv7mts4`: the first save completed with one player
  connected (3.34 s in calendar forces); the second client's Forge window
  timed out before joining. Not a two-client pass.
- `lineage-clock-peers-ist6bkvf`: started the second client earlier. The first
  player was saved at tick 6000 during second-client startup. The two calendar
  forces took 1.82 s; the server reported 3.95 s backlog. Both clients then
  responded in the Overworld, shutdown was clean, and sampled chunk timestamps
  around both saved positions did not exceed level time. Atomic writes and the
  60-second watchdog were unchanged. Storage stalls remain possible; this does
  not qualify the full multiplayer phase or the unmodified Build 155 ZIP.

### Follow-up Lineage diagnostics (modified Build 155 fixtures)

The following results use the calendar fix above, not a new release. The
original ZIPs are unchanged. Each fixture records its own substitutions.

- `lineage-persistence-40fpvrtm`: five reopens, the per-cycle machinery and
  tree checks, first-save calendar assertion and paired FTB restore passed.
- `lineage-peers-vegk944_`: with spawn radius 10, both players joined,
  transferred the shared stack, felled the pine, tested respawn, dimension
  separation and reconnect, and verified restored player data.
- `lineage-split-fafhtwe6`: also using the active-loader DH leaf fix, both
  clients reached their remote regions in 13.8 s, recovery measured 20 TPS
  by 60.8 s and all 50 sampled chunks reopened. No DH render-worker linkage
  error was seen. The earlier `lineage-split-ok3iqp_t` had passed the server
  assertions despite client `class_1922` errors; check both client logs.
- `lineage-succession-s1k7sc_j`: same fixes, three promotions and final
  restart passed. After cancellation and a rejected commit, both players
  disconnected at the planned `world-staged` interruption. Only one departure
  was broadcast. Both clients confirmed disconnect and both staged saves had
  their inventory, capabilities and coherent surrounding chunks at tick 11298.
  Resume verified the archive and the reset. Each generation got a distinct
  seed, the active perk and the expected Lineage count. The score reset check
  first creates the old objective: querying an absent objective is a command
  error, not a negative match.
- `lineage-load-k_ggeyot` (temporary aquifer-off trial) and
  `lineage-load-o1grhhi7` (on) lost nine horizontal creative motors. The latter
  traced removal to RBP creating falling blocks near a player, not failed
  shaft serialization. The motor shape contacts its rear face, not the floor.
  A wall alone did not solve it (`lineage-load-qdphddav`). The fixture seats
  each motor upright on the foundation and adds a gearbox to turn the drive.
  In `lineage-load-au4e5vfv` a player-arrival stall delayed the console checks
  by about 56 s. All motors and endpoints were powered in stopped NBT, but
  that run failed. The cause of that stall is not established.
- `lineage-load-7h8c7b1f`: with the parked coupling fix below, all 16 drives
  at +16 RPM and 24 Enhanced Animals cows passed. After separate 300 s warmups,
  the 600 s server window held 20 TPS (592 rolling samples, median 3.53 ms,
  P95 4.31 ms, zero backlog warnings). The stationary software-rendered client
  averaged 22.93 FPS for 600 s; P95 frame 51.10 ms, worst 91.56 ms. This is
  a synthetic workshop with a different view than the quiet spawn profiles.
- `lineage-seasons-s3ujddsn` and `lineage-ticket-origins-lwsux1gv` isolated
  a chunk retention problem next to the flower plot. Create's coupling physics
  read rails in two parked sidings every tick, renewing FULL tickets after
  force loading ended. Loss of ticking alone does not prove unload; require
  the Forge unload event plus absence before checking annual recovery.
- `lineage-siding-reopen-62id2759`: the Create 6.0.8 guard allowed both
  sidings to unload twice. On reload all six carts had the same UUIDs and
  expected Create coupling data. Active collision processing still ran.
- `lineage-seasons-atevm7hz`: three accelerated years on seed `424242`, two
  dormant restarts, first-year client phase checks, fertility, snow eligibility,
  and annual harvest including the unloaded plot passed. Natural maple summer
  leaf counts were 1,117 / 1,110 / 925; isolated maple 1,536 / 1,990 / 1,981.
  Both had zero leaves each winter, with 120 and 226 branches respectively.
  The pine retained 115 leaves. The flower year ended at 3, early spring.
  These are observations of two stands, not a claim about every forest.
- Accelerated calendar caveat: `lineage-seasons-pnkfkb47` retained 21 detached
  maple leaves near X 320 after jumping from spring to summer in seconds, at
  the boundary of chunks first seen in different seasons. Do not generalize
  the later pass to arbitrarily fast admin jumps. `lineage-grove-backlog-ropilm10`
  observed real recovery on a stopped copy of `lineage-seasons-dzjwnfc8`.
  Over 1,200 roots may queue at once. Allow the native work to run before
  advancing the calendar; check budgets and actual leaves, not just the clock
  or a global scan count that includes unpublished chunks. The fixture does
  not change growth rates, work limits or leaf blocks.
- `lineage-aquifer-continuity-kzn5p7bb`: configured ON, all 270 sections
  matched on restart after settling. See [the earlier flowing-fluid result
  and limits of this test](implementation.md#c2me-distant-horizons-and-world-generation).

### Combined candidate and remaining watchdog risk

All seven operational checks have passing runs on the same two substituted
runtime JARs (SHA-256 prefixes: Cross-Mod Fixes & Tweaks `64763f9acd3f`, Better
Seasonal Trees `36f1fc06fa3c`), radius 10 at setup and aquifer optimization
ON. Prestige still sets the successor radius to zero as designed. In addition
to the seasons, workshop and continuity results above, the combined reruns were:

- `lineage-persistence-x4xujxu0`: five restarts and paired restore; preserve
  the external lifecycle state separately from FTB.
- `lineage-peers-7andp8mr`: two players, reconnect and restored player passed.
- `lineage-split-5_yhcvm2`: 11.3 s to arrival, 20 TPS by 60.8 s, both clients
  free of the previous DH linkage error, 50 chunks reopened.
- `lineage-succession-ipkk173l`: interrupted promotion, three distinct
  successor seeds, archive checks, player reset and final restart passed.

**Unresolved technical risk:** the preceding `lineage-peers-pvh1ibx_` run
hit the 60 s watchdog with both players online. The server was synchronously
waiting inside `ForceLoadCommand` while preparing the 3×3 workshop area at
320/448; all six C2ME workers were waiting at the snapshot. This is not the
calendar flush stack. The original remains stopped: level time 0, no player
files, one readable full chunk at tick 442 among 49 sampled around spawn.
The same commands completed on retry with server recording enabled. That
is not proof the stall is fixed. Avoid bulk forced generation during live
play; if it recurs, capture in-flight chunk requests, worker stacks and host
I/O before the watchdog, and inspect the stopped save before reboot. Keep
this distinct from OFF/ON mask differences and from release qualification.

## Standalone start/stop stress (server only)

```sh
./test.main.kts start-stop-stress --server dist/build-114/server/good-content.zip \
  --world same --minutes 120 --timeout-minutes 45
```

Select the intended packaged server ZIP (Java 17). `same` (default) reopens the previous cycle's disposable save; `fresh` extracts a separate clean server for every cycle, including its world-management state. No client, existing player world, or release marker is used. Both modes take the shared pack-test runner lock.

`--minutes` (default 60) controls whether to **start another cycle**. The current cycle finishes even if it exceeds the budget. `--timeout-minutes` (default 30) is a separate fail-safe limit for each wait: startup marker, command reply, tick recovery, shutdown and resource release. Both options take positive whole minutes. No timeout counts as success.

After the playable server logs `Done`, the runner sends `list` on the dedicated console and waits for a fresh player-count reply. That marks command readiness, not world stability. Separately, the runner checks tick health: each boot must respond to fresh `forge tps` probes with ≥19 overall TPS across a 30-second observation window. A low sample or a gap over five seconds resets that window. Each `stop` must produce a fresh all-dimensions save acknowledgement, exit zero, and leave a parseable `level.dat`. Before another cycle the tracked process tree must be gone and the world’s `session.lock` acquirable. There is no fixed shutdown delay. In `same` mode the next boot checks the prior save hash before launch. A failed cycle ends the run without retry. Inspect `generated/test-evidence/start-stop-stress-*/events.jsonl` and `cycle-*/server.log`; only a terminal `passed` event means completion. Fixtures are retained: **fresh mode needs space for an unpacked server and save per cycle**. This checks server lifecycle, not player inventory continuity or release readiness.

## Fresh distributions: explicit, optional runtime tiers

New candidate descriptors require **original pinned ParCool and Valkyrien Skies JARs on both sides**. Native ParCool 4 replaces the Epic ParCool bridge, which must be absent. Valkyrien Skies registers a Chain Conveyor renderer in common and an unsupported vibration interface injector. Cross-Mod Fixes & Tweaks owns the two exact VS Mixin cancellations (via its packaged MixinSquared dependency) and the bounded VS vibration replacement. Packaging rejects any `bc-interface` derivative and requires the provider's cancellation service and JarJar dependency. MixinSquared cancels at target pre-apply, so packaging alone cannot rule out an earlier config-parse or server entrypoint failure. Build 109's `ready.json` records Smoke and both Tele Soaks passed on its exact ZIP pair (visual not run). That result does not qualify a later candidate or verify every integration.

**Earlier generated pairs containing a derivative are immutable local evidence**, and neither a package-ready nor Smoke-ready marker authorizes uploading them. Historical recipes and scripts remain in recovery and under `docs/historical/`; old Git history is retained, not the active pack index. No binary publication or redistribution authorization is granted by this change; review bundled dependency terms and produce fresh exact-pair runtime evidence before any release claim.

Lineage: World Succession & Inheritance is an active runtime provider for Scout Your Spawn and Threads: Discovery Cards & Lessons. Its custom initial-spawn search remains removed. For the ordinary source-aware build, supply reviewed ChemLib Hazards and Celestial Events JARs as **nonshipping** API fixtures. Only those two JARs belong in the fixture directory; neither belongs in `mods/`. Celestial Events remains a compile input for Fonts, Spirit Commerce and World Management, not an active source repository.

```sh
fixtures=$(mktemp -d "${TMPDIR:-/tmp}/bc-release-fixtures.XXXXXX")
cp ../mod_source/better-chemlib-hazards/build/libs/better-chemlib-hazards-0.2.0.jar "$fixtures/"
cp disabled/celestial-events/mods/better-celestial-events-0.1.0.jar "$fixtures/"
BC_RELEASE_COMPILE_FIXTURE_DIR="$fixtures" BC_RELEASE_FORCE_REBUILD_ALL=1 \
  ./release.main.kts --runtime-tiers smoke
```

Omit `BC_RELEASE_FORCE_REBUILD_ALL=1` for an incremental source-aware dist; omit `--runtime-tiers smoke` for package-only. Additional runtime tiers may be selected explicitly, e.g. `--runtime-tiers smoke,overworld-tele-soak,tele-soak`.

Fresh release preparation reuses source-identical bundled custom JARs and stages changed runtime sources in dependency order. Building uses `stageRuntimeJar`, not `clean`, `verifyFull` or a blanket repository test sweep. Native staging uses the shared `$HOME/.tmp/better-content-gradle.lock` and caps each Gradle invocation at two workers; the preparation job count does not bypass Forge/MCP cache serialization. Local verification belongs to the owning repository and is deliberately separate from release acceptance.

The ordinary route can reuse source-identical bundled JARs. The force switch instead rebuilds every active source-owned JAR with Gradle's `--no-build-cache --rerun-tasks`, in provider order, before packaging. Compile-only inputs are recorded in `release/provider-inputs.tsv` under the run's evidence directory and are not deployed. The current Cooking-retired source route rejects `--use-bundled-mods`; the force switch does not select or relax `--fresh-source-plan` qualification and does not run the owning repositories' test suites. Celestial Events is an active typed provider for Fonts in the candidate manifest. See [custom mod workspace](implementation.md#custom-mod-workspace).

The release flow refreshes Packwiz, snapshots existing releases, invokes the packager **once**, selects exactly one newly created complete ZIP pair, validates the archive inventory and unchanged hashes, then atomically writes `dist/<release>/package-ready.json`. This means packaged only, not client/server tested. The default `--runtime-tiers none` runs no runtime tier. Explicitly select ordered, nonduplicate `smoke`, `overworld-tele-soak`, and/or `tele-soak` with `--runtime-tiers`; neither `--soak-minutes` nor standalone `soak` is supported. Every selected tier runs on the **same unchanged ZIP pair**, with a fresh world/real client, shared runner lock and its ordinary full validation. No repackaging occurs after packaging. Previous accepted and failed releases are retained.

`dist/<release>/ready.json` is issued only if **requested Smoke passes** and every other tier requested in that release also passes. It is Smoke-certified, not proof of unrun Overworld Tele Soak, full Tele Soak or visual review. The immutable package marker records selected runtime tiers as `pending` and unselected tiers as `not_run`; the separate release result records `passed`/`failed`/`not_run`. A Smoke-ready marker records `passed`/`not_run` with exact candidate hashes and receipt hashes for passed tiers. A requested-tier failure leaves the package marker and failure evidence but **no** ready marker. Later standalone tier runs record separate evidence; they do not rewrite existing package or Smoke claims. `--skip-tests` does not exist. `dist.sh` is only a package-once primitive, not a release marker. With multiple retained ZIP pairs, supply both paths explicitly for standalone tiers.

### Strict qualified fresh-source candidate

This separate **pack-release route** still has its existing all-source qualification rules. The current consolidation deliberately uses the non-strict experimental route: freshly rebuild every included source-owned JAR, run existing source/unit checks, then run exact-artifact Smoke. No strict full-source qualification, Overworld Tele Soak, full Tele Soak, native campaign or visual acceptance is claimed. The user's later reduction of the Better Cooking **recipe-migration task** does not require using this strict route or completing unrelated Cooking gameplay gates to make recipe edits; nor does it grant an exception to strict-release requirements if that route is selected.

`./release.main.kts --fresh-source-plan /absolute/path/qualified-plan.json --runtime-tiers smoke` is the strict route, distinct from an ordinary force rebuild. Cooking is retired, not an active source or a bundled fallback. This path requires a fresh qualification for **every approved active custom source**, including a **new World Management JAR and supervisor script**: no fixed membership count and no substitution of Build 1's accepted World Management bytes. Plans and receipts bind source, test, build, provider hashes, native checks, supervisor snapshot and the independent current-request cohort bound (`BC_FRESH_SOURCE_REQUEST_NOT_BEFORE_UTC`). Qualified raw JAR hashes must agree with staged and packaged bytes. Build 1's historical archive/hash guard stays intact; it is not authorization for a new artifact. Unqualified or source-only projects cannot be activated to fill the cohort. Third-party binaries remain hash-pinned.

The standing full-pack world approval requires no per-run environment tokens. Strict source qualification remains mandatory even if no runtime tier is requested. Tele Soak, when selected, retains the complete raw-event/live-roster/remote-relocation/TPS/lifecycle checks; omitting it makes no Tele Soak claim. Packaging writes the separate `package-ready.json`; a selected Smoke must pass before its distinct `ready.json` exists. Smoke alone does not qualify recipe migration or gameplay. Never mutate accepted Build 1 or repackage a candidate after a failed tier.

### Independent visual tier (optional, separate invocation)

After a candidate is packaged, a **different identified reviewer** may conduct a fresh owned, real-client, in-world session and submit its capture/review receipts using `./release.main.kts --visual-tier /absolute/path/package-ready.json --visual-review /absolute/path/review.json`. Validation binds the actual package marker, unchanged ZIP hashes, provenance/inventory, candidate/world identity, reviewer independence, in-world screenshots and authentic input log, save and cleanup. A failed or stale review cannot become acceptance; attempted world identities are retained to prevent reuse. Success creates separate `generated/test-evidence/<run-id>/visual/receipt.json` and **never rewrites** `package-ready.json` or `ready.json`. No synthetic mouse evidence or old-world screenshots. The first Smoke-only candidate does **not** run this tier. Historical `--finalize-visual PENDING_JSON --visual-review REVIEW_JSON` is retained solely for previously issued pending receipts; it does not approve a new candidate.

## Local regressions

**2026-11-17 maintenance-value pruning:** the active Kotlin suite at that checkpoint contained **309 `@Test fun`
declarations**, down from 481. The 172 retired methods and original mixed classes are preserved
in the [retired meta-test archive](historical/retired-meta-tests-2026-11-17/README.md), outside
active compilation and execution—not as another maintained test profile. Counts are source
counts, not passing results. Synthetic approval/provenance/qualification fixtures and redundant
evidence bookkeeping were retired even inside driver/client test areas. Mixed classes retain
their useful assertions unchanged: game action/outcome checks, crafting-root calculations,
process/save/workspace/ZIP safety and real runtime-tier measurements. Actual gameplay scenario
implementations, native GameTests and custom-mod tests are unchanged. No blanket package
exclusion, weaker assertions or replacement qualification system was added. Both worker-provenance
bridges are archived; their previous failures are not converted to passes. Main/test compilation
passed after pruning; no test or world run was performed for this change.

```sh
./gradlew test
python3 .github/scripts/test_prepare_provider_jars.py
node scripts/test_tacz_machine_recipes.js
```

The small pack-local checks protect retained process cleanup, lifecycle/duration behavior, artifact materialization, provider staging and release-result identity. Local checks also require Node.js to execute the real KubeJS culinary policy consumer against its quarantined audit policy, proving that retained historical IDs install no recipes. The Python materializer checks retain their 30-second local test-process budget. The separate supervisor transaction check has its own three-minute local test-process budget; neither changes any pack runtime acceptance deadline. They do not start Minecraft and are not runtime-tier dependencies.

Feature regressions live in their owning independent source repositories under `../mod_source/`, using their documented JVM/native GameTest checks. Existing local behavioral coverage replaces duplicate source-text assertions. Pack-authored recipe/configuration/teaching choices do not acquire a false mod owner; the old bulk source/prose/recipe assertions were retired rather than recreated as a legacy suite.

Headless native tests do not prove real-client rendering or the full integration matrices that were deliberately removed. In particular the World Management shell supervisor stays pack-owned; pure archive/state tests do not establish its entire successor-world transaction.
