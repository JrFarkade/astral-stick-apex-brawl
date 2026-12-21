# Development roadmap

**Historical proposal.** The owner’s [13-phase master roadmap](MASTER_DEVELOPMENT_ROADMAP.md) supersedes this sequence. Use the older acceptance checks below as background only.

**Completed** — Existing project inventory, read-only engine probes and documentation. No implementation stage approved yet. This sequence is proposed. Use PROJECT_CONTEXT.md for browser checks and record results in CHANGELOG.md.

| Stage | Scope | Acceptance criteria |
|---|---|---|
| 1 — Correctness | Separate new Arcade runs from advancing a match. Align stage labels. Use consistent canvas sizing. Render empty search text safely. | Win all five stages in order, verify final mirror, retries and fresh run. Check DPR 1–3 and rotation. Search punctuation renders literally. Quick Battle still works. |
| 2 — Controls and HUD | Reflect each fighter’s available slots, costs and cooldowns. Align help and schema. Agree on keyboard melee and touch dash/evolution access. | Legacy and modern kits show only usable actions. Both players can act simultaneously. No stuck input after pause, focus loss or touch cancellation. |
| 3 — Combat | Establish frame timing and damage baselines. Review input buffering, cancels, guard, hitboxes, AI choices, beam clashes and timeout policy. Tune one mechanic at a time. | Repeat controlled matchups at different refresh rates. Record startup, hit, recovery, damage, energy and guard outcomes. Verify agreed tie behavior and one round award per KO. |
| 4 — Characters | Strengthen spec validation and regeneration safety. Expand legacy kits only with approval. Improve silhouettes, anticipation, impact poses, recoveries and stage-specific effects. | Compare existing packs before and after generation. Preview every stage in Studio and play both sides in game. Keep attacks readable against each arena. |
| 5 — Sound and presentation | Refine hit layers, aura intensity, camera feedback, HUD contrast and optional original voice assets. | Check mute, overlapping effects, missing voice fallback, cue timing and HUD legibility during clashes. Verify asset provenance. |
| 6 — Performance and release | Profile frame times, HUD updates, particles, memory and audio on target phones. Optimize measured bottlenecks. Select Android packaging and signing workflow when browser behavior is stable. | Agree device and frame budgets. Run sustained matches and background/resume tests. Verify offline assets, safe areas, Back navigation, installation and upgrade on device before release. Keep signing secrets outside source. |

Resolve design choices when their stage starts. The proposed first stage preserves the existing five-match ladder. No balance change, character replacement or packaging framework has been selected.
