// Decorative motion accents for the seven guest rigs. Coordinates are facing-local.
window.FighterPolish = (() => {
  const profiles = {
    sanji: { color:"#ff7229", light:"#ffe691", kind:"heat", joint:"rFoot" },
    whitebeard: { color:"#7cdfff", light:"#e7ffff", kind:"fracture", joint:"rHand" },
    roger: { color:"#ffba49", light:"#fff1b3", kind:"fan", joint:"rHand" },
    naruto: { color:"#ffad36", light:"#fff0a0", kind:"wind", joint:"rHand" },
    sasuke: { color:"#9671ff", light:"#d7e7ff", kind:"spark", joint:"rHand" },
    madara: { color:"#ff455d", light:"#ffc49a", kind:"embers", joint:"rHand" },
    tobi: { color:"#ff963c", light:"#ffd8a0", kind:"portal", joint:"rHand" }
  };
  const clamp = x => Math.max(0,Math.min(1,x));
  function draw(ctx,f,p,time,scale) {
    const cfg=profiles[f.def.id];
    if(!cfg || f.state==="ko" || f.state==="hitstun") return;
    // Strict Base Sanji rule: ZERO fire/heat accents in Stage 0 except during Final Move (Ult)!
    if(f.def.id==="sanji" && (f.stage||0)===0 && f.state!=="ult") return;
    const strokeCol = (f.def.id==="sanji" && f.stage===2) ? "#38bdf8" : cfg.color;
    const fillCol = (f.def.id==="sanji" && f.stage===2) ? "#e0faff" : cfg.light;
    const m=f.state==="attack"?f.activeMove:f.state==="special"?f.activeSpecialDef:f.state==="ult"?f.activeUltDef:null;
    const dash=f.state==="dash";
    if(!m && !dash) return;
    const t=f.stateTime||0;
    const strength=f.shotPose ? .35+.65*clamp(f.shotPose.drive || 0) :
      dash ? .7 : m ? clamp(1-Math.abs(t-m.startup-(m.active||.08)*.35)/.23) : 0;
    if(strength<.025) return;
    ctx.save();
    ctx.scale(scale,scale);
    ctx.globalAlpha*=strength*.8;
    ctx.lineCap="round";ctx.lineJoin="round";
    ctx.strokeStyle=strokeCol;ctx.fillStyle=fillCol;ctx.lineWidth=2;
    const x=dash?p.hipX-20:p[cfg.joint+"X"], y=dash?p.hipY:p[cfg.joint+"Y"];
    const line=(points)=>{ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke();};
    const arc=(a,b,r,start,end)=>{ctx.beginPath();ctx.arc(a,b,r,start,end);ctx.stroke();};
    if(dash){
      for(let i=0;i<3;i++) line([[x-12-i*8,y-24+i*17],[x-35-i*13,y-24+i*17]]);
    } else {
      ctx.translate(x,y);
      const phase=Math.floor(time*18)%7;
      switch(cfg.kind){
        case "heat":
          for(let i=0;i<3;i++){
            ctx.beginPath();ctx.moveTo(8-i*6,5);
            ctx.quadraticCurveTo(-25-i*6,8-i*7,-16-i*8,-18-i*4+phase);
            ctx.quadraticCurveTo(-11-i*6,-4,8-i*6,5);ctx.stroke();
          } break;
        case "fracture":
          for(let i=0;i<5;i++){
            ctx.save();ctx.rotate(i*1.256+phase*.018);
            line([[8,0],[20,-5],[26,3],[42,-7]]);
            line([[26,3],[31,14],[38,17]]);ctx.restore();
          } break;
        case "fan":
          for(let i=0;i<3;i++) arc(-20,5,32+i*7,-1.25,.7);
          break;
        case "wind":
          for(let i=0;i<3;i++) arc(0,0,14+i*7,phase*.11+i*2,phase*.11+i*2+1.5);
          break;
        case "spark":
          for(let i=0;i<4;i++){
            ctx.save();ctx.rotate(i*1.57+phase*.08);
            line([[5,0],[16,-5],[13,3],[27,-4],[33,1]]);ctx.restore();
          } break;
        case "embers":
          arc(0,0,23,0,Math.PI*2);
          for(let i=0;i<9;i++){
            const a=i*2.4+phase*.03, r=17+(i%3)*7;
            ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r,3,5);
          } break;
        case "portal":
          for(let i=0;i<3;i++){
            ctx.save();ctx.rotate(-.45);
            ctx.beginPath();ctx.ellipse(0,0,12+i*5,21+i*4,0,phase*.1,phase*.1+4.7);
            ctx.stroke();ctx.restore();
          } break;
      }
    }
    ctx.restore();
  }
  return {draw};
})();
