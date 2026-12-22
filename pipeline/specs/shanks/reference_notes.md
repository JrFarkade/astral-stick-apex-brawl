# Reference Notes — Red-Haired Shanks (`shanks`)

- **Provenance**: Owner-supplied reference image uploaded directly in session (`local review only`). No external game assets, reference pixels, music, or voice performances are imported into the runtime.
- **License status**: Guest identity (`rarity: "guest"`, `productionStatus: "prototype"`). Exclude from public distribution until cleared or replaced.
- **Verified roster check**: Existing roster has 12 fighters (`ignis`, `volt`, `titan`, `kage`, `kurogami`, `akagami`, `shirogami`, `kigami`, `midorigami`, `kuro_gale`, `luffy`, `zoro`). `akagami` is an original foundational fighter; `shanks` is a distinct ID.

## Color & Material Swatches (from supplied image)
- **Ink**: `#15121d`
- **Skin**: `#e8b388` (`#fff2d6` hit flash)
- **Hair**: `#b52126` base crimson-red, `#781118` maroon shadow, `#de3e3d` top sheen (center-parted layered medium-short locks)
- **Facial marks**: `#4d2f24` jaw/chin/upper-lip stubble; `#5a1d1f` three diagonal parallel scars over **LEFT eye** (never buried under hair)
- **High-collar cape**: `#0f101c` outer, `#1e2035` inner fold lining, `#2c304d` shoulder rim highlight; tall sharp flared upturned collar
- **Open white shirt**: `#f3eff0` cloth, `#c9bfc4` fold shadow, `#2e262e` small placket buttons, bare tanned chest (NO chest scar), **single** right rolled sleeve only
- **Waist sash**: `#a3242b` crimson cloth band
- **Cropped trousers**: `#967e81` mauve-taupe base, `#6b5659` fold shadow, `#d0c370` starburst flowers, `#556634` curving olive-green stems
- **Lower legs & sandals**: bare tanned calves/shins; `#3b2820` thick sole, `#52382c` double arching straps, `#b8a58e` sole studs
- **Saber & sheath**: `#1f4d48` dark teal wrapped grip, `#dfd595` pale brass/gold D-guard knuckle-bow & pommel, `#1f3358` navy-blue scabbard with `#e0d696` gold chape, `#dce8f5` steel blade

## Anatomical & Rig Constraints
1. **Left arm is permanently absent** from skeleton, sleeves, hands, guard shield pose, afterimages, previews, portrait, and cinematic.
2. **Right hand owns the single saber (`id: 0`)**; never render a duplicate blade.
3. **Waist scabbard stays anchored at the hip** when sheathed (idle, run, jump, fall, dash, charge, victory, KO) and remains visibly empty at the hip when drawn (`block`, `attack`, `special`, `ult`).
4. **Facing-left readability (Option A)**: Single sword arm stays readable on the lead plane; empty left shoulder stays draped flat under the cape; the three scars remain un-mirrored over his anatomical left eye in both facings.
5. **Cape clarity**: High-collar cape renders behind the torso and trails velocity/vertical drag via damped secondary motion without hiding the face, torso front, sword grip, or hitbox arc.

## Originality Decisions (for v2 Spec Gate)
1. Custom procedural one-armed `SaberRig` skeleton with damped cape lag and single persistent waist-to-hand saber draw state.
2. Clipped procedural floral-stem trouser texture and studded-sandal stickman adaptation.
3. Original synthesized Web Audio steel/pressure recipes and `Red Meridian` confirmed-hit cinematic choreography.
