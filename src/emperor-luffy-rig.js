// Dedicated procedural rig for Emperor Luffy (local review build).
// Stage 0 (Base): safely delegates to existing Monkey D. Luffy ("straw_hat") without mutation.
// Stage 1 (Gear 4: Boundman): dedicated inflated rubber anatomy, Armament Haki, steam ribbons, visual hover.
// Stage 2 (Gear 5: Sun God Nika): RESERVED / LOCKED — no art or moves implemented here.
window.EmperorLuffyRig = (() => {
  const INK = "#140b16";
  const DEFAULT_PALETTE = {
    skin: "#f3ad79",
    skinLit: "#f9c89f",
    skinShade: "#c77d50",
    scar: "#a85c58",
    scarEdge: "#6e3134",
    hakiBase: "#140a15",
    hakiMid: "#7d1024",
    hakiEdge: "#d41e3c",
    hakiGloss: "#ff6e86",
    vest: "#c81e2c",
    vestShade: "#8c1320",
    vestTrim: "#f2c44d",
    shorts: "#2b60b8",
    shortsShade: "#1b4080",
    cuff: "#f1f5f9",
    cuffShade: "#cbd5e1",
    sash: "#f2c43d",
    sashShade: "#c19216",
    hat: "#f1b84d",
    hatShade: "#c98b2c",
    hatBand: "#d62535",
    hair: "#151222",
  };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
  const easeOutBack = (t) => {
    const c = clamp(t, 0, 1);
    const s = 1.35;
    return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2);
  };

  function getPalette(def) {
    return Object.assign({}, DEFAULT_PALETTE, def?.appearance?.boundmanPalette || null);
  }

  function asBaseFighter(f) {
    return {
      ...f,
      stage: 0,
      def: {
        ...f.def,
        rig: "straw_hat",
      },
    };
  }

  function getDyn(f) {
    if (!f._emp) f._emp = { sashLag: 0, steamLag: 0, speedDir: 1, hover: 0 };
    return f._emp;
  }

  function advance(f, dt) {
    const d = getDyn(f);
    const vx = f.vx || 0;
    const targetLag = clamp(-vx * 0.08 * (f.facing || 1), -38, 38);
    d.sashLag += (targetLag - d.sashLag) * Math.min(1, dt * 8.5);
    const targetSteam = clamp(-vx * 0.11 * (f.facing || 1), -52, 52);
    d.steamLag += (targetSteam - d.steamLag) * Math.min(1, dt * 6.0);
    const targetHover = (f.stage === 1 && f.state !== "ko") ? 1 : 0;
    d.hover += (targetHover - d.hover) * Math.min(1, dt * 10);
  }

  function boundmanPortrait(def) {
    const pal = getPalette(def);
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="empBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#3a0d1c"/><stop offset="100%" stop-color="#0d0814"/>
        </radialGradient>
      </defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#empBg)"/>
      <!-- Steam halo wisps -->
      <path d="M-26 12 Q-31 -8 -16 -21 Q-2 -29 14 -21 Q29 -10 25 14" fill="none" stroke="#f1f5f9" stroke-width="5.2" opacity="0.88"/>
      <path d="M-22 18 Q-28 2 -19 -10" fill="none" stroke="#cbd5e1" stroke-width="2.5" opacity="0.7"/>
      <!-- Straw hat rim peeking behind back socket -->
      <ellipse cx="0" cy="-2" rx="18" ry="8" fill="${pal.hat}" stroke="${INK}" stroke-width="2"/>
      <!-- Inflated shoulders & open red vest -->
      <path d="M-30 34 Q-32 8 -14 5 L14 5 Q32 8 30 34 Z" fill="${pal.skin}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M-30 34 Q-32 10 -15 6 L-12 28 L-28 34 Z M30 34 Q32 10 15 6 L12 28 L28 34 Z" fill="${pal.vest}" stroke="${INK}" stroke-width="1.8"/>
      <!-- Curved Haki shoulder markings -->
      <path d="M-15 6 Q-6 12 -9 22 Q-14 14 -20 14 Z M15 6 Q6 12 9 22 Q14 14 20 14 Z" fill="${pal.hakiBase}" stroke="${pal.hakiEdge}" stroke-width="1"/>
      <!-- Chest X-scar -->
      <path d="M-6 15 L6 27 M6 15 L-6 27" stroke="${pal.scar}" stroke-width="3.6"/>
      <!-- Big hardened corner fist accent -->
      <circle cx="-22" cy="24" r="10.5" fill="${pal.hakiBase}" stroke="${pal.hakiEdge}" stroke-width="1.6"/>
      <ellipse cx="-25" cy="20" rx="2.6" ry="1.8" fill="${pal.hakiGloss}" opacity="0.85"/>
      <!-- Neck + chin cord -->
      <rect x="-7" y="-2" width="14" height="10" rx="3" fill="${pal.skin}" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-11 6 Q0 12 11 6" fill="none" stroke="#f8fafc" stroke-width="1.4"/>
      <!-- Head & spiky hair -->
      <path d="M-12 -14 L-17 -6 -13 -4 -14 4 -9 -3 -5 -1 -4 -8 1 -2 3 -8 8 -2 12 -6 15 -2 14 -14 7 -22 1 -18 -5 -22 Z" fill="${pal.hair}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-11 -9 Q-13 6 -3 9 Q7 11 11 3 L11 -9 Z" fill="${pal.skin}" stroke="${INK}" stroke-width="2"/>
      <!-- Intense eyes & brows -->
      <path d="M-8 -2 L-1 -1 M3 -1 L9 -3" stroke="${INK}" stroke-width="2.1"/>
      <circle cx="-4.5" cy="1.2" r="1.4" fill="${INK}"/>
      <circle cx="5.5" cy="0.8" r="1.4" fill="${INK}"/>
      <!-- Under-eye scar -->
      <path d="M4.5 3.8 Q7 4.8 9 3.2" stroke="${pal.scarEdge}" stroke-width="1"/>
      <!-- Gritted teeth -->
      <rect x="-5" y="4.8" width="10" height="3.2" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
      <path d="M-5 6.4 H5 M-1.6 4.8 V8 M1.6 4.8 V8" stroke="${INK}" stroke-width="0.7"/>
    </svg>`;
  }

  function nikaPortrait() {
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="nikaBg" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stop-color="#f8fbff"/><stop offset="48%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#0b1130"/>
        </radialGradient>
      </defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#nikaBg)"/>
      <!-- Glowing moon halo behind head -->
      <circle cx="0" cy="-6" r="24" fill="#e0f2fe" opacity="0.28"/>
      <!-- Hagoromo cloud scarf ring -->
      <path d="M-24 22 Q-31 0 -18 -18 Q-4 -29 14 -20 Q31 -8 24 22" fill="none" stroke="#c7d2fe" stroke-width="8"/>
      <path d="M-24 22 Q-31 0 -18 -18 Q-4 -29 14 -20 Q31 -8 24 22" fill="none" stroke="#ffffff" stroke-width="5.2"/>
      <!-- White open shirt + bare torso X-scar + purple sash peek -->
      <path d="M-24 34 Q-24 12 -10 10 L10 10 Q24 12 24 34 Z" fill="#f3ad79" stroke="${INK}" stroke-width="2.2"/>
      <path d="M-24 34 Q-23 12 -9 10 L-8 34 Z M24 34 Q23 12 9 10 L8 34 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-5 16 L5 26 M5 16 L-5 26" stroke="#a85c58" stroke-width="2.8"/>
      <rect x="-12" y="29" width="24" height="5" fill="#9333ea" stroke="${INK}" stroke-width="1.2"/>
      <!-- Pure white flame-like hair -->
      <path d="M-15 -2 Q-24 -8 -18 -18 Q-12 -28 -2 -25 Q8 -31 15 -21 Q25 -16 17 -4 Q15 4 9 6 L-11 6 Q-15 3 -15 -2 Z" fill="#ffffff" stroke="#1e1b4b" stroke-width="1.6"/>
      <!-- Head -->
      <path d="M-11 -9 Q-13 6 -2 9 Q9 10 12 2 L12 -9 Z" fill="#f5b889" stroke="${INK}" stroke-width="1.8"/>
      <!-- White swirling eyebrows -->
      <path d="M-9 -4 Q-5 -8 -1 -4 M3 -4 Q7 -8 10 -4" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <!-- Crimson/pink-red ringed eyes -->
      <circle cx="-4.2" cy="0.2" r="2.8" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
      <circle cx="-4.2" cy="0.2" r="1.7" fill="none" stroke="#f43f5e" stroke-width="1.2"/>
      <circle cx="5.2" cy="0" r="2.8" fill="#ffffff" stroke="${INK}" stroke-width="1"/>
      <circle cx="5.2" cy="0" r="1.7" fill="none" stroke="#f43f5e" stroke-width="1.2"/>
      <!-- Joyful wide Nika grin -->
      <path d="M-6 4 Q0 11 7 4 Z" fill="#ffffff" stroke="${INK}" stroke-width="1.2"/>
    </svg>`;
  }

  function portrait(def, stage) {
    if (def.rig !== "emperor_straw") return "";
    // Stage 0 = Base (delegate safely to Luffy portrait); Stage 1 = Boundman; Stage 2 = Gear 5 (Sun God Nika).
    if ((stage || 0) === 0) {
      return window.FighterRigs.portrait(Object.assign({}, def, { rig: "straw_hat" }), 0);
    }
    if (stage >= 2) return nikaPortrait();
    return boundmanPortrait(def);
  }

  // Gear 5 (Sun God Nika) — weightless, buoyant cartoon pose solver
  function nikaPose(f, p, time) {
    const bounce = Math.sin(time * 6.5 + (f.slot || 0));
    const speedRatio = clamp(Math.abs(f.vx || 0) / 360, 0, 1);
    const hoverY = f.state === "ko" ? 0 : (-10 - Math.abs(bounce) * 7);

    p.hoverY = hoverY;
    p.nika = true;
    p.squashX = 1;
    p.squashY = 1;
    p.expr = "grin";
    p.footScale = 1;
    p.fistScale = 1;
    p.rubberSheet = false;
    p.skyGrab = false;
    p.kaminariBolt = false;
    p.cymbal = false;
    p.rocket = false;
    p.gatling = false;
    p.wobble = 0;

    p.hipX = 0; p.hipY = -48 + hoverY;
    p.shoulderX = 2 + bounce * 2; p.shoulderY = -88 + hoverY - bounce * 2;
    p.headX = 4 + bounce * 2; p.headY = -114 + hoverY - bounce * 2.5;
    p.lKneeX = -14; p.lKneeY = -24 + hoverY;
    p.rKneeX = 18; p.rKneeY = -22 + hoverY;
    p.lFootX = -18; p.lFootY = 2 + hoverY;
    p.rFootX = 16; p.rFootY = -2 + hoverY;
    p.lElbowX = -22; p.lElbowY = -74 + hoverY;
    p.rElbowX = 26; p.rElbowY = -76 + hoverY;
    p.lHandX = -32; p.lHandY = -58 + hoverY + bounce * 5;
    p.rHandX = 36; p.rHandY = -66 + hoverY - bounce * 5;

    const st = f.state;
    if (st === "run") {
      // Cartoon figure-8 spinning leg run
      const spin = time * 20;
      p.hipX = 8; p.shoulderX = 22; p.headX = 28;
      p.shoulderY = -86 + hoverY; p.headY = -111 + hoverY;
      p.lKneeX = -10 + Math.cos(spin) * 18; p.lKneeY = -22 + Math.sin(spin * 2) * 10 + hoverY;
      p.lFootX = -14 + Math.cos(spin) * 28; p.lFootY = -8 + Math.sin(spin) * 14 + hoverY;
      p.rKneeX = 6 + Math.cos(spin + Math.PI) * 18; p.rKneeY = -22 + Math.sin((spin + Math.PI) * 2) * 10 + hoverY;
      p.rFootX = 6 + Math.cos(spin + Math.PI) * 28; p.rFootY = -8 + Math.sin(spin + Math.PI) * 14 + hoverY;
      p.lElbowX = -18; p.lHandX = -40; p.lHandY = -72 + hoverY;
      p.rElbowX = 40; p.rHandX = 56; p.rHandY = -84 + hoverY;
      p.squashX = 1.08 + speedRatio * 0.08; p.squashY = 0.94;
    } else if (st === "jump" || st === "fall") {
      const up = st === "jump";
      p.lKneeX = -18; p.lKneeY = -28 + hoverY; p.lFootX = -26; p.lFootY = (up ? -6 : -14) + hoverY;
      p.rKneeX = 26; p.rKneeY = -36 + hoverY; p.rFootX = 34; p.rFootY = (up ? -14 : -4) + hoverY;
      p.lHandX = -32; p.lHandY = (up ? -104 : -78) + hoverY;
      p.rHandX = 36; p.rHandY = (up ? -122 : -92) + hoverY;
      p.squashY = up ? 1.08 : 0.94;
    } else if (st === "charge") {
      // Drums of Liberation relaxed grinning pose (hand near head/hip)
      const beat = Math.sin(time * 16);
      p.hipY = -46 + hoverY + beat * 3;
      p.shoulderX = -2; p.shoulderY = -86 + hoverY + beat * 2;
      p.headX = 0; p.headY = -112 + hoverY + beat * 2;
      p.lElbowX = -26; p.lHandX = -12; p.lHandY = -52 + hoverY;
      p.rElbowX = 28; p.rElbowY = -104 + hoverY; p.rHandX = 16; p.rHandY = -120 + hoverY;
      p.expr = "grin";
    } else if (st === "dash") {
      // Cartoon squash-and-stretch slip dodge
      p.squashX = 1.32; p.squashY = 0.72;
      p.shoulderX = 22; p.headX = 30; p.shoulderY = -74 + hoverY; p.headY = -92 + hoverY;
      p.lHandX = -46; p.rHandX = 48;
    } else if (st === "block") {
      // Rubberized elastic trampoline sheet pulled up in front
      p.rubberSheet = true;
      p.shoulderX = -8; p.headX = -6;
      p.lElbowX = 10; p.lHandX = 34; p.lHandY = -82 + hoverY;
      p.rElbowX = 14; p.rHandX = 38; p.rHandY = -54 + hoverY;
      p.expr = "focus";
    } else if (st === "speed") {
      // Sky-Grab Launch: reach forward grabbing air, slingshot horizontal body
      p.skyGrab = true;
      p.shoulderX = 24; p.headX = 32;
      p.shoulderY = -78 + hoverY; p.headY = -98 + hoverY;
      p.rElbowX = 52; p.rHandX = 82; p.rHandY = -78 + hoverY;
      p.lElbowX = -28; p.lHandX = -56; p.lHandY = -66 + hoverY;
      p.lFootX = -48; p.rFootX = -24;
      p.squashX = 1.24; p.squashY = 0.85;
    } else if (st === "transform") {
      const dur = f.def.evolutions?.[2]?.transformDuration || 0.62;
      const u = clamp(f.stateTime / dur, 0, 1);
      const pop = Math.sin(u * Math.PI);
      p.hoverY = -14 - pop * 18;
      p.hipY = -48 + p.hoverY; p.shoulderY = -90 + p.hoverY; p.headY = -118 + p.hoverY;
      p.lHandX = -42 - pop * 12; p.lHandY = -100 + p.hoverY;
      p.rHandX = 44 + pop * 12; p.rHandY = -118 + p.hoverY;
      p.expr = "grin";
    } else if (st === "hitstun" || st === "guardbreak") {
      p.shoulderX = -18; p.headX = -28; p.squashX = 0.84; p.squashY = 1.14;
      p.expr = "damage";
    } else if (st === "ko") {
      p.hoverY = 0; p.hipX = -6; p.hipY = -14; p.shoulderX = -42; p.shoulderY = -14;
      p.headX = -66; p.headY = -16;
      p.lKneeX = 20; p.lKneeY = -10; p.lFootX = 42; p.lFootY = -2;
      p.rKneeX = 24; p.rKneeY = -18; p.rFootX = 40; p.rFootY = -6;
      p.expr = "damage";
    } else if (st === "victory") {
      p.hoverY = -18 - Math.abs(Math.sin(time * 5)) * 8;
      p.hipY = -48 + p.hoverY; p.shoulderY = -88 + p.hoverY; p.headY = -116 + p.hoverY;
      p.lHandX = -32; p.lHandY = -74 + p.hoverY;
      p.rElbowX = 28; p.rElbowY = -118 + p.hoverY; p.rHandX = 22; p.rHandY = -152 + p.hoverY;
      p.expr = "grin";
    }

    const move = st === "attack" ? f.activeMove : st === "special" ? f.activeSpecialDef :
      st === "ult" ? f.activeUltDef : null;
    if (!move) return;

    const shot = f.shotPose;
    const age = f.stateTime + (move.cinematic && f.shotReturned ? 0.16 : 0);
    const s = Techniques.sample(move, age, f.strikeLimit ?? move.reach);
    const drive = shot ? shot.drive : s.extension;

    if (move.pose === "kaminari") {
      // Leap upward & grab jagged lightning bolt from above, aiming diagonally down!
      p.kaminariBolt = true;
      p.hoverY = -48 * clamp(age / Math.max(0.12, move.startup), 0.3, 1);
      p.hipY = -48 + p.hoverY; p.shoulderY = -88 + p.hoverY; p.headY = -114 + p.hoverY;
      p.lKneeX = -16; p.lKneeY = -20 + p.hoverY; p.lFootX = -8; p.lFootY = 2 + p.hoverY;
      p.rKneeX = 26; p.rKneeY = -36 + p.hoverY; p.rFootX = 16; p.rFootY = -10 + p.hoverY;
      const aim = age < move.startup ? 0 : clamp((age - move.startup) / 0.16, 0, 1);
      p.rElbowX = lerp(-24, 34, aim); p.rElbowY = lerp(-104, -92, aim) + p.hoverY;
      p.rHandX = lerp(-42, 66, aim); p.rHandY = lerp(-124, -76, aim) + p.hoverY;
      p.lElbowX = -26; p.lHandX = -38; p.lHandY = -66 + p.hoverY;
      p.expr = "focus";
      p.strike = { hand: "r", drive: aim, move, beat: 0 };
      return;
    }

    if (move.pose === "gigant_stamp") {
      // Giant foot slamming straight down from above
      const slam = clamp((age - move.startup * 0.5) / 0.16, 0, 1);
      p.footScale = 1 + slam * 3.1;
      p.hoverY = -42 * (1 - slam * 0.75);
      p.shoulderX = -12; p.headX = -14;
      p.hipY = -48 + p.hoverY; p.shoulderY = -88 + p.hoverY; p.headY = -114 + p.hoverY;
      p.rKneeX = 28; p.rKneeY = lerp(-62, -30, slam) + p.hoverY;
      p.rFootX = 64; p.rFootY = lerp(-86, -6, slam) + p.hoverY;
      p.lHandX = -36; p.rHandX = -24;
      p.expr = "grin";
      p.strike = { hand: "foot", drive: slam, move, beat: 0 };
      return;
    }

    if (move.pose === "dawn_rocket") {
      // Slingshot torso stretched horizontally forward like a living bullet
      p.rocket = true;
      const wind = age < move.startup ? age / move.startup : 0;
      p.shoulderX = lerp(-34 * wind, 125 * drive, drive > 0 ? 1 : 0);
      p.headX = p.shoulderX + 24;
      p.shoulderY = -68 + hoverY; p.headY = -74 + hoverY;
      p.hipX = lerp(-24 * wind, 45 * drive, drive > 0 ? 1 : 0);
      p.lHandX = -68; p.rHandX = -68;
      p.lHandY = -72 + hoverY; p.rHandY = -62 + hoverY;
      p.squashX = 1.3 + drive * 0.5; p.squashY = 0.72;
      p.expr = "focus";
      p.strike = { hand: "body", drive, move, beat: 0 };
      return;
    }

    if (move.pose === "dawn_cymbal") {
      // Giant twin clapping palms
      p.cymbal = true;
      const clap = Math.sin(clamp((age - move.startup * 0.6) / 0.14, 0, 1) * Math.PI);
      const spread = lerp(68, 8, clap);
      p.lHandX = 56; p.lHandY = -74 + hoverY - spread * 0.5;
      p.rHandX = 56; p.rHandY = -74 + hoverY + spread * 0.5;
      p.fistScale = 2.1;
      p.expr = "grin";
      p.strike = { hand: "both", drive: clap, move, beat: 0 };
      return;
    }

    if (move.pose === "dawn_gatling") {
      p.gatling = true;
      const hand = s.beat % 2 ? "l" : "r";
      const reachX = Math.min(move.reach, f.strikeLimit ?? move.reach) * (0.55 + 0.45 * Math.max(0.2, s.extension));
      p.shoulderX = 16; p.headX = 20;
      p[hand + "HandX"] = reachX; p[hand + "HandY"] = (s.height || -68) + hoverY * 0.25;
      p[hand + "ElbowX"] = reachX * 0.45; p[hand + "ElbowY"] = -72 + hoverY;
      p.fistScale = 1.32;
      p.expr = "grin";
      p.strike = { hand, drive: s.extension, move, beat: s.beat };
      return;
    }

    if (move.pose === "bajrang") {
      // Leap high into the air and command the giant Bajrang Gun fist descending from the sky (no horizontal stretch!)
      const riseT = clamp(age / Math.max(0.18, move.startup), 0, 1);
      const total = move.startup + (move.cinematic ? 0.5 : move.active) + move.recovery;
      const fallT = clamp((age - (total - move.recovery * 0.85)) / Math.max(0.15, move.recovery * 0.85), 0, 1);
      const airLift = riseT * (1 - ease(fallT));
      p.hoverY = -135 * airLift;
      p.hipY = -48 + p.hoverY;
      p.shoulderY = -88 + p.hoverY;
      p.headY = -114 + p.hoverY;
      p.lKneeX = -18; p.lKneeY = -28 + p.hoverY; p.lFootX = -26; p.lFootY = -10 + p.hoverY;
      p.rKneeX = 24; p.rKneeY = -36 + p.hoverY; p.rFootX = 32; p.rFootY = -16 + p.hoverY;
      // Arm raised/thrusting straight down toward the falling sky fist
      p.lElbowX = -28; p.lElbowY = -98 + p.hoverY; p.lHandX = -38; p.lHandY = -114 + p.hoverY;
      p.rElbowX = 26; p.rElbowY = -66 + p.hoverY; p.rHandX = 34; p.rHandY = -38 + p.hoverY;
      p.fistScale = 1.18;
      p.expr = "grin";
      p.strike = { hand: "r", drive: 0, move, beat: 0 };
      return;
    }

    // Dawn Whip stages (1, 2, 3), Dawn Pistol (with wobble on miss recovery)
    const hand = move.pose === "whip_back" ? "l" : "r";
    const isPistol = move.pose === "dawn_pistol";
    const isRecovering = age > move.startup + move.active;
    if (isPistol && isRecovering) p.wobble = Math.sin(age * 46) * 9 * (1 - clamp((age - move.startup - move.active) / Math.max(0.1, move.recovery), 0, 1));
    const stretchX = lerp(-24, s.x, drive);
    p.shoulderX = 18 * drive; p.headX = p.shoulderX + 4;
    p[hand + "ElbowX"] = (p.shoulderX + stretchX) * 0.48;
    p[hand + "ElbowY"] = -74 + hoverY + (move.pose === "whip_slap" ? -28 * (1 - drive) : 0) + p.wobble;
    p[hand + "HandX"] = stretchX;
    p[hand + "HandY"] = -68 + hoverY + (s.height + 68) * drive + p.wobble;
    p.fistScale = isPistol ? (1.28 + drive * 0.4) : 1.05 + drive * 0.2;
    p.expr = isPistol ? "focus" : "grin";
    p.strike = { hand, drive, move, beat: s.beat };
  }

  function pose(f, p, time) {
    if (f.def.rig !== "emperor_straw") return;
    if ((f.stage || 0) === 0) {
      return window.FighterRigs.pose(asBaseFighter(f), p, time);
    }
    if (f.stage >= 2) {
      return nikaPose(f, p, time);
    }
    // Stage 1 — Gear 4: Boundman dedicated pose solver (visual hover kept separate from f.y physics!)
    const bob = Math.sin(time * 4.4 + (f.slot || 0));
    const speedRatio = clamp(Math.abs(f.vx || 0) / 360, 0, 1);
    const hoverActive = f.state === "ko" ? 0 : 1;
    let transformInflate = 1;
    if (f.state === "transform") {
      const dur = f.def.evolutions?.[1]?.transformDuration || 0.56;
      const u = clamp(f.stateTime / dur, 0, 1);
      // 0..0.22 coat arm near mouth, 0.22..0.72 inflate torso & fists + lift hover, 0.72..1 settle
      transformInflate = u < 0.22 ? 0.08 * ease(u / 0.22) : easeOutBack((u - 0.22) / 0.56);
    }
    const baseHover = (-17 - bob * 4.5) * hoverActive * clamp(transformInflate, 0, 1.08);

    p.hoverY = baseHover;
    p.inflate = clamp(transformInflate, 0, 1.12);
    p.lFistScale = 1.0;
    p.rFistScale = 1.0;
    p.steamBoost = 0;
    p.hakiGlow = 0;
    p.expr = "idle";
    p.barrage = false;
    p.leoBlast = false;
    p.rhinoKick = false;
    p.afterFists = 0;

    // Default wide Boundman standing hover stance
    p.hipX = 0; p.hipY = -44 + baseHover;
    p.shoulderX = 2; p.shoulderY = -88 + baseHover - bob * 1.4;
    p.headX = 4; p.headY = -114 + baseHover - bob * 1.6;
    p.lKneeX = -20; p.lKneeY = -20 + baseHover;
    p.rKneeX = 22; p.rKneeY = -19 + baseHover;
    p.lFootX = -15; p.lFootY = 2 + baseHover;
    p.rFootX = 16; p.rFootY = 4 + baseHover;
    p.lElbowX = -32; p.lElbowY = -74 + baseHover;
    p.rElbowX = 30; p.rElbowY = -72 + baseHover;
    p.lHandX = -34; p.lHandY = -56 + baseHover + bob * 2.5;
    p.rHandX = 44; p.rHandY = -66 + baseHover - bob * 2.5;

    const st = f.state;
    if (st === "run") {
      const stride = Math.sin(time * 12);
      p.hipX = 6; p.shoulderX = 16; p.headX = 22;
      p.shoulderY = -84 + baseHover + Math.abs(stride) * 3;
      p.headY = -110 + baseHover + Math.abs(stride) * 3;
      p.lKneeX = -24 + stride * 7; p.rKneeX = 14 - stride * 7;
      p.lFootX = -32 + stride * 8; p.rFootX = -2 - stride * 8;
      p.lFootY = -2 + baseHover; p.rFootY = 1 + baseHover;
      p.lElbowX = -24; p.lHandX = -38; p.lHandY = -62 + baseHover;
      p.rElbowX = 36; p.rHandX = 50; p.rHandY = -70 + baseHover;
      p.steamBoost = 0.5 + speedRatio * 0.4;
      p.expr = "attack";
    } else if (st === "jump" || st === "fall") {
      const up = st === "jump";
      p.lKneeX = -22; p.lKneeY = -26 + baseHover; p.lFootX = -16; p.lFootY = (up ? -4 : -10) + baseHover;
      p.rKneeX = 24; p.rKneeY = -28 + baseHover; p.rFootX = 18; p.rFootY = (up ? -2 : -12) + baseHover;
      p.lHandX = -36; p.lHandY = (up ? -94 : -72) + baseHover;
      p.rHandX = 42; p.rHandY = (up ? -102 : -78) + baseHover;
      p.steamBoost = 0.45;
    } else if (st === "charge") {
      const pulse = Math.sin(time * 22);
      p.hipY = -38 + baseHover; p.shoulderY = -80 + baseHover; p.headY = -104 + baseHover;
      p.lElbowX = -38; p.lElbowY = -66 + baseHover; p.lHandX = -18 + pulse * 1.5; p.lHandY = -58 + baseHover;
      p.rElbowX = 38; p.rElbowY = -66 + baseHover; p.rHandX = 22 - pulse * 1.5; p.rHandY = -58 + baseHover;
      p.lKneeX = -26; p.rKneeX = 26;
      p.lFistScale = 1.1; p.rFistScale = 1.1;
      p.steamBoost = 0.95;
      p.hakiGlow = 0.65 + 0.35 * (pulse * 0.5 + 0.5);
      p.expr = "attack";
    } else if (st === "block") {
      // Crossed oversized hardened forearms in front of chest
      p.shoulderX = -4; p.headX = -2;
      p.lElbowX = -18; p.lElbowY = -72 + baseHover; p.lHandX = 24; p.lHandY = -84 + baseHover;
      p.rElbowX = 12; p.rElbowY = -68 + baseHover; p.rHandX = 26; p.rHandY = -62 + baseHover;
      p.lKneeX = -24; p.rKneeX = 24; p.lFootX = -28; p.rFootX = 22;
      p.lFistScale = 1.12; p.rFistScale = 1.12;
      p.hakiGlow = 0.45;
    } else if (st === "dash") {
      // Short elastic bounce dodge
      const u = clamp(f.stateTime / (f.def.stats.dashDuration || 0.16), 0, 1);
      const bounce = Math.sin(u * Math.PI);
      p.hoverY = baseHover - bounce * 10;
      p.hipY = -42 + p.hoverY; p.shoulderY = -82 + p.hoverY; p.headY = -107 + p.hoverY;
      p.shoulderX = 16 * bounce; p.headX = 20 * bounce;
      p.lKneeX = -26; p.rKneeX = 18;
      p.lHandX = -42; p.rHandX = 28;
      p.steamBoost = 0.85;
    } else if (st === "speed") {
      // Explosive air propulsion lunge
      p.shoulderX = 24; p.headX = 28;
      p.shoulderY = -78 + baseHover; p.headY = -102 + baseHover;
      p.lElbowX = -28; p.lHandX = -58; p.lHandY = -74 + baseHover;
      p.rElbowX = -14; p.rHandX = -48; p.rHandY = -62 + baseHover;
      p.lKneeX = -26; p.lFootX = -44; p.lFootY = -2 + baseHover;
      p.rKneeX = 12; p.rFootX = -20; p.rFootY = -8 + baseHover;
      p.steamBoost = 1.3;
      p.expr = "attack";
    } else if (st === "transform") {
      const dur = f.def.evolutions?.[1]?.transformDuration || 0.56;
      const u = clamp(f.stateTime / dur, 0, 1);
      if (u < 0.25) {
        // Coat arm with Haki and bring toward mouth
        p.rElbowX = 22; p.rElbowY = -80 + baseHover;
        p.rHandX = 14; p.rHandY = -104 + baseHover;
        p.lHandX = -26; p.lHandY = -64 + baseHover;
        p.hakiGlow = 0.8;
      } else {
        // Dramatic chest swell & outward flex
        const flex = Math.sin(clamp((u - 0.25) / 0.75, 0, 1) * Math.PI);
        p.lElbowX = -38 - flex * 12; p.lHandX = -50 - flex * 14; p.lHandY = -68 + baseHover;
        p.rElbowX = 38 + flex * 12; p.rHandX = 52 + flex * 14; p.rHandY = -68 + baseHover;
        p.hakiGlow = 0.9 * (1 - u * 0.4);
      }
      p.steamBoost = 1.4;
      p.expr = "attack";
    } else if (st === "hitstun" || st === "guardbreak") {
      p.shoulderX = -16; p.headX = -22; p.headY = -108 + baseHover;
      p.lHandX = -42; p.lHandY = -88 + baseHover;
      p.rHandX = 10; p.rHandY = -98 + baseHover;
      p.expr = "damage";
    } else if (st === "ko") {
      p.hoverY = 0; p.hipX = -6; p.hipY = -14; p.shoulderX = -42; p.shoulderY = -14;
      p.headX = -66; p.headY = -16;
      p.lKneeX = 20; p.lKneeY = -10; p.lFootX = 42; p.lFootY = -2;
      p.rKneeX = 24; p.rKneeY = -18; p.rFootX = 40; p.rFootY = -6;
      p.lHandX = -32; p.lHandY = -4; p.rHandX = -62; p.rHandY = -2;
      p.expr = "damage";
    } else if (st === "victory") {
      p.shoulderX = 4; p.headX = 6;
      p.lElbowX = -34; p.lHandX = -42; p.lHandY = -74 + baseHover;
      p.rElbowX = 36; p.rElbowY = -112 + baseHover; p.rHandX = 28; p.rHandY = -144 + baseHover;
      p.rFistScale = 1.25;
      p.steamBoost = 0.7;
      p.expr = "victory";
    }

    const move = st === "attack" ? f.activeMove : st === "special" ? f.activeSpecialDef :
      st === "ult" ? f.activeUltDef : null;
    if (!move) return;

    const shot = f.shotPose;
    const age = f.stateTime + (move.cinematic && f.shotReturned ? 0.16 : 0);
    const s = Techniques.sample(move, age, f.strikeLimit ?? move.reach);
    const drive = shot ? shot.drive : s.extension;
    p.expr = "attack";
    p.steamBoost = Math.max(p.steamBoost, 0.55 + drive * 0.85);
    p.hakiGlow = Math.max(p.hakiGlow, 0.35 + drive * 0.55);

    if (move.pose === "rhino") {
      // Double-foot flying kick (Rhino Schneider)
      p.rhinoKick = true;
      const wind = clamp(age / move.startup, 0, 1);
      const kick = Math.max(drive, 0);
      p.shoulderX = -14 + kick * 12; p.shoulderY = -88 + baseHover - kick * 8;
      p.headX = p.shoulderX - 2; p.headY = p.shoulderY - 24;
      p.hipX = -6 + kick * 18; p.hipY = -48 + baseHover - kick * 10;
      const reachX = lerp(-2, Math.min(move.reach, f.strikeLimit ?? move.reach) * 0.62, kick);
      const kneeX = lerp(-12 + 12 * wind, reachX * 0.55, kick);
      p.lKneeX = kneeX - 4; p.lKneeY = lerp(-28, -54, kick) + baseHover;
      p.rKneeX = kneeX + 6; p.rKneeY = lerp(-22, -48, kick) + baseHover;
      p.lFootX = reachX - 6; p.lFootY = lerp(-14, -56, kick) + baseHover;
      p.rFootX = reachX + 12; p.rFootY = lerp(-8, -48, kick) + baseHover;
      // Arms back for elastic balance
      p.lElbowX = -38; p.lElbowY = -82 + baseHover; p.lHandX = -60; p.lHandY = -72 + baseHover;
      p.rElbowX = -22; p.rElbowY = -70 + baseHover; p.rHandX = -46; p.rHandY = -58 + baseHover;
      p.strike = { hand: "feet", drive: kick, move, beat: 0 };
      return;
    }

    if (move.pose === "leo") {
      // Synchronized dual-arm palm/fist blast (Leo Bazooka)
      p.leoBlast = true;
      const wind = Math.sin(Math.PI * clamp(age / move.startup, 0, 1));
      const x = lerp(-44 * wind, Math.min(move.reach, f.strikeLimit ?? move.reach) * 0.88, drive);
      p.shoulderX = -10 * wind + 26 * drive; p.headX = p.shoulderX + 3;
      p.lElbowX = (p.shoulderX + x) * 0.44 - 16 * (1 - drive); p.lElbowY = -78 + baseHover;
      p.rElbowX = (p.shoulderX + x) * 0.44 - 12 * (1 - drive); p.rElbowY = -66 + baseHover;
      p.lHandX = x - 8; p.lHandY = -78 + baseHover;
      p.rHandX = x + 6; p.rHandY = -66 + baseHover;
      p.lFistScale = 1.2 + drive * 0.45;
      p.rFistScale = 1.2 + drive * 0.45;
      p.strike = { hand: "both", drive, move, beat: 0 };
      return;
    }

    if (move.pose === "kong_organ" || move.pose === "barrage") {
      // Alternating rapid Haki barrage with connected arms & controlled afterimage fists
      p.barrage = true;
      const hand = s.beat % 2 ? "l" : "r";
      const back = hand === "r" ? "l" : "r";
      const ext = Math.max(0.2, s.extension);
      const reachX = Math.min(move.reach, f.strikeLimit ?? move.reach) * (0.55 + 0.45 * ext);
      p.shoulderX = 14; p.headX = 18;
      p[hand + "ElbowX"] = reachX * 0.48; p[hand + "ElbowY"] = -74 + baseHover;
      p[hand + "HandX"] = reachX; p[hand + "HandY"] = (s.height || -68) + baseHover * 0.25;
      p[back + "ElbowX"] = 18; p[back + "ElbowY"] = -66 + baseHover;
      p[back + "HandX"] = 58 + (s.beat % 3) * 18; p[back + "HandY"] = -62 + (s.beat % 2 ? -14 : 12) + baseHover;
      p[hand + "FistScale"] = 1.22 + (move.pose === "kong_organ" ? 0.28 : 0.16);
      p[back + "FistScale"] = 1.12;
      p.afterFists = move.pose === "kong_organ" ? 5 : 3;
      p.strike = { hand, drive: ext, move, beat: s.beat };
      return;
    }

    // Single-arm punches: Right Piston, Left Piston, Heavy Compression, Kong Gun, King Kong Gun
    const hand = move.pose === "left_piston" ? "l" : "r";
    const back = hand === "r" ? "l" : "r";
    const isKong = move.pose === "kong_gun" || move.pose === "king_kong";
    const isKing = move.pose === "king_kong";
    const wind = isKong ? Math.sin(Math.PI * clamp(age / move.startup, 0, 1)) : 0;
    const coilX = shot ? -42 - shot.pull * 46 : -26 - wind * 40;
    const targetX = shot ? coilX * (1 - drive) + 215 * drive : lerp(coilX, s.x, drive);
    const targetY = shot ? -68 + baseHover : -68 + baseHover + (s.height + 68) * drive;
    p.shoulderX = -10 * wind + 24 * drive; p.headX = p.shoulderX + 3;
    p.hipX = -6 * wind + 8 * drive;
    p[back + "ElbowX"] = -32; p[back + "ElbowY"] = -72 + baseHover;
    p[back + "HandX"] = -28 - 22 * drive; p[back + "HandY"] = -64 + baseHover;
    p[hand + "ElbowX"] = (p.shoulderX + targetX) * 0.45 - 20 * (1 - drive);
    p[hand + "ElbowY"] = (p.shoulderY + targetY) * 0.5 + 14 * (1 - drive);
    p[hand + "HandX"] = targetX;
    p[hand + "HandY"] = targetY;
    p[hand + "FistScale"] = isKing
      ? (1.28 + (shot ? shot.pull * 1.85 + drive * 0.65 : drive * 1.5))
      : isKong
        ? (1.25 + drive * 0.45 + wind * 0.15)
        : (1.08 + drive * 0.25);
    p.strike = { hand, drive, wind, move, beat: s.beat };
  }

  // Draws connected oversized Armament Haki fist with knuckles, fingers & glossy highlights
  function drawBoundmanFist(ctx, x, y, angle, scale, pal, glow = 0, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Outer knuckle silhouette
    ctx.beginPath();
    ctx.moveTo(-14, -13);
    ctx.quadraticCurveTo(-4, -18, 12, -16);
    ctx.quadraticCurveTo(22, -14, 21, -4);
    ctx.quadraticCurveTo(23, 5, 19, 13);
    ctx.quadraticCurveTo(10, 19, -4, 17);
    ctx.quadraticCurveTo(-15, 16, -15, 4);
    ctx.closePath();
    ctx.fillStyle = pal.hakiBase;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = glow > 0.2 ? pal.hakiEdge : INK;
    ctx.stroke();

    // Inner dark crimson rim highlight
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.quadraticCurveTo(4, -14, 16, -11);
    ctx.quadraticCurveTo(19, -2, 16, 10);
    ctx.strokeStyle = pal.hakiMid;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // 4 curved finger divisions
    ctx.strokeStyle = pal.hakiEdge;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const fy = -10.5 + i * 6.8;
      ctx.beginPath();
      ctx.roundRect(1, fy - 2.6, 15, 5.2, 2.5);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? pal.hakiBase : "#1f0b1c";
      ctx.fill();
      // Tiny glossy pill per knuckle
      ctx.fillStyle = glow > 0.3 ? "#ffb0be" : pal.hakiGloss;
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.ellipse(6.5, fy - 0.6, 2.8, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= 0.85;
    }

    // Thumb curl locking base
    ctx.beginPath();
    ctx.roundRect(-9, 8, 15, 7, 3.5);
    ctx.fillStyle = pal.hakiBase;
    ctx.fill();
    ctx.strokeStyle = pal.hakiEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Specular wrist glint
    ctx.fillStyle = "#fff1f2";
    ctx.globalAlpha *= 0.55 + glow * 0.3;
    ctx.beginPath();
    ctx.ellipse(-6, -8, 4.2, 2.1, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Soft curling white steam ribbons around shoulders & back (capped for mobile perf, never blocks face)
  function drawSteam(ctx, sx, sy, lag, boost, time, front) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const drift = Math.sin(time * 3.8) * 6;
    const stretch = 1 + boost * 0.65;
    const w = 13 + boost * 4;
    if (!front) {
      // Main back-neck loop curving wide over shoulders
      const drawArc = (stroke, width, alpha) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(sx - 38 + lag * 0.5, sy + 24);
        ctx.bezierCurveTo(
          sx - 76 * stretch + lag, sy - 6 + drift,
          sx - 66 + lag * 0.6, sy - 64 - drift * 0.4,
          sx - 8 + lag * 0.2, sy - 58
        );
        ctx.bezierCurveTo(
          sx + 48, sy - 62 + drift * 0.3,
          sx + 56 * stretch + lag * 0.3, sy - 14 - drift * 0.4,
          sx + 34 + lag * 0.2, sy + 18
        );
        ctx.stroke();
      };
      drawArc("#cbd5e1", w + 5, 0.5);
      drawArc("#ffffff", w, 0.88);
    } else {
      // Smaller side trailing wisps curving outward below fists
      const sOff = Math.sin(time * 5.2 + 1.2) * 5;
      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.66;
      ctx.lineWidth = 7 + boost * 2;
      ctx.beginPath();
      ctx.moveTo(sx - 28 + lag * 0.35, sy + 10);
      ctx.quadraticCurveTo(sx - 60 * stretch + lag * 0.8, sy + 32 + sOff, sx - 42 + lag * 1.1, sy + 58 + sOff);
      ctx.stroke();
      ctx.lineWidth = 6 + boost * 2;
      ctx.beginPath();
      ctx.moveTo(sx + 32 + lag * 0.2, sy + 14);
      ctx.quadraticCurveTo(sx + 54 * stretch + lag * 0.5, sy + 36 - sOff, sx + 40 + lag * 0.8, sy + 56 - sOff);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHakiArm(ctx, sx, sy, ex, ey, hx, hy, pal, fistScale, glow, isBack) {
    const segAngle = Math.atan2(hy - ey, hx - ex);
    const upperW = isBack ? 19 : 21;
    const foreW = isBack ? 24 : 26;

    // Upper arm (skin base + crimson Haki transition band)
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = upperW + 5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = pal.skin;
    ctx.lineWidth = upperW;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

    // Hardened tapering forearm (connected directly to elbow & fist!)
    const midX = lerp(sx, ex, 0.58);
    const midY = lerp(sy, ey, 0.58);
    ctx.strokeStyle = INK;
    ctx.lineWidth = foreW + 5;
    ctx.beginPath(); ctx.moveTo(midX, midY); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = pal.hakiBase;
    ctx.lineWidth = foreW;
    ctx.beginPath(); ctx.moveTo(midX, midY); ctx.lineTo(hx, hy); ctx.stroke();

    // Curved crimson Haki edge ridge along top of forearm
    const nx = -Math.sin(segAngle), ny = Math.cos(segAngle);
    ctx.strokeStyle = pal.hakiEdge;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ex + nx * 6, ey + ny * 6);
    ctx.quadraticCurveTo(lerp(ex, hx, 0.5) + nx * 8, lerp(ey, hy, 0.5) + ny * 8, hx + nx * 5, hy + ny * 5);
    ctx.stroke();

    // Glossy specular strip
    ctx.strokeStyle = glow > 0.3 ? "#ffa3b5" : pal.hakiGloss;
    ctx.globalAlpha = 0.45 + glow * 0.35;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lerp(ex, hx, 0.2) - nx * 4, lerp(ey, hy, 0.2) - ny * 4);
    ctx.lineTo(lerp(ex, hx, 0.65) - nx * 4, lerp(ey, hy, 0.65) - ny * 4);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Enlarged connected fist
    drawBoundmanFist(ctx, hx, hy, segAngle, fistScale, pal, glow, 1);
  }

  // Gear 5 (Sun God Nika) — pure white flame hair, hagoromo cloud scarf, open white shirt, purple sash, X scar
  function drawNika(ctx, f, p, time, scale) {
    const dyn = getDyn(f);
    const sx = p.shoulderX, sy = p.shoulderY, hx = p.hipX, hy = p.hipY;
    const skinTone = f.flashTimer > 0 ? "#fffdf0" : "#f3b688";
    const sashLag = dyn.sashLag;
    const wave = Math.sin(time * 9 + (f.slot || 0));

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(hx, 0);
    ctx.scale(p.squashX || 1, p.squashY || 1);
    ctx.translate(-hx, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Continuous Hagoromo white cloud scarf behind neck & shoulders (lavender-blue underside shading)
    if (f.state !== "ko") {
      const lag = dyn.steamLag;
      const drawCloudLoop = (stroke, w, yOff, alpha) => {
        ctx.save();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = w;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(sx - 24 + lag * 0.4, sy + 24 + yOff);
        ctx.bezierCurveTo(
          sx - 60 + lag, sy - 4 + wave * 3 + yOff,
          sx - 54 + lag * 0.6, sy - 64 - wave * 2 + yOff,
          sx - 2 + lag * 0.2, sy - 62 + yOff
        );
        ctx.bezierCurveTo(
          sx + 48, sy - 60 + wave * 2 + yOff,
          sx + 54 + lag * 0.25, sy - 6 - wave * 2 + yOff,
          sx + 28 + lag * 0.2, sy + 22 + yOff
        );
        ctx.stroke();
        // Flowing cloud tails
        ctx.lineWidth = w * 0.56;
        ctx.beginPath();
        ctx.moveTo(sx - 28 + lag * 0.5, sy + 14 + yOff);
        ctx.quadraticCurveTo(sx - 56 + lag * 0.9, sy + 32 + wave * 4 + yOff, sx - 68 + lag * 1.15, sy + 18 + wave * 5 + yOff);
        ctx.stroke();
        ctx.restore();
      };
      drawCloudLoop("#c7d2fe", 15, 4, 0.72);
      drawCloudLoop("#ffffff", 11, 0, 0.96);
    }

    // Straw hat slung on back behind shoulder (visible side/back)
    ctx.save();
    ctx.translate(sx - 12, sy - 4);
    ctx.rotate(-0.48 + wave * 0.04);
    ctx.fillStyle = "#e8b044"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -3, 12, Math.PI, 0); ctx.fillStyle = "#c98b2c"; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#d62535"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-11, -3); ctx.quadraticCurveTo(0, 1, 11, -3); ctx.stroke();
    ctx.restore();

    // Helper for toon white fist / palm
    const drawNikaFist = (x, y, fScale = 1, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      ctx.scale(fScale, fScale);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(5, -3); ctx.moveTo(-4, 2); ctx.lineTo(5, 2); ctx.stroke();
      ctx.restore();
    };

    // Legs (skin lower leg, dark brown sandal, pure white cuffed shorts with fluffy scalloped cuff)
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      const isGiant = side === "r" && (p.footScale || 1) > 1.2;
      ctx.strokeStyle = INK; ctx.lineWidth = isGiant ? 20 : 12;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 2); ctx.stroke();
      ctx.strokeStyle = skinTone; ctx.lineWidth = isGiant ? 15 : 9;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 2); ctx.stroke();
      // Giant foot for Gigant Stamp vs normal dark brown sandal
      if (isGiant) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.fillStyle = "#f5b889"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-24 * p.footScale * 0.45, -14, 34 * p.footScale * 0.65, 24, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, 10, 32 * p.footScale * 0.5, 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = "#5c3a21"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.lineTo(fx + 10, fy); ctx.stroke();
      }
      // Pure white shorts + fluffy cloud cuff
      ctx.save();
      ctx.translate(hx + (side === "l" ? -5 : 5), hy);
      const ang = Math.atan2(kx - (hx + (side === "l" ? -5 : 5)), ky - hy);
      const len = Math.max(14, Math.hypot(kx - (hx + (side === "l" ? -5 : 5)), ky - hy));
      ctx.rotate(-ang);
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1e1b4b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(10, len); ctx.lineTo(-10, len); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Fluffy cloud cuff
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) ctx.arc(i * 4, len, 3.8, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    drawLeg("l");
    drawLeg("r");

    // Back arm (skin + pure white flared sleeve cuff)
    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const baseSx = sx + (side === "l" ? -8 : 8);
      // Dawn Gatling overlapping cartoon white fist echoes
      if (p.gatling && side === "r") {
        for (let i = 0; i < 6; i++) {
          const jx = Math.sin(time * 48 + i * 1.9) * 26;
          const jy = Math.cos(time * 41 + i * 2.3) * 22;
          ctx.save();
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(baseSx, sy); ctx.lineTo(ax - 12 + jx, ay + jy); ctx.stroke();
          ctx.restore();
          drawNikaFist(ax + jx, ay + jy, 1.15, 0.55);
        }
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 11.5;
      ctx.beginPath(); ctx.moveTo(baseSx, sy); ctx.lineTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = p.strike?.hand === side ? "#ffffff" : skinTone; ctx.lineWidth = 8.4;
      ctx.beginPath(); ctx.moveTo(baseSx, sy); ctx.lineTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      // Short flared pure white shirt sleeve
      const t = Math.min(1, 20 / Math.max(1, Math.hypot(ex - baseSx, ey - sy)));
      ctx.strokeStyle = "#1e1b4b"; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(baseSx, sy); ctx.lineTo(lerp(baseSx, ex, t), lerp(sy, ey, t)); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 12;
      ctx.stroke();
      drawNikaFist(ax, ay, p.strike?.hand === side || p.cymbal ? (p.fistScale || 1.15) : 0.92, 1);
    };
    drawArm("l");

    // Torso: bare chest with X-scar, crisp pure white open shirt with gold buttons, bright purple waist sash!
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.85);
    const tLen = Math.max(30, Math.hypot(sx - hx, sy - hy));
    // Trailing bright purple waist sash/obi ribbon (soft S-curve drape instead of rigid bar)
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.bezierCurveTo(-22 + sashLag * 0.4, 8 + wave * 2, -26 + sashLag * 0.75, 22 - wave * 3, -44 + sashLag, 18 + wave * 5);
    ctx.stroke();
    ctx.strokeStyle = "#9333ea"; ctx.lineWidth = 6.8;
    ctx.stroke();
    ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 2.4;
    ctx.stroke();
    // Bare chest
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-12, -tLen, 24, tLen, 5); ctx.fill(); ctx.stroke();
    // Prominent X-shaped chest scar
    ctx.strokeStyle = "#944946"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(-6, -tLen + 8); ctx.lineTo(7, -tLen + 22); ctx.moveTo(7, -tLen + 8); ctx.lineTo(-6, -tLen + 22); ctx.stroke();
    // Open pure white shirt flaps
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1e1b4b"; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(-14, -tLen); ctx.lineTo(-5, -tLen); ctx.lineTo(-7, 0); ctx.lineTo(-17, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -tLen); ctx.lineTo(5, -tLen); ctx.lineTo(7, 0); ctx.lineTo(17, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold buttons
    ctx.fillStyle = "#facc15";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(-9, -tLen + 9 + i * 9, 1.9, 0, Math.PI * 2); ctx.fill();
    }
    // Bright purple waist sash wrap
    ctx.fillStyle = "#9333ea"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-15, -6, 30, 11, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(12, -1); ctx.stroke();
    ctx.restore();

    // Head: pure glowing white flame-like wavy hair, swirling white eyebrows, crimson/pink-red ringed eyes
    ctx.save();
    ctx.translate(p.headX, p.headY);
    ctx.rotate(f.state === "ko" ? -1.4 : -0.04 + wave * 0.03);
    // White flame-like wavy hair
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1e1b4b"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(-26, -8, -18, -17);
    ctx.quadraticCurveTo(-20, -28, -8, -24);
    ctx.quadraticCurveTo(-1, -35, 8, -24);
    ctx.quadraticCurveTo(21, -28, 17, -14);
    ctx.quadraticCurveTo(26, -8, 16, 2);
    ctx.lineTo(12, 8); ctx.lineTo(-12, 8); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Face
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -8); ctx.quadraticCurveTo(-13, 10, -1, 13); ctx.quadraticCurveTo(10, 13, 13, 2); ctx.lineTo(13, -8); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // White swirling eyebrows
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8, -3); ctx.quadraticCurveTo(-4, -8, 0, -4);
    ctx.moveTo(4, -4); ctx.quadraticCurveTo(8, -8, 12, -3);
    ctx.stroke();
    // Crimson/pink-red ringed eyes
    for (const ex of [-3.5, 6.5]) {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(ex, 0.2, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(ex, 0.2, 1.8, 0, Math.PI * 2); ctx.stroke();
    }
    // Under-eye scar
    ctx.strokeStyle = "#7c3f3d"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(4.5, 4); ctx.quadraticCurveTo(7.5, 5.2, 10.5, 3.6); ctx.stroke();
    // Joyful grin / focus / damage mouth
    if (p.expr === "damage") {
      ctx.fillStyle = "#4b111c"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(2, 7.5, 5, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.expr === "focus") {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(-5, 5.2, 13, 4.6, 1.6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 7.5); ctx.lineTo(8, 7.5); ctx.stroke();
    } else {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-6, 5); ctx.quadraticCurveTo(2, 13, 10, 4.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Rubberized elastic trampoline block sheet in front of fighter
    if (p.rubberSheet) {
      ctx.save();
      ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(32, -118); ctx.quadraticCurveTo(48 + Math.sin(time * 26) * 6, -68, 32, 0); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    }

    // Sky-grab air ripple ring at leading hand
    if (p.skyGrab) {
      ctx.save();
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 16 + Math.sin(time * 32) * 4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Kaminari jagged lightning bolt held in raised hand during grab/aim telegraph!
    if (p.kaminariBolt) {
      ctx.save();
      ctx.translate(p.rHandX, p.rHandY);
      ctx.rotate(0.62);
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 12; ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(-18, -58); ctx.lineTo(14, -22); ctx.lineTo(-12, 26); ctx.lineTo(18, 72); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }

    // Front arm
    drawArm("r");

    // Subtle joyful golden-white sparkles
    if (f.state === "idle" || f.state === "charge") {
      ctx.fillStyle = "#fef08a";
      for (let i = 0; i < 3; i++) {
        const spx = sx + Math.sin(time * 3.5 + i * 2.1) * 34;
        const spy = sy - 10 + Math.cos(time * 2.8 + i * 1.7) * 32;
        ctx.beginPath(); ctx.arc(spx, spy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();
    return true;
  }

  function draw(ctx, f, p, time, scale) {
    if (f.def.rig !== "emperor_straw") return false;
    if ((f.stage || 0) === 0) {
      return window.FighterRigs.draw(ctx, asBaseFighter(f), p, time, scale);
    }
    if (f.stage >= 2) {
      return drawNika(ctx, f, p, time, scale);
    }

    const pal = getPalette(f.def);
    const dyn = getDyn(f);
    const skinTone = f.flashTimer > 0 ? "#fff5d6" : pal.skin;
    const inflate = p.inflate ?? 1;
    const sx = p.shoulderX, sy = p.shoulderY, hx = p.hipX, hy = p.hipY;
    const glow = p.hakiGlow || 0;
    const steamBoost = p.steamBoost || 0;
    const sashLag = dyn.sashLag;
    const steamLag = dyn.steamLag;
    const wave = Math.sin(time * 7 + (f.slot || 0));

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Back steam halo
    if (f.state !== "ko") drawSteam(ctx, sx, sy, steamLag, steamBoost, time, false);

    // Straw hat pinned to stable back socket behind head/neck
    ctx.save();
    ctx.translate(sx - 10, sy - 10);
    ctx.rotate(-0.42 + wave * 0.03);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hat; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 15, Math.PI, 0);
    ctx.fillStyle = pal.hatShade; ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = pal.hatBand; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(0, 1, 14, -4); ctx.stroke();
    ctx.restore();

    // Compact lower legs (skin thigh + blue shorts + fluffy white cuff + Haki lower leg & foot)
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      // Hardened Haki calf & foot
      ctx.strokeStyle = INK; ctx.lineWidth = 11.5;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 2); ctx.stroke();
      ctx.strokeStyle = pal.hakiBase; ctx.lineWidth = 8.2;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 2); ctx.stroke();
      ctx.strokeStyle = pal.hakiEdge; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(kx + 2, ky + 1); ctx.lineTo(fx + 2, fy - 4); ctx.stroke();
      // Hardened foot pad
      ctx.strokeStyle = pal.hakiBase; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(fx - 3, fy); ctx.lineTo(fx + 10, fy); ctx.stroke();
      ctx.strokeStyle = pal.hakiEdge; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fx - 2, fy - 1.5); ctx.lineTo(fx + 9, fy - 1.5); ctx.stroke();

      // Blue shorts thigh + white fluffy rolled cuff
      ctx.save();
      ctx.translate(hx + (side === "l" ? -8 : 8), hy + 2);
      const ang = Math.atan2(kx - (hx + (side === "l" ? -8 : 8)), ky - (hy + 2));
      const len = Math.max(16, Math.hypot(kx - (hx + (side === "l" ? -8 : 8)), ky - (hy + 2)));
      ctx.rotate(-ang);
      ctx.fillStyle = pal.shorts; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -4); ctx.lineTo(12, -4); ctx.lineTo(11, len); ctx.lineTo(-11, len); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White fluffy scalloped cuff
      ctx.fillStyle = pal.cuff; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        ctx.arc(i * 4.8, len, 4.4, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawLeg("l");
    drawLeg("r");

    // Back arm (always behind torso unless left piston leads)
    const leadLeft = p.strike?.hand === "l";
    const backSide = leadLeft ? "r" : "l";
    const frontSide = leadLeft ? "l" : "r";
    drawHakiArm(
      ctx,
      sx + (backSide === "l" ? -28 * inflate : 28 * inflate), sy + 6,
      p[backSide + "ElbowX"], p[backSide + "ElbowY"],
      p[backSide + "HandX"], p[backSide + "HandY"],
      pal, p[backSide + "FistScale"] || 1, glow, true
    );

    // Dual-arm/barrage afterimages (bounded count for mobile perf)
    if (p.barrage && p.afterFists > 0) {
      const targetX = p[frontSide + "HandX"];
      const targetY = p[frontSide + "HandY"];
      for (let i = 0; i < p.afterFists; i++) {
        const jx = Math.sin(time * 42 + i * 2.1) * 28;
        const jy = Math.cos(time * 36 + i * 1.7) * 22;
        // Thin speed-stretch connector from shoulder
        ctx.save();
        ctx.strokeStyle = "rgba(255,235,238,0.34)";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 4);
        ctx.lineTo(targetX - 18 + jx, targetY + jy);
        ctx.stroke();
        ctx.restore();
        drawBoundmanFist(ctx, targetX - 12 + jx, targetY + jy, 0, 1.05, pal, 0.7, 0.34);
      }
    }

    // Large inflated rounded Boundman torso (broad chest + prominent rounded belly + narrow waist)
    ctx.save();
    ctx.translate(lerp(hx, sx, 0.48), lerp(hy, sy, 0.48));
    const tilt = Math.atan2(sx - hx, hy - sy) * 0.6;
    ctx.rotate(tilt);
    const rx = lerp(16, 40, clamp(inflate, 0, 1.12));
    const ry = lerp(24, 38, clamp(inflate, 0, 1.12));

    // Yellow waist sash trailing tails behind torso
    ctx.strokeStyle = INK; ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(-14, ry - 10);
    ctx.quadraticCurveTo(-34 + sashLag * 0.7, ry - 4 + wave * 3, -50 + sashLag, ry + 14 + wave * 5);
    ctx.stroke();
    ctx.strokeStyle = pal.sash; ctx.lineWidth = 6.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, ry - 8);
    ctx.quadraticCurveTo(-26 + sashLag * 0.55, ry + 6 - wave * 2, -40 + sashLag * 0.85, ry + 24 - wave * 4);
    ctx.strokeStyle = pal.sashShade; ctx.lineWidth = 4.2;
    ctx.stroke();

    // Belly/chest volume ellipse
    ctx.fillStyle = skinTone;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(2, -1, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lower belly shading arc
    ctx.fillStyle = pal.skinShade;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(-4, 6, rx * 0.88, ry * 0.76, 0.1, 0.2, Math.PI * 0.92);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Defined muscular chest + abdominal shapes
    ctx.strokeStyle = pal.skinShade;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -10); ctx.quadraticCurveTo(0, -6, 18, -10); // pec line
    ctx.moveTo(-10, 6); ctx.quadraticCurveTo(2, 9, 14, 6);
    ctx.moveTo(-9, 15); ctx.quadraticCurveTo(2, 18, 12, 15);
    ctx.moveTo(2, 2); ctx.lineTo(2, 22);
    ctx.stroke();

    // Curved tapered dark-crimson Haki chest & shoulder markings (stay attached to torso!)
    ctx.fillStyle = pal.hakiBase;
    ctx.strokeStyle = pal.hakiEdge;
    ctx.lineWidth = 1.1;
    // Left curved shoulder band
    ctx.beginPath();
    ctx.moveTo(-rx * 0.78, -ry * 0.62);
    ctx.quadraticCurveTo(-rx * 0.22, -ry * 0.72, -rx * 0.28, -ry * 0.18);
    ctx.quadraticCurveTo(-rx * 0.45, -ry * 0.42, -rx * 0.72, -ry * 0.26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Right curved shoulder band
    ctx.beginPath();
    ctx.moveTo(rx * 0.78, -ry * 0.62);
    ctx.quadraticCurveTo(rx * 0.22, -ry * 0.72, rx * 0.28, -ry * 0.18);
    ctx.quadraticCurveTo(rx * 0.45, -ry * 0.42, rx * 0.72, -ry * 0.26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Physical X-shaped chest scar (muted color, NOT glowing, follows torso geometry)
    ctx.strokeStyle = pal.scarEdge; ctx.lineWidth = 6.2;
    ctx.beginPath(); ctx.moveTo(-9, -20); ctx.lineTo(13, 0); ctx.moveTo(13, -20); ctx.lineTo(-9, 0); ctx.stroke();
    ctx.strokeStyle = pal.scar; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-9, -20); ctx.lineTo(13, 0); ctx.moveTo(13, -20); ctx.lineTo(-9, 0); ctx.stroke();

    // Open red jacket/vest panels hugging the inflated shoulders
    ctx.fillStyle = pal.vest;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    // Left lapel flap
    ctx.beginPath();
    ctx.moveTo(-rx * 0.92, -ry * 0.56);
    ctx.quadraticCurveTo(-rx * 0.48, -ry * 0.78, -rx * 0.42, -ry * 0.15);
    ctx.lineTo(-rx * 0.58, ry * 0.42);
    ctx.quadraticCurveTo(-rx * 0.94, ry * 0.22, -rx * 0.92, -ry * 0.56);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Right lapel flap
    ctx.beginPath();
    ctx.moveTo(rx * 0.92, -ry * 0.56);
    ctx.quadraticCurveTo(rx * 0.48, -ry * 0.78, rx * 0.42, -ry * 0.15);
    ctx.lineTo(rx * 0.58, ry * 0.42);
    ctx.quadraticCurveTo(rx * 0.94, ry * 0.22, rx * 0.92, -ry * 0.56);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold coat button trim dots
    ctx.fillStyle = pal.vestTrim;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-rx * 0.49, -ry * 0.18 + i * 10, 2.2, 0, Math.PI * 2);
      ctx.arc(rx * 0.49, -ry * 0.18 + i * 10, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yellow waist sash wrap belt across narrow waist
    ctx.fillStyle = pal.sash; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-rx * 0.72, ry - 15, rx * 1.44, 12, 5);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = pal.sashShade; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-rx * 0.62, ry - 9); ctx.lineTo(rx * 0.62, ry - 9); ctx.stroke();

    // Straw hat chin cord looping over upper neck/chest
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-14, -ry + 2);
    ctx.quadraticCurveTo(2, -ry + 18, 16, -ry + 2);
    ctx.stroke();

    ctx.restore();

    // Head & recognizable intense Boundman face
    ctx.save();
    ctx.translate(p.headX, p.headY);
    ctx.rotate(f.state === "ko" ? -1.4 : -0.04 + (p.strike?.drive || 0) * 0.14);
    // Neck pillar
    ctx.strokeStyle = INK; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 20); ctx.stroke();
    ctx.strokeStyle = skinTone; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 20); ctx.stroke();
    // Hair silhouette (spiky jet black)
    ctx.fillStyle = pal.hair; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-21, -10); ctx.lineTo(-15, -11); ctx.lineTo(-17, -21);
    ctx.lineTo(-7, -17); ctx.lineTo(-3, -27); ctx.lineTo(3, -18);
    ctx.lineTo(12, -25); ctx.lineTo(13, -15); ctx.lineTo(20, -14);
    ctx.lineTo(16, -3); ctx.lineTo(12, 4); ctx.lineTo(-12, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Face
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-13, -8);
    ctx.quadraticCurveTo(-15, 10, -2, 13);
    ctx.quadraticCurveTo(11, 14, 14, 2);
    ctx.lineTo(14, -8); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Brows + eyes
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-3, 0, 3.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7.5, -0.4, 3.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-2, 0.3, 1.5, 0, Math.PI * 2); ctx.arc(8.5, -0.1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -5); ctx.lineTo(1, -2.5);
    ctx.moveTo(4, -2.5); ctx.lineTo(13, -6);
    ctx.stroke();
    // Under-eye scar (anatomical left)
    ctx.strokeStyle = pal.scarEdge; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(5, 4.4); ctx.quadraticCurveTo(8, 5.8, 11.5, 3.8); ctx.stroke();
    // Expression mouth
    if (p.expr === "attack") {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-6, 5.2, 14, 5.4, 1.6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 7.9); ctx.lineTo(8, 7.9); ctx.moveTo(-1, 5.2); ctx.lineTo(-1, 10.6); ctx.moveTo(3.5, 5.2); ctx.lineTo(3.5, 10.6); ctx.stroke();
    } else if (p.expr === "damage") {
      ctx.fillStyle = "#4b111c"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(1, 7.5, 5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (p.expr === "victory") {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-6, 5.6); ctx.quadraticCurveTo(2, 12.2, 10, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(-5, 5.8, 12, 3.6, 1.2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 7.6); ctx.lineTo(7, 7.6); ctx.stroke();
    }
    ctx.restore();

    // Attack compression/impact air rings (Kong Gun, Rhino Schneider, Leo Bazooka)
    if (p.strike?.drive > 0.25 && !p.barrage) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,244,244,0.72)";
      ctx.lineWidth = 3.2;
      if (p.rhinoKick) {
        const fx = (p.lFootX + p.rFootX) * 0.5;
        const fy = (p.lFootY + p.rFootY) * 0.5;
        ctx.beginPath(); ctx.ellipse(fx - 26, fy, 10, 26, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (p.leoBlast) {
        const hxAvg = (p.lHandX + p.rHandX) * 0.5;
        const hyAvg = (p.lHandY + p.rHandY) * 0.5;
        ctx.beginPath(); ctx.ellipse(hxAvg - 24, hyAvg, 14, 42, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        const x = p[frontSide + "HandX"], y = p[frontSide + "HandY"];
        ctx.beginPath(); ctx.ellipse(x - 32, y, 10, 24, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Kong Gun compression ring during anticipation wind-up
    if (p.strike?.wind > 0.25 && p.strike?.move?.pose === "kong_gun") {
      ctx.save();
      const x = p[frontSide + "HandX"], y = p[frontSide + "HandY"];
      ctx.translate(x, y);
      ctx.strokeStyle = pal.hakiEdge;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 26 + Math.sin(time * 28) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Front arm
    drawHakiArm(
      ctx,
      sx + (frontSide === "l" ? -28 * inflate : 28 * inflate), sy + 6,
      p[frontSide + "ElbowX"], p[frontSide + "ElbowY"],
      p[frontSide + "HandX"], p[frontSide + "HandY"],
      pal, p[frontSide + "FistScale"] || 1, glow, false
    );

    // Subtle front curling steam wisps
    if (f.state !== "ko") drawSteam(ctx, sx, sy, steamLag, steamBoost, time, true);

    ctx.restore();
    return true;
  }

  // Confirmed-hit cinematic: Gomu Gomu no King Kong Gun (~3.4s / 204 ticks at 60 Hz)
  function cinematic(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const intro = ease(t / 18);
    const pull = ease((t - 26) / (track.release - 26));
    const drive = ease((t - track.release) / (track.impact - track.release)) * (1 - ease((t - track.return) / 24));
    const exit = ease((t - track.return) / (track.ticks - track.return));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 20) * (t >= track.impact ? 1 : 0);
    const face = actor.facing;

    ctx.save();
    ctx.globalAlpha = (1 - exit) * (0.45 + intro * 0.55);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0b0716");
    sky.addColorStop(0.56, "#420b1e");
    sky.addColorStop(1, "#a61c2e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit, sFit);
    ctx.save();
    ctx.scale(face, 1);
    ctx.translate(phase * 12 * Math.sin(t * 17), phase * 9 * Math.cos(t * 11));

    // Pressure speed lines focusing on fist impact point
    for (let i = 0; i < 40; i++) {
      ctx.save();
      ctx.translate(105, -10);
      ctx.rotate(i * 2.39996);
      const r = 135 + (i * 93 + t * (drive > 0.2 ? 24 : 8)) % 260;
      ctx.fillStyle = i % 3 ? "rgba(255,230,235,0.22)" : "rgba(255,80,100,0.48)";
      ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r + 360, -2 - (i % 5)); ctx.lineTo(r + 390, 2); ctx.fill();
      ctx.restore();
    }

    // Swelling crimson steam aura behind giant punch
    if (pull > 0.1) {
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 10 + pull * 10;
      ctx.beginPath();
      ctx.arc(-110, -20, 72 + pull * 40, Math.PI * 0.65, Math.PI * 1.9);
      ctx.stroke();
    }

    // Camera zoom keeps face readable during preparation, pulls slightly for impact readability
    const zoom = 2.45 - 1.05 * ease((t - 24) / 36) + 0.18 * drive;
    ctx.scale(zoom, zoom);
    const ground = 74;
    const x = -112 * ease((t - 18) / 28);
    const time = world.time + t / 60;

    if (t > 26) {
      drawWorldFighter(ctx, {
        ...target, x: 108 + hit * 3.4, y: ground - hit * 1.5, facing: -1,
        state: t >= track.impact ? "hitstun" : "idle", stateTime: hit / 60,
      }, time, { noShadow: true });
    }
    drawWorldFighter(ctx, {
      ...actor, stage: Math.max(1, actor.stage || 1), x, y: ground, facing: 1,
      state: "ult", shotPose: { pull, drive, hit }, stateTime: t / 60,
    }, time, { noShadow: true });

    // Impact shockwave, ground crack & controlled debris
    if (phase > 0) {
      ctx.save();
      ctx.translate(104, ground - 68);
      ctx.strokeStyle = "#fff1f2";
      ctx.lineWidth = 8 * phase;
      ctx.beginPath(); ctx.arc(0, 0, 28 + hit * 9, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ff2442";
      ctx.lineWidth = 4 * phase;
      ctx.beginPath(); ctx.arc(0, 0, 18 + hit * 13, 0, Math.PI * 2); ctx.stroke();
      // Ground crack lines beneath opponent
      ctx.strokeStyle = "#1a060c";
      ctx.lineWidth = 3 * phase;
      ctx.beginPath();
      ctx.moveTo(-40, 68); ctx.lineTo(-10, 56); ctx.lineTo(28, 70);
      ctx.moveTo(0, 60); ctx.lineTo(44, 52); ctx.lineTo(82, 66);
      ctx.stroke();
      // Limited debris chunks
      ctx.fillStyle = "#3f2027";
      for (let i = 0; i < 8; i++) {
        const ang = -Math.PI * 0.1 - i * 0.34;
        const dist = 24 + hit * (3.2 + (i % 3) * 1.1);
        ctx.fillRect(Math.cos(ang) * dist, Math.sin(ang) * dist + 14, 7, 5);
      }
      ctx.restore();
    }
    ctx.restore();

    // Brief white impact flash (kept moderate so silhouette stays legible)
    if (phase > 0.72) {
      ctx.fillStyle = `rgba(255,250,248,${(phase - 0.72) * 1.6})`;
      ctx.fillRect(-w / 2 / sFit, -h / 2 / sFit, w / sFit, h / sFit);
    }

    ctx.textAlign = "center";
    ctx.font = "italic 950 32px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#1f0711"; ctx.fillStyle = "#ffe5e8";
    ctx.strokeText(move.name.toUpperCase(), 0, 174);
    ctx.fillText(move.name.toUpperCase(), 0, 174);
    ctx.restore();
  }

  // Confirmed-hit Gear 5 Ultimate: Gomu Gomu no Bajrang Gun (~3.7s / 222 ticks at 60 Hz)
  // Island-sized black/dark-red Haki fist descending straight down from stormy clouds onto enemy!
  function cinematicBajrang(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const intro = ease(t / 22);
    const rise = ease((t - 24) / 48);
    const grow = ease((t - 34) / (track.release - 34));
    const drop = ease((t - track.release) / (track.impact - track.release));
    const exit = ease((t - track.return) / (track.ticks - track.return));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : Math.min(1, 0.72 + intro * 0.28);
    // Stormy deep indigo-blue Onigashima night sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#050b1f");
    sky.addColorStop(0.45, "#112255");
    sky.addColorStop(0.82, "#24194d");
    sky.addColorStop(1, "#0d091c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit, sFit);
    ctx.save();
    ctx.translate(phase * 14 * Math.sin(t * 19), phase * 12 * Math.cos(t * 13));

    // Billowing storm cloud frame at top & sides
    ctx.fillStyle = "rgba(219,234,254,0.22)";
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 150, -210 + Math.abs(i) * 14, 140, 56, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Expanding warning shadow beneath opponent on floor
    const groundY = 132;
    ctx.fillStyle = `rgba(10, 4, 22, ${0.35 + grow * 0.45})`;
    ctx.beginPath();
    ctx.ellipse(0, groundY + 12, 95 + grow * 175, 18 + grow * 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Opponent waiting below (flattens & launches after impact)
    ctx.save();
    ctx.translate(0, groundY - hit * 2.2);
    if (hit > 0) ctx.scale(1.18, 0.84);
    drawWorldFighter(ctx, {
      ...target, x: 0, y: 0, facing: -1,
      state: t >= track.impact ? "hitstun" : "idle", stateTime: hit / 60,
    }, world.time + t / 60, { noShadow: true });
    ctx.restore();

    // Island-sized black/dark-red Armament & Conqueror's Haki fist descending straight down!
    const fistY = lerp(-340, groundY - 76, drop) - (t >= track.return ? ease((t - track.return) / 36) * 180 : 0);
    const fistScale = lerp(0.7, 5.2, grow) * (t >= track.return ? (1 - ease((t - track.return) / 32) * 0.8) : 1);
    const pal = getPalette(actor.def);

    // Jagged crimson/gold Conqueror's Haki lightning bolts crackling downward from fist
    if (grow > 0.25) {
      for (let i = 0; i < 6; i++) {
        const lx = (i - 2.5) * 62 + Math.sin(t * 1.4 + i) * 16;
        ctx.strokeStyle = i % 2 ? "#facc15" : "#ff2442";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(lx, fistY + 45);
        ctx.lineTo(lx + (i % 2 ? -18 : 18), fistY + 115);
        ctx.lineTo(lx - (i % 2 ? -12 : 12), fistY + 190);
        ctx.stroke();
        ctx.strokeStyle = "#fff8dc";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }

    // Colossal Haki fist body rotated straight downward (knuckles hitting floor!)
    ctx.save();
    ctx.translate(0, fistY);
    ctx.scale(fistScale, fistScale);
    drawBoundmanFist(ctx, 0, 0, Math.PI / 2, 1.35, pal, 0.95, 1);
    ctx.restore();

    // Tiny grinning Gear 5 Luffy perched high beside the massive fist (matching reference art!)
    if (rise > 0.1) {
      ctx.save();
      ctx.translate(155 * (1 - exit * 0.3), fistY - 58);
      ctx.scale(0.55, 0.55);
      drawWorldFighter(ctx, {
        ...actor, stage: 2, x: 0, y: 0, facing: -1,
        state: "ult", stateTime: t / 60,
      }, world.time + t / 60, { noShadow: true });
      ctx.restore();
    }

    // Massive concentric shockwave, wavy rubberized floor bounce & white clouds on impact!
    if (phase > 0) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10 * phase;
      ctx.beginPath();
      ctx.ellipse(0, groundY + 4, 60 + hit * 14, 18 + hit * 4.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ff2442";
      ctx.lineWidth = 5 * phase;
      ctx.beginPath();
      ctx.ellipse(0, groundY + 4, 30 + hit * 18, 12 + hit * 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Wavy rubberized floor bounce arc
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 5 * phase;
      ctx.beginPath();
      for (let x = -380; x <= 380; x += 28) {
        const wy = groundY + 8 + Math.sin(x * 0.04 + hit * 0.6) * 26 * phase * (1 - Math.abs(x) / 420);
        if (x === -380) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      // Debris + cloud puffs
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      for (let i = 0; i < 6; i++) {
        const px = (i - 2.5) * (44 + hit * 2.4);
        ctx.beginPath(); ctx.arc(px, groundY - Math.abs(Math.sin(i + hit * 0.2)) * 42, 20 * phase, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // Moderate white impact flash
    if (phase > 0.72) {
      ctx.fillStyle = `rgba(255,252,248,${(phase - 0.72) * 1.6})`;
      ctx.fillRect(-w / 2 / sFit, -h / 2 / sFit, w / sFit, h / sFit);
    }

    ctx.textAlign = "center";
    ctx.font = "italic 950 32px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#160829"; ctx.fillStyle = "#f8fafc";
    ctx.strokeText(move.name.toUpperCase(), 0, 184);
    ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  // Reusable live-arena & cinematic giant descending Bajrang Gun fist with crimson/gold Haki lightning
  function drawBajrangDrop(ctx, x, groundY, p, time = 0) {
    const pal = getPalette();
    const drop = ease(p / 0.24);
    const hold = p >= 0.24 && p < 0.72;
    const retract = p >= 0.72 ? ease((p - 0.72) / 0.28) : 0;
    const fistY = lerp(-210, groundY - 82, drop) - retract * 140;
    const fScale = lerp(2.8, 3.6, drop) * (1 - retract * 0.78);
    const alpha = 1 - retract;
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    // Expanding ground warning / impact shadow
    ctx.fillStyle = `rgba(10, 4, 22, ${0.32 + drop * 0.42})`;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, 66 + drop * 96, 12 + drop * 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged crimson/gold Conqueror's Haki lightning crackling down from fist
    for (let i = 0; i < 6; i++) {
      const lx = x + (i - 2.5) * 38 + Math.sin(time * 24 + i) * 8;
      ctx.strokeStyle = i % 2 ? "#facc15" : "#ff2442";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, fistY + 34);
      ctx.lineTo(lx + (i % 2 ? -14 : 14), fistY + 86);
      ctx.lineTo(lx - (i % 2 ? -9 : 9), Math.min(groundY, fistY + 148));
      ctx.stroke();
      ctx.strokeStyle = "#fff8dc";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Colossal Haki fist rotated straight downward
    ctx.save();
    ctx.translate(x, fistY);
    ctx.scale(fScale, fScale);
    drawBoundmanFist(ctx, 0, 0, Math.PI / 2, 1.25, pal, 0.95, 1);
    ctx.restore();

    // Ground impact ring wave during contact hold
    if (hold || retract > 0) {
      const ringP = clamp((p - 0.24) / 0.52, 0, 1);
      ctx.globalAlpha = alpha * (1 - ringP * 0.85);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 7 * (1 - ringP * 0.6);
      ctx.beginPath();
      ctx.ellipse(x, groundY + 2, 42 + ringP * 160, 12 + ringP * 32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ff2442";
      ctx.lineWidth = 4 * (1 - ringP * 0.6);
      ctx.beginPath();
      ctx.ellipse(x, groundY + 2, 24 + ringP * 195, 8 + ringP * 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { portrait, pose, draw, advance, cinematic, cinematicBajrang, drawBajrangDrop };
})();
