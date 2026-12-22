// Pose-level checks complement real inputs in expansion2.cjs. No production test hooks.
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const page=await browser.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:8081/');
 console.log(await page.evaluate(()=>{
   const ids=['law','crocodile','doffy','ace','blackbeard','garp','kaido','bigmom','mihawk','rocks'];
   const c=document.createElement('canvas').getContext('2d');
   const near=(a,b)=>Math.abs(a-b)<1e-5;
   let poses=0,grips=0;
   for(const id of ids){
     GameEngine.startMatch({mode:'versus',p1Id:id,p2Id:'kurogami'});
     const f=GameEngine.getWorld().fighters[0],d=f.def;
     const check=(v,msg)=>{if(!v)throw Error(id+' '+f.state+' '+msg+' @'+f.stateTime)};
     for(const facing of [1,-1])for(const stage of [0,1,2]){
       Object.assign(f,{stage,facing,vx:facing*350,vy:0,state:'run'});
       for(let i=0;i<18;i++)FighterRigs.advance(f,1/60);
       const initial=f.drape.hem;f.vx=0;f.state='idle';FighterRigs.advance(f,1/60);
       check(initial>.35&&f.drape.hem>.25,'lost momentum');
       for(let i=0;i<80;i++)FighterRigs.advance(f,1/60);
       check(Math.abs(f.drape.hem)<.01,'did not settle');
       for(const m of [...d.combo,...d.specials,d.ult]){
         const state=m===d.ult?'ult':d.specials.includes(m)?'special':'attack';
         Object.assign(f,{state,activeMove:m,activeSpecialDef:m,activeUltDef:m});
         const hold=state==='ult'?m.duration:state==='attack'||['blade_arc','stretch'].includes(m.type)?m.active:0;
         const end=m.startup+hold+m.recovery;
         for(let i=0;i<=24;i++){
           f.stateTime=i<=12?m.startup*i/12:m.startup+(end-m.startup)*(i-12)/12;
           const p=Renderer.getPose(f,2+f.stateTime),g=p.guest;
           for(const o of [p,g,g.hat,g.sword,g.friends])if(o)
             check(Object.values(o).every(v=>typeof v!=='number'||Number.isFinite(v)),'non-finite rig');
           if(i===24||i===0)check(near(g.draw,0),'transition not at rest');
           if(i===12)check(near(g.draw,1),'incomplete windup');
           if(id==='law'){
             const s=g.sword;
             if(g.slot!==2)check(near(s.x+35*Math.cos(s.a),p.lHandX)&&near(s.y+35*Math.sin(s.a),p.lHandY),'lost sheath');
             if(g.slot===2||g.slot===3)check(s.open===0,'unwanted draw')
           }
           if(g.hat?.drop>0){
             check(near(p.rHandX+13*Math.cos(g.hat.a),g.hat.x)&&near(p.rHandY+13*Math.sin(g.hat.a),g.hat.y),'hat grip');
             grips++
           }
           if(id==='kaido'&&g.draw>=.78&&g.slot!==2){
             check(near(p.lHandX+16*Math.cos(g.angle),p.rHandX)&&near(p.lHandY+16*Math.sin(g.angle),p.rHandY),'club grip');
             grips++
           }
           if(i%6===0){
             const previous=JSON.stringify(f.drape);
             c.setTransform(facing,0,0,1,145,146);FighterRigs.draw(c,f,p,2,1);
             check(c.getTransform().a===facing&&c.getTransform().e===145&&c.globalAlpha===1,'canvas leak');
             check(previous===JSON.stringify(f.drape),'draw advanced cloth')
           }
           poses++
         }
         f.state="hitstun";f.stateTime=.02;
         const stopped=Renderer.getPose(f,3).guest;
         check(!stopped.m&&!stopped.hat&&!stopped.sword?.open,'stale weapon on interruption')
       }
     }
   }
   return {fighters:ids.length,poses,grips}
 }));
 if(errors.length)throw Error(errors.join(', '))
 }finally{await browser.close()}
})();
