// Towering bisento polearm fighter rig (Edward Newgate / Whitebeard, local review only).
// Weapon matches supplied image: long crimson-wrapped shaft, engraved gold collar, scalloped dark/silver curved bisento blade.
window.BisentoRig = (() => {
  const INK = "#14111c";
  const SKIN = "#eab894";
  const WHITE = "#f4f4ee";
  const LINING = "#7f242c";
  const LINING_DARK = "#501419";
  const GOLD = "#dfd696";
  const EPAULET_PURPLE = "#4d226b";
  const SASH = "#3b1c5a";
  const TROUSERS = "#cfd19c";
  const TROUSERS_DARK = "#9fa273";
  const BOOT = "#151520";
  const SHAFT = "#8a2a31";
  const BLADE_DARK = "#312c3e";
  const BLADE_EDGE = "#eef6ff";
  const QUAKE = "#dff5ff";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    const vx = f.vx || 0;
    const speed = clamp(Math.abs(vx) / 340);
    const targetLag = speed * 26 + (f.state === "dash" ? 20 : 0) + (activeMove(f) ? 24 : 0);
    f.capeLag = (f.capeLag || 0) + (targetLag - (f.capeLag || 0)) * Math.min(1, dt * 8);
  }

  function headLayers(skinTone) {
    return [
      // Dark head wrap / bandana
      ["M-13 -9 Q-14 -20 0 -20 Q14 -20 13 -9 L10 -6 L-10 -6Z", "#191926", INK, 1.5],
      // Broad weathered jaw
      ["M-12 -8 L12 -8 L13 4 Q10 14 0 15.5 Q-10 14 -13 4Z", skinTone, INK, 1.6],
      // Stern dark shadowed eyes
      ["M-9 0 L-2.5 1.2 L-3 3.2 L-9 2.2Z M2.5 1.2 L9 0 L9 2.2 L3 3.2Z", "#fff", INK, 0.85],
      ["M-5.8 1.8 l0.01 0.8 M5.8 1.8 l0.01 0.8", "none", INK, 2.1],
      ["M-10 -1.5 L-2 0 M2 0 L10 -1.5", "none", INK, 1.6],
      ["M0 -1 L-1 5 L1.5 5.4", "none", INK, 1.0],
      // Signature HUGE rising white crescent moustache extending boldly past cheeks
      ["M0 7.2 Q-12 6.8 -22 -4.5 Q-27 -10.5 -24 -12 Q-20 -7 -16 -2.5 Q-10 3.2 0 3.6 Q10 3.2 16 -2.5 Q20 -7 24 -12 Q27 -10.5 22 -4.5 Q12 6.8 0 7.2Z", "#fbfdff", INK, 1.45],
      ["M-10 4.5 Q0 5.5 10 4.5", "none", "#cbd5e1", 0.9],
    ];
  }

  function portrait(def, stage = 0) {
    const rim = stage === 2 ? "#7dd3fc" : stage === 1 ? "#bae6fd" : LINING;
    const layers = headLayers(SKIN)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-31 -27 62 56" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-29 30 L-19 10 L19 10 L29 30Z" fill="${WHITE}" stroke="${INK}" stroke-width="2"/>
      <path d="M-25 10 L-13 5 L-11 16 L-19 19Z M25 10 L13 5 L11 16 L19 19Z" fill="${WHITE}" stroke="${rim}" stroke-width="1.3"/>
      <path d="M-24 12 Q-21 7 -15 9 L-14 14 L-23 15Z M24 12 Q21 7 15 9 L14 14 L23 15Z" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
      <path d="M-12 10 L0 28 L12 10Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function drawCrackWeb(ctx, cx, cy, radius, amount, time) {
    if (amount < 0.12) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp(amount);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6 * amount;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const ang = (i * Math.PI * 2) / rays + Math.sin(time * 2 + i) * 0.08;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 4, Math.sin(ang) * 4);
      ctx.lineTo(Math.cos(ang + 0.12) * radius * 0.52, Math.sin(ang + 0.12) * radius * 0.52);
      ctx.lineTo(Math.cos(ang - 0.08) * radius, Math.sin(ang - 0.08) * radius);
      ctx.strokeStyle = i % 2 ? "#e0f7ff" : "#ffffff";
      ctx.lineWidth = 2.2 * amount;
      ctx.stroke();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 0.9 * amount;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw Murakumogiri bisento polearm from grip anchor (gx, gy) along angle `ang`.
  // Long shaft runs from -68 (butt cap) -> +34 (collar); ornate collar +34 -> +56; broad curved blade +56 -> +118!
  function drawBisento(ctx, gx, gy, ang, stage, quakeAmt, time) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(ang);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Steel butt cap at tail end (-72 -> -65)
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-74, -4.4, 9, 8.8);
    ctx.strokeRect(-74, -4.4, 9, 8.8);

    // Very long crimson-wrapped polearm shaft (-65 -> +36)
    ctx.fillStyle = SHAFT;
    ctx.fillRect(-65, -3.2, 101, 6.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-65, -3.2, 101, 6.4);
    // Diagonal wrapping lines along shaft
    ctx.strokeStyle = "#52141a";
    ctx.lineWidth = 1.1;
    for (let wx = -60; wx <= 30; wx += 9) {
      ctx.beginPath(); ctx.moveTo(wx, -3.1); ctx.lineTo(wx + 4, 3.1); ctx.stroke();
    }

    // Ornate pale-gold collar & ferrule sleeve (+34 -> +58)
    ctx.fillStyle = GOLD;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(33, -5.2); ctx.lineTo(58, -6.2); ctx.lineTo(58, 6.2); ctx.lineTo(33, 5.2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Engraved meander pattern on gold collar
    ctx.strokeStyle = "#5c4d24";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(37, -2); ctx.lineTo(41, -2); ctx.lineTo(41, 2); ctx.lineTo(45, 2); ctx.lineTo(45, -2);
    ctx.lineTo(49, -2); ctx.lineTo(49, 2); ctx.lineTo(53, 2);
    ctx.stroke();
    // Dark carved guard band right behind blade
    ctx.fillStyle = "#2b2926";
    ctx.fillRect(57, -7.2, 9, 14.4);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1;
    ctx.strokeRect(57, -7.2, 9, 14.4);

    // Distinctive broad, sharp, curved BISENTO BLADE (+64 -> +126)
    // Outer silhouette: thick slightly curving spine on bottom, wide sweeping curved sharp edge arcing up to pointed tip
    ctx.beginPath();
    ctx.moveTo(64, -7.2);
    ctx.quadraticCurveTo(96, -15.5, 128, -22); // Sweeping sharp curved tip pointing upward-outward
    ctx.quadraticCurveTo(120, -2.5, 98, 5.8);  // Broad curved outer belly
    ctx.quadraticCurveTo(78, 8.2, 64, 6.6);    // Base meeting ferrule
    ctx.closePath();
    ctx.fillStyle = BLADE_EDGE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner dark scalloped steel fuller (exact visual signature from supplied image!)
    ctx.beginPath();
    ctx.moveTo(65, -6.5);
    ctx.quadraticCurveTo(93, -14, 122, -19.5);
    ctx.quadraticCurveTo(111, -13, 108, -7);
    ctx.quadraticCurveTo(104, -9, 99, -2.5);
    ctx.quadraticCurveTo(95, -5, 90, 0.5);
    ctx.quadraticCurveTo(85, -2.5, 80, 2.2);
    ctx.quadraticCurveTo(74, -0.5, 65, 2.5);
    ctx.closePath();
    ctx.fillStyle = BLADE_DARK;
    ctx.fill();

    // Stage 1/2 quake edge sheen
    if (stage > 0 || quakeAmt > 0.2) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(68, 6.5);
      ctx.quadraticCurveTo(106, 4.5, 128, -22);
      ctx.stroke();
    }

    // Quake halo sphere on blade tip during heavy strikes
    if (quakeAmt > 0.3) {
      drawCrackWeb(ctx, 114, -10, 34 + quakeAmt * 22, quakeAmt, time);
    }

    ctx.restore();
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 3.1 + (f.slot || 0));
    const shot = f.shotPose;

    // Commanding broad idle stance: bisento resting diagonally behind body, right hand gripping shaft
    let poleAng = -2.28 + sway * 0.03; // Blade sweeping high up-back-left OR forward depending on action
    let gx = p.shoulderX + 20;
    let gy = p.shoulderY + 26;
    let quake = stage === 2 ? 0.35 : 0;
    let crackFist = false;

    p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 18;
    p.lHandX = p.shoulderX - 14; p.lHandY = p.hipY - 4;
    p.rElbowX = p.shoulderX + 12; p.rElbowY = p.shoulderY + 14;
    p.rHandX = gx; p.rHandY = gy;

    if (f.state === "victory") {
      // Heroic stance: bisento planted upright diagonally like a banner, free left fist raised with quake glow
      poleAng = -1.42;
      gx = p.shoulderX + 28; gy = p.shoulderY + 14;
      p.rHandX = gx; p.rHandY = gy;
      p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 10;
      p.lElbowX = p.shoulderX - 24; p.lElbowY = p.shoulderY - 6;
      p.lHandX = p.shoulderX - 30; p.lHandY = p.shoulderY - 30;
      quake = Math.max(quake, 0.45);
    } else if (f.state === "block") {
      // Brace bisento diagonally upright in front
      poleAng = -1.25;
      gx = p.shoulderX + 22; gy = p.shoulderY + 12;
      p.rHandX = gx; p.rHandY = gy;
      p.lHandX = gx - 6; p.lHandY = gy + 16;
      p.lElbowX = p.shoulderX + 4; p.lElbowY = p.shoulderY + 22;
    }

    if (m) {
      quake = Math.max(quake, m.haki || 0.35);
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "shove") {
        // Heavy shaft butt-end shove forward
        poleAng = 0.04;
        gx = mix(p.shoulderX + 10, p.shoulderX + 42, ext);
        gy = p.shoulderY + 18;
        p.lHandX = gx - 16; p.lHandY = gy + 2;
      } else if (m.pose === "sweep") {
        poleAng = mix(-1.4, 0.32, ext);
        gx = mix(p.shoulderX + 8, p.shoulderX + 34, ext);
        gy = mix(p.shoulderY + 4, p.shoulderY + 24, ext);
        p.lHandX = gx - 14; p.lHandY = gy + 6;
      } else if (m.pose === "chop" || m.pose === "fault") {
        poleAng = mix(-1.65, 0.65, ext);
        gx = mix(p.shoulderX + 4, p.shoulderX + 30, ext);
        gy = mix(p.shoulderY - 10, p.shoulderY + 34, ext);
        p.lHandX = gx - 12; p.lHandY = gy + 8;
        quake = Math.max(quake, ext * 0.9);
      } else if (m.pose === "crack") {
        // Glass Sky: keep bisento braced upright in left hand while right fist cracks the air!
        crackFist = true;
        poleAng = -1.65;
        gx = p.shoulderX - 18; gy = p.shoulderY + 14;
        p.lHandX = gx; p.lHandY = gy;
        p.lElbowX = p.shoulderX - 20; p.lElbowY = p.shoulderY + 18;
        p.rHandX = p.shoulderX + 42 * ext + 16 * (1 - ext);
        p.rHandY = p.shoulderY + 4;
        p.rElbowX = mix(p.shoulderX + 10, p.rHandX, 0.5);
        p.rElbowY = p.shoulderY + 10;
        quake = Math.max(quake, ext * 1.15);
      } else if (m.cinematic) {
        const d = shot ? shot.drive : ext;
        poleAng = mix(-1.85, 0.48, d);
        gx = mix(p.shoulderX - 4, p.shoulderX + 36, d);
        gy = mix(p.shoulderY - 14, p.shoulderY + 24, d);
        p.lHandX = gx - 14; p.lHandY = gy + 6;
        quake = 1.1;
      }
      if (!crackFist) {
        p.rHandX = gx; p.rHandY = gy;
        p.rElbowX = mix(p.shoulderX + 8, p.rHandX, 0.5);
        p.rElbowY = mix(p.shoulderY + 8, p.rHandY, 0.5) + 6;
      }
    }

    p.bisento = { gx, gy, ang: poleAng, quake, crackFist, move: m };
    p.capeLag = f.capeLag != null ? f.capeLag : (m ? 22 : clamp(Math.abs(f.vx || 0) / 340) * 24);
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff2d4" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const b = p.bisento || { gx: sx + 20, gy: sy + 26, ang: -2.28, quake: 0, crackFist: false };
    const wave = Math.sin(time * 4.5 + (f.slot || 0)) * 3;
    const lag = p.capeLag || 0;
    const fallen = f.state === "ko";

    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const path = (d, fill, stroke = INK, w = 1.55) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, br = 1.5) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    // 1. Towering white captain's mantle with burgundy diamond-quilted inner lining
    ctx.save();
    ctx.translate(sx, sy);
    if (fallen) ctx.rotate(-1.4);
    const backX = -(32 + lag * 0.9 + wave);
    const endY = fallen ? 24 : 88 - lag * 0.25;
    path(`M-14 -10 Q${backX * 0.7} 6 ${backX - 18} ${endY - 12} Q-14 ${endY + 8} 10 ${endY - 16} L16 -4Z`, WHITE, INK, 2.0);
    // Red quilted lining interior
    path(`M-12 -3 Q${backX * 0.62} 18 ${backX - 10} ${endY - 14} Q-14 ${endY + 1} 6 ${endY - 18} L8 4Z`, LINING, null);
    ctx.strokeStyle = LINING_DARK; ctx.lineWidth = 0.85;
    for (let q = -26; q < 2; q += 8) {
      ctx.beginPath(); ctx.moveTo(q, 8); ctx.lineTo(q - 16, endY - 18); ctx.stroke();
    }
    // Gold front trim
    path(`M10 ${endY - 16} L15 -4 M-13 -9 Q${backX * 0.7} 6 ${backX - 18} ${endY - 12}`, null, GOLD, 1.8);
    ctx.restore();

    // Back arm
    line(sx - 10, sy + 2, p.lElbowX, p.lElbowY, 10.5, skinTone, 1.4);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 9.5, skinTone, 1.4);

    // Legs: cream trousers + tall black boots
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 15.5, TROUSERS, 1.5);
      line(hx - 2, hy + 2, kx - 2, ky, 4.5, TROUSERS_DARK, 0);
      line(kx, ky, fx, fy - 3, 10.5, BOOT, 1.4);
      path(`M${fx - 6} ${fy - 4} L${fx + 12} ${fy - 3} L${fx + 12} ${fy + 2} L${fx - 6} ${fy + 2}Z`, BOOT, INK, 1.2);
    }
    leg("l"); leg("r");

    // Bare scarred muscular torso + purple waist sash
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - sy + hy - sy) / 40);
    path("M-14 -41 L14 -41 L12 0 L-12 0Z", skinTone, INK, 1.6);
    // Pec/abs ink lines + stitched chest scars matching reference image!
    path("M-10 -29 Q-4 -25 0 -29 Q5 -25 10 -29 M0 -28 L0 -8 M-5 -21 L5 -21 M-4 -15 L4 -15 M-4 -10 L4 -10", null, "#9a6648", 1.1);
    // Right-pec stitched scar + left-pec X scar
    path("M-8 -33 L-2 -27 M-7 -30 L-5 -32 M-5 -28 L-3 -30 M4 -32 L10 -27 M10 -32 L4 -27", null, "#6e332e", 1.2);
    // Heavy purple waist sash with hanging knot tails
    path("M-13.5 -6 Q0 -2 13.5 -6 L13.5 5 Q0 9 -13.5 5Z", SASH, INK, 1.4);
    path("M4 4 L11 22 L3 24 L0 5Z", "#2b1244", INK, 1.2);
    ctx.restore();

    // Upturned red-lined captain collar & huge gold tasseled epaulets
    path(`M${sx - 20} ${sy - 12} L${sx - 9} ${sy + 2} L${sx + 11} ${sy + 2} L${sx + 21} ${sy - 13} L${sx + 12} ${sy - 7} L${sx - 12} ${sy - 7}Z`, WHITE, INK, 1.5);
    path(`M${sx - 17} ${sy - 11} L${sx - 9} ${sy - 7} M${sx + 18} ${sy - 12} L${sx + 11} ${sy - 7}`, null, LINING, 2.0);
    // Gold tasseled epaulets
    for (const ex of [-14, 14]) {
      path(`M${sx + ex - 6} ${sy - 3} Q${sx + ex} ${sy - 11} ${sx + ex + 7} ${sy - 3} L${sx + ex + 6} ${sy + 4} L${sx + ex - 6} ${sy + 4}Z`, EPAULET_PURPLE, INK, 1.1);
      path(`M${sx + ex - 7} ${sy - 1} L${sx + ex + 7} ${sy - 1} L${sx + ex + 8} ${sy + 6} L${sx + ex - 8} ${sy + 6}Z`, GOLD, INK, 1.0);
    }

    // Head with huge rising white crescent moustache
    line(sx, sy, p.headX, p.headY, 10, skinTone, 1.2);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    // MURAKUMOGIRI BISENTO (drawn clearly in foreground)
    drawBisento(ctx, b.gx, b.gy, b.ang, stage, b.quake, time);

    // Front right arm
    line(sx + 10, sy + 2, p.rElbowX, p.rElbowY, 10.5, skinTone, 1.4);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 9.5, skinTone, 1.4);
    ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.stroke();

    // Glass Sky fist air-crack web!
    if (b.crackFist && b.quake > 0.25) {
      drawCrackWeb(ctx, p.rHandX, p.rHandY, 44 + b.quake * 42, b.quake, time);
    }
    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 28, "#fff5db", 0);
      ctx.restore();
    }
    return true;
  }

  function cinematic(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = clamp((t - track.impact) / 14);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = t / 60;

    ctx.save();
    ctx.globalAlpha = 1 - exit;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b1424");
    bg.addColorStop(0.58, "#1e3a5f");
    bg.addColorStop(1, "#0b101b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    if (hit > 0) drawCrackWeb(ctx, 20, -10, 140 + hit * 120, 1 - hit * 0.5, time);
    // Tilted quake horizon line
    ctx.save(); ctx.rotate(-0.08 * drive);
    ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-360, 48); ctx.lineTo(360, 48); ctx.stroke();
    ctx.restore();

    ctx.scale(1.65, 1.65);
    draw(ctx, { ...target, x: 96 + hit * 68, y: 68 - hit * 32, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -72 + drive * 46, y: 68, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = QUAKE;
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic };
})();
