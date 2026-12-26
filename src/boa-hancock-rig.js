// Boa Hancock (Pirate Empress) — EXACTLY 2 forms (Base + Evolution), isFemale: true, neverHitLuffy passive.
// Matches all 9 owner reference images: glossy jet-black hime-cut hair, gold serpent U-hoop earrings,
// asymmetric black/white high-slit dress with Kuja sunburst-skull emblems, red scalloped neckline,
// draped black shoulder coat lined in pale pink w/ gold fringed epaulettes, thick violet-purple waist dupatta.
window.BoaHancockRig = (() => {
  const INK = "#14101a";
  const SKIN = "#fbeae2";
  const HAIR = "#0f0e16";
  const HAIR_HI = "#3f3858";
  const BLACK = "#14131c";
  const WHITE = "#f8f6f2";
  const TRIM = "#b91c1c";
  const SASH = "#7e22ce";
  const SASH_HI = "#a855f7";
  const LINING = "#fbcfe8";
  const GOLD = "#facc15";
  const PINK = "#f472b6";
  const MAGENTA = "#ec4899";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function drawHeart(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y + r * 0.05, x - r * 1.1, y - r * 1.0, x, y - r * 0.35);
    ctx.bezierCurveTo(x + r * 1.1, y - r * 1.0, x + r * 1.4, y + r * 0.05, x, y + r * 0.9);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
  }

  function heartFlight(tick, track) {
    const progress = clamp((tick - track.release) / (track.impact - track.release));
    const eased = progress * progress * (3 - 2 * progress);
    return {
      progress,
      x: mix(-145, 112, eased),
      y: -68 - Math.sin(progress * Math.PI) * 28,
      radius: 17 + Math.sin(progress * Math.PI) * 5,
    };
  }

  function drawFlyingHeart(ctx, flight, stage) {
    const col = stage ? MAGENTA : PINK;
    const sx = -145, sy = -68;
    ctx.save();
    ctx.globalAlpha *= 0.9;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + flight.x) * 0.5, -112, flight.x, flight.y);
    ctx.strokeStyle = "rgba(236,72,153,0.2)"; ctx.lineWidth = 24; ctx.stroke();
    ctx.strokeStyle = stage ? "#ec4899" : "#f472b6"; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = "#fff1f7"; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const q = Math.max(0, flight.progress - i * 0.075);
      const e = q * q * (3 - 2 * q);
      drawHeart(ctx, mix(sx, 112, e), -68 - Math.sin(q * Math.PI) * 28, 4.4 - i * 0.45, "#fff4fa", null);
    }
    ctx.shadowColor = col; ctx.shadowBlur = 24;
    drawHeart(ctx, flight.x, flight.y, flight.radius, col, "#fff7fb");
    ctx.shadowBlur = 0;
    drawHeart(ctx, flight.x, flight.y - 1, flight.radius * 0.56, "rgba(255,255,255,0.55)", null);
    ctx.restore();
  }

  function portrait(def, stage = 0) {
    const bgA = stage >= 1 ? "#831843" : "#2e1065";
    const bgB = stage >= 1 ? "#1e091a" : "#0b0817";
    const glow = stage >= 1 ? `<circle cx="0" cy="-2" r="26" fill="rgba(244,114,182,0.22)"/>` : "";
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="bhBg${stage}" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
      </radialGradient></defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#bhBg${stage})"/>${glow}
      <!-- Draped shoulder coat w/ pink lining & gold fringed epaulettes -->
      <path d="M-28 32 L-22 10 L22 10 L28 32Z" fill="${BLACK}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-20 12 L-14 32 L14 32 L20 12Z" fill="${LINING}" stroke="${INK}" stroke-width="1"/>
      <rect x="-24" y="8" width="11" height="5" rx="2" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
      <rect x="13" y="8" width="11" height="5" rx="2" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
      <!-- Asymmetric dress bodice (white right, black left, red scalloped trim) -->
      <path d="M-12 32 L-10 12 L0 26 L10 12 L12 32Z" fill="${WHITE}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M0 26 L10 12 L12 32 L0 32Z" fill="${BLACK}" stroke="${INK}" stroke-width="1.1"/>
      <path d="M-10 12 L0 26 L10 12" fill="none" stroke="${TRIM}" stroke-width="2.1"/>
      <!-- Long glossy jet-black hime-cut hair -->
      <path d="M-17 24 L-16 -10 Q-16 -26 0 -26 Q16 -26 16 -10 L17 24 L11 10 L11 -6 L-11 -6 L-11 10Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-11 -18 Q0 -23 11 -18" fill="none" stroke="${HAIR_HI}" stroke-width="1.6"/>
      <!-- Porcelain face & sharp royal-blue/violet eyes -->
      <path d="M-11.5 -10 L11.5 -10 L11.5 3 Q8 13.5 0 15 Q-8 13.5 -11.5 3Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.35"/>
      <path d="M-12 -10 L-12 4 M12 -10 L12 4" stroke="${HAIR}" stroke-width="3.2"/>
      <path d="M-8 -1 L-3 -0.5 M3 -0.5 L8 -1" stroke="${INK}" stroke-width="1.35"/>
      <ellipse cx="-5.5" cy="1.8" rx="2.4" ry="1.8" fill="#1d4ed8" stroke="${INK}" stroke-width="0.9"/>
      <ellipse cx="5.5" cy="1.8" rx="2.4" ry="1.8" fill="#1d4ed8" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="-5.5" cy="1.8" r="0.9" fill="#0f0a1a"/><circle cx="5.5" cy="1.8" r="0.9" fill="#0f0a1a"/>
      <path d="M-3 9.5 Q0 10.6 3 9.5" fill="none" stroke="#be185d" stroke-width="1.1"/>
      <!-- Sculpted gold serpent U-hoop earrings on both ears -->
      <path d="M-13 4 Q-16 14 -12 16 Q-9 14 -11 6 M13 4 Q16 14 12 16 Q9 14 11 6" fill="none" stroke="${GOLD}" stroke-width="2"/>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = Math.min(1, f.stage || 0); // Strict 2-form cap!
    const sway = Math.sin(time * 4.2 + (f.slot || 0));
    const blush = (f.blushTimer || 0) > 0;
    const shot = f.shotPose;

    p.bhStage = stage;
    p.bhMove = m;
    p.bhBlush = blush;
    p.bhHeartFrame = false;
    p.bhKickArc = 0;

    // Default upright aloof Pirate Empress stance (one hand poised on hip!)
    p.hipX = 0; p.hipY = -51 + sway * 0.8;
    p.shoulderX = 0; p.shoulderY = -91 + sway * 0.9;
    p.headX = 2; p.headY = -116 + sway;
    p.lKneeX = -10; p.lKneeY = -24; p.lFootX = -13; p.lFootY = 0;
    p.rKneeX = 12; p.rKneeY = -24; p.rFootX = 16; p.rFootY = 0;
    p.lElbowX = -23; p.lElbowY = -70; p.lHandX = -17; p.lHandY = -53;
    p.rElbowX = 27; p.rElbowY = -67; p.rHandX = 13; p.rHandY = -49;

    if (blush) {
      // Playful flustered blush reaction against Luffy!
      p.shoulderX = -6; p.headX = -4;
      p.lElbowX = -14; p.lHandX = -8; p.lHandY = -88;
      p.rElbowX = 14; p.rHandX = 8; p.rHandY = -88;
      return;
    }

    const fs = f.state;
    if (fs === "run") {
      const st = Math.sin(time * 13);
      p.shoulderX = 16; p.headX = 20; p.shoulderY = -87; p.headY = -111;
      p.lFootX = -24 + st * 24; p.rFootX = 18 - st * 24;
    } else if (fs === "speed") {
      p.shoulderX = 24; p.headX = 28; p.shoulderY = -82; p.headY = -104;
      p.lFootX = -34; p.rFootX = 22; p.lFootY = -12; p.rFootY = -18;
    } else if (fs === "block") {
      // Elegant raised knee/leg guard w/ pink flash
      p.rKneeX = 22; p.rKneeY = -56; p.rFootX = 18; p.rFootY = -26;
      p.shoulderX = -4; p.headX = -2;
    } else if (fs === "charge") {
      p.shoulderY = -90; p.headY = -114;
      p.lHandX = -12; p.lHandY = -72; p.rHandX = 14; p.rHandY = -72;
    } else if (fs === "victory") {
      p.headY = -114; p.rElbowX = 18; p.rHandX = 26; p.rHandY = -102;
    } else if (fs === "ko") {
      p.hipY = -12; p.shoulderX = -38; p.shoulderY = -14; p.headX = -62; p.headY = -16;
    } else if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      p.bhKickArc = ext;
      if (m.pose === "beam" || m.cinematic) {
        // Chest-heart Mero Mero Mellow gesture!
        p.lElbowX = -10; p.lElbowY = -78; p.lHandX = 10; p.lHandY = -80;
        p.rElbowX = 18; p.rElbowY = -78; p.rHandX = 16; p.rHandY = -80;
        p.bhHeartFrame = true;
      } else if (m.pose === "arrow") {
        // Slave Arrow huge magenta heart-frame draw!
        p.bhHeartFrame = true;
        p.lElbowX = -18; p.lHandX = -22; p.lHandY = -86;
        p.rElbowX = 24; p.rHandX = 38; p.rHandY = -82;
      } else if (m.pose === "kiss") {
        // Pistol Kiss finger-heart lip gesture!
        p.rElbowX = 14; p.rHandX = mix(10, 32, ext); p.rHandY = mix(-104, -92, ext);
      } else if (m.pose === "drop" || m.pose === "perfume") {
        // High sweeping heel drop / Perfume Femur spinning kick!
        p.shoulderX = -10 * ext; p.headX = -12 * ext;
        p.rKneeX = mix(14, 30, ext); p.rKneeY = mix(-28, -68, ext);
        p.rFootX = mix(18, 66, ext); p.rFootY = mix(-14, -98, ext);
      } else {
        // Snap kick & crescent roundhouse
        p.shoulderX = -8 * ext; p.headX = -10 * ext;
        p.rKneeX = mix(12, 32, ext); p.rKneeY = mix(-28, -56, ext);
        p.rFootX = mix(18, 68, ext); p.rFootY = mix(-12, -72, ext);
      }
    }
  }

  function draw(ctx, f, p, time, scale) {
    const stage = Math.min(1, f.stage || 0);
    const skinTone = f.flashTimer > 0 ? "#fffdf5" : SKIN;
    const fallen = f.state === "ko";
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const sway = Math.sin(time * 4.5 + (f.slot || 0)) * 5;
    const line = (x1, y1, x2, y2, w, col, br = 1.25) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    ctx.save();
    // Slightly enlarge this fashion silhouette so the face, long hair and jewelry read in combat.
    ctx.scale(scale * 1.10, scale * 1.10);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // Stage 1: VERY subtle delicate pinkish aura hugging silhouette (NOT overpowering!)
    if (!fallen && stage === 1 && !f._afterimage) {
      const ag = ctx.createRadialGradient(sx, hy - 22, 12, sx, hy - 22, 74);
      ag.addColorStop(0, "rgba(244,114,182,0.22)");
      ag.addColorStop(0.6, "rgba(236,72,153,0.10)");
      ag.addColorStop(1, "rgba(236,72,153,0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(sx, hy - 22, 74, 0, Math.PI * 2); ctx.fill();
    }

    // Floor-sweeping draped black shoulder coat w/ pale-pink inner lining (NEVER worn through sleeves!)
    if (!fallen) {
      ctx.save();
      const lag = Math.min(24, Math.abs(f.vx || 0) * 0.04) + sway;
      ctx.fillStyle = BLACK; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy - 2); ctx.lineTo(sx + 10, sy - 2);
      ctx.lineTo(hx + 25 - lag * 0.28, -3); ctx.quadraticCurveTo(hx + 3, hy - 27, hx - 30 - lag, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Pale-pink inner lining peek
      ctx.fillStyle = LINING;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy + 2); ctx.lineTo(sx + 6, sy + 2);
      ctx.lineTo(hx + 18 - lag * 0.2, -5); ctx.quadraticCurveTo(hx + 5, hy - 20, hx - 14 - lag * 0.7, -5); ctx.closePath();
      ctx.fill();
      // Fine pink piping and a few pale feather marks make the cape readable at match scale.
      ctx.strokeStyle = "#f9a8d4"; ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(sx - 9, sy + 4);
      ctx.quadraticCurveTo(hx - 16 - lag * 0.45, hy - 2, hx - 28 - lag, -2);
      ctx.moveTo(sx + 8, sy + 4);
      ctx.quadraticCurveTo(hx + 15 - lag * 0.2, hy - 3, hx + 23 - lag * 0.2, -3);
      ctx.stroke();
      if (stage === 1) {
        ctx.strokeStyle = "rgba(255,226,244,0.9)"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - 10, sy + 5);
        ctx.quadraticCurveTo(hx - 16 - lag * 0.55, hy + 7, hx - 27 - lag, -1);
        ctx.moveTo(sx + 9, sy + 5);
        ctx.quadraticCurveTo(hx + 18 - lag * 0.22, hy + 5, hx + 22 - lag * 0.2, -2);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,244,250,0.82)"; ctx.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) {
        const fy = -10 - i * 7;
        ctx.beginPath(); ctx.moveTo(hx - 22 - lag * 0.55, fy);
        ctx.quadraticCurveTo(hx - 15 - lag * 0.5, fy + 3, hx - 13 - lag * 0.45, fy + 9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Flowing waist-length jet-black hair behind back
    if (!fallen) {
      const hLag = Math.min(22, Math.abs(f.vx || 0) * 0.045) + sway * 0.8;
      ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(p.headX - 10, p.headY + 2);
      ctx.quadraticCurveTo(sx - 24 - hLag * 0.6, sy + 21, hx - 27 - hLag, hy + 25);
      ctx.quadraticCurveTo(hx - 15 - hLag * 0.6, hy + 7, p.headX + 8, p.headY + 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Long blue-black gloss ribbons break up the dark hair silhouette.
      ctx.strokeStyle = "rgba(116,104,153,0.72)"; ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(p.headX - 5, p.headY + 8);
      ctx.quadraticCurveTo(sx - 20 - hLag * 0.35, sy + 9, hx - 19 - hLag * 0.8, hy + 18);
      ctx.moveTo(p.headX + 3, p.headY + 8);
      ctx.quadraticCurveTo(sx - 7 - hLag * 0.2, sy + 15, hx - 7 - hLag * 0.65, hy + 17);
      ctx.stroke();
      if (stage === 1) {
        ctx.strokeStyle = "rgba(244,114,182,0.72)"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.headX - 5, p.headY + 9);
        ctx.quadraticCurveTo(sx - 21 - hLag * 0.35, sy + 10, hx - 20 - hLag * 0.8, hy + 18);
        ctx.stroke();
      }
    }

    // Back arm (black left sleeve w/ white scale cuff)
    line(sx - 7, sy + 2, p.lElbowX, p.lElbowY, 7.6, BLACK, 1.15);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 6.8, BLACK, 1.1);
    ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(mix(p.lElbowX, p.lHandX, 0.8), mix(p.lElbowY, p.lHandY, 0.8), 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(p.lHandX, p.lHandY, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // High-kick legs & dark heeled pumps (thigh slit exposes left/front kicking leg cleanly!)
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 9.2, skinTone, 1.15);
      line(kx, ky, fx, fy - 4, 7.8, skinTone, 1.1);
      // Dark heeled pump shoe
      ctx.fillStyle = "#121018"; ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.roundRect(fx - 4, fy - 4, 15, 5.5, 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(fx - 4, fy - 1, 2.5, 4);
    };
    drawLeg("l"); drawLeg("r");

    // Long asymmetric high-slit black skirt panel + Kuja sunburst-skull emblem (swings open on high kicks)
    if (!fallen) {
      ctx.fillStyle = BLACK; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(hx - 14, hy - 4); ctx.lineTo(hx + 9, hy - 4);
      ctx.quadraticCurveTo(hx + 13, hy + 18, hx + 9, -9);
      ctx.lineTo(hx - 20, -9); ctx.quadraticCurveTo(hx - 13, hy + 9, hx - 14, hy - 4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold sunburst and skull crest, large enough to read as her Kuja dress motif.
      ctx.save(); ctx.translate(hx - 5, hy + 15);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
        ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.stroke();
      }
      ctx.fillStyle = WHITE; ctx.strokeStyle = GOLD; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-1.6, -1, 0.9, 0, Math.PI * 2); ctx.arc(1.6, -1, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2.2, 2.2, 4.4, 2.2); ctx.restore();
    }

    // Asymmetric bodice (white right side, black left side, red scalloped neckline trim)
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.8);
    // Tailored fitted bodice with a clear red-edged V neckline and softly shaped panels.
    ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.moveTo(-12, -39); ctx.quadraticCurveTo(-13, -20, -11, 0); ctx.lineTo(12, 0);
    ctx.quadraticCurveTo(13, -20, 12, -39); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = BLACK;
    ctx.beginPath(); ctx.moveTo(1, -36); ctx.lineTo(12, -39); ctx.quadraticCurveTo(13, -20, 12, 0); ctx.lineTo(1, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TRIM; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-8, -39); ctx.quadraticCurveTo(-5, -29, 0, -22); ctx.quadraticCurveTo(6, -30, 9, -39); ctx.stroke();
    ctx.strokeStyle = "#e7c8be"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-8, -13); ctx.quadraticCurveTo(-5, -11, -2, -13); ctx.moveTo(2, -13); ctx.quadraticCurveTo(5, -11, 8, -13); ctx.stroke();
    // Thick draped violet-purple waist sash / dupatta w/ hip knot!
    ctx.fillStyle = SASH; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.fillRect(-11.5, -11, 23, 10); ctx.strokeRect(-11.5, -11, 23, 10);
    ctx.fillStyle = SASH_HI; ctx.beginPath(); ctx.arc(7, -6, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Two long flowing purple waist sash/dupatta ends hanging down past her thigh
    if (!fallen) {
      const sLag = Math.min(20, Math.abs(f.vx || 0) * 0.04) + sway * 0.6;
      ctx.strokeStyle = SASH; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(hx + 6, hy - 2); ctx.quadraticCurveTo(hx + 10 - sLag * 0.6, hy + 18, hx + 4 - sLag, hy + 36);
      ctx.moveTo(hx + 3, hy - 1); ctx.quadraticCurveTo(hx + 2 - sLag * 0.5, hy + 16, hx - 6 - sLag, hy + 30);
      ctx.stroke();
    }

    // Gold fringed epaulettes and individual tassels echo her captain's coat.
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(sx - 9, sy - 4, 7.5, 4.1, -0.14, 0, Math.PI * 2);
    ctx.ellipse(sx + 9, sy - 4, 7.5, 4.1, 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#eab308"; ctx.lineWidth = 1.25;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(sx - 9 + i * 2.1, sy - 1); ctx.lineTo(sx - 10 + i * 2.1, sy + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 9 + i * 2.1, sy - 1); ctx.lineTo(sx + 10 + i * 2.1, sy + 4); ctx.stroke();
    }

    // Front arm (white right sleeve w/ gold petal cuff)
    line(sx + 7, sy + 2, p.rElbowX, p.rElbowY, 7.6, WHITE, 1.15);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 6.8, WHITE, 1.1);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(mix(p.rElbowX, p.rHandX, 0.8), mix(p.rElbowY, p.rHandY, 0.8), 3.4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Head: center-parted jet-black hime bangs, porcelain skin, sharp royal-blue eyes, gold serpent earrings!
    line(sx, sy, p.headX, p.headY, 6.8, skinTone, 1.05);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.quadraticCurveTo(-11, -15, 0, -15); ctx.quadraticCurveTo(11, -15, 12, -10);
    ctx.lineTo(10.5, 4); ctx.quadraticCurveTo(7, 14, 0, 15); ctx.quadraticCurveTo(-7, 14, -10.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hair cap & sharp face-framing hime-cut bangs
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.quadraticCurveTo(-13, -20, 0, -20); ctx.quadraticCurveTo(13, -20, 13, -4);
    ctx.lineTo(12, 7); ctx.quadraticCurveTo(8, 0, 9, -9); ctx.quadraticCurveTo(0, -12, -9, -9); ctx.quadraticCurveTo(-8, 0, -12, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Long center-parted front locks frame her face without hiding the eyes.
    ctx.strokeStyle = HAIR_HI; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(-1.5, -17); ctx.quadraticCurveTo(-5, -7, -8, 5); ctx.moveTo(1.5, -17); ctx.quadraticCurveTo(5, -7, 8, 5); ctx.stroke();
    // Royal blue almond eyes, arched brows, a small nose and a composed mouth.
    ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.moveTo(-9, -2.5); ctx.quadraticCurveTo(-5, -5, -1.5, -2.4); ctx.moveTo(1.5, -2.4); ctx.quadraticCurveTo(5, -5, 9, -2.5); ctx.stroke();
    ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.ellipse(-5.2, 1.2, 2.8, 2, -0.08, 0, Math.PI * 2); ctx.ellipse(5.2, 1.2, 2.8, 2, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(-5.2, 1.2, 1, 0, Math.PI * 2); ctx.arc(5.2, 1.2, 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-6, 0.5, 0.55, 0, Math.PI * 2); ctx.arc(4.4, 0.5, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b9897e"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(-0.7, 6); ctx.stroke();
    if (p.bhBlush) {
      ctx.fillStyle = "rgba(244,114,182,0.65)";
      ctx.beginPath(); ctx.ellipse(-6.5, 5.5, 3.2, 1.6, 0, 0, Math.PI * 2); ctx.ellipse(6.5, 5.5, 3.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      drawHeart(ctx, -16, -12, 4.5, PINK, INK);
      drawHeart(ctx, 18, -16, 3.5, "#fbcfe8", INK);
    }
    ctx.strokeStyle = "#a83e59"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-3, 9); ctx.quadraticCurveTo(0, p.bhBlush ? 11.3 : 10, 3, 9); ctx.stroke();
    // Oversized gold serpent earrings stay visible against the long dark hair.
    ctx.strokeStyle = "#8c5b08"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-11, 2); ctx.bezierCurveTo(-17, 6, -16, 15, -11, 15); ctx.bezierCurveTo(-7, 15, -8, 9, -10, 7);
    ctx.moveTo(11, 2); ctx.bezierCurveTo(17, 6, 16, 15, 11, 15); ctx.bezierCurveTo(7, 15, 8, 9, 10, 7); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.fillStyle = "#fff1a8"; ctx.beginPath(); ctx.arc(-12, 4, 1.2, 0, Math.PI * 2); ctx.arc(12, 4, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Glowing pink heart-frame on Mero Mero Mellow / Slave Arrow!
    if (p.bhHeartFrame && !fallen) {
      drawHeart(ctx, sx + 22, sy + 6, 22, "rgba(244,114,182,0.28)", MAGENTA);
      drawHeart(ctx, sx + 22, sy + 6, 13, "rgba(255,255,255,0.45)", "#f9a8d4");
    }

    // Pink kick energy arc trail
    if (p.bhKickArc > 0.25 && !p.bhBlush) {
      ctx.save(); ctx.globalAlpha = p.bhKickArc * 0.85;
      const move = p.bhMove || {};
      const heavy = move.pose === "drop" || move.pose === "perfume" || move.heavy;
      const radius = move.pose === "crescent" ? 67 : heavy ? 76 : 53;
      const start = move.pose === "drop" || move.pose === "perfume" ? -2.65 : -1.12;
      const end = move.pose === "drop" || move.pose === "perfume" ? 0.45 : 0.92;
      ctx.strokeStyle = stage === 1 ? MAGENTA : PINK; ctx.lineWidth = heavy ? 12 : 7;
      ctx.beginPath(); ctx.arc(hx + 20, hy - 14, radius, start, end); ctx.stroke();
      ctx.strokeStyle = "#fff7fb"; ctx.lineWidth = heavy ? 3.5 : 2.4; ctx.stroke();
      // Small petal sparks trace the kick path and fade with the actual extension.
      for (let i = 0; i < 4; i++) {
        const a = start + (end - start) * ((i + 1) / 5) + Math.sin(time * 9 + i) * 0.04;
        const px = hx + 20 + Math.cos(a) * radius, py = hy - 14 + Math.sin(a) * radius;
        ctx.globalAlpha = p.bhKickArc * (0.82 - i * 0.12);
        drawHeart(ctx, px, py, heavy ? 3.2 : 2.3, i % 2 ? "#fff1f7" : PINK, null);
      }
      ctx.restore();
    }

    // Stage 1 RARE HEART CYCLE (~10-second quiet cycle: 1–2 tiny hearts appear briefly ~1.35s, then COMPLETELY BLANK ~8.65s!)
    if (!fallen && stage === 1 && !f._afterimage) {
      const cyc = time % 10.0;
      if (cyc < 1.35) {
        const a = Math.sin((cyc / 1.35) * Math.PI);
        ctx.save(); ctx.globalAlpha = a * 0.75;
        drawHeart(ctx, sx - 24, p.headY - 12 - cyc * 14, 4.2, PINK, null);
        drawHeart(ctx, sx + 26, p.headY - 22 - cyc * 11, 3.0, "#fbcfe8", null);
        ctx.restore();
      }
    }

    ctx.restore();
    return true;
  }

  // Stage 0 Final: Mero Mero Mellow: Empress Gaze (~3.2s / 192 ticks) — exact 2.0s Stone!
  function cinematicEmpressGaze(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#3b0764"); bg.addColorStop(0.55, "#831843"); bg.addColorStop(1, "#1a0a1f");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);
    draw(ctx, { ...target, x: 112, y: 112, facing: -1, state: hit > 0 ? "stone" : "idle", stoneTimer: hit > 0 ? 2 : 0 }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 0, x: -190, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (t >= track.release && t <= track.impact) drawFlyingHeart(ctx, heartFlight(t, track), 0);
    if (phase > 0) drawHeart(ctx, 112, 36, 46 + hit * 3, "rgba(244,114,182,0.35)", "#fce7f3");
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 24px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#1a0a1f"; ctx.fillStyle = "#fce7f3";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Stage 1 Final: Perfume Femur: Empress Petrifaction (~3.4s / 204 ticks) — exact 3.2s Stone!
  function cinematicPetrifaction(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 30) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.65);
    bg.addColorStop(0, "#9d174d"); bg.addColorStop(0.55, "#4c1d95"); bg.addColorStop(1, "#09040f");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 860, h / 450);
    ctx.scale(s * actor.facing, s);
    draw(ctx, { ...target, x: 112, y: 112, facing: -1, state: hit > 0 ? "stone" : "idle", stoneTimer: hit > 0 ? 3.2 : 0 }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 1, x: -190, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (t >= track.release && t <= track.impact) drawFlyingHeart(ctx, heartFlight(t, track), 1);
    if (phase > 0) {
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 14 * phase;
      ctx.beginPath(); ctx.arc(112, 42, 42 + hit * 18, 0, Math.PI * 2); ctx.stroke();
      drawHeart(ctx, 112, 42, 56 + hit * 2, "rgba(244,114,182,0.42)", "#fff");
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 23px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#09040f"; ctx.fillStyle = "#fbcfe8";
    ctx.strokeText(move.name.toUpperCase(), 0, 184); ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  return { pose, draw, portrait, heartFlight, cinematicEmpressGaze, cinematicPetrifaction };
})();
