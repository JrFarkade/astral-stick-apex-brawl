// One set of local paths for portraits, preview, arena and cinematics.
// Keep fine lines above the unshaded colour masses at small sizes.
window.GuestFaces = (() => {
  const ink="#161221", ivory="#fff9ea", gold="#ffd45c", black="#1b1926";
  const skin={law:"#e9ac76",crocodile:"#dba68a",doffy:"#cd8665",ace:"#ffc088",blackbeard:"#ad674f",garp:"#e5a17b",kaido:"#ac7154",bigmom:"#ffcea6",mihawk:"#f1c3ac",rocks:"#c47b5a"};
  const cache = new Map();
  function layers(id,stage) {
    const key=id+stage;
    if(cache.has(key))return cache.get(key);
    const data=[], add=(d,c="none",s=ink,w=1.5)=>data.push({d,c,s,w,path:new Path2D(d)});
    const line=(d,c=ink,w=1.25)=>add(d,"none",c,w);
    const spot=(x,y,r,c,s=ink,w=1)=>add("M"+(x-r)+" "+y+"a"+r+" "+r+" 0 1 0 "+2*r+" 0a"+r+" "+r+" 0 1 0 "+(-2*r)+" 0",c,s,w);
    const face=(d)=>add(d,id==="kaido"&&stage?"#78abc9":skin[id]);
    function stare(color=ink){
      add("M-9 0L1 3Q-4 8 -9 0M6 3L14 0Q11 7 6 3",ivory,ink,1);
      spot(-3,3.1,1.35,color);spot(10,2.6,1.25,color);
      line("M-10 -2L1 1M6 1L14 -2",ink,1.8);
    }
    switch(id){
      case "law":
        add("M-17 -6L-16 10 -12 6 -7 14 15 5 17 -10Z",black);
        face("M-14 -6L14 -6 15 6 8 17 0 18 -11 11 -16 5Z");
        stare();line("M-7 5L0 6M8 5L13 4M4 3L5 9 3 9M0 12Q6 10 9 12");
        add("M-2 15L1 16 3 14 5 16 8 15 8 19 -1 19Z",ink);
        line("M-14 7v5m3 -4v5",gold,2);
        add("M-21 -7Q-22 -29 -6 -30Q12 -34 18 -21L21 -7Z","#f8fbff");
        for(const [x,y,r] of [[-15,-15,3],[-7,-19,3],[2,-16,2],[10,-21,3],[15,-15,2],[-2,-23,1.7]])add("M"+x+" "+y+"l-2 -1 1 -"+r+" 4 -1 1 3 -2 2Z","#847c72","#433f42",.9);
        add("M-21 -4Q-25 -13 -16 -12Q-10 -17 -5 -14Q3 -18 8 -14Q19 -16 21 -10L22 -3Q19 1 14 -5Q5 -8 -2 -5L-11 -3 -14 -1Z","#fffef6");
        line("M-19 -5l3 -3 1 2 4 -3M10 -9l3 -1 3 3","#b3bdc7",1.6);break;
      case "crocodile":
        add("M-12 -14Q-26 -15 -18 5L-25 16 -14 14 -18 21 0 14 17 15 13 -9Z",ink);
        face("M-14 -11Q-1 -23 14 -12L16 5 13 18 -1 19 -13 12Z");
        add("M-16 4Q-25 -23 -3 -22Q16 -22 16 -9Q10 -15 4 -13L0 -12 -7 -14Z","#171925");
        line("M-18 -5Q-17 -16 -8 -18M-12 -8Q-10 -16 -3 -18M3 -18Q12 -17 14 -12","#787788");
        line("M-7 -14Q-3 -6 -5 7M10 -14L16 -1",ink,1.6);
        line("M-9 -2L1 0M7 -1L14 -3",ink,2);
        line("M-8 1L0 2M8 1L14 0M4 -3L7 5 4 6");
        line("M-14 4L-4 6 4 4 15 5M-10 3l-1 4M-6 4l-1 4M0 3v4M9 3v4M13 3v4","#732e2b",1.1);
        add("M-4 11Q3 7 12 10L11 13 -4 13Z",ivory);
        add("M8 10L24 7 25 12 9 13Z","#844431");line("M13 10l1 2M17 9l1 2","#d38a58");
        spot(24,9.5,2.6,"#55332b");spot(25,9,1.3,"#ff7631","none");line("M-14 6v5h3",gold,2);break;
      case "doffy":
        face("M-16 -8L15 -11 17 5 9 16 3 18 -10 11 -15 5Z");
        add("M-16 0L-20 -12 -16 -11 -18 -18 -12 -16 -11 -23 -7 -19 -3 -24 0 -20 5 -25 7 -20 14 -22 13 -17 18 -18 16 -14 20 -12 16 -4 12 -11 6 -8 3 -5 -3 -11 -6 -9 -11 -13Z","#ffe86b");
        line("M-10 -13l3 -3 4 5 4 -5 3 6 6 -4","#daa136");
        add("M-14 -4L0 1 4 1 17 -5 13 4 6 6 2 4 -6 6 -12 3Z","#8e1737");
        line("M-13 -3L0 2 4 2 16 -4M1 3l-7 2 -5 -2M5 4l7 -1","#fffaf1",1.5);
        line("M-9 0l5 2M9 1l3 -2","#ff705d",1.5);
        add("M-6 8Q4 13 14 6Q7 21 -6 8",ivory,ink,1.2);
        line("M2 11v2m4 -2v2m4 -4v2","#996149",.85);spot(-13,7,2,gold);break;
      case "ace":
        add("M-16 -11L-20 7 -16 5 -15 14 -11 10 -6 17 8 16 15 12 17 4 20 6 16 -11Z",black);
        face("M-13 -9H15L14 7 8 15 0 17 -11 10Z");
        stare();line("M-10 6h.3m3 1h.3m-2 2h.3M10 6h.3m3 1h.3m-2 2h.3","#8d4026",1.5);
        line("M-3 11Q4 14 9 10M3 5l1 3");
        add("M-14 -10L-11 4 -8 -6 -3 -2 -4 -8 3 -3 5 -8 10 -4 13 -9Z",black);
        add("M-19 -10L-15 -25Q-14 -30 -3 -27Q9 -32 14 -25L20 -10Z","#ec6724");
        add("M-29 -13Q-19 -7 -8 -11Q5 -14 19 -11L30 -15Q26 -4 4 -4Q-17 0 -29 -13","#ff9235");
        line("M-12 -23Q-7 -25 -1 -23L9 -26","#ffc569",2);
        for(let x=-14;x<=16;x+=5)spot(x,-14,2.6,"#c31833");
        for(const x of [-4,7]){spot(x,-15,5,"#75c6f4",ivory,1.25);line("M"+(x-2)+" -16h.4m3 0h.4M"+(x-2)+" -13q2 "+(x<0?3:-3)+" 4 0",ink,1.25)}
        line("M-15 -6L-13 16M16 -6L15 17","#612b28",1);break;
      case "blackbeard":
        add("M-18 -8L-21 15 -14 16 -18 24 -10 22 -11 34 -6 30 -4 21 0 40 5 33 7 22 12 33 16 29 14 18 20 20 16 -10Z","#0c0d16");
        face("M-14 -8H16L14 8 5 16 -6 14 -14 6Z");stare();
        add("M-9 6Q1 12 15 5Q4 23 -9 6",ivory);
        line("M-2 10v2M4 10v3M10 8v2",ink,2.2);
        line("M-15 3q-7 6 1 7M-12 23l6 1M-3 28h7M9 23l6 -1",gold,2.2);
        add("M12 -9Q11 -30 30 -30L23 -23 35 -25 23 -14Z","#cf382f");
        add("M-32 -14Q-22 -7 -18 -18Q-15 -35 1 -34Q17 -36 21 -14L33 -17Q26 -4 13 -5Q-4 -9 -14 -5Q-26 -4 -32 -14","#10101a");
        line("M-11 -26L10 -12M-12 -13L9 -27","#eee9df",1.4);
        for(let i=-1;i<=1;i++){
          let x=i*9;spot(x,-20,4.7,ivory);line("M"+(x-2)+" -20v1m4 -1v1",ink,1.7);
          line("M"+(x-1)+" -16h3",ivory,2.5);
        }
        line("M19 -11l5 -10m-4 6 8 -4","#44afdf",2.3);break;
      case "garp":
        add("M-17 5L-22 -8 -18 -9 -21 -16 -16 -15 -15 -22 -9 -19 -6 -25 -2 -21 3 -25 6 -20 12 -23 13 -18 19 -18 16 -13 21 -11 17 6Z","#edf1f2");
        face("M-15 -8L-8 -15 8 -15 16 -9 17 10 10 18 -6 18 -16 9Z");
        line("M-6 -10q5 2 12 0M-9 -7l9 1M5 -6l6 -2M-11 2l3 1M12 2l3 -1","#934b3d");
        line("M-12 -4L0 -1 M6 -1L15 -5",ink,2.5);
        line("M-9 1L-4 0M8 0L13 1M2 -2L0 4 6 4");
        add("M-16 2L-8 9 11 9 17 3 15 16 11 16 9 21 4 18 -1 22 -4 19 -12 19 -12 15 -16 14Z","#e6e8e8");
        add("M-12 8Q0 -1 14 7L10 10H-8Z","#eef0ef");
        add("M-9 7Q3 11 13 6L10 13 -4 14Z",ivory);
        line("M-3 9v4m5 -4v4m5 -5v4","#725243",1);break;
      case "kaido":
        add("M-12 16Q-30 17 -36 8L-25 9Q-41 0 -37 -7Q-32 1 -22 -5L-30 -19 -16 -11 -19 -26 -8 -18 -4 -28 4 -18 12 -26 10 -15 24 -19 18 -9Q37 2 40 -9Q41 5 26 6L33 13 18 18Z","#241524");
        for(let i=0;i<2;i++)add(i?"M12 -9Q38 3 34 -34Q48 14 11 4Z":"M-10 -10Q-39 4 -35 -34Q-52 14 -12 4Z",stage?"#cc8c9c":"#eee5ce");
        if(stage)add("M-9 -8L-6 -33 -2 -11 6 -12 11 -34 10 -8Z","#9e7dcc");
        face("M-13 -10L0 -17 14 -9 15 7 8 15 -8 14 -14 5Z");
        stare("#ffc947");
        add("M-10 10L-11 20 -6 17 -2 27 1 20 6 24 11 13 6 10Z","#211423");
        line("M-3 11h10","#f1b083");
        line("M3 7Q-22 10 -17 24T-25 40M3 7Q25 12 20 23T28 42",ink,2.5);break;
      case "bigmom":
        add("M-23 -6Q-35 -15 -33 -25Q-22 -39 2 -28Q21 -35 26 -18L21 -4Z","#f5eff9");
        add("M-17 -16Q-31 -8 -34 -15Q-38 -2 -27 0L-40 0Q-37 9 -27 9L-37 15Q-21 24 1 15Q34 22 35 4L26 6Q37 -3 27 -11L25 -6 16 -18Z","#ff96b3");
        line("M-31 3Q-23 7 -19 -3M-30 14Q-18 11 -17 6M19 10Q26 13 29 9","#ce507c",2);
        face("M-16 -8Q0 -20 15 -8Q27 3 19 15Q12 24 -6 20Q-20 18 -16 -8");
        stare();add("M-8 5Q6 10 16 6Q17 19 3 18Q-6 17 -8 5Z","#961034");
        add("M-7 5Q1 9 15 6L12 10Q0 13 -7 5",ivory);
        add("M6 15Q-2 7 -12 16Q0 20 6 15","#ff8386");
        add("M2 2Q12 -3 17 5L10 6",skin.bigmom);
        break;
      case "mihawk":
        face("M-14 -9H16L14 7 5 19 -2 18 -12 9Z");
        stare("#ffda30");
        line("M4 4l1 4 -3 1M-7 9L-4 12 2 10 9 12 13 8",ink,1.8);
        add("M-3 15L2 17 7 14 4 21 -2 20Z",black);
        add("M-32 -12L-16 -10 -10 -28 8 -26 15 -29 18 -11 33 -16Q14 1 -6 -4Q-22 -5 -32 -12","#111819");
        add("M-29 -11Q-1 -4 31 -15Q13 -2 -2 -4Z","#631831");
        add("M9 -10Q11 -24 17 -21Q15 -30 23 -27Q29 -31 29 -22Q36 -18 26 -16Q21 -10 9 -10Z","#f6fff0");
        line("M12 -12L25 -22","#b4cebc");break;
      case "rocks":
        face("M-15 -9L11 -13 18 -1 14 2 17 14 4 19 -11 10Z");
        add("M-10 8L-26 11 -20 4 -37 2 -24 -4 -39 -10 -23 -10 -34 -21 -13 -15 -20 -28 -4 -19 -3 -28 4 -19 13 -24 11 -13 -2 -7Z","#537ecc");
        add("M-13 -5L-33 -16 -12 -11 -21 -24 -1 -14 3 -24 9 -16 14 -21 11 -10 0 -6 -15 3Z","#f1f7ff");
        stare(stage===2?"#ff1a47":gold);
        line("M11 -7L7 1 12 0 8 7","#9230b2",2.4);
        add("M2 7L16 5 16 14 7 14Z","#611634");
        line("M5 8l9 -1M9 13h6",ivory,1.7);
        if(stage===2)add("M6 7l2 5 2 -5 2 4 2 -5Z",ivory,"none");
        line("M-8 7v2m3 -1v3m3 -1v3M1 13v3");
        add("M3 15L8 16 13 15 10 22Z",ink);spot(-12,5,2.6,gold);break;
    }
    cache.set(key,data);return data;
  }
  const napoleon=[
    ["M-26 -14Q-25 -23 -13 -18Q-13 -36 2 -36Q18 -37 17 -19Q30 -27 25 -12L16 -8Q1 -14 -17 -7Z","#cd3966",gold,2.5],
    ["M-10 -15L-9 -11 14 -11 12 -16Z","#423486",ink,1],
    ["M-6 -26L10 -17M-7 -17L11 -27","none",ivory,2],
    ["M-4 -21Q-6 -32 3 -30Q11 -29 8 -21L6 -17 -2 -17Z",ivory,ink,1],
    ["M-1 -24v1m6 -1v1","none",ink,3],
    ["M-2 -20L5 -20M0 -19v1m3 -1v1","none",ink,1],
    ["M-14 -19Q-16 -11 -6 -14L1 -12 10 -15Q18 -11 18 -18L11 -16 1 -17 -8 -16Z","#b3e2ea",ink,1],
    ["M-9 -26l3 1 2 -3m15 0 2 3 3 -1","none",gold,1.5]
  ].map(([d,c,s,w])=>({d,c,s,w,path:new Path2D(d)}));
  function paint(ctx,data){
    for(const {path,c,s,w} of data){
      if(c!=="none"){ctx.fillStyle=c;ctx.fill(path)}
      if(s!=="none"){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke(path)}
    }
  }
  function portrait(def,stage=0){
    const id=def.id,wide=id==="kaido"||id==="bigmom"||id==="rocks"||id==="mihawk",box=wide?"-44 -40 88 80":id==="blackbeard"?"-34 -36 68 70":"-30 -32 60 60";
    const data=layers(id,stage);
    return '<svg viewBox="'+box+'" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round"><path d="M-33 38Q-23 9 0 12T33 38" fill="'+def.colors.primary+'"/>'+
      (id==="bigmom"?data.concat(napoleon):data).map(v=>'<path d="'+v.d+'" fill="'+v.c+'" stroke="'+v.s+'" stroke-width="'+v.w+'"/>').join("")+'</svg>';
  }
  return {skin,portrait,head:(ctx,id,stage)=>paint(ctx,layers(id,stage)),hat:ctx=>paint(ctx,napoleon)};
})();
