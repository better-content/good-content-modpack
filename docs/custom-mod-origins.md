# Custom mod origins

One row per repository in the [active source manifest](../gradle/active-custom-mods.json). This tracks where the **mod implementation** came from, not ownership of every asset, library or snippet. See the [license notice](../LICENSE-NOTICE.md) for separate obligations.

- **Original** is a working classification based on local project history and metadata. It includes our add-ons, mixins and splits from other Good Content projects. Commit IDs below are evidence in the named repository, not release pins.
- **Fork** means we maintain a modified upstream implementation. Record the upstream URL, exact base revision, license/notice location and reason for divergence. Update the base when incorporating upstream changes.
- **Review** means the available history starts with an import or checkpoint whose earlier origin needs confirmation. Do not assume original authorship.

Update this list alongside manifest additions, removals and replacements. Check the first implementation commit and notices, not just the repository name or remote. Third-party downloads stay in `mods/*.pw.toml` even if their publisher calls them forks.

## Display names

Use `Parent (fork): Subtitle` for forks and substantial source ports. Name all significant parent mods of an add-on, using recognizable abbreviations such as OC2R where helpful. Keep independent systems standalone: a library dependency, optional adapter or supported machine does not by itself make a mod a parent. Match GitHub names to the titles in [the repository map](good-content-repo-renames.csv) and use the same slugs for active checkouts. The active manifest records runtime IDs separately, including upstream IDs retained by forks.

## Forks

| Repository | Upstream and base | License and local changes |
|---|---|---|
| staaaaaaaaaaaack-fork-dynamic-item-load-management | [frank89722/Staaaaaaaaaaaack](https://github.com/frank89722/Staaaaaaaaaaaack/tree/04bf4f52185012f5d87e2b21d52953de6074499c) at `04bf4f52185012f5d87e2b21d52953de6074499c` | MIT; preserve `LICENSE` in source and JAR. [Fork](https://github.com/good-content-modpack/staaaaaaaaaaaack-fork-dynamic-item-load-management) removes spawn merging and gates consolidation and expiry on measured item load. Replaces upstream under the same ID and overflow tag; never install both. |
| midgard-fork-overworld-biomes | [SbeevYT/Midgard-Forge-1.20.1](https://github.com/SbeevYT/Midgard-Forge-1.20.1/tree/c1971e6ebb3d8436d8e2b5195c96acf2744fd7e4) at `c1971e6ebb3d8436d8e2b5195c96acf2744fd7e4` | MIT; retain the fork's `LICENSE` and [pack notice](../datapacks/worldgen_compat_fixes/MIDGARD-LICENSE.txt). `0908011` integrates Dynamic Trees, native tree anatomy and climate placement. |
| nuclearcraft-neohaul-fork-create-fission-reactors-and-turbines | [NuclearCraft Neohaul](https://github.com/nathanrreed/Nuclearcraft-Neohaul/tree/a2b4bb75bd1ce0d5c60ad5a92508bc0d1e758009) at `a2b4bb75bd1ce0d5c60ad5a92508bc0d1e758009`; [Overhauled reference](https://github.com/tomdodd4598/NuclearCraft/tree/ef28c65e7e47f21ec9b23793f2ded639a54828ab) | `947edaa` adapts reactor and fuel logic to Create processing, Industrial Heat and shaft output. Retain MIT and multiblock notices in `META-INF/licenses`; review the upstream metadata discrepancy before redistribution. |

## Originals

| Repository | Local history evidence |
|---|---|
| underwater-city-dimension | `df2eebe` isolated Better Content prototype and project README |
| the-deep-void-the-sleeper | `43b95d4` The Sleeper encounter, client presentation and fixtures |
| complicated-bees-visible-foraging | `ca00dac` colony swarm extraction |
| first-person-particle-culling | Original client-side camera clearance and isolated Forge visual fixture |
| rotavision-realistic-block-physics-and-realistic-physics-block-support-preview | `7b8bddc` split from Better Content Fixes |
| the-bumblezone-seed-nurseries | `b76fa27` cultivar origins |
| dynamic-trees-for-goety | `6533a3f` implements Goety growth transitions and Dynamic Trees species in `com.goodcontent.dtgoety` with native fixtures. |
| player-footprints-and-death-echoes | Pack commit `96202f38` documents the split from bcfixes; pack `0ab20942` develops footprints and notes before the standalone source reconciliation (`ef04b93`, `6a86f40`). |
| farmers-delight-and-dynamic-trees-spices-sauces-and-seasoning | `e71205c:IMPLEMENTATION.md` records the original pack implementation contract and module ownership; `bba88bc` documents the private checkpoint. |
| depth-scaled-cave-encounters | `e516be2` underground encounter director |
| cross-mod-fixes-and-tweaks | `56dc4bd`, `9b6cee6` pack integration; bundled MixinSquared is a dependency |
| create-transmission-losses | `4791fb7`, `4c9beba` test scaffolding and network bridge |
| create-speed-based-train-fuel-use | `3c5b067` fuel scaling add-on |
| deaths-door-injuries-and-treatment | `83de519` cooperative revival |
| timed-dimensional-expeditions | `62acdcc`, `0d25c73` platform implementation |
| threads-discovery-cards-and-lessons | `f1d3ff2` split from Better Content Threads |
| thirst-was-taken-water-collection-and-purification | `4cc9918` water-survival extraction |
| hud-notification-library | `acd4c17` shared notice service |
| dynamic-trees-for-hexerei | `0a76d24` private Hexerei integration add-on README and project metadata |
| create-heat-pipes-and-coolant-loops | `184b820` HeatSync initial release and project metadata |
| inventory-and-status-journal | `0ddfb5d` journal and backpack integration |
| powered-chunk-loaders | `7d409b6` arcane anchors |
| dynamic-trees-for-malum | `768333d`, `80d92ae` Malum integration and fixtures |
| tinkers-construct-and-create-machine-parts-and-performance | `cd3d5ed` manufacturing implementation |
| oc2r-create-machine-controls | `4cd7c73`, `2476df9` local template history and OC2R Create Bridge identity |
| oc2r-wireless-cards-and-relays | `4604229` wireless messaging add-on |
| ore-deposits-and-surface-samples | `d8001bf`, `8bec5f5` ore project and Create crushing integration |
| pillager-scouts-and-hunting-parties | `14bd069` pillager pressure controller |
| rail-beetle-automatic-track-layer | `10c1bf6` Rail Scout implementation |
| unearthed-tillable-regolith | `88690be` split from Better Content Fixes |
| rehooked-starter-hooks-and-mob-grappling | `c943515` split from Better Content Fixes |
| per-life-rpg-stats | `c790ab3` RPG Stats implementation |
| recipe-exports-and-server-tick-monitor | `39047b7` server recipe graph exporter |
| serene-seasons-blooms-and-cut-flowers | `66882fe` seasonal habitats and harvesting |
| dynamic-trees-and-serene-seasons-seasonal-foliage | `d620ca1` experimental seasonal add-on README and implementation |
| scout-your-spawn | `0d556f5`, `6fd0baf` kit equipment and class selection work |
| malum-spirit-shard-trading | `7fc9e28` split from Better Content Economy |
| auto-fading-survival-hud | `a239d5d` dynamic-survival-hud extraction |
| diet-nutrition-and-metabolism | `4c349d0` systemic nutrition implementation |
| tinkers-construct-part-affixes-and-reforging | `065c3c1`, `cf7fc8c` extraction of TCon affixes |
| village-walls-and-gates | `e76715d` initial VillageWalls project and README |
| immersive-weathering-chunk-catch-up | `2f36f13` unloaded weathering sampler |
| dynamic-trees-and-fruits-delight-wild-fruit-trees-and-berry-bushes | `7c055f7` fruit tree landmark integration |
| smoldering-and-charred-blocks | `8135637` wildfire replacement and visual harness |
| lineage-world-succession-and-inheritance | `f1cc107` Prestige world reset implementation |
| low-and-high-yield-tnt | `4eae8a0` Scalable TNT source and Better Content author metadata |

## Review

| Repository | What to verify |
|---|---|
| bouquet-designer | `7019d70` credits Gerald but imports a complete project with an example issue URL. `967c0ff:README.md` calls Procedural Bouquets pack-owned. No external parent identified; pre-import authorship still needs confirmation. |
