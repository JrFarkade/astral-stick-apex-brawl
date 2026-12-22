const {chromium}=require('playwright');(async()=>{const url=process.env.GAME_URL||"http://127.0.0.1:8081/",label=process.argv[2]||'after',dir='reference-review/visual-pass/'+label+'/';const fs=require('fs');fs.mkdirSync(dir,{recursive:true});const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.error(e.message));
await p.addInitScript(()=>{let q=[],t=performance.now();window.requestAnimationFrame=f=>q.push(f);window.stepReview=()=>{t+=50;q.splice(0).forEach(f=>f(t))}});await p.goto(url);await p.evaluate(()=>{window.stepReview();document.querySelector('[data-mode=training]').click();window.stepReview()});
const sheet=await p.evaluate(async label=>{
 const ids=['luffy','zoro','shanks','law','crocodile','doffy','ace','blackbeard','garp','kaido','bigmom','mihawk','rocks'];
 const orig=Renderer.drawPreview;let seen;Renderer.drawPreview=(el,d,...rest)=>{if(el.id==='canvas-preview-p1') seen=d.id;return orig(el,d,...rest)};
 const root=document.createElement('section');root.style='width:1220px;background:#0d1420;color:#f5f5f0;font:16px Arial;padding:22px;box-sizing:border-box;position:fixed;top:0;left:0;z-index:999999;text-align:left';
 root.innerHTML='<b style="font:700 24px Arial">Astral Stick &nbsp; / &nbsp; Selection · '+label+'</b><div style="font:15px Arial;color:#9ec0d5;margin:8px 0 16px">Benchmarks on the top row &nbsp; &middot; &nbsp; Base forms &nbsp; &middot; &nbsp; Live 220 &times; 220 previews and roster SVGs</div>';
 let row;const next=()=>{row=document.createElement('div');row.style='display:flex;gap:12px;margin:10px 0';root.append(row)};
 for(let i=0;i<ids.length;i++){
  if([0,3,8].includes(i))next();
  const id=ids[i], card=document.querySelector('.roster-card[data-id="'+id+'"]');card.click();card.click();
  for(let j=0;j<22;j++)window.stepReview();if(seen!==id)throw Error(id+" vs "+seen);const c=document.createElement('canvas');c.width=c.height=220;c.getContext('2d').drawImage(document.querySelector('#canvas-preview-p1'),0,0);
  const cell=document.createElement('div');cell.style='background:#1b293d;width:224px;border-radius:6px;display:flex;flex-direction:column;align-items:center;padding:0 0 8px';
  const lab=document.createElement('div');lab.style='display:flex;align-items:center;gap:10px;font:600 14px Arial;text-transform:none;letter-spacing:0';
  const icon=card.querySelector('svg').cloneNode(true);icon.style='width:40px;height:40px';lab.append(icon,document.createTextNode(CharacterRegistry.getById(id).name));cell.append(c,lab);row.append(cell)
 }
 document.body.append(root);return root.getBoundingClientRect().height;
},label);await p.setViewportSize({width:1440,height:Math.ceil(sheet)+20});await p.screenshot({path:dir+'selection.png',clip:{x:0,y:0,width:1220,height:Math.ceil(sheet)}});console.log(sheet);await p.evaluate(()=>document.querySelector('body>section:last-child').remove());await p.setViewportSize({width:1280,height:720});
const ids=['law','crocodile','doffy','ace','blackbeard','garp','kaido','bigmom','mihawk','rocks'];
for(const id of ids){
 await p.evaluate(id=>{const card=document.querySelector('.roster-card[data-id="'+id+'"]');card.click();card.click();for(let i=0;i<20;i++)stepReview()},id);
 await p.screenshot({path:dir+id+'-select.png'});
}
await p.evaluate(()=>{document.querySelector('#btn-start-match').click();document.querySelector('#btn-wait-start').click();for(let i=0;i<50;i++)stepReview()});await p.waitForTimeout(1700);await p.locator("#screen-waiting").waitFor({state:"hidden"});
for(let i=0;i<ids.length;i+=2){
 await p.reload();await p.evaluate(pair=>{
 const click=s=>document.querySelector(s).click();
 stepReview();click('[data-mode=versus]');for(const id of pair)click('.roster-card[data-id="'+id+'"]');
 click('#btn-start-match');click('#btn-wait-start');
 const w=GameEngine.getWorld();w.phase='fighting';
 if(w.fighters.map(f=>f.def.id).join()!==pair.join())throw Error("selection mismatch");
 w.fighters[0].x=485;w.fighters[1].x=795;for(let i=0;i<20;i++)stepReview()
 },ids.slice(i,i+2));
 await p.waitForTimeout(1320);
 await p.screenshot({path:dir+ids[i]+'-duel.png'});
}
console.log(label+' captured')
}finally{await b.close()}})()
