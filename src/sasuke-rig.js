// Sasuke Uchiha rig: Kusanagi straight sword, high gray zip collar, slate apron, thick lilac rope obi,
// Sharingan eyes, blue Chidori lightning, violet Amaterasu flames, and spectral Susanoo rib-cage (local review only).
window.SasukeRig = (() => {
  const INK = "#12111a";
  const SKIN = "#f4d2be";
  const HAIR = "#1c2335";
  const HAIR_DARK = "#101421";
  const SHIRT = "#8e919d";
  const SHIRT_DARK = "#6b6e7b";
  const GUARD = "#20222c";
  const SKIRT = "#404d6e";
  const SKIRT_DARK = "#2d3752";
  const ROPE = "#7b5e96";
  const ROPE_HI = "#a88bc4";
  const WRAP = "#4c5144";
  const PANTS = "#1e2330";
  const BLADE = "#e8eef5";
  const CHIDORI = "#60a5fa";
  const SUSANOO = "#a855f7";
  // Curse Mark Level 2 (CM2) palette matching all 7 supplied references
  const CM2_SKIN = "#b9a89d";
  const CM2_SKIN_SHADE = "#8d7b70";
  const CM2_HAIR = "#5c718a";
  const CM2_HAIR_DARK = "#39485b";
  const CM2_OLIVE = "#515444";
  const CM2_CLOTH_WHITE = "#e6e8ec";
  const CM2_CLOTH_SLATE = "#4b5a7a";
  const CM2_ROPE = "#8a6d9c";
  const CM2_ROPE_HI = "#b698c8";
  const CM2_LIPS = "#3c1d4f";
  const CM2_WING = "#b7a598";
  const CM2_WING_DARK = "#897669";
  // Complete Body Susanoo (Perfect Susanoo) palette matching all 5 reference images
  const SUS_DEEP = "#4c1d95";
  const SUS_MAIN = "#9333ea";
  const SUS_BODY = "#b983ff";
  const SUS_LIGHT = "#e9d5ff";
  const SUS_WHITE = "#faf5ff";
  const SUS_OUT = "#2e1065";
  const SUS_BLACK = "#09090d";

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;

  function activeMove(f) {
    if (f.state === "ult") return f.activeUltDef;
    if (f.state === "special") return f.activeSpecialDef;
    if (f.state === "attack") return f.activeMove;
    return null;
  }

  function advance(f, dt) {
    // CM2 keeps Kusanagi strapped cleanly across the lower back; Base & Violet Ward keep existing draw logic
    const goal = (f.stage || 0) === 1 ? 0 : (activeMove(f) || f.state === "block" || f.state === "victory" ? 1 : 0);
    const cur = f.kusanagiDrawn || 0;
    f.kusanagiDrawn = goal > cur ? Math.min(1, cur + dt * 11) : Math.max(0, cur - dt * 4.5);
  }

  function headLayers(skinTone) {
    return [
      // Symmetrical sharp dark blue-black Uchiha spikes fanning cleanly behind head (refs cf5a4f1f, 5a5225f6)
      ["M-15 -5 L-24 -11 L-17 -14 L-23 -23 L-13 -19 L-11 -28 L-4 -20 L0 -29 L5 -20 L11 -27 L12 -18 L22 -22 L17 -13 L24 -10 L15 -5 Z", HAIR, INK, 1.35],
      // Back lower hair taper framing neck
      ["M-14 -4 L-18 6 L-12 5 L-11 -4 Z M14 -4 L18 6 L12 5 L11 -4 Z", HAIR_DARK, INK, 1.1],
      // Sharpened calm jawline
      ["M-11.5 -7.5 L11.5 -7.5 L11.8 3.5 Q8.2 13.8 0 15.8 Q-8.2 13.8 -11.8 3.5Z", skinTone, INK, 1.4],
      // Right eye (viewer left): crimson-red Sharingan
      ["M-8.8 1.2 L-2.6 2.0 L-3.2 4.1 Q-6.0 4.5 -8.8 2.9Z", "#dc2626", INK, 0.85],
      ["M-5.7 2.4 l0.01 0.8", "none", INK, 1.55],
      // Left eye (viewer right): purple Rinnegan with subtle dark ring
      ["M2.6 2.0 L8.8 1.2 L8.8 2.9 Q6.0 4.5 3.2 4.1Z", "#9333ea", INK, 0.85],
      ["M5.7 2.4 l0.01 0.8", "none", "#1e1033", 1.35],
      // Cold narrowed brows & composed mouth
      ["M-9.6 -0.8 L-2.4 0.8 M2.4 0.8 L9.6 -0.8", "none", INK, 1.45],
      ["M-3.2 11.2 Q0 10.7 3.2 11.2", "none", INK, 1.1],
      // Forehead jagged bangs + TWO distinct long cheek-framing side locks
      ["M-13 -8.5 L-16.5 14 L-11 4 L-8.5 8 L-6.8 -2.5 L-3.2 5.5 L-1.2 -4.5 L2.2 4.8 L5.2 -3.2 L8.2 7.5 L10.8 3.5 L16.2 13.8 L13 -8.5 Z", HAIR, INK, 1.2],
    ];
  }

  function cm2Portrait() {
    return `<svg viewBox="-32 -32 64 64" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="cm2Bg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#2e1a3d"/><stop offset="60%" stop-color="#141122"/><stop offset="100%" stop-color="#07060b"/>
        </radialGradient>
      </defs>
      <rect x="-32" y="-32" width="64" height="64" fill="url(#cm2Bg)"/>
      <!-- Giant clawed hand-wings framing shoulders -->
      <path d="M-14 14 L-29 -6 L-24 -12 L-19 -2 L-22 -18 L-15 -14 L-12 0 Z M14 14 L29 -6 L24 -12 L19 -2 L22 -18 L15 -14 L12 0 Z" fill="${CM2_WING}" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-24 10 L-29 -2 M-18 6 L-22 -8 M24 10 L29 -2 M18 6 L22 -8" stroke="${CM2_WING_DARK}" stroke-width="1.2"/>
      <!-- Wild long slate-blue spiky hair silhouette -->
      <path d="M-20 26 L-24 8 L-19 2 L-23 -8 L-16 -10 L-18 -21 L-9 -16 L-3 -27 L3 -17 L11 -24 L11 -14 L21 -16 L17 -6 L24 0 L18 8 L22 24 Z" fill="${CM2_HAIR}" stroke="${INK}" stroke-width="1.5"/>
      <!-- Shirtless mutated grey-brown torso shoulders & neck -->
      <path d="M-24 32 L-15 16 L-6 14 L6 14 L15 16 L24 32 Z" fill="${CM2_SKIN}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-11 20 Q0 25 11 20" fill="none" stroke="${CM2_SKIN_SHADE}" stroke-width="1.2"/>
      <!-- Face -->
      <path d="M-11 -4 L11 -4 L11.5 5.5 Q8.5 14 0 15.5 Q-8.5 14 -11.5 5.5 Z" fill="${CM2_SKIN}" stroke="${INK}" stroke-width="1.4"/>
      <!-- Long wild cheek-framing hair locks -->
      <path d="M-12 -6 L-15 16 L-9 6 L-6 -4 Z M12 -6 L15 16 L9 6 L6 -4 Z" fill="${CM2_HAIR}" stroke="${INK}" stroke-width="1.2"/>
      <!-- Pitch-black sclera + glowing crimson 3-tomoe Sharingan eyes -->
      <ellipse cx="-5.5" cy="1.8" rx="3.4" ry="2.2" fill="#09090d" stroke="${INK}" stroke-width="0.7"/>
      <circle cx="-5.5" cy="1.8" r="1.75" fill="#dc2626"/>
      <circle cx="-5.5" cy="1.8" r="0.65" fill="#09090d"/>
      <ellipse cx="5.5" cy="1.8" rx="3.4" ry="2.2" fill="#09090d" stroke="${INK}" stroke-width="0.7"/>
      <circle cx="5.5" cy="1.8" r="1.75" fill="#dc2626"/>
      <circle cx="5.5" cy="1.8" r="0.65" fill="#09090d"/>
      <!-- Bold black 4-point star/cross nose marking -->
      <path d="M0 1.4 L1.6 4.8 L6.2 6.0 L1.8 6.8 L0 9.0 L-1.8 6.8 L-6.2 6.0 L-1.6 4.8 Z" fill="#09090b"/>
      <!-- Fierce angled brows -->
      <path d="M-9.5 -0.6 L-2.4 0.8 M2.4 0.8 L9.5 -0.6" stroke="${INK}" stroke-width="1.4"/>
      <!-- Dark purple-black lips -->
      <path d="M-4.0 10.6 Q0 11.8 4.0 10.6 Q0 13.0 -4.0 10.6 Z" fill="${CM2_LIPS}" stroke="${INK}" stroke-width="0.8"/>
    </svg>`;
  }

  function susanooPortrait() {
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="susBg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#6b21a8"/><stop offset="58%" stop-color="#240b44"/><stop offset="100%" stop-color="#080512"/>
        </radialGradient>
      </defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#susBg)"/>
      <!-- Feathered purple energy wing hints behind shoulders -->
      <path d="M-12 22 L-33 -12 L-22 -16 L-12 2 Z M12 22 L33 -12 L22 -16 L12 2 Z" fill="${SUS_BODY}" stroke="${SUS_OUT}" stroke-width="1.8"/>
      <path d="M-28 -6 L-18 -2 M-25 4 L-15 6 M28 -6 L18 -2 M25 4 L15 6" stroke="${SUS_WHITE}" stroke-width="1.1"/>
      <!-- Layered grid-plate samurai shoulder pauldrons -->
      <path d="M-30 34 L-23 12 L-10 10 L-8 34 Z M30 34 L23 12 L10 10 L8 34 Z" fill="${SUS_LIGHT}" stroke="${SUS_MAIN}" stroke-width="1.8"/>
      <path d="M-25 20 H-10 M-27 27 H-9 M-17 12 V34 M25 20 H10 M27 27 H9 M17 12 V34" stroke="${SUS_DEEP}" stroke-width="1.1"/>
      <!-- Chest kimono collar -->
      <path d="M-12 14 L0 30 L12 14 L12 34 L-12 34 Z" fill="${SUS_BODY}" stroke="${SUS_OUT}" stroke-width="1.5"/>
      <!-- Swept-back spiky violet chakra crest/hair -->
      <path d="M-16 -2 L-22 -12 L-14 -14 L-17 -25 L-8 -18 L-3 -29 L2 -19 L9 -27 L11 -16 L20 -18 L15 -8 L21 -2 L14 4 L-14 4 Z" fill="${SUS_BODY}" stroke="${SUS_OUT}" stroke-width="1.6"/>
      <!-- Diamond forehead jewel -->
      <path d="M0 -21 L4.2 -15 L0 -9 L-4.2 -15 Z" fill="${SUS_LIGHT}" stroke="${SUS_DEEP}" stroke-width="1.2"/>
      <!-- Tengu warrior mask -->
      <path d="M-13 -8 Q0 -12 13 -8 L14 4 L9 15 L0 18 L-9 15 L-14 4 Z" fill="${SUS_LIGHT}" stroke="${SUS_OUT}" stroke-width="1.7"/>
      <!-- Cheek armor plates -->
      <path d="M-13 0 L-7 3 L-8 11 L-13 7 Z M13 0 L7 3 L8 11 L13 7 Z" fill="${SUS_MAIN}" opacity="0.6"/>
      <!-- Glowing red-orange eyes -->
      <path d="M-10 -2 L-3.5 0.5 L-5.5 2.4 L-10 0.8 Z M10 -2 L3.5 0.5 L5.5 2.4 L10 0.8 Z" fill="#ff5500" stroke="#fef08a" stroke-width="0.7"/>
      <!-- Classic long protruding Tengu nose -->
      <path d="M-2.2 -1 L0 8.5 L2.2 -1 Z" fill="${SUS_WHITE}" stroke="${SUS_OUT}" stroke-width="1.1"/>
      <!-- Snarling jagged mouth slits -->
      <path d="M-7 8 L-5 13 M-3 9.5 L-2 14 M3 9.5 L2 14 M7 8 L5 13" stroke="${SUS_OUT}" stroke-width="1.5"/>
    </svg>`;
  }

  function portrait(def, stage = 0) {
    if (stage === 1) return cm2Portrait();
    if (stage === 2) return window.SusanooArt && !SusanooArt.isLegacy() ? SusanooArt.portrait() : susanooPortrait();
    const layers = headLayers(SKIN)
      .map(([d, f, s, w]) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`)
      .join("");
    return `<svg viewBox="-30 -30 60 60" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <radialGradient id="sasBaseBg" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stop-color="#303854"/><stop offset="100%" stop-color="#0f121e"/>
        </radialGradient>
      </defs>
      <rect x="-30" y="-30" width="60" height="60" fill="url(#sasBaseBg)"/>
      <!-- Slate-grey high popped collar zip shirt -->
      <path d="M-28 32 L-18 12 L18 12 L28 32Z" fill="${SHIRT}" stroke="${INK}" stroke-width="2"/>
      <path d="M-16 14 L-15 0 L15 0 L16 14 L10 19 L-10 19Z" fill="${SHIRT}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M-12 14 L-6 14 L0 26 L6 14 L12 14 L8 32 L-8 32Z" fill="${SHIRT_DARK}" opacity="0.35"/>
      <!-- Open V-neck skin hint & vertical center zipper -->
      <path d="M-4.5 14 L0 21 L4.5 14 Z" fill="${SKIN}" stroke="${INK}" stroke-width="0.9"/>
      <path d="M0 20 V32" stroke="#e5e7eb" stroke-width="1.6"/>
      <g transform="translate(0,-3)">${layers}</g>
    </svg>`;
  }

  function drawChidoriBlue(ctx, x, y, r, time, bolts = 8) {
    ctx.save();
    ctx.translate(x, y);
    // Soft electric cyan outer glow (Android-safe radial gradient)
    const aura = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 2.15);
    aura.addColorStop(0, "rgba(255,255,255,0.95)");
    aura.addColorStop(0.32, "rgba(56,189,248,0.78)");
    aura.addColorStop(0.68, "rgba(14,165,233,0.28)");
    aura.addColorStop(1, "rgba(14,165,233,0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2); ctx.fill();

    // Jagged branching electric cyan-blue & white lightning bolts (matching ref 967af28d!)
    const seed = Math.floor(time * 28);
    ctx.lineCap = "round"; ctx.lineJoin = "miter";
    for (let i = 0; i < bolts; i++) {
      const base = (i / bolts) * Math.PI * 2 + Math.sin(seed * 1.3 + i * 2.1) * 0.25;
      const len = r * (1.75 + ((seed + i * 3) % 3) * 0.42);
      const pts = [[0, 0]];
      for (let s = 1; s <= 3; s++) {
        const d = len * (s / 3);
        const j = Math.sin(seed * 2.7 + i * 4.1 + s * 3.3) * r * 0.34;
        pts.push([Math.cos(base) * d - Math.sin(base) * j, Math.sin(base) * d + Math.cos(base) * j]);
      }
      // Cyan halo stroke
      ctx.strokeStyle = "rgba(56,189,248,0.92)"; ctx.lineWidth = Math.max(2.6, r * 0.16);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
      ctx.stroke();
      // White hot core bolt
      ctx.strokeStyle = "#f0fdff"; ctx.lineWidth = Math.max(1.2, r * 0.075);
      ctx.stroke();
      // Tiny crisp side fork
      if (i % 2 === 0) {
        const fa = base + (seed % 2 ? 0.55 : -0.55);
        ctx.beginPath();
        ctx.moveTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[1][0] + Math.cos(fa) * r * 0.65, pts[1][1] + Math.sin(fa) * r * 0.65);
        ctx.stroke();
      }
    }
    // Blinding white-hot sphere core
    ctx.fillStyle = "#e0f7ff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawOnyxChidori(ctx, x, y, r, time, bolts = 10, cyanAccent = false) {
    ctx.save();
    ctx.translate(x, y);
    // Dark cursed smoke halo
    const dark = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 2.35);
    dark.addColorStop(0, "rgba(255,255,255,0.92)");
    dark.addColorStop(0.28, cyanAccent ? "rgba(56,189,248,0.52)" : "rgba(18,16,28,0.88)");
    dark.addColorStop(0.62, "rgba(9,9,13,0.52)");
    dark.addColorStop(1, "rgba(9,9,13,0)");
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.35, 0, Math.PI * 2); ctx.fill();

    // Violent jagged thick ink-black outer tendrils with razor-sharp white inner lightning cores (refs 383cc359 / c5cd5d9e!)
    const seed = Math.floor(time * 30);
    ctx.lineCap = "round"; ctx.lineJoin = "miter";
    for (let i = 0; i < bolts; i++) {
      const base = (i / bolts) * Math.PI * 2 + Math.sin(seed * 1.9 + i * 2.7) * 0.3;
      const len = r * (2.0 + ((seed + i * 5) % 4) * 0.42);
      const pts = [[0, 0]];
      for (let s = 1; s <= 4; s++) {
        const d = len * (s / 4);
        const j = Math.sin(seed * 3.1 + i * 4.3 + s * 2.9) * r * 0.42;
        pts.push([Math.cos(base) * d - Math.sin(base) * j, Math.sin(base) * d + Math.cos(base) * j]);
      }
      ctx.strokeStyle = "#08070b"; ctx.lineWidth = Math.max(4.4, r * 0.24);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
      ctx.stroke();

      ctx.strokeStyle = cyanAccent && i % 3 === 0 ? "#7dd3fc" : "#f8fafc";
      ctx.lineWidth = Math.max(1.5, r * 0.085);
      ctx.stroke();

      if (i % 2 === 1) {
        const fa = base + (seed % 2 ? 0.65 : -0.65);
        const fx = pts[2][0] + Math.cos(fa) * r * 0.85;
        const fy = pts[2][1] + Math.sin(fa) * r * 0.85;
        ctx.strokeStyle = "#08070b"; ctx.lineWidth = Math.max(3.0, r * 0.14);
        ctx.beginPath(); ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.0, r * 0.055);
        ctx.stroke();
      }
    }

    // Blinding white-hot core with dark crack ring
    ctx.strokeStyle = "#09090d"; ctx.lineWidth = Math.max(2.2, r * 0.12);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Deep-violet branching web of Purple Chidori / Chidori Eiso lightning (matching ref 1fd262bb!)
  function drawPurpleChidori(ctx, x, y, r, time, bolts = 12) {
    ctx.save();
    ctx.translate(x, y);
    const aura = ctx.createRadialGradient(0, 0, r * 0.14, 0, 0, r * 2.25);
    aura.addColorStop(0, "rgba(250,245,255,0.94)");
    aura.addColorStop(0.28, "rgba(168,85,247,0.78)");
    aura.addColorStop(0.62, "rgba(109,40,217,0.36)");
    aura.addColorStop(1, "rgba(76,29,149,0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.25, 0, Math.PI * 2); ctx.fill();

    const seed = Math.floor(time * 28);
    ctx.lineCap = "round"; ctx.lineJoin = "miter";
    for (let i = 0; i < bolts; i++) {
      const base = (i / bolts) * Math.PI * 2 + Math.sin(seed * 1.5 + i * 2.3) * 0.28;
      const len = r * (1.85 + ((seed + i * 3) % 4) * 0.36);
      const pts = [[0, 0]];
      for (let s = 1; s <= 4; s++) {
        const d = len * (s / 4);
        const j = Math.sin(seed * 2.9 + i * 4.7 + s * 3.1) * r * 0.36;
        pts.push([Math.cos(base) * d - Math.sin(base) * j, Math.sin(base) * d + Math.cos(base) * j]);
      }
      ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = Math.max(2.6, r * 0.16);
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
      ctx.stroke();
      ctx.strokeStyle = "#f5f3ff"; ctx.lineWidth = Math.max(1.1, r * 0.068);
      ctx.stroke();
      if (i % 2 === 0) {
        const fa = base + (seed % 2 ? 0.58 : -0.58);
        ctx.beginPath();
        ctx.moveTo(pts[2][0], pts[2][1]);
        ctx.lineTo(pts[2][0] + Math.cos(fa) * r * 0.72, pts[2][1] + Math.sin(fa) * r * 0.72);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#ede9fe";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Jagged downward-forking bright cyan-blue Kirin sky lightning bolt (matching ref 7cc6660d!)
  function drawSkyLightningBolt(ctx, x, yTop, yBottom, time, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const seed = Math.floor(time * 24);
    const segs = 8;
    const pts = [[x, yTop]];
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const jx = Math.sin(seed * 3.1 + i * 4.9) * 38;
      pts.push([x + jx, mix(yTop, yBottom, f)]);
    }
    pts.push([x, yBottom]);
    ctx.lineCap = "round"; ctx.lineJoin = "miter";
    const strokePts = (arr, col, w) => {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(arr[0][0], arr[0][1]);
      for (let i = 1; i < arr.length; i++) ctx.lineTo(arr[i][0], arr[i][1]);
      ctx.stroke();
    };
    strokePts(pts, "rgba(56,189,248,0.45)", 30);
    strokePts(pts, "#38bdf8", 13);
    strokePts(pts, "#f0fdff", 5.2);
    // Crisp jagged branching forks shooting outward & downward
    for (let i = 2; i < segs - 1; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const [px, py] = pts[i];
      const fork = [
        [px, py],
        [px + side * (46 + (i % 3) * 18), py + 38],
        [px + side * (92 + (i % 2) * 24), py + 94],
      ];
      strokePts(fork, "rgba(56,189,248,0.55)", 9);
      strokePts(fork, "#e0f7ff", 2.8);
    }
    ctx.restore();
  }

  // Iconic red-and-white Uchiha fan crest (matching sasuke backside.jpg / 19b704f0)
  function drawUchihaCrest(ctx, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Red upper fan arc
    ctx.fillStyle = "#dc2626"; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(0, 0, 5.2, Math.PI, 0); ctx.quadraticCurveTo(0, 2.2, -5.2, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // White lower fan arc + handle
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.moveTo(-5.2, 0); ctx.quadraticCurveTo(0, 2.2, 5.2, 0); ctx.arc(0, 0, 5.2, 0, Math.PI * 0.42);
    ctx.lineTo(1.1, 8.6); ctx.lineTo(-1.1, 8.6); ctx.arc(0, 0, 5.2, Math.PI * 0.58, Math.PI); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawChidori(ctx, x, y, r, time) {
    return drawChidoriBlue(ctx, x, y, r, time, 8);
  }

  function drawKusanagi(ctx, x, y, ang, drawn, violet, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // Straight pale chokuto blade (NO crossguard — authentic Kusanagi!)
    if (drawn > 0.05) {
      const len = 84 * clamp(drawn);
      ctx.fillStyle = violet ? "#2e1065" : BLADE;
      ctx.strokeStyle = violet ? "#c084fc" : INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(6, -2.5); ctx.lineTo(len, -2); ctx.lineTo(len + 8, 0.5); ctx.lineTo(6, 2.5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = violet ? "#e9d5ff" : "#ffffff"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(8, -0.8); ctx.lineTo(len + 2, -0.5); ctx.stroke();
    }
    // Matte black handle
    ctx.fillStyle = "#181822";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.fillRect(-15, -2.9, 21, 5.8);
    ctx.strokeRect(-15, -2.9, 21, 5.8);
    if (violet && drawn > 0.5 && window.FighterRigs?.pressure) {
      window.FighterRigs.pressure(ctx, 56, 0, 28, 0.72, time, SUSANOO);
    }
    ctx.restore();
  }

  // Massive muscular hand-shaped wing matching Sasuke 2nd form wings like hands.jpg / ef74284e / 37800019
  function drawHandWing(ctx, x, y, ang, wScale, mirrorX = 1, isCocoon = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(mirrorX * wScale, wScale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Webbed muscular wing-palm silhouette with 4 splayed clawed fingers + thumb claw
    ctx.fillStyle = isCocoon ? CM2_WING_DARK : CM2_WING;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0 / Math.max(0.6, wScale);
    ctx.beginPath();
    // Thick muscular arm-root emerging from back behind shoulder
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(20, -24, 38, -28);
    // Thumb claw jutting sharply upward
    ctx.lineTo(44, -44); ctx.lineTo(50, -52); ctx.lineTo(52, -38);
    // Webbed membrane curving to index clawed finger
    ctx.quadraticCurveTo(64, -44, 78, -50); ctx.lineTo(90, -56); ctx.lineTo(82, -40);
    // Webbed membrane to middle clawed finger
    ctx.quadraticCurveTo(88, -32, 98, -28); ctx.lineTo(108, -22); ctx.lineTo(92, -16);
    // Webbed membrane to ring clawed finger
    ctx.quadraticCurveTo(92, -6, 98, 2); ctx.lineTo(106, 10); ctx.lineTo(86, 8);
    // Webbed membrane to pinky lower claw curving back to thick base
    ctx.quadraticCurveTo(78, 18, 72, 26); ctx.lineTo(62, 32); ctx.lineTo(56, 18);
    ctx.quadraticCurveTo(32, 26, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner cel-shaded muscle crease & palm webbing shadows
    ctx.fillStyle = CM2_WING_DARK;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(14, 2); ctx.quadraticCurveTo(38, 14, 62, 10); ctx.quadraticCurveTo(76, 4, 82, -6);
    ctx.quadraticCurveTo(62, -2, 38, -6); ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Signature jagged bony spikes jutting along inner palm & webbed surface
    ctx.fillStyle = "#c9b8ac";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25 / Math.max(0.6, wScale);
    const spikes = [
      [34, -14, 44, -22], [44, -4, 56, -12], [56, -18, 66, -28],
      [42, 6, 52, 1], [62, 2, 74, -4], [52, -8, 64, -15], [26, -6, 36, -12]
    ];
    for (const [sx, sy, ex, ey] of spikes) {
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy + 2.5); ctx.lineTo(ex, ey); ctx.lineTo(sx + 3.5, sy - 1.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Sharp talon accents on finger tips
    ctx.fillStyle = "#d8cabf";
    ctx.beginPath();
    ctx.moveTo(44, -44); ctx.lineTo(50, -52); ctx.lineTo(49, -40); ctx.closePath();
    ctx.moveTo(78, -50); ctx.lineTo(90, -56); ctx.lineTo(83, -43); ctx.closePath();
    ctx.moveTo(98, -28); ctx.lineTo(108, -22); ctx.lineTo(95, -18); ctx.closePath();
    ctx.moveTo(98, 2); ctx.lineTo(106, 10); ctx.lineTo(91, 8); ctx.closePath();
    ctx.fill();

    // Knuckle/finger membrane lines
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1 / Math.max(0.6, wScale);
    ctx.beginPath();
    ctx.moveTo(30, -8); ctx.quadraticCurveTo(54, -22, 78, -42);
    ctx.moveTo(36, -2); ctx.quadraticCurveTo(64, -14, 94, -24);
    ctx.moveTo(34, 6); ctx.quadraticCurveTo(62, 6, 92, 4);
    ctx.stroke();
    ctx.restore();
  }

  // Dedicated CM2 pose controller (Stage 1 / Awk) — low predatory stance, wing flexing, claws, Blue & Onyx Chidori
  function poseCM2(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const breath = Math.sin(time * 4.2 + (f.slot || 0));
    const shot = f.shotPose;

    p.cm2 = true;
    p.wingAngBack = -2.25 + breath * 0.08;
    p.wingAngFront = -0.78 - breath * 0.08;
    p.wingScale = 0.96;
    p.wingMode = "idle";
    p.chidoriBlue = false;
    p.chidoriOnyx = false;
    p.clawSlash = 0;
    p.wingSlam = 0;
    p.chargeCrack = false;

    // Predatory crouch-ready stance (feet firmly grounded at y = 0)
    p.hipX = 0; p.hipY = -44 + breath * 1.4;
    p.shoulderX = 6; p.shoulderY = -80 + breath * 1.8;
    p.headX = 10; p.headY = -103 + breath * 2.0;
    p.lKneeX = -18; p.lKneeY = -22; p.lFootX = -26; p.lFootY = 0;
    p.rKneeX = 22; p.rKneeY = -20; p.rFootX = 26; p.rFootY = 0;
    p.lElbowX = -22; p.lElbowY = -62; p.lHandX = -12; p.lHandY = -48;
    p.rElbowX = 22; p.rElbowY = -66; p.rHandX = 32; p.rHandY = -52;

    const st = f.state;
    if (st === "run") {
      const stride = Math.sin(time * 13);
      p.shoulderX = 20; p.headX = 26; p.shoulderY = -76; p.headY = -98;
      p.lFootX = -32 + stride * 26; p.rFootX = 18 - stride * 26;
      p.lHandX = -26 - stride * 12; p.rHandX = 36 + stride * 12;
      p.wingAngBack = -2.55 + Math.sin(time * 9) * 0.16;
      p.wingAngFront = -1.95 - Math.sin(time * 9) * 0.14;
    } else if (st === "jump" || st === "fall") {
      p.wingAngBack = -2.0 + Math.sin(time * 14) * 0.34;
      p.wingAngFront = -0.95 - Math.sin(time * 14) * 0.34;
      p.wingScale = 1.04;
    } else if (st === "charge") {
      // Curse Mark Surge: wings flared open + violent black-and-white lightning crackle
      p.hipY = -40; p.shoulderY = -76; p.headY = -98;
      p.lHandX = -24; p.lHandY = -56; p.rHandX = 28; p.rHandY = -56;
      p.wingMode = "flare";
      p.wingAngBack = -2.62; p.wingAngFront = -0.45; p.wingScale = 1.08;
      p.chargeCrack = true;
    } else if (st === "block") {
      // Hand-Wing Cocoon Shield: both massive clawed wings wrap tightly across torso!
      p.wingMode = "cocoon";
      p.wingAngBack = -0.22; p.wingAngFront = 0.24; p.wingScale = 0.92;
      p.lHandX = 16; p.lHandY = -66; p.rHandX = 22; p.rHandY = -70;
    } else if (st === "speed") {
      // Wing-Boost Lunge
      p.shoulderX = 26; p.headX = 32; p.shoulderY = -74; p.headY = -96;
      p.wingAngBack = -2.72; p.wingAngFront = -2.42; p.wingScale = 1.1;
      p.rHandX = 46; p.rHandY = -68;
    } else if (st === "dash") {
      p.shoulderX = 18; p.headX = 24;
      p.wingAngBack = -2.65; p.wingAngFront = -2.3;
    } else if (st === "hitstun" || st === "guardbreak") {
      p.shoulderX = -16; p.headX = -20;
      p.wingAngBack = -2.8; p.wingAngFront = -0.2; // Guardbreak flings wings open!
    } else if (st === "ko") {
      p.hipY = -12; p.shoulderX = -38; p.shoulderY = -14; p.headX = -62; p.headY = -16;
      p.wingScale = 0.72;
    } else if (st === "victory") {
      p.shoulderY = -86; p.headY = -110;
      p.rHandX = 24; p.rHandY = -58; p.lHandX = -16; p.lHandY = -52;
      p.wingMode = "flare";
      p.wingAngBack = -2.48; p.wingAngFront = -0.52; p.wingScale = 1.08;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "cm2_claw_r" || m.pose === "cm2_claw_l") {
        p.shoulderX = 16 * ext; p.headX = p.shoulderX + 6;
        p.rHandX = mix(10, 56, ext); p.rHandY = mix(-62, -74, ext);
        p.lHandX = m.pose === "cm2_claw_l" ? mix(-12, 50, ext) : -20;
        p.lHandY = -66;
        p.clawSlash = ext;
        p.wingAngBack = -2.5; p.wingAngFront = -0.8;
      } else if (m.pose === "cm2_wing_slam" || m.pose === "cm2_wing_tackle") {
        p.wingMode = "slam";
        p.wingSlam = ext;
        p.wingAngBack = mix(-2.7, -0.18, ext);
        p.wingAngFront = mix(-0.9, 0.14, ext);
        p.wingScale = 1.1;
        p.shoulderX = 18 * ext; p.headX = p.shoulderX + 8;
        p.rHandX = 36; p.rHandY = -62;
      } else if (m.pose === "chidori" || m.pose === "cm2_chidori" || m.pose === "cm2_wing_chidori") {
        p.chidoriBlue = true;
        p.shoulderX = 20; p.headX = 24;
        p.rHandX = mix(8, 56, ext); p.rHandY = -68;
        p.rElbowX = mix(14, 30, ext); p.rElbowY = -64;
        p.wingMode = m.pose === "cm2_wing_chidori" ? "flare" : "idle";
        p.wingAngBack = -2.6; p.wingAngFront = -0.62;
        if (m.pose === "cm2_wing_chidori") p.wingSlam = 0.55 * ext;
      } else if (m.pose === "onyx_chidori") {
        p.chidoriOnyx = true;
        p.wingMode = "flare";
        p.wingAngBack = -2.58; p.wingAngFront = -0.42; p.wingScale = 1.12;
        p.shoulderX = 22; p.headX = 26;
        p.rHandX = mix(4, 58, ext); p.rHandY = -66;
        p.rElbowX = mix(12, 28, ext); p.rElbowY = -62;
      } else if (m.cinematic) {
        // Twin-Wing Giant Chidori: wings arch symmetrically forward cupping the colossal Chidori!
        p.wingMode = "cup";
        p.wingScale = 1.18;
        p.wingAngBack = -0.42;
        p.wingAngFront = 0.18;
        p.chidoriOnyx = true;
        p.shoulderX = 18; p.headX = 22;
        p.lHandX = 34; p.lHandY = -66; p.rHandX = 42; p.rHandY = -66;
      }
    }
    p.sasuke = { gx: 0, gy: 0, ang: 0, drawn: 0, chidori: false, violet: false, stage: 1, move: m };
  }

  // Dedicated Complete Body Susanoo (Perfect Susanoo, stage === 2) — towering ~2.25x violet samurai construct matching Kurama Mode
  function poseSusanoo(f, p, time) {
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const breath = Math.sin(time * 3.6 + (f.slot || 0));
    const shot = f.shotPose;

    p.susanoo = true;
    p.wingSpread = 1.0 + breath * 0.04;
    p.wingShield = false;
    p.wingBeat = 0;
    p.swordMode = "dual"; // "dual" | "bow" | "indra"
    p.amaterasu = false;
    p.slashArc = 0;
    p.slashSide = "r";
    p.xCross = 0;
    p.bowDraw = 0;
    p.chargeEmbers = false;
    p.hoverY = breath * 2.5;

    // Towering upright armored samurai boss stance (matches Kurama Mode scale, feet firmly at y = 0)
    p.hipX = 0; p.hipY = -88 + p.hoverY;
    p.shoulderX = 4; p.shoulderY = -170 + p.hoverY;
    p.headX = 8; p.headY = -212 + p.hoverY;
    p.lKneeX = -30; p.lKneeY = -44; p.lFootX = -42; p.lFootY = 0;
    p.rKneeX = 30; p.rKneeY = -44; p.rFootX = 42; p.rFootY = 0;
    p.lElbowX = -44; p.lElbowY = -140 + p.hoverY; p.lHandX = -34; p.lHandY = -98 + p.hoverY;
    p.rElbowX = 46; p.rElbowY = -138 + p.hoverY; p.rHandX = 60; p.rHandY = -100 + p.hoverY;
    p.rSwordAng = -0.35;
    p.lSwordAng = -2.45;

    const st = f.state;
    if (st === "run") {
      const stride = Math.sin(time * 10);
      p.shoulderX = 18; p.headX = 26; p.shoulderY = -164; p.headY = -204;
      p.lFootX = -40 + stride * 36; p.rFootX = 32 - stride * 36;
      p.lKneeX = -16 + stride * 20; p.rKneeX = 22 - stride * 20;
      p.lHandX = -56; p.rHandX = 76;
      p.rSwordAng = -2.5; p.lSwordAng = -2.65;
      p.wingSpread = 1.08;
    } else if (st === "speed") {
      // Winged Dash-Glide
      p.shoulderX = 28; p.headX = 36; p.shoulderY = -158; p.headY = -196;
      p.lFootX = -56; p.rFootX = -14;
      p.lHandX = -48; p.rHandX = 86; p.rHandY = -126;
      p.rSwordAng = -0.15; p.lSwordAng = -2.85;
      p.wingSpread = 1.24;
      p.wingBeat = Math.sin(time * 18) * 0.14;
    } else if (st === "charge") {
      // Mangekyo / Rinnegan Chakra Surge: crossed blades + rising violet sparks & black Amaterasu embers
      p.shoulderY = -172; p.headY = -214;
      p.lHandX = 24; p.lHandY = -132; p.rHandX = 28; p.rHandY = -130;
      p.rSwordAng = -2.1; p.lSwordAng = -1.0;
      p.wingSpread = 1.2;
      p.chargeEmbers = true;
    } else if (st === "block") {
      // Wing-Wall Guard: sweep both colossal feathered wings forward overlapping as fortress shield
      p.wingShield = true;
      p.lHandX = 24; p.lHandY = -134;
      p.rHandX = 36; p.rHandY = -138;
      p.rSwordAng = -1.55; p.lSwordAng = -1.45;
    } else if (st === "dash") {
      p.shoulderX = -18; p.headX = -10;
      p.wingSpread = 1.16;
    } else if (st === "hitstun" || st === "guardbreak") {
      p.shoulderX = -22; p.headX = -28;
      p.wingSpread = st === "guardbreak" ? 1.38 : 1.05;
    } else if (st === "ko") {
      p.hipY = -26; p.shoulderX = -68; p.shoulderY = -30; p.headX = -112; p.headY = -36;
      p.wingSpread = 0.72;
    } else if (st === "victory") {
      p.shoulderY = -176; p.headY = -218;
      p.lHandX = -56; p.lHandY = -186; p.lSwordAng = -1.95;
      p.rHandX = 64; p.rHandY = -194; p.rSwordAng = -1.2;
      p.wingSpread = 1.28;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "sus_katana_r") {
        p.slashSide = "r"; p.slashArc = ext;
        p.shoulderX = 20 * ext; p.headX = p.shoulderX + 8;
        p.rElbowX = mix(20, 66, ext); p.rElbowY = -154;
        p.rHandX = mix(28, 126, ext); p.rHandY = mix(-182, -104, ext);
        p.rSwordAng = mix(-1.45, 0.25, ext);
      } else if (m.pose === "sus_katana_l") {
        p.slashSide = "l"; p.slashArc = ext;
        p.shoulderX = 16 * ext; p.headX = p.shoulderX + 8;
        p.lElbowX = mix(-28, 60, ext); p.lElbowY = -148;
        p.lHandX = mix(-26, 118, ext); p.lHandY = mix(-92, -192, ext);
        p.lSwordAng = mix(1.2, -0.75, ext);
      } else if (m.pose === "sus_x_cross" || m.pose === "sus_meteor") {
        p.xCross = ext; p.slashArc = ext;
        p.shoulderX = 22 * ext; p.headX = p.shoulderX + 10;
        p.lHandX = mix(-48, 110, ext); p.lHandY = mix(-218, -96, ext);
        p.rHandX = mix(54, 118, ext); p.rHandY = mix(-218, -92, ext);
        p.lSwordAng = mix(-1.1, 0.48, ext); p.rSwordAng = mix(-2.0, 0.22, ext);
        if (m.pose === "sus_meteor") p.hoverY = -44 * (1 - ext);
      } else if (m.pose === "sus_wave" || m.pose === "sus_amaterasu_wave") {
        p.amaterasu = m.pose === "sus_amaterasu_wave";
        p.slashSide = "r"; p.slashArc = ext;
        p.shoulderX = 18 * ext; p.headX = p.shoulderX + 8;
        p.rHandX = mix(16, 122, ext); p.rHandY = -132;
        p.rSwordAng = mix(-1.3, 0.08, ext);
      } else if (m.pose === "sus_thrust") {
        p.shoulderX = 30 * ext; p.headX = p.shoulderX + 10;
        p.lHandX = mix(8, 114, ext); p.lHandY = -132;
        p.rHandX = mix(18, 130, ext); p.rHandY = -124;
        p.lSwordAng = 0; p.rSwordAng = 0;
        p.wingSpread = 1.24;
      } else if (m.pose === "sus_counter") {
        p.wingShield = t < (m.startup || 0.14);
        p.slashArc = ext; p.amaterasu = false;
        p.rHandX = mix(28, 122, ext); p.rHandY = -128;
        p.rSwordAng = mix(-1.5, 0.12, ext);
      } else if (m.pose === "sus_bow") {
        p.swordMode = "bow";
        p.amaterasu = true;
        p.bowDraw = clamp(t / Math.max(0.14, m.startup || 0.28), 0.2, 1);
        p.lHandX = 82; p.lHandY = -146;
        p.rHandX = mix(52, 8, p.bowDraw); p.rHandY = -144;
      } else if (m.cinematic) {
        p.swordMode = "indra";
        p.hoverY = -28;
        p.hipY = -116; p.shoulderY = -198; p.headY = -240;
        p.wingSpread = 1.36;
        p.wingBeat = Math.sin(time * 10) * 0.14;
        p.bowDraw = shot ? clamp(shot.charge ?? 1, 0, 1) : 1;
        p.lHandX = 96; p.lHandY = -176;
        p.rHandX = mix(60, 6, p.bowDraw); p.rHandY = -174;
      }
    }
    if (window.SusanooArt) SusanooArt.refinePose(p, f, m);
    p.sasuke = { gx: 0, gy: 0, ang: 0, drawn: 0, chidori: false, violet: true };
  }

  function pose(f, p, time) {
    if ((f.stage || 0) === 1) return poseCM2(f, p, time);
    if ((f.stage || 0) === 2) return poseSusanoo(f, p, time);
    const m = activeMove(f);
    const t = f.stateTime || 0;
    const stage = f.stage || 0;
    const sway = Math.sin(time * 4.4 + (f.slot || 0));
    const drawn = f.kusanagiDrawn != null ? f.kusanagiDrawn : (m || f.state === "block" || f.state === "victory" ? 1 : 0);
    const shot = f.shotPose;

    let gx = p.hipX - 6;
    let gy = p.hipY - 8 + sway;
    let ang = -0.35;
    let chidori = false;
    let violet = stage === 2;
    let steelArc = 0;

    // Confident upright-yet-ready swordsman idle (hand resting near Kusanagi hilt)
    p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 18;
    p.lHandX = p.hipX - 10; p.lHandY = p.hipY + 4;
    p.rElbowX = p.shoulderX + 12; p.rElbowY = p.shoulderY + 16;
    p.rHandX = p.hipX + 2; p.rHandY = p.hipY - 6;

    if (f.state === "victory") {
      // Cool Uchiha victory: Kusanagi raised diagonally at side, relaxed off-hand
      gx = p.shoulderX + 30; gy = p.shoulderY - 8; ang = -1.08;
      p.rElbowX = p.shoulderX + 18; p.rElbowY = p.shoulderY + 4;
      p.rHandX = gx; p.rHandY = gy;
      p.lElbowX = p.shoulderX - 16; p.lElbowY = p.shoulderY + 16;
      p.lHandX = p.hipX - 8; p.lHandY = p.hipY - 2;
    } else if (f.state === "block") {
      gx = p.shoulderX + 26; gy = p.shoulderY + 8; ang = -1.25;
      p.rHandX = gx; p.rHandY = gy;
    }

    if (m) {
      const swing = Techniques.sample(m, t, f.strikeLimit ?? m.reach);
      const ext = shot ? shot.drive : swing.extension;
      if (m.pose === "chidori") {
        chidori = true;
        p.shoulderX = 18; p.headX = 22;
        p.rHandX = mix(p.shoulderX + 8, p.shoulderX + 46, ext);
        p.rHandY = p.shoulderY + 12;
        gx = p.hipX - 6; gy = p.hipY - 8; ang = -0.35;
      } else if (m.pose === "amaterasu" || m.type === "dash_strike") {
        violet = true;
        gx = p.shoulderX + 34; gy = p.shoulderY + 14; ang = 0.08;
        p.rHandX = gx; p.rHandY = gy;
      } else if (m.cinematic) {
        violet = true;
        const d = shot ? shot.drive : ext;
        gx = mix(p.shoulderX - 6, p.shoulderX + 40, d);
        gy = mix(p.shoulderY - 8, p.shoulderY + 14, d);
        ang = mix(-1.2, 0.05, d);
        p.rHandX = gx; p.rHandY = gy;
      } else {
        gx = mix(p.shoulderX + 4, p.shoulderX + 38, ext);
        gy = mix(p.shoulderY + 2, p.shoulderY + 16, ext);
        ang = mix(-1.35, 0.25, ext);
        p.rHandX = gx; p.rHandY = gy;
        steelArc = ext;
      }
      p.rElbowX = mix(p.shoulderX + 6, p.rHandX, 0.5);
      p.rElbowY = mix(p.shoulderY + 6, p.rHandY, 0.5) + 4;
    }

    p.sasuke = { gx, gy, ang, drawn, chidori, violet, steelArc, stage, move: m };
  }

  // Dedicated Curse Mark Level 2 (CM2, stage === 1) visual renderer matching all 7 references
  function drawCM2(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const isAfterimage = !!f._afterimage;
    const skinTone = f.flashTimer > 0 ? "#f8fafc" : CM2_SKIN;
    const fallen = f.state === "ko";
    const wave = Math.sin(time * 7.2 + (f.slot || 0)) * 3.5;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const line = (x1, y1, x2, y2, w, col, br = 1.35) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      if (br) { ctx.strokeStyle = INK; ctx.lineWidth = w + br * 2; ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    };

    // Dark cursed aura + rising dark-purple/black chakra wisps behind silhouette
    if (!fallen && !isAfterimage) {
      const aura = ctx.createRadialGradient(sx, hy - 22, 12, sx, hy - 22, 92);
      aura.addColorStop(0, p.chidoriOnyx ? "rgba(30,27,54,0.48)" : "rgba(76,29,149,0.28)");
      aura.addColorStop(0.55, "rgba(18,16,28,0.22)");
      aura.addColorStop(1, "rgba(9,9,13,0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(sx, hy - 22, 78, 94, 0, 0, Math.PI * 2); ctx.fill();

      if (p.chargeCrack || p.chidoriOnyx) {
        ctx.fillStyle = "#581c87";
        for (let i = 0; i < 6; i++) {
          const seed = (time * 1.1 + i * 0.21) % 1;
          const wx = sx + Math.sin(time * 3 + i * 2.1) * 38;
          const wy = (hy + 12) - seed * 124;
          ctx.globalAlpha = (1 - seed) * 0.55;
          ctx.beginPath(); ctx.arc(wx, wy, 2.2 + (1 - seed) * 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Back giant hand-wing sprouting directly from behind upper back/shoulder
    const wScale = p.wingScale || 0.96;
    if (p.wingMode !== "cocoon" && p.wingMode !== "cup" && !fallen) {
      drawHandWing(ctx, sx - 6, sy + 4, p.wingAngBack ?? -2.25, wScale, 1, false);
      drawHandWing(ctx, sx + 4, sy + 6, p.wingAngFront ?? -0.78, wScale * 0.94, 1, false);
    }

    // Sword of Kusanagi strapped diagonally across lower back inside matte-black scabbard
    ctx.save();
    ctx.translate(hx - 4, hy - 6);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.65 + 2.48);
    ctx.fillStyle = "#14141c"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.fillRect(-14, -3.2, 82, 6.4); ctx.strokeRect(-14, -3.2, 82, 6.4);
    ctx.fillStyle = "#272736";
    ctx.fillRect(-18, -3.4, 16, 6.8); ctx.strokeRect(-18, -3.4, 16, 6.8);
    ctx.restore();

    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      // Black pants thigh + dark olive-grey lower-leg shin guard
      line(hx + (side === "l" ? -4 : 4), hy, kx, ky, 12.2, "#191b22", 1.35);
      line(kx, ky, fx, fy - 5, 9.6, CM2_OLIVE, 1.25);
      // Open-toe shinobi sandal showing mutated skin toes
      ctx.fillStyle = CM2_OLIVE; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy - 4.5); ctx.lineTo(fx + 9.5, fy - 3); ctx.lineTo(fx + 10.5, fy + 1.8); ctx.lineTo(fx - 5.5, fy + 1.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinTone;
      ctx.beginPath(); ctx.roundRect(fx + 6.5, fy - 2.4, 4.0, 2.8, 0.8); ctx.fill();
    };

    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const bsx = sx + (side === "l" ? -7 : 7);
      // Shirtless pale grey-brown upper arm + dark olive-grey fingerless sleeve forearm guard
      line(bsx, sy + 2, ex, ey, 8.8, skinTone, 1.3);
      line(ex, ey, ax, ay, 8.2, CM2_OLIVE, 1.3);
      // Clawed mutated hand
      ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(ax, ay, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };

    drawArm("l");
    drawLeg("l");
    drawLeg("r");

    // Layered white & slate-blue Hebi waist cloth draping around hips
    ctx.fillStyle = CM2_CLOTH_WHITE; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 4); ctx.lineTo(hx + 14, hy - 4);
    ctx.lineTo(hx + 22 + wave * 0.4, hy + 26); ctx.lineTo(hx - 24 - wave * 0.4, hy + 28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CM2_CLOTH_SLATE;
    ctx.beginPath();
    ctx.moveTo(hx - 13, hy - 2); ctx.lineTo(hx + 13, hy - 2);
    ctx.lineTo(hx + 18 + wave * 0.3, hy + 34); ctx.quadraticCurveTo(hx, hy + 42, hx - 19 - wave * 0.3, hy + 32);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Shirtless mutated grey-brown upper torso + thick braided purple rope belt
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.85);
    const tLen = Math.max(30, Math.hypot(sx - hx, sy - hy));
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.roundRect(-11.5, -tLen, 23, tLen + 2, 4); ctx.fill(); ctx.stroke();
    // Subtle chest/collarbone/abs shading
    ctx.strokeStyle = CM2_SKIN_SHADE; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -tLen + 8); ctx.quadraticCurveTo(0, -tLen + 11, 9, -tLen + 8);
    ctx.moveTo(-7, -tLen + 16); ctx.lineTo(7, -tLen + 16);
    ctx.moveTo(0, -tLen + 16); ctx.lineTo(0, -9);
    ctx.stroke();
    // Thick braided purple rope belt with chunky knot & dangling twin braided tails
    ctx.fillStyle = CM2_ROPE; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-14.5, -6.5); ctx.quadraticCurveTo(0, -0.5, 14.5, -6.5); ctx.lineTo(14.5, 3.5); ctx.quadraticCurveTo(0, 9.5, -14.5, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = CM2_ROPE_HI; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -2.5); ctx.quadraticCurveTo(0, 2.5, 12, -2.5); ctx.stroke();
    ctx.fillStyle = CM2_ROPE; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-3.5, -3); ctx.quadraticCurveTo(4, -9.5, 8.5, 1.5); ctx.quadraticCurveTo(2, 8.5, -3.5, -3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.5, 2.5); ctx.quadraticCurveTo(-3, 15, -7 + wave * 0.4, 29); ctx.lineTo(-1 + wave * 0.4, 30); ctx.quadraticCurveTo(4, 16, 5, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4.5, 1.5); ctx.quadraticCurveTo(10, 14, 11 - wave * 0.3, 27); ctx.lineTo(16 - wave * 0.3, 26); ctx.quadraticCurveTo(14, 13, 8.5, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Head: wild long slate-blue spiky hair flaring past shoulders, black nose star/cross, dark purple lips, black sclera + red Sharingan
    line(sx, sy, p.headX, p.headY, 8.4, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    // Long wild slate-blue flowing back hair mass sweeping past shoulders
    ctx.fillStyle = CM2_HAIR_DARK; ctx.strokeStyle = INK; ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-14, -10); ctx.lineTo(-28, -4); ctx.lineTo(-22, 6); ctx.lineTo(-30 + wave * 0.4, 22);
    ctx.lineTo(-16, 18); ctx.lineTo(-10, 26 + wave * 0.3); ctx.lineTo(0, 18); ctx.lineTo(12, 22); ctx.lineTo(18, 6); ctx.lineTo(15, -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wild jagged slate-blue top spikes
    ctx.fillStyle = CM2_HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-15, -6); ctx.lineTo(-26, -13); ctx.lineTo(-17, -15); ctx.lineTo(-22, -26);
    ctx.lineTo(-11, -19); ctx.lineTo(-6, -29); ctx.lineTo(0, -19); ctx.lineTo(7, -27);
    ctx.lineTo(10, -17); ctx.lineTo(20, -18); ctx.lineTo(15, -8); ctx.lineTo(21, -2); ctx.lineTo(13, -3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Face
    ctx.fillStyle = skinTone; ctx.strokeStyle = INK; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-12, -7.5); ctx.lineTo(12, -7.5); ctx.lineTo(12.5, 4); ctx.quadraticCurveTo(9, 14, 0, 15.5); ctx.quadraticCurveTo(-9, 14, -12.5, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Long sharp cheek-framing slate-blue side locks
    ctx.fillStyle = CM2_HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-12.5, -8); ctx.lineTo(-16, 13); ctx.lineTo(-10.5, 4); ctx.lineTo(-8, -4); ctx.closePath();
    ctx.moveTo(12.5, -8); ctx.lineTo(16, 13); ctx.lineTo(10.5, 4); ctx.lineTo(8, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Pitch-black sclera + glowing crimson Sharingan irises
    for (const ex of [-5.8, 5.8]) {
      ctx.fillStyle = "#09090d"; ctx.strokeStyle = INK; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.ellipse(ex, 1.8, 3.2, 2.0, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(ex, 1.8, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#09090d";
      ctx.beginPath(); ctx.arc(ex, 1.8, 0.6, 0, Math.PI * 2); ctx.fill();
    }
    // Bold black 4-point star/cross nose marking (defining CM2 detail!)
    ctx.fillStyle = "#09090b";
    ctx.beginPath();
    ctx.moveTo(0, 1.4); ctx.lineTo(1.7, 4.9); ctx.lineTo(6.6, 6.0); ctx.lineTo(1.8, 6.9);
    ctx.lineTo(0, 9.2); ctx.lineTo(-1.8, 6.9); ctx.lineTo(-6.6, 6.0); ctx.lineTo(-1.7, 4.9);
    ctx.closePath(); ctx.fill();
    // Fierce angled brows & dark purple-black lips
    ctx.strokeStyle = INK; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-10, -0.8); ctx.lineTo(-2.5, 0.8); ctx.moveTo(2.5, 0.8); ctx.lineTo(10, -0.8); ctx.stroke();
    ctx.fillStyle = CM2_LIPS; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-4.0, 10.6); ctx.quadraticCurveTo(0, 11.7, 4.0, 10.6); ctx.quadraticCurveTo(0, 13.0, -4.0, 10.6); ctx.fill(); ctx.stroke();
    ctx.restore();

    drawArm("r");

    // Front Hand-Wing Cocoon Shield (block) OR Twin-Wing Cup (Ult)
    if (p.wingMode === "cocoon" && !fallen) {
      drawHandWing(ctx, sx - 12, sy + 18, -0.18, wScale * 0.88, 1, true);
      drawHandWing(ctx, sx + 12, sy + 18, 0.24, wScale * 0.88, -1, true);
      if (!isAfterimage) {
        ctx.strokeStyle = "rgba(226,232,240,0.45)"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(sx + 26, sy + 20, 44, -0.8, 0.8); ctx.stroke();
      }
    } else if (p.wingMode === "cup" && !fallen) {
      drawHandWing(ctx, sx - 8, sy - 6, -0.35, wScale, 1, false);
      drawHandWing(ctx, sx - 4, sy + 26, 0.28, wScale * 0.96, 1, false);
    }

    // Claw slash pale-grey crescent arc
    if (p.clawSlash > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.clawSlash * 0.88;
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 14, 48, -0.95, 0.85); ctx.stroke();
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 14, 52, -0.9, 0.8); ctx.stroke();
      ctx.restore();
    }

    // Giant Hand-Wing Slam arc
    if (p.wingSlam > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.wingSlam * 0.88;
      ctx.strokeStyle = CM2_WING; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(sx + 30, sy + 16, 66, -0.85, 0.65); ctx.stroke();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(sx + 30, sy + 16, 70, -0.78, 0.58); ctx.stroke();
      ctx.restore();
    }

    // Curse Mark Surge lightning crackle across body & wingtips
    if (p.chargeCrack && !isAfterimage) {
      const seed = Math.floor(time * 22);
      ctx.strokeStyle = "#09090d"; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const ang = seed * 0.7 + i * 1.55;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(ang) * 16, sy + 10 + Math.sin(ang) * 14);
        ctx.lineTo(sx + Math.cos(ang + 0.3) * 44, sy + 10 + Math.sin(ang + 0.3) * 38);
        ctx.stroke();
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = "#09090d"; ctx.lineWidth = 4;
      }
    }

    // Standard electric cyan-blue Chidori OR corrupted black-and-white Onyx Chidori
    if (p.chidoriBlue && !isAfterimage) {
      drawChidoriBlue(ctx, p.rHandX + 10, p.rHandY, 18, time, 8);
    }
    if (p.chidoriOnyx && !isAfterimage) {
      const mv = activeMove(f);
      drawOnyxChidori(ctx, p.rHandX + 12, p.rHandY, mv?.cinematic ? 26 : 22, time, mv?.cinematic ? 12 : 10, !!mv?.cinematic);
    }
    ctx.restore();
    return true;
  }

  // Dedicated Complete Body Susanoo (Perfect Susanoo, stage === 2) towering armored samurai renderer
  function drawSusanooLegacy(ctx, f, p, time, scale) {
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const isAfterimage = !!f._afterimage;
    const fallen = f.state === "ko";
    const flash = f.flashTimer > 0;
    const BODY = flash ? "#ffffff" : SUS_BODY;
    const LIGHT = flash ? "#ffffff" : SUS_LIGHT;
    const MAIN = flash ? "#e9d5ff" : SUS_MAIN;
    const DEEP = SUS_DEEP;
    const OUT = SUS_OUT;
    const spread = p.wingSpread || 1.0;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Ambient violet chakra aura + rising white-lilac embers (and jet-black Amaterasu embers when charging!)
    if (!fallen && !isAfterimage) {
      const aura = ctx.createRadialGradient(sx, hy - 58, 30, sx, hy - 58, 220);
      aura.addColorStop(0, "rgba(233, 213, 255, 0.34)");
      aura.addColorStop(0.48, "rgba(147, 51, 234, 0.24)");
      aura.addColorStop(1, "rgba(76, 29, 149, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(sx, hy - 58, 220, 200, 0, 0, Math.PI * 2); ctx.fill();

      for (let i = 0; i < (p.chargeEmbers ? 14 : 8); i++) {
        const seed = (time * 0.8 + i * 0.14) % 1;
        const ex = sx + Math.sin(time * 2.1 + i * 2.3) * 124;
        const ey = (hy + 22) - seed * 265;
        ctx.globalAlpha = (1 - seed) * 0.72;
        ctx.fillStyle = (p.chargeEmbers && i % 3 === 0) ? SUS_BLACK : (i % 2 ? SUS_WHITE : SUS_LIGHT);
        ctx.beginPath(); ctx.arc(ex, ey, 2.5 + (1 - seed) * 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Helper: colossal arched purple feathered energy wing with layered feather scales & clawed upper wing-crest!
    const drawFeatherWing = (side, angOff = 0, isFront = false) => {
      const flap = Math.sin(time * 3.1 + (side < 0 ? 0 : 0.35)) * 0.045 + (p.wingBeat || 0);
      ctx.save();
      ctx.translate(sx + side * 16, sy + 14);
      ctx.scale(side, 1);
      ctx.rotate((-0.38 + flap + angOff) * (isFront ? 0.4 : 1));
      const wLen = 215 * spread;
      const wH = 128 * spread;
      // Outer feathered silhouette
      ctx.fillStyle = isFront ? "rgba(147,51,234,0.88)" : "rgba(185,131,255,0.84)";
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(wLen * 0.36, -wH * 0.82, wLen * 0.78, -wH * 0.94);
      ctx.lineTo(wLen, -wH * 0.68);
      // Serrated layered feather tips along trailing bottom arc
      ctx.lineTo(wLen * 0.9, -wH * 0.4);
      ctx.lineTo(wLen * 0.94, -wH * 0.2);
      ctx.lineTo(wLen * 0.76, -wH * 0.05);
      ctx.lineTo(wLen * 0.78, wH * 0.14);
      ctx.lineTo(wLen * 0.56, wH * 0.18);
      ctx.lineTo(wLen * 0.54, wH * 0.34);
      ctx.lineTo(wLen * 0.28, wH * 0.26);
      ctx.lineTo(0, wH * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Overlapping energy feather-scale shingle rows (distinct signature of refs 1, 2, 4, 5!)
      if (!isAfterimage) {
        ctx.strokeStyle = "rgba(250, 245, 255, 0.68)";
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 4; r++) {
          const frac = (r + 1) / 5;
          for (let c = 0; c < 6; c++) {
            const fx = wLen * (0.14 + c * 0.13);
            const fy = -wH * (0.58 - frac * 0.52) - c * (wH * 0.06);
            ctx.beginPath();
            ctx.moveTo(fx, fy); ctx.lineTo(fx + 14, fy + 10); ctx.lineTo(fx + 2, fy + 18);
            ctx.stroke();
          }
        }
      }

      // Distinctive small clawed hand-joint near upper outer wing crest (refs 1, 2, 4, 5!)
      const cx = wLen * 0.42, cy = -wH * 0.66;
      ctx.fillStyle = LIGHT; ctx.strokeStyle = OUT; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const ca of [-1.8, -1.35, -0.9]) {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ca) * 5, cy + Math.sin(ca) * 5);
        ctx.lineTo(cx + Math.cos(ca) * 20, cy + Math.sin(ca) * 20);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Helper: gigantic curved translucent violet-and-white chakra katana with flame-shaped tsuba handguard
    const drawSusanooKatana = (kx, ky, ang, amaterasu = false) => {
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(ang);
      // Wrapped hilt
      ctx.fillStyle = DEEP; ctx.strokeStyle = OUT; ctx.lineWidth = 2.2;
      ctx.fillRect(-30, -4.5, 32, 9); ctx.strokeRect(-30, -4.5, 32, 9);
      // Glowing purple flame-shaped handguard (tsuba)
      ctx.fillStyle = LIGHT; ctx.strokeStyle = MAIN; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(10, -8); ctx.lineTo(14, -14); ctx.lineTo(12, 0);
      ctx.lineTo(14, 14); ctx.lineTo(10, 8); ctx.lineTo(0, 16); ctx.lineTo(-4, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Long curved violet-and-white chakra blade
      ctx.fillStyle = amaterasu ? "#1e1b2e" : BODY;
      ctx.strokeStyle = amaterasu ? "#09090d" : MAIN;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(8, -6.5);
      ctx.quadraticCurveTo(96, -12, 168, -2);
      ctx.lineTo(176, 4);
      ctx.quadraticCurveTo(96, 8, 8, 6.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Crisp white cutting edge
      ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(96, -8.5, 166, 1); ctx.stroke();
      // Optional writhing jet-black Amaterasu flame wrap
      if (amaterasu && !isAfterimage) {
        ctx.fillStyle = SUS_BLACK;
        for (let i = 0; i < 6; i++) {
          const fx = 28 + i * 22;
          const fl = Math.sin(time * 22 + i) * 7;
          ctx.beginPath();
          ctx.moveTo(fx, -6); ctx.quadraticCurveTo(fx - 8, -22 + fl, fx + 8, -14); ctx.lineTo(fx + 10, -4); ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    };

    // Helper: colossal violet chakra bow (with optional jet-black Amaterasu flames OR cosmic Indra lightning arrow)
    const drawSusanooBow = (bx, by, drawAmt = 0.8, mode = "bow") => {
      const indra = mode === "indra";
      ctx.save();
      ctx.translate(bx, by);
      const bH = indra ? 142 : 112;
      // Curved bow limbs
      ctx.strokeStyle = indra ? "#e9d5ff" : MAIN;
      ctx.lineWidth = indra ? 13 : 10;
      ctx.beginPath();
      ctx.moveTo(-24, -bH);
      ctx.quadraticCurveTo(44, -bH * 0.42, 34, 0);
      ctx.quadraticCurveTo(44, bH * 0.42, -24, bH);
      ctx.stroke();
      ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 3.5; ctx.stroke();
      // Jet-black Amaterasu flame licks engulfing Kagutsuchi bow (ref 3!)
      if (!indra && !isAfterimage) {
        ctx.fillStyle = SUS_BLACK;
        for (let i = -3; i <= 3; i++) {
          const fy = i * 28;
          const fx = 28 - Math.abs(i) * 9;
          const flick = Math.sin(time * 24 + i * 1.4) * 8;
          ctx.beginPath();
          ctx.moveTo(fx, fy - 12); ctx.quadraticCurveTo(fx - 26 + flick, fy, fx, fy + 12); ctx.closePath(); ctx.fill();
        }
      }
      // Pulled bowstring
      const pullX = -18 - drawAmt * 62;
      ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-24, -bH); ctx.lineTo(pullX, 0); ctx.lineTo(-24, bH); ctx.stroke();
      // Arrow (black-flame Amaterasu OR blazing violet-white Indra's Arrow!)
      ctx.strokeStyle = indra ? "#ffffff" : SUS_BLACK;
      ctx.lineWidth = indra ? 9 : 8;
      ctx.beginPath(); ctx.moveTo(pullX, 0); ctx.lineTo(pullX + 148, 0); ctx.stroke();
      if (indra) {
        ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 3.2;
        const seed = Math.floor(time * 26);
        for (let i = 0; i < 4; i++) {
          const ax = pullX + 20 + i * 32;
          const j = Math.sin(seed + i * 2.3) * 18;
          ctx.beginPath(); ctx.moveTo(ax, 0); ctx.lineTo(ax + 16, j); ctx.lineTo(ax + 32, 0); ctx.stroke();
        }
      } else {
        ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(pullX, 0); ctx.lineTo(pullX + 144, 0); ctx.stroke();
      }
      // Arrowhead
      ctx.fillStyle = indra ? "#ffffff" : SUS_BLACK;
      ctx.strokeStyle = indra ? "#a855f7" : LIGHT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pullX + 162, 0); ctx.lineTo(pullX + 132, -11); ctx.lineTo(pullX + 138, 0); ctx.lineTo(pullX + 132, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    };

    // Behind-back giant feathered chakra wings (unless swept forward in Wing-Wall Guard!)
    if (!fallen && !p.wingShield) {
      drawFeatherWing(-1, -0.18, false);
      drawFeatherWing(1, -0.05, false);
    }

    // Samurai armored legs + thick shin guards + curved-toe samurai footwear (refs 2 & 4!)
    const drawLeg = (side) => {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      const lhx = hx + (side === "l" ? -18 : 18);
      ctx.strokeStyle = OUT; ctx.lineWidth = 32;
      ctx.beginPath(); ctx.moveTo(lhx, hy); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.strokeStyle = BODY; ctx.lineWidth = 25; ctx.stroke();
      // Flared armored samurai shin guard
      ctx.fillStyle = LIGHT; ctx.strokeStyle = OUT; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(kx - 14, ky - 2); ctx.lineTo(kx + 14, ky - 2);
      ctx.lineTo(fx + 16, fy - 12); ctx.lineTo(fx - 15, fy - 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Curved-toe samurai footwear (exact upturned toe from refs 2 & 4!)
      ctx.fillStyle = MAIN; ctx.strokeStyle = OUT; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy - 12); ctx.lineTo(fx + 16, fy - 8);
      ctx.quadraticCurveTo(fx + 30, fy - 8, fx + 32, fy - 16);
      ctx.lineTo(fx + 26, fy + 2); ctx.lineTo(fx - 14, fy + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    };

    // Armored samurai gauntlets with gripping hands
    const drawArm = (side) => {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const asx = sx + (side === "l" ? -26 : 26);
      ctx.strokeStyle = OUT; ctx.lineWidth = 28;
      ctx.beginPath(); ctx.moveTo(asx, sy + 6); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = BODY; ctx.lineWidth = 22; ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = LIGHT; ctx.lineWidth = 18; ctx.stroke();
      // Armored gauntlet cuff
      ctx.fillStyle = MAIN; ctx.strokeStyle = OUT; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ax, ay, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Weapon attachment
      if (side === "r" && p.swordMode === "dual") drawSusanooKatana(ax, ay, p.rSwordAng ?? -0.35, p.amaterasu);
      if (side === "l" && p.swordMode === "dual") drawSusanooKatana(ax, ay, p.lSwordAng ?? -2.45, p.amaterasu);
    };

    drawArm("l");
    drawLeg("l");
    drawLeg("r");

    // Pleated hakama-style waist skirt/armor (layered violet pleats!)
    ctx.fillStyle = LIGHT; ctx.strokeStyle = OUT; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(hx - 34, hy - 8); ctx.lineTo(hx + 34, hy - 8);
    ctx.lineTo(hx + 46, hy + 46); ctx.lineTo(hx - 46, hy + 46);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = MAIN; ctx.lineWidth = 2.0;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(hx + i * 9, hy - 6); ctx.lineTo(hx + i * 12, hy + 44); ctx.stroke();
    }

    // Samurai torso: overlapping crossed kimono robes + thick braided waist sash + grid-plate sode pauldrons
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.65);
    const tLen = Math.max(70, Math.hypot(sx - hx, sy - hy));
    ctx.fillStyle = BODY; ctx.strokeStyle = OUT; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-30, 0); ctx.lineTo(-42, -tLen); ctx.lineTo(42, -tLen); ctx.lineTo(30, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Overlapping crossed armored kimono lapels
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-26, -tLen + 4); ctx.lineTo(14, -18); ctx.moveTo(26, -tLen + 4); ctx.lineTo(-14, -18); ctx.stroke();
    // Thick braided/layered waist sash
    ctx.fillStyle = MAIN; ctx.strokeStyle = OUT; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(-38, -16, 76, 18, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-34, -7); ctx.lineTo(34, -7); ctx.stroke();
    // Grid-patterned samurai shoulder pauldrons (sode, refs 2 & 4!)
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 42, -tLen + 14);
      ctx.rotate(side * 0.25);
      ctx.fillStyle = LIGHT; ctx.strokeStyle = OUT; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-20, -14, 40, 44, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = DEEP; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-19, -2); ctx.lineTo(19, -2); ctx.moveTo(-19, 12); ctx.lineTo(19, 12);
      ctx.moveTo(-6, -13); ctx.lineTo(-6, 29); ctx.moveTo(6, -13); ctx.lineTo(6, 29);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Head: swept-back spiky violet crest, diamond forehead jewel, long-nosed Tengu mask w/ glowing red-orange eyes!
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    // Swept-back spiky chakra hair/crest
    ctx.fillStyle = BODY; ctx.strokeStyle = OUT; ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-22, -2); ctx.lineTo(-36, -14); ctx.lineTo(-24, -22); ctx.lineTo(-30, -42);
    ctx.lineTo(-14, -30); ctx.lineTo(-4, -48); ctx.lineTo(6, -30); ctx.lineTo(20, -44);
    ctx.lineTo(18, -24); ctx.lineTo(32, -20); ctx.lineTo(22, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Diamond forehead jewel
    ctx.fillStyle = SUS_WHITE; ctx.strokeStyle = MAIN; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(7, -23); ctx.lineTo(0, -12); ctx.lineTo(-7, -23); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Tengu warrior mask
    ctx.fillStyle = LIGHT; ctx.strokeStyle = OUT; ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-20, -12); ctx.quadraticCurveTo(0, -18, 22, -12);
    ctx.lineTo(24, 6); ctx.lineTo(14, 22); ctx.lineTo(0, 26); ctx.lineTo(-14, 22); ctx.lineTo(-22, 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Armored cheek plates
    ctx.fillStyle = MAIN;
    ctx.beginPath(); ctx.moveTo(-21, 0); ctx.lineTo(-10, 4); ctx.lineTo(-12, 16); ctx.lineTo(-20, 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(11, 4); ctx.lineTo(13, 16); ctx.lineTo(21, 10); ctx.closePath(); ctx.fill();
    // Glowing red-orange eyes
    ctx.fillStyle = "#ff5500"; ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-4, 0); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, -4); ctx.lineTo(5, 0); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Long protruding Tengu nose
    ctx.fillStyle = SUS_WHITE; ctx.strokeStyle = OUT; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(36, 4); ctx.lineTo(2, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Snarling jagged mouth slits
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, 13); ctx.lineTo(-8, 20); ctx.moveTo(-3, 15); ctx.lineTo(-2, 22);
    ctx.moveTo(5, 15); ctx.lineTo(4, 22); ctx.moveTo(11, 13); ctx.lineTo(9, 20);
    ctx.stroke();
    ctx.restore();

    drawArm("r");

    // Morphed giant chakra bow (Kagutsuchi Bow or Indra's Arrow bow!)
    if (p.swordMode === "bow" || p.swordMode === "indra") {
      drawSusanooBow(p.lHandX, p.lHandY, p.bowDraw || 0.85, p.swordMode);
    }

    // Broad violet crescent slash arc OR Twin-Blade X-Cross Slam!
    if (p.xCross > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.xCross * 0.92;
      ctx.strokeStyle = MAIN; ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(sx + 10, sy - 42); ctx.lineTo(sx + 190, sy + 128);
      ctx.moveTo(sx + 10, sy + 128); ctx.lineTo(sx + 190, sy - 42);
      ctx.stroke();
      ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 7;
      ctx.stroke();
      ctx.restore();
    } else if (p.slashArc > 0.2) {
      ctx.save();
      ctx.globalAlpha = p.slashArc * 0.9;
      ctx.strokeStyle = p.amaterasu ? SUS_BLACK : MAIN; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(sx + 48, sy + 32, 148, -0.95, 0.72); ctx.stroke();
      ctx.strokeStyle = SUS_WHITE; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(sx + 48, sy + 32, 150, -0.88, 0.65); ctx.stroke();
      ctx.restore();
    }

    // Front Armored Feathered Wing-Wall Shield (when blocking!)
    if (p.wingShield && !fallen && !isAfterimage) {
      ctx.save();
      ctx.strokeStyle = "rgba(243,232,255,0.68)"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(sx + 24, hy - 34, 128, -0.85, 0.75); ctx.stroke();
      ctx.restore();
      drawFeatherWing(1, 0.55, true);
      drawFeatherWing(1, 0.92, true);
    }

    ctx.restore();
    return true;
  }

  function draw(ctx, f, p, time, scale) {
    if ((f.stage || 0) === 1) return drawCM2(ctx, f, p, time, scale);
    if ((f.stage || 0) === 2) return window.SusanooArt && !SusanooArt.isLegacy()
      ? SusanooArt.draw(ctx, f, p, time, scale)
      : drawSusanooLegacy(ctx, f, p, time, scale);
    const stage = f.stage || 0;
    const isAfterimage = !!f._afterimage;
    const skinTone = f.flashTimer > 0 ? "#fff4cf" : SKIN;
    const { hipX: hx, hipY: hy, shoulderX: sx, shoulderY: sy } = p;
    const s = p.sasuke || { gx: hx - 6, gy: hy - 8, ang: -0.35, drawn: 0, chidori: false, violet: false, steelArc: 0 };
    const wave = Math.sin(time * 6 + (f.slot || 0)) * 3.2;
    const fallen = f.state === "ko";
    const vxLag = clamp(-(f.vx || 0) * 0.03 * (f.facing || 1), -12, 12);

    ctx.save();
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

    // Subtle dark-violet / cyan chakra sparks drifting gently in idle
    if (!fallen && !isAfterimage) {
      for (let i = 0; i < 4; i++) {
        const seed = (time * 0.85 + i * 0.27) % 1;
        const ex = sx + Math.sin(time * 2.6 + i * 2.2) * 24;
        const ey = (hy + 12) - seed * 108;
        ctx.fillStyle = i % 2 === 0 ? "rgba(96,165,250,0.52)" : "rgba(168,85,247,0.48)";
        ctx.globalAlpha = 1 - seed;
        ctx.beginPath(); ctx.arc(ex, ey, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Rear matte-black Kusanagi scabbard strapped diagonally across lower back inside rope belt
    ctx.save();
    ctx.translate(hx - 4, hy - 8);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.65 + 2.48);
    ctx.fillStyle = "#161620"; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
    ctx.fillRect(-10, -3.2, 82, 6.4); ctx.strokeRect(-10, -3.2, 82, 6.4);
    ctx.restore();

    function arm(side) {
      const ex = p[side + "ElbowX"], ey = p[side + "ElbowY"];
      const ax = p[side + "HandX"], ay = p[side + "HandY"];
      const bsx = sx + (side === "l" ? -7 : 7);
      // Bare upper arm / bicep skin
      line(bsx, sy + 2, ex, ey, 8.6, skinTone, 1.3);
      // Slightly wider flared short slate-grey shirt sleeve
      line(bsx, sy + 2, mix(bsx, ex, 0.56), mix(sy + 2, ey, 0.56), 12.6, SHIRT, 1.25);
      // Matte dark charcoal forearm/wrist guard (leaves elbow & bicep bare!)
      line(mix(ex, ax, 0.24), mix(ey, ay, 0.24), ax, ay, 8.4, GUARD, 1.3);
      ctx.beginPath(); ctx.arc(ax, ay, 4.3, 0, Math.PI * 2);
      ctx.fillStyle = skinTone; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = INK; ctx.stroke();
    }

    arm("l");

    // Legs: dark navy/charcoal mid-calf pants tucked into olive-grey shin wraps & open-toe sandals
    function leg(side) {
      const kx = p[side + "KneeX"], ky = p[side + "KneeY"];
      const fx = p[side + "FootX"], fy = p[side + "FootY"];
      line(hx + (side === "l" ? -4 : 4), hy, kx, ky, 12.2, PANTS, 1.35);
      const calfX = mix(kx, fx, 0.34), calfY = mix(ky, fy, 0.34);
      line(kx, ky, calfX, calfY, 11.4, PANTS, 1.3);
      line(calfX, calfY, fx, fy - 4.5, 9.4, WRAP, 1.25);
      // Open-toe shinobi sandal showing skin toes
      ctx.fillStyle = "#2b292e"; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy - 4); ctx.lineTo(fx + 9.5, fy - 2.8); ctx.lineTo(fx + 10.5, fy + 1.8); ctx.lineTo(fx - 5.5, fy + 1.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = skinTone;
      ctx.beginPath(); ctx.roundRect(fx + 6.5, fy - 2.3, 3.8, 2.6, 0.7); ctx.fill();
    }
    leg("l"); leg("r");

    // Layered dark slate-blue waist cloth wrapping tightly around hips & draping over thighs
    path(`M${hx - 13} ${hy - 5} L${hx + 13} ${hy - 5} L${hx + 20 + vxLag * 0.4 + wave * 0.35} ${hy + 30} Q${hx + 4} ${hy + 38} ${hx - 6} ${hy + 29} Q${hx - 14} ${hy + 38} ${hx - 23 + vxLag * 0.5 - wave * 0.35} ${hy + 28}Z`, SKIRT_DARK, INK, 1.4);
    path(`M${hx - 12} ${hy - 4} L${hx + 12} ${hy - 4} L${hx + 17 + vxLag * 0.35 + wave * 0.28} ${hy + 25} Q${hx} ${hy + 31} ${hx - 19 + vxLag * 0.4 - wave * 0.28} ${hy + 24}Z`, SKIRT, INK, 1.35);

    // Medium slate-grey short-sleeve zip tunic + high popped collar + Uchiha crest on rear shoulder/back
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.atan2(sx - hx, hy - sy) * 0.85);
    const tLen = Math.max(30, Math.hypot(sx - hx, sy - hy));
    // Torso tunic body
    ctx.fillStyle = SHIRT; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-11.5, -tLen - 1, 23, tLen + 2, 3); ctx.fill(); ctx.stroke();
    // Side cel-shade fold
    path(`M-10.8 ${-tLen} L-5.2 ${-tLen} L-5.2 -1 L-10.8 -1Z`, SHIRT_DARK, null);
    // Open V-neck skin hint + crisp vertical center zipper line
    path(`M-2.2 ${-tLen} L1.6 ${-tLen + 8.5} L4.6 ${-tLen} Z`, skinTone, INK, 0.8);
    line(1.6, -tLen + 8.5, 1.6, -1, 1.5, "#e5e7eb", 0);

    // Iconic red-and-white Uchiha fan crest positioned visibly on upper back/rear shoulder panel
    drawUchihaCrest(ctx, -6.5, -tLen + 11, 0.88);

    // Thick twisted braided purple rope belt (shimenawa) with diagonal twist marks, front knot & swaying rope tails
    path("M-14.5 -7 Q0 -1 14.5 -7 L14.5 3.5 Q0 9.5 -14.5 3.5Z", ROPE, INK, 1.45);
    for (let i = -9; i <= 9; i += 4.5) {
      ctx.strokeStyle = ROPE_HI; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(i - 2, -4.5); ctx.lineTo(i + 2, 4); ctx.stroke();
    }
    // Chunky front-side knot + twin braided rope ends with sway physics
    path("M-3.5 -3.5 Q4 -10 8.5 1.5 Q2.5 8.5 -3.5 -3.5Z", ROPE, INK, 1.3);
    path(`M1 2.5 Q-2 15 ${-6 + vxLag * 0.5 + wave * 0.45} 29 L${-1 + vxLag * 0.5 + wave * 0.45} 30 Q4 16 5 3.5Z`, ROPE, INK, 1.25);
    path(`M5 1.5 Q10 14 ${11 + vxLag * 0.4 - wave * 0.35} 26 L${15.5 + vxLag * 0.4 - wave * 0.35} 26 Q14 13 9 1.5Z`, ROPE, INK, 1.25);
    ctx.restore();

    // Tall rigid upturned medium slate-grey popped collar wrapping lower neck/chin line
    path(`M${sx - 13.5} ${sy - 13} L${sx - 10} ${sy + 2.5} L${sx + 10} ${sy + 2.5} L${sx + 13.5} ${sy - 13} L${sx + 7.5} ${sy - 7.5} L${sx - 7.5} ${sy - 7.5}Z`, SHIRT, INK, 1.4);
    path(`M${sx - 11.5} ${sy - 11} L${sx - 8} ${sy - 5} L${sx + 8} ${sy - 5} L${sx + 11.5} ${sy - 11}`, null, "#c8ccd6", 1.0);

    // Head with War Arc eyes (red Sharingan + purple Rinnegan) & symmetrical blue-black spiky hair
    line(sx, sy, p.headX, p.headY, 8.2, skinTone, 1.1);
    ctx.save();
    ctx.translate(p.headX, p.headY);
    if (fallen) ctx.rotate(-1.35);
    headLayers(skinTone).forEach(([d, fill, s, w]) => path(d, fill, s, w));
    ctx.restore();

    // Sleek white-blue metallic steel slash arc during normal Kusanagi combo
    if (s.steelArc > 0.2 && !s.chidori && !s.violet && !isAfterimage) {
      ctx.save();
      ctx.globalAlpha = s.steelArc * 0.85;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 16, 48, -0.9, 0.78); ctx.stroke();
      ctx.strokeStyle = "#f0f9ff"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(sx + 22, sy + 16, 49, -0.82, 0.72); ctx.stroke();
      ctx.restore();
    }

    // Kusanagi sword (drawn metallic silver-white straight blade)
    drawKusanagi(ctx, s.gx, s.gy, s.ang, s.drawn, s.violet, time);

    arm("r");

    // Distinct Lightning Attack VFX: electric cyan-blue Chidori OR deep-violet Purple Chidori
    if (s.chidori && !isAfterimage) {
      drawChidoriBlue(ctx, p.rHandX + 6, p.rHandY, 17, time, 8);
    } else if (s.violet && s.move?.pose === "amaterasu" && !isAfterimage) {
      drawPurpleChidori(ctx, p.rHandX + 12, p.rHandY, 19, time, 11);
    }
    if (f.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.4;
      line(sx, sy, hx, hy, 22, "#fff5db", 0);
      ctx.restore();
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
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b0718");
    bg.addColorStop(0.55, "#3b0764");
    bg.addColorStop(1, "#12061c");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h * 0.56);
    const s = Math.min(w / 680, h / 360);
    ctx.scale(s * actor.facing, s);

    // Translucent giant violet Susanoo rib-cage + greatsword lance thrust
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(-70, -10 + i * 24, 96, 36, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.restore();
    if (drive > 0.05) {
      ctx.fillStyle = "#e9d5ff"; ctx.strokeStyle = SUSANOO; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-60, -12); ctx.lineTo(-60 + 340 * drive, -4); ctx.lineTo(-60 + 360 * drive, 2); ctx.lineTo(-60, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ctx.scale(1.65, 1.65);
    draw(ctx, { ...target, x: 96 + hit * 70, y: 68 - hit * 28, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit * 0.3 }, time, { noShadow: true });
    draw(ctx, { ...actor, x: -72 + drive * 38, y: 68, facing: 1, stage: 0, kusanagiDrawn: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });
    if (hit > 0) {
      drawSkyLightningBolt(ctx, 98, -145, 72, time, 1 - hit * 0.55);
    }
    ctx.restore();

    ctx.font = `italic 900 ${Math.round(h * 0.064)}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.fillStyle = "#e9d5ff";
    ctx.fillText(move.name.toUpperCase(), w / 2, h * 0.92);
    ctx.restore();
  }

  // CM2 Ultimate: Twin-Wing Giant Chidori cinematic (~3.6s / 216 ticks at 60 Hz)
  function cinematicCM2(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const grow = clamp((t - 36) / (track.release - 36));
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 26) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#050509");
    bg.addColorStop(0.5, "#151224");
    bg.addColorStop(1, "#0b0812");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit * actor.facing, sFit);
    ctx.translate(phase * 14 * Math.sin(t * 19), phase * 10 * Math.cos(t * 13));

    // Dark violet/white horizontal lightning speed streaks
    ctx.strokeStyle = t >= track.release ? "rgba(224,242,254,0.28)" : "rgba(168,85,247,0.22)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 14; i++) {
      const yL = -210 + i * 32 + ((t * 5) % 32);
      ctx.beginPath(); ctx.moveTo(-460, yL); ctx.lineTo(460, yL); ctx.stroke();
    }

    // Draw target on right & CM2 Sasuke driving forward slamming Twin-Wing Giant Chidori!
    const ax = mix(-195, 42, drive);
    const ay = mix(64, 84, drive);
    drawWorldFighter(ctx, { ...target, x: 185 + hit * 3.5, y: 92 - hit * 1.4, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit / 60 }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 1, x: ax, y: ay, facing: 1, state: "ult", shotPose: { drive, hit } }, time, { noShadow: true });

    // Colossal Twin-Wing Giant Chidori held & slammed between both giant hand-wings!
    const cx = ax + 112;
    const cy = ay - 62;
    const r = mix(24, 68, grow);
    drawOnyxChidori(ctx, cx, cy, r, time * 1.2, 14, true);

    // Phase 1 (0..46): Full-bleed slanted anime cut-in eye banner ON TOP flashing nose-mark & crimson 3-tomoe Sharingan!
    if (t < 46) {
      const a = Math.min(1, Math.sin((t / 46) * Math.PI) * 1.65);
      ctx.save();
      ctx.scale(actor.facing, 1);
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(-470, -134); ctx.lineTo(470, -168); ctx.lineTo(470, 12); ctx.lineTo(-470, 46);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      ctx.rotate(-0.036);
      const cg = ctx.createLinearGradient(-460, -80, 460, -80);
      cg.addColorStop(0, "#07060b");
      cg.addColorStop(0.24, "#241932");
      cg.addColorStop(0.38, CM2_SKIN);
      cg.addColorStop(0.62, CM2_SKIN);
      cg.addColorStop(0.76, "#241932");
      cg.addColorStop(1, "#07060b");
      ctx.fillStyle = cg; ctx.fillRect(-490, -190, 980, 260);
      // Dark-blue wild hair side lock silhouettes
      ctx.fillStyle = CM2_HAIR;
      ctx.beginPath(); ctx.moveTo(-250, -180); ctx.lineTo(-175, -180); ctx.lineTo(-195, 50); ctx.lineTo(-270, 50); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(250, -180); ctx.lineTo(175, -180); ctx.lineTo(195, 50); ctx.lineTo(270, 50); ctx.closePath(); ctx.fill();
      ctx.translate(0, -56);
      // Intense brows
      ctx.strokeStyle = INK; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-152, -32); ctx.lineTo(-44, -10); ctx.moveTo(44, -10); ctx.lineTo(152, -32); ctx.stroke();
      // Pitch-black sclera + glowing crimson-red 3-tomoe Sharingan eyes
      for (const ex of [-96, 96]) {
        ctx.fillStyle = "#09090d"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(ex, 0, 44, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const eg = ctx.createRadialGradient(ex, 0, 4, ex, 0, 24);
        eg.addColorStop(0, "#ef4444"); eg.addColorStop(1, "#991b1b");
        ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, 0, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#09090d"; ctx.beginPath(); ctx.arc(ex, 0, 6, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 3; k++) {
          const ta = time * 4 + k * (Math.PI * 2 / 3);
          ctx.beginPath(); ctx.arc(ex + Math.cos(ta) * 12, Math.sin(ta) * 12, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Bold black 4-point star/cross marking across nose bridge!
      ctx.fillStyle = "#08070b";
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(14, 4); ctx.lineTo(66, 18); ctx.lineTo(16, 28);
      ctx.lineTo(0, 50); ctx.lineTo(-16, 28); ctx.lineTo(-66, 18); ctx.lineTo(-14, 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-470, -134); ctx.lineTo(470, -168); ctx.moveTo(-470, 46); ctx.lineTo(470, 12); ctx.stroke();
      ctx.strokeStyle = "#09090d"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-470, -139); ctx.lineTo(470, -173); ctx.moveTo(-470, 51); ctx.lineTo(470, 17); ctx.stroke();
      ctx.restore();
    }

    // Impact: massive radial black/white/cyan lightning shockwave & flying rock debris
    if (phase > 0) {
      ctx.strokeStyle = "#09090d"; ctx.lineWidth = 14 * phase;
      ctx.beginPath(); ctx.arc(172, 22, 54 + hit * 15, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 7 * phase;
      ctx.beginPath(); ctx.arc(172, 22, 38 + hit * 18, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4.5 * phase;
      ctx.beginPath(); ctx.arc(172, 22, 24 + hit * 21, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const dx = 172 + Math.cos(i * 0.8 + hit * 0.05) * (60 + hit * 10);
        const dy = 22 + Math.sin(i * 0.8) * (40 + hit * 7);
        ctx.fillStyle = "#1c1917"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 14, dy - 8); ctx.lineTo(dx + 18, dy + 9); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }

    ctx.scale(actor.facing, 1);
    ctx.textAlign = "center";
    ctx.font = "italic 950 28px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#09090d"; ctx.fillStyle = "#e0f2fe";
    ctx.strokeText(move.name.toUpperCase(), 0, 184);
    ctx.fillText(move.name.toUpperCase(), 0, 184);
    ctx.restore();
  }

  // Complete Body Susanoo Ultimate: Indra's Arrow cinematic (~3.6s / 216 ticks at 60 Hz)
  function cinematicSusanoo(ctx, w, h, world, drawWorldFighter) {
    const { actor, target, track, move, tick: t } = world.shot;
    const charge = clamp((t - 24) / (track.release - 24));
    const drive = clamp((t - track.release) / (track.impact - track.release));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 28) * (t >= track.impact ? 1 : 0);
    const exit = clamp((t - track.return) / (track.ticks - track.return));
    const time = world.time + t / 60;

    ctx.save();
    ctx.globalAlpha = t >= track.return ? (1 - exit) : 1;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#05020f");
    bg.addColorStop(0.5, "#240b4c");
    bg.addColorStop(1, "#5b21b6");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2);
    const sFit = Math.min(w / 880, h / 460);
    ctx.scale(sFit * actor.facing, sFit);
    if (t >= track.release || phase > 0) {
      ctx.translate(Math.sin(t * 23) * (phase > 0 ? 14 * phase : 6), Math.cos(t * 19) * (phase > 0 ? 10 * phase : 4));
    }

    // Storm clouds & crackling violet lightning bolts across sky
    ctx.strokeStyle = "rgba(216,180,254,0.45)"; ctx.lineWidth = 3;
    const seed = Math.floor(time * 18);
    for (let i = 0; i < 6; i++) {
      const lx = -380 + i * 150 + Math.sin(seed + i) * 28;
      ctx.beginPath(); ctx.moveTo(lx, -230); ctx.lineTo(lx - 24, -120); ctx.lineTo(lx + 18, -20); ctx.stroke();
    }

    // Draw target on right & soaring Perfect Susanoo drawing Indra's Arrow on left!
    drawWorldFighter(ctx, { ...target, x: 258 + hit * 3, y: 122 - hit * 1.2, facing: -1, state: hit > 0 ? "hitstun" : "idle", stateTime: hit / 60 }, time, { noShadow: true });
    drawWorldFighter(ctx, { ...actor, stage: 2, x: -245, y: 138 - charge * 18, facing: 1, state: "ult", shotPose: { charge, drive, hit } }, time, { noShadow: true });

    // Phase 3: Blinding screen-splitting cosmic lightning arrow streaking across arena
    if (t >= track.release) {
      const ax = mix(-80, 258, drive);
      const ay = mix(-28, 36, drive);
      if (window.SusanooArt && !SusanooArt.isLegacy()) {
        SusanooArt.flightArrow(ctx, ax, ay, time);
      } else {
      ctx.strokeStyle = "rgba(168,85,247,0.85)"; ctx.lineWidth = 44;
      ctx.beginPath(); ctx.moveTo(-110, -34); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = "#f5f3ff"; ctx.lineWidth = 14; ctx.stroke();
      // Spiraling electric shockwave rings around arrow shaft
      ctx.strokeStyle = "#e9d5ff"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(ax - 70, ay - 8, 18, 62, 0.16, 0, Math.PI * 2); ctx.stroke();
      // Blazing arrowhead
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#9333ea"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ax + 44, ay + 6); ctx.lineTo(ax - 18, ay - 24); ctx.lineTo(ax - 4, ay); ctx.lineTo(ax - 22, ay + 22); ctx.closePath();
      ctx.fill(); ctx.stroke();
      }
    }

    // Phase 4: Massive violet-white detonation & shattering rock debris
    if (phase > 0) {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 12 * phase;
      ctx.beginPath(); ctx.arc(258, 36, 54 + hit * 16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 8 * phase;
      ctx.beginPath(); ctx.arc(258, 36, 36 + hit * 22, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const dx = 258 + Math.cos(i * 0.65) * (62 + hit * 12);
        const dy = 36 + Math.sin(i * 0.65) * (44 + hit * 9);
        ctx.fillStyle = "#1e1b2e"; ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 14, dy - 9); ctx.lineTo(dx + 18, dy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }

    ctx.scale(actor.facing, 1);
    ctx.textAlign = "center";
    ctx.font = "italic 950 28px system-ui";
    ctx.lineWidth = 7; ctx.strokeStyle = "#05020f"; ctx.fillStyle = "#e9d5ff";
    ctx.strokeText(move.name.toUpperCase(), 0, 186);
    ctx.fillText(move.name.toUpperCase(), 0, 186);
    ctx.restore();
  }

  return { pose, advance, draw, portrait, cinematic, cinematicCM2, cinematicSusanoo, drawChidoriBlue, drawOnyxChidori, drawPurpleChidori, drawSkyLightningBolt };
})();
