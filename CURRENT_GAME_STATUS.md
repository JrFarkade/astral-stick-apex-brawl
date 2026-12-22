# Current game status

## Zoro combat · 2026-12-22

[Zoro’s three forms](COMBAT_FOUNDATION.md#zoro-sword-combat) are playable on localhost. Normal 2 launches in Base and Tempered Edge and becomes a guard-pressure knockback cut in Triune Wake. All forms keep one blade for normals and three for Eclipse. Browser, Studio and touch emulation checks passed. Owner review and physical Android checks remain open. Earlier roster and migration counts below describe their original checkpoints.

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
