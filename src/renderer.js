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
    const hiroArmed = f.def && f.def.silhouette === "hiro" && (f.stage || 0) >= 1;
    let p = {
      hipX: 0, hipY: -48 + breathe * 0.4,
      shoulderX: 6, shoulderY: -86 + breathe,
      headX: 10, headY: -108 + breathe,
      lElbowX: -12, lElbowY: -72, lHandX: 10, lHandY: -66 + breathe * 0.6,
      rElbowX: hiroArmed ? 22 : 20, rElbowY: hiroArmed ? -68 : -70,
      rHandX: hiroArmed ? 38 : 34, rHandY: hiroArmed ? -72 + breathe * 0.4 : -78 + breathe * 0.4,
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
    } else if (state === "speed" || (state === "dash" && (f.invulnTimer ?? 1) > 0)) {
      p.hipX = -6; p.hipY = -46;
      p.shoulderX = 28; p.shoulderY = -74;
      p.headX = 42; p.headY = -90;
      p.lElbowX = 4; p.lElbowY = -64; p.lHandX = -28; p.lHandY = -56;
      p.rElbowX = 10; p.rElbowY = -62; p.rHandX = -22; p.rHandY = -48;
      p.lKneeX = -26; p.lKneeY = -30; p.lFootX = -52; p.lFootY = -18;
      p.rKneeX = -6; p.rKneeY = -28; p.rFootX = -28; p.rFootY = -8;
    } else if (state === "dash") {
      // Plant the lead foot and brake during the vulnerable exit.
      p.hipY = -37; p.shoulderY = -69; p.headY = -91;
      p.lKneeX = -21; p.rKneeX = 27; p.rFootX = 36; p.lFootX = -31;
      p.rHandX = 38; p.rHandY = -54; p.lHandX = -18; p.lHandY = -47;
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
      const step = hiroArmed
        ? (f.comboStep % 3)
        : (poseKey === "slash_h" ? 0
          : poseKey === "slash_up" || poseKey === "slash_arc" ? 1
          : poseKey === "finisher_kick" || poseKey === "heavy_slash" ? 2
          : (move && move.heavy ? 2 : (f.comboStep % 3)));
      const progress = move ? clamp(t / (move.startup + move.active + move.recovery), 0, 1) : 0.4;
      const strike = move && t >= move.startup && t <= move.startup + move.active + 0.05;
      if (hiroArmed) {
        // HIRO sword-based combat choreography (only active in Awakened/Apex when sword is equipped)
        const apexBoost = (f.stage || 0) >= 2;
        if (step === 0) {
          // Crisp forward horizontal blade draw
          p.shoulderX = strike ? 26 : -6; p.shoulderY = -84;
          p.headX = strike ? 30 : -2; p.headY = -106;
          p.lElbowX = -16; p.lElbowY = -70; p.lHandX = -24; p.lHandY = -58;
          p.rElbowX = strike ? 50 : -12; p.rElbowY = strike ? -78 : -72;
          p.rHandX = strike ? 82 : -18; p.rHandY = strike ? -74 : -64;
          p.lFootX = -26; p.rFootX = 28;
          if (strike) p.smear = { type: "slash", x1: 10, y1: -80, x2: apexBoost ? 142 : 118, y2: -74, r: 42 };
        } else if (step === 1) {
          // Sweeping upward golden arc cut
          p.shoulderX = strike ? 22 : 0; p.shoulderY = -82;
          p.headX = strike ? 26 : 4; p.headY = -104;
          p.lElbowX = -16; p.lElbowY = -72; p.lHandX = -22; p.lHandY = -56;
          p.rElbowX = strike ? 46 : 6; p.rElbowY = strike ? -96 : -54;
          p.rHandX = strike ? 72 : 20; p.rHandY = strike ? -122 : -44;
          p.lFootX = -24; p.rFootX = 30;
          if (strike) p.smear = { type: "arc", cx: 28, cy: -74, r: apexBoost ? 92 : 76, a1: -1.75, a2: 0.6, heavy: apexBoost };
        } else {
          // Heavy leaping/diagonal golden cleave finisher
          p.shoulderX = strike ? 28 : -10; p.shoulderY = -82;
          p.headX = strike ? 32 : -12; p.headY = -104;
          p.lElbowX = -22; p.lElbowY = -74; p.lHandX = -34; p.lHandY = -58;
          p.rElbowX = strike ? 52 : -14; p.rElbowY = strike ? -72 : -112;
          p.rHandX = strike ? 86 : -26; p.rHandY = strike ? -48 : -128;
          p.lFootX = -30; p.rFootX = 34;
          if (strike || (progress > 0.3 && progress < 0.78)) {
            p.smear = { type: "arc", cx: 26, cy: -72, r: apexBoost ? 108 : 90, a1: -1.5, a2: 0.8, heavy: true };
          }
        }
      } else if (poseKey === "heavy_slash") {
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

    // Blend the body before rig adaptation so hands, weapons and trails stay together.
    if (state === "attack" && f.activeMove) {
      const m = f.activeMove;
      const wind = clamp(t / m.startup, 0, 1);
      const exit = clamp((t - m.startup - m.active) / m.recovery, 0, 1);
      const load = Math.sin(Math.PI * wind) * (f.normalKind === "heavy" ? 1 : .35);
      const relax = exit * exit * (3 - 2 * exit);
      p.hipX -= load*6; p.hipY += load*6;
      p.shoulderX -= load*8; p.shoulderY += load*7;
      p.headX -= load*7; p.headY += load*6;
      p.rKneeX += load*6; p.lFootX -= load*5;
      if (relax > 0 && !f.def.rig) {
        const rest = getPose({...f, state:"idle"}, time);
        for (const k of Object.keys(p)) {
          if (typeof p[k] === "number") p[k] += (rest[k] - p[k]) * relax;
        }
      }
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
    // Six Paths Sage Mode, Kurama Mode & Sasuke CM2 draw their own clean bespoke halos inside their rigs
    if (f.def.rig === "wind_clone" && (stage === 1 || stage === 2)) return;
    if (f.def.rig === "lightning_blade" && stage === 1) return;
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

    if (f.def.silhouette === "crimson_knight") {
      // IGNIS — Crimson Shadow Knight (deep crimson cloak, sweeping plume, dark knight pauldrons & tassets)
      const vxDrag = clamp(Math.abs(f.vx || 0) * 0.04, 0, 22);
      const vyLift = clamp((f.vy || 0) * -0.025, -14, 16);
      const cloakLen = stage >= 2 ? 78 : stage >= 1 ? 68 : 56;
      // Billowing dark crimson shadow cloak
      ctx.fillStyle = stage >= 2 ? "#4a0814" : "#22070d";
      ctx.strokeStyle = stage >= 1 ? col.secondary : col.outline;
      ctx.lineWidth = stage >= 2 ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX + 2, pose.shoulderY - 6);
      ctx.quadraticCurveTo(pose.shoulderX - 24 - vxDrag * 0.5, pose.hipY - 4 + vyLift * 0.4 + wave * 0.3, pose.hipX - cloakLen - vxDrag, pose.hipY + 26 + vyLift + wave);
      ctx.lineTo(pose.hipX - cloakLen * 0.72 - vxDrag * 0.7, pose.hipY + 12 + vyLift * 0.6 + wave * 0.4);
      ctx.lineTo(pose.hipX - cloakLen * 0.52 - vxDrag * 0.4, pose.hipY + 34 + vyLift + wave * 0.75);
      ctx.lineTo(pose.hipX - 22, pose.hipY + 20 + wave * 0.35);
      ctx.lineTo(pose.shoulderX - 6, pose.shoulderY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sweeping crimson knight helmet plume
      const plumeLen = stage >= 2 ? 62 : stage >= 1 ? 52 : 42;
      ctx.fillStyle = stage >= 2 ? "#ff2a4b" : col.primary;
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pose.headX - 2, pose.headY - 12);
      ctx.quadraticCurveTo(pose.headX - 20 - vxDrag * 0.3, pose.headY - 36 + wave * 0.3, pose.headX - plumeLen - vxDrag * 0.5, pose.headY - 16 + wave * 0.9);
      ctx.quadraticCurveTo(pose.headX - 22, pose.headY - 18 + wave * 0.4, pose.headX - 10, pose.headY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Awakened/Apex crimson knight halo arc behind helm
      if (stage >= 1) {
        ctx.save();
        ctx.strokeStyle = stage >= 2 ? "#ffd1d9" : col.secondary;
        ctx.shadowColor = col.eye;
        ctx.shadowBlur = stage >= 2 ? 18 : 12;
        ctx.lineWidth = stage >= 2 ? 3.5 : 2.5;
        ctx.beginPath();
        ctx.arc(pose.headX - 2, pose.headY - 2, stage >= 2 ? 28 : 23, Math.PI * 0.65, Math.PI * 1.95);
        ctx.stroke();
        ctx.restore();
      }
      // Subtle dark knight pauldrons behind shoulder line
      ctx.fillStyle = "#1b0b10";
      ctx.strokeStyle = col.outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 18, pose.shoulderY + 6);
      ctx.lineTo(pose.shoulderX - 10, pose.shoulderY - 10);
      ctx.lineTo(pose.shoulderX + 6, pose.shoulderY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (f.def.silhouette === "hiro") {
      // HIRO — Red cape ONLY appears in Awakened (stage 1) & Apex (stage 2)! Never in Base (stage 0).
      if (stage >= 1) {
        const vxDrag = clamp(Math.abs(f.vx || 0) * 0.055, 0, 32);
        const vyLift = clamp((f.vy || 0) * -0.032, -16, 20);
        const atkBoost = f.state === "attack" || f.state === "special" || f.state === "ult" ? 16 : 0;
        const capeLen = (stage >= 2 ? 78 : 62) + vxDrag + atkBoost;
        const capeDrop = (stage >= 2 ? 38 : 30) + vyLift;
        const capeWave = Math.sin(time * (stage >= 2 ? 15 : 11) + f.slot) * (stage >= 2 ? 12 : 8);
        ctx.save();
        ctx.fillStyle = stage >= 2 ? "#b91c1c" : "#dc2626";
        ctx.strokeStyle = stage >= 2 ? "#ffe66d" : "#ff8a8a";
        ctx.lineWidth = stage >= 2 ? 2.4 : 1.4;
        if (stage >= 2) {
          ctx.shadowColor = "#ffe66d";
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(pose.shoulderX + 2, pose.shoulderY - 4);
        ctx.quadraticCurveTo(pose.shoulderX - 24 - vxDrag * 0.4, pose.hipY - 4 + vyLift * 0.35 + capeWave * 0.35, pose.hipX - capeLen, pose.hipY + capeDrop + capeWave);
        ctx.lineTo(pose.hipX - capeLen * 0.72, pose.hipY + capeDrop * 0.52 + capeWave * 0.5);
        ctx.lineTo(pose.hipX - capeLen * 0.45, pose.hipY + capeDrop * 0.92 + capeWave * 0.8);
        ctx.lineTo(pose.hipX - 18, pose.hipY + 18 + capeWave * 0.3);
        ctx.lineTo(pose.shoulderX - 6, pose.shoulderY + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (f.def.silhouette === "solar") {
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
      // Refined twin lightning-bolt head crest & shoulder arc ribbon (VOLT)
      ctx.save();
      ctx.strokeStyle = f.overdrive ? "#ffffff" : col.primary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = stage >= 1 ? 14 : 6;
      ctx.lineWidth = stage >= 2 ? 5 : 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pose.headX - 4, pose.headY - 10);
      ctx.lineTo(pose.headX - 22, pose.headY - 22);
      ctx.lineTo(pose.headX - 12, pose.headY - 27);
      ctx.lineTo(pose.headX - 32, pose.headY - 42 + wave * 0.3);
      ctx.stroke();
      // Secondary smaller fork
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pose.headX + 2, pose.headY - 11);
      ctx.lineTo(pose.headX - 8, pose.headY - 25);
      ctx.lineTo(pose.headX - 2, pose.headY - 34 - wave * 0.25);
      ctx.stroke();
      // Trailing electric ribbon from shoulder
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 6, pose.shoulderY);
      ctx.quadraticCurveTo(pose.shoulderX - 26, pose.shoulderY + 18, pose.shoulderX - 46, pose.shoulderY + 10 + wave);
      ctx.stroke();
      ctx.restore();
    } else if (f.def.silhouette === "titan") {
      // Refined heavy obsidian-violet pauldrons & swept horn crest (TITAN)
      ctx.fillStyle = col.primary;
      ctx.strokeStyle = stage >= 1 ? col.secondary : "#201028";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pose.shoulderX - 10, pose.shoulderY + 3, 15, Math.PI * 0.65, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pose.shoulderX + 12, pose.shoulderY + 3, 14, Math.PI * 0.85, Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();

      // Sharp swept horn crest
      ctx.fillStyle = col.secondary;
      ctx.beginPath();
      ctx.moveTo(pose.headX - 5, pose.headY - 10);
      ctx.lineTo(pose.headX - 18, pose.headY - 32);
      ctx.lineTo(pose.headX - 8, pose.headY - 18);
      ctx.lineTo(pose.headX + 4, pose.headY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(pose.headX + 6, pose.headY - 10);
      ctx.lineTo(pose.headX + 22, pose.headY - 30);
      ctx.lineTo(pose.headX + 14, pose.headY - 14);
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
      const hoverScale = (f.def.rig === "emperor_straw" && stage === 1 && f.state !== "ko")
        ? (0.92 - 0.07 * (0.5 + 0.5 * Math.sin(time * 4.4 + (f.slot || 0))))
        : 1;
      ctx.fillStyle = `rgba(0,0,0,${0.42 * s * hoverScale})`;
      ctx.beginPath();
      ctx.ellipse(0, alt + 2, 34 * s * scale * hoverScale, 8 * s * hoverScale, 0, 0, Math.PI * 2);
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

    if (!isAfterimage && window.FighterPolish) FighterPolish.draw(ctx, f, pose, time, scale);
    if (f.def.rig && window.FighterRigs.draw(ctx, f, pose, time, scale)) {
      // Petrification (STONE) cracked matte-grey overlay across ANY character rig!
      if ((f.stoneTimer || 0) > 0 && !isAfterimage) {
        ctx.save();
        ctx.fillStyle = "rgba(128, 134, 144, 0.72)";
        ctx.strokeStyle = "#374151";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-24 * scale, -124 * scale, 48 * scale, 126 * scale, 12 * scale);
        ctx.fill(); ctx.stroke();
        // Jagged stone fracture cracks
        ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-12 * scale, -104 * scale); ctx.lineTo(2 * scale, -78 * scale); ctx.lineTo(-8 * scale, -52 * scale);
        ctx.moveTo(2 * scale, -78 * scale); ctx.lineTo(14 * scale, -66 * scale);
        ctx.moveTo(-14 * scale, -34 * scale); ctx.lineTo(8 * scale, -22 * scale); ctx.lineTo(4 * scale, -4 * scale);
        ctx.stroke();
        ctx.restore();
      }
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

    // Head (HIRO uses a clean white circular head with dark/golden-trimmed outline)
    const isHiro = f.def.silhouette === "hiro";
    ctx.beginPath();
    ctx.arc(px("headX"), px("headY"), headR, 0, Math.PI * 2);
    if (outlineColor) {
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = isHiro ? 3 : 4;
      ctx.stroke();
    }
    ctx.fillStyle = isAfterimage ? col.primary : (f.flashTimer > 0 ? "#ffffff" : (isHiro ? "#f8fafc" : bodyColor));
    ctx.fill();

    // Foreground bespoke silhouette details (helmet, visor, expressive face, chest core, evolving sword)
    if (!isAfterimage) {
      const sil = f.def.silhouette;
      if (sil === "crimson_knight") {
        // Dark angular shadow-knight helmet & chin guard + chest chevron & waist tassets
        ctx.save();
        ctx.fillStyle = "#1a080d";
        ctx.strokeStyle = col.outline;
        ctx.lineWidth = 2;
        // Helm crown & jaw plate
        ctx.beginPath();
        ctx.moveTo(px("headX") - headR * 0.9, px("headY") - headR * 0.25);
        ctx.lineTo(px("headX") - headR * 0.2, px("headY") - headR * 1.45);
        ctx.lineTo(px("headX") + headR * 0.95, px("headY") - headR * 0.5);
        ctx.lineTo(px("headX") + headR * 1.1, px("headY") + headR * 0.25);
        ctx.lineTo(px("headX") + headR * 0.2, px("headY") + headR * 0.95);
        ctx.lineTo(px("headX") - headR * 0.85, px("headY") + headR * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Apex twin knight crown horns
        if (stage >= 2) {
          ctx.fillStyle = col.secondary;
          ctx.beginPath();
          ctx.moveTo(px("headX") - 4 * scale, px("headY") - headR * 0.95);
          ctx.lineTo(px("headX") - 16 * scale, px("headY") - headR * 2.35);
          ctx.lineTo(px("headX") + 4 * scale, px("headY") - headR * 1.15);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(px("headX") + 5 * scale, px("headY") - headR * 0.9);
          ctx.lineTo(px("headX") + 18 * scale, px("headY") - headR * 2.15);
          ctx.lineTo(px("headX") + 12 * scale, px("headY") - headR * 0.7);
          ctx.closePath();
          ctx.fill();
        }
        // Subtle glowing chest chevron plate
        ctx.strokeStyle = stage >= 1 ? col.secondary : col.primary;
        ctx.lineWidth = 2.6 * scale;
        ctx.beginPath();
        ctx.moveTo(px("shoulderX") - 7 * scale, px("shoulderY") + 4 * scale);
        ctx.lineTo(px("shoulderX") + 1 * scale, px("shoulderY") + 14 * scale);
        ctx.lineTo(px("shoulderX") + 8 * scale, px("shoulderY") + 4 * scale);
        ctx.stroke();
        // Waist armor tasset plates
        ctx.fillStyle = "#1b070c";
        ctx.strokeStyle = col.outline;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px("hipX") - 11 * scale, px("hipY") - 4 * scale);
        ctx.lineTo(px("hipX") + 10 * scale, px("hipY") - 4 * scale);
        ctx.lineTo(px("hipX") + 14 * scale, px("hipY") + 14 * scale);
        ctx.lineTo(px("hipX") - 15 * scale, px("hipY") + 14 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (sil === "titan") {
        // Subtle glowing violet core plate & armored gauntlet cuffs
        ctx.save();
        ctx.fillStyle = stage >= 1 ? col.secondary : col.primary;
        ctx.shadowColor = col.primary;
        ctx.shadowBlur = stage >= 1 ? 14 : 6;
        ctx.beginPath();
        ctx.moveTo(px("shoulderX") + 2 * scale, px("shoulderY") + 5 * scale);
        ctx.lineTo(px("shoulderX") + 8 * scale, px("shoulderY") + 12 * scale);
        ctx.lineTo(px("shoulderX") + 2 * scale, px("shoulderY") + 19 * scale);
        ctx.lineTo(px("shoulderX") - 4 * scale, px("shoulderY") + 12 * scale);
        ctx.closePath();
        ctx.fill();
        // Armored forearm gauntlets
        ctx.strokeStyle = col.secondary;
        ctx.lineWidth = 3.2 * scale;
        ctx.beginPath();
        ctx.moveTo(px("rElbowX"), px("rElbowY"));
        ctx.lineTo(px("rHandX"), px("rHandY"));
        ctx.stroke();
        ctx.restore();
      } else if (sil === "storm") {
        // Subtle cyan forearm spark band
        ctx.save();
        ctx.strokeStyle = col.secondary;
        ctx.shadowColor = col.primary;
        ctx.shadowBlur = stage >= 1 ? 12 : 5;
        ctx.lineWidth = 2.6 * scale;
        ctx.beginPath();
        ctx.arc(px("rHandX"), px("rHandY"), 5 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (sil === "hiro" && stage >= 1) {
        // HIRO glowing golden energy sword — rigidly anchored to right hand ONLY in Awakened (1) & Apex (2)!
        const apex = stage >= 2;
        const swordLen = (apex ? 88 : 68) * scale;
        let ang = -0.58;
        if (f.state === "attack") {
          const st = f.comboStep % 3;
          ang = st === 0 ? 0.08 : st === 1 ? -1.05 : 0.42;
        } else if (f.state === "run") {
          ang = 2.45;
        } else if (f.state === "dash") {
          ang = 2.85;
        } else if (f.state === "block") {
          ang = -1.35;
        } else if (f.state === "special" || f.state === "ult") {
          ang = -0.08;
        } else if (f.state === "victory") {
          ang = -1.2;
        }
        ctx.save();
        ctx.translate(px("rHandX"), px("rHandY"));
        ctx.rotate(ang);
        // Hilt
        ctx.strokeStyle = "#1c1917";
        ctx.lineWidth = 4.5 * scale;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-14 * scale, 0);
        ctx.lineTo(2 * scale, 0);
        ctx.stroke();
        // Crimson & gold crossguard
        ctx.strokeStyle = apex ? "#ffe66d" : "#dc2626";
        ctx.lineWidth = 3.8 * scale;
        ctx.beginPath();
        ctx.moveTo(2 * scale, -(apex ? 11 : 8) * scale);
        ctx.lineTo(2 * scale, (apex ? 11 : 8) * scale);
        ctx.stroke();
        // Outer golden energy blade glow
        ctx.strokeStyle = "#f5c518";
        ctx.shadowColor = apex ? "#ffffff" : "#ffe66d";
        ctx.shadowBlur = apex ? 24 : 16;
        ctx.lineWidth = (apex ? 10 : 7) * scale;
        ctx.globalAlpha = apex ? 0.65 : 0.48;
        ctx.beginPath();
        ctx.moveTo(4 * scale, 0);
        ctx.lineTo(swordLen, 0);
        ctx.stroke();
        // Core white-gold blade
        ctx.globalAlpha = 1;
        ctx.fillStyle = apex ? "#ffffff" : "#fff7cc";
        ctx.strokeStyle = "#f5c518";
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(4 * scale, -(apex ? 5.2 : 3.8) * scale);
        ctx.lineTo(swordLen - 10 * scale, -(apex ? 4.2 : 2.8) * scale);
        ctx.lineTo(swordLen + 8 * scale, 0);
        ctx.lineTo(swordLen - 10 * scale, (apex ? 4.2 : 2.8) * scale);
        ctx.lineTo(4 * scale, (apex ? 5.2 : 3.8) * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Glowing fighter eyes (or clean minimal expressive face for HIRO)
    if (!isAfterimage && f.state !== "ko") {
      if (isHiro) {
        ctx.save();
        const hx = px("headX"), hy = px("headY");
        const eyeCol = stage >= 2 ? "#d97706" : "#141418";
        if (stage >= 2) {
          ctx.shadowColor = "#ffe66d";
          ctx.shadowBlur = 8;
        }
        ctx.fillStyle = eyeCol;
        ctx.beginPath();
        ctx.ellipse(hx + 2 * scale, hy - 1 * scale, 1.9 * scale, 2.5 * scale, 0, 0, Math.PI * 2);
        ctx.ellipse(hx + 8 * scale, hy - 1 * scale, 1.9 * scale, 2.5 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        // Expressive determined brow line (sharper when Awakened/Apex or attacking)
        ctx.strokeStyle = eyeCol;
        ctx.lineWidth = 1.8 * scale;
        ctx.lineCap = "round";
        const angry = stage >= 1 || f.state === "attack" || f.state === "special" || f.state === "ult";
        ctx.beginPath();
        ctx.moveTo(hx - 1 * scale, hy - (angry ? 6.5 : 5.5) * scale);
        ctx.lineTo(hx + 4 * scale, hy - (angry ? 4.2 : 5.2) * scale);
        ctx.moveTo(hx + 6 * scale, hy - (angry ? 4.2 : 5.2) * scale);
        ctx.lineTo(hx + 10.5 * scale, hy - (angry ? 6.5 : 5.5) * scale);
        ctx.stroke();
        // Confident smirk / grit line
        ctx.lineWidth = 1.5 * scale;
        ctx.beginPath();
        if (f.state === "hitstun" || f.state === "guardbreak") {
          ctx.arc(hx + 5 * scale, hy + 6.5 * scale, 2.5 * scale, Math.PI, 0);
        } else {
          ctx.moveTo(hx + 2 * scale, hy + 5 * scale);
          ctx.quadraticCurveTo(hx + 5.5 * scale, hy + (f.state === "victory" ? 7.8 : 6.2) * scale, hx + 8.5 * scale, hy + 4.4 * scale);
        }
        ctx.stroke();
        ctx.restore();
      } else if (window.CharacterParts && window.CharacterParts.drawEyes) {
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

  function drawArena(ctx, arena, time, camX = 640) {
    const px = (camX - 640);
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, arena.skyTop);
    sky.addColorStop(0.55, arena.skyMid);
    sky.addColorStop(1, arena.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(-260, -240, WORLD_WIDTH + 520, GROUND_Y + 300);

    // Sun / Core / Celestial disc & living parallax landmarks
    ctx.save();
    if (arena.id === "spire") {
      ctx.save(); ctx.translate(-px * 0.12, 0);
      const sunGrad = ctx.createRadialGradient(640, 265, 24, 640, 265, 275);
      sunGrad.addColorStop(0, "#fffbe0");
      sunGrad.addColorStop(0.28, arena.sunColor);
      sunGrad.addColorStop(0.55, "rgba(255, 130, 60, 0.28)");
      sunGrad.addColorStop(1, "rgba(255, 120, 40, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath(); ctx.arc(640, 265, 275, 0, Math.PI * 2); ctx.fill();

      // Rotating celestial eclipse rings
      ctx.strokeStyle = "rgba(255, 224, 153, 0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(640, 265, 148 + Math.sin(time * 0.9) * 4, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 178, 102, 0.22)";
      ctx.beginPath(); ctx.ellipse(640, 265, 195, 58, -0.18 + Math.sin(time * 0.3) * 0.04, 0, Math.PI * 2); ctx.stroke();

      // Backlit drifting desert cloud bands
      for (let i = 0; i < 4; i++) {
        const cx = ((time * (10 + i * 3) + i * 380) % 1620) - 180;
        const cy = 140 + i * 54;
        ctx.fillStyle = i % 2 ? "rgba(255, 180, 118, 0.12)" : "rgba(74, 24, 48, 0.35)";
        ctx.beginPath(); ctx.ellipse(cx, cy, 135 + i * 18, 14 + (i % 2) * 8, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Distant soaring birds across the sun
      ctx.strokeStyle = "rgba(42, 16, 30, 0.65)"; ctx.lineWidth = 1.8;
      for (let i = 0; i < 5; i++) {
        const bx = ((time * 28 + i * 240) % 1480) - 100;
        const by = 185 + Math.sin(time * 2.2 + i * 1.4) * 14 + (i % 3) * 28;
        const flap = Math.sin(time * 7 + i * 2) * 4;
        ctx.beginPath(); ctx.moveTo(bx - 8, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap); ctx.stroke();
      }
      ctx.restore();

      // Mid parallax craggy monolith spires, arches & wind-whipped war banners
      ctx.save(); ctx.translate(-px * 0.3, 0);
      const spires = [
        { x: 140, top: 240, w: 98, lean: -14 },
        { x: 380, top: 345, w: 112, lean: 10 },
        { x: 905, top: 320, w: 108, lean: -12 },
        { x: 1125, top: 215, w: 106, lean: 16 },
      ];
      for (const s of spires) {
        ctx.fillStyle = "rgba(32, 14, 34, 0.84)";
        ctx.beginPath();
        ctx.moveTo(s.x - s.w * 0.56, GROUND_Y);
        ctx.lineTo(s.x - s.w * 0.34 + s.lean, s.top + 38);
        ctx.lineTo(s.x + s.lean * 0.6, s.top);
        ctx.lineTo(s.x + s.w * 0.36 + s.lean * 0.4, s.top + 46);
        ctx.lineTo(s.x + s.w * 0.6, GROUND_Y);
        ctx.closePath(); ctx.fill();

        const rimSide = s.x < 640 ? 1 : -1;
        ctx.strokeStyle = "rgba(255, 178, 102, 0.38)"; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x + s.lean * 0.6, s.top);
        ctx.lineTo(s.x + rimSide * (s.w * 0.36) + s.lean * 0.4, s.top + 46);
        ctx.lineTo(s.x + rimSide * (s.w * 0.58), GROUND_Y);
        ctx.stroke();
      }
      // Ancient fluttering crimson banners on poles
      for (const pxBanner of [268, 1018]) {
        const wave = Math.sin(time * 4.5 + pxBanner) * 14;
        ctx.strokeStyle = "#2b1620"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(pxBanner, GROUND_Y); ctx.lineTo(pxBanner, 368); ctx.stroke();
        ctx.fillStyle = "#8f2233";
        ctx.beginPath();
        ctx.moveTo(pxBanner, 372);
        ctx.quadraticCurveTo(pxBanner + 26, 384 + wave * 0.5, pxBanner + 48, 378 + wave);
        ctx.lineTo(pxBanner + 36, 396 + wave * 0.8);
        ctx.lineTo(pxBanner + 46, 412 + wave);
        ctx.quadraticCurveTo(pxBanner + 22, 408 + wave * 0.4, pxBanner, 416);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.restore();

      // Layered distant ridges + warm dust mist
      ctx.fillStyle = "rgba(20, 9, 24, 0.9)";
      ctx.beginPath();
      ctx.moveTo(-160, GROUND_Y);
      ctx.lineTo(140, 480); ctx.lineTo(310, 520); ctx.lineTo(480, 465);
      ctx.lineTo(640, 435); ctx.lineTo(800, 470); ctx.lineTo(960, 515);
      ctx.lineTo(1140, 460); ctx.lineTo(WORLD_WIDTH + 160, GROUND_Y);
      ctx.closePath(); ctx.fill();

      const mist = ctx.createLinearGradient(0, GROUND_Y - 125, 0, GROUND_Y);
      mist.addColorStop(0, "rgba(255, 138, 61, 0)");
      mist.addColorStop(1, "rgba(255, 138, 61, 0.24)");
      ctx.fillStyle = mist; ctx.fillRect(-160, GROUND_Y - 125, WORLD_WIDTH + 320, 125);
    } else if (arena.id === "foundry") {
      // Sweeping searchlights through night mist
      ctx.save(); ctx.translate(-px * 0.14, 0);
      const glow = ctx.createRadialGradient(640, 340, 20, 640, 340, 460);
      glow.addColorStop(0, "rgba(0, 217, 255, 0.3)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow; ctx.fillRect(-100, 0, WORLD_WIDTH + 200, GROUND_Y);

      for (let i = 0; i < 2; i++) {
        const bx = i === 0 ? 220 : 1060;
        const ang = (i === 0 ? 0.38 : -0.38) + Math.sin(time * 0.7 + i * 2) * 0.22;
        ctx.save(); ctx.translate(bx, GROUND_Y - 40); ctx.rotate(ang);
        ctx.fillStyle = "rgba(125, 211, 252, 0.08)";
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-90, -560); ctx.lineTo(90, -560); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Far misty towers
      ctx.save(); ctx.translate(-px * 0.2, 0);
      ctx.fillStyle = "rgba(9, 20, 38, 0.75)";
      for (const [bx, by, bw] of [[80, 270, 90], [320, 220, 100], [580, 290, 110], [890, 210, 96], [1160, 260, 105]]) {
        ctx.fillRect(bx, by, bw, GROUND_Y - by);
      }
      ctx.restore();

      // Foreground neon skyscrapers
      ctx.save(); ctx.translate(-px * 0.34, 0);
      ctx.fillStyle = "rgba(6, 14, 28, 0.94)";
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
        // Blinking rooftop antenna beacon
        ctx.fillStyle = "#1e293b"; ctx.fillRect(bx + bw * 0.5 - 1, by - 22, 2, 22);
        ctx.fillStyle = Math.sin(time * 4 + bx) > 0 ? "#ff476e" : "#38d6ff";
        ctx.beginPath(); ctx.arc(bx + bw * 0.5, by - 22, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(6, 14, 28, 0.94)";
      }

      // Elevated sky-bridge gantry + zipping monorail streak!
      ctx.fillStyle = "rgba(10, 28, 52, 0.9)"; ctx.fillRect(-120, 390, WORLD_WIDTH + 240, 12);
      ctx.strokeStyle = "rgba(0, 217, 255, 0.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-120, 402); ctx.lineTo(WORLD_WIDTH + 120, 402); ctx.stroke();
      const trainX = ((time * 260) % 1800) - 260;
      ctx.fillStyle = "#e0f7ff"; ctx.fillRect(trainX, 381, 130, 8);
      ctx.fillStyle = "rgba(56, 214, 255, 0.4)"; ctx.fillRect(trainX - 80, 383, 80, 4);

      // Rising steam plumes on left & right vents
      for (const vx of [110, 1170]) {
        for (let k = 0; k < 3; k++) {
          const p = (time * 0.6 + k / 3) % 1;
          ctx.fillStyle = `rgba(186, 230, 253, ${(1 - p) * 0.14})`;
          ctx.beginPath(); ctx.arc(vx + Math.sin(time * 2 + k) * 14, GROUND_Y - p * 165, 18 + p * 34, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    } else if (arena.id === "harbor") {
      // Dusk Harbor: warm sunset orb, sea horizon reflections, swaying ship masts & hanging pier lanterns!
      ctx.save(); ctx.translate(-px * 0.12, 0);
      const sunG = ctx.createRadialGradient(640, 360, 20, 640, 360, 240);
      sunG.addColorStop(0, "#fff8d6");
      sunG.addColorStop(0.35, "#f8b96a");
      sunG.addColorStop(1, "rgba(224,140,78,0)");
      ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(640, 360, 240, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Deep teal ocean band + shimmering sunlit ripples
      ctx.fillStyle = "#163547"; ctx.fillRect(-200, 425, WORLD_WIDTH + 400, 180);
      ctx.strokeStyle = "rgba(255, 218, 148, 0.34)"; ctx.lineWidth = 2.4;
      for (let r = 0; r < 7; r++) {
        const ry = 438 + r * 20;
        const rw = 160 - r * 14 + Math.sin(time * 2.2 + r) * 26;
        ctx.beginPath(); ctx.moveTo(640 - rw, ry); ctx.lineTo(640 + rw, ry); ctx.stroke();
      }

      // Silhouetted pirate ship masts swaying on gentle swell
      ctx.save(); ctx.translate(-px * 0.28, 0);
      for (const sx of [205, 1065]) {
        const sway = Math.sin(time * 1.1 + sx) * 0.03;
        ctx.save(); ctx.translate(sx, 485); ctx.rotate(sway);
        ctx.fillStyle = "#1a1822";
        ctx.fillRect(-5, -245, 10, 245);
        ctx.fillRect(-62, -185, 124, 6);
        ctx.fillRect(-46, -125, 92, 5);
        // Furled billowing dusk sails
        ctx.fillStyle = "rgba(225, 200, 178, 0.24)";
        ctx.beginPath(); ctx.moveTo(-56, -180); ctx.quadraticCurveTo(0, -150 + Math.sin(time * 2) * 8, 56, -180); ctx.lineTo(44, -146); ctx.lineTo(-44, -146); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Draped lantern ropes at flanks
      for (const side of [0, 1]) {
        const lx = side === 0 ? 110 : 1170;
        const sway = Math.sin(time * 2.1 + side) * 6;
        ctx.strokeStyle = "#2b1a14"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(lx, GROUND_Y); ctx.lineTo(lx, 355); ctx.stroke();
        ctx.fillStyle = "rgba(255, 198, 92, 0.25)";
        ctx.beginPath(); ctx.arc(lx + (side === 0 ? 16 : -16) + sway, 378, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffca58";
        ctx.beginPath(); ctx.ellipse(lx + (side === 0 ? 16 : -16) + sway, 378, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (arena.id === "shrine") {
      // Crimson Shrine: huge pale twilight moon, swaying bamboo silhouettes & grand vermilion torii gate!
      ctx.save(); ctx.translate(-px * 0.1, 0);
      const moonG = ctx.createRadialGradient(640, 235, 30, 640, 235, 190);
      moonG.addColorStop(0, "#fff8f8"); moonG.addColorStop(0.55, "#fde6e8"); moonG.addColorStop(1, "rgba(244,63,94,0)");
      ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(640, 235, 190, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff1f2"; ctx.beginPath(); ctx.arc(640, 235, 76, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Swaying distant bamboo forest stalks
      ctx.save(); ctx.translate(-px * 0.24, 0);
      for (let i = 0; i < 16; i++) {
        const bx = 40 + i * 82;
        if (Math.abs(bx - 640) < 170) continue; // Keep moon & gate clear!
        const sw = Math.sin(time * 1.4 + i) * 6;
        ctx.strokeStyle = i % 2 ? "rgba(20, 14, 28, 0.78)" : "rgba(38, 20, 40, 0.65)";
        ctx.lineWidth = 7 + (i % 3) * 3;
        ctx.beginPath(); ctx.moveTo(bx, GROUND_Y); ctx.quadraticCurveTo(bx + sw * 0.4, 340, bx + sw, 110); ctx.stroke();
      }
      ctx.restore();

      // Grand vermilion Torii gate centered dramatically behind fighters
      ctx.save(); ctx.translate(-px * 0.3, 0);
      ctx.fillStyle = "#991b2e"; ctx.strokeStyle = "#180b14"; ctx.lineWidth = 2;
      ctx.fillRect(468, 308, 28, 292); ctx.fillRect(784, 308, 28, 292);
      ctx.fillRect(420, 282, 440, 26); // Upper kasagi lintel
      ctx.fillRect(444, 344, 392, 18); // Lower nuki beam
      ctx.fillStyle = "#1a0e18"; ctx.fillRect(412, 272, 456, 12); // Dark cap roof
      ctx.fillRect(622, 308, 36, 36); // Center plaque
      // Warm glowing paper lanterns flanking torii
      for (const lx of [498, 782]) {
        const g = ctx.createRadialGradient(lx, 384, 4, lx, 384, 38);
        g.addColorStop(0, "rgba(255, 214, 130, 0.55)"); g.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, 384, 38, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.ellipse(lx, 384, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else {
      // Astral Sanctum: twinkling starfield, aurora ribbons, rotating astrolabe & floating runic obelisks
      ctx.save(); ctx.translate(-px * 0.1, 0);
      for (let i = 0; i < 32; i++) {
        const sx = (i * 197 + 40) % 1360 - 40;
        const sy = (i * 89 + 20) % 360;
        ctx.fillStyle = `rgba(220, 252, 240, ${0.25 + 0.5 * Math.abs(Math.sin(time * 1.8 + i))})`;
        ctx.fillRect(sx, sy, i % 5 ? 2 : 3, i % 5 ? 2 : 3);
      }
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 1 ? "rgba(167, 243, 208, 0.28)" : "rgba(52, 211, 153, 0.18)";
        ctx.lineWidth = 34;
        ctx.beginPath();
        for (let x = -60; x <= WORLD_WIDTH + 60; x += 40) {
          const y = 165 + i * 56 + Math.sin(x * 0.005 + time * 0.7 + i) * 42;
          if (x === -60) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Rotating sacred astrolabe halo
      ctx.save(); ctx.translate(640, 268); ctx.rotate(time * 0.12);
      ctx.strokeStyle = "rgba(167, 243, 208, 0.42)"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, 0, 124, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.28)";
      ctx.beginPath(); ctx.arc(0, 0, 156, 0, Math.PI * 1.65); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 148, 42, 0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.restore();

      // Floating sanctum crystals with glowing runes
      ctx.save(); ctx.translate(-px * 0.28, 0);
      for (let i = 0; i < 5; i++) {
        const cx = 170 + i * 235;
        const cy = 360 + Math.sin(time * 1.4 + i * 1.3) * 18;
        ctx.fillStyle = "rgba(16, 46, 52, 0.88)";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 38); ctx.lineTo(cx + 22, cy); ctx.lineTo(cx, cy + 48); ctx.lineTo(cx - 22, cy); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(110, 231, 183, 0.52)"; ctx.lineWidth = 1.6; ctx.stroke();
        // Glowing central rune dot
        ctx.fillStyle = `rgba(167, 243, 208, ${0.4 + 0.5 * Math.sin(time * 2.5 + i)})`;
        ctx.fillRect(cx - 2, cy - 6, 4, 14);
      }
      ctx.restore();
    }
    ctx.restore();

    // Arena Floor
    const floorGrad = ctx.createLinearGradient(0, GROUND_Y, 0, WORLD_HEIGHT + 160);
    floorGrad.addColorStop(0, arena.groundTop);
    floorGrad.addColorStop(1, arena.groundSide);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-260, GROUND_Y, WORLD_WIDTH + 520, WORLD_HEIGHT - GROUND_Y + 260);

    // Distinct floor surface texture per arena!
    ctx.save();
    if (arena.id === "harbor") {
      // Wooden timber planks
      ctx.strokeStyle = "rgba(24, 12, 6, 0.55)"; ctx.lineWidth = 2;
      for (let row = 1; row <= 6; row++) {
        const gy = GROUND_Y + row * row * 6;
        ctx.beginPath(); ctx.moveTo(-220, gy); ctx.lineTo(WORLD_WIDTH + 220, gy); ctx.stroke();
      }
      for (let x = -120; x <= WORLD_WIDTH + 120; x += 96) {
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(640 + (x - 640) * 1.45, GROUND_Y + 180); ctx.stroke();
      }
    } else if (arena.id === "sanctum") {
      // Glowing magic-circle seal inlaid at center
      ctx.strokeStyle = arena.accent; ctx.globalAlpha = 0.34; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(640, GROUND_Y + 46, 190, 30, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(640, GROUND_Y + 46, 125, 19, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.22;
      for (let x = -120; x <= WORLD_WIDTH + 120; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(640 + (x - 640) * 1.45, GROUND_Y + 180); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = arena.accent; ctx.globalAlpha = arena.id === "foundry" ? 0.3 : 0.22; ctx.lineWidth = 1.5;
      for (let x = -120; x <= WORLD_WIDTH + 120; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(640 + (x - 640) * 1.45, GROUND_Y + 180); ctx.stroke();
      }
      for (let row = 1; row <= 4; row++) {
        const gy = GROUND_Y + row * row * 9;
        ctx.beginPath(); ctx.moveTo(-220, gy); ctx.lineTo(WORLD_WIDTH + 220, gy); ctx.stroke();
      }
    }
    // Glowing arena horizon trim
    ctx.globalAlpha = 0.9; ctx.lineWidth = 3;
    ctx.shadowColor = arena.accent; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(STAGE_LEFT - 20, GROUND_Y); ctx.lineTo(STAGE_RIGHT + 20, GROUND_Y); ctx.stroke();
    ctx.restore();

    // Subtle edge boundary pylons
    for (const bx of [STAGE_LEFT - 18, STAGE_RIGHT + 18]) {
      ctx.save();
      ctx.fillStyle = arena.accent; ctx.globalAlpha = 0.28;
      ctx.fillRect(bx - 3, GROUND_Y - 120, 6, 120);
      ctx.restore();
    }
  }

  function drawProjectile(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const col = p.colors;

    if (p.kind === "wave") {
      if (["sand_edge","flame_fist","dragon_breath","homie_fire","green_crescent","dark_pressure"].includes(p.style)) {
        ctx.scale(Math.sign(p.vx)||1,1);
        const shapes={
          sand_edge:"M-44 18Q0 20 37 -27Q30 20 -44 25Z",
          flame_fist:"M-43 -8L-18 -12Q-22 -30 -6 -31L17 -29 27 -18 34 -8 32 10 21 22 -9 24 -20 10 -43 12Z",
          dragon_breath:"M-50 -10Q-9 -35 31 -18L43 0 29 18Q-4 36 -50 10L-17 0Z",
          homie_fire:"M-44 0Q-12 -27 8 -21Q29 -32 39 0Q28 30 7 21Q-12 27 -44 0Z",
          green_crescent:"M-36 -43Q40 0 -36 43Q3 0 -36 -43Z",
          dark_pressure:"M-40 -17L-8 -23 4 -34 17 -20 36 -9 30 11 12 25 -8 18 -40 19Z"
        };
        const shape=new Path2D(shapes[p.style]);
        ctx.fillStyle=col.primary;ctx.strokeStyle=col.secondary;ctx.lineWidth=2.5;
        ctx.fill(shape);ctx.stroke(shape);
        ctx.save();ctx.clip(shape);ctx.globalAlpha=.55;ctx.strokeStyle=col.secondary;
        for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-38,-20+i*12);ctx.quadraticCurveTo(0,-28+i*12,33,-17+i*12);ctx.stroke();}
        ctx.restore();ctx.restore();return;
      }
      if (p.crossed) {
        SwordRig.cross(ctx,Math.sign(p.vx));
        ctx.restore();
        return;
      }
      if (p.style === "quake") {
        const dir = Math.sign(p.vx) || 1;
        ctx.scale(dir, 1);
        ctx.fillStyle = "#d8f4ff";
        ctx.strokeStyle = "#192638";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-46, 22); ctx.lineTo(-22, -16); ctx.lineTo(-6, 8); ctx.lineTo(18, -32); ctx.lineTo(38, 22); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-26, 18); ctx.lineTo(-4, -14); ctx.lineTo(18, -28); ctx.lineTo(12, 18); ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "sovereign") {
        const dir = Math.sign(p.vx) || 1;
        ctx.scale(dir, 1);
        ctx.fillStyle = "#180814";
        ctx.strokeStyle = "#ff2b4a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-28, -56); ctx.quadraticCurveTo(58, 0, -28, 56); ctx.quadraticCurveTo(8, 0, -28, -56); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#ffd66b"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-16, -42); ctx.quadraticCurveTo(38, 0, -16, 42); ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "tso_orb") {
        const og = ctx.createRadialGradient(0, 0, p.radius * 0.55, 0, 0, p.radius * 1.9);
        og.addColorStop(0, "rgba(255,148,30,0.82)");
        og.addColorStop(0.5, "rgba(255,130,20,0.34)");
        og.addColorStop(1, "rgba(255,120,10,0)");
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#151318";
        ctx.strokeStyle = "#ff8c1a";
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, p.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "wind_disc") {
        if (window.NarutoRig?.drawRasenshuriken) {
          window.NarutoRig.drawRasenshuriken(ctx, 0, 0, Math.max(24, p.radius * 0.68), time, false);
        } else {
          ctx.rotate(time * 28);
          ctx.fillStyle = "rgba(56,189,248,0.28)";
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.35, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e0f7ff";
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.4;
          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, -16, 40, 4); ctx.quadraticCurveTo(18, 12, 0, 0); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = "#0ea5e9"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        return;
      }
      if (p.style === "kaminari") {
        // Jagged cyan-white / golden-white lightning spear hurled diagonally downward
        const ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "miter";
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(-78, 0); ctx.lineTo(-42, -16); ctx.lineTo(-16, 12); ctx.lineTo(14, -14); ctx.lineTo(48, 0);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(-78, 0); ctx.lineTo(-42, -16); ctx.lineTo(-16, 12); ctx.lineTo(14, -14); ctx.lineTo(48, 0);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-74, 0); ctx.lineTo(-42, -16); ctx.lineTo(-16, 12); ctx.lineTo(14, -14); ctx.lineTo(54, 0);
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "amaterasu_arrow") {
        const dir = Math.sign(p.vx) || 1;
        const ang = Math.atan2(p.vy, p.vx);
        ctx.save();
        ctx.rotate(ang);
        // Blazing violet-black aura around high-velocity Kagutsuchi arrow
        const ag = ctx.createRadialGradient(0, 0, 4, -8, 0, 56);
        ag.addColorStop(0, "rgba(216,180,254,0.85)");
        ag.addColorStop(0.45, "rgba(147,51,234,0.58)");
        ag.addColorStop(1, "rgba(9,9,13,0)");
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.ellipse(-6, 0, 58, 22, 0, 0, Math.PI * 2); ctx.fill();
        // Writhing jet-black Amaterasu flame tongues along shaft
        ctx.fillStyle = "#09090d";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 1.6;
        const wave = Math.sin(time * 28) * 6;
        ctx.beginPath();
        ctx.moveTo(42, 0);
        ctx.lineTo(14, -11);
        ctx.quadraticCurveTo(-8, -16 + wave, -44, -9);
        ctx.lineTo(-28, 0);
        ctx.lineTo(-44, 9);
        ctx.quadraticCurveTo(-8, 16 - wave, 14, 11);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bright lilac-white razor arrow core
        ctx.strokeStyle = "#f3e8ff"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(38, 0); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(24, -6); ctx.lineTo(28, 0); ctx.lineTo(24, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.restore();
        return;
      }
      if (p.style === "susanoo_wave" || p.style === "amaterasu_wave") {
        const dir = Math.sign(p.vx) || 1;
        const amaterasu = p.style === "amaterasu_wave";
        ctx.save();
        ctx.scale(dir, 1);
        const r = p.radius * 1.45;
        if (window.SusanooArt && !SusanooArt.isLegacy()) {
          SusanooArt.wave(ctx, p.radius, amaterasu, time);
          ctx.restore();
          ctx.restore();
          return;
        }
        if (amaterasu) {
          // Outer writhing jet-black Amaterasu flame halo
          ctx.strokeStyle = "#09090d";
          ctx.lineWidth = r * 0.62;
          ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(-r * 0.55, 0, r * 1.12, -Math.PI * 0.44, Math.PI * 0.44); ctx.stroke();
          // Dancing black flame licks trailing behind crescent
          ctx.fillStyle = "#09090d";
          for (let i = -2; i <= 2; i++) {
            const fy = i * r * 0.34;
            const flick = Math.sin(time * 24 + i * 1.7) * 7;
            ctx.beginPath();
            ctx.moveTo(r * 0.3, fy - 7);
            ctx.quadraticCurveTo(-r * 0.5, fy + flick, -r * 0.92, fy + flick * 0.6);
            ctx.quadraticCurveTo(-r * 0.3, fy + 8, r * 0.3, fy + 7);
            ctx.closePath(); ctx.fill();
          }
        }
        ctx.strokeStyle = "#9333ea";
        ctx.shadowColor = amaterasu ? "#a855f7" : "#c084fc";
        ctx.shadowBlur = 22;
        ctx.lineWidth = r * 0.38;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 1.1, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
        ctx.strokeStyle = "#f5e9ff";
        ctx.lineWidth = r * 0.14;
        ctx.beginPath(); ctx.arc(-r * 0.48, 0, r * 1.06, -Math.PI * 0.38, Math.PI * 0.38); ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }
      if (p.style === "water_rasengan") {
        // Swirling translucent aqua-cyan & white pressurized water vortex spiral (Naruto Base Form water rasengan.jpg)
        const r = p.radius * 1.15;
        const g = ctx.createRadialGradient(0, 0, r * 0.14, 0, 0, r * 1.72);
        g.addColorStop(0, "rgba(255,255,255,0.94)");
        g.addColorStop(0.36, "rgba(103,232,249,0.78)");
        g.addColorStop(0.7, "rgba(6,182,212,0.42)");
        g.addColorStop(1, "rgba(6,182,212,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r * 1.72, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(time * 22);
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate(i * (Math.PI / 3));
          ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.9)" : "rgba(103,232,249,0.82)";
          ctx.lineWidth = Math.max(2.2, r * 0.11);
          ctx.beginPath();
          ctx.moveTo(r * 0.18, 0);
          ctx.quadraticCurveTo(r * 0.72, -r * 0.58, r * 1.38, -r * 0.14);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (p.style === "itachi_fireball") {
        const r = p.radius || 32;
        const fg = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.2);
        fg.addColorStop(0, "#fef08a"); fg.addColorStop(0.55, "#ea580c"); fg.addColorStop(1, "rgba(185,28,28,0)");
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore(); return;
      }
      if (p.style === "amaterasu_flame") {
        const r = p.radius || 30;
        ctx.fillStyle = "#09060b"; ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore(); return;
      }
      if (p.style === "yasaka_bead") {
        const r = p.radius || 20;
        ctx.fillStyle = "#ea580c"; ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore(); return;
      }
      if (p.style === "yata_wave") {
        const dir = Math.sign(p.vx) || 1;
        const r = p.radius || 44;
        ctx.scale(dir, 1);
        ctx.strokeStyle = "#991b1b"; ctx.lineWidth = r * 0.45;
        ctx.beginPath(); ctx.arc(-r * 0.5, 0, r * 1.1, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
        ctx.strokeStyle = "#fecaca"; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.restore(); return;
      }
      if (p.style === "pistol_kiss") {
        const r = p.radius || 22;
        ctx.fillStyle = "rgba(244,114,182,0.88)"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.85);
        ctx.bezierCurveTo(-r * 1.4, r * 0.05, -r * 1.1, -r * 0.95, 0, -r * 0.35);
        ctx.bezierCurveTo(r * 1.1, -r * 0.95, r * 1.4, r * 0.05, 0, r * 0.85);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.25, r * 0.22, r * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (p.style === "heart_arrow") {
        const dir = Math.sign(p.vx) || 1;
        ctx.scale(dir, 1);
        ctx.strokeStyle = "#fce7f3"; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(6, 0); ctx.stroke();
        ctx.fillStyle = "#ec4899"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(4, -8); ctx.lineTo(7, 0); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "mero_beam") {
        const dir = Math.sign(p.vx) || 1;
        const r = p.radius || 42;
        ctx.scale(dir, 1);
        ctx.fillStyle = "rgba(236,72,153,0.48)";
        ctx.beginPath(); ctx.roundRect(-r * 2.2, -r * 0.72, r * 3.1, r * 1.44, r * 0.6); ctx.fill();
        ctx.strokeStyle = "#fbcfe8"; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.beginPath(); ctx.roundRect(-r * 1.8, -r * 0.34, r * 2.4, r * 0.68, r * 0.32); ctx.fill();
        ctx.restore();
        return;
      }
      if (p.style === "koh_wave_blue" || p.style === "koh_wave_green" || p.style === "koh_wave_purple") {
        const dir = Math.sign(p.vx) || 1;
        const r = p.radius * (p.style === "koh_wave_purple" ? 1.55 : 1.28);
        const outer = p.style === "koh_wave_purple" ? "#a855f7" : p.style === "koh_wave_green" ? "#22c55e" : "#38bdf8";
        const mid = p.style === "koh_wave_purple" ? "#4ade80" : p.style === "koh_wave_green" ? "#86efac" : "#bae6fd";
        ctx.save();
        ctx.scale(dir, 1);
        ctx.lineCap = "round";
        if (p.style === "koh_wave_purple") {
          ctx.strokeStyle = "#09090d"; ctx.lineWidth = r * 0.56;
          ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 1.15, -Math.PI * 0.44, Math.PI * 0.44); ctx.stroke();
        }
        ctx.strokeStyle = outer; ctx.shadowColor = outer; ctx.shadowBlur = 22; ctx.lineWidth = r * 0.4;
        ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 1.12, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
        ctx.strokeStyle = mid; ctx.lineWidth = r * 0.22;
        ctx.beginPath(); ctx.arc(-r * 0.48, 0, r * 1.08, -Math.PI * 0.38, Math.PI * 0.38); ctx.stroke();
        ctx.strokeStyle = "#f0fdf4"; ctx.lineWidth = r * 0.09;
        ctx.beginPath(); ctx.arc(-r * 0.45, 0, r * 1.05, -Math.PI * 0.34, Math.PI * 0.34); ctx.stroke();
        ctx.restore();
        ctx.restore();
        return;
      }
      if (p.style === "fire_cone") {
        const dir = Math.sign(p.vx) || 1;
        ctx.scale(dir, 1);
        ctx.fillStyle = "#ff5b1f";
        ctx.strokeStyle = "#3b0b12";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-36, -6); ctx.quadraticCurveTo(20, -44, 40, 0); ctx.quadraticCurveTo(20, 44, -36, 6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe082";
        ctx.beginPath();
        ctx.moveTo(-24, -2); ctx.quadraticCurveTo(14, -22, 26, 0); ctx.quadraticCurveTo(14, 22, -24, 2); ctx.closePath();
        ctx.fill();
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
      // Also support standalone orb styles (Truth-Seeking Orb, Tailed Beast Bomb, Nine-Tail Rasengan)
      if (p.style === "beast_bomb") {
        // Blazing molten fiery orange-white Tailed Beast Bomb orb (matching Kurama bomb.jpg!)
        const r = p.radius;
        const g = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 2.15);
        g.addColorStop(0, "rgba(255,255,235,0.95)");
        g.addColorStop(0.32, "rgba(255,214,60,0.82)");
        g.addColorStop(0.62, "rgba(255,95,0,0.52)");
        g.addColorStop(1, "rgba(255,40,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2); ctx.fill();
        // Fiery molten-orange sphere core
        const bg = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r * 0.96);
        bg.addColorStop(0, "#fffde0");
        bg.addColorStop(0.45, "#fbbf24");
        bg.addColorStop(0.82, "#c2410c");
        bg.addColorStop(1, "#7c2d12");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.fill();
        // Swirling turbulent energy bands & molten veins
        ctx.strokeStyle = "#fff8b0"; ctx.lineWidth = Math.max(1.8, r * 0.12);
        const rot = time * 18;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.86, r * 0.36, rot * 0.4, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(255,235,120,0.72)"; ctx.lineWidth = Math.max(1.4, r * 0.09);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.78, r * 0.48, -rot * 0.35 + 1.0, 0, Math.PI * 2); ctx.stroke();
        // Incandescent white-hot tilted equator ring flare
        ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = Math.max(2.6, r * 0.22);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.38, r * 0.24, -0.45, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        return;
      }
      if (p.style === "tail_rasengan") {
        if (window.NarutoRig?.drawRasengan) {
          window.NarutoRig.drawRasengan(ctx, 0, 0, p.radius, time, false);
        } else {
          ctx.fillStyle = "rgba(56,189,248,0.42)";
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.48, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#0ea5e9";
          ctx.beginPath(); ctx.arc(0, 0, p.radius, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, p.radius * 0.9, p.radius * 0.35, time * 24, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.48, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        return;
      }
      if (p.style === "tso_orb") {
        const og = ctx.createRadialGradient(0, 0, p.radius * 0.55, 0, 0, p.radius * 1.9);
        og.addColorStop(0, "rgba(255,148,30,0.82)");
        og.addColorStop(0.5, "rgba(255,130,20,0.34)");
        og.addColorStop(1, "rgba(255,120,10,0)");
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(0, 0, p.radius * 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#151318";
        ctx.strokeStyle = "#ff8c1a";
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(0, 0, p.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }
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
    if (fx.kind === "sky_lightning" && window.SasukeRig?.drawSkyLightningBolt) {
      window.SasukeRig.drawSkyLightningBolt(ctx, fx.x, fx.yTop ?? 0, fx.yBottom ?? GROUND_Y, fx.maxLife - fx.life, 1 - p);
      ctx.restore();
      return;
    }
    if (fx.kind === "wind_vortex") {
      const r = lerp(22, fx.radius, Math.pow(p, 0.52));
      ctx.globalAlpha = (1 - p) * 0.9;
      const g = ctx.createRadialGradient(fx.x, fx.y, r * 0.08, fx.x, fx.y, r);
      g.addColorStop(0, "rgba(255,255,255,0.96)");
      g.addColorStop(0.42, "rgba(125,211,252,0.68)");
      g.addColorStop(0.76, "rgba(14,165,233,0.34)");
      g.addColorStop(1, "rgba(14,165,233,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 3.6 * (1 - p * 0.45);
      for (let i = 0; i < 6; i++) {
        const a = p * 9 + i * (Math.PI / 3);
        ctx.beginPath(); ctx.arc(fx.x, fx.y, r * (0.48 + (i % 2) * 0.28), a, a + 0.85); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(56,189,248,0.85)"; ctx.lineWidth = 2.0 * (1 - p * 0.5);
      ctx.beginPath(); ctx.arc(fx.x, fx.y, r * 0.94, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      return;
    }
    if (fx.kind === "bajrang_drop" && window.EmperorLuffyRig?.drawBajrangDrop) {
      window.EmperorLuffyRig.drawBajrangDrop(ctx, fx.x, fx.y, p, fx.maxLife - fx.life);
      ctx.restore();
      return;
    }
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

    drawArena(ctx, state.arena, state.time, state.cam.x);
    // 15-Second Tsukuyomi Sky Override (deep crimson sky, luminous white full moon, black ground, utility poles & wires, flying crows!)
    if (state.tsukuyomiAlpha > 0.02) {
      const ta = Math.min(1, state.tsukuyomiAlpha);
      ctx.save(); ctx.globalAlpha = ta;
      const tSky = ctx.createLinearGradient(0, -160, 0, GROUND_Y);
      tSky.addColorStop(0, "#5e0808"); tSky.addColorStop(0.55, "#8b1111"); tSky.addColorStop(1, "#2a0404");
      ctx.fillStyle = tSky; ctx.fillRect(-260, -160, WORLD_WIDTH + 520, GROUND_Y + 160);
      // Faint dark-red drifting cloud wisps
      const cd = (state.time * 18) % 520;
      ctx.fillStyle = "rgba(69,10,10,0.45)";
      for (let i = -1; i < 5; i++) {
        ctx.beginPath(); ctx.ellipse(i * 340 + cd - 120, 180 + (i % 2) * 70, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Huge luminous white full moon centered high in background
      const mx = 640 - (state.cam.x - 640) * 0.06, my = 235;
      const mg = ctx.createRadialGradient(mx, my, 40, mx, my, 240);
      mg.addColorStop(0, "rgba(255,255,255,0.98)"); mg.addColorStop(0.55, "rgba(254,226,226,0.35)"); mg.addColorStop(1, "rgba(127,29,29,0)");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 240, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(mx, my, 128, 0, Math.PI * 2); ctx.fill();
      // Solid black silhouette ground plane + tall utility poles & drooping power lines crossing the moon!
      ctx.fillStyle = "#060406";
      ctx.fillRect(-260, GROUND_Y, WORLD_WIDTH + 520, 220);
      for (const pxPole of [220, 640, 1060]) {
        ctx.fillRect(pxPole - 6, 120, 12, GROUND_Y - 120);
        ctx.fillRect(pxPole - 56, 195, 112, 8);
        ctx.fillRect(pxPole - 42, 238, 84, 6);
      }
      ctx.strokeStyle = "#060406"; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-260, 210); ctx.quadraticCurveTo(0, 260, 220, 198);
      ctx.quadraticCurveTo(430, 275, 640, 198);
      ctx.quadraticCurveTo(850, 268, 1060, 198);
      ctx.quadraticCurveTo(1300, 255, 1540, 210);
      ctx.stroke();
      // Continuous flock of silhouetted black crows flying across the moon/arena
      if (window.ItachiRig?.drawCrow) {
        for (let i = 0; i < 8; i++) {
          const cx = ((state.time * (85 + (i % 3) * 28) + i * 210) % (WORLD_WIDTH + 260)) - 130;
          const cy = 120 + (i % 4) * 62 + Math.sin(state.time * 2.5 + i) * 18;
          window.ItachiRig.drawCrow(ctx, cx, cy, 0.85 + (i % 2) * 0.25, Math.sin(state.time * 10 + i * 1.4));
        }
      }
      ctx.restore();
    }
    // Lightweight Gear 5 Onigashima night-battle sky, glowing moon/sun & drifting violet-blue clouds
    if (state.nikaAlpha > 0.02) {
      const na = Math.min(1, state.nikaAlpha);
      ctx.save();
      ctx.globalAlpha = na * 0.88;
      const skyG = ctx.createLinearGradient(0, -140, 0, GROUND_Y);
      skyG.addColorStop(0, "#0b1130");
      skyG.addColorStop(0.52, "#1f1d54");
      skyG.addColorStop(1, "#3b2369");
      ctx.fillStyle = skyG;
      ctx.fillRect(-260, -160, WORLD_WIDTH + 520, GROUND_Y + 160);
      // Glowing full moon / sun high center
      const mx = 640 - (state.cam.x - 640) * 0.08, my = 215;
      const mg = ctx.createRadialGradient(mx, my, 24, mx, my, 205);
      mg.addColorStop(0, "rgba(255,252,240,0.95)");
      mg.addColorStop(0.45, "rgba(186,230,253,0.45)");
      mg.addColorStop(0.75, "rgba(139,92,246,0.18)");
      mg.addColorStop(1, "rgba(11,17,48,0)");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, 205, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f8fbff";
      ctx.beginPath(); ctx.arc(mx, my, 92, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(199,210,254,0.32)";
      ctx.beginPath(); ctx.arc(mx - 22, my - 12, 22, 0, Math.PI * 2); ctx.arc(mx + 26, my + 18, 16, 0, Math.PI * 2); ctx.fill();
      // Layered drifting fluffy bluish-white & deep-violet cloud banks
      const drift = (state.time * 14) % 420;
      for (let i = -1; i < 6; i++) {
        const cx = i * 320 + drift * 0.4 - 160;
        ctx.fillStyle = i % 2 ? "rgba(30, 27, 75, 0.72)" : "rgba(76, 29, 149, 0.52)";
        ctx.beginPath();
        ctx.arc(cx - 75, 515, 68, 0, Math.PI * 2);
        ctx.arc(cx, 488, 86, 0, Math.PI * 2);
        ctx.arc(cx + 82, 518, 66, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(224, 242, 254, 0.14)";
        ctx.beginPath();
        ctx.arc(cx - 18, 466, 48, 0, Math.PI * 2);
        ctx.arc(cx + 42, 482, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle low edge white cloud puffs (never obscuring fighter silhouettes)
      ctx.fillStyle = "rgba(248, 250, 252, 0.46)";
      for (const ex of [60, 145, 1135, 1220]) {
        const bob = Math.sin(state.time * 2.1 + ex * 0.02) * 5;
        ctx.beginPath(); ctx.ellipse(ex, GROUND_Y - 10 + bob, 44, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Wavy local rubberized ground line
      if (state.rubberWaves && state.rubberWaves.length) {
        ctx.globalAlpha = na * 0.9;
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let x = -80; x <= WORLD_WIDTH + 80; x += 24) {
          let wy = GROUND_Y;
          for (const rw of state.rubberWaves) {
            const p = rw.life / rw.maxLife;
            const d = Math.abs(x - rw.x);
            if (d < 220) wy += Math.sin(d * 0.075 - (1 - p) * 18) * rw.amp * p * (1 - d / 220);
          }
          if (x === -80) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    // Bajrang Gun expanding ground warning shadow during startup telegraph
    if (state.fighters) {
      for (let i = 0; i < state.fighters.length; i++) {
        const ft = state.fighters[i];
        if (ft.def.rig === "emperor_straw" && ft.stage === 2 && ft.state === "ult" && !ft.ultFired) {
          const opp = state.fighters[1 - i];
          if (!opp) continue;
          const prog = Math.min(1, ft.stateTime / Math.max(0.1, ft.activeUltDef?.startup || 0.45));
          ctx.save();
          ctx.fillStyle = `rgba(15, 7, 25, ${0.22 + prog * 0.42})`;
          ctx.strokeStyle = `rgba(255, 56, 92, ${0.5 + prog * 0.45})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(opp.x, GROUND_Y + 4, 48 + prog * 110, 12 + prog * 24, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          // Looming giant Bajrang Gun fist emerging from clouds above target zone
          if (window.EmperorLuffyRig?.drawBajrangDrop) {
            window.EmperorLuffyRig.drawBajrangDrop(ctx, opp.x, GROUND_Y - 120 + (1 - prog) * -80, prog * 0.14, state.time);
          }
          ctx.restore();
        }
      }
    }
    if (window.SpatialField) SpatialField.draw(ctx,state.fields,state.time);

    // Ground impact crack/scorch decals (Android-safe, capped at 8)
    if (state.decals && state.decals.length) {
      for (const d of state.decals) {
        const a = Math.max(0, d.life / d.maxLife);
        ctx.save();
        ctx.globalAlpha = a * 0.42;
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(d.x, GROUND_Y + 4, d.r, d.r * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fill();
        ctx.restore();
      }
    }

    // Ambient stage particles (supports drifting blossom petals & sparks)
    for (const ap of state.ambient) {
      ctx.save();
      ctx.fillStyle = ap.color;
      ctx.globalAlpha = ap.alpha;
      if (ap.petal) {
        ctx.translate(ap.x, ap.y);
        ctx.rotate(state.time * 2.2 + (ap.phase || 0));
        ctx.beginPath(); ctx.ellipse(0, 0, ap.r * 1.35, ap.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(ap.x, ap.y, ap.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Body afterimages globally disabled across all fighters and all forms.

    // Temporary string doubles share their owner’s articulated presentation.
    for(const z of state.fields||[]){
      if(z.mode!=="clone")continue;
      const owner=state.fighters[z.owner];if(!owner)continue;
      ctx.save();
      if(owner.def.id==="doffy")ctx.globalAlpha=.58;
      drawFighter(ctx,{...owner,x:z.x,y:z.y+58,state:"attack",stateTime:(state.time*2)% .3,activeMove:owner.def.combo[0],facing:owner.facing},state.time,{noShadow:true});
      ctx.restore();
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

    // Subtle focus vignette during clash, beams, heavy flash, or KO slow-motion (zero ctx.filter)
    if (highAction || (state.slowMoTimer || 0) > 0) {
      ctx.save();
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, (state.slowMoTimer || 0) > 0 ? "rgba(180, 20, 42, 0.36)" : "rgba(0,0,0,0.42)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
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
      if(["pirate_profile","spatial_surgeon"].includes(fighterDef.rig)){
        dummy.x=w*.34;
        dummy.y=h*.79;
      }
      if (m.cinematic) dummy.shotPose = {pull:Math.min(1,age*1.4),drive:Math.min(1,Math.max(0,(age-.85)*6)),hit:0};
      drawFighter(ctx,dummy,time,{noShadow:true,scale:["pirate_profile","spatial_surgeon"].includes(fighterDef.rig) ? (m.cinematic ? .6 : .72) : m.cinematic ? .68 : .94});
    } else {
      if (example) previews.delete(canvas);
      if(fighterDef.id==="kaido"||fighterDef.id==="rocks")dummy.x-=11;
      drawFighter(ctx, dummy, time, { noShadow: true, scale: ({kaido:.96,bigmom:.98,blackbeard:1,mihawk:1.02,rocks:1.01})[fighterDef.id] || 1.08 });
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
