// Modular procedural character parts, auras, SVG portraits & move icons
window.CharacterParts = (() => {
  function drawAuraStyle(ctx, f, col, auraCfg, time, intensity) {
    const style = (auraCfg && auraCfg.style) || "plasma";
    const h = 132 + intensity * 38;
    const w = 44 + intensity * 28;
    const stage = f.stage || 0;
    const boosted = stage > 0 || f.overdrive;

    ctx.save();
    // Outer vertical energy flames
    const layers = stage >= 2 ? 4 : 3;
    for (let i = 0; i < layers; i++) {
      const phase = time * (9 + i * 2.5) + i * 2.1;
      const sway = Math.sin(phase) * (8 + i * 4);
      const grad = ctx.createRadialGradient(sway * 0.4, -58, 6, sway, -60, h * (0.62 + i * 0.1));
      grad.addColorStop(0, boosted ? col.secondary : col.primary);
      grad.addColorStop(0.5, col.aura);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = (0.28 + intensity * 0.28) * (1 - i * 0.18);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(sway * 0.3, -58, w + i * 10, h * 0.56 + Math.cos(phase) * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind vortex swirling rings
    if (style === "wind" || style === "wind_vortex" || style === "apex_storm") {
      const ringCount = style === "wind" ? 2 : style === "wind_vortex" ? 3 : 4;
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = style === "apex_storm" ? 3 : 2.2;
      for (let i = 0; i < ringCount; i++) {
        const yOff = -22 - ((time * 95 + i * 38) % 120);
        const rx = 28 + Math.sin(time * 7 + i) * 8 + i * 6;
        const rot = time * (5 + i) + i * 1.4;
        ctx.globalAlpha = (0.35 + intensity * 0.28) * (1 - Math.abs(yOff + 70) / 110);
        ctx.beginPath();
        ctx.ellipse(0, yOff, rx, rx * 0.24, Math.sin(time * 2 + i) * 0.12, rot, rot + Math.PI * 1.35);
        ctx.stroke();
      }
    }

    // Rising energy streaks
    const streaks = Math.max(4, (auraCfg && auraCfg.streaks) || (boosted ? 8 : 5));
    ctx.strokeStyle = boosted ? "#fff7cc" : col.secondary;
    ctx.lineWidth = stage >= 2 ? 2.8 : 2.3;
    for (let i = 0; i < streaks; i++) {
      const seed = (time * (style === "flame" ? 4.4 : 3.8) + i * 0.37) % 1;
      const sx = Math.sin(i * 4.2 + time * 3) * (w * 0.72);
      const sy = -seed * 145;
      ctx.globalAlpha = (1 - seed) * 0.75 * intensity;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.sin(time * 20 + i) * 6, sy - 24);
      ctx.stroke();
    }

    // Electric arcs when style is electric / apex_storm / frost_spark / gold_volt / sparks flag
    if (style === "electric" || style === "apex_storm" || style === "frost_spark" || style === "gold_volt" || (auraCfg && auraCfg.sparks) || f.overdrive) {
      ctx.globalAlpha = 0.8 * intensity;
      ctx.strokeStyle = style === "electric" ? "#a5f3fc" : style === "gold_volt" ? "#fff0a6" : style === "frost_spark" ? "#ddf7ff" : col.secondary;
      ctx.lineWidth = stage >= 2 ? 2.6 : 2.1;
      const arcs = style === "gold_volt" ? 4 : (stage >= 2 ? 3 : 2);
      for (let k = 0; k < arcs; k++) {
        ctx.beginPath();
        let ax = (Math.random() - 0.5) * 52;
        let ay = -14 - Math.random() * 96;
        ctx.moveTo(ax, ay);
        for (let s = 0; s < 3; s++) {
          ax += (Math.random() - 0.5) * 30;
          ay += (Math.random() - 0.5) * 24;
          ctx.lineTo(ax, ay);
        }
        ctx.stroke();
      }
    }

    // Smoky / shadow tendril aura (KUROGAMI)
    if (style === "shadow_flame") {
      ctx.strokeStyle = col.secondary;
      ctx.fillStyle = col.aura;
      for (let i = 0; i < 6; i++) {
        const seed = (time * 2.8 + i * 0.43) % 1;
        const wx = Math.sin(time * 5 + i * 2.1) * 24;
        const wy = -12 - seed * 124;
        ctx.globalAlpha = (1 - seed) * 0.62 * intensity;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 10 + (1 - seed) * 14, 16 + Math.sin(time * 9 + i) * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bright flame corona hugging silhouette (AKAGAMI / MIDORIGAMI)
    if (style === "emerald_flame" || style === "inferno") {
      ctx.fillStyle = col.secondary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 18;
      for (let i = 0; i < 7; i++) {
        const ph = time * 11 + i * 1.3;
        const fx = Math.sin(ph) * 22 + (i - 3) * 5;
        const fy = -26 - ((time * 120 + i * 24) % 98);
        const fr = 6 + Math.sin(ph * 1.4) * 3;
        ctx.globalAlpha = 0.55 * intensity;
        ctx.beginPath();
        ctx.moveTo(fx - fr, fy + fr);
        ctx.quadraticCurveTo(fx + Math.sin(ph) * 6, fy - fr * 2.2, fx + fr, fy + fr);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Orbiting energy motes / blades
    const orbiters = (auraCfg && auraCfg.orbiters) || 0;
    if (orbiters > 0) {
      ctx.fillStyle = col.secondary;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < orbiters; i++) {
        const a = time * 4.2 + (i * Math.PI * 2) / orbiters;
        const ox = Math.cos(a) * 52;
        const oy = -68 + Math.sin(a * 1.2) * 18;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(a + Math.PI * 0.5);
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 8);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawAccessory(ctx, acc, pose, col, time, scale, f) {
    const vxDrag = f ? Math.min(28, Math.abs(f.vx || 0) * 0.045) : 0;
    const vyLift = f ? Math.max(-14, Math.min(18, (f.vy || 0) * -0.025)) : 0;
    const wave = Math.sin(time * 11) * 8;
    const wave2 = Math.cos(time * 9) * 6;
    const color = acc.color || col.primary;
    const accent = acc.accent || col.secondary;
    ctx.save();
    if (acc.preset === "scarf") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 2, pose.shoulderY - 6);
      ctx.quadraticCurveTo(pose.shoulderX - 28 - vxDrag * 0.5, pose.shoulderY + 2 + vyLift * 0.4 + wave * 0.5, pose.shoulderX - 58 - vxDrag, pose.shoulderY + 18 + vyLift + wave);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 2, pose.shoulderY - 4);
      ctx.quadraticCurveTo(pose.shoulderX - 22 - vxDrag * 0.4, pose.shoulderY - 12 + vyLift * 0.3 - wave2 * 0.4, pose.shoulderX - 46 - vxDrag * 0.8, pose.shoulderY - 4 + vyLift * 0.7 + wave2);
      ctx.stroke();
    } else if (acc.preset === "cape" || acc.preset === "split_cape") {
      ctx.fillStyle = color;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 4, pose.shoulderY - 4);
      ctx.quadraticCurveTo(pose.shoulderX - 26, pose.hipY - 8 + wave * 0.3, pose.hipX - 48, pose.hipY + 34 + wave);
      ctx.lineTo(pose.hipX - 24, pose.hipY + 24 + wave2 * 0.6);
      ctx.lineTo(pose.hipX - 10, pose.hipY + 30 + wave * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc.preset === "halo_ring") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(pose.shoulderX - 12, pose.headY - 2, 26, 0, Math.PI * 2);
      ctx.stroke();
    } else if (acc.preset === "wing_blades") {
      ctx.fillStyle = color;
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = col.primary;
      ctx.shadowBlur = 12;
      for (let i = 0; i < 3; i++) {
        const ang = -0.35 - i * 0.32 + Math.sin(time * 8 + i) * 0.06;
        ctx.save();
        ctx.translate(pose.shoulderX - 8, pose.shoulderY + 2);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-48 + i * 8, -10);
        ctx.lineTo(-34 + i * 6, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (acc.preset === "torn_cape") {
      // Dramatic shredded dark mantle billowing from collar
      ctx.fillStyle = color;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX + 2, pose.shoulderY - 8);
      ctx.quadraticCurveTo(pose.shoulderX - 24, pose.hipY - 2 + wave * 0.4, pose.hipX - 64, pose.hipY + 26 + wave);
      ctx.lineTo(pose.hipX - 46, pose.hipY + 14 + wave2 * 0.7);
      ctx.lineTo(pose.hipX - 36, pose.hipY + 34 + wave * 0.8);
      ctx.lineTo(pose.hipX - 18, pose.hipY + 18 + wave2 * 0.5);
      ctx.lineTo(pose.shoulderX - 4, pose.shoulderY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc.preset === "flame_fists" || acc.preset === "lightning_fists") {
      const isBolt = acc.preset === "lightning_fists";
      const pts = [[pose.lHandX, pose.lHandY], [pose.rHandX, pose.rHandY]];
      for (const [fx, fy] of pts) {
        const g = ctx.createRadialGradient(fx, fy, 2, fx, fy, 18);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.45, accent);
        g.addColorStop(0.8, color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, 16 + Math.sin(time * 24) * 3, 0, Math.PI * 2);
        ctx.fill();
        if (isBolt) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + Math.sin(time * 32) * 18, fy - 12);
          ctx.lineTo(fx + Math.cos(time * 27) * 20, fy + 10);
          ctx.stroke();
        }
      }
    } else if (acc.preset === "sash") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.hipX - 4, pose.hipY);
      ctx.quadraticCurveTo(pose.hipX - 26, pose.hipY + 8 + wave * 0.4, pose.hipX - 46, pose.hipY + 22 + wave);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHair(ctx, hair, pose, headR, col, time) {
    if (!hair || !hair.preset) return;
    const wave = Math.sin(time * 10) * 4;
    const len = hair.length || 1.0;
    const c = hair.color || col.primary;
    const hi = hair.highlight || col.secondary;
    ctx.save();
    ctx.fillStyle = c;
    ctx.strokeStyle = hi;
    ctx.lineWidth = 1.4;
    const hx = pose.headX;
    const hy = pose.headY;

    if (hair.preset === "wild_spikes") {
      ctx.beginPath();
      ctx.moveTo(hx - 10, hy - 6);
      ctx.lineTo(hx - 24 * len, hy - 16 + wave * 0.3);
      ctx.lineTo(hx - 12, hy - 14);
      ctx.lineTo(hx - 16 * len, hy - 30 * len + wave * 0.2);
      ctx.lineTo(hx - 2, hy - 16);
      ctx.lineTo(hx + 2, hy - 34 * len);
      ctx.lineTo(hx + 10, hy - 16);
      ctx.lineTo(hx + 18 * len, hy - 26 * len - wave * 0.2);
      ctx.lineTo(hx + 12, hy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hair.preset === "swept_bangs") {
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy - 2);
      ctx.quadraticCurveTo(hx - 18, hy - 24 * len, hx + 10, hy - 22);
      ctx.lineTo(hx + 16, hy - 6);
      ctx.lineTo(hx + 6, hy - 8);
      ctx.lineTo(hx - 4, hy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hair.preset === "long_ponytail" || hair.preset === "topknot") {
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 10);
      ctx.quadraticCurveTo(hx - 28 * len, hy - 18 + wave * 0.4, hx - 38 * len, hy + 8 + wave);
      ctx.quadraticCurveTo(hx - 20, hy + 2 + wave * 0.5, hx - 8, hy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hair.preset === "ice_crest") {
      // Swept-back crystalline energy hair blade (SHIROGAMI)
      ctx.fillStyle = c;
      ctx.strokeStyle = hi;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = hi;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 10);
      ctx.quadraticCurveTo(hx - 20, hy - 54 * len, hx + 18, hy - 68 * len + wave * 0.4);
      ctx.lineTo(hx - 4, hy - 44 * len);
      ctx.lineTo(hx + 22, hy - 42 * len - wave * 0.3);
      ctx.lineTo(hx - 6, hy - 22);
      ctx.lineTo(hx - 22, hy - 34 * len + wave * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hair.preset === "bolt_spikes") {
      // Big angular electrified hair crown (KIGAMI)
      ctx.fillStyle = c;
      ctx.strokeStyle = hi;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = hi;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(hx - 14, hy - 4);
      ctx.lineTo(hx - 30 * len, hy - 24 + wave * 0.2);
      ctx.lineTo(hx - 14, hy - 20);
      ctx.lineTo(hx - 22 * len, hy - 46 * len);
      ctx.lineTo(hx - 4, hy - 26);
      ctx.lineTo(hx + 4, hy - 54 * len);
      ctx.lineTo(hx + 12, hy - 28);
      ctx.lineTo(hx + 28 * len, hy - 40 * len - wave * 0.2);
      ctx.lineTo(hx + 14, hy - 14);
      ctx.lineTo(hx + 12, hy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (hair.preset === "cropped_fierce") {
      ctx.beginPath();
      ctx.arc(hx - 1, hy - 3, headR + 1.5, Math.PI * 0.9, Math.PI * 2.05);
      ctx.lineTo(hx + 10, hy - 10);
      ctx.lineTo(hx - 12, hy - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHeadgear(ctx, gear, pose, col, time) {
    if (!gear || !gear.preset) return;
    const c = gear.color || "#222";
    const trim = gear.trim || col.secondary;
    const hx = pose.headX;
    const hy = pose.headY;
    ctx.save();
    if (gear.preset === "conical_hat") {
      // Wide ronin bamboo/steel hat
      ctx.fillStyle = c;
      ctx.strokeStyle = trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx - 34, hy - 4);
      ctx.quadraticCurveTo(hx, hy - 28, hx + 34, hy - 4);
      ctx.quadraticCurveTo(hx, hy + 3, hx - 34, hy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hat crown highlight band
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hx - 18, hy - 11);
      ctx.quadraticCurveTo(hx, hy - 18, hx + 18, hy - 11);
      ctx.stroke();
    } else if (gear.preset === "headband") {
      ctx.strokeStyle = c;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy - 6);
      ctx.lineTo(hx + 13, hy - 6);
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(hx + 4, hy - 9, 7, 6);
    } else if (gear.preset === "horns_pair") {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy - 10);
      ctx.lineTo(hx - 14, hy - 28);
      ctx.lineTo(hx + 4, hy - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx + 6, hy - 10);
      ctx.lineTo(hx + 18, hy - 26);
      ctx.lineTo(hx + 12, hy - 8);
      ctx.closePath();
      ctx.fill();
    } else if (gear.preset === "straw_hat") {
      ctx.fillStyle = c;
      ctx.strokeStyle = trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(hx, hy - 8, 28, 6, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx, hy - 10, 14, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy - 11);
      ctx.lineTo(hx + 13, hy - 11);
      ctx.stroke();
    } else if (gear.preset === "crown_crest") {
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.moveTo(hx - 11, hy - 11);
      ctx.lineTo(hx - 14, hy - 26);
      ctx.lineTo(hx - 3, hy - 16);
      ctx.lineTo(hx, hy - 30);
      ctx.lineTo(hx + 5, hy - 16);
      ctx.lineTo(hx + 15, hy - 25);
      ctx.lineTo(hx + 11, hy - 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOutfit(ctx, outfit, pose, col) {
    if (!outfit) return;
    ctx.save();
    if (outfit.torsoPreset === "wrap_haori") {
      ctx.strokeStyle = outfit.secondary || col.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 6, pose.shoulderY + 2);
      ctx.lineTo(pose.hipX + 5, pose.hipY - 2);
      ctx.moveTo(pose.shoulderX + 6, pose.shoulderY + 2);
      ctx.lineTo(pose.hipX - 4, pose.hipY - 2);
      ctx.stroke();
    } else if (outfit.torsoPreset === "vest_open") {
      ctx.strokeStyle = outfit.primary || col.primary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 7, pose.shoulderY + 2);
      ctx.lineTo(pose.hipX - 7, pose.hipY - 4);
      ctx.moveTo(pose.shoulderX + 7, pose.shoulderY + 2);
      ctx.lineTo(pose.hipX + 7, pose.hipY - 4);
      ctx.stroke();
    } else if (outfit.torsoPreset === "dark_collar") {
      ctx.strokeStyle = outfit.primary || "#1d1f26";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 10, pose.shoulderY - 6);
      ctx.lineTo(pose.shoulderX + 10, pose.shoulderY - 4);
      ctx.stroke();
      ctx.strokeStyle = outfit.secondary || col.secondary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pose.shoulderX - 10, pose.shoulderY - 4);
      ctx.lineTo(pose.shoulderX + 10, pose.shoulderY - 2);
      ctx.stroke();
    } else if (outfit.torsoPreset === "armored_greaves") {
      // Crisp white/gold angular waist & knee plates (KIGAMI)
      ctx.fillStyle = outfit.secondary || "#f8fafc";
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pose.hipX - 10, pose.hipY - 8);
      ctx.lineTo(pose.hipX + 10, pose.hipY - 8);
      ctx.lineTo(pose.hipX + 6, pose.hipY + 12);
      ctx.lineTo(pose.hipX - 6, pose.hipY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (outfit.torsoPreset === "armored_chest") {
      ctx.fillStyle = outfit.primary || col.primary;
      ctx.strokeStyle = outfit.secondary || col.secondary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pose.shoulderX - 8, pose.shoulderY + 2, 11, Math.PI * 0.7, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
    }
    if (outfit.belt && outfit.belt.preset === "sash") {
      ctx.strokeStyle = outfit.belt.color || col.accent || col.secondary;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pose.hipX - 9, pose.hipY + 1);
      ctx.lineTo(pose.hipX + 9, pose.hipY + 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMarkings(ctx, markings, pose, col) {
    if (!Array.isArray(markings)) return;
    ctx.save();
    for (const m of markings) {
      ctx.strokeStyle = m.color || col.accent || col.secondary;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      if (m.preset === "cheek_scar") {
        ctx.beginPath();
        ctx.moveTo(pose.headX + 3, pose.headY + 3);
        ctx.lineTo(pose.headX + 10, pose.headY + 6);
        ctx.stroke();
      } else if (m.preset === "eye_slash") {
        ctx.beginPath();
        ctx.moveTo(pose.headX + 5, pose.headY - 8);
        ctx.lineTo(pose.headX + 7, pose.headY + 7);
        ctx.stroke();
      } else if (m.preset === "eye_mask") {
        // Sleek dark hero band across eyes (AKAGAMI)
        ctx.fillStyle = m.color || "#171717";
        ctx.beginPath();
        ctx.moveTo(pose.headX - 8, pose.headY - 5);
        ctx.lineTo(pose.headX + 13, pose.headY - 6);
        ctx.lineTo(pose.headX + 12, pose.headY + 2);
        ctx.lineTo(pose.headX - 6, pose.headY + 1);
        ctx.closePath();
        ctx.fill();
      } else if (m.preset === "forehead_crest") {
        ctx.fillStyle = m.color || col.secondary;
        ctx.beginPath();
        ctx.moveTo(pose.headX + 2, pose.headY - 10);
        ctx.lineTo(pose.headX + 5, pose.headY - 6);
        ctx.lineTo(pose.headX + 2, pose.headY - 2);
        ctx.lineTo(pose.headX - 1, pose.headY - 6);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawWeapon(ctx, w, pose, col, f) {
    const anchorX = w.anchor === "lHand" ? pose.lHandX : w.anchor === "back" ? pose.shoulderX - 10 : pose.rHandX;
    const anchorY = w.anchor === "lHand" ? pose.lHandY : w.anchor === "back" ? pose.shoulderY + 6 : pose.rHandY;
    const len = w.length || 56;
    let ang = w.angle ?? -0.55;
    if (f.state === "attack") {
      const st = (f.comboStep || 0) % 4;
      ang = st === 0 ? 0.1 : st === 1 ? -0.95 : st === 2 ? -0.45 : 0.35;
    } else if (f.state === "run") {
      ang = -2.65;
    } else if (f.state === "dash") {
      ang = 2.65;
    } else if (f.state === "block") {
      ang = -1.4;
    } else if (f.state === "special" || f.state === "ult") {
      ang = -0.1;
    } else if (w.anchor === "back") {
      ang = -2.25;
    }

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(ang);
    if (w.preset === "curved_blade") {
      // Hilt & guard
      ctx.strokeStyle = "#2b211a";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(2, 0);
      ctx.stroke();
      ctx.strokeStyle = col.accent || "#ffbe55";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(2, -7);
      ctx.lineTo(2, 7);
      ctx.stroke();
      // Luminous curved blade
      ctx.strokeStyle = w.edge || col.outline;
      ctx.shadowColor = w.edge || col.primary;
      ctx.shadowBlur = f.stage >= 1 ? 14 : 6;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(len * 0.55, -7, len, -14);
      ctx.stroke();
      ctx.strokeStyle = w.color || "#ffffff";
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(len * 0.55, -6, len - 2, -13);
      ctx.stroke();
    } else if (w.preset === "staff_bo") {
      ctx.strokeStyle = w.color || col.primary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-len * 0.55, 0);
      ctx.lineTo(len * 0.65, 0);
      ctx.stroke();
    } else if (w.preset === "flame_sword") {
      // Crisp broadsword wreathed in rising emerald/energy flames (MIDORIGAMI)
      ctx.strokeStyle = "#4d3420";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(2, 0);
      ctx.stroke();
      ctx.strokeStyle = "#78512f";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(3, -10);
      ctx.lineTo(3, 10);
      ctx.stroke();
      // Rising aura flames along blade
      ctx.strokeStyle = w.edge || col.secondary;
      ctx.shadowColor = w.edge || col.secondary;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(len + 6, -4);
      ctx.stroke();
      ctx.globalAlpha = 1;
      // Steel blade
      ctx.fillStyle = w.color || "#e2f5ec";
      ctx.strokeStyle = w.edge || col.secondary;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(len - 4, -4);
      ctx.lineTo(len + 10, 0);
      ctx.lineTo(len - 4, 4);
      ctx.lineTo(4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (w.preset === "great_sword") {
      ctx.fillStyle = w.color || "#cbd5e1";
      ctx.strokeStyle = w.edge || col.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -6);
      ctx.lineTo(len, -4);
      ctx.lineTo(len + 10, 0);
      ctx.lineTo(len, 5);
      ctx.lineTo(2, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (w.preset === "spear_lance") {
      ctx.strokeStyle = w.color || col.secondary;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.fillStyle = w.edge || col.primary;
      ctx.beginPath();
      ctx.moveTo(len, -5);
      ctx.lineTo(len + 16, 0);
      ctx.lineTo(len, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEyes(ctx, style, headX, headY, scale, col, boosted) {
    ctx.save();
    ctx.fillStyle = boosted ? "#ffffff" : col.eye;
    ctx.shadowColor = col.primary;
    ctx.shadowBlur = 10;
    if (style === "visor") {
      ctx.fillRect(headX + 1 * scale, headY - 4 * scale, 12 * scale, 4.5 * scale);
    } else if (style === "mask_slit") {
      ctx.fillRect(headX + 3 * scale, headY - 3 * scale, 9 * scale, 2.5 * scale);
    } else if (style === "glowing_ring") {
      ctx.strokeStyle = boosted ? "#ffffff" : col.eye;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(headX + 7 * scale, headY - 2 * scale, 4 * scale, 0, Math.PI * 2);
      ctx.stroke();
    } else if (style === "fierce") {
      ctx.beginPath();
      ctx.moveTo(headX + 1 * scale, headY - 5 * scale);
      ctx.lineTo(headX + 11 * scale, headY - 2 * scale);
      ctx.lineTo(headX + 8 * scale, headY + 2 * scale);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(headX + 2, headY - 2);
      ctx.lineTo(headX + 11 * scale, headY - 5 * scale);
      ctx.lineTo(headX + 9 * scale, headY + 1 * scale);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBackLayer(ctx, f, pose, time, scale, col, ev) {
    const app = f.def.appearance;
    if (!app) return;
    ctx.save();
    ctx.scale(scale, scale);

    for (const acc of app.accessories || []) {
      if (acc.layer !== "front") drawAccessory(ctx, acc, pose, col, time, 1, f);
    }
    if (ev && Array.isArray(ev.extraParts)) {
      for (const part of ev.extraParts) {
        if (part.layer !== "front") drawAccessory(ctx, part, pose, col, time, 1, f);
      }
    }
    if (app.outfit && app.outfit.belt && app.outfit.belt.preset === "sash") {
      drawAccessory(ctx, { preset: "sash", color: app.outfit.belt.color || col.accent || col.secondary }, pose, col, time, 1, f);
    }
    for (const w of app.weapons || []) {
      if (w.anchor === "back") drawWeapon(ctx, w, pose, col, f);
    }
    if (app.hair && (app.hair.preset === "long_ponytail" || app.hair.preset === "topknot")) {
      drawHair(ctx, app.hair, pose, app.proportions.headR || 13, col, time);
    }
    ctx.restore();
  }

  function drawFrontLayer(ctx, f, pose, time, scale, col, ev) {
    const app = f.def.appearance;
    if (!app) return;
    ctx.save();
    ctx.scale(scale, scale);

    if (app.outfit) drawOutfit(ctx, app.outfit, pose, col);
    if (app.hair && app.hair.preset !== "long_ponytail" && app.hair.preset !== "topknot") {
      drawHair(ctx, app.hair, pose, app.proportions.headR || 13, col, time);
    }
    if (app.headgear) drawHeadgear(ctx, app.headgear, pose, col, time);
    if (app.markings) drawMarkings(ctx, app.markings, pose, col);
    for (const acc of app.accessories || []) {
      if (acc.layer === "front") drawAccessory(ctx, acc, pose, col, time, 1);
    }
    if (ev && Array.isArray(ev.extraParts)) {
      for (const part of ev.extraParts) {
        if (part.layer === "front") drawAccessory(ctx, part, pose, col, time, 1);
      }
    }
    for (const w of app.weapons || []) {
      if (w.anchor !== "back") drawWeapon(ctx, w, pose, col, f);
    }
    ctx.restore();
  }

  function renderPortraitSvg(def, stage = 0) {
    const custom = window.FighterRigs?.portrait(def, stage);
    if (custom) return custom;
    const col = window.CharacterRegistry ? window.CharacterRegistry.resolveColors(def, stage) : def.colors;
    const app = def.appearance || {};
    let back = "";
    let front = "";
    if (app.accessories && app.accessories.some((a) => a.preset === "scarf")) {
      front += `<path d="M9 28 Q20 22 31 28 L33 34 Q20 30 7 34 Z" fill="${col.primary}" stroke="${col.secondary}" stroke-width="1"/>`;
    }
    if (app.headgear && app.headgear.preset === "conical_hat") {
      front += `<path d="M3 16 Q20 3 37 16 Q20 19 3 16 Z" fill="${app.headgear.color || "#222"}" stroke="${app.headgear.trim || col.secondary}" stroke-width="1.3"/>`;
    } else if (app.headgear && app.headgear.preset === "horns_pair") {
      front += `<path d="M12 12 L7 4 L16 9 Z M28 12 L33 4 L24 9 Z" fill="${col.secondary}"/>`;
    } else if (app.headgear && app.headgear.preset === "straw_hat") {
      front += `<ellipse cx="20" cy="13" rx="14" ry="3.5" fill="${app.headgear.color || "#d6a45b"}" stroke="${col.primary}" stroke-width="1.2"/>`;
    } else if (app.hair && app.hair.preset === "ice_crest") {
      back += `<path d="M12 14 Q14 2 33 6 L22 12 L34 14 L18 18 Z" fill="${col.primary}" stroke="${col.secondary}" stroke-width="1.2"/>`;
    } else if (app.hair && app.hair.preset === "bolt_spikes") {
      back += `<path d="M9 17 L4 8 L13 11 L15 2 L20 10 L27 3 L26 12 L35 9 L29 18 Z" fill="${app.hair.color || col.primary}" stroke="${col.secondary}" stroke-width="1"/>`;
    } else if (app.hair && app.hair.preset === "wild_spikes") {
      back += `<path d="M10 15 L5 7 L14 10 L17 2 L22 9 L30 5 L27 14 Z" fill="${app.hair.color || col.primary}" stroke="${col.secondary}" stroke-width="0.9"/>`;
    } else if (def.silhouette === "crimson_knight") {
      // IGNIS — Crimson Shadow Knight portrait
      back += `<path d="M18 10 Q8 2 2 14 Q11 10 18 14 Z" fill="${col.primary}" stroke="${col.secondary}" stroke-width="1"/>`;
      back += `<path d="M8 38 L13 24 L27 24 L32 38 Z" fill="#22070d" stroke="${col.outline}" stroke-width="1.2"/>`;
      return `<svg viewBox="0 0 40 40" width="100%" height="100%">
        ${back}
        <path d="M12 37 Q20 24 28 37" fill="#140b0f" stroke="${col.outline}" stroke-width="2"/>
        <path d="M12 18 L18 8 L28 13 L29 22 L20 27 L12 23 Z" fill="#1a080d" stroke="${col.outline}" stroke-width="1.8"/>
        <rect x="18" y="15.5" width="9.5" height="2.8" rx="1" fill="${stage >= 2 ? "#fff0f2" : col.eye}"/>
        ${stage >= 2 ? `<path d="M15 11 L10 2 L19 8 Z M24 10 L31 3 L27 13 Z" fill="${col.secondary}"/>` : ""}
      </svg>`;
    } else if (def.silhouette === "hiro") {
      // HIRO — Stage-aware portrait: Base = clean white circular head, NO cape; Awakened/Apex = red cape + golden aura glint
      const cape = stage >= 1 ? `<path d="M8 38 Q12 24 20 25 Q28 24 32 38 Z" fill="${stage >= 2 ? "#b91c1c" : "#dc2626"}" stroke="${stage >= 2 ? "#ffe66d" : "#ff8a8a"}" stroke-width="1.2"/>` : "";
      const swordGlint = stage >= 1 ? `<line x1="31" y1="26" x2="38" y2="6" stroke="${stage >= 2 ? "#ffffff" : "#ffe66d"}" stroke-width="2.4" stroke-linecap="round"/>` : "";
      const eyeC = stage >= 2 ? "#d97706" : "#141418";
      return `<svg viewBox="0 0 40 40" width="100%" height="100%">
        ${cape}
        <path d="M12 37 Q20 24 28 37" fill="#141418" stroke="${col.outline}" stroke-width="1.8"/>
        <circle cx="20" cy="18" r="8.8" fill="#f8fafc" stroke="${col.outline}" stroke-width="2"/>
        <circle cx="19" cy="17.5" r="1.4" fill="${eyeC}"/>
        <circle cx="24" cy="17.5" r="1.4" fill="${eyeC}"/>
        <path d="M16.5 14 L20.5 15 M22.5 15 L26 14" stroke="${eyeC}" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M18.5 21.8 Q21.5 23.2 24 21.4" stroke="${eyeC}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        ${swordGlint}
      </svg>`;
    } else if (def.silhouette === "solar") {
      back += `<path d="M12 13 L8 4 L18 9 L20 2 L24 9 L32 5 L27 13 Z" fill="${col.primary}"/>`;
    } else if (def.silhouette === "storm") {
      back += `<path d="M14 11 L6 4 L13 9 L3 1" stroke="${col.primary}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 10 L14 3 L19 1" stroke="${col.secondary}" stroke-width="1.4" fill="none"/>`;
    } else if (def.silhouette === "titan") {
      // TITAN — Heavy armored purple juggernaut portrait with swept horns
      return `<svg viewBox="0 0 40 40" width="100%" height="100%">
        <path d="M5 38 Q12 22 20 25 Q28 22 35 38 Z" fill="${col.primary}" stroke="#201028" stroke-width="1.6"/>
        <path d="M12 13 L5 2 L16 10 Z M28 13 L35 2 L24 10 Z" fill="${col.secondary}"/>
        <circle cx="20" cy="18" r="9.2" fill="${col.body}" stroke="${col.outline}" stroke-width="2.2"/>
        <path d="M17 15.5 L26 16.5 L24 19.5 Z" fill="${stage >= 2 ? "#ffffff" : col.eye}"/>
        <polygon points="20,27 23,31 20,35 17,31" fill="${stage >= 1 ? col.secondary : col.primary}"/>
      </svg>`;
    } else if (def.silhouette === "wraith") {
      back += `<path d="M10 22 A11 11 0 0 1 18 5" stroke="${col.primary}" stroke-width="2.2" fill="none"/>`;
    }
    const scar = app.markings && app.markings.some((m) => m.preset === "cheek_scar")
      ? `<line x1="22" y1="19" x2="27" y2="21" stroke="${col.accent || col.secondary}" stroke-width="1.3"/>`
      : "";
    return `<svg viewBox="0 0 40 40" width="100%" height="100%">
      ${back}
      <path d="M12 37 Q20 24 28 37" fill="${col.body}" stroke="${col.outline}" stroke-width="2"/>
      <circle cx="20" cy="18" r="8.5" fill="${col.body}" stroke="${col.outline}" stroke-width="2.2"/>
      <path d="M18 16 L26 14.5 L24 19 Z" fill="${stage > 0 ? "#ffffff" : col.eye}"/>
      ${scar}
      ${front}
    </svg>`;
  }

  function renderIcon(iconSpec, colors, size = 20) {
    if (window.ActionIcons && window.ActionIcons.render) {
      return window.ActionIcons.render(iconSpec, colors, size);
    }
    const preset = (iconSpec && iconSpec.preset) || "default";
    const c1 = (colors && colors.primary) || "#38bdf8";
    const c2 = (colors && colors.secondary) || "#ffffff";
    const shapes = {
      slash_h: `<path d="M4 16 Q12 6 20 8 Q13 13 6 19 Z" fill="${c2}" stroke="${c1}" stroke-width="1.3"/>`,
      slash_arc: `<path d="M5 17 A10 10 0 0 1 18 5" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 19 A8 8 0 0 1 19 8" stroke="${c1}" stroke-width="1.5" fill="none"/>`,
      dash_strike: `<path d="M2 12 L15 12 M12 6 L21 12 L12 18" stroke="${c2}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 8 L9 8 M3 16 L9 16" stroke="${c1}" stroke-width="1.6"/>`,
      fan: `<path d="M4 12 L20 5 M4 12 L21 12 M4 12 L20 19" stroke="${c2}" stroke-width="2.2" stroke-linecap="round"/><circle cx="5" cy="12" r="2.2" fill="${c1}"/>`,
      boomerang: `<path d="M7 18 A8 8 0 1 1 18 13" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M9 15 A5 5 0 1 1 16 11" stroke="${c1}" stroke-width="1.6" fill="none"/>`,
      orb: `<circle cx="12" cy="12" r="7" fill="${c1}" opacity="0.65"/><circle cx="12" cy="12" r="4" fill="${c2}"/>`,
      shockwave: `<ellipse cx="12" cy="16" rx="9" ry="3.2" stroke="${c1}" stroke-width="2" fill="none"/><path d="M12 4 L12 15 M7 10 L12 15 L17 10" stroke="${c2}" stroke-width="2" fill="none"/>`,
      beam: `<rect x="2" y="8" width="20" height="8" rx="4" fill="${c1}" opacity="0.8"/><rect x="2" y="10.2" width="20" height="3.6" rx="1.8" fill="${c2}"/>`,
      blink_pillar: `<rect x="9" y="2" width="6" height="20" rx="2" fill="${c1}"/><rect x="11" y="2" width="2" height="20" fill="${c2}"/><ellipse cx="12" cy="20" rx="8" ry="2.5" stroke="${c2}" stroke-width="1.4" fill="none"/>`,
      nova: `<circle cx="12" cy="12" r="8" stroke="${c1}" stroke-width="2.2" fill="none"/><path d="M12 2 L14 9 L21 12 L14 15 L12 22 L10 15 L3 12 L10 9 Z" fill="${c2}"/>`,
      barrage: `<path d="M4 7 L18 7 M6 12 L20 12 M4 17 L18 17" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"/><circle cx="19" cy="7" r="1.8" fill="${c1}"/><circle cx="21" cy="12" r="1.8" fill="${c1}"/><circle cx="19" cy="17" r="1.8" fill="${c1}"/>`,
      evolve: `<path d="M12 2 L15 9 L22 10 L16 14 L18 21 L12 17 L6 21 L8 14 L2 10 L9 9 Z" fill="${c2}" stroke="${c1}" stroke-width="1.2"/>`,
      kick: `<path d="M5 17 L18 7" stroke="${c2}" stroke-width="3.2" stroke-linecap="round"/><circle cx="18" cy="7" r="3" fill="${c1}"/>`,
      default: `<polygon points="12,3 20,12 12,21 4,12" fill="${c1}" stroke="${c2}" stroke-width="1.5"/>`,
    };
    const body = shapes[preset] || shapes.default;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
  }

  return {
    drawAuraStyle,
    drawBackLayer,
    drawFrontLayer,
    drawEyes,
    renderPortraitSvg,
    renderIcon,
  };
})();
