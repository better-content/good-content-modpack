# Progression, acquisition and balance

## Progression

The five technology eras describe an enduring workshop with increasingly capable
power infrastructure, not five sets of replacement processing machines. Create
remains the processing apparatus for its established domains: the same Press or
Mixer can keep working as its supply changes from player effort to generated
rotation, steam, compressed air, or electricity. Specialist capabilities such as
Tinkers' metallurgy, pressure processing, and electronics retain their own apparatus.

There are three interacting progression axes:

- **Power infrastructure:** how energy is generated, buffered, distributed, and
  converted into rotation at the machine.
- **Fitted components:** native Tinkers' Construct parts give selected machines
  and conversion hardware their Tinkers' Construct & Create: Machine Parts & Performance properties.
- **Capability access:** recipes and apparatus still determine which processes
  are available. A stronger power source or better material does not bypass them.

These are cumulative options. Water and wind remain useful after steam, pressure,
and electricity become available. This framing does **not** move recipes earlier
or mean that most machines already unlock in Hand Workshop. Machine Blocks prove
capability at explicitly named roots, rather than serving as mandatory ingredients
in every machine. The retained Andesite, Copper, Brass, Airtight, and Electrical
block recipes produce batches of four, four, four, two, and two. Creating Space uses existing electrical components rather than a sixth Machine Block.

Progression is communicated by executable recipes, apparatus, native guides,
item-hover annotations, loading lessons, contextual Threads, and event or world
feedback. Learning surfaces do not impose an objective graph or grant quest rewards.

### Power progression at a glance

| Era | Supply to the kinetic workshop | What changes |
| --- | --- | --- |
| 1 — Hand Workshop | Player effort → Hand Crank → rotation | Hands-on operation of the early workshop; usable load and RPM still matter. |
| 2 — Powered Workshop | Water/wind → rotation | Continuous generation without continuous player operation; transmission layout becomes important. |
| 3 — Steam Power | Heat and water → boiler/Steam Engine → rotation | Fuel, water supply, boiler capacity, and heat management support a larger workshop. |
| 4 — Compressed-Air Power | Compressor → pressure storage/tubes → Compressed Air Engine → rotation | Store and distribute compressed air, then drive machinery near the point of use. |
| 5 — Electrical Power | Generation/storage → electrical circuit → motor → rotation | Batteries, circuit supply, wiring, and motor load shape distributed machine operation. |

Air engines and electric motors are **conversion bridges**, not replacements for
Create processing machines. Their behavior comes from the upstream energy system:
PneumaticCraft/Compressed Creativity pressure, volume, operating thresholds and air
consumption; PowerGrid battery behavior, voltage/current, circuit load and thermal
limits. Storage decouples generation from use only within those native limits.
Neither chain is a lossless or universal "SU battery". Likewise, boiler heat and
Heat Sync heat storage are not a tank of stored SU or a new steam-fluid network.

### Fitted parts: what the workshop is made from

Tinkers' Construct & Create: Machine Parts & Performance's candidate recipes consume native TCon parts and calculate
machine-specific settings at crafting time. A configured Whisk carries its rating
into a Mixer; a configured Propeller carries its rating into a Fan. The resulting
settings persist with supported machines, independently of the chosen power source.
Material reloads affect future crafts, not existing machines. This is not a universal
in-place part-swapping, wear, salvage, or retained-part-inventory system.

| Machine or component | Consumed part | Authored rating role |
| --- | --- | --- |
| Mechanical Press / Millstone | Large Plate | Working surface / work rate |
| Mechanical Drill / Saw | Pick Head / Small Blade | Cutting work and supported harvest tier |
| Mechanical Mixer | Whisk made with a Tool Handle | Inherited mixing work rate |
| Encased Fan | Propeller made with four Small Blades | Inherited airflow |
| Mechanical Pump | Tool Handle | Pump pressure |
| Crushing Wheels | Hammer Head + Large Plate | Work rate and kinetic load |
| Mechanical Plough / Roller | Small Axe Head / Large Plate | Debris breaking / excavation work, not invented crop-growth bonuses |
| Basin / Fluid Tank | Large Plate liner | Fluid capacity |
| Fluid Pipe / Valve / Item Drain / Spout | Large Plate liner | Fluid rate |
| Hose Pulley / Portable Fluid Interface | Large Plate fitting | Fluid transfer rate |
| Weighted Ejector | Bow Limb | Recharge/launch rating used in charging and stress accounting; native trajectory remains |
| Steam Engine | Tough Handle piston rod | Conversion and mechanical capacity limit |
| Rotational Compressor / Compressed Air Engine | Large Plate + Tough Handle; engine also consumes a configured rotor | Conversion rating within native pressure/output rules |
| PowerGrid Electric Motor | Tough Handle rotor | Drive rating applied through native circuit load |

**A part ingredient does not always imply a performance rating.** Shafts,
cogwheels, the Deployer, Mechanical Crafter and other construction-only recipes
consume parts without acquiring material-dependent speed or efficiency. Their
native behavior remains. Higher-rated conversion hardware also does not imply free
energy: compressor output pays matching kinetic stress, and the air engine retains
its native RPM ceiling and running air accounting.

These are source-authored candidate recipes/hooks, not a full-pack gameplay
acceptance claim. Tinkers' Construct & Create: Machine Parts & Performance remains in progress; see
[implementation status and source references](implementation.md#manufacturing-ownership-and-implementation-status).

### Delivering power costs capacity

Create: Transmission Losses adds component- and RPM-dependent transmission demand
to the native network's stress total. Shafts, gears, belts and chains consume part
of the available capacity; this is not gradual RPM decay along a shaft. Its rates
come from [pack configuration](../config/transmission_losses-common.toml),
not the material of a handle used to craft a shaft.

A central shaft-driven workshop and local air/electric drives therefore present
different layout choices. Converting energy near a machine can shorten kinetic
transmission, but replaces that distance with pressure or electrical distribution
and its own costs and limits. It is not automatically more efficient. After
conversion, the same Create stress/RPM rules, transmission demand, fitted working
parts and processing recipes still govern useful work.

### Capability gates remain distinct

| Capability | Current authored access, independent of the power-era framing |
| --- | --- |
| Basic hand-powered Create workshop | Iron workshop transmission, first Press and Hand Crank; Mixer consumes its fitted Whisk. |
| Renewable water/wind power | Skyroot-log acquisition; this is not a shared gate on all workshop utilities. |
| Milling, Sifting and Crushing Wheels | Either Millstone and hand sifting are early; the powered Sifter and Crushing Wheels require Nether brick. |
| Precision automation and steam | Brass composition through TCon; Brass Casing for Deployer/Crafter, Precision Mechanism for Steam Engine. |
| Pressure processes | Compressed bronze, seals and pressure apparatus; recipe-specific pressure and other inputs still apply. |
| Electrical generation/control | Mechanical rotor and commutator, field windings and a clutch. Mechanical or pressure assembly makes optional housings. The Soldering Table takes a PCB or a conventionally mounted IC. |

The detailed sections below retain acquisition and processing facts. Older script
and recipe labels map to these headings: `powered_works` = Powered Workshop,
`precision_factory` = Steam Power and precision, `thermal_pressure` = Compressed-Air
Power and process heat, `electrical_control` = Electrical Power. These labels and
item/recipe IDs are unchanged.

### Create and addon acquisition audit — source-only, not a retier

This family-level inventory compares the pinned Create 6.0.8 and addon recipe
artifacts with pack datapack overrides and KubeJS removals/replacements. It is
**not** a loaded full-pack recipe graph or proof of survival acquisition. In
particular, a file's `hand_workshop`, `powered_works`, or `precision_factory`
location does not impose an unlock: the actual ingredients and alternate outputs
do. `source-authored` below means a recipe or policy edge exists in the inspected
sources; `unverified` means its effective current-pack route or runtime behavior
has not been established by candidate-matched loaded evidence. No family here is
claimed `loaded-verified`. Earlier isolated Create/Sifter checks in
[implementation status](implementation.md#manufacturing-ownership-and-implementation-status)
do not establish the whole current roster. Both conditional Tinkers' Construct & Create: Machine Parts & Performance
and no-Manufacturing recipe branches, native alternatives and later KubeJS removal
passes must be checked before a release claim.

The [Manufacturing selection ledger](../kubejs/data/machine_parts/coverage.json)
lists 93 Create IDs and 73 Sifting/Diesel/Compressed Creativity/Clockwork/Trackwork
IDs, including six explicitly excluded entries. It inventories part coverage,
**not** 166 progression gates, live machines or accepted routes. The separately
pinned Horse Power and Aquatic Ambitions need their own checks; Create Deco's
mostly decorative variants, color/material blocks, technical controller blocks
and creative-only entries do not each need an era. Functional Create items not
selected for Manufacturing (such as the Blaze Burner, Redstone Link, depot,
display controls and track) still belong in the audit. Counts reflect the
inspected source selection, not an active-world registry census.

For precedence, the KubeJS scripts remove exact native IDs for Hand Crank,
Millstone, Press, Mixer, Deployer, Crafter, Sifter and Crushing Wheels before
adding distinct `kubejs:` recipe IDs for those outputs; wheel/wind, Harvester/Plough, Steam Engine,
Requester and casings are removed **by output**. Many other Create roots use
same-ID [`forge:conditional` datapack recipes](../kubejs/data/create/recipes/)
with a part-consuming Manufacturing branch and an ordinary fallback; the
Sifter/Millstone/Crushing Wheels KubeJS branches also cover both modes.
[`removed_items.js`](../kubejs/server_scripts/policy/removed_items.js),
[`crafting_policy.json`](../kubejs/config/crafting_policy.json) and
[`ore_sifting_and_spouting.js`](../kubejs/server_scripts/processing/ore_sifting_and_spouting.js)
can close outputs or processing paths independently of an apparatus recipe.
Neither these source removals nor native recipe IDs alone prove that no other
recipe produces the same output in the loaded pack.

| Functional family | Current source route and alternative | Capability; provisional placement and impact | Evidence |
| --- | --- | --- | --- |
| Hand workshop, gearing and local transfer | [`10_hand_workshop.js`](../kubejs/server_scripts/progression/10_hand_workshop.js) authors a Hand Crank; [`20_powered_works.js`](../kubejs/server_scripts/progression/20_powered_works.js) also supplies bronze-based shaft/cogwheel alternatives without an Andesite Alloy prerequisite; primitive chute and depot have separate roots. Parts in shafts/gears are construction costs, not material-dependent loss ratings. | Keep basic local work and transmission early. A source-script name does not lock the output to its named era. | source-authored; full-pack unverified |
| Ordinary Create transformation | The same `20_powered_works.js` authors the first bronze Press, Whisk/Mixer and Basin; [conditional Create recipe overrides](../kubejs/data/create/recipes/) offer Saw, Drill, Fan, Pump, Spout and Item Drain with ordinary bronze/copper/andesite and, with Manufacturing, native TCon parts. No Nether/Skyroot ingredient is intrinsic to the Mixer recipe. | Keep ordinary pressing, mixing, cutting, airflow and local fluids as a common workshop; machine rating and available SU/RPM govern performance, not invented new processing tiers. | source-authored; full-pack unverified |
| Early versus enhanced ore work | Either Millstone gives two feeds per full chunk; Wheels give four. Hand and mechanical sifting share [all 64 choices](ore-sifting.md). `20_powered_works.js` requires Nether brick for the powered Sifter and mechanical-crafted Wheels. | Both mills are wood-and-stone tier. The Create route needs no animal. | source-authored; survival unverified |
| First continuous SU and animal work | `20_powered_works.js` removes native wheel/windmill outputs and rebuilds all three with Skyroot logs, including conditional Manufacturing costs. The Horse Crank now pays a shaft directly alongside the native oak fence, cogwheel and stone. | **Deferred proposal only:** local obtainable wood for the basic/large water wheels and windmill, preserving existing material/part bills and optional Skyroot compatibility. Horse Crank is an unverified possible earlier sustained-power alternative; audit output/upkeep rather than call it a bypass. | wheel/wind source-authored; horse behavior unverified |
| Steam, diesel and process heat | [`30_precision_factory.js`](../kubejs/server_scripts/progression/30_precision_factory.js) roots the Steam Engine in a Precision Mechanism and optional TCon piston rod. The native Blaze Burner still needs its distinct Blaze fuel/heat route; native Diesel bulk fermentation and brass/fuel engines are separate. [`crafting_policy.json`](../kubejs/config/crafting_policy.json) and [`removed_items.js`](../kubejs/server_scripts/policy/removed_items.js) close Diesel crude extraction/distillation and inputless lava fermentation. Heat Sync heats Create boilers. | Keep later fuel/boiler management and retained finite-fuel engines distinct; inspect actual alternative fuels before treating Diesel as a steam or pressure shortcut. Neither heat nor fuel is stored SU. | source-authored; full-pack unverified |
| Pressure and electrical conversion | [`40_thermal_pressure.js`](../kubejs/server_scripts/progression/40_thermal_pressure.js) roots the Rotational Compressor in pressure parts; Compressed Creativity's configured Air Engine converts pressure back to SU. [`50_electrical_control.js`](../kubejs/server_scripts/progression/50_electrical_control.js) requires pressure for the optional PowerGrid housing, not for the rotor or commutator; its motor converts circuit power to SU. | Keep air/electrical buffering and specialist chemistry/electronics later; local drives still pay kinetic transmission stress. Compressed Creativity's Heater remains unresolved for survival acquisition, not a proven new power tier. | source-authored; full-pack and Heater acquisition unverified |
| Precision crafting and moving-item automation | `30_precision_factory.js` replaces Deployer and Mechanical Crafter recipes with Brass Casing/electron-tube roots; conditional [Mechanical Arm](../kubejs/data/create/recipes/crafting/kinetics/mechanical_arm.json) and speed-control recipes use Brass/Precision Mechanism. | Retain later autonomous action, assembly and precision control despite their use in crafting. Early hand Press/Mixer must not imply an early Deployer/Crafter. | source-authored; full-pack unverified |
| Instruments, redstone and displays | Native Create Speedometer/Stressometer, Redstone Link, threshold switches and display parts use their own material recipes; some smart controls also consume Brass Casing or Precision Mechanism. No single Manufacturing selection covers all these controls. | Keep measurement and local logic distinct from autonomous routing, precision crafting and stored power; check control recipes and alternate signals before treating the whole family as a later machine gate. | source-authored; full-pack unverified |
| Local versus intelligent logistics | Primitive chute, early funnels/tunnels, belts and vaults are local transfer. [Stock Link](../kubejs/data/create/recipes/crafting/logistics/stock_link.json) uses vault plus native copper/redstone Transmitter; packaging and stock displays have separate ordinary recipes. [`20_meteor_logistics.js`](../kubejs/server_scripts/progression/20_meteor_logistics.js) gives the Redstone Requester meteor-derived Certus rather than requiring an ME network. | Keep basic transport distinct from requests/routing. Audit early Stock Link/packaging behavior and alternative requester outputs; do not equate a cheap observation link with unrestricted inventory networking. | source-authored; full-pack unverified |
| Stationary versus moving world work | A stationary Drill/Saw can have early workshop ingredients. [Bearings, pistons and gantries](../kubejs/data/create/recipes/crafting/kinetics/) have comparatively ordinary casing/shaft recipes, whereas Roller inherits Crushing Wheels. [`85_dimension_font_ecology.js`](../kubejs/server_scripts/progression/85_dimension_font_ecology.js) ties Harvester/Plough to Bumblezone materials. | Keep basic heads useful; review assembled mobile quarry/farm reach before changing any bearing or motion recipe. Existing Bumblezone and wheel gates stay intact; source cheapness alone is not evidence of an exploit. | source-authored; full-pack/mobile impact unverified |
| Schematics and construction at scale | [Schematicannon](../kubejs/data/create/recipes/crafting/schematics/schematicannon.json) uses bronze blocks, logs and dispenser (plus a plate with Manufacturing); Schematic Table has a simpler native/conditional route. | Potentially powerful bulk building but still consumes actual material. Audit in-world reach and legitimate construction benefit before choosing a deeper gate; do not reclassify stored schematics as free inventory. | source-authored; full-pack/impact unverified |
| Bulk fluids and item/contraption interfaces | [Hose Pulley](../kubejs/data/create/recipes/crafting/kinetics/hose_pulley.json) uses copper casing, dried kelp and copper (plus fitted plate conditionally); portable interfaces and tanks have separate recipes. [`create-server.toml`](../defaultconfigs/create-server.toml) sets `bottomlessFluidMode = "DENY_ALL"`. | Ordinary pumping/spouting stays useful early. Audit range, transport and world effects of Hose Pulley before retiering; the infinite-source safeguard does not by itself settle those impacts. | source-authored; full-pack/impact unverified |
| Rail and optional vehicles | `30_precision_factory.js` roots Train Station in Precision Mechanism/Railway Casing; native track assembly uses Deployer and Press. [`10_optional_engineering_roots.js`](../kubejs/server_scripts/transport/10_optional_engineering_roots.js) separates rough Clockwork/Trackwork from brass precision, pressure and electrical controls; the Rail Beetle has its own staged modules. | Preserve usable primitive ships/basic wheels and later precision trains, stable high-performance flight and powered vehicle modules. Clockwork Copter Bearing is registered but lacks confirmed survival acquisition. | source-authored; full-pack/Copter acquisition unverified |
| Marine processing and other addon recipes | [`22_underwater_works.js`](../kubejs/server_scripts/progression/22_underwater_works.js) removes selected Aquatic Ambitions geology/heart-of-sea recipes and makes the Mechanical Conduit from a native Conduit, prismarine parts, fluid pipe and Blaze Rod. Create Sifting's graded meshes remain distinct from the ordinary workshop. Create Deco contributes construction finishes rather than a machine era. | Keep marine channeling, controlled material sources and themed processing distinct. Do not infer Certus is consumed by the conduit from an outdated source comment; verify any other surviving output route before claiming closure. | source-authored; full-pack unverified |

This audit makes **no** Schematicannon, Hose Pulley, mobile-contraption, stock
logistics or Horse Crank gate decision. It does not turn source-only candidates
into friends' playtest observations. The bounded future retier and reasons for
its deferral live in [Aspirational features](design.md#create-power-and-capability-retier).

<a id="life-attributes--staged-pack-candidate-not-gameplay-accepted"></a>

### Life attributes — five-choice source candidate, not gameplay-accepted

**2026-11-17 approved five-choice source contract — source and tests authored,
compile-only checked; not staged or gameplay-accepted.** The bounded [five-aspect exception](design.md#five-gameplay-categories-for-diet-life-development-and-commerce)
replaces the eight Life builds with **Power, Motion, Endurance, Renewal and
Control**, using IDs `per_life_rpg_stats:power`, `:motion`, `:endurance`,
`:renewal` and `:control`. This is a fresh-world change, not an update to existing
characters. Old body-part/build allocations and auto-plans receive no migration,
refund or compatibility guarantee; keep existing worlds untouched.

Each new experience-level peak still awards one Life point. Committed points are
not refunded during a life and are lost on final death. Drafted, committed,
next-point and 20-point previews use the same definitions as the server. Obsolete
allocation IDs must be rejected, not partially applied alongside valid requests.

Steady bonuses follow `F(p)=p/(p+10)` and milestones follow
`B(p)=min(p,20)/20`. At 20 points, `F=2/3` and `B=1`:

| Life choice | Retained bonuses | At 20 points |
| --- | --- | --- |
| **Power** | Epic Fight impact `+0.60B`; correct-tool mining speed `+12F%`; block reach `+B` blocks | `+0.60` impact, `+8%` mining, `+1` block reach |
| **Motion** | Safe fall `+3F` blocks; swim speed `+15F%`; step height `+0.40B` blocks | `+2` safe-fall blocks, `+10%` swim, `+0.40` step height |
| **Endurance** | Separate ParCool and Epic Fight stamina capacities each `+12F%`; outward heat/cold drift reduction `15F%`; freezing/burning boundaries `−0.5B/+0.5B` native units | Both capacities `+8%`, outward drift `−10%`, boundaries `−0.5/+0.5` |
| **Renewal** | Separate ParCool and Epic Fight recovery each `+10F%`; Ars mana regeneration `+1.2F/sec`; Goety soul-cost reduction `6F%` | Both recoveries `+6⅔%`, mana regeneration `+0.8/sec`, soul costs `−4%` |
| **Control** | Bow spread and TaCZ dispersion each reduced `18F%`; TaCZ recoil reduced `12F%`; Goety casting time reduced `8F%` | Spread/dispersion `−12%`, recoil `−8%`, casting time `−5⅓%` |

These are lean packages, **not combined full-strength old builds**. Unlisted
Life effects are removed: no retained armor negation/attack-knockback bonus,
bow-velocity bonus, Tinkers' item-use/jump boost, extra maximum mana/casting range,
or Aerialist-specific air-attack cost/damage bonus. Equipment and other mods keep
their own effects. Impact is not a guaranteed stagger; a one-block step still
needs the ordinary 0.60 baseline plus 0.40; temperature benefits do not replace
clothing or food. Optional-provider checks remain in force. Do not invent native
attributes or compensating bonuses when a provider is absent.

ParCool stamina, Epic Fight stamina, Ars mana and Goety souls remain separate
native pools with their own action costs. The one-pool stamina merger remains
deferred. Fresh five-choice allocation persistence, non-death clones, modifier
cleanup and auto-allocation require their authored regressions and later runtime
acceptance; all tests authored under this consolidation approval are **UNRUN**.

**Historical artifact evidence is not five-choice evidence:** Build 55 packaged
the earlier eight-build RPG candidate; its real-client Smoke and separate disposable
singleplayer creation/render/save did not exercise the promised combat, climate or
allocation effects. Neither those checks nor source compilation qualify this new
five-choice contract or constitute results from the friends' playtest. No new RPG
JAR staging, deployment or test execution is authorized by this source-work task.

### Prelude — Primitive Workshop

Before the first Dimension Font, crafting follows three material steps. Handworked
goods begin with wood and twigs, rock, flint, bone, hides, wool, straw, string,
Farmer's Delight rope, canvas, paper, and dyes. Hearth work adds charcoal or coal,
clay, brick, glass, and cooked stone. Simple copper and bronze ingots, nuggets,
chains, and buckets then provide fittings. Redstone, plates, alloys, gears,
casings, and Machine Blocks are not primitive-workshop reagents.

Local handling is useful at this stage without becoming a logistics network.
Quark's wooden chute ejects items into the world, Farmer's Delight's basket
catches them, and Create's canvas-and-bronze chute moves items vertically between
inventories without power. Local does not necessarily mean primitive: the vanilla
hopper costs five brass ingots and a wooden chest. Copper hoppers, the Little Logistics
fluid hopper, Quark pipes and Supplementaries faucets and pulleys are also local transport. Rain collection, cooking, temperature preparation,
rustic storage and construction, boats, minecarts, ziplines, hang gliders, and
primitive Eureka ships use the same workshop palette.

Origin crops retain their native uses, but generic workshop goods do not depend
on them. Farmer's Delight straw and canvas therefore provide early alternatives
for sacks, awnings, doormats, feeding troughs, thatch, and wattle-and-daub, while
coal provides the ordinary fire-pit route. Explicitly bamboo-, flax-, food-, or
magic-themed content remains tied to its own material.

Break loose rocks for pebbles and twigs for sticks. The eight [break-only decorations](../kubejs/data/cross_mod_fixes/tags/blocks/break_only_groundcover.json) drop 1–2 resources and have a 50% chance of one extra item. Empty-hand right-click no longer collects them. Silk Touch returns only the decoration.

| Ground cover | Primary | Possible extra |
|---|---|---|
| Rocks / mossy rocks | SubWild pebbles | Flint / moss block |
| Sandstone / red sandstone rocks | Matching sandstone pebbles | Matching sand pile |
| Twigs | Sticks | Tree bark |
| Bones / charred bones / muddy bones | Bones | Bone meal / charcoal / mud |

For a knife and hand axe, gather two sticks and two pieces of raw material (SubWild pebbles, vanilla bones or flint, in any combination). Three gravel also craft into two flint. Right-click natural or placed stone with the raw material. Each valid strike turns one piece into **one matching shard**. The [pack surface list](../kubejs/data/cross_mod_fixes/tags/blocks/knapping_surfaces.json) extends ordinary stone and cobblestone with solid geological linings, not terracotta, molten rock or magma. All three pebble types give stone shards. PVJ decorations themselves cannot be knapped.

Craft one shard with a handle for a TCon butcher knife. Cut grass and craft four straw into canvas. Combine canvas, a handle and a shard for a TCon hand axe. Each tool takes its material from its own shard. This is a scoped port of [No Tree Punching](https://github.com/alcatrazEscapee/no-tree-punching/tree/05c46ca24a69302f0b1fe86b48a54e5704cf4928), not its global harvesting changes or a second set of tools.

For individual parts in the Part Builder, each SubWild pebble (including both sandstone varieties) or PVJ rock decoration supplies one stone unit. A bone, PVJ bone decoration (including muddy or charred), or PVJ seashell supplies one bone unit. Flint supplies one flint unit. **Two matching knapped shards** supply one unit of stone, bone or flint. Two sticks or two PVJ twigs supply one wood unit. One canvas, four straw or four hanging roots supply one string unit; a PVJ pink vine supplies one vine unit. Choose a part supported by that material.

An Overworld cave start can gather loose rock or flint, twigs, and hanging roots
without an onboarding kit. Four hanging roots make one canvas, which binds a
primitive hand axe. Cave floors also hold occasional fallen oak wood and rare
azalea trees. These resources recur in newly generated caves; the chosen spawn
point does not receive a guaranteed cache.

### Era 1 — Hand Workshop

Ore separation starts here rather than at the furnace. Use a String Mesh by hand
on crushed family feed from the Kaleidoscope mill to recover its primary product. Sifted nuggets can pay nugget ingredients immediately. To change metal stock size, melt and cast it: the solid-fuel Seared Heater handles copper. To get lava before bronze, add a string handle above the three copper ingots in the copper-can pattern. Nonmetals still emerge directly from separation.

Build native Tinkers' Construct tools and gather three different block types from
the [filtered cave-lining palette](../kubejs/data/kubejs/tags/items/grout_linings.json).
Mill each rock in the Kaleidoscope mill for one matching crushed aggregate. The [lining split table](crushed-lining-split-plan.md) gives optional material recovery instead of grout: dry-sift chert for flint, wash kaolin for a clay ball or prismarine for a shard. On the dry Brass Mesh, crushed magma pays one magma cream. Whole obsidian goes directly to Wheels for powder; milling it makes only grout aggregate. In a crafting grid, combine **three different crushed aggregates + one clay ball → three grout** (shapeless). Whole rocks, generic gravel and repeats do not count. The 101 eligible sources include magma and mossy stone, but not vanilla stone, cobblestone, pure moss or red moss. Only the two retired moss items remain registered for save compatibility. Crushed Stone and Crushed Cobblestone are unregistered; back up older saves before updating, as existing stacks may be lost. Each aggregate tints the pack’s neutral `crushed_lining_base` sprite to its source rock; this preserves its appearance independently of ore replacements. Smelting or blasting one grout makes a
**Refractory Alloy** (`tconstruct:seared_brick`), shared by Tinkers and Create.
In a smeltery, melt three **different** crushed linings and a clay ball (250 mB each)
for 750 mB of Molten Refractory Alloy. Cast three units with ingot casts. Neither
route needs bronze or zinc. The optional Iron Law axiom still fires its own mix directly.
For a Refractory Alloy Block, pour 2,000 mB over one unit in a basin; remelting
returns 2,250 mB. Old Andesite Alloy remelts 1:1; saved molten Andesite Alloy
casts at its old 90 mB per unit with a reusable ingot cast. The new tank-only
lining fluids require a full restart. Back up the save before upgrading; restore
that backup with the previous pack for rollback rather than losing stored fluids.
The Hand Crank, small Cogwheel and Millstone need no metal. Iron-fitted shaft,
cogwheel, casing and press routes remain available before Seared entry.
Native TCon Patterns and the Part Builder turn ordinary wood into handles,
bindings, small blades and large plates at one, one, two and four material units;
no metal casting is needed for those first consumed parts.

Font obelisks are powered only by internal charge. An unmodified Font stores
15,000 charge, costs 600 charge to start, regenerates 1.25 each inactive tick,
and refills from empty in ten in-game minutes. It has no join fee. An active run drains 80 charge per second regardless of party size,
giving 180 active seconds from a full unmodified Font.
Generated capacity and efficiency modifiers may extend or shorten that baseline.
Exhausting charge ends the run and returns its participants.

Harvesting a generated Font breaks its dimension binding. The replanted Font cannot
start an expedition, but it can support a World Condenser mounted two blocks above it.
Players configure the Condenser's successor choices there; an operator commits the
permanent reset on a supervised dedicated server.

Bumblezone is expedition-only: upstream hive teleportation is disabled.
Ratlantis player access is retired. Ordinary Rats remain, while unavailable
Ratlantis-only inputs are replaced with obtainable materials. Token and portal
outputs stay closed. Ordinary vegetable patches generate naturally in the
Overworld, but Bumblezone nurseries remain the origin of cultivatable non-space
food stock. Fruit is no longer nursery stock. Mature origin crops yield two to four propagules. Outside an authored origin,
uprooting preserves one propagule with a ten-percent chance for a second; edible
produce is never itself the planting item. The Field Cook and Embark selections
therefore offer cabbage and tomatoes as food, not their seeds. The cultivar loot
modifier runs after the pack's other global loot modifiers so grass cannot leak
wheat or sage seed into the Overworld.

### Era 2 — Powered Workshop

Exact terrain recovery profiles cover 205 inputs and 27 profiles. Their 500-tick
Crushing or waterlogged Brass Sifting routes cap physical return at 25 percent,
exclude ore and gem assays, and remove two recycling inputs that would amplify
returns. The catalogue names every input and replaces only nine exact recipes;
it does not classify arbitrary stone by tag. Exact-ID recipe-clash fixes preserve
material identity and leave stateful Manufacturing and electrochemistry routes
under their own serializers.

The standard Sifter automates the same recipe language used by hand sifting.
Milling a chunk produces two feeds; Crushing Wheels produce four. Dry and wet
sifting both return the primary and a secondary. Choose the [mesh and water
state](ore-sifting.md) for the secondary you need.

Meteor Certus Quartz roots scalable smart logistics without requiring an
operating ME network: one crystal makes eight Pretty Pipes pipes; blank and
high modules, Create requests, Sophisticated hopper upgrades and the Rapid
Hopper consume Certus. Harvest mature clusters without Silk Touch and preserve
flawless budding blocks for renewable crystals. Sky Stone remains finite. Basic rat
work and ordinary Little Logistics watercraft retain native recipes. AE2's Energy
Acceptor consumes a PowerGrid Generator Housing, Certus, Enchanted Gravitite,
a factory-fresh OC2R Computer, Sky Stone, an Impossible Support Matrix and a Large Plate.
Every Controller block and ordinary Energy Cell consumes its own Acceptor.
These are crafting costs, not a per-player unlock or a check for running computers. Ratlantis remains inaccessible and does not gate
electronics; ordinary Rats retain obtainable local materials.

Craft `kubejs:andesite_machine_block` from bronze, stone and stripped
wood. Cast 810 mB of molten bronze in a basin for the first Mechanical Press;
nine ingots cannot be packed into the block on a crafting table. The workshop's
Whisk carries configured Manufacturing parts into the Mixer. Powered Sifters
and Crushing Wheels still require Nether brick, including for non-ore processing.

For hand milling, craft **two small Cogwheels**. Use one in the Millstone.
Place the other flat beside the mill at the same height and put the Hand Crank
on top of the cogwheel. The complete setup takes 12 planks, one stick, four
stone and two smooth stone, plus three Tool Handles and one Large Plate with
Manufacturing. Wood works for all four parts. No separate shaft is needed.

Compact the Andesite block, Copper Casing, copper and bronze plates into four
`kubejs:copper_machine_block`. Renewable water and wind generation instead
uses Skyroot logs. The Mechanical Pump, funnels and tunnels remain local
workshop utilities without a dimensional gate. Native part-bearing shaft,
cogwheel, propeller and pump alternatives remain available where applicable.

### Era 3 — Steam Power

Brass Sifters improve throughput, not recovery. A Spout handles direct hydration,
cleaning, stripping and rusting, not ore separation.

Alloy equal parts molten copper and molten zinc in Tinkers’ alloying equipment,
a heated Create Mixer or a PneumaticCraft Fluid Mixer. Cast the brass. Hexerei's
Mixing Cauldron takes six brass ingots around a cauldron (seven more brass if crafted).
The same seven-brass cauldron feeds the Blood Altar and Cursed Infuser. Brass is the
required metal, not proof of a running steam factory. Compact the Copper block,
Brass Casing, four brass plates, two electron tubes, and polished rose quartz
into `kubejs:brass_machine_block`. The Deployer and Mechanical Crafter use Brass Casing and retain consumed
native parts when Manufacturing is installed. Precision Mechanisms, native
parts, and the existing batch yield carry the Steam Engine and transport
controls without a second full-block casing. Quark's automatic Crafter is downstream of
the Create Mechanical Crafter rather than an independent bronze-and-redstone bypass.
For the PowerGrid Integrated Circuit, OC2R Computer and other [converted recipes](../kubejs/server_scripts/progression/assembly_lines.js),
stonecut the first ingredient into a blank and deploy the remaining parts in sequence.

### Era 4 — Compressed-Air Power

Native Nether grout is disabled; this does not affect ordinary Seared grout.
For two Scorched Bricks, use a heated Create Mixer with one crushed Embercrown,
one crushed Black Shale, one basalt and 500 mB of water. Primitive compressed bronze and dried-kelp/bronze-plate pressure
seals keep the pressure entry reachable. Stonecut one compressed bronze ingot
into an unfinished Airtight block. Eight Deployer steps add three more compressed
bronze ingots, two pressure tubes, two seals and one Brass Machine Block to
produce two `kubejs:airtight_machine_block`. The open Rotational Compressor and
Pressure Chamber Interface consume pressure seals and configured native parts
rather than an intact block. The Thermopneumatic Plant has one Nether-magma
root with a configured liner part.

The ChemLib acid, vanadium-contact, and gas-containment routes are retired for
this pack. PneumaticCraft keeps its native plastic, fuel, heat, and PCB etching
routes, including its native etching acid. Eight gold nuggets and 250 mB of water yield two units of
Precious-Metal Residue through physical mineral processing rather than
hydrochloric/nitric acid; the retained item ID is `kubejs:platinum_group_residue`.
The separate pressure seal and structural Airtight Machine Block remain usable.
Heat Sync stores and moves process heat; its Boiler Heater consumes exactly
1/2/3 heat for an active Create boiler's 1/2/3 heat level.

### Era 5 — Electrical Power

Mechanically apply insulation/red-alloy wiring to Copper Casing for the first
PowerGrid conductive casing. Assemble two `kubejs:electrical_machine_block` in Mechanical Crafters from two conductive
casings, four copper plates, two More Red wires and an electron tube. At 2 bar,
substitute an Airtight Machine Block for one casing. The Generator Housing can also
be built mechanically or at 2 bar; it connects windings around corners.
PowerGrid 0.6.2 describes windings on shafts without housings. The clutch,
rotor and commutator are the relevant generator parts; a housing-free start
under load remains unverified. For More Red's Soldering Table, either supply a printed PCB or mount a PowerGrid
Integrated Circuit on fired clay in Mechanical Crafters. PowerGrid's Circuit Design Table is separate. Use a Device Connector to supply FE from
PowerGrid wiring; the FE Inverter converts in the opposite direction. See the
[industrial manufacturing audit](audits/industrial-manufacturing.md). PowerGrid is the sole
stationary electrical-generation authority; PneumaticCraft remains the pressure
and petroleum authority.

The [pack heat pass](../kubejs/server_scripts/processing/nether_heat.js) sets the
Tinkers' bronze and brass alloy recipes to 950 °C. For four bronze ingots combine
270 mB molten copper and 90 mB molten tin; for two brass ingots combine 90 mB
molten copper and 90 mB molten zinc. These are workshop materials, not electrical unlocks.

### Industrial manufacturing (source candidate, not runtime-qualified)

[Mechanical fabrication](../kubejs/server_scripts/progression/industrial_fabrication.js) covers generator parts, OC2R electronics, ME equipment, advanced engines, train controls and reactor/spacecraft hardware. Fit reactor ports with a Deployer or 2-bar chamber. Preserve the existing reactor controllers, fuel lines, shaft output and native flight designs. No particular generator is required for Mechanical Crafters.

[External preparation](../kubejs/server_scripts/progression/external_processing.js) uses a PowerGrid Electromagnet for charged Certus and reusable meteor presses in Deployers. Mechanically assemble printed circuits with printed silicon and redstone; Logic and Engineering also require a PowerGrid IC and Electron Tube. Their pressure alternatives take unprinted gold or diamond. Cast one Matter Ball with a reusable 1k component and 32 buckets of water; compact eight balls and one **consumed** loose 64k component for a Singularity. New Charger, Inscriber and Matter Condenser acquisition is closed. Existing blocks and drops remain. Use a container above a powered OC2R Charger for tools, portable cells and wireless terminals. Name items at an anvil. The accompanying Cross Mod Fixes candidate meters network idle and work at **1 Source per 32 FE spent**, not per FE received. Put an ordinary Source Jar face-adjacent to an Acceptor (including a cable host) or Controller. Keep both loaded. Check both supplies during outages. A script-only update does not enable metering.

### Magical manufacturing and late convergence (source candidate)

Blood Magic is the magical backbone. In ordinary progression, insert a reusable Still Beating Heart for altar LP at tiers I–II; remove it to process items. The Sacrificial Knife needs a tier III Infused Slate. The mob dagger takes a diamond longsword (or legacy diamond sword), tier IV and 120,000 LP. Sacrificial Tradition is a separate world-axiom override. Blank Slates open Malum's Spirit Altar; Demon Slates gate Goety's Cursed Cage, all Dark Altar finishes and ordinary Empty Focus production. A spawner is not a substitute for the slate. The Esoteric Tesseract stores servants and uses Command Focus instead of the retired Recall Focus. Call Focus retrieves your servant, not the player. For Sensing Focus use a pristine Cursed Cage plus a Demon Slate; Burrowing Focus takes a full grid of nine slates.

Blood Magic dungeon keys are chest loot, not craftable travel devices. Start with the entrance chest, open matching seals, then look for Tau for Bloodstone caps. Previously opened chests do not refill.

At the Spirit Crucible, use Renewal for glowstone, Control for redstone, and two Endurance plus two Motion for prismarine (Power instead of Motion for quartz). For spirited glass, use blue for Aqueous, brown for Earthen, purple for Arcane and red for Infernal. At the Runic Workbench, inlay a tablet in the crafting grid to select the second rune in each [pair](design.md#five-spirit-recipe-follow-up-release-hold). The original tablets and spirit quantities still apply.

Occultism deliberately joins Hexerei with three Font materials: Ambrosium, Blaze Powder and Honey Crystal Shards, plus finite amethyst. These are item requirements, not per-player visit flags. In the inspected recipes, Ars Crush can prepare Copper Bloom, Tin Quartz and Brassroot, and Blood Magic's ARC can process copper and iron gravels to dust. Neither replaces brass alloying, Tinkers casting or Create sheet pressing. No equivalent magical brass-to-cauldron route was found.

Uncommon proof buys the Imbuement Chamber. Spend 500 Source per amethyst shard or 2,000 per block for one gem or four gems' worth. The chamber accumulates Source slowly without a supply, so the first two gems can precede a Sourcelink. Lapis is not a feedstock. Ars Crush on Tin Quartz retains its separate 6.25% gem roll.

The Energy Acceptor's Impossible Support Matrix takes four Source Gem Blocks, four Netherite Ingots, a Nether Star and 100,000 Source at the Enchanting Apparatus. A pre-network Source Chunk Anchor holds 144,000 and registers with Ars. Engineering Processors and Controllers feed selected equipment and Tome of Blood upgrades. Ars Énergistique housing requires an ME Energy Cell and legendary proof; Source storage does not reopen Source-to-electricity conversion.

Netherite Upgrade Templates are intended to come from Bastions or possessed hoglins, not duplication without an original. The loot filter preserves listed blocks' own recovery tables without allowing those items in generic treasure. Verify harvesting and stored contents on a disposable candidate before relying on recovery.

### Electrical workshop → Creating Space expeditions (source candidate)

Cast reinforced copper, Monel, Inconel and Hastelloy ingots, then press each ingot into one sheet with Create. Sheets remelt for 90 mB; they are not cast directly. Reinforced copper nuggets feed the rib and blisk.

First flight uses the native 1.7.21 engineer table, personalized engine designs, controls and propellant. Make the controls mechanically or at 4.5 bar from electrical control and instrumentation modules, a precision mechanism, link, Create controls and an aerospace casing. Mechanically craft the casing from aluminum sheet, cobalt and Inconel; both propellant plants use it as well. Mechanically assemble or pressure-fit each cryogenic tank from a Create tank, insulation, nickel jacket, seal and reinforced copper sheet. No space machine block or fixed total ship bill. Retain lunar crashed-rocket blueprints, native material-level assembly and engine NBT.

Preflight feedstock: Copper Bloom → dry Zinc Mesh → Fallout aluminum; Nether Font → native TCon cobalt veins or Ichor Geodes; Brassroot or Highland Skarn → dry Andesite Mesh or Embercrown → dry Brass Mesh for nickel nuggets. Melt the nuggets for molten nickel. TCon casts stock at 90 mB/ingot or 10 mB/nugget. Alloy in the smeltery: copper + bronze → reinforced copper; copper + nickel → native constantan (cast as copronickel); constantan + nickel → Monel; nickel + reinforced copper → Inconel; Inconel + cobalt + molybdenum → Hastelloy. One 1,000 °C batch takes 180 mB Inconel, 90 mB cobalt and 40 mB molybdenum (four nuggets from wet Andesite Skarn) for 310 mB of alloy; neither casing nor controls takes Hastelloy. Create forms flight hardware; its five stock aerospace mixer recipes are retired. The intended starter route uses terrestrial inputs; a complete survival build still needs verification.

**What the individual parts cost:** four aluminum sheets on a casing take 36 dry Zinc Mesh Copper Bloom feeds, and four cobalt ingots take 360 mB of Nether cobalt, before its Inconel center. The four nickel sheets on a cryogenic tank take 360 mB: 36 nickel nuggets from 36 dry Andesite Brassroot feeds or 36 dry Brass Embercrown feeds, alongside the seal and insulation. These are recipe inputs, not ore-block counts. Copper Bloom has large ADLODS bodies. Look for cobalt in scattered Embercrown bands at Y 48–68; neither casing nor tank requires a Ghostpitch mine. Actual first-build session count is unmeasured.

Moon, Mars and Venus retain their native routes. From Earth orbit the three peer routes are Twilight Forest, Fallout Wastelands and Abyssal City: 3,000 Δv outbound, 2,000 to return to orbit (4,500 outbound from the Overworld). Fuel, thrust and mass gate the trip; no named engine, previous planet visit, new orbit or Font. Arrival Y is 208/240/264 respectively, not a guaranteed safe landing site. Keep a return fuel reserve. Ruined Citadel and Ender Guardian are not restored by these routes.

**Disposable validation (not a crew flight):** Build 117 Smoke `20261210T111101Z-811186` passed on the packaged ZIP pair. A separate server from the same server ZIP loaded all three route registry entries, 37 `kubejs:aerospace/` recipes, the starter open-cycle assembly and zero native aerospace mixer recipes. Its live gold-cast results were Creating Space nickel and copronickel ingots. Snapshot `2bba08b21b6edbb19308919b` had eight partial recipe rows pack-wide, not a complete closure proof. At seed 424242, in chunk (0,0), highest non-air blocks were Y24, Y105 and Y191 respectively, below the three insertion heights. That spot check does not exercise descent, other X/Z, safe relaunch, passenger transfer or persistence. Before moving a shared save, demonstrate a terrestrial starter build and two seated players returning with identifiable cargo across a server restart on a disposable candidate.

**Save boundary:** the retired `better_spaceflight:space` registry is not mapped to a new orbit. Preserve the prior distribution and a full backup. Move players and recover any valued contents from the old dimension on the old build; test an independent copy before switching. Never resolve missing-registry warnings by resetting a shared world. New molten alloy IDs must be retained for saved tanks.

### Optional transport

Eureka/VS, Clockwork, Trackwork, and Create trains are engineering branches,
not prerequisites for the ordinary factory spine. Primitive wooden ships begin
in the Hand Workshop; rough mechanical experiments begin in Powered Works;
precision trains and controls in Precision Factory; pressure-driven machinery in
Thermal & Pressure; sensors and gyros in Electrical Control. Aether materials
gate stable high-performance flight, never primitive ships, basic Trackwork, or
low-performance aircraft. The Rail Beetle joins the Precision Factory branch by
combining a Railway Casing, a Barrel, a Minecart, and two Electron Tubes. Its
found example can also appear in an abandoned mineshaft chest; placing that marked
item supplies 32 rails, 16 cobblestone supports, and 8 coal without advanced modules.
baseline coal firebox, 4-block/second drive, 64-rail survey, two-cart drawgear,
and one-wide/four-deep bridge work remain complete and practical. One engine
cradle accepts conditional Create steam, PowerGrid flux, Ars Source, Blood
lifeforce, Pneumatic air, Goety soul, or Malum spirit drives; an empty alternate
drive falls back to fuel in the Beetle's working inventory. Freight belongs in the
consist. Six module bays accept one module per family.
Tier-I machinery begins in Precision Factory, mechanical and civil Tier-II
modules mature in Thermal & Pressure, and efficiency, survey, and dispatch
Tier-II modules require Electrical Control. Every Tier-II recipe consumes its
Tier-I assembly. These nine module upgrades explicitly depart from root-only
Machine Block use: the six mechanical/civil upgrades each consume two Airtight
Machine Blocks; the three efficiency/survey/dispatch upgrades each consume two
Electrical Machine Blocks.

### World compatibility

This is a clean break for new worlds. Old Machine Casing IDs have no aliases or
data migration. Back up an existing world before updating; remove old pack-owned
casings and finish in-flight recipes before attempting a manual conversion.

## Crafting graph policy

The crafting graph is every survival acquisition or transformation edge, not
only crafting-table recipes. It includes recipes, machine processes, rituals,
loot, trades, world generation, entity drops, fishing, guide
recipes, and custom runtime hooks.

`kubejs/config/crafting_policy.json` is the machine-readable
`bc.crafting_policy.v1` contract. It classifies every loaded mod namespace,
names authority domains and family selectors, records capability proofs, and
lists acknowledged debt. `docs/progression.md#balance-policy-register` is the human-readable change
register. These two files are authoritative; `cross_mod_boundaries.json` and
`magic_parenting.json` contain references only. Ars glyph grammar remains in
`formal_magic_domains.json` because those entries describe real spell grammar,
not duplicated ownership policy.

### Enforcement

An unknown loaded namespace blocks startup. Family/authority leaks and live
consumers of cuts are reported with exact recipe and item IDs by the final
KubeJS recipe pass. That report intentionally describes the upstream graph at
the start of recipe application; it is a migration/backlog inventory, not a
claim that the reported edges survive the pack's later removals. The effective
post-application runtime snapshot is authoritative for shipped recipe edges.
A reported category becomes blocking only after its known backlog is zero.
Creative/debug items remain classified as technical rather than survival graph
roots.

Fruits Delight is classified as content and its Dynamic Trees add-on as world
generation; L2 Harvester is content, its 0.5x and 6.0x adapters are
integrations, and L2 Library is infrastructure.

Recipe cuts and canonical-duplicate selectors are also applied to the global
loot modifier from this same contract. Exact selectors and namespace/prefix
selectors resolve against the live item registry, avoiding a second hand-kept
loot denylist. Config, guides, trades, worldgen, and custom hooks need focused
inspection of their owning sources; the generic runtime suite does not assert every
acquisition edge.

In the historical partial Cooking Smoke cohort (not today's manifest; Better Cooking is retired), the policy classified `better_cooking` as a dormant integration and the newly loaded `kaleidoscope_cookery` and `createhorsepower` namespaces as content, all with `not_applicable` support state. This only closes the loaded-namespace inventory; it does not certify their recipe graphs or promote Cooking's incomplete catalogue. Unknown future namespaces still block startup.

The live pack also classifies HUD Notification Library as presentation,
Create: Aquatic Ambitions as content, and Upgrade Aquatic as world content.
Their support state is not yet a claim that their acquisition graphs are fully integrated.

Vanilla potion delivery is an NBT-sensitive cut that cannot be expressed as a
whole-item selector because `minecraft:potion` also represents plain water.
Brewing registries and alternative brewing surfaces are disabled; recipes,
loot, trades, and newly placed structure inventories reject effect-bearing
drinkable potions and every splash, lingering, and tipped-arrow variant. Plain
water bottles, including Thirst purity metadata, remain supported. Food effects,
status effects, and mod-owned flask systems are outside this cut.

Pretty Pipes uses a Press and Basin for pipes and blank modules. One crystal produces eight basic pipes
without a working ME network. The first Item Terminal needs low extraction and retrieval modules, a chest, copper sheets, Sky Stone and a fitted plate with Manufacturing. A blank module consumes five certus crystals in total,
including its original four; the seven high crafting, extraction, filter, high-priority,
low-priority, retrieval and speed modules each add one certus crystal to their native
medium-tier prerequisites. Ordinary rat work and watercraft keep their native recipes.

[Conventional tool consumers](../kubejs/server_scripts/compat/reviewed/conventional_tool_inputs.js) use
material-specific Tinkers’ parts, not interchangeable heads. Cast bronze parts, or alloy copper
and gold for rose gold in place of unsupported gold heads. Make wood and stone parts in the
Part Builder. A bronze Small Blade plus two diamonds makes the Epic Fight Diamond Longsword
(also accepted by the sacrifice altar); a bronze Small Axe Head, two sticks and three diamonds
make the Weapons of Miracles Diamond Greataxe used for Amplify. Break uses a bronze Pick Head.
Malum infusions pay a diamond weapon and a Netherite ingot directly, without a smithing template.
Do not substitute cheap parts in recycling or repair recipes for legacy gear.

Selectors are family-level wherever possible: namespace, tag, ID prefix, or an
exact ID when no stable family exists. Capability roots prove the first
meaningful entry into a system; they do not replace every downstream recipe.

Wood compatibility preserves dedicated outputs instead of merging wood
identities. Quark's named ladder families accept their canonical and vertical
planks, while every other loaded item in `#minecraft:planks` is accepted by
the oak-ladder recipe. The fallback changes recipe compatibility only; it does
not classify those planks as oak or replace their normal wood-family tags.

### Invariants

- Nonliving matter consumes finite substrate. Biological growth and breeding
  may remain renewable.
- Space may be costly and finite, including AE2 spatial IO, but not infinite or
  remotely universal.
- PowerGrid owns stationary electrical generation. Electrical consumers,
  storage, pressure, gas, SU, and OC2R remain supported.
- Tinkers' Construct owns conventional pickaxe/axe/shovel/hoe/sword capability.
  Unique weapons, bows, armor, creature gear, and material integrations remain.
- The vanilla End is inaccessible. End-only encounters and rocket destinations
  remain deferred; retained Overworld cultivation, coastal fishing and Ice and Fire
  provide the currently available alternatives.
- Vanilla potion delivery is absent; plain water bottles and independently owned
  food, status-effect, and flask systems remain.

Vanilla water/lava source renewal and renewable stone loops are acknowledged
noncompliance for this release. PneumaticCraft's infinite-source exception is
off, and existing Create hose-pulley/bottomless-fluid safeguards remain. A
strict finite-fluid migration is deferred; Flowing Fluids and a custom fluid
implementation are intentionally not introduced here.

## Balance policy register

This is the current human-readable register for pack departures from upstream behavior.
Acquisition channels include recipes, machines and rituals, loot, trades, worldgen and entity
drops, guides, and runtime hooks. Verification names the source or focused check to inspect,
not a claim that the generic runtime suite asserts that policy. The server suite verifies
readiness, snapshot completeness, one lifecycle/archive transition, logs, and candidate hashes;
it has no per-row recipe, registry-stat, consumer, or worldgen policy gate. Snapshot validation
checks schema, completeness, and coherence, not every gameplay claim. Observed gameplay and
visual acceptance require separately authorized, candidate-matched evidence.

| Domain | Upstream behavior | Pack behavior | Owner | Rationale | Channels | Verification |
|---|---|---|---|---|---|---|
| Technology eras | Parallel roots | Hand Workshop → Powered Workshop → Steam Power → Compressed-Air Power → Electrical Power; cumulative supply options for enduring machinery, with fitted parts and distinct capability gates; Electrical-era aerospace | pack progression | Explain power infrastructure without implying replacement machines or changed acquisition | recipes, guides | recipe/config source inspection; Manufacturing acceptance remains separate |
| Primitive workshop | Generic rustic utilities inherit crop and machine-mod defaults | Straw, rope, canvas, fired goods, and simple metal fittings supply pre-Font local handling, homesteading, clothing, lighting, construction, and transport; plates, redstone, alloys, casings, and scalable automation remain later | pack progression | Useful handmade play before dimensional industry | recipes, guides | recipe source inspection |
| Ore separation | Create Bulk Washing and source-specific output ladders | Mill or crush a chunk, then sift by hand or machine. Mesh and water select the secondary product. Spouting is not an ore-assay step. | Realistic Ores / Create Sifting | One resource economy with early access and meaningful recovery depth | recipes, items, guides | generated processing-contract tests and recipe inspection |
| Create steam | Native low-cost engine | Precision Mechanism root; Manufacturing recipe consumes a Tough Handle piston rod, not a Brass Machine Block | Create / Tinkers' Construct & Create: Machine Parts & Performance | Precision access and fitted conversion hardware | recipe, native capacity hook | `30_precision_factory.js`; Manufacturing source inspection, not full-pack acceptance |
| Electrical generation | Dynamo, bee, weather, AE2, and Ars conversion peers | PowerGrid alone owns stationary electrical generation; OC2R remains a consumer/peer and Clockwork's steam generator is gas-network machinery | PowerGrid | One electrical authority | recipes, loot, guides | recipe/config source inspection |
| Conventional tools | Many fixed tools | Ordinary fixed tools close; unique weapons and gear remain | Tinkers' Construct | Material-system coherence | recipes, loot, trades | crafting-policy selectors and source inspection |
| Mahogany | Hexerei plus Dynamic Trees | Hexerei owns the mahogany wood set and progression; Dynamic Trees Hexerei supplies dynamic Hexerei tree structures | Hexerei | One material authority | recipes, worldgen, loot | crafting-policy selectors and source inspection |
| Hand fishing | Vanilla/TCon rods | Retain native routes alongside Starcatcher 5 | Respective providers | Trial without rod substitutions | recipes, loot, TCon station | `StarcatcherRewardsTest` checks removal of pack restrictions |
| Petroleum | Create Diesel extraction/distillation | PneumaticCraft splitting supplies retained fuel consumers; Create Diesel extraction, scanning, pumping, and crude-oil distillation close | PneumaticCraft | Finite process ownership | recipes, machines | recipe/config source inspection |
| Ratlantis | Token/portal/Font alternatives | Player travel retired; ordinary Rats remain, while unavailable recipe inputs are replaced with obtainable materials | Rats / pack worldgen | Preserve Rats gameplay without dimension access | loot, recipes, world | recipe/registry + native-worldgen tests |
| Logistics | Ratlantis component ladder | Chutes, hoppers and ordinary rat work stay local; one meteor certus crystal makes eight Pretty Pipes pipes, five craft a blank module, and one adds to each high module, request network, Sophisticated automation and Rapid Hopper; native Little Logistics watercraft return | meteor Certus / pack recipes | Meteor discovery without an ME bootstrap loop | recipes, guides | recipe registry + meteor acquisition tests |
| AE2 | Independent start and generators | Energy Acceptor requires PowerGrid, OC2R, meteor Certus, Sky Stone, Enchanted Gravitite, an Impossible Support Matrix and a Large Plate; AE generators close | AE2 with PowerGrid supply | Conjunctive late root without inaccessible materials | recipes | registry/meteor source inspection |
| Occultism parenting | Independent/End-oriented | Hexerei cauldron preparations require Aether, Nether and Bumblezone trophies plus finite amethyst; spirit-attuned crystal uses amethyst | Hexerei | Three live Font parent | cauldron, rituals, guides | recipe registry inspection |
| Magical backbone | Parallel entry | Blood Magic supplies Blank Slates for Malum and Demon Slates for Goety; Ars accepts alternative proofs | Blood Magic | Meaningful staged access | recipes, docs | config/recipe source inspection |
| Vanilla potions | Brewing Stand, alternate brewers, loot, trades, and structures supply drinkable, splash, lingering, and tipped-arrow variants | Brewing and alternate delivery close; effect-bearing vanilla potion stacks are hidden and removed from normal acquisition while plain water bottles, food effects, status effects, and mod-owned flasks remain | pack potion policy / Cross-Mod Fixes & Tweaks | Remove a redundant delivery family without breaking survival water or independent magic systems | recipes, brewing registry, loot, trades, structures, viewers | KubeJS policy inspection + Cross-Mod Fixes & Tweaks unit and GameTests |
| Finite matter | Water/lava and familiar generators | Ars generation glyphs/rituals, Blood sigils and their sigil-only consumers, Drygmy, and Whirlisprig generation close; finite bucket transformations remain | matter policy | No inputless nonliving matter | recipes, rituals | recipe/config source inspection |
| Finite space | Occultism remote/infinite storage and mining | Storage controllers, remotes, stabilizers, satchel, wormholes, mineshaft, and miners close; dimensional matrix remains finite | space policy | Bounded storage | recipes, rituals, guides | recipe/config source inspection |
| Flight tiers | Creative hooks, top jet/omega, ritual flight | Red Hook creative flight is off; jet boots 4–5 and omega close; listed finite/local alternatives remain | mobility policy | Bounded mobility | config, recipes | config/recipe source inspection |
| Stored travel | Warp and recall families | Ars warp, Goety Recall/Call/End Walk, Recall Potion, and Spatial Sign close; local, combat, creature transport, and dragon horn remain | mobility policy | No stored-coordinate player travel | recipes, rituals, runtime | recipe/config source inspection |
| Fluids | PneumaticCraft may respect infinite sources | Exception off; hose-pulley safeguards remain; strict vanilla sources are deferred | PneumaticCraft | Avoid new fluid migration | config | config source inspection |
| Dragon ecology | Vanilla dragon boss products | Vanilla head, egg, and breath close; legitimate custom-serializer consumers use generic Ice and Fire tags | Ice and Fire | Closed-End replacement | worldgen, drops, recipes, loot | recipe/tag consumer inspection |
| Ice and Fire world | Common defaults | Complete Overworld ecology at least-frequent nonzero settings; wild griefing full, tamed griefing off | Ice and Fire | Rare but complete ecology | config, worldgen | config/spec and material-data inspection |
| Dragonbronze | Native fixed equipment | Native config sets base armor 8, toughness 3, base armor durability 2500, tool durability 2500, and sword base attack 9; actual armor durability is slot-derived; equal TCon materials use 1500, 8.0, 3.0, netherite tier | Tinkers' Construct | Controlled top material | config, recipes, TCon data | config/spec and material-data inspection |
| Closed End | Vanilla portal and city ecosystem | End remains inaccessible; rocket-only encounters and destinations are deferred | pack progression | Avoid inaccessible active routes | dimensions, recipes, worldgen | source and recipe inspection |
| The Flesh That Hates ecology | Mod entities available for general encounter design | Deep Void only; pack structures use flesh biomes and source gates independent incubator/servant paths with loaded-chunk, 4,096-probe and 32-read bounds | pack integration | Keep its ecology in one retained habitat | spawns, dimensions | source and exact-artifact runtime inspection |
| End resources | End-only catches, bees, trims, and Elytra | Catches move to warm/lukewarm Overworld ocean; bee lineage uses Overworld chorus; trims use rituals; Elytra uses mechanical Ice and Fire inputs | Ice and Fire / magic owners | Finite replacements | fishing, mutations, rituals, recipes | recipe/config source inspection |
| Guide onboarding | Complicated Bees and ParCool grant manuals on first tick | No automatic manuals; both existing survival recipes remain available through recipe discovery | pack content | Keep first-join inventory quiet without hiding optional documentation | advancements, guides, recipes | advancement and guide-recipe inspection |
| Wood ladders | Only named Quark plank families have matching ladder recipes | Dedicated families retain their own ladders; every other `#minecraft:planks` member crafts the oak ladder | Quark with pack compatibility | Make all supported planks useful without inventing new ladder blocks | tags, recipes | config/recipe source inspection |
| Source anchor | Chunk anchor not a SourceManager provider | One Source Anchor exposes 144,000 Source and can pay the 100,000 sink | Arcane Chunk Loaders | Make Impossible Matter payable | custom runtime | owning-mod Source Anchor GameTest |
| Known debt | Renewable vanilla fluid and stone loops | Explicit non-blocking debt; not claimed compliant | future finite-matter pass | Honest scope | policy | recorded |

Ice and Fire loads the authored settings from `config/iceandfire-common.toml` through
its registered Forge COMMON spec, not `defaultconfigs/iceandfire-server.toml`. Dragon
cave and roost chance denominators are both 10,000. These are configured target values;
activation and item stats need a new authorized runtime observation, not an older snapshot.

Elemental Dragonbronze modifiers are used only when an existing compatible modifier is present. The
tracked material definitions assign none rather than inventing modifiers. The most recent complete
candidate evidence also observed no compatible modifier, but it is historical evidence unless its
candidate hashes match the tracked pack.

Volatile recipe, loot, trade, and namespace totals do not belong in this living register. Consult
a complete `generated/runtime-dumps/snapshot.json` and its named files only after matching its
snapshot ID and server-run `candidate_selected` hashes to the target. Incomplete or unmatched
snapshots are not evidence of exact current counts.

## Food progression

The Journal shows Diet's five groups. Diet: Nutrition & Metabolism applies their effects. Prepared food credits the groups supplied by its ingredients; the finished dish's tag does not award extra credit. Alcohol is optional. See [nutrition and survival](world-and-player.md) for the full rules.

| Group | First dependable source | Later food and role |
| --- | --- | --- |
| Protein | Meat, fish, eggs | Heavy Blow, cleave and sustained mining with the correct tool |
| Carbs | Fruit, honey, grains | Movement, swimming, safer falls and sprint-jump leap; amplifies benefits and increases drain |
| Vegetables | Carrots and other vegetables | Faster expiry of harmful effects, meal recovery and cleansing |
| Spice | Seasoned servings | Mining and movement benefits, conservation and Deep Reserve; seasoning costs health |
| Alcohol | Fermented drinks | Damage reduction with rising impairment and blackout at full load |

The Overworld supplies wild fruit and animal foods. Farmer's Delight's seven wild crop placements are disabled at their native biome modifier IDs. Cultivatable grain and vegetable stock comes from the Bumblezone. Fruits Delight provides forage plants and cooking recipes, while its Dynamic Trees addon gives the fruit trees the pack's tree behavior. Farmer's Delight fruit salad is available from early fruit and honey; a cooking pot can make fig chicken stew with milk, and later pineapple fried rice combines cultivated grain, vegetables, eggs, meat, and fruit. See the actual recipes in EMI for exact counts and tools.

Wild fruit trees and forage patches are renewable landmarks, not planting stock. The thirteen trees use native Dynamic Trees selection weights without an extra rarity roll. Every Overworld biome has at least one eligible tree: biomes without a fruit habitat use apple oak (1 in 41 species selections, not chunks). Trees still need a placement attempt, suitable soil and space; this does not make oceans, caves or barren terrain reliable orchards. In Midgard, look for apples and pears in maple and aspen forests and at forest edges, apples and figs on riverbanks, and hawberries and persimmons in pine and boreal forests. These are eligible habitats, not guaranteed placements. Berry fields retain the extra 1-in-8 roll: the native 1-in-32 blueberry rule gives one field attempt per 256 eligible chunks on average before terrain checks. The berry field tuning target of 800–1,500 blocks of exploration is not measured spacing. The [fruit handoff](design.md#fixed-location-forage-extensions) is for fresh worlds only.

Pick ripe lemons, pineapples, hanging berries, flowering grimberry lichen and spent chorus flowers in place. Break the melon or hamimelon, not its stem; placing a loose melon never creates a patch. Firethorn grows in windswept-tree habitats rather than from red-moss bonemeal. Coffee still grows in basalt deltas. The diamond-tier axe rule protects the plant, not its harvest. Glow berry vines, mulberry vines and torchberry plants are exceptions: you can clear them by hand at normal speed. Pick them instead if you want another harvest; you can’t replant them. Lemon chopping yields four slices and pineapple cutting six, without replanting stock. Pumpkin farming and ordinary oak forestry stay separate. Aether white apples use the fruit-tree harvest budget; golden apples keep native rarity and yield.

Dairy contributions normally split between Protein (80%) and Carbs (20%). Neither Dairy nor Sugar has a separate meter. Fruits Delight foods retain their distinct utility effects; newly applied vanilla beneficial effects are limited to level I and 60 seconds, while Health Boost, Cycling's experience orbs, and Digesting's overflow nutrition are suppressed. Existing stronger effects are preserved.

Higher Carbs amplify unlocked food benefits and Alcohol penalties, but hunger and nutrients drain faster. Alcohol reduces incoming damage at the cost of impaired control and work. At full load it causes a blackout.

## Realistic Ore Processing

Realistic Ores owns deposit registration, worldgen, block lifecycle, processing
recipes, outputs, tags, and assets. Pack KubeJS does not register duplicate
chunks, crushed feeds, concentrates, tailings, or molten exits.

### First-contact geology

The eight deposits offer distinct reasons to explore:

| Deposit | Immediate promise | Visual identity |
| --- | --- | --- |
| Coal Measures | fuel | broken uneven carbon seams; home Y 40..144, echo Y 160..320 |
| Copper Bloom | copper | branching stockwork and oxidation halos; home Y 16..112, echo Y -112..-56 |
| Tin Quartz | bronze and quartz | steep quartz lodes and cassiterite splays; home Y -72..16, echo Y 160..384 |
| Brassroot | zinc and brass | asymmetric dendritic fracture veins; home Y -48..40, echo Y 96..192 |
| Highland Skarn | tungsten carbide tooling and molybdenum for high-grade engines | pale scheelite wedges and steel-grey molybdenite flakes in dark calc-silicate rock; rare Overworld mountain deposit above Y 120, no low echo |
| Ghostpitch | uranium from a long-lived deep mine | black breccia pipes with green fractures; ADLODS only, centers Y -120..-72, ore at or below -64 |
| Embercrown | thorium, trace cobalt and foundry access | amber-tipped rust-red bands near sea level; scatter only, centers Y 52..64, ore bounded to Y 48..68 |
| Black Shale | redstone and supernatural material | short plum-black flakes with dusty red edges and soul-sand pockets; home Y -104..-24, echo Y 0..64 |

Oil Seep remains a separate fluid surface feature. Technical materials survive
as assay depth where they have an audited pack use; they do not create additional
worldgen families merely to preserve chemical taxonomy.

Twilight Forest has rare Coal Measures, Copper Bloom and Tin Quartz in ordinary stone. The pack removes
Twilight's legacy coal, iron, and copper placed features only in its own biomes;
the matching Realistic Ores deposits provide their ordinary material routes in
new chunks. Ore Deposits & Surface Samples also authors `add_twilight_gold_home` and `add_twilight_gold_echo`; their placement is not by itself evidence that all native gold features are disabled. Create zinc and Occultism silver add modifiers are already scoped to
the deliberately empty `#kubejs:no_biomes` tag; their processing outputs remain.

Each family has a host-independent `core_<family>` and separate margins in stone,
deepslate and supported Excavated Variants substrates, a surface sample whose
item identity is `small_ore_chunk_<family>`, a full `ore_chunk_<family>`, and a
`crushed_<family>` processing feed. Only margins separate and reassemble with a host. All families except Ghostpitch have scattered generation. Coal Measures and Copper Bloom have ADLODS bodies in their home and echo bands. Tin Quartz and Brassroot add industrial bodies in their home bands only. Copper Bloom, Brassroot and Tin Quartz home configurations target 60,000–120,000 blocks with 75% indicator continuity and respective rarity settings 560, 680 and 760. These are settings, not measured yields. Neither Ghostpitch nor Embercrown has an echo.

Mine Copper Bloom for copper, Tin Quartz for tin and Brassroot for zinc. On other ore sifts copper and tin appear only as selected 5% traces; zinc is exclusive. For equal-yield coproducts try dry Zinc on Copper Bloom or Tin Quartz for aluminum; Brassroot gives nickel on dry Andesite, silver on wet Andesite or lead on dry Zinc. Use Nether Font trips for bulk gold and cobalt. Selected Overworld family sifts have independent 5% traces only. Native Nether cobalt veins complement Ichor Geodes.

ADLODS deposit `Indicator` circles place matching Realistic Ores surface samples near
the corresponding underground body. A sample is a useful local clue to prospect
below, although a later extraction of the same ore family does not prove it came
from that particular body. The sample can also be collected for a small chunk.

### Processing depth

1. **Mining.** A player mining a margin gets one full family chunk and its actual host. A core gives 2, 3 or 4 full chunks with equal odds and no host. Fortune changes neither drop. Silk Touch keeps either block intact. Nine small chunks combine into one full chunk.
2. **Crushing.** An intact core gives exactly three chunks in Kaleidoscope Cookery’s Millstone or Create Crushing Wheels. An intact native margin gives one chunk and its host in either machine; separate an Excavated Variants margin in the crafting grid. One chunk plus the matching host rebuilds only a margin. Mill the chunk for two feeds or use a Tier II crusher for four. [Machine list](#machines-and-payments).
3. **Separation.** Each crushed feed gives one primary and one guaranteed secondary, plus independent chances at two other items (10% and 5%). Choose from [eight secondaries per family](ore-sifting.md) with String, Andesite, Zinc or Brass, dry or wet. The same recipes work by hand, in the Sifter and in the Brass Sifter. A better mesh is a different selection, not a better roll.
4. **Melting.** Each meltable nugget gives 10 mB. For Copper Bloom, Tin Quartz, Brassroot, Highland Skarn, Ghostpitch and Embercrown you can skip crushing and separation: a surface return or small chunk gives **1 mB**, a full chunk gives **10 mB**, both without coproducts, versus **20 or 40 mB** of primary after separation. Combining nine small chunks before melting saves 1 mB. Tungsten can go straight to carbide or use Tinkers’ existing molten tungsten.
5. **Alloying.** Combine molten metals, not loose nuggets. Smeltery and Scorched Alloyer handle the full recipes. Supported two-metal charges also work in the heated Mixer and Fluid Mixer; use EMI for exact amounts. This does not reinstate solid-ingot shortcuts.
6. **Forming.** A nugget represents 10 mB, an ingot 90 mB and a storage block 810 mB. No cold packing/unpacking between these sizes. Cast on a table with an ingot or nugget cast (sand is consumed); pour blocks into the basin. A solid-fuel Seared Heater (800 °C) handles copper. Use three copper ingots and a string handle for the first bucket. Buckets recycle to copper, not bronze. Most other metal melts require 950 °C: use a lava fuel tank (1,000 °C). Already hotter recipes keep their native requirement. Ordinary grout still fires in a furnace. A native nugget remains valid as a component without remelting.

   The [stock policy](../kubejs/server_scripts/processing/metal_stock.js) preserves exact Fallout tin, lead and aluminum casting products. This candidate targets fresh worlds only. Use original builds and backups for existing saves. Bronze ingots, nuggets and blocks are real KubeJS bronze; Tinkers supplies the molten metal and tools. Workshop guidance: heavy structural bronze (3 copper : 1 tin), precision brass (1 copper : 1 zinc), precious gold for electronics and magic. Raw ore storage, gems, component assembly and native acquisition of specialty metals are not stock resizing. Specialty metals without a native recast use dedicated tank-only fluids, with no bucket, world block or cheap new source. Ironwood and Fiery stock remelt to their own metal instead of decomposing into iron and a byproduct. Raw ironwood now melts into castable ironwood instead of firing in a furnace; existing equipment salvage remains separate. These fluid IDs must remain registered for saved tanks. Changes to the stock policy need a full restart, not just `/reload`. To check the loaded grout and stock recipes, run `python scripts/check_loaded_grout_and_metals.py <runtime-dumps-directory>` on the restarted candidate’s matching registry, recipe and tag dumps. This is separate from an in-world mill, burner, casting and saved-tank check.

Follow Ghostpitch samples down for uranium. Search at Y 48–68 for Embercrown, which gives thorium with 5% cobalt on wet String or dry Brass. Neither pays the other fuel. The ceramic sheet batch needs four nuggets of each fuel. Nuclear Engineering supplies both metals’ nuggets, dusts, ingots, blocks and molten fluids. Keep 90 mB stock distinct from 144 mB process batches. For graphite and cooling minerals see [Brass recovery](crushed-lining-split-plan.md#brass-recovery).

With Nuclear Engineering restored, these sifts give its uranium and thorium nuggets. Cast the 90 mB thorium irradiation target rather than cold-packing nuggets. Reactor, exchanger and turbine casings use bronze ingots and sheets; controllers retain brass sheets. The first rotor blades, lead-bronze reflector and thermoconducting alloy also use bronze. Cast Fallout lead and aluminum for the corresponding components and coolants. The original iron/steel registry names are retained.

Highland Skarn gives tungsten for a heated carbide insert with bronze and coal. Wet Andesite also gives one molybdenum nugget; melt four for a Hastelloy batch. Blood Magic plant oil still supplies saltpeter.

The ChemLib acid chain is retired; ore separation does not use an acid matrix. There are no acid permutations, grinding media,
or hidden "best ball" ladder to memorize.

### Immediate utility

Once a chunk has been milled, its feed can be hand-sifted with a String Mesh; no powered Sifter is required. Coal chunks also burn directly, Black Shale blocks
support soul fire, and both Ghostpitch and Embercrown glow and hurt on contact.
Four full Embercrown chunks make a magma block. For soul sand, take sand piles from Black Shale on wet Andesite. Craft four into sand, then haunt it with an Encased Fan blowing through soul fire on intact Black Shale. Keep the separate paid Hexerei Soulstone branch.

### Machines and payments

| Crushing | Machine | Crushed feed per full chunk |
|---|---|---|
| I | Kaleidoscope Millstone, Create Millstone, Foliot, Hexerei Pestle and Mortar | 2 |
| I | Goety Pulverize on a placed native stone or deepslate margin | 2, leaving the host |
| II | Create Crushing Wheels, Ars Crush, higher-tier Occultism crushers | 4 |

Ars essence and Source Gem rolls are independent of ore recovery. Rinsing, pressure, magnetic and reagent separation no longer return family products.

For the Foliot Crusher, reserve full Tin Quartz and Copper Bloom chunks. Use the original raw gold or put four gold nuggets in separate bowls with the nugget variant. For the silver slot, craft one silver ingot and seven silver nuggets into raw silver (160 mB total). Wet Andesite on Copper Bloom and Brassroot gives gold and silver respectively; dry Brass on Brassroot gives silver dust for the Djinni.

Create Bulk Washing is disabled. Granular legacy washing recipes use waterlogged
Sifting, while direct hydration, cleaning, stripping, and rusting operations use a
Spout. Flour and cleaning operations consume 100 mB, concrete consumes 250 mB, and
magma-to-obsidian consumes 1,000 mB. The outputless sugar-cube recipe and direct
ice-to-packed-ice shortcut are removed.

### Design contract

World appearance supplies the useful prior; the name confirms the immediate
fantasy; behaviour proves it; EMI supplies the exact assay and recipe details.
The art remains dirty, morphology-first geology with host rock visually dominant.
Systemic Salience does not turn ores into neon aspect tokens.

### Retained constituent utility audit

| Constituent | Why it survives |
| --- | --- |
| Coal, copper, tin, zinc | immediate fuel, tools, bronze, brass, and progression roots |
| Gold, redstone, quartz, lapis | familiar technical and magical crafting economies |
| Diamond, emerald, amethyst | Tin Quartz chips and ordinary gem uses; wet Brass has a 5% diamond chip roll in addition to native diamond ore |
| Tungsten and molybdenum | carbide cutting tips and Hastelloy respectively; saltpeter is a separate Blood Magic reagent |
| Soul sand, sulfur | Black Shale supplies sand for haunting and sulfur for existing reagents |
| Aluminum, cobalt, osmium, silver | live TConstruct materials and pack metallurgy/electrum routes |
| Nickel | Retained molten material and historical source; no active space gate |
| Titanium | Retained molten material and thermal plate; no active space gate |
| Uranium | Ghostpitch assay, Necronium, and Protection Pixel recipes; no Hazards nuclear simulation |
| Thorium | Embercrown assay and Protection Pixel recipes; no Hazards decay chain |
| Lead, cadmium | Embercrown/Brassroot lead feeds Fallout stock; Brassroot cadmium can be melted, but its downstream use is still open. See the [ore resource ledger](ore-resource-ledger.md). |

The removed beryl/beryllium, calcium, carbon, chromium, gallium, iridium,
magnesium, phosphate, platinum, silicon, sodium and tantalum
concentrates had no distinct live consumer strong enough to earn assay output.
The obsolete Alchemistry audit input was removed and is not a live use. The
ChemLib Hazards nuclear simulation and its material-coefficient contract are
not part of the active pack; preserve uranium/thorium source forms for remaining
native recipes.

## Weapon Balance Philosophy

This is the living design authority for weapon balance in Good Content. It records the reasoning that survives individual tuning passes: what a weapon owes the player, which advantages may alter its damage budget, and which exceptions must be explicit.

The document currently contains only the Tinkers' Construct family philosophy. Other weapon systems need their own named pass; they do not inherit TCon values automatically.

Weapons of Miracles is a pinned candidate mod input. Its presence adds combat
content; it does not grant a blanket balance, animation, tooltip, compatibility
or in-game qualification. The proposed reach-based melee recalibration remains
future work in [Design](design.md#reach-based-melee-recalibration).

### Shared principles

1. **DPS is mandatory.** Utility, manufacturing difficulty, rarity, and mob-specific bonuses do not replace general combat output.
2. **Normalize baselines, not every build.** Materials, traits, upgrades, affixes, execution, and encounters may diverge after the clean chassis is sound.
3. **Costs and advantages are asymmetric.** Short reach and slow commitment are strongly punishing and deserve compensation. Long reach and high speed have diminishing rewards.
4. **Slow attacks hit harder.** Missed, interrupted, and overkilling slow swings are costly, so committed weapons must visibly pay out per connection.
5. **Ordinary AOE is not a second damage bar.** Common cleave and sweeps are texture, not a large DPS tax.
6. **Generic effects count; narrow effects do not.** Armor piercing, armor bypass, unconditional offhand attacks, and generic burst belong in E-DPS. Mob-family bonuses do not.
7. **Primary and alternate modes have separate budgets.** Throws, charge shots, charged strikes, block counters, and casts do not inflate the neutral melee baseline.
8. **Animation identity needs a viable carrier.** Each supported Epic Fight form has at least one credible TCon tool or weapon.
9. **Tools and weapons remain separate catalogues.** A tool may fight well without ceasing to be work-first.

### Tinkers' Construct family

#### Baseline

The authoritative machine-readable catalogue is `kubejs/config/tcon_edps_catalogue.json`. Its neutral grounded-combo baseline excludes dash, air, mount, innate skills, throws, charges, casting, and dual variants. Generic armour effects count; normal AOE does not.

| Relative tier | Absolute old-sword DPS |
|---:|---:|
| 90 | 81.0% |
| 95 | 85.5% |
| 100 | 90.0% |
| 105 | 94.5% |
| 110 | 99.0% |

The reference is the former same-material TCon Sword baseline. Native attack speed and material scaling are retained, so slow weapons receive larger per-hit multipliers. Pierce and the Estoc's generic bypass are evaluated against the pack armour canon; material traits, upgrades, utility, manufacturing cost, ordinary AOE, and mob-specific effects are excluded.

#### Epic Fight form map

The pack uses Epic Fight 20.15.5. Every chassis in the 44-entry balance catalogue has an explicit capability selecting an existing Epic Fight form. Longbow, Crossbow, and Swasher retain the integration's dedicated ranged capabilities.

`kubejs/config/tcon_edps_catalogue.json` drives hover guidance and two synced item tags. The 18 `cross_mod_fixes:adaptive_tools` retain contextual mining and combat. The 26 `cross_mod_fixes:combat_first` weapons, including Cleaver, cannot mine even if their tool definitions include harvesting hooks. The form alone does not decide this: Battle Spade uses Sword attacks but remains a tool. The Butcher Knife follows normal tool rules. `#kubejs:butcher_knife_cuts` selects vegetation cuts that cost three base durability, not the blocks the knife is allowed to break.

| Tool form | Tools |
|---|---|
| Axe | Hand Axe, Broad Axe, Wrench, Butcher Knife |
| Fist | Sniffer Claws |
| Greatsword | Sledge Hammer, Vein Hammer, Scythe, Blockram |
| Pickaxe | Mattock, Pickaxe, Pickadze, War Pick, Chisel |
| Shovel | Excavator, Shovel |
| Sword | Battle Spade |
| Hoe | Kama |

| Weapon form | Weapons |
|---|---|
| Axe | Minotaur Axe |
| Bow | Shortbow |
| Crossbow | Blowpipe |
| Dagger | Dagger, Rapier |
| Fist | Buckler |
| Greatsword | Cleaver, Greatsword, Helix Blade |
| Longsword | Estoc |
| Spear | Pitchfork, Halberd, Amethyst Staff, Quarterstaff, Pike, Lance |
| Sword | Cutlass, Battlesign, Scepter, Sword |
| Tachi | Fuma Shuriken, Katana |
| Trident | Javelin |
| Integration ranged | Longbow, Crossbow, Swasher |

For adaptive tools, first-person idle and movement use Epic Fight's own hold and walk clips, including transitions between those motions. This changes only the rendered tool joint, not gameplay reach, third-person poses, attacks, item use or dedicated POV animations.

**Learn the combo once, then choose it on your character.** With no alternate style selected, land each distinct native basic attack (including dash and aerial attacks) on enemies. Progress accumulates across fights. Choose the learned combo in Fighting Styles to use it on other supported melee weapons. Return to the weapon's own style to learn another. The held weapon keeps its stats, innate skill and equipment rules.

`datapacks/fighting_styles` filters the eight base and nine Weapons of Miracles moveset application recipes in Tinkers Integration 20.2.10. `datapacks/tinker_missing_addons` filters the other 19 for absent EFN and CD Moveset. Both ingredient and crystal application use the same recipes. Keep the modifier definitions, existing tool profiles, extraction recipes, internal stat calculation and ranged upgrades. Do not remove an existing modifier expecting to reapply it later.

Keep a tracked file under `data/` in each filter pack. Global Packs skips folders containing only `pack.mcmeta`, even though a vanilla world datapack fixture can load them. On the packaged server, check that all 36 moveset IDs are absent from Tinkers' application lookup and that `wom_extractions` and Arrow Tempest remain.

Use original weapons as teachers, not modifier crystals. For example, Estoc carries Longsword and the Tinkers Katana carries Tachi; Epic Fight's own Uchigatana is a different form. Check native combo reachability and survival acquisition when changing weapon assignments or addon pins. A capability assignment alone is not proof of either.

The machine-readable mappings live under each item's
`kubejs/data/<namespace>/capabilities/weapons/` resource path, where they override the
maintained `epic_tinkers_construct_v9` datapack for the catalogue roster. Existing v9
numeric attributes and colliders remain intact apart from schema/style corrections;
items outside the catalogue continue through v9 or the compatibility mod's fallback.

The normal item-hover surface derives one concise player-facing handling line
from this catalogue and those capability mappings. It humanizes the Epic Fight
form and any material alternate mode, marks work-first tools where useful, and
never exposes EDPS tiers, multipliers, head-scale math, or compatibility keys.

Shovel and Battle Spade remain separate: the Shovel is a conventional work tool with shovel motion, while the two-head Battle Spade is a martial combat chassis with sword combos. Javelin keeps its throw through Trident; Amethyst Staff keeps its caster identity while using a melee Spear form.

#### Dodge, camera, and alternate modes

Combat Roll and Cross-Mod Fixes & Tweaks' directional double-tap integration are removed. ParCool's Vault and Dodge are available from the start: the [server defaults](../defaultconfigs/parcool-server.toml) disable its skill tree. The [pack bindings](../options.txt) assign ParCool Dodge to Mouse 4 and leave Epic Fight's separate dodge input unbound. The Epic Fight combat camera is active in third-person only; it never changes perspective automatically.

Returning Blockram, Buckler, and Fuma Shuriken throws use the separate 100-tier throw target. Javelin throws stay at 105 per hit. Battlesign's charged Bonk and War Pick's charge projectile target 100. The Minotaur Axe sprint charge remains the one explicit signature exception.

Weapon regressions belong to their owning source-local tests and explicit manual balance reviews. Pack-level Smoke/Soak exercise only session lifecycle, not weapon balance or a scripted combat tour.

## TECH-01 — Meteor and early technology component map

This source map records the authored and pinned routes used by the early technology palette. It distinguishes the meteor branch from the later Energy Acceptor / ME-network gate. It does not claim candidate recipe registration or runtime reachability.

### Component and acquisition matrix

| Component | Authored/native route | Progression role |
| --- | --- | --- |
| AE2 Sky Stone | AE2 meteorites provide the authored meteor material. Sky Stone is pickaxe mineable at stone tier and retains AE2's native block drops. The pack removes the Occultism miner recipe type because the pinned miner recipe directly outputs `ae2:sky_stone_block`. Blood Magic's `bloodmagic:meteor/ae2` invocation (500,000 LP syphon) is removed by exact recipe ID because it creates repeatable Sky Stone meteor material. Certus Quartz still has to come from finding an AE2 meteor. Other Blood Magic meteor recipes remain available. | Sky Stone comes from AE2 meteor world generation; Certus remains meteor-dependent. Spirit Commerce must reject both materials on NPC offers, including saved offers. |
| `ae2:certus_quartz_crystal` / `ae2:charged_certus_quartz_crystal` | AE2's natural Certus deposit and a powered PowerGrid Electromagnet. The authored controller recipe consumes one `ae2:charged_certus_quartz_crystal`. | Early material from AE2's world resources, not an operating ME network. |
| Create Rose Quartz | Pinned Create 6.0.8 `data/create/recipes/crafting/materials/rose_quartz.json` supplies one `forge:gems/quartz` plus eight redstone dust; the pack changes its quartz slot to `ae2:certus_quartz_crystal`. | The crafted Rose Quartz route requires meteor Certus. |
| Polished Rose Quartz | Pinned Create 6.0.8 `data/create/recipes/sandpaper_polishing/rose_quartz.json`: sandpaper polish one Rose Quartz. | Intermediate for the Electron Tube. |
| Electron Tube | Pinned Create 6.0.8 `data/create/recipes/crafting/materials/electron_tube.json`: one Polished Rose Quartz and one `forge:plates/iron`. | Used by the Brass Machine Block, Deployer, Mechanical Crafter, and the authored AE2 controller recipe. Its native recipe remains; the crafted Rose Quartz prerequisite now requires Certus. |
| Power Grid Integrated Circuit | Start with a Large Plate blank and deploy lapis, redstone, Rose Quartz and gold nuggets in the order shown in EMI. | Requires Certus indirectly through Rose Quartz; does not consume Sky Stone. |
| Electrical Machine Block / Generator Housing | Pack source builds Conductive Casing from Create Copper Casing plus More Red Alloy Wire; the Electrical Machine Block then uses two casings or one casing and an Airtight Machine Block, copper plates, wire, and one Electron Tube. The mechanical or 2-bar Generator Housing recipe takes four bronze plates, two copper plates, two Conductive Casings, two Red Alloy Wires, one Electron Tube and, with Manufacturing, a Tinkers Large Plate. A printed PCB or mechanically mounted IC opens the Soldering Table. | Power Grid's stationary electrical root is available through the authored electrical machine chain, without an AE2 Energy Acceptor. |
| AE2 Controller | Mechanical Crafters or a 4-bar Pressure Chamber assemble the Controller using one Energy Acceptor, Sky Stone, charged Certus, Engineering Processor, Integrated Circuit, two Electron Tubes and a Large Plate. | Each Controller can accept FE directly and pays the full cost, including multiblock expansion. |
| AE2 Energy Cell | [Mechanical crafting](../kubejs/data/ae2/recipes/network/blocks/energy_energy_cell.json) consumes an Energy Acceptor in addition to the cell materials. A dense cell takes eight ordinary cells. | Stored energy covers electrical demand but not Source. A controllerless network still needs a jar beside an Acceptor. |
| AE2 Energy Acceptor | `20_meteor_logistics.js` requires a PowerGrid Generator Housing, Certus Quartz Crystal, Enchanted Gravitite, OC2R Computer, Sky Stone Block, Impossible Support Matrix and, with Manufacturing, a Tinkers Large Plate. | Later conjunctive gate without an inaccessible Ratlantis component or operating ME-network prerequisite. |

### Source evidence and limits

Build 157 sampled live Spirit Commerce listings for both Certus and Sky Stone despite the MoreJS exclusions. The source fix applies the same nine exclusions through `RenewableAcquisitionPolicy` at listing and purchase time. It requires the rebuilt Commerce JAR. Confirm the new recipes, cluster drops, saved offers and controllerless networks in a fresh candidate; prior dumps do not prove survival reachability.

## PneumaticCraft capability and acquisition matrix

Source snapshot: [PneumaticCraft 6.0.23](../mods/pneumaticcraft-repressurized.pw.toml) plus the overrides below. This is a source inventory; it does not prove that recipes load or that a route is reachable in a generated world.

The matrix separates PneumaticCraft's native mechanics from the pack's recipe overrides. It records known route edges from `kubejs/server_scripts/progression/81_pneumaticcraft_progression.js` and `utility/10_recipe_surface_helpers.js`. ChemLib acid chemistry and its script have been retired.

| Capability | Relevant PneumaticCraft identities | Current source route | Open source or acceptance edge |
|---|---|---|---|
| Basic compressed air | Air Compressor, pressure tubes, air canisters, pressure regulator/storage | Pack replaces the compressor recipe with bronze plates, pressure tube, compressed bronze, pressure seal and Create cogwheel. Tube, regulator and canister recipes remain native. | Exact earliest acquisition and pressure safety acceptance require candidate recipe loading and route verification. |
| Pressure chamber | Pressure Chamber, glass, valve, pressure tube | Native pressure chamber route remains a basic pressure-era processing surface; the ChemLib acid catalyst route is retired. | Native recipe inputs and unlock root have not been closed as a complete acquisition graph. |
| Thermal and fluid processing | Thermopneumatic Processing Plant, Refinery, Fluid Mixer, Etching Tank, Thermal Compressor | The Nether recipe uses a basic pressure tube, reinforced stone slab, small tank, magma cream and a Large Plate. Process one basic tube with 50 mB liquid plastic at 1.5 bar for the reinforced tube. ChemLib acid reactions are retired; native thermo-plant/fluid-mixer behavior remains. | Native refinery/fuel routes and all output consumers need an exhaustive graph audit; no recipe-load/runtime result is claimed. |
| Plastic and heat chemistry | Oil, LPG, plastic, heat sources and plant fuels | Plastic is explicitly left on PneumaticCraft's native petroleum and heat route. ChemLib acid chemistry is retired; native petroleum and heat routes remain. | No separate plastic bypass is authored here. Complete source/acquisition closure for oil, fuel and heat remains open. |
| PCB manufacture | PCB Blueprint, Empty PCB, Unassembled PCB, Printed Circuit Board; laser assembly program | Native Empty PCB pressure-chamber recipe is retained. Native laser assembly produces Unassembled PCB; PneumaticCraft's native etching acid and Etching Tank behavior remain. The pack's current script uses printed boards as electronic-control inputs. | `82_pneumaticcraft_acquisition.js` removes the three Amadron program recipes and reprices the blueprint at four basic tubes and filters mechanic/villager sales of those four items plus printed PCBs. It authors a Laser Program (1.5 bar: Create precision mechanism/electron tube/brass plus pressure tube), Drill Program (2.5 bar: diamond/cylinder/compressed-iron gear/precision mechanism), and PCB Blueprint (1.5 bar: pressure tube/electron tube/brass/paper). The Blueprint recipe has no PCB or instrumentation prerequisite. PneumaticCraft’s native UV Light Box recipe consumes the Blueprint and pressure-era components; this is intended to support the first printed PCB. Native Empty PCB pressure-chamber recipe, UV exposure behavior and complete output reachability still need acceptance. |
| Assembly system and programs | Assembly Controller, Drill, Laser, Platform, Import/Export IO; Drill, Laser, Drill+Laser programs | Controller takes a reinforced tube, printed PCB, Integrated Circuit, Electrical Machine Block and Large Plate at 5 bar. Check the weakest component: at a 75% rating the basic danger threshold falls from 5 to 3.75 bar. Advanced tubes come later from laser processing of valves. The Drill uses a tungsten carbide insert. Laser Program is authored at 1.5 bar; Drill Program at 2.5 bar. The native Drill+Laser combination recipe remains. Platform and IO recipes remain native. | Exact Amadron recipe rows for the three programs are removed and mechanic/villager sales are filtered. This closes the source-level purchase bypass; recipe loading, complete program output acquisition, and requirements for Platform/IO remain open. |
| Sensors and logistics | Universal Sensor, Inventory Upgrade, Coordinate Tracker Upgrade | Pack replaces Universal Sensor with a seismometer, plastic, electrical instrumentation and pressure tube. Inventory Upgrade requires PCB, plastic, instrumentation and a wooden chest; Coordinate Tracker requires GPS tool, PCB, AE logic and redstone. | Sensor/upgrade outputs, alternate trades and all prerequisite roots remain unverified as a complete graph. |
| Drones and armor | Drone, Drone Interface, Armor Upgrade and upgrade family | Drone recipe is pressure-gated at 5 bar and requires PCB, plastic, PowerGrid motor and Create precision mechanism. Armor Upgrade is authored from plastic, PCB, integrated circuit and compressed-bronze gear. Script 82 filters the mechanic profession's direct base-Drone sale. | The exact mechanic trade bytecode includes a base Drone offer, now filtered. Specialized logistics/harvesting/collector/guard drones and the native Drone Interface/armor upgrade alternatives remain to be reconciled against their consumers; recipe loading and progression reachability remain open. |
| Advanced upgrades | Jet Boots III, Minigun, Entity Tracker, Charging, Magnet and Range upgrades | Jet Boots IV–V are quarantined. The pack replaces the listed upgrades with `pneumaticcraft:pressure_chamber` routes at 3.0–4.0 bar, retaining the named prior tier, material and control inputs in `81_pneumaticcraft_progression.js`. | Inputs and native alternate sources need complete route audit; no broad `advanced` status is inferred from air access. |
| Exceptional services | `pneumaticcraft:programmer`, `pneumaticcraft:programmable_controller`, `pneumaticcraft:amadron_tablet` | Programmer is authored from turbine rotor, PCB and instrumentation; Programmable Controller from remote, PCB, drone, advanced tube and AE logic; Amadron Tablet from plastic, GPS tool and air canister. Native programmed behavior and unrelated Amadron services are preserved. The known direct Amadron Tablet entry in mechanic-house loot is removed by script 82. | The direct Amadron Tablet and advanced-pressure-tube entries in the PneumaticCraft mechanic-house chest are removed by script 82; the latter protects laser assembly. The mechanic trades for PCB Blueprint and printed PCB are filtered; the Amadron blueprint costs pressure tubes. Other loot/trade channels and candidate application remain unverified. |

### Exact native acquisition evidence

The previously inspected PNCR 6.0.22 artifact contains static Amadron recipes for `assembly_program_drill`, `assembly_program_laser`, `assembly_program_drill_laser`, and `pcb_blueprint`. Script 82 removes the three program purchases and replaces the Blueprint price; other fluid/emerald Amadron services remain. The native Drill+Laser combination recipe remains. Laser Program and the first PCB Blueprint pressure recipe have no printed-PCB or instrumentation input. The native unassembled-PCB recipe requires the Laser Program, while native Assembly Laser requires a printed PCB; the pressure Blueprint recipe and mechanic-house loot filter preserve a possible first-board route without a recipe cycle.

Inspection of the pinned `VillagerTradesRegistration` bytecode found mechanic offers for PCB Blueprint, printed PCB, and the base Drone. Script 82 filters those outputs. The native base Drone route in script 81 is gated at 5 bar. A scan of all 155 PneumaticCraft loot tables found two direct progression bypasses in `pneumaticcraft:chests/mechanic_house.json`: `pneumaticcraft:amadron_tablet` (weight 2), and `pneumaticcraft:advanced_pressure_tube` (weight 4). The latter bypasses laser assembly; script 82 removes both exact outputs from that table. Other component loot is retained. A scan of every installed server JAR's loot tables found no other matching direct service or advancement acquisition. A direct recipe-output census across the same installed JAR set found no other-mod recipe creating a targeted PneumaticCraft capability/service item; the listed direct recipe outputs are in the pinned PneumaticCraft data and are either replaced by progression/81 or intentionally retained (native first-board and combined Drill+Laser paths). Compressed Creativity adds `data/compressedcreativity/loot_tables/blocks/bracketed_advanced_pressure_tube.json`, and PneumaticCraft has `data/pneumaticcraft/loot_tables/blocks/advanced_pressure_tube.json`; both are block-break recovery for already-placed advanced tubes, not a new origin for obtaining the first tube. These source changes are covered by the focused unit contract, but their KubeJS/MoreJS/LootJS registration has not been loaded in a candidate.

The pinned native Empty PCB pressure-chamber recipe does not consume the PCB Blueprint; that Blueprint crafts the native UV Light Box. Its authored recipe has no PCB or instrumentation input. Actual UV exposure producing the first printed PCB and complete acquisition reachability remain acceptance work.

### Source closure still required

This inventory is the source manifest required by TECH-03, but it does not close TECH-03 or TECH-07. Remaining source work is to reconcile cross-mod trader and world-generation acquisition sources, trace the complete prerequisite graph for native services and outputs, and close any bypasses of authored local-economy or meteor gates without removing required native behavior. The exact known Amadron program/blueprint and mechanic-house Tablet/advanced-tube bypasses are now covered in source; KubeJS registration and all remaining route closure still require evidence. The actual earliest route graph, thermal/pressure safety, UV first-board behavior and all item acquisition remain acceptance work; this phase has run unit tests only.
