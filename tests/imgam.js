const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const R='/tmp/claude-0/am2171';
const M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/json'};
const root=path.resolve(R);const s=http.createServer((q,res)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=path.resolve(root,'.'+u);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':M[path.extname(f)]||'text/plain'});res.end(fs.readFileSync(f))});
s.listen(0,async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',deviceScaleFactor:3});const p=await c.newPage();
await p.goto('http://localhost:'+s.address().port+'/index.html');await p.waitForTimeout(400);
const rows=[];const grab=async t=>rows.push(...await p.evaluate(t=>[...document.querySelectorAll('img,svg')].filter(i=>i.getBoundingClientRect().width).map(i=>({t,k:i.tagName,src:(i.getAttribute('src')||'').slice(0,26),nat:i.naturalWidth||null,css:Math.round(i.getBoundingClientRect().width),sr:i.getAttribute('shape-rendering')})),t));
await grab('login');
await p.locator('#pwopt').evaluate(d=>d.open=true);await p.fill('#pw','Phrase-test-2026!');await p.fill('#pw2','Phrase-test-2026!');await p.click('#go');await p.waitForSelector('#rk');await p.check('#ok');await p.click('#next');await p.waitForSelector('nav');
for(const t of['home','clients','inv','ech','more']){await p.click('[data-tab='+t+']');await p.waitForTimeout(250);await grab(t)}
await p.click('[data-s=about],[data-s=apropos]').catch(()=>{});await grab('about');
const u=[...new Map(rows.filter(r=>r.k==='IMG'||r.css>60).map(r=>[r.k+r.src+r.css,r])).values()];
console.log(JSON.stringify(u.map(r=>({...r,low:r.nat&&r.nat<r.css*3}))));
await b.close();s.close()});
