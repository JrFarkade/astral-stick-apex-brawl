// Complete 3-form Black-Leg Sanji rig (rebuilt from scratch to match all 10 reference images).
// Unified face IDENTICAL across Base, Diable Jambe, and Ifrit Jambe.
// Stage 0 (Base): black suit + amber shirt + black tie, ZERO continuous fire (orange fire ONLY during Ult!).
// Stage 1 (Diable Jambe): exact same black suit, 1 continuous orange-red/gold fire leg + VERY subtle reddish body shimmer.
// Stage 2 (Ifrit Jambe): maroon double-breasted suit + black shirt + white tie, continuous cyan-blue/white-hot flame leg + cobalt edges.
window.KickRig = (() => {
  const INK = "#11101b";
  const SKIN = "#f2c299";
  const HAIR = "#f6d947";
  const HAIR_DARK = "#c49e1f";
  const HAIR_LIGHT = "#fff39a";
  const GOLD = "#f0cb48";
  const SHOE = "#0e0f18";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function suitPalette(stage) {
    if (stage === 2) {
      return { suit: "#6b1028", suitHi: "#8d1c38", shirt: "#16141a", tie: "#e2e8f0", pants: "#590c21" };
    }
    return { suit: "#14151c", suitHi: "#262836", shirt: "#f29e2e", tie: "#121218", pants: "#111218" };
  }

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  // MANDATORY UNIFIED FACE — identical geometry across Stage 0, Stage 1, and Stage 2!
  // Golden-yellow hair swept cleanly over RIGHT eye (viewer's left), revealing sharp LEFT eye & spiraled eyebrow,
  // lit cigarette on left corner of mouth, light upper-lip stubble, and neat black goatee patch.
  function drawUnifiedFaceSVG(skinTone, chivalry = false) {
    const eye = chivalry
      ? `<path d="M5 1.8 Q7.2 -0.5 8.8 1.8 Q7.2 4.4 5 1.8Z" fill="#ff4d94" stroke="${INK}" stroke-width="0.7"/>`
      : `<path d="M2.8 1.6 L10.2 0.8 L9.2 4.4 Q6.2 5.2 3.2 3.8Z" fill="#fff" stroke="${INK}" stroke-width="0.9"/>
         <circle cx="6.8" cy="2.6" r="1.15" fill="${INK}"/>`;
    return [
      `<path d="M-13 -11 L13 -11 L14 4 Q10 15 0 17 Q-11 15 -14 4Z" fill="${skinTone}" stroke="${INK}" stroke-width="1.5"/>`,
      eye,
      // Distinctive spiraled black eyebrow (swirly brow) above visible left eye
      `<path d="M2.2 -1.2 Q7 -3.2 10.6 -0.8 M3.6 -1.2 Q1.2 -2.6 2.2 -4.2 Q3.8 -5 4.6 -3.5 Q4.6 -2.2 3.2 -2.4" fill="none" stroke="${INK}" stroke-width="1.15"/>`,
      // Light upper-lip stubble dots + confident smirk + neat black goatee patch on chin
      `<path d="M-4.5 9.2 H4.5" stroke="#47424a" stroke-width="0.8" stroke-dasharray="0.9 1.6"/>`,
      `<path d="M-4.2 11 Q1 13 6.5 10.6" fill="none" stroke="${INK}" stroke-width="1.2"/>`,
      `<path d="M-2.6 14.3 L2.6 14.3 L2 16.5 L0 17 L-2 16.5Z" fill="#18151d" stroke="${INK}" stroke-width="0.7"/>`,
      // Lit cigarette clenched in left corner of mouth (viewer's left side)
      `<path d="M-4.2 11.4 L-15.5 13.8" stroke="#f8fafc" stroke-width="2.6"/>`,
      `<path d="M-4.2 11.4 L-15.5 13.8" stroke="${INK}" stroke-width="0.7"/>`,
      `<circle cx="-15.8" cy="13.9" r="1.4" fill="#ff5a1f"/>`,
      // Swept golden-yellow hair covering RIGHT eye (viewer's left) completely
      `<path d="M-16 -7 Q-16 -22 0 -22 Q16 -22 16 -7 L14 6 L11 -1 L9 8 L7 -3 L2 -8 L-2 9 L-7 12 L-11 9 L-14 6Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.45"/>`,
      `<path d="M-13 -9 Q-8 -16 -2 -18 M4 -18 Q10 -15 13 -8" fill="none" stroke="${HAIR_LIGHT}" stroke-width="1.9"/>`,
      `<path d="M-9 -6 L-6 10 M-5 -7 L-1 7 M11 -5 L13 4" fill="none" stroke="${HAIR_DARK}" stroke-width="1.0"/>`,
    ].join("");
  }

  function portrait(def, stage = 0) {
    const pal = suitPalette(stage);
    const bgA = stage === 2 ? "#1e3a5f" : stage === 1 ? "#451a03" : "#18181b";
    const bgB = stage === 2 ? "#0b192c" : stage === 1 ? "#1c0a02" : "#09090b";
    const rim = stage === 2 ? "#38bdf8" : stage === 1 ? "#ff7a29" : "#2d303d";
    return `<svg viewBox="-30 -30 60 60" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="sjBg${stage}" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
      </radialGradient></defs>
      <rect x="-30" y="-30" width="60" height="60" fill="url(#sjBg${stage})"/>
      <!-- Double-breasted suit shoulders, dress shirt, tie & gold buttons -->
      <path d="M-26 32 L-16 10 L16 10 L26 32Z" fill="${pal.suit}" stroke="${INK}" stroke-width="2"/>
      <path d="M-9 9 L0 26 L9 9Z" fill="${pal.shirt}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-2 11 L2 11 L1.5 26 L-1.5 26Z" fill="${pal.tie}"/>
      <path d="M-12 10 L-2 27 M12 10 L2 27" stroke="${rim}" stroke-width="1.4" fill="none"/>
      <circle cx="-6" cy="21" r="1.4" fill="${GOLD}"/><circle cx="6" cy="21" r="1.4" fill="${GOLD}"/>
      <circle cx="-6" cy="27" r="1.4" fill="${GOLD}"/><circle cx="6" cy="27" r="1.4" fill="${GOLD}"/>
      <g transform="translate(0,-3)">${drawUnifiedFaceSVG(SKIN, false)}</g>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * (4.8 + stage * 0.8) + (f.slot || 0));
    const shot = f.shotPose;
    const chiv = (f.chivalryTimer || 0) > 0;

    p.sjStage = stage;
    p.sjMove = m;
    p.sjHandstand = false;
    p.sjFullFire = false;
    p.sjFireLeg = stage >= 1 || f.state === "ult" || !!m?.cinematic;
    p.sjSpin = 0;
    p.sjArc = 0;
    p.sjHeart = false;

    // Hands ALWAYS relaxed, tucked near pockets, or poised for balance — ZERO hand punches!
    p.lElbowX = p.shoulderX - 11;
    p.lElbowY = p.shoulderY + 18;
    p.lHandX = p.hipX - 2;
    p.lHandY = p.hipY - 4;
    p.rElbowX = p.shoulderX + 10;
    p.rElbowY = p.shoulderY + 15;
    p.rHandX = p.shoulderX + 14;
    p.rHandY = p.shoulderY + 26 + sway * 1.2;

    if (chiv) {
      if (f.chivalryAlt) {
        // Option A: Playful lean-back refusal with heart-eyes!
        p.sjHeart = true;
        p.shoulderX = -14; p.shoulderY = -82;
        p.headX = -18; p.headY = -104;
        p.rHandX = 12; p.rHandY = -92; p.lHandX = -22; p.lHandY = -90;
      } else {
        // Option B: Calm hands-in-pockets head shake
        p.shoulderX = 0; p.shoulderY = -86;
        p.headX = Math.sin(time * 18) * 3.5; p.headY = -109;
      }
      return;
    }

    if (f.state === "idle") {
      p.hipX = 0; p.hipY = -49 + sway * 1.1;
      p.shoulderX = 2; p.shoulderY = -88 + sway * 1.1;
      p.headX = 4; p.headY = -111 + sway * 1.1;
      p.lKneeX = -14; p.lKneeY = -24; p.lFootX = -18; p.lFootY = 0;
      p.rKneeX = 16; p.rKneeY = -25; p.rFootX = 20; p.rFootY = -2;
    } else if (f.state === "victory") {
      p.hipY = -49 + sway * 1.1;
      p.shoulderX = -3; p.shoulderY = -88 + sway * 1.1;
      p.headX = -1; p.headY = -111 + sway * 1.1;
      p.lHandX = p.hipX - 6; p.lHandY = p.hipY - 2;
      p.rElbowX = p.shoulderX + 20; p.rElbowY = p.shoulderY - 2;
      p.rHandX = p.shoulderX + 18; p.rHandY = p.shoulderY - 20;
      p.lKneeX = -14; p.rKneeX = 18; p.lFootX = -16; p.rFootX = 24; p.rFootY = -2;
    } else if (f.state === "block") {
      // Shin/knee defensive guard — keeps hands clear of combat impact!
      p.lKneeX = -12; p.lKneeY = -24; p.lFootX = -16; p.lFootY = 0;
      p.rKneeX = 22; p.rKneeY = -58; p.rFootX = 18; p.rFootY = -28;
      p.shoulderX = -6; p.headX = -4;
    } else if (f.state === "charge") {
      p.hipY = -43; p.shoulderY = -82; p.headY = -105;
      p.rKneeX = 18; p.rKneeY = -36; p.rFootX = 18; p.rFootY = -6 + Math.abs(Math.sin(time * 9)) * 4;
    } else if (f.state === "run") {
      const stride = Math.sin(time * 14);
      p.shoulderX = 20; p.headX = 26; p.shoulderY = -82; p.headY = -104;
      p.lFootX = -28 + stride * 28; p.rFootX = 18 - stride * 28;
      p.lKneeX = (p.hipX + p.lFootX) * 0.5 + 4; p.rKneeX = (p.hipX + p.rFootX) * 0.5 + 6;
    } else if (f.state === "speed") {
      p.shoulderX = 24; p.headX = 30; p.shoulderY = -82; p.headY = -104;
      p.rKneeX = 22; p.rKneeY = -44; p.rFootX = 10; p.rFootY = -22;
      p.lKneeX = -18; p.lKneeY = -28; p.lFootX = -38; p.lFootY = -12;
    } else if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      p.sjArc = ext;
      if (m.pose === "handstand") {
        // Party Table Kick Course: drops onto hands and spins both legs outward!
        p.sjHandstand = true;
        p.sjSpin = time * 24;
        p.shoulderX = 0; p.shoulderY = -30;
        p.headX = 0; p.headY = -12;
        p.hipX = 0; p.hipY = -68;
        p.lHandX = -12; p.lHandY = 0; p.rHandX = 12; p.rHandY = 0;
        p.lElbowX = -12; p.lElbowY = -16; p.rElbowX = 12; p.rElbowY = -16;
        const spread = 48 * Math.cos(p.sjSpin);
        p.lFootX = -spread; p.lFootY = -88; p.rFootX = spread; p.rFootY = -84;
        p.lKneeX = -spread * 0.55; p.lKneeY = -82; p.rKneeX = spread * 0.55; p.rKneeY = -78;
      } else if (m.pose === "drill" || m.pose === "flambage_drill" || m.pose === "ifrit_drill" || m.pose === "grill") {
        // Horizontal spinning flaming drill kick (Brochette / Grill Shot / Flambage Drill / Boeuf Burst!)
        p.sjFullFire = m.pose === "flambage_drill" || m.pose === "ifrit_drill";
        p.sjSpin = time * 26;
        p.hipX = 0; p.hipY = -58;
        p.shoulderX = -26 * ext; p.shoulderY = -64;
        p.headX = -44 * ext; p.headY = -70;
        p.rKneeX = mix(10, 34, ext); p.rKneeY = -60;
        p.rFootX = mix(16, 72, ext); p.rFootY = -62;
        p.lKneeX = -14; p.lKneeY = -32; p.lFootX = -22; p.lFootY = -14;
      } else if (m.pose === "rise" || m.pose === "overhead" || m.pose === "comet") {
        p.shoulderX = -10 * ext; p.headX = -14 * ext;
        p.rKneeX = mix(12, 26, ext); p.rKneeY = mix(-28, -74, ext);
        p.rFootX = mix(18, 48, ext); p.rFootY = m.pose === "comet" ? mix(-64, -8, ext) : mix(-16, -122, ext);
      } else if (m.pose === "spectre" || m.pose === "jarret") {
        const kick = Math.sin(time * 36);
        p.shoulderX = -8; p.headX = -6;
        p.rKneeX = 28; p.rKneeY = -56 + kick * 12;
        p.rFootX = 64 + kick * 10; p.rFootY = -64 - kick * 18;
      } else if (m.pose === "kiln" || m.cinematic) {
        p.shoulderX = -8; p.headX = -10;
        p.rKneeX = 18; p.rKneeY = mix(-68, -28, ext);
        p.rFootX = 36; p.rFootY = mix(-118, -6, ext);
      } else {
        // Collier / Épaule / Mouton Shot / Heel snap kicks
        p.shoulderX = -10 * ext; p.headX = -12 * ext;
        p.rKneeX = mix(12, 32, ext); p.rKneeY = mix(-28, -56, ext);
        p.rFootX = mix(18, 66, ext); p.rFootY = mix(-12, m.pose === "hook" ? -84 : -66, ext);
      }
    }
  }

  // Draws stylized flame wrap around a leg segment (orange-red for Diable Jambe, cyan-white + cobalt edge for Ifrit Jambe)
  function drawLegFlames(ctx, x1, y1, x2, y2, isBlue, time, intensity = 1) {
    const outer = isBlue ? "#1d4ed8" : "#ea580c";
    const mid = isBlue ? "#38bdf8" : "#f97316";
    const core = isBlue ? "#e0faff" : "#fef08a";
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const u = 0.25 + i * 0.22;
      const fx = mix(x1, x2, u);
      const fy = mix(y1, y2, u);
      const r = (10 + Math.sin(time * 22 + i * 2.1) * 3.5) * intensity;
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(fx, fy - r * 0.25, r * 1.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(fx - r * 0.65, fy + 2);
      ctx.quadraticCurveTo(fx - r * 0.2, fy - r * 1.9, fx + r * 0.3, fy - r * 1.4);
      ctx.quadraticCurveTo(fx + r * 0.8, fy - r * 0.4, fx + r * 0.55, fy + 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(fx, fy - r * 0.15, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isBlue) {
      // Crisp electric blue spark streaks along cobalt edge
      ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 1.6;
      for (let i = 0; i < 2; i++) {
        const off = Math.sin(time * 28 + i * 3.1) * 8;
        ctx.beginPath();
        ctx.moveTo(mix(x1, x2, 0.3 + i * 0.35), mix(y1, y2, 0.3 + i * 0.35));
        ctx.lineTo(x2 + off * 1.4, y2 - 14 - Math.abs(off));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const pal = suitPalette(stage);
    const isBlue = stage === 2;
    const skinTone = f.flashTimer > 0 ? "#fffdf0" : SKIN;
    const fallen = f.state === "ko";
    const fireLeg = !fallen && (stage >= 1 || f.state === "ult" || !!p.sjMove?.cinematic);
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const line = (x1, y1, x2, y2, w, col, br = 1.3) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // Stage 1: VERY subtle, minimal reddish-orange body shimmer (matches reference image #1 — never overwhelming!)
    if (!fallen && stage === 1 && !p.sjFullFire) {
      const sg = ctx.createRadialGradient(sx, hy - 18, 10, sx, hy - 18, 62);
      sg.addColorStop(0, "rgba(255,112,32,0.18)");
      sg.addColorStop(0.6, "rgba(234,88,12,0.08)");
      sg.addColorStop(1, "rgba(234,88,12,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, hy - 18, 62, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const ey = hy - 4 - ((time * 36 + i * 28) % 68);
        const ex = sx + Math.sin(time * 4 + i * 2.4) * 18;
        ctx.fillStyle = "rgba(255,180,90,0.55)";
        ctx.beginPath(); ctx.arc(ex, ey, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Stage 2: subtle controlled blue heat aura around body during Ult or charge
    if (!fallen && stage === 2 && (p.sjFullFire || f.state === "charge")) {
      const bg = ctx.createRadialGradient(sx, hy - 18, 12, sx, hy - 18, 74);
      bg.addColorStop(0, "rgba(224,250,255,0.34)");
      bg.addColorStop(0.55, "rgba(56,189,248,0.2)");
      bg.addColorStop(1, "rgba(29,78,216,0)");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(sx, hy - 18, 74, 0, Math.PI * 2); ctx.fill();
    }

    // Back arm (always relaxed or supporting handstand — NEVER punches)
    line(sx - 5, sy + 2, p.lElbowX, p.lElbowY, 9.2, pal.suit, 1.2);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 8.2, pal.suit, 1.2);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.arc(p.lHandX, p.lHandY, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Legs (strictly slim suit trousers + polished black dress shoes!)
    const drawLeg = (side, flaming) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 11.4, pal.pants, 1.3);
      line(kx, ky, fx, fy - 4, 9.8, pal.pants, 1.25);
      // Polished black dress shoe
      ctx.fillStyle = SHOE; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.roundRect(fx - 5, fy - 4, 16, 6, 2); ctx.fill(); ctx.stroke();
      if (flaming) drawLegFlames(ctx, kx, ky, fx, fy, isBlue, time, p.sjFullFire ? 1.45 : 1.0);
    };

    drawLeg("l", p.sjFullFire || (p.sjHandstand && fireLeg));
    drawLeg("r", fireLeg);

    // Double-breasted tailored suit jacket with 6 gold buttons + dress shirt + slim tie
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.85);
    ctx.fillStyle = pal.suit; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-11.5, -39, 23, 39, 4); ctx.fill(); ctx.stroke();
    // Shirt collar V & slim tie
    ctx.fillStyle = pal.shirt; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-5.5, -39); ctx.lineTo(0, -25); ctx.lineTo(5.5, -39); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.tie;
    ctx.beginPath(); ctx.moveTo(-1.8, -37); ctx.lineTo(1.8, -37); ctx.lineTo(1.3, -24); ctx.lineTo(-1.3, -24); ctx.closePath(); ctx.fill();
    // Six crisp gold double-breasted jacket buttons!
    ctx.fillStyle = GOLD;
    for (const bx of [-5, 5]) {
      for (const by of [-21, -13, -5]) {
        ctx.beginPath(); ctx.arc(bx, by, 1.35, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // Front arm (with gold cuff button!)
    line(sx + 5, sy + 2, p.rElbowX, p.rElbowY, 9.2, pal.suit, 1.2);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 8.2, pal.suit, 1.2);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(mix(p.rElbowX, p.rHandX, 0.82), mix(p.rElbowY, p.rHandY, 0.82), 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // UNIFIED HEAD (EXACT SAME geometry across Stage 0, 1 & 2!)
    line(sx, sy, p.headX, p.headY, 8.2, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-12.5, -10); ctx.lineTo(12.5, -10); ctx.lineTo(13.5, 4); ctx.quadraticCurveTo(9.5, 14.5, 0, 16); ctx.quadraticCurveTo(-9.5, 14.5, -13.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Eye: pink heart-eye during playful chivalry refusal, sharp left eye normally!
    if (p.sjHeart) {
      ctx.fillStyle = "#ff4d94"; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(5.5, 1.2, 2.3, 0, Math.PI * 2); ctx.arc(8.5, 1.2, 2.3, 0, Math.PI * 2); ctx.lineTo(7, 5.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = "#fff"; ctx.strokeStyle = INK; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(2.8, 1.2); ctx.lineTo(9.6, 0.6); ctx.lineTo(8.8, 4); ctx.quadraticCurveTo(5.8, 4.8, 3.2, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(6.5, 2.3, 1.15, 0, Math.PI * 2); ctx.fill();
    }
    // Signature spiraled black eyebrow (swirly brow)
    ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(2.2, -1.2); ctx.quadraticCurveTo(6.8, -3.1, 10, -0.8);
    ctx.moveTo(3.5, -1.2); ctx.quadraticCurveTo(1.2, -2.5, 2.2, -4); ctx.quadraticCurveTo(3.6, -4.8, 4.4, -3.3);
    ctx.stroke();
    // Upper-lip stubble, confident smirk & neat black chin goatee patch
    ctx.strokeStyle = "#47424a"; ctx.lineWidth = 0.9;
    for (let sxDot = -4; sxDot <= 4; sxDot += 2) { ctx.beginPath(); ctx.moveTo(sxDot, 8.8); ctx.lineTo(sxDot, 9.5); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-4, 10.8); ctx.quadraticCurveTo(1, 12.6, 6, 10.4); ctx.stroke();
    ctx.fillStyle = "#18151d";
    ctx.beginPath(); ctx.moveTo(-2.5, 13.8); ctx.lineTo(2.5, 13.8); ctx.lineTo(0, 16.5); ctx.closePath(); ctx.fill();
    // Lit cigarette in left corner of mouth + subtle drifting smoke wisp
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-4, 11.2); ctx.lineTo(-14.5, 13.2); ctx.stroke();
    ctx.fillStyle = "#ff5a1f"; ctx.beginPath(); ctx.arc(-14.8, 13.3, 1.35, 0, Math.PI * 2); ctx.fill();
    if (!fallen && !f._afterimage) {
      const smokeOff = Math.sin(time * 3.5) * 4;
      ctx.strokeStyle = "rgba(226,232,240,0.45)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-15, 12); ctx.quadraticCurveTo(-18 + smokeOff, 2, -13 - smokeOff, -8); ctx.stroke();
    }
    // Bright golden-yellow hair swept cleanly over RIGHT eye (viewer's left)
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-15.5, -7); ctx.quadraticCurveTo(-15.5, -21, 0, -21); ctx.quadraticCurveTo(15.5, -21, 15.5, -7);
    ctx.lineTo(13.5, 5.5); ctx.lineTo(10.5, -1); ctx.lineTo(8.5, 7.5); ctx.lineTo(6.5, -2.5); ctx.lineTo(2, -7.5);
    ctx.lineTo(-2, 8.5); ctx.lineTo(-6.5, 11.5); ctx.lineTo(-10.5, 8.5); ctx.lineTo(-13.5, 5.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = HAIR_LIGHT; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-12.5, -9); ctx.quadraticCurveTo(-7.5, -15.5, -2, -17.5); ctx.moveTo(4, -17.5); ctx.quadraticCurveTo(9.5, -14.5, 12.5, -8); ctx.stroke();
    ctx.restore();

    // Floating pink hearts during playful chivalry refusal (Option A)
    if (p.sjHeart && !fallen) {
      ctx.save(); ctx.fillStyle = "#ff4d94"; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
      for (let i = 0; i < 3; i++) {
        const hxH = p.headX - 24 + i * 24 + Math.sin(time * 5 + i) * 6;
        const hyH = p.headY - 26 - ((time * 22 + i * 14) % 24);
        ctx.beginPath(); ctx.arc(hxH - 2.4, hyH, 2.8, 0, Math.PI * 2); ctx.arc(hxH + 2.4, hyH, 2.8, 0, Math.PI * 2); ctx.lineTo(hxH, hyH + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Crisp kick arc trail (pure wind/steel in Base, orange fire in Stage 1, cyan-blue fire in Stage 2!)
    if (p.sjArc > 0.25 && !p.sjHeart) {
      ctx.save();
      ctx.globalAlpha = p.sjArc * 0.85;
      ctx.strokeStyle = !fireLeg ? "rgba(241,245,249,0.75)" : isBlue ? "#38bdf8" : "#f97316";
      ctx.lineWidth = !fireLeg ? 7 : 13;
      ctx.beginPath(); ctx.arc(hx + 22, hy - 14, 58, -0.95, 0.75); ctx.stroke();
      if (fireLeg) {
        ctx.strokeStyle = isBlue ? "#e0faff" : "#fef08a";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(hx + 22, hy - 14, 60, -0.85, 0.65); ctx.stroke();
      }
      ctx.restore();
    }

    // Full-body blazing flame silhouette overlay during Stage 1/2 Ult drills
    if (p.sjFullFire && !fallen) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      const g = ctx.createRadialGradient(hx + 10, hy - 12, 8, hx + 10, hy - 12, 74);
      g.addColorStop(0, isBlue ? "#ffffff" : "#fef08a");
      g.addColorStop(0.55, isBlue ? "#38bdf8" : "#f97316");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx + 10, hy - 12, 74, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  // Stage 0 Final: Diable Jambe: Concassé — spin to ignite 1 fire leg, leap high, slam blazing heel down!
  function cinematic(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1c0a04"); bg.addColorStop(0.6, "#7c2d12"); bg.addColorStop(1, "#09090b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);
    // Vertical fire column rising on slam
    const ax = mix(-140, 82, drive);
    const ay = mix(-180, 96, drive * drive);
    if (drive > 0.1) {
      ctx.fillStyle = "rgba(255,122,41,0.34)"; ctx.fillRect(40, -240, 120, 380);
      ctx.fillStyle = "rgba(254,240,138,0.45)"; ctx.fillRect(74, -240, 52, 380);
    }
    draw(ctx, { ...target, x: 100 + hit * 1.4, y: 112 + hit * 0.4, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 0, x: ax, y: ay, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (phase > 0) {
      ctx.strokeStyle = "#f97316"; ctx.lineWidth = 12 * phase;
      ctx.beginPath(); ctx.ellipse(100, 108, 48 + hit * 16, 18 + hit * 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 5 * phase; ctx.stroke();
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 26px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#1c0a04"; ctx.fillStyle = "#fde68a";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Shared full-body blazing drill cinematic (Stage 1 = orange-gold cross-flare; Stage 2 = blinding blue-white Ifrit!)
  function cinematicDrill(ctx, w, h, world, draw, isBlue) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    const cOuter = isBlue ? "#1d4ed8" : "#ea580c";
    const cMid = isBlue ? "#38bdf8" : "#f97316";
    const cCore = isBlue ? "#f0faff" : "#fef08a";
    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, isBlue ? "#020617" : "#0b0402");
    bg.addColorStop(0.5, isBlue ? "#0c2e59" : "#431407");
    bg.addColorStop(1, isBlue ? "#020817" : "#090402");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 860, h / 450);
    ctx.scale(s * actor.facing, s);
    if (phase > 0) ctx.translate(Math.sin(t * 24) * 12 * phase, Math.cos(t * 21) * 8 * phase);

    const ax = mix(-260, 260, drive);
    // Horizontal spinning flame streak cone behind full-body blazing drill
    if (drive > 0.02) {
      ctx.fillStyle = cOuter; ctx.globalAlpha = 0.65;
      ctx.beginPath(); ctx.moveTo(ax + 70, 0); ctx.lineTo(-340, -64); ctx.lineTo(-340, 64); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cMid; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.moveTo(ax + 64, 0); ctx.lineTo(-310, -36); ctx.lineTo(-310, 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cCore; ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.moveTo(ax + 58, 0); ctx.lineTo(-270, -14); ctx.lineTo(-270, 14); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }

    draw(ctx, { ...target, x: 108 + hit * 3.8, y: 112 - hit * 0.9, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: isBlue ? 2 : 1, x: ax, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    // Sharp white-orange / white-blue cross-flare impact flash (matches reference image #3!)
    if (phase > 0) {
      ctx.save(); ctx.translate(108, 12); ctx.globalAlpha = phase;
      ctx.fillStyle = cCore;
      ctx.fillRect(-16, -190 * phase, 32, 380 * phase);
      ctx.fillRect(-240 * phase, -12, 480 * phase, 24);
      ctx.strokeStyle = cMid; ctx.lineWidth = 12 * phase;
      ctx.beginPath(); ctx.arc(0, 0, 48 + hit * 18, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 25px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#09090b"; ctx.fillStyle = cCore;
    ctx.strokeText(move.name.toUpperCase(), 0, 184); ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  return {
    pose,
    draw,
    portrait,
    cinematic,
    cinematicFlambage: (ctx, w, h, world, draw) => cinematicDrill(ctx, w, h, world, draw, false),
    cinematicIfrit: (ctx, w, h, world, draw) => cinematicDrill(ctx, w, h, world, draw, true),
  };
})();
