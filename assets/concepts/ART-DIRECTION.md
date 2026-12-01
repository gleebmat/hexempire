# Hexdomino art direction — review set

The reference is the existing D. Baumgart castle: painted medieval masonry, terracotta roofs, natural materials, soft daylight, and readable silhouettes. The interface uses the same blue-green stone, aged brass, cream text, spacing, and buttons across bot setup, room setup, lobby, quests, and shop.

## Review sheets

- `terrain-collection-v1.png`: 24 proposed designs, arranged by resource and rarity. This is an **art-direction sheet for review**, not a production sprite atlas installed in the playable board. Individual assets still need consistent hex geometry and production extraction before replacing terrain.
- `resource-icons-v1.png`: six painted icons on transparent cells: wood, wheat, fish, iron ore, gold ore, and trophy. The same atlas is installed as `../icons/painted-resources-v1.png` and used by the game through SVG references.
- `terrain-collection-v2.png`: a smoother edit of the first sheet, preserving all 24 concepts, resource meanings, grid positions and rarity labels. Softer shading and simpler detail move it closer to the original strategy-game terrain. This was the second review proposal; it is not installed as playable terrain.

Both images were created with the built-in image-generation tool using the supplied castle as a style reference. The prompts are recorded in `PROMPTS.md`. No paid third-party artwork was purchased or included.

## Playable catalog corrections

Ownership IDs, prices and equipped selections are preserved. Sorting is by terrain, then Usual → Unusual → Rare → Epic. Wheat variants now retain farmland; iron variants retain rock/ore; gold variants use a mine. Fire/lava and generic grass are no longer presented as premium iron or wheat. The highest-tier kingdom uses a harbour design rather than an unrelated mine.

Some current variants are material/color treatments of the existing artwork. The review sheet proposes more substantial architectural and landscape alternatives for a future asset pass; it is not presented as 24 already-installed unique sprites.

The Medieval interface experiment uses warm parchment, oak, brass and crimson with heraldic symbols. Classic retains the earlier blue-green presentation. The painted resource icon atlas and current playable terrain are shared between the two styles. The larger illustrated Quests map is installed at `assets/ui/quest-map.png`.

## Playable biome sets

The five production sets are installed under [biomes](../biomes). Each set has forty designs across five rarity levels. Fields and workshops have distinct terrain, all five resources have their own material identity, and complete castle sprites share the same ground anchor. [Art book](../../tile-gallery.html) · [Generation prompts](BIOME-PROMPTS.md).
