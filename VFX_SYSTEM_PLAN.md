# Phase 8 effects and aura plan

Use the [contact frames](reference-review/melee.jpg) to distinguish a white pre-contact silhouette, a curved cool accent, a short hot core and a sustained reaction pose. The [barrage](reference-review/finish0.jpg) alternates glare and darker intervals. Brightness alone cannot communicate attack type.

## Extend existing effects

Retain engine.js rings, dust, sparks, particles, screen flash and afterimages, parts.js aura styles and renderer.js beam and projectile drawing. Introduce a preset registry keyed by move and event. A preset defines anchor, space, shape, spawn pattern, lifetime, velocity curve, thickness, blend, opacity, layer, random seed and priority. Emit once from the combat event stream. Drawing cannot deal damage or advance a simulation counter.

|Family|Reusable construction|How identity changes|
|---|---|---|
|Charge and form aura|Rear contour, rising wisps, orbit path and sparse foreground arcs|Vary pulse spacing, orbit direction, shape, height and density by fighter and form|
|Fire and smoke|Tapered upward tongues, short embers, slow expanding dark puffs|Directional jet versus rolling plume|
|Lightning and light|Seeded segmented forks, rim strokes, radial rays and short cores|Branch count, attachment, cadence and negative space|
|Wind and darkness|Curved ribbons, clipped dark lobes and inward fragments|Corkscrew lift versus inward collapse|
|Ground and shockwave|Foot dust, debris, floor ellipse, radial pressure edge|Surface-specific fragments, speed and ring slope|
|Dash and speed|Sparse previous poses, grip trails, directional streaks|Single displaced echo versus a stepped series|
|Projectile and beam|Moving shell, tail, origin flare, taper and endpoint sparks|Flight path, pulse rate, width and breakup on contact|
|Impact and explosion|Directional fan, white core, expanding rim and delayed debris|Guard crescent, small tap, launch burst or heavy collapse|
|Transformation and cinema|Silhouette reveal, backdrop mask, focus rays, transition edge and return residue|Driven by a named director track with a distinct composition|

Follow actor sockets for attached loops. Detach projectile trails and impact bursts into world space. Keep HUD and optional speed lines in screen space. Limit camera impulses by event and distance. Start with no shake on light taps, a directional impulse on heavy contacts and a short damped return. Never stack full-screen flashes across simultaneous hits.

## Load and accessibility

Profile before choosing particle caps. Track live counts, canvas state changes, overdraw and frame percentiles. Drop far decorative sparks first, then blur and redundant echoes. Preserve telegraphs, contact outlines and usable HUD. Pool only measured allocation hotspots. Test two transformed fighters, beam clash, repeated ultimates, restart and reduced-motion mode. A low-effects profile must retain hit timing and attack recognition. All new presets remain planned.
