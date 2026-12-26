// King of Hell Zoro rig (independent fighter: king_of_hell_zoro).
// Stage 0: Pre-timeskip Base (white henley, green haramaki, bandana on bicep -> head ONLY in Ult, 1 -> 2 swords).
// Stage 1: Timeskip / Haki Awakened (reuses existing Roronoa Zoro SwordRig non-mutatingly + green aura & light Haki, 2 -> 3 swords).
// Stage 2: King of Hell (shirtless chest scar, permanent bandana + crimson eye glint, 3 swords always, green hellfire, crimson-black Haki, purple bursts).
window.KingOfHellZoroRig = (() => {
  const INK = "#101520";
  const SKIN = "#f2be92";
  const GREEN = "#52c456";
  const GREEN_DARK = "#2d8a35";
  const HARA = "#38b34a";
  const HARA_KOH = "#2d9378";
  const NAVY = "#131b2b";
  const RED = "#b91c1c";
  const GOLD = "#facc15";
  const NEON = "#4ade80";
  const NEON_CORE = "#dcfce7";
  const PURPLE = "#c026d3";
  const HAKI_RED = "#ef4444";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    const st = f.stage || 0;
    if (st === 1 && window.SwordRig?.advance) {
      // Reuse SwordRig animation clocks safely for Stage 1
      SwordRig.advance(f, dt);
    }
    f._kohT = (f._kohT || 0) + dt;
  }

  // Shared helper: draw a katana with optional neon-green hellfire flames & custom hilt color
  function drawKatana(ctx, x, y, ang, len, hiltCol, guardCol, hellfire, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // Wrapped hilt
    ctx.fillStyle = hiltCol; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.fillRect(-18, -3.2, 22, 6.4); ctx.strokeRect(-18, -3.2, 22, 6.4);
    // Gold pommel cap
    ctx.fillStyle = GOLD; ctx.fillRect(-20, -3.2, 3, 6.4);
    // Handguard (tsuba)
    ctx.fillStyle = guardCol; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(4.5, 0, 3.2, 8.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Curved steel blade
    ctx.fillStyle = "#e2e8f0"; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(6, -2.6);
    ctx.quadraticCurveTo(len * 0.55, -5.2, len, -1.2);
    ctx.lineTo(len + 6, 1.2);
    ctx.quadraticCurveTo(len * 0.55, 1.2, 6, 2.6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Bright white edge sheen
    ctx.strokeStyle = hellfire ? NEON_CORE : "#ffffff"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(8, -1); ctx.quadraticCurveTo(len * 0.55, -3.4, len + 1, 0); ctx.stroke();
    // Intense neon-green hellfire flame wisps blazing off blade (King of Hell!)
    if (hellfire) {
      for (let i = 0; i < 5; i++) {
        const fx = 12 + i * (len * 0.18);
        const fl = 9 + Math.sin(time * 22 + i * 1.9) * 5;
        ctx.fillStyle = i % 2 ? "rgba(74,222,128,0.82)" : "rgba(34,197,94,0.68)";
        ctx.beginPath();
        ctx.moveTo(fx, -2.5);
        ctx.quadraticCurveTo(fx - 7, -fl - 6, fx + 6, -fl);
        ctx.quadraticCurveTo(fx + 10, -3, fx + 12, -2.2);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Shanks-inspired Conqueror's Haki lightning (6 crisp golden-angle segments, #1c0b21 dark outer + thin #ff2244 core + #ffe08d tip sparks).
  // Slightly longer and slightly wilder than Shanks' controlled pressure, without frantic spinning or thick blunt elbows.
  function drawHakiArc(ctx, x, y, length, amount, time, color = "#ff2244", rate = 15) {
    if (amount < 0.15) return;
    const seed = Math.floor(time * rate);
    const count = Math.ceil(amount * 6);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 0; i < count; i++) {
      ctx.rotate(2.39996); // golden-angle distribution (matches Shanks' FighterRigs.pressure)
      const jitterLen = length * (0.94 + Math.sin(seed * 0.7 + i * 2.1) * 0.12);
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let j = 1; j <= 6; j++) {
        ctx.lineTo((jitterLen * j) / 6, Math.sin(seed + i * 31 + j * 14) * jitterLen * 0.16);
      }
      ctx.strokeStyle = "#1c0b21"; ctx.lineWidth = 3.4 * amount; ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5 * amount; ctx.stroke();
      ctx.fillStyle = "#ffe08d"; ctx.fillRect(jitterLen + 2, -1, 2.2, 2.2);
    }
    ctx.restore();
  }

  function basePortrait() {
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="kohBaseBg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#14532d"/><stop offset="65%" stop-color="#0d1f18"/><stop offset="100%" stop-color="#050a08"/>
        </radialGradient>
      </defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#kohBaseBg)"/>
      <!-- White henley shirt shoulders & button placket -->
      <path d="M-26 32 L-17 12 L17 12 L26 32 Z" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-4 12 L0 21 L4 12" fill="none" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="0" cy="24" r="1.2" fill="${INK}"/><circle cx="0" cy="28" r="1.2" fill="${INK}"/>
      <!-- Green ribbed haramaki peek at bottom -->
      <rect x="-15" y="29" width="30" height="5" fill="${HARA}" stroke="${INK}" stroke-width="1.2"/>
      <!-- Black bandana tied around left bicep -->
      <path d="M18 20 L25 18 L27 24 L20 26 Z" fill="#121218" stroke="${INK}" stroke-width="1.2"/>
      <!-- Head & bright green spiky hair (NO eye scar pre-timeskip!) -->
      <path d="M-12 -5 L12 -5 L12.5 5 Q9 14 0 15.5 Q-9 14 -12.5 5 Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-14 -4 L-19 -12 L-12 -13 L-14 -23 L-6 -17 L0 -26 L6 -17 L14 -23 L12 -13 L19 -12 L14 -4 Z" fill="${GREEN}" stroke="${INK}" stroke-width="1.4"/>
      <!-- 3 gold earrings on left ear -->
      <path d="M12.5 3 V9 M14.8 3.5 V9.5 M17 4 V10" stroke="${GOLD}" stroke-width="1.4"/>
      <!-- Confident sharp eyes (NO scar) & grin -->
      <path d="M-9 -1 L-3 1 M3 1 L9 -1" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-8 2 L-4 2.5 L-5 4.2 Z M8 2 L4 2.5 L5 4.2 Z" fill="#ffffff" stroke="${INK}" stroke-width="0.9"/>
      <path d="M-4.5 10 Q0 12 4.8 9.8" fill="none" stroke="${INK}" stroke-width="1.3"/>
    </svg>`;
  }

  function kohPortrait() {
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="kohApexBg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#3b0764"/><stop offset="56%" stop-color="#0a2e1f"/><stop offset="100%" stop-color="#05060b"/>
        </radialGradient>
      </defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#kohApexBg)"/>
      <!-- Green hellfire & crimson Haki background streaks -->
      <path d="M-28 24 Q-22 -14 -8 -28 M28 24 Q22 -14 8 -28" fill="none" stroke="${NEON}" stroke-width="3.2" opacity="0.72"/>
      <path d="M-24 -20 L-10 -8 L-16 4 M24 -20 L10 -8 L16 4" fill="none" stroke="${HAKI_RED}" stroke-width="1.8"/>
      <!-- Shirtless muscular torso w/ diagonal chest scar -->
      <path d="M-26 34 L-17 12 L17 12 L26 34 Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-12 15 L12 31" stroke="#7f1d1d" stroke-width="2.2"/>
      <!-- Dropped dark navy kimono coat at bottom -->
      <path d="M-28 34 L-16 26 L16 26 L28 34 Z" fill="${NAVY}" stroke="${INK}" stroke-width="1.6"/>
      <!-- Head w/ PERMANENT black bandana & Wado Ichimonji hilt in mouth -->
      <path d="M-12 -5 L12 -5 L12.5 5 Q9 14 0 15.5 Q-9 14 -12.5 5 Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-14 -4 Q-14 -20 0 -22 Q14 -20 14 -4 Q0 -8 -14 -4 Z" fill="#121218" stroke="${INK}" stroke-width="1.4"/>
      <path d="M13 -8 L25 -12 L21 -4 Z" fill="#121218" stroke="${INK}" stroke-width="1.1"/>
      <!-- Scarred closed left eye + glowing crimson-red right eye glint! -->
      <path d="M-9 1 L-3 2" stroke="${INK}" stroke-width="1.6"/>
      <path d="M-6 -4 L-6 7" stroke="#7f1d1d" stroke-width="1.2"/>
      <path d="M-28 2 H28" stroke="${HAKI_RED}" stroke-width="2.4" opacity="0.88"/>
      <circle cx="5.8" cy="2" r="2.8" fill="#ffffff" stroke="${HAKI_RED}" stroke-width="1.4"/>
      <!-- Wado Ichimonji white hilt clamped in mouth -->
      <rect x="-26" y="8" width="52" height="4.2" fill="#f8fafc" stroke="${INK}" stroke-width="1.2"/>
      <ellipse cx="9" cy="10.1" rx="2.4" ry="5.5" fill="${GOLD}" stroke="${INK}" stroke-width="1.1"/>
    </svg>`;
  }

  function portrait(def, stage = 0) {
    if (stage === 1 && window.SwordRig?.portrait) return SwordRig.portrait(def, 0);
    if (stage === 2) return kohPortrait();
    return basePortrait();
  }

  function pose(f, p, time) {
    const st = f.stage || 0;
    if (st === 1 && window.SwordRig?.pose) {
      // Ensure baseline joint defaults exist if a caller passes an empty pose object (e.g., headless tests)
      if (p.hipX == null) {
        p.hipX = 0; p.hipY = -48; p.shoulderX = 6; p.shoulderY = -86; p.headX = 8; p.headY = -109;
        p.lKneeX = -16; p.lKneeY = -24; p.lFootX = -22; p.lFootY = 0;
        p.rKneeX = 18; p.rKneeY = -24; p.rFootX = 24; p.rFootY = 0;
        p.lElbowX = -20; p.lElbowY = -66; p.lHandX = -12; p.lHandY = -52;
        p.rElbowX = 20; p.rElbowY = -68; p.rHandX = 32; p.rHandY = -56;
      }
      // Reuse exact original Roronoa Zoro Timeskip pose safely (force stage 0 look!)
      // Strict rule: 2 swords (Nitoryu) for all normal/heavy/special moves; 3 swords (Santoryu) ONLY in Final Move!
      const m = activeMove(f);
      const isUlt = f.state === "ult" || !!m?.cinematic;
      const blades = isUlt ? 3 : 2;
      const override = m ? { ...m, blades } : null;
      SwordRig.pose({
        ...f,
        stage: 0,
        jawDraw: isUlt,
        unsheathed: 1,
        activeMove: f.state === "attack" ? override : f.activeMove,
        activeSpecialDef: f.state === "special" ? override : f.activeSpecialDef,
        activeUltDef: f.state === "ult" ? override : f.activeUltDef,
      }, p, time);
      p.kohStage = 1;
      p.kohBlades = blades;
      p.kohMove = m;
      return;
    }

    const m = activeMove(f);
    const t = f.stateTime || 0;
    const breath = Math.sin(time * 5.0 + (f.slot || 0));
    const shot = f.shotPose;
    const isUlt = f.state === "ult" || !!m?.cinematic;

    p.kohStage = st;
    p.kohMove = m;
    p.bandanaOnHead = st === 2 || isUlt; // Strict rule: Base bicep -> head ONLY in Ult; Form 3 permanent!
    p.kohBlades = st === 2 ? 3 : (isUlt ? 2 : 1); // Stage 0: 1->2 Ult; Stage 2: 3 always!
    p.slashArc = 0;
    p.purpleBurst = false;
    p.rSwordAng = -0.35;
    p.lSwordAng = -2.45;
    p.jawSwordAng = 0.04;

    p.hipX = 0; p.hipY = -48 + breath * 1.2;
    p.shoulderX = 6; p.shoulderY = -86 + breath * 1.6;
    p.headX = 8; p.headY = -109 + breath * 1.8;
    p.lKneeX = -16; p.lKneeY = -24; p.lFootX = -22; p.lFootY = 0;
    p.rKneeX = 18; p.rKneeY = -24; p.rFootX = 24; p.rFootY = 0;
    p.lElbowX = -20; p.lElbowY = -66; p.lHandX = -12; p.lHandY = -52;
    p.rElbowX = 20; p.rElbowY = -68; p.rHandX = 32; p.rHandY = -56;

    const fs = f.state;
    if (fs === "run") {
      const stride = Math.sin(time * 13);
      p.shoulderX = 20; p.headX = 26; p.shoulderY = -80; p.headY = -102;
      p.lFootX = -30 + stride * 28; p.rFootX = 18 - stride * 28;
      p.rHandX = 26; p.rSwordAng = 2.75; p.lSwordAng = 2.95;
    } else if (fs === "speed") {
      p.shoulderX = 28; p.headX = 34; p.shoulderY = -78; p.headY = -100;
      p.rHandX = 48; p.rHandY = -68; p.rSwordAng = 0.1; p.lSwordAng = 2.85;
    } else if (fs === "charge") {
      p.hipY = -42; p.shoulderY = -80; p.headY = -102;
      p.lHandX = -18; p.lHandY = -58; p.rHandX = 22; p.rHandY = -58;
      p.rSwordAng = -1.15; p.lSwordAng = -1.95;
      p.purpleBurst = st === 2;
    } else if (fs === "block") {
      p.lHandX = 22; p.lHandY = -74; p.rHandX = 26; p.rHandY = -76;
      p.rSwordAng = -1.45; p.lSwordAng = -1.2;
    } else if (fs === "ko") {
      p.hipY = -12; p.shoulderX = -38; p.shoulderY = -14; p.headX = -62; p.headY = -16;
    } else if (fs === "victory") {
      p.rElbowX = 22; p.rElbowY = -98; p.rHandX = 26; p.rHandY = -124; p.rSwordAng = -1.1;
      p.lHandX = -18; p.lHandY = -54;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      p.slashArc = ext;
      if (m.pose === "koh_hellfire") {
        // Crossed-blade purple aura Hellfire Cross (zoro 3rd form 03.jpg)
        p.purpleBurst = true;
        p.lHandX = mix(-14, 48, ext); p.lHandY = -72;
        p.rHandX = mix(14, 52, ext); p.rHandY = -76;
        p.lSwordAng = mix(-1.4, -0.35, ext); p.rSwordAng = mix(-1.8, -0.15, ext);
      } else if (m.pose === "koh_twister") {
        p.shoulderX = 10; p.rHandX = mix(-16, 56, ext); p.rHandY = mix(-56, -108, ext);
        p.rSwordAng = mix(0.8, -1.2, ext);
      } else if (m.pose === "koh_wave") {
        p.rHandX = mix(12, 56, ext); p.rHandY = -72;
        p.rSwordAng = mix(-1.35, 0.12, ext);
      } else if (m.pose === "koh_dash" || m.cinematic) {
        p.shoulderX = 22 * ext; p.headX = p.shoulderX + 6;
        p.rHandX = mix(-8, 62, ext); p.rHandY = -68;
        p.lHandX = mix(-16, 54, ext); p.lHandY = -76;
        p.rSwordAng = mix(-1.5, 0.14, ext);
        p.lSwordAng = mix(-2.2, -0.14, ext);
        p.purpleBurst = st === 2;
      } else {
        p.rHandX = mix(12, 54, ext); p.rHandY = mix(-82, -62, ext);
        p.rSwordAng = mix(-1.3, 0.25, ext);
        p.lHandX = mix(-16, 46, ext); p.lHandY = mix(-66, -78, ext);
        p.lSwordAng = mix(1.0, -0.5, ext);
      }
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5); p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
      p.lElbowX = mix(p.shoulderX - 6, p.lHandX, 0.5); p.lElbowY = mix(p.shoulderY + 6, p.lHandY, 0.5) + 4;
    }
  }

  function drawBase(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const fallen = f.state === "ko";
    const line = (x1, y1, x2, y2, w, col, br = 1.35) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 12.2, "#18181f", 1.4);
      line(kx, ky, fx, fy - 4, 10, "#18181f", 1.3);
      line(mix(kx, fx, 0.45), mix(ky, fy, 0.45), fx, fy - 2, 10.2, "#111218", 1.2);
      ctx.fillStyle = "#111218"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(fx - 5, fy - 4, 16, 6, 2); ctx.fill(); ctx.stroke();
    };

    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const asx = sx + (side === "l" ? -7 : 7);
      line(asx, sy + 2, ex, ey, 9.8, skinTone, 1.3);
      // Short white henley sleeve on upper arm
      line(asx, sy + 2, mix(asx, ex, 0.62), mix(sy + 2, ey, 0.62), 12.2, "#f8fafc", 1.2);
      // Strict Bandana Rule: tied on LEFT BICEP normally (hidden ONLY when moved to head in Final Move!)
      if (side === "l" && !p.bandanaOnHead) {
        const bx = mix(asx, ex, 0.72), by = mix(sy + 2, ey, 0.72);
        ctx.fillStyle = "#121218"; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.roundRect(bx - 6.5, by - 3.6, 13, 7.2, 2); ctx.fill(); ctx.stroke();
      }
      line(ex, ey, ax, ay, 8.8, skinTone, 1.25);
      ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(ax, ay, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Sword count rule: 1 sword (right) normally, 2 swords EXCLUSIVELY in Final Move!
      if (side === "r") drawKatana(ctx, ax, ay, p.rSwordAng, 78, "#f8fafc", GOLD, false, time);
      if (side === "l" && p.kohBlades >= 2) drawKatana(ctx, ax, ay, p.lSwordAng, 76, "#7f1d1d", GOLD, false, time);
    };

    drawArm("l");
    drawLeg("l"); drawLeg("r");

    // Torso: plain white short-sleeve henley shirt w/ buttons + bright green ribbed haramaki sash
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.8);
    ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-12, -39, 24, 39, 4); ctx.fill(); ctx.stroke();
    // V-neck collar & buttons
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-4, -39); ctx.lineTo(0, -30); ctx.lineTo(4, -39); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -25, 1.2, 0, Math.PI * 2); ctx.arc(0, -20, 1.2, 0, Math.PI * 2); ctx.fill();
    // Bright green ribbed haramaki waist sash
    ctx.fillStyle = HARA; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.fillRect(-13.5, -14, 27, 15); ctx.strokeRect(-13.5, -14, 27, 15);
    ctx.strokeStyle = "#166534"; ctx.lineWidth = 1.0;
    for (const rx of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(rx, -14); ctx.lineTo(rx, 1); ctx.stroke(); }
    ctx.restore();

    // Three fanned waist scabbards clearly visible at hip:
    // Normally holding 1 sword (Wado): white scabbard shows EMPTY open mouth cap, while red & black show FULL sheathed hilts!
    // During Final Move (2 swords drawn): white & red show empty open caps, black stays sheathed.
    if (!fallen) {
      const scabbards = [
        { dy: -9, ang: -0.18, scabbard: "#261936", hilt: "#18181f", empty: false },
        { dy: -2, ang: -0.25, scabbard: "#ce314b", hilt: "#7f1d1d", empty: p.kohBlades >= 2 },
        { dy: 5, ang: -0.32, scabbard: "#fff7da", hilt: "#f8fafc", empty: true },
      ];
      for (const sc of scabbards) {
        ctx.save();
        ctx.translate(hx - 2, hy + sc.dy);
        ctx.rotate(sc.ang);
        // Scabbard body extending behind hip with gold end cap (kojiri)
        ctx.fillStyle = sc.scabbard; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
        ctx.beginPath(); ctx.roundRect(-58, -2.5, 56, 5, 1.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = GOLD; ctx.fillRect(-58, -2.5, 4.5, 5);
        // Gold mouth collar (koiguchi)
        ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
        ctx.fillRect(-4, -3, 4.5, 6); ctx.strokeRect(-4, -3, 4.5, 6);
        if (sc.empty) {
          // Dark hollow open scabbard cap (sword is currently drawn!)
          ctx.fillStyle = "#0b0d14";
          ctx.beginPath(); ctx.ellipse(0.6, 0, 1.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          // Gold handguard (tsuba) + protruding wrapped hilt + pommel
          ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.ellipse(1.5, 0, 2.1, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = sc.hilt; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
          ctx.fillRect(3, -2.2, 16, 4.4); ctx.strokeRect(3, -2.2, 16, 4.4);
          ctx.fillStyle = GOLD; ctx.fillRect(17.5, -2.2, 2.8, 4.4);
        }
        ctx.restore();
      }
    }

    // Head: NO eye scar pre-timeskip, 3 gold earrings on left ear, bandana ONLY in Final Move!
    line(sx, sy, p.headX, p.headY, 8.6, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-12, -7); ctx.lineTo(12, -7); ctx.lineTo(12.5, 4); ctx.quadraticCurveTo(9, 14, 0, 15.5); ctx.quadraticCurveTo(-9, 14, -12.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (p.bandanaOnHead) {
      // Black bandana tied over head casting sharp dark shadow across brow/eyes!
      ctx.fillStyle = "#121218"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-14, -19, 0, -20); ctx.quadraticCurveTo(14, -19, 14, -4); ctx.quadraticCurveTo(0, -8, -14, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(9,9,13,0.78)";
      ctx.fillRect(-12, -4, 24, 6.5);
      // Bandana tails fluttering behind
      ctx.strokeStyle = "#121218"; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-28, -12); ctx.moveTo(-12, -3); ctx.lineTo(-26, 2); ctx.stroke();
    } else {
      ctx.fillStyle = GREEN; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-18, -13); ctx.lineTo(-12, -14); ctx.lineTo(-13, -22); ctx.lineTo(-5, -16); ctx.lineTo(0, -24); ctx.lineTo(5, -16); ctx.lineTo(13, -22); ctx.lineTo(12, -14); ctx.lineTo(18, -13); ctx.lineTo(14, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // 3 gold earrings on left ear
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-12.5, 3); ctx.lineTo(-12.5, 9); ctx.moveTo(-14.6, 3.6); ctx.lineTo(-14.6, 9.6); ctx.moveTo(-16.7, 4.2); ctx.lineTo(-16.7, 10.2); ctx.stroke();
    // Eyes (sharp, NO scar!) & determined grin
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.roundRect(-8.5, 0.8, 5, 3, 1); ctx.roundRect(3.5, 0.8, 5, 3, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-6, 2.3, 1.1, 0, Math.PI * 2); ctx.arc(6, 2.3, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-4.5, 10); ctx.quadraticCurveTo(0, 12.2, 4.5, 9.8); ctx.stroke();
    ctx.restore();

    drawArm("r");

    // Clean steel slash arc on active strikes
    if (p.slashArc > 0.25) {
      ctx.save();
      ctx.globalAlpha = p.slashArc * 0.85;
      ctx.strokeStyle = "#e0f2fe"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(sx + 18, sy + 16, 62, -0.9, 0.85); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  function drawKingOfHell(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const isAfterimage = !!f._afterimage;
    const skinTone = f.flashTimer > 0 ? "#fffdf0" : SKIN;
    const fallen = f.state === "ko";
    const line = (x1, y1, x2, y2, w, col, br = 1.35) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // Intense toxic neon-green hellfire halo + optional vibrant purple/magenta aura burst (Hellfire Cross / Ult!)
    if (!fallen && !isAfterimage) {
      if (p.purpleBurst) {
        const pg = ctx.createRadialGradient(sx, hy - 18, 12, sx, hy - 18, 108);
        pg.addColorStop(0, "rgba(217,70,239,0.58)");
        pg.addColorStop(0.55, "rgba(147,51,234,0.34)");
        pg.addColorStop(1, "rgba(147,51,234,0)");
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(sx, hy - 18, 108, 0, Math.PI * 2); ctx.fill();
      }
      const gg = ctx.createRadialGradient(sx, hy - 18, 12, sx, hy - 18, 86);
      gg.addColorStop(0, "rgba(134,239,172,0.42)");
      gg.addColorStop(0.55, "rgba(34,197,94,0.22)");
      gg.addColorStop(1, "rgba(34,197,94,0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sx, hy - 18, 86, 0, Math.PI * 2); ctx.fill();

      // Shanks-inspired Conqueror's Haki lightning: crisp golden-angle bolts, slightly longer (~92px) & slightly brisker
      drawHakiArc(ctx, sx, hy - 22, 92, 0.64, time, "#ff2244", 15);
    }

    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 13.5, NAVY, 1.45);
      line(kx, ky, fx, fy - 4, 11.2, NAVY, 1.35);
      ctx.fillStyle = "#111218"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(fx - 5.5, fy - 4, 17, 6, 2); ctx.fill(); ctx.stroke();
    };

    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const asx = sx + (side === "l" ? -8 : 8);
      line(asx, sy + 2, ex, ey, 10.6, skinTone, 1.35);
      line(ex, ey, ax, ay, 9.6, skinTone, 1.3);
      ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.arc(ax, ay, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Right hand = Enma (purple hilt); Left hand = Sandai Kitetsu (black hilt); BOTH blazing neon-green hellfire!
      if (side === "r") drawKatana(ctx, ax, ay, p.rSwordAng, 86, "#7e22ce", GOLD, true, time);
      if (side === "l") drawKatana(ctx, ax, ay, p.lSwordAng, 82, "#18181f", GOLD, true, time);
    };

    drawArm("l");
    drawLeg("l"); drawLeg("r");

    // Dropped dark navy-black samurai kimono tied around waist over red sash & teal-green haramaki
    ctx.fillStyle = NAVY; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(hx - 18, hy - 8); ctx.lineTo(hx + 18, hy - 8);
    ctx.lineTo(hx + 28, hy + 28); ctx.lineTo(hx - 30, hy + 28); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Shirtless muscular upper torso + prominent diagonal chest scar + teal-green haramaki + red sash!
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.8);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.55;
    ctx.beginPath(); ctx.roundRect(-13.5, -40, 27, 40, 4); ctx.fill(); ctx.stroke();
    // Diagonal chest scar across pecs/abs
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(10, -14); ctx.stroke();
    // Teal-green ribbed haramaki waist band
    ctx.fillStyle = HARA_KOH; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.fillRect(-14.5, -14, 29, 11); ctx.strokeRect(-14.5, -14, 29, 11);
    // Bold red sash tied over kimono waist
    ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.fillRect(-15, -5, 30, 6); ctx.strokeRect(-15, -5, 30, 6);
    ctx.restore();

    // Head: PERMANENT black bandana, left eye closed/scarred, glowing crimson-red horizontal eye glint!
    line(sx, sy, p.headX, p.headY, 8.8, skinTone, 1.15);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-12.5, -7); ctx.lineTo(12.5, -7); ctx.lineTo(13, 4); ctx.quadraticCurveTo(9, 14.5, 0, 16); ctx.quadraticCurveTo(-9, 14.5, -13, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Permanent black bandana
    ctx.fillStyle = "#121218"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-14.5, -4); ctx.quadraticCurveTo(-14.5, -20, 0, -21); ctx.quadraticCurveTo(14.5, -20, 14.5, -4); ctx.quadraticCurveTo(0, -8, -14.5, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#121218"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(-30, -12); ctx.moveTo(-13, -3); ctx.lineTo(-28, 3); ctx.stroke();
    // Left eye scar & glowing crimson-red horizontal glint streak from open eye!
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-6, 6); ctx.stroke();
    if (!fallen && !isAfterimage) {
      ctx.strokeStyle = HAKI_RED; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-26, 1.8); ctx.lineTo(32, 1.8); ctx.stroke();
    }
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = HAKI_RED; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(5.8, 1.8, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 3rd sword permanently clamped in mouth: Wado Ichimonji (white hilt) blazing neon-green hellfire!
    drawKatana(ctx, 4, 10.5, p.jawSwordAng ?? 0.04, 82, "#f8fafc", GOLD, true, time);
    ctx.restore();

    drawArm("r");

    // Blazing neon-green / purple slash arcs during attacks
    if (p.slashArc > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.slashArc * 0.9;
      ctx.strokeStyle = p.purpleBurst ? PURPLE : NEON; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 18, 74, -0.95, 0.85); ctx.stroke();
      ctx.strokeStyle = NEON_CORE; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 18, 76, -0.88, 0.78); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  const ORIG_ZORO_OUTFIT = { sash: "#149451", robe: "#faf8ee", cloak: "#14543a" };

  function draw(ctx, f, p, time, scale) {
    const st = f.stage || 0;
    if (st === 1 && window.SwordRig?.draw) {
      // Exact visual replacement with existing Roronoa Zoro (white robe, green sash, dark green cloak) — zero idle Haki!
      const zoroView = {
        ...f,
        stage: 0,
        def: {
          ...f.def,
          appearance: {
            ...f.def.appearance,
            outfit: ORIG_ZORO_OUTFIT,
          },
        },
      };
      ctx.save();
      SwordRig.draw(ctx, zoroView, p, time, scale);
      ctx.restore();
      return true;
    }
    if (st === 2) return drawKingOfHell(ctx, f, p, time, scale);
    return drawBase(ctx, f, p, time, scale);
  }

  // Stage 0 Final: Nitoryu: Dai Shinkan / Sai Kuru — puts bandana on head, draws 2nd sword, high-speed twin dash!
  function cinematicStage0(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 24) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#051a14"); bg.addColorStop(0.55, "#0d3b2e"); bg.addColorStop(1, "#090f18");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);
    // Speed lines
    ctx.strokeStyle = "rgba(186,230,253,0.28)"; ctx.lineWidth = 2.6;
    for (let i = 0; i < 12; i++) { const yl = -180 + i * 32; ctx.beginPath(); ctx.moveTo(-420, yl); ctx.lineTo(420, yl); ctx.stroke(); }
    const ax = mix(-190, 215, drive);
    drawWorldFighter(ctx, { ...target, x: 115 + hit * 3, y: 108, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 0, x: ax, y: 108, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (drive > 0.1) {
      ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 8 * (1 - phase * 0.4);
      ctx.beginPath(); ctx.moveTo(-180, 12); ctx.lineTo(ax + 60, 28); ctx.moveTo(-160, 48); ctx.lineTo(ax + 40, -10); ctx.stroke();
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 26px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#051a14"; ctx.fillStyle = "#dcfce7";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Stage 1 Final: Santoryu: Sanzen Sekai — draws 3rd sword, high-speed forward triple-cut!
  function cinematicStage1(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#051a0f"); bg.addColorStop(0.55, "#14532d"); bg.addColorStop(1, "#090b12");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);
    const ax = mix(-220, 240, drive);
    drawWorldFighter(ctx, { ...target, x: 96 + hit * 3.2, y: 108, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 1, x: ax, y: 108, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    // Three sweeping green wind arcs + light red-black Haki flashes
    if (drive > 0.08) {
      for (const dy of [-32, 0, 32]) {
        ctx.strokeStyle = NEON; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(-220, dy + 16); ctx.lineTo(ax + 40, dy - 16); ctx.stroke();
        ctx.strokeStyle = "#f0fdf4"; ctx.lineWidth = 3; ctx.stroke();
      }
      if (phase > 0) drawHakiArc(ctx, 110, 12, 92, 0.6, time, "#ff2244", 15);
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 26px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#051a0f"; ctx.fillStyle = "#86efac";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Stage 2 Final: King of Hell: Three-Sword Serpent Dragon / Damnation (~3.6s / 216 ticks)
  function cinematicStage2(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    // Darkened storm sky + purple aura flash
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#05020a"); bg.addColorStop(0.45, "#2e0845"); bg.addColorStop(1, "#072816");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 860, h / 450);
    ctx.scale(s * actor.facing, s);
    if (phase > 0) ctx.translate(Math.sin(t * 23) * 14 * phase, Math.cos(t * 19) * 10 * phase);

    // Phase 1 crimson eye glint + purple aura burst banner
    if (t < 42) {
      const a = Math.sin((t / 42) * Math.PI);
      ctx.save(); ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = "rgba(192,38,211,0.4)"; ctx.fillRect(-460, -88, 920, 118);
      ctx.strokeStyle = HAKI_RED; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-460, -28); ctx.lineTo(460, -28); ctx.stroke();
      ctx.restore();
    }

    const ax = mix(-235, 250, drive);
    drawWorldFighter(ctx, { ...target, x: 112 + hit * 3.5, y: 112 - hit * 1.2, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 2, x: ax, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    // Towering neon-green hellfire serpent slashes + massive black-crimson Haki lightning bolts!
    if (drive > 0.04) {
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 28;
      ctx.beginPath(); ctx.moveTo(-250, 18); ctx.quadraticCurveTo(0, -56, ax + 65, 26); ctx.stroke();
      ctx.strokeStyle = NEON; ctx.lineWidth = 14; ctx.stroke();
      ctx.strokeStyle = NEON_CORE; ctx.lineWidth = 4.5; ctx.stroke();
      drawHakiArc(ctx, 112, 16, 124, 0.9, time, "#ff2244", 16);
    }
    if (phase > 0) {
      ctx.strokeStyle = NEON; ctx.lineWidth = 12 * phase;
      ctx.beginPath(); ctx.arc(112, 16, 56 + hit * 16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = PURPLE; ctx.lineWidth = 8 * phase;
      ctx.beginPath(); ctx.arc(112, 16, 36 + hit * 22, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 24px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 7; ctx.strokeStyle = "#05020a"; ctx.fillStyle = "#86efac";
    ctx.strokeText(move.name.toUpperCase(), 0, 186); ctx.fillText(move.name.toUpperCase(), 0, 186);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematicStage0, cinematicStage1, cinematicStage2 };
})();
