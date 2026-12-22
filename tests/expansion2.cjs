const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
 const page=await browser.newPage();const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{let q=[],t=0;window.requestAnimationFrame=f=>q.push(f);window.ticks=n=>{while(n--){t+=1000/60;q.splice(0).forEach(f=>f(t));}}});
 const url=process.env.GAME_URL||"http://127.0.0.1:8081/";
 await page.goto(url);
 const result=await page.evaluate(()=>{
   const ids=["law","crocodile","doffy","ace","blackbeard","garp","kaido","bigmom","mihawk","rocks"];
   const check=(v,s)=>{if(!v)throw Error(s)};
   let cases=0;
   for(const id of ids){
    const d=CharacterRegistry.getById(id);
    check(FighterRegistry.validateBlueprint(d).valid,"schema "+id);
    GameEngine.startMatch({mode:"versus",p1Id:id,p2Id:"kurogami"});
    const battle=GameEngine.getWorld();battle.phase="fighting";
    const actor=battle.fighters[0];ticks(3);
    for(const stage of [1,2]){
      actor.energy=100;
      GameEngine.setInputKey("KeyT",true);GameEngine.setInputKey("KeyT",false);ticks(42);
      check(actor.stage===stage && Renderer.getPose(actor,battle.time).guest.stage===stage,id+" stage "+stage);
    }
    actor.energy=.001;ticks(3);
    check(!actor.overdrive && actor.stage===0,id+" revert");
    for(const [i,key] of ["KeyR","KeyC","Space","KeyF"].entries()){
      GameEngine.startMatch({mode:"versus",p1Id:id,p2Id:"kurogami"});
      const w=GameEngine.getWorld();w.phase="fighting";
      const [a,b]=w.fighters;a.x=500;b.x=580;a.energy=100;
      ticks(3);GameEngine.setInputKey(key,true);GameEngine.setInputKey(key,false);ticks(3);
      const m=i===3?d.ult:d.specials[i];
      check(a.energy<=100-m.cost+.01,id+" cost "+i);
      ticks(180);
      if(m.type!=="field")check(b.hp<b.maxHp,id+" hit "+i);
      check(!w.shot && !["special","ult"].includes(a.state),id+" recovery "+i);
      cases++;
    }
   }
   return {fighters:ids.length,cases,roster:GAME_DATA.FIGHTERS.length};
 });
 await page.goto(url+"studio.html");
 for(const name of ["Trafalgar Law","Sir Crocodile","Donquixote Doflamingo","Portgas D. Ace","Marshall D. Teach","Monkey D. Garp","Kaido","Charlotte Linlin","Dracule Mihawk","Rocks D. Xebec"]){
   await page.locator(".r-btn").filter({hasText:name}).first().click();
   await page.locator("#btn-validate").click();
   assert((await page.locator("#studio-status").textContent()).includes("VALID Blueprint"),name);
 }
 const touch=await browser.newPage({viewport:{width:900,height:450},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 touch.on("pageerror",e=>errors.push(e.message));
 await touch.goto(url);
 await touch.tap("[data-mode=training]");await touch.tap("[data-id=law]");await touch.tap("#btn-start-match");
 await touch.waitForFunction(()=>GameEngine.getWorld()?.phase==="fighting" && GameEngine.getWorld().fighters[0].def.id==="law" && !GameEngine.getWorld().demo);
 await touch.locator("#touch-controls [data-action]").first().waitFor({state:"visible"});
 assert.equal(await touch.locator("#touch-controls [data-action]:visible").count(),7);
 await touch.evaluate(()=>{const a=GameEngine.getWorld().fighters[0];a.energy=100;});
 const sig=await touch.locator(".t-signature").boundingBox();
 const cdp=await touch.context().newCDPSession(touch);
 for(const [type,dy] of [["touchStart",0],["touchMove",-56],["touchEnd",0]]){
   await cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x:sig.x+30,y:sig.y+30+dy,id:1}]});
 }
 await touch.waitForFunction(()=>GameEngine.getWorld().fields.length>0);
 await touch.close();
 assert.deepEqual(errors,[]);console.log(result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
