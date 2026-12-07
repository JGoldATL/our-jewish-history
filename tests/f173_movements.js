// F-173 on Movements (3.7.2): with a card open, the map draws only that card's own arrows; View all routes still draws every arrow.
// Run: python3 -m http.server 8778 &  then  NODE_PATH=$(npm root -g) node tests/f173_movements.js   (headless Chromium; not a real phone)
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:8778/';let bad=0;const ck=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++;};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'movements.html?overlay=0');await p.waitForTimeout(2500);
 const r=await p.evaluate(async()=>{const out={n:0,bad:[],multi:0};const keys=[...MV.events.keys()];
  for(const k of keys){MV.selectEvent(k);await new Promise(r=>setTimeout(r,20));
   const own=new Set([...MV.routes].filter(x=>x.ev===k).map(x=>x.id));
   const ids=[...document.querySelectorAll('#svg [data-id], svg [data-id]')].map(e=>e.getAttribute('data-id'));
   out.n++;if(ids.some(id=>!own.has(id)))out.bad.push(k);
   if(ids.length>1)out.multi++;}
  return out;});
 ck(r.n>10,'checked '+r.n+' cards');
 ck(r.bad.length===0,'every drawn arrow belongs to the open card (offenders: '+r.bad.slice(0,5).join(',')+')');
 ck(errs.length===0,'no page errors '+JSON.stringify(errs));
 await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0);})();
