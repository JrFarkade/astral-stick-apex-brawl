// Local Chrome regression. The controlled RAF advances the real fixed-step game and renderer.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.GAME_URL || "http://127.0.0.1:8081/";
const errors = [];
function clock() {
  let queue = [], now = 0;
  window.requestAnimationFrame = f => queue.push(f);
  window.frames60 = (n = 1) => {
    while (n-- > 0) {
      now += 1000 / 60;
      queue.splice(0).forEach(fn => fn(now));
    }
  };
}

function combat() {
  const E = GameEngine, tick = frames60, rules = Combat.rules;
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const key = (k, on) => E.setInputKey(k, on);
  const tap = k => { key(k,true); key(k,false); };
  const click = selector => document.querySelector(selector).click();
  tick(2); click('[data-mode="versus"]'); click('[data-id="luffy"]');
  click('#btn-start-match'); click('#btn-wait-start'); tick(82);
  let a,b,w;
  function reset(distance=130,id="luffy",opts={}) {
    E.startMatch({mode:"versus",p1Id:id,p2Id:"ignis",...opts});
    w=E.getWorld(); w.phase="fighting"; [a,b]=w.fighters;
    a.x=300; b.x=300+distance;
  }
  const until = (fn,n=100) => { while(n-- && !fn()) tick(); check(fn(),"timeout "+fn); };
  reset(400); a.energy=0; key("KeyQ",true);tick(15);
  check(a.state==="charge" && a.energy>7 && a.x===300,"charge");
  key("KeyQ",false); const en=a.energy; tick(3); check(a.energy===en,"release");
  tap("KeyB");tick();check(a.state==="idle","insufficient EN");
  reset(450); tap("KeyB");tick();
  check(a.state==="speed" && a.energy===23 && !a.invulnTimer,"speed start");
  tick(5); check(w.afterimages.length && a.x<b.x-rules.spacing,"trail");
  tick(5); tap("KeyZ"); until(()=>a.state==="attack");
  check(b.hp===b.maxHp && b.x-a.x>55,"speed -> jab");
  reset(465);tap("KeyB");tick(2);tap("KeyZ");until(()=>a.state==="attack",20);
  check(a.x<b.x && b.hp===b.maxHp,"early follow-up");
  reset(360); tap("KeyB");tap("Comma");tick(12);
  check(Math.abs(b.x-a.x-rules.spacing)<.01 && a.energy===23 && b.energy===23,"head-on stop");
  tap("Comma");tick();check(b.energy===23 && b.state==="idle","cooldown");
  reset(52);tap("KeyB");tick(10);
  check(!a.speedCooldown && a.energy===35 && a.x===300,"close rejection");
  reset(390);a.x=GAME_DATA.STAGE_RIGHT-25;b.x=a.x-390;tap("KeyB");tick(18);
  check(a.facing===-1 && Math.abs(a.x-b.x-rules.spacing)<.01,"reverse approach");
  reset(210);key("KeyK",true);tap("KeyB");tick(12);check(b.state==="block" && b.hp===b.maxHp,"defend approach");
  reset(65);key("KeyK",true);tap("KeyZ");tick(8);
  check(b.energy===50 && a.state==="hitstun","parry");
  key("KeyK",false);tick(10);check(!b.dashCooldown,"no double defense");
  reset();key("KeyE",true);tick(12);a.guard=.1;tick(2);check(a.state==="guardbreak","passive break");
  reset();tap("KeyE");tick();check(a.state==="dash" && a.dashCooldown>0,"tap dodge");
  until(()=>a.state==="dash" && !a.invulnTimer);tap("KeyX");until(()=>a.state==="attack",10);
  check(a.normalKind==="heavy","dodge -> heavy");
  reset();tap("KeyW");tick(3);tap("KeyX");tick();check(a.y<600 && a.normalKind==="heavy","air heavy");
  for (const seq of ["ZZZ","ZX","ZZX"]) {
    reset(95);a.energy=0;
    for (let i=0;i<seq.length;i++) {
      tap("Key"+seq[i]); tick();
      until(()=>a.state==="attack" && (seq[i]==="X"?a.normalKind==="heavy":a.comboStep===i));
      tick(4);
    }
    until(()=>a.state==="idle");
    check(a.maxComboHit===seq.length,seq+" contacts "+a.maxComboHit);
  }
  reset(50);b.x=GAME_DATA.STAGE_RIGHT-22;a.x=b.x-50;
  let lock=0, longest=0;
  for(let i=0;i<220;i++){
    if(i%4===0)tap("KeyZ");
    tick();
    lock=b.state==="hitstun"?lock+1:0;
    longest=Math.max(longest,lock);
  }
  check(a.maxComboHit>=3 && longest<90,"corner escape "+longest);
  reset(70);key("KeyK",true);tap("KeyX");tick();tap("KeyZ");tick(3);
  check(!a.comboBuffer && a.activeMove.name==="Coil Driver","no infinite heavy chain");
  tick(22);check(b.hp<b.maxHp && b.guard<b.maxGuard,"chip and guard");
  reset(280);a.energy=100;tap("KeyR");tick();
  check(a.energy===80 && a.specialCooldowns[0]===.6,"signature cost");
  tick(14);check(a.totalDamageDealt===60 && !w.projectiles.length,"elastic contact");
  reset(450);a.energy=49;tap("KeyT");tick(8);check(a.stage===0,"low EN evolve");
  a.energy=100;tap("KeyT");tick(25);check(a.stage===1 && a.energy<100,"stage drain");
  a.energy=60;tap("KeyT");tick(9);check(a.stage===1,"ineligible keeps form");
  a.energy=85;tap("KeyT");tick(25);check(a.stage===2,"Apex");
  tap("KeyT");tick(25);check(a.stage===0,"Apex reverts to Base");
  a.energy=100;tap("KeyT");tick(25);check(a.stage===1,"re-evolve 1");
  a.energy=100;tap("KeyT");tick(25);check(a.stage===2,"re-evolve 2");
  tap("KeyR");tick();check(a.activeSpecialDef.reach===390,"stage kit");
  reset(110);tap("KeyH");tick(20);check(b.normalKind==="heavy" && a.hp<a.maxHp,"P2 legacy heavy");
  for(const fx of [true,false]){
    E.setSpecialEffect(fx);
    for(const defense of ["hit","miss","guard","dodge"]){
      reset(defense==="miss"?580:190);a.energy=100;
      if(defense==="guard")key("KeyK",true);
      tap("KeyF");tick(20);if(defense==="dodge")tap("KeyK");tick(7);
      check(!!w.shot===(fx && defense==="hit"),"cut-in "+fx+defense);
      if(w.shot){const t=w.shot.tick;E.setPaused(true);tick(5);check(w.shot.tick===t,"pause");E.setPaused(false);}
      until(()=>a.state==="idle",160);tick(8);
      const dmg=b.maxHp-b.hp;
      check(!w.shot && dmg===(defense==="hit"?250:defense==="guard"?40:0),"final "+fx+defense+" "+dmg);
      check(!document.body.classList.contains("directed-shot") && Number.isFinite(w.cam.zoom),"camera");
    }
  }
  E.setSpecialEffect(true);
  reset();a.energy=100;tap("KeyF");tick(30);E.restartMatch();tick();
  check(!w.shot && w.phase==="intro" && w.cam.zoom<1.1,"restart");
  for(const def of GAME_DATA.FIGHTERS){
    reset(58,def.id);a.energy=0;tap("KeyX");tick();
    check(a.state==="attack" && a.activeMove.heavy && a.energy===0,def.id+" free heavy");
    until(()=>a.state==="idle");
    check(a.totalDamageDealt>0,def.id+" contact");
    for(let stage=0;stage<3;stage++){
      const m=Combat.normal(def,stage,0,true);
      const pose=Renderer.getPose({...a,stage,state:"attack",stateTime:m.startup,activeMove:m},w.time);
      check(Number.isFinite(pose.headX+pose.rHandY+pose.lFootX),def.id+" rig");
    }
  }
  const tag={mode:"tag",p1Team:["luffy","ignis"],p2Team:["ignis","zoro"]};
  reset(440,"luffy",tag);tick(30);
  check(b.isAI && b.aiTimer!==0,"CPU relay lead");
  E.tagSwitch(0);tick();check(!document.querySelector(".t-signature").title.includes("↑"),"legacy tag");
  reset(440,"luffy",{...tag,p2Human:true});key("ArrowLeft",true);tick(4);
  check(!b.isAI && b.vx<0 && !a.vx,"local relay");
  reset();key("KeyQ",true);tick();window.dispatchEvent(new Event("blur"));tick();
  check(a.state==="idle","blur release");
  return { fighters:GAME_DATA.FIGHTERS.length, routes:3, finalCases:8, formPoses:90 };
}

async function touchChecks(p) {
  await p.goto(url);
  await p.evaluate(()=>{
    frames60(2);
    for(const selector of ["[data-mode=training]","[data-id=luffy]","#btn-start-match","#btn-wait-start"])
      document.querySelector(selector).click();
    frames60(90);
  });
  const tick = n=>p.evaluate(n=>frames60(n),n);
  const read = ()=>p.evaluate(()=>{
    const f=GameEngine.getWorld().fighters[0];
    return {state:f.state,stage:f.stage,energy:f.energy,slot:f.activeSpecialSlot,x:f.x,kind:f.normalKind};
  });
  const reset = ()=>p.evaluate(()=>{
    GameEngine.startMatch({mode:"versus",p1Id:"luffy",p2Id:"ignis"});
    const w=GameEngine.getWorld();w.phase="fighting";w.fighters[0].energy=100;frames60(2);
  });
  const center=async (selector,id=1)=>{
    const {x,y,width,height}=await p.locator(selector).boundingBox();
    return {x:x+width/2,y:y+height/2,id};
  };
  const cdp=await p.context().newCDPSession(p);
  const send=(type,...touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const start=(...pts)=>send("touchStart",...pts);
  const move=(...pts)=>send("touchMove",...pts);
  const end=()=>send("touchEnd");
  const snap=async name=>{ if(process.env.CAPTURE) await p.screenshot({path:process.env.CAPTURE+"/"+name+".png",scale:"css"}); };
  const joy=await center("#touch-joystick"), quick=await center(".t-atk",2);
  const sig=await center(".t-signature"), dodge=await center(".t-blk"), charge=await center(".t-power");
  if (process.env.CAPTURE) await p.waitForTimeout(800);
  await snap("training");
  assert.equal(await p.locator("#touch-controls [data-action]:visible").count(),7);
  await reset();await start(joy);const right={...joy,x:joy.x+20};
  await move(right);await tick(4);assert((await read()).x>360);
  await start(right,quick);await tick(2);assert.equal((await read()).state,"attack");
  await send("touchCancel");await tick(38);assert.equal((await read()).state,"idle");
  await reset();await start(dodge);await end();await tick(2);assert.equal((await read()).state,"dash");
  await reset();await start(dodge);await tick(13);assert.equal((await read()).state,"block");
  await end();await tick(2);assert.equal((await read()).state,"idle");
  await reset();await start(dodge);await send("touchCancel");await tick(3);
  assert.equal((await read()).state,"idle");
  await reset();await p.evaluate(()=>GameEngine.getWorld().fighters[0].energy=49);
  await start(charge);await tick(4);await move({...charge,y:charge.y-66});await end();await tick(8);
  assert.equal((await read()).stage,0);assert.equal((await read()).energy,49);
  await start(charge);await tick(15);assert.equal((await read()).state,"charge");await end();
  const en=(await read()).energy;await tick(2);assert.equal((await read()).energy,en);assert(en>49);
  await reset();await start(charge);await move({...charge,y:charge.y-65});await end();await tick(4);
  assert.equal((await read()).stage,1);await tick(35);assert.equal((await read()).stage,1);
  await start(charge);await move({...charge,y:charge.y-68});await send("touchCancel");await tick(2);
  assert.equal((await read()).stage,1);
  for(const [slot,x,y] of [[0,0,0],[1,0,-52],[2,-53,0]]){
    await reset();await start(sig);await tick(2);
    if(slot)await move({...sig,x:sig.x+x,y:sig.y+y});
    await end();await tick(2);
    const f=await read();assert.equal(f.state,"special");assert.equal(f.slot,slot);
    assert.equal(f.energy,100-[20,35,55][slot]);
  }
  await reset();await start(await center(".t-speed"));await end();await tick(8);
  assert.equal((await read()).state,"speed");await tick(11);
  await start(await center(".t-heavy"));await end();await tick(14);
  assert.equal((await read()).kind,"heavy");
  // Capture the real Training HUD and dummy in a fresh match after the controlled Versus probes.
  await p.goto(url);
  await p.evaluate(()=>{
    frames60(2);
    for(const sel of ["[data-mode=training]","[data-id=luffy]","#btn-start-match","#btn-wait-start"])
      document.querySelector(sel).click();
    frames60(180);
  });
  if(process.env.CAPTURE) await p.waitForTimeout(850);
  await start(sig);await tick(3);await snap("variants");await send("touchCancel");
  await start(await center(".t-speed"));await end();await tick(8);await snap("speed");
  await tick(9);await start(await center(".t-heavy"));await end();await tick(14);await snap("coil");
  for(const [width,height] of [[900,450],[740,360],[640,320],[568,320]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(70);await tick(4);
    const covered=await p.evaluate(()=>[...document.querySelectorAll("#touch-controls button,#touch-joystick")].filter(el=>{
      const r=el.getBoundingClientRect();
      return r.left<0 || r.right>innerWidth || r.top<0 || r.bottom>innerHeight || r.width<46 ||
        !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }).map(el=>el.dataset.action||el.id));
    assert.deepEqual(covered,[],width+" controls");
    if(width===568)await snap("compact");
  }
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try {
    console.log("Chrome",browser.version());
    const page=async options=>{
      const p=await browser.newPage(options);
      p.on("pageerror",e=>errors.push(e.message));
      p.on("response",r=>{if(r.status()>=400)errors.push(r.url());});
      await p.addInitScript(clock);
      return p;
    };
    const p=await page({viewport:{width:1280,height:720}});
    await p.goto(url);console.log(await p.evaluate(combat));
    for(const mode of ["tournament","survival","tag"]) {
      await p.goto(url);
      const result=await p.evaluate(mode=>{
        const click=s=>document.querySelector(s).click();
        frames60(2);click("[data-mode="+mode+"]");click("[data-id=luffy]");click("#btn-start-match");
        if(mode==="tournament")click("#btn-bracket-next");
        click("#btn-wait-start");frames60(78);
        const w=GameEngine.getWorld();
        return [w.mode,w.phase,w.fighters[1].isAI,document.querySelectorAll("#hero-action-bar button").length];
      },mode);
      assert.deepEqual(result,[mode,"fighting",true,7]);
      assert(await p.evaluate(()=>document.getElementById("hero-action-bar").getBoundingClientRect().bottom <
        document.getElementById("key-hints").getBoundingClientRect().top),"desktop HUD spacing");
      await p.keyboard.press("b");
      assert(await p.evaluate(()=>{frames60(2);return GameEngine.getWorld().fighters[0].speedCooldown>0;}));
      if(mode==="tag" && process.env.CAPTURE){
        await p.waitForTimeout(750);await p.screenshot({path:process.env.CAPTURE+"/desktop.png"});
      }
    }
    console.log("Tournament, Survival and Tag launch with CPU and keyboard Speed passed");
    await p.goto(url+"studio.html");
    await p.evaluate(()=>{
      [...document.querySelectorAll(".r-btn")].find(e=>e.textContent.includes("Luffy")).click();
      for(const stage of [0,1,2]){
        document.querySelector('[data-stage="'+stage+'"]').click();
        const cards=[...document.querySelectorAll(".m-card")];
        const sig=cards.find(c=>c.textContent.includes("Signature")).textContent;
        if(!sig.includes(["120 ms","85 ms","390 reach"][stage])) throw Error(sig);
        for(const name of ["Coil Driver","Jetline","Horizon Breaker"]){
          cards.find(c=>c.textContent.includes(name)).click();frames60(35);
        }
        for(const pose of ["dash","speed","block","heavy"]){
          document.querySelector('[data-pose="'+pose+'"]').click();frames60(5);
        }
      }
    });
    console.log("Studio pilot and stage overrides passed");
    const touch=await page({viewport:{width:900,height:450},isMobile:true,hasTouch:true,deviceScaleFactor:2});
    await touchChecks(touch);
    assert.deepEqual(errors,[]);
    console.log("Multitouch, gestures and landscape layouts passed");
  } finally {await browser.close();}
})().catch(e=>{console.error(e,errors.slice(0,4));process.exitCode=1;});
