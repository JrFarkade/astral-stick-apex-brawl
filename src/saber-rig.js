// One-armed saber fighter rig (local review only).
// Anatomical invariant: left arm is never modeled, positioned away from shoulder, or drawn.
window.SaberRig = (() => {
  const INK = "#15121d";
  const SKIN = "#e8b388";
  const HAIR = "#b52126";
  const HAIR_DARK = "#781118";
  const HAIR_LIGHT = "#de3e3d";
  const STUBBLE = "#4d2f24";
  const SCAR = "#5a1d1f";
  const CAPE = "#0f101c";
  const CAPE_LINING = "#1e2035";
  const CAPE_RIM = "#2c304d";
  const SHIRT = "#f3eff0";
  const SHIRT_SHADOW = "#c9bfc4";
  const SASH = "#a3242b";
  const TROUSERS = "#967e81";
  const TROUSERS_SHADOW = "#6b5659";
  const FLOWER = "#d0c370";
  const STEM = "#556634";
  const SOLE = "#3b2820";
  const STRAP = "#52382c";
  const STUD = "#b8a58e";
  const GRIP = "#1f4d48";
  const GUARD = "#dfd595";
  const SCABBARD = "#1f3358";
  const CHAPE = "#e0d696";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function wantsDraw(f) {
    const m = activeMove(f);
    if (m) return 1;
    if (f.state === "block" || f.state === "victory") return 1;
    if (f.state === "transform" && (f.stage || 0) >= 2) return 0.55;
    return 0;
  }

  function advance(f, dt) {
    const goal = wantsDraw(f);
    const cur = f.saberDrawn || 0;
    const rate = goal > cur ? 1 / 0.085 : 1 / 0.24;
    f.saberDrawn = goal > cur ? Math.min(goal, cur + dt * rate) : Math.max(goal, cur - dt * rate);

    const vx = f.vx || 0;
    const vy = f.vy || 0;
    const facing = f.facing || 1;
    const speedLag = clamp((Math.abs(vx) / 420) * (vx * facing >= 0 ? 1 : -0.6), -0.6, 1.35);
    const airLift = clamp(-vy / 760, -0.75, 0.9);
    const targetLag = speedLag * 32 + (f.state === "dash" ? 26 : 0) + (f.state === "attack" || f.state === "special" ? 24 : 0) + (f.state === "ult" ? 36 : 0);
    const targetSpread = 28 + Math.abs(speedLag) * 14 + (f.state === "dash" ? 18 : 0) + (f.state === "ult" ? 30 : 0) + (f.state === "victory" ? 22 : 0) + (f.state === "special" && f.activeSpecialDef?.radial ? 36 : 0) + (f.stage || 0) * 5;
    const targetLift = airLift * 28 + (f.state === "fall" ? 18 : 0);
    const k = Math.min(1, dt * 11);
    f.capeLag = (f.capeLag || 0) + (targetLag - (f.capeLag || 0)) * k;
    f.capeSpread = (f.capeSpread || 16) + (targetSpread - (f.capeSpread || 16)) * k;
    f.capeLift = (f.capeLift || 0) + (targetLift - (f.capeLift || 0)) * k;
  }

  // Head vector rendered in un-mirrored anatomical orientation (three scars ALWAYS on LEFT eye = viewer's right).
  function headLayers(skinTone, gaze = 0, expr = "calm") {
    const gx = clamp(gaze, -1.6, 1.6);
    const squint = expr === "fierce" ? 1 : 0;
    return [
      // Back hair silhouette framing neck and jaw
      ["M-15 -14 Q-19 0 -17 11 L-12 10 L-13 -4 L13 -4 L13 10 L18 9 Q20 -2 15 -14Z", HAIR_DARK, INK, 1.35],
      // Ears
      ["M-14 0 Q-20 -1 -18 7 Q-15 9 -13 6", skinTone, INK, 1.2],
      ["M14 0 Q20 -1 18 7 Q15 9 13 6", skinTone, INK, 1.2],
      // Face shape (clean jawline)
      ["M-13 -8 L13 -8 L14 4 Q11 15 0 17 Q-11 15 -14 4Z", skinTone, INK, 1.6],
      // Nose bridge
      ["M0 -1 L-1 7 L1.5 7.5", "none", INK, 1],
      // Subtle jaw/chin/upper-lip stubble
      ["M-9 10 l1.4 1.5 M-6 13 l1.2 1.6 M-2.5 14.2 l0.8 1.4 M2 14.2 l-0.6 1.4 M6 13 l-1 1.6 M9.5 10 l-1.2 1.5 M-3.5 9.2 l2 0 M1.5 9.2 l2 0", "none", STUBBLE, 0.85],
      // Firm composed mouth
      [expr === "fierce" ? "M-5 11.8 Q0 10.6 5.5 11.8" : "M-4.5 11.5 Q0 12.2 4.8 11.2", "none", INK, 1.3],
      // Eyes (sharp dark realistic stickman eyes, narrow sclera)
      [`M-10 ${1.4 + squint * 0.4} L-3 ${2.2 + squint * 0.3} L-3.8 ${4.2 - squint * 0.3} Q-7.2 4.6 -10 ${2.8}Z`, "#fff", INK, 0.85],
      [`M3 ${2.2 + squint * 0.3} L10 ${1.4 + squint * 0.4} L10 2.8 Q7.2 4.6 3.8 ${4.2 - squint * 0.3}Z`, "#fff", INK, 0.85],
      // Pupils tracking opponent slightly
      [`M${-6.2 + gx} 2.6 l0.01 0.8 M${6.2 + gx} 2.6 l0.01 0.8`, "none", INK, 2.25],
      // Brows
      [`M-11.2 ${-0.6 + squint * 0.7} L-2.6 ${1.0 + squint * 0.5} M2.6 ${1.0 + squint * 0.5} L11.2 ${-0.6 + squint * 0.7}`, "none", INK, 1.5],
      // Three parallel diagonal scars over anatomical LEFT eye (viewer's right) — NEVER obscured
      ["M2.5 -4.2 L10.2 8.2 M5.4 -4.8 L12.4 6.5 M8.2 -4.0 L13.8 4.4", "none", SCAR, 1.15],
      // Center-parted crimson red hair sweeping past temples without covering scars
      ["M-15 -7 Q-16 -20 -1 -20 Q15 -20 15 -7 L12 -4 Q7 -10 1 -11 L-1 -14 L-3 -10 Q-8 -9 -12 -3Z", HAIR, INK, 1.5],
      // Sweeping forehead locks
      ["M-1 -14 Q-9 -12 -14 -2 L-16 6 L-12 -1 Q-7 -6 -2 -9Z", HAIR, INK, 1.1],
      ["M-1 -14 Q7 -13 13 -3 L16 6 L12 -2 Q9 -6 2 -9Z", HAIR, INK, 1.1],
      ["M-1 -14 L-1 -7", "none", HAIR_DARK, 1.2],
      // Sheen highlights along red crown
      ["M-10 -14 Q-5 -18 -1.5 -16 M3 -17 Q8 -17 11 -12", "none", HAIR_LIGHT, 1.8],
    ];
  }

  function portrait(def, stage = 0) {
    const rim = stage === 2 ? "#ff294c" : stage === 1 ? "#ff6b6b" : CAPE_RIM;
    const layers = headLayers(SKIN, 0, stage ? "fierce" : "calm")
      .map(([d, fill, stroke, width]) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`)
      .join("");
    // Flat armless left shoulder (viewer's right) & white shirt collar under high dark cape collar
    return `<svg viewBox="-29 -28 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-28 32 L-19 10 L-8 8 L8 8 L19 10 L27 32Z" fill="${CAPE}" stroke="${INK}" stroke-width="2"/>
      <path d="M-25 13 L-11 7 L-10 14 L-16 18 Z M25 13 L11 7 L10 14 L16 18 Z" fill="${CAPE}" stroke="${rim}" stroke-width="1.3"/>
      <path d="M-12 10 L0 29 L12 10Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-13 9 L-4 29 L-14 31 L-17 13Z M13 9 L4 29 L14 31 L17 13Z" fill="${SHIRT}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M13 9 Q21 10 26 32 L14 32 L13 12Z" fill="${CAPE}" stroke="${INK}" stroke-width="1.3"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * (4.4 + stage * 0.9) + (f.slot || 0));
    const speed = clamp(Math.abs(f.vx || 0) / 390);
    const drawn = f.saberDrawn != null ? f.saberDrawn : wantsDraw(f);
    const shot = f.shotPose;

    const hx = p.hipX;
    const hy = p.hipY;
    const sx = p.shoulderX;
    const sy = p.shoulderY;

    // Composed, slightly relaxed standing stance when idle with right hand near hip hilt
    if (f.state === "idle") {
      p.shoulderX = 2 + sway * 1.2;
      p.headX = p.shoulderX + 2;
      p.rElbowX = sx - 8;
      p.rElbowY = sy + 18 + sway * 1.2;
      p.rHandX = hx - 2;
      p.rHandY = hy - 8 + sway * 1.5;
    } else if (f.state === "charge") {
      // Calm hand resting firmly on the saber hilt while pressure rises
      p.shoulderX = 1;
      p.headX = 3;
      p.rElbowX = sx - 6;
      p.rElbowY = sy + 16;
      p.rHandX = hx - 4;
      p.rHandY = hy - 10;
    } else if (f.state === "block") {
      // Single-arm vertical-diagonal saber parry (NO second arm)
      p.shoulderX = 4;
      p.headX = 8;
      p.rElbowX = sx + 14;
      p.rElbowY = sy + 10;
      p.rHandX = sx + 26;
      p.rHandY = sy - 8;
    } else if (f.state === "run") {
      p.rElbowX = sx - 10;
      p.rElbowY = sy + 16;
      p.rHandX = hx - 6 + sway * 3;
      p.rHandY = hy - 4;
    } else if (f.state === "dash") {
      p.rElbowX = sx - 16;
      p.rElbowY = sy + 16;
      p.rHandX = hx - 10;
      p.rHandY = hy - 4;
    } else if (f.state === "jump" || f.state === "fall") {
      p.rElbowX = sx - 9;
      p.rElbowY = sy + 17;
      p.rHandX = hx - 2;
      p.rHandY = hy - 6;
    } else if (f.state === "victory") {
      // Proud one-armed stance: right hand raised holding the hilt up off the hip, cape billowing wide
      p.hipY = -49 + sway * 1.1;
      p.shoulderX = -2;
      p.shoulderY = -88 + sway * 1.1;
      p.headX = 0;
      p.headY = -111 + sway * 1.1;
      p.lKneeX = -17; p.rKneeX = 16;
      p.lFootX = -24; p.rFootX = 22;
      p.rElbowX = p.shoulderX + 22;
      p.rElbowY = p.shoulderY - 8;
      p.rHandX = p.shoulderX + 34;
      p.rHandY = p.shoulderY - 26;
    } else if (f.state === "transform") {
      p.shoulderX = 1;
      p.headX = 2;
      p.rElbowX = sx + 12;
      p.rElbowY = sy + 10;
      p.rHandX = sx + 22;
      p.rHandY = sy - 2;
    }

    // Default waist scabbard angle (down-backward behind legs, hilt angled up-forward like reference)
    const scabOx = hx - 4;
    const scabOy = hy - 7;
    const scabTilt = 2.26; // radians: cos=-0.64, sin=+0.77 (down-backward)
    const restHiltAngle = scabTilt - Math.PI; // pointing up-forward

    let bladeAngle = -0.35 + sway * 0.05;
    let handX = p.rHandX;
    let handY = p.rHandY;
    let cutting = false;
    let force = stage * 0.25;
    let pulseAmount = 0;

    if (f.state === "block") {
      bladeAngle = -1.32;
      cutting = false;
    } else if (f.state === "victory") {
      bladeAngle = -1.18;
      cutting = false;
    } else if (f.state === "transform") {
      bladeAngle = -0.65;
      pulseAmount = stage >= 2 ? 0.9 : 0.45;
    } else if (m) {
      force = Math.max(force, m.haki || 0);
      const isDash = m.type === "dash_strike";
      if (m.pose === "edict") {
        // Stillwater Edict: planted feet, right hand draws hilt forward/low, pressure bursts outward
        const chargeP = clamp(t / Math.max(0.05, m.startup));
        const live = t >= m.startup && t <= m.startup + m.active;
        const burst = live ? Math.sin(clamp((t - m.startup) / m.active) * Math.PI) : 0;
        p.hipX = 0; p.hipY = -46;
        p.shoulderX = 2 + chargeP * 4; p.shoulderY = -84;
        p.headX = p.shoulderX + 3; p.headY = -106;
        p.lKneeX = -18; p.rKneeX = 18;
        p.lFootX = -28; p.rFootX = 26;
        handX = sx + 12 + chargeP * 14;
        handY = sy + 18 - burst * 16;
        bladeAngle = -0.2 - burst * 0.85;
        cutting = live;
        pulseAmount = Math.max(chargeP * 0.55, burst * 1.15);
      } else if (isDash) {
        // Scarlet Passage: coiled crouch during startup, low horizontal pass-through cut on dash
        const pre = t < m.startup;
        const prog = clamp((t - m.startup) / Math.max(0.05, m.recovery));
        const drive = pre ? 0 : Math.sin(clamp(prog * 1.45) * Math.PI);
        p.shoulderX = pre ? -8 : 26 * (1 - prog * 0.5);
        p.shoulderY = pre ? -78 : -80;
        p.headX = p.shoulderX + (pre ? 4 : 8);
        p.headY = p.shoulderY - 22;
        handX = pre ? hx - 4 : sx + 30 - prog * 12;
        handY = pre ? hy - 9 : sy + 16 - drive * 6;
        bladeAngle = pre ? restHiltAngle : 0.08 - drive * 0.35;
        cutting = !pre && prog < 0.65;
      } else if (m.cinematic) {
        // Red Meridian: coiled draw -> horizontal decisive line
        const drive = shot ? shot.drive : clamp((t - m.startup) / 0.16);
        const pull = shot ? shot.pull : clamp(t / Math.max(0.05, m.startup));
        p.shoulderX = -6 + drive * 24;
        p.shoulderY = -82;
        p.headX = p.shoulderX + 3;
        p.headY = p.shoulderY - 22;
        handX = mix(hx - 4 - pull * 8, sx + 40, drive);
        handY = mix(hy - 8, sy + 10, drive);
        bladeAngle = mix(-2.75, 0.02, drive);
        cutting = drive > 0.08 && drive < 0.98;
        pulseAmount = Math.max(pull * 0.65, drive * 1.1);
      } else {
        // Normal combo (draw / thrust / sweep), heavy (fang / launcher) & Gryphon Flash (point)
        const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
        const ext = shot ? shot.drive : swing.extension;
        const thrust = m.pose === "thrust" || m.pose === "point";
        const fang = m.pose === "fang";
        const launcher = m.pose === "launcher";
        p.shoulderX = -4 + ext * 22;
        p.headX = p.shoulderX + 3;
        if (fang) {
          // Gryphon Fang: raise overhead during windup, snap straight down in a crisp cleave
          handX = mix(sx + 8, sx + 42, ext);
          handY = mix(sy - 46, sy + 26, ext);
          bladeAngle = mix(-1.82, 0.72, ext);
        } else if (launcher) {
          // Sovereign Launcher: sweeping upward saber flick
          handX = mix(sx + 8, sx + 40, ext);
          handY = mix(sy + 26, sy - 34, ext);
          bladeAngle = mix(0.88, -1.32, ext);
        } else {
          handX = mix(hx - 2, sx + (thrust ? 40 : 34), ext);
          handY = mix(hy - 6, thrust ? sy + 8 : sy + 14 - ext * 8, ext);
          if (m.pose === "draw") bladeAngle = mix(restHiltAngle, 0.18, ext);
          else if (thrust) bladeAngle = mix(-0.18, 0.02, ext);
          else if (m.pose === "sweep") bladeAngle = mix(1.25, -1.65, ext);
          else bladeAngle = mix(-0.9, 0.35, ext);
        }
        cutting = swing.live || ext > 0.55;
        pulseAmount = ext * (m.haki || 0);
      }
      p.rHandX = handX;
      p.rHandY = handY;
      p.rElbowX = mix(sx, p.rHandX, 0.52) - (m.pose === "point" || m.pose === "thrust" ? 4 : 8);
      p.rElbowY = mix(sy, p.rHandY, 0.52) + 9;
    }

    // Smooth hilt transition from waist scabbard mouth -> right hand
    const u = clamp(drawn / 0.5);
    const v = clamp((drawn - 0.5) / 0.5);
    const mouthX = scabOx;
    const mouthY = scabOy;
    const slideX = mouthX + Math.cos(restHiltAngle) * u * 18;
    const slideY = mouthY + Math.sin(restHiltAngle) * u * 18;
    const saberX = mix(slideX, p.rHandX, v);
    const saberY = mix(slideY, p.rHandY, v);
    const saberR = mix(restHiltAngle, bladeAngle, v);

    // Deterministic fallback for Studio preview or afterimages without live advance()
    const detLag = speed * 30 + (f.state === "dash" ? 26 : 0) + (m ? 22 : 0) + (f.state === "victory" ? 16 : 0);
    const detSpread = 28 + speed * 14 + (f.state === "victory" ? 22 : 0) + (m?.radial ? 36 : 0) + (m?.cinematic ? 30 : 0) + stage * 5;
    const detLift = clamp(-(f.vy || 0) / 760, -0.7, 0.85) * 26;

    p.cape = {
      lag: f.capeLag != null ? f.capeLag : detLag,
      spread: f.capeSpread != null ? f.capeSpread : detSpread,
      lift: f.capeLift != null ? f.capeLift : detLift,
    };
    p.saber = {
      id: 0,
      drawn,
      ox: scabOx,
      oy: scabOy,
      scabTilt,
      x: drawn === 0 ? mouthX : saberX,
      y: drawn === 0 ? mouthY : saberY,
      r: drawn === 0 ? restHiltAngle : saberR,
      socket: drawn > 0.05 ? "right" : "waist",
      cutting,
      force,
      pulse: pulseAmount,
      move: m,
    };

    // Enforce ONE-ARM INVARIANT on pose snapshot (no left elbow/hand ever leaves final shoulder)
    p.lElbowX = p.lHandX = p.shoulderX;
    p.lElbowY = p.lHandY = p.shoulderY;
    p.armCount = 1;
    p.missingArm = "left";
  }

  function drawSaberHiltAndBlade(ctx, s, stage, time, isSheathed) {
    const { x, y, r, cutting, force } = s;
    const bladeLen = 78;
    const edgeColor = stage === 2 ? "#ff294c" : stage === 1 ? "#ff4c60" : "#ffffff";
    const bladeFill = stage >= 1 && (cutting || force > 0.35) ? "#211626" : "#dce8f5";

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Blade only draws when unsheathed (> 0.04)
    if (!isSheathed && s.drawn > 0.04) {
      const len = bladeLen * clamp(s.drawn / 0.55);
      // Slight saber curve toward tip
      const curve = new Path2D(`M7 -2.6 Q${len * 0.58} -3.8 ${len} -6.5 Q${len - 3.5} 1.8 7 2.2Z`);
      ctx.fillStyle = bladeFill;
      ctx.fill(curve);
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = stage >= 1 ? edgeColor : INK;
      ctx.stroke(curve);

      // Subtle bright fuller/edge sheen
      if (len > 14) {
        ctx.beginPath();
        ctx.moveTo(10, -1.2);
        ctx.quadraticCurveTo(len * 0.55, -2.4, len - 4, -4.4);
        ctx.strokeStyle = stage >= 1 ? "#ff9eab" : "#ffffff";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Dynamic slash smear & crimson pressure
      if (cutting && s.drawn > 0.65) {
        const poseId = s.move?.pose;
        const arcFill = poseId === "sweep"
          ? "M8 0 Q52 -16 84 -10 Q74 -58 22 -64 Q52 -32 8 0Z"
          : poseId === "fang"
            ? "M10 -58 Q68 -48 92 14 Q70 2 8 -6 Q46 -18 10 -58Z"
            : poseId === "launcher"
              ? "M8 14 Q58 2 88 -54 Q66 -44 10 0 Q42 -12 8 14Z"
              : poseId === "point" || poseId === "thrust"
                ? "M8 -6 L96 0 L8 6 Q24 0 8 -6Z"
                : "M8 0 Q52 -8 82 -4 Q70 -36 28 -44 Q52 -20 8 0Z";
        const crimson = stage >= 1 || force > 0.3 || poseId === "fang" || poseId === "launcher";
        ctx.fillStyle = crimson ? "rgba(255,34,62,0.42)" : "rgba(255,232,190,0.48)";
        ctx.strokeStyle = crimson ? "#ff2e4f" : "#fff5da";
        ctx.lineWidth = poseId === "fang" ? 1.9 : 1.25;
        const arc = new Path2D(arcFill);
        ctx.fill(arc);
        ctx.stroke(arc);
        // Gryphon Quick Draw: crisp white-red steel trail
        if (poseId === "draw") {
          ctx.beginPath(); ctx.moveTo(12, -2); ctx.quadraticCurveTo(54, -10, 88, -3);
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.stroke();
        }
        // Gryphon Fang: crisp black-crimson overhead cleave edge
        if (poseId === "fang") {
          ctx.beginPath(); ctx.moveTo(16, -50); ctx.quadraticCurveTo(64, -36, 90, 12);
          ctx.strokeStyle = "#190814"; ctx.lineWidth = 4.2; ctx.stroke();
          ctx.strokeStyle = "#ff2244"; ctx.lineWidth = 2; ctx.stroke();
        }
        // Conqueror's Piercing Thrust: golden-crimson tip spark
        if (poseId === "thrust") {
          ctx.fillStyle = "#ff2244";
          ctx.beginPath(); ctx.arc(len + 12, -1, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffe08d";
          ctx.beginPath(); ctx.arc(len + 12, -1, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        // Gryphon Flash / Future Sight Counter: sharp crimson-black lightning streak along thrust path
        if (poseId === "point") {
          ctx.beginPath();
          ctx.moveTo(8, 0); ctx.lineTo(34, -4); ctx.lineTo(58, 3); ctx.lineTo(84, -3); ctx.lineTo(108, 0);
          ctx.strokeStyle = "#1c0b21"; ctx.lineWidth = 4.4; ctx.stroke();
          ctx.strokeStyle = "#ff2244"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#ffe08d"; ctx.fillRect(106, -1.6, 3.2, 3.2);
        }
        if (force > 0.45 && window.FighterRigs?.pressure) {
          window.FighterRigs.pressure(ctx, len * 0.68, -2, 34 + force * 18, Math.min(1, force), time, "#ff2244");
        }
      }
    }

    // Dark teal wrapped grip
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(6, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = GRIP;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    // Subtle dark wrap ridges
    ctx.strokeStyle = "#0e2926";
    ctx.lineWidth = 1;
    for (let gx = -11; gx <= 3; gx += 3.5) {
      ctx.beginPath();
      ctx.moveTo(gx, -2);
      ctx.lineTo(gx + 1.2, 2);
      ctx.stroke();
    }

    // Pale brass/gold D-guard knuckle-bow sweeping over grip side
    ctx.beginPath();
    ctx.moveTo(6.5, -5.5);
    ctx.quadraticCurveTo(-2, -14.5, -14, -7.2);
    ctx.lineTo(-14.2, -2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.stroke();
    ctx.strokeStyle = GUARD;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Oval saucer crossguard collar
    ctx.beginPath();
    ctx.ellipse(6.8, 0, 2.8, 7.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = GUARD;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Rounded pale brass/gold pommel cap
    ctx.beginPath();
    ctx.arc(-14.5, 0, 3.1, 0, Math.PI * 2);
    ctx.fillStyle = GUARD;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.restore();
  }

  function drawTrouserPattern(ctx, len) {
    // Stylized repeating floral-starburst + curving olive stems (matches supplied image)
    ctx.strokeStyle = STEM;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(3, len * 0.35, -3, len * 0.72);
    ctx.moveTo(4, len * 0.16);
    ctx.quadraticCurveTo(-2, len * 0.52, 4, len * 0.92);
    ctx.stroke();

    const flowers = [
      [-3.5, len * 0.2, 4.4],
      [4.2, len * 0.48, 4.2],
      [-2.8, len * 0.78, 4.1],
    ];
    for (const [fx, fy, fr] of flowers) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rr = i % 2 === 0 ? fr : fr * 0.44;
        const px = fx + Math.cos(ang) * rr;
        const py = fy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = FLOWER;
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = STEM;
      ctx.fillRect(fx - 0.8, fy - 0.8, 1.6, 1.6);
    }
  }

  function draw(ctx, f, p, time, scale) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff2d6" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const wave = Math.sin(time * (6.2 + stage * 1.1) + (f.slot || 0));
    const fallen = f.state === "ko";
    const cape = p.cape || { lag: 12, spread: 18, lift: 0 };
    const s = p.saber || { drawn: 0, ox: hx - 4, oy: hy - 7, scabTilt: 2.26, x: hx - 4, y: hy - 7, r: -0.88, socket: "waist" };

    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const path = (d, fill, stroke = INK, width = 1.6) => {
      const shape = typeof d === "string" ? new Path2D(d) : d;
      if (fill && fill !== "none") {
        ctx.fillStyle = fill;
        ctx.fill(shape);
      }
      if (stroke && stroke !== "none") {
        ctx.lineWidth = width;
        ctx.strokeStyle = stroke;
        ctx.stroke(shape);
      }
    };
    const line = (x1, y1, x2, y2, width, color, border = 1.4) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      if (border) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = width + border * 2;
        ctx.stroke();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    // 1. Long dark high-collared cape (BACK layer, lags acceleration & falls on landing)
    ctx.save();
    ctx.translate(sx, sy);
    if (fallen) ctx.rotate(-1.42);
    const backX = -(cape.spread + cape.lag * 0.92 + wave * 3.8);
    const endY = fallen ? 24 : 84 - Math.min(28, cape.lag * 0.34) - cape.lift * 0.5 + wave * 3;
    const frontTailX = Math.max(-22, -6 - cape.lag * 0.25);
    const rimColor = stage === 2 ? "#ff294c" : stage === 1 ? "#a82438" : CAPE_RIM;
    path(
      `M-10 -8 Q${backX * 0.65} ${2 - cape.lift * 0.2} ${backX - 18} ${endY - 12} Q${backX * 0.72} ${endY + 7} ${frontTailX} ${endY - 2} L8 ${34 - cape.lift * 0.2} L10 -5Z`,
      CAPE,
      INK,
      2.1
    );
    // Inner cool slate lining fold
    path(
      `M-9 -1 Q${backX * 0.6} 18 ${backX - 11} ${endY - 12} Q${backX * 0.52} ${endY - 3} -6 46Z`,
      CAPE_LINING,
      null
    );
    // Top shoulder rim highlight
    path(
      `M-10 -7 Q${backX * 0.52} ${-1 - cape.lift * 0.15} ${backX - 15} ${endY - 18}`,
      null,
      rimColor,
      1.6
    );
    ctx.restore();

    // Stage 2 / Stillwater radial crimson pressure behind torso
    if (!fallen && (stage === 2 || s.pulse > 0.2)) {
      const amt = Math.max(stage === 2 ? 0.55 : 0, s.pulse || 0);
      if (window.FighterRigs?.pressure) {
        window.FighterRigs.pressure(ctx, sx, hy - 12, 54 + amt * 28, clamp(amt), time, "#ff2244");
      }
      if (s.move?.pose === "edict" && s.pulse > 0.35) {
        ctx.save();
        const r = 45 + s.pulse * 175;
        ctx.globalAlpha = clamp(1 - s.pulse * 0.52, 0.18, 0.9);
        ctx.strokeStyle = "#190814";
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.ellipse(hx, hy - 16, r * 1.18, r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ff1f40";
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.ellipse(hx, hy - 16, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#190814";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(hx, hy - 16, r * 0.72, r * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ff6b81";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(hx, hy - 16, r * 1.18, r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Navy-blue waist scabbard with pale gold chape (pinned to waist socket)
    ctx.save();
    ctx.translate(s.ox, s.oy);
    ctx.rotate(s.scabTilt);
    // Scabbard body
    path("M-2 -3.3 L72 -2.6 Q76 0 72 2.6 L-2 3.3Z", SCABBARD, INK, 1.35);
    // Subtle dark collar ring at mouth
    path("M-2 -3.8 L4 -3.6 L4 3.6 L-2 3.8Z", GUARD, INK, 1.05);
    // Pale brass/gold chape tip cap
    path("M63 -2.7 L72 -2.5 Q76 0 72 2.5 L63 2.7Z", CHAPE, INK, 1.1);
    ctx.restore();

    // 3 & 4. Legs: bare lower legs, studded brown sandals, loose clipped patterned cropped trousers
    function drawLeg(side) {
      const kx = p[side + "KneeX"];
      const ky = p[side + "KneeY"];
      const fx = p[side + "FootX"];
      const fy = p[side + "FootY"];

      // Bare tanned lower leg
      line(kx, ky, fx, fy - 3, 8.6, skinTone, 1.35);
      // Very light stylized calf texture on close-up / normal play scale only
      if (scale >= 0.85 && f.flashTimer <= 0) {
        const mx = mix(kx, fx, 0.45);
        const my = mix(ky, fy, 0.45);
        path(`M${mx - 2} ${my - 4} l1.5 1.8 M${mx + 1.5} ${my + 1} l-1.2 1.8 M${mx - 1} ${my + 6} l1.2 1.5`, null, "#6a4733", 0.7);
      }

      // Loose cropped patterned trouser leg clipped to thigh segment
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(Math.atan2(hx - kx, ky - hy));
      const len = Math.max(18, Math.hypot(kx - hx, ky - hy) + 5);
      const legPoly = new Path2D(`M-9 -3 L9 -3 L11.5 ${len} L-11.5 ${len}Z`);
      ctx.save();
      ctx.fillStyle = TROUSERS;
      ctx.fill(legPoly);
      ctx.clip(legPoly);
      // Side fold shading
      ctx.fillStyle = TROUSERS_SHADOW;
      ctx.fillRect(-12, -3, 6.2, len + 4);
      // Patterned chartreuse starbursts & olive stems
      drawTrouserPattern(ctx, len);
      ctx.restore();
      ctx.lineWidth = 1.45;
      ctx.strokeStyle = INK;
      ctx.stroke(legPoly);
      // Cropped trouser hem cuff
      path(`M-11.5 ${len - 2} L11.5 ${len - 2} L11 ${len + 2} L-11 ${len + 2}Z`, TROUSERS_SHADOW, INK, 1.0);
      ctx.restore();

      // Studded brown leather sandal
      path(`M${fx - 5} ${fy - 2.5} L${fx + 10} ${fy - 2.5} L${fx + 11} ${fy + 1.5} L${fx - 5.5} ${fy + 1.5}Z`, SOLE, INK, 1.1);
      // Two arching straps
      path(`M${fx - 2} ${fy - 2.5} Q${fx + 0.5} ${fy - 7} ${fx + 3} ${fy - 2.5} M${fx + 3.2} ${fy - 2.5} Q${fx + 6} ${fy - 6.8} ${fx + 8.5} ${fy - 2.5}`, null, STRAP, 2);
      // Pale sole studs
      ctx.fillStyle = STUD;
      for (let st = -3; st <= 9; st += 4) ctx.fillRect(fx + st, fy - 0.8, 1.5, 1.5);
    }

    drawLeg("l");
    drawLeg("r");

    // 5. Torso (bare chest contours, NO chest scar, open white shirt with buttons, crimson waist sash)
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    const torsoScaleY = Math.hypot(sx - hx, sy - hy) / 38;
    ctx.scale(1, torsoScaleY);
    // Base tanned torso
    path("M-11 -39 L10 -39 L11 0 L-11 0Z", skinTone, INK, 1.5);
    // Simple bare chest / ab contour lines (NO X scar)
    path("M-6.5 -27 Q-2 -24 0.5 -27 Q3.5 -24 7 -27 M0.2 -26 L0.2 -10 M-3.5 -19 L3.5 -19 M-3 -13.5 L3 -13.5", null, "#9e6b48", 1.0);
    // Open white shirt panels (left & right flaps)
    path("M-12 -39 L-5 -39 L-4 -18 L-10 -2 L-13 -4Z", SHIRT, INK, 1.25);
    path("M6 -39 L12 -39 L13 -4 L6 -1 L4.5 -19Z", SHIRT, INK, 1.25);
    // Shirt fold shadow
    path("M-11 -38 L-8 -38 L-9 -3 L-12 -4Z", SHIRT_SHADOW, null);
    // Small dark front placket buttons
    ctx.fillStyle = "#2e262e";
    for (let bi = 0; bi < 4; bi++) {
      ctx.beginPath();
      ctx.arc(5.4, -31 + bi * 7.2, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
    // Deep crimson waist sash
    path("M-12.5 -5 Q0 -1 12.5 -5 L12.5 3.8 Q0 7.5 -12.5 3.8Z", SASH, INK, 1.3);
    path("M-9 -1.5 Q0 1.2 9 -1.8", null, "#c93b42", 1.3);
    // 6. Flat left-shoulder cape drape (strictly armless side — smooth downward edge, ZERO sleeve stub)
    path("M-12 -41 Q-16 -24 -15 -3 L-9 -7 Q-9 -24 -7 -39Z", CAPE, INK, 1.35);
    ctx.restore();

    // 7. Flared upturned high cape collar behind/around neck
    path(
      `M${sx - 18} ${sy - 13} L${sx - 7} ${sy + 1} L${sx + 9} ${sy + 1} L${sx + 19} ${sy - 14} L${sx + 11} ${sy - 8} L${sx - 10} ${sy - 8}Z`,
      CAPE,
      INK,
      1.6
    );
    path(`M${sx - 16} ${sy - 12} L${sx - 8} ${sy - 8} M${sx + 17} ${sy - 13} L${sx + 10} ${sy - 8}`, null, rimColor, 1.3);

    // 8. Neck & Head (un-mirror X when facing left so 3 scars STAY on anatomical LEFT eye!)
    line(sx, sy, p.headX, p.headY, 8.8, skinTone, 1.15);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    else ctx.rotate(wave * 0.025 + Math.min(0.18, Math.abs(f.vx || 0) / 2200));
    const faceDir = (f.scarFace ?? f.facing) < 0 ? -1 : 1;
    ctx.scale(faceDir, 1);
    const gaze = faceDir * 1.1; // Track forward toward opponent even when scars remain un-mirrored
    const expr = f.state === "hitstun" || f.state === "guardbreak" || f.state === "ult" || f.state === "special" || stage > 0 ? "fierce" : "calm";
    headLayers(skinTone, gaze, expr).forEach(([d, fill, stroke, width]) => path(d, fill, stroke, width));
    ctx.restore();

    // 9. Single saber (either sheathed at waist or drawn in right hand — NEVER duplicated)
    drawSaberHiltAndBlade(ctx, s, stage, time, s.drawn <= 0.04);

    // 10. ONLY RIGHT ARM (rolled white shirt sleeve + tanned forearm + grip hand).
    // Strictly NO left-arm draw path exists in SaberRig.
    const reX = p.rElbowX;
    const reY = p.rElbowY;
    const rhX = p.rHandX;
    const rhY = p.rHandY;
    const armStartX = sx + 5;
    const armStartY = sy + 1;
    line(armStartX, armStartY, reX, reY, 9.2, skinTone, 1.35);
    // Rolled white shirt sleeve covering upper arm down past elbow
    const sleeveEnd = 0.92;
    line(armStartX, armStartY, mix(armStartX, reX, sleeveEnd), mix(armStartY, reY, sleeveEnd), 12.2, SHIRT, 1.25);
    // Tanned bare forearm
    line(reX, reY, rhX, rhY, 8.2, skinTone, 1.3);
    // Right hand / grip fist
    ctx.beginPath();
    ctx.arc(rhX, rhY, 4.9, 0, Math.PI * 2);
    ctx.fillStyle = skinTone;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Small shoulder cape drape flap over right shoulder corner
    path(`M${sx + 3} ${sy - 7} Q${sx + 13} ${sy - 5} ${sx + 12} ${sy + 4} L${sx + 6} ${sy + 2}Z`, CAPE, INK, 1.25);

    if (f.flashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      line(sx, sy, hx, hy, 22, "#fff5db", 0);
      ctx.restore();
    }
    return true;
  }

  function cinematic(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const intro = clamp(t / 12);
    const scarFocus = t < 24;
    const pull = clamp((t - 18) / (track.release - 18));
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = clamp((t - track.impact) / 14);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = t / 60;

    ctx.save();
    ctx.globalAlpha = 1 - exit;

    // Deep indigo-black to crimson meridian backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#090814");
    bg.addColorStop(0.54, "#3b0a1a");
    bg.addColorStop(1, "#0b0710");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.54);
    const base = Math.min(w / 680, h / 360);
    ctx.scale(base * actor.facing, base);

    // Graphic crimson sun disc split by the meridian line
    ctx.shadowColor = "#ff1f3e";
    ctx.shadowBlur = 26;
    ctx.fillStyle = "#160711";
    ctx.strokeStyle = "#ff5b6c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 108 + drive * 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Subtle horizontal speed filaments
    for (let i = 0; i < 20; i++) {
      const yOff = i * 16 - 160;
      ctx.fillStyle = i % 3 ? "rgba(255,68,88,0.22)" : "rgba(255,232,180,0.45)";
      ctx.fillRect(((t * 16 + i * 97) % 860) - 430, yOff, 32 + (i % 5) * 14, i % 4 ? 1.2 : 2.1);
    }

    if (scarFocus) {
      // Opening beat: intense close-up isolating the three left-eye scars & red hair
      const z = 4.2 + intro * 0.6;
      ctx.save();
      ctx.scale(z, z);
      ctx.scale(actor.facing < 0 ? -1 : 1, 1); // Keep scars strictly on anatomical LEFT eye
      const layers = headLayers(SKIN, actor.facing < 0 ? -1.1 : 1.1, "fierce");
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      layers.forEach(([d, fill, stroke, width]) => {
        const shape = new Path2D(d);
        if (fill && fill !== "none") {
          ctx.fillStyle = fill;
          ctx.fill(shape);
        }
        if (stroke && stroke !== "none") {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = width;
          ctx.stroke(shape);
        }
      });
      // Glint flare across the three scars
      const glint = Math.sin(clamp(t / 20) * Math.PI);
      if (glint > 0.1) {
        ctx.strokeStyle = `rgba(255,232,190,${glint})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(1, -2);
        ctx.lineTo(15, 7);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Pull back to full one-armed profile drawing the saber across the meridian seam
      const zoom = 2.05 - clamp((t - 24) / 14) * 0.45;
      ctx.scale(zoom, zoom);
      draw(
        ctx,
        {
          ...target,
          x: 92 + hit * 72,
          y: 72 - hit * 34,
          facing: -1,
          state: hit > 0 ? "hitstun" : "idle",
          stateTime: hit * 0.3,
        },
        time,
        { noShadow: true }
      );
      draw(
        ctx,
        {
          ...actor,
          x: -96 + drive * 165,
          y: 72,
          facing: 1,
          state: "ult",
          scarFace: actor.facing,
          saberDrawn: clamp(0.4 + pull * 0.6),
          capeLag: 42 + drive * 28,
          capeSpread: 54 + drive * 18,
          capeLift: 8,
          shotPose: { pull, drive, hit },
        },
        time,
        { noShadow: true }
      );

      // Single luminous crimson-white horizontal meridian seam
      if (drive > 0.05) {
        const seamW = 460 * drive;
        ctx.fillStyle = hit > 0 && hit < 0.25 ? "#fff7e2" : "#ff2143";
        ctx.fillRect(-230, -2.5, seamW, Math.max(1.2, 6.5 * (1 - hit)));
        ctx.fillStyle = "#fff8dc";
        ctx.fillRect(-230, -1, seamW, Math.max(0.6, 2.5 * (1 - hit)));
      }
      // Impact star on tick 58
      if (t >= track.impact && hit < 0.9) {
        const sAmp = 1 - hit;
        ctx.save();
        ctx.translate(90, 2);
        ctx.fillStyle = "#fff6dc";
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const rad = (i % 2 ? 12 : 68) * sAmp;
          const ang = (i * Math.PI) / 8;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#ffe5e0";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic };
})();
