// Synthesized Web Audio SFX engine (zero external assets required)
window.AudioFX = (() => {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 0.5;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, type = "sine", vol = 0.18, delay = 0) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freqStart), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function playNoise(duration, filterFreq, vol = 0.18, q = 1.4, delay = 0) {
    if (muted) return;
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.Q.setValueAtTime(q, t);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  return {
    unlock: ensureContext,
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      if (!muted) ensureContext();
      return muted;
    },
    whoosh() {
      playNoise(0.11, 900, 0.08, 0.9);
      playTone(320, 110, 0.09, "triangle", 0.05);
    },
    hit(heavy = false) {
      if (heavy) {
        playTone(170, 42, 0.22, "sawtooth", 0.24);
        playNoise(0.18, 650, 0.26, 0.7);
        playTone(95, 34, 0.26, "sine", 0.30);
      } else {
        playTone(230, 68, 0.11, "triangle", 0.16);
        playNoise(0.09, 1200, 0.16, 1.1);
      }
    },
    block() {
      playTone(760, 420, 0.10, "square", 0.08);
      playTone(1180, 740, 0.08, "triangle", 0.07);
    },
    guardBreak() {
      playTone(540, 90, 0.35, "sawtooth", 0.20);
      playNoise(0.32, 1600, 0.22, 0.6);
    },
    dash() {
      playNoise(0.14, 1800, 0.10, 1.3);
      playTone(620, 180, 0.12, "sine", 0.09);
    },
    jump() {
      playTone(180, 420, 0.12, "sine", 0.08);
    },
    chargePulse() {
      playTone(140 + Math.random() * 60, 260 + Math.random() * 80, 0.14, "sine", 0.045);
    },
    special() {
      playTone(460, 980, 0.18, "sawtooth", 0.10);
      playNoise(0.16, 1500, 0.12, 1.2);
    },
    beamFire() {
      playTone(140, 460, 0.22, "sawtooth", 0.16);
      playTone(280, 80, 0.65, "sawtooth", 0.12, 0.10);
      playNoise(0.65, 920, 0.18, 0.7, 0.06);
    },
    nova() {
      playTone(220, 38, 0.55, "sawtooth", 0.26);
      playNoise(0.48, 480, 0.28, 0.5);
    },
    clashPulse() {
      playTone(420, 680, 0.09, "square", 0.07);
      playNoise(0.08, 2200, 0.09, 1.4);
    },
    overdrive() {
      playTone(220, 880, 0.36, "sawtooth", 0.13);
      playTone(330, 1320, 0.42, "triangle", 0.11, 0.05);
      playNoise(0.30, 1400, 0.12, 0.8);
    },
    ko() {
      playTone(180, 32, 0.65, "sawtooth", 0.26);
      playNoise(0.55, 520, 0.26, 0.6);
      playTone(110, 40, 0.75, "sine", 0.28, 0.04);
    },
    roundStart() {
      playTone(440, 440, 0.12, "triangle", 0.14);
      playTone(660, 880, 0.28, "triangle", 0.16, 0.12);
    },
    uiClick() {
      playTone(540, 740, 0.06, "triangle", 0.07);
    },
    victory() {
      playTone(523.25, 523.25, 0.14, "triangle", 0.14, 0.00);
      playTone(659.25, 659.25, 0.14, "triangle", 0.14, 0.12);
      playTone(783.99, 783.99, 0.18, "triangle", 0.15, 0.24);
      playTone(1046.5, 1046.5, 0.42, "triangle", 0.18, 0.38);
    },
    // Plays a structured Web Audio synth recipe (NOT a recorded audio file).
    playRecipe(sfxSpec, fallbackName) {
      if (muted) return false;
      const recipe = sfxSpec && Array.isArray(sfxSpec.recipe) ? sfxSpec.recipe : null;
      if (!recipe || recipe.length === 0) {
        if (fallbackName && typeof this[fallbackName] === "function") {
          this[fallbackName]();
          return true;
        }
        return false;
      }
      for (const node of recipe) {
        const delay = Math.max(0, Math.min(2, Number(node.delay) || 0));
        const dur = Math.max(0.02, Math.min(2.5, Number(node.dur) || 0.14));
        const vol = Math.max(0.005, Math.min(0.45, Number(node.vol) || 0.12));
        if (node.type === "noise") {
          playNoise(dur, Math.max(120, Math.min(8000, Number(node.freq) || 1200)), vol, Math.max(0.2, Math.min(12, Number(node.q) || 1.2)), delay);
        } else {
          const wave = ["sine", "triangle", "square", "sawtooth"].includes(node.wave) ? node.wave : "triangle";
          playTone(Number(node.f1) || 320, Number(node.f2) || 160, dur, wave, vol, delay);
        }
      }
      return true;
    },
    // Plays an element/weight-keyed SFX preset so each hero sounds distinct.
    playPreset(element, kind = "special") {
      const PRESETS = {
        shadow: {
          whoosh: [{ type: "noise", freq: 620, dur: 0.14, vol: 0.1, q: 1.8 }, { type: "tone", wave: "sine", f1: 160, f2: 72, dur: 0.16, vol: 0.08 }],
          special: [{ type: "tone", wave: "sawtooth", f1: 180, f2: 52, dur: 0.34, vol: 0.12 }, { type: "noise", freq: 480, dur: 0.28, vol: 0.11, q: 1.2 }],
          ult: [{ type: "tone", wave: "sawtooth", f1: 120, f2: 36, dur: 0.72, vol: 0.2 }, { type: "noise", freq: 420, dur: 0.68, vol: 0.18, q: 0.8 }],
        },
        fire: {
          whoosh: [{ type: "noise", freq: 1100, dur: 0.12, vol: 0.11, q: 0.9 }, { type: "tone", wave: "sawtooth", f1: 240, f2: 96, dur: 0.12, vol: 0.08 }],
          special: [{ type: "noise", freq: 860, dur: 0.26, vol: 0.15, q: 0.7 }, { type: "tone", wave: "sawtooth", f1: 300, f2: 110, dur: 0.28, vol: 0.12 }],
          ult: [{ type: "noise", freq: 720, dur: 0.65, vol: 0.24, q: 0.5 }, { type: "tone", wave: "sawtooth", f1: 210, f2: 55, dur: 0.7, vol: 0.2 }],
        },
        frost: {
          whoosh: [{ type: "noise", freq: 2800, dur: 0.09, vol: 0.08, q: 2.2 }, { type: "tone", wave: "sine", f1: 980, f2: 520, dur: 0.09, vol: 0.06 }],
          special: [{ type: "tone", wave: "triangle", f1: 1120, f2: 660, dur: 0.22, vol: 0.1 }, { type: "noise", freq: 3400, dur: 0.18, vol: 0.09, q: 2.6 }],
          ult: [{ type: "tone", wave: "triangle", f1: 1480, f2: 420, dur: 0.55, vol: 0.15 }, { type: "noise", freq: 2900, dur: 0.52, vol: 0.14, q: 1.8 }],
        },
        lightning: {
          whoosh: [{ type: "noise", freq: 3200, dur: 0.07, vol: 0.11, q: 1.6 }, { type: "tone", wave: "square", f1: 880, f2: 260, dur: 0.07, vol: 0.06 }],
          special: [{ type: "tone", wave: "square", f1: 1320, f2: 240, dur: 0.16, vol: 0.1 }, { type: "noise", freq: 3600, dur: 0.14, vol: 0.12, q: 1.4 }],
          ult: [{ type: "tone", wave: "square", f1: 1620, f2: 140, dur: 0.42, vol: 0.16 }, { type: "noise", freq: 2400, dur: 0.45, vol: 0.2, q: 0.9 }],
        },
        nature: {
          whoosh: [{ type: "noise", freq: 1400, dur: 0.11, vol: 0.09, q: 1.5 }, { type: "tone", wave: "triangle", f1: 420, f2: 210, dur: 0.11, vol: 0.07 }],
          special: [{ type: "tone", wave: "triangle", f1: 380, f2: 760, dur: 0.22, vol: 0.1 }, { type: "noise", freq: 1600, dur: 0.2, vol: 0.1, q: 1.3 }],
          ult: [{ type: "tone", wave: "sawtooth", f1: 220, f2: 520, dur: 0.35, vol: 0.14 }, { type: "noise", freq: 1100, dur: 0.56, vol: 0.18, q: 0.8, delay: 0.06 }],
        },
      };
      const el = PRESETS[element] || PRESETS.fire;
      return this.playRecipe({ recipe: el[kind] || el.special }, kind);
    },
    // Plays an optional recorded voice asset ONLY when marked recorded_file with a valid path.
    playVoice(fighterDef, cue) {
      if (muted || !fighterDef || !fighterDef.voice || !Array.isArray(fighterDef.voice.lines)) return false;
      const line = fighterDef.voice.lines.find((l) => l.cue === cue);
      if (!line || line.status !== "recorded_file" || !line.file) return false;
      try {
        const audio = new Audio(line.file);
        audio.volume = 0.72;
        audio.play().catch(() => {});
        return true;
      } catch (_err) {
        return false;
      }
    },
  };
})();
