const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/json'};
function serve(R){const root=path.resolve(R);return new Promise(r=>{const s=http.createServer((q,res)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=path.resolve(root,'.'+u);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':M[path.extname(f)]||'text/plain'});res.end(fs.readFileSync(f))});s.listen(0,()=>r(s))})}
(async()=>{const b=await chromium.launch();
const cs=await serve('/tmp/claude-0/cm1914');const c=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block',deviceScaleFactor:3});
await c.addInitScript(()=>{localStorage.setItem('coach-masse-v1',JSON.stringify({profile:{onboarded:true,days:[0,1,2,3,4,5,6]}}))});
const p=await c.newPage();await p.goto('http://localhost:'+cs.address().port+'/index.html?intro');await p.waitForTimeout(300);
const rows=[];
for(const t of['today','train','track','more','manuel']){await p.evaluate(x=>window.__coach.setTab(x),t);await p.waitForTimeout(200);rows.push(...await p.evaluate(t=>[...document.querySelectorAll('img')].filter(i=>i.getBoundingClientRect().width).map(i=>({t,src:i.getAttribute('src').slice(0,30),nat:i.naturalWidth,css:Math.round(i.getBoundingClientRect().width),need:Math.round(i.getBoundingClientRect().width*3)})),t))}
console.log('COACH',JSON.stringify([...new Map(rows.map(r=>[r.src+r.css,r])).values()]));
console.log('svg/canvas',JSON.stringify(await p.evaluate(()=>({svg:document.querySelectorAll('svg').length,canvas:document.querySelectorAll('canvas').length}))));
await b.close();cs.close()})();
