# Phase 5 motion plan

The inherited getPose computes joint coordinates from fighter state, elapsed time and combo step. It already contains breathing, running, attack poses and smears. Extend it with named clip overrides, retaining the fallback. Reference timing evidence is in [the fight timeline](REFERENCE_GAME_ANALYSIS.md). No source animation is imported.

## Sampling model

Separate authoritative movement from visual offsets. A clip supplies duration, loop mode, joint angles or local targets, easing, stance offset, contact markers, optional prop tracks and recovery. Resolve form override → move clip → state clip → procedural fallback. Sample previous and current poses on transition. Begin with 50–100 ms blends for locomotion and near-instant contact transitions, then tune by observation. Never delay a hit or allow a blend to erase the contact pose.

Use phase-matched foot plants on run changes, constrained elbow and knee bends, planted feet during recoil and shoulder counter-rotation. Match hand tips to attack reach using gizmos in Studio. Author mirrored tests for long weapons. Keep hurtboxes explicit. Hitstop freezes the combat pose while selected cosmetic sparks can decay on a separate clock.

|Motion group|Required poses and transition rule|
|---|---|
|Idle and breathing|Weight bias, shoulder rise, relaxed hands and delayed cloth. Blend back from guard without snapping.|
|Walk and run|Contact, passing, push-off and airborne stride. Scale cycle speed to ground travel. Distinguish low stick movement from sprint.|
|Jump, fall and landing|Compression, lift, apex tuck, descent and weighted landing. Allow immediate legal cancels.|
|Flight and air combat|Optional hover, bank, air strike and return. Only activate after flight rules are approved. Preserve world momentum during attacks.|
|Dash and dodge|Launch lean, stretched pass and brake. Fade pose snapshots. Show invulnerability only for actual engine windows.|
|Block and parry|Guard rise, sustained brace, contact recoil, perfect deflection and guard break. Trigger from defender events.|
|Combo and kicks|Coil, hip rotation, extension, recovery and next step. Offset hands, knees and weight. Use an authored kick only when its hit volume matches.|
|Charge and projectiles|Plant, gather, aim, release and follow-through. Spawn from a socket at the release marker. Stop charge instantly when interrupted.|
|Weapon techniques|Draw, arc, overshoot and settle. Match grip and trail to blade motion.|
|Special and ultimate|Distinct anticipation, execution and recovery per move. Cinematic clips consume the same timing markers.|
|Transform|Compress, unveil silhouette, settle into the new stance. Apply state changes on one explicit tick.|
|Hit and knockback|High, body, low, launch, wall, tumble, floor and recovery. Drive recoil from contact direction and strength.|
|Victory and defeat|Winner relaxes after final contact. Loser lands, settles and holds. Clear both on restart.|

## Verification

Extend Studio with scrub, step, slow preview, onion skin and optional sockets, hitboxes and contact ticks. Keep the live browser authoritative. Compare one legacy fighter and two contrasting modular rigs. Capture first movement, contact, release and return at 30/60/120 Hz. Check planted-foot drift, grip alignment, joint inversion, turn pops, double hits and transition interruption. No clips or Studio controls were added during analysis.
