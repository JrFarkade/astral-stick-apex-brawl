# Phase 4 and 6 combat plan

Phase 4 implementation is recorded in [CHANGELOG.md](CHANGELOG.md). The original design below documents the baseline and tuning proposals. Z now supplements left click. The current loop uses fixed simulation ticks and draws the latest state without interpolation. Existing melee cancels remain available. Sustained flight, per-move cancel authoring and advanced character AI profiles are still proposals.

## Phase 4 — establish a repeatable baseline

1. Before edits play the existing browser build using PROJECT_CONTEXT.md. Record mode, fighters, stage, display rate, DPR, input, frame times and result. Capture current startup, travel, active duration, recovery, energy and knockback. Keep a recoverable source checkpoint.
2. Correct isolated issues in separate changes. Split new Arcade creation from stage advance in ui.js. Preserve the same opponents for retries. Use logical canvas dimensions for renderWorld and one capped backing ratio in engine.js. Render search text literally. Propose a drawn round for equal timeout HP, pending owner decision. Preserve raw HP comparison otherwise.
3. Instrument GameEngine.step. Current loop clamps variable dt to 1–50 ms. During hitstop the step returns before input edges are sampled. A tap pressed and released during that interval can disappear. Add a timestamped action queue at setAction and keyboard dispatch, including release events. Keep held direction, guard and charge separate. Clear on pause, blur, visibility loss, restart and screen change.
4. Trial a 60 Hz fixed simulation accumulator with a capped catch-up count, explicit dropped-time telemetry and interpolated drawing. Reset the accumulator on resume. Keep presentation clocks separate from action time. Convert per-frame AI probabilities to elapsed-time decisions or fixed cadence. Compare with baseline to avoid unintended speed changes.
5. Queue candidate contacts for both actors before resolving them. Specify trades, invulnerability, armor, guard and KO precedence. Guard edge timing currently allows a 170 ms parry. Keep it until measured. Current dash grants its duration plus 40 ms invulnerability. Distinguish a successful dodge from a visual trail. Gate each move by authored startup, contact, recovery and cancel windows. Existing dash, special and ult can enter from attack without requiring a confirmed hit.
6. Preserve walk/run intent as a normalized axis alongside digital flags. Current stick clamps at 36% of its width and converts to left/right ±0.28, up −0.36 and down +0.45. Trial separate enter and exit thresholds to reduce chatter. Keep keyboard speed at full intent. Add controlled air steering, launch and landing recovery before considering sustained flight. Flight is unverified and requires its own cost, height limit and counterplay decision.

### Tuning hypotheses

Test 90–130 ms action buffering with expiry in active simulation time. Offer a single next combo step per distinct tap. Compare a 300–350 ms light-chain contact cadence with faster and heavier kits. Retain current 40/80 ms fallback hitstop as a baseline. A quick poke should interrupt less screen time than a finishing blow. Avoid copying the long held pose at 12 s until its cause is known.

Profile AI with reaction delay, preferred distance, approach bias, anti-air preference, risk at low guard, reserve energy and combo confidence. The existing incoming beam logic checks 65 energy. Resolve actual ultimate cost and cooldown before choosing a counter. Give AI the same action queue and legal windows as humans. Use reproducible random seeds for regression runs.

## Phase 6 — four attacks

**PC review complete.** P1 slot 1 = R or right mouse, slot 2 = C, slot 3 = Space, slot 4 = F. P2 uses I, Y, N, O. No special binding is missing. Left mouse and J handle normal hits. P1 lacks keyboard-only melee. An optional additional binding requires collision and keyboard-layout testing. No mapping changed. The older pipeline schema key list is stale.

Keep specials[0..2] and ult. Build one resolved descriptor per fighter, stage and slot through getSpecial and getUlt. Use it for execution, AI, button state, help, Studio and costs. Validate availability, state, resource and cooldown before payment. A rejected move spends nothing and shows a short reason. Deactivate unsupported slots visibly without removing their touch positions. Preserve legacy costs until individual kits are authored and reviewed.

|Tier|Default energy / cooldown|Required differentiation|
|---|---|---|
|1|20 / 0.6 s|Quick punish, short tell and compact accent|
|2|35 / 1.4 s|Stronger tactical effect, new trajectory or position change and layered sound|
|3|55 / 2.8 s|High commitment, area or multi-phase control, visible counter window and optional brief focus|
|4|80 / 5 s|Highest payoff, signature choreography, unique sound and return effect|

These are defaults for modern kits. Evaluate total damage, position, stun, utility and punishability together. Reject four cosmetic variants. A kit needs different telegraphs, spatial patterns and defensive answers. Review Ignis, Volt, Titan and Kage individually. No move names or powers are finalized here.

## Browser gates

Run identical input logs at 30, 60 and 120 Hz render cadence. Check per-tick position, resource, contact count and round outcome. Log physical input receipt, accepted tick and first drawn response separately. Test simultaneous KO, expired taps, held repeats, opposing projectiles, clash, interrupted startup, corners, full guard, zero energy, air recovery and pause. Run both sides of each matchup. Check all five Arcade matches, nonlethal versus lethal finishers and rematch reset. Report observed latency distributions, not estimates from reference video.
