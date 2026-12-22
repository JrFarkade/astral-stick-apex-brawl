// Chrome integration. Exercise the live game clock, including hitstop and re-sheathing.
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

function exercise() {
  const E=GameEngine, tick=frames60;
  const check=(ok,label)=>{if(!ok) throw Error(label);};
  const click=s=>document.querySelector(s).click();
  const tap=k=>{E.setInputKey(k,true); E.setInputKey(k,false);};
  const until=(fn,n=115)=>{while(n-- && !fn()) tick();check(fn(),"Timeout "+fn);};
  tick(2);click("[data-mode=versus]");click("[data-id=zoro]");
  click("#btn-start-match");click("#btn-wait-start");tick(82);
  let a,b,w;
  function start(stage=0,distance=86,reverse=false){
    E.startMatch({mode:"versus",p1Id:reverse?"ignis":"zoro",p2Id:reverse?"zoro":"ignis"});
    w=E.getWorld();w.phase="fighting";
    [a,b]=reverse?[...w.fighters].reverse():w.fighters;
    a.x=reverse?885:350;b.x=a.x+a.facing*distance;
    a.energy=100;a.stage=stage;a.overdrive=!!stage;
  }
  const sockets=()=>Renderer.getPose(a,w.time).swords.map(s=>s.socket).join("/");
  const rest="right/waist/waist";
  start(0,320);
  tap("KeyT");tick(28);check(a.stage===1,"Tempered Edge");
  tap("KeyT");tick(28);check(a.stage===2,"Triune Wake");
  start(0,350);tap("KeyB");tick(9);tap("KeyZ");until(()=>b.hp<b.maxHp);
  check(a.activeMove.id==="cut0" && a.x<b.x,"Speed to Downcut");
  start();tap("KeyW");tick(3);tap("KeyX");tick(4);
  check(a.y<GAME_DATA.GROUND_Y && a.activeMove.pose==="keel" && sockets()===rest,"air heavy");
  start(0,300);a.energy=0;tap("KeyX");tick(39);
  check(a.energy===0 && b.hp===b.maxHp && a.state==="attack","free whiff recovery");
  start(0,90);E.setInputKey("KeyK",true);tick(13);tap("KeyX");tick(20);
  check(b.guard<b.maxGuard && b.maxHp-b.hp===10,"heavy shield pressure");
  const table=[];
  for(const stage of [0,1,2]){
    const scale=[1,1.1,1.23][stage];
    const damage=value=>Math.round(value*scale);
    for(const seq of ["ZZZ","ZX","ZZX","X"]){
      const reverse=seq==="ZX" || seq==="X";
      start(stage,86,reverse);
      let total=0;
      for(let step=0;step<seq.length;step++){
        const heavy=seq[step]==="X";
        tap(heavy?(reverse?"KeyH":"KeyX"):(reverse?"KeyJ":"KeyZ"));
        until(()=>a.state==="attack" && (heavy?a.normalKind==="heavy":a.comboStep===step));
        check(sockets()===rest && a.activeMove.blades===1,seq+" stance");
        check(a.activeMove.id===(heavy?"keel":"cut"+step),seq+" route");
        total+=damage(heavy?[61,57,66][stage]:[34,41,48][step]);
        if(heavy){tap(reverse?"KeyJ":"KeyZ");tick();check(!a.comboBuffer,"terminal");}
      }
      until(()=>a.state==="idle");
      check(sockets()===rest && a.maxComboHit===seq.length && b.maxHp-b.hp===total,
        stage+" "+seq+" total "+(b.maxHp-b.hp)+" / "+total);
    }
    start(stage,99,true);tap("KeyI");tick();
    check(a.energy<=80 && a.energy>79 && a.specialCooldowns[0]===.7,"Signature cost");
    until(()=>b.hp<b.maxHp);
    check(sockets()===(stage===2?"right/left/waist":rest),"Signature sockets");
    until(()=>a.state==="idle");
    const sig=b.maxHp-b.hp;
    check(sig===(stage===2?damage(38)*2:damage(66)) && sockets()===rest,"Reed Draw "+sig);
    start(stage,340);tap("KeyR");tick(54);check(b.hp===b.maxHp && sockets()===rest,"Reed whiff");
    for(const fx of [true,false]){
      E.setSpecialEffect(fx);
      for(const defense of ["hit","guard","dodge","miss"]){
        start(stage,defense==="miss"?580:243);
        if(defense==="guard") E.setInputKey("KeyK",true);
        tap("KeyF");tick();
        check(a.energy<=20 && a.energy>19 && a.ultCooldown===5,"Final cost");
        until(()=>a.stateTime>=a.activeUltDef.startup-.085);
        if(defense==="dodge")tap("KeyK");
        until(()=>a.ultFired);
        check(sockets()==="right/left/jaw","three swords");
        check(!!w.shot===(fx && defense==="hit"),"shot "+defense);
        if(w.shot){
          const mark=w.shot.tick;E.setPaused(true);tick(3);check(w.shot.tick===mark,"pause");
          E.setPaused(false);until(()=>w.shot.tick===w.shot.track.impact-1);
          check(b.hp===b.maxHp,"early damage");tick();
          check(b.maxHp-b.hp===damage(258),"contact tick");
        }
        until(()=>a.state==="idle",158);tick(6);
        const expected=defense==="hit"?damage(258):defense==="guard"?Math.round(damage(258)*.16):0;
        check(b.maxHp-b.hp===expected,stage+" "+fx+" "+defense+" "+(b.maxHp-b.hp)+" vs "+expected);
        check(!w.shot && Number.isFinite(w.cam.zoom) && sockets()===rest,"clean return");
      }
    }
    table.push({stage,signature:sig,final:damage(258)});
  }
  E.setSpecialEffect(true);
  start(2);tap("KeyF");until(()=>w.shot);E.restartMatch();tick();
  [a,b]=w.fighters; // Restart creates fresh fighters.
  check(!w.shot && w.phase==="intro" && sockets()===rest,"restart");
  return table;
}

async function touch(p){
  await p.goto(url);
  await p.evaluate(()=>{
    const click=s=>document.querySelector(s).click();
    frames60(2);click("[data-mode=training]");click("[data-id=zoro]");
    click("#btn-start-match");click("#btn-wait-start");frames60(185);
  });
  await p.waitForTimeout(900);
  const tick=n=>p.evaluate(n=>frames60(n),n);
  const tap=async selector=>{
    const box=await p.locator(selector).boundingBox();
    assert(box,selector);
    await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await tick(1);
  };
  const snap=async name=>{
    if(process.env.ZORO_CAPTURE) await p.screenshot({path:process.env.ZORO_CAPTURE+"/"+name+".png",scale:"css"});
  };
  const setup=(stage,distance)=>p.evaluate(([stage,distance])=>{
    const w=GameEngine.getWorld(),[a,b]=w.fighters;
    a.x=540;b.x=a.x+distance;a.stage=stage;a.overdrive=!!stage;a.energy=100;
    frames60(15);
  },[stage,distance]);
  await setup(0,117);await tap(".t-heavy");await tick(14);
  assert.equal(await p.evaluate(()=>GameEngine.getWorld().fighters[0].activeMove.pose),"keel");
  await tick(9);await snap("rising-keel");await tick(92);
  await setup(1,112);await tap(".t-atk");await tick(5);
  assert.equal(await p.evaluate(()=>GameEngine.getWorld().fighters[0].activeMove.pose),"point");
  await snap("tempered");await tick(104);
  await setup(2,136);await tap(".t-signature");await tick(13);
  assert.equal(await p.evaluate(()=>GameEngine.getWorld().fighters[0].activeSpecialDef.pose),"crosscut");
  await snap("crosscut");await tick(11);await snap("crosscut-return");await tick(105);
  await setup(2,225);await tap(".t-ult");await tick(74);
  assert(await p.evaluate(()=>!!GameEngine.getWorld().shot));
  await snap("eclipse");await tick(14);await snap("release");await tick(90);
  await setup(2,139);await tap(".t-heavy");await tick(13);await snap("rift-load");await tick(14);
  await snap("rift");await tick(65);
  assert.equal(await p.evaluate(()=>GameEngine.getWorld().fighters[0].state),"idle");
}

(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try{
    console.log("Chrome",browser.version());
    const p=await browser.newPage({viewport:{width:900,height:450},isMobile:true,hasTouch:true});
    p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(clock);
    await p.goto(url);
    console.log(await p.evaluate(exercise));
    await touch(p);
    console.log("Touch normals, Signature and Final passed");
    await p.goto(url+"studio.html");
    await p.evaluate(()=>{
      [...document.querySelectorAll(".r-btn")].find(e=>e.textContent.includes("Roronoa Zoro")).click();
      for(const stage of [0,1,2]){
        document.querySelector('[data-stage="'+stage+'"]').click();
        const cards=[...document.querySelectorAll(".m-card")];
        for(const name of ["Downcut","Returning Edge","Keel Splitter",stage===2?"Rift Cleaver":"Rising Keel","Reed Draw","Threefold Eclipse"]){
          const card=cards.find(el=>el.textContent.includes(name));
          if(!card) throw Error("Missing "+name);
          if(name==="Reed Draw" && !card.textContent.includes([130,100,190][stage]+" ms")) throw Error(card.textContent);
          card.click();frames60(name==="Threefold Eclipse"?127:35);
        }
      }
    });
    assert.deepEqual(errors,[]);
    console.log("All three Studio forms passed");
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
