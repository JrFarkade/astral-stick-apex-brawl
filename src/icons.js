// Consistent circular SVG action icons for desktop & mobile HUD buttons + Fighter Studio
window.ActionIcons = (() => {
  const badge = (content) => (a,b) => `<circle cx="16" cy="16" r="14.5" fill="#220e21" stroke="${b}" stroke-width="2"/><g stroke-linecap="round" stroke-linejoin="round" stroke="${a}" stroke-width="2" fill="none">${content}</g>`;
  const PATHS = {
    katana: badge('<path d="M7 25L22 7 26 5 24 11 11 22M6 17L15 25"/>'),
    reed: badge('<path d="M4 23Q21 20 26 6Q26 24 4 23M6 12H15M4 16H11"/>'),
    split: badge('<path d="M6 6Q22 13 26 26L6 6M6 26Q13 11 26 6L6 26"/>'),
    mill: badge('<path d="M6 19A11 11 0 1 1 16 27Q5 18 14 11Q24 9 20 18L16 16"/>'),
    eclipse: badge('<path d="M8 22A10 10 0 1 1 24 22M6 11L13 26M16 6V27M26 11L19 26"/>'),
    spring: badge('<path d="M7 24L12 18 8 13 13 8 21 8 25 14 20 21 15 20 12 25" fill="#ffd386"/><path d="M13 10v4m4-4v4m4-4v4M9 14l7 3" stroke="#431225"/>'),
    jetline: badge('<path d="M5 12h13M8 16h9M6 20h12"/><path d="M14 12l5-3 6 3 1 6-5 4-7-3Z" fill="#ffe099"/><path d="M19 13v3m3-3v3" stroke="#421326"/>'),
    winch: badge('<path d="M6 18Q9 28 21 22L25 10M9 21Q17 23 20 11"/><path d="M12 11L21 5 26 15 20 12Z" fill="#fff1b0" stroke="#ffde81"/>'),
    squall: badge('<path d="M6 19l6-11m-1 15 7-12m-2 15 7-12"/><g fill="#ffe9ae"><circle cx="11" cy="10" r="4"/><circle cx="18" cy="14" r="4"/><circle cx="22" cy="21" r="4"/></g>'),
    horizon: badge('<path fill="#ffce53" stroke="#ffc478" d="M4 15l8-2-2-7 7 5 7-5-2 8 6 4-8 1-3 8-4-8Z"/><path fill="#240f24" d="M9 14l4-5 8 1 2 6-5 7-6-3Z"/><path stroke="#fff" d="M13 13l5 1"/>'),
    attack: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c2}" stroke-width="2"/>
      <path d="M9 17 L13 11 L21 11 L24 16 L21 22 L12 22 Z" fill="${c2}" stroke="${c1}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M13 14 L21 14 M13 17.5 L20 17.5 M10 21 L7 25" stroke="${c1}" stroke-width="1.8" stroke-linecap="round"/>`,
    dash: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M5 12 L13 12 M4 17 L11 17 M7 22 L14 22" stroke="${c1}" stroke-width="2" stroke-linecap="round"/>
      <path d="M13 9 L24 16 L13 23 L16 16 Z" fill="${c2}" stroke="${c1}" stroke-width="1.2" stroke-linejoin="round"/>`,
    block: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M16 6 L25 10 L23 19 L16 26 L9 19 L7 10 Z" fill="${c1}" fill-opacity="0.32" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 9 L16 22" stroke="${c2}" stroke-width="1.8" stroke-linecap="round"/>`,
    charge: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c2}" stroke-width="2"/>
      <path d="M16 5 L18.5 11 L25 10 L20 15 L23 22 L16 19 L9 22 L12 15 L7 10 L13.5 11 Z" fill="${c1}" fill-opacity="0.55" stroke="${c2}" stroke-width="1.3"/>
      <circle cx="16" cy="14" r="3" fill="${c2}"/>
      <path d="M12 24 Q16 18 20 24" stroke="${c2}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    evolve: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.9)" stroke="#ffd166" stroke-width="2.2"/>
      <path d="M16 4 L19 11 L27 12 L21 17 L23 25 L16 20 L9 25 L11 17 L5 12 L13 11 Z" fill="${c2}" stroke="${c1}" stroke-width="1.4"/>`,
    slash_h: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M6 21 Q15 7 26 10 Q18 17 8 24 Z" fill="${c2}" stroke="${c1}" stroke-width="1.4"/>`,
    slash_arc: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M7 22 A11 11 0 0 1 24 8" stroke="${c2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M11 24 A9 9 0 0 1 25 13" stroke="${c1}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    dash_strike: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M4 16 L20 16 M15 9 L26 16 L15 23" stroke="${c2}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5 11 L12 11 M5 21 L12 21" stroke="${c1}" stroke-width="1.8" stroke-linecap="round"/>`,
    orb: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <circle cx="16" cy="16" r="8" fill="${c1}" fill-opacity="0.72"/>
      <circle cx="16" cy="16" r="4.5" fill="${c2}"/>
      <path d="M6 16 A10 10 0 0 1 16 6" stroke="${c2}" stroke-width="1.5" fill="none"/>`,
    wave: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M11 7 Q22 16 11 25 Q16 16 11 7 Z" fill="${c2}" stroke="${c1}" stroke-width="1.4"/>
      <path d="M18 9 Q25 16 18 23" stroke="${c1}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    fan: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M7 16 L25 8 M7 16 L26 16 M7 16 L25 24" stroke="${c2}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="8" cy="16" r="2.8" fill="${c1}"/>`,
    boomerang: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M10 23 A9 9 0 1 1 24 16" stroke="${c2}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M12 20 A6 6 0 1 1 21 15" stroke="${c1}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
    barrage: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M6 10 L21 10 M8 16 L24 16 M6 22 L21 22" stroke="${c2}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="22" cy="10" r="2" fill="${c1}"/><circle cx="25" cy="16" r="2" fill="${c1}"/><circle cx="22" cy="22" r="2" fill="${c1}"/>`,
    shockwave: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <ellipse cx="16" cy="21" rx="10" ry="3.8" stroke="${c1}" stroke-width="2" fill="none"/>
      <path d="M16 6 L16 20 M10 14 L16 20 L22 14" stroke="${c2}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    beam: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.9)" stroke="#ffd166" stroke-width="2.2"/>
      <rect x="4" y="11" width="24" height="10" rx="5" fill="${c1}" fill-opacity="0.85"/>
      <rect x="4" y="13.8" width="24" height="4.4" rx="2.2" fill="${c2}"/>`,
    blink_pillar: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.9)" stroke="#ffd166" stroke-width="2.2"/>
      <rect x="12" y="4" width="8" height="24" rx="2" fill="${c1}"/>
      <rect x="14.5" y="4" width="3" height="24" fill="${c2}"/>
      <ellipse cx="16" cy="24" rx="9" ry="2.8" stroke="${c2}" stroke-width="1.6" fill="none"/>`,
    nova: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.9)" stroke="#ffd166" stroke-width="2.2"/>
      <circle cx="16" cy="16" r="10" stroke="${c1}" stroke-width="2.2" fill="none"/>
      <path d="M16 4 L18.5 13 L28 16 L18.5 19 L16 28 L13.5 19 L4 16 L13.5 13 Z" fill="${c2}"/>`,
    slash_storm: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.9)" stroke="#ffd166" stroke-width="2.2"/>
      <path d="M7 10 Q16 16 25 22 M25 10 Q16 16 7 22 M16 5 L16 27" stroke="${c2}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="4" fill="${c1}"/>`,
    kick: (c1, c2) => `
      <circle cx="16" cy="16" r="14" fill="rgba(10,14,24,0.86)" stroke="${c1}" stroke-width="2"/>
      <path d="M7 22 L22 9" stroke="${c2}" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="22" cy="9" r="3.6" fill="${c1}"/>`,
  };

  function render(presetOrSpec, colors, size = 32) {
    const preset = typeof presetOrSpec === "string"
      ? presetOrSpec
      : (presetOrSpec && presetOrSpec.preset) || "orb";
    const c1 = (colors && colors.primary) || "#38bdf8";
    const c2 = (colors && colors.secondary) || "#ffffff";
    const fn = PATHS[preset] || PATHS.orb;
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">${fn(c1, c2)}</svg>`;
  }

  return {
    render,
    presets: () => Object.keys(PATHS),
  };
})();
