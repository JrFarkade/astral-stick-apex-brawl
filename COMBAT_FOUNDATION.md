# Combat controls · A through F

## A · Baseline and migration decisions

The starting point is development-backup-01. Engine input uses per-source holds, a seven-tick edge queue and a 60 Hz simulation. The renderer and dedicated rigs already share contact samples. The registry resolves stage overrides for specials and finals. At baseline Studio listed base attacks even in upgraded forms. The previous seven buttons dedicate three positions to specials. Four legacy fighters only have the first. Preserve the slots, authored costs, voice cues, existing key bindings, projectiles, clashes, custom weapons and confirmed-hit director.

Keep the 100 EN meter and separate existing guard gauge. Start at 35 EN in ordinary fights. Training refills and Survival carryover stay separate. Preserve attack and defense energy gains. Keep normal attacks free. Reuse the dash for dodge with vulnerable recovery. Make Speed a separate vulnerable approach. Resolve held defense immediately for parry timing, a clean tap on release for dodge, and never both after contact. A quick Signature release takes slot one. Swipe up or left for slots two or three. Use a single Stamina swipe for the next transformation only. Preserve player and AI eligibility through a shared check.

Build the foundation across all existing kits. Only the elastic pilot gets a proposed hand-authored tuning pass. Keep guest work local for review.

## B · One stick and seven buttons

[Keyboard and mouse mappings](PROJECT_CONTEXT.md#current-desktop-bindings) stay alongside the touch controls. The game and Studio use src/combat.js as a classic script after registry.js. Tune Combat.rules there and keep both help surfaces current.

|Action|Input, cost and limits|Response|
|---|---|---|
|Stamina|Grounded hold, +32 EN/s × fighter energy gain. A pointer waits five simulation ticks before charging. Keyboard holds begin immediately.|Strong braking, vulnerable to hits. Release ends charge on the next simulation step. Swipe up more than 40 CSS pixels and release for one evolution request. The badge shows the threshold, ↑ EVO when funded, or MAX.|
|Dodge|Tap through tick nine. Shift and L retain direct dodge. Base cooldown 0.52 s. Evolved fighters use the existing trait.|Move in the selected direction or facing for the authored 135–160 ms. Invulnerable during travel, then brake with 100 ms of vulnerable recovery. A negated contact produces a blue ring and DODGE. Moving outside the hitbox simply misses.|
|Guard on Dodge|Hold on ground. Shield drains 14/s plus absorbed hits. Restore 11/s outside guard and break.|Defense starts on press. The first 170 ms can parry non-beam attacks for +15 EN. A defended hit consumes the tap. Ordinary block takes chip, at least 4 HP, never lethal. Empty guard breaks for 720 ms and resets to half. The previous guard plus horizontal stick flick still dodges.|
|Speed|12 EN, 1.1 s cooldown. Neutral approach only. Reject at or inside 73 units.|Face the opponent. For up to 250 ms advance at 1640 units/s × form dash multiplier, stopping at 72 units. Simultaneous approaches share the remaining space. No automatic hit, auto-follow, new invulnerability or crossing. Attack, retreat, block or evade a rush.|
|Normal 1 and 2|Free. Tap to request one strike.|See routes below.|
|Signature|Tap to use special 1. Swipe more than 32 CSS pixels up for 2 or left for 3. Only one slot fires on release. Hold for available names, EN and timers.|26 three-special kits keep all slots. The four legacy kits show slot one only. Unsupported swipes do nothing. No silent substitution.|
|Final|Use the equipped ultimate with existing cost and cooldown.|Confirmed strikes use the optional director. Other ultimates retain their existing behavior.|

Short taps wait seven simulation ticks, including near cooldown expiry. Hitstop suspends that clock. Buffered normals can wait through Speed or dodge travel and braking. A new hit can interrupt the approach. Pointer capture belongs to the original button. Lost capture and cancellation never issue release gestures. Blur, visibility loss, pause, reset, tag changes and cinematic boundaries release inputs. AI chooses actions separately but execution uses the same eligibility gates. Human P2 arrows apply in Versus or an explicitly human Tag match. The normal Tag menu selects a CPU team.

## C · Normal attack routes

Normal 1 preserves the authored 2–4 step chain. A single next action can be buffered per strike. Each transition restarts its contact clock. Normal 2 branches before the end of a chain or starts from neutral, after Speed or dodge, and in the air. It ends the chain and cannot use quick attack cancels. The generic migration uses the fighter's equipped finisher pose and weapon, adding at least 55 ms startup and 90 ms recovery, roughly 17% damage, more shield pressure and launch. Its slower commitment is punishable on whiff. This is a compatibility kit pending individual review.

A clean normal ordinarily staggers for 280 ms or 480 ms on a heavy. From the third uninterrupted normal the defender's stun drops to 150 ms. Leaving hitstun resets pressure. This is a first safeguard against corner loops. The regression exercises sustained pressure with Luffy. Exhaustive matchup balance is open.

## D · Existing techniques and finals

Normal matches retain 35/100 initial EN and 5 or 8 on clean hits for the attacker, 4 for the defender, before applicable gain multipliers. Training restores P1 HP and adds 25 EN/s. Survival retains its separate carryover. Base kits observed in the registry use 20/35–40/55–60/80 EN for modern techniques and 25/65 for legacy Signature/Final. Default cooldowns are 0.6/1.4/2.8/5 s. Authored values override defaults. Resolve all stage changes before displaying and spending. Cooldown begins at activation, including misses.

Directed finals confirm facing, reach, vertical tolerance and invulnerability after startup. A block resolves without a cut-in. With FX on, the director pauses ordinary battle clocks, plays the track and resolves one impact tick. With FX off the same confirmed impact runs directly in the arena. No extra damage event occurs on return. Pause freezes the shot. Restart clears it and resets camera, clash and round state. Existing beam, nova, pillar and slash-storm moves retain their own timing and counterplay.

## E · Evolution and presentation

Advance Base → Evolution 1 at 50 EN → Evolution 2 at 85 EN. Thresholds are eligibility checks, with upkeep instead of an upfront deduction. Each 360 ms transformation has 420 ms protection from activation. A request cannot interrupt attack, stun, dodge, Speed, clash or cinematic. Requests after the last stage or below threshold leave the current stage alone. Non-training upkeep is 5.8–6.2 and 8.8–9.2 EN/s across the current roster. Zero EN or a round reset returns to Base. Stage overrides affect newly started attacks. Renderer weight shifts precede rig socket placement, so each rig retains its anatomical anchors. Studio reuses resolved moves and their authored startup, active and recovery timings.

## F · Luffy pilot for owner review

These are game proposals. Keep the supplied outfit and existing elastic rig. Existing light chain is Skip Jab → Reef Hook → Breakwater. Press Normal 2 alone, after either early step or in the air for Coil Driver. Its elbow draws back as the hips compress. The charging ring follows the fist, then the spring releases into a rising arc. The shared sample limits extension at contact. A missed strike leaves the recovery exposed.

|Form|Normal changes|Signature and Final|
|---|---|---|
|Base|Coil Driver has 210/90/320 ms startup, active and recovery, 205 reach, 66 base damage, −445 vertical launch.|Jetline has 120 ms startup and 310 reach. Horizon Breaker confirms within 480.|
|Wake Current|Skip Jab starts in 65 ms. Reef Hook recovers in 95 ms. Coil Driver starts in 175 ms with −515 launch. Leaning run and braced guard.|Jetline starts in 85 ms with a high snap and air hiss. Stronger Sky Winch lift. Swept wind lines in the Final.|
|Storm Crown|Larger hardened fists, wider guard, trailing arms. The two light reaches rise to 160 and 195. Coil Driver has 248 reach and 26 guard damage.|Jetline has 390 reach and a deeper synthesized impact layer. Drum Squall reaches 420. Horizon Breaker reaches 570 with branching red arcs.|

Review whether approach distance, tap timing, launch height and the difference between speed and reach feel right. No founder abilities are finalized. Future reviews can assign dedicated Normal 2 moves, sound and form choreography one fighter at a time.

## Zoro sword combat

Select Roronoa Zoro in Training. Use Z → Z → Z for Downcut, Returning Edge and Keel Splitter. X alone or after the first or second Z ends the chain. Try B → Z and jump → X. P2 uses J and H. Both normals are free and use the right-hand blade, with the other two sheathed. A buffered route is a choice of follow-up. Opponents can defend during gaps.

|Form|Normal 1 and Normal 2|Signature · R / P2 I|Final · F / P2 O|
|---|---|---|---|
|Base|83 ms opening cut, reverse cut, advancing finish. Rising Keel loads low and launches with 220 ms startup, 335 ms recovery and 61 damage.|Reed Draw steps into a single cut. 130 ms startup, 136 reach, 66 damage.|Threefold Eclipse has 520 ms startup, 455 reach and 258 damage.|
|Tempered Edge|Low stance, 67 ms opening thrust and faster return. Rising Keel starts in 180 ms and launches higher with less push. 63 damage.|100 ms counter, stronger step, 150 reach and 73 damage.|450 ms startup, 490 reach, accelerated pass with echo, higher launch and 284 damage.|
|Triune Wake|Wide stance, second-beat thrust, stronger finish. Rift Cleaver trades launch for 32 guard pressure and long knockback. 255 ms startup, 365 ms recovery and 81 damage.|190 ms draw, 147 reach, two crossing cuts 150 ms apart. 47 damage each. Guard through both.|520 ms startup, 535 reach, arcing pass, two echoes, 317 damage.|

Damage includes form scaling and rounding per clean hit. Reach is the authored distance before movement and contact tolerance. Tempered Edge and Triune Wake require 50 and 85 EN respectively. Outside Training they drain 6 and 9 EN/s. Use T or swipe Stamina up. Signature costs 20 EN with 0.7 s cooldown. C and Space or Signature swipes up and left keep Split Current and Millstone Spiral. Final costs 80 EN with 5 s cooldown.

The left hand seats a blade in the jaw before drawing its own. A confirmed Eclipse uses an 86-tick track, releases at 52, hits once at 63 and fades from 75. FX off shows the slash path in the arena. Guard, invulnerability or a miss bypass the cut-in. The rig follows the simulation draw fraction back to the belt after a hit interrupt. Review the two-beat timing and launcher recovery against a human opponent before broader tuning.

## Verification

Run [the browser routine](PROJECT_CONTEXT.md#browser-regression-routine) with Playwright and Chrome. Run node tests/combat.cjs with GAME_URL set to the server root including its trailing slash. An optional CAPTURE directory under reference-review stores local screenshots. See [the test log](CHANGELOG.md) for runs and limitations.
