# Changelog

## 2026-12-22 · Zoro sword combat

- Added Zoro's dedicated single-blade normal routes, Rising Keel and Rift Cleaver, two new icons, Web Audio recipes and form-specific Reed Draw. Kept both secondary techniques. Updated the Eclipse director, blade paths, hand positions, planted and aerial poses. See [the kit and timings](COMBAT_FOUNDATION.md#zoro-sword-combat).
- Ran Chrome 159.0.8154.113 on a loopback Python server with Playwright. Both `tests/zoro-combat.cjs` and `tests/zoro.cjs` passed. Controlled browser frames covered four normal routes per form, P2, guard, whiff, Speed, airborne pose, evolution, Signature costs, draws and interrupts. Across 24 Final cases (3 forms × FX on/off × hit/guard/dodge/miss), the hit tick, damage, pause, cleanup and return passed. Also checked restart from a shot. The test now reads the fresh fighter on restart.
- Played Training using Chrome touch emulation at 900×450, checked the stage cards and playback in Fighter Studio and measured nonzero Web Audio during Eclipse. Reviewed local captures under `reference-review/zoro-combat/`. Adjusted the close-up to clear the face and ground, then reran. The existing test also exercised 1280×720 Versus and 900×450 DPR 2 touch.
- Browser regressions `tests/combat.cjs`, `tests/phase4.cjs` and `tests/luffy.cjs` passed in the working tree with concurrent roster edits. Coverage included Quick Battle, Versus, Training, Tag, Tournament, Survival, mouse, multitouch, rotation and Studio. Local static checks passed on 73 scripts and 22 specs, including source-to-runtime field comparison for Zoro. Script counts reflect the workspace at test time. No physical Android test, voice recording, full matchup balance pass or release approval.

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
