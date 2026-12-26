# Current game status

## Sasuke Susanoo art review - 2026-12-24

Stage 2 defaults to the new procedural samurai design. Studio's Susanoo appearance selector restores the original drawing and its pose effects. The new design retains the existing scale and combat values, with revised wings, mask, swords, motion and effects. Syntax and spec checks passed, as did 13 Susanoo and 11 Curse Mark Level 2 simulation checks. Localhost Studio and Training were visually reviewed. Physical Android review remains open.

## Itachi Susanoo visual refinement - 2026-12-24

The second form now draws a complete articulated red-orange Susanoo with flowing armor patterns, one yellow Totsuka blade and a dark crimson spiral shield. The Base figure is hidden during evolution. Existing move names, timing and effects remain in place, with a brief black flame accent on the evolved Amaterasu slot. Studio and a live Quick Battle evolution were reviewed on localhost. Syntax, character validation and the eight Itachi simulation checks passed. Physical Android review remains open.

## Nico Robin visual refinement — 2026-12-24

Her procedural rig now has distinct Base and Onigashima Raid silhouettes with more readable hair, face, glasses, floral clothing, haori lining and coat movement. The Wano Half-Body Lotus preview uses a dressed giant upper-body manifestation and eight articulated arms. Existing move definitions and two-stage evolution remain unchanged. Studio shows only the two implemented forms. Rig syntax, spec validation and the 8-check Robin simulation pass; localhost Studio and Quick Battle were visually checked, including evolution input. Physical Android review remains pending.

## Android APK Built (`AstralStick-ApexBrawl.apk`, v1.0.0) · 2026-12-23

Built an installable, offline, signed Android WebView APK directly from the current 35-fighter workspace using official Android SDK build tools (`aapt2` + `javac --release 11` + `d8` + `zipalign` + `apksigner`, zero Gradle downloads):

- **Output**: `apex-stick-arena/AstralStick-ApexBrawl.apk` (**0.54 MB**, ignored by Git via `*.apk`).
- **Wrapper project**: `apex-stick-arena/android/` (`AndroidManifest.xml`, `MainActivity.java`, `build_apk.ps1`, adaptive vector + crisp PNG icons across `mdpi`–`xxxhdpi`, local signing keystore excluded from Git via `*.keystore`).
- **Universal compatibility**: `package="com.astralstick.apexbrawl"`, `minSdkVersion="24"` (Android 7.0+), `targetSdkVersion="36"` (Android 16), pure Java + WebView (no native `.so` ABI restrictions → installs on ARM64, ARMv7, x86, x86_64), **zero permissions required** (100% offline).
- **Mobile polish**: `sensorLandscape`, immersive fullscreen (Android 7–16), notch/cutout `SHORT_EDGES`, keep-screen-on, hardware-accelerated WebView, long-press selection disabled, `onPause`/`onResume` stuck-input blur cleanup, Android Back toggles Pause/Esc cleanly or exits from menu.
- **Verification (static/build only — no physical phone attached)**: `apksigner verify` passed (**v2 + v3**), `zipalign -c -v 4` passed, `resources.arsc` uncompressed & aligned, `82` entries, **`0` backslash paths** (fixed Windows `aapt2` asset path separator bug!), **`60/60` `<script>` tags resolved** (`0` missing), **`0` dev/test/spec/`reference-review` leaks**. **Still open**: installing & playtesting on a real Android phone (touch/multitouch, audio, WebView frame pacing).

## Itachi Uchiha (Crow Sovereign) — 35th Fighter (2 Forms, Susanoo & 15s Tsukuyomi) · 2026-12-23

Added **`Itachi Uchiha`** (`id: "itachi"`, `rig: "crimson_crow"`) as the **35th playable fighter** with **EXACTLY 2 forms** (`Base` → `Susanoo`), **`isFemale: false`**, Shanks-style **rotating Sharingan circular cut-in window** on both Ultimates, and the **15-second Tsukuyomi sky/moon/utility-pole/crow arena override**.

- **Appearance (`src/itachi-rig.js`)**:
  - **Stage 0 (`Base` — Akatsuki Cloak)**: calm face w/ tear-trough stress lines, crimson Sharingan eyes, sleek jet-black middle-parted hair, scratched Konoha headband, charcoal-black high-collar Akatsuki cloak w/ crimson inner lining, vertical red seam, white-outlined red clouds, pale-grey shin wraps & navy open-toe sandals.
  - **Stage 1 (`Susanoo`, `55 EN`, `8.0 EN/s`)**: towering `~2.25×` translucent reddish-orange/crimson-amber Tengu samurai construct (matches Kurama Mode & Sasuke Perfect Susanoo scale w/ camera zoom-out `<= 0.86`), diamond forehead jewel, sweeping flame crest, snarling teeth, **Base Itachi visible inside/at lower core**, right-hand **yellowish-white Totsuka Flame Blade rising out of orange-gold sake gourd**, left-hand **dark crimson-red Yata Mirror spirit shield w/ white spiral motif** (pulled forward during `block`).
- **2-Form Moveset, Projectiles & Environment (`pipeline/specs/itachi/character.spec.json`, `src/characters/itachi.js`, `src/renderer.js`, `src/engine.js`)**:
  - **Base**: `Kunai & Crow Strike I/II`, `Crow Scatter Finisher`, **`Fire Style: Fireball Jutsu`** (`itachi_fireball` Heavy orb), `Crow Clone Feint`, **`Amaterasu`** (`amaterasu_flame`), **`Genjutsu: Crow Storm`** (radial), Final **`Tsukuyomi`** (`itachi_tsukuyomi`, `196t`, rotating Sharingan circle window + **`world.tsukuyomiTimer = 15.0`** red sky, drifting crimson clouds, huge white full moon, black ground plane, silhouetted utility poles/power lines & flying black crows).
  - **Susanoo**: `Totsuka Flame Slash I/II`, `Totsuka Sealing Sweep` (orange `#ea580c` `groundCrack`), `Yata Shield Bash`, `Totsuka Thrust`, **`Yasaka Magatama`** (3-bead `yasaka_bead` fan), **`Yata Mirror Guard-Break Wave`** (`yata_wave`), Final **`Totsuka Blade: Spirit Sealing Slash`** (`itachi_totsuka`, `216t`, rotating Sharingan circle window). Plus all 5 contextual combos and revert cleanup of Itachi projectiles.
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`31` entries / `35` fighters), `node --check` (8 files), `tests/itachi_sim.cjs` (`8/8`), plus **all 11/11 fighter Node simulation suites passed (`FAILED_COUNT=0`)**. Live Chrome visual check, Playwright CLI, physical Android testing, and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Nico Robin (Devil Child) — 34th Fighter (2 Forms, Half-Body Lotus) · 2026-12-23

Added **`Nico Robin`** (`id: "nico_robin"`, `rig: "hana_bloom"`) as the **34th playable fighter** with **EXACTLY 2 forms** (`Base` → `Onigashima Raid`), **`isFemale: true`** (automatically recognized by Sanji's `"Never Hit a Woman"` passive), and Hana Hana no Mi sprouted-limb & sakura petal combat.

- **Appearance (`src/nico-robin-rig.js`)**:
  - **Unified Face**: fair porcelain skin, sharp jawline, calm dark teal-blue eyes (`#0f4c5c`), eyelashes, slight smile (serene closed eyes in Stage 1 Ult giant clone).
  - **Stage 0 (`Base` — Open Hair)**: loose jet-black waist-length hair w/ 2 thin cheek strands, orange-tinted oval sunglasses w/ light frames on forehead, deep navy short-sleeve zip-up cropped top w/ high collar, silver zipper & left-chest light-blue lotus emblem, coral-pink wrap skirt knotted at right hip w/ striped bottom hem & green/red/yellow floral pattern, coral-pink low-heeled pumps.
  - **Stage 1 (`Onigashima Raid`, `50 EN` — Tied Hair)**: tied jet-black hair w/ prominent deep crimson-red bow (NO sunglasses), single wavy left lock, crisp white short kimono w/ crossed V-neck, high side slits & purple 6-petal lilies/green stems, dark maroon obi w/ lavender top trim & crimson cord, floor-length jet-black draped shoulder coat w/ crimson lining & metallic gold 5-petal sakura blossoms, dark plum/black pumps.
- **2-Form Moveset & Cinematics (`pipeline/specs/nico_robin/character.spec.json`, `src/characters/nico_robin.js`)**:
  - **Base**: `Tres → Seis → Diez Fleur`, `Cien Fleur: Delphinium`, `Seis Fleur: Clutch`, `Dos Fleur: Petal Launch`, `Cien Fleur: Defense Bloom` (radial), Final **`Cien Fleur: Gigantesco Mano`** (`robin_gigantesco`, `192t`, two colossal pale-pink hands dropping from the sky).
  - **Evolution**: `Mil Fleur` strikes, **`Gigante Fleur: Giant Stomp`** (pink `#f472b6` `groundCrack`), `Gigante Fleur: Palm Crush`, `Gigante Fleur: Wing Lift`, `Mil Fleur: Giant Arm Sweep` (radial), Final **`Gigante Fleur: Half-Body Lotus`** (`robin_lotus`, `216t`, towering translucent pale-pink/white giant half-body Robin w/ closed eyes, crimson bow & 8 colossal intertwining lotus-halo arms in glowing magenta-purple & warm gold petal storm). Plus all 5 contextual combos.
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`30` entries / `34` fighters), `node --check` (7 files), `tests/nico_robin_sim.cjs` (`8/8`, incl. Sanji refusing to hit Nico Robin & Boa Hancock petrifying Nico Robin normally!), plus all regressions. Live Chrome visual check, Playwright CLI, physical Android testing, and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Boa Hancock (Pirate Empress) — 33rd Fighter (2 Forms, STONE Status & Never Hit Luffy) · 2026-12-23

Added **`Boa Hancock`** (`id: "boa_hancock"`, `rig: "kuja_empress"`) as the **33rd playable fighter** with **EXACTLY 2 forms** (`Base` → `Pirate Empress`), **`isFemale: true`** (automatically recognized by Sanji's `"Never Hit a Woman"` passive), engine-wide **`STONE` petrification status (`1.2s / 2.0s / 3.2s`)**, and data-driven **`neverHitLuffy`** passive (`characterGroup: "luffy"`).

- **Appearance (`src/boa-hancock-rig.js`)**: glossy jet-black waist-length hime-cut hair w/ smooth sway, pale porcelain skin, royal-blue/violet eyes, sculpted gold serpent U-hoop earrings, asymmetric black/white high-slit dress w/ red scalloped neckline trim & Kuja gold sunburst-skull emblems, scalloped cuffs (white/gold right, black/white-scale left), thick violet-purple waist sash/dupatta w/ hip knot & 2 flowing ends, floor-sweeping black shoulder coat lined in pale pink w/ gold fringed epaulettes, dark heeled pumps. **Stage 1** keeps identical face/outfit + delicate pinkish aura + **rare ~10s heart cycle** (1–2 tiny hearts appear ~1.35s, then completely blank ~8.65s).
- **2-Form Moveset & Exact Stone Durations (`pipeline/specs/boa_hancock/character.spec.json`, `src/characters/boa_hancock.js`)**:
  - **Stage 0 (`Base`)**: `Kuja Kick Combo`, **`Pistol Kiss`** (glossy pink heart orb), `Mero Mero Whip Kick`, `Slave Arrow (Light)` (3 heart arrows), `Mero Mellow (Push Beam)` (`0s` stone), Final **`Mero Mero Mellow: Empress Gaze`** (`boa_empress_gaze`, `192t`, **exact `2.0s` STONE**).
  - **Stage 1 (`Pirate Empress`, `50 EN`)**: `Haki Kuja` kicks, **`Perfume Femur`**, `Empress Cyclone` (2-hit), `Slave Arrow (Empress Barrage)` (7 heart arrows), **`Mero Mero Mellow (Stone Beam)`** (**exact `1.2s` STONE**), Final **`Perfume Femur: Empress Petrifaction`** (`boa_petrifaction`, `204t`, **exact `3.2s` STONE**). Plus all 5 contextual leg combos.
- **Engine Systems (`src/engine.js`, `src/renderer.js`, `src/registry.js`, `pipeline/tools/validate_character.mjs`)**:
  - Added reusable **`STONE` petrification status** (`applyStone`, cracked matte-grey stone rig overlay, complete freeze, grey pebble shatter on expiry, `applyDamage` skips `hitstun` while stoned).
  - Added auto-tag `characterGroup: "luffy"` in `registry.js` and `neverHitLuffy` immunity in `engine.js` (0 dmg / 0 kb / 0 stagger / 0 stone / 0 cinematic against `luffy`, `emperor_luffy`, and future Luffy variants; plays flustered blush + floating hearts while allowing movement/dodge/block).
  - Added `twoFormOnly: true` support in `validate_character.mjs` so 2-form fighters validate cleanly with 0 errors.
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`29` entries / `33` fighters), `node --check` (9 files), `tests/boa_hancock_sim.cjs` (`9/9`, including Sanji refusing to hit Boa Hancock via `isFemale: true`!), plus full regressions. Live Chrome visual check, Playwright CLI, physical Android testing, and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Vinsmoke Sanji — Complete 3-Form Rebuild & Code of Chivalry · 2026-12-23

Completely rebuilt **`Vinsmoke Sanji`** (`id: "sanji"`, `rig: "black_leg"`) from the ground up using the 10 supplied reference images (`pipeline/specs/sanji/character.spec.json`, rebuilt `src/characters/sanji.js`, `src/kick-rig.js`, `src/techniques.js`, `src/fighter-polish.js`, `src/registry.js`, `src/engine.js`). Zero impact on other fighters.

- **Unified Face Across All 3 Forms**: exact identical face rig — bright golden-yellow hair swept cleanly over his right eye, sharp exposed left eye, spiraled black eyebrow (swirly brow), lit cigarette w/ rising smoke wisp on left corner of mouth, upper-lip stubble, and neat black chin goatee patch.
- **3 Forms & Strict Flame Rules**:
  - **Stage 0 (`Base`)**: double-breasted black suit w/ 6 gold buttons & gold cuffs, amber/orange-yellow dress shirt, slim black tie, slim black trousers, black dress shoes. **ZERO fire** in idle/movement/normals/specials (suppressed in both `KickRig` and `FighterPolish`); orange-yellow fire ignites ONLY during **`Diable Jambe: Concassé`** (`kiln`, `176t`).
  - **Stage 1 (`Diable Jambe`, `50 EN`)**: exact same black suit/amber shirt/black tie; **1 continuous orange-red & yellow-gold burning kicking leg** + **very subtle reddish-orange body shimmer & 3 tiny rising embers**; Final **`Hell Memories: Flambage Drill`** (`sanji_flambage_drill`, `196t`, full-body blazing yellow-orange silhouette horizontal drill + cross-flare impact).
  - **Stage 2 (`Ifrit Jambe`, `85 EN`)**: deep wine-red/maroon double-breasted suit w/ 6 gold buttons, maroon trousers, black dress shirt, crisp white tie, black dress shoes; **continuous cyan-blue & white-hot burning kicking leg** bordered in **electric cobalt-blue** + blue sparks; Final **`Ifrit Jambe: Boeuf Burst`** (`sanji_ifrit_drill`, `216t`, full-body blinding cyan-white flame drill + subtle blue aura).
- **Moveset, Contextual Combos & Forward Movement**: Complete stage-specific table across all 3 forms (`Collier → Épaule → Gigot`, `Mouton Shot`, `Party Table Kick Course` handstand spin, `Anti-Manner Kick Course`, `Brochette` / `Flambage Kick → Sauté → Concassé`, `Grill Shot`, `Spectre`, `Bien Cuit: Grill Shot`, `Poêle à Frire: Spectre` / `Collier Strike → Basse Côte → Boeuf Burst`, `Ifrit: Hell Memories Sweep`, `Ifrit: Spectre`, `Ifrit: Sky Walk Comet`, `Ifrit: Jarret`), all 5 contextual combos (`Sky Walk Lunge Kick`, `Sky Walk Launcher Kick`, `Heavy Kick Cancel`, `Spinning Finisher Kick`, `Counter Heel Strike`), `Sky Walk` white wind rings, and real forward movement decay (`Brochette=192.9`, `Bien Cuit=203.4`, `Ifrit: Jarret=250.4`).
- **Code of Chivalry (`isFemale: boolean` + `traits.neverHitWomen`)**: Data-driven passive blocking **ALL** attacks/damage/knockback/stagger/energy-spend/cinematics against `isFemale: true` fighters, alternating **Option A** (playful lean-back, pink heart-eyes & floating hearts) and **Option B** (calm hands-in-pockets head shake), while preserving movement, jump, charge, dodge, block, and taking normal damage.
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` entries / `32` fighters), `node --check` (6 files), `tests/sanji_sim.cjs` (`8/8`), plus full regressions. Live Chrome visual check, Playwright CLI, physical Android testing, and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Red-Haired Shanks — Attack Upgrade & Contextual Combos · 2026-12-23

Upgraded **`Red-Haired Shanks`** (`id: "shanks"`, `rig: "red_saber"`) moveset, VFX, custom Heavy, and all 5 contextual combos (`pipeline/specs/shanks/character.spec.json`, rebuilt `src/characters/shanks.js`, `src/saber-rig.js`, `src/engine.js`) while strictly preserving his appearance (`SaberRig` silhouette/outfit/hair/face/cape), base stats, aura styles, 3 evolution forms (`Base`, `Still Edge`, `King Tide`), and `84`-tick `meridian` cinematic (`release: 46, impact: 58, return: 72`, `dmg: 278`, `reach: 450/510`, `guardDmg: 52`).

- **Renamed Only (`F`)**: `Red Meridian` → **`Divine Departure`** (internal ID `red_meridian` and cinematic style `meridian` untouched).
- **Custom Normal 2 & Refined Combo**: added **`Gryphon Fang`** (overhead downward cleave, `fang` pose, black-crimson arc, `guardDmg: 28`, small crimson `#ff2244` ground crack decal); refined Normal 1 chain to **`Gryphon Quick Draw`** (white-red steel trail) → **`Conqueror's Piercing Thrust`** (golden-crimson tip spark) → **`Crimson Horizon Sweep`**.
- **Signature Moves & VFX**: **`Gryphon Flash`** (`Quiet Point` frames/step, `hitstop: 0.068`, blade-path crimson-black lightning streak), **`Red Hair's Blitz`** (`Scarlet Passage` dash-through i-frames, cape afterimages + diagonal crimson/gold target slash sparks), **`Conqueror's Haki Burst`** (`Stillwater Edict` radial guard-crusher, enhanced 3-ring concentric crimson-black shockwaves).
- **5 Contextual Combos**: `Speed → Attack 1` (**`Gryphon Lunge Cut`**), `Speed → Attack 2` (**`Falling Crimson Fang`** + ground crack), `Attack 1 → Attack 2` (**`Haki Guard-Break`** + ground crack), `Attack 1 × 2 → Attack 2` (**`Sovereign Launcher`**), `Dodge → Attack 2` (**`Future Sight Counter`**).
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` entries / `32` fighters), `node --check` (3 files), `tests/shanks_sim.cjs` (`7/7`), plus regressions. Live Chrome visual check, Playwright CLI (`playwright` missing), physical Android testing, and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## King of Hell Zoro (`king_of_hell_zoro`) — Independent 32nd Fighter · 2026-12-23

Added **`King of Hell Zoro`** (`id: "king_of_hell_zoro"`, `rig: "king_of_hell"`) as a brand-new, separate 32nd playable fighter (`pipeline/specs/king_of_hell_zoro/character.spec.json`, `src/characters/king_of_hell_zoro.js`, `src/king-of-hell-zoro-rig.js`, `src/rigs.js`, `src/techniques.js`, `src/icons.js`, `src/renderer.js`, `src/engine.js`, `index.html`, `studio.html`). Original **`Roronoa Zoro`** (`id: "zoro"`, `rig: "three_blade"`, `src/sword-rig.js`) remains completely untouched.

- **3 Stages, Bandana & Blade Rules**:
  - **Stage 0 (`Base` — East Blue → Marineford)**: pre-timeskip white button-up henley, bright green ribbed haramaki, black pants/boots, short green spiky hair (no eye scar), 3 gold earrings on left ear, 3 sheathed katanas on right hip. **Black bandana on left bicep** normally; toggles onto **head** with dark brow shadow **ONLY in Final Move**. **1 sword** normally, **2 swords** exclusively for Final Move (`Nitoryu: Dai Shinkan / Sai Kuru`, `koh_stage0`, `180t`).
  - **Stage 1 (`Timeskip / Haki Awakened`)**: non-mutating reuse of existing `Roronoa Zoro` (`SwordRig.draw(..., { ...f, stage: 0 })`) + subtle green aura & light black-red Haki sparks. **2 swords** (*Nitoryu*) normally (all idle/run/attack/special states), **3 swords** (*Santoryu*) exclusively for Final Move (`Santoryu: Sanzen Sekai`, `koh_stage1`, `196t`).
  - **Stage 2 (`King of Hell` — Wano → Elbaph)**: shirtless muscular torso w/ diagonal chest scar, **permanent black bandana** on head w/ **glowing crimson-red horizontal eye glint** (left eye closed/scarred), dropped dark navy kimono over red sash & teal-green haramaki. **All 3 swords active permanently** (Wado Ichimonji white hilt in mouth, Enma purple hilt in right hand, Sandai Kitetsu black hilt in left hand) blazing **neon-green hellfire**, heavy **black-crimson Conqueror's Haki lightning**, and **purple/magenta aura bursts** on `Hellfire Cross` & Final (`King of Hell: Three-Sword Serpent Dragon / Damnation`, `koh_damn`, `216t`).
- **Movement Fix & Extras**: Fixed `Space` / `special3` stationary attack bug for `king_of_hell` (`Math.pow(0.42, dt)` decay on `blade_arc` specials with `sp.step`, fallback `380`, plus `ult` forward rush `420` when `!world.shot`). Added all 5 contextual combos (`speedLight`, `speedHeavy`, `singleHitHeavy`, `comboHeavy`, `dodgeHeavy`), 3 wave projectiles (`koh_wave_blue`, `koh_wave_green`, `koh_wave_purple`), 7 SVG icons, `Purgatory Slam` green `#4ade80` `groundCrack` decal, zero evolved afterimages in Stages 1 & 2, and clean `↑ BASE` revert clearing `koh_wave_*` projectiles.
- **Visual polish (2026-12-23)**: Fixed Base (`stage: 0`) waist scabbards so all 3 fanned scabbards are visible in front of the legs (2 full sheathed swords with gold guards/hilts + 1 empty white open scabbard cap; 2 empty caps during Ult). Fixed Stage 1 (`Timeskip / Haki Awakened`) solid-black outfit bug by adding original `Roronoa Zoro`'s exact `appearance.outfit` (`{ sash: "#149451", robe: "#faf8ee", cloak: "#14543a" }`) to both spec and rig view clone, switching aura to clean `wind` / `4` streaks, and removing idle Haki/glow (Shanks-style Haki kept only inside `cinematicStage1`). Upgraded Stage 2 (`King of Hell`) Haki to Shanks-inspired 6-segment golden-angle razor bolts (`#1c0b21` outer + `#ff2244` inner + `#ffe08d` tip spark), slightly longer (`92px` vs Shanks' `~69px`) and calmer (`rate = 15`), keeping purple aura & green hellfire flames untouched. Zero edits to Shanks or original `Roronoa Zoro`.
- **Test results (Node simulation & syntax)**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` manifest entries / `32` fighters), `node --check` (modified files), `tests/king_of_hell_zoro_sim.cjs` (`11/11`). `http://127.0.0.1:8081/` serves `apex-stick-arena/`.
- **Still open**: live Chrome visual check (not yet run for `king_of_hell_zoro`), Playwright CLI tests (`playwright` missing), physical Android touch/perf testing, and recorded voice lines (`spec_only`). See [CHANGELOG.md](CHANGELOG.md).

## Sasuke Uchiha — Base Form Visual & Lightning VFX Upgrade · 2026-12-22

Upgraded **Base Sasuke (`stage: 0`)** silhouette, War Arc eyes, outfit, Uchiha fan crest, purple braided rope belt, Kusanagi katana arcs, and lightning attack VFX inside `src/sasuke-rig.js`, `src/renderer.js`, and `src/engine.js` without changing frame timing, hitboxes, `Curse Mark Level 2` (`stage: 1`), or `Complete Body Susanoo` (`stage: 2`).

- **Verified upgrades**: symmetrical spiky dark blue-black hair + two long bangs, calm face with **red Sharingan + purple Rinnegan**, medium slate-grey high popped collar zip shirt with vertical zipper & bare upper arms, prominent **red-and-white Uchiha fan crest**, layered dark slate-blue waist cloth, thick twisted braided purple rope belt with swaying twin ends, olive shin wraps & open-toe sandals, diagonal Kusanagi scabbard, upgraded Base `portrait()` SVG, white-blue steel combo arcs, cyan-blue **`drawChidoriBlue()`**, deep-violet **`drawPurpleChidori()`**, jagged downward-forking cyan-blue **`drawSkyLightningBolt()` (Kirin)**, and fixed Base `cinematic()` to draw `stage: 0`.
- **Test results**: `node --check` (3 files), `tests/sasuke_cm2_sim.cjs` (`11/11`), `tests/sasuke_susanoo_sim.cjs` (`12/12`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome at `http://127.0.0.1:8080/` (`0` console errors, `0` failed requests, `50/50` OK).
- **Still open**: `tests/combat.cjs` (`playwright` missing), physical Android touch/perf testing, and recorded voice lines. See [CHANGELOG.md](CHANGELOG.md).


## Sasuke Uchiha — Curse Mark Level 2 (CM2) [Evolution 1 / Awk] · 2026-12-22

Implemented **Curse Mark Level 2 (`stage: 1`, `50 EN`, `6.5 EN/s` drain)** inside `sasuke` (`src/sasuke-rig.js`, `src/engine.js`, `src/renderer.js`, `src/techniques.js`, `src/icons.js`, `pipeline/specs/sasuke/character.spec.json`) while keeping `Base` (`stage: 0`), `Violet Ward` (`stage: 2` / Susanoo), `naruto`, `luffy`, and `emperor_luffy` untouched.

- **Appearance & Hand-Wings**: pale grey-brown mutated skin, wild long slate-blue spiky hair, bold black 4-point star/cross across nose bridge, dark purple-black lips, pitch-black sclera + glowing red 3-tomoe Sharingan eyes, shirtless torso, dark olive-grey fingerless sleeves & lower-leg guards, layered white & slate-blue waist cloth, thick braided purple rope belt, diagonally strapped black Sword of Kusanagi (moves cleanly with torso), dedicated `cm2Portrait()` SVG, and **two massive muscular clawed hand-wings** (`drawHandWing()` with webbed membranes, bony spikes, and `idle`/`flare`/`cocoon`/`slam`/`cup` states). Visual wings are decoupled from the core hurtbox.
- **Full 10-row Combo Table**: `Right-Hand Claw Slash` (`N1`), `Left-Hand Claw Spin` (`N1×2`), `Giant Hand-Wing Slam` (`N1×3`), `Point-Blank Blue Chidori` (`N1 → N2`), `Rising Wing-Launch Chidori` (`N1×2 → N2`), `Diving Clawed Wing-Tackle` (`Speed → N1`), `Piercing Chidori Dash` (`Speed → N2`), `Wing-Guard Chidori Counter` (`Dodge → N2`), **`Onyx Chidori`** (`Signature` / `R`, violent black-and-white lightning tendrils), and `216`-tick **`Twin-Wing Giant Chidori`** cinematic (`F`, slanted 3-tomoe Sharingan + nose-star cut-in banner, both hand-wings cupping colossal Chidori, radial shockwave & debris). Also includes `Q` **Curse Mark Surge** and `E` **Hand-Wing Cocoon Shield**.
- **Test results**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`27` entries), `node --check` (6 files), `tests/sasuke_cm2_sim.cjs` (`11/11`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome at `http://127.0.0.1:8080/` (`0` console errors, `0` failed requests, `50/50` OK).
- **Still open**: `tests/combat.cjs` (`playwright` missing), physical Android touch/perf testing, and recorded voice lines. See [CHANGELOG.md](CHANGELOG.md).


## Zoro combat · 2026-12-22

[Zoro’s three forms](COMBAT_FOUNDATION.md#zoro-sword-combat) are playable on localhost. Normal 2 launches in Base and Tempered Edge and becomes a guard-pressure knockback cut in Triune Wake. All forms keep one blade for normals and three for Eclipse. Browser, Studio and touch emulation checks passed. Owner review and physical Android checks remain open. Earlier roster and migration counts below describe their original checkpoints.

## Naruto Uzumaki — Kurama Mode Visual & VFX Enhancement [Evolution 2 / Apex] · 2026-12-22

Upgraded **Kurama Mode (`stage: 2`)** to match all 6 supplied reference images inside `src/naruto-rig.js`, `src/renderer.js`, and `src/engine.js` while preserving `Base`, `Six Paths Sage Mode`, `luffy`, and `emperor_luffy`.

- **Verified upgrades**: 9 broad sweeping curved flame-plume tails with fiery orange-red halo & thick curved black center stripes, rising chakra wisps, `~2.4×` athletic fox body with solid black stomach/collarbone/shoulder/wrist/leg/ankle seal markings, tall curved pointed fox ears, cheek fur tufts, nose, roaring fanged jaws, upgraded `kuramaPortrait()` SVG, 4-tail Flame Shield on `E`, jaw-charge + blazing molten `beast_bomb` orb with incandescent equator ring (`143 DMG`), **Nine-Tail Rasengan** showing 9 pulsing cyan-blue Rasengans + mini golden Naruto silhouettes at every tail tip (`198 DMG`), **Super Tailed Beast Bomb Beam** with inward suction streaks, crimson shock streaks, spiraling white wind rings & glowing-cracked rock debris (`445 DMG`), Roar charge rings, heavy-stride micro-shake, clean `T` revert back to Base Form, and fixed Six Paths Phase 1 eye cut-in banner layering.
- **Test results**: `node --check` (3 files), `tests/naruto_kurama_sim.cjs` (`11/11`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome at `http://127.0.0.1:8081/?cb=kurv2` (`0` console errors, `0` failed requests, `50/50` OK).
- **Still open**: Fighter Select preview card slightly crops the very top tip of Kurama's tall ears/tails; `studio.html?fighter=` auto-selection optional; `tests/combat.cjs` (`playwright` missing); physical Android touch/perf testing and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).


## Naruto Uzumaki — Six Paths Sage Mode Visual Polish & HUD Portrait Fix · 2026-12-22

Upgraded **Naruto Uzumaki's Six Paths Sage Mode (`stage: 1`)** appearance, shared Rasengan/Rasenshuriken VFX, Ultimate cinematic, and dynamic evolution HUD portraits inside `src/naruto-rig.js`, `src/renderer.js`, `src/engine.js`, and `src/ui.js` (preserving `Base`, `Kurama Mode`, `luffy`, and `emperor_luffy`).

- **Verified fixes**: dark matte-black inner collar lining, layered warm orange-gold aura + rising embers (no old blue vortex overlay), 6 comma/tomoe (`9`-shaped) golden chest magatama, glowing open oval abdominal seal, left-sleeve crest with shoulder bars, headband Konoha spiral emblem + tapered ribbons, expressive mouths, open-toe glowing yellow-orange sandals, diagonal resting black rod behind shoulders, balanced 6-orb orange-glowing Truth-Seeking halo (shielding on guard, launching/reforming on `Speed → N2`), upgraded `drawRasengan()` & broad 4-blade `drawRasenshuriken()`, cyan Rasengan/Rasenshuriken impact shockwaves, raised cast-arm clearance, and dynamic `#p1-portrait` / `#p2-portrait` updates on evolution/revert/Tag Relay.
- **Test results**: `validate_character.mjs` (`0` errors), `node --check` (all modified files), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/naruto_kurama_sim.cjs` (`11/11`), `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome at `http://127.0.0.1:8081/?cb=sp6v3` (`0` console errors, `0` failed requests, `50/50` OK).
- **Still open**: final visual glance at the reordered `cinematicSixPaths` Phase 1 eye cut-in banner (drawn on top of fighters after the last edit), optional `studio.html?fighter=` auto-selection, `tests/combat.cjs` (`playwright` missing), physical Android touch/perf testing, and recorded voice lines. See [CHANGELOG.md](CHANGELOG.md).


## Sasuke afterimages removed (CM2 & Susanoo) · 2026-12-22

Disabled body `world.afterimages` spawning (and cleared existing slot afterimages on evolve) in `src/engine.js` for **Sasuke Uchiha** in **Curse Mark Level 2** (`stage: 1`) and **Complete Body Susanoo** (`stage: 2`), matching Emperor Luffy Gear 4 & 5 and Naruto Six Paths & Kurama Mode. Directional speed sparks and Base Sasuke remain untouched. Verified via `node --check src/engine.js`, `tests/sasuke_susanoo_sim.cjs` (`13/13`), `tests/naruto_kurama_sim.cjs` (`13/13`), and `tests/emperor_luffy_sim.cjs` (`15/15`).

## Naruto Uzumaki — Base Form (Shippuden) Upgrade · 2026-12-22

Upgraded **Base Naruto** (`stage: 0`) visual rig, portrait, 4 Elemental Rasengans, and **3-Naruto Final Move** (`src/naruto-rig.js`, `src/engine.js`, `src/renderer.js`, `src/icons.js`, `pipeline/specs/naruto/character.spec.json`, `src/characters/naruto.js`) while preserving **Six Paths Sage Mode** (`stage: 1`) and **Kurama Mode** (`stage: 2`) completely untouched.

- **Appearance**: athletic ninja stance, symmetrical bright golden-yellow spiky hair (`#f8e448`), black forehead protector w/ metallic silver Konoha leaf plate & rivets, 2 long black trailing headband ribbons (`ribbonLag` physics), sky-blue eyes w/ white sclera & grin, 3 bold cheek whiskers, Shippuden charcoal-black high collar / upper chest / sleeves / waistband + vibrant orange lower torso (`#f17720`) + silver vertical center zipper, **mandatory circular metallic silver-grey Uzumaki spiral emblem on upper left sleeve**, bright orange pants ending mid-calf, right-thigh white bandage wrap + kunai holster pouch, lower-back hip pouch, and dark charcoal open-toe shin-high ninja sandals.
- **4 Elemental Rasengans & Moveset**: white smoke-puff dodge (`dash`), crossed-forearm guard (`block`), **`Shinobi Jab`** (`N1`) → **`Spinning Kick`** (`N1×2`) → **`Normal Rasengan`** (`N1×3`, dense white orbital lines), **`Water Rasengan`** (`N2`, swirling aqua-cyan vortex projectile), **`Lightning Rasengan`** (`N1 → N2`, branching electric cyan-blue bolts + `34` guard damage), **`Wind Style: Rasenshuriken`** (`Signature`, 4-blade spinning shuriken), and **`Triple-Clone Giant Wind Style Rasengan`** (`Final`, **EXACTLY 3 Narutos** — 1 Main center + 2 flanking visual-only Shadow Clones channeling blue-white chakra streams into the overhead colossal Wind Style Rasengan, `216` ticks FX ON & live 3-Naruto formation FX OFF, zero Kurama).
- **Verified**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`27` entries), `node --check` (5 files), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/sasuke_susanoo_sim.cjs` (`12/12`), `tests/emperor_luffy_sim.cjs` (`15/15`). Pending: live Chrome visual check, Playwright CLI, physical Android touch testing, and recorded voice lines.

## Sasuke Uchiha — Complete Body Susanoo (Perfect Susanoo) [Evolution 2 / Apex] · 2026-12-22

Implemented **Complete Body Susanoo** (`stage: 2`, `85 EN`, `9.5 EN/s` drain) inside `sasuke` (`src/sasuke-rig.js`, `src/engine.js`, `src/combat.js`, `src/renderer.js`, `src/techniques.js`, `src/icons.js`, `pipeline/specs/sasuke/character.spec.json`, `src/characters/sasuke.js`) while preserving `Base` (`stage: 0`), **`Curse Mark Level 2`** (`stage: 1`), `naruto`, `luffy`, and `emperor_luffy` intact.

- **Appearance & Camera**: towering `~2.25×` translucent royal-violet/lavender samurai construct matching Kurama Mode's scale & smooth camera zoom-out (`0.84` when active, restores smoothly on revert). Features swept-back spiky chakra crest, diamond forehead jewel, long-nosed Tengu mask w/ glowing red-orange eyes, cheek plates & snarling mouth slits, grid-plate `sode` shoulder pauldrons, crossed kimono collar robes, braided waist sash, pleated hakama armor, shin guards, curved-toe samurai footwear, **colossal feathered energy wings with overlapping shingle feather scales & clawed upper wing crests**, and **dual curved violet-and-white chakra katanas** with flame-shaped `tsuba` guards. Core hurtbox stays separated from empty wing space.
- **Full 10-row Combo Table & Moveset**: upright samurai idle, Winged Dash-Glide (`speed`), Mangekyō/Rinnegan Chakra Surge (`charge` w/ black Amaterasu embers), **Wing-Wall Guard** (`block`, sweeps both feathered wings forward), `Susanoo Right Katana Sweep` (`N1`), `Susanoo Left Katana Rising Slash` (`N1×2`), `Twin-Blade X-Cross Slam` (`N1×3`, ground crack decal), `Purple Crescent Wave` (`N1 → N2`), `Amaterasu-Coated Blade Wave` (`N1×2 → N2`, purple + black flames), `Gliding Dual-Sword Thrust` (`Speed → N1`), `Twin-Katana Meteor Cleave` (`Speed → N2`, ground crack decal), `Wing-Shield Parry Counter` (`Dodge → N2`), **`Blaze Release: Susanoo Kagutsuchi Bow`** (`Signature` Slot 3, morphs left weapon into black-flame violet bow firing `amaterasu_arrow`), and `216`-tick **`Indra's Arrow`** cinematic (`F`, storm sky, soaring draw, cosmic lightning arrow, single hit `449 DMG`, miss bypass). Clean `↑ BASE` revert clears owner arrows/waves and restores zoom.
- **Verified**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`27` manifest entries / `31` fighters), `node --check` (7 files), `tests/sasuke_susanoo_sim.cjs` (`12/12`), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/emperor_luffy_sim.cjs` (`15/15`).
- **Pending**: live Chrome visual check, Playwright CLI tests, physical Android touch/perf testing, and recorded voice lines. See [CHANGELOG.md](CHANGELOG.md).

## Naruto polish: no Six Paths/Kurama afterimages & Base Twin Clone Rasengan · 2026-12-22

- **Afterimages removed (`src/engine.js`)**: Disabled `world.afterimages` spawning (and cleared existing slot afterimages on evolve) for **Naruto Uzumaki** in **Six Paths Sage Mode** (`stage: 1`) and **Kurama Mode** (`stage: 2`), matching Emperor Luffy Gear 4 & 5. Directional speed sparks remain intact.
- **Base Naruto finisher replaced (`src/naruto-rig.js`, `src/icons.js`, `pipeline/specs/naruto/character.spec.json`, `src/characters/naruto.js`)**: Removed the Kurama fox-shroud / `stage: 2` override from Base Naruto's `ult` (`FX ON` and `FX OFF`). Replaced `"Kurama Rasengan"` with **`"Twin Clone Rasengan"`** (`id: "twin_clone_rasengan"`, `pose: "twin_rasengan"`, `icon: "twin_rasengan"`): Base Naruto (`stage: 0`) + flanking Shadow Clone (`stage: 0`, smoke puff rings) converging with two **electric cyan-blue Rasengans** (`golden: false`). Same frame data (`274 DMG`, `80 EN`, `86` ticks). Six Paths and Kurama Mode ultimates remain untouched.
- **Verified**: `validate_character.mjs` (`0` errors), `build_character_js.mjs`, `node --check` (4 files), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/emperor_luffy_sim.cjs` (`15/15`). Live Chrome visual check still open (both `http://127.0.0.1:8080/` and `http://127.0.0.1:8081/` serve the exact same `apex-stick-arena/` folder via `serve.py` with `Cache-Control: no-store`).

## Naruto Uzumaki — Kurama Mode (Tailed Beast Avatar) [Evolution 2 / Apex] · 2026-12-22

Implemented **Kurama Mode** (`stage: 2`, `85 EN`, `9.5 EN/s` drain) inside `naruto` (`src/naruto-rig.js`, `src/engine.js`, `src/renderer.js`, `src/techniques.js`, `src/icons.js`, `pipeline/specs/naruto/character.spec.json`) while preserving `Base` (`stage: 0`), **`Six Paths Sage Mode`** (`stage: 1`), original `luffy`, and `emperor_luffy` intact.

- **Appearance & Camera**: towering `~2.25×` neon yellow-gold bipedal fox avatar outlined in fiery orange-red chakra flames, circular matte-black stomach seal with radiating leg/ankle/shoulder/wrist/collarbone seal lines, pointed fox ears, sharp snout, red-rimmed eyes, 3 cheek whiskers, roaring fanged mouth, **9 curved flame-shaped undulating tails with thick matte-black center stripes**, dedicated `kuramaPortrait()` SVG, and smooth camera zoom-out (`0.84` when active, restores smoothly on revert). Core hurtbox stays separated from the tail halo.
- **Full 10-row Combo Table & Moveset**: predator hunch idle, roaring flared-9-tail `charge` (`Q`), **9-Tail Flame Shield** `block` (`E`, pulls 3 tails forward), `dash` Beast Hop Dodge, `speed` Beast Lunge, `Kurama Claw Swipe` (`N1`), `Kurama Claw Cross` (`N1×2`), `Nine-Tail Sweeping Whip` (`N1×3`), `Tailed Beast Bomb Snap` (`N1 → N2`), `Tailed Beast Beam` (`N1×2 → N2`, horizontal yellow-white laser), `Heavy Pouncing Claw Slam` (`Speed → N1`), `Aerial Tailed Beast Orb` (`Speed → N2`, descending diagonally), `Armored Tail Parry Counter` (`Dodge → N2`), **`Nine-Tail Rasengan`** (`Signature` Slot 3, 9 electric cyan-blue Rasengans at tail tips firing as a converging barrage), and `216`-tick **`Super Tailed Beast Bomb Beam`** cinematic (`F`, single hit, miss bypass, flying rock debris). Clean `↑ BASE` revert clears owner beams/projectiles and restores camera zoom.
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (27 manifest entries / 31 fighters), `node --check` (6 files), `tests/naruto_kurama_sim.cjs` (`11/11`), `tests/naruto_six_paths_sim.cjs` (`9/9`), and `tests/emperor_luffy_sim.cjs` (`15/15` regression).
- **Pending / Blocked**: `tests/combat.cjs` failed (`MODULE_NOT_FOUND: 'playwright'`). Live Chrome visual verification via the `browser` subagent (`Model: "flash"`) hit `RESOURCE_EXHAUSTED (code 429)` quota limit before running — server restarted at `http://127.0.0.1:8080/` for manual check or retry after quota reset. Physical Android testing and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Naruto Uzumaki — Six Paths Sage Mode [Evolution 1 / Awk] · 2026-12-22

Implemented **Six Paths Sage Mode** (`stage: 1`, `50 EN`) inside `naruto` (`src/naruto-rig.js`) while preserving `Base` (`stage: 0`) and `Evolution 2 (Kurama Mode)` (`stage: 2`) intact.

- **Appearance**: pale-yellow/neon-gold open chakra coat with popped collar & glowing orange-amber trim, left shoulder black/yellow ring emblem, solid matte-black inner bodysuit, 6 golden collar magatama, glowing open abdominal circle seal, spiky yellow-gold hair, headband + 2 trailing cloth ribbons, golden cross-shaped Toad/Kurama eyes, thick cheek whiskers, glowing yellow-orange sandals, **6 floating matte-black orange-rimmed Truth-Seeking Orbs**, **twin black chakra rods**, and soft orange-gold outer glow (hurtbox strictly excludes halo/ribbons/orbs).
- **Moveset**: weightless hover idle, golden-flash speed glide, Six Paths chakra gathering (`KeyQ`, tightened orbs), Truth-Seeking Orb Shield (`KeyE`, 3 orbs snapped forward + crossed rods, scatter on guardbreak), 4-stage `Twin Truth-Seeking Rod Combo` (`Primary Rod Swipe` → `Cross Rod Slash` → `Dual-Rod Whirl` → `Truth-Seeking Thrust`), `Rasengan` (`X` / `↑ SP2`, electric cyan-blue sphere + white-hot core), `Wind Release: Rasenshuriken` (`← SP3`, 4-bladed cyan-white shuriken + `wind_vortex` dome detonation), contextual `Truth-Seeking Orb Launch` (`Speed → N2`, deducts/fires 2 matte-black orbs & reforms them cleanly), `Rasengan Rush Finisher` (`N1 → N1 → N2`), and `216`-tick **`Six Paths: Ultra-Big Ball Rasenshuriken`** cinematic (`F`, cross-eye flash, single hit, miss bypass).
- **Verified**: `validate_character.mjs` (`0` errors), `node --check` (7 files), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/emperor_luffy_sim.cjs` (`15/15` regression), and live Chrome `1280×720` (`0` console errors, `0` failed requests across Studio & Training Dojo; Rasengan `90 DMG`, Rasenshuriken `183 DMG`, Ultra-Big Ball Rasenshuriken `346 DMG`, Kurama Link & clean `↑ BASE` revert). Physical Android testing and recorded voice lines remain open. See [CHANGELOG.md](CHANGELOG.md).

## Gear 5 Bajrang Gun sky-drop (Special Effect: OFF) · 2026-12-22

Replaced Gear 5's horizontal `king_kong` stretch with dedicated leaping **`pose: "bajrang"`** and reusable `drawBajrangDrop` sky-fist renderer. With **Special Effect OFF**, Gear 5 Luffy jumps high into the air while the giant black/dark-red Haki fist with crimson/gold lightning falls vertically from the sky onto the target warning ring (`394 DMG` + wavy rubber floor bounce). Verified via `validate_character.mjs` (`0` errors), `node --check`, `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome (`0` console errors, `0` failed requests).

## Emperor Luffy afterimages removed (Gear 4 & 5) · 2026-12-22

Disabled body `world.afterimages` in `src/engine.js` for **Emperor Luffy** in **Gear 4: Boundman** and **Gear 5: Sun God Nika** (also clears existing slot afterimages on evolve) while preserving directional speed sparks and other fighters. Verified via `node --check`, `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome (`0` console errors, `0` failed requests).

## Cyclic transformation toggle (Form 3 → Base) · 2026-12-22

The transformation input (`KeyT` / `KeyP` / swipe up Stamina) now cycles back to **Base Form (`stage 0`)** from the highest unlocked form across all fighters, preserving energy so players can freely switch forms (`Base → Form 2 → Form 3 → Base → ...`). Button displays **`↑ BASE`** when ready to revert. AI stays in Apex without self-reverting; Form 2 below Form 3 cost does not accidentally drop to Base. Verified via `node --check`, `tests/emperor_luffy_sim.cjs` (`15/15`), and live Chrome (`0` console errors, `0` failed requests) on both **Emperor Luffy** and **Monkey D. Luffy**. See [CHANGELOG.md](CHANGELOG.md).

## Emperor Luffy — Gear 5 (Sun God Nika) [Evolution 2 / Apex] · 2026-12-22

Unlocked and implemented **Gear 5: Sun God Nika** (`stage: 2`, `85 EN`) inside independent fighter **Emperor Luffy** (`id: "emperor_luffy"`, `rig: "emperor_straw"`). Original **Monkey D. Luffy** (`id: "luffy"`) and **Emperor Luffy**'s `Base` + `Gear 4: Boundman` (`stage: 0/1`) remain intact and verified.

- **Appearance**: pure white flame-like wavy hair, white swirling eyebrows, crimson/pink-red ringed eyes, joyful grin/focus/damage expressions, open white short-sleeve shirt with gold buttons, bare chest X-scar, white cuffed shorts, dark brown sandals, back-socketed straw hat, flowing bright purple waist sash/obi, and continuous pure white Hagoromo cloud scarf with lavender-blue underside shading.
- **Battlefield effect**: lightweight Onigashima night sky cross-fade (deep indigo/violet, glowing full moon/sun, drifting fluffy clouds, low white edge puffs) + local wavy rubberized ground waves on bounce/land/block/Bajrang Gun + Bajrang Gun expanding ground warning shadow. Automatically fades back out cleanly on revert/restart/energy depletion.
- **Full moveset**: buoyant idle, figure-8 spinning run, Drums of Liberation rhythmic charge pulse, cartoon squash-dodge, elastic trampoline block, Sky-Grab speed burst, 4-stage `Dawn Whip & Flurry` (`Dawn Snap` → `Whip Backhand` → `Rubber-Hose Slap` → 5-hit `Dawn Gatling`), `Dawn Pistol` (`X` / Slot 1), diagonal sky-lightning **`Gomu Gomu no Kaminari`** (`Slot 2`), `Dawn Gatling` (`Slot 3`, 6-hit), contextual `Gigant Stamp` (`Speed → N2`), `Dawn Rocket` (`N1 → N1 → N2`), `Dawn Cymbal` (air close `N2`), and `222`-tick **`Gomu Gomu no Bajrang Gun`** cinematic (`F`, island-sized black/dark-red Haki fist descending straight from clouds onto enemy, single hit, miss bypass, FX ON/OFF safe, rubber bounce wave).
- **Verified**: `validate_character.mjs` (`0` errors), `node --check`, `tests/emperor_luffy_sim.cjs` (Base + Boundman + Gear 5 all passed), and live Chrome `1280×720` (`0` console errors, `0` failed requests; Studio cards resolve `Gigant Stamp` / `Dawn Rocket` / `Dawn Cymbal` and `ult` / `evolve2` voice cue specs; Kaminari `144 DMG`, Bajrang Gun `394 DMG` with solid sky hold, fluffy Onigashima clouds, draped purple sash, and wavy rubber floor bounce). Physical Android testing and owner review remain open. See [CHANGELOG.md](CHANGELOG.md).

## Emperor Luffy — Gear 4: Boundman review checkpoint · 2026-12-22

Added **Emperor Luffy** (`id: "emperor_luffy"`, `rig: "emperor_straw"`) as an **independent 31st playable fighter**. Original **Monkey D. Luffy** (`id: "luffy"`, `rig: "straw_hat"`) remains completely untouched (separate definition, rig path, stats, forms, and roster slot). **Gear 5: Sun God Nika** (`stage: 2`) is **RESERVED / LOCKED** (`locked: true, available: false, reserved: true`) — neither player nor AI can activate or preview it.

- Base (`stage 0`) safely delegates to Monkey D. Luffy composition without shared mutable data (3-hit combo, Straw Hat silhouette).
- Evolution 1 (`stage 1`, `50 EN`, `0.56s` inflation choreography): **Gear 4: Boundman** — dedicated inflated torso/belly rig, physical X chest scar, Armament Haki limbs & oversized knuckle fists, open red vest, blue shorts with fluffy white cuffs, yellow sash, back-socketed straw hat + cord, dynamic curling white steam ribbons, **visual-only hover offset** (real `f.y` physics & ground shadow stay grounded), 4-stage combo (`Right Piston` → `Left Piston` → `Heavy Compression` → finite 4-hit `Boundman Barrage`), `Gomu Gomu no Kong Gun` (`X` / Slot 1), contextual `Gomu Gomu no Rhino Schneider` (`Speed → N2` / air `N2` / Slot 2), contextual `Gomu Gomu no Leo Bazooka` (`N1 → N1 → N2`), `Gomu Gomu no Kong Organ` (Slot 3; **Culverin** reserved pending owner review), and confirmed-hit `Gomu Gomu no King Kong Gun` (`F`, `204` ticks / `3.4s` cinematic, ground crack decal, FX ON/OFF safe).
- Verified via `validate_character.mjs` (0 errors), `node --check` (10 files), `tests/emperor_luffy_sim.cjs` (15/15 checks passed), and localhost Chrome (`0` console errors, `0` failed requests across Studio + Training Dojo). Physical Android testing, Gear 5 design, and owner decision on **Culverin vs. Kong Organ** remain open. See [CHANGELOG.md](CHANGELOG.md).

## Combat foundation · 2026-12-22

[Seven controls and Luffy pilot](COMBAT_FOUNDATION.md) · [Bindings](PROJECT_CONTEXT.md#current-desktop-bindings) · [Test record](CHANGELOG.md)

All 30 fighters use the new action layout and shared eligibility. The current seven are Stamina, Dodge, Speed, Normal 1, Normal 2, Signature and Final. Swipe Stamina up to evolve. Swipe Signature up or left for the other equipped specials. Earlier descriptions of separate special buttons below are historical.

The original foundation pass covered Luffy and 29 compatibility kits. Later individual reviews supersede those defaults. Cross-roster balance, owner approval and physical Android testing remain open. No APK built.

## Special Effect On/Off toggle · 2026-12-21

Added a persistent **Special Effect: ON / OFF** setting (`localStorage` key `apex_special_effect`, default `ON`) accessible on the Title footer, Pause menu, and bottom HUD `FX` button. When `ON`, `directed_strike` ultimates (`F` / `O`) open the normal fullscreen cinematic window. When `OFF`, no separate window is created: the same ultimate damage, knockback, Doffy cage field, and round KO execute directly on the live arena screen with an on-arena impact burst. Verified in Node simulation and localhost Chrome (`0` console errors, `50/50` requests OK); physical Android touch testing remains open.

## Expansion Phase 2 review

Open [the local motion viewer](reference-review/refinement/index.html) to compare the latest adjustments against the previous visual pass. The samples use the real character rig with controlled state times. The per-fighter picker, versus, pose and ultimate links provide context at game scale. [Refinement notes and testing](CHANGELOG.md#guest-motion-refinement) cover the remaining limits.

30 fighters are registered. The second group of ten has a new visual pass across portraits, previews, combat and cinematics. Open reference-review/visual-pass/index.html locally to see the comparison and poses. The review files stay out of the web build. Owner visual sign-off and physical Android testing are still open. See [the per-fighter notes](CHANGELOG.md#expansion-2-visual-review).


Seven guest fighters received distinct animated visual accents. See CHANGELOG.md for browser test results and the older arcade test limitation.

## Guest pilot · owner review

Twenty fighters are playable (4 built-ins, 5 foundational Gami, 1 bonus, and all 10 local-review guest fighters: Luffy, Zoro, Red-Haired Shanks, Vinsmoke Sanji, Whitebeard, Gol D. Roger, Naruto Uzumaki, Sasuke Uchiha, Madara Uchiha, and Tobi). All 10 guest specs validate with 0 errors and have dedicated procedural rigs, portraits, 5 custom SVG icons each, synthesized Web Audio recipes, 3 evolution stages, and confirmed-hit cinematic ultimates. Zoro and Shanks remain available for owner review. Keep guest identities local pending rights clearance or replacement. See [test evidence](CHANGELOG.md).

## Phase 4 · 2026-12-21

Movement and combat changes are implemented and tested in localhost Chrome. See [the test record](CHANGELOG.md) and [updated controls](PROJECT_CONTEXT.md). Phase 5 has not begun.

- Fixed short taps, combo timing, very early clash outcomes, simultaneous lethal hits, equal-HP timeouts, Arcade progression, high-DPR sizing, empty search rendering and misleading legacy move indicators.
- Keyboard Z now supplements left click. Touch supports analog speed, guard plus a sideways stick flick for dash, and an upward Charge swipe for evolution. Keep one stick and seven buttons.
- Legacy fighters still have only a first special and ultimate. Missing slots are disabled on touch. New moves are Phase 6 work. Studio publication validation, physical phone checks, subjective balance and Android packaging remain open.

## Historical findings before Phase 4

The audit below is retained for reproduction and comparison. Its bugs and test limitations describe the inherited build.

**Handoff baseline · 2026-12-21 · implementation pending approval**

The source contains a playable combat loop and character tools. Browser playability, balance, audio quality and device performance have yet to be verified in this handoff.

## Implemented in source

- Quick Battle against AI, shared-device Versus, Arcade, Training, Tag Relay (2v2), Tournament Cup (4/8 bracket) and Survival Gauntlet (with local best-streak tracking), plus an animated VS Face-Off waiting screen and rotating 20-fighter/5-arena attract title screen. Novice, Rival and Apex difficulty presets. Five arenas identified by spire, foundry, sanctum, harbor and shrine with parallax layers, animated props, drifting petals and fading ground impact decals. Standard rounds last 99 seconds, first to two wins. Training disables the timer, replenishes P1 and protects the dummy from KO.
- Search and tag filters, previews, arena choice, health, guard and energy indicators, action cooldowns, round results, pause and rematch.
- Buffered melee chains with startup, active and recovery windows, knockback, hitstop, guard break, 170 ms parry window, dash, energy charging, transformations, projectiles, ultimates and beam clashes.
- Procedural poses, modular costume parts, portraits, auras, trails, sparks, rings, floating text, flash, camera zoom and shake. Synthesized sounds and recorded voice hooks. No recording assets found.

## Findings and reproduction

| Priority | Evidence | Impact and next check |
|---|---|---|
| High | src/ui.js result handler increments arcadeIndex then calls startSelectedMatch, which unconditionally shuffles and resets it to zero in Arcade. | Win stage one and choose Next Challenger. Expect the original second opponent and 2/5. Code returns to 1/5. Selection text also says four stages although four opponents plus a mirror are created. |
| High | src/engine.js resize caps DPR at 2 while loop divides by uncapped DPR. Simulated 900 × 450 at DPR 3 passed 600 × 300 to the renderer. | Canvas content can shrink and shift away from the HUD. Check centering, complete clears and rotation on a high-density phone. |
| High | Training simulation at full energy left Ignis, Volt, Titan and Kage idle for special2 and special3. Their only special costs 25 and ultimate costs 65. | Help advertises 20/35/55/80 across the roster. Show available moves and actual costs. Preserve existing kits until expansion is approved. |
| Medium | P1 melee is mouse-bound. Touch has no dedicated dash or evolve actions. pipeline/SCHEMA.md lists older keyboard bindings. | Test keyboard-only and touch-only access. Decide bindings or gestures without displacing existing actions. |
| Medium | Timeout uses greater-than-or-equal for P1. A simulated 300 vs 300 HP timeout awarded P1 the round. | Decide a fair tie rule and whether different maximum HP should affect scoring. Current rule compares raw HP. |
| Medium | src/ui.js interpolates the empty search result query into innerHTML. | Display typed text literally. Review Studio and roster text rendering before accepting shared packs. |
| Medium | Studio blueprint checks accepted all ten normalized fighters while CLI requires three specials. Only Kuro Gale has a full spec directory. | Keep compatibility checks distinct from publication readiness. Check the manifest diff after generation. |

## Verification boundary

- Node 24.20.0 parsed all 12 runtime scripts and both pipeline tools with node --check. The Kuro Gale CLI validator reported zero errors. No builder was run.
- Loaded scripts in game order excluding ui.js in Node with simulated animation frames, stub canvas, rendering and audio. In Training all ten entered melee, first special, ultimate and first transformation states. Six entered all three specials. State entry does not prove impact, animation or balance. Timeout and DPR probes are recorded above.
- Arcade findings are from control flow inspection. No browser session, visual review, audio playback, physical device test, performance profile or APK build was performed. No automated test suite, Android wrapper, package manifest or Git history was found in the game folder.

## 2026-12-24 — Boa Hancock visual polish

- Refined `src/boa-hancock-rig.js` with a larger readable silhouette, longer glossy hair, detailed blue eyes and face, visible gold serpent earrings, tailored black-and-white Kuja dress with red V trim, gold shoulder fringe, expanded pink-lined cape, and a clearer skirt crest.
- Added a stronger Pirate Empress visual accent and pose-specific kick trails with fading heart/petal sparks. Existing move identities, timing, hitboxes, costs, cooldowns, and damage values were preserved.
- Verified `node --check src/boa-hancock-rig.js`, the Boa character validator (0 errors), and `node tests/boa_hancock_sim.cjs` (9/9). Opened the local game’s Fighter Studio in Chrome, reviewed Base, Pirate Empress, and Signature preview, and observed no browser console errors.
- Evidence is code/simulation plus a live Studio visual check. Physical Android and mobile touch appearance remain unverified.

## Boa Hancock Final heart projectile - 2026-12-24

Base and Pirate Empress Final cinematics now keep Boa at her cast position and send a visible heart to the opponent. The visual petrification begins on the existing confirmed impact tick. Character spec and generated pack descriptions were synced. Syntax, spec validation (0 errors), and Boa simulation (9/9) passed. Local Training loaded in Chrome, but the available browser interaction could not charge enough energy to view the cinematic; its live appearance remains unverified. Physical Android/touch review remains open.

