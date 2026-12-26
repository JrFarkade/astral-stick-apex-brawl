// Pose adapters share Renderer.getPose, including its locomotion, guard and reaction states.
window.FighterRigs = (() => {
  const ink = "#211321", skin = "#ffb878", ivory = "#fff1d3";
  const hatHead = [
    ["M-15 -5 Q-19 11 -5 16 Q7 23 15 10 L16 -5Z",skin,ink,2],
    ["M-15 4 Q-22 -1 -17 8 L-13 10",skin,ink,1.4],
    ["M-18 -12 L-21 3 -16 0 -15 10 -10 -2 -6 2 -5 -6 1 0 1 -7 7 -1 9 -7 15 2 16 -5 20 -1 16 -14Z","#151222",ink,1],
    ["M-9 3 Q-6 1 -1 4 Q-5 11 -9 3 M5 4 L13 1 Q10 10 5 4", "#fff",ink,1],
    ["M-4 4 l0 1 M10 3 l0 1",null,ink,2.4],
    ["M-10 1 L-2 3 M5 2 L13 0 M-3 11 Q3 14 8 10",null,ink,1.45],
    ["M7 8 Q11 10 14 6 M10 7 L11 10 M12 6 L13 9",null,"#782d26",.95],
    ["M-18 -10 Q-17 -27 -2 -26 Q15 -26 17 -10Z","#f1b84d",ink,2],
    ["M-15 -16 Q-8 -25 2 -23",null,"#ffdf85",2.6],
    ["M-17 -15 Q1 -19 16 -15 L17 -9 -18 -9Z","#d62535",ink,1.3],
    ["M-27 -6 Q-22 -14 3 -12 Q24 -12 28 -7 Q30 -3 15 -5 Q-1 -8 -23 -3 Q-29 -2 -27 -6Z","#ffce5a",ink,1.9],
    ["M-21 -6 l2 -3 M-15 -7 l2 -3 M-9 -8 l2 -3 M12 -10 l2 3 M18 -9 l2 3 M-6 -20 l1 2 M4 -23 l1 3 M9 -21 l1 2",null,"#956127",1.1]
  ];
  const paths = hatHead.map(([d]) => new Path2D(d));
  function portrait(def,stage) {
    if (def.rig === "emperor_straw") return EmperorLuffyRig.portrait(def,stage);
    if (def.rig === "pirate_profile") return PirateRig.portrait(def,stage);
    if (def.rig === "spatial_surgeon") return LawRig.portrait(def,stage);
    if (def.rig === "red_saber") return SaberRig.portrait(def,stage);
    if (def.rig === "king_of_hell") return KingOfHellZoroRig.portrait(def,stage);
    if (def.rig === "three_blade") return SwordRig.portrait(def,stage);
    if (def.rig === "black_leg") return KickRig.portrait(def,stage);
    if (def.rig === "kuja_empress") return BoaHancockRig.portrait(def,stage);
    if (def.rig === "hana_bloom") return NicoRobinRig.portrait(def,stage);
    if (def.rig === "crimson_crow") return ItachiRig.portrait(def,stage);
    if (def.rig === "quake_bisento") return BisentoRig.portrait(def,stage);
    if (def.rig === "king_saber") return RogerRig.portrait(def,stage);
    if (def.rig === "wind_clone") return NarutoRig.portrait(def,stage);
    if (def.rig === "lightning_blade") return SasukeRig.portrait(def,stage);
    if (def.rig === "armor_titan") return MadaraRig.portrait(def,stage);
    if (def.rig === "spiral_mask") return TobiRig.portrait(def,stage);
    if (def.rig !== "straw_hat") return "";
    const layers = hatHead.map(([d,fill,stroke,width]) =>
      `<path d="${d}" fill="${fill || 'none'}" stroke="${stroke}" stroke-width="${width}"/>`).join("");
    return `<svg viewBox="-29 -29 58 58" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-26 30 Q-20 7 14 13 L30 30" fill="#d52530" stroke="#120f1b" stroke-width="7"/>
      <g transform="rotate(-7)">${layers}</g></svg>`;
  }
  function pose(f,p,time) {
    if (f.def.rig === "emperor_straw") return EmperorLuffyRig.pose(f,p,time);
    if (f.def.rig === "pirate_profile") return PirateRig.pose(f,p,time);
    if (f.def.rig === "spatial_surgeon") return LawRig.pose(f,p,time);
    if (f.def.rig === "red_saber") return SaberRig.pose(f,p,time);
    if (f.def.rig === "king_of_hell") return KingOfHellZoroRig.pose(f,p,time);
    if (f.def.rig === "three_blade") return SwordRig.pose(f,p,time);
    if (f.def.rig === "black_leg") return KickRig.pose(f,p,time);
    if (f.def.rig === "kuja_empress") return BoaHancockRig.pose(f,p,time);
    if (f.def.rig === "hana_bloom") return NicoRobinRig.pose(f,p,time);
    if (f.def.rig === "crimson_crow") return ItachiRig.pose(f,p,time);
    if (f.def.rig === "quake_bisento") return BisentoRig.pose(f,p,time);
    if (f.def.rig === "king_saber") return RogerRig.pose(f,p,time);
    if (f.def.rig === "wind_clone") return NarutoRig.pose(f,p,time);
    if (f.def.rig === "lightning_blade") return SasukeRig.pose(f,p,time);
    if (f.def.rig === "armor_titan") return MadaraRig.pose(f,p,time);
    if (f.def.rig === "spiral_mask") return TobiRig.pose(f,p,time);
    if (!f.def.elastic) return;
    const stage=f.stage||0, wave=Math.sin(time*(5+stage*1.4));
    const move = f.state==="attack" ? f.activeMove : f.state==="special" ? f.activeSpecialDef :
      f.state==="ult" ? f.activeUltDef : null;
    if (f.state==="idle") {
      p.shoulderX=3+wave*2; p.headX=p.shoulderX+2;
      p.hipY+=stage*wave*2;
      p.rHandX=32+wave*3; p.rHandY=-75+wave*4;
      p.lHandX=-19; p.lHandY=-60-wave*4;
      p.lElbowX=-26; p.lElbowY=-74;
      if(stage===2) { p.lHandY=-84; p.rHandY=-89; }
    }
    if (f.state==="run" && Math.abs(f.vx)<240) {
      p.headX=8; p.shoulderX=6;
      for(const side of ["l","r"]) {
        p[side+"FootX"]*=.6; p[side+"KneeX"]*=.6; p[side+"HandX"]*=.68;
      }
    }
    if (stage && f.state==="run") {
      p.shoulderX += stage*4; p.headX += stage*5;
      p.lHandX -= 11*stage; p.rHandY -= 7*stage;
    }
    if (stage && f.state==="block") {
      p.hipY += stage*3; p.lFootX -= 6*stage;
      p.lHandX += 6*stage; p.rHandY -= 4*stage;
    }
    if (f.state==="speed") {
      p.lHandX = -60-stage*8; p.rHandX = -47;
      p.lElbowX = -22; p.rElbowX = -9;
      p.rKneeX = 24; p.rFootX = 6;
    }
    if (f.state==="victory") {
      p.rElbowX=35; p.rElbowY=-111; p.rHandX=10; p.rHandY=-135;
    }
    if (f.salute) {
      p.rElbowX=32; p.rElbowY=-99;
      p.rHandX=20; p.rHandY=-114;
      p.headY+=3;
    }
    if (!move) return;
    const shot=f.shotPose;
    const age=f.stateTime+(move.cinematic && f.shotReturned ? .16 : 0);
    const s=Techniques.sample(move,age,f.strikeLimit ?? move.reach);
    const drive=shot ? shot.drive : s.extension;
    const hand=move.pose==="hook" || s.beat%2 ? "l" : "r";
    const back=hand==="r" ? "l" : "r";
    const loaded=move.pose==="coil";
    const wind=loaded ? Math.sin(Math.PI * Math.min(1,age/move.startup)) : 0;
    const crouch=loaded ? 22*wind : move.pose==="rise" ? 14*(1-drive) : 0;
    p.hipX=drive*5-wind*6; p.hipY=-47+crouch*.5;
    p.shoulderX=-5+drive*(24+stage*2)-wind*9; p.shoulderY=-84+crouch;
    p.headX=p.shoulderX+2; p.headY=p.shoulderY-24;
    p.lKneeX=-17; p.rKneeX=22; p.lKneeY=p.rKneeY=-23;
    p.lFootX=-31-6*wind; p.rFootX=29+stage*3; p.lFootY=p.rFootY=0;
    p.rKneeX+=8*drive; p.lKneeY+=wind*8;
    if(f.y<598 && !shot && !f.preview) { p.lFootY=-16; p.rKneeY=-36; p.rFootY=-11; }
    p[back+"HandX"]=13-38*drive; p[back+"HandY"]=-70;
    p[back+"ElbowX"]=-20; p[back+"ElbowY"]=-63;
    const coil=shot ? -33-shot.pull*55 : -26-wind*(55+stage*8);
    const ready=move.pose==="flurry" ? 0 : Math.max(0,1-age/.065);
    const recover=Math.min(1,Math.max(0,(age-move.startup-(move.cinematic ? .065:move.active))/.2));
    const rest=coil+(32-coil)*Math.max(ready,recover);
    const x=shot ? coil*(1-drive)+195*drive : rest*(1-drive)+s.x;
    const y=shot ? -65 : -63+(s.height+63)*drive+wind*28;
    p[hand+"HandX"]=x; p[hand+"HandY"]=y;
    p[hand+"ElbowX"]=(x+p.shoulderX)/2-16*(1-drive);
    p[hand+"ElbowY"]=(y+p.shoulderY)/2+(move.pose==="hook" ? -18:15)*(1-drive);
    p.strike={hand,drive,move,beat:s.beat};
  }

  // A pressure path can be driven by a limb, a weapon edge or a cut-in.
  function pressure(ctx,x,y,length,amount,time,color="#ff294c") {
    if(amount<.15) return;
    const seed=Math.floor(time*24);
    ctx.save();
    ctx.translate(x,y);
    for(let i=0;i<Math.ceil(amount*6);i++){
      ctx.rotate(2.39996);
      ctx.beginPath();ctx.moveTo(0,0);
      for(let j=1;j<=6;j++){
        ctx.lineTo(length*j/6,Math.sin(seed+i*31+j*14)*length*.17);
      }
      ctx.strokeStyle="#1c0b21";ctx.lineWidth=4*amount;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=1.7*amount;ctx.stroke();
      ctx.fillStyle="#ffe08d";ctx.fillRect(length+2,0,2,2);
    }
    ctx.restore();
  }

  function draw(ctx,f,p,time,scale) {
    if (f.def.rig === "emperor_straw") return EmperorLuffyRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "pirate_profile") return PirateRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "spatial_surgeon") return LawRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "red_saber") return SaberRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "king_of_hell") return KingOfHellZoroRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "three_blade") return SwordRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "black_leg") return KickRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "kuja_empress") return BoaHancockRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "hana_bloom") return NicoRobinRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "crimson_crow") return ItachiRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "quake_bisento") return BisentoRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "king_saber") return RogerRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "wind_clone") return NarutoRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "lightning_blade") return SasukeRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "armor_titan") return MadaraRig.draw(ctx,f,p,time,scale);
    if (f.def.rig === "spiral_mask") return TobiRig.draw(ctx,f,p,time,scale);
    if(f.def.rig!=="straw_hat") return false;
    const {shorts,sash,shirt,coat}=f.def.appearance.outfit;
    const stage=f.stage||0;
    const skinTone=f.flashTimer>0 ? "#fff4cd":skin;
    const sx=p.shoulderX, sy=p.shoulderY, hx=p.hipX, hy=p.hipY;
    const wave=Math.sin(time*8+f.slot), speed=Math.min(1,Math.abs(f.vx||0)/370);
    const fallen=f.state==="ko";
    ctx.scale(scale,scale);
    ctx.lineCap="round";ctx.lineJoin="round";
    const path=(d,c,stroke=ink,width=1.7)=>{
      const shape=typeof d==="string" ? new Path2D(d):d;
      if(c){ctx.fillStyle=c;ctx.fill(shape);}
      if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(shape);}
    };
    function line(x,y,X,Y,width,c,border=0) {
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
      if(border){ctx.strokeStyle=ink;ctx.lineWidth=width+border*2;ctx.stroke();}
      ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
    }
    const gust=38+speed*38+wave*5+stage*5+(p.strike?.drive||0)*32;
    // Coat and inner lining pivot at the collar. The hem trails the center of mass.
    ctx.save();ctx.translate(sx,sy);
    if(fallen) ctx.rotate(-1.56);
    const end=fallen ? 25 : 76-speed*33+wave*5;
    path(`M-9 -9 Q${-gust} 0 ${-gust-19} ${end-18} Q${-gust-12} ${end-22} ${-gust-6} ${end-28} L${-gust-4} ${end+4} Q-20 ${end-4} 5 43 L12 0Z`,coat,"#100f1d",2.4);
    path(`M-9 1 Q${-gust-5} 15 ${-gust-15} ${end-22} L${-gust} ${end-34}Z`,"#393652",null);
    path(`M-10 -7 Q${-gust+3} 0 ${-gust-16} ${end-23} Q${-gust} 7 -10 -7Z`,"#555271",null);
    path(`M-8 8 L${-gust-2} ${end-1} L-8 41Z`,"#302b44",null);
    ctx.restore();
    if (stage===2 && !fallen) pressure(ctx,sx,sy,60,.65,time,"#ff384d");
    if(stage && !fallen) {
      for(let i=0;i<3;i++){
        const q=(time*1.6+i/3)%1;
        const x=sx+(i===1?1:-1)*(18+q*20), y=hy-q*78;
        ctx.save();ctx.globalAlpha*=1-q;
        path(`M${x} ${y} q-17 -8 0 -17 t0 -17`,null,stage===1?"#ffece3":"#ff6a69",4+q*6);
        ctx.restore();
      }
    }
    function leg(side) {
      const x=p[side+"KneeX"],y=p[side+"KneeY"],X=p[side+"FootX"],Y=p[side+"FootY"];
      line(x,y,X,Y-3,10,skinTone,1.6);
      ctx.save();
      ctx.translate(hx,hy);
      ctx.rotate(Math.atan2(hx-x,y-hy));
      const len=Math.hypot(x-hx,y-hy);
      path(`M-8 -2 L8 -2 9 ${len} -10 ${len}Z`,shorts);
      path(`M-7 0 L-3 ${len} -9 ${len}Z`,"#d15f1e",null);
      path("M6 3 L0 12 7 9",null,"#a64025",1);
      ctx.translate(0,len);
      path("M-10 -3 L9 -3 10 2 7 1 5 4 1 2 -2 4 -5 2 -8 4 -10 2Z",ivory,ink,1.1);
      ctx.restore();
      line(X-4,Y,X+9,Y,4.1,"#b1733c",1.1);
      line(X,Y-6,X+5,Y-2,2.6,"#3c2220");
      line(X,Y-6,X-3,Y-2,1.7,ink);
    }
    leg("l");leg("r");
    const strike=p.strike;
    function arm(side) {
      const e=p[side+"ElbowX"],v=p[side+"ElbowY"],x=p[side+"HandX"],y=p[side+"HandY"];
      const active=strike?.hand===side;
      const power=active ? Math.min(1,strike.move.haki+stage*.13) : 0;
      const hard=stage===2 || power>.32;
      const size= (stage===2 ? 1.42:1)+(active ? power*(f.shotPose ? 2.4:1.05) : 0);
      const start=sx+(side==="l"?-6:6);
      if(active && strike.move.pose==="coil") {
        const glow=stage===2 ? "#ff495e" : "#ffd778";
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(time*16);
        ctx.beginPath();
        ctx.arc(0,0,11*size,.2,4.8);
        ctx.strokeStyle=glow; ctx.lineWidth=2.4; ctx.stroke();
        ctx.restore();
      }
      if(active && strike.drive>.25) {
        for(let i=-1;i<=1;i+=2){
          line(start,sy+i*8,x-10,y+i*9,1.8,"#ffe0aa96");
          if(strike.move.pose==="rise") {
          ctx.save();
          ctx.globalAlpha*=strike.drive;
          path(`M${x-73} ${y+55} Q${x+13} ${y+67} ${x+8} ${y-25} Q${x+34} ${y+69} ${x-73} ${y+55}Z`,"#ffe495",null);
          path(`M${x-58} ${y+52} Q${x+9} ${y+47} ${x} ${y-15}`,null,"#fffbed",2);
          ctx.restore();
        }
        if(strike.move.pose==="flurry") {
            line(start,sy,x*.72,y+22*i,8,"#fff0ce70");
            line(x*.72-3,y+22*i,x*.72+6,y+22*i,14,"#ffc59b99");
          }
        }
      }
      line(start,sy,e,v,10,skinTone,1.5);
      line(e,v,x,y,hard ? 12:10,hard ? "#231329":skinTone,1.6);
      const cuff=Math.min(1,19/Math.max(1,Math.hypot(e-start,v-sy)));
      line(start,sy,start+(e-start)*cuff,sy+(v-sy)*cuff,13,shirt,1.3);
      if(hard) line(e,v-3,x,y-3,2,"#af2748");
      if(active) pressure(ctx,x,y,22*size,power,time);
      ctx.save();ctx.translate(x,y);ctx.scale(size,size);
      path("M-7 -3 L-4 -7 0 -7 Q2 -9 4 -7 Q8 -7 7 -3 Q10 -1 8 1 Q10 4 7 5 L6 7 -1 7 -5 5 -7 2Z",hard?"#211327":skinTone,hard?"#ff3951":ink,1.15);
      line(-3,-4,4,-4,1.5,hard?"#ff6a79":"#ffe0aa");
      if(active) {
        path("M-5 3 Q-6 -1 -2 -1 L3 -1 Q4 2 0 2 L-1 3 M6 -3 L4 -3 M8 1 L6 1 M7 4 L3 4",null,hard?"#b44863":"#ab5632",.85);
        path("M0 -6 L0 -4 M4 -6 L4 -4",null,hard?"#ff6f84":"#b35733",.8);
      }
      ctx.restore();
    }
    arm(strike?.hand==="l"?"r":"l");
    ctx.save();ctx.translate(hx,hy);ctx.rotate(Math.atan2(sx-hx,hy-sy));
    ctx.scale(1,Math.hypot(sx-hx,sy-hy)/37);
    path("M-11 -38 L9 -38 11 0 -11 0Z",skinTone);
    path("M-5 -30 L6 -13 M5 -29 L-6 -13",null,"#943a33",3);
    path("M-5 -21 L-2 -25 M1 -13 L5 -17",null,"#632029",1.1);
    path("M-5 -39 L-16 -38 -14 -22 -21 -3 -7 0 -7 -23Z M6 -39 L14 -36 13 -16 17 -3 8 -1Z",shirt);
    for(let i=0;i<3;i++)line(-10,-27+8*i,-10,-27+8*i+.6,2.8,"#ffe47a");
    path("M-12 -42 Q-5 -33 -10 -29 L-20 -37 -19 -46Z",coat);
    path("M-14 -6 Q0 -2 14 -7 L14 3 Q-2 8 -14 4Z",sash);
    line(-11,0,11,-2,2,"#ce8bef");
    path(`M-9 0 Q-13 12 ${-gust+4} ${fallen?4:23+wave*4} L${-gust+16} ${fallen?6:26+wave*4} Q-6 14 -4 1Z`,sash);
    ctx.restore();
    line(sx,sy,p.headX,p.headY,10,skinTone,1);
    ctx.save();ctx.translate(p.headX,p.headY);
    ctx.rotate(fallen ? -1.45 : -.08+wave*.035+speed*.25+(strike?.drive||0)*.19);
    hatHead.forEach(([,fill,stroke,width],i)=>path(paths[i],i===0?skinTone:fill,stroke,width));
    ctx.restore();
    arm(strike?.hand==="l"?"l":"r");
    return true;
  }
  function advance(f, dt) {
    const r = f.def.rig;
    if (r === "emperor_straw") return EmperorLuffyRig.advance(f, dt);
    if (r === "pirate_profile" || r === "spatial_surgeon") return GuestBody.advance(f, dt);
    if (r === "king_of_hell") return KingOfHellZoroRig.advance(f, dt);
    if (r === "three_blade") return SwordRig.advance(f, dt);
    if (r === "red_saber") return SaberRig.advance(f, dt);
    if (r === "quake_bisento") return BisentoRig.advance(f, dt);
    if (r === "king_saber") return RogerRig.advance(f, dt);
    if (r === "wind_clone") return NarutoRig.advance?.(f, dt);
    if (r === "lightning_blade") return SasukeRig.advance(f, dt);
    if (r === "armor_titan") return MadaraRig.advance(f, dt);
    if (r === "spiral_mask") return TobiRig.advance(f, dt);
  }
  const TIP_RIGS = new Set(["emperor_straw","king_of_hell","kuja_empress","hana_bloom","crimson_crow","pirate_profile","spatial_surgeon","three_blade", "red_saber", "black_leg", "quake_bisento", "king_saber", "wind_clone", "lightning_blade", "armor_titan", "spiral_mask"]);
  function usesTipSampling(def) {
    return !!(def.elastic || TIP_RIGS.has(def.rig));
  }
  return {draw,pose,portrait,pressure,advance,usesTipSampling};
})();
