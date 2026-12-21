# Reference to project comparison

[Footage evidence](REFERENCE_GAME_ANALYSIS.md) · [Inherited baseline](CURRENT_GAME_STATUS.md) · [Implementation order](MASTER_DEVELOPMENT_ROADMAP.md)

Left column observations use the supplied material. The current column uses code and prior isolated probes, without claiming a browser comparison. Files ending in .js are under src unless otherwise indicated. P0 covers correctness, P1 core quality and P2 later polish. S denotes local changes, M multiple modules and L a new contract or extensive testing. Phase order controls dependencies.

|System|Reference|Existing implementation|Gap and reusable work|Files|Priority / size|Acceptance test|
|---|---|---|---|---|---|---|
|Menu|Full figure on platform, strong corner CTA|Four mode buttons over demo|Original hero stage, secondary mode drawer|index.html, styles.css, ui.js, renderer.js|P2 M|Reach every mode by touch and keyboard|
|Selection|Scrolling portraits, full preview, stats|Search, tags, two previews, arenas|Windowed portrait list, persistent picks, live form preview|ui.js, registry.js, styles.css|P1 L|Filter 100 fixtures and keep both picks stable|
|Appearance|Head shapes, coats, giant props, marks|Modular gear plus legacy silhouettes|Per-form part substitutions and silhouette checks|parts.js, characters, data.js|P1 L|Blind monochrome lineup|
|Renderer|Feet stay readable with carried props|Canvas joints, SVG portraits, front/back layers|Shared sockets, occlusion, matching portrait bounds|renderer.js, parts.js, studio.html|P1 L|Mirror and crop test each weapon|
|Movement|Rush, run, airborne displacement|Digital direction, jumps, dash, fast-fall|Analog intent, buffered edges, optional aerial control|engine.js, ui.js|P0 L|Measure reversal, landing and wall behavior|
|Combat|Readable contact, recoil and separation|Hitstop, parry, guard, KB and round phases|Fixed simulation, fair event resolution, explicit cancel rules|engine.js|P0 L|Repeat both sides across refresh rates|
|Normals|Four contacts near one third second apart|Timed combo arrays and one boolean buffer|Timestamp attack queue, contact-specific poses|engine.js, renderer.js|P1 M|Tap during hitstop and late recovery|
|Specials|Several distinct icons and ranged bursts|Seven special types, four incomplete kits|Resolved four-slot contract with tier-specific content|registry.js, engine.js, ui.js, fighter-schema.js|P0 L|All slots at exact cost and one below|
|Ultimates|Large finisher, slot unknown|Beam, pillar, nova, slash storm|Authored finales and damage budgets|engine.js, characters, audio.js|P1 L|Block, miss, survive, KO, clash|
|Cinematics|Temporary replacement and six counts|Zoom, flash, banners, no director|Timeline tracks and exclusive camera ownership|new director, renderer.js, engine.js, ui.js|P1 L|Abort every beat and restore play|
|Animation|Telegraph, extension, hold, fall|Procedural getPose and some smears|Per-state curves and cancel blends|renderer.js, studio.html|P1 L|Scrub contact vs hitbox|
|Auras|Flames, orbits, lightning|drawAuraStyle and stage overrides|Layered emitters with state transitions|parts.js, renderer.js|P1 M|Read two opposing auras on all arenas|
|VFX|Crescents, echoes, burst and shock|Rings, sparks, beams and afterimages|Event presets with effect budgets|engine.js, renderer.js, parts.js|P1 L|Stress two simultaneous moves|
|Sound|Music, sweeps, impacts, announcer|Web Audio recipes and optional file hooks|Event mixer, cue variants and stop handles|audio.js, engine.js, ui.js|P1 M|Mute, overlap, resume and missing file|
|Forms|Different previews, transition unverified|Three stages, stat and move overrides|Form-specific parts, pose, audio and behavior checks|registry.js, parts.js, engine.js|P1 L|Transform, drain and reset in both slots|
|Enemy AI|Closes and shoots, controller unknown|Distance and probability rules|Tick-based reaction delay and profiles|engine.js, fighter-schema.js|P1 M|Seeded threat scenarios at several frame rates|
|HUD|Corner portraits and numeric lower bars|HP, energy, guard, cooldowns, timer|Resolve actual stage costs, maintain safe margins|ui.js, styles.css, index.html|P0 M|Match numbers to engine after evolution|
|Mobile|One stick and seven circles|Same count, separate PC dash and evolve|Gesture resolver within existing controls|ui.js, engine.js, styles.css|P0 M|Multi-pointer, cancel and rotate|
|PC|No keyboard shown|Both players have four slots|Preserve bindings, optional keyboard melee|engine.js, ui.js, index.html|P0 S|Mouse plus keyboard and two-player isolation|
|Performance|Capture around 29 fps, device fps unknown|Variable dt, DPR mismatch, repeated DOM writes|Correct sizing, measure and cache before scaling|engine.js, ui.js, renderer.js|P0 M|DPR 1–3, frame percentiles and memory trend|
|Scale|38 readable labels, tooling unknown|Ten runtime entries, one full spec|Compatibility adapter, publication validator and collision checks|pipeline/tools, registry.js, studio.html|P1 L|Generate twice in staging, compare manifests|

Also preserve training, local versus and arcade. The existing ladder reset bug is independent of the footage and belongs in Phase 4.
