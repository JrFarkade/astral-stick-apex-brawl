// Build comparison sheets from unedited browser captures. No reference art is shipped.
const fs=require("node:fs");
const {chromium}=require("playwright");
const ids=["law","crocodile","doffy","ace","blackbeard","garp","kaido","bigmom","mihawk","rocks"];
const names=["Trafalgar Law","Sir Crocodile","Donquixote Doflamingo","Portgas D. Ace","Marshall D. Teach","Monkey D. Garp","Kaido","Charlotte Linlin","Dracule Mihawk","Rocks D. Xebec"];
const dir="reference-review/visual-pass/";
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage();
 const sheet=async(file,images,w,h,labels,rects)=>{
 const data=await p.evaluate(async({images,w,h,labels,rects})=>{
 const out=Object.assign(document.createElement("canvas"),{width:w,height:h}),c=out.getContext("2d");
 c.fillStyle="#0d1420";c.fillRect(0,0,w,h);
 const src=await Promise.all(images.map(async s=>{const im=new Image();im.src=s;await im.decode();return im}));
 for(const [i,...coords] of rects)c.drawImage(src[i],...coords);
 for(const [s,x,y,size,color] of labels){c.fillStyle=color||"#f6f9ff";c.font="bold "+size+"px Arial";c.fillText(s,x,y)}
 return out.toDataURL()
 },{images:images.map(f=>'data:image/png;base64,'+fs.readFileSync(dir+f+'.png').toString('base64')),w,h,labels,rects});
 fs.writeFileSync(dir+file+'.png',Buffer.from(data.split(',')[1],'base64'))
 };
 const labels=[],rects=[],poses=[],mosaic=[];
 for(let i=0;i<10;i++){
   const x=12+(i%2)*465,y=18+Math.floor(i/2)*257;
   labels.push([names[i],x+4,y+6,17],["BEFORE",x+6,y+30,12,"#b1bed0"],["AFTER",x+230,y+30,12,"#63ebc8"]);
   for(const k of [0,1])rects.push([k,24+(i%5)*236,i<5?369:647,220,202,x+k*225,y+36,220,202]);
   poses.push([i,0,0,1440,1000,i%2*650,Math.floor(i/2)*450,648,450]);
   mosaic.push([i,i%2*480,Math.floor(i/2)*270,480,270]);
 }
 await sheet("comparison",["before/selection","after/selection"],943,1290,labels,rects);
 await sheet("ultimates",ids.map(id=>"poses/"+id+"-ultimate"),960,1350,[],mosaic);
 await sheet("motion",ids.map(id=>"poses/"+id),1300,2250,[],poses);
 const link=(src,caption)=>'<a href="'+src+'.png"><img loading="lazy" src="'+src+'.png" alt="'+caption+'">'+caption+'</a>';
 fs.writeFileSync(dir+"index.html",'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Astral Stick | Fighter review</title><style>body{background:#0d1420;color:white;max-width:1280px;margin:auto;padding:24px;font:16px system-ui}a{color:#82e9da;text-decoration:none}img{display:block;width:100%;margin:10px 0}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(410px,100%),1fr));gap:14px}h2{border-top:1px solid #345;margin-top:42px;padding-top:20px}</style><h1>Astral Stick &nbsp; / &nbsp; Fighter review</h1><p>Local Chrome captures. Open any image at full size. Pose sheets use staged battle states. Ultimate frames come from keyboard input.</p><nav>'+names.map((s,i)=>'<a href="#'+ids[i]+'">'+s+'</a>').join(' · ')+'</nav><section>'+link("before/selection","Before · benchmark row at top")+link("after/selection","After · benchmark row at top")+'</section>'+ids.map((id,i)=>'<h2 id="'+id+'">'+names[i]+'</h2><section>'+link("before/"+id+"-select","Before · picker")+link("after/"+id+"-select","After · picker")+link("before/"+ids[i-i%2]+"-duel","Before · versus")+link("after/"+ids[i-i%2]+"-duel","After · versus")+link("poses/"+id,"Both facings · staged poses")+link("poses/"+id+"-ultimate","Live ultimate")+'</section>').join(''));
 }finally{await b.close()}
})();
