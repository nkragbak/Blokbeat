// Tilfældig sang og Lav delen om. Musikken kan ikke bedømmes her, men reglerne bag den kan
const {run}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open();
  const r=await p.evaluate(()=>{ const fejl={}, B=x=>{ fejl[x]=(fejl[x]||0)+1; }, område={bass:[33,57],keys:[48,79],keys2:[48,79],melody:[60,91]}, set=new Set(), løft={};
    const tjek=(navn,pt,o,n)=>{ const sc=T.SCALES[o.scale][1]; for(const t in pt){ const før=new Set(); for(const x of pt[t]){
          if(x.s<0||x.s+x.l>n||x.l<1||!Number.isInteger(x.s+x.l+x.p)) B(`${navn}: ${t} uden for mønstret`); const k=x.p+'/'+x.s; if(før.has(k)) B(`${navn}: ${t} dobbelt node`); før.add(k);
          if(område[t]&&(x.p<område[t][0]||x.p>område[t][1])) B(`${navn}: ${t} uden for toneområdet`); if(område[t]&&!sc.includes(((x.p-o.root)%12+12)%12)) B(`${navn}: ${t} uden for skalaen`); }
        if(t==='bass'||t==='melody'){ const a=[...pt[t]].sort((a,b)=>a.s-b.s); a.forEach((x,i)=>{ if(a[i+1]&&x.s+x.l>a[i+1].s) B(`${navn}: ${t} overlapper`); }); } } };
    const mål=(o,re)=>{ const id=Object.keys(o.pnames).find(k=>re.test(o.pnames[k])), pt=o.patterns[id]; return {høj:pt.melody.reduce((a,x)=>a+x.p,0)/pt.melody.length,antal:Object.values(pt).reduce((a,x)=>a+x.length,0)}; };
    for(const g in T.GENRES){ løft[g]={høj:0,flere:0}; for(let i=0;i<200;i++){ const o=T.randomSong(g), c=T.cleanSong(o); if(JSON.stringify([c.patterns,c.song,c.genre])!==JSON.stringify([o.patterns,o.song,g])) B(g+': cleanSong ændrer sangen'); set.add(JSON.stringify(o.patterns));
        for(const id in o.patterns) tjek(g,o.patterns[id],o,o.pbars[id]*16); const v=mål(o,/^(Vers|Build)$/), k=mål(o,/^(Omkvæd|Drop)$/); løft[g].høj+=k.høj>v.høj; løft[g].flere+=k.antal>v.antal; } }
    // Lav delen om, i alle skalaer, længder og dele
    const navne=[...Object.values(T.PART).map(x=>x[0]),'Mit stykke']; for(const g in T.GENRES) for(const scale in T.SCALES) for(const b of [1,2,4,8,16,32]) for(const navn of navne){
      const o=T.cleanSong(T.randomSong(g)); Object.assign(T.P,o,{scale,root:Math.floor(Math.random()*12),cur:'B'}); T.P.pnames.B=navn; T.P.pbars.B=b; const lyde=[...new Set(T.P.patterns.B.bass.map(n=>n.i))].join(), rest=JSON.stringify({...T.P,patterns:{...T.P.patterns,B:0}});
      T.remakePart(); if(rest!==JSON.stringify({...T.P,patterns:{...T.P.patterns,B:0}})) B('om: resten af sangen er ændret'); tjek('om '+scale,T.P.patterns.B,T.P,b*16); if(!T.P.patterns.B.keys.length) B('om: ingen akkorder'); if(T.P.patterns.B.bass.some(n=>n.i!==lyde)) B('om: ny baslyd'); }
    return {fejl,ens:1000-set.size,løft,navne:['Omkvæd 2','chorus','Bridge','INTRO','Noget',undefined].map(T.partKey).join()}; });
  ok('1.000 sange og 2.100 omlavede dele følger reglerne',!Object.keys(r.fejl).length,JSON.stringify(r.fejl)); ok('ingen sange er ens',!r.ens,r.ens);
  ok('omkvædet er fyldigere end verset og oftest højere',Object.values(r.løft).every(x=>x.flere===200&&x.høj>170),JSON.stringify(r.løft)); ok('delens type findes ud fra navnet',r.navne==='kor,kor,bro,intro,vers,vers',r.navne);

  await p.reopen(); const egen=await p.strip(); await p.click('#rnd'); await p.keyboard.press('Escape'); ok('Annullér ændrer intet',egen===await p.strip());
  await p.random('hiphop'); await p.waitForTimeout(300); ok('hele sangen spiller',await p.evaluate(()=>T.P.mode==='song'&&T.nowIdx===0)); await p.random(''); await p.click('#play');
  await p.click('#undo'); await p.click('#undo'); ok('Fortryd to gange giver egen sang',egen===await p.strip());

  await p.random('pop'); await p.click('#play'); await p.evaluate(()=>{ const b=T.ctx.createBuffer(1,4410,44100); T.addSample(b,'stemme'); T.P.patterns.B.samples.push({p:T.P.samples[0].id,s:0,l:4,v:1}); }); await p.click('#pats [data-p=B]'); await p.fill('#patName','Vers'); const a=await p.strip();
  await p.click('#redoPat'); await p.waitForTimeout(300); const før=JSON.parse(a), nu=JSON.parse(await p.strip()), J=JSON.stringify;
  ok('Lav delen om: verset er nyt, og resten er som før',J(før.patterns.B)!==J(nu.patterns.B)&&Object.keys(før.patterns).every(k=>k==='B'||J(før.patterns[k])===J(nu.patterns[k]))&&['song','root','scale','bpm','tracks','pbars','pnames'].every(k=>J(før[k])===J(nu[k])));
  ok('egne lyde i delen beholdes',J(før.patterns.B.samples)===J(nu.patterns.B.samples)&&nu.patterns.B.samples.length===1); ok('den nye del spiller i ring',await p.evaluate(()=>T.playing&&T.P.mode==='pattern'&&T.P.cur==='B'));
  await p.click('#redoPat'); await p.click('#play'); await p.click('#undo'); await p.click('#undo'); ok('Fortryd to gange giver det gamle vers',a===await p.strip());
  await p.waitForTimeout(500); await p.reopen(); ok('knappen er der stadig efter genindlæsning',await p.isVisible('#redoPat'));
  await p.click('#mSong'); await p.click('#play'); await p.waitForTimeout(300); await p.click('#pause'); await p.click('#redoPat'); ok('på pause forbliver sangen på pause',await p.evaluate(()=>!T.playing&&T.pausedAt!==null&&T.P.mode==='song'));
  await p.screenshot({path:process.env.SKUD||'/dev/null',type:'png'}); noErrors();
});
