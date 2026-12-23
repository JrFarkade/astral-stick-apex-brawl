# Astral Stick: Apex Brawl — master roadmap

**Current checkpoint · 2026-12-23.** Added independent 32nd fighter **`King of Hell Zoro`** (`id: "king_of_hell_zoro"`, `Base → Timeskip / Haki Awakened → King of Hell`, `Space/special3` forward dash fix, 3 distinct cinematics, zero evolved afterimages, `11/11` Node sim checks passed) alongside existing untouched `Roronoa Zoro` (`id: "zoro"`), **Emperor Luffy** (`Base → Boundman → Gear 5`), **Naruto Uzumaki** (`Base [Shippuden] → Six Paths Sage Mode → Kurama Mode`), and **Sasuke Uchiha** (`Base → Curse Mark Level 2 → Complete Body Susanoo`). Pending: live Chrome visual check for `king_of_hell_zoro`, owner visual/balance sign-off, physical Android multitouch/performance checks, and recorded voice lines.

Owner-directed [combat foundation A–F](COMBAT_FOUNDATION.md) now connects the Phase 4 engine, Phase 5 motion, Phase 6 move selection and Phase 7 director. The historical milestones below remain the longer-term plan. The four equipped technique slots are retained through Signature gestures and Final.

1. Review Luffy in Training, then Versus. Compare guard timing, vulnerable Speed and Coil Driver punishes across the three forms.
2. Test physical Android multitouch, thumb reach, timing and frame pacing. Recheck low-height screens and pressure at the arena edges. Tune shared defaults before individual expansion.
3. Review [Zoro’s sword kit](COMBAT_FOUNDATION.md#zoro-sword-combat) against Luffy in Versus. Check Rising Keel punish timing, the two-beat Triune Wake Signature and all three Eclipse releases before choosing the next fighter. Preserve legacy kits and defer founder finalization and Android packaging.

## Current owner-directed work

The second guest batch has received a follow-up pass on equipment, secondary movement, markings and companions. Review the [motion comparisons](reference-review/refinement/index.html) and check legibility, edge clipping and frame pacing on physical Android hardware before scaling production.

Added the **Special Effect: ON / OFF** toggle (`localStorage` persisted, Title + Pause + HUD `FX` button) so `directed_strike` ultimates can run either in their separate cinematic window (`ON`) or directly on the arena screen (`OFF`). Verified in Node and localhost Chrome; physical Android touch check remains open.

The roster now has 30 fighters. Review the second guest batch using the local gallery and [checklist](CHANGELOG.md#expansion-2-visual-review). Retain the ten original guests as the regression set, especially Luffy, Zoro and Shanks. Check small-screen readability and performance on Android before extending these rigs to another batch.

### Earlier milestone

All [ten guest blueprints](FIGHTER_BLUEPRINTS.md) now have playable local-review implementations (20 fighters total): Luffy, Zoro, Shanks, Sanji, Whitebeard, Roger, Naruto, Sasuke, Madara, and Tobi. Owner visual/gameplay review across the guest batch, Playwright CLI execution, physical Android hardware testing, and recorded voice lines remain open. Preserve the rest of the roadmap.

## Review path

1. [Reference evidence](REFERENCE_GAME_ANALYSIS.md) and [38 named previews](REFERENCE_CHARACTER_CATALOGUE.md)
2. [Gap matrix](GAMEPLAY_COMPARISON.md) and [cinematic frame ledger](CINEMATIC_ATTACK_ENGINE.md)
3. [Baseline](CURRENT_GAME_STATUS.md), [architecture and browser routine](PROJECT_CONTEXT.md) and [change history](CHANGELOG.md)

|Phase|Work and dependency|Exit evidence|
|---|---|---|
|1 · Audit|Existing game, Studio and tools|Baseline plus isolated Node checks recorded. Browser baseline remains open.|
|2 · References|Image, both recordings, timestamped frames and mixed audio|Observations separated from uncertain mechanics. No proprietary material used in game.|
|3 · Comparison|21 categories, proposed contracts and phase order|Owner reviews scope, evidence and first implementation slice.|
|4 · Movement and combat|[Combat plan](COMBAT_ENGINE_UPGRADE_PLAN.md). Start with browser baseline and isolated correctness fixes. Then measure input, simulation, movement, AI and contact resolution.|Stable five-stage run, correct DPR, input traces, repeatable match outcomes and seven-button gesture tests.|
|5 · Renderer and animation|[Visual system](CHARACTER_VISUAL_SYSTEM.md) and [motion plan](ANIMATION_SYSTEM_PLAN.md). Extend procedural fallback and Studio.|Two contrasting rigs plus legacy fallback pass mirror, grip, contact, recovery and silhouette checks.|
|6 · Four attacks|Unify resolved moves for engine, HUD, AI and Studio. Complete legacy kits individually after design review.|Every playable fighter has four distinct functional attacks with increasing costs. Verify outcomes and cooldowns in both slots. Ultimate choreography follows in Phase 7.|
|7 · Cinematic engine|[Director](CINEMATIC_ATTACK_ENGINE.md). Prove two contrasting sequences before broad authoring.|No duplicate damage, lost input, camera leak or stuck KO on interruptions.|
|8 · Effects and sound|[VFX plan](VFX_SYSTEM_PLAN.md) and [audio plan](AUDIO_SYSTEM_PLAN.md). Bind to shared events.|Effects scale under load, cues survive pause and mute, truthful asset manifest.|
|9 · Production pipeline|[Pipeline](CHARACTER_CREATION_PIPELINE.md). Extend existing v2 workflow and use test packs.|Validate, preview, build twice and integrate a fixture without editing engine logic or losing the roster.|
|10 · Five founders|Review Kurogami, Akagami, Shirogami, Kigami and Midorigami one at a time. Preserve agreed palette pairs. Finalize individual abilities only after Phase 9.|Each has a distinct silhouette, stance, combo, four attacks, icons, AI, cinematic, sounds and three meaningful forms. Report missing recordings.|
|11 · UI|[Menu, roster and HUD](UI_UPGRADE_PLAN.md). Preserve all current modes and controls.|Browser and phone navigation, safe-area, readability and 100-entry fixture tests.|
|12 · Expansion|Approve small content batches toward 100+ original playable fighters.|Check nearest-neighbor similarity, matchup balance, load time, licensing and QA for each batch.|
|13 · Optimization and Android|Profile target devices, choose wrapper, package runtime-only files, verify offline startup and lifecycle.|Frame-time and memory evidence, install and update checks, Back, audio focus, safe signing and owner release review.|

## Phase 4 initial test plan (historical)

Run the unchanged browser game first. Capture Arcade stage advance, input behavior and a high-DPR view. Make the ladder fix separately from sizing and literal search rendering. Verify new run, stage 2 through mirror, rematch, title return and an unaffected Quick Battle. Report evidence before changing timing. Keep existing bindings, combat numbers and fighter content intact in this slice.

## Change control

Local Git was initialized inside the game folder during Phase 3. Check status before implementation. Keep changes small and reversible. Do not stage parent workspace contents, raw references, reference-review, credentials or build outputs. Keep local evidence available for review. Use a runtime allowlist for packaging. Do not push externally without authorization.

Each major change must pass relevant syntax and spec checks plus live browser tests. Record browser, device, actual results, unresolved issues and rollback point in CHANGELOG.md. Test physical touch and performance throughout development. Phase 13 consolidates measurements. A simulated or code-only check never counts as device acceptance.
