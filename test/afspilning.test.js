// Afspil, Pause, Stop og eksport. Lytter på den rigtige lyd ud af mixeren
const {run}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open();
  const r=await p.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), ud={}, a=T.P.patterns.A; for(const k in a) a[k]=[]; a.keys=[60,64,67].map(q=>({p:q,s:0,l:32,v:2,i:'organ'}));
    T.ensureAudio(); const an=T.ctx.createAnalyser(), d=new Float32Array(2048); T.live.master.connect(an); const rms=()=>{ an.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/d.length); };
    for(const f of ['stop','pause']){ T.start(); await w(700); const før=rms(); T[f](); await w(1900); ud[f]=[før,rms()]; } T.start(); await w(500); ud.igen=rms(); T.stop(); return ud; });
  ok('Stop får lange toner til at tie',r.stop[0]>.05&&r.stop[1]<.002,r.stop); ok('Pause gør det samme',r.pause[0]>.05&&r.pause[1]<.002,r.pause); ok('der kan spilles igen',r.igen>.05,r.igen);
  await p.click('#play'); await p.waitForTimeout(900); await p.click('#pause'); await p.click('#pause'); await p.waitForTimeout(300); ok('Fortsæt efter Pause',await p.evaluate(()=>T.playing)); await p.click('#play');
  await p.panels(); const wav=(await p.save('#xWav')).data, mid=(await p.save('#xMidi')).data, zip=(await p.save('#xStems')).data;
  let top=0; for(let i=44;i+1<wav.length;i+=2) top=Math.max(top,Math.abs(wav.readInt16LE(i))); ok('WAV har lyd i sig',wav.toString('latin1',0,4)==='RIFF'&&top>1500,top);
  ok('MIDI',mid.toString('latin1',0,4)==='MThd'&&mid.length>50); ok('stems',zip.toString('latin1',0,2)==='PK'&&zip.length>10000);

  // Samples, der ikke kan hentes: der spørges, før der eksporteres med erstatningslyde
  const q=await open(); let lukket=true, svar=false, besked='', filer=0; await q.route('**/assets/samples/**',r=>lukket?r.abort():r.continue()); await q.reopen(); await q.panels();
  q.on('download',()=>filer++); q.on('dialog',d=>{ besked=d.message(); svar?d.accept():d.dismiss(); });
  await q.click('#xWav'); await q.waitForTimeout(700); ok('manglende samples: spørger, og nej annullerer',/Marimba/.test(besked)&&!filer,besked);
  svar=true; await q.click('#xWav'); await q.waitForTimeout(3500); ok('ja eksporterer',filer===1);
  lukket=false; besked=''; await q.click('#xWav'); await q.waitForTimeout(3500); ok('når nettet er tilbage, hentes de uden spørgsmål',filer===2&&!besked&&await q.evaluate(()=>T.sampSets.get('marimba').ready));
  noErrors(/ERR_FAILED/);
});
