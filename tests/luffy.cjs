// Exercise the local guest pilot with a controlled animation clock and real browser input.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const url=process.env.GAME_URL||"http://127.0.0.1:8081/";
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 const errors=[];
 try {
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    let q=[], now=0;
    window.requestAnimationFrame=fn=>q.push(fn);
    window.ticks=n=>{while(n-->0){now+=1000/60; q.splice(0).forEach(cb=>cb(now));}};
  });
  await p.goto(url);
  console.log(await p.evaluate(()=>{
    const E=GameEngine, def=CharacterRegistry.getById("luffy");
    const check=(yes,name)=>{if(!yes) throw Error(name)};
    const click=s=>document.querySelector(s).click();
    check(FighterRegistry.validateBlueprint(def).valid,"schema");
    ticks(2); click("[data-mode=versus]");click("[data-id=luffy]");
    check(document.querySelectorAll(".preview-techniques button").length===4,"preview count");
    for(const b of document.querySelectorAll(".preview-techniques button")){b.click();ticks(5);}
    click("#btn-start-match"); click("#btn-wait-start"); ticks(80);
    check(E.getWorld().fighters[0].def.id==="luffy","roster");
    const sounds=[];
    const play=AudioFX.playRecipe.bind(AudioFX);
    AudioFX.playRecipe=(spec,fallback)=>{if(spec)sounds.push(spec);return play(spec,fallback)};
    let w,a,b;
    function start(distance=210,reverse=false){
      E.startMatch({mode:"versus",p1Id:reverse?"kurogami":"luffy",p2Id:reverse?"luffy":"kurogami"});
      w=E.getWorld();w.phase="fighting";
      [a,b]=reverse?[...w.fighters].reverse():w.fighters;
      a.x=reverse?960:300;b.x=a.x+a.facing*distance;a.energy=100;
    }
    function tap(key){E.setInputKey(key,true);E.setInputKey(key,false);}
    start(130);tap("KeyZ");ticks(7);
    check(b.hp===b.maxHp-30 && !w.projectiles.length,"long normal");
    const pose=Renderer.getPose(a,w.time);
    check(pose.rHandX>100 && pose.rElbowX>40,"joint extension");
    tap("KeyZ");ticks(22);check(b.hp===b.maxHp-67,"opposite hook");
    start(290);tap("KeyR");ticks(14);
    check(b.hp===b.maxHp-60 && !w.projectiles.length,"straight");
    start(140);tap("KeyC");ticks(15);
    check(b.vy< -450,"launch");
    start(265);tap("Space");ticks(74);
    check(a.totalDamageDealt===144 && a.maxComboHit===4,"barrage " + a.totalDamageDealt);
    start(375);tap("KeyR");ticks(25);
    check(b.hp===b.maxHp,"base reach");
    start(375);a.stage=2;a.overdrive=true;tap("KeyR");ticks(16);
    check(b.hp<b.maxHp,"Apex reach");
    start(550);tap("KeyF");ticks(31);
    check(!w.shot && b.hp===b.maxHp,"miss");
    start();E.setInputKey("KeyK",true);tap("KeyF");ticks(30);
    check(!w.shot && b.guard<b.maxGuard && b.hp>b.maxHp-250,"guard");
    start();tap("KeyF");ticks(19);tap("KeyL");ticks(10);
    check(!w.shot && b.hp===b.maxHp,"dodge");
    start(410,true);tap("KeyO");ticks(30);
    check(w.shot && w.shot.actor===a,"P2 confirmed");
    const tick=w.shot.tick, clock=w.timer;
    E.setPaused(true);ticks(8);check(w.shot.tick===tick,"pause");
    E.setPaused(false);ticks(1);
    ticks(w.shot.track.impact-w.shot.tick-1);
    check(w.timer===clock && b.hp===b.maxHp,"windup");
    ticks(1);check(b.hp===b.maxHp-250 && sounds.includes(def.ult.impact),"impact");
    ticks(60);check(!w.shot && w.timer<clock && a.totalDamageDealt===250,"return");
    start();tap("KeyF");ticks(30);E.restartMatch();ticks(6);
    check(!w.shot && w.phase==="intro" && !document.body.classList.contains("directed-shot"),"reset");
    start();b.hp=1;tap("KeyF");ticks(120);
    check(w.phase==="ko" && a.roundsWon===1,"KO");
    start();a.stage=2;a.overdrive=true;
    for(const state of ["idle","run","dash","block","charge","jump","fall","hitstun","victory","ko"]){
      const pose=Renderer.getPose({...a,state},w.time);
      check([pose.headX,pose.rHandY,pose.lFootX].every(Number.isFinite),state);
    }
    return {checks:"pilot passed",synthEvents:sounds.length};
  }));
  await p.close();
  const touch=await browser.newPage({viewport:{width:900,height:450},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  touch.setDefaultTimeout(6000);
  touch.on("pageerror",e=>errors.push(e.message));
  // Observe the synthesized mix without recording or accessing a microphone.
  await touch.addInitScript(()=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dst,...rest){
      if(dst===this.context.destination){
        if(!window.meter) window.meter=this.context.createAnalyser();
        connect.call(this,window.meter);
      }
      return connect.call(this,dst,...rest);
    };
  });
  await touch.goto(url);
  await touch.tap("[data-mode=training]");
  await touch.tap("[data-id=luffy]");
  await touch.tap("#btn-start-match");
    await touch.locator("#touch-controls [data-action]").first().waitFor({state:"visible"});
  await touch.waitForFunction(()=>GameEngine.getWorld().phase==="fighting");
  assert.equal(await touch.locator("#touch-controls [data-action]:visible").count(),7);
  assert.equal(await touch.locator("#touch-controls :is(.t-atk,.t-heavy,.t-signature,.t-ult) svg").count(),4);
  await touch.evaluate(()=>{const f=GameEngine.getWorld().fighters[0];f.x=625;f.energy=100;});
  await touch.tap(".t-ult");
  await touch.waitForFunction(()=>!!GameEngine.getWorld().shot);
  assert(await touch.locator("#btn-pause").isVisible());
  const peak=await touch.evaluate(async()=>{
    const buf=new Float32Array(meter.fftSize);
    let max=0;
    for(let i=0;i<12;i++){
      await new Promise(requestAnimationFrame);
      meter.getFloatTimeDomainData(buf);
      max=Math.max(max,...buf.map(Math.abs));
    }
    return max;
  });
  console.log("Web Audio peak during cut-in",peak);
  assert(peak>0.001);
  await touch.waitForFunction(()=>!GameEngine.getWorld().shot);
  assert(await touch.locator(".t-ult").isVisible());
  const frames=await touch.evaluate(async()=>{
    const f=GameEngine.getWorld().fighters[0];f.stage=2;f.overdrive=true;
    const samples=[];
    for(let i=0;i<91;i++)samples.push(await new Promise(requestAnimationFrame));
    const delta=samples.slice(1).map((t,i)=>t-samples[i]).sort((a,b)=>a-b);
    return {median:delta[45],p95:delta[85]};
  });
  console.log("Emulated 900x450 DPR2 Apex frame intervals",frames);
  await touch.goto(url+"studio.html");
  await touch.locator(".r-btn").filter({hasText:"Monkey D. Luffy"}).click();
  for(const name of ["Jetline","Sky Winch","Drum Squall","Horizon Breaker"]){
    await touch.locator(".m-card").filter({hasText:name}).click();
    await touch.waitForTimeout(320);
  }
  assert.deepEqual(errors,[]);
  console.log("Touch, cinematic return and Studio passed");
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
