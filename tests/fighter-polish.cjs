const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||"http://127.0.0.1:8081/");
    const result=await page.evaluate(()=>{
      const canvas=document.createElement("canvas");
      const ctx=canvas.getContext("2d");
      const ids=["sanji","whitebeard","roger","naruto","sasuke","madara","tobi","luffy","zoro","shanks"];
      return ids.map(id=>{
        const def=CharacterRegistry.getById(id);
        const f={def,slot:0,x:500,y:600,facing:1,state:"attack",activeMove:def.combo[0],stateTime:def.combo[0].startup};
        const p=Renderer.getPose(f,1);
        ctx.clearRect(0,0,300,150);
        FighterPolish.draw(ctx,f,p,1,1);
        const pixels=ctx.getImageData(0,0,300,150).data;
        // Pose coordinates are feet-local, so translate before the second sample.
        ctx.save();ctx.translate(120,140);
        FighterPolish.draw(ctx,f,p,1,1);ctx.restore();
        return [id,ctx.getImageData(0,0,300,150).data.some((v,i)=>i%4===3 && v>0)];
      });
    });
    result.forEach(([id,visible],i)=>assert.equal(visible,i<7,id));
    assert.deepEqual(errors,[]);
    console.log("Seven fighter accents rendered, three protected fighters unchanged");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
