# Directed attack presentation

**Finding** — The clip shows a full-screen cinematic attack with temporary background replacement and reframing. Both combatants remain visible. It is more specific than a portrait cut-in. The recording cannot distinguish an overlay from another scene or an in-place background swap.

[Entry and strikes 1–3](reference-review/finish0.jpg) · [Strikes 4–6 and recovery](reference-review/finish1.jpg) · [Button crops](reference-review/gameplay-details.jpg)

## Frame ledger

| Stage | Gameplay timestamp | Evidence and limits |
|---|---|---|
|1. Request|27.321–27.605|Buttons visible including a locked icon. No finger indicator. The triggering button and tier are unknown.|
|2. Start|27.540–27.605|Brief red shell with purple lines. Could be another action. No reliable input-to-start delay.|
|3. Presentation switch|27.739|First sampled dark upper field, orange ground gradient and diagonal streaks. Arena, bars and normal controls vanish. Last arena sample at 27.605 leaves a 134 ms capture gap.|
|4. Focus|27.773–28.207|White diagonal streaks, debris, larger figures, player triangle, expanding ring and inward rays. The view shifts toward the pair. A level-10 upgrade warning appears across them. It is not an attack title.|
|5. Technique|28.239–28.308|Attacker folds forward. Long offset arm trails reach across the opponent.|
|6. Effects|28.339–29.143|Golden white radial bursts and thin horizontal trails alternate with darker readable gaps. Sound swells before the first flash and rolls through the barrage.|
|7. Hit indications|28.339, 28.541, 28.742, 28.942, 29.143, 29.177|Counter advances 01–06. First four gaps are 202, 201, 200 and 201 ms. Last gap is only 34 ms across the return cut. Six displayed counts cannot prove six damage applications.|
|8. Return|29.177–29.411|Deck and bars reappear behind a bright finishing arc. A closer camera moves the attacker toward the left edge. Approximately 1.44 s from first replacement frame to arena return.|
|9. Outcome|29.444–30.679 onward|Opponent rotates down and settles by 29.679. KO follows. The controls do not visibly resume in this lethal example.|

No confirmed portrait insert, attack title, precise time scaling, explicit freeze, distinct transformation, shake magnitude or nonlethal resumption. Do not tie the warning to the successful move. The reference shows one technique only.

## Proposed engine contract for Phase 7

Keep one authoritative GameEngine world. Add a classic script for a timeline director before engine.js. Renderer receives a read-only presentation sample. ui.js switches HUD visibility and AudioFX accepts cue IDs. No second physics world, free-running timeouts or damage from rendering.

1. Resolve the actual stage move through the registry. Validate state, cost, cooldown and target eligibility. Reserve a unique cast ID. Pay once through the existing move path. Keep normal startup interruptible according to the move.
2. Enter a locked sequence only on a confirmed eligible contact. A miss or block uses ordinary recovery and feedback. Projectile and beam casts stay live unless explicitly authored. Resolve clash eligibility before acquiring the camera.
3. Capture camera, input policy, actor IDs and arena anchors. Lock one director per world. Suspend unrelated AI, projectiles, drains, round clock and cooldowns during exclusive shots. Keep pause and restart accessible. Clear held attacks on exit and require release before retriggering.
4. Advance a dedicated fixed-tick playhead. Each event crossed since the previous tick fires once in authored order. Use cast ID plus event ID for deduplication. Track channels for pose, lens, background, actor offsets, VFX, sound, optional original title and contact. Camera movement never changes reach.
5. Use the existing damage path with explicit per-hit budgets. Prevent the opening contact and finale from spending the same damage twice. Track pending KO and stop later damage if lethal. Commit the round exactly once. Cosmetic strikes may outnumber damage events.
6. Restore world-space positions with wall clamping and separation. Blend to the live camera. Restore current screen policy, release locks and retire effect and audio handles on completion, cancellation, restart, hidden tab or match disposal. Pausing freezes the playhead. Never restore old HP or energy.

### Illustrative data only

```json
{
  "id": "test_crosswind",
  "trigger": "confirmed_hit",
  "durationTicks": 84,
  "tracks": [
    {"tick": 0, "event": "focus", "camera": "pair", "backdrop": "ink_rings"},
    {"tick": 12, "event": "coil", "pose": "low_turn", "sound": "air_tension"},
    {"tick": 30, "event": "lift", "contactShare": 0.25, "fx": "spiral"},
    {"tick": 60, "event": "break", "contactShare": 0.75, "fx": "shard_fan"},
    {"tick": 72, "event": "return", "camera": "live"}
  ]
}
```

This is a proposed 60 Hz test fixture, with no production art, audio or assigned fighter. Contrast it with a single delayed ground rupture using a low stationary lens, or a counterstrike using a tight silhouette hold followed by a reverse pan. Require a unique sequence ID, choreography, focal path, contact rhythm and ending for each ultimate. Tier 3 can use a brief camera accent without an exclusive lock. A reduced-motion view retains the same ticks and outcomes.

### Release checks

Reject unordered, duplicate, unknown or out-of-range cues and damage shares that do not sum to the approved budget. Compare hit records across 30/60/120 Hz, near either wall, reversed sides, airborne targets, simultaneous casts, hitstop, interruption, low HP and nonlethal returns. Pause or restart at every cue. Check no hanging HUD, background, audio, input or AI state. Test beam clashes separately. No director is implemented yet.
