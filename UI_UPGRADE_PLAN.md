# Input, menu and HUD plan

## Preserve the control contract from Phase 4 onward

Exactly one joystick and seven action buttons. Pause remains system navigation. No extra gameplay buttons. See [PC review](COMBAT_ENGINE_UPGRADE_PLAN.md) before edits.

|Touch input|Proposed behavior|Feedback|
|---|---|---|
|Joystick|Left/right movement, up edge jump and down fast-fall. Preserve diagonals and clamp travel.|Visible knob, neutral reset and separate pointer identity|
|1 Charge|Hold to charge. Trial an upward swipe starting on Charge for evolution at a valid threshold.|Threshold notch, form preview, explicit release to commit|
|2 Block/Dodge|Immediate guard on down. A deliberate directional flick while guarding requests dash. Holding a direction before guard alone must not consume dash.|Parry spark, guard meter and dash readiness rim|
|3 Punch|Large primary tap, one buffered step per press|Contact flash and hit count|
|4–7 Attack 1–4|Stable arc from quickest to ultimate, each with its own icon|Actual cost, radial cooldown, unavailable reason and pressed tint|

Swipes are proposals for playtesting. Distinguish a new flick from preexisting movement. A dodge consumes guard intent only when accepted. Test accidental activation while charging and backing away. Do not infer the reference game's gesture rules. Keyboard and mouse remain available on hybrid devices.

Bind each pointer to its initial control, capture until up or cancel, and release on lost capture, blur and rotation. Aggregate sources so a mouse release cannot cancel a held key. Prevent synthetic double activation. Test with joystick plus guard plus attack, reversed order, screen edges and interrupted gestures.

## Phase 11 — original presentation

- **Title.** Build a twilight observatory above layered clouds with an illuminated circular sparring floor. Place the selected hero around 38% across and the Astral Stick wordmark above the horizon in clear negative space. Keep face, feet and weapon clear of panels. Use deep indigo, ivory lettering, restrained cyan edges and a warm amber primary action. Avoid badges without a real event.
- **Navigation.** One prominent lower-right Quick Battle action, nearby Arcade, Versus and Training entries, upper-left settings and accessible controls help. Preserve current routes, pause and back behavior. No nonfunctional economy or store buttons. Use a bold condensed display face for short headings and a highly legible numeric face for stats. Verify licensing before shipping fonts.
- **Selection.** Left live fighter and form selector, right role, stats and technique previews, lower virtualized portrait rail. Preserve search, tags, arena selection, difficulty and both player slots. Keep P1 and P2 marks visible independently of selected tile. Remember scroll position when changing slots. Use DOM labels in addition to graphics.
- **Battle.** Mirrored portraits, health foreground and delayed loss trail, energy with numeric value and tier markers, thinner guard line, centered timer and pause. Place combo text below the relevant portrait. Reserve the center for fighters. Relocate resource prompts near the failed action. Hide normal controls during exclusive shots without leaving transparent hit targets. Keep pause reachable.
- **Results.** Brief KO pose followed by a compact winner card, clearly labelled Next Challenger or Rematch, selection and menu. No duplicate victory banners.

Use safe-area insets and viewport-height-based sizing. Trial at least 48 CSS px action targets, larger for punch, then test real reach at 16:9, 19.5:9, 20:9 and tablet widths. Provide reduced flash and shake, visible focus, readable disabled states and non-color lock symbols. Confirm no overlap or clipping with long localized names, DPR 1–3, orientation changes and keyboard navigation.
