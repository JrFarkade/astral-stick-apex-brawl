// Shared articulated presentation for the second guest batch.
window.PirateRig = (() => {
  const {pose,draw}=GuestBody;
  const portrait=GuestFaces.portrait;
  function cinematic(ctx,w,h,world,draw){
    const {actor,target,track,move,tick:t}=world.shot;
    const d=Math.max(0,Math.min(1,(t-track.release)/(track.impact-track.release)));
    const fade=1-Math.max(0,Math.min(1,(t-track.return)/(track.ticks-track.return)));
    ctx.save();ctx.globalAlpha=fade;ctx.fillStyle="#161527";ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w*.47,h*.56);const s=Math.min(w/540,h/300);ctx.scale(s*actor.facing,s);
    ctx.strokeStyle=actor.def.colors.primary;ctx.lineWidth=2;
    const fx=({crocodile:'sand',doffy:'thread',ace:'fire',blackbeard:'void',garp:'pressure',kaido:'dragon',bigmom:'soul',mihawk:'crescent',rocks:'eclipse'})[actor.def.id];
    for(let i=0;i<6;i++){
      ctx.beginPath();
      if(fx==="thread"||fx==="crescent"){
        ctx.moveTo(-220,90-i*32);ctx.quadraticCurveTo(0,-110+i*24,220,-80+i*30);
      }else if(fx==="pressure"||fx==="eclipse"){
        ctx.moveTo(-200+i*45,-110);ctx.lineTo(-120+i*45,-26);ctx.lineTo(-145+i*45,5);ctx.lineTo(-70+i*45,100);
      }else if(fx==="fire"||fx==="soul"){
        ctx.arc(0,-18,25+i*20,0,Math.PI*2);
      }else{
        ctx.ellipse(0,0,42+i*34,15+i*23,fx==="void"?.35:0,0,Math.PI*2);
      }
      ctx.stroke();
    }
    draw(ctx,{...target,x:75+d*60,y:62,facing:-1},t/60,{noShadow:true});
    if(actor.def.id==="kaido"){
      GuestBody.dragon(ctx,t,d);
    }else draw(ctx,{...actor,x:-90+d*120,y:62,facing:1,shotPose:{drive:d}},t/60,{noShadow:true});
    if(d>0&&fx!=="dragon"){
      // Keep the strike on the opponent side of the shot and the actor readable.
      ctx.save();
      ctx.translate(75+d*60,-6);
      ctx.globalAlpha*=Math.min(1,d*2);
      ctx.lineCap="round";
      const stroke=(color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
      if(fx==="thread"){
        for(let i=-5;i<=5;i++){
          ctx.beginPath();ctx.moveTo(0,-125);ctx.quadraticCurveTo(i*23,-78,i*17,77);
          stroke(i%2?"#ffbbdb":"#fff9e6",1.7)
        }
      }else if(fx==="sand"){
        for(let i=0;i<5;i++){
          const x=-65+29*i;
          ctx.beginPath();ctx.moveTo(x,68);ctx.lineTo(x+40,55-d*(110+i*11));
          ctx.lineTo(x+20,68);ctx.fillStyle=i%2?"#c2752a":"#ffc052";ctx.fill();stroke("#ffe5a3",2);
        }
      }else if(fx==="crescent"||fx==="eclipse"){
        ctx.rotate(fx==="eclipse"?-.7:.7);
        ctx.beginPath();ctx.moveTo(-115,0);ctx.quadraticCurveTo(0,d*57,157,-37);
        ctx.quadraticCurveTo(0,d*16,-115,0);ctx.fillStyle=fx==="eclipse"?"#f93151":"#68f6bf";ctx.fill();stroke("#fff5d6",2)
      }else if(fx==="soul"){
        // Join the orbiting pair in front of the guard, clear of Napoleon's face.
        const offset=-90+120*d-(75+d*60);
        const hub=offset+78+18*d;
        const level=62-67-16*(1-d)+6;
        ctx.beginPath();ctx.moveTo(hub-9,level-20);ctx.lineTo(hub,level);ctx.lineTo(hub-5,level+22);
        stroke("#fff6d6",3);
        ctx.beginPath();ctx.moveTo(hub,level);ctx.lineTo(hub+d*144,level+3);
        stroke("#fa4888",28*d);stroke("#ffe763",17*d);stroke("white",7*d)
      }else{
        ctx.rotate(t*.06);
        for(let i=0;i<10;i++){
          ctx.rotate(Math.PI/5);
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(35*d,10);ctx.lineTo(32*d,1);ctx.lineTo(85*d,5);
          stroke(fx==="fire"?"#ffa531":fx==="void"?"#daf9ff":"#ef405a",3);
        }
        ctx.beginPath();ctx.arc(0,0,71*d,0,Math.PI*2);stroke(actor.def.colors.secondary,4)
      }
      ctx.restore();
    }
    ctx.restore();ctx.textAlign="center";ctx.font="italic 900 "+Math.round(h*.06)+"px sans-serif";
    ctx.fillStyle=actor.def.colors.secondary;ctx.fillText(move.name.toUpperCase(),w/2,h*.92);ctx.restore();
  }
  return {portrait,pose,draw,cinematic};
})();
