// Itachi Uchiha — EXACTLY 2 forms: Base (Akatsuki cloak + crows) & Towering Red-Orange Susanoo (~2.25x, Totsuka Blade + Yata Mirror).
// Mandatory features: Shanks-style rotating Sharingan circular cut-in window on BOTH Ultimates + 15s Tsukuyomi red-sky moon environment!
window.ItachiRig = (() => {
  const INK = "#120c14";
  const SKIN = "#f2dfd4";
  const HAIR = "#16141d";
  const CLOAK = "#1c191d";
  const LINING = "#991b1b";
  const CLOUD = "#b91c1c";
  const SUS_OUT = "#ea580c";
  const SUS_MID = "#f97316";
  const SUS_GLOW = "#fdba74";
  const TOTSUKA = "#fef9c3";
  const YATA = "#991b1b";
  const GOLD = "#f59e0b";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  // Iconic Akatsuki crimson cloud w/ crisp white outline
  function drawCloud(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = CLOUD; ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-5, 0, 5.2, Math.PI * 0.4, Math.PI * 1.6);
    ctx.arc(1, -3.5, 5.8, Math.PI * 0.9, Math.PI * 2.1);
    ctx.arc(7, 1, 4.8, -Math.PI * 0.4, Math.PI * 0.8);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Simple fast silhouetted crow
  function drawCrow(ctx, x, y, s, flap) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "#09060b";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-10, -8 - flap * 8, -20, -2 + flap * 4);
    ctx.quadraticCurveTo(-8, 2, 0, 2);
    ctx.quadraticCurveTo(8, 2, 20, -2 + flap * 4);
    ctx.quadraticCurveTo(10, -8 - flap * 8, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  // Rotating crimson-black Sharingan / Rinne-Sharingan emblem (matches Sharinggan.jpg!)
  function drawRotatingSharingan(ctx, cx, cy, r, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    const rg = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    rg.addColorStop(0, "#ef4444"); rg.addColorStop(0.6, "#b91c1c"); rg.addColorStop(1, "#450a0a");
    ctx.fillStyle = rg; ctx.strokeStyle = "#090406"; ctx.lineWidth = Math.max(3, r * 0.045);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Concentric rings
    ctx.strokeStyle = "#090406"; ctx.lineWidth = Math.max(1.8, r * 0.025);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2); ctx.stroke();
    // Rotating tomoe marks
    ctx.rotate(angle);
    ctx.fillStyle = "#090406";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.arc(r * 0.34, 0, r * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.arc(r * 0.66, 0, r * 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function portrait(def, stage = 0) {
    if (stage >= 1) {
      // Towering red-orange Susanoo portrait
      return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
        <defs><radialGradient id="itBg1" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#ea580c"/><stop offset="65%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#1a0602"/>
        </radialGradient></defs>
        <rect x="-34" y="-34" width="68" height="68" fill="url(#itBg1)"/>
        <path d="M-29 31 Q-27 6 -14 0 Q0 -8 16 1 Q27 9 29 31Z" fill="#d8441c" stroke="#ffb75b" stroke-width="1.4"/>
        <path d="M-25 10 Q-5 28 23 9 M-26 17 Q-6 35 26 16 M-20 5 Q-3 18 17 4" fill="none" stroke="#ffad55" stroke-width="1.4"/>
        <path d="M-12 2 Q-23 -5 -20 -15 L-25 -22 Q-17 -20 -13 -15 Q-17 -25 -10 -32 Q-8 -24 -3 -21 L3 -33 Q12 -25 10 -17 Q20 -14 17 -8 Q24 -5 25 -3 Q21 0 16 0 Q13 10 3 10 Q-5 9 -12 2Z" fill="#ec6427" stroke="#ffb75b" stroke-width="1.5"/>
        <path d="M-12 -17 Q-8 -10 -3 -8 L2 -16 L6 -9 L15 -11 L8 -5 L0 -5Z" fill="#8f2919"/>
        <path d="M0 -7 L9 -8 L5 -5Z" fill="#ffe6a0"/>
        <path d="M0 -20 L-3 -16 L0 -12 L3 -16Z" fill="#ffe2a0"/>
        <path d="M0 0 Q8 3 16 -1 Q11 8 4 6Z" fill="#752114"/>
        <path d="M3 1 L6 5 L8 2 L11 4 L14 0" fill="#ffe2a3"/>
        <path d="M-30 3 Q-21 5 -18 12 Q-12 17 -15 26 Q-22 34 -30 25 Q-35 17 -30 3Z" fill="#9d2525" stroke="#ff8653" stroke-width="1.4"/>
        <path d="M-26 12 C-18 10 -15 21 -22 26 C-30 30 -34 18 -27 15 C-22 12 -18 19 -23 22 C-26 24 -29 19 -25 18" fill="none" stroke="#ff9569" stroke-width="1.2"/>
        <path d="M18 20 Q18 16 21 14 L27 -18 L30 -25 Q31 -13 27 1 L23 17Z" fill="#fff1a0" stroke="#e97626" stroke-width="1.3"/>
      </svg>`;
    }
    // Base Akatsuki Itachi: scratched Konoha headband, tear-trough lines, Sharingan eyes, red collar & clouds
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="itBg0" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="#450a0a"/><stop offset="100%" stop-color="#090508"/>
      </radialGradient></defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#itBg0)"/>
      <path d="M-26 32 L-18 10 L18 10 L26 32Z" fill="${CLOAK}" stroke="${INK}" stroke-width="1.8"/>
      <path d="M-16 10 L0 18 L16 10 L14 2 L-14 2Z" fill="${LINING}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M0 18 V32" stroke="${LINING}" stroke-width="1.6"/>
      <circle cx="8" cy="24" r="4" fill="${CLOUD}" stroke="#fff" stroke-width="1"/>
      <path d="M-13 -10 L13 -10 L13 4 Q9 14 0 15.5 Q-9 14 -13 4Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.35"/>
      <path d="M-15 10 L-13 -12 Q-13 -24 0 -24 Q13 -24 13 -12 L15 10 L11 4 L11 -6 L-11 -6 L-11 4Z" fill="${HAIR}" stroke="${INK}" stroke-width="1.4"/>
      <!-- Scratched Konoha forehead protector -->
      <rect x="-12" y="-12" width="24" height="6" fill="#27272a" stroke="${INK}" stroke-width="1"/>
      <rect x="-8" y="-11.5" width="16" height="5" fill="#cbd5e1"/>
      <path d="M-7 -9 L7 -9" stroke="#18181b" stroke-width="1.4"/>
      <!-- Crimson Sharingan eyes & tear-trough stress lines -->
      <circle cx="-5" cy="1" r="2.2" fill="#dc2626" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="5" cy="1" r="2.2" fill="#dc2626" stroke="${INK}" stroke-width="0.9"/>
      <path d="M-4 4 L-2 10 M4 4 L2 10" stroke="#7f1d1d" stroke-width="1.1"/>
      <path d="M-3.5 11 H3.5" stroke="${INK}" stroke-width="1.1"/>
    </svg>`;
  }

  function pose(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = Math.min(1, f.stage || 0);
    const sway = Math.sin(time * 3.8 + (f.slot || 0));
    const shot = f.shotPose;

    p.itStage = stage;
    p.itMove = m;
    p.itSwing = 0;
    p.itBlock = f.state === "block";

    p.hipX = 0; p.hipY = -49 + sway * 1.1;
    p.shoulderX = 0; p.shoulderY = -88 + sway * 1.2;
    p.headX = 2; p.headY = -111 + sway * 1.3;
    p.lKneeX = -10; p.lKneeY = -24; p.lFootX = -14; p.lFootY = 0;
    p.rKneeX = 12; p.rKneeY = -24; p.rFootX = 16; p.rFootY = 0;
    p.lElbowX = -14; p.lElbowY = -68; p.lHandX = -6; p.lHandY = -54;
    p.rElbowX = 14; p.rElbowY = -68; p.rHandX = 12; p.rHandY = -56;

    const fs = f.state;
    if (fs === "run") {
      const st = Math.sin(time * 13);
      p.shoulderX = 18; p.headX = 24; p.shoulderY = -82; p.headY = -104;
      p.lFootX = -26 + st * 26; p.rFootX = 18 - st * 26;
    } else if (fs === "speed") {
      p.shoulderX = 26; p.headX = 32; p.shoulderY = -80; p.headY = -102;
    } else if (fs === "ko") {
      p.hipY = -12; p.shoulderX = -38; p.shoulderY = -14; p.headX = -62; p.headY = -16;
    } else if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      p.itSwing = shot ? shot.drive : swing.extension;
      p.rHandX = mix(12, 48, p.itSwing); p.rHandY = mix(-80, -68, p.itSwing);
    }
  }

  function drawBase(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const fallen = f.state === "ko";
    const line = (x1, y1, x2, y2, w, col, br = 1.25) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };
    ctx.save(); ctx.scale(scale, scale); ctx.lineCap = "round"; ctx.lineJoin = "round";

    // Lower legs: white/pale-grey shin wraps tucked into dark navy open-toe ninja sandals
    for (const side of ["l", "r"]) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx, hy, kx, ky, 10, "#1e1b26", 1.2);
      line(kx, ky, fx, fy - 4, 9, "#e2e8f0", 1.15);
      ctx.fillStyle = "#1e293b"; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(fx - 5, fy - 4, 15, 5.5, 2); ctx.fill(); ctx.stroke();
    }

    // Iconic high-collared Akatsuki cloak w/ crimson inner lining, vertical red center seam & red/white clouds!
    if (!fallen) {
      ctx.fillStyle = CLOAK; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - 15, sy - 6); ctx.lineTo(sx + 15, sy - 6);
      ctx.lineTo(hx + 22, -14); ctx.lineTo(hx - 24, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // High collar crimson inner lining
      ctx.fillStyle = LINING;
      ctx.beginPath(); ctx.moveTo(sx - 14, sy - 6); ctx.lineTo(sx + 14, sy - 6); ctx.lineTo(sx + 12, sy - 16); ctx.lineTo(sx - 12, sy - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Vertical red center seam
      ctx.strokeStyle = LINING; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(sx + 1, sy - 6); ctx.lineTo(hx + 1, -14); ctx.stroke();
      // Red/white cloud emblems
      drawCloud(ctx, sx + 2, sy + 20, 0.9);
      drawCloud(ctx, hx - 12, -26, 0.85);
      drawCloud(ctx, hx + 11, -30, 0.8);
    }

    // Head: scratched Konoha headband, tear-trough lines, crimson Sharingan eyes & sleek black hair
    line(sx, sy, p.headX, p.headY, 7.6, SKIN, 1.1);
    ctx.save(); ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(11, -10); ctx.lineTo(11, 4); ctx.quadraticCurveTo(7.5, 13.5, 0, 15); ctx.quadraticCurveTo(-7.5, 13.5, -11, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.moveTo(-13, -5); ctx.quadraticCurveTo(-13, -19, 0, -19); ctx.quadraticCurveTo(13, -19, 13, -5); ctx.lineTo(13, 8); ctx.lineTo(10, -7); ctx.lineTo(-10, -7); ctx.lineTo(-13, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Scratched Konoha headband
    ctx.fillStyle = "#27272a"; ctx.fillRect(-11.5, -11, 23, 5.5);
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-7.5, -10.5, 15, 4.5);
    ctx.strokeStyle = "#18181b"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6.5, -8.2); ctx.lineTo(6.5, -8.2); ctx.stroke();
    // Crimson Sharingan eyes + deep tear-trough lines
    ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(-4.5, 1.5, 2.0, 0, Math.PI * 2); ctx.arc(4.5, 1.5, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-3.5, 4); ctx.lineTo(-1.8, 9.5); ctx.moveTo(3.5, 4); ctx.lineTo(1.8, 9.5); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.05;
    ctx.beginPath(); ctx.moveTo(-3, 10.5); ctx.lineTo(3, 10.5); ctx.stroke();
    ctx.restore();

    // Crow scatter on dashes & strikes!
    if (!fallen && (f.state === "dash" || p.itSwing > 0.25)) {
      for (let i = 0; i < 4; i++) {
        drawCrow(ctx, sx + 18 + i * 22, sy - 20 + Math.sin(time * 12 + i) * 24, 0.72, Math.sin(time * 18 + i));
      }
    }
    ctx.restore();
    return true;
  }

  // The Susanoo has its own articulated body. All coordinates are in its local space,
  // with the feet at y=0 and the fighter facing right.
  function drawSusanoo(ctx, f, p, time, scale) {
    const m = p.itMove;
    const swing = clamp(p.itSwing || 0);
    const state = f.state;
    const guard = state === "block" || m?.pose === "yata";
    const travel = state === "run" || state === "speed" || state === "dash";
    const air = state === "jump" || state === "fall";
    const stride = travel ? Math.sin(time * (state === "run" ? 10 : 15)) : 0;
    const lift = travel ? Math.abs(stride) * 6 : air ? 5 : 0;
    const breath = Math.sin(time * 3.1 + (f.slot || 0)) * 0.8;
    const wind = m && f.stateTime < m.startup
      ? Math.sin(clamp((f.stateTime || 0) / Math.max(0.01, m.startup)) * Math.PI) : 0;
    const lean = travel ? 7 : swing * 5 - wind * 3 + (guard ? 3 : 0);
    const edge = "#762014", rim = "#ffb75b", light = "#ffd28a";
    const dark = "#a62a16", mid = "#ed5820", hot = "#ff963b";

    function shape(trace, fill, stroke = edge, width = 1.2) {
      ctx.beginPath(); trace(); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    }
    function line(trace, color = rim, width = 1) {
      ctx.beginPath(); trace(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
    }
    function armorGradient(x0, y0, x1, y1) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "#861e19");
      g.addColorStop(0.22, "#bd321b");
      g.addColorStop(0.5, "#ed5220");
      g.addColorStop(0.72, "#ff9137");
      g.addColorStop(1, "#bc301a");
      return g;
    }
    function flameEtching(x, y, size, flip = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(size * flip, size);
      shape(() => {
        ctx.moveTo(-8, 6); ctx.bezierCurveTo(-12, 0, -7, -5, -4, -9);
        ctx.quadraticCurveTo(-5, -4, -2, -2);
        ctx.bezierCurveTo(1, -8, 7, -8, 8, -15);
        ctx.bezierCurveTo(13, -7, 6, -3, 8, 1);
        ctx.bezierCurveTo(10, 7, 1, 12, -5, 9);
        ctx.quadraticCurveTo(-8, 8, -8, 6);
      }, "rgba(151,35,20,0.43)", "#ffad55", .85);
      line(() => {
        ctx.moveTo(-5, 5); ctx.bezierCurveTo(-1, 9, 6, 5, 4, 1);
        ctx.quadraticCurveTo(2, -2, 0, 1);
      }, "#ffb65d", .9);
      ctx.restore();
    }
    function limb(x0, y0, x1, y1, w0, w1, plates) {
      const len = Math.hypot(x1 - x0, y1 - y0);
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2);
      const fill = armorGradient(-w0, 0, w0, 0);
      shape(() => {
        ctx.moveTo(-w0, 0); ctx.bezierCurveTo(-w0 * 1.15, len * .36, -w1, len * .8, -w1, len);
        ctx.quadraticCurveTo(0, len + w1 * .65, w1, len);
        ctx.bezierCurveTo(w1, len * .72, w0 * 1.12, len * .28, w0, 0);
        ctx.quadraticCurveTo(0, -w0 * .55, -w0, 0);
      }, fill, edge);
      for (let i = 1; i <= plates; i++) {
        const y = len * i / (plates + 1);
        const w = mix(w0, w1, i / (plates + 1)) * .92;
        line(() => { ctx.moveTo(-w, y - 2); ctx.quadraticCurveTo(0, y + 5, w, y - 1); }, rim, 1);
        line(() => { ctx.moveTo(-w * .78, y); ctx.quadraticCurveTo(-w * .1, y + 5, w * .63, y + 1); }, "#a82d17", .8);
      }
      line(() => { ctx.moveTo(w0 * .42, 2); ctx.quadraticCurveTo(w0 * .76, len * .5, w1 * .37, len - 2); }, "#ffb65a", 1.15);
      ctx.restore();
    }
    function foot(x, y, angle) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      shape(() => {
        ctx.moveTo(-7, -5); ctx.quadraticCurveTo(-1, -10, 5, -5);
        ctx.quadraticCurveTo(9, -2, 17, -2); ctx.quadraticCurveTo(20, 1, 16, 3);
        ctx.quadraticCurveTo(1, 5, -8, 2); ctx.quadraticCurveTo(-10, 0, -7, -5);
      }, armorGradient(-8, -4, 18, 2));
      for (let i = 0; i < 3; i++) {
        const x2 = 4 + i * 4;
        line(() => { ctx.moveTo(x2, -2.5); ctx.quadraticCurveTo(x2 + 2, 0, x2 + 1, 2.5); }, light, .8);
      }
      ctx.restore();
    }
    function leg(hx, kx, ky, ax, ay, far, angle) {
      limb(hx, -58 + breath, kx, ky, far ? 9 : 10, 7, 1);
      shape(() => {
        ctx.moveTo(kx - 7, ky - 4); ctx.quadraticCurveTo(kx, ky - 11, kx + 7, ky - 4);
        ctx.quadraticCurveTo(kx + 8, ky + 2, kx, ky + 6);
        ctx.quadraticCurveTo(kx - 8, ky + 1, kx - 7, ky - 4);
      }, far ? dark : mid);
      limb(kx, ky + 2, ax, ay - 2, 7, 5, 2);
      foot(ax, ay, angle);
    }
    function hand(x, y) {
      ctx.save(); ctx.translate(x, y);
      shape(() => {
        ctx.moveTo(-5, -5); ctx.quadraticCurveTo(0, -8, 5, -4);
        ctx.quadraticCurveTo(8, 0, 4, 5); ctx.quadraticCurveTo(0, 8, -5, 4);
        ctx.quadraticCurveTo(-8, 0, -5, -5);
      }, armorGradient(-6, 0, 6, 0));
      for (let i = 0; i < 3; i++) {
        const y2 = -2 + i * 2.8;
        line(() => { ctx.moveTo(-4, y2); ctx.quadraticCurveTo(0, y2 + 2, 3, y2 + .6); }, rim, .8);
      }
      ctx.restore();
    }
    function sword(x, y, angle) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      // A single gourd handle and one pale yellow flame blade.
      const gold = ctx.createLinearGradient(-7, 0, 7, 0);
      gold.addColorStop(0, "#9b4215"); gold.addColorStop(.5, "#ffbf4b"); gold.addColorStop(1, "#c45d16");
      shape(() => {
        ctx.moveTo(-3, -8); ctx.lineTo(3, -8); ctx.lineTo(3, 7);
        ctx.bezierCurveTo(11, 13, 7, 21, 0, 22);
        ctx.bezierCurveTo(-8, 21, -10, 13, -3, 7);
      }, gold, edge, 1.2);
      shape(() => {
        ctx.moveTo(-4, -7);
        ctx.bezierCurveTo(-9, -24, -3, -36, -7, -45);
        ctx.bezierCurveTo(-1, -43, -4, -58, 1, -69);
        ctx.bezierCurveTo(3, -74, 5, -78, 5, -83);
        ctx.bezierCurveTo(10, -69, 4, -57, 8, -48);
        ctx.bezierCurveTo(12, -37, 5, -22, 4, -7);
      }, "#fff1a0", "#e97626", 1.5);
      shape(() => {
        ctx.moveTo(-2, -9); ctx.bezierCurveTo(-4, -27, 3, -53, 5, -75);
        ctx.bezierCurveTo(5, -49, 7, -27, 2, -9);
      }, "#fffbd5", null);
      line(() => { ctx.moveTo(-5, -8); ctx.quadraticCurveTo(0, -11, 5, -8); }, "#ffcd67", 2.2);
      ctx.restore();
    }
    function shield(x, y, angle) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      const g = ctx.createLinearGradient(-20, 0, 20, 0);
      g.addColorStop(0, "#781b20"); g.addColorStop(.42, "#ad2525");
      g.addColorStop(.72, "#d53b2d"); g.addColorStop(1, "#7e1a20");
      const outline = () => {
        ctx.moveTo(-3, -32);
        ctx.bezierCurveTo(3, -28, 6, -25, 8, -20);
        ctx.quadraticCurveTo(15, -23, 17, -31);
        ctx.quadraticCurveTo(22, -20, 17, -13);
        ctx.bezierCurveTo(27, -8, 23, 8, 18, 18);
        ctx.quadraticCurveTo(12, 29, 0, 32);
        ctx.bezierCurveTo(-17, 30, -23, 18, -23, 2);
        ctx.quadraticCurveTo(-24, -10, -18, -19);
        ctx.quadraticCurveTo(-19, -10, -13, -9);
        ctx.quadraticCurveTo(-9, -24, -3, -32);
      };
      shape(outline, g, "#f57545", 1.8);
      line(() => {
        ctx.moveTo(-15, -8); ctx.bezierCurveTo(-22, 11, -11, 28, 1, 27);
        ctx.bezierCurveTo(18, 25, 22, 8, 17, -8);
      }, "#ed6947", 1.2);
      // One continuous engraved spiral, stretched to fit the curved mirror.
      line(() => {
        for (let i = 0; i <= 100; i++) {
          const a = i / 100 * Math.PI * 4.4;
          const r = .7 + i / 100 * 16;
          const xx = Math.cos(a) * r * .91;
          const yy = Math.sin(a) * r * 1.22 + 2;
          if (!i) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
      }, "#ff9569", 1.45);
      line(() => {
        ctx.moveTo(-12, -15); ctx.quadraticCurveTo(-6, -18, -5, -24);
        ctx.moveTo(10, -12); ctx.quadraticCurveTo(15, -14, 17, -19);
      }, "#ff8651", 1);
      ctx.restore();
    }
    function shoulder(x, y, far) {
      ctx.save(); ctx.translate(x, y);
      shape(() => {
        ctx.moveTo(-12, 6); ctx.quadraticCurveTo(-14, -6, -5, -10);
        ctx.quadraticCurveTo(1, -11, 6, -15);
        ctx.quadraticCurveTo(5, -8, 11, -5);
        ctx.quadraticCurveTo(16, 1, 13, 8);
        ctx.quadraticCurveTo(0, 14, -12, 6);
      }, armorGradient(-13, 0, 15, -5), edge, 1.3);
      line(() => { ctx.moveTo(-11, 3); ctx.quadraticCurveTo(0, 10, 12, 3); }, rim, 1.2);
      line(() => { ctx.moveTo(-8, -3); ctx.quadraticCurveTo(0, 2, 10, -2); }, far ? mid : light, 1);
      flameEtching(0, -2, .38, far ? -1 : 1);
      ctx.restore();
    }

    ctx.save(); ctx.scale(scale, scale); ctx.scale(2.05, 2.05);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (state === "ko") ctx.rotate(-1.12);
    // A restrained glow stays behind the solid armor.
    const glow = ctx.createRadialGradient(0, -82, 18, 0, -82, 83);
    glow.addColorStop(0, "rgba(255,111,34,0.16)"); glow.addColorStop(1, "rgba(180,35,10,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(0, -78, 72, 83, 0, 0, Math.PI * 2); ctx.fill();

    // Swept flames grow from the back of the armor, behind the joints.
    shape(() => {
      ctx.moveTo(-16 + lean, -106);
      ctx.bezierCurveTo(-29 + lean, -109, -30 + lean, -123, -36 + lean, -130);
      ctx.quadraticCurveTo(-27 + lean, -127, -24 + lean, -121);
      ctx.quadraticCurveTo(-27 + lean, -134, -23 + lean, -140);
      ctx.bezierCurveTo(-22 + lean, -128, -12 + lean, -123, -9 + lean, -113);
    }, armorGradient(-35 + lean, -128, -10 + lean, -108), "#a92d18", 1);
    line(() => {
      ctx.moveTo(-31 + lean, -124); ctx.quadraticCurveTo(-24 + lean, -118, -20 + lean, -110);
    }, "#ff9950", 1);
    leg(-9, -21 - stride * 9, -30 - lift * .35, -23 - stride * 13, -3 - Math.max(0, stride) * lift, true, -.1 - stride * .12);
    leg(8, 16 + stride * 9, -30 - lift * .35, 19 + stride * 13, -3 - Math.max(0, -stride) * lift, false, .03 + stride * .12);

    // Rear arm and the shield socket follow the torso.
    const bx = -22 + lean, by = -99 + breath;
    const shieldX = guard ? 34 + swing * 13 : -32;
    const shieldY = guard ? -80 : -72;
    limb(bx, by, guard ? 4 : -32 + lean * .4, -80, 8, 6, 1);
    limb(guard ? 4 : -32 + lean * .4, -80, shieldX, shieldY, 6, 5, 1);

    // Curving waist and breastplate with sweeping, engraved flame bands.
    const body = () => {
      ctx.moveTo(-12, -58 + breath);
      ctx.bezierCurveTo(-20, -70, -28 + lean, -84, -23 + lean, -100 + breath);
      ctx.quadraticCurveTo(-4 + lean, -112, 19 + lean, -103 + breath);
      ctx.bezierCurveTo(30 + lean, -94, 26, -74, 13, -57 + breath);
      ctx.quadraticCurveTo(0, -51, -12, -58 + breath);
    };
    shape(body, armorGradient(-25 + lean, -81, 25 + lean, -83), edge, 1.5);
    ctx.save(); ctx.beginPath(); body(); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 5; i++) {
      const yy = -105 + i * 10 + breath;
      line(() => {
        ctx.moveTo(-30 + lean, yy - 6);
        ctx.bezierCurveTo(-16 + lean, yy + 14, 6 + lean, yy + 17, 28 + lean, yy - 2);
      }, i % 2 ? "#ff9b49" : "#ffd082", i % 2 ? 1.2 : 1.65);
      line(() => {
        ctx.moveTo(-26 + lean, yy - 3);
        ctx.bezierCurveTo(-12 + lean, yy + 16, 8 + lean, yy + 18, 27 + lean, yy + 1);
      }, "rgba(135,33,17,0.65)", 1.15);
    }
    ctx.restore();
    flameEtching(-10 + lean, -86 + breath, .69, -1);
    flameEtching(9 + lean, -94 + breath, .55);
    flameEtching(4 + lean * .5, -71 + breath, .48, -1);
    // Waist wraps and curved hanging tassets.
    shape(() => {
      ctx.moveTo(-15, -63); ctx.quadraticCurveTo(0, -56, 16, -64);
      ctx.lineTo(15, -54); ctx.quadraticCurveTo(0, -47, -16, -54);
    }, armorGradient(-16, -56, 16, -56), edge, 1.3);
    for (let i = -1; i <= 1; i++) {
      ctx.save(); ctx.translate(i * 9, -54 + Math.abs(i) * 1);
      shape(() => {
        ctx.moveTo(-5, -1); ctx.quadraticCurveTo(0, 2, 5, -1);
        ctx.quadraticCurveTo(6, 5, 7, 10 - Math.abs(i) * 2);
        ctx.quadraticCurveTo(0, 13, -7, 10 - Math.abs(i) * 2);
        ctx.quadraticCurveTo(-6, 5, -5, -1);
      }, armorGradient(-6, 0, 6, 0), edge, .9);
      line(() => { ctx.moveTo(-5, 5); ctx.quadraticCurveTo(0, 8, 5, 5); }, rim, .9);
      ctx.restore();
    }
    shoulder(bx, by, true);

    // The forward arm leads the sword. The wrist follows the attack extension.
    const sx = 20 + lean, sy = -100 + breath;
    const ex = mix(29 + lean, 38 + lean, swing), ey = mix(-83, -91, swing);
    const handX = mix(31 + lean, 49 + lean, swing) - wind * 5;
    const handY = mix(-70, -87, swing) - wind * 8;
    limb(sx, sy, ex, ey, 8, 6, 1);
    limb(ex, ey, handX, handY, 6, 5, 2);
    shoulder(sx, sy, false);

    // Tengu face, swept flame crown and the forehead jewel.
    ctx.save(); ctx.translate(lean, breath);
    shape(() => {
      ctx.moveTo(-13, -103); ctx.quadraticCurveTo(-22, -111, -20, -122);
      ctx.quadraticCurveTo(-16, -118, -13, -119);
      ctx.quadraticCurveTo(-18, -130, -16, -139);
      ctx.quadraticCurveTo(-10, -132, -6, -131);
      ctx.quadraticCurveTo(-7, -141, -2, -147);
      ctx.quadraticCurveTo(0, -139, 5, -134);
      ctx.quadraticCurveTo(9, -140, 11, -146);
      ctx.quadraticCurveTo(18, -136, 16, -127);
      ctx.quadraticCurveTo(23, -123, 19, -116);
      ctx.quadraticCurveTo(22, -109, 14, -105);
      ctx.quadraticCurveTo(5, -98, -4, -101);
    }, armorGradient(-20, -121, 21, -115), edge, 1.5);
    line(() => {
      ctx.moveTo(-15, -131); ctx.quadraticCurveTo(-10, -119, -2, -116);
      ctx.moveTo(1, -137); ctx.quadraticCurveTo(3, -129, 9, -123);
    }, rim, 1.3);
    shape(() => {
      ctx.moveTo(-10, -122); ctx.quadraticCurveTo(-4, -129, 4, -125);
      ctx.quadraticCurveTo(14, -123, 17, -117);
      ctx.quadraticCurveTo(19, -114, 24, -112);
      ctx.quadraticCurveTo(22, -109, 15, -110);
      ctx.quadraticCurveTo(13, -101, 5, -100);
      ctx.quadraticCurveTo(-6, -101, -10, -111);
    }, armorGradient(-11, -118, 21, -111), "#9c2a16", 1.25);
    shape(() => { ctx.moveTo(2, -128); ctx.lineTo(-1, -123); ctx.lineTo(2, -119); ctx.lineTo(5, -123); }, "#ffe2a0", "#e67a31", .8);
    shape(() => { ctx.moveTo(1, -117); ctx.quadraticCurveTo(7, -121, 13, -117); ctx.lineTo(8, -114); }, "#642016", null);
    shape(() => { ctx.moveTo(4, -117); ctx.lineTo(10, -117); ctx.lineTo(7, -115); }, "#ffe6a0", null);
    shape(() => {
      ctx.moveTo(2, -110); ctx.quadraticCurveTo(9, -107, 17, -110);
      ctx.quadraticCurveTo(12, -102, 5, -104);
    }, "#642017", null);
    shape(() => { ctx.moveTo(5, -109); ctx.lineTo(7, -105); ctx.lineTo(9, -108); ctx.lineTo(12, -105); ctx.lineTo(15, -109); }, "#ffe2a3", null);
    line(() => { ctx.moveTo(-8, -113); ctx.quadraticCurveTo(-3, -108, 0, -108); }, rim, 1.2);
    line(() => {
      ctx.moveTo(-12, -120); ctx.quadraticCurveTo(-9, -115, -5, -115);
      ctx.moveTo(-9, -127); ctx.quadraticCurveTo(-5, -122, -1, -120);
      ctx.moveTo(9, -133); ctx.quadraticCurveTo(12, -128, 12, -125);
    }, "#ffaf59", 1.1);
    // A brief black flame at the eye accompanies the existing cast slot.
    if (m?.id === "amaterasu" && swing > .15) {
      ctx.globalAlpha *= Math.min(.85, swing);
      shape(() => {
        ctx.moveTo(7, -117); ctx.quadraticCurveTo(13, -122, 18, -128);
        ctx.quadraticCurveTo(16, -120, 20, -119);
        ctx.quadraticCurveTo(16, -113, 9, -114);
      }, "#160e19", "#9e352d", .7);
    }
    ctx.restore();

    const thrust = m?.id === "crow_feint" || m?.name === "Totsuka Thrust";
    const sweep = m?.id === "kunai1" ? 1.48 : m?.id === "kunai2" ? 1.7 : 1.1;
    const bladeAngle = thrust
      ? .42 - wind * .55 + swing * 1.14
      : .42 - wind * 1.15 + swing * (m?.pose === "totsuka" ? sweep : .65);
    sword(handX, handY, bladeAngle);
    hand(handX, handY);
    shield(shieldX, shieldY, guard ? -.15 : -.13 + swing * .16);
    ctx.restore();
    return true;
  }


  function draw(ctx, f, p, time, scale) {
    if ((f.stage || 0) >= 1) return drawSusanoo(ctx, f, p, time, scale);
    return drawBase(ctx, f, p, time, scale);
  }

  // Stage 0 Final: Tsukuyomi — Shanks-style circular cut-in window w/ ROTATING Sharingan + 15s Tsukuyomi moon sky!
  function cinematicTsukuyomi(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#7f1d1d"); bg.addColorStop(0.55, "#450a0a"); bg.addColorStop(1, "#090204");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 840, h / 440);
    ctx.scale(s * actor.facing, s);

    // EXACT Shanks-style circular cut-in window displaying the SMOOTHLY ROTATING Sharingan!
    drawRotatingSharingan(ctx, 0, -14, 114 + drive * 16, t * 0.08);
    // Flying black crow silhouettes
    for (let i = 0; i < 8; i++) {
      drawCrow(ctx, -340 + ((t * 9 + i * 95) % 680), -140 + (i % 4) * 58, 0.9, Math.sin(time * 14 + i));
    }
    draw(ctx, { ...target, x: 112 + hit * 2.5, y: 112, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 0, x: -135, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (phase > 0) {
      ctx.strokeStyle = "#fef2f2"; ctx.lineWidth = 10 * phase;
      ctx.beginPath(); ctx.moveTo(-260, -28); ctx.lineTo(260, 56); ctx.stroke();
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 28px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#090204"; ctx.fillStyle = "#fecaca";
    ctx.strokeText(move.name.toUpperCase(), 0, 182); ctx.fillText(move.name.toUpperCase(), 0, 182);
    ctx.restore();
  }

  // Stage 1 Final: Totsuka Blade: Spirit Sealing Slash — rotating Sharingan circle window + giant downward cleave!
  function cinematicTotsuka(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 30) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    ctx.save(); ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1c0602"); bg.addColorStop(0.55, "#7c2d12"); bg.addColorStop(1, "#090302");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    const s = Math.min(w / 860, h / 450);
    ctx.scale(s * actor.facing, s);

    // Same exact Shanks-style circular cut-in window w/ rotating Sharingan!
    drawRotatingSharingan(ctx, 0, -14, 118 + drive * 18, t * 0.09);
    draw(ctx, { ...target, x: 118 + hit * 3, y: 112, facing: -1, state: hit > 0 ? "hitstun" : "idle" }, time, { noShadow: true });
    draw(ctx, { ...actor, stage: 1, x: -120, y: 112, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    // Blazing yellowish-white Totsuka downward cleave + red-orange eruption!
    if (drive > 0.1) {
      ctx.strokeStyle = SUS_OUT; ctx.lineWidth = 36;
      ctx.beginPath(); ctx.moveTo(-20, -240); ctx.lineTo(132, mix(-180, 116, drive)); ctx.stroke();
      ctx.strokeStyle = TOTSUKA; ctx.lineWidth = 14; ctx.stroke();
    }
    if (phase > 0) {
      ctx.strokeStyle = SUS_MID; ctx.lineWidth = 14 * phase;
      ctx.beginPath(); ctx.arc(118, 42, 48 + hit * 20, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.scale(actor.facing, 1);
    ctx.font = "italic 950 23px system-ui"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#090302"; ctx.fillStyle = TOTSUKA;
    ctx.strokeText(move.name.toUpperCase(), 0, 184); ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  return { pose, draw, portrait, cinematicTsukuyomi, cinematicTotsuka, drawCrow, drawRotatingSharingan };
})();
