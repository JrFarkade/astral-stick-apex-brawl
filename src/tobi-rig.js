// Tobi (Orange Mask) rig: STRICTLY orange spiral mask with single offset eye hole on ALL stages.
// Never renders an exposed face or alternate mask. Matches supplied image: red-lined dark cloak,
// white-edged red clouds, olive-gray gloves (one near chin), gray shin wraps, sandals (local review only).
window.TobiRig = (() => {
  const INK = "#141114";
  const SKIN = "#e8be9c";
  const HAIR = "#262528";
  const MASK = "#e36f1c";
  const CLOAK = "#202022";
  const LINING = "#8e2c2e";
  const CLOUD = "#992f31";
  const GLOVE = "#6a624f";
  const PANTS = "#43444a";
  const WRAP = "#b8babf";
  const VORTEX = "#f97316";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    const speed = clamp(Math.abs(f.vx || 0) / 380);
    const targetLag = speed * 26 + (f.state === "dash" ? 26 : 0) + (activeMove(f) ? 22 : 0);
    f.cloakLag = (f.cloakLag || 0) + (targetLag - (f.cloakLag || 0)) * Math.min(1, dt * 10);
  }

  // Orange spiral mask indexed cleanly to the single offset right-eye opening (viewer's left)
  function maskLayers() {
    return [
      // Short dark spiky hair peeking tightly around crown & sides
      ["M-14 -7 L-17 -14 L-12 -15 L-13 -22 L-6 -18 L-1 -24 L4 -18 L11 -22 L12 -15 L17 -14 L14 -7 L12 -14 L-12 -14Z", HAIR, INK, 1.3],
      // Solid orange oval mask covering ENTIRE face on all stages
      ["M-12.5 -10 Q0 -16 12.5 -10 Q15 3 10.5 14 Q0 18.5 -10.5 14 Q-15 3 -12.5 -10Z", MASK, INK, 1.55],
      // Concentric spiral grooves converging strictly on the offset eye hole (-5.2, 0.5)
      ["M-5.2 -3.2 Q4 -6 10 2 Q10 12 -1 14 Q-11 11 -11 -2 Q-9 -12 5 -11 Q13 -7 12.5 6", "none", INK, 1.0],
      ["M-5.2 -6 Q6 -8 11.5 -1 M-11.5 5 Q-7 12 4 11", "none", INK, 0.9],
      ["M-5.2 0.5 Q-1 5 5.5 5 Q8.5 1 6 -3.5 Q1 -7 -4.2 -4.5", "none", INK, 0.9],
      // Single recessed black eye hole offset to his RIGHT (viewer's left)
      ["M-8.8 0.2 Q-5.2 -2.6 -2.2 0.4 Q-5.2 3.2 -8.8 0.2Z", "#09070a", INK, 1.0],
      // Faint red pinpoint glint inside shadow hole
      ["M-5.6 0.3 l0.01 0.5", "none", "#ef4444", 1.5],
    ];
  }

  function portrait(def, stage = 0) {
    const rim = stage === 2 ? "#fb923c" : stage === 1 ? "#f97316" : LINING;
    const layers = maskLayers()
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-26 32 L-19 10 L19 10 L26 32Z" fill="${CLOAK}" stroke="${INK}" stroke-width="2"/>
      <path d="M-21 12 L-12 2 L12 2 L21 12 L14 18 L-14 18Z" fill="${LINING}" stroke="${rim}" stroke-width="1.3"/>
      <path d="M-19 14 L-12 8 L12 8 L19 14 L14 22 L-14 22Z" fill="${CLOAK}" stroke="${INK}" stroke-width="1.3"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function drawCloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = CLOUD; ctx.strokeStyle = "#f2eeee"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-6, 1, 5.2, Math.PI * 0.5, Math.PI * 1.9);
    ctx.arc(0, -3.5, 5.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.arc(6.5, 0.5, 4.8, Math.PI * 1.3, Math.PI * 0.5);
    ctx.lineTo(-6, 6.2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const sway = Math.sin(time * 3.8 + (f.slot || 0));
    const shot = f.shotPose;

    // Iconic composed pose from supplied image: gloved right hand poised thoughtfully near chin!
    if (f.state === "idle") {
      p.rElbowX = p.shoulderX + 12; p.rElbowY = p.shoulderY + 20;
      p.rHandX = p.headX + 2; p.rHandY = p.headY + 18 + sway;
      p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 24;
      p.lHandX = p.hipX - 14; p.lHandY = p.hipY + 8;
    } else if (f.state === "victory") {
      // Playful Tobi victory: gloved hand raised waving beside locked orange spiral mask!
      p.hipY = -49 + sway * 1.2;
      p.shoulderX = 0; p.shoulderY = -87 + sway * 1.2;
      p.headX = 2; p.headY = -110 + sway * 1.2;
      p.rElbowX = p.shoulderX + 22; p.rElbowY = p.shoulderY - 6;
      p.rHandX = p.shoulderX + 28 + sway * 5; p.rHandY = p.shoulderY - 30;
      p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 20;
      p.lHandX = p.hipX - 12; p.lHandY = p.hipY + 6;
    }

    let phase = false;
    let portal = false;
    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "slip") {
        phase = true;
        p.shoulderX = 24; p.headX = 32;
        p.rHandX = p.shoulderX + 28; p.rHandY = p.shoulderY + 16;
      } else if (m.pose === "portal") {
        portal = true;
        p.rHandX = mix(p.shoulderX + 8, p.shoulderX + 44, ext);
        p.rHandY = p.shoulderY + 10;
      } else if (m.cinematic) {
        portal = true;
        p.rHandX = p.shoulderX + 26; p.rHandY = p.shoulderY - 8;
      } else {
        p.rHandX = mix(p.shoulderX + 6, p.shoulderX + 40, ext);
        p.rHandY = p.shoulderY + 10;
      }
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
    }
    p.tobi = { phase, portal, move: m };
    p.cloakLag = f.cloakLag != null ? f.cloakLag : (m ? 24 : clamp(Math.abs(f.vx || 0) / 380) * 24);
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const tb = p.tobi || { phase: false, portal: false };
    const lag = p.cloakLag || 0;
    const wave = Math.sin(time * 5.2 + (f.slot || 0)) * 3;
    const fallen = f.state === "ko";

    ctx.save();
    if (tb.phase) ctx.globalAlpha *= 0.58;
    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const path = (d, fill, stroke = INK, w = 1.5) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, br = 1.35) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    // Portal vortex swirl behind Tobi during Folded Door / Stage 2
    if (tb.portal || (stage === 2 && !fallen)) {
      ctx.save();
      ctx.translate(sx, sy + 16);
      ctx.strokeStyle = VORTEX; ctx.lineWidth = 2.8; ctx.globalAlpha = 0.72;
      const r0 = 26 + Math.sin(time * 18) * 4;
      ctx.beginPath(); ctx.ellipse(0, 0, r0, r0 * 1.45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, r0 * 0.62, r0 * 0.9, time * 8, 0, Math.PI * 1.5); ctx.stroke();
      ctx.restore();
    }

    // Back arm (wide cloak sleeve + olive-gray glove)
    line(sx - 7, sy + 2, p.lElbowX, p.lElbowY, 13.5, CLOAK, 1.4);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 8.2, GLOVE, 1.2);

    // Legs: slate trousers, light gray shin wraps, dark open sandals
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 12.2, PANTS, 1.35);
      line(kx, ky, fx, fy - 4, 9.6, WRAP, 1.25);
      path(`M${fx - 5} ${fy - 3.5} L${fx + 10} ${fy - 2.5} L${fx + 10} ${fy + 1.8} L${fx - 5} ${fy + 1.8}Z`, "#242228", INK, 1.1);
      ctx.fillStyle = SKIN; ctx.fillRect(fx + 5, fy - 2.2, 4, 2.5);
    }
    leg("l"); leg("r");

    // Long flowing high-collared dark cloak with crimson lining & white-edged red clouds!
    ctx.save();
    ctx.translate(hx, hy);
    const hemL = -28 - lag * 0.85 - wave;
    const hemR = 26 - lag * 0.15;
    path(`M-13 -40 L13 -40 L${hemR} 38 Q0 46 ${hemL} 38Z`, CLOAK, INK, 1.8);
    // Red center opening trim
    line(2, -38, 2, 39, 1.8, LINING, 0);
    // Iconic white-edged red clouds on cloak body
    drawCloud(ctx, 3, -15, 0.95);
    drawCloud(ctx, hemL * 0.52, 24, 0.9);
    drawCloud(ctx, hemR * 0.58, 25, 0.85);
    ctx.restore();

    // Tall red-lined Akatsuki high collar framing mask
    path(`M${sx - 18} ${sy - 13} L${sx - 10} ${sy + 3} L${sx + 10} ${sy + 3} L${sx + 18} ${sy - 13} L${sx + 12} ${sy - 7} L${sx - 12} ${sy - 7}Z`, LINING, INK, 1.5);
    path(`M${sx - 13} ${sy - 2} L${sx + 13} ${sy - 2} L${sx + 12} ${sy + 3} L${sx - 12} ${sy + 3}Z`, CLOAK, INK, 1.1);

    // Head — STRICTLY orange spiral mask with single offset eye hole locked to anatomical RIGHT even when facing left!
    line(sx, sy, p.headX, p.headY, 8.2, "#1e1b20", 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    if ((f.scarFace ?? f.facing) < 0) ctx.scale(-1, 1);
    maskLayers().forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    // Front right arm (wide cloak sleeve + olive-gray glove near chin/forward)
    line(sx + 7, sy + 2, p.rElbowX, p.rElbowY, 13.5, CLOAK, 1.4);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 8.2, GLOVE, 1.2);
    ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = GLOVE; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke();

    // Displaced phasing echo stripe during Slip Ledger!
    if (tb.phase) {
      ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(sx - 28, sy + 18 + i * 14); ctx.lineTo(sx + 28, sy + 18 + i * 14); ctx.stroke();
      }
    }
    ctx.restore();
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
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.6);
    bg.addColorStop(0, "#09070a");
    bg.addColorStop(0.35, "#7c2d12");
    bg.addColorStop(1, "#0d080c");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.52);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Massive spiraling Kamui aperture centered on the orange eye opening
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 ? "#fb923c" : "#ea580c";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + i * 28, t * 0.14 + i * 0.7, t * 0.14 + i * 0.7 + Math.PI * 1.35);
      ctx.stroke();
    }

    ctx.scale(1.55, 1.55);
    draw(ctx, { ...target, x: (1 - drive) * 84 + hit * 18, y: 66 - hit * 68, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -78, y: 68, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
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
