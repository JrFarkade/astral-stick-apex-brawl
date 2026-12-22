// Feet-local sockets. Keep equipment on the sampled pose for frozen dash echoes.
window.SwordRig = (() => {
  const ink="#101526", skin="#ffc08d", gold="#ffd46c";
  const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>t===1?b:a+(b-a)*t;
  const head=[
    ["M-11 -18L-13 -24 -6 -26 2 -23 -3 -16Z","#3e9439"],
    ["M-16 -7 L15 -8 16 6 9 15 1 17 -12 11Z",skin],
    ["M-16 4L-23 -5 -19 -6 -24 -14 -15 -13 -16 -20 -9 -17 -6 -24 0 -19 8 -23 9 -18 17 -19 15 -13 21 -12 15 -3 -9 1 -12 6Z","#55bc4d"],
    ["M-15 -13L-10 -9 -9 -15 -5 -11 0 -17 1 -13 10 -17","#a8f260","none"],
    ["M-19 -8Q0 -15 17 -9L18 -1Q1 -5 -16 1Z","#090910"],
    ["M-15 -6Q0 -11 13 -8L-13 -3Z","#424456","none"],
    ["M-4 1L5 4 0 6Z","white"],["M9 4L16 1M11 -2L14 9M3 11L10 10","none"],
    ["M-15 5v9m3 -8v10m3 -9v8","none",gold]
  ];
  function portrait(){
    return '<svg viewBox="-27 -26 54 54" width="100%" height="100%" stroke-linejoin="round" stroke-width="1.65"><path d="M-28 28L-12 10 10 14 27 28" fill="#1a6843"/>'+
      head.map(([d,c,s=ink])=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'"/>').join("")+'</svg>';
  }
  function move(f){
    return f.state==="ult"?f.activeUltDef:f.state==="special"?f.activeSpecialDef:f.state==="attack"?f.activeMove:null;
  }
  function target(f){
    const m=move(f);
    if(!m || !(m.blades>1)) return 0;
    const end=m.startup+(m.type==="blade_arc"?m.active:0);
    return clamp(Math.min(f.stateTime/(m.startup-.04),1-(f.stateTime-end-.04)/(m.recovery-.06)));
  }
  function advance(f,dt){
    const goal=target(f);
    if(!f.unsheathed) f.jawDraw=move(f)?.blades===3;
    // Reverse the same route on hitstun, guard break or KO.
    f.unsheathed=Math.max(goal,(f.unsheathed||0)-dt/(f.jawDraw ? .36 : .2));
  }
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const edgeColors=["#45ffae","#c2ff58","#c991ff"];
  // Blade angles at load, contact and follow-through. The strongest arc crosses
  // the opponent at the start of the live window, including on an early freeze.
  const cuts={
    down:[-1.94,-.08,.77], up:[.86,.22,-1.22], plunge:[-2.35,.14,.78],
    keel:[1.04,.26,-1.52], rift:[-2.45,.18,.95], point:[-.4,.08,.04],
    reed:[2.76,.08,-.32], crosscut:[-1.36,.22,1.05], split:[-1.6,.1,.99]
  };
  function pose(f,p,time){
    const m=move(f), t=f.stateTime||0, stage=f.stage||0, shot=f.shotPose;
    const jaw=f.unsheathed==null?m?.blades===3:f.jawDraw;
    const progress=f.unsheathed??target(f);
    const bite=jaw?clamp(progress/.4):0, left=jaw?clamp((progress-.56)/.44):progress;
    const swing=m?Techniques.sample(m,t):null;
    const breath=Math.sin(time*5.2)*2, low=stage===1, wide=stage===2;
    const rest=low ? .29:wide?-.91:-.49;
    let a=rest+.06*Math.sin(time*4), b=1.03, dx=low?23:27, dy=low?24:20;
    let lx=22,ly=27,drive=0;
    p.smear=null;
    if(m || f.state==="idle" || f.state==="block"){
      // Replace the generic punches and flying kick with a planted sword stance.
      const spread=wide?30:low?24:20;
      p.hipX=0;p.hipY=-48+(low?6:wide?3:0)+breath*.4;
      p.shoulderX=low?15:6;p.shoulderY=p.hipY-37+breath*.6;
      p.lFootX=-spread;p.rFootX=spread;p.lFootY=p.rFootY=0;
      p.lKneeX=-spread*.65;p.rKneeX=spread*.85;p.lKneeY=p.rKneeY=p.hipY*.5;
      p.headX=p.shoulderX+4;p.headY=p.shoulderY-22;
    }
    if(f.state==="block"){a=low?-1.76:wide?-1.16:-1.45;dy=25;dx=33;}
    if(["dash","run","speed"].includes(f.state)){
      a=low?3.23:wide?2.56:2.88;dx=-16;dy=26;
      if(f.state==="speed"){p.shoulderX+=6;p.headX+=6;}
    }
    if(f.state==="charge") a=-1.04;
    if(f.state==="ko" || f.state==="hitstun"){a=2.97;dx=-9;dy=15;}
    if(m){
      const age=t-m.startup, local=age-swing.beat*(m.interval||0);
      const final=!!m.cinematic, twin=m.pose==="crosscut", mill=m.pose==="mill";
      const rise=m.pose==="keel"||m.pose==="up", point=m.pose==="point";
      const wind=ease(t/(m.startup*.57));
      const end=(final||m.type==="wave")?0:m.active;
      const settle=shot?0:ease((age-end)/m.recovery);
      const weight=wind*(1-settle);
      const beat=swing.beat, reverse=twin && beat===1;
      const through=ease(local/(m.hits>1 ? .085 : m.active));
      const snap=ease(1+local/Math.min(.09,m.startup*.6));
      drive=shot?shot.drive:final?ease((age+.02)/.135):snap;
      const plant=(final?drive:mill?swing.extension:Math.max(snap,beat?1:0))*(1-settle);
      const crouch=(m.heavy||final||m.pose==="reed"?12:5)*(weight-plant);
      const step=plant*(point?22:final?26:low?17:14);
      p.hipX+=step*.53-4*(weight-plant);p.hipY+=crouch*.62;
      p.shoulderX+=step-9*(weight-plant);
      p.shoulderY+=crouch+(rise?-9:5)*plant;
      p.headX=p.shoulderX+4;p.headY=p.shoulderY-22;
      p.rFootX+=step;p.lFootX-=step*.62;p.rKneeX+=step;p.rKneeY+=crouch*.65;
      p.lKneeX-=step*.31;p.lKneeY+=crouch*.34;
      if(!shot && !f.preview && f.y<GAME_DATA.GROUND_Y-2){
        p.lFootY=-18;p.lKneeY-=12;p.rFootY=-7;p.rKneeY-=9;
      }
      const angles=cuts[m.pose]||cuts.down;
      const angle=mix(mix(reverse?-1.05:angles[0],angles[1],snap),angles[2],through);
      a=mix(a,reverse?-angle:angle,weight);
      const reach=Math.min(m.reach,f.strikeLimit??Infinity);
      const length=Math.max(27,Math.min(49,reach-p.shoulderX-65));
      dx=mix(dx,mix(point?4:15,length,snap),weight);
      dy=mix(dy,mix(rise?34:m.heavy?-9:18,swing.height-p.shoulderY+(rise?-24:point?0:10)*through,snap),weight);
      if(point || m.pose==="reed") p.thrust=true;
      p.reverse=rise||reverse||m.pose==="reed";
      if(twin || m.pose==="split"){
        b=-a;lx=mix(18,41,snap);ly=30-dy;
        if(twin && reverse){lx=dx;ly=dy;dx=30;dy=28-ly;}
      }
      if(mill){
        // Keep the carried sword still while it leaves or returns to the belt.
        const elapsed=Math.max(0,age);
        const last=(m.hits-1)*m.interval;
        const turns=elapsed<last ? elapsed/m.interval : m.hits-1+ease((elapsed-last)/(m.active-last));
        const spin=Math.PI*2*turns;
        a=mix(rest,-.72,weight)+spin;
        b=Math.PI-.72+(left===1?spin:0);lx=27;ly=10;
      }
      if(final){
        a=mix(rest,-1.08+drive*1.64,weight);
        b=.55-drive*1.56;lx=22+20*drive;ly=30-drive*26;
        dx=mix(27,32+12*drive,weight);dy=mix(20,8+17*drive,weight);
        // Arena-only release also shows the path to the confirmed contact.
        if(!shot && age>=0 && age<.2){
          p.eclipse={reach:f.strikeLimit??m.reach,fade:1-age/.2};
        }
      }
    }
    p.cutting=shot ? drive>.05 && drive<1 : !!swing?.live;
    p.force=m?.haki||0;
    const {hipX:hx,hipY:hy,shoulderX:sx,shoulderY:sy}=p;
    const x=sx+dx,y=sy+dy;
    const swords=p.swords=[];
    function blade(i,q,X,Y,angle,socket){
      const u=clamp(q/.58),v=clamp((q-.58)/.42);
      const tilt=-.18-i*.073, dist=u*68;
      const ox=hx-3, oy=hy+i*7-9;
      const bx=mix(ox+Math.cos(tilt)*dist,X,v);
      const r=mix(tilt+Math.PI,angle,v);
      // Guide the wrist upward on a low sweep rather than burying the tip.
      const grip=mix(oy+Math.sin(tilt)*dist,Y,v);
      const by=q>.58 && socket!=="jaw"
        ? Math.min(grip,-3-69*Math.sin(r)+7*Math.cos(r)) : grip;
      const s={id:i,ox,oy,tilt,x:bx,y:by,r,q,socket:q===0?"waist":q===1?socket:"left"};
      swords.push(s);
      return s;
    }
    const primary=blade(0,1,x,y,a,"right");
    const second=blade(1,left,sx+lx,sy+ly,b,"left");
    const third=blade(2,bite,p.headX+7,p.headY+10,Math.PI+.09-(m?.cinematic?drive*.2:0),"jaw");
    const carrying=bite>0&&bite<1?third:second;
    // Move the free hand between the jaw and belt during the transfer.
    const transfer=bite===1?clamp((.56-progress)/.16):0;
    p.lHandX=mix(carrying.x,third.x,transfer);
    p.lHandY=mix(carrying.y,third.y,transfer);

    p.rHandX=primary.x;p.rHandY=primary.y;
    for(const k of ["l","r"]){
      p[k+"ElbowX"]=(sx+p[k+"HandX"])*.5-9;
      p[k+"ElbowY"]=(sy+p[k+"HandY"])*.5+11;
    }
  }

  function draw(ctx,f,p,time,scale){
    const {sash,robe,cloak}=f.def.appearance.outfit;
    const {hipX:h,hipY:k,shoulderX:x,shoulderY:y}=p;
    const flutter=Math.sin(time*7)*4, stage=f.stage||0;
    const edge=edgeColors[stage];
    ctx.scale(scale,scale);
    ctx.lineCap=ctx.lineJoin="round";
    function path(d,c,s=ink,w=1.6){
      const shape=new Path2D(d);
      if(c&&c!=="none"){ctx.fillStyle=c;ctx.fill(shape);}
      if(s&&s!=="none"){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke(shape);}
    }
    function line(a,b,c,d,width,color,border=1.8){
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);
      if(border){ctx.strokeStyle=ink;ctx.lineWidth=width+border*2;ctx.stroke();}
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    const local=(a,b,r,fn)=>{ctx.save();ctx.translate(a,b);ctx.rotate(r);fn();ctx.restore();};
    if(p.eclipse){
      const {reach,fade}=p.eclipse;
      ctx.save();ctx.globalAlpha*=fade;
      ctx.translate(28,-69);
      for(const j of [-1,0,1]){
        ctx.beginPath();ctx.moveTo(0,j*45);
        ctx.quadraticCurveTo(reach*.54,j*39,reach+7,-j*35);
        ctx.quadraticCurveTo(reach*.6,j*18,0,j*45);
        ctx.fillStyle=edge+"77";ctx.fill();ctx.strokeStyle="#efffff";ctx.lineWidth=1.6;ctx.stroke();
      }
      ctx.restore();
    }
    local(x,y,Math.min(.55,Math.abs(f.vx||0)/900),()=>{
      path("M7 -4Q-21 -16 -26 18L-41 "+(55+flutter)+"Q-24 72 17 52Z",cloak);
      path("M-24 18L-23 31 -32 34 -25 39 -32 50 -19 42 -14 54 -13 39 -4 38 -16 31Z","#b6b254");
    });
    for(const j of ["l","r"]){
      const X=p[j+"KneeX"],Y=p[j+"KneeY"],a=p[j+"FootX"],b=p[j+"FootY"];
      line(X,Y,a,b-4,8,skin);
      line(a-2,b-2,a+10,b-2,5,"#b07b44");
      line(a,b-6,a+5,b-3,3,cloak,0);
      line(h,k,X,Y,17,robe);
      line(X-6,Y,X+6,Y,4,cloak,1);
      local(X,Y,0,()=>path("M-6 -2q0 -8 5 -5t-2 3M1 -2q0 -8 5 -5t-2 3","none",cloak,1.5));
    }
    function arm(j){
      const a=p[j+"ElbowX"],b=p[j+"ElbowY"],u=p[j+"HandX"],v=p[j+"HandY"];
      line(a,b,u,v,8,skin);
      line(x,y,a,b,15,robe);
      line(u,v,u+1,v,10,skin);
    }
    line(h,k,x,y,24,robe);
    path("M"+(x-8)+" "+(y-9)+"l10 23 9 -22Z",skin);
    line(x+11,y-6,h-7,k,3,"#24314b",0);
    line(h-12,k-4,h+12,k-5,11,sash);
    line(h-14,k-5,h+12,k-7,1.6,"#86eb76",0);
    local(p.headX,p.headY,0,()=>{
      path("M-15 -7L-36 "+(-14+flutter)+" -24 -5 -41 "+(4+flutter)+" -14 -2Z",ink);
      head.forEach(args=>path(...args));
    });
    const wraps=["#261936","#ce314b","#fff7da"];
    p.swords.forEach(({ox,oy,tilt},i)=>local(ox,oy,tilt,()=>{
      line(-57,0,-9,0,4,wraps[i],1);
      line(-56,0,-54,0,4,gold,0);
      line(-13,0,-10,0,4,gold,0);
    }));
    if(!p.swords.some(s=>s.socket==="left")) arm("l");
    p.swords.forEach(({x,y,r,q},i)=>local(x,y,r,()=>{
      if(q){
        ctx.save();
        const length=69*Math.min(1,q/.58);
        ctx.beginPath();ctx.rect(0,-110,length+14,220);ctx.clip();
        if(p.cutting && q===1 && i!==2){
          ctx.save();
          if((i===1)!==!!p.reverse) ctx.scale(1,-1);
          if(p.thrust){
            path("M-12 -11L82 -6 8 6 35 -4Z",edge+"80",edge,1);
          }else{
            path("M10 0Q55 -7 81 -9Q75 -57 32 -65Q57 -35 10 0Z",edge+"59",edge,1);
            path("M77 -17Q64 -57 27 -62Q56 -56 77 -17Z","#eaffff","none");
          }
          ctx.restore();
          if(p.force>.6) FighterRigs.pressure(ctx,49,0,38,p.force*.68,time);
        }
        if(stage && q===1) line(11,0,length,-5,7,edge,0);
        if(length>9) path("M9 -2 Q"+(length*.85)+" -3 "+length+" -7 Q"+(length-4)+" 2 9 2Z",p.cutting&&p.force>.5?ink:"#dcecff",stage?edge:ink,1.4);
        ctx.restore();
      }
      line(-10,0,9,0,4,wraps[i],1);
      for(let j=-8;j<9;j+=5) line(j,-1,j+1,1,1.2,i===2?ink:gold,0);
      line(9,-5,9,5,3,gold,1);
    }));
    if(p.swords.some(s=>s.socket==="left")) arm("l");
    arm("r");
    if(f.flashTimer>0) line(x,y,h,k,20,"#ffffff99",0);
    return true;
  }
  function cross(ctx,dir){
    ctx.scale(dir,1);
    for(const sign of [-1,1]){
      ctx.save();ctx.rotate(sign*.62);
      ctx.fillStyle="#42ffac";ctx.strokeStyle="#ebffff";ctx.lineWidth=3;
      const arc=new Path2D("M-39 -58Q53 0 -39 58Q8 0 -39 -58");
      ctx.fill(arc);ctx.stroke(arc);ctx.restore();
    }
  }

  function cinematic(ctx,w,h,world,draw){
    const {actor,target,track,move,tick:t}=world.shot;
    const drive=clamp((t-track.release)/(track.impact-track.release));
    const hit=clamp((t-track.impact)/12), zoom=1-clamp((t-12)/25);
    const time=t/60;
    ctx.save();
    ctx.globalAlpha=1-clamp((t-track.return)/(track.ticks-track.return));
    const sky=ctx.createLinearGradient(0,0,0,h);
    const stage=actor.stage||0, edge=edgeColors[stage];
    sky.addColorStop(0,"#09091a");sky.addColorStop(.68,["#127568","#4c6825","#592585"][stage]);sky.addColorStop(1,"#0c1020");
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h*.51);
    const s=Math.min(w/620,h/340);
    ctx.scale(s*actor.facing,s);
    ctx.shadowColor=edge;ctx.shadowBlur=25;
    ctx.fillStyle="#0b0c20";ctx.strokeStyle=edge;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(0,-18,115+drive*18,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
    // Three tapered arcs close around the eclipse in time with the draw.
    ctx.save();ctx.translate(0,-18);ctx.rotate(t*(stage===1 ? .035:.018));
    for(let i=0;i<3;i++){
      ctx.rotate(Math.PI*2/3);
      ctx.fillStyle=edge;
      ctx.beginPath();ctx.arc(0,0,121+drive*18,-1,.86);
      ctx.quadraticCurveTo(182,0,68,-102);ctx.fill();
    }
    ctx.restore();
    for(let i=0;i<24;i++){
      ctx.fillStyle="#a0ffea55";ctx.fillRect((t*13+i*97)%840-520,i*14-170,35+i*3,1);
    }
    ctx.scale(1.37+zoom*2.55,1.37+zoom*2.55);
    draw(ctx,{...target,x:82+hit*76+zoom*80,y:67-hit*45,facing:-1,state:hit?"hitstun":"idle",stateTime:hit*.3},time,{noShadow:true});
    const pass=stage===1?1-(1-drive)**2:drive;
    const actorX=-91*(1-zoom)+198*pass;
    const actorY=67+zoom*33-(stage===2?32*Math.sin(drive*Math.PI):0);
    const hero={...actor,x:actorX,y:actorY,facing:1,unsheathed:1,jawDraw:true,shotPose:{drive}};
    if(stage && drive>0 && drive<1){
      for(let i=stage;i>0;i--) draw(ctx,{...hero,x:actorX-i*39},time,{afterimage:true,alpha:.34/i,noShadow:true});
    }
    draw(ctx,hero,time,{noShadow:true});
    if(drive>0 && hit<1){
      ctx.save();ctx.translate(61,-7);ctx.globalAlpha*=1-hit;
      for(const a of [-.48,.04,.48]){
        ctx.save();ctx.rotate(a*(stage===2?1.36:1));
        ctx.scale(1,.6+1.4*hit);
        ctx.beginPath();ctx.moveTo(-236,0);ctx.lineTo(0,-5);ctx.lineTo(-80+drive*275,0);ctx.lineTo(0,5);ctx.closePath();
        ctx.fillStyle=edge+"bb";ctx.fill();ctx.strokeStyle="#f5fff9";ctx.lineWidth=1.4;ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.font="italic 900 "+Math.round(h*.065)+"px sans-serif";ctx.textAlign="center";
    ctx.lineWidth=6;ctx.strokeStyle=ink;ctx.strokeText(move.name.toUpperCase(),w/2,h*.875);
    ctx.fillStyle="#deffeb";ctx.fillText(move.name.toUpperCase(),w/2,h*.875);
    ctx.restore();
  }
  return {pose,advance,draw,portrait,cinematic,cross};
})();
