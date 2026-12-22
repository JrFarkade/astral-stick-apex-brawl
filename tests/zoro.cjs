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
    const E=GameEngine, def=CharacterRegistry.getById("zoro");
    const check=(yes,name)=>{if(!yes) throw Error(name)};
    const click=s=>document.querySelector(s).click();
    check(FighterRegistry.validateBlueprint(def).valid,"schema");
    ticks(2); click("[data-mode=versus]");click("[data-id=zoro]");
    check(document.querySelectorAll(".preview-techniques button").length===4,"preview count");
    for(const b of document.querySelectorAll(".preview-techniques button")){b.click();ticks(5);}
    click("#btn-start-match"); click("#btn-wait-start"); ticks(80);
    check(E.getWorld().fighters[0].def.id==="zoro","roster");
    let w,a,b;
    function start(distance=210,reverse=false){
      E.startMatch({mode:"versus",p1Id:reverse?"kurogami":"zoro",p2Id:reverse?"zoro":"kurogami"});
      w=E.getWorld();w.phase="fighting";
      [a,b]=reverse?[...w.fighters].reverse():w.fighters;
      a.x=reverse?960:300;b.x=a.x+a.facing*distance;a.energy=100;
    }
    function tap(key){E.setInputKey(key,true);E.setInputKey(key,false);}
    function sockets(){
      const p=Renderer.getPose(a,w.time);
      check(p.swords.length===3 && new Set(p.swords.map(s=>s.id)).size===3,"inventory");
      for(const s of p.swords){
        check(Number.isFinite(s.x+s.y+s.r),"finite pose");
        if(s.socket==="right") check(s.x===p.rHandX && s.y===p.rHandY,"primary");
        if(s.socket==="left") check(Math.hypot(s.x-p.lHandX,s.y-p.lHandY)<.01,"offhand");
        if(s.socket==="jaw") check(Math.hypot(s.x-p.headX-7,s.y-p.headY-10)<.01,"jaw");
      }
      return p.swords.map(s=>s.socket).join("/");
    }
    const rest="right/waist/waist";
    for(const [key,damage,count] of [["KeyZ",34,1],["KeyR",66,1],["KeyC",97,2],["Space",144,2],["KeyF",258,3],["KeyO",258,3]]){
      start(80,key==="KeyO");check(sockets()===rest,"idle");tap(key);
      let drawn=1,shot=0;
      for(let i=0;i<(count===3?180:90);i++){
        ticks(1);
        const layout=sockets();
        if(layout==="right/left/waist") drawn=Math.max(2,drawn);
        if(layout==="right/left/jaw") drawn=3;
        if(w.shot){shot++;check(layout==="right/left/jaw","cinematic");}
        if(count===1) check(layout===rest,"single");
      }
      check(drawn===count && sockets()===rest,key+" recovery "+drawn);
      check(b.maxHp-b.hp===damage,key+" damage "+(b.maxHp-b.hp));
      if(count===3)check(shot===86,"shot ticks "+shot);
    }
    for(const delay of [6,14,24]){
      start();tap("KeyF");ticks(delay);check(a.unsheathed>0,"draw");
      a.state="hitstun";a.hitstunDuration=.45;a.stateTime=0;
      for(let i=0;i<35;i++){ticks(1);sockets();}
      check(sockets()===rest && !w.shot,"interrupted");
    }
    start(600);tap("KeyF");ticks(70);check(!w.shot && sockets()===rest,"miss");
    return "Sword sockets, damage, both facings, interruption and miss passed";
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
  await touch.tap("[data-id=zoro]");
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
  await touch.locator(".r-btn").filter({hasText:"Roronoa Zoro"}).click();
  for(const name of ["Reed Draw","Split Current","Millstone Spiral","Threefold Eclipse"]){
    await touch.locator(".m-card").filter({hasText:name}).click();
    await touch.waitForTimeout(320);
  }
  assert.deepEqual(errors,[]);
  console.log("Touch, cinematic return and Studio passed");
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
