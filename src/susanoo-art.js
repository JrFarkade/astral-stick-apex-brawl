// Complete Body Susanoo artwork. Coordinates share the original stage 2 skeleton.
window.SusanooArt = (() => {
  const ink = "#35135e", shadow = "#61319c", mid = "#9956db";
  const lilac = "#c692ff", light = "#ead5ff", glint = "#fff0ff";
  let legacy = false;
  try { legacy = localStorage.getItem("apex_susanoo_art") === "legacy"; } catch (_) {}
  function setLegacy(value) {
    legacy = !!value;
    try { localStorage.setItem("apex_susanoo_art", legacy ? "legacy" : "samurai"); } catch (_) {}
  }
  if (typeof window.addEventListener === "function") window.addEventListener("storage", e => {
    if (e.key === "apex_susanoo_art") legacy = e.newValue === "legacy";
  });
  function portrait() {
    return `<svg viewBox="-34 -34 68 68" width="100%" height="100%" stroke-linejoin="round" stroke-linecap="round">
      <defs><radialGradient id="susBg"><stop stop-color="#7135a7"/><stop offset="1" stop-color="#160c2a"/></radialGradient></defs>
      <rect x="-34" y="-34" width="68" height="68" fill="url(#susBg)"/>
      <path d="M-8 24 Q-24 18 -33 -19 Q-18 -12 -7 1 M8 24 Q24 18 33 -19 Q18 -12 7 1" fill="#a66ceb" stroke="#482074" stroke-width="1.5"/>
      <path d="M-30 -11 L-17 2 M-27 -5 L-14 8 M-24 2 L-12 14 M30 -11 L17 2 M27 -5 L14 8 M24 2 L12 14" stroke="#e8ccff" stroke-width="1.2"/>
      <path d="M-28 34 L-23 15 L-9 10 L9 10 L23 15 L28 34Z" fill="#ae76e7" stroke="#35135e" stroke-width="1.6"/>
      <path d="M-12 13 L8 34 M12 13 L-8 34" stroke="#ead5ff" stroke-width="3"/>
      <path d="M-27 16 L-16 12 L-13 25 L-26 28Z M27 16 L16 12 L13 25 L26 28Z" fill="#d7b4ff" stroke="#61319c" stroke-width="1.4"/>
      <path d="M-25 19 L-15 16 M-24 23 L-14 20 M-20 14 L-18 26 M25 19 L15 16 M24 23 L14 20 M20 14 L18 26" stroke="#7442a5" stroke-width="1"/>
      <path d="M-13 0 L-18 -13 L-11 -9 L-12 -23 L-5 -15 L0 -30 L5 -16 L13 -24 L11 -12 L18 -16 L13 1Z" fill="#c692ff" stroke="#35135e" stroke-width="1.5"/>
      <path d="M-12 -8 Q0 -14 12 -8 L13 3 Q12 12 0 17 Q-12 12 -13 3Z" fill="#ead5ff" stroke="#35135e" stroke-width="1.6"/>
      <path d="M-10 -3 L-3 0 L-6 2 L-10 0Z M10 -3 L3 0 L6 2 L10 0Z" fill="#ffb14e" stroke="#61319c" stroke-width=".8"/>
      <path d="M0 -10 L4 -5 L0 -1 L-4 -5Z" fill="#c692ff" stroke="#61319c" stroke-width=".9"/>
      <path d="M-9 5 l2 4 M-5 8 l1 4 M9 5 l-2 4 M5 8 l-1 4" stroke="#35135e" stroke-width="1.7"/>
      <ellipse cx="0" cy="13" rx="2" ry="1.5" fill="#35135e"/>
    </svg>`;
  }
  function shape(c, fill, stroke, width, trace) {
    c.beginPath(); trace(); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function line(c, color, width, trace) {
    c.beginPath(); trace(); c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function gradient(c, x, y, X, Y, colors) {
    const g = c.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function wing(c, side, p, time, shield) {
    const spread = p.wingSpread || 1;
    c.save();
    c.translate(p.shoulderX + side*18, p.shoulderY + 13);
    c.scale(side, 1);
    c.rotate((shield ? 0.48 : -0.04) + Math.sin(time*3.1 + side*.3)*.025 + (p.wingBeat || 0));
    c.scale(spread, spread);
    const outline = () => {
      c.moveTo(-4,-8); c.bezierCurveTo(60,-36,142,-74,222,-101);
      c.bezierCurveTo(220,-78,210,-58,198,-45);
      c.lineTo(210,-49); c.quadraticCurveTo(198,-28,177,-19);
      c.lineTo(188,-20); c.quadraticCurveTo(171,1,148,6);
      c.lineTo(159,7); c.quadraticCurveTo(138,27,114,28);
      c.lineTo(124,31); c.quadraticCurveTo(88,51,58,42);
      c.quadraticCurveTo(23,35,-4,13);
    };
    shape(c,gradient(c,20,-70,150,24,[light,lilac,mid,shadow]),ink,3,outline);
    c.save(); c.beginPath(); outline(); c.closePath(); c.clip();
    // Interlocking rows follow the rising span of the wing.
    for (let row=0;row<9;row++) {
      for (let col=-1;col<13;col++) {
        const x=col*21+(row%2)*10.5;
        const y=48-row*16-x*.32;
        shape(c, (row+col)%3===0 ? "rgba(248,224,255,.23)" : null,
          "rgba(248,229,255,.65)",1.25,() => {
            c.moveTo(x,y); c.lineTo(x+11,y-5); c.lineTo(x+23,y-10);
            c.lineTo(x+19,y+1); c.lineTo(x+8,y+8); c.lineTo(x-2,y+6);
          });
      }
    }
    line(c,"rgba(95,36,154,.52)",2,() => {
      c.moveTo(0,5); c.bezierCurveTo(69,-10,144,-40,221,-99);
      c.moveTo(12,21); c.bezierCurveTo(78,16,148,-9,204,-62);
    });
    c.restore();
    line(c,glint,3,() => { c.moveTo(0,-8); c.bezierCurveTo(60,-36,142,-74,220,-99); });
    // Small hand at the wing joint, with separate curved fingers.
    c.save(); c.translate(105,-52); c.rotate(-.32);
    shape(c,lilac,ink,1.6,() => { c.moveTo(-9,3); c.quadraticCurveTo(-10,-7,0,-8); c.lineTo(10,-4); c.lineTo(8,5); });
    for(let i=0;i<4;i++) {
      const x=-7+i*5;
      shape(c,light,shadow,1.1,() => { c.moveTo(x,0); c.quadraticCurveTo(x-5,-11,x+1,-15); c.quadraticCurveTo(x+6,-14,x+4,-3); });
    }
    c.restore(); c.restore();
  }
  function sword(c,x,y,angle,black,time) {
    c.save(); c.translate(x,y); c.rotate(angle);
    shape(c,gradient(c,0,-7,0,7,black?["#140e25","#554072","#170c25"]:[light,lilac,mid]),ink,2,
      () => { c.moveTo(7,-7); c.quadraticCurveTo(90,-13,167,-4); c.lineTo(181,2); c.quadraticCurveTo(93,8,7,7); });
    line(c,glint,2,() => { c.moveTo(12,-4); c.quadraticCurveTo(99,-9,174,0); });
    line(c,mid,1.2,() => { c.moveTo(15,3); c.quadraticCurveTo(88,1,159,3); });
    shape(c,shadow,ink,1.8,() => { c.moveTo(-31,-4); c.lineTo(0,-5); c.lineTo(0,5); c.lineTo(-31,4); });
    for(let i=0;i<6;i++) line(c,light,1.2,() => { c.moveTo(-29+i*5,-4); c.lineTo(-25+i*5,4); });
    shape(c,lilac,ink,2,() => { c.moveTo(1,-15); c.quadraticCurveTo(11,-12,11,0); c.quadraticCurveTo(11,12,1,15); c.lineTo(-4,7); c.lineTo(-4,-7); });
    if(black) for(let i=0;i<7;i++) {
      const x=23+i*20, flick=Math.sin(time*19+i*2)*5;
      shape(c,"#191125",null,0,() => { c.moveTo(x-7,-5); c.quadraticCurveTo(x-15,-18+flick,x+2,-21+flick); c.quadraticCurveTo(x-2,-12,x+9,-5); });
    }
    c.restore();
  }
  function limb(c,x,y,X,Y,width,fill) {
    line(c,ink,width+4,() => { c.moveTo(x,y); c.lineTo(X,Y); });
    line(c,fill,width,() => { c.moveTo(x,y); c.lineTo(X,Y); });
  }
  function draw(c,f,p,time,scale) {
    const hx=p.hipX, hy=p.hipY, sx=p.shoulderX, sy=p.shoulderY;
    const flash=f.flashTimer>0, body=flash?"#ffffff":lilac;
    c.save(); c.scale(scale,scale); c.lineCap="round"; c.lineJoin="round";
    if(f.state!=="ko") {
      const g=c.createRadialGradient(sx,hy-56,18,sx,hy-56,220);
      g.addColorStop(0,"rgba(215,163,255,.27)"); g.addColorStop(.55,"rgba(147,51,234,.16)"); g.addColorStop(1,"rgba(110,35,190,0)");
      c.fillStyle=g; c.beginPath(); c.ellipse(sx,hy-56,220,195,0,0,Math.PI*2); c.fill();
      if(!p.wingShield) { wing(c,-1,p,time,false); wing(c,1,p,time,false); }
    }
    function leg(side) {
      const sign=side==="l"?-1:1, kx=p[side+"KneeX"], ky=p[side+"KneeY"], fx=p[side+"FootX"], fy=p[side+"FootY"];
      limb(c,hx+sign*17,hy,kx,ky,27,shadow);
      limb(c,kx,ky,fx,fy-9,20,body);
      shape(c,gradient(c,kx-16,ky,kx+15,ky,[light,lilac,shadow]),ink,2.4,() => {
        c.moveTo(kx-15,ky-3); c.quadraticCurveTo(kx,ky-9,kx+15,ky-3);
        c.lineTo(fx+15,fy-13); c.quadraticCurveTo(fx,fy-8,fx-15,fy-13);
      });
      line(c,light,1.5,() => { c.moveTo(kx-11,ky+8); c.lineTo(fx-10,fy-17); });
      shape(c,mid,ink,2.3,() => { c.moveTo(fx-13,fy-14); c.lineTo(fx+13,fy-9); c.quadraticCurveTo(fx+26,fy-9,fx+30,fy-17); c.lineTo(fx+25,fy+2); c.lineTo(fx-14,fy+2); });
    }
    function arm(side) {
      const sign=side==="l"?-1:1, ex=p[side+"ElbowX"], ey=p[side+"ElbowY"], x=p[side+"HandX"], y=p[side+"HandY"];
      limb(c,sx+sign*25,sy+6,ex,ey,23,body);
      limb(c,ex,ey,x,y,18,light);
      const a=Math.atan2(y-ey,x-ex);
      c.save(); c.translate(ex,ey); c.rotate(a);
      shape(c,gradient(c,0,-10,0,10,[light,lilac,shadow]),ink,1.7,() => { c.moveTo(2,-9); c.lineTo(29,-7); c.lineTo(29,7); c.lineTo(2,9); });
      line(c,light,1.4,() => { c.moveTo(6,-4); c.lineTo(25,-3); });
      c.restore();
      const ang=side==="r"?p.rSwordAng:p.lSwordAng;
      if(p.swordMode==="dual") sword(c,x,y,ang??0,p.amaterasu,time);
      c.save(); c.translate(x,y); c.rotate(p.swordMode==="dual"?(ang??0):0);
      shape(c,lilac,ink,1.8,() => { c.moveTo(-12,-6); c.quadraticCurveTo(-6,-13,3,-10); c.lineTo(9,-4); c.lineTo(8,6); c.quadraticCurveTo(0,12,-10,7); });
      for(let i=0;i<3;i++) line(c,shadow,1.3,() => { c.moveTo(-5+i*4,-7); c.quadraticCurveTo(-1+i*4,-1,-4+i*4,5); });
      c.restore();
    }
    arm("l"); leg("l"); leg("r");
    shape(c,gradient(c,hx-42,hy,hx+42,hy,[shadow,lilac,mid]),ink,2.7,() => {
      c.moveTo(hx-32,hy-9); c.lineTo(hx+32,hy-9); c.quadraticCurveTo(hx+37,hy+13,hx+47,hy+44);
      c.quadraticCurveTo(hx,hy+52,hx-47,hy+44); c.quadraticCurveTo(hx-38,hy+11,hx-32,hy-9);
    });
    for(let i=-3;i<=3;i++) {
      line(c,shadow,2,() => { c.moveTo(hx+i*9,hy-5); c.quadraticCurveTo(hx+i*10,hy+18,hx+i*13,hy+44); });
      line(c,light,1,() => { c.moveTo(hx+i*9+3,hy); c.lineTo(hx+i*13+3,hy+42); });
    }
    c.save(); c.translate(hx,hy); c.rotate(Math.atan2(sx-hx,hy-sy)*.65);
    const len=Math.max(70,Math.hypot(sx-hx,sy-hy));
    shape(c,gradient(c,-40,-len,35,0,[mid,light,lilac,shadow]),ink,3,() => {
      c.moveTo(-30,0); c.quadraticCurveTo(-38,-len*.55,-42,-len); c.quadraticCurveTo(0,-len-9,42,-len);
      c.quadraticCurveTo(38,-len*.55,30,0);
    });
    shape(c,lilac,shadow,1.7,() => { c.moveTo(-30,-len+1); c.lineTo(-17,-len); c.lineTo(22,-17); c.lineTo(9,-12); });
    shape(c,light,shadow,1.7,() => { c.moveTo(17,-len); c.lineTo(31,-len+2); c.lineTo(-9,-12); c.lineTo(-24,-18); });
    for(let i=0;i<4;i++) line(c,"rgba(100,49,155,.55)",1,() => { c.moveTo(-30-i*2,-len+12+i*9); c.lineTo(-17-i*2,-len+22+i*9); });
    shape(c,gradient(c,0,-17,0,3,[light,mid,shadow]),ink,2.4,() => { c.moveTo(-38,-16); c.quadraticCurveTo(0,-11,38,-16); c.lineTo(37,1); c.quadraticCurveTo(0,7,-37,1); });
    for(let i=0;i<3;i++) line(c,light,1,() => { c.moveTo(-33,-12+i*5); c.quadraticCurveTo(0,-8+i*5,33,-12+i*5); });
    for(const side of [-1,1]) {
      c.save(); c.translate(side*40,-len+12); c.rotate(side*.28);
      const plate=() => { c.moveTo(-20,-13); c.quadraticCurveTo(0,-23,20,-13); c.lineTo(23,22); c.quadraticCurveTo(0,30,-23,22); };
      shape(c,gradient(c,-20,-18,20,25,[light,lilac,shadow]),ink,2.3,plate);
      c.save(); c.beginPath(); plate(); c.closePath(); c.clip();
      for(let i=-2;i<=2;i++) line(c,shadow,1.2,() => { c.moveTo(i*11,-23); c.lineTo(i*12,30); });
      for(let i=0;i<4;i++) line(c,shadow,1.4,() => { c.moveTo(-25,-10+i*10); c.quadraticCurveTo(0,-15+i*10,25,-10+i*10); });
      c.restore(); c.restore();
    }
    c.restore();
    // A flared neck guard joins the helmet to the crossed collar.
    shape(c,gradient(c,sx-22,sy-25,sx+20,sy,[light,mid,shadow]),ink,2,() => {
      c.moveTo(p.headX-15,p.headY+12); c.lineTo(p.headX+15,p.headY+12);
      c.quadraticCurveTo(sx+18,sy-11,sx+27,sy+2); c.lineTo(sx,sy+16);
      c.lineTo(sx-27,sy+2); c.quadraticCurveTo(sx-16,sy-12,p.headX-15,p.headY+12);
    });
    // Helmet crest and a sculpted face with a short nose and recessed vents.
    c.save(); c.translate(p.headX,p.headY); if(f.state==="ko") c.rotate(-1.35);
    shape(c,gradient(c,-22,-36,18,-4,[mid,light,lilac,shadow]),ink,2.5,() => {
      c.moveTo(-22,0); c.quadraticCurveTo(-32,-7,-35,-20); c.lineTo(-22,-14);
      c.quadraticCurveTo(-30,-26,-28,-37); c.lineTo(-15,-25); c.lineTo(-12,-43);
      c.lineTo(-3,-30); c.lineTo(3,-49); c.lineTo(10,-29); c.lineTo(22,-42);
      c.lineTo(19,-25); c.lineTo(32,-31); c.quadraticCurveTo(29,-13,21,0);
    });
    for(const s of [-1,1]) {
      line(c,glint,1.4,() => { c.moveTo(s*5,-14); c.quadraticCurveTo(s*14,-22,s*17,-34); });
      line(c,light,1.3,() => { c.moveTo(s*15,-11); c.lineTo(s*26,-21); });
    }
    shape(c,light,ink,1.5,() => { c.moveTo(0,-35); c.lineTo(6,-25); c.lineTo(0,-16); c.lineTo(-6,-25); });
    shape(c,gradient(c,-21,-12,21,23,[light,body,lilac,shadow]),ink,2.5,() => {
      c.moveTo(-21,-12); c.quadraticCurveTo(0,-21,21,-12); c.lineTo(22,4);
      c.quadraticCurveTo(19,18,10,23); c.lineTo(0,26); c.lineTo(-10,23); c.quadraticCurveTo(-19,18,-22,4);
    });
    for(const s of [-1,1]) {
      shape(c,mid,shadow,1.5,() => { c.moveTo(s*20,-1); c.lineTo(s*10,4); c.lineTo(s*12,15); c.lineTo(s*20,9); });
      shape(c,"#ffb14e",ink,1.4,() => { c.moveTo(s*17,-5); c.lineTo(s*4,-1); c.lineTo(s*7,3); c.lineTo(s*15,1); });
      line(c,glint,1.7,() => { c.moveTo(s*17,-8); c.lineTo(s*5,-4); });
      for(let i=0;i<2;i++) {
        c.fillStyle=ink; c.beginPath(); c.ellipse(s*(12-i*5),12+i*4,2,4,s*.25,0,Math.PI*2); c.fill();
      }
    }
    shape(c,light,shadow,1.4,() => { c.moveTo(0,-4); c.lineTo(4,8); c.lineTo(0,11); c.lineTo(-4,8); });
    c.fillStyle=ink; c.beginPath(); c.ellipse(0,18,3.8,3,0,0,Math.PI*2); c.fill();
    c.restore();
    arm("r");
    if(p.swordMode==="bow" || p.swordMode==="indra") {
      c.save(); c.translate(p.lHandX,p.lHandY);
      const bh=p.swordMode==="indra"?142:112, pull=-18-(p.bowDraw||.85)*62;
      line(c,ink,15,() => { c.moveTo(-24,-bh); c.quadraticCurveTo(61,-bh*.45,34,0); c.quadraticCurveTo(61,bh*.45,-24,bh); });
      line(c,lilac,10,() => { c.moveTo(-24,-bh); c.quadraticCurveTo(61,-bh*.45,34,0); c.quadraticCurveTo(61,bh*.45,-24,bh); });
      line(c,glint,2.5,() => { c.moveTo(-24,-bh); c.lineTo(pull,0); c.lineTo(-24,bh); });
      line(c,p.amaterasu?"#190d29":glint,7,() => { c.moveTo(pull,0); c.lineTo(pull+150,0); });
      shape(c,light,shadow,2,() => { c.moveTo(pull+166,0); c.lineTo(pull+133,-10); c.lineTo(pull+140,0); c.lineTo(pull+133,10); });
      c.restore();
    }
    // Tapered sweep ribbons follow the active blades' changing angle.
    if(p.slashArc>.15 || p.xCross>.15) {
      const strength=Math.max(p.slashArc||0,p.xCross||0);
      const sides=p.xCross>.15?["l","r"]:[p.slashSide||"r"];
      c.save(); c.globalAlpha*=Math.min(.8,strength*.8);
      for(const side of sides) {
        const x=p[side+"HandX"], y=p[side+"HandY"], a=p[side==="r"?"rSwordAng":"lSwordAng"]||0;
        c.save(); c.translate(x,y); c.rotate(a);
        shape(c,p.amaterasu?"rgba(41,17,61,.8)":"rgba(207,154,255,.7)",null,0,() => {
          c.moveTo(15,0); c.quadraticCurveTo(95,15,178,1);
          c.quadraticCurveTo(128,47,56,26); 
        });
        line(c,glint,2,() => { c.moveTo(41,13); c.quadraticCurveTo(120,40,174,5); });
        c.restore();
      }
      c.restore();
    }
    if(p.wingShield && f.state!=="ko") wing(c,1,p,time,true);
    c.restore(); return true;
  }
  function refinePose(p, f, move) {
    if (legacy) return;
    if (!move && !["block","charge","victory"].includes(f.state)) {
      p.lSwordAng=-2.85; p.rSwordAng=-.5;
    }
    if (move && !move.cinematic) {
      const wind = Math.sin(Math.PI * Math.min(1, Math.max(0, (f.stateTime || 0) / Math.max(.01, move.startup || .15))));
      if (["sus_katana_r","sus_katana_l","sus_x_cross","sus_meteor","sus_wave","sus_amaterasu_wave","sus_counter"].includes(move.pose)) {
        p.shoulderX -= 12*wind;
        p.headX -= 8*wind;
        if (move.pose !== "sus_katana_l") { p.rHandX -= 13*wind; p.rHandY -= 12*wind; p.rSwordAng -= .45*wind; }
        if (["sus_katana_l","sus_x_cross","sus_meteor"].includes(move.pose)) {
          p.lHandY -= 12*wind; p.lSwordAng -= .4*wind;
        }
        p.wingSpread *= 1-.09*wind;
      }
    }
    // Keep elbows between the shoulder and grip as the blades cross the body.
    for (const side of ["l","r"]) {
      const sign=side==="l"?-1:1, ax=p.shoulderX+sign*25, ay=p.shoulderY+6;
      const x=p[side+"HandX"], y=p[side+"HandY"], dx=x-ax, dy=y-ay;
      const d=Math.max(1,Math.hypot(dx,dy)), bend=Math.min(18,d*.22)*sign;
      p[side+"ElbowX"]=ax+dx*.51-dy/d*bend;
      p[side+"ElbowY"]=ay+dy*.51+dx/d*bend;
    }
  }
  function wave(c, radius, black, time) {
    const r=radius*1.45;
    const blade=() => {
      c.moveTo(-r*.35,-r*1.16);
      c.bezierCurveTo(r*.78,-r*.76,r*1.06,-r*.33,r*.65,0);
      c.bezierCurveTo(r*.99,r*.41,r*.55,r*.91,-r*.35,r*1.16);
      c.bezierCurveTo(r*.23,r*.55,r*.16,r*.21,-r*.02,0);
      c.bezierCurveTo(r*.19,-r*.42,r*.04,-r*.82,-r*.35,-r*1.16);
    };
    c.save();
    shape(c,gradient(c,-r,0,r,0,black?["#170d22","#603381",light]:[shadow,mid,light]),mid,2.4,blade);
    c.save(); c.beginPath(); blade(); c.closePath(); c.clip();
    for(let i=-3;i<=3;i++) line(c,black?"#23132e":"rgba(255,240,255,.65)",1.7,() => {
      c.moveTo(-r*.35,i*r*.3); c.quadraticCurveTo(r*.3,i*r*.3-r*.12,r*.9,i*r*.3-r*.22);
    });
    c.restore();
    line(c,glint,3,() => { c.moveTo(-r*.31,-r*1.12); c.bezierCurveTo(r*.76,-r*.71,r*1.01,-r*.31,r*.63,0); c.bezierCurveTo(r*.95,r*.38,r*.54,r*.89,-r*.31,r*1.12); });
    if(black) for(let i=-2;i<=2;i++) {
      const y=i*r*.36, flick=Math.sin(time*22+i)*r*.12;
      shape(c,"#170d22",null,0,() => { c.moveTo(0,y); c.quadraticCurveTo(-r*.4,y-r*.22,-r*.8,y+flick); c.lineTo(-r*.3,y+r*.16); });
    }
    c.restore();
  }
  function flightArrow(c, x, y, time) {
    c.save(); c.translate(x,y);
    shape(c,gradient(c,-170,0,42,0,["rgba(147,51,234,0)",mid,light,glint]),null,0,() => {
      c.moveTo(-190,-12); c.quadraticCurveTo(-85,-22,-10,-12); c.lineTo(42,0);
      c.lineTo(-10,12); c.quadraticCurveTo(-85,22,-190,12); c.lineTo(-134,0);
    });
    for(let i=0;i<5;i++) {
      const a=-150+i*29, flick=Math.sin(time*24+i*2)*11;
      line(c,glint,2.6,() => { c.moveTo(a-15,0); c.lineTo(a, flick); c.lineTo(a+10,-flick*.55); c.lineTo(a+24,0); });
    }
    shape(c,glint,mid,2.5,() => {
      c.moveTo(44,0); c.lineTo(-20,-25); c.lineTo(-8,-5); c.lineTo(-27,0);
      c.lineTo(-8,5); c.lineTo(-20,25);
    });
    line(c,light,3,() => { c.moveTo(-35,-32); c.quadraticCurveTo(-63,0,-35,32); });
    c.restore();
  }
  return { draw, wave, flightArrow, portrait, refinePose, setLegacy, isLegacy: () => legacy };
})();

