// Naruto Uzumaki rig: Shippuden orange/black jacket, forehead protector tails, whisker marks,
// visual shadow-clone flank, spinning Rasengan palm sphere, and golden Kurama chakra cloak (local review only).
window.NarutoRig = (() => {
  const INK = "#18141c";
  const SKIN = "#f2c39a";
  const HAIR = "#f8e448";
  const HAIR_DARK = "#c8a614";
  const BLACK = "#232329";
  const ORANGE = "#f17720";
  const ORANGE_DARK = "#c75a12";
  const METAL = "#d8dee6";
  const BOOT = "#2c2a2e";
  const KURAMA = "#ffb703";
  const RASEN = "#38bdf8";
  const SP6_COAT = "#fff192";
  const SP6_TRIM = "#ff8c1a";
  const SP6_SUIT = "#171519";
  const SP6_ORB = "#151318";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function getDyn(f) {
    if (!f._tso) {
      f._tso = { spent: 0, reformTimer: 0, scatterTimer: 0, coatLag: 0, ribbonLag: 0 };
    }
    return f._tso;
  }

  function advance(f, dt) {
    const d = getDyn(f);
    const vx = f.vx || 0;
    const face = f.facing || 1;
    const tCoat = clamp(-vx * 0.08 * face, -36, 36);
    const tRib = clamp(-vx * 0.1 * face, -46, 46);
    d.coatLag += (tCoat - d.coatLag) * Math.min(1, dt * 8.5);
    d.ribbonLag += (tRib - d.ribbonLag) * Math.min(1, dt * 7.0);
    if (d.scatterTimer > 0) d.scatterTimer = Math.max(0, d.scatterTimer - dt);
    if (d.spent > 0) {
      d.reformTimer -= dt;
      if (d.reformTimer <= 0) {
        d.spent = Math.max(0, d.spent - 1);
        d.reformTimer = d.spent > 0 ? 1.1 : 0;
      }
    }
  }

  function spendOrbs(f, count = 1) {
    const d = getDyn(f);
    const avail = Math.max(0, 6 - d.spent);
    const take = Math.min(avail, count);
    d.spent += take;
    if (d.reformTimer <= 0 && d.spent > 0) d.reformTimer = 1.8;
    return take;
  }

  function scatterOrbs(f) {
    getDyn(f).scatterTimer = 1.1;
  }

  function resetOrbs(f) {
    const d = getDyn(f);
    d.spent = 0; d.reformTimer = 0; d.scatterTimer = 0;
  }

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function headLayers(skinTone, stage = 0) {
    const eyeCol = stage === 2 ? "#f97316" : stage === 1 ? "#facc15" : "#0ea5e9";
    return [
      // Bright golden-yellow hair fanning symmetrically upward & outward (Naruto Base Form face.jpg)
      ["M-15.5 -6 L-22 -12 L-14.5 -14.5 L-17 -24 L-8.5 -18.5 L-5 -27.5 L0 -20.5 L5 -27.5 L8.5 -18.5 L17 -24 L14.5 -14.5 L22 -12 L15.5 -6 L11.5 -9.5 L-11.5 -9.5Z", HAIR, INK, 1.4],
      // Side blonde locks & ears
      ["M-14.5 -3 L-17 6.5 L-12 4 M14.5 -3 L17 6.5 L12 4", HAIR, INK, 1.15],
      // Face
      ["M-12.2 -7 L12.2 -7 L12.6 4.2 Q9.5 14.5 0 16 Q-9.5 14.5 -12.6 4.2Z", skinTone, INK, 1.5],
      // Black cloth forehead protector + metallic silver Konoha leaf plate + side rivets
      ["M-14 -10.5 Q0 -13.5 14 -10.5 L13.5 -3.2 Q0 -6.2 -13.5 -3.2Z", BLACK, INK, 1.25],
      ["M-8.8 -10.8 L8.8 -10.8 L8.8 -4.0 L-8.8 -4.0Z", METAL, INK, 1.15],
      ["M-7.4 -7.4 l0.01 0 M7.4 -7.4 l0.01 0", "none", "#64748b", 1.2],
      // Spiral leaf emblem
      ["M0.2 -7.4 A2.0 2.0 0 1 1 -1.7 -5.9 M1.4 -7.3 L2.8 -9.0 M-2.2 -6.2 L-3.4 -4.8", "none", INK, 0.95],
      // Three bold black whisker marks per cheek
      ["M-10.8 4.4 L-5.8 5.1 M-11.0 6.9 L-5.6 6.9 M-9.6 9.4 L-5.4 8.5 M10.8 4.4 L5.8 5.1 M11.0 6.9 L5.6 6.9 M9.6 9.4 L5.4 8.5", "none", INK, 1.05],
      // Sharp sky-blue eyes with white sclera + determined grin
      ["M-9.2 0.2 L-2.8 1.2 L-3.5 4.2 Q-6.5 4.6 -9.0 2.6Z M2.8 1.2 L9.2 0.2 L9.0 2.6 Q6.5 4.6 3.5 4.2Z", "#ffffff", INK, 0.9],
      ["M-5.8 2.4 m-1.4 0 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0 M5.8 2.4 m-1.4 0 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0", eyeCol, INK, 0.45],
      ["M-5.8 2.4 l0.01 0.5 M5.8 2.4 l0.01 0.5", "none", INK, 1.4],
      ["M-9.8 -1.6 L-2.6 -0.2 M2.6 -0.2 L9.8 -1.6", "none", INK, 1.2],
      ["M-4.8 10.6 Q0 13.0 5.0 10.2", "none", INK, 1.25],
    ];
  }

  function drawMagatama(ctx, x, y, r = 1.65, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.arc(0, -r * 0.28, r * 0.72, Math.PI * 0.15, Math.PI * 1.95);
    ctx.quadraticCurveTo(r * 0.75, r * 0.72, -r * 0.28, r * 1.25);
    ctx.quadraticCurveTo(r * 0.18, r * 0.56, -r * 0.56, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSpiralPlateEmblem(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.arc(-0.3, 0.3, 1.9, -Math.PI * 0.1, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1.5, 0.2);
    ctx.lineTo(2.7, -1.35);
    ctx.moveTo(-2.1, 0.3);
    ctx.lineTo(-3.1, 1.55);
    ctx.stroke();
    ctx.restore();
  }

  function sixPathsPortrait() {
    const magatama = [-8.2, -5.0, -1.7, 1.7, 5.0, 8.2].map((mx, i) => {
      const my = 14.5 + Math.sin((i / 5) * Math.PI) * 1.8;
      const rot = (i - 2.5) * 0.14;
      return `<g transform="translate(${mx},${my}) rotate(${(rot * 57.3).toFixed(1)})"><circle cx="0" cy="-0.45" r="1.15" fill="#fde047"/><path d="M0.95 -0.3 Q1.15 1.3 -0.45 2.15 Q0.2 0.9 -0.85 0.2 Z" fill="#fde047"/></g>`;
    }).join("");
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="sp6Bg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#5c2d06"/><stop offset="58%" stop-color="#221107"/><stop offset="100%" stop-color="#0a0709"/>
        </radialGradient>
        <radialGradient id="sp6OrbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(255,140,26,0.92)"/><stop offset="55%" stop-color="rgba(255,140,26,0.42)"/><stop offset="100%" stop-color="rgba(255,140,26,0)"/>
        </radialGradient>
      </defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#sp6Bg)"/>
      <!-- Halo of Truth-Seeking Orbs with soft warm amber bloom -->
      <circle cx="-22" cy="-14" r="7.5" fill="url(#sp6OrbGlow)"/>
      <circle cx="-22" cy="-14" r="4.1" fill="${SP6_ORB}"/>
      <circle cx="0" cy="-25" r="7.5" fill="url(#sp6OrbGlow)"/>
      <circle cx="0" cy="-25" r="4.1" fill="${SP6_ORB}"/>
      <circle cx="22" cy="-14" r="7.5" fill="url(#sp6OrbGlow)"/>
      <circle cx="22" cy="-14" r="4.1" fill="${SP6_ORB}"/>
      <!-- Flowing golden headband ribbons -->
      <path d="M11 -7 Q21 -12 29 -7" fill="none" stroke="${SP6_TRIM}" stroke-width="4.2"/>
      <path d="M11 -7 Q21 -12 29 -7" fill="none" stroke="#fff48a" stroke-width="2.0"/>
      <path d="M11 -4 Q20 1 28 3" fill="none" stroke="${SP6_TRIM}" stroke-width="3.6"/>
      <path d="M11 -4 Q20 1 28 3" fill="none" stroke="#fff48a" stroke-width="1.6"/>
      <!-- High popped pale-yellow chakra coat collar with dark inner lining -->
      <path d="M-29 32 L-21 11 L-16 6 L-6 11 L-11 32Z M29 32 L21 11 L16 6 L6 11 L11 32Z" fill="#fff48a" stroke="${SP6_TRIM}" stroke-width="2.2"/>
      <path d="M-16 6 L-6 11 L-9 18 L-15 14Z M16 6 L6 11 L9 18 L15 14Z" fill="#171419"/>
      <!-- Solid matte-black inner bodysuit -->
      <path d="M-12.5 10.5 L12.5 10.5 L14.5 32 L-14.5 32Z" fill="${SP6_SUIT}" stroke="${INK}" stroke-width="1.4"/>
      <!-- Left shoulder black crest with glowing yellow ring -->
      <g transform="translate(21,21)">
        <path d="M-4 -2 L4 1" stroke="${SP6_SUIT}" stroke-width="3.2"/>
        <circle cx="0" cy="0" r="4.4" fill="${SP6_SUIT}" stroke="#fff078" stroke-width="1.5"/>
        <circle cx="0" cy="0" r="2.2" fill="none" stroke="#171419" stroke-width="1"/>
      </g>
      <!-- Collar 6 golden magatama (comma/9 shape) -->
      ${magatama}
      <!-- Glowing abdominal open oval seal -->
      <ellipse cx="0" cy="28" rx="4.2" ry="5.6" fill="none" stroke="${SP6_TRIM}" stroke-width="3.2" opacity="0.65"/>
      <ellipse cx="0" cy="28" rx="4.2" ry="5.6" fill="none" stroke="#fff48a" stroke-width="1.8"/>
      <!-- Spiky bright golden hair -->
      <path d="M-14 -7 L-20 -13 L-13 -15 L-15 -25 L-6 -18 L-1 -27 L4 -18 L12 -25 L11 -16 L19 -13 L14 -6 L-12 -6Z" fill="#fff58a" stroke="${SP6_TRIM}" stroke-width="1.6"/>
      <!-- Glowing headband + metal plate with spiral leaf emblem -->
      <path d="M-13 -10 Q0 -13 13 -10 L12.5 -3.6 Q0 -6.2 -12.5 -3.6Z" fill="#fff58a" stroke="${SP6_TRIM}" stroke-width="1.2"/>
      <rect x="-7.8" y="-10" width="15.6" height="5.6" rx="1" fill="#fef08a" stroke="${INK}" stroke-width="0.95"/>
      <path d="M-0.2 -7.0 A1.7 1.7 0 1 1 -1.8 -5.8 M1.2 -7.2 L2.5 -8.8" fill="none" stroke="${INK}" stroke-width="0.95"/>
      <!-- Face -->
      <path d="M-11 -3.8 L11 -3.8 L11.5 5.2 Q8.5 13.2 0 14.2 Q-8.5 13.2 -11.5 5.2Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.4"/>
      <!-- Golden cross-shaped Toad/Kurama eyes -->
      <rect x="-8.0" y="-0.6" width="5.4" height="3.5" rx="0.9" fill="#fde047" stroke="${INK}" stroke-width="0.85"/>
      <path d="M-7.4 1.15 H-3.2 M-5.3 -0.35 V2.65" stroke="${INK}" stroke-width="0.95"/>
      <rect x="2.6" y="-0.6" width="5.4" height="3.5" rx="0.9" fill="#fde047" stroke="${INK}" stroke-width="0.85"/>
      <path d="M3.2 1.15 H7.4 M5.3 -0.35 V2.65" stroke="${INK}" stroke-width="0.95"/>
      <path d="M-8.8 -2.1 L-2.6 -1.0 M2.6 -1.0 L8.8 -2.1" stroke="#b45309" stroke-width="1.15"/>
      <!-- Thick black cheek whiskers -->
      <path d="M-10.2 4.6 L-5.2 5.2 M-10.4 7.0 L-5.2 7.0 M-9.2 9.4 L-5.0 8.5 M10.2 4.6 L5.2 5.2 M10.4 7.0 L5.2 7.0 M9.2 9.4 L5.0 8.5" stroke="${INK}" stroke-width="1.2"/>
      <!-- Fierce toothy grin -->
      <path d="M-4.8 9.6 L4.8 9.6 L4.0 11.8 Q0 12.6 -4.0 11.8Z" fill="#ffffff" stroke="${INK}" stroke-width="1.0"/>
    </svg>`;
  }

  function kuramaPortrait() {
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="kurBg" cx="50%" cy="48%" r="60%">
          <stop offset="0%" stop-color="#c22900"/><stop offset="56%" stop-color="#4f0a02"/><stop offset="100%" stop-color="#0e0404"/>
        </radialGradient>
        <linearGradient id="kurGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fff89e"/><stop offset="55%" stop-color="#ffdf20"/><stop offset="100%" stop-color="#ff9900"/>
        </linearGradient>
      </defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#kurBg)"/>
      <!-- Sweeping curved black-striped flame tails framing head -->
      <path d="M-8 26 Q-32 14 -31 -22 Q-20 -4 -6 16 Z M8 26 Q32 14 31 -22 Q20 -4 6 16 Z" fill="url(#kurGold)" stroke="#ff4500" stroke-width="2.1"/>
      <path d="M-12 18 Q-25 4 -27 -14 M12 18 Q25 4 27 -14" fill="none" stroke="#1b1214" stroke-width="2.8"/>
      <path d="M-14 28 Q-33 22 -33 2 Q-22 10 -8 22 Z M14 28 Q33 22 33 2 Q22 10 8 22 Z" fill="url(#kurGold)" stroke="#ff4500" stroke-width="1.8"/>
      <path d="M-18 22 Q-27 16 -28 6 M18 22 Q27 16 28 6" fill="none" stroke="#1b1214" stroke-width="2.2"/>
      <!-- Athletic shoulders + bold collarbone & shoulder ring seals -->
      <path d="M-29 34 L-19 14 Q0 10 19 14 L29 34 Z" fill="url(#kurGold)" stroke="#ff4500" stroke-width="2.1"/>
      <path d="M-20 18 Q0 28 20 18" fill="none" stroke="#1b1214" stroke-width="3.2"/>
      <circle cx="-18" cy="22" r="4.6" fill="none" stroke="#1b1214" stroke-width="2.6"/>
      <circle cx="18" cy="22" r="4.6" fill="none" stroke="#1b1214" stroke-width="2.6"/>
      <!-- Sleek tall curved pointed fox ears -->
      <path d="M-12 -5 Q-22 -20 -25 -32 Q-10 -24 -4 -12 Z M12 -5 Q22 -20 25 -32 Q10 -24 4 -12 Z" fill="url(#kurGold)" stroke="#ff4500" stroke-width="2.0"/>
      <path d="M-12 -11 Q-18 -20 -20 -26 Q-12 -20 -8 -13 Z M12 -11 Q18 -20 20 -26 Q12 -20 8 -13 Z" fill="#ff6600" opacity="0.6"/>
      <!-- Fox head with jagged cheek tufts & angular snout -->
      <path d="M-14 -11 Q0 -17 14 -11 L18 -1 L15 2 L17 6 L11 10 L7 16 L0 19 L-7 16 L-11 10 L-17 6 L-15 2 L-18 -1 Z" fill="url(#kurGold)" stroke="#ff4500" stroke-width="2"/>
      <!-- Bold angled black fox-eye markings & glowing red-rimmed white eyes -->
      <path d="M-13 -8 L-3 -1 L-4 2.5 L-14 -3 Z M13 -8 L3 -1 L4 2.5 L14 -3 Z" fill="#1b1214"/>
      <path d="M-10 -3.2 L-4.5 0 L-7 2.2 Z M10 -3.2 L4.5 0 L7 2.2 Z" fill="#ffffff" stroke="#dc2626" stroke-width="0.9"/>
      <!-- Small black fox nose & 3 cheek whiskers -->
      <path d="M-2.2 3.5 L2.2 3.5 L0 5.6 Z" fill="#1b1214"/>
      <path d="M-14.5 3.5 L-9.2 4.6 M-15 6.4 L-9.2 6.4 M-13.2 9.2 L-8.8 8.2 M14.5 3.5 L9.2 4.6 M15 6.4 L9.2 6.4 M13.2 9.2 L8.8 8.2" stroke="#1b1214" stroke-width="1.3"/>
      <!-- Roaring fanged mouth -->
      <path d="M-7 8.4 L7 8.4 L5 15.6 Q0 17.6 -5 15.6 Z" fill="#3a0a0c" stroke="#1b1214" stroke-width="1.2"/>
      <path d="M-5.5 8.8 L-3.6 11.4 L-1.8 8.8 M1.8 8.8 L3.6 11.4 L5.5 8.8 M-4 15.0 L-2.4 12.6 L-0.8 15.0 M0.8 15.0 L2.4 12.6 L4 15.0" fill="#fffde0"/>
    </svg>`;
  }

  function portrait(def, stage = 0) {
    if (stage === 1) return sixPathsPortrait();
    if (stage === 2) return kuramaPortrait();
    const bgCol = stage === 2 ? KURAMA : ORANGE;
    const layers = headLayers(SKIN, stage)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-30 -30 60 60" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="narBaseBg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#0c4a6e"/><stop offset="65%" stop-color="#0f172a"/><stop offset="100%" stop-color="#060913"/>
        </radialGradient>
      </defs>
      <rect x="-30" y="-30" width="60" height="60" fill="url(#narBaseBg)"/>
      <!-- Trailing black headband ribbons -->
      <path d="M-12 -8 Q-23 -12 -29 -5 M-12 -5 Q-22 2 -27 6" fill="none" stroke="${BLACK}" stroke-width="3.4"/>
      <!-- High black collar & upper jacket shoulders -->
      <path d="M-28 32 L-19 10 L19 10 L28 32Z" fill="${BLACK}" stroke="${INK}" stroke-width="2"/>
      <!-- High popped black collar -->
      <path d="M-10 9 L10 9 L8.5 17 L-8.5 17Z" fill="#18181d" stroke="${INK}" stroke-width="1.2"/>
      <!-- Bright orange front torso panels -->
      <path d="M-12.5 22 L12.5 22 L15 32 L-15 32Z" fill="${bgCol}" stroke="${INK}" stroke-width="1.2"/>
      <!-- Metallic silver vertical center zipper -->
      <path d="M0 10 V32" stroke="#f1f5f9" stroke-width="1.8"/>
      <!-- Mandatory circular metallic silver-grey Uzumaki spiral emblem on upper left sleeve -->
      <g transform="translate(20,21)">
        <circle cx="0" cy="0" r="4.6" fill="#9ca3af" stroke="${INK}" stroke-width="1.1"/>
        <path d="M0 0 m-2.6 0 a2.6 2.6 0 1 1 5.2 0 a1.6 1.6 0 1 1 -3.2 0" fill="none" stroke="#1f2937" stroke-width="1"/>
      </g>
      <g transform="translate(0,-2)">${layers}</g>
    </svg>`;
  }

  function drawRasengan(ctx, x, y, r, time, golden = false) {
    ctx.save();
    ctx.translate(x, y);
    // Soft outer ambient bloom (Android-safe radial gradient, no filter/shadowBlur)
    const bloom = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.9);
    if (golden) {
      bloom.addColorStop(0, "rgba(255,245,160,0.85)");
      bloom.addColorStop(0.48, "rgba(255,183,3,0.45)");
      bloom.addColorStop(1, "rgba(255,140,26,0)");
    } else {
      bloom.addColorStop(0, "rgba(186,230,253,0.88)");
      bloom.addColorStop(0.46, "rgba(56,189,248,0.46)");
      bloom.addColorStop(1, "rgba(2,132,199,0)");
    }
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();

    // Electric cyan-blue layered body sphere
    const body = ctx.createRadialGradient(-r * 0.12, -r * 0.12, r * 0.08, 0, 0, r);
    if (golden) {
      body.addColorStop(0, "#ffffff");
      body.addColorStop(0.38, "#fef08a");
      body.addColorStop(0.76, "#fbbf24");
      body.addColorStop(1, "#ea580c");
    } else {
      body.addColorStop(0, "#f0fdff");
      body.addColorStop(0.32, "#7dd3fc");
      body.addColorStop(0.74, "#38bdf8");
      body.addColorStop(1, "#0284c7");
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // Crisp swirling outer wind rim
    ctx.strokeStyle = golden ? "rgba(255,248,196,0.75)" : "rgba(224,247,255,0.82)";
    ctx.lineWidth = Math.max(1.2, r * 0.09);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.stroke();

    // 5 criss-crossing fast-rotating chakra threads matching reference
    const a = time * 24;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const ang = a * (i % 2 === 0 ? 1 : -0.88) + i * 0.72;
      const rx = r * (0.86 - (i % 3) * 0.11);
      const ry = r * (0.28 + (i % 2) * 0.18);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.88)" : (golden ? "rgba(254,240,138,0.75)" : "rgba(186,230,253,0.78)");
      ctx.lineWidth = Math.max(1.0, r * (i === 0 ? 0.11 : 0.075));
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, ang, 0, Math.PI * 2); ctx.stroke();
    }

    // Escaping outer wind wisps
    ctx.strokeStyle = golden ? "rgba(255,230,120,0.58)" : "rgba(125,211,252,0.62)";
    ctx.lineWidth = Math.max(1.1, r * 0.08);
    for (let i = 0; i < 4; i++) {
      const wa = a * 0.65 + i * (Math.PI / 2);
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.14 + (i % 2) * 0.14), wa, wa + 0.62);
      ctx.stroke();
    }

    // Bright white-hot core
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.56);
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(0.5, golden ? "rgba(255,250,205,0.9)" : "rgba(224,247,255,0.9)");
    core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Water Rasengan: wide translucent aqua-cyan & white pressurized water vortex spiral (Naruto Base Form water rasengan.jpg)
  function drawWaterRasengan(ctx, x, y, r, time) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, r * 0.14, 0, 0, r * 1.85);
    g.addColorStop(0, "rgba(255,255,255,0.94)");
    g.addColorStop(0.35, "rgba(103,232,249,0.78)");
    g.addColorStop(0.7, "rgba(6,182,212,0.38)");
    g.addColorStop(1, "rgba(6,182,212,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(time * 22);
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate(i * (Math.PI / 3));
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.92)" : "rgba(103,232,249,0.86)";
      ctx.lineWidth = Math.max(2.0, r * 0.14);
      ctx.beginPath();
      ctx.moveTo(r * 0.16, 0);
      ctx.quadraticCurveTo(r * 0.72, -r * 0.62, r * 1.44, -r * 0.14);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Lightning Rasengan: blinding white-hot core violently erupting with jagged branching cyan-blue lightning (Naruto Base Form rasengan lightining.jpg)
  function drawLightningRasengan(ctx, x, y, r, time) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.35);
    g.addColorStop(0, "rgba(255,255,255,0.98)");
    g.addColorStop(0.32, "rgba(56,189,248,0.78)");
    g.addColorStop(0.7, "rgba(14,165,233,0.28)");
    g.addColorStop(1, "rgba(14,165,233,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.35, 0, Math.PI * 2); ctx.fill();
    const seed = Math.floor(time * 30);
    ctx.lineCap = "round"; ctx.lineJoin = "miter";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.sin(seed + i * 2.1) * 0.28;
      const len = r * (1.8 + ((seed + i * 3) % 3) * 0.48);
      const p1x = Math.cos(a) * len * 0.45 - Math.sin(a) * Math.sin(seed + i) * r * 0.36;
      const p1y = Math.sin(a) * len * 0.45 + Math.cos(a) * Math.sin(seed + i) * r * 0.36;
      const p2x = Math.cos(a) * len;
      const p2y = Math.sin(a) * len;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = Math.max(2.6, r * 0.16);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.2, r * 0.075);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Shared 4-bladed Wind Release: Rasenshuriken (matching sweeping curved cyan-white blade reference)
  function drawRasenshuriken(ctx, x, y, r, time, infused = false) {
    ctx.save();
    ctx.translate(x, y);

    // Wide electric cyan outer aura halo
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
    if (infused) {
      aura.addColorStop(0, "rgba(224,247,255,0.65)");
      aura.addColorStop(0.45, "rgba(56,189,248,0.38)");
      aura.addColorStop(0.76, "rgba(255,140,26,0.28)");
      aura.addColorStop(1, "rgba(255,140,26,0)");
    } else {
      aura.addColorStop(0, "rgba(224,247,255,0.62)");
      aura.addColorStop(0.42, "rgba(56,189,248,0.36)");
      aura.addColorStop(1, "rgba(14,165,233,0)");
    }
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(time * 26);

    // 4 sweeping curved crescent chakra wind blades
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * (Math.PI / 2));

      // Soft wide cyan outer blade glow (broad curved wind vanes matching ref)
      ctx.fillStyle = "rgba(56,189,248,0.44)";
      ctx.beginPath();
      ctx.moveTo(r * 0.22, -r * 0.16);
      ctx.quadraticCurveTo(r * 0.88, -r * 0.82, r * 2.18, r * 0.08);
      ctx.quadraticCurveTo(r * 2.08, r * 0.24, r * 1.62, r * 0.06);
      ctx.quadraticCurveTo(r * 1.0, -r * 0.22, r * 0.28, r * 0.14);
      ctx.closePath();
      ctx.fill();

      // Main glowing cyan-white swept crescent blade
      ctx.fillStyle = "#e0f7ff";
      ctx.strokeStyle = infused ? "#7dd3fc" : "#22d3ee";
      ctx.lineWidth = Math.max(1.4, r * 0.065);
      ctx.beginPath();
      ctx.moveTo(r * 0.26, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.92, -r * 0.68, r * 2.02, r * 0.08);
      ctx.quadraticCurveTo(r * 1.9, r * 0.18, r * 1.54, r * 0.02);
      ctx.quadraticCurveTo(r * 0.96, -r * 0.2, r * 0.28, r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp inner bright white wind spine
      ctx.strokeStyle = "rgba(255,255,255,0.92)";
      ctx.lineWidth = Math.max(1.0, r * 0.048);
      ctx.beginPath();
      ctx.moveTo(r * 0.36, -r * 0.07);
      ctx.quadraticCurveTo(r * 0.98, -r * 0.48, r * 1.82, r * 0.02);
      ctx.stroke();
      ctx.restore();
    }

    // Center core (Truth-Seeking infused ring on Ultra-Big Ball, electric blue Rasengan otherwise)
    if (infused) {
      ctx.fillStyle = "rgba(255,140,26,0.45)";
      ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = SP6_ORB;
      ctx.strokeStyle = SP6_TRIM;
      ctx.lineWidth = Math.max(2, r * 0.07);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawRasengan(ctx, 0, 0, r * 0.34, time * 1.2, false);
    } else {
      drawRasengan(ctx, 0, 0, r * 0.52, time * 1.2, false);
    }
    ctx.restore();
  }

  function drawKuramaShroud(ctx, sx, sy, hx, hy, time) {
    const wave = Math.sin(time * 12) * 5;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = KURAMA;
    // Fox-ear chakra crown + billowing chakra tails
    const shape = new Path2D(`M${sx - 24} ${sy - 28} L${sx - 18} ${sy - 56} L${sx - 4} ${sy - 38} L${sx + 6} ${sy - 38} L${sx + 16} ${sy - 58} L${sx + 24} ${sy - 26} Q${sx + 32} ${hy} ${hx + 18} ${hy + 22} L${hx - 24} ${hy + 22} Q${sx - 34} ${hy} ${sx - 24} ${sy - 28}Z`);
    ctx.fill(shape);
    ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 2; ctx.stroke(shape);
    // Flowing golden tails behind hips
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy);
      ctx.quadraticCurveTo(hx - 54 - i * 10, hy - 22 + i * 16 + wave, hx - 86 - i * 12, hy - 44 + i * 24 - wave);
      ctx.strokeStyle = i % 2 ? "#ffe066" : "#ff9500";
      ctx.lineWidth = 8 - i * 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Dedicated Six Paths Sage Mode (stage === 1) — weightless hover, twin black rods, 6 reactive Truth-Seeking Orbs
  function poseSixPaths(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const bob = Math.sin(time * 4.8 + (f.slot || 0));
    const hoverY = f.state === "ko" ? 0 : (-7 - bob * 3);
    const shot = f.shotPose;

    p.hoverY = hoverY;
    p.sixPaths = true;
    p.rodR = true;
    p.rodL = true;
    p.rodSlash = 0;
    p.orbShield = false;
    p.orbTighten = false;
    p.shurikenHold = false;
    p.rasenganR = 0;
    p.rRodAng = -2.32;
    p.lRodAng = 2.42;

    // Transcendent weightless floating stance
    p.hipY = -48 + hoverY;
    p.shoulderX = 2; p.shoulderY = -88 + hoverY - bob * 1.2;
    p.headX = 4; p.headY = -113 + hoverY - bob * 1.4;
    p.lKneeX = -15; p.lKneeY = -22 + hoverY; p.lFootX = -18; p.lFootY = 2 + hoverY;
    p.rKneeX = 18; p.rKneeY = -22 + hoverY; p.rFootX = 22; p.rFootY = 2 + hoverY;
    p.rElbowX = 24; p.rElbowY = -72 + hoverY; p.rHandX = 20; p.rHandY = -56 + hoverY;
    p.lElbowX = -22; p.lElbowY = -72 + hoverY; p.lHandX = -26; p.lHandY = -54 + hoverY;

    const st = f.state;
    if (st === "run") {
      p.shoulderX = 18; p.headX = 24;
      p.shoulderY = -82 + hoverY; p.headY = -106 + hoverY;
      p.lFootX = -32; p.rFootX = 12;
      p.lHandX = -40; p.rHandX = 34;
      p.rRodAng = -2.35; p.lRodAng = -2.65;
    } else if (st === "speed") {
      // Golden Flash Glide
      p.shoulderX = 26; p.headX = 32;
      p.shoulderY = -78 + hoverY; p.headY = -102 + hoverY;
      p.lHandX = -56; p.rHandX = -42;
      p.lFootX = -46; p.rFootX = -18;
      p.rRodAng = -2.75; p.lRodAng = -2.85;
    } else if (st === "charge") {
      p.hipY = -42 + hoverY; p.shoulderY = -82 + hoverY; p.headY = -106 + hoverY;
      p.lHandX = -16; p.lHandY = -62 + hoverY;
      p.rHandX = 18; p.rHandY = -62 + hoverY;
      p.orbTighten = true;
      p.rRodAng = -1.2; p.lRodAng = -1.9;
    } else if (st === "block") {
      // Truth-Seeking Orb Shield: crossed rods + 3 orbs snapped forward
      p.orbShield = true;
      p.rHandX = 24; p.rHandY = -84 + hoverY;
      p.lHandX = 20; p.lHandY = -62 + hoverY;
      p.rRodAng = -0.8; p.lRodAng = 0.85;
    } else if (st === "dash") {
      p.shoulderX = 20; p.headX = 26;
      p.lHandX = -42; p.rHandX = 32;
    } else if (st === "ko") {
      p.hoverY = 0; p.hipY = -14; p.shoulderX = -42; p.shoulderY = -14; p.headX = -66; p.headY = -16;
      p.rodR = false; p.rodL = false;
    } else if (st === "victory") {
      p.rElbowX = 24; p.rElbowY = -108 + hoverY; p.rHandX = 32; p.rHandY = -132 + hoverY;
      p.rRodAng = -0.45; p.lHandX = -20; p.lHandY = -58 + hoverY;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "rod_1" || m.pose === "rod_2" || m.pose === "rod_3" || m.pose === "rod_4") {
        p.shoulderX = 12 * ext; p.headX = p.shoulderX + 4;
        const reachX = mix(18, Math.min(m.reach, f.strikeLimit ?? m.reach) * 0.45, ext);
        p.rHandX = reachX; p.rHandY = -72 + hoverY;
        p.lHandX = m.pose === "rod_2" || m.pose === "rod_3" ? reachX : -24;
        p.lHandY = m.pose === "rod_2" ? -64 + hoverY : -68 + hoverY;
        p.rRodAng = m.pose === "rod_1" ? mix(-1.4, 0.2, ext) : m.pose === "rod_3" ? t * 18 : 0.04;
        p.lRodAng = m.pose === "rod_2" ? mix(1.5, -0.2, ext) : m.pose === "rod_3" ? -t * 18 : 0.08;
        p.rodSlash = ext;
      } else if (m.pose === "rasengan" || m.pose === "rasengan_rush" || m.type === "dash_strike") {
        p.shoulderX = 18; p.headX = 22;
        p.rHandX = mix(8, 56, ext); p.rHandY = -72 + hoverY;
        p.rElbowX = mix(12, 28, ext); p.rElbowY = -66 + hoverY;
        p.rasenganR = m.pose === "rasengan_rush" ? 20 : 16;
        p.rodR = false; // Right hand forms electric cyan-blue Rasengan
      } else if (m.pose === "tso_launch") {
        p.shoulderX = 16; p.headX = 20;
        p.rHandX = mix(10, 52, ext); p.rHandY = -78 + hoverY;
        p.rodR = false;
      } else if (m.pose === "shuriken") {
        p.hoverY = -28 * clamp(t / Math.max(0.12, m.startup), 0.3, 1);
        p.hipY = -48 + p.hoverY; p.shoulderY = -88 + p.hoverY; p.headY = -113 + p.hoverY;
        p.rElbowX = p.shoulderX + 24; p.rElbowY = p.shoulderY - 10;
        p.rHandX = p.shoulderX + 34; p.rHandY = p.shoulderY - 30;
        p.shurikenHold = t < m.startup;
        p.rodR = false;
      } else if (m.cinematic) {
        p.orbTighten = true;
        p.hoverY = -26; p.hipY = -74; p.shoulderY = -114; p.headY = -139;
        p.rElbowX = p.shoulderX + 24; p.rElbowY = p.shoulderY - 10;
        p.rHandX = p.shoulderX + 34; p.rHandY = p.shoulderY - 30;
        p.rodR = false;
        p.shurikenHold = true;
      }
    }
    p.naruto = { sphere: null, cloneOffset: 0, stage: 1, move: m };
  }

  // Dedicated Kurama Mode (Tailed Beast Avatar, stage === 2) — towering ~2.25x fox avatar with 9 undulating black-striped tails
  function poseKurama(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const bob = Math.sin(time * 3.8 + (f.slot || 0));
    const shot = f.shotPose;

    p.kurama = true;
    p.tailFlare = 1.0;
    p.tailShield = false;
    p.tailWhip = 0;
    p.clawSlash = 0;
    p.clawSide = "l";
    p.jawOpen = 0.25 + Math.abs(Math.sin(time * 2.6)) * 0.2;
    p.jawCharge = 0;
    p.nineRasenHold = false;

    // Towering bipedal predator stance (~2.4x standard fighter height, feet firmly at y = 0)
    p.hipX = 0; p.hipY = -92 + bob * 2.6;
    p.shoulderX = 8; p.shoulderY = -176 + bob * 3.2;
    p.headX = 20; p.headY = -218 + bob * 3.6;
    p.lKneeX = -34; p.lKneeY = -46; p.lFootX = -48; p.lFootY = 0;
    p.rKneeX = 36; p.rKneeY = -46; p.rFootX = 50; p.rFootY = 0;
    p.lElbowX = -46; p.lElbowY = -142 + bob * 2; p.lHandX = -36; p.lHandY = -100 + bob * 2;
    p.rElbowX = 50; p.rElbowY = -140 + bob * 2; p.rHandX = 72; p.rHandY = -108 + bob * 2;

    const st = f.state;
    if (st === "run") {
      const stride = Math.sin(time * 11);
      p.shoulderX = 22; p.headX = 42;
      p.shoulderY = -160; p.headY = -196;
      p.lFootX = -44 + stride * 42; p.rFootX = 34 - stride * 42;
      p.lKneeX = -16 + stride * 24; p.rKneeX = 26 - stride * 24;
      p.lHandX = -46 - stride * 24; p.rHandX = 84 + stride * 18;
      p.tailFlare = 1.12;
    } else if (st === "speed") {
      // Beast Lunge — compressed forward pounce
      p.shoulderX = 34; p.headX = 56;
      p.shoulderY = -146; p.headY = -176;
      p.lFootX = -62; p.rFootX = -18;
      p.lHandX = 76; p.lHandY = -124;
      p.rHandX = 96; p.rHandY = -112;
      p.jawOpen = 0.9;
      p.tailFlare = 1.18;
    } else if (st === "charge") {
      // Kurama Roar: head thrown back, all 9 tails flared wide outward
      p.shoulderX = -6; p.shoulderY = -174;
      p.headX = -10; p.headY = -224;
      p.lHandX = -64; p.lHandY = -136;
      p.rHandX = 66; p.rHandY = -136;
      p.jawOpen = 1.0;
      p.tailFlare = 1.38;
    } else if (st === "block") {
      // 9-Tail Flame Shield: pull 3-4 giant tails forward
      p.tailShield = true;
      p.lHandX = 34; p.lHandY = -136;
      p.rHandX = 46; p.rHandY = -142;
      p.shoulderX = 2; p.headX = 12;
      p.jawOpen = 0.5;
    } else if (st === "dash") {
      p.shoulderX = -20; p.headX = -6;
      p.lFootX = -56; p.rFootX = 22;
      p.tailFlare = 1.1;
    } else if (st === "hitstun") {
      p.shoulderX = -24; p.headX = -32;
      p.jawOpen = 0.85;
    } else if (st === "ko") {
      p.hipY = -26; p.shoulderX = -68; p.shoulderY = -30; p.headX = -114; p.headY = -36;
      p.lFootX = -24; p.rFootX = 46;
      p.tailFlare = 0.7;
    } else if (st === "victory") {
      p.shoulderY = -176; p.headY = -226; p.headX = 8;
      p.lElbowX = -58; p.lElbowY = -182; p.lHandX = -76; p.lHandY = -228;
      p.rElbowX = 66; p.rElbowY = -186; p.rHandX = 86; p.rHandY = -232;
      p.jawOpen = 1.0;
      p.tailFlare = 1.35;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "kur_claw_l" || m.pose === "kur_claw_r") {
        p.clawSide = m.pose === "kur_claw_l" ? "l" : "r";
        p.clawSlash = ext;
        p.shoulderX = 24 * ext; p.headX = p.shoulderX + 18;
        p.jawOpen = 0.9;
        if (p.clawSide === "l") {
          p.lElbowX = mix(-20, 68, ext); p.lElbowY = -152;
          p.lHandX = mix(-10, 128, ext); p.lHandY = mix(-174, -108, ext);
        } else {
          p.rElbowX = mix(24, 76, ext); p.rElbowY = -148;
          p.rHandX = mix(42, 134, ext); p.rHandY = mix(-190, -96, ext);
        }
      } else if (m.pose === "kur_tail_whip") {
        p.tailWhip = ext;
        p.tailFlare = 1.34;
        p.shoulderX = -10; p.headX = 6;
        p.jawOpen = 0.85;
      } else if (m.pose === "kur_bomb" || m.pose === "kur_beam") {
        p.shoulderX = 24; p.headX = 48; p.headY = -194;
        p.jawOpen = 1.0;
        p.jawCharge = t < (m.startup || 0.24) ? clamp(t / Math.max(0.12, m.startup || 0.24), 0.3, 1) : 0.45;
        p.lHandX = 64; p.lHandY = -126;
        p.rHandX = 82; p.rHandY = -124;
      } else if (m.pose === "nine_rasengan") {
        p.tailFlare = 1.38;
        p.nineRasenHold = t < (m.startup || 0.34) + 0.16;
        p.shoulderY = -168; p.headX = 16; p.headY = -212;
        p.lHandX = -68; p.lHandY = -132;
        p.rHandX = 76; p.rHandY = -132;
        p.jawOpen = 0.85;
      } else if (m.cinematic) {
        p.tailFlare = 1.42;
        p.shoulderX = 18; p.headX = 44; p.headY = -202;
        p.jawOpen = 1.0;
        p.jawCharge = 1.0;
      }
    }
    p.naruto = { sphere: null, cloneOffset: 0, stage: 2, move: m };
  }

  function pose(f, p, time) {
    if ((f.stage || 0) === 1) return poseSixPaths(f, p, time);
    if ((f.stage || 0) === 2) return poseKurama(f, p, time);
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 5.2 + (f.slot || 0));
    const shot = f.shotPose;

    // Athletic, energetic ninja stance (matches Base Luffy polish!)
    if (f.state === "idle") {
      p.hipY = -48 + sway * 1.4;
      p.shoulderX = 4; p.shoulderY = -85 + sway * 1.6;
      p.headX = 6; p.headY = -108 + sway * 1.8;
      p.lKneeX = -14; p.lKneeY = -24; p.lFootX = -20; p.lFootY = 0;
      p.rKneeX = 16; p.rKneeY = -24; p.rFootX = 22; p.rFootY = 0;
      p.lElbowX = -18; p.lElbowY = -66; p.lHandX = -4; p.lHandY = -58 + sway;
      p.rElbowX = 18; p.rElbowY = -66; p.rHandX = 26; p.rHandY = -58 - sway;
    } else if (f.state === "charge") {
      p.hipY = -42; p.shoulderY = -78; p.headY = -100;
      p.lHandX = -14; p.lHandY = -60; p.rHandX = 18; p.rHandY = -60;
    } else if (f.state === "block") {
      // Crossed-forearm defensive kunai guard
      p.lHandX = 18; p.lHandY = -74;
      p.rHandX = 14; p.rHandY = -64;
    } else if (f.state === "victory") {
      // Cheerful Naruto victory: right fist thrust skyward, left hand proudly on hip
      p.hipY = -49 + sway * 1.1;
      p.shoulderX = 2; p.shoulderY = -88 + sway * 1.1;
      p.headX = 4; p.headY = -110 + sway * 1.1;
      p.rElbowX = p.shoulderX + 18; p.rElbowY = p.shoulderY - 12;
      p.rHandX = p.shoulderX + 24; p.rHandY = p.shoulderY - 38;
      p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 14;
      p.lHandX = p.hipX - 8; p.lHandY = p.hipY - 2;
    }

    let sphere = null;
    let cloneOffset = 0;
    let cloneCount = 0;
    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "clone") {
        cloneOffset = 58 * ext;
        p.rHandX = mix(p.shoulderX + 10, p.shoulderX + 46, ext);
        p.rHandY = p.shoulderY + 14;
      } else if (m.pose === "kick") {
        p.shoulderX = -10; p.headX = -8;
        p.rKneeX = mix(14, 42, ext); p.rKneeY = mix(-24, -64, ext);
        p.rFootX = mix(18, 66, ext); p.rFootY = mix(0, -68, ext);
        p.rHandX = -18; p.rHandY = -64;
      } else if (m.pose === "rasengan" || m.type === "dash_strike") {
        p.shoulderX = 16; p.headX = 20;
        p.rHandX = p.shoulderX + 38; p.rHandY = p.shoulderY + 12;
        p.rElbowX = p.shoulderX + 16; p.rElbowY = p.shoulderY + 18;
        sphere = { x: p.rHandX + 8, y: p.rHandY, r: 17, kind: "normal", golden: false };
      } else if (m.pose === "water_rasengan") {
        p.shoulderX = 16; p.headX = 20;
        p.rHandX = mix(14, 52, ext); p.rHandY = p.shoulderY + 10;
        sphere = { x: p.rHandX + 10, y: p.rHandY, r: 21, kind: "water" };
      } else if (m.pose === "lightning_rasengan") {
        p.shoulderX = 18; p.headX = 22;
        p.rHandX = mix(14, 54, ext); p.rHandY = p.shoulderY + 10;
        sphere = { x: p.rHandX + 10, y: p.rHandY, r: 20, kind: "lightning" };
      } else if (m.pose === "shuriken") {
        p.rHandX = p.shoulderX + 22; p.rHandY = p.shoulderY - 22;
        sphere = t < m.startup ? { x: p.rHandX, y: p.rHandY - 12, r: 20, kind: "wind" } : null;
      } else if (m.cinematic) {
        const d = shot ? shot.drive : ext;
        cloneCount = shot ? 0 : 2; // FX OFF: 1 Main + 2 flanking clones = EXACTLY 3 Narutos!
        p.shoulderX = 4 * d; p.headX = p.shoulderX + 4;
        // Main Naruto raises right arm high overhead holding colossal Wind Style Rasengan
        p.rElbowX = p.shoulderX + 8; p.rElbowY = p.shoulderY - 28;
        p.rHandX = mix(p.shoulderX + 6, p.shoulderX + 34, d);
        p.rHandY = mix(p.shoulderY - 58, p.shoulderY - 10, d);
        p.lElbowX = p.shoulderX - 18; p.lElbowY = p.shoulderY + 12;
        p.lHandX = p.shoulderX - 24; p.lHandY = p.shoulderY + 26;
        sphere = { x: p.rHandX, y: p.rHandY - 18 * (1 - d), r: shot ? 0 : (28 + d * 12), kind: "wind", twin: false };
      } else {
        // Normal fast forward jab / palm / knee
        p.rHandX = mix(p.shoulderX + 6, p.shoulderX + 44, ext);
        p.rHandY = p.shoulderY + 12;
        if (m.pose === "knee") {
          p.rKneeX = mix(14, 38, ext); p.rKneeY = mix(-24, -60, ext);
          p.rFootX = mix(18, 22, ext); p.rFootY = mix(0, -32, ext);
        }
      }
      if (!m.cinematic) {
        p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
        p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
      }
    }

    p.naruto = { sphere, cloneOffset, cloneCount, stage, move: m };
  }

  function drawBody(ctx, f, p, time, scale, isClone = false) {
    const stage = f.stage || 0;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const wave = Math.sin(time * 9 + (f.slot || 0)) * 5;
    const fallen = f.state === "ko";
    const bodyOrange = stage === 2 ? "#ffb703" : ORANGE;

    ctx.save();
    if (isClone) ctx.globalAlpha *= 0.6;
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

    if (!isClone && stage === 2) {
      drawKuramaShroud(ctx, sx, sy, hx, hy, time);
    }

    // Two long black trailing headband ribbons driven by smooth cloth lag physics
    const rLag = getDyn(f).ribbonLag || 0;
    path(`M${p.headX - 10} ${p.headY - 8} Q${p.headX - 28 + rLag * 0.55} ${p.headY - 14 + wave} ${p.headX - 48 + rLag} ${p.headY - 6 + wave * 0.8}`, null, BLACK, 4.4);
    path(`M${p.headX - 10} ${p.headY - 5} Q${p.headX - 26 + rLag * 0.5} ${p.headY - 1 + wave * 0.9} ${p.headX - 42 + rLag} ${p.headY + 8 + wave}`, null, BLACK, 3.8);

    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      // Bright orange ninja pants ending mid-calf
      const calfEndX = mix(kx, fx, 0.58), calfEndY = mix(ky, fy, 0.58);
      line(hx, hy, kx, ky, 12.6, bodyOrange, 1.45);
      line(kx, ky, calfEndX, calfEndY, 10.6, bodyOrange, 1.35);
      // Right-thigh white bandage wrap & dark charcoal/blue kunai holster pouch
      if (side === "r") {
        const bx = mix(hx, kx, 0.54), by = mix(hy, ky, 0.54);
        line(bx - 5.5, by - 3.5, bx + 5.5, by - 3.5, 5.2, "#f1f5f9", 0.75);
        line(bx - 5.5, by + 2.0, bx + 5.5, by + 2.0, 2.2, "#334155", 0);
        ctx.fillStyle = "#1e293b"; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.roundRect(bx - 10, by - 6.5, 5.2, 11, 1.5); ctx.fill(); ctx.stroke();
      }
      // Bare ankle peeking cleanly above shin-high sandal
      line(calfEndX, calfEndY, fx, fy - 6, 7.6, skinTone, 1.0);
      // Dark charcoal open-toe shin-high ninja sandals with strapped ankle bands
      line(mix(kx, fx, 0.45), mix(ky, fy, 0.45), fx, fy - 4, 9.8, BOOT, 1.25);
      path(`M${fx - 5.5} ${fy - 4.2} L${fx + 10.5} ${fy - 3} L${fx + 10.8} ${fy + 1.8} L${fx - 5.5} ${fy + 1.8}Z`, BOOT, INK, 1.15);
      ctx.fillStyle = skinTone;
      ctx.beginPath(); ctx.roundRect(fx + 6.8, fy - 2.6, 3.8, 2.8, 1); ctx.fill();
      line(fx - 4.8, fy - 9.5, fx + 4.8, fy - 9.5, 1.6, "#18181d", 0);
    }

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const asx = sx + (side === "l" ? -6.5 : 6.5);
      line(asx, sy + 2, ex, ey, 10.2, BLACK, 1.35);
      line(ex, ey, ax, ay, 9.2, BLACK, 1.35);
      // Mandatory circular metallic silver-grey Uzumaki spiral emblem on UPPER LEFT SLEEVE
      if (side === "l") {
        const px = mix(asx, ex, 0.36), py = mix(sy + 2, ey, 0.36);
        ctx.fillStyle = ORANGE_DARK; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(px, py, 4.9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#9ca3af";
        ctx.beginPath(); ctx.arc(px, py, 4.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 1.65); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.15; ctx.strokeStyle = INK; ctx.stroke();
    }

    arm("l");
    leg("l"); leg("r");

    // Shippuden Torso: solid black high collar/upper chest/waistband + bright orange lower torso + silver center zipper
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy));
    ctx.scale(1, Math.hypot(sx - hx, hy - sy) / 38);
    // Bright orange lower jacket front panels & sides
    path("M-12 -39 L12 -39 L11.5 0 L-11.5 0Z", bodyOrange, INK, 1.55);
    // Solid matte charcoal-black upper chest & shoulders
    path("M-12 -39 L12 -39 L12 -20 L-12 -20Z", BLACK, INK, 1.3);
    // High popped black collar
    path("M-9.5 -45 L9.5 -45 L10 -37 L-10 -37Z", "#18181d", INK, 1.3);
    // Orange cel shadow band & sharp silver/white vertical center zipper
    path("M-10.5 -20 L-6 -20 L-6 -4 L-10.5 -4Z", ORANGE_DARK, null);
    line(0, -44, 0, -1, 1.9, "#f1f5f9", 0);
    // Solid matte charcoal-black bottom waistband + lower-back hip pouch
    path("M-12.5 -5.5 L12.5 -5.5 L12.5 1 L-12.5 1Z", BLACK, INK, 1.15);
    path("M-14.5 -4 L-10 -4 L-11 6.5 L-15.5 5.5Z", "#3f3f48", INK, 1.0);
    ctx.restore();

    // Head
    line(sx, sy, p.headX, p.headY, 8.6, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone, stage).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    arm("r");

    // 4 Elemental Rasengan renderers on active palm!
    const n = p.naruto;
    if (n?.sphere && n.sphere.r > 0 && (!isClone || n.sphere.twin)) {
      if (n.sphere.kind === "water") drawWaterRasengan(ctx, n.sphere.x, n.sphere.y, n.sphere.r, time);
      else if (n.sphere.kind === "lightning") drawLightningRasengan(ctx, n.sphere.x, n.sphere.y, n.sphere.r, time);
      else if (n.sphere.kind === "wind") drawRasenshuriken(ctx, n.sphere.x, n.sphere.y, n.sphere.r, time, false);
      else drawRasengan(ctx, n.sphere.x, n.sphere.y, n.sphere.r, time, n.sphere.golden);
    }
    ctx.restore();
  }

  // Dedicated Six Paths Sage Mode (stage === 1) visual renderer matching the 5 reference images
  function drawSixPaths(ctx, f, p, time, scale) {
    const dyn = getDyn(f);
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const isAfterimage = !!f._afterimage;
    const skinTone = f.flashTimer > 0 ? "#fffdf0" : SKIN;
    const fallen = f.state === "ko";
    const wave = Math.sin(time * 7.6 + (f.slot || 0));
    const cLag = dyn.coatLag;
    const rLag = dyn.ribbonLag;
    const st = f.state;
    const shouting = st === "attack" || st === "special" || st === "ult" || st === "transform" || st === "speed";
    const tense = st === "block" || st === "hitstun" || st === "guardbreak";

    const COAT_LIGHT = "#fff69a";
    const COAT_DARK = "#171419";
    const SUIT = "#1b181d";
    const GLOW_AMBER = "rgba(255, 140, 26, 0.34)";

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Soft continuous orange-gold outer ambient aura hugging entire silhouette (skip on speed afterimages)
    if (!fallen && !isAfterimage) {
      const g = ctx.createRadialGradient(sx, hy - 18, 12, sx, hy - 18, 86);
      g.addColorStop(0, "rgba(255, 232, 120, 0.30)");
      g.addColorStop(0.5, "rgba(255, 140, 26, 0.22)");
      g.addColorStop(1, "rgba(255, 140, 26, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(sx, hy - 18, 72, 92, 0, 0, Math.PI * 2); ctx.fill();

      // Subtle rising golden-orange chakra embers
      ctx.fillStyle = "#ffe26a";
      for (let i = 0; i < 6; i++) {
        const seed = (time * 0.95 + i * 0.19) % 1;
        const ex = sx + Math.sin(time * 2.4 + i * 2.3) * 32 + (i - 2.5) * 6;
        const ey = (hy + 12) - seed * 128;
        ctx.globalAlpha = (1 - seed) * 0.65;
        ctx.beginPath(); ctx.arc(ex, ey, 1.5 + (1 - seed) * 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Helper: matte-black Truth-Seeking Orb with soft warm orange-gold outer bloom (matching dark-bg ref)
    const drawOrb = (ox, oy, r = 9.5) => {
      ctx.save();
      if (!isAfterimage) {
        const og = ctx.createRadialGradient(ox, oy, r * 0.65, ox, oy, r * 1.95);
        og.addColorStop(0, "rgba(255, 148, 30, 0.78)");
        og.addColorStop(0.52, "rgba(255, 130, 20, 0.30)");
        og.addColorStop(1, "rgba(255, 120, 10, 0)");
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(ox, oy, r * 1.95, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = SP6_ORB;
      ctx.strokeStyle = "rgba(255, 146, 30, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 224, 102, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ox - r * 0.24, oy - r * 0.24, r * 0.56, Math.PI * 0.95, Math.PI * 1.62); ctx.stroke();
      ctx.restore();
    };

    // 6 Floating Truth-Seeking Orbs (Gudodama) in a balanced oval halo arc behind shoulders
    if (!fallen && !isAfterimage) {
      const avail = Math.max(0, 6 - dyn.spent);
      const scatter = dyn.scatterTimer > 0 ? 44 * (dyn.scatterTimer / 1.1) : 0;
      const rxBase = p.orbTighten ? 42 : 62;
      const ryBase = p.orbTighten ? 46 : 68;
      // Exact 6 symmetric halo positions framing head & shoulders (top, upper L/R, mid L/R, lower back)
      const angles = [-1.57, -2.26, -0.88, -2.88, -0.26, 2.74];
      const shieldIdx = p.orbShield ? 3 : 0;
      for (let i = 0; i < avail; i++) {
        if (i < shieldIdx) continue; // Snapped forward as defensive barrier
        const ang = angles[i] + Math.sin(time * 2.0 + i * 0.8) * 0.05;
        const bobY = Math.sin(time * 3.8 + i * 1.15) * 3.8;
        const ox = sx - 2 + Math.cos(ang) * (rxBase + scatter);
        const oy = sy + 2 + Math.sin(ang) * (ryBase + scatter) + bobY;
        drawOrb(ox, oy, p.orbTighten ? 9.6 : 9.2);
      }
    }

    // Two long trailing tapered golden-orange headband ribbon ties with soft aura
    if (!fallen) {
      for (let i = 0; i < 2; i++) {
        const yOff = i * 4;
        const tipX = p.headX - 58 + rLag * (1 + i * 0.14);
        const tipY = p.headY - 8 + i * 17 + wave * (5.5 + i * 1.5);
        const cx1 = p.headX - 30 + rLag * 0.55;
        const cy1 = p.headY - 12 + yOff + wave * 3.2;
        if (!isAfterimage) {
          ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 9.5 - i * 1.2;
          ctx.beginPath(); ctx.moveTo(p.headX - 10, p.headY - 7 + yOff); ctx.quadraticCurveTo(cx1, cy1, tipX, tipY); ctx.stroke();
        }
        ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 5.4 - i * 0.8;
        ctx.beginPath(); ctx.moveTo(p.headX - 10, p.headY - 7 + yOff); ctx.quadraticCurveTo(cx1, cy1, tipX, tipY); ctx.stroke();
        ctx.strokeStyle = COAT_LIGHT; ctx.lineWidth = 2.6 - i * 0.45;
        ctx.stroke();
        // Tapered flame-fork tip
        ctx.fillStyle = SP6_TRIM;
        ctx.beginPath();
        ctx.moveTo(tipX + 5, tipY - 2.2);
        ctx.lineTo(tipX - 8, tipY + (i === 0 ? -4 : 3));
        ctx.lineTo(tipX + 4, tipY + 2.2);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Open flaring chakra coat back tail + dark matte-black inner lining
    if (!fallen) {
      const tailX = hx - 34 + cLag * 1.05;
      const tailY = hy + 24 + wave * 2.2;
      // Dark inner lining peeking cleanly behind open hem
      ctx.fillStyle = COAT_DARK;
      ctx.beginPath();
      ctx.moveTo(sx - 10, sy - 4);
      ctx.quadraticCurveTo(sx - 24 + cLag * 0.45, hy + 2, tailX + 7, tailY - 2);
      ctx.lineTo(hx + 16 + cLag * 0.3, hy + 18);
      ctx.lineTo(sx + 10, sy - 2);
      ctx.closePath();
      ctx.fill();

      // Soft amber outer aura pass on coat silhouette
      if (!isAfterimage) {
        ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(sx - 13, sy - 8);
        ctx.quadraticCurveTo(sx - 34 + cLag * 0.65, hy - 6, tailX, tailY);
        ctx.lineTo(hx + 6 + cLag * 0.25, hy + 15);
        ctx.lineTo(sx + 10, sy - 4);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.fillStyle = COAT_LIGHT;
      ctx.strokeStyle = SP6_TRIM;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(sx - 13, sy - 8);
      ctx.quadraticCurveTo(sx - 34 + cLag * 0.65, hy - 6, tailX, tailY);
      ctx.lineTo(hx - 14 + cLag * 0.5, hy + 16);
      ctx.lineTo(hx + 4 + cLag * 0.25, hy + 18);
      ctx.lineTo(sx + 10, sy - 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Helper: matte-black chakra rod (Shakujo) with warm amber glow rim
    const drawRod = (rx, ry, ang, len = 84, backRatio = 0.42) => {
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(ang);
      const x0 = -len * backRatio;
      const x1 = len * (1 - backRatio);
      if (!isAfterimage) {
        ctx.strokeStyle = "rgba(255,140,26,0.40)"; ctx.lineWidth = 8.5;
        ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0); ctx.stroke();
      }
      ctx.strokeStyle = "#16131a"; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0); ctx.stroke();
      ctx.strokeStyle = "rgba(255,216,130,0.22)"; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(x0 + 2, -0.9); ctx.lineTo(x1 - 2, -0.9); ctx.stroke();
      ctx.restore();
    };

    const restRodBehind = p.rodR && !activeMove(f) && (st === "idle" || st === "victory");
    if (restRodBehind) {
      drawRod(p.rHandX, p.rHandY, p.rRodAng ?? -2.32, 108, 0.24);
    }

    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      const hipOffX = hx + (side === "l" ? -5 : 5);
      // Matte-black capri-length bodysuit leg ending sharply at mid-shin
      const shinEndX = mix(kx, fx, 0.56), shinEndY = mix(ky, fy, 0.56);
      ctx.strokeStyle = INK; ctx.lineWidth = 14.2;
      ctx.beginPath(); ctx.moveTo(hipOffX, hy); ctx.lineTo(kx, ky); ctx.lineTo(shinEndX, shinEndY); ctx.stroke();
      ctx.strokeStyle = SUIT; ctx.lineWidth = 10.6;
      ctx.stroke();
      // Subtle warm edge rim along thigh/shin so matte-black leg stays legible on dark arenas
      if (!isAfterimage) {
        ctx.strokeStyle = "rgba(255, 165, 60, 0.16)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(hipOffX + 4.5, hy + 2); ctx.lineTo(kx + 4.2, ky); ctx.lineTo(shinEndX + 3.8, shinEndY - 2); ctx.stroke();
      }
      // Short bare ankle
      ctx.strokeStyle = skinTone; ctx.lineWidth = 7.4;
      ctx.beginPath(); ctx.moveTo(shinEndX, shinEndY); ctx.lineTo(fx, fy - 7); ctx.stroke();

      // Glowing yellow-orange open-toe ninja sandal/boot
      if (!isAfterimage) {
        ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(fx, fy - 11); ctx.lineTo(fx, fy - 2); ctx.lineTo(fx + 9.5, fy - 1); ctx.stroke();
      }
      ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - 5.2, fy - 12);
      ctx.lineTo(fx + 4.8, fy - 12);
      ctx.lineTo(fx + 5.6, fy - 5.5);
      ctx.lineTo(fx + 10.5, fy - 2.6);
      ctx.lineTo(fx + 10.8, fy + 1.4);
      ctx.lineTo(fx - 5.8, fy + 1.4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Ribbed ankle cuff strap + exposed open-toe skin + sole line
      ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(fx - 4.8, fy - 8.2); ctx.lineTo(fx + 4.8, fy - 8.2); ctx.stroke();
      ctx.fillStyle = skinTone;
      ctx.beginPath(); ctx.roundRect(fx + 7.2, fy - 2.8, 3.8, 2.8, 1); ctx.fill();
      ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fx - 5.8, fy + 1.5); ctx.lineTo(fx + 11.2, fy + 1.5); ctx.stroke();
    };

    const drawSleeveCrest = (cx, cy, ang = 0, s = 1) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.scale(s, s);
      // Angled black crest bars extending diagonally
      ctx.strokeStyle = COAT_DARK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-6.2, -2.5); ctx.lineTo(6.2, 2.5); ctx.stroke();
      // Matte-black outer circle + glowing yellow inner ring
      ctx.fillStyle = COAT_DARK;
      ctx.strokeStyle = "#fff48a";
      ctx.lineWidth = 1.65;
      ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COAT_DARK;
      ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const baseSx = sx + (side === "l" ? -8 : 8);
      const baseSy = sy + 2;
      const cuffX = mix(ex, ax, 0.28), cuffY = mix(ey, ay, 0.28);
      const slAng = Math.atan2(ey - baseSy, ex - baseSx);

      // Draw shorter secondary rod slightly behind left hand
      if (side === "l" && p.rodL) drawRod(ax, ay, p.lRodAng ?? 2.38, 68, 0.36);

      // Soft outer amber sleeve glow
      if (!isAfterimage) {
        ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 22;
        ctx.beginPath(); ctx.moveTo(baseSx, baseSy); ctx.lineTo(cuffX, cuffY); ctx.stroke();
      }
      // Dark inner sleeve cuff peek
      ctx.strokeStyle = COAT_DARK; ctx.lineWidth = 15.5;
      ctx.beginPath(); ctx.moveTo(mix(baseSx, cuffX, 0.72), mix(baseSy, cuffY, 0.72)); ctx.lineTo(cuffX + Math.cos(slAng) * 2.5, cuffY + Math.sin(slAng) * 2.5); ctx.stroke();
      // Wide flaring pale-yellow coat sleeve with glowing orange trim
      ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 17.6;
      ctx.beginPath(); ctx.moveTo(baseSx, baseSy); ctx.lineTo(cuffX, cuffY); ctx.stroke();
      ctx.strokeStyle = COAT_LIGHT; ctx.lineWidth = 13.0;
      ctx.stroke();

      // Prominent left-shoulder/sleeve crest on foreground upper sleeve for clear silhouette readability
      if (side === "r") {
        drawSleeveCrest(mix(baseSx, ex, 0.36), mix(baseSy, ey, 0.36), slAng * 0.45, 1.0);
      }

      // Fingerless matte-black glove covering forearm & back of hand
      ctx.strokeStyle = INK; ctx.lineWidth = 9.8;
      ctx.beginPath(); ctx.moveTo(cuffX, cuffY); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = SUIT; ctx.lineWidth = 7.0;
      ctx.stroke();
      // Bare skin fingers protruding cleanly from fingerless glove
      ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(ax, ay, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SUIT;
      ctx.beginPath(); ctx.arc(mix(cuffX, ax, 0.85), mix(cuffY, ay, 0.85), 3.4, 0, Math.PI * 2); ctx.fill();

      // Longer primary rod held in right hand (drawn behind torso/head when resting across shoulders)
      if (side === "r" && p.rodR && !restRodBehind) {
        drawRod(ax, ay, p.rRodAng ?? -2.32, 104, 0.42);
      }
    };

    drawArm("l");
    drawLeg("l");
    drawLeg("r");

    // Torso: matte-black inner bodysuit + popped collar with dark lining + 6 magatama + open oval seal + open yellow coat lapels
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.86);
    const tLen = Math.max(32, Math.hypot(sx - hx, sy - hy));

    // Solid matte-black inner bodysuit
    ctx.fillStyle = SUIT; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.roundRect(-12, -tLen - 2, 24, tLen + 4, 4); ctx.fill(); ctx.stroke();

    // 6 golden-yellow comma/tomoe (9-shaped) magatama curved across upper chest collar
    ctx.fillStyle = "#fde047";
    for (let i = 0; i < 6; i++) {
      const mx = -8.2 + i * 3.28;
      const my = -tLen + 7.2 + Math.sin((i / 5) * Math.PI) * 2.2;
      drawMagatama(ctx, mx, my, 1.45, (i - 2.5) * 0.14);
    }

    // Bold glowing yellow-orange open oval seal centered on stomach
    ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 4.6; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.ellipse(0, -tLen * 0.34, 4.9, 7.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fff48a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -tLen * 0.34, 4.9, 7.2, 0, 0, Math.PI * 2); ctx.stroke();

    // High popped collar back with vivid DARK MATTE-BLACK inner collar lining
    ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-17, -tLen - 11); ctx.lineTo(-9, -tLen - 1); ctx.lineTo(9, -tLen - 1); ctx.lineTo(17, -tLen - 11);
    ctx.lineTo(14, -tLen + 1); ctx.lineTo(-14, -tLen + 1); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = COAT_DARK;
    ctx.beginPath();
    ctx.moveTo(-14.5, -tLen - 9); ctx.lineTo(-7.5, -tLen - 1); ctx.lineTo(-12.5, -tLen + 1); ctx.closePath();
    ctx.moveTo(14.5, -tLen - 9); ctx.lineTo(7.5, -tLen - 1); ctx.lineTo(12.5, -tLen + 1); ctx.closePath();
    ctx.fill();

    // Open flared front pale-yellow chakra coat panels (flaring wider during action poses!)
    const flare = (Math.abs(cLag) * 0.25) + (shouting ? 4 : 0);
    if (!isAfterimage) {
      ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-15, -tLen - 9); ctx.lineTo(-6, -tLen + 1); ctx.lineTo(-8 - flare * 0.3, 6); ctx.lineTo(-22 - flare, 8); ctx.closePath();
      ctx.moveTo(15, -tLen - 9); ctx.lineTo(6, -tLen + 1); ctx.lineTo(8 + flare * 0.2, 6); ctx.lineTo(22 + flare * 0.7, 8); ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 2.1;
    // Left lapel panel
    ctx.beginPath();
    ctx.moveTo(-15.5, -tLen - 9.5); ctx.lineTo(-6.2, -tLen + 0.5); ctx.lineTo(-7.5 - flare * 0.3, 6.5); ctx.lineTo(-21.5 - flare, 8.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Right lapel panel
    ctx.beginPath();
    ctx.moveTo(15.5, -tLen - 9.5); ctx.lineTo(6.2, -tLen + 0.5); ctx.lineTo(7.5 + flare * 0.2, 6.5); ctx.lineTo(21.5 + flare * 0.7, 8.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // Head: spiky glowing yellow-gold hair, headband with spiral emblem, golden cross-shaped eyes, thick whiskers & expressive mouth
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    // Soft amber aura glow behind spiky hair
    if (!isAfterimage) {
      ctx.strokeStyle = GLOW_AMBER; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-15, -5); ctx.lineTo(-21, -13); ctx.lineTo(-13, -15); ctx.lineTo(-15, -26);
      ctx.lineTo(-6, -18); ctx.lineTo(-1, -29); ctx.lineTo(5, -18); ctx.lineTo(13, -26);
      ctx.lineTo(12, -15); ctx.lineTo(20, -12); ctx.lineTo(15, -4); ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-15, -5); ctx.lineTo(-21, -13); ctx.lineTo(-13, -15); ctx.lineTo(-15, -26);
    ctx.lineTo(-6, -18); ctx.lineTo(-1, -29); ctx.lineTo(5, -18); ctx.lineTo(13, -26);
    ctx.lineTo(12, -15); ctx.lineTo(20, -12); ctx.lineTo(15, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Side golden hair tufts framing jaw
    ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-13, -2); ctx.lineTo(-16.5, 5.5); ctx.lineTo(-12.2, 4); ctx.closePath();
    ctx.moveTo(13, -2); ctx.lineTo(16.5, 5.5); ctx.lineTo(12.2, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Face
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-12, -7); ctx.lineTo(12, -7); ctx.lineTo(12.5, 4); ctx.quadraticCurveTo(9, 14, 0, 15.5); ctx.quadraticCurveTo(-9, 14, -12.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Glowing yellow-gold headband + metal plate with Konoha spiral emblem
    ctx.fillStyle = COAT_LIGHT; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-13.8, -10.2); ctx.quadraticCurveTo(0, -13.2, 13.8, -10.2); ctx.lineTo(13.2, -3.4); ctx.quadraticCurveTo(0, -6.2, -13.2, -3.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef08a"; ctx.strokeStyle = INK; ctx.lineWidth = 0.95;
    ctx.fillRect(-8.2, -9.9, 16.4, 5.6); ctx.strokeRect(-8.2, -9.9, 16.4, 5.6);
    drawSpiralPlateEmblem(ctx, 0, -7.2, 0.92);

    // Golden cross-shaped Toad/Kurama eyes
    for (const ex of [-5.8, 5.8]) {
      ctx.fillStyle = "#fde047"; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.roundRect(ex - 3.0, 0.1, 6.0, 3.8, 0.9); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(ex - 2.3, 2.0); ctx.lineTo(ex + 2.3, 2.0); ctx.moveTo(ex, 0.45); ctx.lineTo(ex, 3.55); ctx.stroke();
    }
    // Fierce angled brows
    ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-9.4, -1.6); ctx.lineTo(-2.7, -0.4); ctx.moveTo(2.7, -0.4); ctx.lineTo(9.4, -1.6); ctx.stroke();

    // 3 Thick matte-black cheek whiskers per side
    ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-10.8, 4.9); ctx.lineTo(-5.8, 5.4); ctx.moveTo(-11.0, 7.2); ctx.lineTo(-5.8, 7.2); ctx.moveTo(-9.8, 9.6); ctx.lineTo(-5.5, 8.7);
    ctx.moveTo(10.8, 4.9); ctx.lineTo(5.8, 5.4); ctx.moveTo(11.0, 7.2); ctx.lineTo(5.8, 7.2); ctx.moveTo(9.8, 9.6); ctx.lineTo(5.5, 8.7);
    ctx.stroke();

    // State-aware expression mouth (shout on attacks/ult, fierce toothy grin on idle, tense grit on block/hit)
    if (shouting) {
      ctx.fillStyle = "#3f1d1d"; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-4.8, 9.4); ctx.lineTo(4.8, 9.4); ctx.lineTo(4.0, 13.6); ctx.quadraticCurveTo(0, 14.6, -4.0, 13.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-3.8, 9.6, 7.6, 1.4);
    } else if (tense) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-4.2, 11.2); ctx.lineTo(4.2, 10.6); ctx.stroke();
    } else {
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(-4.8, 10.0); ctx.lineTo(4.8, 10.0); ctx.lineTo(4.0, 12.1); ctx.quadraticCurveTo(0, 12.9, -4.0, 12.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // Rod slash black-and-orange energy arc during melee combo
    if (p.rodSlash > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.rodSlash * 0.9;
      ctx.strokeStyle = "#18141c"; ctx.lineWidth = 11.5;
      ctx.beginPath(); ctx.arc(sx + 18, sy + 14, 54, -1.0, 0.95); ctx.stroke();
      ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.arc(sx + 18, sy + 14, 56, -1.0, 0.95); ctx.stroke();
      ctx.strokeStyle = "#fff48a"; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(sx + 18, sy + 14, 58, -0.88, 0.86); ctx.stroke();
      ctx.restore();
    }

    drawArm("r");

    // Front Truth-Seeking Orb Shield (when blocking) with subtle glowing orange-black energy barrier
    if (p.orbShield && !fallen && !isAfterimage) {
      const avail = Math.min(3, Math.max(0, 6 - dyn.spent));
      if (avail > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,140,26,0.48)"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(10, sy + 10, 44, -0.85, 0.85); ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < avail; i++) {
        drawOrb(36 + (i === 1 ? 6 : 0), sy - 14 + i * 24, 10.5);
      }
    }

    // Crisp electric cyan-blue spinning Rasengan on palm
    if (p.rasenganR > 0) {
      drawRasengan(ctx, p.rHandX + 12, p.rHandY, p.rasenganR, time, false);
    }

    // Spinning 4-bladed cyan-white Rasenshuriken above hand during cast / cinematic
    if (p.shurikenHold) {
      const mv = activeMove(f);
      drawRasenshuriken(ctx, p.rHandX, p.rHandY - 16, mv?.cinematic ? 24 : 20, time, !!mv?.cinematic);
    }

    ctx.restore();
    return true;
  }

  // Dedicated Kurama Mode (Tailed Beast Avatar, stage === 2) matching the 6 reference images
  function drawKurama(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const isAfterimage = !!f._afterimage;
    const fallen = f.state === "ko";
    const flash = f.flashTimer > 0;
    const BODY = flash ? "#fffdf0" : "#ffdf20";
    const CORE = flash ? "#ffffff" : "#fff799";
    const RIM = "#ff4d00";
    const RIM_GLOW = "rgba(255, 92, 0, 0.34)";
    const SEAL = "#221a16";
    const flare = p.tailFlare || 1.0;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Ambient fiery orange-red chakra flame halo + rising flame wisps behind the giant avatar
    if (!fallen && !isAfterimage) {
      const aura = ctx.createRadialGradient(sx, hy - 58, 28, sx, hy - 58, 224);
      aura.addColorStop(0, "rgba(255, 240, 110, 0.36)");
      aura.addColorStop(0.45, "rgba(255, 92, 0, 0.28)");
      aura.addColorStop(0.8, "rgba(220, 42, 0, 0.12)");
      aura.addColorStop(1, "rgba(200, 20, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(sx, hy - 58, 224, 198, 0, 0, Math.PI * 2); ctx.fill();

      // Lightweight rising fiery chakra wisps
      ctx.fillStyle = "#ff9900";
      for (let i = 0; i < 8; i++) {
        const seed = (time * 0.85 + i * 0.15) % 1;
        const wx = sx + Math.sin(time * 2.1 + i * 2.4) * 115;
        const wy = (hy + 28) - seed * 255;
        ctx.globalAlpha = (1 - seed) * 0.55;
        ctx.beginPath(); ctx.ellipse(wx, wy, 3.5 + (1 - seed) * 3, 9 + (1 - seed) * 7, 0.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Helper: draw one BROAD sweeping curved flame-plume tail with fiery rim & bold curved black center stripe
    const tailTips = [];
    const drawTail = (ang, len, thick, wavePhase, bend = 0.42, isFront = false) => {
      const wag = Math.sin(time * 3.8 + wavePhase) * 0.095;
      const a = ang + wag;
      const bx = hx - 8;
      const by = hy - 12;
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const nx = -sinA, ny = cosA;
      // Graceful curved flame sweep control point & tip (like reference plumes aacd7f99 / 25645165!)
      const curveSign = cosA >= 0 ? -1 : 1;
      const cx = bx + cosA * len * 0.54 + nx * curveSign * len * bend * 0.34;
      const cy = by + sinA * len * 0.54 + ny * curveSign * len * bend * 0.34 - 16;
      const tx = bx + cosA * len + nx * curveSign * len * bend * 0.14;
      const ty = by + sinA * len + ny * curveSign * len * bend * 0.14;

      const buildTailPath = (wMul) => {
        ctx.beginPath();
        ctx.moveTo(bx + nx * thick * 0.62 * wMul, by + ny * thick * 0.62 * wMul);
        ctx.quadraticCurveTo(cx + nx * thick * 1.48 * wMul, cy + ny * thick * 1.48 * wMul, tx, ty);
        ctx.quadraticCurveTo(cx - nx * thick * 1.12 * wMul, cy - ny * thick * 1.12 * wMul, bx - nx * thick * 0.58 * wMul, by - ny * thick * 0.58 * wMul);
        ctx.closePath();
      };

      // Soft glowing orange-red outer flame halo
      if (!isAfterimage) {
        ctx.fillStyle = RIM_GLOW;
        buildTailPath(1.22);
        ctx.fill();
      }
      // Crisp fiery orange-red flame outline
      ctx.fillStyle = RIM;
      buildTailPath(1.0);
      ctx.fill();

      // Translucent neon yellow-gold swept chakra plume body
      ctx.save();
      ctx.globalAlpha = isFront ? 0.90 : 0.95;
      const tg = ctx.createLinearGradient(bx, by, tx, ty);
      tg.addColorStop(0, "#ffaa00");
      tg.addColorStop(0.32, BODY);
      tg.addColorStop(0.84, CORE);
      tg.addColorStop(1, "#ffae00");
      ctx.fillStyle = tg;
      buildTailPath(0.80);
      ctx.fill();
      ctx.restore();

      // Bold matte-black curved center stripe running base to near-tip
      ctx.strokeStyle = SEAL;
      ctx.lineWidth = Math.max(5.2, thick * 0.27);
      ctx.beginPath();
      ctx.moveTo(bx + cosA * 18, by + sinA * 18);
      ctx.quadraticCurveTo(cx + nx * thick * 0.14, cy + ny * thick * 0.14, mix(bx, tx, 0.90), mix(by, ty, 0.90));
      ctx.stroke();

      tailTips.push({ x: tx, y: ty, ang: a });
    };

    // 9 Giant sweeping chakra tails fanning lushly behind back (overlapping curved halo!)
    const tailCount = 9;
    const baseStart = -Math.PI * 1.06;
    const baseEnd = -Math.PI * 0.04;
    if (!isAfterimage || p.nineRasenHold) {
      for (let i = 0; i < tailCount; i++) {
        if (p.tailShield && i >= 5) continue; // Pull 4 giant tails forward as Flame Shield
        const frac = i / (tailCount - 1);
        const ang = mix(baseStart, baseEnd, frac);
        const arch = Math.sin(frac * Math.PI);
        const len = (196 + arch * 74) * flare;
        const thick = 27 + arch * 11;
        const bend = 0.44 + arch * 0.18;
        drawTail(ang, len, thick, i * 0.68, bend, false);
      }
    }

    // Helper: muscular fox leg + bold radiating black seal stripe + ankle disc + 4-toed claws
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      const lhx = hx + (side === "l" ? -16 : 16);
      if (!isAfterimage) {
        ctx.strokeStyle = RIM_GLOW; ctx.lineWidth = 44;
        ctx.beginPath(); ctx.moveTo(lhx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - 8); ctx.stroke();
      }
      ctx.strokeStyle = RIM; ctx.lineWidth = 37;
      ctx.beginPath(); ctx.moveTo(lhx, hy); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = 28;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 8); ctx.stroke();
      // Yellow-gold translucent chakra leg
      ctx.strokeStyle = BODY; ctx.lineWidth = 30;
      ctx.beginPath(); ctx.moveTo(lhx, hy); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy - 8); ctx.stroke();
      // Bold matte-black seal line radiating down leg into solid black ankle seal disc
      ctx.strokeStyle = SEAL; ctx.lineWidth = 6.2;
      ctx.beginPath(); ctx.moveTo(lhx, hy + 2); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - 14); ctx.stroke();
      ctx.fillStyle = SEAL;
      ctx.beginPath(); ctx.arc(fx, fy - 14, 9.2, 0, Math.PI * 2); ctx.fill();
      // Clawed fox foot with 4 fierce tapered toes
      ctx.fillStyle = BODY; ctx.strokeStyle = RIM; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx - 12, fy - 14); ctx.lineTo(fx + 22, fy - 5); ctx.lineTo(fx + 32, fy + 2);
      ctx.lineTo(fx - 13, fy + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = RIM; ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(fx + 18, fy - 6); ctx.lineTo(fx + 24, fy + 2);
      ctx.moveTo(fx + 10, fy - 7); ctx.lineTo(fx + 15, fy + 2);
      ctx.moveTo(fx + 2, fy - 8); ctx.lineTo(fx + 6, fy + 2);
      ctx.stroke();
    };

    // Helper: muscular clawed fox arm + shoulder ring seal + wrist seal disc
    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const asx = sx + (side === "l" ? -26 : 26);
      if (!isAfterimage) {
        ctx.strokeStyle = RIM_GLOW; ctx.lineWidth = 37;
        ctx.beginPath(); ctx.moveTo(asx, sy + 6); ctx.lineTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      }
      ctx.strokeStyle = RIM; ctx.lineWidth = 30;
      ctx.beginPath(); ctx.moveTo(asx, sy + 6); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.lineWidth = 23;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      // Neon yellow-gold body fill
      ctx.strokeStyle = BODY; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.moveTo(asx, sy + 6); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      // Circular shoulder ring seal + bold black arm stripe + wrist seal disc
      ctx.fillStyle = BODY; ctx.strokeStyle = SEAL; ctx.lineWidth = 5.8;
      ctx.beginPath(); ctx.arc(asx, sy + 6, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SEAL;
      ctx.beginPath(); ctx.arc(asx, sy + 6, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(asx, sy + 6); ctx.lineTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.fillStyle = SEAL;
      ctx.beginPath(); ctx.arc(ax, ay, 8.2, 0, Math.PI * 2); ctx.fill();
      // 3 sharp curved clawed fingers spread fiercely
      ctx.fillStyle = CORE; ctx.strokeStyle = RIM; ctx.lineWidth = 2.4;
      for (const ca of [-0.55, 0, 0.55]) {
        const ang = Math.atan2(ay - ey, ax - ex) + ca;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(ax + Math.cos(ang - 0.14) * 18, ay + Math.sin(ang - 0.14) * 18, ax + Math.cos(ang) * 30, ay + Math.sin(ang) * 30);
        ctx.lineTo(ax + Math.cos(ang + 0.18) * 15, ay + Math.sin(ang + 0.18) * 15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    };

    drawArm("l");
    drawLeg("l");
    drawLeg("r");

    // Athletic tapered fox torso + solid stomach seal ring + sweeping collarbone/hip seal arcs
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.72);
    const tLen = Math.max(70, Math.hypot(sx - hx, sy - hy));
    if (!isAfterimage) {
      ctx.strokeStyle = RIM_GLOW; ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-25, 8); ctx.quadraticCurveTo(-30, -tLen * 0.45, -42, -tLen);
      ctx.lineTo(42, -tLen); ctx.quadraticCurveTo(30, -tLen * 0.45, 25, 8);
      ctx.closePath(); ctx.stroke();
    }
    const bodyGrad = ctx.createLinearGradient(0, -tLen, 0, 10);
    bodyGrad.addColorStop(0, CORE);
    bodyGrad.addColorStop(0.55, BODY);
    bodyGrad.addColorStop(1, "#ffbf10");
    ctx.fillStyle = bodyGrad; ctx.strokeStyle = RIM; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-25, 8); ctx.quadraticCurveTo(-30, -tLen * 0.45, -43, -tLen);
    ctx.quadraticCurveTo(0, -tLen - 8, 43, -tLen);
    ctx.quadraticCurveTo(30, -tLen * 0.45, 25, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Solid bold matte-black circular stomach seal ring + inner black disc
    ctx.strokeStyle = SEAL; ctx.lineWidth = 6.8;
    ctx.beginPath(); ctx.arc(0, -16, 18.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = SEAL;
    ctx.beginPath(); ctx.arc(0, -16, 10.5, 0, Math.PI * 2); ctx.fill();

    // Bold sweeping black seal lines curving across collarbone & radiating symmetrically to legs
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(-38, -tLen + 14); ctx.quadraticCurveTo(0, -tLen + 38, 38, -tLen + 14);
    ctx.moveTo(-15, -6); ctx.quadraticCurveTo(-21, 3, -24, 14);
    ctx.moveTo(15, -6); ctx.quadraticCurveTo(21, 3, 24, 14);
    ctx.stroke();
    ctx.restore();

    // Fierce sleek fox head: tall swept pointed ears, cheek tufts, nose, eye markings, red-rimmed eyes, 3 whiskers, fanged jaws
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    const open = (p.jawOpen || 0.3) * 16;
    // Tall sweeping pointed fox ears (matching aacd7f99 / 25645165!)
    ctx.fillStyle = BODY; ctx.strokeStyle = RIM; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-16, -14); ctx.quadraticCurveTo(-40, -48, -50, -88); ctx.quadraticCurveTo(-24, -56, -4, -22); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -16); ctx.quadraticCurveTo(28, -50, 42, -90); ctx.quadraticCurveTo(32, -46, 22, -14); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Inner glowing fiery ear accents
    ctx.fillStyle = "#ff6600"; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-37, -68); ctx.lineTo(-8, -24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -20); ctx.lineTo(31, -68); ctx.lineTo(18, -18); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;

    // Angular fox head + jagged cheek fur tufts + fierce upper snout
    ctx.fillStyle = CORE; ctx.strokeStyle = RIM; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-26, -16); ctx.quadraticCurveTo(-2, -30, 28, -16);
    ctx.lineTo(48, -2); ctx.lineTo(44, 8); ctx.lineTo(10, 12);
    ctx.lineTo(-14, 13); ctx.lineTo(-28, 7); ctx.lineTo(-22, 1); ctx.lineTo(-30, -5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Small black triangular fox nose
    ctx.fillStyle = SEAL;
    ctx.beginPath(); ctx.moveTo(42, -2); ctx.lineTo(49, 0); ctx.lineTo(44, 5); ctx.closePath(); ctx.fill();
    // Lower roaring jaw
    ctx.fillStyle = BODY; ctx.strokeStyle = RIM; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-10, 10); ctx.lineTo(42, 10 + open); ctx.lineTo(31, 24 + open); ctx.lineTo(-12, 19); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Deep crimson roaring mouth interior + sharp layered fangs
    ctx.fillStyle = "#3a0a0c";
    ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(40, 8); ctx.lineTo(36, 10 + open); ctx.lineTo(4, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fffde0";
    ctx.beginPath();
    ctx.moveTo(14, 8); ctx.lineTo(18, 16); ctx.lineTo(22, 8);
    ctx.moveTo(27, 8); ctx.lineTo(32, 18); ctx.lineTo(36, 8);
    ctx.moveTo(16, 10 + open); ctx.lineTo(20, 3 + open); ctx.lineTo(24, 10 + open);
    ctx.moveTo(28, 10 + open); ctx.lineTo(32, 3 + open); ctx.lineTo(35, 10 + open);
    ctx.fill();
    // Bold angled black fox-eye markings & glowing red-rimmed slit eyes
    ctx.fillStyle = SEAL;
    ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(26, -6); ctx.lineTo(20, 3); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(4, -6.5); ctx.lineTo(20, -4); ctx.lineTo(12, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 3 curved black whisker marks on cheek
    ctx.strokeStyle = SEAL; ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(-10, 4); ctx.lineTo(8, 5);
    ctx.moveTo(-11, 9); ctx.lineTo(7, 9);
    ctx.moveTo(-8, 14); ctx.lineTo(6, 13);
    ctx.stroke();

    // Dense pitch-black compressed Bijudama sphere hovering inside roaring jaws + warning suction rings
    if (p.jawCharge > 0) {
      const r = 18 + p.jawCharge * 24;
      const gx = 52, gy = 10 + open * 0.4;
      const g = ctx.createRadialGradient(gx, gy, r * 0.2, gx, gy, r * 2.1);
      g.addColorStop(0, "rgba(255, 190, 40, 0.90)");
      g.addColorStop(0.55, "rgba(255, 65, 0, 0.48)");
      g.addColorStop(1, "rgba(255, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(gx, gy, r * 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255, 240, 140, 0.72)"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(gx, gy, r * (1.2 + Math.sin(time * 28) * 0.14), 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#160718"; ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(gx, gy, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    drawArm("r");

    // Claw slash fiery yellow-orange curved arc
    if (p.clawSlash > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.clawSlash * 0.92;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 1 ? "#fffde0" : RIM;
        ctx.lineWidth = 11 - i * 2.2;
        ctx.beginPath(); ctx.arc(sx + 58, sy + 28, 90 + i * 18, -1.0, 0.82); ctx.stroke();
      }
      ctx.restore();
    }

    // Sweeping multi-tail whip forward arc
    if (p.tailWhip > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.tailWhip * 0.92;
      ctx.strokeStyle = RIM; ctx.lineWidth = 34;
      ctx.beginPath(); ctx.arc(sx + 34, hy - 34, 182, -0.78, 0.42); ctx.stroke();
      ctx.strokeStyle = BODY; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.arc(sx + 34, hy - 34, 182, -0.78, 0.42); ctx.stroke();
      ctx.strokeStyle = SEAL; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(sx + 34, hy - 34, 182, -0.72, 0.36); ctx.stroke();
      ctx.restore();
    }

    // Front 9-Tail Flame Shield (when blocking) — 4 broad curved tails + glowing barrier arc
    if (p.tailShield && !fallen && !isAfterimage) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 224, 102, 0.52)"; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(sx + 18, hy - 36, 118, -0.82, 0.72); ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        drawTail(-0.62 + i * 0.28, 174, 27, i * 0.85 + time, 0.36, true);
      }
    }

    // Nine-Tail Rasengan: electric cyan-blue Rasengan + mini golden Six-Paths Naruto chakra silhouette at EVERY tail tip!
    if (p.nineRasenHold && !fallen && !isAfterimage) {
      for (let i = 0; i < tailTips.length; i++) {
        const tp = tailTips[i];
        const pulse = 1 + Math.sin(time * 24 + i * 0.7) * 0.1;
        drawRasengan(ctx, tp.x, tp.y, 19 * pulse, time + i * 0.38, false);
        // Recognizable mini golden Naruto silhouette holding the Rasengan (per kurama 9 rasengan.jpg)
        const side = i < 4 ? -1 : 1;
        const nx = tp.x + side * 16;
        const ny = tp.y - 12;
        ctx.save();
        ctx.translate(nx, ny);
        ctx.scale(side, 1);
        ctx.fillStyle = "#fff48a"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 0.8;
        // Flowing miniature coat torso + spiky head + outstretched arms
        ctx.beginPath();
        ctx.moveTo(-4, -3); ctx.lineTo(-10, -8); ctx.lineTo(-4, -10); ctx.lineTo(0, -15); ctx.lineTo(4, -10); ctx.lineTo(7, -6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(-6, 9); ctx.lineTo(3, 8); ctx.lineTo(2, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-10, 6); ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
    return true;
  }

  function draw(ctx, f, p, time, scale) {
    if ((f.stage || 0) === 1) return drawSixPaths(ctx, f, p, time, scale);
    if ((f.stage || 0) === 2) return drawKurama(ctx, f, p, time, scale);
    // FX OFF Triple-Clone Giant Wind Style Rasengan: EXACTLY 3 Narutos (1 Main center + 2 flanking clones w/ chakra streams!)
    if (p.naruto?.cloneCount === 2) {
      const orbX = p.naruto.sphere ? p.naruto.sphere.x : 0;
      const orbY = p.naruto.sphere ? p.naruto.sphere.y : -146;
      const clonePose = { ...p, naruto: { ...p.naruto, sphere: null, cloneCount: 0, cloneOffset: 0 }, lHandX: 16, lHandY: -78, rHandX: 28, rHandY: -78 };
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 78 * scale, 0);
        if (side > 0) ctx.scale(-1, 1);
        drawBody(ctx, f, clonePose, time, scale, true);
        ctx.restore();
        // Blue-white chakra stream flowing directly from each clone's hands into Main Naruto's giant orb!
        ctx.save();
        ctx.strokeStyle = "rgba(56,189,248,0.68)"; ctx.lineWidth = 7 * scale;
        ctx.beginPath(); ctx.moveTo(side * 58 * scale, -78 * scale); ctx.quadraticCurveTo(side * 34 * scale, -124 * scale, orbX * scale, orbY * scale); ctx.stroke();
        ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 2.6 * scale; ctx.stroke();
        ctx.restore();
      }
      drawBody(ctx, f, p, time, scale, false);
      return true;
    }
    // Draw temporary visual shadow clone beside Naruto during Twin Bluff!
    if (p.naruto?.cloneOffset > 8) {
      ctx.save();
      ctx.translate(-p.naruto.cloneOffset * 0.85, 0);
      drawBody(ctx, f, p, time, scale, true);
      ctx.restore();
    }
    drawBody(ctx, f, p, time, scale, false);
    return true;
  }

  // Final Move: Triple-Clone Giant Wind Style Rasengan — EXACTLY 3 Narutos (1 Main + 2 Clones, ~3.6s / 216 ticks)
  function cinematic(ctx, w, h, world, draw) {
    const { actor, target, track, move, tick: t } = world.shot;
    const grow = clamp((t - 34) / (track.release - 34));
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;
    const spawnSmoke = clamp(1 - t / 28);
    const vanishSmoke = t >= track.return ? clamp(1 - (t - track.return) / 24) : 0;

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    // Bright crisp daylight anime-valley sky matching final move reference
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b3b75");
    bg.addColorStop(0.55, "#0284c7");
    bg.addColorStop(1, "#0f172a");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit * actor.facing, sFit);
    if (phase > 0) {
      ctx.translate(phase * 12 * Math.sin(t * 19), phase * 9 * Math.cos(t * 13));
    }

    // Kinetic cyan-white wind streaks across sky
    ctx.strokeStyle = "rgba(224,247,255,0.28)"; ctx.lineWidth = 2.6;
    for (let i = 0; i < 12; i++) {
      const yL = -190 + i * 32 + ((t * 5) % 32);
      ctx.beginPath(); ctx.moveTo(-460, yL); ctx.lineTo(460, yL); ctx.stroke();
    }

    // Warning lane glow ring beneath attack corridor
    ctx.fillStyle = "rgba(56,189,248,0.24)";
    ctx.beginPath(); ctx.ellipse(-105 + drive * 210, 128, 175 + grow * 45, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Target standing on far right
    draw(ctx, { ...target, x: 245 + hit * 3, y: 118 - hit * 1.4, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit / 60 }, time, { noShadow: true });

    // EXACTLY 3 Narutos formation: 1 Main center + 2 flanking Shadow Clones (LEFT & RIGHT)!
    const formX = mix(-145, 118, drive);
    const orbX = formX + mix(12, 34, drive);
    const orbY = mix(-68, 22, drive);
    const cloneAlpha = t >= track.return ? 0 : 0.92;

    if (cloneAlpha > 0) {
      for (const side of [-1, 1]) {
        const cx = formX + side * mix(106, 78, drive);
        ctx.save();
        ctx.globalAlpha = cloneAlpha;
        // Blue-white chakra streams channeling DIRECTLY from both flanking clones into Main Naruto's giant orb!
        if (t < track.release + 16) {
          ctx.strokeStyle = "rgba(56,189,248,0.75)"; ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(cx, 38); ctx.quadraticCurveTo(mix(cx, orbX, 0.4), -36, orbX, orbY); ctx.stroke();
          ctx.strokeStyle = "#f0fdff"; ctx.lineWidth = 4; ctx.stroke();
        }
        draw(ctx, { ...actor, stage: 0, x: cx, y: 118, facing: 1, state: "charge", activeMove: null, shotPose: null }, time, { noShadow: true });
        ctx.restore();
      }
    }

    // Center Main Naruto holding/slamming the colossal Wind Style Rasengan
    draw(ctx, { ...actor, stage: 0, x: formX, y: 118, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    // Colossal 4-bladed Wind Style Rasengan (scales cleanly 22 -> 86!)
    const r = mix(22, 86, grow);
    drawRasenshuriken(ctx, orbX, orbY, r, time * 1.25, false);

    // Phase 1 spawn smoke puffs OR Phase 4 vanish smoke puffs around EXACTLY the 2 flanking clone slots
    const smoke = Math.max(spawnSmoke, vanishSmoke);
    if (smoke > 0.05) {
      ctx.fillStyle = `rgba(241,245,249,${smoke * 0.72})`;
      for (const side of [-1, 1]) {
        const sx = formX + side * 102;
        for (const [dx, dy, sr] of [[0, 48, 42], [-24, 62, 30], [26, 60, 32]]) {
          ctx.beginPath(); ctx.arc(sx + dx, dy, sr * (1.15 - smoke * 0.2), 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Colossal cyan-white wind vortex impact detonation
    if (phase > 0) {
      ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 11 * phase;
      ctx.beginPath(); ctx.arc(245, 22, 52 + hit * 15, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 7 * phase;
      ctx.beginPath(); ctx.arc(245, 22, 32 + hit * 21, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.scale(actor.facing, 1);
    ctx.textAlign = "center";
    ctx.font = "italic 950 26px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#081426"; ctx.fillStyle = "#bae6fd";
    ctx.strokeText(move.name.toUpperCase(), 0, 186);
    ctx.fillText(move.name.toUpperCase(), 0, 186);
    ctx.restore();
  }

  // Six Paths: Ultra-Big Ball Rasenshuriken cinematic (~3.6s / 216 ticks at 60 Hz)
  function cinematicSixPaths(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const grow = clamp((t - 24) / (track.release - 24));
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#090f1d");
    bg.addColorStop(0.5, "#172133");
    bg.addColorStop(1, "#7c2d12");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit * actor.facing, sFit);
    ctx.translate(phase * 11 * Math.sin(t * 17), phase * 9 * Math.cos(t * 11));

    // Kinetic speed lines across sky during charge & launch
    ctx.strokeStyle = t >= track.release ? "rgba(186,230,253,0.28)" : "rgba(255,220,100,0.22)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      const yL = -210 + i * 32 + ((t * 5) % 32);
      ctx.beginPath(); ctx.moveTo(-460, yL); ctx.lineTo(460, yL); ctx.stroke();
    }

    // Inward-converging orange-gold energy streams while forming the Ultra-Big Ball Rasenshuriken (after cut-in)
    if (t >= 34 && t < track.release) {
      const fx = -142, fy = -58;
      ctx.save();
      ctx.strokeStyle = "rgba(255,160,35,0.52)"; ctx.lineWidth = 3.2;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + time * 1.9;
        const dist = mix(175, 42, grow);
        const ox = fx + Math.cos(ang) * dist;
        const oy = fy + Math.sin(ang) * dist;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = SP6_ORB; ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Colossal blue-white + black/orange infused Rasenshuriken hurled across frame
    const sx = mix(-142, 122, drive);
    const sy = mix(-58, 30, drive);
    const r = mix(24, 92, grow);
    drawRasenshuriken(ctx, sx, sy, r, time * 1.15, true);

    drawWorldFighter(ctx, { ...target, x: 152 + hit * 3, y: 92 - hit * 1.5, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit / 60 }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 1, x: -162, y: 80, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    // Phase 1 (0..44): Full-bleed slanted anime cut-in eye banner ON TOP of fighters
    if (t < 44) {
      const a = Math.min(1, Math.sin((t / 44) * Math.PI) * 1.65);
      ctx.save();
      ctx.scale(actor.facing, 1);
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(-470, -138); ctx.lineTo(470, -172); ctx.lineTo(470, 8); ctx.lineTo(-470, 42);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      ctx.rotate(-0.036);
      const cg = ctx.createLinearGradient(-460, -80, 460, -80);
      cg.addColorStop(0, "#1d0d03");
      cg.addColorStop(0.22, "#9a4b0b");
      cg.addColorStop(0.38, "#f2c39a");
      cg.addColorStop(0.62, "#f2c39a");
      cg.addColorStop(0.78, "#9a4b0b");
      cg.addColorStop(1, "#1d0d03");
      ctx.fillStyle = cg; ctx.fillRect(-490, -190, 980, 260);
      // Warm amber horizontal aura speed streaks inside cut-in
      ctx.strokeStyle = "rgba(255,232,120,0.34)"; ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const sy = -152 + i * 20;
        ctx.beginPath(); ctx.moveTo(-480, sy); ctx.lineTo(480, sy); ctx.stroke();
      }
      ctx.translate(0, -64);
      // Top glowing headband band spanning cleanly across upper edge
      ctx.fillStyle = "#fff69a";
      ctx.fillRect(-490, -110, 980, 42);
      ctx.fillStyle = "#fef08a"; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.fillRect(-86, -104, 172, 34); ctx.strokeRect(-86, -104, 172, 34);
      drawSpiralPlateEmblem(ctx, 0, -87, 4.6);
      // Fierce brows
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 8.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-152, -30); ctx.lineTo(-42, -12); ctx.moveTo(42, -12); ctx.lineTo(152, -30); ctx.stroke();
      // Zoomed glowing golden Toad/Kurama cross-shaped eyes
      for (const ex of [-96, 96]) {
        const eg = ctx.createRadialGradient(ex, 6, 8, ex, 6, 66);
        eg.addColorStop(0, "rgba(255,236,92,0.88)");
        eg.addColorStop(1, "rgba(255,140,26,0)");
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, 6, 66, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047"; ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(ex - 44, -18, 88, 46, 12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(ex - 36, 5); ctx.lineTo(ex + 36, 5); ctx.moveTo(ex, -14); ctx.lineTo(ex, 24); ctx.stroke();
      }
      // Whisker hints framing outer cheeks
      ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-265, 26); ctx.lineTo(-164, 34); ctx.moveTo(-270, 52); ctx.lineTo(-162, 52);
      ctx.moveTo(265, 26); ctx.lineTo(164, 34); ctx.moveTo(270, 52); ctx.lineTo(162, 52);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#fff48a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-470, -138); ctx.lineTo(470, -172); ctx.moveTo(-470, 42); ctx.lineTo(470, 8); ctx.stroke();
      ctx.strokeStyle = SP6_TRIM; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-470, -143); ctx.lineTo(470, -177); ctx.moveTo(-470, 47); ctx.lineTo(470, 13); ctx.stroke();
      ctx.restore();
    }

    // Multi-layered cyan-white & orange-gold vortex detonation
    if (phase > 0) {
      const vg = ctx.createRadialGradient(135, 34, 18, 135, 34, 90 + hit * 14);
      vg.addColorStop(0, `rgba(255,255,255,${0.85 * phase})`);
      vg.addColorStop(0.45, `rgba(56,189,248,${0.55 * phase})`);
      vg.addColorStop(0.8, `rgba(255,140,26,${0.32 * phase})`);
      vg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.arc(135, 34, 90 + hit * 14, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 10 * phase;
      ctx.beginPath(); ctx.arc(135, 34, 48 + hit * 13, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ff8c1a"; ctx.lineWidth = 6.5 * phase;
      ctx.beginPath(); ctx.arc(135, 34, 30 + hit * 17, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.scale(actor.facing, 1);
    ctx.textAlign = "center";
    ctx.font = "italic 950 30px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#140b02"; ctx.fillStyle = "#fef08a";
    ctx.strokeText(move.name.toUpperCase(), 0, 178);
    ctx.fillText(move.name.toUpperCase(), 0, 178);
    ctx.restore();
  }

  // Kurama Mode: Super Tailed Beast Bomb Beam cinematic (~3.6s / 216 ticks at 60 Hz)
  function cinematicKurama(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const charge = clamp((t - 22) / (track.release - 22));
    const blast = t >= track.release && t < track.return;
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#190306");
    bg.addColorStop(0.45, "#6b1108");
    bg.addColorStop(1, "#e64a00");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit * actor.facing, sFit);
    if (blast || phase > 0) {
      ctx.translate(Math.sin(t * 23) * (blast ? 7 : 12 * phase), Math.cos(t * 19) * (blast ? 5 : 9 * phase));
    }

    // Radial speed lines during blast
    if (blast) {
      ctx.strokeStyle = "rgba(255,240,170,0.28)"; ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const yL = -220 + i * 28 + ((t * 4) % 28);
        ctx.beginPath(); ctx.moveTo(-460, yL); ctx.lineTo(460, yL); ctx.stroke();
      }
    }

    // Draw towering Kurama on left and defender on right
    drawWorldFighter(ctx, { ...target, x: 255 + hit * 2.5, y: 120 - hit * 0.8, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit / 60 }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 2, x: -245, y: 162, facing: 1, state: "ult", shotPose: { drive: charge, hit } }, time, { noShadow: true });

    // Phase 2: Condensing massive dark-purple/black core at jaws with orange lightning & inward suction streaks
    if (t < track.release) {
      const r = 18 + charge * 78;
      const gx = -112, gy = -18;
      const gg = ctx.createRadialGradient(gx, gy, r * 0.15, gx, gy, r * 2.1);
      gg.addColorStop(0, "rgba(255,210,70,0.95)");
      gg.addColorStop(0.55, "rgba(255,60,0,0.58)");
      gg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, r * 2.1, 0, Math.PI * 2); ctx.fill();
      // Inward wind suction streaks pulling into the roaring mouth
      ctx.strokeStyle = "rgba(255,244,180,0.55)"; ctx.lineWidth = 2.6;
      for (let i = 0; i < 8; i++) {
        const a = time * 4 + i * (Math.PI / 4);
        const outer = r * (1.85 - (charge * 0.35));
        const inner = r * 0.86;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * outer, gy + Math.sin(a) * outer);
        ctx.lineTo(gx + Math.cos(a) * inner, gy + Math.sin(a) * inner);
        ctx.stroke();
      }
      ctx.fillStyle = "#18051a"; ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(gx, gy, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Swirling yellow-orange lightning arcs
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 3.2;
      for (let i = 0; i < 6; i++) {
        const a = time * 14 + i * 1.05;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * r * 1.6, gy + Math.sin(a) * r * 1.6);
        ctx.lineTo(gx + Math.cos(a + 0.3) * r * 0.9, gy + Math.sin(a + 0.3) * r * 0.9);
        ctx.stroke();
      }
    }

    // Phase 3: Screen-spanning blazing yellow-white beam bordered by crimson-orange shock-streaks, spiraling wind rings & rock debris (Kurama attack 01.jpg)
    if (t >= track.release) {
      const bw = 98 + Math.sin(t * 1.6) * 14;
      const gx = -114, gy = -18;
      // Wide fiery orange outer wash + bold crimson shock streaks
      ctx.fillStyle = "#ff4d00"; ctx.fillRect(gx, gy - bw * 0.95, 700, bw * 1.9);
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(gx, gy - bw * 0.32); ctx.lineTo(gx + 700, gy - bw * 1.25); ctx.lineTo(gx + 700, gy - bw * 0.65); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(gx, gy + bw * 0.32); ctx.lineTo(gx + 700, gy + bw * 1.25); ctx.lineTo(gx + 700, gy + bw * 0.65); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffbe0b"; ctx.fillRect(gx, gy - bw * 0.56, 700, bw * 1.12);
      ctx.fillStyle = "#fffde8"; ctx.fillRect(gx, gy - bw * 0.30, 700, bw * 0.60);
      // Blazing yellow-white origin flare sphere
      const og = ctx.createRadialGradient(gx, gy, bw * 0.25, gx, gy, bw * 1.5);
      og.addColorStop(0, "#ffffff"); og.addColorStop(0.55, "#fff25e"); og.addColorStop(1, "rgba(255,90,0,0)");
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(gx, gy, bw * 1.5, 0, Math.PI * 2); ctx.fill();
      // Spiraling white wind shockwave vortex arcs whipping around beam mouth
      ctx.strokeStyle = "rgba(255,255,240,0.88)"; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(gx + 52, gy, 24, bw * 1.25, 0.14, -Math.PI * 0.72, Math.PI * 0.72); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(gx + 168, gy, 20, bw * 1.05, -0.08, -Math.PI * 0.65, Math.PI * 0.65); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, bw * 1.12, time * 14, time * 14 + 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, bw * 1.32, -time * 12, -time * 12 + 1.5); ctx.stroke();
      // Sharp angular rock debris with glowing yellow cracks tearing across frame
      for (let i = 0; i < 12; i++) {
        const dx = ((i * 86 + t * 15) % 760) - 240;
        const dy = (i % 2 ? 1 : -1) * (92 + (i * 29) % 116);
        const s = 13 + (i % 3) * 9;
        ctx.fillStyle = "#291c12"; ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(dx, dy); ctx.lineTo(dx + s, dy - s * 0.55); ctx.lineTo(dx + s * 1.35, dy + s * 0.55); ctx.lineTo(dx - s * 0.45, dy + s * 0.85);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fff588"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(dx + s * 0.2, dy); ctx.lineTo(dx + s * 0.9, dy + s * 0.35); ctx.stroke();
      }
    }

    // Impact white-orange burst
    if (phase > 0) {
      ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 10 * phase;
      ctx.beginPath(); ctx.arc(255, -18, 56 + hit * 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ff4500"; ctx.lineWidth = 7 * phase;
      ctx.beginPath(); ctx.arc(255, -18, 36 + hit * 18, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.scale(actor.facing, 1);
    ctx.textAlign = "center";
    ctx.font = "italic 950 28px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#190306"; ctx.fillStyle = "#fff3b0";
    ctx.strokeText(move.name.toUpperCase(), 0, 186);
    ctx.fillText(move.name.toUpperCase(), 0, 186);
    ctx.restore();
  }

  return { pose, draw, portrait, drawRasengan, drawWaterRasengan, drawLightningRasengan, drawRasenshuriken, cinematic, cinematicSixPaths, cinematicKurama, advance, spendOrbs, scatterOrbs, resetOrbs };
})();
