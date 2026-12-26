// Nico Robin (Devil Child) — EXACTLY 2 forms (Base Post-Timeskip + Onigashima Raid), isFemale: true.
// Unified calm face across both forms (dark teal-blue eyes, lashes, slight smile; serene closed eyes on Stage 1 Ult giant clone).
// Stage 0: open jet-black hair, orange oval sunglasses on forehead, deep navy zip top w/ left-chest light-blue lotus emblem,
//          coral-pink wrap skirt knotted at right hip w/ tropical green/red/yellow pattern & striped hem, coral-pink pumps.
// Stage 1: tied hair w/ deep crimson bow (no sunglasses!), white kimono w/ purple 6-petal lilies & green stems,
//          dark maroon obi w/ lavender top trim & crimson cord, floor-length jet-black draped shoulder coat w/ crimson lining & gold sakura blossoms.
window.NicoRobinRig = (() => {
  const INK = "#16111c";
  const SKIN = "#fbeee8";
  const HAIR = "#0f0e16";
  const HAIR_HI = "#332e4a";
  const NAVY = "#172554";
  const LOTUS = "#7dd3fc";
  const CORAL = "#fb7185";
  const CORAL_DARK = "#be123c";
  const WHITE = "#f8fafc";
  const LILY = "#5b21b6";
  const STEM = "#15803d";
  const OBI = "#4c0519";
  const LAVENDER = "#d8b4fe";
  const CRIMSON = "#b91c1c";
  const GOLD = "#e5c158";
  const PETAL = "#f9a8d4";
  const PINK = "#f472b6";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function drawPetal(ctx, x, y, r, rot, col = PETAL) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.4, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBlossom(ctx, x, y, r, petals, col, center = GOLD) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col;
    for (let i = 0; i < petals; i++) {
      ctx.save(); ctx.rotate(i * Math.PI * 2 / petals);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.66, r * 0.34, r * 0.68, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  function drawHand(ctx, x, y, r, angle = 0, col = "#fce7f3") {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.fillStyle = col; ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(0.8, r * 0.085); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.53, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = -1; i <= 2; i++) {
      const fx = (i - 0.5) * r * 0.31;
      ctx.beginPath(); ctx.moveTo(fx, -r * 0.25); ctx.lineTo(fx + r * 0.05, -r * (0.85 + (1 - Math.abs(i - 0.5) * 0.42))); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-r * 0.48, r * 0.02); ctx.lineTo(-r * 0.95, -r * 0.28); ctx.stroke();
    ctx.restore();
  }

  function drawSproutedArm(ctx, x1, y1, cx, cy, x2, y2, w, col = "#fce7f3") {
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = INK; ctx.lineWidth = w + 2.8;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.stroke();
    drawHand(ctx, x2, y2, w * 1.12, Math.atan2(y2 - cy, x2 - cx), col);
    ctx.restore();
  }

  function portrait(def, stage = 0) {
    const bgA = stage >= 1 ? "#581c87" : "#1e3a5f";
    const bgB = stage >= 1 ? "#1a0a1f" : "#0b1120";
    if (stage >= 1) {
      // Stage 1: Tied hair + crimson bow + white kimono w/ purple lily + black/gold shoulder coat (NO sunglasses!)
      return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
        <defs><radialGradient id="nrBg1" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
        </radialGradient></defs>
        <rect x="-32" y="-32" width="64" height="64" fill="url(#nrBg1)"/>
        <path d="M-28 32 L-22 10 L22 10 L28 32Z" fill="#121018" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-19" cy="18" r="2.2" fill="${GOLD}"/><circle cx="20" cy="22" r="2" fill="${GOLD}"/>
        <path d="M-12 32 L-10 12 L10 12 L12 32Z" fill="${WHITE}" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-10 12 L0 26 L10 12" fill="none" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="5" cy="24" r="3.4" fill="${LILY}"/>
        <path d="M-14 2 Q-22 10 -12 12 Q-6 9 -10 2 M14 2 Q22 10 12 12 Q6 9 10 2" fill="${CRIMSON}" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-13 -9 Q-13 -24 0 -24 Q13 -24 13 -9 L11 2 L-11 2Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-11 -9 L11 -9 L11 3 Q8 13.5 0 15 Q-8 13.5 -11 3Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-10 -9 Q-12 4 -9 14" fill="none" stroke="${HAIR}" stroke-width="2.1"/>
        <ellipse cx="-5" cy="1.8" rx="2.3" ry="1.7" fill="#0f4c5c" stroke="${INK}" stroke-width="0.9"/>
        <ellipse cx="5" cy="1.8" rx="2.3" ry="1.7" fill="#0f4c5c" stroke="${INK}" stroke-width="0.9"/>
        <path d="M-3 9.2 Q0 10.8 3 9.2" fill="none" stroke="#be185d" stroke-width="1.1"/>
      </svg>`;
    }
    // Stage 0: Open hair + orange oval sunglasses on forehead + navy zip top w/ left-chest light-blue lotus emblem!
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="nrBg0" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
      </radialGradient></defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#nrBg0)"/>
      <path d="M-24 32 L-15 11 L15 11 L24 32Z" fill="${NAVY}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-5 11 L0 26 L5 11" fill="${SKIN}" stroke="#e2e8f0" stroke-width="1.3"/>
      <path d="M0 26 V32" stroke="#e2e8f0" stroke-width="1.6"/>
      <circle cx="8" cy="21" r="3.4" fill="${LOTUS}"/>
      <path d="M-17 24 L-16 -10 Q-16 -26 0 -26 Q16 -26 16 -10 L17 24 L11 10 L11 -6 L-11 -6 L-11 10Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-11 -9 L11 -9 L11 3 Q8 13.5 0 15 Q-8 13.5 -11 3Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M-9 -9 L-10 8 M9 -9 L10 8" fill="none" stroke="${HAIR}" stroke-width="1.6"/>
      <ellipse cx="-5.5" cy="-13" rx="5.2" ry="3.8" fill="#ea580c" stroke="#f8fafc" stroke-width="1.2"/>
      <ellipse cx="5.5" cy="-13" rx="5.2" ry="3.8" fill="#ea580c" stroke="#f8fafc" stroke-width="1.2"/>
      <ellipse cx="-5" cy="1.8" rx="2.3" ry="1.7" fill="#0f4c5c" stroke="${INK}" stroke-width="0.9"/>
      <ellipse cx="5" cy="1.8" rx="2.3" ry="1.7" fill="#0f4c5c" stroke="${INK}" stroke-width="0.9"/>
      <path d="M-3 9.2 Q0 10.8 3 9.2" fill="none" stroke="#be185d" stroke-width="1.1"/>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = Math.min(1, f.stage || 0); // Strict 2-form cap!
    const sway = Math.sin(time * 4.0 + (f.slot || 0));
    const shot = f.shotPose;

    p.nrStage = stage;
    p.nrMove = m;
    p.nrBloom = 0;
    p.nrPose = m?.pose || null;
    p.nrCross = false;

    p.hipX = 0; p.hipY = -49 + sway * 1.1;
    p.shoulderX = 0; p.shoulderY = -88 + sway * 1.2;
    p.headX = 2; p.headY = -111 + sway * 1.3;
    p.lKneeX = -10; p.lKneeY = -24; p.lFootX = -13; p.lFootY = 0;
    p.rKneeX = 12; p.rKneeY = -24; p.rFootX = 16; p.rFootY = 0;
    // Composed neutral stance: open shoulders and relaxed hands, not crossed arms.
    p.lElbowX = -19; p.lElbowY = -70; p.lHandX = -20; p.lHandY = -51;
    p.rElbowX = 19; p.rElbowY = -70; p.rHandX = 20; p.rHandY = -51;

    const fs = f.state;
    if (fs === "run") {
      const st = Math.sin(time * 12.5);
      p.shoulderX = 15; p.headX = 19; p.shoulderY = -83; p.headY = -106;
      p.lFootX = -22 + st * 22; p.rFootX = 18 - st * 22;
      p.lElbowX = -22 - st * 8; p.lElbowY = -66; p.lHandX = -16 - st * 12; p.lHandY = -52;
      p.rElbowX = 20 + st * 8; p.rElbowY = -66; p.rHandX = 14 + st * 12; p.rHandY = -52;
    } else if (fs === "speed") {
      p.shoulderX = 22; p.headX = 26; p.shoulderY = -82; p.headY = -104;
      p.lFootX = -32; p.rFootX = 22;
    } else if (fs === "block" || fs === "charge" || m) {
      // Iconic crossed-arm X-pose to bloom Hana Hana no Mi limbs & petal barrier!
      p.nrCross = true;
      p.lElbowX = -14; p.lElbowY = -74; p.lHandX = 12; p.lHandY = -82;
      p.rElbowX = 14; p.rElbowY = -74; p.rHandX = -10; p.rHandY = -82;
      if (m) {
        const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
        p.nrBloom = shot ? shot.drive : swing.extension;
      }
    } else if (fs === "ko") {
      p.hipY = -12; p.shoulderX = -38; p.shoulderY = -14; p.headX = -62; p.headY = -16;
    }
  }

  function draw(ctx, f, p, time, scale) {
    const stage = Math.min(1, f.stage || 0);
    const skinTone = f.flashTimer > 0 ? "#fffdf5" : SKIN;
    const fallen = f.state === "ko";
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const sway = Math.sin(time * 4.2 + (f.slot || 0)) * 4;
    const line = (x1, y1, x2, y2, w, col, br = 1.25) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    ctx.save();
    // Match Boa Hancock's shared 1.10 draw scale so both fighters occupy the same height.
    ctx.scale(scale * 1.10, scale * 1.10);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // Stage 1: Subtle purple-gold bloom shimmer behind shoulder coat
    if (!fallen && stage === 1 && !f._afterimage) {
      const ag = ctx.createRadialGradient(sx, hy - 22, 12, sx, hy - 22, 74);
      ag.addColorStop(0, "rgba(192,132,252,0.20)");
      ag.addColorStop(0.6, "rgba(244,114,182,0.08)");
      ag.addColorStop(1, "rgba(244,114,182,0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(sx, hy - 22, 74, 0, Math.PI * 2); ctx.fill();
    }

    // Back coat/hair layer
    if (!fallen) {
      const lag = Math.min(22, Math.abs(f.vx || 0) * 0.04) + sway;
      if (stage === 1) {
        // Wano hair is gathered high with a long, restrained tail and red side bows.
        ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(p.headX - 9, p.headY - 8);
        ctx.quadraticCurveTo(sx - 21 - lag * 0.28, sy + 6, hx - 10 - lag * 0.4, hy + 12);
        ctx.quadraticCurveTo(hx - 5 - lag * 0.4, hy + 22, hx + 2 - lag * 0.35, hy + 13);
        ctx.lineTo(p.headX + 10, p.headY - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = CRIMSON; ctx.beginPath();
        ctx.ellipse(p.headX - 14, p.headY + 1, 6.5, 4.4, -0.5, 0, Math.PI * 2);
        ctx.ellipse(p.headX + 14, p.headY + 1, 6.5, 4.4, 0.5, 0, Math.PI * 2); ctx.fill();
        // Draped floor-length jet-black samurai haori w/ deep crimson lining & metallic gold 5-petal sakura blossoms!
        ctx.fillStyle = "#121018"; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx - 16, sy - 5); ctx.quadraticCurveTo(sx - 34, sy + 18, hx - 22 - lag, hy + 3);
        ctx.lineTo(hx - 31 - lag, 8); ctx.quadraticCurveTo(hx - 20 - lag, 14, hx - 10 - lag * 0.25, 2);
        ctx.lineTo(hx + 12 - lag * 0.2, -3); ctx.quadraticCurveTo(hx + 28 - lag * 0.3, 14, hx + 23 - lag, 2);
        ctx.lineTo(hx + 31 - lag, -1); ctx.lineTo(hx + 12, hy - 1); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = CRIMSON;
        ctx.beginPath();
        ctx.moveTo(sx - 9, sy + 4); ctx.lineTo(sx + 8, sy + 4);
        ctx.lineTo(hx + 15 - lag * 0.3, -2); ctx.lineTo(hx + 6 - lag * 0.5, -1);
        ctx.lineTo(hx - 13 - lag * 0.45, 1); ctx.closePath();
        ctx.fill();
        for (const [bx, by, rr] of [[sx - 12, sy + 22, 4.2], [sx + 18, sy + 34, 3.8], [hx - 20, hy + 2, 4.4], [hx + 20, hy - 26, 3.7], [hx - 23, -20, 3.8]])
          drawBlossom(ctx, bx - lag * 0.25, by, rr, 5, GOLD, "#fff0b8");
      } else {
        // Long, glossy loose hair falls behind both shoulders and sways with travel.
        ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
        ctx.beginPath(); ctx.moveTo(p.headX - 12, p.headY - 4);
        ctx.quadraticCurveTo(sx - 30 - lag * 0.65, sy + 1, hx - 21 - lag, hy + 22);
        ctx.quadraticCurveTo(hx - 16 - lag, hy + 33, hx - 6 - lag * 0.4, hy + 25);
        ctx.lineTo(hx + 18 - lag * 0.25, hy + 13);
        ctx.quadraticCurveTo(sx + 25 - lag * 0.55, sy + 11, p.headX + 12, p.headY - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = HAIR_HI; ctx.lineWidth = 1.45;
        for (let i = -1; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(p.headX + i * 4, p.headY - 3);
          ctx.quadraticCurveTo(sx + i * 8 - lag * 0.3, sy + 5, hx + i * 6 - lag * 0.48, hy + 18); ctx.stroke();
        }
      }
    }

    // Legs & pumps
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 9.0, skinTone, 1.15);
      line(kx, ky, fx, fy - 4, 7.6, skinTone, 1.1);
      ctx.fillStyle = stage === 1 ? "#2e1065" : CORAL_DARK; ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.roundRect(fx - 4, fy - 4, 15, 5.5, 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(fx - 4, fy - 1, 2.5, 4);
    };
    drawLeg("l"); drawLeg("r");

    if (stage === 1) {
      // Stage 1: Crisp white short kimono skirt w/ high side slits & purple 6-petal lily + green stems!
      ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(hx - 10, hy - 2); ctx.lineTo(hx + 10, hy - 2);
      ctx.lineTo(hx + 12, hy + 26); ctx.lineTo(hx - 12, hy + 26); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = STEM; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(hx - 6, hy + 25); ctx.quadraticCurveTo(hx - 3, hy + 13, hx + 2, hy + 7); ctx.moveTo(hx + 4, hy + 28); ctx.quadraticCurveTo(hx + 8, hy + 17, hx + 8, hy + 12); ctx.stroke();
      drawBlossom(ctx, hx + 2, hy + 7, 3.5, 6, LILY, GOLD); drawBlossom(ctx, hx + 8, hy + 13, 2.5, 6, LILY, GOLD);
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(hx - 12, hy + 26); ctx.quadraticCurveTo(hx + 1, hy + 31, hx + 16, hy + 28); ctx.stroke();

      // White kimono bodice, wide maroon obi w/ lavender top trim & crimson knotted cord
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.8);
      ctx.fillStyle = WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.moveTo(-10, -39); ctx.lineTo(10, -39); ctx.lineTo(11, -2); ctx.quadraticCurveTo(0, 1, -11, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(-8, -35); ctx.lineTo(0, -23); ctx.lineTo(8, -35); ctx.moveTo(-7, -32); ctx.lineTo(0, -21); ctx.stroke();
      ctx.strokeStyle = STEM; ctx.lineWidth = 1.05; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(-2, -29, -5, -31); ctx.stroke();
      drawBlossom(ctx, 4.5, -29, 3.8, 6, LILY, GOLD);
      ctx.fillStyle = LAVENDER; ctx.fillRect(-11.5, -15, 23, 4);
      ctx.fillStyle = OBI; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.fillRect(-11.5, -12, 23, 12); ctx.strokeRect(-11.5, -12, 23, 12);
      ctx.strokeStyle = CRIMSON; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-2, -6); ctx.quadraticCurveTo(2, -10, 4, -5); ctx.quadraticCurveTo(8, -2, 11, -7); ctx.stroke();
      ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.ellipse(1, -5, 2.1, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      // Stage 0: Floor-length coral-pink wrap skirt w/ right-hip knot, striped hem & green/red/yellow floral!
      ctx.fillStyle = CORAL; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(hx - 11, hy - 2); ctx.lineTo(hx + 11, hy - 2);
      ctx.quadraticCurveTo(hx + 17, hy + 24, hx + 19, -4); ctx.lineTo(hx - 18, -8);
      ctx.quadraticCurveTo(hx - 17, hy + 22, hx - 12, hy - 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fda4af"; ctx.beginPath(); ctx.moveTo(hx - 18, -8); ctx.quadraticCurveTo(hx - 1, -5, hx + 19, -4); ctx.lineTo(hx + 18, 0); ctx.quadraticCurveTo(hx - 1, -1, hx - 18, -4); ctx.fill();
      ctx.fillStyle = "#278653"; ctx.beginPath(); ctx.moveTo(hx + 9, hy + 1); ctx.quadraticCurveTo(hx + 20, hy + 7, hx + 17, hy + 25); ctx.lineTo(hx + 7, hy + 24); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#a7d8a1"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 9, hy + 23); ctx.quadraticCurveTo(hx + 13, hy + 14, hx + 14, hy + 5); ctx.stroke();
      drawBlossom(ctx, hx + 13, hy + 13, 4.1, 6, "#e35b43", "#f4d675");
      ctx.strokeStyle = "#ffe4e6"; ctx.lineWidth = 0.8;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(hx - 14, -3 - i * 1.5); ctx.lineTo(hx - 8, -3 - i * 1.5); ctx.stroke(); }
      // Right-hip knot
      ctx.fillStyle = CORAL; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(hx - 10, hy + 1, 4.4, 3.4, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 13, hy + 2); ctx.quadraticCurveTo(hx - 19, hy + 11, hx - 16, hy + 16); ctx.stroke();

      // Deep navy short-sleeve zip-up cropped top w/ silver center zipper & left-chest light-blue lotus emblem!
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.8);
      ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.roundRect(-8.5, -18, 17, 17, 3); ctx.fill(); ctx.stroke(); // midriff
      ctx.fillStyle = NAVY; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.roundRect(-10, -39, 20, 25, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(-7, -37); ctx.lineTo(-1, -24); ctx.lineTo(7, -37); ctx.moveTo(-1, -24); ctx.lineTo(0, -14); ctx.stroke();
      ctx.fillStyle = "#f8fafc"; for (let y = -34; y <= -17; y += 4) { ctx.beginPath(); ctx.arc(-0.5, y, 0.65, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = "#60a5fa"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(4, -30); ctx.quadraticCurveTo(0, -34, 2, -37); ctx.moveTo(4, -30); ctx.quadraticCurveTo(8, -34, 7, -37); ctx.moveTo(4, -30); ctx.lineTo(4, -26); ctx.stroke();
      drawBlossom(ctx, 4, -34, 2.8, 5, LOTUS, "#fef3c7");
      ctx.restore();
    }

    // Arms (crossed X-pose when blooming!)
    line(sx - 6, sy + 2, p.lElbowX, p.lElbowY, 6.8, stage === 0 ? NAVY : skinTone, 1.1);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 6.2, skinTone, 1.05);
    line(sx + 6, sy + 2, p.rElbowX, p.rElbowY, 6.8, stage === 0 ? NAVY : skinTone, 1.1);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 6.2, skinTone, 1.05);

    // Unified Face + Stage 0 sunglasses OR Stage 1 crimson bow (NO sunglasses!)
    line(sx, sy, p.headX, p.headY, 6.8, skinTone, 1.05);
    ctx.save(); ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    if (stage === 1) {
      // Prominent deep crimson-red bow behind neck/ears
      ctx.fillStyle = CRIMSON; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-12, 2, 7.5, 5, -0.35, 0, Math.PI * 2); ctx.ellipse(12, 2, 7.5, 5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-10.5, -10); ctx.lineTo(10.5, -10); ctx.lineTo(11, 3); ctx.quadraticCurveTo(7.5, 13, 0, 14.5); ctx.quadraticCurveTo(-7.5, 13, -11, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-12, -5); ctx.quadraticCurveTo(-12, -18, 0, -18); ctx.quadraticCurveTo(12, -18, 12, -5); ctx.lineTo(10, -8); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (stage === 0) {
      // Two thin face-framing strands + orange oval sunglasses on forehead
      ctx.strokeStyle = HAIR; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-9.5, 8); ctx.moveTo(9, -8); ctx.lineTo(9.5, 8); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.strokeStyle = WHITE; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(-5, -12, 4.8, 3.2, 0, 0, Math.PI * 2); ctx.ellipse(5, -12, 4.8, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = HAIR; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(-9.5, -8); ctx.quadraticCurveTo(-12, 2, -8, 13); ctx.stroke();
    }
    // Almond teal eyes, fine lashes, soft brows, nose highlight and a composed smile.
    ctx.strokeStyle = "#30232b"; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-8, 1); ctx.quadraticCurveTo(-4.6, -1.5, -1.1, 1); ctx.quadraticCurveTo(-4.6, 4.1, -8, 1);
    ctx.moveTo(1.1, 1); ctx.quadraticCurveTo(4.6, -1.5, 8, 1); ctx.quadraticCurveTo(4.6, 4.1, 1.1, 1); ctx.stroke();
    ctx.fillStyle = "#23606a"; ctx.beginPath(); ctx.ellipse(-4.5, 1.2, 1.7, 2.1, 0, 0, Math.PI * 2); ctx.ellipse(4.5, 1.2, 1.7, 2.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(-4.1, 0.4, 0.55, 0, Math.PI * 2); ctx.arc(4.9, 0.4, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#251b20"; ctx.lineWidth = 0.75;
    ctx.beginPath(); ctx.moveTo(-8, -1.4); ctx.quadraticCurveTo(-4.5, -4, -1, -1.2); ctx.moveTo(1, -1.2); ctx.quadraticCurveTo(4.5, -4, 8, -1.4); ctx.stroke();
    ctx.strokeStyle = "#c98e83"; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(-0.7, 6); ctx.quadraticCurveTo(0, 6.6, 1.1, 6); ctx.stroke();
    ctx.strokeStyle = "#a43d59"; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(-3.4, 9); ctx.quadraticCurveTo(0, 11.6, 3.4, 9); ctx.stroke();
    ctx.fillStyle = "#eaa2a0"; ctx.beginPath(); ctx.ellipse(-7.4, 6, 1.5, 0.7, 0, 0, Math.PI * 2); ctx.ellipse(7.4, 6, 1.5, 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Hana Hana no Mi sprouted limbs & sakura petal burst (visual/attack only — core hurtbox stays compact!)
    if (!fallen && p.nrBloom > 0.15) {
      const e = p.nrBloom;
      if (p.nrPose === "stomp") {
        // Giant sprouted bare foot stomping from above!
        const fy = mix(-190, -8, e);
        ctx.fillStyle = "#fce7f3"; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(sx + 56, fy - 76, 36, 72, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(sx + 48, fy - 12, 62, 18, 8); ctx.fill(); ctx.stroke();
      } else if (p.nrPose === "crush") {
        // Two colossal palms clapping horizontally!
        const gap = mix(118, 12, e);
        drawSproutedArm(ctx, sx + 120 - gap, sy - 64, sx + 100 - gap, sy - 20, sx + 96 - gap, sy + 6, 16);
        drawSproutedArm(ctx, sx + 120 + gap, sy - 64, sx + 140 + gap, sy - 20, sx + 144 + gap, sy + 6, 16);
      } else if (p.nrPose === "sweep") {
        // Wide radial sweep of flower-petal arms!
        for (const dir of [-1, 1]) {
          drawSproutedArm(ctx, sx, sy + 12, sx + dir * 70 * e, sy - 28, sx + dir * 138 * e, sy + 18, 12);
        }
      } else if (p.nrPose === "clutch") {
        drawSproutedArm(ctx, sx + 130, sy + 28, sx + 104, sy - 2, sx + 118, sy - 28, 10);
        drawSproutedArm(ctx, sx + 96, sy + 28, sx + 122, sy - 2, sx + 108, sy - 28, 10);
      } else {
        // Tres/Seis/Diez/Delphinium sprouted palm track
        drawSproutedArm(ctx, sx + 12, sy + 16, sx + 56 * e, sy - 16, sx + 104 * e, sy + 6, 10);
        drawSproutedArm(ctx, sx + 8, sy + 28, sx + 68 * e, sy + 36, sx + 118 * e, sy - 6, 9);
      }
      for (let i = 0; i < 6; i++) {
        drawPetal(ctx, sx + 32 + i * 18, sy - 20 + Math.sin(time * 9 + i) * 28, 4.5, time * 4 + i, i % 2 ? PETAL : "#fff");
      }
    }
    // Defensive petal barrier on block
    if (f.state === "block" && !fallen) {
      drawSproutedArm(ctx, sx + 10, sy + 24, sx + 28, sy, sx + 18, sy - 26, 9);
      drawPetal(ctx, sx + 26, sy - 10, 4.2, time * 5);
    }

    ctx.restore();
    return true;
  }

  // Stage 0 Final: Cien Fleur: Gigantesco Mano (~3.2s / 192 ticks) — two colossal hands slam straight down!
  function cinematicGigantesco(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1e1b4b"); bg.addColorStop(0.55, "#831843"); bg.addColorStop(1, "#0f0718");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);
    draw(ctx, { ...target, x: 112, y: 112, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 0, x: -165, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    // Two colossal pale-pink hands dropping from the sky!
    const hy = mix(-230, 52, drive * drive);
    drawSproutedArm(ctx, 42, -240, 24, hy - 100, 68, hy, 42);
    drawSproutedArm(ctx, 182, -240, 200, hy - 100, 156, hy, 42);
    if (phase > 0) {
      ctx.strokeStyle = PINK; ctx.lineWidth = 14 * phase;
      ctx.beginPath(); ctx.ellipse(112, 108, 60 + hit * 18, 18 + hit * 6, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      drawPetal(ctx, -200 + ((t * 5 + i * 68) % 520), -180 + ((t * 3 + i * 44) % 340), 5.5, time * 3 + i);
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 24px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#0f0718"; ctx.fillStyle = "#fce7f3";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Stage 1 Final: Gigante Fleur: Half-Body Lotus (~3.6s / 216 ticks) — colossal translucent half-body Robin + 8 intertwining arms!
  function cinematicLotus(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 30) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    // Radiant magenta-purple & warm gold glow backdrop!
    const bg = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h / 2, w * 0.68);
    bg.addColorStop(0, "#fef08a"); bg.addColorStop(0.28, "#d946ef"); bg.addColorStop(0.62, "#581c87"); bg.addColorStop(1, "#0b0414");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 860, h / 450);
    ctx.scale(s * actor.facing, s);

    // Towering translucent upper-body bloom rises behind Robin, dressed in the Wano kimono motif.
    ctx.save(); ctx.globalAlpha *= 0.84;
    // Eight giant arms unfurl in a lotus halo, then curve forward in the release direction.
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI * 0.92 + (i / 7) * Math.PI * 0.84;
      const open = 0.45 + drive * 0.55, whip = drive * 116;
      const side = Math.cos(ang) * 212 * open, rise = Math.sin(ang) * 160;
      const tx = side * 0.52 + whip * 0.88, ty = -18 + rise * 0.74 + whip * 0.12;
      const cx = Math.cos(ang) * 178 - 35 + whip * 0.22, cy = Math.sin(ang) * 178 - 48;
      drawSproutedArm(ctx, -40 + Math.cos(ang) * 52, 60, cx, cy, tx, ty, 21 + (i % 2) * 2, i % 2 ? "#fff1f7" : "#fbcfe8");
    }
    // Large graceful face, tied hair, kimono shoulders and obi; silhouette remains fully clothed.
    ctx.fillStyle = "rgba(252,231,243,0.86)"; ctx.strokeStyle = "#d879b2"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-148, 80); ctx.quadraticCurveTo(-126, -4, -77, 5); ctx.lineTo(-57, 20); ctx.lineTo(-40, 8); ctx.lineTo(-22, 20); ctx.lineTo(-3, 5); ctx.quadraticCurveTo(47, -1, 68, 80); ctx.lineTo(74, 154); ctx.quadraticCurveTo(-38, 181, -151, 154); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.beginPath(); ctx.moveTo(-82, 18); ctx.lineTo(-40, 72); ctx.lineTo(2, 18); ctx.lineTo(24, 131); ctx.quadraticCurveTo(-38, 150, -104, 131); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = STEM; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-42, 85); ctx.quadraticCurveTo(-31, 60, -20, 36); ctx.moveTo(-37, 100); ctx.quadraticCurveTo(-61, 67, -62, 47); ctx.stroke();
    drawBlossom(ctx, -20, 42, 13, 6, LILY, GOLD); drawBlossom(ctx, -62, 49, 11, 6, LILY, GOLD);
    ctx.fillStyle = "rgba(76,5,25,0.94)"; ctx.strokeStyle = "#f9a8d4"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-106, 105, 132, 39, 12); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = CRIMSON; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-103, 124); ctx.lineTo(24, 124); ctx.stroke();
    ctx.fillStyle = "rgba(252,231,243,0.88)"; ctx.strokeStyle = "#d879b2"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-54, -24, 28, 44, 11); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-40, -70, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Red side bows, glossy updo and serene, clearly drawn face.
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.ellipse(-91, -44, 24, 16, -0.35, 0, Math.PI * 2); ctx.ellipse(11, -44, 24, 16, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(-40, -82, 55, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(2, -87, 8, -47); ctx.quadraticCurveTo(-30, -58, -40, -54); ctx.quadraticCurveTo(-60, -61, -90, -47); ctx.quadraticCurveTo(-83, -78, -40, -82); ctx.fill();
    ctx.strokeStyle = HAIR_HI; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-72, -85); ctx.quadraticCurveTo(-45, -100, -19, -84); ctx.moveTo(-67, -78); ctx.quadraticCurveTo(-46, -92, -28, -82); ctx.stroke();
    ctx.strokeStyle = "#321d2a"; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(-63, -69); ctx.quadraticCurveTo(-51, -75, -43, -69); ctx.moveTo(-37, -69); ctx.quadraticCurveTo(-27, -75, -17, -69); ctx.stroke();
    ctx.strokeStyle = "#9c5268"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -62); ctx.lineTo(-42, -43); ctx.quadraticCurveTo(-39, -40, -36, -43); ctx.moveTo(-52, -30); ctx.quadraticCurveTo(-40, -24, -28, -30); ctx.stroke();
    ctx.restore();

    draw(ctx, { ...target, x: 122 + hit * 2.5, y: 112, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 1, x: -40, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    if (phase > 0) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 10 * phase;
      ctx.beginPath(); ctx.arc(122, 24, 48 + hit * 20, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 22; i++) {
      drawPetal(ctx, -320 + ((t * 7 + i * 54) % 680), -200 + ((t * 4 + i * 38) % 380), 6, time * 4 + i, i % 3 ? PETAL : "#fef08a");
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 23px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#0b0414"; ctx.fillStyle = "#fef08a";
    ctx.strokeText(move.name.toUpperCase(), 0, 184); ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  return { pose, draw, portrait, cinematicGigantesco, cinematicLotus };
})();
