# Project context

Astral Stick: Apex Brawl is an existing local 1v1 browser fighter. Preserve the Antigravity implementation and improve responsiveness, combat readability and original character identity incrementally. See [project instructions](AGENTS.md) and [recovery steps](README.md). All paths below are relative to this folder.

## Running the inherited game

Run PLAY_ON_PC.bat on Windows or use `python serve.py` (Python 3.9+) here. Open [the game](http://127.0.0.1:8080/) and [Fighter Studio](http://127.0.0.1:8080/studio.html). The launcher opens the browser after binding. Use `python serve.py --port 8081` for the alternative test port. The preview server allows game and Studio runtime files only. Update serve.py when adding external assets. No npm install or runtime build is required.

## Runtime map

- index.html and styles.css provide screens, HUD, overlays, controls and responsive layouts. Classic script order matters. studio.html shares the roster and drawing stack with its own preview loop and JSON editor.
- src/data.js defines the original four fighters, arenas, difficulties and world constants. src/icons.js supplies action icons. registry.js normalizes older definitions, resolves stages and moves, and filters the roster. fighter-schema.js adds blueprint checks. parts.js draws modular components and portraits.
- src/characters/index.js lists packs. Explicit script tags load gami_roster.js and kuro_gale.js. The live GAME_DATA.FIGHTERS array also includes built-ins. Use IDs for selection because order can change.
- src/audio.js provides Web Audio effects, recipe playback, mute and optional recorded cues. src/renderer.js handles poses, fighters, arena, camera projection, projectiles, beams and effects.
- src/engine.js exposes GameEngine. It owns input states, AI, match phases, fighter state machines, damage, physics, effects and camera. requestAnimationFrame drives a 60 Hz simulation, with up to 100 ms of catch-up, then calls Renderer.renderWorld in logical CSS pixels. The logical stage is 1280 × 720 with ground at y=600.
- src/ui.js owns selection and ladder state, maps DOM events to actions and receives engine callbacks for HUD, banners, clashes and results. Keep ladder progression across match creation and reset it only on a new run.

## Local guest pilot

The game and Studio load the generated Luffy, Emperor Luffy (`Base` → `Gear 4: Boundman` → `Gear 5: Sun God Nika` with Onigashima atmosphere & rubber ground waves), Naruto (`Base [Shippuden + 4 Elemental Rasengans + 3-Naruto Final]` → `Six Paths Sage Mode` → `Kurama Mode` with towering 9-tail fox avatar, zoom-out camera, 9-orb barrage & beam cinematic), Sasuke (`Base` → `Curse Mark Level 2` → `Complete Body Susanoo` with towering winged dual-katana samurai, Kagutsuchi Bow & Indra's Arrow cinematic), Zoro (`id: "zoro"`), and King of Hell Zoro (`id: "king_of_hell_zoro"`, `Base → Timeskip / Haki Awakened → King of Hell` with strict bicep-to-head bandana toggle, blade-count progression, `Space/special3` forward dash fix & 3 distinct cinematics) packs, `emperor-luffy-rig.js`, `naruto-rig.js`, `sasuke-rig.js`, `sword-rig.js`, `king-of-hell-zoro-rig.js`, `techniques.js` and `rigs.js`. The rigs adapt the existing skeleton and share the same contact timeline as the engine. Cinematics borrow the match and suspend its clocks. No external runtime files are used. Only ship guest identities after permission or replacement. See `FIGHTER_BLUEPRINTS.md`, `tests/luffy.cjs`, `tests/emperor_luffy_sim.cjs`, `tests/naruto_six_paths_sim.cjs`, `tests/naruto_kurama_sim.cjs`, `tests/sasuke_susanoo_sim.cjs`, and `tests/king_of_hell_zoro_sim.cjs`.

Zoro’s [combat notes](COMBAT_FOUNDATION.md#zoro-sword-combat) describe his single-blade branches, multi-blade draws and form overrides. Run `node tests/zoro.cjs` and `node tests/zoro-combat.cjs` with Playwright, Chrome and GAME_URL pointing to the local server root including the trailing slash. Optionally set ZORO_CAPTURE to `reference-review/zoro-combat` for Training screenshots. Keep these out of source and distribution.

## Current desktop bindings

| Action | P1 | P2 local |
|---|---|---|
| Move, jump, fast-fall | WASD | Arrows |
| Stamina | Q | U |
| Dodge tap / hold guard | E | K |
| Immediate dodge | Shift | L |
| Speed approach | B | Comma |
| Normal 1 / Normal 2 | Left click or Z / X | J / H |
| Signature / variants | Right click or R / C / Space | I / Y / N |
| Final / evolve | F / T | O / P |

Escape pauses. Tag Relay keeps V and M. On touch, hold Stamina to charge or swipe it up more than 40 CSS pixels and release to evolve. Tap Dodge or hold for guard. A horizontal flick from a centered stick during guard retains the old dodge input. Tap Signature for slot one or swipe it up / left for slots two / three when equipped. Hold to see costs and cooldowns. See [the foundation and Luffy pilot](COMBAT_FOUNDATION.md) for the rules in src/combat.js.

## Browser regression routine

Record browser, viewport, pixel ratio, input device, fighters, arena and mode. Check console errors on load and after each transition.

1. Open title, filter roster, select opponents and arena, start Quick Battle. Verify movement, repeated melee taps, guard/parry, dash, charge, costs, cooldowns, evolution, KO and first-to-two result. Pause, resume, restart and return to menu.
2. Use local Versus to test independent simultaneous inputs, opposing beams, clash resolution and timeout. Switch tabs while holding a control and check release.
3. In Training cycle Idle, Guard and Spar. Check hit feedback, resource recovery and both a legacy and a three-special fighter. In Arcade win through each stage, lose and rematch, then start a fresh run.
4. Check touch movement plus an action, pointer cancellation, resize, rotation and HUD alignment at DPR 1, 2 and 3. Check mute and playback after a user gesture. For performance work capture frame times during the same effects-heavy sequence before and after.
