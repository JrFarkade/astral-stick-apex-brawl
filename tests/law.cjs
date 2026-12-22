const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({channel:"chrome"});
 try{
  const p=await b.newPage();const errors=[];p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{let q=[],t=0;window.requestAnimationFrame=f=>q.push(f);window.ticks=n=>{while(n--){t+=1000/60;q.splice(0).forEach(f=>f(t));}}});
  await p.goto(process.env.GAME_URL||"http://127.0.0.1:8081/");
  const result=await p.evaluate(()=>{
   const check=(v,s)=>{if(!v)throw Error(s)};
   const E=GameEngine, tap=k=>{E.setInputKey(k,true);E.setInputKey(k,false)};
   check(FighterRegistry.validateBlueprint(CharacterRegistry.getById("law")).valid,"schema");
   E.startMatch({mode:"versus",p1Id:"law",p2Id:"kurogami"});let w=E.getWorld();w.phase="fighting";
   let [a,c]=w.fighters;a.x=500;c.x=620;a.energy=100;ticks(3);
   tap("KeyC");ticks(22);check(w.fields.length===1,"field created");
   const x=a.x,y=c.x; a.energy=100;ticks(90);tap("KeyC");ticks(22);
   check(w.fields.length===1 && Math.abs(a.x-y)<35 && Math.abs(c.x-x)<35,"swap");
   ticks(300);check(w.fields.length===0,"expiry");
   a.energy=100;a.x=500;c.x=580;tap("KeyR");ticks(15);check(c.hp<c.maxHp,"injection");
   return "Law field, swap, expiry and strike passed";
  });
  await p.goto((process.env.GAME_URL||"http://127.0.0.1:8081/")+"studio.html");
  await p.locator(".r-btn").filter({hasText:"Trafalgar Law"}).click();
  await p.locator("#btn-validate").click();
  assert((await p.locator("#studio-status").textContent()).includes("VALID Blueprint"));
  assert.deepEqual(errors,[]);console.log(result);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
