// UI controller: screens, character/arena select, HUD, inputs, touch controls
(() => {
  const DATA = window.GAME_DATA;
  const Engine = window.GameEngine;
  const Renderer = window.Renderer;
  const AudioFX = window.AudioFX;

  const $ = (id) => document.getElementById(id);

  const state = {
    screen: "title", // title | select | waiting | bracket | playing | paused | result
    mode: "quick",
    difficulty: "rival",
    p1Id: "kurogami",
    p2Id: "akagami",
    p1PartnerId: "shirogami",
    p2PartnerId: "kigami",
    p1Stage: 0,
    p2Stage: 0,
    rosterQuery: "",
    rosterTag: "all",
    arenaId: "spire",
    pickingSlot: 1, // 1..2 (or 1..4 in Tag Relay)
    arcadeOpponents: [],
    arcadeIndex: 0,
    bracketSize: 4,
    bracket: null,
    survivalStreak: 0,
    survivalHpRatio: 1,
    survivalEnergy: 35,
    pendingMatch: null,
    waitTimer: 0,
    waitStart: 0,
    bannerTimer: 0,
    touchOn: ("ontouchstart" in window) || navigator.maxTouchPoints > 0,
    specialEffect: loadSpecialEffect(),
    controlsReturnTo: "title",
  };
  function loadSpecialEffect() {
    try { return localStorage.getItem("apex_special_effect") !== "off"; } catch (_) { return true; }
  }
  function saveSpecialEffect(on) {
    try { localStorage.setItem("apex_special_effect", on ? "on" : "off"); } catch (_) {}
  }
  const TIPS = [
    "Tip: Block within 170ms to PARRY and gain +15 energy!",
    "Tip: Tap Dodge to evade, hold to guard. Speed closes the gap without striking.",
    "Tip: Swipe Stamina up to evolve. Swipe Signature up or left for alternate techniques.",
    "Tip: In Tag Relay (2v2), press V (P1) or M (P2) — or click the partner badge — to tag!",
    "Tip: Fire opposing beam ultimates into each other to trigger a BEAM CLASH!",
    "Tip: Survival restores +28% HP and carries 50% energy into each new challenger.",
  ];
  function loadBestStreak() {
    try { return Number(localStorage.getItem("apex_survival_best") || 0) || 0; } catch (_) { return 0; }
  }
  function saveBestStreak(n) {
    try { if (n > loadBestStreak()) localStorage.setItem("apex_survival_best", String(n)); } catch (_) {}
  }
  const REG = window.CharacterRegistry;

  let resetPointers = () => {};
  let advanceTouches = () => {};
  function showScreen(name) {
    if (state.screen !== name) {
      resetPointers();
      Engine.clearInputs();
    }
    state.screen = name;
    document.body.classList.remove("directed-shot");
    $("screen-title").classList.toggle("hidden", name !== "title");
    $("screen-select").classList.toggle("hidden", name !== "select");
    $("screen-waiting")?.classList.toggle("hidden", name !== "waiting");
    $("screen-bracket")?.classList.toggle("hidden", name !== "bracket");
    $("screen-pause").classList.toggle("hidden", name !== "paused");
    $("screen-result").classList.toggle("hidden", name !== "result");
    $("hud").classList.toggle("hidden", name !== "playing" && name !== "paused" && name !== "result");
    $("touch-controls").classList.toggle("hidden", !(name === "playing" && state.touchOn));
    $("key-hints").classList.toggle("hidden", !(name === "playing" && !state.touchOn && state.mode !== "training"));
    $("hero-action-bar").classList.toggle("hidden", name !== "playing" || state.touchOn);
    $("training-bar").classList.toggle("hidden", !(name === "playing" && state.mode === "training"));
  }

  function updateAudioLabels() {
    const muted = AudioFX.isMuted();
    $("btn-audio-title").textContent = muted ? "Sound: OFF" : "Sound: ON";
    $("btn-audio-hud").textContent = muted ? "🔇" : "🔊";
  }

  function updateSpecialEffectUI() {
    const on = !!state.specialEffect;
    const label = on ? "Special Effect: ON" : "Special Effect: OFF";
    const tip = on
      ? "Special Effect: ON (ultimate plays in separate window)"
      : "Special Effect: OFF (ultimate plays on the arena screen)";
    const titleBtn = $("btn-sfx-title");
    if (titleBtn) {
      titleBtn.textContent = label;
      titleBtn.title = tip;
      titleBtn.setAttribute("aria-pressed", String(on));
    }
    const pauseBtn = $("btn-sfx-pause");
    if (pauseBtn) {
      pauseBtn.textContent = label;
      pauseBtn.title = tip;
      pauseBtn.setAttribute("aria-pressed", String(on));
      pauseBtn.classList.toggle("is-off", !on);
      pauseBtn.classList.add("sfx-menu-btn");
    }
    const hudBtn = $("btn-sfx-hud");
    if (hudBtn) {
      hudBtn.textContent = "FX";
      hudBtn.title = tip;
      hudBtn.setAttribute("aria-label", label);
      hudBtn.setAttribute("aria-pressed", String(on));
      hudBtn.classList.toggle("is-off", !on);
    }
  }

  function toggleSpecialEffect() {
    AudioFX.unlock();
    AudioFX.uiClick();
    state.specialEffect = !state.specialEffect;
    saveSpecialEffect(state.specialEffect);
    Engine.setSpecialEffect(state.specialEffect);
    updateSpecialEffectUI();
  }

  function showBanner(text, sub = "", duration = 1.0) {
    const el = $("banner");
    $("banner-text").textContent = text;
    $("banner-sub").textContent = sub;
    el.classList.remove("hidden");
    // retrigger pop animation
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
    clearTimeout(state.bannerTimer);
    if (duration > 0) {
      state.bannerTimer = setTimeout(() => el.classList.add("hidden"), duration * 1000);
    }
  }

  function buildTagChips() {
    const container = $("roster-tags");
    if (!container || !REG) return;
    const tags = ["all", ...REG.getAllTags().slice(0, 8)];
    container.innerHTML = tags.map((t) =>
      `<button class="chip-btn ${state.rosterTag === t ? "active" : ""}" data-tag="${t}">${t === "all" ? "All" : t}</button>`
    ).join("");
    container.querySelectorAll("[data-tag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        state.rosterTag = btn.dataset.tag;
        buildTagChips();
        buildRosterCards();
        refreshSelectUI();
      });
    });
  }

  function buildRosterCards() {
    const container = $("roster-cards");
    container.innerHTML = "";
    const list = REG ? REG.filter({ query: state.rosterQuery, tag: state.rosterTag }) : DATA.FIGHTERS;
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "roster-empty";
      empty.textContent = `No fighters match "${state.rosterQuery}".`;
      container.append(empty);
      return;
    }
    list.forEach((f) => {
      const btn = document.createElement("button");
      btn.className = "roster-card";
      btn.dataset.id = f.id;
      const portraitSvg = (window.CharacterParts && window.CharacterParts.renderPortraitSvg)
        ? window.CharacterParts.renderPortraitSvg(f, 0) : "";
      btn.innerHTML = `
        <div class="card-swatch" style="background: linear-gradient(135deg, ${f.colors.primary}, ${f.colors.secondary});"></div>
        <div class="roster-card-portrait">${portraitSvg}</div>
        <div class="card-badges"></div>
        <div class="card-name">${f.name}</div>
        <div class="card-role">${f.role}</div>
      `;
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        if (f.sounds?.select) AudioFX.playRecipe(f.sounds.select);
        if (state.mode === "arcade" || state.mode === "survival" || state.mode === "tournament") {
          state.p1Id = f.id;
          const others = DATA.FIGHTERS.filter((x) => x.id !== f.id);
          state.p2Id = (others[0] || f).id;
        } else if (state.mode === "tag") {
          if (state.pickingSlot === 1) { state.p1Id = f.id; state.pickingSlot = 2; }
          else if (state.pickingSlot === 2) { state.p1PartnerId = f.id; state.pickingSlot = 3; }
          else if (state.pickingSlot === 3) { state.p2Id = f.id; state.pickingSlot = 4; }
          else { state.p2PartnerId = f.id; state.pickingSlot = 1; }
        } else {
          if (state.pickingSlot === 1) {
            state.p1Id = f.id;
            state.pickingSlot = 2;
          } else {
            state.p2Id = f.id;
            state.pickingSlot = 1;
          }
        }
        refreshSelectUI();
      });
      container.appendChild(btn);
    });
  }

  function buildArenaCards() {
    const container = $("arena-cards");
    container.innerHTML = "";
    DATA.ARENAS.forEach((a) => {
      const btn = document.createElement("button");
      btn.className = "arena-card";
      btn.dataset.id = a.id;
      btn.style.background = a.swatch;
      btn.textContent = a.name;
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        state.arenaId = a.id;
        refreshSelectUI();
      });
      container.appendChild(btn);
    });
  }

  function renderStatBars(containerId, fighter) {
    const d = fighter.stats.display;
    const rows = [
      ["PWR", d.power, fighter.colors.primary],
      ["SPD", d.speed, "#38d6ff"],
      ["RNG", d.range, "#34d399"],
      ["DEF", d.defense, "#c084fc"],
    ];
    $(containerId).innerHTML = rows.map(([label, val, color]) => `
      <div class="stat-row">
        <span>${label}</span>
        <div class="stat-track"><div class="stat-fill" style="width:${val}%;background:${color};"></div></div>
      </div>
    `).join("");
  }

  function refreshSelectUI() {
    const modeMeta = {
      quick: ["QUICK BATTLE", "Pick P1 & CPU rival (alternates each click)"],
      arcade: ["ARCADE LADDER", "Beat four rivals and your mirror in a 5-stage run"],
      versus: ["2P LOCAL VERSUS", "Shared keyboard — alternate clicks pick P1 / P2"],
      training: ["TRAINING DOJO", "Infinite HP & energy — practice combos and clashes"],
      tag: ["TAG RELAY (2v2)", "Pick P1 Lead, P1 Partner, P2 Lead & P2 Partner (tag with V / M)"],
      tournament: ["TOURNAMENT CUP", "Seeded 4- or 8-fighter single-elimination championship"],
      survival: ["SURVIVAL GAUNTLET", `Endless solo waves (+28% HP on win) • Best Streak: ${loadBestStreak()}`],
    };
    const [title, desc] = modeMeta[state.mode] || modeMeta.quick;
    $("select-mode-title").textContent = title;
    $("select-mode-desc").textContent = desc;
    $("difficulty-group").classList.toggle("hidden", state.mode === "versus" || state.mode === "training");
    $("preview-p2-tag").textContent = state.mode === "versus" ? "P2" : state.mode === "training" ? "DUMMY" : state.mode === "arcade" ? "STAGE 1" : state.mode === "tag" ? "CPU TEAM" : state.mode === "tournament" ? "CUP SEED" : state.mode === "survival" ? "WAVE 1" : "CPU";
    $("roster-pick-label").textContent = state.mode === "arcade" || state.mode === "survival" || state.mode === "tournament"
      ? "CHOOSE YOUR CHAMPION"
      : state.mode === "tag"
        ? (["", "PICKING P1 LEAD", "PICKING P1 PARTNER", "PICKING CPU LEAD", "PICKING CPU PARTNER"][state.pickingSlot] || "PICKING P1 LEAD")
        : state.pickingSlot === 1 ? "PICKING PLAYER 1" : (state.mode === "versus" ? "PICKING PLAYER 2" : "PICKING OPPONENT");

    document.querySelectorAll("#roster-cards .roster-card").forEach((el) => {
      const id = el.dataset.id;
      const isP1 = id === state.p1Id;
      const isP2 = id === state.p2Id;
      const isP1Sub = state.mode === "tag" && id === state.p1PartnerId;
      const isP2Sub = state.mode === "tag" && id === state.p2PartnerId;
      el.classList.toggle("selected-p1", (isP1 || isP1Sub) && !isP2 && !isP2Sub);
      el.classList.toggle("selected-p2", (isP2 || isP2Sub) && !isP1 && !isP1Sub);
      el.classList.toggle("selected-both", (isP1 || isP1Sub) && (isP2 || isP2Sub));
      const badges = el.querySelector(".card-badges");
      badges.innerHTML = "";
      if (isP1) badges.innerHTML += `<span class="mini-badge p1-tag">${state.mode === "tag" ? "P1★" : "P1"}</span>`;
      if (isP1Sub) badges.innerHTML += `<span class="mini-badge p1-tag">P1+</span>`;
      if (isP2) badges.innerHTML += `<span class="mini-badge p2-tag">${state.mode === "versus" ? "P2" : state.mode === "tag" ? "CPU★" : "CPU"}</span>`;
      if (isP2Sub) badges.innerHTML += `<span class="mini-badge p2-tag">CPU+</span>`;
    });

    document.querySelectorAll("#arena-cards .arena-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.arenaId);
    });

    const f1 = DATA.FIGHTERS.find((f) => f.id === state.p1Id) || DATA.FIGHTERS[0];
    const f2 = DATA.FIGHTERS.find((f) => f.id === state.p2Id) || DATA.FIGHTERS[1] || f1;
    if (Combat.isEvolutionLocked(f1.evolutions?.[state.p1Stage])) state.p1Stage = 0;
    if (Combat.isEvolutionLocked(f2.evolutions?.[state.p2Stage])) state.p2Stage = 0;
    document.querySelectorAll(".stage-btn").forEach((btn) => {
      const slot = Number(btn.dataset.slot);
      const stg = Number(btn.dataset.stage);
      const f = slot === 1 ? f1 : f2;
      const ev = f.evolutions?.[stg];
      const locked = stg > 0 && Combat.isEvolutionLocked(ev);
      btn.disabled = locked;
      btn.classList.toggle("locked", locked);
      btn.title = locked ? `${ev?.name || "Stage " + stg} (Reserved — locked)` : (ev?.name || `Stage ${stg}`);
      btn.classList.toggle("active", stg === (slot === 1 ? state.p1Stage : state.p2Stage));
    });
    const ev1 = REG ? REG.getEvolution(f1, state.p1Stage) : null;
    const ev2 = REG ? REG.getEvolution(f2, state.p2Stage) : null;
    const sp1List = (f1.specials || [f1.special]).filter(Boolean).map((s) => s.name).join(" / ");
    const sp2List = (f2.specials || [f2.special]).filter(Boolean).map((s) => s.name).join(" / ");
    $("preview-p1-name").textContent = state.p1Stage > 0 && ev1 ? `${f1.name} · ${ev1.name}` : f1.name;
    $("preview-p1-role").textContent = f1.role;
    $("preview-p1-moves").textContent = `SP: ${sp1List} • ULT: ${f1.ultName}`;
    renderStatBars("preview-p1-stats", f1);

    $("preview-p2-name").textContent = state.p2Stage > 0 && ev2 ? `${f2.name} · ${ev2.name}` : f2.name;
    $("preview-p2-role").textContent = f2.role;
    $("preview-p2-moves").textContent = `SP: ${sp2List} • ULT: ${f2.ultName}`;
    renderStatBars("preview-p2-stats", f2);

    [f1,f2].forEach((def,i) => {
      const slot = i+1;
      const el = $("preview-p"+slot+"-moves");
      if (!def.rig) return;
      const stage = i ? state.p2Stage : state.p1Stage;
      const canvas = $("canvas-preview-p"+slot);
      el.textContent = def.summary || def.role;
      const row = document.createElement("span");
      row.className = "preview-techniques";
      [...def.specials,def.ult].forEach((_,j) => {
        const move = j===3 ? REG.getUlt(def,stage) : REG.getSpecial(def,j,stage);
        const button = document.createElement("button");
        button.type = "button";
        button.innerHTML = window.ActionIcons.render(move.icon,def.colors,32);
        button.title = move.name+" · "+move.cost+" EN · "+move.description;
        button.setAttribute("aria-label",button.title);
        button.onclick = () => {
          AudioFX.unlock();
          AudioFX.playRecipe(move.sfx);
          Renderer.previewMove(canvas,def,move);
          el.firstChild.textContent = button.title;
        };
        row.append(button);
      });
      el.append(row);
    });
    const sub = $("title-roster-sub");
    if (sub) sub.textContent = `Fast-paced combos • 3-stage evolutions • Energy clashes • ${DATA.FIGHTERS.length} fighters`;
  }

  // Mount once. Replacing a held button on evolution/tag would lose pointer capture.
  const controls = [
    ["charge", "power", "Stamina", "Q", "#faca54"],
    ["block", "blk", "Dodge", "E", "#74b8ff"],
    ["speed", "speed", "Speed", "B", "#44e4dc"],
    ["attack", "atk", "Normal 1", "Z", "#fafafa"],
    ["heavy", "heavy", "Normal 2", "X", "#ffab55"],
    ["special", "signature", "Signature", "R", "#9aee88"],
    ["ult", "ult", "Final", "F", "#ff657b"]
  ].map(([action, style, label, key, color]) => {
    const mobile = document.createElement("button");
    const desktop = document.createElement("button");
    mobile.className = "t-circ t-" + style;
    desktop.className = "hero-act-btn";
    for (const btn of [mobile, desktop]) {
      btn.dataset.action = action;
      btn.style.setProperty("--btn-color", color);
      btn.style.setProperty("--btn-glow", color + "77");
    }
    mobile.innerHTML = '<span class="t-icon"></span><span class="t-cost"></span><span class="t-cd hidden"></span><span class="t-sub"></span>';
    desktop.innerHTML = '<span class="act-icon"></span><span class="act-meta"><span class="act-name"></span><span class="act-cost"></span></span><span class="act-key"></span><span class="act-cd hidden"></span>';
    desktop.querySelector(".act-name").textContent = mobile.querySelector(".t-sub").textContent = label;
    desktop.querySelector(".act-key").textContent = key;
    $(action === "charge" ? "stamina-slot" : "attack-slots").append(mobile);
    $("hero-action-bar").append(desktop);
    return { action, label, mobile, desktop, cost: mobile.querySelector(".t-cost"),
      hint: desktop.querySelector(".act-cost"), timer: mobile.querySelector(".t-cd"), cd: desktop.querySelector(".act-cd") };
  });

  function syncKit(f, moves) {
    const col = REG.resolveColors(f.def, f.stage);
    const heavy = Combat.normal(f.def, f.stage, 0, true);
    const icons = ["charge", "block", "dash", f.def.normalIcon || "attack", heavy.icon, moves[0].icon, moves[3].icon];
    const descriptions = ["Hold to charge · Swipe up to evolve / revert", "Tap dodge · Hold guard",
      "Approach", f.def.combo[0].name, heavy.name, moves[0].name + (moves[1] ? " · ↑ " + moves[1].name + " · ← " + (moves[2]?.name || "—") : ""), moves[3].name];
    controls.forEach(({mobile, desktop, label, cost, action}, i) => {
      mobile.querySelector(".t-icon").innerHTML = ActionIcons.render(icons[i], col, action === "attack" ? 64 : 48);
      desktop.querySelector(".act-icon").innerHTML = ActionIcons.render(icons[i], col, 22);
      mobile.title = desktop.title = label + " · " + descriptions[i];
      mobile.setAttribute("aria-label", mobile.title);
      cost.classList.toggle("hidden", action === "attack" || action === "block" || action === "heavy");
    });
  }

  function updateControls(f, moves) {
    const next = f.def.evolutions[f.stage + 1];
    const nextLocked = next && Combat.isEvolutionLocked(next);
    const canRevert = (!next || nextLocked) && f.stage > 0;
    const evolved = next && !nextLocked && f.energy >= next.energyCost;
    for (const {action, mobile, desktop, cost, hint, timer, cd} of controls) {
      let price = 0, remaining = 0, note = "FREE";
      switch (action) {
        case "charge":
          note = canRevert ? "↑ BASE" : !next ? "MAX" : nextLocked ? "LOCKED" : (evolved ? "↑ EVO" : "↑ " + next.energyCost);
          mobile.classList.toggle("evolve-ready", !!(evolved || canRevert));
          desktop.classList.toggle("evolve-ready", !!(evolved || canRevert));
          break;
        case "block": remaining = f.dashCooldown; note = f.state === "block" ? "GUARD" : "HOLD"; break;
        case "speed": price = Combat.rules.speedCost; remaining = f.speedCooldown; break;
        case "special": price = moves[0].cost; remaining = f.specialCooldowns[0]; break;
        case "ult": price = moves[3].cost; remaining = f.ultCooldown; break;
      }
      const time = remaining > 0 ? (Math.ceil(remaining * 10) / 10).toFixed(1) : "";
      const short = price ? String(price) : note;
      if (cost.textContent !== short) {
        cost.textContent = short;
        hint.textContent = price ? short + " EN" : note;
      }
      if (timer.textContent !== time) {
        timer.textContent = cd.textContent = time;
        timer.classList.toggle("hidden", !time);
        cd.classList.toggle("hidden", !time);
      }
      const close = action === "speed" && Math.abs(Engine.getWorld().fighters[1].x - f.x) <= Combat.rules.spacing + 1;
      const low = f.energy < price || close;
      const ready = !time && !low;
      mobile.classList.toggle("ready", ready);
      desktop.classList.toggle("ready", ready);
      mobile.classList.toggle("no-en", low);
      desktop.classList.toggle("on-cd", !!time);
      mobile.classList.toggle("on-cd", !!time);
    }
    const guide = $("variant-guide");
    if (!guide.classList.contains("hidden")) {
      guide.textContent = moves.slice(0,3).map((m,i) => {
        if (!m) return "";
        const cd = f.specialCooldowns[i];
        const status = cd > 0 ? (Math.ceil(cd*10)/10).toFixed(1) + "s" : f.energy >= m.cost ? "READY" : "LOW";
        return ["Tap","↑","←"][i] + "  " + m.name + "  ·  " + m.cost + " EN  " + status;
      }).filter(Boolean).join("\n");
    }
  }

  function shuffledIds(exclude = []) {
    const arr = DATA.FIGHTERS.map((f) => f.id).filter((id) => !exclude.includes(id));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function createBracket(size = state.bracketSize) {
    const others = shuffledIds([state.p1Id]);
    const seeds = [state.p1Id, ...others.slice(0, size - 1)];
    const r0 = [];
    for (let i = 0; i < size; i += 2) r0.push({ a: seeds[i], b: seeds[i + 1], winner: null });
    const rounds = [r0];
    let n = r0.length;
    while (n > 1) {
      n = Math.floor(n / 2);
      rounds.push(Array.from({ length: n }, () => ({ a: null, b: null, winner: null })));
    }
    state.bracket = { size, rounds, curRound: 0, curMatch: 0, champion: null };
    return state.bracket;
  }

  function findNextPlayerBracketMatch(br) {
    for (let r = 0; r < br.rounds.length; r++) {
      for (let m = 0; m < br.rounds[r].length; m++) {
        const match = br.rounds[r][m];
        if (!match.a || !match.b || match.winner) continue;
        if (match.a === state.p1Id || match.b === state.p1Id) {
          br.curRound = r; br.curMatch = m;
          return match;
        }
        // Auto-resolve AI-only match cleanly
        match.winner = Math.random() < 0.5 ? match.a : match.b;
        const nextR = br.rounds[r + 1];
        if (nextR) {
          const dst = nextR[Math.floor(m / 2)];
          if (m % 2 === 0) dst.a = match.winner; else dst.b = match.winner;
        }
      }
    }
    const last = br.rounds[br.rounds.length - 1][0];
    br.champion = last?.winner || null;
    return null;
  }

  function renderBracket() {
    const br = state.bracket;
    if (!br) return;
    const active = br.champion ? null : findNextPlayerBracketMatch(br);
    const grid = $("bracket-grid");
    const names = (id) => (DATA.FIGHTERS.find((f) => f.id === id)?.name || "TBD");
    const roundNames = br.rounds.length === 3 ? ["Quarterfinals", "Semifinals", "Grand Final"] : ["Semifinals", "Grand Final"];
    grid.innerHTML = br.rounds.map((round, ri) => `
      <div class="b-col">
        <h4>${roundNames[ri] || `Round ${ri + 1}`}</h4>
        ${round.map((m, mi) => {
          const isCur = active && ri === br.curRound && mi === br.curMatch;
          const aCls = m.winner ? (m.winner === m.a ? "win" : "lose") : "";
          const bCls = m.winner ? (m.winner === m.b ? "win" : "lose") : "";
          return `<div class="b-match ${isCur ? "active" : ""}">
            <div class="b-row ${aCls}"><span>${names(m.a)}</span><span>${m.a === state.p1Id ? "YOU" : m.winner === m.a && m.winner ? "W" : ""}</span></div>
            <div class="b-row ${bCls}"><span>${names(m.b)}</span><span>${m.b === state.p1Id ? "YOU" : m.winner === m.b && m.winner ? "W" : ""}</span></div>
          </div>`;
        }).join("")}
      </div>
    `).join("");
    const btn = $("btn-bracket-next");
    if (br.champion) {
      $("bracket-sub").textContent = br.champion === state.p1Id ? `🏆 CHAMPION: ${names(br.champion)}!` : `Eliminated — Winner: ${names(br.champion)}`;
      btn.textContent = "NEW CUP";
    } else if (active) {
      const opp = active.a === state.p1Id ? active.b : active.a;
      $("bracket-sub").textContent = `Next: ${names(state.p1Id)} vs ${names(opp)}`;
      btn.textContent = "NEXT MATCH";
    }
    document.querySelectorAll("#bracket-size-group [data-bsize]").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.bsize) === br.size);
    });
  }

  function launchNow() {
    clearTimeout(state.waitTimer);
    const opts = state.pendingMatch;
    if (!opts) return;
    state.pendingMatch = null;
    const p1Def = DATA.FIGHTERS.find((f) => f.id === opts.p1Id) || DATA.FIGHTERS[0];
    const p2Def = DATA.FIGHTERS.find((f) => f.id === opts.p2Id) || DATA.FIGHTERS[1] || p1Def;
    $("p1-portrait").dataset.portraitKey = `${p1Def.id}:0`;
    $("p2-portrait").dataset.portraitKey = `${p2Def.id}:0`;
    Renderer.renderPortrait($("p1-portrait"), p1Def, 0);
    Renderer.renderPortrait($("p2-portrait"), p2Def, 0);
    $("p1-name").textContent = p1Def.name;
    $("p2-name").textContent = p2Def.name;
    $("hud-mode-pill").textContent = opts.mode === "arcade"
      ? `ARCADE ${opts.arcadeIndex + 1}/${opts.arcadeOpponents.length}`
      : opts.mode === "survival"
        ? `SURVIVAL #${state.survivalStreak + 1}`
        : opts.mode === "tournament"
          ? `CUP R${(state.bracket?.curRound || 0) + 1}`
          : opts.mode === "tag"
            ? "TAG 2v2"
            : opts.mode.toUpperCase();
    if (opts.mode === "training") {
      document.querySelectorAll("[data-dummy]").forEach((b) => b.classList.toggle("active", b.dataset.dummy === "idle"));
    }
    $("clash-ui").classList.add("hidden");
    showScreen("playing");
    Engine.startMatch(opts);
  }

  function showWaitingScreen(opts) {
    state.pendingMatch = opts;
    state.waitStart = performance.now();
    const f1 = DATA.FIGHTERS.find((f) => f.id === opts.p1Id) || DATA.FIGHTERS[0];
    const f2 = DATA.FIGHTERS.find((f) => f.id === opts.p2Id) || DATA.FIGHTERS[1] || f1;
    const arena = DATA.ARENAS.find((a) => a.id === opts.arenaId) || DATA.ARENAS[0];
    $("wait-mode-label").textContent = opts.mode === "survival" ? `SURVIVAL WAVE ${state.survivalStreak + 1}` : opts.mode === "tag" ? "TAG RELAY (2v2)" : opts.mode.toUpperCase();
    $("wait-arena-label").textContent = arena.name.toUpperCase();
    $("wait-arena-bar").style.background = arena.swatch;
    $("wait-p1-name").textContent = f1.name;
    $("wait-p1-role").textContent = f1.role;
    $("wait-p2-name").textContent = f2.name;
    $("wait-p2-role").textContent = f2.role;
    $("wait-sub-label").textContent = opts.mode === "survival" ? `BEST: ${loadBestStreak()}` : "READY";
    $("wait-tip").textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    const wp1 = $("wait-p1-partner"), wp2 = $("wait-p2-partner");
    if (opts.mode === "tag" && opts.p1Team && opts.p2Team) {
      const sub1 = DATA.FIGHTERS.find((f) => f.id === opts.p1Team[1]);
      const sub2 = DATA.FIGHTERS.find((f) => f.id === opts.p2Team[1]);
      wp1.textContent = `Partner: ${sub1 ? sub1.name : "TBD"} (V)`;
      wp2.textContent = `Partner: ${sub2 ? sub2.name : "TBD"}`;
      wp1.classList.remove("hidden"); wp2.classList.remove("hidden");
    } else {
      wp1.classList.add("hidden"); wp2.classList.add("hidden");
    }
    $("wait-progress-fill").style.width = "0%";
    showScreen("waiting");
    clearTimeout(state.waitTimer);
    state.waitTimer = setTimeout(launchNow, 2400);
  }

  function startSelectedMatch(advance = false) {
    AudioFX.unlock();
    AudioFX.uiClick();
    if (state.mode === "tournament" && !advance) {
      createBracket(state.bracketSize);
      renderBracket();
      showScreen("bracket");
      return;
    }
    if (state.mode === "arcade" && !advance) {
      const others = shuffledIds([state.p1Id]);
      const ladderSize = Math.min(4, others.length);
      state.arcadeOpponents = [...others.slice(0, ladderSize), state.p1Id];
      state.arcadeIndex = 0;
      state.p2Id = state.arcadeOpponents[0];
    }
    if (state.mode === "survival" && !advance) {
      state.survivalStreak = 0;
      state.survivalHpRatio = 1;
      state.survivalEnergy = 35;
      state.p2Id = shuffledIds([state.p1Id])[0] || state.p1Id;
      state.arenaId = DATA.ARENAS[Math.floor(Math.random() * DATA.ARENAS.length)].id;
    }
    const opts = {
      p1Id: state.p1Id,
      p2Id: state.p2Id,
      arenaId: state.arenaId,
      mode: state.mode,
      difficulty: state.mode === "arcade"
        ? (state.arcadeIndex >= 3 ? "apex" : state.arcadeIndex >= 1 ? "rival" : "novice")
        : state.mode === "survival"
          ? (state.survivalStreak >= 5 ? "apex" : state.survivalStreak >= 2 ? "rival" : "novice")
          : state.difficulty,
      arcadeIndex: state.arcadeIndex,
      arcadeOpponents: state.arcadeOpponents,
    };
    if (state.mode === "tag") {
      opts.p1Team = [state.p1Id, state.p1PartnerId === state.p1Id ? (shuffledIds([state.p1Id])[0] || state.p1Id) : state.p1PartnerId];
      opts.p2Team = [state.p2Id, state.p2PartnerId === state.p2Id ? (shuffledIds([state.p2Id])[0] || state.p2Id) : state.p2PartnerId];
    }
    if (state.mode === "survival") {
      opts.p1StartHpRatio = state.survivalHpRatio;
      opts.p1StartEnergy = state.survivalEnergy;
    }
    showWaitingScreen(opts);
  }

  function renderRoundPips(elId, won) {
    const el = $(elId);
    let html = "";
    for (let i = 0; i < DATA.ROUNDS_TO_WIN; i++) {
      html += `<span class="round-pip ${i < won ? "won" : ""}"></span>`;
    }
    el.innerHTML = html;
  }

  // Cache only currently displayed kits so a returning relay fighter refreshes the HUD.
  const hudKits = {};
  function updateEnergy(f, prefix) {
    let kit = hudKits[prefix];
    if (!kit || kit.fighter !== f || kit.stage !== f.stage) {
      const specials = [0, 1, 2].map(i => REG.getSpecial(f.def, i, f.stage));
      const ult = REG.getUlt(f.def, f.stage);
      kit = { fighter: f, stage: f.stage, moves: [...specials, ult] };
      hudKits[prefix] = kit;
      $(prefix + "-energy").parentElement.querySelectorAll(".e-tick").forEach((tick, i) => {
        const move = kit.moves[i];
        tick.hidden = !move;
        if (move) {
          tick.style[prefix === "p1" ? "left" : "right"] = move.cost + "%";
          tick.title = move.name + " (" + move.cost + ")";
        }
      });
      if (prefix === "p1") syncKit(f, kit.moves);
    }
    const ready = kit.moves.findLastIndex((move, i) => move && f.energy >= move.cost &&
      (i === 3 ? f.ultCooldown : f.specialCooldowns[i]) <= 0);
    $(prefix + "-energy").classList.toggle("ready", ready === 3);
    const status = f.state === "charge" ? "CHARGING" : ["SIGNATURE", "SP2", "SP3", "FINAL"][ready];
    $(prefix + "-energy-lbl").textContent = Math.floor(f.energy) + " EN" + (status ? " · " + status : "");
    return kit.moves;
  }

  function updateHUD(w) {
    if (state.screen !== "playing" && state.screen !== "paused") return;
    document.body.classList.toggle("directed-shot", !!w.shot);
    const [p1, p2] = w.fighters;

    const hp1 = Math.max(0, p1.hp / p1.maxHp) * 100;
    const hp2 = Math.max(0, p2.hp / p2.maxHp) * 100;
    $("p1-hp").style.width = `${hp1}%`;
    $("p1-hp-ghost").style.width = `${Math.max(0, p1.hpGhost / p1.maxHp) * 100}%`;
    $("p1-hp-text").textContent = `${Math.round(p1.hp)}`;
    $("p1-energy").style.width = `${(p1.energy / p1.maxEnergy) * 100}%`;
    const moves = updateEnergy(p1, "p1");
    $("p1-guard").style.width = `${(p1.guard / p1.maxGuard) * 100}%`;
    const p1Stage = p1.stage || 0;
    const p1Ev = REG ? REG.getEvolution(p1.def, p1Stage) : null;
    $("p1-form").classList.toggle("hidden", p1Stage <= 0 && !p1.overdrive);
    $("p1-form").classList.toggle("apex", p1Stage >= 2);
    if (p1Ev && p1Stage > 0) $("p1-form").textContent = p1Ev.name.toUpperCase();
    renderRoundPips("p1-rounds", p1.roundsWon);

    updateControls(p1, moves);

    $("p2-hp").style.width = `${hp2}%`;
    $("p2-hp-ghost").style.width = `${Math.max(0, p2.hpGhost / p2.maxHp) * 100}%`;
    $("p2-hp-text").textContent = `${Math.round(p2.hp)}`;
    $("p2-energy").style.width = `${(p2.energy / p2.maxEnergy) * 100}%`;
    updateEnergy(p2, "p2");
    $("p2-guard").style.width = `${(p2.guard / p2.maxGuard) * 100}%`;
    const p2Stage = p2.stage || 0;
    const p2Ev = REG ? REG.getEvolution(p2.def, p2Stage) : null;
    $("p2-form").classList.toggle("hidden", p2Stage <= 0 && !p2.overdrive);
    $("p2-form").classList.toggle("apex", p2Stage >= 2);
    if (p2Ev && p2Stage > 0) $("p2-form").textContent = p2Ev.name.toUpperCase();
    renderRoundPips("p2-rounds", p2.roundsWon);

    const c1 = $("p1-combo");
    c1.classList.toggle("hidden", p1.comboCount < 2);
    if (p1.comboCount >= 2) {
      $("p1-combo-num").textContent = p1.comboCount;
      $("p1-combo-dmg").textContent = `${p1.comboDamage} DMG`;
    }
    const c2 = $("p2-combo");
    c2.classList.toggle("hidden", p2.comboCount < 2);
    if (p2.comboCount >= 2) {
      $("p2-combo-num").textContent = p2.comboCount;
      $("p2-combo-dmg").textContent = `${p2.comboDamage} DMG`;
    }

    $("hud-round-label").textContent = w.mode === "training" ? "TRAINING" : `ROUND ${w.round}`;
    const timerVal = w.mode === "training" ? "∞" : Math.ceil(w.timer);
    $("hud-timer").textContent = timerVal;
    $("hud-timer").classList.toggle("urgent", w.mode !== "training" && w.timer <= 15);

    // Keep portraits & names synced during evolutions, reverts, and Tag Relay swaps
    for (let s = 0; s < 2; s++) {
      const pre = s === 0 ? "p1" : "p2";
      const cur = w.fighters[s];
      const portEl = $(pre + "-portrait");
      const nameEl = $(pre + "-name");
      const stageNow = cur.stage || 0;
      const pKey = `${cur.def.id}:${stageNow}`;
      if (nameEl && nameEl.textContent !== cur.def.name) nameEl.textContent = cur.def.name;
      if (portEl && portEl.dataset.portraitKey !== pKey) {
        portEl.dataset.portraitKey = pKey;
        Renderer.renderPortrait(portEl, cur.def, stageNow);
      }
    }
    if (w.teams) {
      for (let s = 0; s < 2; s++) {
        const pre = s === 0 ? "p1" : "p2";
        const team = w.teams[s];
        const alt = team.members[1 - team.activeIdx];
        const chip = $(pre + "-partner");
        if (chip && alt) {
          chip.classList.remove("hidden");
          const hpPct = Math.max(0, Math.round((alt.hp / alt.maxHp) * 100));
          const cd = team.tagCd > 0 ? ` · ${team.tagCd.toFixed(0)}s` : "";
          chip.innerHTML = `<span class="p-dot" style="background:${alt.hp > 0 ? alt.def.colors.primary : '#475569'}"></span>${alt.def.name} ${hpPct}%${cd}`;
          chip.disabled = alt.hp <= 0 || team.tagCd > 0;
        }
      }
    } else {
      $("p1-partner")?.classList.add("hidden");
      $("p2-partner")?.classList.add("hidden");
    }

    if (w.mode === "training") {
      $("training-stats").textContent = `Last Hit: ${w.lastHitText} | Max Combo: ${p1.maxComboHit}`;
    }
  }

  function handleMatchEnd(info) {
    const p1Won = info.winner.slot === 0;
    const isArcadeNext = info.mode === "arcade" && p1Won && info.arcadeIndex + 1 < info.arcadeTotal;

    if (info.mode === "tournament" && state.bracket) {
      const br = state.bracket;
      const match = br.rounds[br.curRound]?.[br.curMatch];
      if (match) {
        match.winner = info.winner.def.id;
        const nextR = br.rounds[br.curRound + 1];
        if (nextR) {
          const dst = nextR[Math.floor(br.curMatch / 2)];
          if (br.curMatch % 2 === 0) dst.a = match.winner; else dst.b = match.winner;
        } else {
          br.champion = match.winner;
        }
      }
      renderBracket();
      showScreen("bracket");
      return;
    }

    if (info.mode === "survival") {
      if (p1Won) {
        state.survivalStreak += 1;
        saveBestStreak(state.survivalStreak);
        state.survivalHpRatio = Math.min(1, (info.winner.hp / info.winner.maxHp) + 0.28);
        state.survivalEnergy = Math.round(info.winner.energy * 0.5);
        $("result-eyebrow").textContent = `WAVE ${state.survivalStreak} CLEARED!`;
        $("result-winner").textContent = `${info.winner.def.name} SURVIVES`;
        $("btn-result-next").textContent = "Next Wave";
        $("btn-result-next").dataset.action = "survival_next";
      } else {
        $("result-eyebrow").textContent = `STREAK ENDED • BEST: ${loadBestStreak()}`;
        $("result-winner").textContent = `${state.survivalStreak} WINS`;
        $("btn-result-next").textContent = "Retry Gauntlet";
        $("btn-result-next").dataset.action = "survival_retry";
      }
      $("result-stats").innerHTML = `
        <div class="r-stat"><strong>${state.survivalStreak}</strong><span>Streak</span></div>
        <div class="r-stat"><strong>${loadBestStreak()}</strong><span>Best</span></div>
        <div class="r-stat"><strong>${info.elapsed}s</strong><span>Duration</span></div>
      `;
      showScreen("result");
      return;
    }

    $("result-eyebrow").textContent = info.mode === "versus"
      ? (p1Won ? "PLAYER 1 VICTORY" : "PLAYER 2 VICTORY")
      : (p1Won ? (info.mode === "arcade" && !isArcadeNext ? "CHAMPION CROWNED!" : "VICTORY") : "DEFEAT");
    $("result-winner").textContent = `${info.winner.def.name} WINS`;

    const statsTarget = info.winner;
    $("result-stats").innerHTML = `
      <div class="r-stat"><strong>${statsTarget.totalDamageDealt}</strong><span>Total DMG</span></div>
      <div class="r-stat"><strong>${statsTarget.maxComboHit}</strong><span>Max Combo</span></div>
      <div class="r-stat"><strong>${info.elapsed}s</strong><span>Duration</span></div>
    `;

    $("btn-result-next").textContent = isArcadeNext ? "Next Challenger" : "Rematch";
    $("btn-result-next").dataset.action = isArcadeNext ? "next" : "rematch";
    showScreen("result");
  }

  function togglePause() {
    if (state.screen === "playing") {
      Engine.setPaused(true);
      showScreen("paused");
    } else if (state.screen === "paused") {
      Engine.setPaused(false);
      showScreen("playing");
    }
  }

  function bindEvents() {
    // Title mode buttons
    document.querySelectorAll("#screen-title [data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.unlock();
        AudioFX.uiClick();
        state.mode = btn.dataset.mode;
        state.pickingSlot = 1;
        refreshSelectUI();
        showScreen("select");
      });
    });

    // Difficulty chips
    document.querySelectorAll("#difficulty-group [data-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        state.difficulty = btn.dataset.diff;
        document.querySelectorAll("#difficulty-group [data-diff]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    // Select actions
    $("btn-select-back").addEventListener("click", () => {
      AudioFX.uiClick();
      Engine.startDemo();
      showScreen("title");
    });
    $("btn-start-match").addEventListener("click", () => startSelectedMatch());

    // Audio & Special Effect toggles
    $("btn-audio-title").addEventListener("click", () => { AudioFX.toggleMute(); updateAudioLabels(); });
    $("btn-audio-hud").addEventListener("click", () => { AudioFX.toggleMute(); updateAudioLabels(); });
    $("btn-sfx-title")?.addEventListener("click", toggleSpecialEffect);
    $("btn-sfx-pause")?.addEventListener("click", toggleSpecialEffect);
    $("btn-sfx-hud")?.addEventListener("click", toggleSpecialEffect);
    $("btn-touch-toggle").addEventListener("click", () => {
      resetPointers();
      Engine.clearInputs();
      state.touchOn = !state.touchOn;
      $("touch-controls").classList.toggle("hidden", !(state.screen === "playing" && state.touchOn));
      $("hero-action-bar").classList.toggle("hidden", !(state.screen === "playing" && !state.touchOn));
      $("key-hints").classList.toggle("hidden", !(state.screen === "playing" && !state.touchOn && state.mode !== "training"));
    });

    // Roster search & evolution preview toggles
    const searchEl = $("roster-search");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        state.rosterQuery = searchEl.value;
        buildRosterCards();
        refreshSelectUI();
      });
    }
    document.querySelectorAll(".stage-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = Number(btn.dataset.slot);
        const stg = Number(btn.dataset.stage);
        const f = DATA.FIGHTERS.find((x) => x.id === (slot === 1 ? state.p1Id : state.p2Id));
        if (stg > 0 && f && Combat.isEvolutionLocked(f.evolutions?.[stg])) return;
        AudioFX.uiClick();
        if (slot === 1) state.p1Stage = stg;
        else state.p2Stage = stg;
        const wrap = btn.parentElement;
        if (wrap) wrap.querySelectorAll(".stage-btn").forEach((b) => b.classList.toggle("active", b === btn));
        refreshSelectUI();
      });
    });

    // Pause / Result
    $("btn-pause").addEventListener("click", togglePause);
    $("btn-resume").addEventListener("click", togglePause);
    $("btn-restart-match").addEventListener("click", () => {
      AudioFX.uiClick();
      showScreen("playing");
      Engine.restartMatch();
    });
    $("btn-quit-menu").addEventListener("click", () => {
      AudioFX.uiClick();
      Engine.startDemo();
      showScreen("title");
    });

    $("btn-result-next").addEventListener("click", () => {
      AudioFX.uiClick();
      const act = $("btn-result-next").dataset.action;
      if (act === "next") {
        state.arcadeIndex += 1;
        state.p2Id = state.arcadeOpponents[state.arcadeIndex];
        startSelectedMatch(true);
      } else if (act === "survival_next") {
        state.p2Id = shuffledIds([state.p1Id])[0] || state.p1Id;
        state.arenaId = DATA.ARENAS[Math.floor(Math.random() * DATA.ARENAS.length)].id;
        startSelectedMatch(true);
      } else if (act === "survival_retry") {
        startSelectedMatch(false);
      } else {
        showScreen("playing");
        Engine.restartMatch();
      }
    });
    // Waiting screen & Bracket screen buttons + partner tag buttons
    $("btn-wait-start")?.addEventListener("click", () => { AudioFX.uiClick(); launchNow(); });
    $("btn-wait-cancel")?.addEventListener("click", () => {
      clearTimeout(state.waitTimer); state.pendingMatch = null;
      AudioFX.uiClick(); refreshSelectUI(); showScreen("select");
    });
    $("btn-bracket-back")?.addEventListener("click", () => { AudioFX.uiClick(); refreshSelectUI(); showScreen("select"); });
    $("btn-bracket-new")?.addEventListener("click", () => { AudioFX.uiClick(); createBracket(state.bracketSize); renderBracket(); });
    $("btn-bracket-next")?.addEventListener("click", () => {
      AudioFX.uiClick();
      if (!state.bracket || state.bracket.champion) { createBracket(state.bracketSize); renderBracket(); return; }
      const m = findNextPlayerBracketMatch(state.bracket);
      if (!m) { renderBracket(); return; }
      state.p2Id = m.a === state.p1Id ? m.b : m.a;
      state.arenaId = DATA.ARENAS[Math.floor(Math.random() * DATA.ARENAS.length)].id;
      startSelectedMatch(true);
    });
    document.querySelectorAll("#bracket-size-group [data-bsize]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        state.bracketSize = Number(btn.dataset.bsize);
        createBracket(state.bracketSize);
        renderBracket();
      });
    });
    $("p1-partner")?.addEventListener("click", () => { AudioFX.uiClick(); Engine.tagSwitch(0); });
    $("p2-partner")?.addEventListener("click", () => { AudioFX.uiClick(); Engine.tagSwitch(1); });
    $("btn-result-select").addEventListener("click", () => {
      AudioFX.uiClick();
      refreshSelectUI();
      showScreen("select");
    });
    $("btn-result-menu").addEventListener("click", () => {
      AudioFX.uiClick();
      Engine.startDemo();
      showScreen("title");
    });

    // Controls modal
    $("btn-controls-open").addEventListener("click", () => {
      state.controlsReturnTo = "title";
      $("screen-controls").classList.remove("hidden");
    });
    $("btn-controls-pause").addEventListener("click", () => {
      state.controlsReturnTo = "paused";
      $("screen-controls").classList.remove("hidden");
    });
    $("btn-controls-close").addEventListener("click", () => {
      $("screen-controls").classList.add("hidden");
    });

    // Training dummy toggles
    document.querySelectorAll("#training-bar [data-dummy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.uiClick();
        Engine.setDummyMode(btn.dataset.dummy);
        document.querySelectorAll("#training-bar [data-dummy]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    const controlsOpen = () => !$("screen-controls").classList.contains("hidden");
    const isEditable = (el) => !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
    // Keyboard input (PC) with UI-focus guard, Space scroll prevention, and repeat protection
    window.addEventListener("keydown", (e) => {
      if (isEditable(document.activeElement) || isEditable(e.target)) return;
      if (e.code === "KeyH" && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && state.screen === "title" && !controlsOpen()) {
        $("screen-title").classList.toggle("hidden");
        return;
      }
      if (e.code === "Escape" && !e.repeat && (state.screen === "playing" || state.screen === "paused")) {
        togglePause();
        return;
      }
      if (state.screen === "waiting" && !e.repeat && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault(); launchNow(); return;
      }
      if (state.screen !== "playing" || controlsOpen()) return;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      AudioFX.unlock();
      Engine.setInputKey(e.code, true);
    });
    window.addEventListener("keyup", (e) => {
      Engine.setInputKey(e.code, false);
    });

    // Clear stuck keys on focus loss or tab switch
    window.addEventListener("blur", () => resetPointers());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { resetPointers(); Engine.clearInputs(); }
    });

    // Mouse Controls on active game canvas (Left = Normal Attack, Right = Punch / ATK 1)
    const gameCanvas = $("game-canvas");
    if (gameCanvas) {
      gameCanvas.addEventListener("mousedown", (e) => {
        if (state.screen !== "playing" || controlsOpen()) return;
        if (e.button === 0) {
          e.preventDefault();
          AudioFX.unlock();
          Engine.setAction("attack", true, "p1");
        } else if (e.button === 2) {
          e.preventDefault();
          AudioFX.unlock();
          Engine.setAction("special", true, "p1");
        }
      });
      gameCanvas.addEventListener("contextmenu", (e) => {
        if (state.screen === "playing" && !controlsOpen()) {
          e.preventDefault();
        }
      });
    }
    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) Engine.setAction("attack", false, "p1");
      if (e.button === 2) Engine.setAction("special", false, "p1");
    });

    // Touch Controls: Virtual Joystick + 7 Circular Action Buttons (semantic data-action)
    const joy = $("touch-joystick");
    const knob = $("joy-knob");
    let activeJoy = null;
    const touches = new Map();
    let horizontal = 0, up = false, down = false;
    function endJoy(e) {
      if (e && e.pointerId !== activeJoy) return;
      activeJoy = null;
      horizontal = 0;
      up = down = false;
      knob.style.transform = "translate(0px, 0px)";
      Engine.setStickX(0);
      const cancel = e?.type === "pointercancel" || e?.type === "lostpointercapture";
      Engine.setAction("up", false, "p1", "stick", cancel);
      Engine.setAction("down", false, "p1", "stick", cancel);
    }
    resetPointers = () => {
      endJoy();
      touches.forEach(({btn}) => btn.classList.remove("pressed"));
      $("variant-guide").classList.add("hidden");
      touches.clear();
    };
    // A quick upward flick must not earn energy before the transformation check.
    advanceTouches = tick => {
      for (const [id,t] of touches) {
        if (!t.used && t.chargeAt && tick >= t.chargeAt) {
          t.chargeAt = 0;
          Engine.setAction("charge", true, "p1", id);
        }
      }
    };
    const pulse = action => {
      Engine.setAction(action, true, "p1", "gesture");
      Engine.setAction(action, false, "p1", "gesture");
    };
    if (joy && knob) {
      const setDirs = (dx, dy) => {
        const magnitude = Math.abs(dx);
        horizontal = magnitude > (horizontal ? 0.16 : 0.24) ? Math.sign(dx) * (0.3 + 0.7 * magnitude) : 0;
        Engine.setStickX(horizontal);
        up = dy < (up ? -0.27 : -0.4);
        down = dy > (down ? 0.32 : 0.45);
        Engine.setAction("up", up, "p1", "stick");
        Engine.setAction("down", down, "p1", "stick");
        for (const t of touches.values()) {
          if (t.btn.dataset.action !== "block" || t.used) continue;
          if (magnitude < 0.3) t.armed = true;
          if (t.armed && magnitude > 0.82) {
            t.used = true;
            pulse("dash");
          }
        }
      };
      const updateJoy = (clientX, clientY) => {
        const rect = joy.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.36;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        setDirs(dx / maxR, dy / maxR);
      };
      joy.addEventListener("lostpointercapture", endJoy);
      joy.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        AudioFX.unlock();
        if (activeJoy !== null) return;
        activeJoy = e.pointerId;
        joy.setPointerCapture(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });
      joy.addEventListener("pointermove", (e) => {
        if (e.pointerId !== activeJoy) return;
        updateJoy(e.clientX, e.clientY);
      });
      joy.addEventListener("pointerup", endJoy);
      joy.addEventListener("pointercancel", endJoy);
    }

    // Keep a finger bound to its original control until release or cancellation.
    document.querySelectorAll("#touch-controls [data-action], #hero-action-bar [data-action]").forEach(btn => {
      const action = btn.dataset.action;
      const signature = action === "special";
      btn.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (state.screen !== "playing" || Engine.getWorld()?.shot ||
            [...touches.values()].some(t => t.btn === btn)) return;
        AudioFX.unlock();
        btn.setPointerCapture(e.pointerId);
        const chargeAt = action === "charge" ? Engine.getWorld().inputTick + Combat.rules.chargeHoldTicks : 0;
        touches.set(e.pointerId, { btn, x: e.clientX, y: e.clientY, chargeAt, armed: !horizontal, used: false });
        btn.classList.add("pressed");
        if (signature) $("variant-guide").classList.remove("hidden");
        else if (!chargeAt) Engine.setAction(action, true, "p1", e.pointerId);
      });
      function track(e) {
        const t = touches.get(e.pointerId);
        if (!t || t.btn !== btn || t.used) return;
        const up = t.y - e.clientY, left = t.x - e.clientX;
        if (action === "charge" && up > Combat.rules.swipe && up > Math.abs(left)) {
          t.used = true;
          Engine.setAction("charge", false, "p1", e.pointerId);
        } else if (signature && Math.max(up, left) > Combat.rules.variantSwipe) {
          t.used = true;
          t.variant = up >= left ? "special2" : "special3";
        }
      }
      btn.addEventListener("pointermove", track);
      function release(e) {
        const t = touches.get(e.pointerId);
        if (!t || t.btn !== btn) return;
        const cancelled = e.type !== "pointerup";
        if (!cancelled) track(e);
        touches.delete(e.pointerId);
        btn.classList.remove("pressed");
        if (signature) $("variant-guide").classList.add("hidden");
        else Engine.setAction(action, false, "p1", e.pointerId, cancelled);
        if (cancelled) return;
        if (action === "charge" && t.used) pulse("overdrive");
        if (signature) pulse(t.variant || "special");
      }
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) btn.addEventListener(type, release);
    });
  }

  // Boot
  buildTagChips();
  buildRosterCards();
  buildArenaCards();
  refreshSelectUI();
  updateAudioLabels();
  Engine.setSpecialEffect(state.specialEffect);
  updateSpecialEffectUI();
  bindEvents();

  Engine.init($("game-canvas"), {
    onResetInputs: () => resetPointers(),
    onInputTick: tick => advanceTouches(tick),
    onBanner: showBanner,
    onHudUpdate: updateHUD,
    onClashStart: () => $("clash-ui").classList.remove("hidden"),
    onClashUpdate: (pct) => {
      $("clash-p1-bar").style.width = `${pct}%`;
      $("clash-p2-bar").style.width = `${100 - pct}%`;
      $("clash-spark").style.left = `${pct}%`;
    },
    onClashEnd: () => $("clash-ui").classList.add("hidden"),
    onMatchEnd: handleMatchEnd,
    onTick: (time) => {
      if (state.screen === "select") {
        const f1 = DATA.FIGHTERS.find((f) => f.id === state.p1Id) || DATA.FIGHTERS[0];
        const f2 = DATA.FIGHTERS.find((f) => f.id === state.p2Id) || DATA.FIGHTERS[1] || f1;
        Renderer.drawPreview($("canvas-preview-p1"), f1, time, state.p1Stage);
        Renderer.drawPreview($("canvas-preview-p2"), f2, time + 0.9, state.p2Stage);
      } else if (state.screen === "waiting" && state.pendingMatch) {
        const opts = state.pendingMatch;
        const f1 = DATA.FIGHTERS.find((f) => f.id === opts.p1Id) || DATA.FIGHTERS[0];
        const f2 = DATA.FIGHTERS.find((f) => f.id === opts.p2Id) || DATA.FIGHTERS[1] || f1;
        Renderer.drawPreview($("wait-canvas-p1"), f1, time, state.p1Stage);
        Renderer.drawPreview($("wait-canvas-p2"), f2, time + 0.7, state.p2Stage);
        const pct = Math.min(100, ((performance.now() - state.waitStart) / 2400) * 100);
        const bar = $("wait-progress-fill");
        if (bar) bar.style.width = pct + "%";
      }
    },
  });

  Engine.startDemo();
  showScreen("title");
})();
