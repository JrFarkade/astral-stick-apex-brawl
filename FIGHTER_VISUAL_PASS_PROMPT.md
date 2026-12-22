# Astral Stick: Apex Brawl | Visual fidelity pass for ten existing fighters

You are the implementation agent in the existing `apex-stick-arena/` project. Implement and visually review a focused art and animation pass. Keep every existing fighter, ID, save key, arena, mode, input, attack, evolution and combat rule. The owner considers Luffy, Zoro and Red-Haired Shanks the visual standard. Keep their appearance and behavior intact. Finish each fighter in the real game before moving on. Deliver implementation, comparison images and an honest review record.

**The acceptance question** — Hide the label, disable decorative effects for a diagnostic capture and look at the fighter at normal play size. Can someone identify the depicted outfit and character by face, silhouette, posture and equipment? Now restore effects and animate. Can they still follow the hands, weapon, attack direction and form? Require both. A roster count or passing test establishes neither.

## Match sources before drawing

Inspect the twelve supplied images at full size. The key below is the first eight characters after `codex-clipboard-` in the latest JPG filenames. Match by visual evidence even if files have been renamed. The image governs visible details. Use the written brief for mechanics, names, off-image details explicitly supplied, and the palette of the monochrome drawing. Record conflicts in the review notes. Leave unsupported ornamentation out. If a source is unavailable, use the matching earlier upload when verified visually, or mark that comparison pending.

|Image key|Existing ID|How to recognize this particular reference|
|---|---|---|
|3c1a12cc|law|White spotted cap, outstretched lettered fingers, diagonal cross-patterned scabbard|
|b69438b1|crocodile|Orange backdrop, low-angle foreshortened gold hook and ringed hand|
|d84f9ddf|doffy|Open pink feather mantle, raised index finger and striped cropped trousers|
|a70053eb|ace|Hand on orange hat, black shorts and blue thigh pouch|
|67cddf19|blackbeard|Gold mantle, three-skull hat, pale sphere and black vapour|
|90894403|garp|White suit, blue shirt, lime tie and an empty-sleeved coat|
|24e41d59|kaido · human|Bare chest, asymmetrical red scales, ivory horns, no visible club in this pose|
|63c76f30|kaido · hybrid|Standing biped with scaled legs, claws, tufted tail and spiked club|
|6324f491|kaido · full dragon|Coiled blue body, antlers, long black whiskers and tan belly|
|7038b0cf|bigmom|Laughing face, plumed pink bicorne and bell-shaped dotted dress|
|b09e1da1|mihawk|Feathered black hat and tip-down black great sword with a jeweled cross guard|
|8a7fce54|rocks|Monochrome low-angle drawing, lifted chin and hand, shaggy cape and saber|

Use original procedural vector art, joints and animation curves. Never access the reference XAPK or the Analysis directory. Keep source images and comparison material out of runtime, commits and distribution. No screenshot sprites, traced game assets, imported anime frames or replacement portrait-only art. Keep guest builds for local review pending rights clearance.

## First inspect the actual build

1. Read `../AGENTS.md`, the project status, roadmap, changelog, character pipeline and schema. Record Git status, including untracked work. Preserve unrelated local edits. The inspected build has 30 fighters. Resolve the roster at runtime and compare IDs before and after.
2. Study Luffy’s shared `hatHead` paths, selection salute, torso-local costume and hand poses in `src/rigs.js`. Study Zoro’s pose snapshots, occupied sockets, transfer and interrupted return in `src/sword-rig.js`. Study Shanks’s `headLayers`, expression, cape, trouser motifs, right-hand saber and deliberate absence of a left arm in `src/saber-rig.js`. Compare their reference-to-stick simplification, line hierarchy, joints, facial contrast and posing. Borrow techniques only.
3. Open each target’s `pipeline/specs/<id>/character.spec.json`, its generated `src/characters/<id>.js`, and its actual drawing and pose handlers. Follow registration, stage resolution and move IDs. Law uses `spatial_surgeon` in `src/law-rig.js`. Nine use `pirate_profile` in `src/pirate-rig.js`. Today those nine share a jaw, eyes, limb strokes, cape contours and much of their stance. The SVG portrait omits several canvas-only features. Changing only profile colors or spec proportions will leave those defects.
4. Trace roster cards through `src/ui.js` → `src/parts.js` → `FighterRigs.portrait`. Trace the two 220 × 220 previews through `Renderer.drawPreview`, then `getPose`, `drawFighter`, the rig dispatcher, HUD portraits, `studio.html`, field doubles, afterimages and `src/techniques.js` cinematics. Inspect `src/spatial-field.js`, projectile drawing and the engine’s move timings before attaching effects. Preserve the registration order in both HTML entry points. If adding a visual rig key, preserve strike sampling, pose, drawing, portrait and advance routing. Prefer keeping existing keys.
5. Capture each baseline before editing. The supplied local sheet `reference-review/expansion2-selection-baseline.png` is a comparison aid assembled from the actual preview canvas and roster SVGs. Recreate it if absent. In Training the picker alternates P1 and P2. Select the intended slot explicitly and verify the ID actually **rendered** in that canvas after an animation tick. Waiting for the card click alone can capture the previous fighter. Also capture the untouched selection UI and a real match.

## Rendering contract

- Build a shared set of small drawing primitives and per-fighter geometry, layers, socket offsets, expressions and pose curves. Resolve once per ID and form. Reuse the same head and upper-costume shapes for SVG and Canvas, with a portrait-specific crop and detail reduction. Pass stage through the dispatcher where the current adapters discard it. Frame wide headwear, horns, feathers and companions with padding. Keep apparent body-size differences on a common floor. Fix framing in the preview camera, never by shrinking combat reach or cropping weapons.
- Retain articulated stick limbs, crisp dark edges, expressive compact faces, shaped hands and feet, and clear gaps between limbs and costume. Design first for silhouette, then large color blocks, then markings. Use distinct material highlights for metal, fur, cloth and skin. Sample midtones from the supplied images, excluding background, highlights and energy. Record chosen swatches. Preserve signature negative space even when tiny lettering or filigree must simplify.
- Use feet-local pose coordinates. Build the torso frame from hips to shoulders, the head frame from head and neck, and sleeve/trouser frames from segment endpoints. Clip patterns to garment geometry so they bend with joints. Draw back hair, mantle, far limbs, torso, near limbs, foreground accessories and effects in deliberate depth order. Move loose parts with bounded velocity lag and settle them on landing. Keep the pose snapshot sufficient to reproduce frozen echoes.
- Store anatomical left and right once. Mirror the fighter once in the renderer. Change depth order for the camera without exchanging anatomy. Keep readable lettering in its own local orientation. Maintain one instance per weapon, with explicit carry, grip, transfer, recovery and interrupted states. Pin the handle to the grip, place fingers over it, and derive blade, trail and tip from that same transform. Use a secondary hand constraint for braced weapons. No normal hand under a replacement, no ghost limb from an empty sleeve, no detached accessories.
- Use existing startup, active, impact, hitstop and recovery markers. Align the pose to real contact, including misses, blocks and interruptions. Treat all move names below as **visual cues**. Resolve them against the current slots even where labels differ. Keep damage, geometry, cooldowns, energy, invulnerability, AI, simulation clocks, input bindings, stage thresholds, sounds and ability logic unchanged. If an expected mechanic is absent, record that gap and illustrate only supported events. Never introduce a grab, projectile, heal, damaging clone or extra hit as part of an art change.

## Fighter briefs and individual acceptance checks

### 1. Trafalgar D. Water Law · `law`

**Baseline.** The spotted cap and narrow face work as starting cues. The bare diagonal blade, small cross on the chest, dark sleeve crossing the torso and sparse geometric cap spots lose the reference’s strongest graphic features.

**Build.** Tall and lean with a narrow waist, long legs, relaxed shoulders and a slightly lowered chin. Give him a long angular face, heavy-lidded pale eyes with dark lower shadows, small frown, short pointed black goatee, black temple tufts and paired gold earrings. Use a bulbous soft white crown with irregular gray-brown spots grouped above a thick, scalloped fleece brim. Keep an unspotted light rim separating the hat from the brows.

Open the black hooded coat enough to expose the symmetrical black curling chest tattoo, central round grinning Heart Pirates emblem and crossing lower strokes. Add a pale gray hood interior, fine yellow front edging, a denim-blue waistband, fly, seams and irregular dark spots on the blue trousers. Pose a foreshortened open hand with separated fingers and readable DEATH lettering where resolution permits. The source ends at the thighs. Retain existing unobtrusive footwear and flag it as unverified.

**Equipment and motion.** Carry Kikoku diagonally across the shoulder with its pale lavender crisscross wrap, gold cap, fluffy pale guard, red throat and long black sheath with repeating white crosses. Keep the high hilt clear of the fur hat. The image shows the sheathed weapon, so retain the existing exposed blade finish where unsupported. Draw into a narrow cyan Injection Shot thrust, use the open hand for ROOM: Shambles, a compact green electrical edge for Gamma Knife, and a visible K-ROOM sleeve around the lengthening blade for Puncture Wille. Keep hilt and guard rigid while extending the blade.

- [ ] Recognizable from cap, deep-set eyes, chest symbol and cross sheath. Shoulder carry, draw, grip and return survive turns and interruption. Finger letters face correctly.

### 2. Sir Crocodile · `crocodile`

**Baseline.** Orange legs, a green-edged fan behind the back and a thin gold curl obscure the outfit. In the inspected draw order, extra collar, scar and cigar paths execute after the head transform is restored. Small shapes appear near the feet. Fix their parent transforms first.

**Build.** Tall, upright, confident, strong through the shoulders with chin raised. Long rectangular face, deep under-eye shadows, narrow disdainful eyes, clenched teeth and glossy black hair swept behind the ears with a few loose front strands. Run the fine horizontal scar across both cheeks and the bridge of the nose with short stitch ticks. Add the small gold earring. Anchor a thick brown banded cigar to the corner of his mouth, distinct from the scar.

Layer an oversized black coat and broad shaggy ivory/gray fur collar over pale folded sleeves, saturated orange waistcoat with black windowpane checks and peaked lapels, and a bright green pleated cravat. Use black trousers from the brief. The crop does not establish shoes. Preserve understated existing footwear. Put green stones in gold settings on the extended **right** fingers.

**Equipment and motion.** Replace the **left** wrist end with a wide polished gold cylinder, nested raised bands, dark reflection stripes, a bright highlight and a deep tapering return hook with open space inside the curve. Preserve a pale sleeve to the socket. The hook is exaggerated by perspective in the reference. Show its full arc in idle and lead hook strikes with that wrist. Use low sand cuts for Desert Spada, circling dust for Sables, a ground-reaching hand for Ground Secco and converging blades for Desert La Spada. If evasion is active, scatter and reassemble the silhouette within its existing window.

- [ ] Exactly one right hand and one left hook in both facings. Cigar stays at lips, collar stays on shoulders, no fragments at the feet.

### 3. Donquixote Doflamingo · `doffy`

**Baseline.** A few uniformly stacked pink fins sit on one side of a rigid torso. The glasses help but the coat, trouser pattern, fingers, footwear and loose stance are missing from the read.

**Build.** Tall, long-legged, slim through hips and waist, knees bent apart, shoulders pitched forward. Give the angular tanned face a high widow’s peak, short pale-blond uneven spikes, furrowed brow, small gold hoops, a broad toothy grin and sharp upswept crimson lenses in a thin white frame. Keep the eyes behind the glasses. Wear an open off-white shirt with wide collar, dark stud buttons and turned cuffs over a bare chest. Add the segmented orange belt with turquoise X lacing and central tie. Wrap pale pink wavy stripes around cropped magenta trousers, leave ankles bare and draw narrow dark pointed shoes.

**Equipment and motion.** The enormous pale-pink feather mantle spreads wider than the raised arm and drapes below the knees. Build a dark rose interior, irregular overlapping scalloped masses and individually tapered outer feathers. Stagger the shoulder ridge, side fans and long lower tips with different lag on takeoff, dash and landing. Keep the face and finger silhouette in front. Pose one hand near a pocket and the other with index extended, remaining fingers crooked. Five Color Strings needs five distinguishable fingertip paths. Overheat uses a taut whip. Render Black Knight with the same silhouette and broken thread contours, visibly separate from the owner. Raise fingers for Birdcage and follow its actual boundary.

- [ ] Mantle reads from both sides even in silhouette. Red lenses, white shirt, striped crops, finger gesture and clone remain individually readable.

### 4. Portgas D. Ace · `ace`

**Baseline.** The small black hat and two yellow rings misidentify him immediately. The dark full-length legs, blank torso and tiny necklace hide his costume.

**Build.** Athletic, lean and springy, lighter than Garp. Tousled black locks frame the ears and jaw. Add freckles across both cheeks, narrow friendly eyes and an asymmetric grin. Make the orange cowboy crown pinched with a broad swept-up brim and darker underside. Run dark red beads around it, set two clearly separate blue, pale-rimmed face badges with opposing expressions above the brim, and hang fine cords beside the face. A brief hat-tip can use the existing selection salute.

Separate the large red neck beads from the hat band. Hang the white skull medallion on a second cord with a red tassel. Keep the upper torso bare, the upper-arm band visible and the requested ASCE mark with crossed S on the upper arm when legible. The tattoo is brief-specified and indistinct in this pose. Use cuffed black knee shorts, bare shins, orange belt with square inset studs and low slung strap, blue left-thigh strap with buckle and pouch, green side sheath with visible brown grip and heavy black boots with folded shafts, rounded toes and gray tread. **Conflict** — the visible belt plate is an angled silver rectangle with red insets. The round item is the chest medallion. Follow the image over the round-buckle wording.

**Motion.** Briefly ignite the striking fist. Distinguish Higan’s pointing fingers, Hiken’s knuckles and fire column, Shinka: Shiranui’s two spear silhouettes and Dai Enkai: Entei’s raised arm under a growing sun. Keep hat badges visible during buildup. The spears are visual guides to the existing attack. Flag any projectile-count discrepancy without changing damage or count.

- [ ] Orange brim, two expressions, red necklace, shorts, pouch and boots read at idle. Hat and necklace follow different anchors through kicks, recoil and KO.

### 5. Marshall D. Teach · `blackbeard`

**Baseline.** The plain black brim, tiny thin beard, narrow upright waist and dark outlined fins make Teach look like another slim swordsman.

**Build.** Low, wide stance with bent knees, large rounded exposed abdomen, heavy forearms and a relatively small head under an enormous black upturned hat. Show three white skulls and crossing bones across the crown, patterned band, red and pale feathers with blue/turquoise accents at the side, gold hoops, curved nose, fierce eyes and a wide uneven, gapped grin. Give the black beard a broad chin mass splitting into three long pointed bundles with gold ties, the middle hanging lowest. Animate their tips independently of the chest.

Stack an expansive ochre-gold fur cape with bright scalloped rim behind a long open black coat. Add high crimson facings, purple inner piping, rows of gold tabs, dark cuffs with red fasteners and pale ruffles. Frame the open belly with the visible waist pistols, broad brown belt and large rounded rectangular gold buckle. Add loose deep navy trousers with muted blue floral motifs, pleated pale hems, striped lower legs and black shoes with gold buckles. Show rings on spread fingers. Keep the waist hardware holstered.

**Motion.** His anatomical right hand carries a pale translucent quake sphere in the image. Black smoke curls from the left. Kurozu and Black Hole draw dark trails inward. Quake Smash sends white pressure cracks outward. Stage the two halves of Abyssal Cataclysm sequentially with both hand origins legible.

- [ ] Readable triple-skull hat, separated beard ends, broad belly, golden mantle and pistols. Darkness and quake remain distinguishable without relying on color alone.

### 6. Monkey D. Garp · `garp`

**Baseline.** The blue center panel, lime line and small gold bars suggest the palette. The shared narrow torso, skin-colored forearms, outlined smile and short flat cape miss the mass and tailoring.

**Build.** Square stance, exceptionally broad upper back and fists, thick neck, taper to narrower straight legs. Give him cropped gray-white spikes, square jaw, white sideburns, moustache and beard surrounding a huge clenched white grin. Show creased brow, cheek lines, dark eyebrows and narrowed laughing eyes. Keep small facial lines subordinate to the grin. Avoid adding a precise unseen scar pattern.

Draw a cobalt shirt and light yellow-green tie inside overlapping white lapels, crossed double-breasted closure, two columns of buttons and squared jacket hem. Fit pale gray-white sleeves to both forearms, with blue cuffs, bare fists, matching pressed trousers and low white shoes with toe and lace lines. A separate long white Marine coat hangs from the shoulders with raised collar, gold-fringed epaulettes on darker red boards, gold buttons, dark slate lining and red bands on the visible empty sleeve. Let the coat flare independently, with no additional hands.

**Motion.** Lead boxing combinations from the shoulder. Show fist hardening for Fist of Love, reaching fingers and a downward follow-through on Blue Hole’s actual contact, a loaded downward Galaxy Divide and an overhead leap into the Galaxy Impact pressure dome. Reserve red-black accents for force and Haki. No elemental weapon or magical ball.

- [ ] Jacket and outer coat remain separate in guard, reach and landing. Both working fists and the broad grinning jaw stay clear.

### 7. Kaido · `kaido` · three distinct references

**Baseline.** The preview cuts off dark horn tips. His face, torso and short baton have little of the reference’s mass. The upgraded rig adds small head fins and a tail stroke. The cinematic uses a few broad curves and a simple head. Rebuild these visual layers around the existing stage and shot timeline.

**Stage mapping.** Preserve all numeric stages and mechanics. Use human at Base, hybrid at Awakened and an enhanced hybrid at Apex as directed. The present spec calls stage 2 “Dragon Form”. Flag that UI mismatch in the handoff, keep the saved stage and current labels stable, and use full dragon for the existing Flaming Drum Dragon shot. Apex is a game-specific treatment. No fourth playable form.

**Human · 24e41d59.** The broadest muscular frame, with thick arms, hunched trapezius, wide bare chest, compact waist and low center of gravity. Frame a small stern, lined face with long, wildly curling black hair, pointed beard and two narrow moustache streamers reaching toward the belt. The two enormous ivory horns arc outward from the sides of the head and curve up to tapered darker tips. Preserve open air between horns and hair. Place a crossing reddish scar on his anatomical right lower chest and abdomen. On his left chest, shoulder and arm, wrap red scales edged in orange, with a pale skull near the elbow. Draw black wristbands with gold spikes, dark violet shaggy mantle down toward the ankles, thick pale twisted rope over a purple sash, red pleated panel, paired white zigzag strips, drooping gold chains, loose charcoal trousers and slim black footwear. Show heavy bare fists. The human image is unarmed. For the required club, follow the hybrid reference and document the carry pose as an adaptation.

**Hybrid · 63c76f30.** Retain the broad horn sweep, add the tall central horns and smaller upper prongs visible here, elongated blue face, brown-black flowing mane, beard and whiskers. Overlay overlapping pale blue scales with slate-blue edges from chest to shoulders, arms and shins. Leave the tan central chest, crossing scar, rope, chains and sash visible. Use a deeper multitone purple mantle, dark cropped trousers, larger clawed hands and blue feet with long black talons. Attach a thick tail at the pelvis, blue scaled upper ridge and segmented tan underside, curling behind the legs to a dark tuft. Use a short articulated chain with gradual taper and delayed follow-through. Apex can intensify the existing highlights and motion without inventing new anatomy.

**Weapon and dragon · 6324f491.** Hassaikai is a heavy dark club with a long grip, enlarged striking end and spaced projecting spikes around the head. In the hybrid image the right hand carries it angled downward away from the body. Give Thunder Bagua and Ragnarok visible wind-up, grip-led arcs and a weighty stop. Boro Breath begins at the mouth socket. Use a brief visual connection to the existing projectile origin if needed, preserving collision.

For Flaming Drum Dragon replace the humanoid silhouette during the shot. Animate a continuous tapering spine with multiple depth-sorted coils, blue/turquoise overlapping scale rows, ribbed cream-tan belly, black flame-like dorsal mane, tall branching gold antlers and lateral curved horns. Build an angular blue snout, yellow eyes, open fanged jaw, pink mouth, paired very long black whiskers, purple shoulder tufts, cuffed clawed forelimbs, belly scar, asymmetric red scale/skull marking and orange flame ribbons. Carry motion from head through the coils. Keep the face and attack direction clear during compression, surge and return. Hide the biped and club only for the creature interval and restore the correct form on exit or interruption.

- [ ] Capture human, hybrid, enhanced hybrid, full dragon and return. Both horn tips fit. Feet, tail and club remain connected. No human legs inside the dragon or leftover creature after the shot.

### 8. Charlotte Linlin · `bigmom`

**Baseline.** A small generic jaw and plain pink cap sit over a narrow tube and short dotted skirt. Two rear icons bunch behind the elbow. The proportions, hair, expression and hat-to-sword continuity need separate work.

**Build.** Give her the widest rounded silhouette, broad lifted arms, large hands with gold rings and painted nails, short visible lower legs and tiny dark-rose heeled shoes. Build a wide face with a pronounced curved nose, arched brows, dark lashes, red lips, open laughing mouth, strong teeth and visible tongue. Layer voluminous pink waves out past both shoulders with pale highlights and deeper rose undersides. Keep the light gray-white cape behind the dress. The light-pink dress flows continuously over a round body into a wide floor-length skirt. Use scalloped gold neckline trim, small dark-pink circles across the bodice, a quieter middle and much larger circles around the lower hem with a pale scalloped underskirt. Keep heel contact visible in motion.

**Homies.** Napoleon is a wide rose bicorne with a deep gold border, blue patterned band, white horned skull face, crossed sword details, pale blue curled ornament and a large pale cloud-like plume. Transfer one Napoleon from head to grip and back on supported sword poses. Keep hair underneath and avoid a second hat. Prometheus needs an expressive sun face, layered orange tongues and yellow core. Give Zeus a buoyant lobed cloud silhouette that darkens before lightning. Hera replaces Zeus later, with a separate silhouette and expression. The still establishes the hat and plume. Detached companions and sword form are brief-driven and their exact designs need review. Give each a separate orbit, gaze, anticipation and return, with separation from hair, hands and HUD. Keep the wearer’s plume distinct from the cloud.

**Motion.** Prometheus grows and leads Heavenly Feuer. The active cloud charges Tenman Daijizai Tenjin. Show Napoleon’s sword arc for Ikoku Sovereignty. Bring the sun and one cloud to the weapon for Maser Cannon. Visualize existing soul enhancement only. Do not add healing, invulnerability, independent damage or a new resource system.

- [ ] Full rounded dress and laugh identify her without effects. Exactly one active cloud, one sun and one Napoleon. Record the handoff, combined pose and interrupted return.

### 9. Dracule Mihawk · `mihawk`

**Baseline.** The feather merges into a dark block. The costume is reduced to lavender legs and a cross. The shared thin sword has a short guard and reads like Rocks’s blade.

**Build.** Tall, lean, upright and almost motionless at rest. Long angled face, pointed brows, narrow golden hawk eyes with dark pupils, clean upward-curled moustache and sharp black chin beard. Use a creased black crown, very wide upswept brim with wine underside and a high white feather cascading down one side. Keep the feather on the same anatomical side when turning. Frame the face with a tall, flared burgundy patterned collar. Open the black calf-length split coat to show the bare chest, fine chain and separate gold cross pendant. Show wine lining, red sleeves with darker scrolling floral shapes, bare hands, dark belt, pale lavender trousers gathered into tall black boots with paired brass-buckled bands.

**Yoru.** Use a physical, nearly body-height sword, broad long black single edge with a sweeping tapered point, deep teal diagonal facets and a fine bright edge. Build a wide gold crossbar with curling ends, long gold central spine, blue and green jewels, pale tightly wrapped grip and rounded blue pommel. Keep the monumental guard distinct from the necklace. Reproduce the calm tip-down reference pose with the hand above the guard on the image-right side, then rotate through controlled cuts. The supplied standing pose appears left-gripped while the current code draws on the right. Treat pose handedness as a documented visual decision, avoiding any automatic hand swap on facing changes.

**Motion.** Distinguish the narrow Hawk’s Edge, broad Black Blade Crescent, sustained Horizon Severance and single decisive World’s Strongest Slash through arc, timing and follow-through. Keep the black steel visible inside green-white effects. Use the existing game labels, with no invented fruit or canonical transformation.

- [ ] White plume, gold eyes, separate crosses and full black blade read at selection size. Yoru and Eclipse are distinguishable in silhouette.

### 10. Rocks D. Xebec · `rocks`

**Baseline.** A solid blue zigzag cap, slim dark torso, short fin-like cape and shared sword remove the drawing’s defining silhouette. Its upward roar should be visible even without effects.

**Build.** Use the monochrome image for shape. Keep a broad bare muscular torso, narrow belted waist, long fitted legs and a proud backward lean. Sweep jagged hair back in separated windswept clumps. Raise the chin, open the jaw in a roar, show teeth, dark stubble, pointed chin beard and gold earrings. Use the owner-specified blue-and-white hair and purple lightning mark by the anatomical left eye. The drawing cannot confirm colors or the full frontal marking. Record that distinction. Keep the free hand high with open, crooked fingers and the weapon arm low for a character pose.

Build an enormous black shaggy feather cape over both shoulders, bulging around the arms and reaching the calves. Layer broad dark masses with broken outer tufts. Preserve the exposed chest, red wrist cuffs, red fur-trimmed waist section, overlapping studded belts, offset buckles, right-side gold chain, fitted black trousers with long vertical reflected highlights and tall black boots with shaggy cuffs. Treat ink highlights as lighting. Avoid adding decorative stripes or scars from hatching.

**Eclipse.** Use the wrapped grip, rounded pommel and deeply curved knuckle guard visible in the image. Carry it low in his right hand. The pale elongated section does not establish the entire unsheathed edge or color. Use the brief’s substantial single-edged saber silhouette and flag any extrapolated blade finish. Lead with aggressive shoulder rotation, a forward step and heavy recovery. Eclipse Breaker drives forward, Sovereign’s Wrath expands from the body, God Valley Rupture travels along the swing and Demonic Eclipse spreads the coat into wing-like masses. For the game-specific Demon Rocks treatment enlarge the silhouette, show bright eyes, restrained fangs and black-red pressure. No horns, immortality or claims that the gameplay labels are canon.

- [ ] Swept two-tone hair, raised hand, bare torso, studded waist, deep cape and curved guard survive reduction. Demon and base return cleanly without adding horns.

## Implementation order and review gates

**Phase A · Establish the baseline.** Record the build, roster IDs, screens, target devices, viewports and existing failures. Save the untouched card, preview and combat frames. Make one reference board per fighter. Include an uncropped image and a matched head or equipment detail beside the game capture. Compare relative sizes on one common ground line. Never stretch a source to fit the game.

**Phase B · Prove the approach.** Start with Law for portrait/canvas sharing and a long carried weapon. Then Crocodile for asymmetric anatomy and a replacement limb. Resolve their mismatches before generalizing the component interfaces. Review each at card size, 220 × 220 and actual fight size against all three benchmarks.

**Phase C · Finish individual costumes.** Work through Doflamingo, Ace, Teach and Garp individually. Check feather overlap, separate bead strands, heavy-body spacing and free coat sleeves. Then handle Mihawk and Rocks together for a side-by-side sword silhouette comparison, while keeping their art and kinetics independent.

**Phase D · Complex forms.** Finish Big Mom’s dress, companion spacing and Napoleon transfer. Finish Kaido’s human and hybrid bodies, tail and dragon shot. Check all entry, exit, round-end, interrupt and rematch transitions. Review the full ten as a lineup and correct any shared-face or shared-body look.

**Phase E · Verify the existing game.** Work in the existing browser app. Reuse the project server or run `python serve.py --port 8081` from the game root, then open `http://127.0.0.1:8081/` and `/studio.html`. Inspect the real keyboard, mouse and touch mappings. Keep one joystick and seven action buttons. Verify selection and play in Training, human-versus-human and an AI mode. Verify P2, tag swaps where supported, and the HUD. Do not use Studio as a substitute for real combat.

For **every fighter**, collect the following before marking the work reviewed.

1. **Selection.** Save the real card, idle preview, selected gesture, move preview and available stage previews. Check both player slots and rapid reselection, including the last frame before and first frame after a change. Check cards using the true CSS size and a 40 px diagnostic crop. Show complete silhouettes without labels at native scale. Use a separate enlarged crop to inspect facial construction.
2. **Combat.** Capture both facings through idle, slow and fast movement, dash, jump ascent/apex/landing, guard, charge, full normal chain, airborne attack where supported, each of four attacks, hit reaction, knockback, recovery, victory and KO. For each attack sample anticipation, contact, follow-through and return. Include whiffs, blocks, an interrupted move, a direction change, stage edges, light and dark arenas, and a busy effects frame. Compare to the existing hit timing without changing it.
3. **Forms and attachments.** Exercise transitions using actual controls. Check base, awakened, Apex and reversion, plus Kaido’s complete creature shot, with both facings. Step frame by frame through equipment transfers, impact freeze, afterimages and shot exit. Assert finite coordinates, one valid parent per item, correct hand count, stable anatomical sides and no orphaned geometry. Do not mistake deliberate occlusion for lost equipment. Investigate any sudden jump in socket position, mask or draw order.
4. **Regression.** Run syntax checks on edited scripts. Validate any changed spec with `node pipeline/tools/validate_character.mjs pipeline/specs/<id>/character.spec.json`. Regenerate only affected packs through `pipeline/tools/build_character_js.mjs` and inspect manifest diffs. Run the existing Playwright tests for expansion2, law, luffy, zoro and shanks, plus applicable legacy and mode checks. The expansion smoke test checks inputs and recovery, skips damage assertions for fields and samples touch through Law. Add missing checks where relevant. Distinguish a stale roster or arcade assertion from a real regression by reproducing on the baseline. Never weaken assertions just to report a pass.
5. **Evidence.** Save comparison sheets, labeled raw screenshots and short animation sequences under `reference-review/visual-pass/<id>/`, outside release assets. Suggested names are `<id>-<stage>-<screen>-<facing>-<state>-<frame>-before.png` and matching `after` files. Each board should show reference, baseline, revision and benchmark at comparable apparent head size, plus an unscaled phone-size row. Keep actual captures separate from any diagnostic composites. Inspect the images yourself. Resolve visible defects and rerun affected checks.

### Performance and scale

Keep zero-build compatibility. Cache immutable paths, pattern tiles and SVG layers by fighter and stage. Avoid allocating paths, parsing SVG, reading pixels or building offscreen surfaces in the hot loop. Keep mutable pose state per fighter and isolated from previews, clones and the other player. Bound feather groups, tail segments, companion trails and particles. At small sizes reduce interior texture first. Never drop the hook, sword guard, hat badges, horns, hair outline or identifying colors. Measure the same idle roster scroll, two-heavy-fighter match and effect-heavy ultimate before and after on the same viewport, DPR and device. Report median and p95 frame intervals and any sustained allocation growth. Fix reproducible regression. Distinguish browser emulation from a physical Android run.

### Required delivery

Return changed files, reproduction steps, tests and failures, and links to screenshots for **each** fighter. Use the following checklist once per fighter in addition to its individual check above. Complete the evidence yourself. Mark unresolved details openly. Reserve owner approval for the owner.

|Review item|Result and evidence|
|---|---|
|ID, reference key and outfit or form|List visible sources, written additions and remaining uncertainty|
|Before → after|Name specific fixes to face, silhouette, costume, equipment and posing|
|Card, both previews and HUD|Link normal-size images and crops, including benchmark comparison|
|Both combat facings and full motion sequence|Link contact sheets and show the highest-risk transition|
|Four attacks, stages and reversion|List observed visual results, unchanged gameplay checks and any gaps|
|Performance and regression|Device, viewport, test commands, measured results and failures|
|Remaining work and decision|Separate functional pass, visual inspection, unresolved items and owner sign-off|

Do not claim exact visual approval from passing automation. If a cue fails at normal size, fix the silhouette, anchor, palette or expression first. Recheck it in motion before adding more effects.
