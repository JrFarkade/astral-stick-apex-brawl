// Naruto Uzumaki rig: Shippuden orange/black jacket, forehead protector tails, whisker marks,
// visual shadow-clone flank, spinning Rasengan palm sphere, and golden Kurama chakra cloak (local review only).
window.NarutoRig = (() => {
  const INK = "#18141c";
  const SKIN = "#f2c39a";
  const HAIR = "#f0da4a";
  const HAIR_DARK = "#bfa020";
  const BLACK = "#26242c";
  const ORANGE = "#e07b2e";
  const ORANGE_DARK = "#b05518";
  const METAL = "#cfd6df";
  const BOOT = "#37352c";
  const KURAMA = "#ffb703";
  const RASEN = "#38bdf8";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function headLayers(skinTone, stage = 0) {
    const eyeCol = stage === 2 ? "#f97316" : stage === 1 ? "#facc15" : "#38bdf8";
    return [
      // Bright yellow spiky silhouette
      ["M-15 -7 L-19 -14 L-12 -15 L-13 -24 L-5 -18 L-1 -26 L4 -18 L11 -24 L11 -16 L18 -14 L14 -6 L11 -9 L-11 -9Z", HAIR, INK, 1.35],
      // Side blonde locks & ears
      ["M-14 -3 L-16 6 L-12 4 M14 -3 L16 6 L12 4", HAIR, INK, 1.1],
      // Face
      ["M-12 -7 L12 -7 L12.5 4 Q9.5 14 0 15.5 Q-9.5 14 -12.5 4Z", skinTone, INK, 1.45],
      // Headband cloth + metal spiral plate
      ["M-14 -10 Q0 -13 14 -10 L13.5 -3 Q0 -6 -13.5 -3Z", BLACK, INK, 1.2],
      ["M-8.5 -10.5 L8.5 -10.5 L8.5 -4.2 L-8.5 -4.2Z", METAL, INK, 1.1],
      // Spiral emblem
      ["M1 -7.4 A2 2 0 1 1 -1.5 -5.8 A3 3 0 0 1 2 -9", "none", INK, 0.9],
      // Whisker marks (3 per cheek)
      ["M-10.5 4.8 L-6 5.4 M-10.8 7.2 L-5.8 7.2 M-9.5 9.6 L-5.5 8.8 M10.5 4.8 L6 5.4 M10.8 7.2 L5.8 7.2 M9.5 9.6 L5.5 8.8", "none", "#8f5f42", 0.95],
      // Bright eyes & grin
      ["M-8.8 0.5 L-3 1.4 L-3.6 4.2 Q-6.5 4.6 -8.8 2.8Z M3 1.4 L8.8 0.5 L8.8 2.8 Q6.5 4.6 3.6 4.2Z", eyeCol, INK, 0.85],
      ["M-5.8 2.4 l0.01 0.8 M5.8 2.4 l0.01 0.8", "none", INK, 1.8],
      ["M-9.5 -1.4 L-2.8 -0.2 M2.8 -0.2 L9.5 -1.4", "none", HAIR_DARK, 1.3],
      ["M-4.5 10.6 Q0 12.8 4.8 10.4", "none", INK, 1.2],
    ];
  }

  function portrait(def, stage = 0) {
    const bgCol = stage === 2 ? KURAMA : stage === 1 ? "#f97316" : ORANGE;
    const layers = headLayers(SKIN, stage)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-26 32 L-16 10 L16 10 L26 32Z" fill="${BLACK}" stroke="${INK}" stroke-width="2"/>
      <path d="M-11 22 L11 22 L14 32 L-14 32Z" fill="${bgCol}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M0 10 V32" stroke="#e2e8f0" stroke-width="1.5"/>
      <g transform="translate(0,-2)">${layers}</g>
    </svg>`;
  }

  function drawRasengan(ctx, x, y, r, time, golden = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = golden ? "rgba(255,183,3,0.45)" : "rgba(56,189,248,0.42)";
    ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = golden ? "#ffd166" : RASEN;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    const a = time * 24;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r * 0.35, a, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r * 0.35, -a + 1.1, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawKuramaShroud(ctx, sx, sy, hx, hy, time) {
    const wave = Math.sin(time * 12) * 5;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = KURAMA;
    // Fox-ear chakra crown + billowing chakra tails
    const shape = new Path2D(`M${sx - 24} ${sy - 28} L${sx - 18} ${sy - 56} L${sx - 4} ${sy - 38} L${sx + 6} ${sy - 38} L${sx + 16} ${sy - 58} L${sx + 24} ${sy - 26} Q${sx + 32} ${hy} ${hx + 18} ${hy + 22} L${hx - 24} ${hy + 22} Q${sx - 34} ${hy} ${sx - 24} ${sy - 28}Z`);
    ctx.fill(shape);
    ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 2; ctx.stroke(shape);
    // Flowing golden tails behind hips
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy);
      ctx.quadraticCurveTo(hx - 54 - i * 10, hy - 22 + i * 16 + wave, hx - 86 - i * 12, hy - 44 + i * 24 - wave);
      ctx.strokeStyle = i % 2 ? "#ffe066" : "#ff9500";
      ctx.lineWidth = 8 - i * 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 5.2 + (f.slot || 0));
    const shot = f.shotPose;

    // Iconic crossed-arms calm stance when idle
    if (f.state === "idle") {
      p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 14;
      p.rHandX = p.shoulderX - 10; p.rHandY = p.shoulderY + 14 + sway;
      p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.shoulderX + 10; p.lHandY = p.shoulderY + 18 - sway;
    } else if (f.state === "victory") {
      // Cheerful Naruto victory: right fist thrust skyward, left hand proudly on hip
      p.hipY = -49 + sway * 1.1;
      p.shoulderX = 2; p.shoulderY = -88 + sway * 1.1;
      p.headX = 4; p.headY = -110 + sway * 1.1;
      p.rElbowX = p.shoulderX + 18; p.rElbowY = p.shoulderY - 12;
      p.rHandX = p.shoulderX + 24; p.rHandY = p.shoulderY - 38;
      p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.hipX - 8; p.lHandY = p.hipY - 2;
    }

    let sphere = null;
    let cloneOffset = 0;
    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "clone") {
        cloneOffset = 58 * ext;
        p.rHandX = mix(p.shoulderX + 10, p.shoulderX + 46, ext);
        p.rHandY = p.shoulderY + 14;
      } else if (m.pose === "rasengan" || m.type === "dash_strike") {
        p.shoulderX = 16; p.headX = 20;
        p.rHandX = p.shoulderX + 38; p.rHandY = p.shoulderY + 12;
        p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 18;
        sphere = { x: p.rHandX + 6, y: p.rHandY, r: 16, golden: stage === 2 };
      } else if (m.pose === "shuriken") {
        p.rHandX = p.shoulderX + 22; p.rHandY = p.shoulderY - 22;
        sphere = t < m.startup ? { x: p.rHandX, y: p.rHandY - 10, r: 18, golden: stage === 2 } : null;
      } else if (m.cinematic) {
        const d = shot ? shot.drive : ext;
        p.rHandX = mix(p.shoulderX + 8, p.shoulderX + 44, d);
        p.rHandY = mix(p.shoulderY - 14, p.shoulderY + 14, d);
        sphere = { x: p.rHandX + 8, y: p.rHandY, r: 22 + d * 8, golden: true };
      } else {
        // Normal crouch jab / palm / knee
        p.rHandX = mix(p.shoulderX + 6, p.shoulderX + 40, ext);
        p.rHandY = p.shoulderY + 14;
        if (m.pose === "knee") {
          p.rKneeX = mix(14, 38, ext); p.rKneeY = mix(-24, -60, ext);
          p.rFootX = mix(18, 22, ext); p.rFootY = mix(0, -32, ext);
        }
      }
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
    }

    p.naruto = { sphere, cloneOffset, stage, move: m };
  }

  function drawBody(ctx, f, p, time, scale, isClone = false) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const wave = Math.sin(time * 9 + (f.slot || 0)) * 5;
    const fallen = f.state === "ko";
    const bodyOrange = stage === 2 ? "#ffb703" : ORANGE;

    ctx.save();
    if (isClone) ctx.globalAlpha *= 0.6;
    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path = (d, fill, stroke = INK, w = 1.45) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, br = 1.35) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    if (!isClone && (stage === 2 || f.shotPose)) {
      drawKuramaShroud(ctx, sx, sy, hx, hy, time);
    }

    // Back headband tails fluttering behind head
    path(`M${p.headX - 10} ${p.headY - 7} Q${p.headX - 28} ${p.headY - 12 + wave} ${p.headX - 42} ${p.headY - 6 + wave * 0.7}`, null, BLACK, 4.2);
    path(`M${p.headX - 10} ${p.headY - 5} Q${p.headX - 26} ${p.headY - 2 + wave * 0.8} ${p.headX - 38} ${p.headY + 6 + wave}`, null, BLACK, 3.6);

    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      // Orange cropped trousers
      line(hx, hy, kx, ky, 12.2, bodyOrange, 1.4);
      line(kx, ky, fx, fy - 4, 10, bodyOrange, 1.3);
      // Right-thigh white bandage wrap & black holster pouch
      if (side === "r") {
        const bx = mix(hx, kx, 0.55), by = mix(hy, ky, 0.55);
        line(bx - 5, by - 3, bx + 5, by - 3, 4.5, "#e5e7eb", 0.7);
        line(bx - 5, by + 2, bx + 5, by + 2, 2.2, BLACK, 0);
        ctx.fillStyle = BLACK; ctx.fillRect(bx - 9, by - 6, 4.5, 10);
      }
      // Tall dark olive-charcoal open shinobi boot
      line(mix(kx, fx, 0.42), mix(ky, fy, 0.42), fx, fy - 3, 9.6, BOOT, 1.25);
      path(`M${fx - 5} ${fy - 3.5} L${fx + 10} ${fy - 2.5} L${fx + 10} ${fy + 1.8} L${fx - 5} ${fy + 1.8}Z`, BOOT, INK, 1.1);
    }

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      line(sx + (side === "l" ? -6 : 6), sy + 2, ex, ey, 9.5, BLACK, 1.3);
      line(ex, ey, ax, ay, 8.6, BLACK, 1.3);
      ctx.beginPath(); ctx.arc(ax, ay, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = INK; ctx.stroke();
    }

    arm("l");
    leg("l"); leg("r");

    // Torso: black upper jacket + orange lower jacket + center zipper + waist belt & pouch
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - sy + hy - sy) / 38);
    path("M-11.5 -39 L11.5 -39 L11 0 L-11 0Z", bodyOrange, INK, 1.5);
    path("M-11.5 -39 L11.5 -39 L11.5 -21 L-11.5 -21Z", BLACK, INK, 1.2);
    // Orange shadow stripe & center zipper
    path("M-10 -20 L-6 -20 L-6 -1 L-10 -1Z", ORANGE_DARK, null);
    line(0, -39, 0, -1, 1.8, "#e2e8f0", 0);
    // Dark waist band + rear pouch
    path("M-12 -5 L12 -5 L12 1 L-12 1Z", BLACK, INK, 1.1);
    path("M-14 -4 L-10 -4 L-11 6 L-15 5Z", "#4b4b54", INK, 1.0);
    // Shoulder swirl emblem on right sleeve corner
    ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(8.5, -33, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(8.5, -33, 1.8, 0, Math.PI * 1.5); ctx.stroke();
    ctx.restore();

    // Head
    line(sx, sy, p.headX, p.headY, 8.6, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone, stage).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    arm("r");

    // Rasengan / giant Kurama sphere on active palm
    const n = p.naruto;
    if (!isClone && n?.sphere) {
      drawRasengan(ctx, n.sphere.x, n.sphere.y, n.sphere.r, time, n.sphere.golden);
    }
    ctx.restore();
  }

  function draw(ctx, f, p, time, scale) {
    // Draw temporary visual shadow clone beside Naruto during Twin Bluff!
    if (p.naruto?.cloneOffset > 8) {
      ctx.save();
      ctx.translate(-p.naruto.cloneOffset * 0.85, 0);
      drawBody(ctx, f, p, time, scale, true);
      ctx.restore();
    }
    drawBody(ctx, f, p, time, scale, false);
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
    bg.addColorStop(0, "#140b02");
    bg.addColorStop(0.55, "#78350f");
    bg.addColorStop(1, "#f59e0b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Massive golden Kurama cyclone disc
    ctx.fillStyle = "rgba(255,183,3,0.4)";
    ctx.beginPath(); ctx.arc(20, -10, 128 + drive * 28, 0, Math.PI * 2); ctx.fill();
    drawRasengan(ctx, -20 + drive * 110, 4, 34 + drive * 18, time, true);

    ctx.scale(1.65, 1.65);
    draw(ctx, { ...target, x: 88 + hit * 72, y: 68 - hit * 32, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -72 + drive * 72, y: 68, facing: 1, stage: 2, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#fef08a";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, draw, portrait, cinematic };
})();
