// Kick-only fighter rig (Black Leg style, local review only).
// Anatomical invariant: every attack drives from hips, knees, and toes; hands stay relaxed/defensive.
window.KickRig = (() => {
  const INK = "#11101b";
  const SKIN = "#f0c094";
  const HAIR = "#dfd04f";
  const HAIR_DARK = "#a79528";
  const HAIR_LIGHT = "#f7ec8d";
  const SUIT = "#16162e";
  const SUIT_HI = "#252645";
  const SHIRT = "#c79d36";
  const TIE = "#36281c";
  const GOLD = "#f0cb48";
  const SHOE = "#0e0f1c";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function headLayers(skinTone) {
    return [
      ["M-13 -11 L13 -11 L14 4 Q10 15 0 17 Q-11 15 -14 4Z", skinTone, INK, 1.5],
      // Visible LEFT eye (viewer's right) & curled brow
      ["M3 2 L10 1 L9 4.5 Q6 5 3.5 3.8Z", "#fff", INK, 0.85],
      ["M6.8 2.8 l0.01 0.8", "none", INK, 2.2],
      // Signature curled spiral eyebrow
      ["M2.5 -1 Q7 -2.8 10 -1 M3.5 -1 Q1.2 -2.2 2 -3.6 Q3.4 -4.4 4.1 -3.1 Q4.1 -2.1 3 -2.2", "none", "#8a701e", 1.15],
      // Nose, confident smirk, neat chin goatee
      ["M0 -1 L-1 6.5 L1.4 7", "none", INK, 1.0],
      ["M-4 11 Q1 12.6 6.2 10.6", "none", INK, 1.2],
      ["M-2.2 14.5 L2.2 14.5 L0 17Z", "#1e1a24", INK, 0.8],
      // Sleek yellow parted hair with long fringe covering RIGHT eye (viewer's left)
      ["M-16 -7 Q-16 -22 0 -22 Q16 -22 16 -7 L14 6 L11 -1 L9 8 L7 -3 L2 -8 L-2 8 L-6 11 L-10 9 L-14 6Z", HAIR, INK, 1.45],
      ["M-13 -9 Q-8 -16 -2 -18 M4 -18 Q10 -15 13 -8", "none", HAIR_LIGHT, 1.9],
      ["M-9 -6 L-6 10 M-5 -7 L-1 7 M11 -5 L13 4", "none", HAIR_DARK, 1.0],
    ];
  }

  function portrait(def, stage = 0) {
    const flame = stage === 2 ? "#7dd3fc" : stage === 1 ? "#ff8a2e" : SUIT_HI;
    const layers = headLayers(SKIN)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-26 32 L-16 10 L16 10 L26 32Z" fill="${SUIT}" stroke="${INK}" stroke-width="2"/>
      <path d="M-9 9 L0 26 L9 9Z" fill="${SHIRT}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-2 12 L2 12 L1 27 L-1 27Z" fill="${TIE}"/>
      <path d="M-12 10 L-2 27 M12 10 L2 27" stroke="${flame}" stroke-width="1.4" fill="none"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * (4.8 + stage) + (f.slot || 0));
    const shot = f.shotPose;

    // Hands ALWAYS relaxed, tucked near hip/pocket, or poised defensively — never strike.
    p.lElbowX = p.shoulderX - 11;
    p.lElbowY = p.shoulderY + 18;
    p.lHandX = p.hipX - 2;
    p.lHandY = p.hipY - 4;
    p.rElbowX = p.shoulderX + 10;
    p.rElbowY = p.shoulderY + 15;
    p.rHandX = p.shoulderX + 14;
    p.rHandY = p.shoulderY + 26 + sway * 1.2;

    if (f.state === "victory") {
      // Poised Black Leg victory stance: relaxed hand tucked at hip, other raised lightly, confident knee bend
      p.hipY = -49 + sway * 1.1;
      p.shoulderX = -3; p.shoulderY = -88 + sway * 1.1;
      p.headX = -1; p.headY = -111 + sway * 1.1;
      p.lElbowX = p.shoulderX - 15; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.hipX - 6; p.lHandY = p.hipY - 2;
      p.rElbowX = p.shoulderX + 20; p.rElbowY = p.shoulderY - 2;
      p.rHandX = p.shoulderX + 18; p.rHandY = p.shoulderY - 20;
      p.lKneeX = -14; p.rKneeX = 18; p.lFootX = -16; p.rFootX = 24;
      p.rFootY = -2;
    } else if (f.state === "block") {
      p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 8;
      p.rHandX = p.shoulderX + 20; p.rHandY = p.shoulderY - 8;
      p.lElbowX = p.shoulderX + 10; p.lElbowY = p.shoulderY + 10;
      p.lHandX = p.shoulderX + 14; p.lHandY = p.shoulderY - 4;
      p.lKneeX = -16; p.rKneeX = 16; p.lFootX = -24; p.rFootX = 24;
    }

    let kickLeg = null;
    let flame = stage > 0 ? 0.4 + stage * 0.25 : 0;

    if (m) {
      flame = Math.max(flame, m.haki || 0.45);
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "shin" || m.pose === "heel") {
        kickLeg = "r";
        p.hipX = 0; p.hipY = -48;
        p.shoulderX = -10 - ext * 8; p.shoulderY = -85;
        p.headX = p.shoulderX - 2; p.headY = -109;
        p.lKneeX = -10; p.lKneeY = -24; p.lFootX = -14; p.lFootY = 0;
        p.rKneeX = mix(12, 34, ext); p.rKneeY = mix(-28, -56, ext);
        p.rFootX = mix(18, m.pose === "heel" ? 74 : 66, ext); p.rFootY = mix(0, m.pose === "heel" ? -64 : -48, ext);
      } else if (m.pose === "hook" || m.pose === "carousel") {
        kickLeg = swing.beat % 2 ? "l" : "r";
        const spin = m.pose === "carousel" ? Math.sin(t * 28) : ext;
        p.shoulderX = -8; p.shoulderY = -86;
        p.headX = p.shoulderX; p.headY = -110;
        const plant = kickLeg === "r" ? "l" : "r";
        p[plant + "KneeX"] = -12; p[plant + "KneeY"] = -24; p[plant + "FootX"] = -16; p[plant + "FootY"] = 0;
        p[kickLeg + "KneeX"] = 28 * Math.sign(spin || 1);
        p[kickLeg + "KneeY"] = -58 - Math.abs(spin) * 8;
        p[kickLeg + "FootX"] = 68 * (m.pose === "carousel" ? spin : ext);
        p[kickLeg + "FootY"] = -74 - Math.abs(spin) * 10;
      } else if (m.pose === "overhead" || m.pose === "rise") {
        kickLeg = "r";
        const lift = ext;
        p.shoulderX = -12; p.shoulderY = -82;
        p.headX = -14; p.headY = -106;
        p.lKneeX = -14; p.lKneeY = -24; p.lFootX = -20; p.lFootY = 0;
        p.rKneeX = mix(12, 26, lift); p.rKneeY = mix(-32, -88, lift);
        p.rFootX = mix(20, 42, lift); p.rFootY = mix(0, -118, lift);
      } else if (m.cinematic) {
        kickLeg = "r";
        const drive = shot ? shot.drive : ext;
        p.shoulderX = -6; p.shoulderY = -84 - drive * 16;
        p.headX = -8; p.headY = -108 - drive * 16;
        p.lKneeX = -14; p.lKneeY = -44; p.lFootX = -24; p.lFootY = -28;
        p.rKneeX = 24; p.rKneeY = -36 + drive * 20;
        p.rFootX = 46; p.rFootY = -10 + drive * 14;
        flame = 1;
      }
      // Keep hands poised/tucked even while kicking
      p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 12;
      p.lHandX = p.hipX - 10; p.lHandY = p.hipY - 4;
      p.rElbowX = p.shoulderX + 8; p.rElbowY = p.shoulderY + 14;
      p.rHandX = p.shoulderX + 2; p.rHandY = p.hipY - 6;
    }

    p.kick = { leg: kickLeg, flame, move: m };
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const flameCol = stage === 2 ? "#7dd3fc" : "#ff6b1a";
    const flameCore = stage === 2 ? "#e0f7ff" : "#fff1a6";
    const kick = p.kick || { leg: null, flame: 0 };
    const fallen = f.state === "ko";

    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const path = (d, fill, stroke = INK, w = 1.45) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, b = 1.4) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (b) { ctx.strokeStyle = INK; ctx.lineWidth = w + b * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      const ignited = (kick.flame > 0.2 && (kick.leg === side || stage > 0));
      if (ignited) {
        ctx.save();
        const wobble = Math.sin(time * 26 + (side === "r" ? 0 : 2)) * 5;
        path(`M${kx} ${ky} Q${(kx + fx) / 2 + wobble} ${(ky + fy) / 2 - 12} ${fx + wobble * 0.5} ${fy - 10} Q${(kx + fx) / 2 - wobble} ${(ky + fy) / 2 + 12} ${kx} ${ky}Z`, flameCol, null);
        line(kx, ky, fx, fy - 2, 7.5, flameCore, 0);
        ctx.restore();
      }
      // Long sleek navy-black suit trousers
      line(hx, hy, kx, ky, 9.5, SUIT, 1.3);
      line(kx, ky, fx, fy - 3, 8.6, SUIT, 1.3);
      // Black formal dress shoe
      path(`M${fx - 5} ${fy - 3.5} L${fx + 11} ${fy - 2.5} Q${fx + 13} ${fy + 0.5} ${fx + 10} ${fy + 1.8} L${fx - 5} ${fy + 1.8}Z`, SHOE, INK, 1.1);
      line(fx - 4, fy + 1.5, fx + 9, fy + 1.5, 1.2, "#4b4b68", 0);
      if (ignited && kick.leg === side && kick.flame > 0.45) {
        path(`M${fx - 26} ${fy + 12} Q${fx + 18} ${fy + 8} ${fx + 16} ${fy - 26} Q${fx + 28} ${fy + 12} ${fx - 26} ${fy + 12}Z`, flameCol, flameCore, 1.2);
      }
    }

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      line(sx + (side === "l" ? -5 : 5), sy + 2, ex, ey, 8.8, SUIT, 1.25);
      line(ex, ey, ax, ay, 8, SUIT, 1.25);
      // Mustard cuff peeking at wrist
      line(mix(ex, ax, 0.84), mix(ey, ay, 0.84), ax, ay, 6.2, SHIRT, 0.6);
      ctx.beginPath(); ctx.arc(ax, ay, 4.1, 0, Math.PI * 2);
      ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = INK; ctx.stroke();
    }

    const backLeg = kick.leg === "l" ? "r" : "l";
    arm("l");
    leg(backLeg);

    // Sleek double-breasted navy suit torso
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - hy) / 38);
    path("M-10.5 -40 L10.5 -40 L9.5 1 L-9.5 1Z", SUIT, INK, 1.45);
    // Lapels & mustard dress shirt V
    path("M-5 -40 L0 -22 L5 -40Z", SHIRT, INK, 1.1);
    path("M-1.5 -36 L1.5 -36 L0.8 -23 L-0.8 -23Z", TIE, null);
    path("M-9 -39 L-2 -24 L-5 -20 M9 -39 L2 -24 L5 -20", null, SUIT_HI, 1.3);
    // Double-breasted 2x3 gold buttons
    ctx.fillStyle = GOLD;
    for (let row = 0; row < 3; row++) {
      for (const colX of [-4.2, 4.2]) {
        ctx.beginPath(); ctx.arc(colX, -20 + row * 7.2, 1.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    leg(kick.leg === "l" ? "l" : "r");

    // Head
    line(sx, sy, p.headX, p.headY, 8.2, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    arm("r");
    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 20, "#fff5db", 0);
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
    bg.addColorStop(0, "#0b0b18");
    bg.addColorStop(0.55, "#4c1709");
    bg.addColorStop(1, "#ff6b1a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.54);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Furnace column behind diving heel
    if (drive > 0.05) {
      ctx.fillStyle = hit > 0 && hit < 0.25 ? "#fff9db" : "rgba(255,108,28,0.65)";
      ctx.fillRect(40 - 44 * drive, -220, 88 * drive, 320 * drive);
      ctx.fillStyle = "#fff1ad";
      ctx.fillRect(40 - 18 * drive, -220, 36 * drive, 320 * drive);
    }

    ctx.scale(1.85, 1.85);
    draw(ctx, { ...target, x: 56 + hit * 32, y: 74, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.25 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -32 + drive * 64, y: -62 + drive * 124, facing: 1, state: "ult", stage: Math.max(1, actor.stage || 0), shotPose: { drive, hit } }, time, { noShadow: true });

    if (t >= track.impact && hit < 0.9) {
      ctx.strokeStyle = "#fff4b8"; ctx.lineWidth = 6 * (1 - hit);
      ctx.beginPath(); ctx.ellipse(46, 68, 22 + hit * 90, 8 + hit * 22, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#ffe89e";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, draw, portrait, cinematic };
})();
