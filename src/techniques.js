// Shared local-coordinate strike sampling. Distances are world units from the feet.
window.Techniques = (() => {
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  function sample(move, time, limit = move.reach) {
    const elapsed = time - move.startup;
    const multi = move.hits > 1;
    const beat = multi ? Math.min(move.hits - 1, Math.max(0, Math.floor(elapsed / move.interval))) : 0;
    const age = elapsed - (multi ? beat * move.interval : 0);
    const active = multi ? Math.min(.07, move.interval / 2) : move.cinematic ? .065 : move.active;
    const live = age >= -1e-8 && age <= active + 1e-8;
    const wind = Math.min(.11, move.startup);
    const out = ease(1 + age / wind);
    const back = ease((age - active) / (multi ? .082 : Math.min(.19, move.recovery)));
    const extension = out * (1 - back);
    const rise = move.pose === "rise";
    const lift = move.pose === "coil" ? 17 - 70 * ease(age / active)
      : rise ? 34 - 105 * ease((age + wind * .35) / (active + wind * .35)) : 0;
    const height = (move.hitY || -68) + lift + (multi ? [-13, 8, -6, 0][beat % 4] : 0);
    return { beat, live, extension, height, x: Math.min(move.reach, limit) * extension };
  }

  // An exclusive shot borrows the existing world. Presentation time never drives damage.
  function start(world, actor, target, move) {
    world.shot = { actor, target, move, track: move.cinematic, tick: 0 };
    if (!world.demo) AudioFX.playRecipe(move.cinematic.windup);
  }

  function tick(world, impact) {
    const shot = world.shot;
    const { actor, target, track, move } = shot;
    shot.tick++;
    if (shot.tick === track.release && !world.demo) AudioFX.playRecipe(track.swing);
    if (shot.tick === track.impact) impact(actor, target, move);
    if (shot.tick >= track.ticks) world.shot = null;
  }

  function render(ctx, w, h, world, draw) {
    const {actor, target, track, move, tick:t} = world.shot;
    if (track.style === "bajrang") return EmperorLuffyRig.cinematicBajrang(ctx,w,h,world,draw);
    if (track.style === "king_kong") return EmperorLuffyRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "pirate") return PirateRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "spatial") return LawRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "meridian") return SaberRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "koh_stage0") return KingOfHellZoroRig.cinematicStage0(ctx,w,h,world,draw);
    if (track.style === "koh_stage1") return KingOfHellZoroRig.cinematicStage1(ctx,w,h,world,draw);
    if (track.style === "koh_damn") return KingOfHellZoroRig.cinematicStage2(ctx,w,h,world,draw);
    if (track.style === "eclipse") return SwordRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "kiln") return KickRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "sanji_flambage_drill") return KickRig.cinematicFlambage(ctx,w,h,world,draw);
    if (track.style === "sanji_ifrit_drill") return KickRig.cinematicIfrit(ctx,w,h,world,draw);
    if (track.style === "boa_empress_gaze") return BoaHancockRig.cinematicEmpressGaze(ctx,w,h,world,draw);
    if (track.style === "boa_petrifaction") return BoaHancockRig.cinematicPetrifaction(ctx,w,h,world,draw);
    if (track.style === "robin_gigantesco") return NicoRobinRig.cinematicGigantesco(ctx,w,h,world,draw);
    if (track.style === "robin_lotus") return NicoRobinRig.cinematicLotus(ctx,w,h,world,draw);
    if (track.style === "itachi_tsukuyomi") return ItachiRig.cinematicTsukuyomi(ctx,w,h,world,draw);
    if (track.style === "itachi_totsuka") return ItachiRig.cinematicTotsuka(ctx,w,h,world,draw);
    if (track.style === "bell") return BisentoRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "longitude") return RogerRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "kurama_beam") return NarutoRig.cinematicKurama(ctx,w,h,world,draw);
    if (track.style === "six_paths") return NarutoRig.cinematicSixPaths(ctx,w,h,world,draw);
    if (track.style === "confluence") return NarutoRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "indra_arrow") return SasukeRig.cinematicSusanoo(ctx,w,h,world,draw);
    if (track.style === "cm2_twin_wing") return SasukeRig.cinematicCM2(ctx,w,h,world,draw);
    if (track.style === "sentinel") return SasukeRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "firmament") return MadaraRig.cinematic(ctx,w,h,world,draw);
    if (track.style === "axis") return TobiRig.cinematic(ctx,w,h,world,draw);
    const intro = ease(t / 9);
    const pull = ease((t - 19) / (track.release - 19));
    const drive = ease((t - track.release) / (track.impact - track.release)) * (1 - ease((t-track.return)/16));
    const exit = ease((t - track.return) / (track.ticks - track.return));
    const hit = Math.max(0, t - track.impact);
    const phase = Math.max(0, 1 - hit / 12) * +(t >= track.impact);
    const face = actor.facing;
    ctx.save();
    ctx.globalAlpha = (1 - exit) * (.45 + intro * .55);
    const sky = ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,"#09091c"); sky.addColorStop(.64,"#550d2a"); sky.addColorStop(1,"#e64121");
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    ctx.scale(Math.min(w/880,h/460),Math.min(w/880,h/460));
    ctx.save();
    ctx.scale(face,1);
    ctx.translate(phase*9*Math.sin(t*13),phase*7*Math.cos(t*7));
    // Graphic sun disc, converging pressure lines and negative space around faces.
    const stage = actor.stage || 0;
    if (stage) {
      ctx.strokeStyle = stage === 1 ? "#fff4dcad" : "#ff4355";
      ctx.lineWidth = stage === 1 ? 6 : 4;
      for (let i=0;i<5;i++) {
        ctx.beginPath();
        const y = 110-i*52;
        ctx.moveTo(-460,y);
        if (stage === 1) ctx.bezierCurveTo(-190,y-70,60,y+50,410,y-45);
        else for (let j=1;j<=16;j++) ctx.lineTo(-460+55*j,y+Math.sin(j*11+i+t*.7)*23);
        ctx.stroke();
      }
    }
    ctx.fillStyle="#ff9c40";
    ctx.beginPath();ctx.arc(138,-10,107+35*pull,0,Math.PI*2);ctx.fill();
    for(let i=0;i<56;i++){
      ctx.save();ctx.translate(124,0);ctx.rotate(i*2.4);
      const r=155+(i*117+t*(drive ? 20 : 5))%280;
      ctx.fillStyle=i%4 ? "#ffada555" : "#ffe4a8";
      ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(r+450,-1-i%6);ctx.lineTo(r+480,2);ctx.fill();
      ctx.restore();
    }
    const zoom=3.6-2*ease((t-11)/18)+.28*drive;
    ctx.scale(zoom,zoom);
    const x=-99*ease((t-11)/18);
    const ground=104-43*ease((t-11)/18);
    const time=world.time+t/60;
    if(t>18) draw(ctx,{...target,x:102+hit*3,y:ground-hit*1.8,facing:-1,
      state: t>=track.impact ? "hitstun":"idle",stateTime:hit/60},time,{noShadow:true});
    draw(ctx,{...actor,x,y:ground,facing:1,state:"ult",shotPose:{pull,drive,hit},stateTime:t/60},time,{noShadow:true});
    if(phase){
      ctx.translate(99,ground-67);
      ctx.beginPath();
      ctx.arc(0,0,24+hit*12,0,2*Math.PI);
      ctx.lineWidth=6*phase;
      ctx.strokeStyle="#ffb348";
      ctx.stroke();
      ctx.fillStyle="#fffbdb";
      ctx.beginPath();
      for(let i=0;i<26;i++){
        const r=(i%2 ? 24:112+i%5*18)*phase;
        ctx.lineTo(Math.cos(i*Math.PI/13)*r,Math.sin(i*Math.PI/13)*r);
      }
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
    ctx.textAlign="center";ctx.font="italic 950 36px system-ui";
    ctx.lineWidth=8;ctx.strokeStyle="#27091c";ctx.fillStyle="#fff1b4";
    ctx.strokeText(move.name.toUpperCase(),0,166);
    ctx.fillText(move.name.toUpperCase(),0,166);
    ctx.restore();
  }
  return {sample, start, tick, render};
})();
