# World systems and player experience

## Content ownership

The modpack owns cross-mod progression policy, five active Machine Blocks, genuinely
cross-mod transition items, exact era-root recipes, optional transport gates,
learning surfaces, and player documentation. Owning mods keep lifecycle and
runtime logic.

| System | Owner | Pack boundary |
| --- | --- | --- |
| Deposits, chunks, samples, milling, crushing, sifting and canonical outputs | Realistic Ores | Physical and magical routes converge on shared products; no duplicate ore registration |
| Radiation and pollution | Retained native mods, including AdPother for its pollutants | Emission, detection and protection stay with their respective systems; the pack does not supply a shared radiation simulation |
| Heat storage/transport and Create Boiler Heater | Heat Sync | Provides era placement; native UI and hover own operating facts |
| Dimension Font obelisks, travel sessions, charge, and arrival sites | Dimension Drink | Pack recipes and learning surfaces may point to Fonts; the mod owns neutral charge generation/drain, session lifecycle, chunk tickets, and destination placement |
| Blood Altar bootstrap and tier reference | Blood Magic | The altar uses a cauldron (seven brass if crafted). Still Beating Hearts bootstrap LP; ordinary self-sacrifice and mob sacrifice tools open at tiers III and IV respectively. Craft four final-death fragments around rotten flesh and insert the Still Beating Heart for 1 LP/t per fragment. Combine hearts or add fragments in a crafting grid. Remove the heart to use the altar for crafting. Blood Magic's in-game guide remains the authoritative Tier 1-5 multiblock reference. |
| Occult physical components | Hexerei | The mixing cauldron uses six brass ingots and a vanilla cauldron (13 brass from scratch); impure chalk requires the three live Font trophies plus finite amethyst. Occultism retains rituals, spirit fire, bindings, servants, and the finite dimensional matrix |
| Occult storage | None | Controllers, stabilizers, remotes, satchel, wormholes, mineshaft, and miners are closed; finite AE2 storage and meteor-certus-rooted logistics remain |
| Vanilla boat durability, vessel-drop suppression, reinforced recipes | Cross-Mod Fixes & Tweaks owns recipes and damage policy; Tinkers' Construct & Create: Machine Parts & Performance rates handles and transfers vessel settings | No boat mutation or hiding scripts |
| Player-kill spirit release, spirit commerce, and wandering-trader lifecycle | Malum: Spirit Shard Trading | The mod owns credited-kill release through Malum's animated spirit entities, authored spirit-priced villager and wandering offers, and Local Market. Village jobs and workstations are vanilla; coins, emerald commerce, and eldritch/umbral trade are closed. Resident needs, gathering, settlements, resident barter and Player Stalls were extracted to a private source-only repository and are not active pack content. |
| TCon alloy composition and casting | Tinkers' Construct | Removes bypasses and authors exact cross-mod alloy recipes |
| Kinetic assembly | Create | Uses Machine Blocks only at listed direct roots |
| Pressure, plastic, and PCB processing | PneumaticCraft | Native compressed-air, petroleum/plastic, and PCB etching routes remain; ChemLib acids and gas-containment upgrades are absent |
| Electrical components and stationary generation | PowerGrid and MoreRed | Make a Generator Housing at 2 bar, independently of the Electrical Machine Block. Fit the rotor and windings; the housing alone generates no power. |
| Dragon ecology and materials | Ice and Fire | Replaces vanilla dragon-boss products; rare Overworld ecology supplies tagged products and equal-stat Dragonsteel TCon materials |
| Space expeditions | Creating Space | Electrical controls and native fuel/thrust checks; Twilight, Wastelands and Abyssal City are equal range-gated routes, not Fonts. Gameplay qualification is separate. |

### Stable pack IDs

- `kubejs:andesite_machine_block`
- `kubejs:copper_machine_block`
- `kubejs:brass_machine_block`
- `kubejs:airtight_machine_block`
- `kubejs:electrical_machine_block`

`kubejs:space_machine_block` remains retired even with Creating Space restored; the five IDs above remain active.

These are clean-break identities. Old `*_machine_casing`, seared/scorched,
circuited, Raw Impossible, and Impossible casing IDs are not part of the public
five-era graph and receive no aliases.

### KubeJS layout

Startup scripts register only the stable Machine Blocks and still-required
pack transition items. Server scripts are grouped by progression era,
transport, compatibility, utility, and narrow removal policy. Mandatory recipes
use exact installed IDs; optional addon recipes use explicit mod-loaded guards.
Ordinary integration scripts do not scan arbitrary recipe JSON, classify namespaces,
or silently skip mandatory roots. The narrow crafting-policy contract is an explicit
exception: its startup classifier checks loaded namespaces, and its final recipe
report inspects recipe JSON for named cut-family leaks and consumers. This does not
authorize a general audit framework; see [Crafting graph policy](progression.md#crafting-graph-policy).

### Item-hover annotations

Good Content owns one pack-authored item-hover annotation surface. Concise,
item-local pack facts appear through the normal tooltip pipeline, so EMI hover
and ordinary inventory hover show the same annotation. Static records live in
`kubejs/config/hover_annotations.json`; large stable families may instead be
generated from an existing authoritative config, such as formal glyph origins
or the TConstruct/Epic Fight handling catalogue.

The registry uses `bc.hover_annotations.v2`. Every static record has a stable
`concept_id` shared by equivalent item-local explanations, plus the owning
domain and authoritative implementation path. Hover copy stays the concise
local correction while Threads and loading briefs teach the broader model.

Annotations cover every pack-owned transition family and every curriculum-important
system with a natural item anchor when the native hover does not explain the pack's
model. An existing native tooltip counts as coverage when it already teaches that
model; the pack does not add a duplicate merely to claim ownership.

Copy may identify a capability root, lifecycle, process authority, requirement,
or another useful role beyond correcting an outright misconception. It still does
not repeat ingredients, layouts, attributes, or ordinary uses that EMI and native
tooltips already communicate. Dynamic stack state remains owned by the source mod.
World events, controls, onboarding, scouting, and other guidance without a natural
item anchor remain on their event, HUD, Lessons, Thread, or world surfaces.

### Learning surface hierarchy

Good Content uses several cooperating learning surfaces rather than a single
progression guide:

| Surface | Authority |
| --- | --- |
| The Threads Lessons reference | Spoiler-free fundamentals and changed mental models that should be available before the relevant event occurs |
| Contextual Thread cards | Discovering a broader rule through authoritative play evidence, preserving it across the lineage, and handing off to a precise deeper surface |
| Item-hover annotations | One- or two-line corrections tied naturally to a specific stack, identical in inventory and EMI hover |
| EMI, Ponder, and native GuideME/Patchouli or system screens | Recipes, apparatus, multiblocks, exact operating instructions, and dynamic state owned by the implementing mod |
| HUD, event, and world feedback | Immediate controls, warnings, scouting, rescue, and other guidance whose meaning depends on the live situation |

Shared concepts align equivalent explanations, but each surface keeps its own
depth. A lesson may lead to a known Thread and its native doorway; it
does not reveal an unknown card. Hover annotations stay concise and never grow
into lesson prose merely to reproduce another surface.

Authoring and review follow [Learning surfaces](world-and-player.md#learning-surfaces). There is no
active achievement ledger or replacement reward system.

### Spirit commerce

**Five core shards are represented in the locally staged Commerce JAR; staging is not gameplay qualification.** Ordinary
markets, professions and payments use **Power, Motion, Endurance, Renewal and
Control**. The five registered core shard items are
`spirit_shard_trading:{power,motion,endurance,renewal,control}_spirit`; they are
both physical currency and native Malum reagents. Eldritch and Umbral remain
specialist Malum items, not ordinary commerce currencies.

The current source uses the vanilla armorer (blast furnace) for Power,
cartographer (cartography table) for Motion, fisherman (barrel) for Endurance,
cleric (brewing stand) for Renewal, and weaponsmith (grindstone) for Control.
These five keep their full market tables and existing Font-map rules. The other
eight vanilla jobs (butcher, farmer, fletcher, leatherworker, librarian, mason,
shepherd and toolsmith) select job-specific goods from those tables. For example,
a librarian can sell books and a mason bricks. Each good keeps its original level,
shard type, price, quantity and stock limit; these jobs do not gain Font maps.
Workstations and village layouts are unchanged. Nitwits and unemployed villagers
gain no offers, and modded professions gain no new tables. Dynamic Villager
Trades is removed so it cannot reroll authored stock on restock. Employed
vanilla villagers with missing, explicitly empty or emerald-only stock generate
spirit stock for unlocked levels. Valid saved offers keep their remaining uses. A save
that uses the removed custom stations or professions has no migration path.

The five markets retain the original eight stock templates and add five finite
utilities per market. With duplicate fires collapsed, 313 authored wandering rows
supply 310 distinct rows. Visits still select **12 goods plus the matching fire**;
native egg/Font offers remain separate. Some selections bring companion offers
(e.g. camera and film, Millstone with small Cogwheels and Hand Crank). Each is
priced and depleted separately. Ledger v4 adds only the new utility balances to
v3 saves, never refilling depleted goods. Back up before upgrading: older builds
cannot read a v4 ledger. Existing traders may reselect when their catalogue changes.

Unsolicited Advice has 100 personal cases including 60 utility referrals. A leaflet
names a possible stockist, never reserves goods or steers the next visit. Only
Spiritmongers trade; the runners have no shop. No Soliciting affects runners only.
The [five-market catalogue research](spirit-commerce-five-market-catalogue.md)
has not been adopted as runtime data. Final catalogue selection/pricing remains
separate work; existing Font destination relationships are unioned under the
merged themes, not expanded to new destinations. Existing stock uses are not reset.

Player-credited kills immediately release spirits at the dying mob through
Malum's floating, homing entities. Native mappings and eligibility remain
authoritative, including mapped passive animals. Only the unmapped fallback is
hostile-only. Spawner-origin mobs, already-soulless victims and economy actors
release none. Converging ordinary outputs are summed and split at stack limits;
there is no dual payout or new Tempo source. Tagged ritual identities and exotic
outputs remain distinct. Currency stacks to 64 without delivery receipts.

Malum's old internal type/property names remain where native blockstates, ritual
selection, particles and indexing need them. Their shard suppliers resolve to
**five core plus two specialist items**; they do not impose seven separate ordinary
reagent requirements. The native pouch retains 27 generic slots and the altar
retains nine generic indices—container capacity is not an extra spirit category.
Existing creative-tab and recipe-viewer policies hide raw native ordinary shards;
actual client behavior remains unverified. Obsolete economy-to-native refinement
adapters are retired rather than converted into self-to-self recipes.

**Release hold:** nine pairs of native recipes lose input distinctions after
merging. Their exact IDs and unresolved output-selection risks are recorded in the
[five-spirit recipe follow-up](design.md#five-spirit-recipe-follow-up-release-hold).
The foundation preserves their IDs/outputs/costs; it has **not** disabled them or
chosen substitute reagents. Native first-match order is not an acceptable
resolution. All authored tests are **UNRUN**; do not deploy this source candidate
before catalogue/recipe follow-up and authorized runtime qualification.

### New worlds and backups

**Lineage needs more than the FTB ZIP.** A manual FTB Backups 2 archive on
Build 155 (`lineage-persistence-vz5ngdmg`, disposable generation zero) contained
`world/` but not the external `.lineage/lineage-v5.tsv`.
For a recovery point, cleanly stop the supervised server outside a succession,
verify a successful save and no pending reset, then preserve the world, the
entire matching `.lineage/` directory, server properties,
configuration and build identity together. Keep an independent copy off-host.
Do not mix generations, clear recovery vetoes, or boot a restored world with
missing lifecycle state. Test on an isolated copy using `./run.sh`; compare
lineage ID, generation, seed, inventories and important builds before admitting
players. A ZIP alone or a successful server start isn't a recovery test.

The refactor supplies no old-world identity migration. Create a tested backup
before updating an existing world. New worlds are the supported baseline because
deposit identities, placed small chunks, disturbed radioactivity, and Machine
Block identities all participate in saved state.

Electrochemistry and Arena Trials are excluded from the active pack as of 2026-11-17.
Existing saves containing their fluids/items, arena sites or pending machine/match
state require a separate recovery review; no migration or world reset is supplied.
Seasonal Trees remains in the candidate for fresh worlds. Seasonal Daylight
and Mining Lamp remain removed. [Simple Day Length Extender](../mods/simpledaylengthextender.pw.toml)
uses a [fixed split](../config/simpledaylengthextender-common.toml): sky ticks 0–11,999
run at one-third speed, then 12,000–23,999 at normal speed. At 20 TPS without
sleep or pauses, that is 30 minutes of day and 10 of night including twilight.
The Serene Seasons calendar still counts 24,000 simulation ticks per calendar day.
Nuclear Engineering is restored with its original registry IDs. The separate
Ironstone retirement still makes this a new-world candidate, not a save migration.
Seasonal Trees' new-world spring initialization does not reset old
saved calendars or reconstruct damaged old trees. None of these candidate
behaviors has exact-pack runtime acceptance or an established-world migration.

## Dimensional Font ecology and resource links

The three enabled expedition Fonts share a radial court, a decorative field with candles and shallow pools, and a dimension-specific block palette. The 2026-11-16 source candidate replaces copper structural placements with stone bricks and copper roof shapes with corresponding deepslate-tile shapes, including village and arrival-site paths. Geometry and existing layout versions are retained. Bumblezone sites still form three dense wax and hive clusters. Tree biome sites use stripped local logs for their supports and roof ring; treeless sites omit these. This is future-placement-only: existing sites are not scanned, converted or migrated. The source candidate is not yet packaged or gameplay-qualified.

| Font | Salience aspects | Spirit map sellers (five-market source candidate) | Field vocabulary | Renewable or dimension-linked materials | Pack systems that consume them |
| --- | --- | --- | --- | --- | --- |
| Nether | Power, Endurance | Power, Control | Blackstone, basalt, brick, magma, red candles | Wart, blaze powder/rod, magma cream, basalt | Heat Sync Boiler Heater, PneumaticCraft thermopneumatic plant, TCon Scorched Brick, Nether Font Libation |
| Aether | Motion, Renewal | Motion, Renewal | Holystone, icestone, aerogel, pale sky stone | Blue berries, swet balls, skyroot leaves/logs, aerogel, blue aercloud | Rotational Compressor, Clockwork air compressor/propeller bearing/gas thruster, jet boots, Aether Font Libation |
| Bumblezone | Power, Motion, Endurance, Renewal | Endurance, Motion, Renewal | Beeswax, ancient wax bricks and eyes, brood honeycomb, yellow candles | Pollen puffs, honeycomb, honey, carvable wax | Create mechanical harvester/plough, Airtight Upgrade, Bumblezone Font Libation, existing nursery systems |

Map offers use the saved index of already discovered natural Fonts. The five-market source preserves the union of each merged market's previous destination relationships; the salience-aspect column does not independently grant additional destinations. Existing dormant Ratlantis relationships are retained, not newly enabled by this consolidation. Maps rotate within that set after sale. The index lookup neither loads nor generates chunks. Resident spirit villagers receive a map listing at level two; wandering spirit traders can add a map to their authored catalogues.

### Libation and Pourer

A Create basin mixes one bucket of water with three native ingredients into one bucket of the matching Font Libation. An overhead Font Pourer accepts fluid through Forge fluid capability or a bucket, but the Font itself does not accept pipes. Place the Pourer exactly two blocks above the Font with one air block between them. During an active run, the updated Pourer checks each tick and spends as many whole millibuckets of matching libation as the missing charge can accommodate, at 48 charge per millibucket. A bucket supplies 48,000 charge. With enough fluid, the Pourer can offset the full default drain of 80 charge per second plus 40 per player. The Pourer is idle when there is no active run, its fluid does not match the Font, or the air gap is obstructed. It never loads chunks.

### Recipe audit

The three live Fonts attach native materials to themed machines: Nether thermal
processing, Aether mobility and Bumblezone farming. The retired Ratlantis Font
has no libation or mandatory machine ingredient. Meteor Certus Quartz replaces
Ratlantis components for electronics and logistics, while native Rats materials
are found in rare Overworld biomes. The hand workshop remains available before
dimensional expeditions; three live libations are optional fuel.

The pack recipe source is `kubejs/server_scripts/progression/85_dimension_font_ecology.js` plus the focused recipe scripts referenced above. Runtime validation must check registry IDs against the installed Aether, Bumblezone, Rats, Create, PneumaticCraft, Heat Sync, and Clockwork JARs. The worldgen screenshot harness is a separate minimal-mod development runtime; it is not shipped in the pack.

## Ordinary Rats and retired Ratlantis rehoming

Normal players cannot enter Ratlantis. Rats 8.1.3 is installed, but the stopped Build 115 save lists its optional `ratlantis` built-in datapack under **Disabled**. Its biome, ores and optional loot are not active just because the JAR contains them. The retired Font is not restored and both token and portal outputs remain closed. See the [mining-access audit](audits/build-115-mining/README.md). Better Ratlantis Logistics and its custom abyss, sunken vaults, bait rule and three custom components are removed. Native cheese and rat taming follow Rats' own behavior. Existing player worlds are preserved; this candidate supplies no automated Ratlantis migration.

The earlier Ratlantis rehoming into Overworld coastal and cave biomes is retired. Pack-authored Ratlantis ores, plants, structures, special spawns and fishing injections are removed; ordinary Rats remains installed with its native non-Ratlantis gameplay. Saved structures and entities are not deleted. The exact runtime recipe, loot and visibility surface still needs candidate-matched verification.

The native Starcatcher 5 trial retires the Overworld ocean substitutions for chorus crab, end glow and voidbiter. The normally closed End limits optional collection completion; see [fishing](design.md). The retired Ratlantis fishing injection is not a route for ordinary Rats items. Aquatic Ambitions' mechanical conduit retains marine alloys and the native conduit, substituting one meteor Certus Quartz crystal for the removed custom mechanism. Retained Rat archaeology uses obtainable amethyst and ordinary Rats cheese in place of inaccessible Ratlantis inputs; the hat and upgrade remain available by their authored recipes. Conventional fixed Rats tools remain closed by the Tinkers policy; unique weapons, bows, armour and rat upgrades remain native. Exact recipe and fishing behavior still needs candidate-matched verification.

The former Ratlantis-depths design is retired. Historical distribution ZIPs and evidence preserve their own content and are not rewritten.

## Midgard biome integration checklist

Use this list when changing the **fresh-world** biome pack. Start with where biomes actually generate, then check what players can find and survive there. A biome need not offer every resource. A required resource does need a reachable habitat and a usable drop before its first mandatory use. Keep older worlds on their original builds; never regenerate a shared world to test a change.

**Build 152 · first integration candidate.** [Completion plan](#midgard-completion-plan) · [Detailed checks](#first-checks-where-things-generate). Run `20261219T083850Z-3616258` force-compiled all 48 mods. Both archives contain the 33 checked habitat, climate and preset inputs. Exact-pair Smoke passed; the six stair-model warnings did not recur. Check separate receipts for the two Tele Soaks. Smoke is not survival, multiplayer or visual qualification.

**Generated evidence · Build 152 Smoke** · `2035470883242020178` · `midgard:snowy_windswept_hills` spawn `(-80, 95, -160)` · season tick 973. The stopped save retained all 204 expected climate entries. Of 669 full chunks, 204 had a section at Y=80–95 or 96–111 entirely in this biome. Counting only single-biome Snowy Windswept Hills sections in those chunks found 327 pine branches, 1,296 pine leaves and all six land forage blocks: 16 wild tomatoes, 14 carrots, eight onions, eight beetroots, five potatoes and one cabbage. This confirms generation, not harvest, travel or annual availability. Check the other habitats in fresh chunks.

**Pre-integration baseline: Build 151.** Exact-pair Smoke passed (`20261219T070829Z-2549858`): all 48 source mods rebuilt, real client joined, renderer and heartbeat verified, world saved and server stopped. The saved Overworld used the rebalanced 204-entry table. Neither Tele Soak nor visual review ran. This is preparation evidence, not a friends' playtest result.

**Historical baseline.** Build 150 passed Smoke (`20261219T043050Z-723987`). Its saved Overworld used `midgard:midgard_noise_settings`. A read-only count of the biome cells in all 590 fully generated Overworld chunks in that save found ten vanilla biome IDs and **no Midgard biome**. Six Seasonal Flora species occurred there. This proves neither that Midgard is missing nor that its habitats work. A separate, smaller fixture found `midgard:maple_forest` near `(432, 111, 480)` on seed `220033`. Use that as a search lead, not a full-pack result.

### Local rarity in Build 150

**Reported during preparation:** Midgard biomes seem rare (player build and seed unconfirmed). Build 150 can produce long stretches with none. The [fresh-world rebalance](#midgard-land-coverage-after-build-150) targets roughly half of **land** across seeds. Actual travel and access to required habitats still need checking; escalate excessive travel or inaccessible progression as an enjoyment blocker.

[Eight-seed sample maps](assets/build-150-midgard.png) · Separate disposable server diagnostic `midgard-range.SMbr5G/run-2iv8yt5q`, not Smoke. We sampled the biome source at estimated surface height on squares centered on **X/Z 0,0**, not necessarily spawn. Each row uses an evenly spaced grid per seed, including oceans. These are sampled IDs, not exact land areas, tree cover or eight generated worlds.

| Extent on each axis | Grid spacing | Midgard samples | Excluding ocean and vanilla river IDs | Mean distinct Midgard IDs per seed |
|---|---:|---:|---:|---:|
| ±1,024 | 64 | 233 / 8,712 (2.7%) | 6.4% | 1.4 |
| ±2,048 | 64 | 1,677 / 33,800 (5.0%) | 11.9% | 3.0 |
| ±8,192 | 256 | 3,151 / 33,800 (9.3%) | 20.3% | 8.6 |

- **Generated check:** A fresh instrumented Build 150 server used the Smoke seed `-7160160516302792529`. Within 1,000 blocks of spawn `(-160, 79, -176)`, 0/766 samples were Midgard and 697 were ocean. The stopped save confirmed White Shore `(1536, 62, 192)`, Sparse Aspen Forest `(1792, 66, 64)`, Autumnal Aspen Forest `(-1536, 132, -2816)` and Aspen Forest `(-1280, 62, -2944)` at the sampled surface cells, plus Steppe nearby. Sparse and autumnal aspen target chunks contained living aspen branches. The save was in early spring. Across all 40 overlapping grid points, 37 saved biome cells matched predictions at the estimated height; verify individual destinations in chunks.
- **Seed variation:** Seven additional seeds (`220033`, `424242`, `1`, `123456789`, `-7654321`, `8675309`, `909090`) used reconstructed noise and TerraBlender sources. On the Smoke seed the reconstruction matched 10,459/10,497 live IDs. At ±2,048, `424242` had only one Midgard sample (White Shore) versus 383 on `220033`. Across all grids, 16 of 17 selected IDs appeared. `midgard:arid_peaks` was not sampled; its reachability remains open.
- **Why the gaps:** At ±2,048, changing only the two climate channels in memory from the pack's `0.025` settings to Midgard 1.3's channels raised mean local variety from 3.0 to 6.25 IDs per seed. Separately, the base climate table without regional overrides yielded 8.2% Midgard versus 5.0% with TerraBlender. These effects aren't additive. Check the player's seed and compare travel and [climate borders](design.md#broader-climate-zones-for-fair-temperature-exploration) before tuning either. Don't remove mod habitats or change an existing world's generator.

### Midgard land coverage after Build 150

**Preset shipped in Build 151; coverage measured separately in a disposable diagnostic.** The [normal preset](../datapacks/worldgen_compat_fixes/data/minecraft/worldgen/world_preset/normal.json) now targets **45–55% of land** in actual `midgard:` biomes after TerraBlender. Exclude oceans and vanilla rivers; don't count vanilla IDs with Midgard vegetation. The fork's `forest/land.py` splits 45 existing ranges across 16 vanilla biome types, retaining part of each. It uses the existing ridge noise (`weirdness`) for inland variants and `erosion` for mountain flanks. No noise function, terrain setting, climate scale, biome temperature or provider weight changed. The resulting 204 entries still select the same 67 IDs.

[Local before/after maps](assets/midgard-land-local.png) · [Regional before/after maps](assets/midgard-land-regional.png) · Maps show the original eight seeds at finer spacing. The table uses equal spacing within each row and pools land samples, not per-seed percentages. Forest means a `midgard:` ID ending in `_forest`, not measured tree cover.

| Origin-centered square · spacing | Seeds | Build 150 preset → candidate, % of land | Midgard forest, % of land | Mean distinct Midgard IDs per seed |
|---|---:|---:|---:|---:|
| ±2,048 · 128 | 64 | 19.0 → **47.6** | 7.9 → 24.6 | 2.5 → 5.7 |
| ±8,192 · 512 | 64 | 19.4 → **47.8** | 8.4 → 26.0 | 7.0 → 11.3 |
| ±32,768 · 2,048 | 56 | 18.3 → **47.2** | 7.8 → 27.1 | 12.9 → 16.0 |

- **Method:** Disposable instrumented server `midgard-half.3hdNEo/run-b0ef9msj`, candidate preset SHA-256 `822b0e5dd9454b9ea93f0110150195fa68793df465b32f58704db6ec7e92600d`. Paired biome-source queries at estimated surface height, not 64 generated worlds. Seed `424242` used the live candidate source; its reconstruction matched 10,497/10,497 IDs. Other seeds and the Build 150 control used reconstructed noise, TerraBlender and Alex's Caves inputs. The original eight plus the first 24 of 56 Java `Random(20261219).nextLong()` seeds informed tuning. The last 32, not used in tuning, yielded **48.9%** at ±8,192 and **48.4%** at ±32,768. Only the 56 added seeds have the widest grid.
- **Access:** At ±2,048 the number of grids with no Midgard forest fell from 29 to 7. Two frozen starts still had no Midgard sample at all. Don't replace frigid habitats with warmer Snowy Windswept Hills to enforce a per-seed quota. On the finer `424242` local grid, Midgard rose from one sample to 1,508 of 2,336 land samples. Early-spring saved chunks confirmed maple `(312, 66, 104)`, pine `(384, 88, 192)`, autumnal aspen `(320, 83, 448)` and aspen `(512, 141, 384)` with matching living branches, all within 535 horizontal blocks of spawn `(128, 64, 16)`. All 204 saved climate entries matched after Minecraft quantization.
- **Boundaries:** Across 257,856 distinct seed/X/Z queries, no sampled third-party biome changed and no previously observed ID disappeared. Ocean and river rows are unchanged, but 175 land/water classifications switched at equal-distance ties, mostly desert to river. Among adjacent 128-block local land samples with known Cold Sweat baselines, midpoint gaps of at least 5 °C were 17.6% before and 17.7% after. That's a sampling check, not a test of body temperature or border exploits.
- **Follow-up:** All 17 selected Midgard IDs appeared in queries, including Arid Peaks and Monsoon Forest. Verify actual chunks, drops and travel. At ±8,192, old-growth pine taiga fell from 1,007 to 245 samples, meadow from 1,521 to 402 and desert from 2,065 to 815. Prioritize white pine, fruit habitats, forage and desert resources. Two `PoiSection` registration errors recurred at underground Lootr barrels `(334, -27, 460/462)` on `424242`; cause and impact are unverified. Save and shutdown completed.

### Five biomes outside normal generation

Build 150 inherited these omissions from [Midgard Forge 1.3](https://www.curseforge.com/minecraft/mc-mods/midgardd/files/8771457). Its distributed normal preset matched upstream. The stopped Smoke save's `level.dat` also matches all 150 Overworld climate entries in order, including their parameters at saved float precision: **50 vanilla and 17 of 22 Midgard biomes**. Neither the rebalanced normal preset nor `midgard:hot_biomes` selects the other five.

| Biome | Upstream placement history |
|---|---|
| `midgard:clearing` | One entry in Forge 0.1 through [1.2](https://www.curseforge.com/minecraft/mc-mods/midgardd/files/8254331). In 1.3 the exact same climate range selects `minecraft:birch_forest`. |
| `midgard:westlands` | Five entries through 1.2. In 1.3 one became `minecraft:badlands` unchanged in range; the others were redrawn across badlands, steppe, savanna and xeric shrubland. |
| `midgard:dunes` | New in 1.3. Has golden-sand surface rules but no climate entry. |
| `midgard:eroded_steppe` | New in 1.3. Has warm-sand and grass surface rules and pine scrub, but only ordinary `midgard:steppe` is selected. |
| `midgard:subtropical_pine_forest` | New in 1.3. The separate `midgard:single_test` preset fixes the entire Overworld to this biome. It isn't in the normal preset menu tag. |

The [1.3 placement rewrite](https://github.com/SbeevYT/Midgard-Forge-1.20.1/commit/05e87ce3b9e4bcec449a1ba16e9936db4faffa65) preceded the [move to world presets](https://github.com/SbeevYT/Midgard-Forge-1.20.1/commit/c1971e6ebb3d8436d8e2b5195c96acf2744fd7e4); the move retained all 150 entries. No alternate normal placement was found in upstream code or Build 150's mod and pack references. Surface rules, structure tags, tree stands and Cold Sweat settings act on a biome **after** selection. The history doesn't establish why the author left these out or whether they're finished. Keep them out of normal generation and don't count them as resource locations.

### Midgard completion plan

**Goal:** players can start, survive, progress and return to the same world. A biome can intentionally lack a resource. A required resource cannot depend on an unselected biome, an inaccessible region or a tool made from that resource. Use the 21 checks below as the record; the phases describe the order of work, not a second checklist.

| Phase | Work | Evidence needed to close the phase |
|---|---|---|
| 1. Establish habitats | For each of the 17 selected biomes, inherit the appropriate integrations of its nearest vanilla habitat without erasing local differences. Check effective tags, provider overrides and mods that name biome IDs directly. | Confirm terrain, surface, vegetation and biome ID in generated chunks. Record actual sites for third-party and reduced vanilla habitats. A registry entry or `/locate` result alone doesn't count. |
| 2. Prove a viable start | Check spawn, water, food, shelter, tools, forage, farming and fruit. Verify access, not parity with previous abundance: the pack has no settled resource balance. | Demonstrate a first-day survival route from spawn without commands. For all 18 fruit selectors record a suitable habitat or intentional exclusion. Verify usable drops and regrowth without duplicate static trees, displaced stands or propagation bypass. Don't tune spawn rates to compensate for changes in land area. |
| 3. Verify climate and seasons | Run alongside phase 2. Use Cold Sweat's climate bands to guide snow, weather and fertility; treat Monsoon Forest as tropical. Keep every biome's ambient baseline habitable year-round without flattening climate differences. | Check the full seasonal range, day/night and shade against the default limits. In generated biomes compare summer/winter and wet/dry conditions at similar elevation. Verify body response, snow/ice, rainfall, refill, crop fertility and travel across borders. Test local hazards separately. |
| 4. Trace progression | Bees and rare woods, wildlife and fishing, structures, geology/caves, materials, fire and physics. Start with resources required by the earliest recipes. | Trace each required input from a natural site through harvest to its first use with gear available at that point. Verify viable alternative sources before accepting a missing habitat. Check village access, loot and the two `424242` barrel errors after reload. |
| 5. Verify living plants and finish repairs | Dynamic Trees, seasonal canopies, Seasonal Flora, stairs, RU retirement and obsolete contracts. Start the dependency audit in phase 1; add regressions with each fix. | Check all eight tree species through growth, felling and seasonal recovery; all 46 flower definitions and natural examples across the eight habitats. Verify picking, relocation and annual renewal through restart. Resolve six stair warnings in-world and on reload. No mandatory RU references or unreachable required stock. Update and run the five approved contract replacements below with equivalent or stronger coverage. |
| 6. Qualify the intended build | Multiplayer and performance. Retest changed areas first, then use the [release workflow](testing.md#fresh-distributions-explicit-optional-runtime-tiers) when requested. | Two clients agree on harvest, tree state and seasonal changes after unload, reconnect and restart. Check generation stalls, tick time and save cost. Force-rebuild a new pair after fixes; run Smoke and both Tele Soaks on that same pair. Record visual review separately. Neither a soak nor a single-client Smoke substitutes for the two-player checks. |

**First field pass.** Use fresh disposable copies, not the saved Smoke fixture. Start on `424242` (four nearby Midgard forests), `-1535490660543788666` (dry-region lead), `1772019404930784439` (frozen-region lead) and `-7160160516302792529` (coastal control). Confirm each actual spawn before measuring travel. Use scouting only to identify sites, then test access in survival. Search outward to 2,048 and 8,192 blocks, recording elapsed travel, gear, season, searched area and misses. These are reporting distances, not acceptable walking distances for essentials. Add targeted seeds for missing habitats. Prioritize old-growth pine taiga/white pine, meadow forage, desert resources, Arid Peaks and Monsoon Forest.

**Repair rule.** Determine whether a miss comes from biome selection, a consumer's selector, feature order, soil, season, rarity or drops. Compare with the same seed and a suitable vanilla control before editing. A miss in both is inconclusive. Prefer a narrow consumer tag or configuration change. Repeat in newly generated chunks, including a negative control where the feature should stay absent. Keep the 45–55% aggregate land target, both `0.025` scales, Tectonic terrain, regional providers and five upstream omissions. Rerun the [coverage comparison](#midgard-land-coverage-after-build-150) if placement inputs change.

**Before the shared world:** resolve save, restart, synchronization, survival and mandatory progression blockers, including impractical travel or grind. Resolve generation-dependent gaps before settling terrain: new placements won't reliably populate explored chunks. Keep a matching build and backup for recovery; test restores on copies, never assume a reset or downgrade is safe. **Full checklist closure** requires evidence or a justified intentional exclusion for every item. Cosmetic refinements and optional rarity tuning can remain explicitly deferred for player feedback unless they obstruct play. Record why, what would reopen them, and any unrun checks; deferred does not mean passed.

### Midgard habitat checks after Build 151

**Build 152 scouting plan, not field results.** The overrides extend specific consumers, not the global terrain, temperature limits or spawn rates. The four seeds below cover all 17 selected IDs in the earlier [biome-source diagnostic](#midgard-land-coverage-after-build-150). Coordinates are **scouting leads** (X/Z), not verified sites, harvests or spawn distances. Confirm at the actual surface before sampling. Fruit names indicate selector eligibility only; check Dynamic Trees' splice order and actual species, especially where a mod supplies a static nest tree.

| Seed | Midgard biome and X/Z | Vanilla comparison | What to check |
|---|---|---|---|
| `424242` | Maple Forest −256/512 | Forest | Apple, fig, kiwi, forest nests |
| `424242` | Aspen Forest 640/320; Autumnal Aspen Forest 256/640 | Birch forest −3328/−2304 | Pear, forest nests, autumn palette |
| `424242` | Sparse Aspen Forest 3328/1280; Sparse Autumnal Aspen Forest 3072/−1536 | Meadow −3328/3968 | Pear, plains nests, land forage |
| `424242` | Pine Forest −192/−320; Sparse Pine Forest −896/−2688 | Old-growth pine taiga −2688/1536 | Hawberry, blueberry, cold weather; white pine in control |
| `424242` | Forest Edge −384/−3840 | Plains/forest margin | Apple, fig, kiwi, orange, lemon, plains nests |
| `424242` | White Shore 64/−512 | Beach 192/−128 | Pineapple soil, coastal fishing |
| `-1535490660543788666` | Xeric Shrubland 896/−128 | Desert −896/−384 | Hamimelon, desert nests, camel, monitor, snake, sand |
| `1772019404930784439` | Autumnal Maple Forest −8192/−1024 | Forest | Apple, forest nests, cold weather |
| `1772019404930784439` | Boreal Forest −3584/−6656 | Taiga 4608/2048 | Blueberry, persimmon, taiga villages |
| `-7160160516302792529` | Monsoon Forest 1024/448 | Jungle −1280/1408 | Tropical calendar, four Ube's crops, jungle nests, orange, cranberry, mango, lychee, mangosteen, durian, peach, bayberry |
| `-7160160516302792529` | Riverbank 2432/−1664 | Swamp 1472/−1856 | Rice and cranberry; tea in swamp control |
| `-7160160516302792529` | Steppe 1600/−448 | Plains 2688/1024 | Plains nests, savanna wildlife, villages, outposts |
| `-7160160516302792529` | Arid Peaks 0/−320; Snowy Windswept Hills 768/−1920 | Stony peaks / windswept hills | Emerald eligibility in both; mountain skarn in Arid Peaks, not inferred from hill status |

### First checks: where things generate

- [ ] **Preset and biome reachability.** Confirm the 17 selected Midgard biomes in fresh full-pack chunks. Verify white pine in `minecraft:old_growth_pine_taiga` and golden and warm sand in `midgard:xeric_shrubland`. All eight Seasonal Flora habitat tags still name selected biomes, including five for meadow and three for warm. These are possible sites, not observed yields.
- [ ] **Other biome providers.** Build 150 logged TerraBlender registration for Hexerei, Ars Nouveau, Ars Elemental and Quark. Locate Willow Swamp, Vexing Archwood Forest, the elemental forests and Glimmering Weald, then confirm generated chunks and their resources. Check Alex's Caves at depth. Registration and a successful `/locate` alone aren't proof of usable terrain. Check whether `ArchwoodRegionMixin` redirects `ars_nouveau:archwood_forest` to `lineage:vexing_forest` before using the old ID for temperature or successor preferences.
- [ ] **Climate and terrain.** Compare multiple fresh seeds for biome area, border frequency and travel from spawn to required climates. Keep Tectonic's terrain router, both `0.025` climate scales, Midgard surfaces and vanilla large ore veins off. Check shorelines, riverbanks, peaks and cave openings. See [climate intent](design.md#broader-climate-zones-for-fair-temperature-exploration).
- [ ] **Biome tags.** For each reachable biome compare effective `minecraft`, `forge` and mod-specific tags with actual ground, precipitation and vegetation. Start with `forest_edge` (Forge forest), `steppe` (Forge savanna), `monsoon_forest` (Minecraft jungle), `riverbank` (not automatically river), `white_shore` (beach) and `arid_peaks` (mountain). Check hot/cold, wet/dry and snowy tags independently. Prefer a consumer-specific tag over a broad tag that also changes ores, mobs and structures.

### Food, temperature and first settlement

- [ ] **Fruits Delight — selector additions awaiting field checks.** Its 18 `fruitsdelight:plants/*_biomes` tags resolve through vanilla IDs and optional Biomes O' Plenty/Terralith entries, with no Midgard IDs in the Build 151 server archive, including nested tag references. DT Fruits Delight reuses those tags for 13 tree selections including apple oak. Verify the effective runtime order against Midgard's stands. [Additive plant tags](../kubejs/data/fruitsdelight/tags/worldgen/biome/plants) now cover all 18 in source. Compare the [specific assignments](#midgard-habitat-checks-after-build-151) with vanilla controls. Don't assign every fruit to every forest.

  | Habitat to compare | Vanilla control | Check first |
  |---|---|---|
  | Maple, aspen, forest edge | Forest, birch forest, plains | Apple and pear across all variants; check fig and the separate lemon feature at forest edges |
  | Boreal and pine | Taiga, snowy taiga | Hawberry, persimmon and blueberry fields |
  | Monsoon and wet river margins | Jungle, sparse jungle, swamp | Mango, lychee and peach in monsoon forest; apple and fig on riverbanks; cranberry fields in both |
  | White shore and dry lowlands | Beach, desert | Pineapple on suitable beach soil; hamimelon only where desert conditions fit |

- [ ] **Wild fruit access and ownership.** The Build 169 Smoke debug log (`20261222T043610Z-1873877`) loads `dtmidgard:default` both before and after `dtfruitsdelight:default`. The pack's [Overworld rules](../trees/minecraft/world_gen/overworld.json) restore native fruit selections on [those replacement stands](../kubejs/data/wild_fruit_trees/tags/worldgen/biome/replaced_stands.json) and add apple oak only outside the thirteen fruit habitats. Recheck the final selector order on provider updates to avoid missing or doubled choices. Check new terrain for apple oak in plains, native pear in birch forest, and tropical fruit in monsoon forest; no duplicate static fruit trees or displaced stands. Check the thirteen core trees at native selector weights; wild fields retain the extra 1-in-8 roll. Find a productive tree/field, harvest, return after regrowth and use the food in cooking/drinks. Keep protected stock non-plantable. Check sweet berries and sourceberries too; don't count retired salmonberries.
- [ ] **Fresh-world fruit handoff.** With both updated mods and pack data, check [all 19 families](design.md#fixed-location-forage-extensions). Confirm wild fields on white sand and xeric sand, attached stems after picking and regrowth, and persistent hanging supports. Have two players pick the same fruit, unload/rejoin and revisit; verify one yield, no ghost harvest and no catch-up burst. Try portable planting, fake-player use, bonemeal, Silk Touch, tree growing and nursery draws. Check slicing, cooking, pumpkin and ordinary forestry controls. Measure replenishment over 50,000 active ticks, not a calendar day; check native golden apple yield separately.
- [ ] **Cold Sweat — ambient habitability.** Check all 22 [Midgard baselines](../config/coldsweat/world.toml) against the unmodified [habitable limits](../config/coldsweat/main.toml) (10–37.78 °C), including seasonal offsets and shade. Convert `mc` to °C before comparing. Build 151's dry single-biome calculation gives a winter minimum of **7.5 °C** for Autumnal Maple, Boreal, Pine and Sparse Pine forests and a summer maximum of **38.1 °C** for Monsoon Forest, Steppe, Subtropical Pine Forest, Eroded Steppe and Westlands. That's nine of 22 definitions, six of 17 selected. Source now uses 19–21.5 °C and 30–32.5 °C respectively, giving 11–36.5 °C across all 22 with seasonal offsets and shade, without activating unused biomes or widening global player limits. Verify actual ambient and body response in fresh chunks; record elevation, wetness, immersion and nearby heat separately. This is a configuration calculation, not a gameplay result. Track non-Midgard coverage separately: 31 configured vanilla biomes also cross a limit, including deliberately extreme climates in the [existing five-band design](design.md#five-band-biome-temperature-baselines). Don't claim pack-wide habitability from a Midgard pass.
- [ ] **Serene Seasons, Weather2 and water.** Source changes native `2.0` to `0.6` for four aspen variants and `0.25` for regular and sparse pine forests, matching birch and taiga respectively. Check snow, ice, storms, crop fertility and rain collection there. The new tropical tag adds `midgard:monsoon_forest`; verify seasonal behavior against jungle. Check drinking-water access and refill behavior in dry starts. Don't change world climate noise to fix body temperature.
- [ ] **Forage and farming.** The pack disables seven Farmer's Delight wild-crop modifiers in favor of [pack patches](../kubejs/data/kubejs/forge/biome_modifier/forage). Check six land crops on real soils and rice at water level: `#kubejs:forage_rice` now includes `midgard:riverbank` alongside river/swamp selectors. Verify Farmer's Respite tea in swamps and the four new Monsoon Forest placements for Ube's Delight garlic, ginger, lemongrass and ube alongside the original vanilla jungle sites. Preserve finite Overworld forage versus renewable Bumblezone stock.
- [ ] **Spawn and navigation.** Check ordinary generation-zero spawn and Scout Your Spawn scouting separately from [successor preferences](../config/lineage-successor-biomes.txt). Test safe ground, water, food, wood and shelter without creative travel. Check that offered successor choices and Nature's Compass searches lead to real sites, not just registered IDs.

### Other biome-dependent systems

| Open check | What to verify in fresh chunks |
|---|---|
| **Dynamic Trees and seasonal canopies** | `dt_forest_worldgen_fix` and Midgard supply eight of the same vanilla biome files. Check which features and DT rules win, especially forest, birch, dark forest and swamp. Compare original silhouettes, density, aspen width, understory and seasonal palettes. Grow all eight species from saplings, fell and collect drops, then check winter shedding, evergreen retention and spring recovery after unload/restart. No resurrection of felled trees. |
| **Seasonal Flora and native flowers** | Check all 46 definitions across eight habitats, including shaded forest floor and floating plants. Verify visible bloom windows, one cut per year, spent state through relocation/restart and next-year bloom. Check native flowers, dyes, bouquets and Bumblezone cultivars separately; no blanket flower replacement or new pollinator system. |
| **Bees and rare woods** | Complicated Bees' ordinary forest, jungle, plains and desert nest lists name specific biomes. Find harvestable nests and required flowers, not just bees. Check Ars archwood/sourceberries, Hexerei willow, mahogany and witch hazel, Malum runewood and azure runewood, DT Plus saguaro and Quark ancient trees against their existing selectors. |
| **Animals, fish and threats** | Test [Untamed Wilds and In Control](#untamed-wilds-wildlife-integration), Genetic Animals, horses, predators and hostile spawns by habitat. Compare riverbank, river, white shore and ocean for Starcatcher catches, Upgrade Aquatic and Thalassophobia. Check for empty habitats, duplicate populations and invalid species selections. |
| **Structures and exploration** | Check plains villages on steppe and taiga villages in boreal forest; don't rely on Westlands. Inspect village walls, entrances, outposts, strongholds, ruins, modded encounters and their loot. Check progression sites such as AE2 meteors for reachable terrain and actual harvests. |
| **Geology and cave generation** | Verify [ore supply](ore-resource-ledger.md), surface indicators, host variants and actual drops. Test Highland Skarn on `#minecraft:is_mountain`, native gems in eligible terrain, and no duplicate veins. Check Hyle, YUNG's Better Caves and SubWild for blocked entrances, broken strata and decoration conflicts. |
| **Materials, fire and physics** | Check conifer topsoil for planting and DT rooting; both Midgard grasses for straw and knife wear; three wood families for stripping, planks, fuel and construction; white sandstone for grout and recovery. Verify RBP support, wildfire spread and ship mass on new materials, not just tag membership. |
| **Multiplayer and performance** | Compare fresh generation and revisits under separate players, season changes and restart. Watch generation stalls, tick time, canopy sync and save cost. Run both [Tele Soaks](testing.md) on the merged candidate; Smoke doesn't cover them or visual review. |

### Known corrections and follow-up

- [ ] **Six client model warnings.** Source now includes the wood subfolder on bottom south `outer_left` and bottom west `inner_left` for aspen, maple and pine. Check both turns in-world and on resource reload.
- [ ] **Retired dependencies.** Check that RU-only inputs, drinks, stock, tags, guides and EMI routes are absent or safely conditional. Keep optional compatibility distinct from a mandatory dependency. Don't restore RU to satisfy a stale assertion.
- [x] **Five contract replacements passed locally after Build 151.** `test_seasonal_temperature_window.py` checks all 22 Midgard temperature ranges including seasons and shade. `GroutRecipeContractTest` and `PackSpaceCompositionTest` cover the three white sandstone replacements and the 48-source roster including both new mods. `check-flower-contract.py` verified 47 retained flower definitions, no RU catalogue entries and 248 pinned inputs. `test_tcon_weapon_mining.js` checked the exact eight straw sources including both Midgard grasses plus knife wear. These are not Smoke or in-world results.

**How to update:** mark a row verified only for the scope observed. Record `build/run · seed · biome ID and XYZ · season/time · expected → observed · next action or evidence`. For a missing resource include search radius, terrain sampled and a vanilla control. Distinguish an unselected biome, a failed placement, and a rare but valid result. Reopen affected rows when presets, tags, selectors or provider pins change.

## Untamed Wilds wildlife integration

The pack pins the published Forge 1.20.1 `untamedwilds-4.0.4-b004.jar` (CurseForge project 1399279, file 7441092). Its SHA-1 is `b4007ecf2fed03b89205b6fdd3fba6980c9e39bd`.

### Natural wildlife

Untamed Wilds' six ungated fauna worldgen modifiers are replaced by copies whose `configOption` points to `mobcontrol.masterspawner`. The common config keeps that switch false. The native underground fauna modifier already uses the switch. Flora modifiers remain active. In Control then replenishes 33 entries from the published JAR's critter, herbivore, predator, underground, ocean, and river tables, using a chance of `weight / 2000` per second, 20 placement attempts, bounded groups, and per-type caps. Land rules require sturdy ground, water rules require water, and cave rules stay below Y=48. Each In Control rule uses an `and.biometags` filter matching the species habitats in the published JAR. The filters avoid the upstream bear crash when its natural-spawn finalizer finds no valid species. Obsolete biome IDs in that JAR are omitted. Its feeder-only butterfly and benthos giant clam have no replenishment rule.

Thalassophobia takes priority over Untamed Wilds for overlapping aquatic fauna. Genetic Animals' farm animals retain their existing spawn policy. Untamed's softshell turtle, tortoise, and newt are distinct from Genetic Animals' enhanced turtle and axolotl. Vanilla camel, panda, and polar bear are denied for natural spawns only. Untamed's sunfish, catfish, shark, whale shark, and baleen whale have no replenishment rules and are denied natural spawns. Thalassophobia leech spawns remain disabled. [In Control](../config/incontrol/spawn.json) denies new natural spawns of listed threats, including megapiranhas, big catfish, bull sharks and goblin sharks, at block light 1 or higher in all waters. Ordinary catfish and alligator gar are not on the list. Daylight and held lights do not secure a crossing, and existing predators can swim into it.

With both mods loaded, Cross-Mod Fixes checks for megapiranha replenishment every 10 ticks (half a second at 20 TPS) per active Overworld player. It samples loaded surface water 28–44 blocks away (Dynamic Waters river water or water in `minecraft:river`). Each pass tries to fill all vacancies in two-deep water, including single replacements. It samples up to 32 locations and makes at most 96 placement attempts, retrying on the next pass if necessary. Both replenishment and natural river spawns require zero block light at the underwater spawn block, regardless of sunlight. Placement and proximity checks can reduce actual groups. Both paths stop at 20 megapiranhas in a box extending 64 blocks each way from the candidate. Crocodiles retain ordinary spawns only. These are spawn limits, not population guarantees: movement can bring more animals together. No replenishment in Peaceful or with mob spawning disabled.

Validate unlit and lit river segments with one and two players, including a non-river biome carrying dynamic water. Compare time to encounter, repeated groups and server tick cost. To roll back, restore the prior Cross-Mod Fixes JAR and matching pack hashes with the server stopped. No new entity IDs or saved counters; existing animals are not deleted.

Thalassophobia's naturally spawning giant clam remains because its live pearl harvest is repeatable. Untamed's giant clam is still available through non-natural means. One-way recipes convert Thalassophobia pearl to Untamed pearl and black pearl to Untamed giant pearl, preserving Untamed's pearl consumers.

EMI Loot excludes only Untamed's baleen whale preview. Its client worker otherwise constructs that entity before Untamed's species data is ready and logs an exception. The whale and its actual loot table remain in the game.

### Checks and tuning

`./test.main.kts smoke` checks startup, a real client join, save and shutdown on the selected packaged pair. Nonfatal log messages remain diagnostics, not automatic failures. It does not measure wildlife population, underwater placement, biome selection, or the live clam interaction; those still need a dedicated runtime check. If replenishment needs tuning, edit `config/incontrol/spawner.json` and the matching `kubejs/data/kubejs/tags/worldgen/biome/untamed_spawn/` filter; keep the JAR's species biome data and the disabled native fauna features as the authority for habitat and duplicate control.

## Depth Director cave encounters

The ten [geological habitats](../kubejs/data/depth_scaled_cave_encounters/geological_ecologies/) pair rock tags and local monster lists with encounter settings. For new Overworld encounters, the Director samples rock around the group's center, not a separate noise map. At least eight matching samples are required. Mixed rock weights the timing, warning sounds and reinforcement settings. The encounter keeps that profile through movement, while each spawn still checks its own surroundings. Crossing a boundary does not refill the budget or restart a warning.

Unmapped underground uses general pacing and a limited spider/decrepit-skeleton roster at unmapped spawn sites. `/depthdirector inspect` distinguishes the encounter profile from the player's current rock and the last spawn habitat. The older `director_ecologies` data remains for saved encounters and the dedicated Deep Void route, not fresh Overworld territory selection. Ordinary natural spawns are separate.

A **heavy** is an elite reinforcement. A **boss** replaces an entire surge, with a distinct 15–25 second audio warning and no announcement naming the actor. The group must have completed a paid ordinary surge, reached at least 0.50 normalized depth, and cleared nearby Director enemies. One roll per eligible escalation interpolates from 0.5% at 0.50 to 3.5% at 0.75 and 20% at 1.00. There is no world-age requirement. Leaving the depths permits escape. Successful admission consumes the opportunity for the whole group; the 30-minute cooldown follows each participant between habitats. Recovery lasts five minutes after the boss is no longer nearby. Native summons share a finite allowance; attributes and loot are not multiplied for parties.

| Boss | Habitats |
|---|---|
| Nightmare Stalker | Black Stalking Caves, Karst Nests, Mineral Rifts, Silver Haunt |
| Lifestealer | Red Hunting Grounds, Rubble Burrows, Silt Carrion |
| Missionary | Banded Sentinels, Ivory Ossuary, Ochre Tombs |

Neither Krampus nor his henchmen are Director actors. Random cold-biome spawns are off. BiC retains naughtiness triggers and thresholds; punishment spawns earned underground are saved for surface return. Other deliberate summons and structure encounters are separate from natural spawning.

## Cataclysm and Depth Director placement

**Historical — through Build 152 only.** Fresh candidates retire Cataclysm and Lionfish API because the Burning Arena wrote outside the generation region during parallel feature placement. None of the arenas, minibosses, drops or expedition overrides below are available in the new pack. Other Depth Director entries remain. Keep existing worlds on their original distribution.

Build 152 integrates L_Ender's Cataclysm 3.31 for Forge 1.20.1 with Lionfish API 3.0. The pack owns the placements through biome-tag data and In Control rules; it does not use a Cataclysm dimension add-on. Cataclysm's arena structures remain intact so each boss keeps its native arena mechanics, including its respawner and activation altar.

The table separates retained placement intent from deferred destinations. It is
not proof that every arena is reachable or generated in the candidate.

### Arena destinations

| Cataclysm boss | Arena | Pack destination |
| --- | --- | --- |
| Leviathan | Sunken City | Overworld deep oceans |
| Netherite Monstrosity | Soul Blacksmith | Nether Wastes |
| Ignis | Burning Arena | Crimson Forest, Nether |
| Ender Guardian | Ruined Citadel | Deferred; no active destination or replacement travel route |
| Harbinger | Ancient Factory | Deferred with rocket-only Fallout Wastelands access |
| Ancient Remnant | Cursed Pyramid | Deferred with rocket-only Fallout Wastelands access |
| Scylla | Acropolis | Aether skyroot biomes |
| Maledictus | Frosted Prison | The Deep Void |

The Fallout and Ruined Citadel rows describe deferred encounters, not reachable candidate destinations. Retained arenas keep their native activation and placement rules where their target dimensions remain available. Existing generated chunks are unchanged; no world migration is claimed.

### Depth Director miniboss roster

Each selected miniboss is a one-at-a-time heavy encounter, gated to deep ecology pressure:

| Ecology | Cataclysm miniboss | Native encounter drop retained |
| --- | --- | --- |
| Undead | Aptrgangr | Strange Key, bones, rotten flesh |
| Carrion | Coralssus | Coral Chunk |
| Spirits | Ignited Revenant | Burning Ashes (Ignis activation item) |
| Sculk | The Prowler | Redstone and iron |
| End | Ender Golem | Void Core |
| Deep Void | Kobolediator | Kobolediator Skull, Koboleton Bone, Ancient Metal |

These rewards stay in Cataclysm's native loot tables, so boss preparation materials are found by engaging the corresponding Depth Director encounter. The pack does not add a second reward path or replace Cataclysm drops.

Natural spawning is denied for all nine Cataclysm minibosses: the six in the roster and Wadjet, Amethyst Crab, and Clawdian. This keeps the selected six in Depth Director encounters while retaining Cataclysm's ambient Deeplings, Koboletons, and other non-miniboss ecology. The DD profiles remain subject to Depth Director's retained dimension rules; Flesh That Hates is exclusive to the Deep Void and is not part of these profiles.

### Change boundary

The five established ecology files and the Deep Void ecology are overlaid from KubeJS data, not edited in the Depth Director source repository. Existing worlds and already-generated chunks are not retroactively relocated or migrated. Pack tests, deployment, and distribution were not part of this content change.

## Soulwood first-tree source

The rare Malum sites add a once-only, finite native blight event. The bootstrap does not place blocks. Malum's own native event can probabilistically add `malum:soulwood_growth` to its blight pattern, so the original natural route remains intact.

For a dependable separate route, the Blood Altar turns one `malum:blighted_gunk` into one `malum:soulwood_growth` for 2,000 LP at altar tier 0. Malum 1.6.7's `blighted_soil` loot table drops four Blighted Gunk without Silk Touch; Silk Touch preserves the soil block instead. This ties the recipe to collected blight material without adding a guaranteed sapling to each site or a generic chest/trader bypass.

The recipe is authored at `kubejs/data/kubejs/recipes/malum/soulwood_growth_from_blighted_gunk.json`. It is source-authored and unit-contract tested; Packwiz synchronization, active candidate recipe registration and in-world altar acceptance remain pending. No pack-level or runtime test was run.

## Systemic Salience

Systemic Salience connects separate authorities: RPG Stats owns per-life development, Diet owns temporary nourishment, Diet: Nutrition & Metabolism owns nourishment-driven effects, Realistic Ores owns deposits, and Spirit Commerce owns its currencies/reagents. Matching identities do not share balances. TConstruct remains outside this matrix; its materials keep their native behavior.

### Canonical identity matrix

**2026-11-17 approved five-aspect source contract — foundation authored and reviewed,
compile-only checked; not installed or gameplay-accepted.** This supersedes the eight-food/eight-build
teaching-only proposal. The bounded exception addresses the reported difficulty of
understanding eight categories, not a finding from the friends' playtest. Diet has
five actual native groups, Life has five lean choices, and commerce/crafting share
five ordinary spirit types. Food names lead in nutrition UI; aspects are secondary
teaching cues. No shared gameplay-state service is introduced.

| Aspect / Life / core spirit ID | Actual Diet group / ID | Glyph | Teaching palette (sRGB) | Ore representatives |
| --- | --- | --- | --- | --- |
| Power / `power` | Protein / `proteins` | ✦ | `#FF4055` | Ghostpitch, Embercrown, Tin Quartz |
| Motion / `motion` | Fruit / `fruits` | ➜ | `#E0B01F` | Copper Bloom, Brassroot |
| Endurance / `endurance` | Grains / `grains` | ∞ | `#52606A` | Coal Measures, Ironstone, Highland Skarn |
| Renewal / `renewal` | Vegetables / `vegetables` | ✚ | `#6CCAF0` | No current deposit |
| Control / `control` | Dairy / `dairy` | ⊕ | `#8E5BB7` | Black Shale |

Sprite-sheet indices are owner-local: Life and Physiology use different existing
atlases, and the Endurance badge retains its existing art. Matching identities
and teaching colors do not mean that copying one mod's numeric atlas slot selects
the correct art in another.

All nine deposits, their morphology and processing outputs remain distinct.
Eldritch and Umbral remain specialist spirits outside the five ordinary types
(seven spirit types total). Stamina, mana, souls, Life allocations and nutrition
remain independent native pools. See the [exact lean Life packages](progression.md#life-attributes--five-choice-source-candidate-not-gameplay-accepted).
Glyph, name, morphology and behavior supplement color.

Font aspect metadata remains Nether=Power/Endurance, Aether=Motion/Renewal and
Bumblezone=Power/Motion/Endurance/Renewal. Discovery uses the same five identities
without inventing acquisition events. Spirit mergers conserve existing quantities:
Infernal/Impact + Arcane/Work → Power; Aerial/Mobility + Tempo → Motion;
Aqueous/Endurance + Earthen/Robustness → Endurance; Sacred → Renewal; Wicked →
Control. No new Tempo supply or second payout is introduced. Reagents are included,
not merely renamed coins. Catalogue goods/prices and recipe-specific substitute
reagents remain separate follow-up; no new Font trade destinations are authorized.
This is a fresh-world target with no old-character, item or auto-plan migration or
refunds. Existing worlds remain untouched.

### Sensory grammar

Every identity has one recurring motion and sound phrase. These cues play only at meaningful events—allocation previews and commits, nutrient threshold changes, and discrete nutrition activations—not on every attack, step, or mined block.

| Aspect | Motion | Sound motif | Geological expression |
| --- | --- | --- | --- |
| Power | radial burst | retained impact-family thud/transient | fractured Ghostpitch; amber Embercrown bands; Tin Quartz ribbons |
| Motion | directional sweep | retained mobility-family whoosh | clustered Copper Bloom; branching Brassroot |
| Endurance | expanding ring | retained endurance-family low tone | Coal Measures seams; dense Ironstone bands |
| Renewal | rising bloom | ascending chimes | No current ore exemplar |
| Control | converging points | ticks resolving to a ping | Black Shale convergence |

Physiology and geology select five slots from the existing 18×18 badge atlas; unselected legacy art/audio may remain inert resources. Separate old Work, Tempo and Robustness cue identities are retired from these consumers. Context-specific sound mixes need not share one file. RPG allocation art/audio remains independently owned. Geology remains morphology-first, not an aspect-color wash.

### Teaching surfaces

There is deliberately no explicit comparison screen. Discovery is reinforced through the RPG allocation screen, the Journal's Diet-derived nutrition panel, food and ore tooltips, nutrition activation feedback, ore blocks in the world, and EMI's ordinary tooltip/recipe surfaces. Natural names lead; the aspect badge, glyph, colour, and name appear when the player interacts closely enough to need the formal identity.

RPG point increments provide a quiet preview pulse and motif. A successful server-confirmed allocation produces a short recap. Nutrition threshold crossings and discrete abilities use the corresponding motion and motif, while the meal recap explains which bodily state changed and for approximately how long. Recap labels wrap within the viewport and use bright neutral text beside the aspect badge. Four to ten seconds of display time scale with the number of changed states; menus and a hidden HUD pause that timer. Ore tooltips formally name the identity and preserve Shift for the assay summary; ore discovery never interrupts play with a toast or action-bar message.

### Pulse pacing

For systems whose salience fades under constant trickle, use **accumulate → discharge → recover**. Accumulation should have a meaningful input and a visible limit; discharge should be a discrete event with enough warning and bounded output to read; recovery should provide a real interval before the same pressure can build again. Preserve owner-specific clocks and consequences instead of forcing one shared timer onto every system.

| Owner surface | Accumulation and discharge | Recovery or quiet interval |
| --- | --- | --- |
| Depth Director | Eligible underground time builds encounter pressure. Each ecology has a warning, bounded surge and packet budget. | Ecology profiles specify a recovery phase; pressure also decays while on the surface. New injury relief is a separate one-time signal, not an encounter reset. |
| Pillager Campaigns | Eligible play schedules scouts or three-wave assaults; assault arrival receives a two-minute surface warning and spawn work is capped per tick and second. | Resolving a campaign schedules the next eligible window. A stalled wave has a finite progress timeout. Do not add a second encounter in the same track while an invasion remains active. |
| Spirit economy | Credited kills release physical Good Content spirits at the dying mob immediately. | The spirits home to their credited player through Malum's ordinary collection behavior; there is no release cadence or reward ledger. |
| Injury-pressure relief | A newly observed maim creates a temporary director-relief signal. | The saved signal decays each second on the configured curve (180 seconds by default), whether the injury remains or is treated; encounter budget and target state remain intact. |

These owners already implement meaningful pauses at their own scopes. Keep ordinary hunger, hydration, temperature, machine throughput and other continuous simulations continuous; report discrete threshold changes or milestones without turning every tick into a pulse. Do not add periodic drops, automatic reset, or an all-systems wave scheduler merely to make the doctrine look uniform.

### RPG development

The approved source contract replaces the eight builds with **Power, Motion,
Endurance, Renewal and Control**, using `F(p)=p/(p+10)` and
`B(p)=min(p,20)/20`. These are lean packages, not concatenated old builds. One
point is earned per new Life level peak; final death resets allocations, while
non-death clones and reconnects preserve fresh five-choice characters. Obsolete
allocation requests must fail atomically, including mixed old/valid IDs. See the
[exact effects and independent resource pools](progression.md#life-attributes--five-choice-source-candidate-not-gameplay-accepted).

Five-choice Life source and regression tests are authored and compile-only checked.
Historical Build 55 Smoke and singleplayer checks used the older candidate and
establish neither these five choices nor their combat/climate effects. No tests, Minecraft launches or new JAR
staging are authorized in this source pass; authored regressions remain **UNRUN**.

Slice of Life: Carrot remains the sole owner of maximum-health progression.

### Nutrition

**Source changes only, not a deployed pack.** Diet tracks **Protein, Fruit, Grains,
Vegetables and Dairy**. All five count toward balanced nutrition and use native
decay. The pack replaces Diet 2.1.1’s Sugars group with Dairy, keeping the sugar
item tags. Physiology applies the benefits; the Diet suite has no competing effects.

- **Protein / Power:** melee support and Heavy Blow/cleave, plus continuous
  correct-tool mining. No Work Rhythm, grace period or mining-burst layer.
- **Fruit / Motion:** movement, swimming, safer falls and the sprint-jump leap.
- **Grains / Endurance:** resource conservation and Deep Reserve.
- **Vegetables / Renewal:** harmful-effect expiry and meal recovery.
- **Dairy / Control:** cleanse a timed harmful effect at 80% Dairy.

Diet uses native food tags and recipe inheritance. Milk contributes Dairy directly;
there is no Protein/Carbs redistribution or dairy-specific classification packet.
Sugar, spice and alcohol are temporary effects, not food groups. Physiology saves
remaining strengths with player cooldowns. Sugar amplifies benefits and alcohol
penalties and increases expenditure. Spice costs health and temporarily boosts
mining and movement. Drinking alcohol is optional and grants protection with
impairment and blackout risk. Dose sources are sugar tags or authored drink data,
actual seasoning and beverage potency, not the player's nutrition levels.

Ordinary consumption stays native/Diet-owned; Better Cooking is not active. For native KC placed bites, Spice observes the debit and owns seasoning, Physiology owns five-group nutrition, and Water owns hydration. Managed drinks use paid serving facts; previews and cancellation award nothing. Fractional water intake advances its paid
reserve before releasing the serving. Native final-death reset and non-death
clone semantics are retained.

Local source checks passed: `verifyFast` for Physiology, Spicy Farmers, Drinking
Water, Survival HUD and Discovery Guides; Physiology’s combined source-provider
`verifyNativeBeverages` passed 22/22 Forge GameTests, including native save/load,
reload, clone, two-player isolation, packet round-trip and paid portions. The
Spice test checks both the whole dose delivered and elapsed decay between sips.
These are disposable fixture results, not a friends’ playtest. Full-pack
connected-client synchronization and fresh-world restart still need acceptance.

### Ores

The complete player-facing roster is nine deposits plus the unrelated Oil Seep surface feature. Each deposit uses its aspect palette as an accent, a unique geological morphology, an immediate promise, and deeper assay routes:

- Ghostpitch: follow surface samples down to deep uranium pipes at Y −64 or below. Only large deposits generate, in any Overworld biome.
- Embercrown: look for amber-rich thorium bands at Y 48–68 in any Overworld biome. Scattered deposits have no large-deposit indicator circles.
- Copper Bloom: responsive copper mechanisms.
- Tin Quartz: productive toolmaking, quartz, and later gem-bearing assays.
- Brassroot: zinc/brass for moving machinery.
- Coal Measures: stored fuel for sustained work.
- Ironstone: durable iron and nickel-bearing depth.
- Highland Skarn: tungsten carbide cutting tips and molybdenum-bearing Hastelloy; a rare Overworld mountain resource rather than a salt deposit.
- Black Shale: redstone control, soul contamination, and precious traces.

Complex constituent recovery remains processing depth. Removed worldgen identities have no compatibility aliases or migrations.

In the source candidate, small ore chunks collected from surface samples can be melted directly when their full-sized chunk already has a supported molten output. Direct melting rounds down: for a 40 mB full chunk made from nine small chunks, each small chunk gives **4 mB**. Nine direct melts therefore give **36 mB**, while bundling those nine first still gives **40 mB**. Direct melting is convenient, not equally efficient; existing full-chunk and processing yields are unchanged.

### Acceptance rule

For every representative, test whether a player can predict its broad use from name, morphology, tooltip, and immediate behavior before reading exact numbers. A cue fails if it needs another row's identity to explain it, or if it merely exposes a weighted profile. Each representative must retain an unambiguous shared-aspect assignment. The five real food groups map one-to-one to the five aspects, while multiple distinct deposits may share an aspect without merging their geology or outputs. Shared names never merge nutrition, Life, currency or native resource pools.

## Death, Return, and Tension

This is the pack-wide living description of player death and return. The tracked pack
defines installed mods and configuration; the owning custom-mod repositories define
their mechanics. The tables below distinguish **implemented** behavior from
**conditional** third-party behavior and **proposed** work. A manifest establishes
that a mod is installed; it does not establish that every native feature activates
in this pack. See [the workspace inventory](implementation.md#custom-mod-workspace) for custom-mod
identities and [the docs policy](../README.md#doc-policy) for evidence precedence.

### Intended experience

**Dying should be thrilling, even when it violently changes the player's task.**
Leaving a prepared base increases the value of reaching safety. Local hazards,
scarce or geographically placed resources, and warned encounter waves add stakes
to the outward journey. Death's Door makes the immediate risk legible while the
player can still act. A final death releases that pressure; the return location,
sound, and particles make the next life feel like a new decision rather than an
obligatory retrieval trip.

This is a design goal and a playtest judgment, not a scalar maintained by a mod.
The pack does not calculate tension from distance to base. Keeping ordinary gear
on death is an explicit policy because a forced corpse run would consume the new
task choice. Consequences can still matter through lost life allocations and XP,
injury history, altered encounter state, and a return to the chosen starting place.
The desired rhythm is **travel and pressure → danger at Death's Door → release on
final death → reinvigoration on respawn**. Its quality must be judged in play,
especially for solo and multiplayer travel, distant deaths, and repeated deaths.

### Implemented lifecycle

1. **Damage and danger.** Vanilla admission rules, armor, absorption, and the
   installed combat and survival mods affect whether damage reaches the player.
   [Downed Player Revival](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment)
   owns bodily injuries. A hit that exhausts positive HP enters Death's Door and
   adds one maim. The player retains ordinary movement, combat, and inventory
   controls. There is no bleed-out timer or required helper. Once at semantic zero,
   another accepted HP-damaging hit either adds one maim or begins final death;
   existing injuries determine the death roll. Healing can restore positive HP
   after the zero-crossing healing lock, while injuries require treatment.
   Explicit special-kill sources, command kill, and the void bypass the Door.
   Revival's current rules say totems do not prevent player death. Its
   [source README](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment)
   owns exact probabilities, treatment, and exceptions.
2. **Death attempt.** A further lethal hit can reach Forge's `LivingDeathEvent`.
   Another handler may cancel that attempt. Revival redirects the
   `ForgeHooks.onLivingDeath` call in `ServerPlayer.die`; an uncanceled return calls
   `RevivalManager.finalDeath`, which posts `InjuryEvent.FinalDeath`. A canceled
   return calls `canceledDeath` and leaves the player alive. `FinalDeath` means
   Forge accepted this death path. It fires before the rest of vanilla death and
   later respawn processing finish; it is not a receipt for every consequence.
   Source: Revival's [server-death redirect](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment/blob/main/src/main/java/com/goodcontent/deathsdoor/mixin/ServerDeathMixin.java)
   and [final-death publisher](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment/blob/main/src/main/java/com/goodcontent/deathsdoor/RevivalManager.java).
3. **Final death.** Revival clears active bodily state while retaining a death
   recap until respawn. [RPG Stats](https://github.com/good-content-modpack/per-life-rpg-stats)
   clears the current life's committed allocations and grants its XP-level-based
   Heart Fragment entitlement on a confirmed final death. Other owners react to
   death using their own Forge hooks; their effects are listed below.
4. **Respawn.** [Class Selector](https://github.com/good-content-modpack/scout-your-spawn)
   returns an onboarded player to the separately locked personal starting
   location, with scripted sound and particle effects. Its personal spawn takes
   priority over ordinary non-forced bed and anchor changes. The native death
   screen remains visible because `do_immediate_respawn=false` in
   [Global Game Rules](../config/globalgamerules-common.toml). Generation zero uses normal Minecraft/Forge shared-spawn selection, not a staged Cold Sweat biome search. Scout Your Spawn' first-join scouting and permanent personal respawn are separate from the shared spawn and from World Management's successor-world landing. The player's permanent personal respawn can
   be selected in any biome. The shared-spawn fallback now uses Minecraft's
   `spawn_radius=10`: the former 256-block radius could require fresh chunk
   generation during login, before the client finished connecting. This
   does not move a personal spawn or change successor biome selection.

The event boundary is deliberately narrow. The feeling of death tension emerges
from independently owned systems. A death attempt, an accepted death, and a
completed respawn are different lifecycle moments.

### Current pack policy and persistence

| Surface | Current rule | Authority |
| --- | --- | --- |
| Ordinary inventory, armor, hands, and hotbar | Kept on death for every configured damage type; no item-durability loss; no damage-source overrides | [Configurable Death server defaults](../defaultconfigs/configurabledeath-server.toml) |
| Experience | Its module is enabled; `droppedXPPercent=1` and `recoverableXPPercent=0`. This is the configured XP-loss policy, separate from item retention | [Configurable Death server defaults](../defaultconfigs/configurabledeath-server.toml) |
| Vanilla gamerule | `keep_inventory=false`; Global Game Rules reapplies it on world load. The pack relies on Configurable Death for ordinary item retention rather than the vanilla rule | [Global Game Rules](../config/globalgamerules-common.toml) |
| Curios slots | Curios has `keepCurios="DEFAULT"`, which follows the false vanilla gamerule. KeepCuriosInventory's bundled mixin forces the Curios drop decision to keep unless an item is blacklisted; the pack blacklist is empty. The combined runtime outcome still needs an observed final death before promising every slot survives | [Curios](../defaultconfigs/curios-server.toml), [KeepCuriosInventory](../config/keepcuriosinventory-common.toml) |
| Food and hunger | Configurable Death does not retain food level or saturation. Diet's installed `2.1.1` JAR defaults to a 100-percentage-point loss of each nutrient group on death, floored at zero (`deathPenaltyMethod=AMOUNT`); the pack does not pin a Diet server override | [Configurable Death](../defaultconfigs/configurabledeath-server.toml), [Diet manifest](../mods/diet.pw.toml) |
| Health progression | Spice of Life: Carrot Edition starts at four hearts. Each distinct food item Carrot recognizes counts once, with no allowlist or minimum hunger requirement. Milestones add one heart every seven or eight new foods, reaching 25 hearts at 150 foods before other modifiers. The eaten-food list survives death (`resetOnDeath=false`). | [Sol Carrot server defaults](../defaultconfigs/solcarrot-server.toml) |
| Per-life development | RPG Stats allocations clear on death; its separately stored Auto plan persists so later earned points can follow the plan | [RPG Stats source](https://github.com/good-content-modpack/per-life-rpg-stats) |
| Bodily injury | Current-life injuries and treatment history clear on confirmed final death; a recap remains while dead and clears on respawn | [Revival source](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment) |
| Lineage and discoveries | Ordinary death does not reset Threads discovery generations or the World Lifecycle Manager lineage | [Threads](world-and-player.md#threads), [World Lifecycle Manager source](https://github.com/good-content-modpack/lineage-world-succession-and-inheritance) |

`defaultconfigs/` supplies defaults for new worlds. Existing saves can retain
their own server configuration. These rows describe the tracked pack's target,
not a claim about every previously created world.

### Good Content ownership

The following custom mods have a direct or supporting role. Their repositories
remain separate; this document owns the cross-pack explanation, not their runtime
state. Each name links to its owning source repository.

| Owner | Death-system contribution |
| --- | --- |
| [Downed Player Revival](https://github.com/good-content-modpack/deaths-door-injuries-and-treatment) | Damage-to-Death's-Door transition, maim roll, treatment, pressure presentation, final-death acceptance signal, and recap |
| [Class Selector](https://github.com/good-content-modpack/scout-your-spawn) | Locked personal return point and the sound/particle reinvigoration after respawn |
| [RPG Stats](https://github.com/good-content-modpack/per-life-rpg-stats) | Per-life allocation loss, persistent Auto plan, and XP-level-derived final-death Heart Fragments |
| [Depth Director](https://github.com/good-content-modpack/depth-scaled-cave-encounters) | Underground pressure, warnings, bounded surges, semantic low-health response, and injury-aware pacing; injuries slow buildup without retiring the encounter |
| [Pillager Campaigns](https://github.com/good-content-modpack/pillager-scouts-and-hunting-parties) | Surface scouts and warned multi-wave assaults; Death's Door players remain targets, and the death observer retires a target and starts death grace |
| [Dimension Drink](https://github.com/good-content-modpack/timed-dimensional-expeditions) | Font run ends on final death; actual transport back to the origin is a separate successful-return event |
| [Player Traces](https://github.com/good-content-modpack/player-footprints-and-death-echoes) | Records recent pose as a final-death echo and marks respawn in the world; ongoing Door play still generates traces |
| [Learning Surfaces](https://github.com/good-content-modpack/threads-discovery-cards-and-lessons) | Injury discoveries and a lineage memory that survives ordinary death |
| [Dynamic Survival HUD](https://github.com/good-content-modpack/auto-fading-survival-hud) | Shows semantic-zero danger and changed injury risk without owning the health or injury calculation |
| [Diet: Nutrition & Metabolism](https://github.com/good-content-modpack/diet-nutrition-and-metabolism) | Diet, temperature, thirst, and stamina interactions that change survival margins; resets its temporary metabolic state on death clone |
| [Realistic Ores](https://github.com/good-content-modpack/ore-deposits-and-surface-samples) | Geographically distinct finite deposits, including deep Ghostpitch and shallow Embercrown; makes travel and return matter |
| [Thirst Was Taken: Water Collection & Purification](https://github.com/good-content-modpack/thirst-was-taken-water-collection-and-purification) | Water collection and portable drinking choices supporting survival away from base |
| [Cross-Mod Fixes & Tweaks](https://github.com/good-content-modpack/cross-mod-fixes-and-tweaks) | Survival and compatibility rules, including interrupting sleep when danger commits; it is not the owner of final death |
| [World Lifecycle Manager](https://github.com/good-content-modpack/lineage-world-succession-and-inheritance) | Persists lineage across ordinary player lives; world succession is a distinct, larger lifecycle |

See [Systemic Salience](world-and-player.md#pulse-pacing) for director and
campaign pacing, [Realistic Ore Processing](progression.md#realistic-ore-processing) for the
home/echo deposit geography, and [Learning Surfaces](world-and-player.md#learning-surfaces) for
the teaching contract.

### Installed third-party surfaces

**Policy or persistent capability.** [Configurable Death](../mods/configurable-death.pw.toml)
owns ordinary inventory and XP policy; [Global Game Rules](../mods/global-gamerules.pw.toml)
loads the world rules; [Curios](../mods/curios.pw.toml) and
[KeepCuriosInventory](../mods/keepcuriosinventory.pw.toml) affect equipment
retention. [Spice of Life: Carrot Edition](../mods/spice-of-life-carrot-edition.pw.toml)
owns persistent food-diversity hearts. [Diet](../mods/diet.pw.toml) owns ordinary
nutrition, while [Thirst Was Taken](../mods/thirst-was-taken.pw.toml) and
[Cold Sweat](../mods/cold-sweat.pw.toml) add hydration and temperature risk.
[Epic Fight](../mods/epic-fight-mod.pw.toml) changes combat risk and has
`keepSkills=true` in [its pack config](../config/epicfight-common.toml).

**Potential death prevention or native death transactions.** The installed
[Ars Nouveau](../mods/ars-nouveau.pw.toml), [Occultism](../mods/occultism.pw.toml),
[Twilight Forest](../mods/the-twilight-forest.pw.toml),
[Born in Chaos](../mods/born-in-chaos.pw.toml),
[Artifacts](../mods/artifacts.pw.toml), and [Goety](../mods/goety.pw.toml) expose native saves, totems, charms,
or death-related item behavior. Installation does not establish that these
effects can override Revival's current player-death rule. Treat each as a
conditional compatibility surface; especially do not promise that a totem
rescues a player at Death's Door. [Quark](../mods/quark.pw.toml) has Totem of
Holding enabled, [Twilight Forest](../config/twilightforest-common.toml) has
Keepsake Casket settings, and [Supplementaries](../config/supplementaries-common.toml)
can show a compass-gated death marker. Because ordinary inventory is retained,
none of these is the pack's intended gear-recovery loop.

**Danger, location, and other death-side compatibility.**
[Tinkers' Construct](../mods/tinkers-construct.pw.toml),
[Fallout Wastelands](../mods/fallout-wastelands.pw.toml),
[Protection Pixel](../mods/protection-pixel.pw.toml),
[Timeless and Classics Zero](../mods/timeless-and-classics-zero.pw.toml),
[Pollution of the Realms](../mods/pollution-of-the-realms.pw.toml),
[Ice and Fire](../mods/ice-and-fire-dragons.pw.toml), and
[The Bumblezone](../mods/the-bumblezone.pw.toml) have native hazards,
damage, or death-dependent side effects worth checking against the accepted-death
boundary. [Enhanced AI](../mods/enhanced-ai.pw.toml),
[Farsighted Mobs](../mods/farsighted-mobs-forge.pw.toml),
[In Control](../mods/in-control.pw.toml), and [The Deep Void](../mods/the-deep-void.pw.toml) affect where and how dangerous encounters
occur. Forge selects the initial shared spawn normally in fresh worlds.
[Tectonic](../mods/tectonic.pw.toml), [Nature's Spirit](../mods/natures-spirit.pw.toml),
[Large Ore Deposits](../mods/large-ore-deposits.pw.toml), and
[Excavated Variants](../mods/excavated-variants.pw.toml) affect the spatial
context of travel or resources. These are relevant to tension without owning
the player's final-death decision. Exact native side effects and worldgen
interactions remain with their owning mods; the manifest links prove inclusion,
not that every optional feature is active.

### Integration seams and refactor candidates

These are review candidates, not approved behavioral changes or evidence of a
reproduced bug.

| Seam | Current fact | Candidate review |
| --- | --- | --- |
| Accepted death versus event observation | Threads consumes Revival's `InjuryEvent.FinalDeath`. RPG Stats, Player Traces, Dimension Drink, Pillager Campaigns, and Depth Director also subscribe to `LivingDeathEvent` at differing priorities; Class Selector refreshes its personal spawn at that hook. Pillager Campaigns and Depth Director do not explicitly inspect `event.isCanceled` in their death subscribers | For each side effect, decide whether it needs the accepted-death signal, can safely observe a possibly canceled attempt, or belongs at respawn. Preserve early XP capture where later handlers can clear it |
| Retention authority | Configurable Death keeps normal gear while the vanilla `keep_inventory` rule is false; Curios and KeepCuriosInventory add their own policies | Observe normal, Curios, and modded inventory slots across representative final deaths before promising complete gear retention |
| Native saves and corpse artifacts | Revival says totems do not prevent player death; several installed mods provide save or death-artifact mechanisms | Record each actual activation path and whether it cancels a death, runs after acceptance, or remains irrelevant when no items drop |
| Teaching and configuration drift | Revival's source now describes active play at Death's Door with no bleed-out, while its tracked common config still contains bleed/revive-era keys. Pack copy may describe older treatment or totem behavior | Reconcile player-facing language and identify which config keys are live before editing either mechanics or copy |
| Geography and task choice | Return location and resource geography are independently owned; there is no explicit distance-to-base rule | Judge travel tension and post-respawn choice in play before adding a mechanic or moving repository boundaries |

Keep the domain owners separate while those seams are investigated. A shared
confirmation signal is useful only for consequences that truly require an
accepted death. A central consequence registry or numerical death-tension meter
is not part of the current design.

Creature deaths form a separate economy boundary: Malum: Spirit Shard Trading and
Malum handle credited mob-kill spirit release, and the economy explicitly excludes
players as spirit victims. They do not own the player's death/return lifecycle.

For the endgame aspiration, see [Optional late-game threats](design.md#optional-late-game-threats).

## Threads

Threads answers “what just happened to me?” through eight active discoveries. Each card gives the
experienced event, its cause, and a useful next step. Gameplay does not have separate
reveal and completion stages. Exact recipes and apparatus remain in EMI, Ponder, and
native guides; survival fundamentals remain in the 18 loading/Lessons entries.

The canonical definitions, trigger routes, and art scene specifications live in
[`Learning Surfaces authoring roster`](../../mod_source/threads-discovery-cards-and-lessons/authoring/discoveries.json).
The active roster is Return Point, A Sharp Edge, First Hand Axe, Tinkers Tools, Backpack, Cultivars Abroad,
Tinkers Tool Maintenance, and Dimensional Font. The packaged catalogue contains only these
eight cards. A Sharp Edge teaches knapping after 30 active seconds; acquiring a typed shard teaches the knife and axe recipes. Retired entries are dropped when discovery history loads, and retired card
copies no longer have unique artwork. Cards and lessons are fixed for each release.

### Evidence and attribution

Outcome cards follow committed native events. First-use cards use personal points of need,
including a crafted, found or gifted Tinkers hand axe or pickaxe for the construction card.
A loose tool part or a tool at 20% durability or less teaches inventory repair and warns that
swapping destroys the old part and its affixes. This includes multipart add-on tools.
The Font tip waits for mining a pickaxe-mineable block with a Tinkers pickaxe, not just owning one.
Accepted movement triggers
bounded approach checks; inventory changes trigger bounded item checks. Providers
publish domain events; Learning Surfaces translates them. Outcome adapters remain pinned to
actual output, movement, or work boundaries. Another player's activity cannot stand
in for personal evidence.

Owned operations earn credit at success even while their owner is away or offline.
Persisted job, device, crop, route, or native operator identity supplies attribution.
Offline discoveries and their notices persist across reloads and deliver on reconnect.
No nearest-player fallback exists. Each card counts once per generation; repeated
signals and repeated attempts cannot inflate the score.

There is no hourly quota, quiet-period requirement, or discovery backlog scheduler.
The catalogue shapes pacing by choosing meaningful outcomes. Legitimate bursts remain
possible. All active cards can be earned without another human. The retired World Condenser
successor card is not required for lineage continuity.

### Reader and lineage

The reader shows discovered cards only. All plus seven topic filters cover World, Body,
Materials, Industry, Magic, Travel, and Lineage. Unread cards appear first; opening
selects and automatically develops the oldest unread card. Continue or Space after
reading selects and develops the next unread card across filters. A press that finishes
the illustration animation cannot also skip the explanation. There is no timed advance.

World Lifecycle Manager preserves the archive across successors. A successor resets
this generation's distinct-discovery score while preserving lifetime unique discoveries,
per-card generation counts, and read artwork. Ordinary death does not reset generation.
Re-encountering a known card may remind the player once in a successor without turning
old artwork unread again. The fallback server SavedData supports offline credit without
relying on death-cloned player NBT.

Native doorways appear only for installed working targets. Body's six-region overview explains injury details. Card copies remain cosmetic and grant no discovery
to their recipients.

### Death's Door and other teaching

The Body screen covers Death's Door, persistent injuries, trauma, and treatment. Injury region determines impairment. The inventory’s Mend action treats injuries in sequence without consuming medicine. HP healing, trauma expiry, and injury treatment
remain different systems.

The main menu shows a sketch without advice. Pause and death screens show no tips.
The native injury/treatment recap remains on the death screen. See the [learning-surfaces contract](#learning-surfaces) for the teaching definitions.

### Review

Card illustrations and the 18 loading illustrations follow the
[no-humans art direction](world-and-player.md#thread-art-direction). The Learning Surfaces repository's required
local gate is `./gradlew verifyFull stageRuntimeJar`; isolated real-client fixtures
review compact/wide journal and native death-screen rendering. Provider repositories
verify their own outcomes. These checks do not imply pack deployment or full-pack tests.

## Learning surfaces

Good Content teaches through the systems the player encounters, not an achievement
ledger or objective graph. FTB Quests and its custom integration are not active pack
content. Their tasks and rewards are not transferred into Learning Surfaces or another system. The `threads` mod owns cards and on-demand lessons; Threads remains the card reader and card vocabulary.

### Information ownership

| Surface | Responsibility |
| --- | --- |
| Threads Lessons | Spoiler-free fundamentals available on demand before the relevant event |
| Native death recap | The current life’s injury and treatment history |
| Contextual Thread cards | A broader rule discovered through actual play evidence and remembered across the lineage |
| Item-hover annotations | Concise item-local facts, identical in inventory and EMI hover |
| EMI, Ponder, native guides and system screens | Exact recipes, apparatus, multiblocks, operating instructions, and native state |
| HUD, events and world feedback | Immediate controls, warnings, scouting, rescue, and situation-dependent guidance |

Use a shared concept ID when explanations address the same concept, while preserving
each surface's depth. Hover stays one or two concise lines; a lesson does not reveal
an unknown Thread. Native tooltips that already explain the pack model need no duplicate
annotation. No primary surface sends players to an achievement ledger for instruction.

Mill or crush ore chunks before sifting the resulting feed by hand or machine.
Mesh and water select the secondary product, not the primary. Craft a legacy
rinsed feed alone to recover crushed feed, or a legacy concentrate alone to recover
nuggets. The Encased Fan no longer washes items. See [ore sifting](ore-sifting.md)
for the current choices and EMI for exact recipes.

### Authoring contract

Start with the player action or misconception and identify the implementing recipe,
event, configuration, tag, or owning custom mod. Read that authority before writing
copy. Possession must not be described as operating a machine, and intended future
behavior must not be presented as implemented.

Preserve stable concept, Thread, and lesson identities when their meaning is unchanged.
Learning Surfaces has eight active cards across World, Materials, and Travel. The Lessons
reference contains 18 lessons. Follow [Threads](world-and-player.md#threads)
for the single-explanation schema, personal trigger evidence, native doorways,
and lineage persistence. Domain mods
own their gameplay events; Learning Surfaces adapters translate those events into card signals.

Annotate pack transition families and curriculum-important systems with a natural
item anchor unless native hover already teaches the relevant model. Leave ingredients,
layouts, and ordinary uses to EMI; leave dynamic stack state to the owning mod. Keep
non-item guidance on its event, HUD, Lessons, Thread, or world surface.

Teaching does not mint commerce spirits or restore retired rewards. Thread facsimiles
remain cosmetic; lessons and the reader are not progression gates. Commerce spirits
come from credited player kills under the native-mapping and fallback rules described
in [Content ownership](world-and-player.md#content-ownership).

### Writing tone

Use clear, direct language on every Good Content-owned learning surface. Name the
mechanic, explain the rule, then give a useful action. Titles describe their subject;
proper names such as Threads, Source, and Dimensional Fonts remain unchanged.

Do not add lore, metaphors, personification, rhetorical invitations, or filler to
instructions. Replace internal design terms such as "bootstrap", "authority", and
"progression branch" with what the player can do or needs. Keep concrete requirements,
limits, costs, and warnings. Short copy does not need a minimum word count.

Threads use a title, the event experienced, its cause, and a useful next action. Hover
annotations remain one or two lines totaling at most 24 words. Apply this tone to
pack-authored guide notices, not to copied third-party guide prose or narrative design
documents.

### Readability and timing

- State the mechanical rule and a useful next action directly. Explain what
  the player can do; do not turn event predicates such as death or a terminal campaign
  outcome into instructions to seek that outcome.
- Preserve complete sentences. Wrap headlines, rules, and actions; use visible scrolling
  when they cannot fit. At narrow GUI widths, catalogues use one column. Decorative art
  may yield space to text, but art keeps its original aspect ratio.
- Use readable neutral text on a dark backing. Aspect pigments belong in badges and
  accents; dark pigments must not become the only way to read a label. Ordinary pack
  hover text uses light gray, with explicit wording for warnings.
- Loading screens retain illustrations, progress, status and controls without lesson text.
  Viewing or cycling artwork does not count as reading a lesson.
- Threads, movement and display lessons show the current bindings. Menus must not consume the
  lifetime of a meal recap, and larger recaps need more reading time than a single line.
- Show a native doorway only when its installed target can be opened. Do not substitute
  a raw resource ID, a guessed key binding, or a vague message for a working guide.
- Keep player-authored Trace notes distinct from curated instructions. Their usefulness
  depends on what players leave; the pack supplies readable, contextual presentation.

Cards credit owned remote work at its actual successful outcome, including while the owner is
offline. First-use cards use explicit acquisition, completed use, screen-close, and approach
cues at the useful moment. Item checks run after relevant inventory changes; approach checks
run after accepted movement. Timed onboarding uses a due-time queue. These cues do not infer
machine operation from possession or proximity. No card requires another human; the World
Condenser remains limited by its current dedicated-server lifecycle support. There is no
hourly discovery quota or minimum interval.

Server and provider events own gameplay outcomes, ownership, lineage history, and rewards.
A bounded client report may credit only personal, non-reward teaching that the server
cannot observe directly, such as closing an EMI recipe. The server checks the report's
allowed action and target; it never treats that report as proof of an owned machine result.
The mod's three catalogues are packaged and fixed for a release. Resource packs may
change artwork but cannot reload copy or trigger rules while running.

All card and loading illustrations exclude humans, humanoids, humanlike spirits, body parts,
silhouettes and mannequins. Use concrete objects, mechanisms, environments, and nonhumanoid
creatures to explain the event. The 18 lessons and the reader use mint engraving on
dark pine. Cosmetic item art has separate masters.

### Review and validation

- Trace every changed claim and trigger to its implementation; inspect related surfaces
  for contradictory copy or duplicated authority.
- Check stable concepts, current native doorways, bounded copy, and relevant existing
  repository-local tests. Follow [Thread Art Direction](world-and-player.md#thread-art-direction) for art.
- Review reader layout, loading presentation, and development crossfades manually when
  changed. Automated tests must not synthesize mouse movement or clicks.
- Report changed player-visible behavior and verification. Run pack suites only when
  explicitly ordered through `test.main.kts`; otherwise state that pack testing was
  intentionally omitted under the Dev/Dist/Debug testing policy.

Do not recreate a quest compiler, layout harness, atlas exporter, or parallel validation
framework. Durable guidance belongs here; raw evidence belongs outside living docs.

### Main-menu artwork

The main menu selects one sketch per launch independently of the retired advice catalogue.

## Thread art direction

Cards illustrate a concrete cause and its visible consequence. The image supports the
explanation of what happened; a generic achievement emblem or unexplained fantasy scene
is insufficient. Every card and design may change when its teaching improves.

### No humans

All card and loading/Lessons art excludes humans, players, villagers, humanoid mobs,
humanlike spirits, humanoid silhouettes, mannequins, body parts, and distant background
figures. Nonhumanoid animals and creatures are permitted when relevant. Injury concepts
use damaged materials, medicine, impact, or shelter; they do not require anatomy.

### Shared visual language

For GUI art use mint etched lines on dark pine, sparse blue or violet accents,
block-shaped landscapes and a strong physical focal point. Depict the actual parts
and materials; do not add props that suggest a nonexistent ingredient or treatment.
Keep mechanical relationships legible at runtime size. Avoid letters, words, numerals,
frames, UI, logos, and watermarks. Code owns framing and typography. Do not impose
unrelated occult symbols, forced aspect links, or recurring mystery motifs.

Card masters are 2:3 portraits. Both portraits and simplified color thumbnails ship
at 256×384. Cosmetic item predicates follow the active cards' order. Menu sketches
ship at 512×342. Loading masters are 2:1 landscapes and ship at 512×256. Seven topics organize the reader;
they do not require a whole-image tint or the retired four-suit composition rules.

### Editable source and review

Card scenes and teaching definitions are maintained in
[`authoring/discoveries.json`](../../mod_source/threads-discovery-cards-and-lessons/authoring/discoveries.json).
[GUI masters and crops](../../mod_source/threads-discovery-cards-and-lessons/authoring/gui_masters/README.md)
are separate from `authoring/masters/` for the item facsimiles. Water uses
`authoring/lessons/water.png` rather than a sheet crop.

From the Discovery repository run `python3 authoring/prepare_art.py --gui-only`, then
`python3 authoring/prepare_art.py --check`. These commands crop and verify existing
masters; they do not generate new artwork. Visually inspect every
master for forbidden figures, subject accuracy, text artifacts, and small-scale clarity,
then review the actual compact/wide reader and loading surfaces. Preserve earlier
review bundles as superseded evidence rather than mixing them into the shipped roster.
