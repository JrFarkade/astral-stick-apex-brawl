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

The game and Studio load the generated Luffy and Zoro packs, sword-rig.js, techniques.js and rigs.js. The rig adapts the existing skeleton and shares the same contact timeline as the engine. Cinematics borrow the match and suspend its clocks. The pilot uses no external runtime files. Only ship guest identities after permission or replacement. See FIGHTER_BLUEPRINTS.md and tests/luffy.cjs.

## Current desktop bindings

| Action | P1 | P2 local |
|---|---|---|
| Move, jump, fast-fall | WASD | Arrows |
| Combo | Left click or Z | J |
| Charge, guard, dash | Q, E, Shift | U, K, L |
| Specials 1–3 | Right click or R, C, Space | I, Y, N |
| Ultimate, evolve | F, T | O, P |

Escape toggles pause. Keep one joystick and seven action buttons. Hold Block and flick the centered stick horizontally to dash. Swipe up more than 40 CSS pixels from Charge and release to evolve.

## Browser regression routine

Record browser, viewport, pixel ratio, input device, fighters, arena and mode. Check console errors on load and after each transition.

1. Open title, filter roster, select opponents and arena, start Quick Battle. Verify movement, repeated melee taps, guard/parry, dash, charge, costs, cooldowns, evolution, KO and first-to-two result. Pause, resume, restart and return to menu.
2. Use local Versus to test independent simultaneous inputs, opposing beams, clash resolution and timeout. Switch tabs while holding a control and check release.
3. In Training cycle Idle, Guard and Spar. Check hit feedback, resource recovery and both a legacy and a three-special fighter. In Arcade win through each stage, lose and rematch, then start a fresh run.
4. Check touch movement plus an action, pointer cancellation, resize, rotation and HUD alignment at DPR 1, 2 and 3. Check mute and playback after a user gesture. For performance work capture frame times during the same effects-heavy sequence before and after.
