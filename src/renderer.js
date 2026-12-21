// Procedural skeletal stickman renderer, arenas, VFX, beams & previews
window.Renderer = (() => {
  const { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y, STAGE_LEFT, STAGE_RIGHT } = window.GAME_DATA;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Computes joint coordinates in local space (origin = feet center, +x = forward, -y = up)
  function getPose(f, time) {
    const state = f.state;
    const t = f.stateTime || 0;
    const breathe = Math.sin(time * 5.2 + (f.slot === 0 ? 0 : 1.7)) * 2.4;
    const bob = Math.sin(time * 14) * 3.5;

    // Default neutral combat stance
    let p = {
      hipX: 0, hipY: -48 + breathe * 0.4,
      shoulderX: 6, shoulderY: -86 + breathe,
      headX: 10, headY: -108 + breathe,
      lElbowX: -12, lElbowY: -72, lHandX: 10, lHandY: -66 + breathe * 0.6,
      rElbowX: 20, rElbowY: -70, rHandX: 34, rHandY: -78 + breathe * 0.4,
      lKneeX: -14, lKneeY: -24, lFootX: -20, lFootY: 0,
      rKneeX: 14, rKneeY: -24, rFootX: 18, rFootY: 0,
      smear: null,
      lean: 0,
    };

    if (state === "run") {
      const s = Math.sin(time * 17);
      const c = Math.cos(time * 17);
      p.hipY = -46 + Math.abs(c) * 4;
      p.shoulderX = 18; p.shoulderY = -82 + Math.abs(c) * 4;
      p.headX = 24; p.headY = -103 + Math.abs(c) * 3;
      p.lKneeX = s * 18; p.lKneeY = -26; p.lFootX = s * 28 - 4; p.lFootY = Math.min(0, -Math.max(0, -c) * 14);
      p.rKneeX = -s * 18; p.rKneeY = -26; p.rFootX = -s * 28 - 4; p.rFootY = Math.min(0, -Math.max(0, c) * 14);
      p.lElbowX = -s * 18; p.lElbowY = -66; p.lHandX = -s * 26 + 8; p.lHandY = -58;
      p.rElbowX = s * 16 + 10; p.rElbowY = -68; p.rHandX = s * 26 + 16; p.rHandY = -60;
    } else if (state === "jump" || state === "fall") {
      const up = f.vy < 0;
      p.hipY = -52;
      p.shoulderX = up ? 10 : 4; p.shoulderY = -90;
      p.headX = up ? 14 : 6; p.headY = -112;
      p.lKneeX = -16; p.lKneeY = -30; p.lFootX = -22; p.lFootY = up ? -10 : -4;
      p.rKneeX = 20; p.rKneeY = up ? -36 : -28; p.rFootX = 12; p.rFootY = up ? -18 : -8;
      p.lElbowX = -16; p.lElbowY = up ? -76 : -92; p.lHandX = -26; p.lHandY = up ? -60 : -106;
      p.rElbowX = 22; p.rElbowY = up ? -96 : -80; p.rHandX = 32; p.rHandY = up ? -112 : -92;
    } else if (state === "dash") {
      p.hipX = -6; p.hipY = -46;
      p.shoulderX = 28; p.shoulderY = -74;
      p.headX = 42; p.headY = -90;
      p.lElbowX = 4; p.lElbowY = -64; p.lHandX = -28; p.lHandY = -56;
      p.rElbowX = 10; p.rElbowY = -62; p.rHandX = -22; p.rHandY = -48;
      p.lKneeX = -26; p.lKneeY = -30; p.lFootX = -52; p.lFootY = -18;
      p.rKneeX = -6; p.rKneeY = -28; p.rFootX = -28; p.rFootY = -8;
    } else if (state === "block") {
      p.hipX = -4; p.hipY = -44;
      p.shoulderX = 4; p.shoulderY = -80;
      p.headX = 6; p.headY = -100;
      p.lElbowX = 18; p.lElbowY = -76; p.lHandX = 22; p.lHandY = -98;
      p.rElbowX = 24; p.rElbowY = -68; p.rHandX = 28; p.rHandY = -94;
      p.lKneeX = -18; p.lKneeY = -22; p.lFootX = -26; p.lFootY = 0;
      p.rKneeX = 16; p.rKneeY = -22; p.rFootX = 24; p.rFootY = 0;
    } else if (state === "charge") {
      const shake = Math.sin(time * 55) * 1.8;
      p.hipX = shake; p.hipY = -40;
      p.shoulderX = shake; p.shoulderY = -76;
      p.headX = shake + 2; p.headY = -98;
      p.lElbowX = -24; p.lElbowY = -64; p.lHandX = -10; p.lHandY = -48;
      p.rElbowX = 26; p.rElbowY = -64; p.rHandX = 14; p.rHandY = -48;
      p.lKneeX = -22; p.lKneeY = -20; p.lFootX = -30; p.lFootY = 0;
      p.rKneeX = 22; p.rKneeY = -20; p.rFootX = 30; p.rFootY = 0;
    } else if (state === "attack") {
      const move = f.activeMove;
      const poseKey = move && move.pose ? move.pose : null;
      const step = poseKey === "slash_h" ? 0
        : poseKey === "slash_up" || poseKey === "slash_arc" ? 1
        : poseKey === "finisher_kick" || poseKey === "heavy_slash" ? 2
        : (move && move.heavy ? 2 : (f.comboStep % 3));
      const progress = move ? clamp(t / (move.startup + move.active + move.recovery), 0, 1) : 0.4;
      const strike = move && t >= move.startup && t <= move.startup + move.active + 0.05;
      if (poseKey === "heavy_slash") {
        // Dramatic diagonal finisher cut
        p.shoulderX = strike ? 28 : -8; p.shoulderY = -82;
        p.headX = strike ? 32 : -10; p.headY = -104;
        p.lElbowX = -20; p.lElbowY = -74; p.lHandX = -32; p.lHandY = -58;
        p.rElbowX = strike ? 52 : -14; p.rElbowY = strike ? -76 : -108;
        p.rHandX = strike ? 86 : -26; p.rHandY = strike ? -54 : -124;
        p.lFootX = -30; p.rFootX = 34;
        if (strike || (progress > 0.32 && progress < 0.75)) {
          p.smear = { type: "arc", cx: 24, cy: -74, r: 86, a1: -1.45, a2: 0.75, heavy: true };
        }
      } else if (step === 0) {
        // Fast jab / horizontal draw cut
        p.shoulderX = strike ? 22 : -4; p.shoulderY = -84;
        p.headX = strike ? 26 : 0; p.headY = -106;
        p.lElbowX = -10; p.lElbowY = -70; p.lHandX = 4; p.lHandY = -62;
        p.rElbowX = strike ? 46 : -6; p.rElbowY = -82; p.rHandX = strike ? 76 : 6; p.rHandY = strike ? -78 : -72;
        p.lFootX = -24; p.rFootX = 24;
        if (strike) p.smear = { type: "slash", x1: 12, y1: -86, x2: 88, y2: -72, r: 42 };
      } else if (step === 1) {
        // Spinning hook / upper strike
        p.shoulderX = strike ? 24 : 2; p.shoulderY = -80;
        p.headX = strike ? 28 : 4; p.headY = -102;
        p.lElbowX = strike ? 48 : -16; p.lElbowY = strike ? -88 : -70;
        p.lHandX = strike ? 80 : -24; p.lHandY = strike ? -94 : -60;
        p.rElbowX = -10; p.rElbowY = -68; p.rHandX = 6; p.rHandY = -56;
        p.lFootX = -22; p.rFootX = 28;
        if (strike) p.smear = { type: "arc", cx: 28, cy: -74, r: 64, a1: -1.6, a2: 0.55 };
      } else {
        // Heavy flying/burst kick
        p.shoulderX = -14; p.shoulderY = -80;
        p.headX = -18; p.headY = -102;
        p.lElbowX = -32; p.lElbowY = -66; p.lHandX = -46; p.lHandY = -52;
        p.rElbowX = 4; p.rElbowY = -92; p.rHandX = 22; p.rHandY = -104;
        p.lKneeX = -12; p.lKneeY = -26; p.lFootX = -22; p.lFootY = 0;
        p.rKneeX = strike ? 44 : 18; p.rKneeY = strike ? -62 : -36;
        p.rFootX = strike ? 88 : 26; p.rFootY = strike ? -68 : -18;
        if (strike || progress > 0.35 && progress < 0.72) {
          p.smear = { type: "arc", cx: 24, cy: -62, r: 74, a1: -0.9, a2: 0.9, heavy: true };
        }
      }
    } else if (state === "transform") {
      const shake = Math.sin(time * 70) * 2.5;
      p.hipY = -44;
      p.shoulderX = shake; p.shoulderY = -84;
      p.headX = shake; p.headY = -108;
      p.lElbowX = -30; p.lElbowY = -88; p.lHandX = -48; p.lHandY = -108;
      p.rElbowX = 32; p.rElbowY = -88; p.rHandX = 48; p.rHandY = -108;
      p.lKneeX = -20; p.lKneeY = -22; p.lFootX = -30; p.lFootY = 0;
      p.rKneeX = 20; p.rKneeY = -22; p.rFootX = 30; p.rFootY = 0;
    } else if (state === "special") {
      p.shoulderX = 20; p.shoulderY = -84;
      p.headX = 26; p.headY = -104;
      p.lElbowX = 40; p.lElbowY = -74; p.lHandX = 64; p.lHandY = -72;
      p.rElbowX = 36; p.rElbowY = -86; p.rHandX = 66; p.rHandY = -82;
      p.lFootX = -28; p.rFootX = 28;
    } else if (state === "ult") {
      const shake = Math.sin(time * 60) * 2.2;
      p.shoulderX = 22 + shake; p.shoulderY = -84;
      p.headX = 28 + shake; p.headY = -106;
      if (f.def.ult.type === "nova") {
        p.lElbowX = -28; p.lElbowY = -98; p.lHandX = -38; p.lHandY = -128;
        p.rElbowX = 36; p.rElbowY = -98; p.rHandX = 46; p.rHandY = -128;
        p.lFootX = -28; p.rFootX = 28;
      } else {
        p.lElbowX = 40 + shake; p.lElbowY = -74; p.lHandX = 68 + shake; p.lHandY = -78;
        p.rElbowX = 42 + shake; p.rElbowY = -84; p.rHandX = 68 + shake; p.rHandY = -86;
        p.lFootX = -32; p.rFootX = 26;
      }
    } else if (state === "hitstun" || state === "guardbreak") {
      const wob = Math.sin(time * 40) * 3;
      p.hipX = -6 + wob; p.hipY = -46;
      p.shoulderX = -22 + wob; p.shoulderY = -80;
      p.headX = -34 + wob; p.headY = -98;
      p.lElbowX = -4; p.lElbowY = -66; p.lHandX = 16; p.lHandY = -58;
      p.rElbowX = -10; p.rElbowY = -92; p.rHandX = 14; p.rHandY = -104;
      p.lKneeX = -12; p.lKneeY = -24; p.lFootX = -26; p.lFootY = 0;
      p.rKneeX = 10; p.rKneeY = -22; p.rFootX = 18; p.rFootY = -6;
    } else if (state === "ko") {
      p.hipX = -12; p.hipY = -14;
      p.shoulderX = -52; p.shoulderY = -12;
      p.headX = -76; p.headY = -18;
      p.lElbowX = -48; p.lElbowY = -28; p.lHandX = -32; p.lHandY = -10;
      p.rElbowX = -66; p.rElbowY = -4; p.rHandX = -82; p.rHandY = -8;
      p.lKneeX = 18; p.lKneeY = -12; p.lFootX = 46; p.lFootY = -4;
      p.rKneeX = 22; p.rKneeY = -22; p.rFootX = 44; p.rFootY = -8;
    } else if (state === "victory") {
      p.hipY = -50 + bob * 0.4;
      p.shoulderX = 2; p.shoulderY = -88 + bob * 0.4;
      p.headX = 4; p.headY = -112 + bob * 0.4;
      p.lElbowX = -20; p.lElbowY = -72; p.lHandX = -14; p.lHandY = -54;
      p.rElbowX = 20; p.rElbowY = -114; p.rHandX = 24; p.rHandY = -146;
      p.lFootX = -18; p.rFootX = 20;
    }

    if (f.def.rig) window.FighterRigs.pose(f, p, time);
    return p;
  }

  function drawLimb(ctx, x1, y1, x2, y2, width, color, outlineColor) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (outlineColor) {
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = width + 4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawAura(ctx, f, time, intensity) {
    const reg = window.CharacterRegistry;
    const stage = f.stage || 0;
    const col = reg ? reg.resolveColors(f.def, stage) : f.def.colors;
    const auraCfg = reg ? reg.resolveAura(f.def, stage) : (f.def.appearance && f.def.appearance.aura);
    if (window.CharacterParts && window.CharacterParts.drawAuraStyle) {
      window.CharacterParts.drawAuraStyle(ctx, f, col, auraCfg, time, intensity);
      return;
    }
    const h = 132 + intensity * 34;
    const w = 44 + intensity * 26;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const phase = time * (9 + i * 2.5) + i * 2.1;
      const sway = Math.sin(phase) * (8 + i * 4);
      const grad = ctx.createRadialGradient(sway * 0.4, -58, 6, sway, -60, h * (0.62 + i * 0.1));
      grad.addColorStop(0, f.overdrive ? col.secondary : col.primary);
      grad.addColorStop(0.5, col.aura);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = (0.28 + intensity * 0.28) * (1 - i * 0.2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(sway * 0.3, -58, w + i * 10, h * 0.56 + Math.cos(phase) * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHeroExtras(ctx, f, pose, time, scale) {
    const reg = window.CharacterRegistry;
    const stage = f.stage || 0;
    const col = reg ? reg.resolveColors(f.def, stage) : f.def.colors;
    const ev = reg ? reg.getEvolution(f.def, stage) : null;
    const wave = Math.sin(time * 11 + f.slot) * 8;
    ctx.save();
    ctx.scale(scale, scale);

    if (f.def.silhouette === "solar") {
      // Solar flame crown spikes
      ctx.fillStyle = f.overdrive ? "#fff3b0" : col.primary;
      ctx.beginPath();
      ctx.moveTo(pose.headX - 8, pose.headY - 10);
      ctx.lineTo(pose.headX - 18, pose.headY - 28 + wave * 0.25);
      ctx.lineTo(pose.headX - 2, pose.headY - 17);
      ctx.lineTo(pose.headX - 4, pose.headY - 34);
      ctx.lineTo(pose.headX + 6, pose.headY - 18);
      ctx.lineTo(pose.headX + 16, pose.headY - 26 - wave * 0.2);
      ctx.lineTo(pose.headX + 10, pose.headY - 9);
      ctx.closePath();
      ctx.fill();

      // Flowing solar sash
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.hipX - 4, pose.hipY);
      ctx.quadraticCurveTo(pose.hipX - 26, pose.hipY + 8 + wave * 0.4, pose.hipX - 44, pose.hipY + 20 + wave);
      ctx.stroke();
    } else if (f.def.silhouette === "storm") {
      // Twin lightning antennae
      ctx.strokeStyle = f.overdrive ? "#ffffff" : col.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pose.headX - 6, pose.headY - 10);
      ctx.lineTo(pose.headX - 22, pose.headY - 24);
      ctx.lineTo(pose.headX - 14, pose.headY - 28);
      ctx.lineTo(pose.headX - 30, pose.headY - 40 + wave * 0.3);
      ctx.stroke();

      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 6, pose.shoulderY);
      ctx.quadraticCurveTo(pose.shoulderX - 24, pose.shoulderY + 18, pose.shoulderX - 40, pose.shoulderY + 12 + wave);
      ctx.stroke();
    } else if (f.def.silhouette === "titan") {
      // Armored shoulder pauldrons & horns
      ctx.fillStyle = col.primary;
      ctx.strokeStyle = "#201028";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pose.shoulderX - 8, pose.shoulderY + 2, 13, Math.PI * 0.7, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pose.shoulderX + 10, pose.shoulderY + 2, 12, Math.PI * 0.9, Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();

      // Horn crest
      ctx.fillStyle = col.secondary;
      ctx.beginPath();
      ctx.moveTo(pose.headX - 4, pose.headY - 10);
      ctx.lineTo(pose.headX - 14, pose.headY - 28);
      ctx.lineTo(pose.headX + 4, pose.headY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pose.headX + 6, pose.headY - 10);
      ctx.lineTo(pose.headX + 18, pose.headY - 26);
      ctx.lineTo(pose.headX + 12, pose.headY - 8);
      ctx.closePath();
      ctx.fill();
    } else if (f.def.silhouette === "wraith") {
      // Floating crescent halo
      ctx.save();
      ctx.strokeStyle = f.overdrive ? "#ecfdf5" : col.primary;
      ctx.lineWidth = 4;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(pose.shoulderX - 10, pose.headY - 4, 24, Math.PI * 0.55, Math.PI * 1.55);
      ctx.stroke();
      ctx.restore();

      // Dual phantom scarf tails
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 2, pose.shoulderY - 4);
      ctx.quadraticCurveTo(pose.shoulderX - 26, pose.shoulderY + wave * 0.5, pose.shoulderX - 52, pose.shoulderY + 14 + wave);
      ctx.stroke();
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 2, pose.shoulderY - 2);
      ctx.quadraticCurveTo(pose.shoulderX - 22, pose.shoulderY - 10 - wave * 0.4, pose.shoulderX - 44, pose.shoulderY - 2 + wave * 0.6);
      ctx.stroke();
    }

    ctx.restore();

    // Modular character parts (back layer) & evolution extraParts
    if (window.CharacterParts && window.CharacterParts.drawBackLayer && f.def.appearance) {
      if (f.def.silhouette === "modular") {
        window.CharacterParts.drawBackLayer(ctx, f, pose, time, scale, col, ev);
      } else if (ev && Array.isArray(ev.extraParts) && ev.extraParts.length > 0) {
        const temp = { def: { appearance: { accessories: [], outfit: null, weapons: [], hair: null, proportions: f.def.appearance.proportions } } };
        window.CharacterParts.drawBackLayer(ctx, temp, pose, time, scale, col, ev);
      }
    }
  }

  function drawFighter(ctx, f, time, options = {}) {
    const isAfterimage = !!options.afterimage;
    const reg = window.CharacterRegistry;
    const stage = f.stage || 0;
    const props = (f.def.appearance && f.def.appearance.proportions) || { scale: 1.0, limbW: 9, torsoW: 13, headR: 13 };
    const ev = reg ? reg.getEvolution(f.def, stage) : null;
    const scale = (props.scale || 1.0) * (options.scale || 1.0);
    const col = reg ? reg.resolveColors(f.def, stage) : f.def.colors;
    const pose = options.pose || getPose(f, time);

    ctx.save();
    ctx.translate(f.x, f.y);

    // Ground shadow
    if (!isAfterimage && !options.noShadow) {
      const alt = Math.max(0, GROUND_Y - f.y);
      const s = clamp(1 - alt / 420, 0.25, 1);
      ctx.fillStyle = `rgba(0,0,0,${0.42 * s})`;
      ctx.beginPath();
      ctx.ellipse(0, alt + 2, 34 * s * scale, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aura behind body
    if (!isAfterimage && (f.state === "charge" || f.overdrive || stage > 0 || f.state === "ult" || f.state === "transform")) {
      const intensity = f.state === "ult" || f.state === "transform" ? 1.3 : stage >= 2 ? 1.15 : f.state === "charge" ? 1.0 : 0.72;
      drawAura(ctx, f, time, intensity);
    }

    ctx.scale(f.facing, 1);

    if (isAfterimage) {
      ctx.globalAlpha = options.alpha ?? 0.35;
    }

    if (f.def.rig && window.FighterRigs.draw(ctx, f, pose, time, scale)) {
      ctx.restore();
      return;
    }
    const bodyColor = isAfterimage ? col.primary : (f.flashTimer > 0 ? "#ffffff" : col.body);
    const outlineColor = isAfterimage ? null : (stage >= 2 ? "#ffffff" : f.overdrive ? "#fff7cc" : col.outline);
    const limbW = (props.limbW || 9) * scale;
    const torsoW = (props.torsoW || 13) * scale;
    const headR = (props.headR || 13) * scale;

    // Hero silhouette extras (behind torso)
    if (!isAfterimage) {
      drawHeroExtras(ctx, f, pose, time, scale);
    }

    // Apply scale to pose coords
    const px = (k) => pose[k] * scale;

    // Back arm & back leg
    drawLimb(ctx, px("shoulderX"), px("shoulderY"), px("lElbowX"), px("lElbowY"), limbW * 0.9, bodyColor, outlineColor);
    drawLimb(ctx, px("lElbowX"), px("lElbowY"), px("lHandX"), px("lHandY"), limbW * 0.85, bodyColor, outlineColor);
    drawLimb(ctx, px("hipX"), px("hipY"), px("lKneeX"), px("lKneeY"), limbW, bodyColor, outlineColor);
    drawLimb(ctx, px("lKneeX"), px("lKneeY"), px("lFootX"), px("lFootY"), limbW * 0.92, bodyColor, outlineColor);

    // Torso
    drawLimb(ctx, px("hipX"), px("hipY"), px("shoulderX"), px("shoulderY"), torsoW, bodyColor, outlineColor);

    // Front leg & front arm
    drawLimb(ctx, px("hipX"), px("hipY"), px("rKneeX"), px("rKneeY"), limbW, bodyColor, outlineColor);
    drawLimb(ctx, px("rKneeX"), px("rKneeY"), px("rFootX"), px("rFootY"), limbW * 0.92, bodyColor, outlineColor);
    drawLimb(ctx, px("shoulderX"), px("shoulderY"), px("rElbowX"), px("rElbowY"), limbW * 0.92, bodyColor, outlineColor);
    drawLimb(ctx, px("rElbowX"), px("rElbowY"), px("rHandX"), px("rHandY"), limbW * 0.88, bodyColor, outlineColor);

    // Head
    ctx.beginPath();
    ctx.arc(px("headX"), px("headY"), headR, 0, Math.PI * 2);
    if (outlineColor) {
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = bodyColor;
    ctx.fill();

    // Glowing fighter eyes
    if (!isAfterimage && f.state !== "ko") {
      if (window.CharacterParts && window.CharacterParts.drawEyes) {
        const eyeStyle = (f.def.appearance && f.def.appearance.eyeStyle) || "sharp";
        window.CharacterParts.drawEyes(ctx, eyeStyle, px("headX"), px("headY"), scale, col, f.overdrive || stage > 0);
      }
      ctx.save();
      // Subtle glowing hand charge when Ultimate is ready (>=65 energy)
      if ((f.energy || 0) >= 65 || f.state === "charge" || f.state === "ult") {
        const pulse = 5 + Math.sin(time * 22) * 2.2;
        ctx.fillStyle = f.overdrive ? "#ffffff" : col.secondary;
        ctx.shadowColor = col.primary;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(px("rHandX"), px("rHandY"), pulse, 0, Math.PI * 2);
        ctx.fill();
        if (f.state === "charge" || f.state === "ult") {
          ctx.beginPath();
          ctx.arc(px("lHandX"), px("lHandY"), pulse * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Modular character parts (front layer: hair, headgear, outfit trim, scars, weapons)
    if (!isAfterimage && window.CharacterParts && window.CharacterParts.drawFrontLayer && f.def.silhouette === "modular") {
      window.CharacterParts.drawFrontLayer(ctx, f, pose, time, scale, col, ev);
    }

    // Ground charge energy ring
    if (!isAfterimage && f.state === "charge") {
      ctx.save();
      const alt = Math.max(0, GROUND_Y - f.y);
      const r = 42 + Math.sin(time * 26) * 8;
      ctx.strokeStyle = col.secondary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, alt, r, r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Melee motion smear
    if (!isAfterimage && pose.smear) {
      ctx.save();
      ctx.strokeStyle = f.overdrive ? "#fff7cc" : col.secondary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 18;
      ctx.lineCap = "round";
      if (pose.smear.type === "slash") {
        ctx.lineWidth = 10;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(pose.smear.x1 * scale, pose.smear.y1 * scale);
        ctx.lineTo(pose.smear.x2 * scale, pose.smear.y2 * scale);
        ctx.stroke();
      } else if (pose.smear.type === "arc") {
        ctx.lineWidth = pose.smear.heavy ? 18 : 11;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.arc(pose.smear.cx * scale, pose.smear.cy * scale, pose.smear.r * scale, pose.smear.a1, pose.smear.a2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Guard Shield
    if (!isAfterimage && f.state === "block") {
      ctx.save();
      const pulse = 1 + Math.sin(time * 18) * 0.05;
      ctx.strokeStyle = col.secondary;
      ctx.fillStyle = col.aura.replace(/[\d.]+\)$/, "0.18)");
      ctx.lineWidth = 3;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const hx = 28 + Math.cos(ang) * 34 * pulse;
        const hy = -68 + Math.sin(ang) * 44 * pulse;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawArena(ctx, arena, time) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, arena.skyTop);
    sky.addColorStop(0.55, arena.skyMid);
    sky.addColorStop(1, arena.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(-200, -200, WORLD_WIDTH + 400, GROUND_Y + 260);

    // Sun / Core / Celestial disc
    ctx.save();
    if (arena.id === "spire") {
      const sunGrad = ctx.createRadialGradient(640, 270, 24, 640, 270, 260);
      sunGrad.addColorStop(0, "#fff8d6");
      sunGrad.addColorStop(0.28, arena.sunColor);
      sunGrad.addColorStop(0.5, "rgba(255, 130, 60, 0.25)");
      sunGrad.addColorStop(1, "rgba(255, 120, 40, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(640, 270, 260, 0, Math.PI * 2);
      ctx.fill();

      // Sun eclipse ring detail
      ctx.strokeStyle = "rgba(255, 224, 153, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(640, 270, 148 + Math.sin(time * 0.9) * 4, 0, Math.PI * 2);
      ctx.stroke();

      // Sculpted craggy monolith spires with warm sunlit rim highlights
      const spires = [
        { x: 145, top: 245, w: 96, lean: -14 },
        { x: 375, top: 350, w: 112, lean: 10 },
        { x: 910, top: 325, w: 108, lean: -12 },
        { x: 1120, top: 220, w: 104, lean: 16 },
      ];
      for (const s of spires) {
        ctx.fillStyle = "rgba(32, 14, 34, 0.78)";
        ctx.beginPath();
        ctx.moveTo(s.x - s.w * 0.55, GROUND_Y);
        ctx.lineTo(s.x - s.w * 0.34 + s.lean, s.top + 38);
        ctx.lineTo(s.x + s.lean * 0.6, s.top);
        ctx.lineTo(s.x + s.w * 0.36 + s.lean * 0.4, s.top + 46);
        ctx.lineTo(s.x + s.w * 0.6, GROUND_Y);
        ctx.closePath();
        ctx.fill();

        // Warm rim glow facing center sun
        const rimSide = s.x < 640 ? 1 : -1;
        ctx.strokeStyle = "rgba(255, 168, 92, 0.34)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(s.x + s.lean * 0.6, s.top);
        ctx.lineTo(s.x + rimSide * (s.w * 0.36) + s.lean * 0.4, s.top + 46);
        ctx.lineTo(s.x + rimSide * (s.w * 0.58), GROUND_Y);
        ctx.stroke();
      }

      // Layered distant ridges + horizon mist
      ctx.fillStyle = "rgba(20, 9, 24, 0.88)";
      ctx.beginPath();
      ctx.moveTo(-120, GROUND_Y);
      ctx.lineTo(140, 480); ctx.lineTo(310, 520); ctx.lineTo(480, 465);
      ctx.lineTo(640, 435); ctx.lineTo(800, 470); ctx.lineTo(960, 515);
      ctx.lineTo(1140, 460); ctx.lineTo(WORLD_WIDTH + 120, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      const mist = ctx.createLinearGradient(0, GROUND_Y - 120, 0, GROUND_Y);
      mist.addColorStop(0, "rgba(255, 138, 61, 0)");
      mist.addColorStop(1, "rgba(255, 138, 61, 0.22)");
      ctx.fillStyle = mist;
      ctx.fillRect(-120, GROUND_Y - 120, WORLD_WIDTH + 240, 120);
    } else if (arena.id === "foundry") {
      // Cyber skyline
      const glow = ctx.createRadialGradient(640, 340, 20, 640, 340, 440);
      glow.addColorStop(0, "rgba(0, 217, 255, 0.28)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, WORLD_WIDTH, GROUND_Y);

      ctx.fillStyle = "rgba(6, 14, 28, 0.92)";
      const buildings = [
        [20, 300, 110], [150, 210, 86], [260, 340, 120], [420, 260, 74],
        [520, 380, 130], [700, 250, 90], [820, 310, 110], [960, 190, 95], [1080, 290, 140],
      ];
      for (const [bx, by, bw] of buildings) {
        ctx.fillRect(bx, by, bw, GROUND_Y - by);
        ctx.fillStyle = "rgba(0, 217, 255, 0.28)";
        for (let wy = by + 22; wy < GROUND_Y - 30; wy += 28) {
          ctx.fillRect(bx + 12, wy, bw - 24, 4);
        }
        // Rooftop beacon
        ctx.fillStyle = Math.sin(time * 4 + bx) > 0 ? "#ff476e" : "#38d6ff";
        ctx.fillRect(bx + bw * 0.5 - 3, by - 14, 6, 6);
        ctx.fillStyle = "rgba(6, 14, 28, 0.92)";
      }
      // Elevated sky-bridge gantry
      ctx.fillStyle = "rgba(10, 28, 52, 0.85)";
      ctx.fillRect(0, 390, WORLD_WIDTH, 10);
      ctx.strokeStyle = "rgba(0, 217, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 400); ctx.lineTo(WORLD_WIDTH, 400);
      ctx.stroke();
    } else {
      // Astral Sanctum: aurora ribbons + ring halo
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 1 ? "rgba(167, 243, 208, 0.24)" : "rgba(52, 211, 153, 0.16)";
        ctx.lineWidth = 34;
        ctx.beginPath();
        for (let x = -40; x <= WORLD_WIDTH + 40; x += 40) {
          const y = 170 + i * 58 + Math.sin(x * 0.005 + time * 0.7 + i) * 44;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(167, 243, 208, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(640, 270, 120, 0, Math.PI * 2);
      ctx.stroke();
      // Floating sanctum crystals
      for (let i = 0; i < 5; i++) {
        const cx = 170 + i * 235;
        const cy = 360 + Math.sin(time * 1.4 + i * 1.3) * 18;
        ctx.fillStyle = "rgba(16, 46, 52, 0.85)";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 36);
        ctx.lineTo(cx + 22, cy);
        ctx.lineTo(cx, cy + 48);
        ctx.lineTo(cx - 22, cy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();

    // Arena Floor
    const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, WORLD_HEIGHT + 160);
    floorGrad.addColorStop(0, arena.groundTop);
    floorGrad.addColorStop(1, arena.groundSide);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-200, GROUND_Y, WORLD_WIDTH + 400, WORLD_HEIGHT - GROUND_Y + 260);

    // Perspective floor grid lines
    ctx.save();
    ctx.strokeStyle = arena.accent;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 1.5;
    for (let x = -120; x <= WORLD_WIDTH + 120; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(640 + (x - 640) * 1.45, GROUND_Y + 180);
      ctx.stroke();
    }
    for (let row = 1; row <= 4; row++) {
      const gy = GROUND_Y + row * row * 9;
      ctx.beginPath();
      ctx.moveTo(-200, gy);
      ctx.lineTo(WORLD_WIDTH + 200, gy);
      ctx.stroke();
    }
    // Glowing arena horizon trim
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 3;
    ctx.shadowColor = arena.accent;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(STAGE_LEFT - 20, GROUND_Y);
    ctx.lineTo(STAGE_RIGHT + 20, GROUND_Y);
    ctx.stroke();
    ctx.restore();

    // Subtle edge boundary pylons
    for (const bx of [STAGE_LEFT - 18, STAGE_RIGHT + 18]) {
      ctx.save();
      ctx.fillStyle = arena.accent;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(bx - 3, GROUND_Y - 120, 6, 120);
      ctx.restore();
    }
  }

  function drawProjectile(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const col = p.colors;

    if (p.kind === "wave") {
      if (p.crossed) {
        SwordRig.cross(ctx,Math.sign(p.vx));
        ctx.restore();
        return;
      }
      // Crescent energy / wind slash wave
      const dir = Math.sign(p.vx) || 1;
      ctx.scale(dir, 1);
      ctx.strokeStyle = col.primary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 22;
      ctx.lineWidth = p.radius * 0.55;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(-p.radius * 0.5, 0, p.radius * 1.15, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = p.radius * 0.24;
      ctx.beginPath();
      ctx.arc(-p.radius * 0.45, 0, p.radius * 1.1, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
    } else if (p.kind === "boomerang") {
      ctx.rotate(time * 24);
      ctx.strokeStyle = col.primary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.65, Math.PI * 0.3, Math.PI * 1.8);
      ctx.stroke();
    } else if (p.kind === "bolt") {
      const ang = Math.atan2(p.vy, p.vx);
      ctx.rotate(ang);
      ctx.fillStyle = col.secondary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(p.radius * 1.8, 0);
      ctx.lineTo(-p.radius, -p.radius * 0.55);
      ctx.lineTo(-p.radius * 0.4, 0);
      ctx.lineTo(-p.radius, p.radius * 0.55);
      ctx.closePath();
      ctx.fill();
    } else {
      // Energy orb / quake boulder
      const grad = ctx.createRadialGradient(0, 0, p.radius * 0.2, 0, 0, p.radius * 1.5);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.38, col.secondary);
      grad.addColorStop(0.68, col.primary);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Tail streak
      const dir = Math.sign(p.vx) || 1;
      ctx.strokeStyle = col.primary;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = p.radius * 0.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-dir * p.radius * 2.1, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBeam(ctx, b, time) {
    ctx.save();
    const x1 = b.originX;
    const x2 = b.endX;
    const y = b.y;
    const w = b.thickness * (0.9 + Math.sin(time * 52) * 0.14);
    const minX = Math.min(x1, x2);
    const len = Math.abs(x2 - x1);

    // Outer glow ribbon
    ctx.shadowColor = b.colors.beamOuter;
    ctx.shadowBlur = 32;
    ctx.fillStyle = b.colors.beamOuter;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(minX, y - w * 0.5, len, w);

    // Inner bright core
    ctx.shadowBlur = 12;
    ctx.fillStyle = b.colors.beamCore;
    ctx.globalAlpha = 0.98;
    ctx.fillRect(minX, y - w * 0.24, len, w * 0.48);

    // Origin flare sphere
    const flareR = w * (0.85 + Math.sin(time * 40) * 0.15);
    const og = ctx.createRadialGradient(x1, y, 4, x1, y, flareR);
    og.addColorStop(0, "#ffffff");
    og.addColorStop(0.5, b.colors.beamOuter);
    og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(x1, y, flareR, 0, Math.PI * 2);
    ctx.fill();

    // Tip explosion flare
    const tg = ctx.createRadialGradient(x2, y, 6, x2, y, flareR * 1.15);
    tg.addColorStop(0, "#ffffff");
    tg.addColorStop(0.55, b.colors.beamOuter);
    tg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(x2, y, flareR * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Spiral energy rings along beam
    ctx.strokeStyle = "#ffffff";
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    const step = 110;
    const offset = ((time * 900) % step) * (b.dir);
    for (let d = 0; d < len; d += step) {
      const rx = x1 + b.dir * d + offset * 0.3;
      if ((b.dir > 0 && rx < x2) || (b.dir < 0 && rx > x2)) {
        ctx.beginPath();
        ctx.ellipse(rx, y, 10, w * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawEffect(ctx, fx) {
    ctx.save();
    const p = 1 - fx.life / fx.maxLife;
    if (fx.kind === "ring") {
      const r = lerp(fx.rStart, fx.rEnd, p);
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = Math.max(1, (1 - p) * (fx.width || 8));
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === "pillar") {
      ctx.globalAlpha = Math.max(0, 1 - p * 1.05);
      const w = fx.width * (1 - p * 0.45);
      const grad = ctx.createLinearGradient(fx.x - w * 0.5, 0, fx.x + w * 0.5, 0);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.25, fx.color);
      grad.addColorStop(0.5, "#ffffff");
      grad.addColorStop(0.75, fx.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(fx.x - w * 0.5, -140, w, GROUND_Y + 150);
    } else if (fx.kind === "nova") {
      const r = lerp(24, fx.radius, Math.pow(p, 0.55));
      const g = ctx.createRadialGradient(fx.x, fx.y, r * 0.1, fx.x, fx.y, r);
      g.addColorStop(0, `rgba(255,255,255,${(1 - p) * 0.95})`);
      g.addColorStop(0.45, fx.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === "spark") {
      const ang = Math.atan2(fx.vy, fx.vx);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = Math.max(1.5, (1 - p) * 3.5);
      ctx.lineCap = "round";
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(fx.x, fx.y);
      ctx.lineTo(fx.x - Math.cos(ang) * fx.len * (1 - p * 0.4), fx.y - Math.sin(ang) * fx.len * (1 - p * 0.4));
      ctx.stroke();
    } else if (fx.kind === "text") {
      ctx.globalAlpha = Math.min(1, (fx.life / fx.maxLife) * 2.2);
      ctx.font = `900 ${fx.size || 24}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(fx.text, fx.x, fx.y);
      ctx.fillStyle = fx.color || "#ffffff";
      ctx.fillText(fx.text, fx.x, fx.y);
    }
    ctx.restore();
  }

  function renderWorld(ctx, w, h, state) {
    ctx.save();
    ctx.fillStyle = "#06080f";
    ctx.fillRect(0, 0, w, h);

    // Base fit scale keeping WORLD_WIDTH x WORLD_HEIGHT visible
    const baseScale = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    const zoom = baseScale * state.cam.zoom;

    ctx.translate(w * 0.5 + state.cam.shakeX, h * 0.5 + state.cam.shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-state.cam.x, -state.cam.y);

    drawArena(ctx, state.arena, state.time);

    // Ambient stage particles
    for (const ap of state.ambient) {
      ctx.save();
      ctx.fillStyle = ap.color;
      ctx.globalAlpha = ap.alpha;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y, ap.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Afterimages
    for (const img of state.afterimages) {
      drawFighter(ctx, img, state.time, { afterimage: true, pose: img.pose, alpha: img.alpha, noShadow: true });
    }

    // Fighters
    for (const f of state.fighters) {
      drawFighter(ctx, f, state.time);
    }

    // Beams
    for (const b of state.beams) {
      drawBeam(ctx, b, state.time);
    }

    // Beam Clash Sphere
    if (state.clash) {
      const cx = state.clash.x;
      const cy = state.clash.y;
      const r = 56 + Math.sin(state.time * 48) * 14;
      ctx.save();
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r * 1.9);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.35, "#fff3b0");
      g.addColorStop(0.65, "rgba(255, 136, 0, 0.7)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Projectiles
    for (const p of state.projectiles) {
      drawProjectile(ctx, p, state.time);
    }

    // Particles
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = pt.glow ? 10 : 0;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle ground glow reflection under beams & orbs
    for (const b of state.beams) {
      const minX = Math.min(b.originX, b.endX);
      const len = Math.abs(b.endX - b.originX);
      const gg = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 60);
      gg.addColorStop(0, b.colors.beamOuter);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = gg;
      ctx.fillRect(minX, GROUND_Y, len, 60);
      ctx.restore();
    }

    // Ring / Pillar / Nova / Spark / Floating Text Effects
    for (const fx of state.effects) {
      drawEffect(ctx, fx);
    }

    ctx.restore();

    // Anime-style radial speed lines during Beam Clash, Ultimates, or heavy flash
    const highAction = !!state.clash || state.beams.length > 0 || state.screenFlash > 0.25;
    if (highAction) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 250, 235, 0.22)";
      ctx.lineWidth = 2;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const outer = Math.hypot(cx, cy);
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + Math.sin(state.time * 18 + i) * 0.08;
        const inner = outer * (0.58 + ((i * 37 + state.time * 40) % 10) * 0.025);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
        ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle flash overlay on heavy KO/Overdrive
    if (state.screenFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 250, 230, ${state.screenFlash * 0.5})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (state.shot) Techniques.render(ctx, w, h, state, drawFighter);
  }

  const previews = new WeakMap();
  const selections = new WeakMap();
  function previewMove(canvas, def, move) {
    previews.set(canvas, {def,move,start:performance.now()/1000});
  }

  function drawPreview(canvas, fighterDef, time, stage = 0) {
    if (!canvas || !fighterDef) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const col = window.CharacterRegistry ? window.CharacterRegistry.resolveColors(fighterDef, stage) : fighterDef.colors;
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.58, 8, w * 0.5, h * 0.58, 92);
    glow.addColorStop(0, col.aura);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const dummy = {
      def: fighterDef,
      slot: 0,
      x: w * 0.5,
      y: h * 0.84,
      facing: 1,
      vy: 0,
      state: "idle",
      stateTime: time,
      stage,
      overdrive: stage > 0,
      flashTimer: 0,
    };
    const selected=selections.get(canvas);
    if (!selected || selected.def !== fighterDef || selected.stage !== stage) {
      selections.set(canvas,{def:fighterDef,stage,start:time});
      previews.delete(canvas);
    } else {
      dummy.salute = time-selected.start < .65;
    }
    const example = previews.get(canvas);
    const age = example ? Math.max(0,time-example.start) : 0;
    if (example && example.def===fighterDef && age<1.85) {
      const m = example.move;
      dummy.preview = true;
      dummy.state = m.cinematic ? "ult" : "special";
      dummy.stateTime = age * .75;
      dummy.activeSpecialDef = dummy.activeUltDef = m;
      dummy.strikeLimit = 134;
      dummy.x=w*.28;
      if (m.cinematic) dummy.shotPose = {pull:Math.min(1,age*1.4),drive:Math.min(1,Math.max(0,(age-.85)*6)),hit:0};
      drawFighter(ctx,dummy,time,{noShadow:true,scale:m.cinematic ? .68 : .94});
    } else {
      if (example) previews.delete(canvas);
      drawFighter(ctx, dummy, time, { noShadow: true, scale: 1.08 });
    }
  }

  function renderPortrait(el, fighterDef, stage = 0) {
    if (!el || !fighterDef) return;
    const col = window.CharacterRegistry ? window.CharacterRegistry.resolveColors(fighterDef, stage) : fighterDef.colors;
    el.style.borderColor = col.outline;
    el.style.background = `radial-gradient(circle at 38% 35%, ${col.primary}, #090d18 78%)`;
    if (window.CharacterParts && window.CharacterParts.renderPortraitSvg) {
      el.innerHTML = window.CharacterParts.renderPortraitSvg(fighterDef, stage);
      return;
    }
    el.innerHTML = `<svg viewBox="0 0 40 40" width="100%" height="100%">
      <circle cx="20" cy="17" r="8.5" fill="${col.body}" stroke="${col.outline}" stroke-width="2.2"/>
      <path d="M18 15 L26 13.5 L24 18 Z" fill="${col.eye}"/>
      <path d="M12 36 Q20 24 28 36" fill="${col.body}" stroke="${col.outline}" stroke-width="2"/>
    </svg>`;
  }

  return {
    getPose,
    renderWorld,
    drawPreview,
    previewMove,
    renderPortrait,
  };
})();
