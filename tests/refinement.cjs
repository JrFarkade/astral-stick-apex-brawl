// Reproducible rig comparison. The match and move definitions come from localhost.
// Sample the game's joint renderer at fixed pose times for matched A/B playback.
const {chromium}=require('playwright'),fs=require('node:fs');
const ids=['law','crocodile','doffy','ace','blackbeard','garp','kaido','bigmom','mihawk','rocks'];
const label=process.argv[2]||'after',root='reference-review/refinement/';
if(!['before','after'].includes(label))throw Error('Use before or after');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage(),errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:8081/');
 fs.mkdirSync(root+label,{recursive:true});
 for(const id of ids){
   const urls=await p.evaluate(id=>{
     GameEngine.startMatch({mode:'versus',p1Id:id,p2Id:'kurogami'});
     const a=GameEngine.getWorld().fighters[0],d=a.def;
     const out=Object.assign(document.createElement('canvas'),{width:420*6,height:340*6});
     const c=out.getContext('2d');
     const m=d.specials[({law:1,crocodile:2,doffy:1,ace:3,blackbeard:3,garp:2,kaido:3,bigmom:3,mihawk:2,rocks:3})[id]-1];
     const hold=['blade_arc','stretch'].includes(m.type)?m.active:0;
     for(let i=0;i<36;i++){
       const state=i<4?'idle':i<10?'run':i<13?'jump':i<29?'special':i<32?'hitstun':'idle';
       const t=i<20?(i-13)*m.startup/6:m.startup+(hold+m.recovery)*(i-19)/10;
       Object.assign(a,{state,stateTime:state==='special'?t:(i%4)*.04,stage:id==='kaido'||id==='bigmom'?1:0,
         vx:state==='run'?350:0,vy:state==='jump'?-300:0,activeSpecialDef:m,facing:1});
       FighterRigs.advance(a,1/24);
       const pose=Renderer.getPose(a,i/24);
       c.save();c.translate((i%6)*420,Math.floor(i/6)*340);
       c.beginPath();c.rect(0,0,420,340);c.clip();
       const bg=c.createRadialGradient(190,156,20,190,156,235);
       bg.addColorStop(0,'#44556b');bg.addColorStop(1,'#142035');
       c.fillStyle=bg;c.fillRect(0,0,420,340);
       c.fillStyle='#10182d';c.beginPath();c.ellipse(174,305,79,10,0,0,6.284);c.fill();
       c.translate(174,303);
       FighterRigs.draw(c,a,pose,i/24,1.61);
       c.restore()
     }
     return [out.toDataURL(),d.name,m.name]
   },id);
   fs.writeFileSync(root+label+'/'+id+'.png',Buffer.from(urls[0].split(',')[1],'base64'));
   console.log(id,urls[2])
 }
 if(errors.length)throw Error(errors.join(', '))
 }finally{await b.close()}
})();
