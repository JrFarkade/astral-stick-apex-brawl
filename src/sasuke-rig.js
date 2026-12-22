// Sasuke Uchiha rig: Kusanagi straight sword, high gray zip collar, slate apron, thick lilac rope obi,
// Sharingan eyes, blue Chidori lightning, violet Amaterasu flames, and spectral Susanoo rib-cage (local review only).
window.SasukeRig = (() => {
  const INK = "#12111a";
  const SKIN = "#f4d2be";
  const HAIR = "#181826";
  const SHIRT = "#b2aeb2";
  const SHIRT_DARK = "#858186";
  const GUARD = "#1c1c28";
  const SKIRT = "#454e66";
  const ROPE = "#7d678a";
  const ROPE_HI = "#aa92ba";
  const WRAP = "#474b3e";
  const PANTS = "#191924";
  const BLADE = "#e8eef5";
  const CHIDORI = "#60a5fa";
  const SUSANOO = "#a855f7";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    const goal = activeMove(f) || f.state === "block" || f.state === "victory" ? 1 : 0;
    const cur = f.kusanagiDrawn || 0;
    f.kusanagiDrawn = goal > cur ? Math.min(1, cur + dt * 11) : Math.max(0, cur - dt * 4.5);
  }

  function headLayers(skinTone) {
    return [
      // Jagged swept-back Uchiha spikes + long cheek-framing side locks
      ["M-14 -8 L-23 -16 L-15 -14 L-22 -24 L-12 -18 L-12 -26 L-4 -18 L1 -23 L6 -16 L13 -14 L14 -6 L11 -6 L-11 -6Z", HAIR, INK, 1.35],
      ["M-12 -8 L12 -8 L12.5 4 Q9 14 0 15.5 Q-9 14 -12.5 4Z", skinTone, INK, 1.45],
      // Red Sharingan eyes (sharp, calm, intense)
      ["M-9 1.2 L-3 2 L-3.6 4.2 Q-6.5 4.6 -9 3Z M3 2 L9 1.2 L9 3 Q6.5 4.6 3.6 4.2Z", "#dc2626", INK, 0.85],
      ["M-6 2.6 l0.01 0.8 M6 2.6 l0.01 0.8", "none", INK, 1.6],
      ["M-10 -0.8 L-2.6 0.8 M2.6 0.8 L10 -0.8", "none", INK, 1.5],
      ["M-3.5 11 Q0 10.6 3.5 11", "none", INK, 1.1],
      // Long sharp dark side locks framing cheeks
      ["M-13 -9 L-16 8 L-12 2 L-9 10 L-7 -2 L-1 -5 L5 -2 L8 10 L11 2 L14 9 L13 -9Z", HAIR, INK, 1.25],
    ];
  }

  function portrait(def, stage = 0) {
    const glow = stage === 2 ? SUSANOO : stage === 1 ? CHIDORI : SHIRT_DARK;
    const layers = headLayers(SKIN)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-26 32 L-16 12 L16 12 L26 32Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2"/>
      <path d="M-16 12 L-13 2 L13 2 L16 12 L10 18 L-10 18Z" fill="${SHIRT}" stroke="${glow}" stroke-width="1.4"/>
      <path d="M0 10 V32" stroke="#e5e7eb" stroke-width="1.4"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function drawChidori(ctx, x, y, r, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(96,165,250,0.45)";
    ctx.beginPath(); ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.fill();
    const seed = Math.floor(time * 24);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + Math.sin(seed + i) * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang + 0.2) * r * 0.9, Math.sin(ang + 0.2) * r * 0.9);
      ctx.lineTo(Math.cos(ang - 0.1) * r * 1.85, Math.sin(ang - 0.1) * r * 1.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawKusanagi(ctx, x, y, ang, drawn, violet, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // Straight pale chokuto blade (NO crossguard — authentic Kusanagi!)
    if (drawn > 0.05) {
      const len = 84 * clamp(drawn);
      ctx.fillStyle = violet ? "#2e1065" : BLADE;
      ctx.strokeStyle = violet ? "#c084fc" : INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(6, -2.5); ctx.lineTo(len, -2); ctx.lineTo(len + 8, 0.5); ctx.lineTo(6, 2.5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = violet ? "#e9d5ff" : "#ffffff"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(8, -0.8); ctx.lineTo(len + 2, -0.5); ctx.stroke();
    }
    // Matte black handle
    ctx.fillStyle = "#181822";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.fillRect(-15, -2.9, 21, 5.8);
    ctx.strokeRect(-15, -2.9, 21, 5.8);
    if (violet && drawn > 0.5 && window.FighterRigs?.pressure) {
      window.FighterRigs.pressure(ctx, 56, 0, 28, 0.72, time, SUSANOO);
    }
    ctx.restore();
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 4.4 + (f.slot || 0));
    const drawn = f.kusanagiDrawn != null ? f.kusanagiDrawn : (m || f.state === "block" || f.state === "victory" ? 1 : 0);
    const shot = f.shotPose;

    let gx = p.hipX - 6;
    let gy = p.hipY - 8 + sway;
    let ang = -0.35;
    let chidori = false;
    let violet = stage === 2;

    p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 18;
    p.lHandX = p.hipX - 10; p.lHandY = p.hipY + 4;
    p.rElbowX = p.shoulderX + 12; p.rElbowY = p.shoulderY + 16;
    p.rHandX = p.hipX + 8; p.rHandY = p.hipY - 4;

    if (f.state === "victory") {
      // Cool Uchiha victory: Kusanagi raised diagonally at side, relaxed off-hand
      gx = p.shoulderX + 30; gy = p.shoulderY - 8; ang = -1.08;
      p.rElbowX = p.shoulderX + 18; p.rElbowY = p.shoulderY + 4;
      p.rHandX = gx; p.rHandY = gy;
      p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 16;
      p.lHandX = p.hipX - 8; p.lHandY = p.hipY - 2;
    } else if (f.state === "block") {
      gx = p.shoulderX + 26; gy = p.shoulderY + 8; ang = -1.25;
      p.rHandX = gx; p.rHandY = gy;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "chidori") {
        chidori = true;
        p.shoulderX = 18; p.headX = 22;
        p.rHandX = mix(p.shoulderX + 8, p.shoulderX + 46, ext);
        p.rHandY = p.shoulderY + 12;
        gx = p.hipX - 6; gy = p.hipY - 8; ang = -0.35;
      } else if (m.pose === "amaterasu" || m.type === "dash_strike") {
        violet = true;
        gx = p.shoulderX + 34; gy = p.shoulderY + 14; ang = 0.08;
        p.rHandX = gx; p.rHandY = gy;
      } else if (m.cinematic) {
        violet = true;
        const d = shot ? shot.drive : ext;
        gx = mix(p.shoulderX - 6, p.shoulderX + 40, d);
        gy = mix(p.shoulderY - 8, p.shoulderY + 14, d);
        ang = mix(-1.2, 0.05, d);
        p.rHandX = gx; p.rHandY = gy;
      } else {
        gx = mix(p.shoulderX + 4, p.shoulderX + 38, ext);
        gy = mix(p.shoulderY + 2, p.shoulderY + 16, ext);
        ang = mix(-1.35, 0.25, ext);
        p.rHandX = gx; p.rHandY = gy;
      }
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
    }

    p.sasuke = { gx, gy, ang, drawn, chidori, violet, stage, move: m };
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const s = p.sasuke || { gx: hx - 6, gy: hy - 8, ang: -0.35, drawn: 0, chidori: false, violet: false };
    const wave = Math.sin(time * 6 + (f.slot || 0)) * 3;
    const fallen = f.state === "ko";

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

    // Optional Stage 2 spectral violet Susanoo rib-cage outline behind Sasuke
    if (stage === 2 && !fallen) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = SUSANOO; ctx.lineWidth = 4.5;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.ellipse(sx, sy + 10 + r * 14, 34 + r * 4, 18, 0, Math.PI * 0.1, Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rear black scabbard at waist
    ctx.save(); ctx.translate(hx - 2, hy - 8); ctx.rotate(2.45);
    ctx.fillStyle = "#181822"; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.fillRect(-4, -3, 72, 6); ctx.strokeRect(-4, -3, 72, 6);
    ctx.restore();

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      line(sx + (side === "l" ? -6 : 6), sy + 2, ex, ey, 8.8, skinTone, 1.3);
      // Short gray shirt sleeve on upper arm
      line(sx + (side === "l" ? -6 : 6), sy + 2, mix(sx + (side === "l" ? -6 : 6), ex, 0.72), mix(sy + 2, ey, 0.72), 11.4, SHIRT, 1.25);
      // Bare elbow into dark forearm guard
      line(ex, ey, ax, ay, 8.2, GUARD, 1.3);
      ctx.beginPath(); ctx.arc(ax, ay, 4.3, 0, Math.PI * 2);
      ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = INK; ctx.stroke();
    }

    arm("l");

    // Legs: dark trousers, olive shin wraps, open sandals
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 12.2, PANTS, 1.35);
      line(kx, ky, fx, fy - 4, 9.6, WRAP, 1.25);
      path(`M${fx - 5} ${fy - 3} L${fx + 10} ${fy - 2.5} L${fx + 10} ${fy + 1.8} L${fx - 5} ${fy + 1.8}Z`, "#2d2a2e", INK, 1.1);
    }
    leg("l"); leg("r");

    // Slate navy hip apron skirt panels flaring behind/around legs
    path(`M${hx - 14} ${hy - 4} L${hx + 14} ${hy - 4} L${hx + 22 + wave * 0.4} ${hy + 32} Q${hx} ${hy + 42} ${hx - 24 - wave * 0.4} ${hy + 30}Z`, SKIRT, INK, 1.5);

    // Gray high-collar short-sleeve zip tunic
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - sy + hy - sy) / 38);
    path("M-11 -39 L11 -39 L10.5 0 L-10.5 0Z", SHIRT, INK, 1.45);
    path("M-10 -38 L-6 -38 L-6 -1 L-10 -1Z", SHIRT_DARK, null);
    line(1.5, -39, 1.5, -1, 1.3, "#e5e7eb", 0);
    // Thick lilac/lavender knotted rope obi belt with bulky knot & dangling tails!
    path("M-14 -7 Q0 -1 14 -7 L14 3 Q0 9 -14 3Z", ROPE, INK, 1.4);
    path("M-12 -3 Q0 2 12 -3", null, ROPE_HI, 1.6);
    // Bulky front knot + rope tails
    path("M-3 -3 Q4 -9 8 1 Q2 8 -3 -3Z", ROPE, INK, 1.3);
    path(`M1 2 Q-2 15 ${-6 + wave * 0.4} 28 L${-1 + wave * 0.4} 29 Q4 16 5 3Z`, ROPE, INK, 1.2);
    path(`M5 1 Q10 14 ${11 - wave * 0.3} 25 L${15 - wave * 0.3} 25 Q14 13 9 1Z`, ROPE, INK, 1.2);
    ctx.restore();

    // Tall upturned gray zip collar
    path(`M${sx - 13} ${sy - 11} L${sx - 9} ${sy + 2} L${sx + 9} ${sy + 2} L${sx + 13} ${sy - 11} L${sx + 7} ${sy - 7} L${sx - 7} ${sy - 7}Z`, SHIRT, INK, 1.35);

    // Head with Sharingan & long side locks
    line(sx, sy, p.headX, p.headY, 8.2, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    // Kusanagi sword (waist or drawn right hand)
    drawKusanagi(ctx, s.gx, s.gy, s.ang, s.drawn, s.violet, time);

    arm("r");

    if (s.chidori) {
      drawChidori(ctx, p.rHandX + 4, p.rHandY, 16, time);
    }
    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 22, "#fff5db", 0);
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
    bg.addColorStop(0, "#0b0718");
    bg.addColorStop(0.55, "#3b0764");
    bg.addColorStop(1, "#12061c");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Translucent giant violet Susanoo rib-cage + greatsword lance thrust
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(-70, -10 + i * 24, 96, 36, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.restore();
    if (drive > 0.05) {
      ctx.fillStyle = "#e9d5ff"; ctx.strokeStyle = SUSANOO; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-60, -12); ctx.lineTo(-60 + 340 * drive, -4); ctx.lineTo(-60 + 360 * drive, 2); ctx.lineTo(-60, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ctx.scale(1.65, 1.65);
    draw(ctx, { ...target, x: 96 + hit * 70, y: 68 - hit * 28, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -72 + drive * 38, y: 68, facing: 1, stage: 2, kusanagiDrawn: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#e9d5ff";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic };
})();
