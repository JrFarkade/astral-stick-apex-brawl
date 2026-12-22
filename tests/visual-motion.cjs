// Controlled pose comparisons use the game's battle renderer. Ultimates use real input.
const {chromium}=require("playwright");
const fs=require("node:fs");
const base="reference-review/visual-pass/";
const ids=["law","crocodile","doffy","ace","blackbeard","garp","kaido","bigmom","mihawk","rocks"];
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{let q=[],t=0;window.requestAnimationFrame=f=>q.push(f);window.tickReview=()=>{t+=1000/60;q.splice(0).forEach(f=>f(t))}});
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:8081/');
 fs.mkdirSync(base+"poses",{recursive:true});
 for(const id of ids){
   const result=await page.evaluate(id=>{
     const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
     const out=canvas(1440,1000),c=out.getContext("2d");
     const live=canvas(1280,720),ctx=live.getContext('2d');
     const E=GameEngine;
     E.startMatch({mode:'versus',p1Id:id,p2Id:'kurogami'});
     const w=E.getWorld(),a=w.fighters[0],d=a.def;
     w.phase='fighting';Object.assign(w.cam,{x:640,y:360,zoom:1,shakeX:0,shakeY:0});w.time=1.17;
     a.x=500;w.fighters[1].x=910;
     const states=['idle','run','jump','hitstun','ko','block',...d.combo.slice(0,3),...d.specials.slice(0,3)];
     const label=(s,x,y)=>{c.fillStyle="#11182c";c.fillRect(x,y,240,25);c.font="bold 14px Arial";c.fillStyle="white";c.fillText(s,x+11,y+18)};
     for(const [i,st] of states.entries())for(const face of [1,-1]){
       const x=i%6*240,y=(Math.floor(i/6)*2+(face===1?0:1))*200,move=typeof st!=="string";
       Object.assign(a,{state:move?(i<9?"attack":"special"):st,activeMove:move?st:null,activeSpecialDef:move?st:null,
         stateTime:move?st.startup+.01:.15,stage:0,facing:face,vx:st==='run'?230:0,vy:st==='jump'?-220:0});
       const p=Renderer.getPose(a,w.time);
       if(!p.guest||Object.values({...p,...p.guest}).some(n=>typeof n==='number'&&!Number.isFinite(n)))throw Error(id+' '+i);
       Renderer.renderWorld(ctx,1280,720,w);
       c.drawImage(live,500-150+face*(move?42:6),a.y-198,300,219,x,y+25,240,175);
       label((face>0?'R   ':'L   ')+(move?st.name||st.id:st),x,y)
     }
     for(let stage=0;stage<3;stage++)for(const facing of [1,-1]){
       Object.assign(a,{state:'idle',stage,facing,vx:0,vy:0,activeMove:null,activeSpecialDef:null});
       Renderer.renderWorld(ctx,1280,720,w);
       const x=480*stage+(facing<0?240:0);
       c.drawImage(live,350,a.y-198,300,219,x,825,240,175);
       label(d.name+'   /   '+['Base','Awakened','Apex'][stage],x,800)
     }
     E.startMatch({mode:'versus',p1Id:id,p2Id:'kurogami'});
     const world=E.getWorld();world.phase='fighting';
     world.fighters[0].x=500;world.fighters[1].x=580;world.fighters[0].energy=100;
     for(let i=0;i<3;i++)tickReview();
     E.setInputKey("KeyF",true);E.setInputKey("KeyF",false);
     let frame;
     for(let i=0;i<170;i++){
       tickReview();
       const shot=world.shot;
       if(shot&&!frame&&shot.tick>=(shot.track.release+shot.track.impact)/2){
         Renderer.renderWorld(ctx,1280,720,world);frame=live.toDataURL()
       }
     }
     if(!frame||world.shot)throw Error('cinematic '+id);
     return [out.toDataURL(),frame]
   },id);
   result.forEach((data,i)=>fs.writeFileSync(base+"poses/"+id+(i?"-ultimate":"")+".png",Buffer.from(data.split(',')[1],"base64")));
 }
 if(errors.length)throw Error(errors.join(', '));
 console.log('10 pose sheets and 10 live ultimate frames');
 }finally{await browser.close()}
})();
