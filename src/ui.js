// UI controller: screens, character/arena select, HUD, inputs, touch controls
(() => {
  const DATA = window.GAME_DATA;
  const Engine = window.GameEngine;
  const Renderer = window.Renderer;
  const AudioFX = window.AudioFX;

  const $ = (id) => document.getElementById(id);

  const state = {
    screen: "title", // title | select | playing | paused | result
    mode: "quick",
    difficulty: "rival",
    p1Id: "kurogami",
    p2Id: "akagami",
    p1Stage: 0,
    p2Stage: 0,
    rosterQuery: "",
    rosterTag: "all",
    arenaId: "spire",
    pickingSlot: 1, // 1 or 2 when in quick/versus/training
    arcadeOpponents: [],
    arcadeIndex: 0,
    bannerTimer: 0,
    touchOn: ("ontouchstart" in window) || navigator.maxTouchPoints > 0,
    controlsReturnTo: "title",
  };
  const REG = window.CharacterRegistry;

  let resetPointers = () => {};
  function showScreen(name) {
    if (state.screen !== name) {
      resetPointers();
      Engine.clearInputs();
    }
    state.screen = name;
    document.body.classList.remove("directed-shot");
    $("screen-title").classList.toggle("hidden", name !== "title");
    $("screen-select").classList.toggle("hidden", name !== "select");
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
        if (state.mode === "arcade") {
          state.p1Id = f.id;
          const others = DATA.FIGHTERS.filter((x) => x.id !== f.id);
          state.p2Id = (others[0] || f).id;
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
    };
    const [title, desc] = modeMeta[state.mode] || modeMeta.quick;
    $("select-mode-title").textContent = title;
    $("select-mode-desc").textContent = desc;
    $("difficulty-group").classList.toggle("hidden", state.mode === "versus" || state.mode === "training");
    $("preview-p2-tag").textContent = state.mode === "versus" ? "P2" : state.mode === "training" ? "DUMMY" : state.mode === "arcade" ? "STAGE 1" : "CPU";
    $("roster-pick-label").textContent = state.mode === "arcade"
      ? "CHOOSE YOUR CHAMPION"
      : state.pickingSlot === 1 ? "PICKING PLAYER 1" : (state.mode === "versus" ? "PICKING PLAYER 2" : "PICKING OPPONENT");

    document.querySelectorAll("#roster-cards .roster-card").forEach((el) => {
      const id = el.dataset.id;
      const isP1 = id === state.p1Id;
      const isP2 = id === state.p2Id;
      el.classList.toggle("selected-p1", isP1 && !isP2);
      el.classList.toggle("selected-p2", isP2 && !isP1);
      el.classList.toggle("selected-both", isP1 && isP2);
      const badges = el.querySelector(".card-badges");
      badges.innerHTML = "";
      if (isP1) badges.innerHTML += `<span class="mini-badge p1-tag">P1</span>`;
      if (isP2) badges.innerHTML += `<span class="mini-badge p2-tag">${state.mode === "versus" ? "P2" : "CPU"}</span>`;
    });

    document.querySelectorAll("#arena-cards .arena-card").forEach((el) => {
      el.classList.toggle("active", el.dataset.id === state.arenaId);
    });

    const f1 = DATA.FIGHTERS.find((f) => f.id === state.p1Id) || DATA.FIGHTERS[0];
    const f2 = DATA.FIGHTERS.find((f) => f.id === state.p2Id) || DATA.FIGHTERS[1] || f1;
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
      if (!def.elastic) return;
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

  function buildHeroActionBar(p1Def) {
    const bar = $("hero-action-bar");
    if (!bar || !p1Def) return;
    const ico = window.ActionIcons;
    const col = p1Def.colors;
    const specs = (p1Def.specials || []).slice(0, 3);
    const spActions = ["special", "special2", "special3"];
    const spLabels = ["RMB/R", "C", "SPC"];
    const tierColors = ["#22c55e", "#3b82f6", "#f59e0b"];
    const buttons = [
      { id: "stamina", action: "charge", keyLabel: "Q", name: "Stamina", costLabel: "HOLD", icon: ico ? ico.render("charge", col, 22) : "", color: "#eab308" },
      { id: "block", action: "block", keyLabel: "E", name: "Block", costLabel: "PARRY", icon: ico ? ico.render("block", col, 22) : "", color: "#3b82f6" },
      { id: "hit", action: "attack", keyLabel: "LMB/Z", name: "Normal Hit", costLabel: "0 EN", icon: ico ? ico.render(p1Def.normalIcon || "attack", col, 22) : "", color: "#cbd5e1" },
    ];

    specs.forEach((sp, i) => {
      if (!sp) return;
      buttons.push({
        id: `atk${i + 1}`,
        action: spActions[i],
        keyLabel: spLabels[i],
        name: sp.name,
        costLabel: `${sp.cost} EN`,
        icon: ico ? ico.render(sp.icon, col, 22) : "",
        color: tierColors[i] || col.primary,
      });
    });
    if (p1Def.ult) {
      buttons.push({
        id: "atk4",
        action: "ult",
        keyLabel: "F",
        name: p1Def.ult.name || p1Def.ultName,
        costLabel: `${p1Def.ult.cost} EN`,
        icon: ico ? ico.render(p1Def.ult.icon, col, 22) : "",
        color: "#ef4444",
      });
    }

    bar.innerHTML = buttons.map((b) => `
      <button class="hero-act-btn" data-act="${b.id}" data-action="${b.action}" style="--btn-color:${b.color};--btn-glow:${b.color}66;">
        ${b.icon}
        <span class="act-meta">
          <span class="act-name">${b.name}</span>
          <span class="act-cost">${b.costLabel}</span>
        </span>
        <span class="act-key">${b.keyLabel}</span>
        <span class="act-cd hidden"></span>
      </button>
    `).join("");

    bar.querySelectorAll(".hero-act-btn").forEach((btn) => {
      const action = btn.dataset.action;
      const down = (e) => {
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        e.stopPropagation();
        AudioFX.unlock();
        Engine.setAction(action, true, "p1", e.pointerId);
      };
      const up = (e) => {
        e.preventDefault();
        Engine.setAction(action, false, "p1", e.pointerId);
      };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointercancel", up);
      btn.addEventListener("lostpointercapture", up);
    });
  }

  function syncTouchIcons(p1Def) {
    const ico = window.ActionIcons;
    if (!ico || !p1Def) return;
    const col = p1Def.colors;
    const set = (id, preset, sz) => {
      const el = $(id);
      if (el) el.innerHTML = ico.render(preset, col, sz);
    };
    const setCost = (id, val) => {
      const el = $(id);
      if (el) el.textContent = val;
    };
    set("t-ico-stamina", "charge", 50);
    set("t-ico-block", "block", 48);
    set("t-ico-hit", p1Def.normalIcon || "attack", 70);
    const sps = p1Def.specials || [];
    set("t-ico-atk1", sps[0] ? sps[0].icon : "orb", 48);
    set("t-ico-atk2", sps[1] ? sps[1].icon : "wave", 48);
    set("t-ico-atk3", sps[2] ? sps[2].icon : "fan", 50);
    set("t-ico-atk4", p1Def.ult ? p1Def.ult.icon : "beam", 54);
    setCost("t-cost-atk1", sps[0] ? sps[0].cost : 20);
    setCost("t-cost-atk2", sps[1] ? sps[1].cost : 35);
    setCost("t-cost-atk3", sps[2] ? sps[2].cost : 55);
    setCost("t-cost-atk4", p1Def.ult ? p1Def.ult.cost : 80);
  }

  function startSelectedMatch(advance = false) {
    AudioFX.unlock();
    AudioFX.uiClick();
    if (state.mode === "arcade" && !advance) {
      // Capped 5-stage ladder (works cleanly even with 100+ fighters!)
      const others = DATA.FIGHTERS.filter((f) => f.id !== state.p1Id).map((f) => f.id);
      for (let i = others.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [others[i], others[j]] = [others[j], others[i]];
      }
      const ladderSize = Math.min(4, others.length);
      state.arcadeOpponents = [...others.slice(0, ladderSize), state.p1Id];
      state.arcadeIndex = 0;
      state.p2Id = state.arcadeOpponents[0];
    }

    const p1Def = DATA.FIGHTERS.find((f) => f.id === state.p1Id) || DATA.FIGHTERS[0];
    const p2Def = DATA.FIGHTERS.find((f) => f.id === state.p2Id) || DATA.FIGHTERS[1] || p1Def;
    Renderer.renderPortrait($("p1-portrait"), p1Def, 0);
    Renderer.renderPortrait($("p2-portrait"), p2Def, 0);
    $("p1-name").textContent = p1Def.name;
    $("p2-name").textContent = p2Def.name;
    $("hud-mode-pill").textContent = state.mode === "arcade"
      ? `ARCADE ${state.arcadeIndex + 1}/${state.arcadeOpponents.length}`
      : state.mode.toUpperCase();

    if (state.mode === "training") {
      document.querySelectorAll("[data-dummy]").forEach(b => b.classList.toggle("active", b.dataset.dummy === "idle"));
    }
    $("clash-ui").classList.add("hidden");
    showScreen("playing");

    Engine.startMatch({
      p1Id: state.p1Id,
      p2Id: state.p2Id,
      arenaId: state.arenaId,
      mode: state.mode,
      difficulty: state.mode === "arcade"
        ? (state.arcadeIndex >= 3 ? "apex" : state.arcadeIndex >= 1 ? "rival" : "novice")
        : state.difficulty,
      arcadeIndex: state.arcadeIndex,
      arcadeOpponents: state.arcadeOpponents,
    });
  }

  function renderRoundPips(elId, won) {
    const el = $(elId);
    let html = "";
    for (let i = 0; i < DATA.ROUNDS_TO_WIN; i++) {
      html += `<span class="round-pip ${i < won ? "won" : ""}"></span>`;
    }
    el.innerHTML = html;
  }

  // Cache each resolved kit until its fighter or form changes.
  const hudKits = new WeakMap();
  function updateEnergy(f, prefix) {
    let kit = hudKits.get(f);
    if (!kit || kit.stage !== f.stage) {
      const specials = [0, 1, 2].map(i => REG.getSpecial(f.def, i, f.stage));
      const ult = REG.getUlt(f.def, f.stage);
      kit = { stage: f.stage, moves: [...specials, ult] };
      hudKits.set(f, kit);
      $(prefix + "-energy").parentElement.querySelectorAll(".e-tick").forEach((tick, i) => {
        const move = kit.moves[i];
        tick.hidden = !move;
        if (move) {
          tick.style[prefix === "p1" ? "left" : "right"] = move.cost + "%";
          tick.title = move.name + " (" + move.cost + ")";
        }
      });
      if (prefix === "p1") {
        const def = { ...f.def, specials, ult };
        buildHeroActionBar(def);
        syncTouchIcons(def);
        kit.moves.forEach((move, i) => {
          const btn = document.querySelector(`#touch-controls [data-role="atk${i+1}"]`);
          btn.disabled = !move;
          btn.title = move ? move.name : "Unavailable for this fighter";
          if (!move) {
            $("t-cost-atk" + (i+1)).textContent = "?";
            $("t-cd-atk" + (i+1)).classList.add("hidden");
            btn.classList.remove("ready", "on-cd", "pressed", "no-en");
          }
        });
      }
    }
    const ready = kit.moves.findLastIndex((move, i) => move && f.energy >= move.cost &&
      (i === 3 ? f.ultCooldown : f.specialCooldowns[i]) <= 0);
    $(prefix + "-energy").classList.toggle("ready", ready === 3);
    $(prefix + "-energy-lbl").textContent = ready < 0 ? "ENERGY" : `ATK ${ready+1} READY`;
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

    const p1SpCds = p1.specialCooldowns || [0, 0, 0];
    const p1UltCd = p1.ultCooldown || 0;

    // Sync desktop 7-button hero action bar (energy readiness + cooldowns)
    const bar = $("hero-action-bar");
    if (bar && !bar.classList.contains("hidden")) {
      bar.querySelectorAll(".hero-act-btn").forEach((btn) => {
        const act = btn.dataset.act;
        let ready = true;
        let cd = 0;
        const i = Number(act.slice(3)) - 1;
        if (moves[i]) {
          cd = i === 3 ? p1UltCd : p1SpCds[i];
          ready = p1.energy >= moves[i].cost && cd <= 0;
        }
        btn.classList.toggle("ready", ready);
        btn.classList.toggle("on-cd", cd > 0);
        const cdEl = btn.querySelector(".act-cd");
        if (cdEl) {
          cdEl.classList.toggle("hidden", cd <= 0);
          if (cd > 0) cdEl.textContent = cd.toFixed(1) + "s";
        }
      });
    }

    // Sync mobile 7-button touch controls (exact energy + cooldown overlays)
    const touchSpecs = moves.map((move, i) => ["atk" + (i+1), move, i === 3 ? p1UltCd : p1SpCds[i]]);
    touchSpecs.forEach(([role, move, cd]) => {
      const btn = document.querySelector(`#touch-controls [data-role="${role}"]`);
      if (!btn || !move) return;
      const hasEn = p1.energy >= move.cost;
      btn.classList.toggle("ready", hasEn && cd <= 0);
      btn.classList.toggle("no-en", !hasEn && cd <= 0);
      btn.classList.toggle("on-cd", cd > 0);
      const cdEl = $(`t-cd-${role}`);
      if (cdEl) {
        cdEl.classList.toggle("hidden", cd <= 0);
        if (cd > 0) cdEl.textContent = cd.toFixed(1);
      }
    });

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

    if (w.mode === "training") {
      $("training-stats").textContent = `Last Hit: ${w.lastHitText} | Max Combo: ${p1.maxComboHit}`;
    }
  }

  function handleMatchEnd(info) {
    const p1Won = info.winner.slot === 0;
    const isArcadeNext = info.mode === "arcade" && p1Won && info.arcadeIndex + 1 < info.arcadeTotal;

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

    // Audio toggles
    $("btn-audio-title").addEventListener("click", () => { AudioFX.toggleMute(); updateAudioLabels(); });
    $("btn-audio-hud").addEventListener("click", () => { AudioFX.toggleMute(); updateAudioLabels(); });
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
        AudioFX.uiClick();
        const slot = Number(btn.dataset.slot);
        const stg = Number(btn.dataset.stage);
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
      if ($("btn-result-next").dataset.action === "next") {
        state.arcadeIndex += 1;
        state.p2Id = state.arcadeOpponents[state.arcadeIndex];
        startSelectedMatch(true);
      } else {
        showScreen("playing");
        Engine.restartMatch();
      }
    });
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
      if (e.code === "Escape" && !e.repeat && (state.screen === "playing" || state.screen === "paused")) {
        togglePause();
        return;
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
      Engine.setAction("up", false, "p1", "stick");
      Engine.setAction("down", false, "p1", "stick");
    }
    resetPointers = () => {
      endJoy();
      touches.forEach(({btn}) => btn.classList.remove("pressed"));
      touches.clear();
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
    document.querySelectorAll("#touch-controls [data-action]").forEach(btn => {
      const action = btn.dataset.action;
      btn.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (btn.disabled || state.screen !== "playing") return;
        AudioFX.unlock();
        btn.setPointerCapture(e.pointerId);
        touches.set(e.pointerId, { btn, startY: e.clientY, armed: !horizontal, used: false });
        btn.classList.add("pressed");
        Engine.setAction(action, true, "p1", e.pointerId);
      });
      const release = e => {
        const t = touches.get(e.pointerId);
        if (!t) return;
        touches.delete(e.pointerId);
        if (![...touches.values()].some(other => other.btn === btn)) btn.classList.remove("pressed");
        Engine.setAction(action, false, "p1", e.pointerId);
        if (action === "charge" && e.type === "pointerup" && t.startY - e.clientY > 40) pulse("overdrive");
      };
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) btn.addEventListener(type, release);
    });
  }

  // Boot
  buildTagChips();
  buildRosterCards();
  buildArenaCards();
  refreshSelectUI();
  updateAudioLabels();
  bindEvents();

  Engine.init($("game-canvas"), {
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
      }
    },
  });

  Engine.startDemo();
  showScreen("title");
})();
