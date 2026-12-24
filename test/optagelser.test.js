// Optagelser skal overleve genindlæsning, klip, Fortryd og flytning med projektfil. Browseren bruger en falsk mikrofon
const {run}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open(); await p.panels();
  await p.click('#recFree'); await p.waitForTimeout(1500); await p.click('#recFree'); await p.waitForTimeout(300); await p.click('#recLoop'); await p.waitForFunction(()=>T.P.samples.length===2); await p.waitForTimeout(600);
  const st=()=>p.evaluate(()=>JSON.stringify({ids:T.P.samples.map(s=>s.id),n:T.P.patterns.A.samples.length,mel:T.P.tracks.melody.inst,lyd:T.P.samples.map(s=>{ const b=T.buffers.get(s.id); return b&&b.length+'/'+b.sampleRate+'/'+b.getChannelData(0).reduce((a,x)=>a+x*x,0).toFixed(4); })}));
  let a=JSON.parse(await st()); ok('to optagelser lavet',a.ids.length===2&&a.n===1&&a.lyd.every(Boolean),JSON.stringify(a));
  await p.click('[data-a=mel]'); await p.waitForTimeout(600); a=await st(); await p.reopen(); ok('identiske efter genindlæsning, også som melodilyd',a===await st()&&/"mel":"sample:/.test(a),a);
  await p.panels(); await p.click('[data-a=trim]'); await p.waitForTimeout(600); a=await st(); await p.reopen(); ok('klippet lyd gemmes',a===await st());
  await p.panels(); const fil=await p.save('#xProj');
  await p.click('[data-a=del]'); await p.waitForTimeout(500); await p.click('#undo'); await p.waitForTimeout(500); await p.reopen(); ok('slet, fortryd og genindlæs',JSON.parse(await st()).ids.length===2);
  const q=await open(); await q.setInputFiles('#file',fil.path); await q.waitForTimeout(900); await q.reopen(); ok('projektfil i en anden browser',await q.evaluate(()=>T.P.samples.length===2&&T.P.samples.every(s=>T.buffers.has(s.id))));
  await p.evaluate(()=>T.lyde('readwrite',st=>st.put({sr:44100,ch:[new Float32Array(9)],at:1},'gammel'))); await p.reopen(); await p.waitForTimeout(300);
  ok('kun ubrugte, gamle lyde ryddes op',await p.evaluate(async()=>{ const k=await T.lyde('readonly',st=>st.getAllKeys()); return !k.includes('gammel')&&T.P.samples.every(s=>k.includes(s.id)); }));
  noErrors();
  await p.addInitScript(()=>{ IDBFactory.prototype.open=()=>{ throw new Error('lukket'); }; }); await p.reopen();
  ok('lager utilgængeligt: noder og lydvalg beholdes',await p.evaluate(()=>T.P.samples.length===2&&T.P.patterns.A.samples.length===1&&document.querySelectorAll('.tab').length===6));
});
