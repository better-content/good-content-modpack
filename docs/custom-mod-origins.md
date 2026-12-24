# Custom mod origins

One row per repository in the [active source manifest](../gradle/active-custom-mods.json). This tracks where the **mod implementation** came from, not ownership of every asset, library or snippet. See the [license notice](../LICENSE-NOTICE.md) for separate obligations.

- **Original** is a working classification based on local project history and metadata. It includes our add-ons, mixins and splits from other Good Content projects. Commit IDs below are evidence in the named repository, not release pins.
- **Fork** means we maintain a modified upstream implementation. Record the upstream URL, exact base revision, license/notice location and reason for divergence. Update the base when incorporating upstream changes.
- **Review** means the available history starts with an import or checkpoint whose earlier origin needs confirmation. Do not assume original authorship.

Update this list alongside manifest additions, removals and replacements. Check the first implementation commit and notices, not just the repository name or remote. Third-party downloads stay in `mods/*.pw.toml` even if their publisher calls them forks.

## Display names

Use `Parent (fork): Subtitle` for forks and substantial source ports. Name all significant parent mods of an add-on, using recognizable abbreviations such as OC2R where helpful. Keep independent systems standalone: a library dependency, optional adapter or supported machine does not by itself make a mod a parent. Match GitHub names to the titles in [the repository map](good-content-repo-renames.csv); preserve local build paths, mod IDs and save identifiers.

## Forks

| Repository | Upstream and base | License and local changes |
|---|---|---|
| dynamic-item-load-management | [frank89722/Staaaaaaaaaaaack](https://github.com/frank89722/Staaaaaaaaaaaack/tree/04bf4f52185012f5d87e2b21d52953de6074499c) at `04bf4f52185012f5d87e2b21d52953de6074499c` | MIT; preserve `LICENSE` in source and JAR. [Fork](https://github.com/good-content-modpack/staaaaaaaaaaaack-fork-dynamic-item-load-management) removes spawn merging and gates consolidation and expiry on measured item load. Replaces upstream under the same ID and overflow tag; never install both. |
| better-midgard | [SbeevYT/Midgard-Forge-1.20.1](https://github.com/SbeevYT/Midgard-Forge-1.20.1/tree/c1971e6ebb3d8436d8e2b5195c96acf2744fd7e4) at `c1971e6ebb3d8436d8e2b5195c96acf2744fd7e4` | MIT; retain the fork's `LICENSE` and [pack notice](../datapacks/worldgen_compat_fixes/MIDGARD-LICENSE.txt). `0908011` integrates Dynamic Trees, native tree anatomy and climate placement. |
| better-nuclear-engineering | [NuclearCraft Neohaul](https://github.com/nathanrreed/Nuclearcraft-Neohaul/tree/a2b4bb75bd1ce0d5c60ad5a92508bc0d1e758009) at `a2b4bb75bd1ce0d5c60ad5a92508bc0d1e758009`; [Overhauled reference](https://github.com/tomdodd4598/NuclearCraft/tree/ef28c65e7e47f21ec9b23793f2ded639a54828ab) | `947edaa` adapts reactor and fuel logic to Create processing, Industrial Heat and shaft output. Retain MIT and multiblock notices in `META-INF/licenses`; review the upstream metadata discrepancy before redistribution. |

## Originals

| Repository | Local history evidence |
|---|---|
| better-abyssal-city | `df2eebe` isolated Better Content prototype and project README |
| better-abyssal-horror | `43b95d4` The Sleeper encounter, client presentation and fixtures |
| better-bee-swarms | `ca00dac` colony swarm extraction |
| first-person-particle-culling | Original client-side camera clearance and isolated Forge visual fixture |
| better-block-placement-preview | `7b8bddc` split from Better Content Fixes |
| better-bumblezone-crops | `b76fa27` cultivar origins |
| dynamic-trees-for-goety | `6533a3f` implements Goety growth transitions and Dynamic Trees species in `com.goodcontent.dtgoety` with native fixtures. |
| better-player-traces | Pack commit `96202f38` documents the split from bcfixes; pack `0ab20942` develops footprints and notes before the standalone source reconciliation (`ef04b93`, `6a86f40`). |
| better-spicy-farmers | `e71205c:IMPLEMENTATION.md` records the original pack implementation contract and module ownership; `bba88bc` documents the private checkpoint. |
| better-cave-encounters | `e516be2` underground encounter director |
| better-compat-fixes | `56dc4bd`, `9b6cee6` pack integration; bundled MixinSquared is a dependency |
| better-create-kinetic-loss | `4791fb7`, `4c9beba` test scaffolding and network bridge |
| better-create-train-fuel | `3c5b067` fuel scaling add-on |
| better-deaths-door | `83de519` cooperative revival |
| better-dimension-fonts | `62acdcc`, `0d25c73` platform implementation |
| better-discovery-guides | `f1d3ff2` split from Better Content Threads |
| better-drinking-water | `4cc9918` water-survival extraction |
| better-gameplay-notices | `acd4c17` shared notice service |
| better-hexerei-dynamic-trees | `0a76d24` private Hexerei integration add-on README and project metadata |
| better-industrial-heat | `184b820` HeatSync initial release and project metadata |
| better-journal-inventory | `0ddfb5d` journal and backpack integration |
| better-magic-chunk-anchors | `7d409b6` arcane anchors |
| better-malum-dynamic-trees | `768333d`, `80d92ae` Malum integration and fixtures |
| better-manufacturing | `cd3d5ed` manufacturing implementation |
| better-oc2r-create-controls | `4cd7c73`, `2476df9` local template history and OC2R Create Bridge identity |
| better-oc2r-wireless-messaging | `4604229` wireless messaging add-on |
| better-ore-geology | `d8001bf`, `8bec5f5` ore project and Create crushing integration |
| better-pillager-campaigns | `14bd069` pillager pressure controller |
| better-rail-beetle | `10c1bf6` Rail Scout implementation |
| better-regolith-farming | `88690be` split from Better Content Fixes |
| better-rehooked-grappling | `c943515` split from Better Content Fixes |
| better-rpg-progression | `c790ab3` RPG Stats implementation |
| better-runtime-diagnostics | `39047b7` server recipe graph exporter |
| better-seasonal-flora | `66882fe` seasonal habitats and harvesting |
| better-seasonal-trees | `d620ca1` experimental seasonal add-on README and implementation |
| better-spawns | `0d556f5`, `6fd0baf` kit equipment and class selection work |
| better-spirit-commerce | `7fc9e28` split from Better Content Economy |
| better-survival-hud | `a239d5d` dynamic-survival-hud extraction |
| better-survival-physiology | `4c349d0` systemic nutrition implementation |
| better-tinkers-loot-affixes | `065c3c1`, `cf7fc8c` extraction of TCon affixes |
| better-village-fortifications | `e76715d` initial VillageWalls project and README |
| better-weathering-offline-progress | `2f36f13` unloaded weathering sampler |
| better-wild-fruit-trees | `7c055f7` fruit tree landmark integration |
| better-wildfire | `8135637` wildfire replacement and visual harness |
| better-world-management | `f1cc107` Prestige world reset implementation |
| scalable-tnt | `4eae8a0` Scalable TNT source and Better Content author metadata |

## Review

| Repository | What to verify |
|---|---|
| better-craftable-bouquets | `7019d70` credits Gerald but imports a complete project with an example issue URL. `967c0ff:README.md` calls Procedural Bouquets pack-owned. No external parent identified; pre-import authorship still needs confirmation. |
