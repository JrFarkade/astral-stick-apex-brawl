# Visual design contract

## Confirmed founder direction

|Fighter|Primary|Aura|
|---|---|---|
|KUROGAMI|Black|Lighter charcoal or silver gray|
|AKAGAMI|Red|Light red or scarlet|
|SHIROGAMI|White|Luminous white or silver white|
|KIGAMI|Yellow|Lighter golden yellow|
|MIDORIGAMI|Green|Light green or mint|

These are palette constraints only. Existing gami_roster.js entries are prototypes. Review their rendered values against this direction, including Shirogami’s current pale blue primary. Powers, weapons, forms and final techniques remain open until Phase 9 validation.

## Phase 5 renderer

Retain renderer.js getPose and drawFighter, parts.js modular layers and the existing SVG portrait route. Introduce a shared resolved appearance per fighter and stage. Start with the existing feet-centered, positive-forward skeleton. Map head, temple, shoulders, spine, wrist, grip, waist, knee, ankle and back sockets into local space. Derive rotations from adjacent joints. Keep weapon length stable across poses. Mirror the skeleton once and preserve intentionally asymmetric marks on their authored body side.

Draw ground shadow, rear energy, trailing cloth, back gear, far limbs, torso panels, near limbs, hand-held props, face and hair details, then selective front sparks. Allow hand and weapon ordering to change for crossed poses. Cap secondary motion and reset it after teleports. A wide blade may extend beyond the portrait but must not enlarge the hurtbox automatically.

## Design review

1. Start with a solid silhouette at roster size. Vary skull-to-body ratio, negative space, limb width, hair mass, hem, center of gravity and prop axis. Choose a recognizable neutral stance before adding light.
2. Author root hair, fringe and secondary tufts. Use a large clothing shape, one readable fastening or trim and selective small accents. Scars, tattoos, symbols and pattern masks attach to local surfaces. Avoid marks hidden by default gear.
3. Compose a portrait from the same head, shoulders and signature accessory. Use crop anchors and safe padding for horns, tall hair or hats. Verify 40 px icons, selection preview and a wide camera in all three arenas.
4. Check grayscale and silhouette-only identification with a reviewer unfamiliar with the roster. Revise confusable pairs. Compare idle, run, recoil and casting frames in both directions.

## Evolution review

Base establishes stance, silhouette and technique. Awakened should alter at least one major part outline, aura motion, ready pose, cue and meaningful attack property. Apex should alter the dominant silhouette, clothing or gear, motion rhythm, finishing behavior, aura construction and sound. Require a counterplay review for new reach, timing or invulnerability. Track activation, drain and exit separately. The current engine uses energy thresholds, stage drain and a short transform state. Do not silently change thresholds into upfront costs.

Test transitions in Studio and live play, including depletion during a cast. Snapshot an accepted move so a form change cannot change its damage halfway through. After reset, ensure no stale parts, auras, buffed stats or sound loops remain.
