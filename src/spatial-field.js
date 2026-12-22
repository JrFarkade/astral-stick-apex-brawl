// Persistent arena territories. All coordinates are world units.
window.SpatialField = (() => {
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const contains=(z,f)=>Math.hypot(f.x-z.x,(f.y-60)-z.y)<=z.radius;
  function cast(world,owner,opponent,spawn,move){
    world.fields ||= [];
    const old=world.fields.find(z=>z.owner===owner.slot);
    if(move?.fieldMode && move.fieldMode!=="room"){
      world.fields=world.fields.filter(z=>z.owner!==owner.slot);
      const mode=move.fieldMode;
      world.fields.push({owner:owner.slot,x:owner.x+owner.facing*95,y:owner.y-58,radius:mode==="clone"?100:210,life:2.1,maxLife:2.1,mode,pulse:0,damage:move.dmg,color:owner.def.colors.primary});
      return;
    }
    if(!old){
      world.fields.push({owner:owner.slot,x:owner.x+owner.facing*110,y:owner.y-62,radius:285,life:4,maxLife:4});
      return;
    }
    if(!contains(old,owner)||!contains(old,opponent)||opponent.state==="ko"||opponent.invulnTimer>0) return;
    const ox=owner.x,oy=owner.y;
    owner.x=clamp(opponent.x,60,1220);owner.y=opponent.y;
    opponent.x=clamp(ox,60,1220);opponent.y=oy;
    owner.vx=owner.vy=opponent.vx=opponent.vy=0;
    owner.facing=opponent.x>=owner.x?1:-1;
    opponent.facing=-owner.facing;
    spawn(ox,oy-60);spawn(owner.x,owner.y-60);
  }
  function tick(world,dt,hit){
    if(!world.fields) return;
    for(const z of world.fields){
      z.life-=dt;
      if(!z.mode) continue;
      const a=world.fighters[z.owner],b=world.fighters[1-z.owner];
      if(!a||!b)continue;
      if(a.def.id==="blackbeard" && z.mode==="storm" && (z.absorbed||0)<3){
        for(let i=world.projectiles.length-1;i>=0 && (z.absorbed||0)<3;i--){
          const p=world.projectiles[i];
          if(p.owner!==z.owner && Math.hypot(p.x-z.x,p.y-z.y)<z.radius){world.projectiles.splice(i,1);z.absorbed=(z.absorbed||0)+1;}
        }
      }
      if(!contains(z,b)||b.state==="ko")continue;
      if(["pull","storm"].includes(z.mode)) b.vx+=clamp((z.x-b.x)*3,-180,180)*dt;
      if(z.mode==="slow") b.vx*=Math.pow(.6,dt*5);
      if(z.mode==="cage" && Math.hypot(b.x-z.x,(b.y-60)-z.y)<z.radius-20)continue;
      z.pulse-=dt;
      if(z.pulse<=0){z.pulse=.48;hit(a,b,z.damage+(z.absorbed||0)*2);}
    }
    world.fields=world.fields.filter(z=>z.life>0 && world.fighters[z.owner]?.state!=="ko");
  }
  function draw(ctx,fields,time){
    for(const z of fields||[]){
      ctx.save();ctx.translate(z.x,z.y);
      ctx.globalAlpha=Math.min(1,z.life*2);
      if(z.mode){
        ctx.strokeStyle=z.color;ctx.lineWidth=2;
        if(z.mode==="clone"){
          for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(-35+i*10,-65);ctx.lineTo(-48+i*12,45);ctx.stroke();}
        }else if(z.mode==="slow"){
          for(let i=0;i<9;i++){const x=-z.radius+i*z.radius/4;ctx.beginPath();ctx.moveTo(x,55);ctx.lineTo(x+12,40);ctx.lineTo(x-4,31);ctx.lineTo(x+8,18);ctx.stroke();}
        }else{
          for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(0,0,z.radius*(.25+i*.1),z.radius*(.12+i*.11),time*.3,0,Math.PI*1.5);ctx.stroke();}
        }
        ctx.restore();continue;
      }
      ctx.fillStyle="rgba(51,199,255,.08)";
      ctx.strokeStyle=z.color||"rgba(105,224,255,.72)";
      ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,z.radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.strokeStyle="rgba(125,224,255,.22)";
      for(let i=1;i<=3;i++){
        ctx.beginPath();ctx.ellipse(0,0,z.radius*i/4,z.radius,0,0,Math.PI*2);ctx.stroke();
      }
      for(let i=-2;i<=2;i++){
        const y=i*z.radius/3, w=Math.sqrt(z.radius*z.radius-y*y);
        ctx.beginPath();ctx.ellipse(0,y,w,w*.12,0,0,Math.PI*2);ctx.stroke();
      }
      for(let i=0;i<12;i++){
        const a=time*.25+i*Math.PI/6;
        ctx.fillStyle="#b6f5ff";ctx.fillRect(Math.cos(a)*z.radius-2,Math.sin(a)*z.radius-2,4,4);
      }
      ctx.restore();
    }
  }
  return {cast,tick,draw,contains};
})();
