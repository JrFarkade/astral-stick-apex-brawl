// Run with Node and Playwright against a running local game server.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.GAME_URL || "http://127.0.0.1:8081/";
const errors = [];
async function pageFor(browser, options = {}, manual = false) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options });
  page.setDefaultTimeout(7000);
  page.on("requestfailed", req => errors.push([req.url(), req.failure()]));
  page.on("pageerror", e => errors.push(e.stack));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  if (manual) await page.addInitScript(() => {
    // Control presentation time only. Use the real game, UI and Canvas renderer.
    let callbacks = [], now = 0;
    window.requestAnimationFrame = cb => callbacks.push(cb);
    window.advance = (frames = 1, hz = 60) => {
      for (let i = 0; i < frames; i++) {
        now += 1000 / hz;
        callbacks.splice(0).forEach(cb => cb(now));
      }
    };
  });
  await page.goto(url);
  await page.waitForFunction(() => window.GameEngine?.getWorld(), null, { polling: 50 });
  return page;
}

function regression() {
  const E = GameEngine;
  const click = selector => document.querySelector(selector).click();
  const check = (test, name) => { if (!test) throw Error(name); };
  const tap = (action, side = "p1") => {
    E.setAction(action, true, side);
    E.setAction(action, false, side);
  };
  let w, a, b;
  function start(id = "kurogami", mode = "versus") {
    E.startMatch({mode, p1Id:id, p2Id:id});
    w = E.getWorld();
    w.phase = "fighting";
    [a,b] = w.fighters;
    a.x = 500;
    b.x = 570;
  }
  advance();
  click('[data-mode="arcade"]');
  const search = document.querySelector("#roster-search");
  for (const value of ["<b>unknown</b>", ""]) {
    search.value = value;
    search.dispatchEvent(new Event("input"));
    if (value) check(document.querySelector(".roster-empty").textContent.includes(value), "literal search");
  }
  click("#btn-start-match");
  click("#btn-wait-start");
  const order = E.getWorld().arcadeOpponents.slice();
  check(order.length === 5 && new Set(order).size === 5, "ladder size");
  for (let i=0;i<5;i++) {
    w = E.getWorld();
    check(w.arcadeIndex === i && w.fighters[1].def.id === order[i], "stage " + i);
    check(w.difficulty === (i===0 ? "novice" : i<3 ? "rival" : "apex"), "difficulty");
    if (i===4) check(w.fighters[0].def.id === order[i], "mirror");
    // Shorten the score and clock, leave round handling and result navigation live.
    w.phase = "fighting";
    w.timer = 0;
    w.fighters[0].roundsWon = 1;
    w.fighters[1].hp = 1;
    advance();
    check(w.phase === "ko" && w.fighters[0].roundsWon === 2, "score");
    w.phaseTimer = 0;
    advance();
    check(w.phase === "match_over", "result");
    click("#btn-result-next");
    if(i<4)click("#btn-wait-start");
  }
  check(E.getWorld().arcadeIndex === 4 && E.getWorld().round === 1, "mirror rematch");
  click("#btn-pause");
  click("#btn-quit-menu");
  click('[data-mode="arcade"]');
  click("#btn-start-match");
  click("#btn-wait-start");
  check(E.getWorld().arcadeIndex === 0, "fresh ladder");
  // Prime the animation clock after pause before measuring a full second.
  advance();
  const positions = [];
  for (const hz of [30,60,120]) {
    start();
    b.x = 1120;
    E.setInputKey("KeyD", true);
    advance(hz, hz);
    positions.push(a.x);
    const x = a.x;
    E.setInputKey("KeyD", false);
    advance(12);
    check(a.x-x < 15 && a.state === "idle", "braking " + hz);
    tap("up"); advance(4);
    check(a.y < GAME_DATA.GROUND_Y && a.jumpsLeft === 1, "jump");
    tap("up"); advance();
    check(a.jumpsLeft === 0, "double jump");
    E.setInputKey("KeyS", true); advance(15);
    check(a.y === GAME_DATA.GROUND_Y, "fast fall");
  }
  check(Math.max(...positions)-Math.min(...positions)<0.001, "refresh rate travel " + positions);
  start();
  w.hitstop = 0.08;
  tap("attack"); advance(3);
  check(a.state === "idle", "hitstop");
  advance(4);
  check(a.state === "attack", "retained tap");
  tap("attack");
  for (let i=0;i<50 && !a.comboStep;i++) advance();
  check(a.comboStep === 1 && a.stateTime === 0, "combo timer");
  const hp = b.hp;
  advance(12);
  check(b.hp < hp, "follow-up damage");
  start();
  a.state = "hitstun"; a.hitstunDuration = 0.05;
  tap("dash"); advance(5);
  check(a.state === "dash", "late recovery buffer");
  start();
  a.state = "hitstun"; a.hitstunDuration = 0.3;
  tap("attack"); advance(23);
  check(a.state === "idle", "expired buffer");
  start();
  tap("attack"); E.setPaused(true); advance(10); E.setPaused(false); advance(3);
  check(a.state === "idle", "pause clears queue");
  start();
  E.setInputKey("KeyD",true); E.setInputKey("ArrowLeft",true); advance();
  check(a.vx>0 && b.vx<0, "versus direction isolation");
  window.dispatchEvent(new Event("blur")); advance(12);
  check(a.state === "idle" && b.state === "idle", "blur");
  start();
  tap("attack"); tap("attack","p2"); advance(10);
  check(a.hp === b.hp && a.hp < a.maxHp, "trade");
  start();
  b.hp = 1;
  tap("attack"); advance(15);
  check(w.phase === "ko" && a.roundsWon === 1, "single lethal contact");
  advance(23,10);
  check(w.round === 2 && w.fighters[0].roundsWon === 1 && w.fighters[1].hp === b.maxHp, "round reset");
  start();
  a.hp = b.hp = 1;
  tap("attack"); tap("attack","p2"); advance(12);
  check(w.phase === "ko" && !a.roundsWon && !b.roundsWon, "double KO draw");
  start();
  w.timer = 0; advance();
  check(w.phase === "ko" && !a.roundsWon && !b.roundsWon, "timeout draw");
  start();
  E.setInputKey("KeyK",true); tap("attack"); advance(10);
  check(a.state === "hitstun" && b.hp === b.maxHp, "parry");
  start();
  E.setInputKey("KeyK",true); advance(14);
  b.guard = 5; tap("attack"); advance(10); // account for passive guard drain
  check(b.state === "guardbreak" && b.hp < b.maxHp, "guard break");
  start();
  tap("attack"); tap("dash","p2"); advance(10);
  check(b.hp === b.maxHp, "dash dodge");
  start();
  a.x = b.x = GAME_DATA.STAGE_LEFT + 22; advance();
  check(b.x-a.x === 38, "corner separation");
  start();
  a.energy = 0; tap("special"); advance();
  check(a.state === "idle" && !a.specialCooldowns[0], "energy rejection");
  E.setInputKey("KeyQ", true); advance(10);
  check(a.energy > 0 && a.state === "charge", "charge");
  start("akagami");
  a.energy = b.energy = 100; b.x = 900;
  tap("ult"); tap("ult","p2");
  for (let i=0;i<90 && !w.clash;i++) advance();
  check(w.clash, "beam clash");
  w.clash.p1Power = 98; tap("attack"); advance();
  check(!w.clash && b.hp < b.maxHp, "clash resolution");
  start("ignis"); a.energy = 40; advance();
  check(document.querySelector("#p1-energy-lbl").textContent === "40 EN · SIGNATURE", "legacy cost");
  check(!document.querySelector(".t-signature").title.includes("↑"), "legacy unavailable");
  start("kurogami"); advance();
  check(document.querySelector(".t-signature").title.includes("↑"), "modern restored");
  start("kurogami","training");
  click('[data-dummy="guard"]'); advance();
  check(b.state === "block", "training guard");
  click('[data-dummy="spar"]'); advance(10);
  check(w.trainingDummy === "spar", "training spar");
  click('[data-dummy="idle"]'); advance(30,10);
  check(b.state === "idle", "training idle");
  for (const def of GAME_DATA.FIGHTERS) {
    for (const [i, key] of ["KeyR","KeyC","Space","KeyF"].entries()) {
      start(def.id); a.energy = 100;
      E.setInputKey(key,true); E.setInputKey(key,false); advance();
      const move = i === 3 ? def.ult : def.specials[i];
      check(a.state === (!move ? "idle" : i===3 ? "ult" : "special"), def.id + key);
      if (!move) continue;
      check(a.energy === 100-move.cost, "cost " + def.id + key);
      advance(10,10);
      if(move.type==="field")check(w.fields.some(z=>z.owner===a.slot && z.mode===move.fieldMode && z.life>0), "field "+def.id+key);
      advance(18,10);
      check(Number.isFinite(b.hp + a.x + b.x + a.energy + b.energy), "finite " + def.id + key);
      if(move.type!=="field"||move.fieldMode) check(b.hp < b.maxHp, "contact " + def.id + key);
      check(a.state !== "special" && a.state !== "ult", "recovery " + def.id + key);
    }
  }
  start();
  E.setStickX(0.5); advance(5);
  check(a.vx===a.def.stats.speed*0.5, "analog");
  E.setInputKey("KeyA", true); advance();
  check(a.vx===-a.def.stats.speed, "keyboard reversal");
  start();
  a.energy=100; tap("overdrive"); advance(30);
  check(a.stage===1, "awaken");
  tap("overdrive"); advance(30);
  check(a.stage===2, "apex");
  a.energy=0.001; advance();
  check(a.stage===0 && !a.overdrive,"depletion");
  start();
  a.energy=100; a.specialCooldowns[0]=0.07; tap("special"); advance(2);
  check(a.state==="idle" && a.energy===100,"cooldown lock");
  advance(4);
  check(a.state==="special","cooldown buffer");
  start();
  tap("attack"); advance(2); tap("special"); advance();
  check(a.state==="special","melee cancel");
  for (const [i,key] of ["KeyI","KeyY","KeyN","KeyO"].entries()) {
    start(); b.energy=100;
    E.setInputKey(key,true); E.setInputKey(key,false); advance();
    check(b.state === (i===3 ? "ult" : "special") && a.state==="idle", "P2 " + key);
  }
  for (const [i,arena] of GAME_DATA.ARENAS.entries()) {
    E.startMatch({mode:"quick",arenaId:arena.id,difficulty:["novice","rival","apex"][i]});
    w=E.getWorld(); w.phase="fighting"; advance(120,10);
    check(w.fighters.every(f=>Number.isFinite(f.hp+f.energy+f.x+f.y)), "AI on "+arena.id);
  }
  return {positions, order, fighters: GAME_DATA.FIGHTERS.length};
}

async function live(browser) {
  const page = await pageFor(browser);
  await page.click('[data-mode="training"]');
  await page.click("#btn-start-match");
  await page.click("#btn-wait-start");
  await page.waitForFunction(() => GameEngine.getWorld().phase === "fighting");
  await page.keyboard.down("d");
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].x > 825);
  await page.keyboard.up("d");
  const hit = () => page.evaluate(() => GameEngine.getWorld().fighters[1].hp);
  const initial = await hit();
  await page.mouse.click(640,360);
  await page.waitForFunction(hp => GameEngine.getWorld().fighters[1].hp < hp, initial);
  console.log("Quick mouse tap", initial, await hit());
  await page.keyboard.press("Escape");
  await page.click("#btn-restart-match");
  await page.waitForFunction(() => GameEngine.getWorld().phase === "fighting");
  await page.keyboard.press("z");
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].state === "attack");
  await page.keyboard.press("Escape");
  await page.click("#btn-quit-menu");
  await page.click('[data-mode="quick"]');
  await page.click("#btn-start-match");
  await page.click("#btn-wait-start");
  await page.waitForFunction(() => GameEngine.getWorld().timer < 98);
  await page.keyboard.press("Escape");
  const timer = () => page.evaluate(() => GameEngine.getWorld().timer);
  const t = await timer();
  await page.waitForTimeout(250);
  assert.equal(await timer(),t);
  await page.click("#btn-resume");
  await page.waitForFunction(time => GameEngine.getWorld().timer < time,t);
  console.log("Training, Quick Battle, pause and resume passed");
  await page.keyboard.press("Escape");
  await page.click("#btn-quit-menu");
  await page.click('[data-mode="versus"]');
  await page.click("#btn-start-match");
  await page.click("#btn-wait-start");
  await page.waitForFunction(() => GameEngine.getWorld().phase === "fighting");
  await page.keyboard.down("ArrowLeft");
  await page.waitForFunction(() => GameEngine.getWorld().fighters[1].x < 875);
  await page.keyboard.up("ArrowLeft");
  assert.equal(await page.evaluate(() => GameEngine.getWorld().fighters[0].x),360);
  await page.mouse.click(640,360,{button:"right"});
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].specialCooldowns[0] > 0);
  console.log("Local Versus, P2 arrows and right click passed");
  await page.goto(url + "studio.html");
  await page.waitForFunction(() => Number(document.getElementById("roster-count").textContent) === GAME_DATA.FIGHTERS.length && GAME_DATA.FIGHTERS.length >= 10);
  await page.close();
}

async function mobile(browser) {
  const page = await pageFor(browser, {hasTouch:true, isMobile:true, deviceScaleFactor:3, viewport:{width:900,height:450}});
  await page.tap('[data-mode="training"]');
  await page.tap("#btn-start-match");
  await page.tap("#btn-wait-start");
  await page.waitForFunction(() => GameEngine.getWorld().phase === "fighting");
  const dimensions = async () => page.evaluate(async () => {
    const draw = Renderer.renderWorld;
    return new Promise(resolve => {
      Renderer.renderWorld = (ctx,x,y,w) => {
        Renderer.renderWorld = draw;
        draw(ctx,x,y,w);
        resolve([x,y,ctx.canvas.width,ctx.canvas.height]);
      };
    });
  });
  assert.deepEqual(await dimensions(),[900,450,1800,900]);
  assert.equal(await page.locator("#touch-controls [data-action]:visible").count(),7);
  const center = async (selector,id) => {
    const {x,y,width,height} = await page.locator(selector).boundingBox();
    return {x:x+width/2,y:y+height/2,id};
  };
  const joy = await center("#touch-joystick",1);
  const block = await center(".t-blk",2);
  const charge = await center(".t-power",3);
  const cdp = await page.context().newCDPSession(page);
  const send = (type,...touchPoints) => cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  await send("touchStart",block);
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].state === "block");
  await send("touchStart",block,joy);
  await send("touchMove",block,{...joy,x:joy.x+45});
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].dashCooldown > 0);
  await send("touchCancel");
  await page.waitForFunction(() => !document.querySelector(".t-circ.pressed") && GameEngine.getWorld().fighters[0].state === "idle");
  await send("touchStart",charge);
  await send("touchMove",{...charge,y:charge.y-70});
  await send("touchEnd");
  await page.waitForFunction(() => GameEngine.getWorld().fighters[0].stage === 1);
  await page.setViewportSize({width:450,height:900});
  assert.deepEqual(await dimensions(),[450,900,900,1800]);
  console.log("DPR 3, rotation, multitouch dodge, cancellation and evolution passed");
  await page.close();
}

(async () => {
  const browser = await chromium.launch({channel: "chrome"});
  try {
    const page = await pageFor(browser, {}, true);
    console.log(await page.evaluate(regression));
    await page.close();
    await live(browser);
    await mobile(browser);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e => { console.error(e,errors.slice(0,2)); process.exitCode=1; });
