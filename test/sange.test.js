// Gamle sange skal kunne åbnes, og sange udefra må hverken køre kode eller ødelægge noget
const {run,data,canon}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open(), start=await p.strip(), gammel=JSON.parse(data('gammel-sang.json'));
  await p.paste(gammel); ok('sang fra en tidligere version er uændret',canon(JSON.parse(await p.strip()))===canon(gammel));
  const ældst=JSON.parse(JSON.stringify(gammel)); for(const pt of Object.values(ældst.patterns)){ delete pt.keys2; for(const t in pt) pt[t].forEach(n=>delete n.i); } delete ældst.tracks.keys2; delete ældst.pbars; delete ældst.pnames;
  await p.paste(ældst,'LOOPBOX1:'); ok('LOOPBOX1-kode: manglende felter udfyldes',await p.evaluate(()=>T.P.patterns.A.keys2.length===0&&T.P.patterns.A.bass.every(n=>n.i)&&!!T.P.tracks.keys2));

  const h='"><img src=x onerror="window.HACK=1">', ond=JSON.parse(start);
  Object.assign(ond,{cur:h,song:[h,'A'],pnames:{A:h},name:h,scale:'__proto__',genre:'__proto__',bpm:h,pbars:{A:h},samples:[{id:h,name:h},{id:'s1',name:h}]});
  ond.patterns[h]=ond.patterns.A; ond.tracks.bass.vol=h; ond.tracks.bass.inst='sample:'+h; ond.patterns.A.drums.push({p:h,s:h},{p:99,s:0},null); ond.patterns.A.bass[0].i=h;
  const ren=()=>p.evaluate(()=>!window.HACK&&!document.querySelector('main img')&&!T.P.genre);
  await p.paste(ond); await p.waitForTimeout(400); ok('ondsindet sangkode kører ikke',await ren());
  await p.setInputFiles('#file',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ond))}); await p.waitForTimeout(900); ok('ondsindet projektfil kører ikke',await ren());
  await p.reopen(); ok('heller ikke efter genindlæsning',await ren()&&await p.locator('.tab').count()===6);

  let ændret=0; for(const x of ['null','[]','{"v":1}','{"v":1,"patterns":{}}','ikke json','{"v":2,"patterns":{"A":{}}}']){ const før=await p.strip(); await p.paste(x); if(før!==await p.strip()) ændret++; }
  ok('defekte koder ændrer ikke den åbne sang',!ændret);
  for(const x of [{v:1,patterns:{A:{}}},{v:1,patterns:{A:{drums:5}},tracks:null,song:7,samples:{}}]) await p.paste(x);
  ok('mangelfulde sange kan åbnes',await p.locator('.tab').count()===6);
  await p.waitForTimeout(500); await p.evaluate(()=>localStorage.setItem('loopbox.v1','{"v":1,"patterns":')); await p.reopen();
  ok('beskadiget gemt sang: appen starter, og kopien er bevaret',await p.locator('.tab').count()===6&&await p.evaluate(()=>localStorage.getItem('loopbox.v1.defekt')==='{"v":1,"patterns":'));
  await p.waitForTimeout(4500); noErrors();   // venter på eventuelle forsinkede fejl
});
