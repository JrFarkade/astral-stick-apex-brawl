// Madara Uchiha rig: huge asymmetric black mane, segmented oxblood-crimson samurai armor, gold lacing,
// dark indigo inner robes, white shin wraps, NO fan (per supplied image), azure armored forearm sweep & meteor cinematic.
window.MadaraRig = (() => {
  const INK = "#141118";
  const SKIN = "#efd0b8";
  const HAIR = "#191822";
  const ARMOR = "#8f2930";
  const ARMOR_DARK = "#5e1a1f";
  const LACE = "#bfa04c";
  const ROBE = "#2d283b";
  const PANTS = "#3d384c";
  const GLOVE = "#2c2930";
  const WRAP = "#dedee4";
  const AZURE = "#3b82f6";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    const speed = clamp(Math.abs(f.vx || 0) / 360);
    const targetLag = speed * 28 + (f.state === "dash" ? 22 : 0) + (activeMove(f) ? 24 : 0);
    f.maneLag = (f.maneLag || 0) + (targetLag - (f.maneLag || 0)) * Math.min(1, dt * 8);
  }

  function headLayers(skinTone, stage = 0) {
    const eye = stage === 2 ? "#c084fc" : "#dc2626";
    return [
      ["M-15 -10 L-22 -16 L-14 -17 L-15 -26 L-5 -19 L1 -26 L5 -18 L15 -23 L14 -14 L22 -11 L15 -4 L-15 -4Z", HAIR, INK, 1.4],
      ["M-12 -8 L12 -8 L12.5 4 Q9 14 0 15.5 Q-9 14 -12.5 4Z", skinTone, INK, 1.45],
      // Sweeping dark bang obscuring right eye slightly while leaving fierce left eye visible
      ["M-14 -11 L-1 -11 L-1 7 L-7 2 L-11 9 L-14 2Z", HAIR, INK, 1.1],
      // Fierce red/violet eye
      ["M2.5 1.5 L9.5 0.5 L9 3.6 Q6 4.4 3.2 3.2Z", eye, INK, 0.85],
      ["M6.2 2.2 l0.01 0.7", "none", INK, 1.6],
      ["M2.2 -0.6 L10.2 -2", "none", INK, 1.5],
      ["M-3 10.6 Q1 10.4 5 11.2", "none", INK, 1.1],
    ];
  }

  function portrait(def, stage = 0) {
    const rim = stage === 2 ? AZURE : stage === 1 ? "#ef4444" : ARMOR_DARK;
    const layers = headLayers(SKIN, stage)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-28 32 L-22 -4 L22 -4 L28 32Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-26 32 L-18 10 L18 10 L26 32Z" fill="${ARMOR}" stroke="${rim}" stroke-width="1.6"/>
      <path d="M-12 10 L0 20 L12 10Z" fill="${ROBE}" stroke="${INK}" stroke-width="1.2"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const sway = Math.sin(time * 3.2 + (f.slot || 0));
    const shot = f.shotPose;

    // Towering folded-arm composed stance (per supplied image)
    if (f.state === "idle") {
      p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 14;
      p.rHandX = p.shoulderX - 10; p.rHandY = p.shoulderY + 16 + sway;
      p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.shoulderX + 10; p.lHandY = p.shoulderY + 18 - sway;
    } else if (f.state === "victory") {
      // Towering warlord victory: proud upright chest, wide billowing mane, one hand raised calmly
      p.hipY = -49 + sway * 0.8;
      p.shoulderX = -2; p.shoulderY = -88 + sway * 0.8;
      p.headX = 0; p.headY = -111 + sway * 0.8;
      p.rElbowX = p.shoulderX + 18; p.rElbowY = p.shoulderY + 6;
      p.rHandX = p.shoulderX + 26; p.rHandY = p.shoulderY - 18;
      p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.shoulderX - 4; p.lHandY = p.shoulderY + 16;
    }

    let gauntlet = 0;
    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "rampart") {
        gauntlet = ext;
        p.rHandX = mix(p.shoulderX + 10, p.shoulderX + 54, ext);
        p.rHandY = p.shoulderY + 8;
      } else if (m.pose === "fire") {
        p.rHandX = p.shoulderX + 18; p.rHandY = p.shoulderY - 2;
      } else if (m.cinematic) {
        p.rHandX = p.shoulderX + 26; p.rHandY = p.shoulderY - 26;
        gauntlet = 0.65;
      } else {
        p.rHandX = mix(p.shoulderX + 8, p.shoulderX + 44, ext);
        p.rHandY = p.shoulderY + 12;
      }
      p.rElbowX = mix(p.shoulderX + 8, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 8, p.rHandY, 0.5) + 4;
    }
    p.madara = { gauntlet, move: m };
    p.maneLag = f.maneLag != null ? f.maneLag : (m || f.state === "victory" ? 28 : clamp(Math.abs(f.vx || 0) / 360) * 26);
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const lag = p.maneLag || 0;
    const wave = Math.sin(time * 4.8 + (f.slot || 0)) * 4;
    const fallen = f.state === "ko";
    const m = p.madara || { gauntlet: 0 };

    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path = (d, fill, stroke = INK, w = 1.5) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, br = 1.45) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    // 1. Massive asymmetric jagged black mane past waist!
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    const back = -(36 + lag * 0.9 + wave);
    path(`M-8 -16 L${back} -8 L${back + 12} 10 L${back - 10} 26 L${back + 8} 44 L${back - 6} 66 L${back + 16} 84 L${back + 4} 102 L-10 74 L-12 10Z`, HAIR, INK, 1.8);
    ctx.restore();

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      line(sx + (side === "l" ? -7 : 7), sy + 2, ex, ey, 11, ROBE, 1.35);
      line(ex, ey, ax, ay, 10, GLOVE, 1.3);
      ctx.beginPath(); ctx.arc(ax, ay, 4.7, 0, Math.PI * 2);
      ctx.fillStyle = GLOVE; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke();
    }

    arm("l");

    // Legs: slate-purple trousers, white wrapped shins, dark open sandals
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 13.5, PANTS, 1.45);
      line(kx, ky, mix(kx, fx, 0.55), mix(ky, fy, 0.55), 10.6, WRAP, 1.2);
      line(mix(kx, fx, 0.52), mix(ky, fy, 0.52), fx, fy - 3, 10.2, GLOVE, 1.25);
      path(`M${fx - 5.5} ${fy - 3.5} L${fx + 11} ${fy - 2.5} L${fx + 11} ${fy + 1.8} L${fx - 5.5} ${fy + 1.8}Z`, "#24212b", INK, 1.1);
    }
    leg("l"); leg("r");

    // Dark flared lower robe coat under armor skirt
    path(`M${hx - 16} ${hy - 4} L${hx + 16} ${hy - 4} L${hx + 28} ${hy + 38} Q${hx} ${hy + 44} ${hx - 30 - lag * 0.3} ${hy + 36}Z`, ROBE, INK, 1.5);

    // Torso: high-collar indigo inner robe + segmented oxblood-crimson samurai chest cuirass & skirt plates
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - sy + hy - sy) / 39);
    path("M-13 -41 L13 -41 L12 0 L-12 0Z", ROBE, INK, 1.4);
    // Chest plate + gold ties
    path("M-13.5 -38 L13.5 -38 L12 -4 L-12 -4Z", ARMOR, INK, 1.5);
    path("M-11 -28 H11 M-11 -18 H11 M-11 -9 H11", null, ARMOR_DARK, 1.3);
    path("M-5 -37 V-31 M5 -37 V-31 M-6 -14 V-10 M6 -14 V-10", null, LACE, 1.8);
    // Segmented oxblood hip tasset plates
    path("M-15 -6 L-2 -6 L-8 24 L-23 18Z M2 -6 L15 -6 L23 18 L8 24Z", ARMOR, INK, 1.4);
    path("M-18 6 L-5 8 M5 8 L18 6 M-20 13 L-6 16 M6 16 L20 13", null, ARMOR_DARK, 1.2);
    ctx.restore();

    // Segmented oxblood shoulder pauldrons
    for (const dir of [-1, 1]) {
      path(`M${sx + dir * 7} ${sy - 9} L${sx + dir * 21} ${sy - 4} L${sx + dir * 24} ${sy + 14} L${sx + dir * 13} ${sy + 12}Z`, ARMOR, INK, 1.35);
      path(`M${sx + dir * 11} ${sy - 2} L${sx + dir * 22} ${sy + 2} M${sx + dir * 12} ${sy + 5} L${sx + dir * 23} ${sy + 8}`, null, ARMOR_DARK, 1.1);
    }

    // Head
    line(sx, sy, p.headX, p.headY, 9, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone, stage).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    arm("r");

    // Titan Rampart spectral azure armored forearm sweep!
    if (m.gauntlet > 0.15) {
      ctx.save();
      ctx.globalAlpha = clamp(m.gauntlet) * 0.72;
      path(`M${sx + 8} ${sy - 18} L${sx + 66 * m.gauntlet + 20} ${sy - 14} L${sx + 76 * m.gauntlet + 24} ${sy + 18} L${sx + 10} ${sy + 24}Z`, AZURE, "#e0f2fe", 2.4);
      ctx.restore();
    }
    if (stage === 2 && !fallen) {
      ctx.save(); ctx.globalAlpha = 0.35;
      ctx.strokeStyle = AZURE; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(sx, sy + 14, 42, 54, 0, Math.PI * 0.6, Math.PI * 2.4); ctx.stroke();
      ctx.restore();
    }
    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 26, "#fff5db", 0);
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
    bg.addColorStop(0, "#0b0914");
    bg.addColorStop(0.56, "#451a1d");
    bg.addColorStop(1, "#1c1917");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Descending colossal meteor eclipsing sky (Tengai Shinsei)
    const my = -240 + drive * 230;
    ctx.fillStyle = "#57534e"; ctx.strokeStyle = "#f97316"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(82, my, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#292524";
    ctx.beginPath(); ctx.arc(54, my + 16, 30, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(110, my - 18, 22, 0, Math.PI * 2); ctx.fill();

    if (hit > 0) {
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 8 * (1 - hit);
      ctx.beginPath(); ctx.ellipse(82, 68, 40 + hit * 180, 14 + hit * 32, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.scale(1.55, 1.55);
    draw(ctx, { ...target, x: 76, y: 74, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -94, y: 74, facing: 1, stage: 2, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#fed7aa";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic };
})();
