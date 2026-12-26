# Changelog

## 2026-12-24 - Sasuke Complete Body Susanoo art

- Added a separate procedural samurai renderer with broad curved wings, interlocking chakra patterns, a shorter vented mask, layered shoulder plates, shaded robes and two detailed katana.
- Refined sword anticipation, elbow motion, blade trails, crescent waves and the Indra's Arrow flight effect. Existing combat values and timing remain unchanged.
- Fighter Studio now offers Samurai design and Original design under Susanoo appearance. The selection is saved locally and shared with the game on the same origin. The original renderer remains available.
- Syntax and spec validation passed, along with 13 Susanoo and 11 Curse Mark Level 2 simulation checks. Reviewed the new and original designs, attack previews and Final in Studio, and Base and Complete Body Susanoo in localhost Training. Physical Android review remains open.

## 2026-12-24 - Itachi Susanoo full body refinement

- Replaced the flat Susanoo silhouette and visible Base figure with an articulated red-orange body, flowing engraved armor, flame crest, one yellow Totsuka sword and a dark crimson spiral Yata Mirror.
- The sword follows the existing attack extension, with different sweep and thrust angles. Guard and shield attacks bring the shield forward. The existing Amaterasu slot gains a brief black flame accent during its evolved cast.
- Preserved the Base drawing and all move definitions, including the existing evolved Yasaka Magatama and Base Amaterasu. Updated the Susanoo portrait and character description.
- Verified rig syntax, character validation and the eight Itachi simulation checks. In localhost Fighter Studio, reviewed Base, Susanoo, guard and Normal 1. In Quick Battle, charged energy and evolved Itachi in the arena. Physical Android touch and performance remain unverified.

## 2026-12-24 - Boa Hancock Final heart projectile correction

- Reworked both Base and Pirate Empress Final previews so Boa remains at her starting position while a formed heart travels toward the opponent; removed the old beam/rush presentation. The heart arrival is synchronized with the existing confirmed-impact tick, where the target's petrification presentation begins. Combat timing, range, costs, damage and hit resolution remain unchanged.
- Updated generated character descriptions and the Boa spec, and extended `tests/boa_hancock_sim.cjs` to assert projectile travel and stationary actor position in both forms.
- Verified rig/character/test syntax, spec validation (0 errors), and Boa simulation (9/9). Local Training loaded in Chrome; the browser interaction could not charge the 80 EN Final, so its live cinematic was not visually verified. No Android or physical touch check was performed.

## 2026-12-24 - Nico Robin size matched to Boa Hancock

- Set Nico Robin's rig scale to the same `1.10` multiplier used by Boa Hancock, removing the prior oversizing while keeping Robin's updated details and form clothing intact.
- Verified the Base and evolved previews against Boa's matching forms in localhost Fighter Studio. `node --check src/nico-robin-rig.js`, Robin simulation (8/8), and Boa simulation (9/9) passed.

## 2026-12-24 - Nico Robin visual refinement

- Refined `src/nico-robin-rig.js` with longer glossy Base hair, face-framing locks, orange forehead glasses, more legible teal eyes, a relaxed neutral stance, a detailed coral wrap and floral side panel, plus a tied Wano updo, red bows, repeated gold haori blossoms, kimono lilies and moving coat lining.
- Rebuilt the `Half-Body Lotus` preview around a clearly dressed translucent giant upper body, readable face and eight articulated blooming arms with petals. Kept the existing move names, timings, damage, costs and two-form progression.
- Updated Robin's visual notes and stance in `pipeline/specs/nico_robin/character.spec.json`. Studio now hides unimplemented form slots, so Robin presents exactly Base and Onigashima Raid.
- Verified `node --check` on the rig and character pack, Nico Robin spec validation (0 errors), and `tests/nico_robin_sim.cjs` (8/8). In localhost Chrome, reviewed the Wano idle and Half-Body Lotus preview and confirmed only two form chips are visible; then selected Robin in Quick Battle, observed her in the arena and triggered her evolution input. No browser console errors were reported. Physical Android review remains open.

## 2026-12-24 - Boa Hancock visual polish

- Refined `src/boa-hancock-rig.js` and documented the look in `pipeline/specs/boa_hancock/character.spec.json`. Added a slightly larger readable silhouette, longer glossy hair, detailed blue eyes and face, visible gold serpent earrings, tailored black-and-white Kuja dress with red V trim, gold shoulder fringe, expanded pink-lined cape, and a clearer skirt crest.
- Added a stronger Pirate Empress visual accent and pose-specific kick trails with fading heart/petal sparks. Existing move identities, timing, hitboxes, costs, cooldowns, and damage values were preserved.
- Verified `node --check src/boa-hancock-rig.js`, the Boa character validator (0 errors), and `node tests/boa_hancock_sim.cjs` (9/9). Opened the local game in Chrome Fighter Studio, reviewed Base, Pirate Empress, and Signature preview, and observed no browser console errors.
- Evidence is code/simulation plus a live Studio visual check. Physical Android and mobile touch appearance remain unverified.


## 2026-12-23 · Android APK Build (`AstralStick-ApexBrawl.apk`, v1.0.0)

Created a clean, zero-dependency, offline Android WebView wrapper in `android/` and built a signed, installable APK (`AstralStick-ApexBrawl.apk`, **0.54 MB**, all 35 current fighters included) with owner approval.

- **Wrapper (`android/AndroidManifest.xml`, `android/src/com/astralstick/apexbrawl/MainActivity.java`, `android/res/`, `android/build_apk.ps1`)**:
  - Targets Android **7.0+ through 16** (`minSdkVersion=24`, `targetSdkVersion=36`), no native `.so` restrictions (ARM64/ARMv7/x86/x86_64), zero permissions, offline `file:///android_asset/index.html`.
  - `sensorLandscape`, immersive fullscreen (legacy + `WindowInsetsController`), notch `SHORT_EDGES`, keep-screen-on, hardware WebView, disabled long-press popup, `onPause` blur reset, Android Back → Pause/Esc.
  - Adaptive vector icon (Android 8+) + Pillow-rendered crisp PNG icons (`mdpi`–`xxxhdpi`).
  - Added `android/build/` to `.gitignore` (`*.apk` and `*.keystore` already ignored).
- **Bug caught & fixed during verification**: Windows `aapt2` wrote backslash ZIP asset paths (`assets/src\ui.js`) that would fail to load on Android; updated `build_apk.ps1` to normalize all ZIP entries to forward slashes (`/`) while preserving `resources.arsc` uncompressed.
- **Verification**: `apksigner verify` passed (**v2 + v3**), `zipalign -c -v 4` passed, `aapt2 dump badging` clean, `82` entries, `60/60` `<script>` tags matched (`0` missing), `0` backslashes, `0` dev/test/`reference-review` leaks. `adb devices` showed no connected device, so real Android install/touch playtesting remains pending.

## 2026-12-23 · Itachi Uchiha (Crow Sovereign) — 35th Fighter (2 Forms, Susanoo & 15s Tsukuyomi)

Local review only. Added `itachi` (`rig: "crimson_crow"`) as the 35th playable fighter with **strictly 2 forms** (`twoFormOnly: true`) and `isFemale: false`. Zero impact on other fighters; preserved 1 Joystick + 7 Action Buttons layout and global zero body afterimages policy.

- **Spec, pack & rig (`pipeline/specs/itachi/character.spec.json`, `src/characters/itachi.js`, `src/itachi-rig.js`, `src/icons.js`, `src/rigs.js`, `src/techniques.js`, `index.html`, `studio.html`)**:
  - Updated `src/characters/index.js` (`31` entries / `35` fighters). Added 5 SVG icons (`itachi_crow`, `itachi_fireball`, `itachi_sharingan`, `totsuka_blade`, `yata_shield`).
  - Dual-form rig: Stage 0 Akatsuki cloak w/ white-outlined crimson clouds, scratched Konoha headband & tear-trough lines; Stage 1 towering `~2.25×` red-orange Susanoo w/ Tengu mask, diamond jewel, Totsuka flame blade + sake gourd, Yata Mirror spiral shield & Base Itachi visible inside.
  - Both Ultimates (`itachi_tsukuyomi` `196t`, `itachi_totsuka` `216t`) reuse a Shanks-style circular cut-in window displaying a **smoothly rotating red-and-black Sharingan emblem** (`drawRotatingSharingan`).
- **Engine & renderer (`src/engine.js`, `src/renderer.js`)**:
  - Added 4 projectile styles (`itachi_fireball`, `amaterasu_flame`, `yasaka_bead`, `yata_wave`), `spawnFireball`, orange `#ea580c` `groundCrack`, Susanoo camera zoom-out (`<= 0.86`), and revert projectile cleanup.
  - Added reusable **15-second Tsukuyomi sky override** (`world.tsukuyomiTimer` / `world.tsukuyomiAlpha`, triggered by `m.tsukuyomi: true`): crimson sky, drifting dark-red clouds, huge white full moon, solid black ground, silhouetted utility poles/power lines & flying black crows; fades back smoothly when expired.
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`31` entries / `35` fighters), `node --check` (8 files), new `tests/itachi_sim.cjs` (`8/8`), updated `tests/nico_robin_sim.cjs` roster assertion (`=== 34` → `>= 34`), and **all 11/11 fighter Node simulation suites passed (`FAILED_COUNT=0`)**. Not yet pushed; pending live Chrome visual check.

## 2026-12-23 · Global Afterimage Removal (All 34 Fighters, All Forms)

Completely removed character body afterimage spawning and rendering across every fighter and every form (Base, Awakened, Apex, and cinematics). Directional speed sparks, Sanji `Sky Walk` wind rings, and `Red Hair's Blitz` crimson target slash sparks are preserved.

- `src/engine.js`: removed both `world.afterimages.push(...)` spawners (main dash/speed/overdrive trail and `Red Hair's Blitz` dash-strike trail).
- `src/renderer.js`: disabled rendering loop over `state.afterimages`.
- `src/sword-rig.js`: removed `Eclipse` cinematic body afterimage loop.
- Updated `tests/shanks_sim.cjs` to assert `w.afterimages.length === 0`.
- Verified: `node --check` (3 files), `Select-String` confirmed `0` remaining `afterimages.push` / `afterimage: true` sites, and all 8 fighter Node simulation suites passed.

## 2026-12-23 · Boa Hancock STONE Duration Balance Patch

Updated Boa Hancock's final petrification (`STONE`) durations in `pipeline/specs/boa_hancock/character.spec.json`, rebuilt `src/characters/boa_hancock.js`, synced `src/boa-hancock-rig.js` cinematic preview timers, and updated `tests/boa_hancock_sim.cjs`:

- Stage 0 Final (`Mero Mero Mellow: Empress Gaze`): `4.0s` → **`2.0s`**
- Stage 1 Sig 3 (`Mero Mero Mellow (Stone Beam)`): `3.0s` → **`1.2s`**
- Stage 1 Final (`Perfume Femur: Empress Petrifaction`): `6.0s` → **`3.2s`**
- Luffy immunity (`characterGroup: "luffy"`), `isFemale: true`, visuals, animations, and rare 10s heart cycle remain unchanged.
- Verified: `validate_character.mjs` (`0` errors), `build_character_js.mjs`, `node --check`, `tests/boa_hancock_sim.cjs` (`9/9`).

## 2026-12-23 · Nico Robin (Devil Child) — 34th Fighter (2 Forms, Half-Body Lotus)

Local review only. Added `nico_robin` (`rig: "hana_bloom"`) as the 34th playable fighter with **strictly 2 forms** (`twoFormOnly: true`) and `isFemale: true`. Zero impact on other fighters; preserved 1 Joystick + 7 Action Buttons layout.

- **Spec, pack & rig (`pipeline/specs/nico_robin/character.spec.json`, `src/characters/nico_robin.js`, `src/nico-robin-rig.js`, `src/icons.js`, `src/rigs.js`, `src/techniques.js`, `src/engine.js`, `index.html`, `studio.html`)**:
  - Updated `src/characters/index.js` (`30` entries / `34` fighters). Added 5 SVG icons (`robin_petal`, `robin_clutch`, `robin_palm`, `robin_stomp`, `robin_lotus`).
  - Dual-form rig: Stage 0 loose hair + orange sunglasses + navy zip top w/ left-chest blue lotus + coral-pink wrap skirt; Stage 1 tied hair + deep crimson bow (no sunglasses) + white/purple lily kimono + maroon/lavender obi + jet-black gold-sakura draped shoulder coat.
  - X-arm bloom stance & sprouted-limb attacks (decoupled from core hurtbox), pink `#f472b6` `groundCrack` decal for `hana_bloom && stage === 1`, and 2 cinematics: `robin_gigantesco` (`192t`) and `robin_lotus` (`216t`, towering translucent half-body Robin w/ closed eyes & 8 lotus-halo arms in magenta-purple & gold petal storm).
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`30` entries / `34` fighters), `node --check` (7 files), new `tests/nico_robin_sim.cjs` (`8/8` passed incl. Sanji refusal & Boa Stone interaction), plus full regressions. Not yet pushed; pending live Chrome visual check.

## 2026-12-23 · Boa Hancock (Pirate Empress) — 33rd Fighter (2 Forms, STONE Status & Never Hit Luffy)

Local review only. Added `boa_hancock` (`rig: "kuja_empress"`) as the 33rd playable fighter with **strictly 2 forms** (`twoFormOnly: true`), `isFemale: true`, engine-wide `STONE` petrification (`3s / 4s / 6s`), and `neverHitLuffy` passive. Zero impact on other fighters; preserved 1 Joystick + 7 Action Buttons layout.

- **Spec, pack & rig (`pipeline/specs/boa_hancock/character.spec.json`, `src/characters/boa_hancock.js`, `src/boa-hancock-rig.js`, `src/icons.js`, `src/rigs.js`, `src/techniques.js`, `index.html`, `studio.html`)**:
  - Updated `src/characters/index.js` (`29` entries / `33` fighters). Added 5 SVG icons (`kuja_kick`, `pistol_kiss`, `slave_arrow`, `mero_beam`, `perfume_femur`).
  - Picture-accurate Kuja Empress rig: glossy jet-black hime-cut hair, gold serpent U-hoop earrings, asymmetric black/white high-slit dress w/ red scalloped trim & gold Kuja sunburst-skull emblems, violet-purple waist dupatta w/ 2 flowing ends, floor-sweeping black shoulder coat w/ pale-pink lining & gold fringed epaulettes.
  - Stage 1 subtle pink aura + **~10-second quiet rare heart cycle** (`cyc < 1.35s` visible, ~8.65s blank). Two cinematics: `boa_empress_gaze` (`192t`, `4s` Stone) and `boa_petrifaction` (`204t`, `6s` Stone).
- **Engine, renderer, schema & validator (`src/engine.js`, `src/renderer.js`, `src/registry.js`, `pipeline/tools/validate_character.mjs`)**:
  - Added `STONE` status (`applyStone`, frozen state, cracked matte-grey overlay in `drawFighter()`, grey pebble shatter on expiry, Luffy immunity).
  - Added `pistol_kiss`, `heart_arrow`, and `mero_beam` projectile renderers & hooks (`spawnHeartOrb`, `fan` `projStyle`, `wave` `stoneDuration`).
  - Added `characterGroup: "luffy"` auto-tag and unified `isChivalryBlocked()` supporting `neverHitLuffy` (0 dmg/kb/stagger/stone/cinematic + flustered blush & floating pink hearts, movement/defense preserved).
  - Added `twoFormOnly: true` support to `validate_character.mjs`.
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`29` entries / `33` fighters), `node --check` (9 files), new `tests/boa_hancock_sim.cjs` (`9/9` passed incl. cross-character Sanji refusal via `isFemale: true`), plus full regressions. Not yet pushed; pending live Chrome visual check.

## 2026-12-23 · Vinsmoke Sanji Complete 3-Form Rebuild & Code of Chivalry

Local review only. Completely replaced the existing `sanji` (`rig: "black_leg"`) implementation using all 10 owner-supplied reference images. Zero impact on other fighters; preserved 1 Joystick + 7 Action Buttons layout and zero-build `<script>` architecture.

- **Spec & generated pack (`pipeline/specs/sanji/character.spec.json`, rebuilt `src/characters/sanji.js`)**:
  - 3 complete forms: `Base` (`0 EN`), `Diable Jambe` (`50 EN`, `6.5 EN/s`), `Ifrit Jambe` (`85 EN`, `9.5 EN/s`) with full stage-specific moveset table, 5 contextual combos (`Sky Walk Lunge Kick`, `Sky Walk Launcher Kick`, `Heavy Kick Cancel`, `Spinning Finisher Kick`, `Counter Heel Strike`), `isFemale: false`, and `traits: { neverHitWomen: true }`.
- **Rebuilt Black-Leg rig (`src/kick-rig.js`, `src/techniques.js`, `src/fighter-polish.js`)**:
  - Unified exact face geometry across all 3 forms (golden-yellow swept hair covering right eye, sharp left eye, spiraled black eyebrow, lit cigarette w/ rising smoke wisp, stubble, black chin goatee).
  - Double-breasted suit w/ 6 gold buttons + gold cuffs (Stage 0/1: black suit, amber shirt, black tie; Stage 2: wine-red/maroon suit `#6b1028`, black shirt, white tie).
  - Strict flame progression: Stage 0 **ZERO fire** outside Ult (`FighterPolish` also suppresses Stage 0 heat sparks); Stage 1 **1 continuous orange-red/gold fire leg** + very subtle body shimmer; Stage 2 **continuous cyan-blue/white-hot flame leg w/ cobalt edges** + blue sparks (`FighterPolish` switched to `#38bdf8`/`#e0faff`).
  - Added handstand spinning `Party Table Kick Course` pose, drill/comet/jarret kick poses, Option A/B chivalry refusal poses (pink heart-eyes + floating hearts), and 3 dedicated cinematics (`kiln` `176t`, `sanji_flambage_drill` `196t`, `sanji_ifrit_drill` `216t`).
- **Engine & registry (`src/registry.js`, `src/engine.js`)**:
  - Added `def.isFemale = Boolean(def.isFemale)` default and data-driven `isChivalryBlocked()` + `triggerChivalryRefusal()` guards in `queueHit`, `startAttack`, `startSpecial`, and `startUlt`.
  - Enabled forward movement decay (`Math.pow(0.42, dt)`) on `black_leg` `blade_arc` specials + `ult` drill rush (`!world.shot`), `Sky Walk` white wind rings on `speed`, and blue `#38bdf8` `groundCrack` decal for Stage 2 finishers.
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` entries / `32` fighters), `node --check` (6 files), new `tests/sanji_sim.cjs` (`8/8` passed: forward translation `Brochette=192.9`, `BienCuit=203.4`, `Jarret=250.4`, strict flame rules, 3 cinematics hit once & miss bypass, chivalry blocking ALL 6 offensive inputs with Option A/B reactions), plus regressions. Not yet pushed; pending live Chrome visual check.

## 2026-12-23 · Red-Haired Shanks Attack Upgrade & Contextual Combos

Local review only. Strictly preserved Shanks' appearance (`SaberRig`), base stats, aura styles (`wind` / `wind_vortex` / `apex_storm`), all 3 evolution stages (`Base`, `Still Edge`, `King Tide`), and the `84`-tick `meridian` cinematic (`release: 46, impact: 58, return: 72`, `dmg: 278`, `reach: 450/510`, `guardDmg: 52`, `kbX: 740, kbY: -230`).

- **Final Move rename (`pipeline/specs/shanks/character.spec.json`, rebuilt `src/characters/shanks.js`)**: `Red Meridian` → **`Divine Departure`** (display name, HUD label, move cards, and cinematic banner updated automatically; `id: "red_meridian"` and `cinematic.style: "meridian"` untouched).
- **Normal 1 & Custom Normal 2 (`pipeline/specs/shanks/character.spec.json`, `src/saber-rig.js`, `src/engine.js`)**:
  - Refined 3-hit chain names & VFX: **`Gryphon Quick Draw`** (white-red steel trail) → **`Conqueror's Piercing Thrust`** (golden-crimson `#ff2244`/`#ffe08d` tip spark) → **`Crimson Horizon Sweep`**.
  - Added custom Heavy **`Gryphon Fang`** (`fang` overhead downward cleave pose, black-crimson edge, `guardDmg: 28`, small crimson `#ff2244` `groundCrack` decal).
- **Signatures (`Slots 1–3`)**:
  - **`Gryphon Flash`** (`quiet_point`, `step: 220`, Stage 1/2 startup scaling preserved, `hitstop: 0.068`, sharp crimson-black blade-path lightning streak).
  - **`Red Hair's Blitz`** (`scarlet_passage`, `speed: 1120` dash-through i-frames, crisp cape afterimages + diagonal crimson/gold target slash sparks).
  - **`Conqueror's Haki Burst`** (`stillwater`, `reach: 245/280`, `guardDmg: 42/56`, enhanced concentric red-black radial shockwave rings).
- **5 Contextual Combos**: `Speed → N1` **`Gryphon Lunge Cut`**, `Speed → N2` **`Falling Crimson Fang`**, `N1 → N2` **`Haki Guard-Break`**, `N1×2 → N2` **`Sovereign Launcher`**, `Dodge → N2` **`Future Sight Counter`**.
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` entries / `32` fighters), `node --check` (3 files), new `tests/shanks_sim.cjs` (`7/7` passed), plus `king_of_hell_zoro_sim.cjs` (`11/11`) and `sasuke_susanoo_sim.cjs` (`13/13`). Not yet pushed; pending live Chrome visual check.

## 2026-12-23 · King of Hell Zoro Visual Polish (Scabbards, Exact Stage 1 Outfit, Shanks-Style Stage 2 Haki)

Refined `king_of_hell_zoro` based on owner screenshots. Zero changes to Shanks (`src/saber-rig.js`, `src/characters/shanks.js`, `src/rigs.js`) or original `Roronoa Zoro` (`src/sword-rig.js`, `src/characters/zoro.js`).

- **Base Form (`Stage 0`) waist scabbards (`src/king-of-hell-zoro-rig.js`)**: moved 3 fanned scabbards (`#261936`, `#ce314b`, `#fff7da`) in front of the black pants/sash at the waist. Holding 1 sword shows **2 full sheathed swords** (gold guards + wrapped hilts + pommels) and **1 empty white open scabbard cap**; during Final Move (2 swords drawn), white & red show empty caps while black remains sheathed.
- **Stage 1 (`Timeskip / Haki Awakened`) exact Roronoa Zoro match (`src/king-of-hell-zoro-rig.js`, `pipeline/specs/king_of_hell_zoro/character.spec.json`, rebuilt `src/characters/king_of_hell_zoro.js`)**: fixed missing `{ sash, robe, cloak }` keys that caused `SwordRig` to render solid black instead of white robe (`#faf8ee`), emerald sash (`#149451`), and dark green cloak (`#14543a`). Switched `auraOverride` to clean `wind` / `4` streaks (`sparks: false`) and removed idle radial glow & Haki arcs — Haki only flashes during `cinematicStage1`.
- **Stage 2 (`King of Hell`) Shanks-style Haki (`src/king-of-hell-zoro-rig.js`)**: kept purple aura & green hellfire flames intact; replaced thick blunt `drawHakiArc()` elbows with 6-segment golden-angle razor bolts modeled directly on Shanks' `FighterRigs.pressure` (`#1c0b21` outer + thin `#ff2244` inner + `#ffe08d` tip spark), slightly longer (`92px` idle / `124px` Ult vs Shanks' `~69px`) and calmer (`rate = 15`).
- **Verification**: `validate_character.mjs` (`0` errors), `build_character_js.mjs` (`28` entries), `node --check`, `tests/king_of_hell_zoro_sim.cjs` (`11/11`). Not yet pushed; pending owner visual check at `http://127.0.0.1:8081/`.

## 2026-12-23 · King of Hell Zoro (`king_of_hell_zoro`) — Independent 32nd Fighter

Local review only. Preserved existing `Roronoa Zoro` (`id: "zoro"`, `src/sword-rig.js`, `src/characters/zoro.js`), `luffy`, `emperor_luffy`, `naruto`, and `sasuke` untouched. Zero-build classic `<script>` architecture and 1 Joystick + 7 Action Buttons layout preserved.

- **New fighter spec, generated pack & custom rig**:
  - Added `pipeline/specs/king_of_hell_zoro/character.spec.json`, generated `src/characters/king_of_hell_zoro.js`, and updated `src/characters/index.js` (`28` manifest entries / `32` fighters total).
  - Added `src/king-of-hell-zoro-rig.js` (`KingOfHellZoroRig`) with `basePortrait()`, `kohPortrait()`, `drawBase()` (pre-timeskip white henley, green ribbed haramaki, 3 gold earrings on left ear, no eye scar, 3 sheathed hip katanas, bicep bandana moving to head ONLY in Ult, `1 → 2` swords), Stage 1 non-mutating reuse of `SwordRig` (forced `stage: 0` visual + subtle green aura & light black-red Haki sparks, `jawDraw`/`unsheathed` pinned so **exact 2 swords** draw normally and **3 swords** ONLY in Ult, plus empty-pose fallback guard for headless callers), `drawKingOfHell()` (shirtless chest scar, permanent head bandana w/ glowing crimson horizontal eye glint, dropped navy kimono over red sash & teal haramaki, 3 permanent hellfire blades: Wado Ichimonji mouth / Enma right / Sandai Kitetsu left, heavy black-crimson Conqueror's Haki arcs, purple/magenta aura bursts), and 3 dedicated cinematics (`koh_stage0` `180t`, `koh_stage1` `196t`, `koh_damn` `216t`).
- **Engine, renderer, icons & wiring**:
  - Wired `"king_of_hell"` into `src/rigs.js` (`portrait`, `pose`, `draw`, `advance`, `TIP_RIGS`), `src/techniques.js` (`koh_stage0`, `koh_stage1`, `koh_damn`), `index.html`, and `studio.html`.
  - Added 7 SVG icons (`koh_blade`, `koh_wave_blue`, `koh_wave_green`, `koh_wave_purple`, `koh_dragon`, `koh_hellfire`, `koh_damn`) in `src/icons.js`.
  - Added `koh_wave_blue`, `koh_wave_green`, and `koh_wave_purple` wave projectile renderers in `src/renderer.js`.
  - In `src/engine.js`: fixed `Space` / `special3` forward movement (`Math.pow(0.42, dt)` velocity decay for `king_of_hell` `blade_arc` specials + `380` fallback + `420` `ult` rush when `!world.shot`), enabled green `#4ade80` `groundCrack` decal for `king_of_hell && stage === 2`, suppressed evolved afterimages for Stages 1 & 2, and cleared `koh_wave_*` projectiles on `↑ BASE` revert.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors`.
  - `build_character_js.mjs`: built `src/characters/king_of_hell_zoro.js`, updated `src/characters/index.js` (`28` entries / `32` fighters).
  - `node --check`: passed on all 8 modified/new JS files.
  - `tests/king_of_hell_zoro_sim.cjs`: `11/11` passed (`Space/special3` forward dx: `s0=171.6`, `s1=179.8`, `s2=212.5`; all 3 stages × 15 states × 2 facings finite; exact bandana & blade-count rules; 3 cinematics hit once & bypass on miss; `Purgatory Slam` green `groundCrack`; zero evolved afterimages; `↑ BASE` revert cleanup).
  - Regressions: `sasuke_susanoo_sim.cjs` (`13/13`), `sasuke_cm2_sim.cjs` (`11/11`), `naruto_kurama_sim.cjs` (`13/13`), `naruto_six_paths_sim.cjs` (`9/9`); updated `tests/emperor_luffy_sim.cjs` line 141 roster assertion (`=== 31` → `>= 31`) and re-ran.
  - `http://127.0.0.1:8081/` returned HTTP `200`.
- **Pending / honest status**: procedural rigs/icons, `synthesized_recipe` SFX, `spec_only` voice cues. Live Chrome visual inspection for `king_of_hell_zoro`, Playwright CLI tests (`playwright` missing), physical Android touch/perf testing, and recorded voice lines remain open.

## 2026-12-22 · Sasuke Uchiha — Base Form Visual & Lightning VFX Upgrade

Local review only. Preserved Sasuke `Curse Mark Level 2` (`stage: 1`), `Complete Body Susanoo` (`stage: 2`), `naruto`, `luffy`, and `emperor_luffy` intact. No frame timing or hitbox changes to Base Sasuke.

- **Base Sasuke silhouette, outfit & portrait (`src/sasuke-rig.js`)**:
  - Updated palette to cool medium slate-grey high popped collar zip shirt (`#8e919d` / `#6b6e7b`), dark blue-black hair (`#1c2335` / `#101421`), layered dark slate-blue waist cloth (`#404d6e` / `#2d3752`), thick twisted braided purple rope belt (`#7b5e96` / `#a88bc4`) with diagonal braid marks & swaying twin ends, matte charcoal forearm guards (exposing bare biceps), navy/charcoal mid-calf pants into olive-grey shin wraps & open-toe sandals.
  - Replaced off-center hair clump with symmetrical sharp angular blue-black spikes fanning evenly behind the head plus two distinct long jagged cheek-framing bangs.
  - Added War Arc heterochromatic eyes (**crimson-red Sharingan** + **purple Rinnegan**), sharpened calm jawline, crisp vertical shirt zipper, prominent **red-and-white Uchiha fan crest** (`drawUchihaCrest()`), diagonally strapped matte-black Kusanagi scabbard, subtle idle cyan/violet chakra sparks, and upgraded Base `portrait()` SVG.
  - Wrapped Base `draw()` in `ctx.save()` / `ctx.restore()` and fixed Base `cinematic()` to render `stage: 0` (Base Sasuke in front of the violet Susanoo ribcage) instead of `stage: 2` (`Complete Body Susanoo`).
- **Lightning & sword VFX (`src/sasuke-rig.js`, `src/renderer.js`, `src/engine.js`)**:
  - Added sleek white-blue metallic steel slash arcs on Base Kusanagi combo.
  - Upgraded Base **Chidori** to reuse `drawChidoriBlue()` (white-hot core + branching electric cyan-blue lightning bolts).
  - Added **`drawPurpleChidori()`** (dense web of branching deep-violet & white-core arcs) on `amaterasu` + purple electric hit flash.
  - Added **`drawSkyLightningBolt()`** (jagged downward-forking cyan-blue **Kirin** sky lightning bolt) rendered on Base Final impact both in-arena (`sky_lightning` effect in `renderer.js` / `engine.js`) and inside Base `cinematic()`.
- **Verification**:
  - `node --check`: passed on `sasuke-rig.js`, `renderer.js`, `engine.js`.
  - `tests/sasuke_cm2_sim.cjs`: `11/11` passed (updated stage 2 name assertion `"Violet Ward"` → `"Complete Body Susanoo"` to match live roster).
  - `tests/sasuke_susanoo_sim.cjs`: `12/12` passed; `naruto_six_paths_sim.cjs`: `9/9`; `naruto_kurama_sim.cjs`: `13/13`; `emperor_luffy_sim.cjs`: `15/15`.
  - Live Chrome (`http://127.0.0.1:8080/`, `0` console errors, `0` failed requests across `50/50` requests): verified Fighter Select P1 preview card, Training Dojo idle + HUD portrait, `Z×3` Kusanagi combo, `R` cyan-blue Chidori, `Space` deep-violet Purple Chidori (`153 DMG`), `F` Base `Susanoo Sentinel` + Kirin sky lightning bolt (`275 DMG`), `T` CM2, `T` Complete Body Susanoo, and clean revert to Base.
- **Pending**: `tests/combat.cjs` blocked locally (`playwright` missing); physical Android touch/perf testing and recorded voice lines remain open.


## 2026-12-22 · Sasuke Uchiha — Curse Mark Level 2 (CM2) [Evolution 1 / Awk]

Local review only. Preserved Sasuke `Base` (`stage: 0`), `Violet Ward` (`stage: 2` / Susanoo), `naruto`, `luffy`, and `emperor_luffy` intact.

- **New CM2 rig, hand-wings & cinematic (`src/sasuke-rig.js`)**:
  - Added `cm2Portrait()` SVG, `drawHandWing()` (muscular grey-tan clawed hand-shaped wings with splayed talons, webbed membranes, inner palm cel-shading & bony spikes; dynamic `idle`/`flare`/`cocoon`/`slam`/`cup` poses), `drawChidoriBlue()`, `drawOnyxChidori()`, `poseCM2()`, `drawCM2()`, and `cinematicCM2()` (`216` ticks / `3.6s`).
  - Matches all 7 supplied references: pale grey-brown mutated skin, wild long slate-blue spiky hair flaring past shoulders, bold black 4-point star/cross across the nose bridge, dark purple-black lips, pitch-black sclera + glowing crimson-red 3-tomoe Sharingan eyes, shirtless torso, dark olive-grey fingerless sleeves & lower-leg guards, black pants, layered white & slate-blue waist cloth with thick braided purple rope belt, and diagonally strapped black Sword of Kusanagi (moves cleanly with torso rotation; kept sheathed in CM2 while Base & Violet Ward keep their original draw/slash logic).
  - Implemented `charge` **Curse Mark Surge** (flared wings + black/white lightning + dark purple wisps), `block` **Hand-Wing Cocoon Shield** (both massive clawed wings wrapped tightly across torso), `guardbreak` wing fling, **`N1×3` Giant Hand-Wing Slam**, **Blue Chidori** (`X`), **Onyx Chidori** (`R`, violent ink-black/white lightning tendrils + dark screen flash), and **`Twin-Wing Giant Chidori`** cinematic (`F`, slanted anime cut-in eye banner with 3-tomoe Sharingan + nose star, both hand-wings cupping colossal Chidori, radial black/white/cyan shockwave & rock debris).
- **Spec, icons, hooks & contextual scoping**:
  - `src/engine.js`: added `maxStage ?? 99` checks on all 5 contextual combo slots so CM2 routes apply **strictly to `stage === 1`**, plus Hand-Wing Cocoon white-grey guard sparks, CM2 Curse Mark Surge charge wisps/sparks, and Blue/Onyx Chidori impact bursts.
  - `src/renderer.js`: skipped generic `electric` body aura when `lightning_blade && stage === 1`.
  - `src/techniques.js`: routed `track.style === "cm2_twin_wing"` to `SasukeRig.cinematicCM2`.
  - `src/icons.js`: added 6 CM2 SVG icons (`cm2_claw`, `cm2_wing_slam`, `cm2_chidori_blue`, `cm2_chidori_onyx`, `cm2_wing_counter`, `cm2_twin_wing`).
  - `pipeline/specs/sasuke/character.spec.json` & rebuilt `src/characters/sasuke.js`: updated `evolutions[1]` to **`Curse Mark Level 2`** (`50 EN`, `6.5 EN/s` drain, `1.18×` ATK) with all 10 exact combo-table moves.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`; `build_character_js.mjs`: `27` manifest entries (`31` fighters).
  - `node --check`: passed on all 6 edited JS files.
  - `tests/sasuke_cm2_sim.cjs` (new): `11/11` passed covering Base & Violet Ward preservation, CM2 evolution, portrait, 16 states × 2 facings, all 10 combo-table rows, Onyx Chidori, `216`-tick Twin-Wing Giant Chidori (single hit, miss bypass, clean return), and cyclic revert.
  - Regression sims: `naruto_six_paths_sim.cjs` (`9/9`), `naruto_kurama_sim.cjs` (`13/13`), `emperor_luffy_sim.cjs` (`15/15`).
  - Live Chrome (`http://127.0.0.1:8080/`, `0` console errors, `0` failed requests across `50/50` requests): verified Fighter Select Awk preview, idle CM2 + dynamic HUD portrait, `Q` Curse Mark Surge, `E` Hand-Wing Cocoon Shield, `Z×3` combo, `X` Blue Chidori, `R` Onyx Chidori, `F` Twin-Wing Giant Chidori (cut-in + cupping slam), `T` Violet Ward untouched, and `T` clean revert back to Base Sasuke.
- **Pending**: `tests/combat.cjs` blocked locally (`playwright` missing); physical Android touch/perf testing and recorded voice lines remain open.


## 2026-12-22 · Zoro sword combat

- Added Zoro's dedicated single-blade normal routes, Rising Keel and Rift Cleaver, two new icons, Web Audio recipes and form-specific Reed Draw. Kept both secondary techniques. Updated the Eclipse director, blade paths, hand positions, planted and aerial poses. See [the kit and timings](COMBAT_FOUNDATION.md#zoro-sword-combat).
- Ran Chrome 159.0.8154.113 on a loopback Python server with Playwright. Both `tests/zoro-combat.cjs` and `tests/zoro.cjs` passed. Controlled browser frames covered four normal routes per form, P2, guard, whiff, Speed, airborne pose, evolution, Signature costs, draws and interrupts. Across 24 Final cases (3 forms × FX on/off × hit/guard/dodge/miss), the hit tick, damage, pause, cleanup and return passed. Also checked restart from a shot. The test now reads the fresh fighter on restart.
- Played Training using Chrome touch emulation at 900×450, checked the stage cards and playback in Fighter Studio and measured nonzero Web Audio during Eclipse. Reviewed local captures under `reference-review/zoro-combat/`. Adjusted the close-up to clear the face and ground, then reran. The existing test also exercised 1280×720 Versus and 900×450 DPR 2 touch.
- Browser regressions `tests/combat.cjs`, `tests/phase4.cjs` and `tests/luffy.cjs` passed in the working tree with concurrent roster edits. Coverage included Quick Battle, Versus, Training, Tag, Tournament, Survival, mouse, multitouch, rotation and Studio. Local static checks passed on 73 scripts and 22 specs, including source-to-runtime field comparison for Zoro. Script counts reflect the workspace at test time. No physical Android test, voice recording, full matchup balance pass or release approval.

## 2026-12-22 · Naruto Uzumaki — Kurama Mode Visual & VFX Enhancement [Evolution 2 / Apex]

Local review only. Preserved Naruto `Base` (`stage: 0`), `Six Paths Sage Mode` (`stage: 1`), `luffy`, and `emperor_luffy` intact.

- **Kurama Mode rig, tails & portrait (`src/naruto-rig.js`)**:
  - Upgraded `kuramaPortrait()` SVG with sweeping curved black-striped flame tails, tall curved pointed fox ears, cheek fur tufts, shoulder ring seals, and black nose.
  - Upgraded `drawKurama()` (`~2.4×` height) to **9 broad sweeping curved flame-plume tails** with soft fiery orange-red halo, yellow-gold body gradient, and bold curved matte-black center stripes; added rising chakra wisps, athletic tapered torso with solid black stomach seal ring + radiating leg/ankle/collarbone/shoulder/wrist seal markings, 4-toed clawed feet & 3-clawed hands, tall swept pointed fox ears, cheek fur tufts, nose, layered fangs, and pulsing warning ring around jaw-charged Bijūdama.
  - Upgraded `block` **9-Tail Flame Shield** to pull **4 broad curved tails** forward behind a curved yellow-orange barrier arc.
  - Upgraded `nineRasenHold` to render **9 pulsing electric cyan-blue `drawRasengan()` orbs + recognizable mini golden Naruto chakra silhouettes** at every tail tip.
  - Upgraded `cinematicKurama()` with **inward wind suction streaks** during charge, **blazing yellow-white beam bordered by angled crimson shock streaks**, **spiraling white wind vortex rings**, and **sharp angular rock debris with glowing yellow cracks**.
- **Tailed Beast Bomb, aura cleanup & heavy feel (`src/renderer.js`, `src/engine.js`)**:
  - Upgraded `beast_bomb` projectile to a **blazing molten-gold / fiery orange-white energy orb** with incandescent white-hot tilted equator ring and swirling molten bands.
  - Skipped generic small `apex_storm` aura in `drawAura()` for `wind_clone && stage === 2` so Kurama's bespoke towering flame halo stays clean.
  - Added lightweight **Kurama Roar** charge ring pulses (`Q`) and heavy-stride micro-shake + fiery orange dust sparks on ground `run`.
- **Verification**:
  - `node --check`: passed on `naruto-rig.js`, `renderer.js`, `engine.js`.
  - `tests/naruto_kurama_sim.cjs`: `11/11` passed; `tests/naruto_six_paths_sim.cjs`: `9/9` passed; `tests/emperor_luffy_sim.cjs`: `15/15` passed.
  - Live Chrome (`http://127.0.0.1:8081/?cb=kurv2`, `0` console errors, `0` failed requests across `50/50` requests): verified Fighter Select Apex preview, Six Paths Phase 1 eye cut-in banner (now cleanly on top of fighters), Kurama idle + zoomed-out camera + dynamic Kurama HUD portrait, `E` 4-tail Flame Shield, `X` jaw-charge + molten `beast_bomb` (`143 DMG`), `Space` Nine-Tail Rasengan windup (all 9 orbs + mini Naruto silhouettes) & converging volley (`198 DMG` / 6 hits), `F` Super Tailed Beast Bomb Beam charge + blast (`445 DMG`), and clean `T` revert back to Base Form.
- **Pending / Minor notes**:
  - Fighter Select P1 preview box slightly crops the very top tip of Kurama's tall ears/tails (`step_134.png`).
  - `tests/combat.cjs` blocked locally (`playwright` missing). Physical Android touch/perf testing and recorded voice lines remain open.


## 2026-12-22 · Naruto Uzumaki — Six Paths Sage Mode Visual Polish & HUD Portrait Fix

Local review only. Preserved Naruto `Base` (`stage: 0`), `Kurama Mode` (`stage: 2`), `luffy`, and `emperor_luffy` intact.

- **Six Paths rig & silhouette polish (`src/naruto-rig.js`)**:
  - Added dark matte-black inner collar/coat lining, layered soft orange-gold ambient aura & rising chakra embers (Android-safe radial gradients/strokes, no `ctx.filter`), 6 comma/tomoe (`9`-shaped) golden chest magatama (`drawMagatama()`), glowing open oval abdominal seal, left-sleeve black/yellow ring crest with shoulder bars, headband Konoha spiral emblem (`drawSpiralPlateEmblem()`), tapered glowing headband ribbons, expressive mouths (calm grin / shouting / tense), and open-toe glowing yellow-orange ninja sandals.
  - Balanced the 6 matte-black Truth-Seeking Orbs with warm orange-gold bloom and moved the resting primary black rod diagonally behind the torso/head during `idle`/`victory` so it never cuts across the face.
  - Added `drawRasengan()` (bright white-hot core, cyan-blue radial body, 5 swirling threads, escaping wind wisps) and shared `drawRasenshuriken()` (4 broad curved glowing cyan-white wind blades + dense core, optional Truth-Seeking ring infusion).
  - Upgraded `cinematicSixPaths()` with kinetic sky lines, inward-converging Truth-Seeking Orb streams, and a slanted full-bleed anime cross-eye cut-in banner drawn cleanly over the fighters (`0..44` ticks).
  - Adjusted raised cast arm clearance on `shuriken` / `cinematic` poses; suppressed embers/glow/orbs on `_afterimage` copies for crisp speed afterimages.
- **Renderer, engine & HUD sync (`src/renderer.js`, `src/engine.js`, `src/ui.js`)**:
  - Reused `NarutoRig.drawRasenshuriken()` for `wind_disc` projectiles, `NarutoRig.drawRasengan()` for `tail_rasengan`, upgraded `tso_orb` bloom and `wind_vortex` detonation, and skipped generic blue `wind_vortex` body aura while in Six Paths (`stage === 1`).
  - Added cyan Rasengan impact shockwave rings and extra Rasenshuriken hit particles/rings; fixed an accidentally dropped `if (move.spawnOrbs ...)` guard and tagged afterimages with `_afterimage: true`.
  - Fixed `src/ui.js` so `#p1-portrait` / `#p2-portrait` stay synced on every evolution, revert, and Tag Relay swap via `dataset.portraitKey`.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`
  - `node --check`: passed on `naruto-rig.js`, `renderer.js`, `engine.js`, `ui.js`.
  - `tests/naruto_six_paths_sim.cjs`: `9/9` passed; `tests/naruto_kurama_sim.cjs`: `11/11` passed; `tests/emperor_luffy_sim.cjs`: `15/15` passed.
  - Live Chrome (`http://127.0.0.1:8081/?cb=sp6v2` and `?cb=sp6v3`, `0` console errors, `0` failed requests across `50/50` requests): verified Fighter Select Awk preview, Fighter Studio, Training Dojo Six Paths idle/combo/Rasengan/guard orb shield/TSO launch (`214 DMG`)/Rasenshuriken (`183 DMG`)/Ult (`346 DMG`), Kurama Mode evolution, and dynamic top-left HUD portrait switching.
- **Pending / Follow-ups**:
  - Final `cinematicSixPaths` Phase 1 eye cut-in layer-order reorder (moved on top of fighters with clean gradient) passed Node syntax & sim checks; needs one quick visual glance after hard reload.
  - `studio.html?fighter=naruto` query param does not yet auto-select Naruto (defaults to `KUROGAMI`).
  - `tests/combat.cjs` blocked (`MODULE_NOT_FOUND: 'playwright'`). Physical Android testing and recorded voice lines remain open.


## 2026-12-22 · Removed body afterimages from Sasuke CM2 & Complete Body Susanoo

- Extended `noAfterimage` and evolve-time `world.afterimages` purge in `src/engine.js` to include `f.def.rig === "lightning_blade" && f.stage >= 1` (Curse Mark Level 2 & Complete Body Susanoo), matching Emperor Luffy Gear 4 & 5 and Naruto Six Paths & Kurama Mode. Directional speed sparks and Base Sasuke remain unchanged.
- Added check 13 in `tests/sasuke_susanoo_sim.cjs` (`0` slot-0 afterimages across run/dash/speed for both stages).
- **Verified**: `node --check src/engine.js`, `tests/sasuke_susanoo_sim.cjs` (`13/13`), `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/emperor_luffy_sim.cjs` (`15/15`). Live Chrome visual check remains pending.

## 2026-12-22 · Naruto Uzumaki — Base Form (Shippuden) Visual Upgrade & 4 Elemental Rasengans

Local review only. Preserved **Six Paths Sage Mode** (`stage: 1`), **Kurama Mode** (`stage: 2`), `sasuke`, `luffy`, and `emperor_luffy` intact.

- **Shippuden Base visual & portrait upgrade (`src/naruto-rig.js`)**:
  - Updated palette (`#f8e448` hair, `#232329` black, `#f17720` orange), symmetrical spiky hair fanning upward/outward, black headband w/ silver Konoha leaf plate & side rivets, sky-blue eyes w/ white sclera, 3 bold cheek whiskers, trailing black headband ribbons (`ribbonLag`), high popped black collar + black upper chest/sleeves/waistband + bright orange torso panels + silver vertical center zipper, **mandatory circular silver-grey Uzumaki spiral emblem on upper left sleeve**, mid-calf orange pants, right-thigh white bandage wrap + kunai holster pouch, hip pouch, and open-toe shin-high ninja sandals. Upgraded `portrait()` SVG to match.
- **All 4 Elemental Rasengans + 3-Naruto Final Move (`src/naruto-rig.js`, `src/engine.js`, `src/renderer.js`, `src/icons.js`, `pipeline/specs/naruto/character.spec.json`, `src/characters/naruto.js`)**:
  - Added `drawWaterRasengan()`, `drawLightningRasengan()`, `water_rasengan` projectile renderer, smoke-puff `poof` particles on Base Naruto `dash`, and 4 SVG icons (`base_rasengan`, `base_water_rasen`, `base_lightning_rasen`, `base_triple_rasen`).
  - Configured Base-only `evolutions[0].moveOverrides`: `Shinobi Jab` (`N1`) → `Spinning Kick` (`N1×2`) → **`Normal Rasengan`** (`N1×3`), **`Water Rasengan`** (`N2`, aqua vortex push projectile), **`Lightning Rasengan`** (`N1 → N2`, branching cyan-blue lightning + high guard dmg `34`), **`Wind Style: Rasenshuriken`** (`Signature`, 4-bladed shuriken).
  - Replaced Base `ult` with **`Triple-Clone Giant Wind Style Rasengan`** (`216` ticks / `3.6s`, `312 DMG`): **EXACTLY 3 Narutos** (1 Main center + 2 visual-only flanking Shadow Clones left & right channeling blue-white chakra streams into Main Naruto's colossal overhead Wind Style Rasengan), smoke-puff spawn/vanish, zero Kurama, supported in both **FX ON** cinematic and **FX OFF** live arena.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`; `build_character_js.mjs`: `27` manifest entries.
  - `node --check`: passed on `engine.js`, `renderer.js`, `icons.js`, `naruto-rig.js`, `characters/naruto.js`.
  - Node simulations: `tests/naruto_kurama_sim.cjs` (`13/13` — updated check 13 verifies upgraded portrait, 15 states × 2 facings, combo chain, Water Rasengan projectile, Lightning Rasengan, and EXACTLY 3 Narutos in FX ON & FX OFF), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/sasuke_susanoo_sim.cjs` (`12/12`), `tests/emperor_luffy_sim.cjs` (`15/15`).
- **Pending**: live Chrome visual check, Playwright CLI, physical Android touch/perf testing, and recorded voice lines.

## 2026-12-22 · Sasuke Uchiha — Complete Body Susanoo (Perfect Susanoo) [Evolution 2 / Apex]

Local review only. Preserved Sasuke `Base` (`stage: 0`), **`Curse Mark Level 2`** (`stage: 1`), `naruto`, `luffy`, and `emperor_luffy` intact. Spelling verified as **`Susanoo`** across UI/spec/code. No Android build or public distribution.

- **New Perfect Susanoo rig & Indra's Arrow cinematic (`src/sasuke-rig.js`)**:
  - Added `susanooPortrait()` SVG, `poseSusanoo()`, `drawSusanoo()`, and `cinematicSusanoo()` (`216` ticks / `3.6s`).
  - Matches all 5 supplied reference images at `~2.25×` towering scale (Kurama Mode parity): translucent violet/amethyst/lavender armor w/ white-lilac highlights & rising embers, swept-back spiky crest, diamond forehead jewel, long-nosed Tengu mask w/ glowing red-orange eyes & cheek plates, grid-plate `sode` pauldrons, crossed collar robes, braided waist sash, pleated hakama armor, shin guards, curved-toe samurai footwear, colossal feathered wings w/ layered shingle scales & clawed upper crests, dual curved chakra katanas w/ flame-shaped `tsuba`, **Wing-Wall Guard** on `block`, and **Kagutsuchi Bow** engulfed in writhing jet-black Amaterasu flames on `sus_bow`.
- **Engine, combat, renderer, techniques, icons & spec**:
  - `src/combat.js` & `src/engine.js`: enabled per-evolution `moveOverrides` contextual hooks so Stage 2 Susanoo never collides with Stage 1 CM2 (`minStage: 1, maxStage: 1`); added `spawnSusanooWave` (`susanoo_wave` / `amaterasu_wave`), `groundCrack` purple decals for `X-Cross Slam` & `Meteor Cleave`, Amaterasu impact burst, giant-form camera zoom-out (`0.84`) covering both `wind_clone` & `lightning_blade` stage `2`, and owner projectile cleanup on revert to Base.
  - `src/renderer.js`: added `amaterasu_arrow`, `susanoo_wave`, and `amaterasu_wave` projectile renderers.
  - `src/techniques.js`: routed `track.style === "indra_arrow"` to `SasukeRig.cinematicSusanoo`.
  - `src/icons.js`: added 5 SVG icons (`sus_katana`, `sus_wave`, `sus_amaterasu_wave`, `sus_bow`, `sus_indra`).
  - `pipeline/specs/sasuke/character.spec.json` & rebuilt `src/characters/sasuke.js`: replaced `evolutions[2]` (`Violet Ward`) with **`Complete Body Susanoo`** (`85 EN`, `9.5 EN/s`, `1.28×` ATK) covering all 10 combo-table rows and `evolve2` voice cue spec (`spec_only`).
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`; `build_character_js.mjs`: `27` manifest entries.
  - `node --check`: passed on `combat.js`, `engine.js`, `renderer.js`, `techniques.js`, `icons.js`, `sasuke-rig.js`, `characters/sasuke.js`.
  - `tests/sasuke_susanoo_sim.cjs` (new): `12/12` passed covering Base/CM2 preservation, zoom-out `<= 0.86`, Wing-Wall Guard, all 10 combo-table rows, ground cracks, Kagutsuchi Bow arrow & damage, `216`-tick `Indra's Arrow` single hit (`449 DMG` = `Math.round(344 * 1.02 * 1.28)`) / miss bypass, and clean revert restoration.
  - Regressions: `tests/naruto_kurama_sim.cjs` (`13/13`), `tests/naruto_six_paths_sim.cjs` (`9/9`), `tests/emperor_luffy_sim.cjs` (`15/15`).
- **Pending**: live Chrome visual check (not run in this turn), Playwright CLI tests, physical Android touch/perf testing, and recorded voice lines.

## 2026-12-22 · Naruto polish: no Six Paths/Kurama afterimages & Base Twin Clone Rasengan

- **Removed body afterimages for Naruto evolved forms (`src/engine.js`)**:
  - Extended `noAfterimage` and evolve-time `world.afterimages` purge to cover `f.def.rig === "wind_clone" && f.stage >= 1` (Six Paths Sage Mode & Kurama Mode), matching Emperor Luffy Gear 4 & 5. Speed sparks and other fighters remain unchanged.
- **Replaced Base Naruto finisher (`src/naruto-rig.js`, `src/icons.js`, `pipeline/specs/naruto/character.spec.json`, `src/characters/naruto.js`)**:
  - Removed `|| f.shotPose` from `drawKuramaShroud()` in `drawBody()` and changed Base `cinematic()` from `stage: 2` golden Kurama to **`stage: 0` Base Naruto Twin Clone Rasengan**: deep-blue/cyan wind backdrop, smoke puff rings, Base Naruto + flanking Shadow Clone converging from both sides with two electric cyan-blue Rasengans (`golden: false`).
  - With **Special Effect OFF**, Base Naruto's finisher displays his live flanking Shadow Clone (`cloneOffset`) with matching cyan-blue Rasengans and zero Kurama shroud.
  - Added `twin_rasengan` SVG icon in `src/icons.js`; updated `ult` in `character.spec.json` (`twin_clone_rasengan`, same `274 DMG` / `80 EN` / `86` ticks) and rebuilt `src/characters/naruto.js`. Six Paths (`stage: 1`) and Kurama Mode (`stage: 2`) ultimates remain untouched.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`; `build_character_js.mjs`: `27` manifest entries.
  - `node --check`: passed on `engine.js`, `icons.js`, `naruto-rig.js`, `characters/naruto.js`.
  - `tests/naruto_kurama_sim.cjs`: `13/13` passed (added check 12: zero afterimages in stages 1 & 2 across run/dash/speed; check 13: Base ult is `Twin Clone Rasengan` with `stage: 0` and zero Kurama in both FX ON & FX OFF).
  - `tests/naruto_six_paths_sim.cjs`: `9/9` passed; `tests/emperor_luffy_sim.cjs`: `15/15` passed.
- **Local port check**: both `127.0.0.1:8080` (`PID 20632`) and `127.0.0.1:8081` (`PID 16596`) are running `apex-stick-arena/serve.py` with `Cache-Control: no-store`. If `8080` looked older, it was stale browser cache (`Ctrl+Shift+R`).
- **Pending**: live Chrome visual check (browser subagent `flash` previously hit 429 quota), physical Android touch testing, and recorded voice lines.

## 2026-12-22 · Naruto Uzumaki — Kurama Mode (Tailed Beast Avatar) [Evolution 2 / Apex]

Local review only. Preserved Naruto `Base` (`stage: 0`), **`Six Paths Sage Mode`** (`stage: 1`), original `Monkey D. Luffy` (`luffy`), and `Emperor Luffy` (`emperor_luffy`) intact. No Android build or public distribution.

- **New Kurama Mode rig & cinematic (`src/naruto-rig.js`)**:
  - Added `kuramaPortrait()` SVG, `poseKurama()`, `drawKurama()`, and `cinematicKurama()` (`216` ticks / `3.6s`).
  - Towering `~2.25×` neon yellow-gold bipedal fox beast outlined in fiery orange-red flames, solid matte-black circular stomach ring seal + radiating leg/ankle/shoulder/wrist/collarbone seal lines, pointed fox ears, sharp snout, red-rimmed eyes, 3 cheek whiskers, roaring fanged mouth, clawed hands & feet, **9 curved flame-shaped undulating tails with thick matte-black center stripes**, front **9-Tail Flame Shield** on `block`, jaw-condensing black orb during bomb/beam startup, and **9 cyan-blue Rasengans + tiny golden chakra silhouette dots** at tail tips during `nine_rasengan`.
- **Engine, renderer, techniques, icons & spec**:
  - `src/engine.js`: added `recentDashTimer` (`0.38s`) for `dodgeHeavy`, `speedLight`, `singleHitHeavy` (`N1 → N2`), `spawnBeastBomb` (incl. `aerialBomb` diagonal descent), `spawnBeam` horizontal laser, **`nine_rasengan`** 9-orb converging volley, `beast_bomb` fiery ground-impact detonation, smooth camera zoom-out (`0.84` when `wind_clone && stage === 2`), and owner beam/projectile cleanup on revert to Base.
  - `src/renderer.js`: added `beast_bomb` and `tail_rasengan` projectile styles.
  - `src/techniques.js`: routed `track.style === "kurama_beam"` to `NarutoRig.cinematicKurama`.
  - `src/icons.js`: added 5 SVG icons (`kur_claw`, `kur_bomb`, `kur_beam`, `kur_nine_rasen`, `kur_super_beam`).
  - `pipeline/specs/naruto/character.spec.json` & rebuilt `src/characters/naruto.js`: updated `evolutions[2]` to **`Kurama Mode`** (`85 EN`, `9.5 EN/s` drain, `1.28×` ATK) with all 10 combo-table moves and `evolve2` voice cue spec (`spec_only`).
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`; `build_character_js.mjs`: updated manifest (`27` entries / `31` fighters).
  - `node --check`: passed on `engine.js`, `renderer.js`, `techniques.js`, `icons.js`, `naruto-rig.js`, `characters/naruto.js`.
  - `tests/naruto_kurama_sim.cjs` (new): `11/11` passed covering all 10 combo-table rows, 9-orb barrage count & cleanup, beam hitbox, zoom-out `<= 0.86` & smooth revert restoration, portrait, 15 states × 2 facings, and `216`-tick cinematic single hit / miss bypass.
  - `tests/naruto_six_paths_sim.cjs` (updated `evolutions[2].name` assertion `"Kurama Link"` → `"Kurama Mode"`): `9/9` passed.
  - `tests/emperor_luffy_sim.cjs`: `15/15` passed.
- **Blocked / Pending**:
  - `tests/combat.cjs` could not run (`MODULE_NOT_FOUND: 'playwright'`).
  - Live Chrome visual verification (`browser` subagent, `Model: "flash"`) failed with `RESOURCE_EXHAUSTED (code 429)` quota exhaustion (resets in ~1h28m); preview server restarted at `http://127.0.0.1:8080/` for manual check or retry.
  - Physical Android touch/perf testing and recorded voice lines remain open.

## 2026-12-22 · Naruto Uzumaki — Six Paths Sage Mode [Evolution 1 / Awk]

Local review only. Preserved Naruto `Base` (`stage: 0`) and `Evolution 2: Kurama Link` (`stage: 2`) intact. No Android build or public distribution.

- **New Six Paths Sage Mode rig & orb manager (`src/naruto-rig.js`)**:
  - Added `advance`, `spendOrbs`, `scatterOrbs`, `resetOrbs`, `sixPathsPortrait()` SVG, `poseSixPaths()`, `drawSixPaths()`, and `cinematicSixPaths()` (`216` ticks / `3.6s`).
  - Matches all 5 supplied reference images: pale-yellow open chakra coat w/ high popped collar & orange-amber trim, left shoulder black/yellow ring emblem, solid matte-black bodysuit, 6 golden collar magatama, glowing abdominal circle seal, spiky yellow-gold hair, headband w/ 2 cloth-physics ribbon ties, golden cross-shaped eyes, thick cheek whiskers, glowing yellow-orange sandals, 6 matte-black orange-rimmed floating Truth-Seeking Orbs (tighten on `charge`, 3 snap forward on `block`, scatter on `guardbreak`, reform after launch), twin black chakra rods, and soft orange-gold outer aura.
- **Engine, renderer, icons & spec**:
  - `src/rigs.js`, `src/techniques.js`: routed `NarutoRig.advance()` and `track.style === "six_paths"`.
  - `src/engine.js`: Truth-Seeking Guard flash & scatter on `guardbreak`, `spawnOrbs` projectile launch on `Speed → N2` (`tso_orb`), `wind_vortex` detonation on `wind_disc` hit/expiry, and `NarutoRig.resetOrbs()` on revert to Base.
  - `src/renderer.js`: added `tso_orb` projectile rendering, upgraded 4-bladed cyan-white `wind_disc` Rasenshuriken, and added `wind_vortex` dome effect.
  - `src/icons.js`: added 5 SVG icons (`sp6_rod`, `sp6_rasengan`, `sp6_shuriken`, `sp6_tso`, `sp6_ultra`).
  - `pipeline/specs/naruto/character.spec.json` & rebuilt `src/characters/naruto.js`: updated `evolutions[1]` to **`Six Paths Sage Mode`** (`50 EN`, `6.5 EN/s` drain, `1.16×` ATK, `4`-stage rod combo, contextual `Truth-Seeking Orb Launch` & `Rasengan Rush Finisher`, `Wind Release: Rasenshuriken`, `Six Paths: Ultra-Big Ball Rasenshuriken`).
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`
  - `node --check`: passed on all 7 modified JS files.
  - `tests/naruto_six_paths_sim.cjs`: `9/9` passed; `tests/emperor_luffy_sim.cjs`: `15/15` regression passed.
  - Live Chrome (`1280×720` at `http://127.0.0.1:8080`, `0` console errors, `0` failed requests across 50 requests each on `/studio.html` and `/`): Studio shows `VALID Blueprint ✓`, all Six Paths move cards, intact Base & Kurama Link; Training Dojo verified `SIX PATHS SAGE MODE` badge, `KeyQ` tightened orbs, `KeyE` Truth-Seeking Orb Shield, `KeyX` Rasengan `90 DMG`, `Space`/`KeyA+KeyR` Rasenshuriken `183 DMG` with wind vortex, `KeyF` Ultra-Big Ball Rasenshuriken `346 DMG`, `Kurama Link` evolution, and clean `↑ BASE` revert with zero leaked orbs.
- **Pending**: physical Android touch/perf testing, recorded voice lines, and optional emblem contrast bump on left shoulder at wide zoom.

## 2026-12-22 · Gear 5 Bajrang Gun live-arena sky-drop (Special Effect: OFF)

- Replaced Gear 5's `ult` `pose: "king_kong"` (horizontal straight-line stretch) with dedicated **`pose: "bajrang"`**: when **Special Effect is OFF**, Emperor Luffy leaps high into the air (`hoverY` arc up to `-135px`) while a **giant black/dark-red Haki fist with crimson/gold lightning descends vertically from the sky** straight onto the opponent inside the ground warning ring, matching the cinematic choreography on the live arena.
- **Changes**:
  - `src/emperor-luffy-rig.js`: added leaping `bajrang` pose in `nikaPose()` (no horizontal stretch) and exported reusable `drawBajrangDrop(ctx, x, groundY, p, time)` renderer (expanding shadow, jagged crimson/gold Haki lightning, colossal downward fist, shockwave rings).
  - `src/engine.js`: spawned `kind: "bajrang_drop"` effect in `confirmShot()` when `!specialEffectEnabled && m.cinematic?.style === "bajrang"`.
  - `src/renderer.js`: rendered both the looming overhead telegraph fist during startup and the falling impact `bajrang_drop` fist in `drawEffect()`.
  - `pipeline/specs/emperor_luffy/character.spec.json` & rebuilt `src/characters/emperor_luffy.js`: set Gear 5 `ult.pose` to `"bajrang"`.
  - `tests/emperor_luffy_sim.cjs`: added `FX OFF` assertions checking `pose === "bajrang"`, `hoverY < -80`, `bajrang_drop` effect, `394 DMG`, and rubber floor bounce wave.
- **Verified**: `validate_character.mjs` (`0` errors), `node --check`, `tests/emperor_luffy_sim.cjs` (`15/15` passed), and live Chrome `1280×720` (`0` console errors, `0` failed requests across 50 requests; airborne Gear 5 Luffy + descending sky-fist + `394 DMG` rubber floor bounce with `FX` OFF).

## 2026-12-22 · Removed body afterimages from Emperor Luffy Gear 4 & Gear 5

- Disabled `world.afterimages` spawning for **Emperor Luffy** in **Gear 4: Boundman** (`stage: 1`) and **Gear 5: Sun God Nika** (`stage: 2`) in `src/engine.js` so thick steam/cloud loops stay crisp with zero stacked ghost copies during run, dash, or speed burst (also purges leftover slot afterimages when evolving into stage 1/2). Directional speed sparks and all other fighters remain unchanged.
- Added regression check in `tests/emperor_luffy_sim.cjs` (`0` slot-0 afterimages across run/dash/speed for both stages).
- **Verified**: `node --check src/engine.js`, `tests/emperor_luffy_sim.cjs` (`15/15` passed), and live Chrome `1280×720` (`0` console errors, `0` failed requests across 50 requests; visually clean during run/dash/speed burst in both Gear 4 and Gear 5).

## 2026-12-22 · Cyclic transformation toggle (Form 3 → Base)

- Enabled the transformation button (`KeyT` / `KeyP` / swipe up Stamina) to cycle cleanly from the highest unlocked form back to **Base Form (`stage 0`)** across all fighters while preserving energy for rapid form switching: `Base (0) → Form 2 (1) → Form 3 (2) → Base (0) → Form 2 (1) → Form 3 (2)`.
- **Changes**:
  - `src/combat.js`: `Combat.eligible(..., "overdrive")` now allows reverting from `stage > 0` when no next unlocked evolution exists (while keeping Form 2 safe below Form 3's cost).
  - `src/engine.js`: `toggleOverdrive()` reverts `stage` to `0`, clears `overdrive`, plays a brief `0.36s` transform transition with `"BASE FORM"` callout & revert SFX, and preserves energy. Added an AI guard in `updateAI()` so CPU fighters evolve forward without randomly reverting themselves out of Apex forms.
  - `src/ui.js`: Stamina/Transform button displays **`↑ BASE`** (glowing `.evolve-ready`) instead of `MAX` when ready to revert to Base.
  - `tests/combat.cjs` & `tests/emperor_luffy_sim.cjs`: updated old Stage 2 no-revert check and added full cycle assertions (`Gear 5 → Base → Boundman → Gear 5`, energy preservation, Boundman `<85 EN` no accidental revert, AI stays in Gear 5).
- **Verified**: `node --check` on all 5 edited files, `tests/emperor_luffy_sim.cjs` (`15/15` passed), and live Chrome `1280×720` (`0` console errors, `0` failed requests across 50 requests) on both **Emperor Luffy** (`Base → Boundman → Gear 5 [↑ BASE] → Base [Onigashima sky cleared] → Boundman`) and original **Monkey D. Luffy** (`Base → Wake Current → Storm Crown [↑ BASE] → Base → Wake Current`). Physical Android touch testing remains open.

## 2026-12-22 · Emperor Luffy — Gear 5 (Sun God Nika) [Evolution 2 / Apex]

Local review only. Original **Monkey D. Luffy** (`luffy`) and **Emperor Luffy** `Base` / `Gear 4: Boundman` (`stage: 0/1`) were preserved intact. No Android build or public distribution.

- **New Gear 5 visual rig & cinematic (`src/emperor-luffy-rig.js`)**:
  - Dedicated `nikaPortrait()` SVG and `stage === 2` rig: pure white flame-like wavy hair, white swirling eyebrows, crimson/pink-red ringed eyes, grin/focus/damage expressions, open white short-sleeve shirt with gold buttons, bare chest X-scar, white cuffed shorts, dark brown sandals, back-socketed straw hat, draped bright purple waist sash/obi, and continuous pure white Hagoromo cloud scarf with lavender-blue underside shading.
  - Toon animations: buoyant idle, figure-8 spinning leg run, Drums of Liberation charge stance, squash-and-stretch dodge, elastic trampoline block sheet, Sky-Grab speed burst, 4-stage `Dawn Whip & Flurry`, `Dawn Pistol` (with miss-recovery wobble), sky-lightning **`Kaminari`** grab/aim pose, giant-foot **`Gigant Stamp`**, slingshot **`Dawn Rocket`**, twin-palm **`Dawn Cymbal`**, and chaotic 6-hit **`Dawn Gatling`**.
  - Dedicated **`cinematicBajrang`** (`222` ticks / `3.7s`, `release: 118, impact: 146, return: 182`): stormy Onigashima night sky, expanding ground warning shadow, island-sized glossy black/dark-red Haki fist descending straight down onto target, tiny grinning Gear 5 Luffy perched beside fist, crimson/gold Conqueror's Haki lightning arcs, radial wavy rubberized floor bounce, billowing white clouds, and rapid shrink/return.
- **Engine, renderer, icons & spec**:
  - `src/engine.js`: `world.nikaAlpha` smooth cross-fade & clean auto-revert at `0 EN`, `world.rubberWaves[]` ripples on land/block/Bajrang impact, rhythmic Drums of Liberation `charge` ring bursts (`+1.5 EN` per beat), diagonal downward **`kaminari`** projectile aim + ground scorch/spark detonation, `airCloseHeavy` (`Dawn Cymbal`) contextual hook, and `groundBounce` Bajrang impact wave.
  - `src/renderer.js`: lightweight Onigashima night sky + glowing full moon/sun + drifting fluffy bluish-white/violet clouds + low edge puffs + local wavy rubberized floor line + Bajrang expanding ground warning shadow + jagged cyan-white/golden-white **`kaminari`** lightning spear projectile.
  - `src/techniques.js`, `src/icons.js` (7 new SVG icons: `g5_dawn_pistol`, `g5_kaminari`, `g5_dawn_gatling`, `g5_gigant_stamp`, `g5_dawn_rocket`, `g5_dawn_cymbal`, `g5_bajrang`), `pipeline/specs/emperor_luffy/character.spec.json` (`evolutions[2]` unlocked at `85 EN`, `8 EN/s` drain, `1.24×` ATK), rebuilt `src/characters/emperor_luffy.js`, `studio.html` (stage-resolved contextual move cards).
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.`
  - `node --check`: passed on all modified JS files.
  - `tests/emperor_luffy_sim.cjs`: passed all 15 checks covering Base + Boundman regression + Gear 5 (Onigashima fade-in/revert, 15 states × 2 facings, portrait, 4-stage Dawn combo, diagonal Kaminari, Gigant Stamp, Dawn Rocket, Dawn Cymbal, Drums of Liberation charge, 222-tick Bajrang Gun single hit/miss bypass/rubber bounce wave, legacy fighters).
  - Live Chrome (`http://127.0.0.1:8080/`, `1280×720`): `0` console errors, `0` failed requests across Studio (`ROSTER (31)`, `VALID Blueprint ✓`) and Training Dojo (`KeyT` → Boundman → `KeyT` → Gear 5 + Onigashima sky, `KeyQ` Drums charge rings, `KeyC` Kaminari `144 DMG`, `KeyF` Bajrang Gun cinematic `394 DMG` returning cleanly).
  - Post-browser polish **re-verified in Chrome (`1280×720`, `0` console errors, `0` failed requests across 50 requests each on `/studio.html` and `/`)**: Studio contextual cards show `Gigant Stamp`, `Dawn Rocket`, and `Dawn Cymbal` under Gear 5; `ult` and `evolve2` voice cues match; Onigashima horizon clouds render as fluffy overlapping arcs; Gear 5 purple sash drapes in a curved ribbon; `Bajrang Gun` sky hold is solid with no faint grounded duplicate Luffy peeking through (`394 DMG`).
- **Pending**: owner visual/balance sign-off, Boundman Slot 3 choice (`Kong Organ` vs. adapted `Culverin`), physical Android touch/perf testing, and recorded voice assets.

## 2026-12-22 · Emperor Luffy — Gear 4: Boundman review checkpoint

Local review only. Original **Monkey D. Luffy** (`id: "luffy"`) was NOT modified; **Emperor Luffy** (`id: "emperor_luffy"`) is an independent 31st fighter. **Gear 5: Sun God Nika** (`stage: 2`) is locked/reserved only. No Android build or public distribution.

- **Minimal backward-compatible engine/schema guards**:
  - `src/combat.js`: added `Combat.isEvolutionLocked(ev)`, guarded `Combat.eligible(..., "overdrive")` against `locked` / `available: false` / `reserved` stages, added optional per-evolution `comboLength`/`routes` and `def.normals.contextual` (`speedHeavy` / `comboHeavy`) support in `Combat.normal()`.
  - `src/engine.js`: guarded `toggleOverdrive()`, supported optional `ev.transformDuration`, tracked `f.recentSpeedTimer` (`0.35s`) after `speed` approach, enabled `N1 → N1 → N2` (`comboHeavy`) and `Speed → N2` / air `N2` (`speedHeavy`), enabled finite multi-hit `combo[]` attacks via `Techniques.sample()`, added `groundCrack` decal support on `resolveShotImpact()`, and added `emperor_straw` impact spark palette.
  - `src/renderer.js`: subtle ground shadow breathing scale for hovering Boundman while keeping shadow anchored to `GROUND_Y`.
  - `src/ui.js` & `studio.html`: locked/reserved evolution stages display `LOCKED` / `[Locked]`, disable select/Studio buttons, and cannot be triggered; Studio displays contextual move cards for Boundman.
- **New fighter & rig**:
  - `src/emperor-luffy-rig.js` (`window.EmperorLuffyRig`): Stage 0 safely delegates to `"straw_hat"` without mutation; Stage 1 renders dedicated inflated Boundman anatomy, physical X chest scar, Armament Haki forearms & oversized knuckle fists, red open vest, blue shorts with white fluffy cuffs, yellow waist sash, back-socketed straw hat + chin cord, dynamic curling white steam ribbons, visual-only hover offset, `0.56s` inflation transformation, 4-stage combo poses, Kong Gun, Rhino Schneider (double-foot kick), Leo Bazooka (two-handed blast), Kong Organ (connected multi-hit flurry with fist afterimages), and `king_kong` cinematic (`204` ticks / `3.4s`).
  - `src/rigs.js`, `src/techniques.js`, `src/icons.js` (5 new SVG icons: `emp_kong_gun`, `emp_rhino`, `emp_kong_organ`, `emp_leo`, `emp_king_kong`), `pipeline/specs/emperor_luffy/character.spec.json`, generated `src/characters/emperor_luffy.js`, `src/characters/index.js` (27 manifest entries / 31 fighters), `index.html`, `studio.html`.
- **Verification**:
  - `validate_character.mjs`: `PASS: 0 errors.` on `pipeline/specs/emperor_luffy/character.spec.json`.
  - `node --check`: passed on all 10 new/edited JS files.
  - `tests/emperor_luffy_sim.cjs`: `15/15` checks passed (original `luffy` regression, 31 fighters, Base composition, Boundman inflation, locked Gear 5 human+AI block, visual-only hover & ground attack hits, 15 states × 2 facings, 4-stage combo, Kong Gun miss/hit, Rhino Schneider via `Speed → N2`, Leo Bazooka via `N1 → N1 → N2`, Kong Organ range/CD/multi-hit, King Kong Gun single hit/miss bypass/FX ON-OFF/ground crack decal, guard & dodge, pause/restart/P2 slot, AI legality & 6 legacy fighter regressions).
  - Live Chrome (`http://127.0.0.1:8080/`, `1280×720`): `0` console errors, `0` failed requests across Fighter Studio (`ROSTER (31)`, `VALID Blueprint ✓`, Stage 2 locked) and Training Dojo (`Emperor Luffy` vs `Monkey D. Luffy`, `KeyT` → `GEAR 4: BOUNDMAN` & `LOCKED` hint, `KeyX` Kong Gun `107 DMG`, `KeyF` King Kong Gun cinematic `322 DMG` cleanly returned to combat).
  - Post-browser 1-line visual polish: reduced non-cinematic `king_kong` recovery fist scale (`1.6 + 0.8` → `1.28 + drive * 1.5`) so Boundman's chest/face stay clearer after returning to the live arena (re-verified with `node --check` + `tests/emperor_luffy_sim.cjs`).
- **Pending owner review**: **Culverin vs. Kong Organ** slot 3 decision (shipped pure Boundman `Kong Organ`, `Culverin` reserved for future Snakeman), HUD portrait refresh on evolution, steam loop opacity tuning, physical Android touch/perf tests, and Gear 5 instructions.

## 2026-12-22 · Seven controls and elastic fighter review

Baseline 772a0a6 (development-backup-01). See [the combat notes](COMBAT_FOUNDATION.md) and [controls](PROJECT_CONTEXT.md#current-desktop-bindings). Local review only.

- Added shared eligibility and tuning, guarded tap vs hold, passive shield exhaustion, vulnerable approach, two free normal inputs and bounded routes. Preserved all equipped techniques and direct keys. Fixed CPU Tag lead selection, relay HUD refresh and the exact 85 EN threshold before upkeep. Invalid evolution requests leave the current form intact.
- Updated desktop and touch HUD, help and Studio. Changed previous separate-button assertions to exercise the new mapping and replaced the Law slot-two tap with an actual swipe. Raised the guard-break test fixture from 1 to 5 shield so the hit lands before passive depletion. Added a separate passive break case.
- Added proposed Coil Driver and stage changes only to Luffy, including pose, contact, synthesis and presentation changes. No new recording, game distribution, or Android build.

### Browser verification

Windows, installed Chrome 159.0.8154.110 via Playwright, existing Python preview server on ephemeral 127.0.0.1 ports. For a repeat run use python serve.py --port 8081 and run node tests/combat.cjs plus each named script in tests with Playwright available to Node. Browser assertions combine controlled simulation clocks, real Canvas rendering, DOM input, real-time Chrome checks and emulated touch. Default spire arena and existing mode-selected arenas. Local [Speed](reference-review/combat/speed.png), [Coil Driver](reference-review/combat/coil.png), [variant guide](reference-review/combat/variants.png) and [desktop](reference-review/combat/desktop.png) captures are excluded from Git.

|Passed browser suite|Evidence and limits|
|---|---|
|combat.cjs|1280×720 keyboard and controlled match probes. Luffy against Ignis, including 1-1-1, 1-2, 1-1-2, aerial, dodge and Speed follow-ups, head-on and reversed approaches, guard, parry, charge, corner pressure and both evolution thresholds. Eight Final cases cover hit, guard, dodge and miss under FX on and off. Restart, blur, P2, AI and relay paths. Each of 30 fighters landed a free secondary normal, and 90 stage poses had finite coordinates. Studio preview controls and three resolved Luffy stages. CPU launch and keyboard Speed in Tournament, Survival and Tag. These are launch checks, not complete runs.|
|combat.cjs touch|DPR 2, 900×450 input including simultaneous movement and attack, charge hold, release, cancelled gestures, dodge, guard, three Signature variants and single evolution. Control center and size checks at 900×450, 740×360, 640×320 and 568×320. Reviewed captures, moved the compact dummy selector and separated desktop hints from the action bar.|
|phase4.cjs|Five-stage Arcade progression, timing, legacy and modern kits, beam clash, training dummy, Quick Battle, pause, restart, mouse, local Versus controls, DPR 3 rotation and touch cancellation.|
|luffy.cjs, zoro.cjs, shanks.cjs|Existing individual attacks, rig and director checks, Web Audio signal, mobile emulation and Studio.|
|roster20.cjs, expansion2.cjs, fighter-polish.cjs, guest-sockets.cjs|30-entry roster and Studio, 40 expansion attack cases, accent renders and socket regression including 10,500 poses and 678 grip checks.|

### Static and Node checks

Node syntax passed for 67 runtime, tool and test scripts. All 21 CLI specs passed. Compared Luffy's source fields with the runtime pack. A Node registry inspection confirmed three stages, 1 or 3 specials, and slower secondary startup than the opening normal across 30 kits. No separate Node match simulation claimed.

### Pending

Owner review for Luffy, real-device Android and audio feel, comprehensive matchup and balance checks, authored secondary moves and stage details for the other kits. A finite pose or successful automated hit does not certify visual quality. Guest review remains local.

## Development recovery checkpoint

The development history and the first GitHub runtime snapshot share a merge commit. The checkpoint includes the outstanding authoring specs, tests, documentation and runtime work. See [recovery instructions](README.md) for the two tags and separate review archive. No gameplay changes in the merge.

## Guest motion refinement

The two existing guest rigs now use the fixed simulation update for cloth and the existing move windows for grip changes. Idle previews sample movement without advancing the match. Color, clothing and weapon cues are original paths based on owner-supplied references. The revisions leave combat balance and inputs unchanged.

|Fighter|What to compare with the previous pass|
|---|---|
|Law|The support arm angles the sheath for Injection Shot. The blade reveals from the guard. ROOM uses a shoulder loop and Gamma Knife leaves the sword sheathed. Inspect finger and chest ink and patterned jeans.|
|Crocodile|Compare the forearm cuff, polished hook, cravat, collar and moving coat. Sand’s arc starts farther from the face.|
|Doflamingo|Feather rows trail one another. Trouser stripes follow the legs. The colored lines fan out from the fingers.|
|Ace|Compare the crossed S and letterforms on the upper arm, necklace sway, skull pendant, belt gear and clearance between the fire spears and face.|
|Teach|The heavy gold mantle settles slowly. The dark hand gives off rising wisps and the quake sphere has a moving rim.|
|Garp|The cape lining, coat folds, tie and epaulette fringe follow his shoulders at different rates.|
|Kaido|The support hand closes around the wrapped club haft. Check the marked elbow and scar in base, the scales and tufted tail in hybrid, and the full dragon in the ultimate.|
|Linlin|Prometheus arcs over the crown. Zeus and Hera have different faces, motion and lightning. Napoleon moves from head to hand before the blade extends. The combined beam starts beyond the guard.|
|Mihawk|Compare Yoru's guard and blade follow-through, sleeve pattern, swinging cross and contrasting coat panels.|
|Rocks|Compare the wrapped saber grip and follow-through, feather edges, chain swing and red accents. The colors follow the owner's brief for the monochrome panel.|

### Reproduction and limits

Run the scripts from the game directory with Playwright and Chrome against http://127.0.0.1:8081/. The review files are local only. Retain the original before and pre-detail captures.

- Run node tests/refinement.cjs after and node tests/refinement-gallery.cjs to rebuild the slow viewer at reference-review/refinement/index.html. The 36-frame sequences per fighter are posed samples. The comparison speed is for inspection only.
- Run node tests/visual-pass.cjs detailed for actual picker and versus captures, and node tests/visual-motion.cjs for staged battle poses and input-triggered ultimates.
- Chrome checks included tests/guest-sockets.cjs (10,500 sampled poses and 678 checks of club or hat grip alignment), tests/expansion2.cjs (40 action cases, form changes, Studio and touch emulation), tests/law.cjs, tests/fighter-polish.cjs and tests/phase4.cjs. The latter also covers arcade, training, Quick Battle, versus, keyboard, mouse and emulated multitouch.
- Small markings remain simplified. The tests sample key states and do not certify every overlap between actors, effects and scenery. Android hardware performance and owner approval remain open.


## 2026-12-21 — Special Effect On/Off toggle (ultimate cinematic window)

- Added a persistent **Special Effect: ON / OFF** toggle (`localStorage` key `apex_special_effect`, defaults to `ON`) so players can choose whether `directed_strike` ultimates (`F` / `O`) open their separate cinematic window or execute right on the live arena screen.
- **Engine (`src/engine.js`)**:
  - Added `specialEffectEnabled` state with `GameEngine.setSpecialEffect(flag)` and `GameEngine.getSpecialEffect()`.
  - Extracted `resolveShotImpact(actor, target, m)` (shared between cinematic and on-arena paths so damage, knockback, hitstop, guard damage, and `doffy_ult` cage field stay identical) and `handleRoundOutcome()` (so lethal in-arena ultimates trigger Tag Relay auto-tag or `endRound` on the same tick).
  - When **OFF**, `confirmShot()` skips `clearInputs()` / `Techniques.start()`, leaves `world.shot` unset (HUD & clock stay active), marks `actor.shotReturned = true`, applies `resolveShotImpact()`, plays `m.cinematic?.swing`, and triggers an on-arena impact ring, sparks, particles, flash, zoom punch, and shake.
  - Non-`directed_strike` ultimates (beams, novas, blink pillars, slash storms) remain unaffected.
- **UI & Styles (`index.html`, `src/ui.js`, `styles.css`)**:
  - Added synchronized toggles in **Title footer** (`#btn-sfx-title`: `Special Effect: ON / OFF`), **Pause menu** (`#btn-sfx-pause`: `Special Effect: ON / OFF`), and **HUD quick bar** (`#btn-sfx-hud`: `FX`, gold highlight when `ON`, dimmed/struck-through `.is-off` when `OFF`).
  - Synced `Engine.setSpecialEffect(state.specialEffect)` and `updateSpecialEffectUI()` at boot.
- **Verification**:
  - `node --check` passed on `src/engine.js` and `src/ui.js`.
  - Node simulation (`test_special_effect.cjs`, all runtime scripts loaded in `index.html` order, `Path2D` stubbed) passed 6/6 checks: default `ON` (`luffy` triggers `world.shot`, `250 DMG`), `OFF` (`luffy` skips `world.shot`, exact `250 DMG`), `OFF` (`doffy` spawns cage field with no `world.shot`), `OFF` lethal KO (`phase=ko`, `p1RoundsWon=1`), `OFF` legacy beam (`ignis` fires beam unaffected), and re-enabling `ON` (`zoro` triggers `world.shot`).
  - Live Chrome check via `serve.py` (`http://127.0.0.1:8080/`, `1280×720`): `0` console errors, `50/50` requests OK. Verified Title toggle & reload persistence (`OFF` persisted across reload, restored to `ON`), Training Dojo `Luffy vs Zoro` HUD `FX` button & Pause modal sync, `KeyF` (`Horizon Breaker`) with `OFF` stayed on the main arena (`1050 → 800`, `Last Hit: 250 DMG`), `KeyF` after re-enabling `FX` opened the fullscreen cinematic window (`800 → 550`), and Quick Battle opened cleanly.
  - **Remaining limits**: Physical Android hardware/touch check and toggling mid-active-cinematic (by design, an already-started cinematic finishes cleanly; the new setting applies to the next ultimate).

## Expansion 2 visual review

Local review only. Original procedural art based on the owner's supplied pictures and brief. No character specs, damage, move names, balances, bindings, sound or unlock rules changed. GuestFaces supplies both Canvas heads and SVG portraits. GuestBody uses cached paths and joint-local geometry for the two existing rig adapters. Preview framing is separate from in-match scale. Both index and Studio load the same artwork.

|Fighter|Implemented and checked in Chrome|Review at phone size|
|---|---|---|
|Law|Spotted fur hat, earrings, facial and chest detail, tattoo accents, cross sheath, pale guard, changing sword angles, cyan sleeve|Finger lettering and the shoulder-to-hand transition are stylized|
|Crocodile|Scar, hair, cigar, cravat, orange grid, fur collar, rings, left forearm hook instead of a hand, sand spiral and blades|Ring stones and cuff bands in guard|
|Doflamingo|Glasses, grin, feather rows, buttons, striped crops, pointed shoes, casting hand, alternate thread widths, translucent clone and cage|Feather overlap during a turn and clone contrast|
|Ace|Badges, band, freckles, necklace, arm marking, strapped shorts, boots, finger fire, spears and overhead sphere|Tattoo and medallion detail during fast movement|
|Teach|Triple skull hat, feathers, beard ties, broad coat with fur, pistols, patterned pants, separate dark and quake hands|Darkness against dark stages|
|Garp|Grey hair, beard, grin, suit lapels, tie, separate cape and epaulettes, heavy fists|Gold fringe and knuckle accents|
|Kaido|Horns, whiskers, scar, scale and skull sleeve, rope, spiked club, scaled hybrid with tail and claws, coiling dragon shot|Tail and cape separation in dense effects. Apex remains enhanced hybrid|
|Linlin|Wide dress, scallops, heels, laughing face, moving sun, stage-dependent cloud, Napoleon hat and weapon handoff|Small companion expressions and combined shot overlap|
|Mihawk|Plumed brim, eyes, facial hair, collar and lining, pendant, boots, Yoru with teal facets and jeweled guard|Jewels and split-second sword sweeps|
|Rocks|Swept blue-white hair, facial mark, belts, cuffs, layered black coat, boots, curved saber and Haki|Palette comes from the brief where the manga panel is monochrome|

### Evidence and reproduction

- With the game running on 127.0.0.1 port 8081 and Playwright plus Chrome available, run node tests/visual-pass.cjs after, node tests/visual-motion.cjs and node tests/visual-gallery.cjs from the project. Preserve the pre-change before directory. The local review gallery links raw picker captures, five versus pairs, staged pose sheets using Renderer.renderWorld and keyboard-triggered ultimate frames. Comparison panels are crops from the live preview sheets. The motion rows use fixed states and timestamps, not a claim of continuous playthrough coverage.
- Chrome passed the 40 guest move cases, Studio, Law swap and expiry, the three benchmark suites and earlier seven guest regressions. The Phase 4 suite passed arcade progression, all-roster actions, live keyboard and mouse, rotation and emulated multitouch. Updated old tests to enter through the waiting screen, expect 30 fighters and assert field creation for Law's non-damaging ROOM instead of expecting immediate HP loss.
- Review remains open for the details above. These are stylized approximations, with shared motion components and simplified fine markings. No physical Android performance, exhaustive frame-by-frame clipping or public release clearance is claimed.


## Character Expansion Phase 2

Added ten local guest prototypes, their source specs, generated packs, icons, synthesized cues, procedural presentation and combat preferences. Added timed territories, conditional ROOM swapping, field pulls, limited projectile absorption and a temporary string double. Added tests/law.cjs and tests/expansion2.cjs.

Chrome localhost tests exercised all 40 special slots, recovery, Studio validation and Law field creation, swapping and expiry. These checks do not establish final visual quality or device readiness. The batch needs further work on bespoke animations, companion autonomy, grabs, transformation visuals, and ultimate choreography. No recorded voices were produced. Keep guest characters local until rights are cleared.


## Guest fighter visual polish

Added facing-local motion accents for Sanji (heat trails), Whitebeard (fracture lines), Roger (sweeping arcs), Naruto (wind arcs), Sasuke (sparks), Madara (embers) and Tobi (portal rings). Existing move sets, damage and controls remain unchanged. Luffy, Zoro and Shanks are excluded.

Local Chrome checks passed for all 20 fighters and Studio, including the seven guest move sets. The new accent rendering test passed. The older Phase 4 suite still expects a five-fight arcade ladder and stops at that assertion in the current build. Physical mobile testing remains open.

## 2026-12-21 — Original 5 redesign & polish (IGNIS, HIRO, RONIN, VOLT, TITAN)

- **IGNIS (`id: "ignis"`, Crimson Shadow Knight)** — Replaced orange solar crown silhouette with new `crimson_knight` branch in [src/data.js](src/data.js), [src/renderer.js](src/renderer.js), and [src/parts.js](src/parts.js): deep crimson armor (`#140b0f` / `#9e142a` / `#c81e3a`), lighter red aura & trails (`#ff5c72`), billowing shadow cloak (velocity-reactive), angular knight helmet with glowing visor slit & sweeping crimson plume, shoulder pauldrons, chest chevron, waist tassets, Awakened halo arc, and Apex twin crown horns + wing blades. Existing combat abilities preserved.
- **KAGE → HIRO (`id: "kage"`, Golden Warrior)** — Renamed display name to **HIRO** (`title: "Golden Blade"`) while preserving internal ID `kage`. Golden-yellow identity (`#f5c518` / `#ffe66d`), white circular head with minimal expressive dark face & determined brows, sleek black stickman body. **Strict stage-gated equipment**:
  - **Base (`stage === 0`)**: NO cape, NO sword, NO accessories (verified in portrait, preview, gameplay, and after reverting from Awakened/Apex).
  - **Awakened (`stage === 1`, `Golden Awakening`)**: Flowing crimson red cape (`#dc2626`, reacts to `vx`/`vy`/attack) + glowing golden energy sword anchored in right hand + dedicated sword-based combat poses/smears + transform SFX recipe.
  - **Apex (`stage === 2`, `Apex Golden Blade`)**: Larger gold-trimmed red cape, longer blazing golden sword, enhanced aura, glowing eyes, and boosted `ult` width/tick damage.
- **KURO GALE → RONIN (`id: "kuro_gale"`, The Wandering Blade)** — Renamed display name to **RONIN** everywhere (`src/characters/kuro_gale.js`, `src/characters/index.js`, `pipeline/specs/kuro_gale/*`) while preserving internal ID `kuro_gale`, conical hat, turquoise/green palette, sword, scarf, and wind moveset. Minor polish: velocity-reactive scarf flow & sharper blade swing angles across poses.
- **VOLT (`id: "volt"`)** — Minor polish keeping cyan/electric-blue identity & kit: sharper twin lightning crest with secondary fork, trailing shoulder spark ribbon, forearm spark band, explicit 3-stage evolution (`Base → Overclock → Apex Storm`), and refined portrait.
- **TITAN (`id: "titan"`)** — Minor polish keeping purple/violet identity & heavy kit: heavier proportions (`scale: 1.15`, `torsoW: 20`, `limbW: 13`, `headR: 14.5`), refined layered pauldrons, swept horn crest, glowing violet chest core plate, armored forearm gauntlet trim, explicit 3-stage evolution (`Base → Iron Core → Apex Obsidian`), and dedicated portrait.
- **Verification**:
  - `node --check` passed on edited JS files; `validate_character.mjs` passed on `pipeline/specs/kuro_gale/character.spec.json` (`kuro_gale (RONIN)`, 0 errors).
  - Isolated Node verification (`verify_redesign5.js`) confirmed zero duplicate IDs, exact names/palettes, HIRO Base has zero red cape/sword in portrait & render, Awakened/Apex show red cape + golden sword + adapted sword poses, reverting to Base removes both cleanly, and all 5 fighters simulate move/attack/charge/Awakened/Apex/special/ult/revert with 0 `NaN`.
  - Live Chrome checks on `http://127.0.0.1:8080/studio.html` (32 requests, 0 failed, 0 console errors) and `http://127.0.0.1:8080/` (50 requests, 0 failed, 0 console errors): verified 20-fighter roster with **IGNIS**, **HIRO**, **RONIN**, **VOLT**, **TITAN** (no `KAGE` or `KURO GALE`); IGNIS deep crimson knight helmet/plume/visor/cloak across all 3 forms (no orange crown); HIRO Base has clean white circular head/black body with NO cape/sword, Awakened adds red cape + golden sword + sword Attack pose, Apex enhances both, reverting to Base removes both; RONIN/VOLT/TITAN silhouettes intact; Quick Battle `IGNIS vs HIRO` renders matching names, portraits, and in-game visuals.
  - **Remaining limits**: Physical Android touch/frame-rate tests, recorded voice lines, and manual visual check of the *additional* HIRO reference image (none was attached to the turn — built strictly from the written description) remain open.

## 2026-12-21 — Combat effects, VS waiting screen, Tournament/Tag/Survival modes & cooldown fix

- **Effects & Presentation ([src/engine.js](src/engine.js), [src/renderer.js](src/renderer.js), [styles.css](styles.css))**:
  - Added **KO slow-motion pulse** (`world.timeScale` ramps smoothly from `0.28` back to `1.0` over `0.62s`), parry/guard-break camera zoom punch, dash velocity wind-streaks, and a lightweight focus vignette during clash/beams/heavy flash/slow-mo (zero `ctx.filter`).
  - Upgraded `startDemo()` to rotate random distinct pairs across all **20 fighters** and **5 arenas** every `~18s` on the title screen.
  - Fixed `.hero-act-btn { position: relative; }` and `.act-cd` (`z-index: 2; background: rgba(6,10,18,0.86);`) so cooldown numbers center cleanly inside their buttons (`108.16 × 40.11px` inside `109.76 × 41.71px`).
- **Waiting Screens ([index.html](index.html), [src/ui.js](src/ui.js), [styles.css](styles.css))**:
  - Added `#screen-waiting` (**VS Face-Off Waiting Screen**): live animated P1/P2 Canvas previews, titles, partner chips in Tag Relay, arena swatch banner, pulsing `VS` emblem, combat tip ticker, animated progress bar, auto-advance after `2.4s`, plus instant `"FIGHT NOW"` / `Enter` / `Space` skip.
  - Added `#screen-bracket` (**Tournament Cup Bracket Waiting Screen**): `4` / `8` fighter single-elimination toggle (`Quarterfinals` → `Semifinals` → `Grand Final`), automatic AI-match resolution, and champion state.
- **3 New Offline Player Modes (zero-server, preserves 1 joystick + 7 touch buttons)**:
  - **Tag Relay (2v2)** (`mode: "tag"`): pick Lead + Partner per team (`P1★`/`P1+`/`CPU★`/`CPU+`), auto-tag on KO with `0.72s` invuln & carried energy, manual mid-round tag (`KeyV`/`KeyM` or click HUD partner chip, `8s` cooldown), partner mini-HUD badges. Fixed P2 input buffering for human P2 in Tag mode.
  - **Tournament Cup** (`mode: "tournament"`): seeded 4- or 8-fighter bracket across all 20 fighters & 5 arenas.
  - **Survival Gauntlet** (`mode: "survival"`): endless waves with `+28%` HP recovery, `50%` energy carryover, escalating difficulty, and `localStorage` best-streak persistence.
- **Verification**:
  - `node --check` passed on `engine.js`, `renderer.js`, `ui.js`; `sim_modes.cjs` (rotating demo, survival carryover, Tag Relay manual+auto KO, KO slow-mo), `sim_roster20.cjs`, and `sim_arenas.cjs` all passed.
  - Live Chrome checks on `http://127.0.0.1:8081/` (`1280×720`): `0` console errors, `0` failed requests; verified 7-button title grid over live `Dusk Harbor` attract battle, `Tournament Cup` 4/8 bracket toggle, `#screen-waiting` VS Face-Off screen, live `Tag Relay (2v2)` swap (`V` key swapped `Shanks ↔ Shirogami`, partner chips, action bar), and centered `.act-cd` cooldown badge (`0.6s`).
  - **Remaining limits**: Optional WebRTC online room lobby remains planned/unimplemented; Playwright CLI suite runs, physical Android phone tests, and recorded voice lines remain open.

## 2026-12-21 — Living environments, two new arenas & floor impact decals

- Upgraded all 3 existing arenas in [src/renderer.js](src/renderer.js) with smooth camera-parallax depth (`0.1×`–`0.34×`), richer silhouettes, and living props (Android-safe, zero `ctx.filter`):
  - **Sunset Spire** (`spire`): rotating celestial eclipse rings, drifting backlit clouds, soaring birds, fluttering crimson-gold war banners.
  - **Neon Foundry** (`foundry`): sweeping night searchlights, layered misty skyline, blinking rooftop antennas, zipping monorail light-streak, rising side steam plumes.
  - **Astral Sanctum** (`sanctum`): twinkling starfield, flowing aurora ribbons, rotating concentric astrolabe halo, glowing runic crystal glyphs, inlaid magic-circle marble seal.
- Added 2 brand-new playable arenas in [src/data.js](src/data.js) & [src/renderer.js](src/renderer.js) (5 arenas total, laid out cleanly on one row in `.arena-cards` in [styles.css](styles.css)):
  - **Dusk Harbor** (`harbor`): sunset orb over shimmering ocean ripples, swaying silhouetted ship masts/sails, hanging pier lanterns, wooden timber plank floor.
  - **Crimson Shrine** (`shrine`): huge luminous twilight moon, swaying bamboo stalks, grand vermilion torii gate with warm glowing lanterns, drifting pale-pink blossom petals (`ambient: "petals"`).
- Added capped fading ground-impact decals (`world.decals[]`, max 8) in [src/engine.js](src/engine.js) and [src/renderer.js](src/renderer.js) on heavy near-floor hits.
- **Verification**: `node --check` passed on `data.js`, `engine.js`, `renderer.js`; `sim_roster20.cjs` passed across 20 fighters; `sim_arenas.cjs` passed all 5 arenas × 3 parallax offsets; live Chrome verification on `http://127.0.0.1:8081/` confirmed 5-arena select row, all 5 arenas visually, and `Crimson Shrine` combat impact (`144 DMG`) with `0` console errors and `0` failed requests.

## 2026-12-21 — UI clipping fix, victory-pose polish, archetype VFX & hardened builder

- **Plan 1 — UI Clipping Fix ([styles.css](styles.css))**:
  - Updated `#hero-action-bar` and `.hero-act-btn` to allow crisp 2-line wrapping and compact sizing; verified zero horizontal overflow on `1280×720` (`Whitebeard` bar `1125.5px` wide, all 7 buttons cleanly readable).
  - Updated `.roster-cards` (`grid-auto-rows: minmax(58px, auto); align-content: start;`) and `.roster-card` (`min-height: 58px; padding: 10px 48px 10px 12px;`) with vertically centered `.roster-card-portrait` and single-line ellipsis `.card-name`/`.card-role`. Fixed vertical row compression discovered in live browser check; all 20 pills now render cleanly at `58px` height with vertical scrolling and zero overlap.
- **Plan 2 — Visual & Victory-Pose Polish (7 guest rigs)**:
  - Added distinct `Victory` poses (different from `Idle`) for `Sanji` (poised hand/hip), `Whitebeard` (bisento banner + raised fist), `Roger` (Ace hoisted skyward w/ Haki crackle), `Naruto` (fist skyward), `Sasuke` (Kusanagi raised diagonally), `Madara` (towering billowing mane), and `Tobi` (wave hand beside mask).
  - Locked `Tobi`'s orange spiral mask (`src/tobi-rig.js`) un-mirrored on `facing = -1` so the single recessed eye opening stays on his anatomical right in both directions.
- **Plan 3 — Archetype Hit Sparks & Hardened Builder ([src/engine.js](src/engine.js), [build_character_js.mjs](pipeline/tools/build_character_js.mjs))**:
  - Added lightweight Android-safe archetype spark/ring palettes per rig (no extra filters or frame allocations) plus ground dust on heavy hits near floor.
  - Replaced unsafe `Function(...)` parsing in `build_character_js.mjs` with strict `JSON.parse` (fails closed), added `spec.id` path-escape guard, preserved existing manifest metadata (e.g. `group`), added `--dry-run`, and verified byte-identical deterministic rebuild (`kuro_gale.js` SHA-256 matched across consecutive runs).
- **Verification**:
  - `node --check` passed on all modified JS/MJS files; `sim_roster20.cjs` passed across all 20 fighters.
  - Live Chrome checks (`http://127.0.0.1:8081/` & `studio.html`): 0 console errors, 0 failed network requests (`50/50`); verified `58px` unclipped scrolling `.roster-card` grid, single-row `#hero-action-bar`, `Seaquake Fissure` ice-blue quake sparks (`111 DMG`), and all distinct `Victory` poses in Studio.

## Guest review · Remaining 7 fighters (20 fighters total)

- Implemented the remaining seven requested guest fighters as local-review prototypes (original procedural Canvas/SVG geometry and synthesized Web Audio recipes; no XAPK or imported assets; `voice.status: "spec_only"`). Roster expanded from **13 → 20 playable fighters**.
  - **Vinsmoke Sanji** (`sanji`, `src/kick-rig.js`, `rig: "black_leg"`): navy double-breasted gold-button suit, mustard shirt, dark tie, yellow fringe over right eye, curled brow, goatee, relaxed/guard hands only (**kicks exclusively**), flaming legs progressing orange → blue-white. Kit (`20/35/55/80` EN): `Collier Strike`, `Diable Jambe`, `Diable Jambe: Mouton Shot` (5-hit spin), `Diable Jambe: Concasser` (`kiln` cinematic).
  - **Whitebeard** (`whitebeard`, `src/bisento-rig.js`, `rig: "quake_bisento"`): towering broad scale (`1.15`), black head wrap, huge rising white crescent moustache, bare scarred chest, white/red diamond-quilted captain mantle with gold epaulets, purple sash, cream trousers, black boots, **Murakumogiri bisento** (long crimson-wrapped polearm shaft, engraved gold collar, dark scalloped inner fuller + bright curved outer blade). Kit: `Keel Check`, `Seaquake Fissure` (`quake` ground wave), `Gura Gura: Air Shatter` (bare-hand radial air-crack smash), `Quake Sovereign` (`bell` tilted-horizon cinematic).
  - **Gol D. Roger** (`roger`, `src/roger-rig.js`, `rig: "king_saber"`): **no hat** per supplied image, tousled black hair, thick hooked moustache, bold grin, red gold-trimmed captain coat, pink shirt, gold chain, yellow trousers with white ruffled ankle cuffs, crossed tan/gold sash with beaded chain, brown boots, **Ace saber** with prominent gold basket D-guard held over shoulder. Kit: `Gilt Guard`, `Quarterdeck Wheel`, `Sovereign Surf` (`sovereign` gold-black Haki crescent wave), `Kamusari (Divine Departure)` (`longitude` shock-cone cinematic).
  - **Naruto Uzumaki** (`naruto`, `src/naruto-rig.js`, `rig: "wind_clone"`): bright yellow spikes, headband with spiral plate & flowing tails, whisker marks, Shippuden black/orange zip jacket, shoulder swirl patch, waist pouch, right-thigh wrap & holster, dark open boots. Kit: `Shadow Clone Rush` (2-hit with visual clone flank), `Rasengan`, `Wind Style: Rasenshuriken` (`wind_disc` projectile), `Kurama Rasengan` (`confluence` golden fox-chakra shroud cinematic).
  - **Sasuke Uchiha** (`sasuke`, `src/sasuke-rig.js`, `rig: "lightning_blade"`): jagged black spikes & side locks, red Sharingan eyes, gray zip high-collar shirt, dark forearm guards, slate hip apron panels, thick lilac knotted rope obi, olive shin wraps, straight **Kusanagi** sword (no crossguard). Kit: `Chidori`, `Fireball Jutsu` (`fire_cone` wave), `Amaterasu Slash`, `Susanoo Sentinel` (`sentinel` violet rib-cage & spectral blade cinematic).
  - **Madara Uchiha** (`madara`, `src/madara-rig.js`, `rig: "armor_titan"`): huge waist-length jagged black mane, oxblood segmented samurai armor plates with gold ties, dark indigo inner robes, **no fan** (per supplied image), white shin wraps. Kit: `Iron Seal`, `Majestic Destroyer Flame` (`fire_cone`), `Susanoo Rampart` (azure armored forearm sweep), `Tengai Shinsei` (`firmament` falling meteor cinematic).
  - **Tobi (Orange Mask)** (`tobi`, `src/tobi-rig.js`, `rig: "spiral_mask"`): locked orange spiral mask with single offset eye hole on all stages (no exposed face/alternate mask), red-lined dark cloak with white-edged red clouds, olive-gray gloves (one near chin), gray shin wraps. Kit: `Hollow Tap`, `Kamui: Phase Slip`, `Kamui: Portal Ambush` (reusable `swapBehind: true` portal warp behind rival), `Kamui: Vanishing Axis` (`axis` spiral vortex cinematic).
- Added 35 circular SVG icons in [src/icons.js](src/icons.js), 4 styled wave projectiles (`quake`, `sovereign`, `wind_disc`, `fire_cone`) in [src/renderer.js](src/renderer.js), reusable `FighterRigs.advance()` / `usesTipSampling()` in [src/rigs.js](src/rigs.js), reusable `swapBehind: true` support on `dash_strike` in [src/engine.js](src/engine.js), script tags in `index.html` and `studio.html`, updated `pipeline/SCHEMA.md`, and [tests/roster20.cjs](tests/roster20.cjs).
- **Verification**:
  - `validate_character.mjs` passed with `0` errors on all 7 new specs; `node --check` passed on all 21 modified/new JS files.
  - Full isolated Node simulation (`sim_roster20.cjs`) passed: 20 fighters loaded, all blueprints valid, portraits & 35 icons render, 12 states × 2 facings finite poses & `renderWorld` draw calls, Whitebeard rear radial `Air Shatter`, Tobi `swapBehind` portal ambush, Shanks one-arm invariant preserved, and all 20 fighters' specials/ults activate, spend exact energy, land contact, and recover cleanly.
  - Live Chrome verification on `http://127.0.0.1:8081/` & `studio.html`: 0 console errors, 0 failed network requests across 50 requests; verified 20-fighter Training Dojo & Studio rosters, `VALID Blueprint ✓` on all 7 new fighters, visual silhouettes on Idle + Sanji `Diable Jambe` / Whitebeard `Gura Gura` / Roger `Kamusari` previews, and live `Whitebeard vs Gol D. Roger` match.
  - **Open gaps**: Playwright CLI runs (`tests/roster20.cjs`, `tests/shanks.cjs`, `tests/zoro.cjs`, `tests/luffy.cjs`, `tests/phase4.cjs`) remain pending in an environment with Playwright resolved by Node; physical Android hardware touch/performance testing, subjective balance tuning, and recorded voice lines remain open.

## Guest review · Red-Haired Shanks

- Added Red-Haired Shanks (`id: "shanks"`, `rig: "red_saber"`) as the 13th playable fighter (local review prototype, owner-directed override ahead of Sanji; Zoro remains awaiting owner review). No recorded voices or imported game assets.
- Built [src/saber-rig.js](src/saber-rig.js) with a strict one-armed skeleton (`armCount === 1`, `missingArm === "left"`, `lElbow`/`lHand` pinned to final shoulder; no left-arm draw path in any state, facing, afterimage, preview, portrait or cinematic). Facing-left uses Option A: right sword arm stays readable on the lead plane while the three scars remain un-mirrored over his anatomical left eye.
- Matched supplied reference: center-parted red hair (`#b52126`), stubble, three diagonal scars over left eye, high-collared dark cape with damped secondary lag/spread/lift (`SaberRig.advance`), open white shirt (no chest scar), crimson waist sash, mauve-taupe cropped trousers with clipped olive-stem/chartreuse-starburst motif, bare lower legs, studded sandals, and single persistent saber (`id: 0`) with dark teal grip, pale gold D-guard/pommel, and navy-blue waist scabbard with pale gold chape. Saber stays sheathed at idle/run/jump/fall/dash/charge/ko, draws for `block`/`attack`/`special`/`ult`/`victory`, and re-sheathes on recovery or interruption.
- Added 5 SVG action icons (`saber`, `quiet_point`, `scarlet_passage`, `stillwater`, `red_meridian`) in [src/icons.js](src/icons.js), v2 spec in `pipeline/specs/shanks/character.spec.json` (0 validator errors), generated `src/characters/shanks.js` and updated `src/characters/index.js`, `src/rigs.js`, `src/techniques.js`, `src/engine.js` (added reusable `radial: true` support on `blade_arc`, `red_saber` melee tip sampling and `SaberRig.advance`), `pipeline/SCHEMA.md`, `index.html`, `studio.html`, and [tests/shanks.cjs](tests/shanks.cjs).
- Kit (`20/35/55/80` EN): 3-hit normal chain (33/40/52 DMG), `Quiet Point` (`blade_arc`, 58 DMG), `Scarlet Passage` (`dash_strike`, 96 DMG), `Stillwater Edict` (`blade_arc`, `radial: true`, 146 DMG both front and behind), `Red Meridian` (`directed_strike`, 278 DMG, 84-tick cinematic with single damage cue at tick 58). Evolutions: Base → `Still Edge` (50 EN) → `King Tide` (85 EN).
- **Polish after live Studio inspection**: widened base cape drape (`spread: 28` from `16`) and updated `victory` pose to raise the single right-hand saber with billowing cape (distinct from `idle`).
- **Verification**:
  - `validate_character.mjs` passed (0 errors, 0 warnings); `node --check` passed on all modified/new JS files (`Node v24.20.0`).
  - Isolated Node simulation (`sim_shanks.cjs`) passed 13 fighters, portrait SVG, all 5 icons, one-arm invariant across 12 states & both facings, saber sheath/draw & interruption reversal, exact damages (including front/rear `Stillwater Edict` and tick-58 `Red Meridian` single hit/pause/restart/KO), and special/ult contact + recovery regression across all 13 fighters.
  - Live Chrome browser verification via `http://127.0.0.1:8081/` and `studio.html` (pre-polish build): 0 console errors, 0 failed network requests; verified 13-fighter Training select, 4 preview technique buttons, idle/block/specials/`Red Meridian` cinematic visuals (single arm, zero left arm, scars, outfit, scabbard, patterned trousers), unaffected Quick Battle mode, and Fighter Studio `VALID Blueprint ✓` + Base/Awakened/Apex + poses. Note: `tests/shanks.cjs` itself was not executed with Playwright because Playwright is not installed in default Node resolution in this environment.
  - **Open gaps**: Re-verify post-polish `Victory` & wider cape live in browser/Studio; long fighter names slightly clip in the 2-column select grid at ~1024px; run `tests/phase4.cjs`, `tests/luffy.cjs`, `tests/zoro.cjs`, `tests/shanks.cjs` once Playwright is pointed to Node; physical Android touch/performance testing and recorded voice lines remain pending.

## Guest review · Roronoa Zoro

- Added the approved green sash and black bandana version from the supplied image. One right-hand blade for the normal chain and Reed Draw, two for Split Current and Millstone Spiral, three for Threefold Eclipse. Added portrait, preview, icons, synthesized effects and game-specific evolution states. No recorded voice or imported game assets.
- Chrome on localhost port 8081 with Playwright. Run node tests/zoro.cjs for controlled-clock socket checks, damage, missed and interrupted draws (injected hitstun), both players, touch emulation, Web Audio activity and Studio. Passed. Reviewed idle and cinematic frames. The 86-tick sequence deals 258 base damage on a clean hit.
- node tests/phase4.cjs passed with 12 fighters and node tests/luffy.cjs passed. Physical Android and owner review remain open. Keep guest work local pending rights clearance or replacement.

## Guest review · Monkey D. Luffy

- Wrote [ten design sheets and forty move proposals](FIGHTER_BLUEPRINTS.md). Implemented only the owner-selected Luffy in the uploaded outfit. Confirmed Zoro's green sash and black bandana override for later. Existing ten fighters remain available.
- Added a joint-based costume and pose adapter, five SVG action icons, three-hit elastic chain, three stretch techniques, a confirmed-hit timeline, two game-specific power states, sound recipes, selection and Studio previews. A clean ultimate runs for 86 simulation ticks with one damage cue at tick 63. Block, parry, dodge and miss bypass it. It freezes normal simulation while pause and restart remain available. The pressure path can be applied to another socket in future. No other guest rig is implemented.
- On localhost Chrome, both tests/phase4.cjs and tests/luffy.cjs passed with eleven fighters. Pilot tests covered reach, linked poses, hook follow-up, launch, four-hit total, form reach, defense, player two, pause, restart, single damage and KO, mobile emulation and Studio. The full regression suite tested the eleven kits and included Luffy as an Arcade opponent. Both CLI specs passed. Visual review led to revised hems, coat spread and fist shapes.
- A Chrome Web Audio analyser measured nonzero cut-in output. This is synthesis verification, not a listening assessment. No recorded voices. In one 90-interval sample during the Apex stance, desktop Chrome emulating 900 × 450 at DPR 2 reported a 6.9 ms median animation-frame interval and 7.1 ms p95. These are host callback intervals, not Android frame times. No physical phone test or release clearance.
- The local silent review MP4 in reference-review/pilot-review uses the live game canvas at two simulation ticks per frame with scripted Training input and fixed starting positions. It contains 310 frames at 30 fps. No reference footage was inserted. The clip is excluded from Git and distribution.

## 2026-12-21 — Phase 4 movement, combat and local preview

- Reproduced lost between-frame taps, DPR 3 under-sizing and Arcade returning to stage 1 on localhost. Added a 60 Hz accumulator capped at six ticks per frame, seven-tick input retention (about 117 ms of active time), source-aware holds, keyboard Z, analog horizontal movement, stronger braking and two touch gestures. Hitstop preserves queued taps. Focus loss, pause and screen changes clear inputs.
- Reset each combo step and repeated hitstun timing. Check melee after both movements and defer damage until both fighters act. Give no point for a timeout tie or simultaneous lethal hits. Keep raw HP scoring otherwise. Improved wall separation, AI move affordability, defensive timing and beam clashes. Removed duplicate AI clash pressure.
- Preserved the five-opponent Arcade order through wins. Fixed renderer dimensions, literal roster search, readiness and cost markers for both fighters. No kits or attack costs changed.
- Replaced the launcher's default HTTP server command with serve.py, a loopback-only runtime allowlist with a larger connection queue. Three of twelve fresh Chrome loads previously refused some script requests. All 24 subsequent fresh loads succeeded on port 8081.

### Test record

Windows, Chrome via Playwright, http://127.0.0.1:8081/. Run `node tests/phase4.cjs` with Playwright resolvable by Node and Chrome installed. Use GAME_URL for another local URL with trailing slash. Playwright is a development dependency only. This run used the temporary AstralSmoke8081 install.

- Live browser inputs at 1280 × 720 passed Training, keyboard movement, immediate mouse punch (1040 → 1007), Z, restart, Quick Battle, pause/resume, local Versus arrows, right click and Studio roster load. No page errors or failed requests in the final suite.
- Touch emulation at 900 × 450, DPR 3 passed seven visible controls, simultaneous guard and joystick dodge, pointer cancellation, Charge swipe and resize to 450 × 900. Physical phone feel and hardware performance have not been verified.
- Controlled browser frames and match fixtures passed the five-stage ladder, mirror rematch, fresh run, parry, guard break, dodge, cooldown and hitstop buffering, combo follow-up damage, trades, draws, round reset, beam clash, evolution/depletion, all three arenas and difficulties, Training dummy modes, P2 slots and literal search. Arcade uses shortened timers and seeded scores, not five manually played wins.
- The same fighter traveled 412 world units in one second at simulated 30, 60 and 120 Hz. For ten fighters, all 32 equipped attacks activated, spent the expected energy, hit at close range and recovered. Eight unsupported legacy slots remained idle. These checks do not measure physical input latency, audio fidelity, all pairwise matchups or competitive balance.

## 2026-12-21 — Reference review and technical plan

- Added twelve linked analysis and planning documents. The [master roadmap](MASTER_DEVELOPMENT_ROADMAP.md) replaces the earlier proposed order.
- Initialized version control locally in the game folder. Checked 54 local Markdown links, 38 catalogue rows and 21 comparison rows. The workspace AGENTS.md remains outside this repository.
- Reviewed menuscreen.jpg and decoded gameplay.mp4 and Char.mp4 locally. Catalogued 38 labels, measured contact and cinematic intervals and sampled mixed audio. Local reference-review sheets and numeric levels are excluded from production use.
- No runtime or fighter changes. No browser or device test performed in this documentation phase. Phase 4 awaits review.

## 2026-12-21 — Development handoff

- Inspected the existing Antigravity browser game, Fighter Studio and character pipeline. No earlier release history was available in the game folder.
- Added workspace guidance and five game documents covering architecture, status, roadmap, fighter production and change history.
- Passed 14 JavaScript syntax checks and the Kuro Gale spec validator. Ran isolated engine probes across ten fighters. See CURRENT_GAME_STATUS.md for findings and test limits.
- No runtime, character, asset, launcher or pipeline changes. Browser testing and Stage 1 implementation await approval.

For future entries include the date, approved scope, changed behavior, decisions, test environment and results, unresolved issues and next step. Keep newest entries first.


- Refined `src/boa-hancock-rig.js` with a larger readable silhouette, longer glossy hair, detailed blue eyes and face, visible gold serpent earrings, tailored black-and-white Kuja dress with red V trim, gold shoulder fringe, expanded pink-lined cape, and a clearer skirt crest.
- Added a stronger Pirate Empress visual accent and pose-specific kick trails with fading heart/petal sparks. Existing move identities, timing, hitboxes, costs, cooldowns, and damage values were preserved.
- Verified `node --check src/boa-hancock-rig.js`, the Boa character validator (0 errors), and `node tests/boa_hancock_sim.cjs` (9/9). Opened the local game’s Fighter Studio in Chrome, reviewed Base, Pirate Empress, and Signature preview, and observed no browser console errors.
- Evidence is code/simulation plus a live Studio visual check. Physical Android and mobile touch appearance remain unverified.
