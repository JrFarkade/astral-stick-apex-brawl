// The review is a standalone local viewer of screenshots, separate from the game.
const fs=require("node:fs"),{chromium}=require("playwright");
const root='reference-review/refinement/';
const cast=[
 ['law','Trafalgar Law','Grip, draw and chest ink',1],
 ['crocodile','Sir Crocodile','Hook swivel and cravat',19],
 ['doffy','Doflamingo','Feather layers and strings',18],
 ['ace','Portgas D. Ace','Lettering, beads and fire spears',2],
 ['blackbeard','Marshall D. Teach','Fur, pistols and quake hand',8],
 ['garp','Monkey D. Garp','Marine coat and shoulder fringe',8],
 ['kaido','Kaido','Hybrid tail and two-hand grip',18],
 ['bigmom','Charlotte Linlin','Hera, Prometheus and Napoleon',19],
 ['mihawk','Dracule Mihawk','Yoru and moving pendant',17],
 ['rocks','Rocks D. Xebec','Saber, chain and feather coat',17]
];
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Astral Stick | Detail review</title><style>
*{box-sizing:border-box}body{background:#0c1220;color:#f5f7ff;font:16px system-ui;margin:24px auto;padding:0 16px;max-width:1040px}
h1{font-size:26px}h2{font-size:22px;margin:10px 0}p{color:#b7c6d4}a{color:#7cecd8}
nav{display:flex;flex-wrap:wrap;gap:6px}button{border:1px solid #405069;border-radius:9px;padding:8px 12px;font:inherit;color:inherit;background:#18253a;cursor:pointer}button[aria-pressed=true]{color:#142033;background:#72ebcd}
main{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}canvas{width:100%;border-radius:12px}small{display:block;margin:5px 0;color:#72ebcd;font-weight:700}footer{display:flex;align-items:center;gap:10px}input{flex:1;min-width:80px}</style>
<h1>Astral Stick &nbsp; / &nbsp; Detail review</h1><nav></nav>
<main><div><small style="color:#bfccde">PREVIOUS PASS</small><canvas width="420" height="340"></canvas></div><div><small>REFINED</small><canvas width="420" height="340"></canvas></div></main>
<footer><button id="play">Pause</button><input aria-label="Frame" type="range" min="0" max="35" value="0"><output></output></footer>
<h2></h2><div id="links"></div><p>Scrub to compare the same pose. This slow loop uses 36 staged samples from the game rig per fighter. Attack timing is stretched for inspection. Kaido and Linlin use their second form here. The links above open unmodified picker, versus and ultimate captures, plus pose grids for both facings.</p>
<script>
const cast=${JSON.stringify(cast)},canvases=[...document.querySelectorAll("canvas")],images=[new Image(),new Image()];
const slider=document.querySelector('input'),buttons=[],play=document.querySelector('#play');
let index=0,frame=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(){
 slider.value=frame;
 document.querySelector("output").textContent=(frame+1)+" / 36";
 images.forEach((im,k)=>{if(im.naturalWidth)canvases[k].getContext("2d").drawImage(im,420*(frame%6),340*Math.floor(frame/6),420,340,0,0,420,340)});
 play.textContent=playing?"Pause":"Play"
}
function select(i){
 index=i;const [id,name,info,start]=cast[i];frame=start;
 buttons.forEach((b,j)=>b.setAttribute("aria-pressed",i===j));
 document.querySelector('h2').textContent=name+" · "+info;
 images.forEach((im,k)=>{im.onload=draw;im.src=(k?'after/':'before/')+id+'.png'});
 const link=(url,txt)=>'<a href="../visual-pass/'+url+'.png">'+txt+'</a>';
 document.querySelector('#links').innerHTML=[link('pre-detail/'+id+'-select','Previous picker'),link('detailed/'+id+'-select','New picker'),link('detailed/'+cast[i-i%2][0]+'-duel','Versus'),link('poses/'+id,'All poses'),link('poses/'+id+'-ultimate','Ultimate')].join(' &nbsp; · &nbsp; ')
}
cast.forEach(([id,name],i)=>{let b=document.createElement("button");b.textContent=name;b.onclick=()=>select(i);buttons.push(b);document.querySelector("nav").append(b)});
slider.oninput=()=>{playing=false;frame=Number(slider.value);draw()};
play.onclick=()=>{playing=!playing;draw()};
select(0);setInterval(()=>{if(playing&&images.every(im=>im.naturalWidth)){frame=(frame+1)%36;draw()}},125)
</script></html>`;
fs.writeFileSync(root+'index.html',html);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage();
 await p.route('http://review.local/**',route=>{
   const file=new URL(route.request().url()).pathname.slice(1);
   if(file==='index.html'||/^(before|after)\/[a-z]+\.png$/.test(file))return route.fulfill({path:root+file});
   return route.abort()
 });
 await p.goto('http://review.local/index.html');
 const sheets=await p.evaluate(async()=>{
   playing=false;
   const board=Object.assign(document.createElement('canvas'),{width:1120,height:1295}),c=board.getContext('2d');
   const detail=Object.assign(document.createElement('canvas'),{width:1400,height:945}),z=detail.getContext("2d");
   for(const g of [c,z]){g.fillStyle='#0c1220';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.fillStyle='#f3f8ff';g.font='bold 22px Arial';g.fillText('ASTRAL STICK    /    '+(g===c?'FIGHTER DETAILS':'WEAPON TRANSITIONS'),20,33)}
   const shot=(g,k,idx,x,y,w,h)=>g.drawImage(images[k],420*(idx%6),340*Math.floor(idx/6),420,340,x,y,w,h);
   for(let i=0;i<cast.length;i++){
     select(i);await Promise.all(images.map(i=>i.decode()));
     const x=14+i%2*554,y=48+Math.floor(i/2)*249;
     c.fillStyle='white';c.font="bold 17px Arial";c.fillText(cast[i][1],x,y+19);
     for(let j=0;j<2;j++){
       shot(c,j,cast[i][3],x+j*269,y+29,265,214);
       c.fillStyle=j?'#76ebcb':'#b7c8dc';c.font='bold 12px Arial';c.fillText(j?'AFTER':'BEFORE',x+j*269+9,y+48)
     }
     const row=[0,6,7,8,9].indexOf(i);
     if(row<0)continue;
     const top=46+row*178;
     z.fillStyle='#eef6ff';z.font='bold 16px Arial';z.fillText(cast[i][0].toUpperCase(),12,top+85);
     for(const [j,key] of [13,16,17,19,23,28].entries())shot(z,1,key,102+j*216,top,212,172)
   }
   return [board.toDataURL(),detail.toDataURL()]
 });
 sheets.forEach((s,i)=>fs.writeFileSync(root+(i?'transitions':'comparison')+'.png',Buffer.from(s.split(',')[1],'base64')))
 }finally{await b.close()}
})();
