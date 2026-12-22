// Gol D. Roger rig with Ace saber, gold-fringed deep red captain coat, and Haki pressure (local review only).
// Matches supplied image: NO hat, tousled black hair, thick hooked moustache, grinning teeth, open pink shirt, gold chain,
// yellow trousers with white ruffled ankle cuffs, crossed tan sash with beaded chain, brown boots, Ace saber over shoulder.
window.RogerRig = (() => {
  const INK = "#15101b";
  const SKIN = "#eab68c";
  const HAIR = "#16141e";
  const COAT = "#9d1c28";
  const COAT_LINING = "#25293b";
  const GOLD = "#dfd36a";
  const GOLD_BRIGHT = "#f5e36e";
  const SHIRT = "#d87c8c";
  const SHIRT_DARK = "#a85364";
  const TROUSERS = "#dda92c";
  const TROUSERS_DARK = "#ab7d16";
  const SASH = "#cfba78";
  const CUFF = "#e5ebf2";
  const BOOT = "#4a2e22";
  const BELT = "#7a3b2c";
  const BLADE = "#dce8f5";
  const HAKI = "#ff1f42";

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
    const targetLag = speed * 28 + (f.state === "dash" ? 24 : 0) + (activeMove(f) ? 26 : 0);
    f.capeLag = (f.capeLag || 0) + (targetLag - (f.capeLag || 0)) * Math.min(1, dt * 9);
  }

  function headLayers(skinTone) {
    return [
      // Tousled shaggy black hair framing sides and top (NO hat per supplied reference!)
      ["M-15 -5 L-18 6 -12 3 -14 -7 -16 -14 -9 -14 -7 -21 -1 -16 3 -22 6 -16 12 -18 14 -11 18 -11 14 -3 17 5 12 4 12 -6Z", HAIR, INK, 1.4],
      // Broad determined face
      ["M-12 -8 L12 -8 L13 4 Q10 14 0 16 Q-10 14 -13 4Z", skinTone, INK, 1.5],
      // Subtle jaw stubble
      ["M-7 13 l1 1.4 M-3 14.5 l0.8 1.2 M2 14.5 l-0.8 1.2 M6.5 13 l-1 1.4", "none", "#5a4236", 0.8],
      // Sharp fierce eyes & brows
      ["M-9.5 -0.5 L-3 1 L-3.5 3.4 L-9.5 2.4Z M3 1 L9.5 -0.5 L9.5 2.4 L3.5 3.4Z", "#fff", INK, 0.85],
      ["M-6.2 1.8 l0.01 0.8 M6.2 1.8 l0.01 0.8", "none", INK, 2.1],
      ["M-10.5 -2.2 L-2 0.2 M2 0.2 L10.5 -2.2", "none", INK, 1.5],
      // Wide bold toothy grin beneath moustache
      ["M-7.5 6.8 Q0 13.8 7.5 6.8 Q0 7.4 -7.5 6.8Z", "#ffffff", INK, 1.15],
      ["M-6.2 9.4 Q0 10.6 6.2 9.4 M-3.5 7.5 V11.2 M0 7.6 V11.6 M3.5 7.5 V11.2", "none", INK, 0.7],
      // Signature thick black hooked moustache
      ["M0 7.2 Q-7 7 -15 4.2 Q-17.5 2.6 -14.5 1.8 Q-8 4.4 0 4.6 Q8 4.4 14.5 1.8 Q17.5 2.6 15 4.2 Q7 7 0 7.2Z", HAIR, INK, 1.25],
    ];
  }

  function portrait(def, stage = 0) {
    const rim = stage === 2 ? HAKI : GOLD_BRIGHT;
    const layers = headLayers(SKIN)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-28 32 L-18 10 L18 10 L28 32Z" fill="${COAT}" stroke="${INK}" stroke-width="2"/>
      <path d="M-25 12 L-12 5 L-11 16 L-19 20Z M25 12 L12 5 L11 16 L19 20Z" fill="${COAT}" stroke="${rim}" stroke-width="1.5"/>
      <path d="M-13 10 L0 29 L13 10Z" fill="${SHIRT}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-6 10 L0 25 L6 10Z" fill="${SKIN}" stroke="${INK}" stroke-width="1"/>
      <path d="M-24 12 L-14 10 L-13 16 L-23 16Z M24 12 L14 10 L13 16 L23 16Z" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  // Ace saber: long slightly curved cutlass with prominent gold basket/D-guard
  function drawAce(ctx, x, y, ang, stage, hakiAmt, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    const len = 92;
    const dark = stage >= 1 || hakiAmt > 0.45;
    // Slightly curved broad blade
    ctx.beginPath();
    ctx.moveTo(8, -3.6);
    ctx.quadraticCurveTo(len * 0.56, -6.4, len, -9.2);
    ctx.quadraticCurveTo(len - 5, 2.2, 8, 3.0);
    ctx.closePath();
    ctx.fillStyle = dark ? "#1f1224" : BLADE;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = dark ? HAKI : INK;
    ctx.stroke();

    // Bright edge / Haki lightning
    ctx.beginPath();
    ctx.moveTo(11, -1.6);
    ctx.quadraticCurveTo(len * 0.55, -4, len - 5, -6.6);
    ctx.strokeStyle = dark ? "#ffd66b" : "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (hakiAmt > 0.25 && window.FighterRigs?.pressure) {
      window.FighterRigs.pressure(ctx, len * 0.65, -2, 36 + hakiAmt * 20, clamp(hakiAmt), time, HAKI);
    }

    // Gold-wrapped grip
    ctx.fillStyle = "#c4b644";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(-16, -3.2, 23, 6.4);
    ctx.strokeRect(-16, -3.2, 23, 6.4);
    // Prominent gold basket / D-guard knuckle-bow (distinctive Ace silhouette!)
    ctx.beginPath();
    ctx.moveTo(7.5, -7);
    ctx.quadraticCurveTo(-2, -19, -15, -8.5);
    ctx.lineTo(-15.5, -2);
    ctx.strokeStyle = INK; ctx.lineWidth = 5.6; ctx.stroke();
    ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(8.2, 0, 3.8, 9.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.stroke();
    // Rounded gold pommel
    ctx.beginPath(); ctx.arc(-16.5, 0, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = GOLD_BRIGHT; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 3.8 + (f.slot || 0));
    const shot = f.shotPose;

    // Iconic resting pose from supplied image: Ace raised above/across shoulder!
    let gx = p.shoulderX + 16;
    let gy = p.shoulderY - 12 + sway * 1.4;
    let ang = -0.14 + sway * 0.03;
    let haki = stage === 2 ? 0.55 : stage === 1 ? 0.28 : 0;

    p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 14;
    p.lHandX = p.hipX - 12; p.lHandY = p.hipY - 8;
    p.rElbowX = p.shoulderX + 20; p.rElbowY = p.shoulderY - 4;
    p.rHandX = gx; p.rHandY = gy;

    if (f.state === "victory") {
      // Pirate King victory: Ace hoisted skyward with billowing red gold-trimmed coat and Haki crackle
      gx = p.shoulderX + 26; gy = p.shoulderY - 30;
      ang = -0.95;
      haki = Math.max(haki, 0.65);
      p.rElbowX = p.shoulderX + 22; p.rElbowY = p.shoulderY - 8;
      p.rHandX = gx; p.rHandY = gy;
      p.lElbowX = p.shoulderX - 20; p.lElbowY = p.shoulderY + 10;
      p.lHandX = p.hipX - 10; p.lHandY = p.hipY - 4;
    } else if (f.state === "block") {
      gx = p.shoulderX + 24; gy = p.shoulderY + 8; ang = -1.25;
      p.rHandX = gx; p.rHandY = gy;
    }

    if (m) {
      haki = Math.max(haki, m.haki || 0.45);
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "guard") {
        gx = mix(p.shoulderX + 10, p.shoulderX + 40, ext);
        gy = p.shoulderY + 14;
        ang = 0.05;
      } else if (m.pose === "wheel" || m.pose === "surf" || m.pose === "kamusari") {
        gx = mix(p.shoulderX - 12, p.shoulderX + 38, ext);
        gy = mix(p.shoulderY - 10, p.shoulderY + 18, ext);
        ang = mix(-2.1, 0.28, ext);
        haki = Math.max(haki, ext * 1.05);
      } else if (m.cinematic) {
        const d = shot ? shot.drive : ext;
        gx = mix(p.shoulderX - 18, p.shoulderX + 42, d);
        gy = mix(p.shoulderY - 16, p.shoulderY + 16, d);
        ang = mix(-2.35, 0.14, d);
        haki = 1.15;
      } else {
        gx = mix(p.shoulderX + 6, p.shoulderX + 36, ext);
        gy = mix(p.shoulderY - 12, p.shoulderY + 20, ext);
        ang = mix(-1.45, 0.45, ext);
      }
      p.rHandX = gx; p.rHandY = gy;
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
    }

    p.ace = { gx, gy, ang, haki, move: m };
    p.capeLag = f.capeLag != null ? f.capeLag : (m ? 26 : clamp(Math.abs(f.vx || 0) / 360) * 26);
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const ace = p.ace || { gx: sx + 16, gy: sy - 12, ang: -0.14, haki: 0 };
    const lag = p.capeLag || 0;
    const wave = Math.sin(time * 5.2 + (f.slot || 0)) * 3;
    const fallen = f.state === "ko";

    ctx.scale(scale, scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path = (d, fill, stroke = INK, w = 1.55) => {
      const sh = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") { ctx.fillStyle = fill; ctx.fill(sh); }
      if (stroke && stroke !== "none") { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(sh); }
    };
    const line = (x1, y1, x2, y2, w, col, br = 1.45) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    // 1. Deep red gold-trimmed captain's coat with dark navy interior lining
    ctx.save();
    ctx.translate(sx, sy);
    if (fallen) ctx.rotate(-1.42);
    const backX = -(30 + lag * 0.9 + wave);
    const endY = fallen ? 24 : 84 - lag * 0.28;
    path(`M-14 -10 Q${backX * 0.68} 6 ${backX - 18} ${endY - 12} Q-14 ${endY + 7} 10 ${endY - 14} L15 -4Z`, COAT, INK, 2.0);
    path(`M-11 -3 Q${backX * 0.58} 18 ${backX - 10} ${endY - 14} Q-12 ${endY} 5 ${endY - 16} L7 6Z`, COAT_LINING, null);
    path(`M10 ${endY - 14} L15 -4 M-13 -9 Q${backX * 0.68} 6 ${backX - 18} ${endY - 12}`, null, GOLD_BRIGHT, 2.0);
    ctx.restore();

    // Back arm (pink shirt sleeve)
    line(sx - 8, sy + 2, p.lElbowX, p.lElbowY, 10, SHIRT, 1.35);
    line(p.lElbowX, p.lElbowY, p.lHandX, p.lHandY, 8.8, skinTone, 1.35);

    // Legs: yellow trousers, white ruffled ankle cuffs, brown boots!
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 13.5, TROUSERS, 1.45);
      line(hx - 2, hy, kx - 2, ky, 3.8, TROUSERS_DARK, 0);
      // Tall brown boots
      line(kx, ky + 2, fx, fy - 3, 9.6, BOOT, 1.35);
      // White ruffled ankle cuff right above boot top
      path(`M${kx - 8} ${ky - 2} L${kx + 8} ${ky - 2} L${kx + 10} ${ky + 6} L${kx + 5} ${ky + 4} L${kx} ${ky + 7} L${kx - 5} ${ky + 4} L${kx - 10} ${ky + 6}Z`, CUFF, INK, 1.15);
      path(`M${fx - 5} ${fy - 3.5} L${fx + 11} ${fy - 2.5} L${fx + 11} ${fy + 2} L${fx - 5} ${fy + 2}Z`, BOOT, INK, 1.15);
    }
    leg("l"); leg("r");

    // Torso: bare chest + gold chain + open pink shirt + crossed tan/gold sash + red belt!
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, sy - sy + hy - sy) / 39);
    path("M-12.5 -40 L12.5 -40 L11.5 0 L-11.5 0Z", skinTone, INK, 1.5);
    path("M-8 -28 Q-3 -25 0 -28 Q4 -25 8 -28 M0 -27 L0 -9 M-4 -19 L4 -19 M-3.5 -14 L3.5 -14", null, "#9e6b48", 1.0);
    // Gold chain necklace on chest
    path("M-7 -35 Q0 -29 7 -35", null, GOLD_BRIGHT, 1.9);
    ctx.fillStyle = GOLD_BRIGHT; ctx.beginPath(); ctx.arc(0, -32, 1.8, 0, Math.PI * 2); ctx.fill();
    // Open pink shirt flaps
    path("M-13 -40 L-6 -40 L-5 -18 L-10 -2 L-14 -4Z", SHIRT, INK, 1.25);
    path("M6 -40 L13 -40 L14 -4 L6 -2 L5 -18Z", SHIRT, INK, 1.25);
    path("M-12 -39 L-9 -39 L-10 -3 L-13 -4Z", SHIRT_DARK, null);
    // Red belt + crossed tan/gold sash with dangling fringed tail & beaded chain
    path("M-12.5 -8 L12.5 -8 L12.5 -2 L-12.5 -2Z", BELT, INK, 1.1);
    path("M-13 -5 Q0 2 13 -7 L13 4 Q0 9 -13 4Z", SASH, INK, 1.3);
    path("M-12 2 L12 -4", null, "#e8d69a", 1.2);
    path("M7 2 L12 23 L4 24 L4 5Z", SASH, INK, 1.1);
    // Beaded chain loop on sash
    path("M2 -1 Q6 5 11 1", null, "#cbd5e1", 1.3);
    ctx.restore();

    // Upturned deep-red captain collar + gold fringed shoulder epaulets
    path(`M${sx - 20} ${sy - 13} L${sx - 8} ${sy + 2} L${sx + 10} ${sy + 2} L${sx + 21} ${sy - 14} L${sx + 12} ${sy - 7} L${sx - 11} ${sy - 7}Z`, COAT, INK, 1.5);
    path(`M${sx - 18} ${sy - 12} L${sx - 9} ${sy - 7} M${sx + 18} ${sy - 13} L${sx + 11} ${sy - 7}`, null, GOLD_BRIGHT, 2.0);
    for (const ex of [-13, 13]) {
      path(`M${sx + ex - 7} ${sy - 2} L${sx + ex + 7} ${sy - 2} L${sx + ex + 8} ${sy + 6} L${sx + ex - 8} ${sy + 6}Z`, GOLD_BRIGHT, INK, 1.0);
    }

    // Head (tousled black hair, thick hooked moustache, bold grin, NO hat!)
    line(sx, sy, p.headX, p.headY, 9.2, skinTone, 1.15);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    // Ace saber (resting high over shoulder or swinging with Haki)
    drawAce(ctx, ace.gx, ace.gy, ace.ang, stage, ace.haki, time);

    // Front right arm (rolled pink sleeve + tanned forearm + grip fist)
    line(sx + 8, sy + 2, p.rElbowX, p.rElbowY, 10.2, SHIRT, 1.35);
    line(p.rElbowX, p.rElbowY, p.rHandX, p.rHandY, 8.8, skinTone, 1.35);
    ctx.beginPath(); ctx.arc(p.rHandX, p.rHandY, 5.1, 0, Math.PI * 2);
    ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.25; ctx.strokeStyle = INK; ctx.stroke();

    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 24, "#fff5db", 0);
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
    bg.addColorStop(0, "#120612");
    bg.addColorStop(0.54, "#5c0f24");
    bg.addColorStop(1, "#0d0812");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.54);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Massive Kamusari crimson-and-gold shockwave cone
    if (drive > 0.05) {
      ctx.fillStyle = hit > 0 && hit < 0.25 ? "#fff7d6" : "rgba(255,31,66,0.58)";
      ctx.beginPath();
      ctx.moveTo(-120, -24); ctx.lineTo(290 * drive, -120 * drive); ctx.lineTo(290 * drive, 120 * drive); ctx.lineTo(-120, 24);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = GOLD_BRIGHT; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(310 * drive, 0); ctx.stroke();
    }

    ctx.scale(1.65, 1.65);
    draw(ctx, { ...target, x: 96 + hit * 76, y: 70 - hit * 32, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -94 + drive * 64, y: 70, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = GOLD_BRIGHT;
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic };
})();
