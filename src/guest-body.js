// The owner-provided looks share anchors, not anatomy or equipment.
// Torso coordinates run from (0,0) at the shoulders to (0,38) at the hips.
window.GuestBody=(()=>{
 const ink="#171421", coal="#222131", gold="#ffca59", snow="#fffaf1", blue="#4caada";
 const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
 const widths={law:12,crocodile:16,doffy:13,ace:13,blackbeard:24,garp:22,kaido:25,bigmom:27,mihawk:14,rocks:19};
 const cloth={law:"#477eb2",crocodile:"#2b2832",doffy:"#bc2759",ace:"#202430",blackbeard:"#141a32",garp:"#e0e5f2",kaido:"#44494f",bigmom:"#f5acbe",mihawk:"#b9b0cc",rocks:"#252336"};
 const coat={law:"#202230",crocodile:"#1b1922",doffy:"#ffaccb",blackbeard:"#ae7719",garp:"#f3f5ff",kaido:"#332554",bigmom:"#edeafa",mihawk:"#1c2523",rocks:"#171523"};
 const paths=new Map();
 function path(c,d,fill,stroke=ink,w=1.55){
   let a=paths.get(d);
   if(!a){a=new Path2D(d);paths.set(d,a)}
   if(fill){c.fillStyle=fill;c.fill(a)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(a)}
 }
 function line(c,x,y,X,Y,w,color,b=0){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
   if(b){c.lineWidth=w+2*b;c.strokeStyle=ink;c.stroke()}
   c.lineWidth=w;c.strokeStyle=color;c.stroke();
 }
 function dot(c,x,y,r,col,b=0){
   c.beginPath();c.arc(x,y,r,0,6.284);c.fillStyle=col;c.fill();
   if(b){c.strokeStyle=ink;c.lineWidth=b;c.stroke()}
 }
 function at(c,x,y,r=0,sx=1,sy=1){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy)}
 // Only advance fabric once per simulation tick. Rendering a second view or an
 // afterimage must never integrate the springs again.
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const weight={law:18,crocodile:13,doffy:23,ace:24,blackbeard:10,garp:15,kaido:11,bigmom:12,mihawk:16,rocks:14};
 function advance(f,dt){
   const s=f.drape??={lead:0,hem:0,fall:0,turn:0,carry:0,guard:0,face:f.facing};
   if(s.face!==f.facing){s.face=f.facing;s.turn=-s.hem;s.lead*=-.42;s.hem*=-.45}
   const v=clamp(Math.abs(f.vx||0)/400)*Math.sign((f.vx||0)*f.facing);
   const speed=weight[f.def.id];
   const follow=(val,target,k)=>mix(val,target,1-Math.exp(-dt*k));
   s.lead=follow(s.lead,v,speed);
   s.hem=follow(s.hem,s.lead,speed*.62);
   s.fall=follow(s.fall,Math.max(-1,Math.min(1,(f.vy||0)/600)),11);
   s.turn=follow(s.turn,0,13);
   s.carry=follow(s.carry,f.state==="run"||f.state==="dash"?1:0,20);
   s.guard=follow(s.guard,f.state==="block"?1:0,29)
 }
 function motion(f,time,ext){
   const s=f.drape,ko=f.state==="ko";
   const travel=s?.lead??Math.max(-1,Math.min(1,(f.vx||0)*f.facing/400));
   const hem=s?.hem??travel, fall=s?.fall??0;
   const phase=time*4.8+(f.slot||0)*2;
   const drift=ko?0:hem*.52+fall*.16+(s?.turn||0)*.28+ext*.21+Math.sin(phase)*.035;
   const fold=ko?0:(travel-hem)*.9+Math.sin(phase-1.1)*.07+fall*.12;
   return {drift,fold,phase,fall}
 }
 // A single sheath socket is shared by the hilt, grip and support hand.
 function kikoku(p,slot,draw,ko,angle,ext){
   if(ko)return {x:p.shoulderX-8,y:p.shoulderY-9,a:.1,open:0};
   const ready=slot===2||slot===3?0:draw;
   const roll=ease(ready/.54),open=ease((ready-.44)/.56);
   const a=1.34+roll*1.36;
   const sx=p.shoulderX-21-10*open,sy=p.shoulderY+12+10*roll;
   const x=sx-35*Math.cos(a),y=sy-35*Math.sin(a);
   const gripX=x-10*Math.cos(a),gripY=y-10*Math.sin(a);
   if(slot!==2){p.lHandX=sx;p.lHandY=sy}
   if(ready>0){
     const pull=Math.sin(open*Math.PI);
     p.rHandX=mix(mix(p.shoulderX+24,gripX,roll),p.rHandX,open)+pull*13;
     p.rHandY=mix(mix(p.shoulderY+24,gripY,roll),p.rHandY,open)-pull*21
   }else if(slot===3){
     p.rHandX=p.shoulderX+24+ext*27;p.rHandY=p.shoulderY+20-ext*8
   }
   return {x,y,a,open,gripX,gripY,rotation:mix(a,angle,ease(open/.84))}
 }
 // Napoleon's skull is the pivot. Reach, grasp, lower, then extend the blade.
 function transfer(p,amount,angle,ext,lift){
   const reach=ease(amount/.36),drop=ease((amount-.36)/.51),blade=ease((amount-.61)/.39);
   const x=mix(p.headX,43+ext*18,drop)+Math.sin(drop*Math.PI)*25;
   const y=mix(p.headY-23,-67-16*lift,drop)-Math.sin(drop*Math.PI)*8;
   const a=angle*drop;
   p.rHandX=mix(48,x-13*Math.cos(a),reach);
   p.rHandY=mix(-84,y-13*Math.sin(a),reach);
   return {x,y,a,blade,drop,reach}
 }
 function pose(f,p,time){
   const id=f.def.id, stage=f.stage||0, big=widths[id]>17, t=f.stateTime||0;
   const m=f.state==="attack"?f.activeMove:f.state==="special"?f.activeSpecialDef:f.state==="ult"?f.activeUltDef:null;
   const shot=f.shotPose, extension=m?(shot?.drive??Techniques.sample(m,t).extension):0;
   const slot=m?.slot||0, beat=m?f.def.combo.findIndex(a=>a.id===m.id):-1;
   const wave=Math.sin(time*4+(f.slot||0)), ko=f.state==="ko", idle=f.state==="idle"||f.state==="victory";
   const w=widths[id], gear=id==="mihawk"||id==="kaido"||id==="rocks"||id==="law";

   // Mirror the engine's actual state durations. Projectile and field moves
   // enter recovery immediately after startup, unlike active melee swings.
   const hold=!m?0:slot===4?(m.duration||0):(!slot||["blade_arc","stretch"].includes(m.type))?(m.active||0):0;
   const recovery=m?m.startup+hold+(m.recovery||0)-t:0;
   const out=m?ease(t/Math.max(.01,m.startup*.9)):0;
   const draw=shot?1:m?out*ease(recovery/Math.max(.01,m.recovery*.86)):0;
   const ext=extension*(m&&!shot?ease(recovery/Math.max(.01,m.recovery*.7)):1);
   const lift=slot===4 ? (shot?1-ext:draw*(1-ext)) : 0;
   const clothMotion=motion(f,time,ext);
   let angle=0;
   
   if(id==="bigmom"&&!ko){p.hipY-=2;p.headY+=2}
   if(id==="kaido"&&!ko)p.headY+=4;
   if(idle||m){
     p.shoulderX=idle?1+wave:3+ext*(big?16:12);
     p.headX=p.shoulderX+3;
     p.lFootX=-w-5;p.rFootX=w+4;p.lKneeX=-w;p.rKneeX=w;
     p.lHandX=-w-9;p.lHandY=p.hipY-5;
     p.rHandX=w+12;p.rHandY=p.hipY-7+wave;
     if(id==="doffy"){p.lHandX=-11;p.rHandX=35;p.rHandY=-94+wave;p.shoulderX+=4}
     if(id==="blackbeard"||id==="bigmom"){p.lHandX=-45;p.lHandY=-80+wave;p.rHandX=48;p.rHandY=-84-wave}
     if(id==="crocodile"){p.lHandX=32;p.lHandY=-66;p.rHandX=-27;p.rHandY=-52}
     if(id==="garp"){p.lHandX=-31;p.rHandX=35;p.rHandY=-66}
     if(id==="rocks"){p.lHandX=-32;p.lHandY=-107+wave}
     if(id==="ace"&&f.salute){p.rHandX=14;p.rHandY=p.headY-21}
     if(id==="law"){p.lHandX=-22;p.lHandY=-69}
     if(m&&!gear){
       const homeLX=p.lHandX,homeLY=p.lHandY,homeRX=p.rHandX,homeRY=p.rHandY;
       const left=id==="crocodile"||beat===1;
       const side=left?"l":"r", back=left?"r":"l";
       p[side+"HandX"]=p.shoulderX+w+7+ext*(big?29:37);
       p[side+"HandY"]=-69+(beat===1?-21:beat===2?11:0)*ext;
       p[back+"HandX"]=-w-6;p[back+"HandY"]=-61;
       if(id==="garp"){p.lHandX=left?p.lHandX:-6;p.lHandY=-84;p.rHandY-=lift*49}
       if(id==="ace"||id==="doffy"){p.rHandY-=lift*62;p.rHandX+=lift*7}
       if(id==="ace"&&slot===1)p.rHandY=-79;
       if(id==="doffy"&&slot===3)p.rHandY=-49;
       if(id==="doffy"&&slot===2)p.rHandY=-92;
       if(id==="garp"&&slot===2){p.rHandY=-95+52*ext;p.shoulderY+=14*ext;p.headY+=14*ext}
       if(id==="garp"&&slot===3)p.rHandY=-97;
       if(id==="crocodile"&&slot===2){p.lHandY=-90;p.rHandX=22;p.rHandY=-57}
       if(id==="blackbeard"&&slot===2){p.lHandY=-29;p.lHandX=36}
       if(id==="ace"&&slot===3){p.lHandY=-72-9*ext;p.lHandX=-23+ext*68;p.rHandY=-45}
       if(id==="blackbeard"&&slot===1){p.lHandX=48;p.lHandY=-69;p.rHandX=-31}
       if(id==="crocodile"&&slot===3){p.rHandY=-50+40*ext;p.rHandX=36;p.shoulderY+=17*ext;p.headY+=17*ext}
       if((id==="ace"||id==="doffy"||id==="bigmom")&&beat===1){p.rKneeX=26;p.rKneeY=-25-28*ext;p.rFootX+=40*ext;p.rFootY=-65*ext}
       p.lHandX=mix(homeLX,p.lHandX,draw);p.lHandY=mix(homeLY,p.lHandY,draw);
       p.rHandX=mix(homeRX,p.rHandX,draw);p.rHandY=mix(homeRY,p.rHandY,draw)
     }
   }
   if(gear&&!ko){
     const run=f.drape?.carry??(f.state==="dash"||f.state==="run"?1:0);
     const block=f.drape?.guard??(f.state==="block"?1:0);
     const base=id==="law"?1.09:id==="rocks"?.86:id==="mihawk"?1.06:.74;
     let ready=id==="kaido"?-1.54:id==="mihawk"?-1.17:-1.36;
     let swing=beat===1?.95-ext*1.5:ready+ext*1.46;
     if(id==="law")swing=beat===1?.67-ext*1.1:beat===2?-1.34+ext*1.62:-.59+ext*.59;
     if(id==="kaido"&&slot===3)swing=-1.65+ext*2.3;
     if(id==="mihawk"&&slot===1)swing=-.62+ext*.51;
     if(id==="mihawk"&&slot===2)swing=1.1-ext*1.62;
     if(id==="rocks"&&slot===3)swing=-1.85+ext*2.52;
     const carry=mix(base,id==="kaido"?.23:.04,run);
     const rest=mix(carry,-1.31,block);
     // Follow through after contact instead of retracing the windup.
     const after=shot?0:m?ease((t-m.startup-hold)/Math.max(.01,m.recovery*.58)):0;
     const reverse=beat===1||(slot===2&&id==="mihawk");
     const follow=reverse?-.92:id==="kaido"?.96:id==="rocks"?.63:.47;
     if(after>0&&id!=="law"){
       const atContact=reverse?-.53:slot===3&&id==="kaido"?.65:slot===3&&id==="rocks"?.67:ready+1.46;
       swing=mix(atContact,follow,after)
     }
     angle=m?mix(rest,swing,draw):rest;
     const reach=mix(w+13,w+5,run*(1-draw));
     p.rHandX=p.shoulderX+reach+ext*19;
     p.rHandY=p.shoulderY+(id==="mihawk"?1:12)+run*12*(1-draw)-lift*26;
     if(id==="law"&&slot===2){p.lHandX=mix(-21,48,draw);p.lHandY=-72-10*draw;p.rHandX=24;angle=2.95}
     if(id==="law"&&slot===3)angle=-.29;
     if(id==="law"&&slot===4)angle=-.42*(1-ext);
     if(id==="kaido"&&slot===2){angle=mix(rest,.87,draw);p.rHandY+=draw*6;p.rHandX-=ext*22}
     if(id==="kaido"&&m&&slot!==2){
       const lock=ease(draw/.78);
       p.lHandX=mix(p.lHandX,p.rHandX-16*Math.cos(angle),lock);
       p.lHandY=mix(p.lHandY,p.rHandY-16*Math.sin(angle),lock)
     }
   }
   const sword=id==="law"?kikoku(p,slot,draw,ko,angle,ext):null;
   const napoleon=id==="bigmom"&&(slot>=3||beat===2)?draw:0;
   const hat=napoleon?transfer(p,napoleon,slot===4?-.32+ext*.49:-1.1+ext*1.3,ext,lift):null;
   if(ko){p.rHandX=-12;p.rHandY=-26;p.lHandX=-25;p.lHandY=-34;angle=-.15}
   if(idle||m||gear||ko)for(const side of ["l","r"]){
     const dir=side==="l"?-1:1;
     p[side+"ElbowX"]=(p.shoulderX+(id==="crocodile"?-dir:dir)*w+p[side+"HandX"])*.5+dir*6;
     p[side+"ElbowY"]=(p.shoulderY+p[side+"HandY"])*.5+(ko?-5:10);
   }
   p.guest={id,stage,m,slot,ext,draw,angle,napoleon,ko,w,beat,time,sword,hat,...clothMotion,facing:f.facing,
     shot:!!shot,preview:f.preview};
   if(id==="bigmom"&&!ko)p.guest.friends=companions(p,p.guest);
 }
 function back(c,g){
   const {id,w,ko}=g;
   if(id==="ace")return;
   const gust=ko?0:.08+g.drift*(id==="kaido"?.65:id==="doffy"?1.1:id==="garp"?.48:.77);
   const c1=coat[id], feather=["rocks","kaido","doffy"].includes(id);
   const len=id==="law"?1.02:id==="bigmom"?1.16:1.21;
   at(c,0,0,gust, (w+10)/25,len);
   path(c,id==="bigmom"?"M-19 -4Q-33 0 -33 32Q-35 65 -43 66Q-31 79 -18 68Q-8 73 6 68L22 65Q33 17 14 -6Z":
     "M-18 -6Q-36 3 -34 32L-44 61Q-16 54 8 59L20 64Q31 15 14 -5Z",
    id==="mihawk"?"#561526":id==="garp"?"#54566d":id==="doffy"?"#b25470":c1);
   if(feather||id==="blackbeard"){
     for(const s of [-1,1]){
       at(c,s*15,-4,-s*.18,s*(id==="doffy"?1.24:1),1);
       for(let j=6;j>=0;j--){
         const wave=Math.sin(g.phase-j*.63+s*.67);
         at(c,Math.sin(j*.54)*8+j*(wave*.38-s*g.fold),j*8,-.1+wave*.14-g.drift*s*.38,1-j*.045,1);
         if(id==="blackbeard")path(c,"M-5 -6Q5 -13 9 -5Q17 -8 15 1Q25 6 15 10Q11 16 5 11Q-1 15 -6 10Z",j<2?"#efb633":"#ca8a1a","#8c520f",1);
         else path(c,"M-7 10Q-2 -9 10 -7L8 -4Q19 -4 23 8L16 5Q21 13 16 17Q12 10 6 12L8 16Z",
          id==="doffy"?(j%2?"#ffaac0":"#ffd0de"):id==="kaido"?(j%2?"#352862":"#504187"):(j%2?"#181524":"#29253a"),
          id==="doffy"?"#b65476":ink,1);
         if(id==="doffy"){
           path(c,"M-3 3Q9 -5 18 6L11 3 12 7Q6 3 -3 5Z","#fff1f4",null);
           path(c,"M2 9Q11 8 16 13M3 7L9 6",null,"#da789b",.9)
         }else if(id==="blackbeard"){
           path(c,"M0 -3Q5 -10 8 -2Q14 -5 16 3M8 6Q10 11 13 5",null,"#ffcf56",1.8)
         }else{
           path(c,"M0 6Q9 -4 17 4L10 3 13 6 6 5 7 9Z",id==="rocks"?"#413c53":"#6958a4",null)
         }
         c.restore();
       }c.restore();
     }
   }
   if(id==="law"){
     at(c,-12,0,g.fold);
     path(c,"M-1 1Q-14 37 -28 68L-4 58 11 29Z","#121724");
     path(c,"M-22 61L-8 37 -16 60",null,"#425170",1.6);c.restore()
   }
   if(id==="garp"||id==="mihawk"||id==="crocodile"){
     at(c,0,0,g.fold*.65);
     path(c,"M-12 -9L-25 -4Q-30 24 -49 55L-40 69Q-26 53 -12 4Z M13 -6L20 -3 31 55 20 67Z",c1);
     path(c,"M-19 12Q-24 39 -39 57L-31 37M19 15L26 53 19 42Z",id==="garp"?"#c1cce2":id==="mihawk"?"#405252":"#3c374c",null);
     if(id==="garp"){
       for(let i=0;i<6;i++)dot(c,-20-3*i,5+i*8,1.9,gold,.8);
       path(c,"M-20 -3Q-36 -7 -43 18L-33 23 -18 4Z",snow);
       path(c,"M-41 13l10 6m-8 -10 10 6",null,"#bb2547",2.4)
     }
     c.restore()
   }
   c.restore()
 }
 function torso(c,g){
   const {id,w,stage}=g, skin=GuestFaces.skin[id];
   const P=(d,f,s,b)=>path(c,d,f,s,b);
   at(c,0,0,0,w/16,1);
   if(id==="bigmom")P("M-15 -3Q0 -9 15 -3L17 9 15 23H-15L-17 10Z",skin);
   else P("M-15 -3Q0 -9 15 -3L17 9 12 36Q0 39 -12 36L-17 10Z",skin);
   P("M-12 11Q-5 16 0 12Q8 16 13 11M0 12L0 30M-7 20L5 20M-7 26L6 26",null,"#6b323580",1.1);
   switch(id){
     case "law":
       P("M-17 -9L-9 -5 -11 37 -20 43 -16 13 -23 -4Z M10 -7L19 -6 14 37 8 39Z","#191b25");
       P("M-10 -4L-12 37M10 -4L9 37",null,gold,1.4);
       P("M-9 -2L-6 4Q1 10 -5 13Q-10 14 -9 8Q-7 12 -5 9L-9 4Z M9 -2L6 4Q-1 10 5 13Q10 14 9 8Q7 12 5 9L9 4Z",ink,null);
       P("M-10 29L-8 25 -5 26 6 18 9 21 -5 29 -4 33Z M10 29L8 25 5 26 -6 18 -9 21 5 29 4 33Z",ink,null);
       dot(c,0,17,6.9,skin,1.7);
       P("M-5 17Q0 23 5 17Q3 26 -5 17Z",skin,ink,1.1);
       P("M-5 14L-1 15 -3 17 -5 16Z M5 14L1 15 3 17 5 16Z",ink,null);
       P("M-2 19v2m2 -2v3m2 -3v2",null,ink,.8);break;
     case "crocodile":
       P("M-16 -4L16 -4 14 36 -14 36Z","#ec791c");
       P("M-8 1V34M1 12V35M9 0V34M-14 14H14M-14 22H14M-14 30H14",null,"#512622",1.7);
       P("M-15 0L-8 -5 1 11 8 -5 17 1 0 17Z","#ff9540");
       P("M-9 -7L10 -7 3 12 -4 8Z","#13a869");line(c,-4,-6,0,7,1.5,"#94fdb6");
       at(c,0,6,g.fold+.18);P("M-4 0L-3 8 2 12 4 1Z","#108555");P("M0 1L1 7",null,"#62e596",1.4);c.restore();break;
     case "doffy":case "blackbeard":case "mihawk":{
       const shirt=id==="doffy", hawk=id==="mihawk";
       for(const s of [-1,1]){
         at(c,0,0,0,s,1);
         P("M8 -5L18 -7 17 11 20 39 11 33Z",shirt?"#f3eae4":hawk?"#202b29":"#291c31");
         P("M8 -5L11 33",null,shirt?"#e2c7bf":hawk?"#68182c":"#bf154b",3);
         for(let i=0;i<4;i++)dot(c,11+i*.6,2+i*7,1.1,shirt?ink:gold);
         if(hawk)P("M9 2L19 -15 24 -8 15 11Z","#812042");
         c.restore()
       }
       if(hawk){
         P("M-8 -4L1 14 8 -4",null,ink,1);
         at(c,1,12,g.fold+.28*g.drift);
         P("M-1 -1H1V3H5V6H1V13H-1V6H-5V3H-1Z",gold,ink,1);dot(c,0,4.4,1,snow);c.restore();
         P("M-12 33L12 32V36H-12Z","#513b35",ink,1);P("M-3 32H3V36H-3Z",null,gold,1.2)
       }
       if(id==="blackbeard")for(let s of [-1,1]){
         line(c,s*11,32,s*7,23,4,"#784431",1);line(c,s*7,24,s*5,26,2,gold);dot(c,s*7,23,1.8,gold)
       }
       break;
     }
     case "garp":
       P("M-17 -4L15 -4 15 37 -15 37Z","#e2e8f8");
       P("M-12 -4L1 16 11 -4Z","#1550a8");
       at(c,0,0,g.fold*.8);P("M-3 -1L0 -4 4 -1 2 2 4 10 0 15 -2 10 0 2Z","#c4d85b",ink,.8);
       P("M-2 2H2M0 4L1 10",null,"#758849",.8);c.restore();
       P("M-13 -5L-17 7 -11 7 -1 17 -9 19 14 -1 16 8 13 8 -8 21 -8 37",null,"#39405b",1);
       for(let i=0;i<3;i++)for(let s of [-1,1])dot(c,s*6,19+i*7,1.4,snow,1);
       break;
     case "kaido":
       P("M-13 27L-9 21 -13 14 -7 18 -3 14 -5 18 6 13 1 19 -4 21 -2 29 -8 23Z","#a44240","#632231",1);
       P("M-3 16L-1 20M1 14L3 18M-10 18L-6 15M-10 24L-8 26",null,"#4d2425",.85);
       P("M-7 0L-15 -5 -18 8 -11 11 -6 7Z",stage?"#85b0d6":"#a73c27");
       break;
     case "bigmom":
       P("M-16 17Q-10 5 0 18Q11 4 16 17L18 33Q0 36 -18 33Z","#ffaabe",null);
       P("M-16 16Q-10 5 0 18Q10 5 16 16",null,gold,2.6);
       for(let i=0;i<5;i++)dot(c,i*6-12,22+i%2*5,2.3,"#b92852");
       for(let i=-4;i<=4;i++)dot(c,i*3.5,13+Math.cos(i*1.4)*2,1.5,gold,.5);
       break;
   }
   c.restore();
   if(id==="ace"){
     const sway=g.fold+.34*g.drift;
     for(let i=-4;i<=4;i++){
       const bx=i*2.9-(1-i*i/16)*sway*7,by=7-i*i*.54;
       dot(c,bx,by,2.3,"#cd113c",.65);dot(c,bx-.55,by-.85,.68,"#ffa1a3")
     }
     at(c,-sway*7,7,sway);c.translate(0,-7);
     dot(c,0,15,5.6,snow,1.2);dot(c,-2,14,1.35,ink);dot(c,2,14,1.35,ink);
     path(c,"M-1 16L0 15 1 16M-2 18H2M0 18V19",null,ink,.8);
     line(c,0,21,-1,27,2.5,"#b61937");c.restore()
   }
   if(id==="bigmom")return;
   const belt={ace:"#f98522",doffy:"#f07821",garp:"#b8bfd0",rocks:"#9f1830",kaido:"#864583",blackbeard:"#653c2f"};
   if(belt[id])line(c,-w*.78,35,w*.78,35,id==="garp"?2:6,belt[id],1.25);
   if(id==="blackbeard")P("M-7 31H7V40H-7Z","#743f34",gold,2);
   if(id==="ace"){
     P("M-13 36Q-16 46 4 37",null,"#e9771f",3);
     P("M-4 33L4 31 6 37 -2 39Z","#db3150","#d7dddf",1.8);
     at(c,-14,31,g.drift*.62+g.fold);line(c,1,-5,0,3,3,"#aa7647",.8);
     path(c,"M-4 1H3L2 17 -5 18Z","#698a54",ink,1);
     line(c,-4,5,2,5,2,"#b0c589");c.restore()
   }
   if(id==="doffy")P("M-10 33l4 4m-4 0 4 -4m5 0 4 4m-4 0 4 -4m4 0 4 4m-4 0 4 -4",null,"#124950",1.4);
   if(id==="rocks"||id==="kaido"){
     line(c,-w*.85,29,w*.85,29,5,id==="kaido"?"#714975":ink,1);
     const sag=Math.sin(g.phase)*.65-g.drift*3;
     for(let i=0;i<7;i++){
       const q=i/6;dot(c,-19+q*17,34+q*6+(6+sag)*4*q*(1-q),1.8,gold,.6)
     }
     if(id==="kaido"){
       line(c,-13,39,13,39,7,"#913048",1);
       for(let j=-12;j<=12;j+=4)line(c,j,36,j,42,1,"#481934");
       P("M19 34Q14 54 2 40",null,gold,2);
       for(let i=-3;i<=3;i++)dot(c,i*5,30,4.5,snow,1);
       for(let s of [-1,1]){at(c,s*10,33,g.drift*.68+g.fold*s,s,1);P("M0 0L6 6 2 10 7 14 2 19 -1 15 1 11 -3 7Z",snow);c.restore()}
     }else{
       for(let i=-3;i<=3;i++)dot(c,i*4.4,29,1.2,snow);
       P("M-5 32H5V38H-5Z","#4a2333",gold,1.3)
     }
   }
 }
 function segment(c,x,y,u,v){
   at(c,x,y,Math.atan2(y-v,u-x)*-1-Math.PI/2,1,Math.hypot(u-x,v-y)/24);
 }
 function leg(c,g,p,j){
   const {id,w,stage}=g,X=p[j+"KneeX"],Y=p[j+"KneeY"],x=p[j+"FootX"],y=p[j+"FootY"],s=j==="l"?-1:1;
   const tone=cloth[id], skin=GuestFaces.skin[id],boot=["mihawk","rocks","kaido"].includes(id);
   const heavy=["blackbeard","kaido","garp"].includes(id);
   for(let i=0;i<2;i++){
     segment(c,i?X:p.hipX+s*w*.4,i?Y:p.hipY,i?x:X,i?y:Y);
     const width=i?9:heavy?18:13;
     const bare=id==="ace"||id==="bigmom"||id==="doffy";
     line(c,0,0,0,i?(id==="doffy"||id==="bigmom"?17:19):id==="ace"?21:24,width,i?(bare?skin:boot?id==="kaido"&&stage?"#80acd0":ink:tone):tone,1.4);
     if(id==="law"){
       path(c,"M-4 1Q-5 3 -1 5L0 2 -1 0Z M1 8L4 7 4 11 2 12 0 10Z M-4 15L-2 13 0 16 -2 18Z","#284368",null);
       line(c,-3,7,-1,9,.9,"#87afce")
     }
     if(id==="doffy"){
       if(i)line(c,0,0,0,7,11,tone,1);
       for(let k=0;k<(i?2:4);k++){
         at(c,0,k*6,0,k%2?-1:1,1);
         path(c,"M-6 0Q-3 -1 -1 1T6 2L6 4Q1 5 -2 3L-6 2Z","#f9bcd1",null);c.restore()
       }
     }
     if(id==="blackbeard"){
       if(!i)for(let k=0;k<3;k++){at(c,k%2?-3:3,k*8);path(c,"M-3 -3L3 3M3 -3L-3 3M0 -4V4",null,"#495275",2);c.restore()}
       else {line(c,0,1,0,20,7,snow);line(c,-3,14,3,14,3,"#c6353e");line(c,-6,4,6,4,5,"#bec0cf",1)}
     }
     if(id==="ace"){
       if(!i&&j==="l"){line(c,-6,14,6,14,4,blue,1);line(c,-8,14,-8,22,5,"#2b62a3",1)}
       if(i){line(c,0,-1,0,0,12,ink);line(c,0,18,0,21,11,coal);line(c,-6,17,6,17,5,coal,1)}
     }
     if(id==="rocks")line(c,3,2,3,20,1.5,"#9a8da8");
     if(i&&id==="rocks")path(c,"M-9 6L-7 0 -4 2 -2 -1 3 1 7 -1 9 6 4 5 2 8 -3 5Z","#eee2da");
     if(i&&id==="mihawk")for(let k of [5,12])line(c,-4,k,4,k,2,gold);
     if(i&&id==="kaido"&&stage)scales(c,blue,3);
     c.restore()
   }
   at(c,x,y-3);
   if(id==="doffy"||id==="bigmom")path(c,"M-6 -6L4 -6Q6 0 15 -2L12 3 5 3 -3 0 -4 4 -6 4Z",id==="bigmom"?"#992050":ink);
   else if(id==="kaido"&&stage)path(c,"M-6 -6L5 -8 15 3 6 0 5 5 0 1 -4 4Z","#8bc0e8");
   else {line(c,-3,0,9,0,id==="ace"?10:7,id==="garp"?snow:ink,1);line(c,1,-2,5,-2,2,id==="blackbeard"?gold:"#737287")}
   c.restore()
 }
 function scales(c,color,n){
   for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
     at(c,j*4,i*6);path(c,"M-3 0Q0 8 3 0",color,color===blue?"#354d80":"#f89731",1);c.restore()
   }
 }

 const sleeves={law:"#1b202d",garp:"#e8edfb",blackbeard:"#211f2c",mihawk:"#8c2041",crocodile:"#fff3df",doffy:"#fff5ed"};
 function arm(c,g,p,j){
   const {id,w,stage,slot,ext}=g,s=j==="l"?-1:1;
   const x=p[j+"HandX"],y=p[j+"HandY"],u=p[j+"ElbowX"],v=p[j+"ElbowY"];
   const skin=id==="kaido"&&stage?"#85b5e0":GuestFaces.skin[id], col=sleeves[id]||skin;
   const size=w>=19?15:10;
   for(const fore of [false,true]){
     const a=fore?u:p.shoulderX+(id==="crocodile"?-s:s)*(w-3),b=fore?v:p.shoulderY+3,X=fore?x:u,Y=fore?y:v;
     line(c,a,b,X,Y,size,col,1.6);
     segment(c,a,b,X,Y);
     line(c,-size*.26,2,-size*.26,19,1.4,"#ffffff54");
     if(id==="mihawk"){
       path(c,"M-4 1Q5 3 0 8T1 17L-3 22M2 11L5 16M1 3Q6 0 4 6L1 8Q-3 9 -3 4Z",null,"#ce5074",1.15);
       path(c,"M0 12Q6 11 3 17L0 16 -4 18Q-6 13 0 12Z","#650f30","#b84161",1)
     }
     if(id==="ace"&&s>0&&!fore)line(c,-4,17,4,17,3,"#ce5721");
     if(id==="ace"&&s<0&&!fore){
       // Keep the letterforms readable when the world transform flips.
       at(c,0,0,0,g.facing<0?-1:1,1);
       path(c,"M-2 6L0 1 2 6M-1 4H1 M2 7Q-2 6 -2 8Q-2 9 1 9T1 12L-2 12 M-3 7L3 12M-3 12L3 7 M2 14Q-3 13 -2 16Q-2 19 2 18 M2 20H-2V24H2M-2 22H1",null,"#28192b",1.1);
       c.restore();
     }
     if(id==="kaido"&&(stage||s<0)){
       scales(c,stage?blue:"#a93932",4);
       
     }
     if(fore){
       if(id==="rocks"||id==="garp"||id==="kaido"||id==="blackbeard"){
         line(c,-7,19,7,19,5,id==="garp"?"#3465aa":id==="rocks"?"#ce193a":ink,1);
         if(id==="kaido")path(c,"M-10 17L-14 13 -10 21M10 17L14 13 10 21M-3 20L0 14 3 20Z",gold);
       }
     }
     c.restore()
   }
   if(id==="garp"){
     at(c,p.shoulderX+s*w,p.shoulderY,-s*-.3);
     for(let i=-3;i<=3;i++){
       const tip=i*3-7*g.fold-3*g.drift;
       line(c,i*3,0,tip,7+Math.cos(g.phase+i),2,gold,.55)
     }
     line(c,-9,0,9,0,4,"#b62a46",1);c.restore()
   }
   if(id==="kaido"&&s<0&&!stage){
     at(c,u,v,Math.atan2(y-v,x-u)-Math.PI/2);
     path(c,"M-5 0Q-6 -6 0 -6Q6 -6 5 0L3 2V6H-3V2Z","#eee6ce",ink,1);
     path(c,"M-4 -3L-1 -2 -2 1 -4 0Z M4 -3L1 -2 2 1 4 0Z",ink,null);
     path(c,"M0 1V2M-1 4V6M1 4V6",null,ink,1);c.restore()
   }
   if(id==="crocodile"&&s<0){
     const turn=Math.atan2(y-v,x-u);
     at(c,x,y,turn);
     line(c,-11,0,2,0,11,"#bc6b1e",1);line(c,-8,-6,-8,6,2.2,"#ffe790");
     c.restore();
     at(c,x,y,Math.atan2(Math.sin(turn),.82+Math.abs(Math.cos(turn)))-ext*.3);
     path(c,"M-7 -10H8L12 -5V5L8 10H-7Z","#e5961e");
     path(c,"M-4 -8V8M3 -9V9M8 -6V6",null,"#ffdc68",3);
     path(c,"M8 -6C37 -7 38 30 15 24Q7 22 9 10Q18 22 22 11Q25 4 8 5Z","#ffb41e");
     path(c,"M10 4Q25 -1 24 12Q22 20 12 15L18 20Q32 19 28 7Q25 0 10 1Z","#b96013",null);
     path(c,"M11 -3Q30 -2 27 14M13 22Q22 25 27 19",null,"#fff5be",2.1);
     path(c,"M-6 -6H7M-6 6H7",null,"#fff4bd",1.4);c.restore();return;
   }
   at(c,x,y);
   const open=(id==="bigmom"&&(s<0||!g.hat||g.hat.reach<.7))||(id==="doffy"&&s>0)||(id==="ace"&&slot===1&&s>0)||(id==="rocks"&&s<0)||(id==="law"&&s<0);
   dot(c,0,0,size*.52,skin,1.35);
   if(id==="kaido"&&stage===2)path(c,"M-6 -2L-1 -5 4 -4",null,"#d3fcff",1.6);
   if(open){
     for(let i=-1;i<3;i++){
       const a=i*3-2,b=i===-1?-13:-8;
       line(c,a,-1,a+i*1.5,b,2.6,skin,.75);
       if(id==="bigmom")dot(c,a+i,-5,1.5,gold,.5)
     }
     if(id==="law"){
       at(c,0,0,0,g.facing<0?-1:1,1);
       path(c,"M-6 -8v4q2.5 -1 0 -4m4 0h-1v4h1m-1 -2h1M0 -4L1 -8 2 -4M0 -5H2M3 -7H6M4.5 -7V-3",null,ink,.82);
       path(c,"M-2 -1V3M0 -1V3M-2 1H0",null,ink,.9);c.restore()
     }
     if(id==="ace"||id==="doffy")line(c,2,-2,14,-3,3,skin,.85);
     if(id==="bigmom")for(let i=-1;i<3;i++)dot(c,i*4.5-2,i===-1?-13:-8,1.15,"#cc224c");
   }else{
     line(c,-3,-2,2,-2,1,"#4323387a");
     if(id==="crocodile"||id==="blackbeard")for(let i=-1;i<2;i++){
       dot(c,i*3,-2,1.55,"#1faf7c");c.strokeStyle=gold;c.lineWidth=.8;c.stroke()
     }
   }
   c.restore();
 }
 function sheath(c,g){
   const {a,x,y}=g.sword;
   at(c,x,y,a);
   if(g.slot===2){
     // The shoulder loop carries the scabbard while the support hand casts.
     path(c,"M12 -3Q26 -22 47 -12L45 -9Q27 -17 15 1Z","#5a4342",ink,1);
     line(c,15,-5,15,4,2,gold,1)
   }
   line(c,0,0,96,0,7,coal,1.4);
   line(c,2,0,8,0,7,"#b91d40");
   for(let i=15;i<95;i+=11){line(c,i,-2,i,2,1.7,snow);line(c,i-3,0,i+3,0,1.7,snow)}
   c.restore()
 }
 function weapon(c,g,p){
   const {id,angle,ext,stage}=g;
   if(!["law","kaido","mihawk","rocks"].includes(id))return;
   let x=p.rHandX,y=p.rHandY,a=angle;
   if(id==="law"){
     const s=g.sword;
     if(s.open>0)a=s.rotation;
     else {x=s.x-10*Math.cos(s.a);y=s.y-10*Math.sin(s.a);a=s.a}
   }
   at(c,x,y,a);
   if(id==="kaido"){
     line(c,-23,0,32,0,6,"#4f3d58",1.5);
     for(let n=-22;n<11;n+=4)line(c,n,-3,n+2,3,1,"#9a83ad");dot(c,-24,0,4,"#393147",1);
     path(c,"M12 -5L53 -11H69Q77 0 69 11H53L12 5Z","#272237");
     path(c,"M17 -3L64 -7",null,"#827799",2);
     path(c,"M22 2L70 2 66 6 35 5Z","#141421",null);
     for(let n=25;n<70;n+=14)dot(c,n,0,1.9,"#927caf",.7);
     for(let s of [-1,1])for(let i=0;i<4;i++){
       at(c,23+i*13,s*(5+i),0,1,s);
       path(c,"M-4 0L2 10 4 -1Z","#766787");c.restore()
     }
     if(ext>.1)path(c,"M18 2L36 -16 34 -7 60 -25 53 -11 83 -12",null,"#dfa7ff",2);
   }else if(id==="mihawk"){
     line(c,-27,0,12,0,5,"#ddd1bf",1.5);
     for(let i=-25;i<-4;i+=4)line(c,i,-2,i+2,2,1,"#796156");
     dot(c,-28,0,4,"#17499f",1);
     path(c,"M10 -6Q61 -4 99 -11Q78 6 10 6Z","#101921");
     path(c,"M29 4l9 -9 4 0 -8 9M54 3l9 -10 6 0 -9 9M74 -1L82 -8 86 -8 79 -2","#12666e",null);
     path(c,"M15 5Q73 6 99 -11",null,"#8fb9b6",1.3);
     path(c,"M6 -29L2 -34Q12 -35 14 -29L14 -4 37 0 14 4 14 29Q12 35 2 34L6 29Z",gold);
     path(c,"M8 -26V-5L22 0 8 5V26M12 -23V-7M12 7V23",null,"#945f22",1);
     for(let i=-2;i<=2;i++){
       dot(c,10,i*12,i===0?3.3:2.4,i%2?"#138979":"#3148a7",1);
       dot(c,9,i*12-.7,.85,snow)
     }
     line(c,16,-2,29,0,1,snow);
   }else if(id==="rocks"){
     line(c,-15,0,10,0,5,"#a16949",1);
     dot(c,-15,0,3.1,gold,1);for(let n=-12;n<8;n+=3)line(c,n,-2,n+1,2,.9,snow);
     path(c,"M9 -4Q49 -1 82 -21Q61 5 9 4Z","#ccd9ea");
     path(c,"M12 2Q60 0 79 -18",null,snow,2);
     path(c,"M13 -3Q52 -2 76 -17Q55 -3 13 0Z",stage===2?"#aa1b42":"#647990",null);
     path(c,"M9 -12Q19 14 2 12Q-14 12 -14 0",null,ink,6);
     path(c,"M9 -12Q19 14 2 12Q-14 12 -14 0",null,gold,3.6);
     if(ext>.08||stage===2)path(c,"M12 -4L34 -12 30 -5 59 -18 52 -9 86 -23",null,"#ff3055",2.2)
   }else{
     if(g.sword.open>0){
       c.save();
       // Reveal steel from the throat. Keep the grip and guard at full size.
       c.translate(10,0);c.scale(g.slot===4?1+ext*.6:1,1);c.translate(-10,0);
       c.beginPath();c.rect(10,-16,106*g.sword.open,32);c.clip();
       path(c,"M10 -3Q71 -3 114 -11Q98 3 10 3Z",stage?"#97faff":"#e4eaf2");
       if(stage||ext>.2)line(c,12,-2,112,-10,2,"#13e8fc");
       if(g.slot===4)path(c,"M11 -6Q48 -15 116 -13Q95 5 10 7Z","#33ffe633","#85ffff",1.6);
       c.restore()
     }
     line(c,-20,0,9,0,6,"#c7c1eb",1.3);
     for(let i=-18;i<6;i+=4)line(c,i,-2,i+2,2,1,"#66578d");
     dot(c,-21,0,3,gold);
     line(c,10,-9,10,9,5,snow,1);
     for(let i=-2;i<=2;i++)dot(c,10,i*4,3,snow)
   }
   c.restore()
 }

 function flame(c,x,y,r,t){
   at(c,x,y,t,r/12,r/12);
   for(let i=0;i<9;i++){
     c.rotate(.698);
     path(c,"M-6 -6Q-2 -10 -1 -18L2 -13 5 -16 6 -6Z","#ff8327",null)
   }
   dot(c,0,0,12,"#ffbe27");dot(c,0,0,9,"#ffef6c");c.restore()
 }
 function companions(p,g){
   const {time,slot,ext,draw,hat,drift}=g;
   const join=slot===4&&hat?hat.drop:0;
   const sun=slot===1?draw:0,cloud=slot===2?draw:0;
   const sx=p.headX-53+Math.sin(time*2.4)*5-12*drift;
   const sy=p.headY-6+5*Math.sin(time*4.3);
   const cx=p.headX+54+Math.cos(time*2.7)*4-7*drift;
   const cy=p.headY-10+Math.cos(time*3.2)*6;
   const side=hat?hat.x+26:0,center=hat?hat.y:0;
   // Arc over the crown instead of cutting through her face.
   return {
     sunX:mix(mix(sx,p.rHandX+20,sun),side,join),
     sunY:mix(mix(sy,p.rHandY-15,sun)-Math.sin(sun*Math.PI)*49,center-25,join)-Math.sin(join*Math.PI)*43,
     cloudX:mix(cx+cloud*(20+ext*20)+(hat?Math.sin(hat.drop*Math.PI)*27+hat.drop*14:0),side+5,join),
     cloudY:mix(cy-12*cloud-(hat?hat.drop*19:0),center+31,join),
     heat:sun+join,storm:cloud+join
   }
 }
 function homies(c,p,g){
   const {time,stage,ext}=g;
   const {sunX,sunY,cloudX,cloudY,heat,storm}=g.friends;
   at(c,sunX,sunY,.12*Math.sin(time*4),1+heat*.42,1+heat*.42);
   for(let i=0;i<9;i++){
     at(c,0,0,i*.698+.2*Math.sin(time*4),1,1+Math.sin(time*12+i*2)*.16);
     path(c,"M-6 -7Q-8 -13 0 -21Q-2 -14 5 -15L4 -6Z","#ff6516","#bd2b26",.7);
     path(c,"M-5 -7Q0 -11 0 -15L4 -8Z","#ffce26",null);c.restore()
   }
   dot(c,0,0,11.5,"#ffcd36");dot(c,0,1,9.5,"#fff27b");
   path(c,"M-8 -5L-1 -2Q-6 3 -8 -5M8 -5L1 -2Q6 3 8 -5Z",snow);
   path(c,heat>.25?"M-7 2Q0 -1 7 2Q0 13 -7 2Z":"M-6 2Q0 4 6 2Q0 11 -6 2Z","#8e2a19",ink,1);
   path(c,"M-3 5Q0 4 3 5",null,snow,1.2);c.restore();
   at(c,cloudX,cloudY,Math.sin(time*3.2)*.12,1+storm*.25,1+.06*Math.cos(time*5));
   const dark=stage||storm>.3;
   if(storm>.18){
     at(c,0,7,.15*Math.sin(time*37),.8,storm*(.8+ext*.38));
     path(c,"M-3 0L-10 20 -1 17 -5 37 11 10 3 12 9 0Z",stage?"#fff3ad":"#bdeaff",stage?"#d884ff":"#548dff",2);
     path(c,"M-5 8L-14 13 -14 9 -21 17M8 18L13 22 15 19 19 28",null,snow,1.3);c.restore()
   }
   path(c,"M-14 6Q-24 -2 -12 -6Q-8 -16 3 -10Q13 -13 13 -5Q24 -3 16 6Q8 11 3 8Q-8 13 -14 6Z",dark?"#8062ae":"#d2e4fc");
   path(c,"M-16 -2Q-9 -3 -10 -7Q-6 -12 2 -8Q9 -10 12 -4Q7 -5 6 -1Q-1 -7 -6 -2Z",dark?"#c0abec":snow,null);
   if(stage){
     at(c,0,-6,Math.sin(time*6)*.13);
     path(c,"M-16 3Q-18 -11 -6 -10L10 -15 5 -10 17 -8Q12 4 -1 0L-7 4 -6 -1Z",stage===2?"#ffa743":"#e4a4e8","#60356b",1.1);
     path(c,"M-10 -4L1 -7 -1 -4 8 -6",null,snow,1.3);c.restore();
     path(c,"M-10 -3L-7 -1M11 -3L7 -1M-4 5Q0 2 4 5Q0 9 -4 5Z","#fb537d",ink,1)
   }else path(c,"M-5 3Q0 10 6 3Z",snow,ink,1.3);
   if(Math.sin(time*3.4)>.988)path(c,"M-8 0h5M3 0h5",null,ink,1.6);
   else path(c,"M-9 -2L-2 0Q-7 5 -9 -2M9 -2L2 0Q7 5 9 -2Z",snow,ink,1.5);
   c.restore()
 }
 function napoleonSword(c,h){
   at(c,h.x,h.y,h.a);
   if(h.blade>0){
     at(c,0,0,0,h.blade,1);
     path(c,"M0 -5Q52 -1 89 -26Q69 5 0 7Z","#f1fbff");
     path(c,"M19 3Q48 1 79 -17Q57 3 19 5Z","#8299bc",null);
     path(c,"M26 -1Q43 0 64 -9",null,"#e86283",1.6);c.restore()
   }
   if(h.drop>.01){
     line(c,-19,0,8,0,5,"#a55240",1.3);
     path(c,"M-9 -12Q-21 12 -5 14L8 9",null,gold,3)
   }
   const k=1-h.drop*.41;
   at(c,0,23*k,0,k,k);GuestFaces.hat(c);c.restore();c.restore()
 }
 function effects(c,p,g){
   const {id,slot,ext,m,time,beat}=g;
   const x=p.rHandX,y=p.rHandY;
   if(id==="blackbeard"&&!g.ko){
     at(c,p.lHandX,p.lHandY,time*(slot===1?4:1),1+ext,1+ext);
     for(let i=0;i<4;i++){
       c.rotate(Math.PI/2);
       path(c,"M0 5Q-21 -1 -6 -15Q-11 -6 1 -10L8 0Z","#100b1d","#6d449d",1)
     }c.restore();
     for(let i=0;i<4;i++){
       const q=(time*1.1+i*.23)%1;
       at(c,p.lHandX+Math.sin(q*6+i)*7,p.lHandY-8-q*20,Math.sin(time*7+i)*.6,1-q,1-q);
       path(c,"M-4 5Q-9 -2 3 -13Q0 -2 5 0Q7 9 -4 5","#160e24","#6d449d",.7);c.restore()
     }
     dot(c,x,y,12+(slot>=3?ext*15:0),"#d3faff9c");at(c,x,y);
     path(c,"M-10 4Q-13 -10 2 -10",null,snow,2);
     at(c,0,0,time*2.8);path(c,"M-14 2Q-9 17 5 12M13 0Q14 -7 8 -10",null,"#cbfcff",1.4);c.restore();
     if(slot>=3)path(c,"M0 0L14 -11 19 -7 46 -28M12 -9L13 -28M6 4L22 9 24 23 43 29",null,"#e4ffff",2);
     c.restore()
   }
   if(!m)return;
   c.globalAlpha*=ease(g.draw*2.3);
   const u=beat===1?p.lHandX:x,v=beat===1?p.lHandY:y;
   if(id==="ace"){
     if(slot===3)for(const j of ["l","r"]){
       at(c,p[j+"HandX"],p[j+"HandY"],j==="l"?-.1:-.2);
       path(c,"M-18 1L32 -4 25 -8 63 0 27 8 32 4Z","#ffec6b","#ff5816",3);c.restore();
     }else flame(c,u+(slot===1?17:0),v-(slot===4?28:0),slot===4?30:slot===1?6:11+ext*6,time*6)
   }
   if(id==="mihawk"&&slot&&ext>.1){
     at(c,x,y,g.angle);
     c.globalAlpha*=ext;
     path(c,slot===2?"M54 -54Q143 9 57 46Q119 5 54 -54Z":"M31 -8Q97 -13 134 -24Q100 -7 31 -8Z","#91ffcbba","#e1ffda",1);
     c.restore()
   }
   if(id==="garp"&&ext>.1){
     dot(c,u,v,9,"#292035",2);at(c,u,v);
     path(c,"M-9 0L-29 -15 -24 -6 -48 -17 M5 -7L9 -18 15 -16 29 -38",null,"#ff5642",2);c.restore()
   }
   if(id==="crocodile"&&slot===2){
     for(let i=0;i<6;i++){
       at(c,p.lHandX+42+Math.sin(time*12+i)*5,p.lHandY+28-i*10,0,.6+i*.18,1);
       path(c,"M-23 3Q0 -12 22 -3Q-11 -4 -20 7Z","#f2b95c","#ffe09a",1);c.restore()
     }
   }
   if(id==="crocodile")for(let i=0;i<18;i++){
     let a=i*2.4+time*6;dot(c,p.lHandX+14+Math.sin(a)*(19+i),p.lHandY+Math.cos(a)*(12+i),i%3+1,"#f8bc58")
   }
   if(id==="doffy"){
     const tip=beat===1?p.lHandX:x,high=beat===1?p.lHandY:y;
     if(slot===2){line(c,x+6,y-5,x+120,y-10,5,"#f83442");line(c,x+6,y-5,x+120,y-10,2,"#ffe299")}
     else for(let i=0;i<5;i++){
       const start=tip+(i===4?14:i*4.5-6.5),end=high-38+i*18;
       c.beginPath();c.moveTo(start,high-(i===4?3:i===0?13:8));
       c.quadraticCurveTo(start+24,high+(1-ext)*(18+Math.sin(time*11+i)*6),tip+37+ext*52,end);
       c.strokeStyle=["#ff617d",snow,"#8bceff","#eeabff","#e7ffc2"][i];c.lineWidth=1.55;c.stroke()
     }
     if(slot===3&&g.preview){
       at(c,x+42,y-22,.15,.65,.65);c.globalAlpha*=.72;
       path(c,"M-10 9L-30 58 -8 38 -9 73 0 41 20 69 10 34 32 45 10 10Z","#4a2347","#ffbdda",2);
       GuestFaces.head(c,id,0);c.restore()
     }
   }
   if(id==="law"&&slot===3){at(c,x,y);path(c,"M-4 4L17 -8 14 -2 39 -9 16 5 20 2Z","#ebffb7","#47ff87",2);c.restore()}
   if(id==="law"&&slot&&slot!==3){
     const a=slot===2?p.lHandX:x+14*Math.cos(g.angle),b=slot===2?p.lHandY:y+14*Math.sin(g.angle);
     dot(c,a,b,15,"#53edff66");at(c,a,b,time*3);
     path(c,"M-17 0Q0 -21 17 0Q0 21 -17 0M0 -17Q-14 0 0 17Q14 0 0 -17",null,"#a3ffff",1.5);c.restore()
   }
   if(id==="kaido"&&slot===2){
     at(c,p.headX+6,p.headY+9,.08,.4+ext,1);
     path(c,"M2 1Q20 -7 45 -6L33 -13 92 -2 69 1 85 11Q28 6 2 2","#fff462","#ff7d26",3);c.restore()
   }
 }
 function draw(c,f,p,time,scale=1){
   const g=p.guest,{id,stage,ko,napoleon}=g;
   const {shoulderX:x,shoulderY:y,hipX:h,hipY:k}=p;
   const lean=Math.atan2(x-h,k-y);
   at(c,0,ko?-12:0,0,scale,scale);
   c.lineCap=c.lineJoin="round";
   at(c,x,y,id==="bigmom"&&!ko?lean*.48:lean,ko?.31:1,1);back(c,g);c.restore();
   if(id==="kaido"&&stage){
     for(let i=15;i>=0;i--){
       const q=i/15,a=h-i*5,b=k+(ko?-15:27)*Math.sin(q*3.55)+Math.sin(q*5-time*5)*q*6-q*g.drift*17,r=13-q*8;
       dot(c,a,b,r,stage===2?"#387fea":"#498aca",1);
       dot(c,a,b+r*.39,r*.62,"#f9c57c");
       at(c,a,b,0,r/10,r/10);path(c,"M-6 -5Q-4 1 0 -5Q2 -1 5 -5M-6 2Q-1 3 -4 9",null,"#2e537d",1);c.restore();
       if(i===15){at(c,a,b);path(c,"M2 4L-9 -4 -12 -16 -6 -11 -5 -22 5 -15 6 -8Z",ink);c.restore()}
     }
   }
   if(id==="crocodile")for(const s of [-1,1]){
     at(c,x,y,lean,s,1);path(c,"M6 -7L13 -16 16 -12 22 -14 21 -9 29 -9 26 -4 33 -1 27 0 29 7 17 4Z","#ded3c6");path(c,"M11 -8L15 -5 17 -8 21 0 19 -5 27 1",null,snow,2);c.restore()
   }
   
   for(const j of ["l","r"])leg(c,g,p,j);
   if(id==="bigmom"){
     at(c,h,k,ko?lean:lean*.46+g.drift*.2+g.fold*.32,ko?.6:1+g.fall*.08,1);
     path(c,"M-28 -10Q-44 6 -41 33Q-36 42 -29 36Q-21 43 -14 37Q-8 43 0 37Q8 43 14 37Q20 43 29 36Q36 42 41 33Q44 6 28 -10Z",snow);
     path(c,"M-26 -16Q-42 1 -41 31Q0 40 41 31Q41 -2 26 -16Z","#ffaabe");
     path(c,"M-31 -1Q-41 26 -37 29L-24 32Q-36 26 -31 -1M30 1Q42 20 38 29L28 31Q37 18 30 1","#da6c8e",null);
     for(let i=-2;i<=2;i++){
       dot(c,i*15,22,6,"#cd2757",1);dot(c,i*13,7,3.8,"#cc2757",1)
     }c.restore()
   }
   line(c,x,y,p.headX,p.headY,11,GuestFaces.skin[id],1);
   at(c,x,y,lean,1,Math.hypot(x-h,k-y)/38);torso(c,g);c.restore();
   if(id==="law")sheath(c,g);
   weapon(c,g,p);
   arm(c,g,p,"l");arm(c,g,p,"r");
   at(c,p.headX,p.headY,lean*.33);
   GuestFaces.head(c,id,stage);
   if(id==="bigmom"&&!napoleon)GuestFaces.hat(c);
   c.restore();
   if(id==="bigmom"){
     if(g.hat)napoleonSword(c,g.hat);
     if(!ko)homies(c,p,g)
   }
   effects(c,p,g);c.restore();return true
 }

 // The full dragon only appears on the ultimate track. Follow a moving spine
 // from the tail to the jaw so the belly, mane and forearms travel together.
 function dragon(c,t,d){
   c.save();c.lineCap=c.lineJoin="round";
   const phase=t*.105;
   for(let i=0;i<=56;i++){
     const q=i/56,a=q*11+phase*.45,x=-222+q*(248+72*d),y=-32+Math.sin(a)*58*(1-q*q)+Math.sin(phase)*q*9;
     const r=6+q*22;
     at(c,x,y,Math.atan(Math.cos(a)*2*(1-q*q)),r/20,r/20);
     path(c,"M3 -8Q-21 -19 -22 -39L-10 -26 -4 -38 6 -16Z",ink);
     dot(c,0,0,20,"#125695");
     path(c,"M-7 -17Q3 -8 -6 -5Q4 3 -6 9L7 13 13 -11Z","#30b7d6","#183860",1);
     path(c,"M-6 7Q1 15 -6 20L9 21 13 8Z","#ffcf83","#a36634",1);
     c.restore();
   }
   // Place scale rows over the complete spine, so nearer segments cannot erase them.
   for(let i=1;i<54;i++){
     const q=i/56,a=q*11+phase*.45,x=-222+q*(248+72*d),y=-32+Math.sin(a)*58*(1-q*q)+Math.sin(phase)*q*9;
     const r=6+q*22;
     at(c,x,y,Math.atan(Math.cos(a)*2*(1-q*q)),r/20,r/20);
     path(c,"M-3 -15Q-10 -12 -4 -8Q-13 -3 -4 0Q-9 5 -3 8L3 6 2 -14Z",i%2?"#218ab9":"#30a4d1","#104876",1);
     path(c,"M-2 9Q-6 16 -2 19L5 19 6 9Z","#fac87d","#a46a41",.9);
     c.restore()
   }
   at(c,26+72*d,-32+Math.sin(phase)*9);
   for(const s of [-1,1]){
     at(c,0,0,0,s,1);
     path(c,"M1 23L45 15 32 23 64 22 51 31 68 39 34 46 9 33Z","#563984");
     const h=58+7*Math.sin(phase+s);
     line(c,37,33,48,h,14,blue,2);line(c,41,h-9,54,h-14,7,ink,2);
     if(s===1){dot(c,41,40,8,"#a63c31");dot(c,41,42,5,snow);dot(c,39,41,1.4,ink);dot(c,43,41,1.4,ink)}
     at(c,48,h);path(c,"M-8 -2L-20 11 -19 21 -11 11 -5 14 -5 26 3 14 11 21 7 6Z",blue);
     flame(c,12,-18,8,phase);c.restore();
     path(c,"M12 -12Q41 -15 47 -55L35 -36 34 -69 26 -47 17 -66 23 -31 8 -19Z","#edb958");
     path(c,"M-1 8Q33 34 76 6T172 11Q121 -15 79 15T-1 13Z",ink);
     c.restore()
   }
   path(c,"M-25 -29L-12 -18 0 -33 14 -18 29 -28 20 -3 12 32 0 43 -12 32 -20 -4Z","#36b8dd");
   path(c,"M-16 7Q0 -5 16 7L9 32Q0 43 -9 32Z","#a22136");
   path(c,"M-15 6L-9 24 -6 10 0 16 5 10 9 23 15 6Z M-10 30L-6 21 0 30 7 22 9 30Z",snow);
   path(c,"M-22 -13L-3 -5Q-18 2 -22 -13M22 -13L3 -5Q18 2 22 -13Z",gold);
   path(c,"M-9 -12L0 -8 9 -12M-7 -19L0 -15 7 -19M-4 -24L0 -21 4 -24",null,"#175086",1.5);
   path(c,"M-13 0Q-28 -2 -31 -14L-22 -8 -24 -15 -12 -5M13 0Q28 -2 31 -14L22 -8 24 -15 12 -5","#4bcdec");
   dot(c,-6,1,3,ink);dot(c,6,1,3,ink);
   if(d>0){
     at(c,4,22,.19,d,.7+d*.45);
     path(c,"M0 0Q41 -20 78 -18L56 -35Q110 -28 137 -6L168 -13 150 1 186 12 134 14 146 24Q90 38 54 23L76 21Z","#ff7c21","#ffbf41",4);
     path(c,"M0 0Q60 -14 88 -5L77 -14 151 8 98 6 109 15Q57 18 0 0","#fffaa7",null);
     c.restore()
   }
   c.restore();c.restore()
 }
 return {advance,pose,draw,dragon};
})();
