# Reference observations and design implications

[Roadmap](MASTER_DEVELOPMENT_ROADMAP.md) · [Comparison](GAMEPLAY_COMPARISON.md) · [Roster](REFERENCE_CHARACTER_CATALOGUE.md) · [Cinematic breakdown](CINEMATIC_ATTACK_ENGINE.md)

## Evidence and method

Only the supplied menuscreen.jpg, gameplay.mp4 and Char.mp4 inform the reference observations. The recording shows a STICKMAN HERO FIGHT loading mark. The owner's reference title is Stickman All Star Heroes. Build identity is unverified. No package or Analysis folder was needed.

Local PyAV and OpenCV decoded both 1904 × 848 recordings. Gameplay spans 36.655 s and 1,071 frames, averaging 29.22 fps. The roster spans 64.243 s and 1,850 frames, averaging 28.80 fps. Use presentation timestamps because spacing varies. Contact sheets show seconds from the start of the respective video. They are analysis evidence only. Do not package reference-review or serve it in a public game build.

## Menu image, 1280 × 573

The raised circular stone platform centers near x=480, about 38% across. Its broken concentric steps lead to a full-body character occupying roughly 61% of screen height. The broad hat, black fringe, small blank head, solid yellow and red clothing, pale limbs and dark cuffs read against low-contrast ochre ruins. Distant tilted columns and mountains lose contrast with depth. Sharp rubble, moss, carved slabs and orange braziers frame the figure without cutting through the face. A static image cannot establish idle animation or parallax.

The upper left has a roughly 46 px square cyan gear. Two black horizontal counters sit upper right with blue and gold currency icons, lime plus signs and a red multiplier. Rewards and a spin wheel stack on the left. Five illustrated destinations line the lower left through center, with Heroes visually largest. A vertical right rail steps from small offers through Arena to Start. The fiery sword button occupies about 160 × 140 px at lower right. The right column and bottom tabs leave an open sightline across the stage. Red exclamation badges pull attention away from the primary action.

Labels are heavy condensed uppercase white with black outlines and dark backing. The tabs use irregular gold plates, black contour and overlapping illustrations. Start has the largest lettering and strongest warm glow. No large title mark is visible here. Branding relies on the hero and repeated badge treatment. The screenshot does not prove what any destination opens. Adopt focal separation, thumb reach and value contrast with an original setting and typography. No economy or promotional systems are implied.

## Fight timeline

[Whole recording](reference-review/gameplay.jpg) · [Action samples](reference-review/fight.jpg) · [HUD detail](reference-review/hud.jpg) · [Sequential contact](reference-review/melee.jpg) · [Counter frames](reference-review/hits.jpg)

| Seconds | Visible evidence | Implication for Apex Brawl |
|---|---|---|
|0–3.9|Two opposing portraits or figures on colored halves give way to illustrated loading art.|Use a brief matchup card only if it hides real loading.|
|4.03–7.84|Fighters appear on a wood deck, surrounded by red glow and angular purple bursts. Gold Ready and Fight graphics cross the middle, then clear.|Separate intro choreography from the instant inputs become live. No proof of a form change.|
|7.84–9.21|The left fighter has an overhead triangle. A pink line and star appear between fighters, followed by backward lean and airborne displacement. Left fighter rises above the rail around 9.2.|Distinguish recoil from player jumps. No touch trace establishes voluntary takeoff.|
|9.57–11.59|Bright contact, hit 01, opponent near the right edge. The camera widens, the left fighter moves right with a low forward lean and trailing dust. Both return toward center.|Track both bodies and reserve extra lead space. Keep the opponent visible beneath the control arc.|
|11.711–12.898|Blond fighter closes with white silhouette echoes. Cyan crescent by 11.810, orange core by 11.843, exposed extended glove and bent victim by 12.012. Similar extended pose persists through 12.78.|Only about 0.10 s from first sampled rush to arc. Separate silhouette trail, contact burst and held recoil. The hold may include capture stalls or hit pause.|
|13.133–14.583|Counter first shows 01, 02, 03 and 04 near 13.133, 13.431, 13.765 and 14.116. The lower blue number climbs from 25 to 40. A bright fourth contact separates the bodies.|Visible gaps lengthen from 298 to 334 to 351 ms. Trial a chain around 0.33 s per hit. Use contact events for HUD feedback.|
|14.916–17.27|Running lean, yellow projectile between fighters at 15.232, bright distant impact and 05 by 15.566. Not enough Energy appears near 15.9.|A counter can bridge melee and ranged hits. Show resource rejection locally so it does not obscure the fighters.|
|17.27–22.48|Stationary red shell with intermittent purple arcs, incoming pink streaks and repeated torso recoil. FULL ENERGY by 22.144.|A charge loop is plausible. The footage does not isolate guard, damage gain or button hold. Test interruption and max-energy feedback separately.|
|22.81–26.15|Rightward run with trailing dust, broad magenta blast at 23.81–24.15, leftward displacement and white echoes. Opponent rises, drops near 25.15, rises again and approaches contact.|Show launch, apex, descent and landing separately. Repeated airborne positions do not establish free flight or aerial steering.|
|26.49–27.61|White echoes behind the hat fighter, incoming pink impact and recovery, then brief red-purple shell.|Do not infer dodge invulnerability from trails.|
|27.739–29.679|Arena replaced, rapid barrage, bright return hit, opponent tumbles and lies flat.|Use a short directed finisher with a guaranteed return path. See the frame ledger.|
|30–36.65|Closer framing, gold KO, horizontal green You Win strip, then a chest on a darkened field.|Resolve KO once before presenting results. Feedback is staged, not simultaneous.|

### Camera, proportions and controls

The deck remains a strong horizontal ground line. Barrels, ropes, rail curls and gates give trackable foreground motion against softer blue mountain, water and cloud layers. The rail moves relative to screen center as spacing changes. Fighter height drops from roughly 35% of screen height in the close view to about 20% at wide spacing. These are screen estimates, not world units. A separate shake amplitude, camera easing equation and independent parallax rates cannot be recovered reliably.

At 7.9 s the hat fighter is roughly four to five head heights including the hat. Elbows and knees bend into an open stance, forearms point up and the feet separate. The opponent has an asymmetric ponytail and contrasting gloves and boots. A small floor shadow anchors the feet. Fast attacks favor strong pose changes and high-contrast echoes over dense finger or facial detail. Clear running and brief airborne motion are present. Slow walk cycles, sustained flight, kicks, successful guard, perfect dodge and intentional cancels need controlled captures.

[HUD detail](reference-review/hud.jpg) shows mirrored circular head portraits, long warm upper bars, shorter blue numeric bars and a small central pause diamond. Health and energy are the probable meanings from context. A dark joystick ring sits near 14% width and 82% height. Its knob shifts independently. A separate aura silhouette sits above-left. Six circles on the right include one oversized fist and five smaller icons arranged around it, including a padlock. The large fist changes tint. The joystick and icons remain screen-fixed while the arena reframes. Exact action assignments, dead zones, cooldown durations and lock rules cannot be read from these graphics alone.

The rival fires from range, closes distance, strikes, retreats or is pushed away and re-enters from the air. A single match cannot identify the controller, decision logic or difficulty. No input overlay permits input-latency measurement. See [audio evidence](AUDIO_SYSTEM_PLAN.md) for the audible timeline and [roster evidence](REFERENCE_CHARACTER_CATALOGUE.md) for selection details.

## Additional recordings that would resolve uncertainty

1. At native 60 fps if available, enable visible touch markers and show one unlocked fighter at full energy against an idle target. Press each ability once, then repeat on block and miss. Include cooldown recovery and both health bars.
2. Record short and full joystick deflections, release, jump, sustained up, midair attack, directional guard, stationary guard and interrupted charge. Keep the same arena and distance.
3. Capture a nonlethal cinematic with visible bars before and after, a second fighter’s ultimate, and Base → Awakened → Apex transitions. Include damage received during startup.
4. Record music muted with effects and voice enabled, then effects muted if supported. Include menu selection, defeat and victory. Show profile names before any ambiguous fighter demonstrations. No additional app access is needed for the current plan.
