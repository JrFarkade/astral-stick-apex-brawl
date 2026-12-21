# Changelog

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
