// Fælles kode til testene: starter en lokal server og en browser, og giver testene adgang til appens indre som window.T.
// index.html ændres ikke på disken; adgangen lægges ind, når siden sendes til browseren.
const http=require('http'), fs=require('fs'), path=require('path'), os=require('os');
const ROOT=path.join(__dirname,'..');
let chromium; try{ ({chromium}=require('playwright')); }catch(e){ console.log('FEJL Playwright mangler. Se afsnittet Test i README.md'); process.exit(1); }
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json'};
const INDRE='strip,addSample,start,stop,pause,ensureAudio,persist,buffers,renderAll,randomSong,remakePart,GENRES,PART,SCALES,partKey,makeLink,shareSong,setMode,cleanSong,lyde,gripFor,setView,setLane,sampSets';
const LEVENDE=['playing','ctx','live','P','nowIdx','pausedAt','sel'];
const HOOK=`window.T={${INDRE},${LEVENDE.map(x=>`get ${x}(){return ${x}}`).join(',')}};\n`;

exports.data=f=>fs.readFileSync(path.join(__dirname,'data',f),'utf8').trim();
// Sammenligner sange uden hensyn til rækkefølgen af felter og noder
exports.canon=x=>JSON.stringify(x,(k,v)=>Array.isArray(v)&&v[0]&&typeof v[0]==='object'&&'s' in v[0]?v.map(n=>[n.p,n.s,n.l,n.v,n.i].join()).sort():v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);

exports.run=async fn=>{
  const server=http.createServer((q,r)=>{ const f=path.join(ROOT,decodeURIComponent(q.url.split(/[?#]/)[0]));
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||!fs.statSync(f).isFile()){ r.writeHead(404); return r.end(); }
    r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url=`http://localhost:${server.address().port}/index.html`, tmp=fs.mkdtempSync(path.join(os.tmpdir(),'blokbeat-')), pages=[];
  const ok=(navn,v,mere='')=>{ console.log(v?'OK  ':'FEJL',navn,v?'':mere); if(!v) process.exitCode=1; };
  const open=async()=>{
    const c=await browser.newContext({viewport:{width:1400,height:1000},acceptDownloads:true,permissions:['microphone','clipboard-read','clipboard-write']}), p=await c.newPage();
    p.setDefaultTimeout(20000); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') p.errs.push(m.text()); });
    await p.addInitScript(()=>{ delete window.showDirectoryPicker; });   // filer skal ende som almindelige downloads
    await p.route('**/index.html',async r=>{ const res=await r.fetch(), t=await res.text(), k=t.lastIndexOf('</script>'); await r.fulfill({response:res,body:t.slice(0,k).replace(/\}\s*$/,m=>HOOK+m)+t.slice(k)}); });
    p.strip=()=>p.evaluate(()=>T.strip()); p.panels=()=>p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
    p.reopen=async()=>{ await p.reload(); await p.waitForTimeout(700); };
    p.save=async sel=>{ const d=p.waitForEvent('download'); await p.click(sel); const f=await d, to=path.join(tmp,`${Date.now()}${path.extname(f.suggestedFilename())}`); await f.saveAs(to); return {name:f.suggestedFilename(),path:to,data:fs.readFileSync(to)}; };
    p.paste=async(o,pre='BLOKBEAT1:')=>{ await p.panels(); await p.evaluate(()=>{ document.getElementById('code').hidden=false; }); await p.fill('#code',pre+Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64')); await p.click('#pasteCode'); await p.waitForTimeout(500); };
    p.random=async g=>{ await p.click('#rnd'); await p.click(`[data-g="${g}"]`); await p.waitForFunction(()=>T.playing); };
    pages.push(p); await p.goto(url); await p.waitForTimeout(600); return p; };
  const noErrors=(...tilladt)=>{ const e=pages.flatMap(p=>p.errs).filter(x=>!tilladt.some(re=>re.test(x))); ok('ingen fejl i konsollen',!e.length,e.join(' | ')); };
  let browser;
  try{ browser=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}); await fn({open,ok,url,noErrors}); }
  catch(e){ console.log('FEJL testen gik i stå:',e.stack); process.exitCode=1; }
  await browser?.close(); server.close(); server.closeAllConnections?.(); fs.rmSync(tmp,{recursive:true,force:true});
};
