// Consistent circular SVG action icons for desktop & mobile HUD buttons + Fighter Studio
window.ActionIcons = (() => {
  const badge = (content) => (a,b) => `<circle cx="16" cy="16" r="14.5" fill="#220e21" stroke="${b}" stroke-width="2"/><g stroke-linecap="round" stroke-linejoin="round" stroke="${a}" stroke-width="2" fill="none">${content}</g>`;
  const PATHS = {
    crocodile_normal: badge('<path d="M4 24Q16 22 27 8Q21 25 4 24"/>'),
    crocodile_s1: badge('<path d="M7 16Q27 8 24 19Q20 25 11 21"/>'),
    crocodile_s2: badge('<path d="M5 22L13 15 16 22 22 12 27 18"/>'),
    crocodile_s3: badge('<path d="M4 24L10 11 15 23 22 8 28 23"/>'),
    doffy_normal: badge('<path d="M5 7L26 23M5 12L25 25M8 5L28 18"/>'),
    doffy_s1: badge('<path d="M4 23Q14 3 28 10Q16 12 9 25"/>'),
    doffy_s2: badge('<path d="M8 24L12 9 20 8 25 24M8 17H24"/>'),
    doffy_s3: badge('<path d="M5 25L10 6 22 6 27 25M8 15H24M7 21H25"/>'),
    ace_normal: badge('<path d="M5 9L20 12M4 16L23 18M7 24L19 24"/>'),
    ace_s1: badge('<path d="M8 23L6 13 12 9 23 10 27 18 22 25Z"/>'),
    ace_s2: badge('<path d="M5 25L18 6M12 26L26 8"/>'),
    ace_s3: badge('<path d="M16 4Q28 9 27 20Q20 30 9 26Q2 17 8 10Z"/>'),
    blackbeard_normal: badge('<path d="M16 5Q31 13 22 24Q8 29 7 17Q9 8 19 12L17 20"/>'),
    blackbeard_s1: badge('<path d="M4 23Q16 13 28 23M8 18Q16 9 24 18"/>'),
    blackbeard_s2: badge('<path d="M5 16L13 12 16 5 20 14 27 19 17 22 10 27Z"/>'),
    blackbeard_s3: badge('<path d="M5 9L25 25M5 24L25 8M16 4V28"/>'),
    garp_normal: badge('<path d="M7 20L8 12 14 8 24 11 26 19 18 25Z"/>'),
    garp_s1: badge('<path d="M4 23L16 25 27 20M16 6V19M10 13L16 20 22 13"/>'),
    garp_s2: badge('<path d="M5 24Q16 10 27 24M8 18Q16 7 24 18"/>'),
    garp_s3: badge('<path d="M3 24Q16 4 29 24M7 24Q16 11 25 24M13 6L19 11"/>'),
    kaido_normal: badge('<path d="M5 23L25 8M12 19L11 12 17 16 18 8 24 12"/>'),
    kaido_s1: badge('<path d="M4 20Q12 9 26 10L21 16 27 19 9 24Z"/>'),
    kaido_s2: badge('<path d="M5 25Q24 26 23 10Q17 5 8 11M10 17L18 19"/>'),
    kaido_s3: badge('<path d="M5 22Q4 8 15 7Q29 4 26 18Q24 26 12 25M9 11L5 5M19 9L23 4"/>'),
    bigmom_normal: badge('<path d="M16 4L18 10 25 9 23 16 28 21 20 22 16 28 12 23 5 22 8 15 5 10 13 11Z"/>'),
    bigmom_s1: badge('<path d="M5 20Q3 11 12 12Q17 4 23 12Q30 12 27 20ZM15 19L12 25 20 23"/>'),
    bigmom_s2: badge('<path d="M5 25L22 8 26 5 24 13 9 26M7 17L16 25"/>'),
    bigmom_s3: badge('<path d="M4 24L13 13 17 18 26 5M8 9L13 13 9 18"/>'),
    mihawk_normal: badge('<path d="M4 24Q17 24 27 7M8 17L14 24"/>'),
    mihawk_s1: badge('<path d="M4 24Q23 26 27 6Q20 16 4 24"/>'),
    mihawk_s2: badge('<path d="M4 23L27 9M5 18L27 6M7 27L27 13"/>'),
    mihawk_s3: badge('<path d="M3 22Q20 27 29 4Q18 15 3 22"/>'),
    rocks_normal: badge('<path d="M4 23L26 7 16 20 9 26M6 17L15 25"/>'),
    rocks_s1: badge('<path d="M4 14L12 10 16 17 21 6 27 13"/>'),
    rocks_s2: badge('<path d="M4 25L11 17 16 22 21 12 28 14"/>'),
    rocks_s3: badge('<path d="M5 25L14 8 17 16 26 5 23 20 14 27Z"/>'),
    crocodile_ult: badge('<path d="M4 24L10 11 15 23 22 8 28 23"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    doffy_ult: badge('<path d="M5 25L10 6 22 6 27 25M8 15H24M7 21H25"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    ace_ult: badge('<path d="M16 4Q28 9 27 20Q20 30 9 26Q2 17 8 10Z"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    blackbeard_ult: badge('<path d="M5 9L25 25M5 24L25 8M16 4V28"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    garp_ult: badge('<path d="M3 24Q16 4 29 24M7 24Q16 11 25 24M13 6L19 11"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    kaido_ult: badge('<path d="M5 22Q4 8 15 7Q29 4 26 18Q24 26 12 25M9 11L5 5M19 9L23 4"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    bigmom_ult: badge('<path d="M4 24L13 13 17 18 26 5M8 9L13 13 9 18"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    mihawk_ult: badge('<path d="M3 22Q20 27 29 4Q18 15 3 22"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    rocks_ult: badge('<path d="M5 25L14 8 17 16 26 5 23 20 14 27Z"/><circle cx="16" cy="16" r="13" opacity=".45"/>'),
    law_edge: badge('<path d="M5 26L25 6M6 18L14 26M11 17L23 6"/>'),
    law_injection: badge('<path d="M4 17H25L18 13M25 17L18 21"/>'),
    law_room: badge('<path d="M4 16A12 12 0 1 0 28 16A12 12 0 1 0 4 16M16 4V28M4 16H28"/>'),
    law_gamma: badge('<path d="M10 25L17 5 15 17 23 9 18 26"/>'),
    law_puncture: badge('<path d="M4 24L27 7 16 20 8 27M7 8L25 26"/>'),
    katana: badge('<path d="M7 25L22 7 26 5 24 11 11 22M6 17L15 25"/>'),
    keel: badge('<path d="M5 25Q23 23 24 6L28 13M24 6L17 10M6 20Q16 18 17 12M6 16L12 25"/>'),
    rift: badge('<path d="M5 5L22 16 25 22 19 20ZM6 14L14 5M4 25H12L16 28 20 25H28M22 7L27 14"/>'),
    reed: badge('<path d="M4 23Q21 20 26 6Q26 24 4 23M6 12H15M4 16H11"/>'),
    split: badge('<path d="M6 6Q22 13 26 26L6 6M6 26Q13 11 26 6L6 26"/>'),
    mill: badge('<path d="M6 19A11 11 0 1 1 16 27Q5 18 14 11Q24 9 20 18L16 16"/>'),
    eclipse: badge('<path d="M8 22A10 10 0 1 1 24 22M6 11L13 26M16 6V27M26 11L19 26"/>'),
    saber: badge('<path d="M7 25Q19 18 25 6Q22 19 12 24Z" fill="#dce8f5" stroke="#15121d" stroke-width="1"/><path d="M6 26L11 21M8 18Q12 24 16 20" stroke="#dfd595" stroke-width="2"/>'),
    quiet_point: badge('<path d="M4 16H22"/><circle cx="24" cy="16" r="3.4" fill="#ff3b52" stroke="#ffe7a6" stroke-width="1.3"/><path d="M24 9V12M24 20V23M20 12L17 9" stroke="#ffdf8c" stroke-width="1.5"/>'),
    scarlet_passage: badge('<path d="M4 21Q16 14 27 9" stroke="#ff2e4f" stroke-width="2.6"/><path d="M5 13H15M4 17H12M19 10L27 9L23 16" stroke="#ffdf8c" stroke-width="1.8"/>'),
    stillwater: badge('<circle cx="16" cy="16" r="10.5" stroke="#ff2b4a" stroke-width="1.5"/><circle cx="16" cy="16" r="6.5" stroke="#ffdf8c" stroke-width="1.2"/><path d="M9 16Q16 11 23 16Q16 21 9 16Z" fill="#15121d" stroke="#ff3b52" stroke-width="1.2"/><circle cx="16" cy="16" r="1.8" fill="#ffdf8c"/>'),
    red_meridian: badge('<circle cx="16" cy="16" r="9.5" fill="#2c0b16" stroke="#ff3b52" stroke-width="1.6"/><path d="M3 16H29" stroke="#fff6dc" stroke-width="2.2"/><path d="M6 12L14 16L10 21M26 20L18 16L22 11" stroke="#ff2e4f" stroke-width="1.5"/>'),
    // Sanji (kick-only, fire legs)
    black_heel: badge('<path d="M8 10L16 20L25 22L24 25L13 24L6 13Z" fill="#181c36" stroke="#ffd24c" stroke-width="1.4"/><path d="M18 24Q24 21 26 15" stroke="#ff7a29" stroke-width="2"/>'),
    brass_heel: badge('<path d="M6 12L16 20L26 20L26 24L13 23L5 15Z" fill="#181c36" stroke="#ffdf7a" stroke-width="1.3"/><path d="M24 14L27 12M25 18L29 18M23 23L27 25" stroke="#ffd24c" stroke-width="1.6"/>'),
    stove_lift: badge('<path d="M9 26L17 15L22 8L25 11L19 19L13 26Z" fill="#ff7828" stroke="#fff1b4" stroke-width="1.2"/><path d="M8 22Q14 12 20 6" stroke="#ffe484" stroke-width="1.8"/>'),
    flare_carousel: badge('<circle cx="16" cy="16" r="8" stroke="#ff822e" stroke-width="2" stroke-dasharray="4 3"/><path d="M16 5V11M16 21V27M5 16H11M21 16H27" stroke="#ffd66b" stroke-width="2"/>'),
    midnight_kiln: badge('<path d="M11 6L18 14L22 14L20 18L12 18Z" fill="#181c36" stroke="#ffd66b" stroke-width="1.3"/><path d="M16 17V28M9 25H23M11 22Q16 14 21 22" stroke="#ff5e1f" stroke-width="2.2"/>'),
    // Boa Hancock (Kuja kicks, Pistol Kiss, Slave Arrow, Mero Mero Mellow, Perfume Femur)
    kuja_kick: badge('<path d="M8 10L16 20L25 21L24 25L13 24L6 13Z" fill="#14131c" stroke="#f472b6" stroke-width="1.4"/><path d="M18 23Q24 20 26 14" stroke="#fbcfe8" stroke-width="2"/>'),
    pistol_kiss: badge('<path d="M16 25C6 18 7 8 16 13C25 8 26 18 16 25Z" fill="#f472b6" stroke="#fff" stroke-width="1.6"/><circle cx="12.5" cy="14" r="1.8" fill="#fff"/>'),
    slave_arrow: badge('<path d="M6 22L22 10" stroke="#fbcfe8" stroke-width="2.6"/><path d="M26 7C21 7 20 12 24 14C20 14 19 10 26 7Z" fill="#ec4899" stroke="#fff" stroke-width="1.2"/><circle cx="11" cy="19" r="3" fill="none" stroke="#ec4899" stroke-width="1.6"/>'),
    mero_beam: badge('<rect x="4" y="12" width="24" height="8" rx="4" fill="#ec4899" stroke="#fbcfe8" stroke-width="1.6"/><path d="M16 20C10 15 11 9 16 13C21 9 22 15 16 20Z" fill="#fff"/>'),
    perfume_femur: badge('<path d="M8 22L20 10" stroke="#94a3b8" stroke-width="4"/><path d="M16 20C10 15 11 9 16 13C21 9 22 15 16 20Z" fill="#ec4899" stroke="#fff" stroke-width="1.3"/><path d="M21 6L23 12M19 10L25 8" stroke="#fbcfe8" stroke-width="1.5"/>'),
    // Nico Robin (Hana Hana petals, Clutch, giant palms, Giant Stomp, Half-Body Lotus)
    robin_petal: badge('<ellipse cx="16" cy="11" rx="4" ry="7" fill="#f9a8d4" stroke="#fff" stroke-width="1.2"/><ellipse cx="11" cy="19" rx="4" ry="6" transform="rotate(-40 11 19)" fill="#f472b6" stroke="#fff" stroke-width="1.1"/><ellipse cx="21" cy="19" rx="4" ry="6" transform="rotate(40 21 19)" fill="#f472b6" stroke="#fff" stroke-width="1.1"/>'),
    robin_clutch: badge('<path d="M7 22Q11 10 18 10M25 22Q21 10 14 10" stroke="#fce7f3" stroke-width="3.2"/><circle cx="16" cy="16" r="4" fill="#ec4899" stroke="#fff" stroke-width="1.2"/>'),
    robin_palm: badge('<rect x="10" y="13" width="12" height="11" rx="3" fill="#fce7f3" stroke="#f472b6" stroke-width="1.5"/><path d="M11 13V8M14 12V6M18 12V6M21 13V8" stroke="#fce7f3" stroke-width="2.2"/>'),
    robin_stomp: badge('<path d="M12 6H20V19H24V25H10V19H12Z" fill="#fce7f3" stroke="#f472b6" stroke-width="1.6"/><path d="M5 26H27" stroke="#f9a8d4" stroke-width="2"/>'),
    robin_lotus: badge('<circle cx="16" cy="16" r="9.5" fill="#581c87" stroke="#fde047" stroke-width="1.8"/><path d="M16 7Q23 16 16 25Q9 16 16 7Z" fill="#f9a8d4" stroke="#fff" stroke-width="1.2"/><path d="M7 16Q16 9 25 16Q16 23 7 16Z" fill="#f472b6" stroke="#fff" stroke-width="1.1"/>'),
    // Itachi Uchiha (Crows, Fireball, Sharingan, Totsuka Blade, Yata Mirror)
    itachi_crow: badge('<path d="M5 17Q12 8 16 16Q20 8 27 17Q20 15 16 19Q12 15 5 17Z" fill="#09060b" stroke="#dc2626" stroke-width="1.4"/>'),
    itachi_fireball: badge('<circle cx="16" cy="16" r="9" fill="#ea580c" stroke="#fef08a" stroke-width="1.8"/><circle cx="16" cy="16" r="4.5" fill="#fef08a"/>'),
    itachi_sharingan: badge('<circle cx="16" cy="16" r="10" fill="#b91c1c" stroke="#090406" stroke-width="1.6"/><circle cx="16" cy="16" r="5.5" fill="none" stroke="#090406" stroke-width="1.2"/><circle cx="16" cy="16" r="2.2" fill="#090406"/><circle cx="16" cy="10.5" r="1.4" fill="#090406"/><circle cx="21" cy="19" r="1.4" fill="#090406"/><circle cx="11" cy="19" r="1.4" fill="#090406"/>'),
    totsuka_blade: badge('<path d="M8 26L22 6L25 9L13 26Z" fill="#fef9c3" stroke="#ea580c" stroke-width="1.6"/><circle cx="10" cy="24" r="3.4" fill="#f59e0b" stroke="#7c2d12" stroke-width="1"/>'),
    yata_shield: badge('<ellipse cx="16" cy="16" rx="8.5" ry="11" fill="#991b1b" stroke="#fecaca" stroke-width="1.5"/><path d="M16 16A3 3 0 1 1 19 13A5.5 5.5 0 1 1 11 16" stroke="#fff" stroke-width="1.3"/>'),
    // Whitebeard (bisento polearm + quakes)
    bisento: badge('<path d="M6 26L20 12" stroke="#7d2228" stroke-width="2.8"/><path d="M19 13Q21 5 26 5Q28 11 20 15Z" fill="#e6f4ff" stroke="#15121d" stroke-width="1.2"/><path d="M16 16L20 12" stroke="#dfd595" stroke-width="2.4"/>'),
    keel_check: badge('<path d="M5 16H21" stroke="#7d2228" stroke-width="3"/><circle cx="24" cy="16" r="4" fill="#d8f4ff" stroke="#7dd3fc" stroke-width="1.6"/>'),
    fault_runner: badge('<path d="M4 23H28M7 23L12 13L16 19L21 9L25 23" stroke="#bae6fd" stroke-width="2"/><path d="M12 13L11 23M21 9L20 23" stroke="#38bdf8" stroke-width="1.4"/>'),
    glass_sky: badge('<circle cx="16" cy="16" r="9.5" stroke="#e0f7ff" stroke-width="1.4"/><path d="M16 16L8 10M16 16L25 11M16 16L13 26M16 16L24 22M16 16L17 6" stroke="#f0faff" stroke-width="1.5"/>'),
    continental_bell: badge('<path d="M6 24Q16 3 26 24Q16 17 6 24Z" fill="#e0f2fe" stroke="#15121d" stroke-width="1.3"/><path d="M5 24H27M9 12L15 16L21 10" stroke="#7dd3fc" stroke-width="1.8"/>'),
    // Gol D. Roger (Ace saber + gold-crimson Haki)
    ace_saber: badge('<path d="M6 25Q18 16 25 6Q23 20 11 24Z" fill="#e4effa" stroke="#15121d" stroke-width="1.1"/><path d="M6 25L11 20M8 17Q12 24 17 19" stroke="#f2ca4d" stroke-width="2.4"/>'),
    gilt_guard: badge('<circle cx="15" cy="16" r="6" fill="#e6b83c" stroke="#fff3b0" stroke-width="1.5"/><path d="M18 10L27 6M19 22L27 25M20 16H28" stroke="#ffdf7a" stroke-width="1.8"/>'),
    quarterdeck: badge('<path d="M6 21A11 11 0 0 1 26 11" stroke="#dc2626" stroke-width="3"/><path d="M7 23A11 11 0 0 1 27 14" stroke="#facc15" stroke-width="1.5"/>'),
    sovereign_surf: badge('<path d="M6 9Q24 16 6 23Q14 16 6 9Z" fill="#180814" stroke="#ff2b4a" stroke-width="1.8"/><path d="M12 10Q28 16 12 22" stroke="#ffd66b" stroke-width="2"/>'),
    last_longitude: badge('<path d="M5 17H27" stroke="#ffd66b" stroke-width="2.6"/><path d="M8 9L14 15L22 7M7 24L16 18L25 24" stroke="#ff294c" stroke-width="1.8"/><circle cx="16" cy="17" r="3" fill="#fff8d6"/>'),
    // Naruto (wind clones + spinning spheres)
    kunai_palm: badge('<circle cx="16" cy="16" r="6" fill="#38bdf8" stroke="#e0f7ff" stroke-width="1.5"/><path d="M8 16A8 8 0 0 1 16 8M24 16A8 8 0 0 1 16 24" stroke="#f59e0b" stroke-width="1.6"/>'),
    twin_bluff: badge('<circle cx="11" cy="12" r="3.2" fill="#f97316"/><path d="M7 24L11 16L15 24" stroke="#f97316" stroke-width="2"/><circle cx="21" cy="12" r="3.2" fill="#fde047"/><path d="M17 24L21 16L25 24" stroke="#fde047" stroke-width="2"/>'),
    gyre_palm: badge('<circle cx="16" cy="16" r="8" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.5"/><path d="M10 14Q16 8 22 14Q16 24 10 16" stroke="#ffffff" stroke-width="1.8"/>'),
    crosswind_relay: badge('<path d="M16 16L16 5L20 11Z M16 16L27 16L21 20Z M16 16L16 27L12 21Z M16 16L5 16L11 12Z" fill="#e0f7ff" stroke="#38bdf8" stroke-width="1.2"/><circle cx="16" cy="16" r="3" fill="#38bdf8"/>'),
    dawn_confluence: badge('<circle cx="16" cy="16" r="9.5" fill="#f59e0b" stroke="#fef08a" stroke-width="1.6"/><circle cx="16" cy="16" r="4.5" fill="#e0f7ff" stroke="#38bdf8" stroke-width="1.5"/><path d="M5 10L11 14M27 10L21 14M5 22L11 18M27 22L21 18" stroke="#fef08a" stroke-width="1.5"/>'),
    twin_rasengan: badge('<circle cx="10.5" cy="16" r="6.2" fill="#0ea5e9" stroke="#e0f7ff" stroke-width="1.5"/><circle cx="10.5" cy="16" r="2.7" fill="#ffffff"/><circle cx="21.5" cy="16" r="6.2" fill="#0ea5e9" stroke="#e0f7ff" stroke-width="1.5"/><circle cx="21.5" cy="16" r="2.7" fill="#ffffff"/>'),
    // Naruto — Base Form (Shippuden) upgraded elemental Rasengan icons
    base_rasengan: badge('<circle cx="16" cy="16" r="9.5" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.4"/><ellipse cx="16" cy="16" rx="8.2" ry="3.2" transform="rotate(28 16 16)" stroke="#fff" stroke-width="1.3"/><ellipse cx="16" cy="16" rx="8.2" ry="3.2" transform="rotate(-34 16 16)" stroke="#e0f7ff" stroke-width="1.2"/><circle cx="16" cy="16" r="3.4" fill="#fff"/>'),
    base_water_rasen: badge('<circle cx="16" cy="16" r="9.5" fill="#06b6d4" opacity="0.28"/><path d="M16 7Q26 9 24 19Q20 27 11 23Q5 17 11 10Q17 6 21 13Q22 19 16 20" stroke="#e0f7ff" stroke-width="2.1"/><circle cx="16" cy="16" r="3" fill="#fff"/>'),
    base_lightning_rasen: badge('<circle cx="16" cy="16" r="6.4" fill="#fff" stroke="#38bdf8" stroke-width="2"/><path d="M16 3L14 10M27 7L21 12M29 18L22 17M24 27L19 21M13 29L15 21M5 23L11 19M4 12L10 14" stroke="#7dd3fc" stroke-width="1.9"/>'),
    base_triple_rasen: badge('<circle cx="16" cy="11" r="6.2" fill="#0ea5e9" stroke="#e0f7ff" stroke-width="1.4"/><path d="M7 11Q16 5 25 11Q16 17 7 11Z" stroke="#fff" stroke-width="1.5"/><circle cx="8" cy="24" r="3.2" fill="#f97316"/><circle cx="16" cy="24" r="3.6" fill="#f97316" stroke="#fff" stroke-width="1"/><circle cx="24" cy="24" r="3.2" fill="#f97316"/>'),
    // Naruto — Six Paths Sage Mode (Awk) icons
    sp6_rod: badge('<path d="M5 27L27 5" stroke="#18141c" stroke-width="4.4"/><path d="M5 27L27 5" stroke="#ff9f1c" stroke-width="1.5"/><path d="M9 11L23 23" stroke="#18141c" stroke-width="3.4"/>'),
    sp6_rasengan: badge('<circle cx="16" cy="16" r="9" fill="#0ea5e9" stroke="#e0f7ff" stroke-width="1.8"/><path d="M9 15Q16 8 23 15Q16 24 9 17" stroke="#ffffff" stroke-width="1.8"/><circle cx="16" cy="16" r="4" fill="#ffffff"/>'),
    sp6_shuriken: badge('<path d="M16 16Q18 6 24 9Q20 14 16 16Q26 18 23 24Q18 20 16 16Q14 26 8 23Q12 18 16 16Q6 14 9 8Q14 12 16 16Z" fill="#e0f7ff" stroke="#38bdf8" stroke-width="1.4"/><circle cx="16" cy="16" r="3.6" fill="#0284c7" stroke="#fff" stroke-width="1.2"/>'),
    sp6_tso: badge('<circle cx="12" cy="13" r="5" fill="#18141c" stroke="#ff8c1a" stroke-width="1.8"/><circle cx="21" cy="19" r="5.4" fill="#18141c" stroke="#fde047" stroke-width="1.8"/><path d="M5 13H7M26 19H28" stroke="#ff8c1a" stroke-width="1.4"/>'),
    sp6_ultra: badge('<circle cx="16" cy="16" r="10.5" fill="#0ea5e9" stroke="#ff8c1a" stroke-width="2"/><path d="M16 16Q20 4 27 8M16 16Q28 20 24 27M16 16Q12 28 5 24M16 16Q4 12 8 5" stroke="#ffffff" stroke-width="2"/><circle cx="16" cy="16" r="4.5" fill="#18141c" stroke="#fde047" stroke-width="1.4"/>'),
    // Naruto — Kurama Mode (Tailed Beast Avatar / Apex) icons
    kur_claw: badge('<path d="M6 24Q16 14 24 6M10 26Q20 18 27 10M15 27Q24 22 28 16" stroke="#fde047" stroke-width="2.4"/><path d="M6 24Q16 14 24 6" stroke="#ff4500" stroke-width="1"/>'),
    kur_bomb: badge('<circle cx="16" cy="16" r="9" fill="#1a060c" stroke="#ff5500" stroke-width="2.4"/><circle cx="16" cy="16" r="5" fill="#ff9900" opacity="0.5"/><circle cx="13" cy="13" r="2" fill="#fff3b0"/>'),
    kur_beam: badge('<path d="M4 16H28" stroke="#fff3b0" stroke-width="6"/><path d="M4 16H28" stroke="#ff3b14" stroke-width="2"/><path d="M22 10L28 16L22 22" stroke="#fde047" stroke-width="2"/>'),
    kur_nine_rasen: badge('<circle cx="16" cy="16" r="3.4" fill="#fde047"/><g fill="#38bdf8" stroke="#fff" stroke-width="0.9"><circle cx="16" cy="6" r="2.6"/><circle cx="9" cy="8.5" r="2.4"/><circle cx="23" cy="8.5" r="2.4"/><circle cx="5.5" cy="15" r="2.4"/><circle cx="26.5" cy="15" r="2.4"/><circle cx="8" cy="22" r="2.3"/><circle cx="24" cy="22" r="2.3"/></g>'),
    kur_super_beam: badge('<circle cx="10" cy="16" r="5.5" fill="#1a060c" stroke="#ff3b14" stroke-width="2"/><path d="M13 11L29 8V24L13 21Z" fill="#fffde0" stroke="#ff4500" stroke-width="2"/><path d="M14 16H28" stroke="#ff8800" stroke-width="2"/>'),
    // Sasuke (Kusanagi straight sword, lightning, fire, violet sentinel)
    kusanagi: badge('<path d="M6 25L26 7" stroke="#f1f5f9" stroke-width="2.6"/><path d="M5 26L11 20" stroke="#1e293b" stroke-width="3.2"/><path d="M15 9L13 15L19 16L17 22" stroke="#60a5fa" stroke-width="1.3"/>'),
    static_needle: badge('<path d="M5 20L12 14L16 18L23 10L27 12" stroke="#60a5fa" stroke-width="2.2"/><circle cx="24" cy="11" r="2.8" fill="#e0f2fe"/>'),
    cinder_lance: badge('<path d="M5 16Q15 6 27 16Q15 26 5 16Z" fill="#f97316" stroke="#fde047" stroke-width="1.4"/><path d="M10 16Q16 11 22 16Q16 21 10 16Z" fill="#fff7cc"/>'),
    night_stitch: badge('<path d="M4 22L28 10" stroke="#a855f7" stroke-width="2.8"/><path d="M6 19Q16 12 26 14" stroke="#1e1b4b" stroke-width="2"/><path d="M8 10L12 14M20 20L24 24" stroke="#c084fc" stroke-width="1.6"/>'),
    amethyst_sentinel: badge('<path d="M8 24Q6 12 16 7Q26 12 24 24M10 14H22M9 19H23" stroke="#a855f7" stroke-width="2"/><path d="M16 5V27" stroke="#e9d5ff" stroke-width="1.8"/>'),
    // Sasuke — Curse Mark Level 2 (CM2) icons
    cm2_claw: badge('<path d="M7 24Q14 14 22 6M11 26Q18 17 26 9M16 27Q22 21 28 15" stroke="#cbd5e1" stroke-width="2.2"/><path d="M7 24Q14 14 22 6" stroke="#1e1b2e" stroke-width="1"/>'),
    cm2_wing_slam: badge('<path d="M4 20Q8 6 15 10L16 18L17 10Q24 6 28 20L22 24H10Z" fill="#9c8a7c" stroke="#12111a" stroke-width="1.6"/><path d="M8 14L12 10M24 14L20 10" stroke="#e2e8f0" stroke-width="1.3"/>'),
    cm2_chidori_blue: badge('<circle cx="16" cy="16" r="5" fill="#fff" stroke="#38bdf8" stroke-width="2.2"/><path d="M16 3L14 10L18 11M29 12L21 15L22 19M23 28L18 21L15 24M4 18L11 16L9 11" stroke="#7dd3fc" stroke-width="1.8"/>'),
    cm2_chidori_onyx: badge('<circle cx="16" cy="16" r="6" fill="#fff" stroke="#09090b" stroke-width="2.6"/><path d="M16 2L13 10L18 12M30 14L21 15L23 20M22 29L18 21L14 25M3 16L11 15L8 10" stroke="#09090b" stroke-width="3"/><path d="M16 2L13 10L18 12M30 14L21 15L23 20M22 29L18 21L14 25M3 16L11 15L8 10" stroke="#f8fafc" stroke-width="1.2"/>'),
    cm2_wing_counter: badge('<path d="M7 22Q6 10 14 8L18 16L25 6" fill="none" stroke="#a8988a" stroke-width="2.6"/><circle cx="23" cy="9" r="3.6" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.4"/>'),
    // Sasuke — Complete Body Susanoo (Perfect Susanoo / Apex) icons
    sus_katana: badge('<path d="M6 26L26 6M6 6L26 26" stroke="#a855f7" stroke-width="3.2"/><path d="M6 26L26 6M6 6L26 26" stroke="#f3e8ff" stroke-width="1.3"/>'),
    sus_wave: badge('<path d="M9 5Q25 16 9 27" fill="none" stroke="#9333ea" stroke-width="5"/><path d="M10 6Q23 16 10 26" fill="none" stroke="#f3e8ff" stroke-width="2"/><path d="M17 16H27" stroke="#c084fc" stroke-width="1.8"/>'),
    sus_amaterasu_wave: badge('<path d="M9 5Q25 16 9 27" fill="none" stroke="#09090d" stroke-width="6"/><path d="M9 5Q25 16 9 27" fill="none" stroke="#a855f7" stroke-width="2.6"/><path d="M17 10L23 7M19 16L26 16M17 22L23 25" stroke="#09090d" stroke-width="2"/>'),
    sus_bow: badge('<path d="M11 4Q24 16 11 28" fill="none" stroke="#9333ea" stroke-width="3.4"/><path d="M11 4V28" stroke="#e9d5ff" stroke-width="1.2"/><path d="M5 16H27" stroke="#09090d" stroke-width="3.6"/><path d="M5 16H27" stroke="#c084fc" stroke-width="1.6"/><path d="M23 12L28 16L23 20" fill="#09090d" stroke="#e9d5ff" stroke-width="1.1"/>'),
    sus_indra: badge('<path d="M10 4Q21 16 10 28" fill="none" stroke="#c084fc" stroke-width="3"/><path d="M4 16L13 13L16 16L29 16" stroke="#f5f3ff" stroke-width="3"/><path d="M15 9L19 14L23 10M15 23L19 18L23 22" stroke="#a855f7" stroke-width="1.8"/><circle cx="24" cy="16" r="3.2" fill="#ffffff" stroke="#a855f7" stroke-width="1.3"/>'),
    // King of Hell Zoro custom icons
    koh_blade: badge('<path d="M6 26L26 6" stroke="#f8fafc" stroke-width="3.2"/><path d="M5 27L11 21" stroke="#181822" stroke-width="3.8"/><path d="M11 20L16 15" stroke="#22c55e" stroke-width="2"/>'),
    koh_wave_blue: badge('<path d="M9 5Q25 16 9 27" fill="none" stroke="#38bdf8" stroke-width="5"/><path d="M10 6Q23 16 10 26" fill="none" stroke="#e0f7ff" stroke-width="2.2"/>'),
    koh_wave_green: badge('<path d="M9 5Q25 16 9 27" fill="none" stroke="#22c55e" stroke-width="5"/><path d="M10 6Q23 16 10 26" fill="none" stroke="#dcfce7" stroke-width="2.2"/>'),
    koh_wave_purple: badge('<path d="M8 4Q26 16 8 28" fill="none" stroke="#a855f7" stroke-width="6"/><path d="M10 6Q23 16 10 26" fill="none" stroke="#4ade80" stroke-width="3"/><path d="M11 8Q21 16 11 24" fill="none" stroke="#f0fdf4" stroke-width="1.4"/>'),
    koh_dragon: badge('<path d="M8 26Q4 16 14 14Q24 12 20 5M14 26Q10 18 20 16Q28 14 24 7" stroke="#22c55e" stroke-width="2.6"/><path d="M6 26L26 6" stroke="#86efac" stroke-width="1.4"/>'),
    koh_hellfire: badge('<path d="M6 26L26 6M6 6L26 26" stroke="#a855f7" stroke-width="5"/><path d="M6 26L26 6M6 6L26 26" stroke="#4ade80" stroke-width="2.6"/><circle cx="16" cy="16" r="4.5" fill="#dc2626" stroke="#09090b" stroke-width="1.2"/>'),
    koh_damn: badge('<path d="M4 22L28 10M4 10L28 22M16 4V28" stroke="#4ade80" stroke-width="2.8"/><path d="M7 16H25" stroke="#dc2626" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="#09090d" stroke="#a855f7" stroke-width="1.8"/>'),
    cm2_twin_wing: badge('<path d="M3 20Q6 6 13 11L15 21M29 20Q26 6 19 11L17 21" fill="#9c8a7c" stroke="#12111a" stroke-width="1.4"/><circle cx="16" cy="17" r="6.2" fill="#fff" stroke="#09090b" stroke-width="2.2"/><path d="M16 5L14 11M16 29L18 23M5 12L10 15M27 12L22 15" stroke="#38bdf8" stroke-width="1.6"/>'),
    // Madara (armored palm, fire wall, spectral gauntlet, falling meteor)
    iron_seal: badge('<path d="M8 20L12 9H20L24 20L19 25H13Z" fill="#8f242c" stroke="#d4af37" stroke-width="1.4"/><path d="M11 15H21M12 19H20" stroke="#fef2f2" stroke-width="1.3"/>'),
    ash_front: badge('<path d="M4 22Q9 8 15 17Q20 5 28 22Z" fill="#dc2626" stroke="#fde047" stroke-width="1.4"/><path d="M9 22Q15 12 22 22Z" fill="#fb923c"/>'),
    titan_rampart: badge('<path d="M6 21L13 11L25 11L27 17L21 23H9Z" fill="#3b82f6" fill-opacity=".45" stroke="#93c5fd" stroke-width="1.8"/><path d="M12 15H23" stroke="#e0f2fe" stroke-width="1.5"/>'),
    falling_firmament: badge('<circle cx="16" cy="14" r="8" fill="#57534e" stroke="#f97316" stroke-width="1.8"/><path d="M6 26H26M9 23L16 26L23 23M8 7L12 11M24 7L20 11" stroke="#fde047" stroke-width="1.6"/>'),
    // Tobi (orange spiral mask, phasing slip, portals, vortex)
    hollow_tap: badge('<ellipse cx="16" cy="16" rx="9" ry="11" fill="#ea580c" stroke="#15121d" stroke-width="1.5"/><path d="M13 15A3 3 0 1 1 17 18A6 6 0 1 1 12 10" stroke="#15121d" stroke-width="1.3"/><circle cx="13" cy="14" r="1.8" fill="#09090b"/>'),
    slip_ledger: badge('<ellipse cx="13" cy="16" rx="6" ry="9" stroke="#f97316" stroke-width="1.8" stroke-dasharray="3 2"/><ellipse cx="19" cy="16" rx="6" ry="9" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="2 3"/>'),
    folded_door: badge('<ellipse cx="10" cy="16" rx="5" ry="9" stroke="#f97316" stroke-width="2"/><ellipse cx="22" cy="16" rx="5" ry="9" stroke="#fb923c" stroke-width="2"/><path d="M12 16H20" stroke="#fde68a" stroke-width="1.8"/>'),
    vanishing_axis: badge('<circle cx="16" cy="16" r="10.5" fill="#180a08" stroke="#f97316" stroke-width="1.8"/><path d="M16 16A2 2 0 1 1 18 14A5 5 0 1 1 11 16A8 8 0 1 1 24 16" stroke="#fb923c" stroke-width="1.8"/><circle cx="16" cy="16" r="2" fill="#09090b"/>'),
    spring: badge('<path d="M7 24L12 18 8 13 13 8 21 8 25 14 20 21 15 20 12 25" fill="#ffd386"/><path d="M13 10v4m4-4v4m4-4v4M9 14l7 3" stroke="#431225"/>'),
    jetline: badge('<path d="M5 12h13M8 16h9M6 20h12"/><path d="M14 12l5-3 6 3 1 6-5 4-7-3Z" fill="#ffe099"/><path d="M19 13v3m3-3v3" stroke="#421326"/>'),
    winch: badge('<path d="M6 18Q9 28 21 22L25 10M9 21Q17 23 20 11"/><path d="M12 11L21 5 26 15 20 12Z" fill="#fff1b0" stroke="#ffde81"/>'),
    squall: badge('<path d="M6 19l6-11m-1 15 7-12m-2 15 7-12"/><g fill="#ffe9ae"><circle cx="11" cy="10" r="4"/><circle cx="18" cy="14" r="4"/><circle cx="22" cy="21" r="4"/></g>'),
    horizon: badge('<path fill="#ffce53" stroke="#ffc478" d="M4 15l8-2-2-7 7 5 7-5-2 8 6 4-8 1-3 8-4-8Z"/><path fill="#240f24" d="M9 14l4-5 8 1 2 6-5 7-6-3Z"/><path stroke="#fff" d="M13 13l5 1"/>'),
    // Emperor Luffy — Gear 4: Boundman action icons
    emp_kong_gun: badge('<path d="M5 17H13M7 13H11M7 21H11" stroke="#f8fafc" stroke-width="1.8"/><rect x="13" y="9" width="13" height="14" rx="4.5" fill="#140a15" stroke="#ff3552" stroke-width="1.8"/><path d="M17 12V20M21 12V20" stroke="#ff6e86" stroke-width="1.4"/><circle cx="17" cy="12" r="1.4" fill="#fff"/>'),
    emp_rhino: badge('<path d="M6 12L15 20L27 14M6 19L17 24L27 20" stroke="#ff3552" stroke-width="2.4"/><path d="M4 15L9 13M4 21L10 20" stroke="#f8fafc" stroke-width="1.6"/>'),
    emp_kong_organ: badge('<circle cx="12" cy="10" r="4" fill="#140a15" stroke="#ff3552" stroke-width="1.6"/><circle cx="21" cy="11" r="4.2" fill="#140a15" stroke="#ff3552" stroke-width="1.6"/><circle cx="12" cy="21" r="4" fill="#140a15" stroke="#ff3552" stroke-width="1.6"/><circle cx="22" cy="21" r="4.5" fill="#140a15" stroke="#ff6e86" stroke-width="1.8"/><path d="M4 10H8M4 21H8" stroke="#f8fafc" stroke-width="1.5"/>'),
    emp_leo: badge('<rect x="8" y="6" width="11" height="9" rx="3.5" fill="#140a15" stroke="#ff3552" stroke-width="1.7"/><rect x="12" y="17" width="11" height="9" rx="3.5" fill="#140a15" stroke="#ff3552" stroke-width="1.7"/><path d="M24 8L28 16L24 24" stroke="#fff1f2" stroke-width="1.8"/>'),
    emp_king_kong: badge('<path d="M4 16L9 8L17 5L26 9L28 17L23 25L13 27L6 22Z" fill="#140a15" stroke="#ff2442" stroke-width="2"/><path d="M11 11H22M11 16H23M11 21H21" stroke="#ff6e86" stroke-width="1.6"/><circle cx="14" cy="10" r="2" fill="#fff"/>'),
    // Emperor Luffy — Gear 5: Sun God Nika action icons
    g5_dawn_pistol: badge('<path d="M4 16H14M6 12L11 16L6 20" stroke="#e0f2fe" stroke-width="1.8"/><circle cx="21" cy="16" r="7" fill="#ffffff" stroke="#a855f7" stroke-width="2"/><path d="M18 13H24M18 19H24" stroke="#38bdf8" stroke-width="1.4"/>'),
    g5_kaminari: badge('<path d="M22 4L14 14L20 15L9 28L13 18L7 17Z" fill="#e0f7ff" stroke="#38bdf8" stroke-width="1.8"/><circle cx="17" cy="14" r="3" fill="#fef08a"/>'),
    g5_dawn_gatling: badge('<circle cx="11" cy="10" r="4" fill="#fff" stroke="#a855f7" stroke-width="1.5"/><circle cx="21" cy="11" r="4.2" fill="#fff" stroke="#38bdf8" stroke-width="1.5"/><circle cx="11" cy="21" r="4" fill="#fff" stroke="#a855f7" stroke-width="1.5"/><circle cx="22" cy="21" r="4.5" fill="#fff" stroke="#fde047" stroke-width="1.6"/>'),
    g5_gigant_stamp: badge('<path d="M12 5V16M20 5V16" stroke="#fff" stroke-width="2.2"/><rect x="7" y="15" width="18" height="7" rx="3.5" fill="#ffffff" stroke="#a855f7" stroke-width="1.8"/><path d="M4 25Q16 29 28 25" stroke="#e0f2fe" stroke-width="1.8"/>'),
    g5_dawn_rocket: badge('<path d="M4 16L13 10L28 16L13 22Z" fill="#ffffff" stroke="#c084fc" stroke-width="1.8"/><path d="M3 11L9 13M3 21L9 19" stroke="#fde047" stroke-width="1.6"/>'),
    g5_dawn_cymbal: badge('<ellipse cx="9" cy="16" rx="4.5" ry="9" fill="#ffffff" stroke="#a855f7" stroke-width="1.7"/><ellipse cx="23" cy="16" rx="4.5" ry="9" fill="#ffffff" stroke="#a855f7" stroke-width="1.7"/><path d="M16 9V23M13 12L19 20M19 12L13 20" stroke="#fde047" stroke-width="1.6"/>'),
    g5_bajrang: badge('<path d="M7 5H25L27 17Q24 26 16 26Q8 26 5 17Z" fill="#140a15" stroke="#ff2442" stroke-width="2"/><path d="M10 10V20M16 10V21M22 10V20" stroke="#ff6e86" stroke-width="1.6"/><path d="M4 8L8 12M28 8L24 12" stroke="#fde047" stroke-width="1.7"/>'),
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
