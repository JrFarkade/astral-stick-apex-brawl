// Shared by the match, controls and Studio. Never mutate the registered pack.
window.Combat = (() => {
  const rules = {
    charge: 32, guardDrain: 14, guardRegen: 11, parry: .17, tapTicks: 9,
    dodgeCooldown: .52, dodgeRecovery: .1, bufferTicks: 7,
    speedCost: 12, speedCooldown: 1.1, speedDuration: .25, speedRate: 1640, spacing: 72,
    swipe: 40, variantSwipe: 32, chargeHoldTicks: 5,
    specialCooldowns: [.6, 1.4, 2.8], finalCooldown: 5
  };
  const slots = ["special", "special2", "special3"];
  function isEvolutionLocked(ev) {
    return !ev || !!ev.locked || ev.available === false || !!ev.reserved;
  }
  function normal(def, stage, step = 0, heavy = false, context = null) {
    const profile = def.normals || {};
    const index = heavy ? (profile.heavyStep ?? def.combo.length - 1) : step;
    const source = def.combo[index] || def.combo[0];
    const ev = CharacterRegistry.getEvolution(def, stage);
    const overrides = ev?.moveOverrides || {};
    const base = { ...source, ...overrides[source.id] };
    if (context && (profile.contextual?.[context] || overrides[context])) {
      const cm = profile.contextual?.[context] || {};
      return { ...base, ...cm, ...(overrides[context] || {}), contextual: context, heavy: true };
    }
    if (!heavy) return base;
    // Preserve the equipped finisher's rig pose, weapon count, joint sampler and audio.
    return { ...base, name: base.name + " · Power", heavy: true,
      startup: Math.max(.19, base.startup + .055), recovery: Math.max(.30, base.recovery + .09),
      dmg: Math.round(base.dmg * 1.17), guardDmg: (base.guardDmg || 12) + 6,
      kbX: base.kbX * 1.22, kbY: Math.min(-260, base.kbY),
      hitstop: Math.max(.075, base.hitstop || 0), ...profile.heavy, ...overrides.heavy };
  }
  function route(f, action) {
    if (f.normalKind === "heavy" || f.comboBuffer) return false;
    const next = f.comboStep + 1;
    const ev = CharacterRegistry.getEvolution(f.def, f.stage || 0);
    const maxLen = ev?.comboLength ?? f.def.combo.length;
    const routes = ev?.routes || f.def.normals?.routes;
    const path = routes?.[f.comboStep];
    if (path && !path.includes(action)) return false;
    return next < Math.min(maxLen, f.def.combo.length);
  }
  // An input can wait in the short queue until these same checks pass for either side.
  function eligible(f, opp, action) {
    const free = ["idle","run","jump","fall","charge","block"].includes(f.state);
    const attacking = f.state === "attack";
    if (!free && !attacking) return false;
    switch (action) {
      case "attack": case "heavy": return free || route(f, action);
      case "up": return free && f.jumpsLeft > 0;
      case "block": case "charge": return free && f.y >= GAME_DATA.GROUND_Y - 2;
      case "speed": return free && f.energy >= rules.speedCost && !f.speedCooldown &&
        Math.abs(opp.x - f.x) > rules.spacing + 1;
      case "overdrive": {
        const nextEv = f.def.evolutions[f.stage + 1];
        if (!nextEv || isEvolutionLocked(nextEv)) return free && f.stage > 0;
        return free && f.energy >= nextEv.energyCost;
      }
    }
    if (attacking && f.normalKind === "heavy") return false;
    if (action === "dash") return !f.dashCooldown;
    if (action === "ult") {
      const ult = CharacterRegistry.getUlt(f.def, f.stage);
      return !!ult && f.energy >= ult.cost && !f.ultCooldown;
    }
    const i = slots.indexOf(action);
    const move = i >= 0 && CharacterRegistry.getSpecial(f.def, i, f.stage);
    return !!move && f.energy >= move.cost && !f.specialCooldowns[i];
  }
  return { rules, slots, eligible, normal, route, isEvolutionLocked };
})();
