// Procedural local-space Law presentation for the guest review build.
window.LawRig = (() => {
  const {pose,draw}=GuestBody;
  const portrait=GuestFaces.portrait;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function cinematic(ctx,w,h,world,draw){
    const {actor,target,track,move,tick:t}=world.shot;
    const d=clamp((t-track.release)/(track.impact-track.release));
    const fade=1-clamp((t-track.return)/(track.ticks-track.return));
    ctx.save();ctx.globalAlpha=fade;
    ctx.fillStyle="#101d35";ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w*.47,h*.55);
    const s=Math.min(w/550,h/300);ctx.scale(s*actor.facing,s);
    ctx.strokeStyle="#58d6ff";ctx.lineWidth=2;
    for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(0,0,55+i*32,20+i*24,0,0,Math.PI*2);ctx.stroke();}
    draw(ctx,{...target,x:75+d*70,y:62,facing:-1},t/60,{noShadow:true});
    draw(ctx,{...actor,x:-90+d*145,y:62,facing:1,shotPose:{drive:d}},t/60,{noShadow:true});
    if(d>0){
      ctx.strokeStyle="#dbffff";ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(75+d*70,-21,8+d*16,55*d,-.2,0,Math.PI*2);ctx.stroke()
    }
    ctx.restore();ctx.font="italic 900 "+Math.round(h*.06)+"px sans-serif";
    ctx.textAlign="center";ctx.fillStyle="#d7f9ff";ctx.fillText(move.name.toUpperCase(),w/2,h*.92);
    ctx.restore();
  }
  return {portrait,pose,draw,cinematic};
})();
