# Audio evidence and Phase 8 plan

## What was heard

Both files contain mono AAC at 48 kHz. Local decoding and listening covered gameplay from 0 to 36 s and a roster sample from 2 to 9 s. The last fraction of the gameplay audio was measured only. [Gameplay level trace](reference-review/levels.csv) contains 10 ms unweighted level estimates from decoded samples, with each window’s mean removed. Values are relative digital levels, not perceived loudness or isolated effects. Video and audio tracks begin at zero. Codec timing, capture gaps and mixed music prevent sample-accurate event attribution.

|Approximate seconds|Sound and picture relationship|
|---|---|
|Gameplay 0–7.8|Quiet opening, short click-like burst near 2.61, strong noisy rise around 4.25, high sweeping texture and spoken Ready and Fight near the intro text.|
|7.8–11.9|Short bright zaps around 8.06 and 8.72, broader burst around 9.58, brief movement accents and a low hard impact near 11.90. Cyan-to-orange contact is visible at 11.81–11.95.|
|12–16.9|Music is clearer during the extended pose. Swishes and thuds overlap the advancing counter. Strong windows near 13.37, 13.98 and 14.31. Rapid high-pitched bursts follow at range. No reliable one-to-one mapping to every counter change.|
|17–22.8|A longer rising roar and bright repeating electrical textures overlap aura and projectile imagery. The mix does not isolate a charge loop from incoming hits.|
|23–26.9|Rasping onset, pitched sweep and broad explosive decay accompany the magenta exchange. Short swishes resume as figures reposition.|
|27.4–30.2|Mean of 10 ms levels rises from roughly −18 dBFS at 27.4–27.6 to roughly −8 dBFS at 27.7–27.9. A dense rising, voice-like roar precedes the first visible 28.339 contact, followed by a sustained rough attack and heavier explosive tail. Individual impact samples and spoken technique names cannot be established.|
|30–36|Spoken KO and You Win stand above a rhythmic musical bed. No defeat example.|
|Char 2–9|Bright continuous melodic accompaniment with discrete short taps near selection changes. The still menu cannot establish its button sounds.|

No isolated character voice, transformation sound, confirmed dodge cue or distinct main-menu recording. Additional capture requests are in REFERENCE_GAME_ANALYSIS.md.

## Original implementation

Keep AudioFX unlock, mute, playRecipe and playVoice. Extend one Web Audio context with master, music, effects, UI and voice gains. Schedule from accepted events using audio-context time. Rebase on resume. Deduplicate by cast and cue ID, stop attached loops on cancel, ramp gain to prevent clicks and dispose handles at scene exit. Backgrounding must not resume an old attack.

|Cue|Trigger and proposed layers|
|---|---|
|UI|Accepted focus or selection, short dry transient, quieter rejection. Avoid duplicate pointer and click playback.|
|Movement|Plant sound on stride marker, filtered air on dash, separate landing weight.|
|Melee|Whoosh on swing, impact only on confirmed contact, separate guard and parry variants. Small pitch variation across hits.|
|Charge and aura|Entry sweep, gain-controlled loop, threshold accent, gentle stop on release or interruption.|
|Special 1–3|Define a distinct envelope, source texture and pitch contour for each move. Add launch, travel, hit and expiry layers as needed. Increase scale through layering and duration while controlling peak level.|
|Ultimate|Optional original callout, tension cue, rhythmic accents, finishing transient and tail. Duck music briefly and yield to KO speech.|
|Forms and results|Unique form reveal, settled loop, depletion cue, victory or loss phrase. Start only once per transition.|

Use original synthesis, owned recordings or documented licenses. Store cue, performer permission, locale, source, license and delivery status. Script lines remain spec_only until actual recorded_file paths exist. No new recordings, recipes, music or voice assets were created. Never ship reference audio.

Test real browser gesture unlock, mute before and during casts, two simultaneous effects, clipping, missing voice fallback, repeated pause, Bluetooth latency and resume after phone backgrounding. Compare recorded output against visual markers. Report observed offsets and device details.
