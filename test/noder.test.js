// Toneart, guitargreb, genveje og MIDI-import
const {run}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open();
  const r=await p.evaluate(()=>{ const el=document.getElementById('root'), sæt=v=>{ el.value=v; el.onchange({target:el}); }, noder=()=>Object.fromEntries(['bass','keys','melody'].map(t=>[t,T.P.patterns.A[t].map(n=>n.p)])), fejl=[], før=T.strip(), o=noder(), r0=T.P.root, grænse={bass:[33,57],keys:[48,79],melody:[60,91]};
    for(let v=0;v<12;v++){ if(v===r0) continue; sæt(v); const x=noder(); for(const t in o) if(!x[t].every((q,i)=>((q-o[t][i]-(v-r0))%12+12)%12===0&&q>=grænse[t][0]&&q<=grænse[t][1])) fejl.push([v,t]); document.getElementById('undo').click(); if(T.strip()!==før) fejl.push(['fortryd',v]); }
    T.P.scale='chrom'; const c=JSON.stringify(noder()); sæt((r0+5)%12); return {fejl,krom:c===JSON.stringify(noder())}; });
  ok('ny toneart: toner og Fortryd er rigtige',!r.fejl.length,JSON.stringify(r.fejl)); ok('kromatisk skala flyttes ikke',r.krom);
  const g=await p.evaluate(()=>{ const typer={dur:[0,4,7],mol:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus4:[0,5,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],6:[0,4,7,9]}, fejl=[];
    for(const k in typer) for(let r=48;r+typer[k].at(-1)<=79;r++) for(let inv=0;inv<typer[k].length;inv++){ const ps=typer[k].map((x,i)=>r+x+(i<inv?12:0)), lav=Math.min(...ps); if(Math.max(...ps)>79) continue; const g=T.gripFor(ps);
      if(!g||g[0]%12!==lav%12||g.length<4||Math.max(...g)>79||g.some((x,i)=>i&&x<g[i-1])||ps.some(x=>!g.some(y=>y%12===x%12)&&!(ps.length>3&&x%12===(lav+7)%12))) fejl.push(`${k} ${ps}: ${g}`); } return fejl; });
  ok('guitargreb har akkordens toner og rigtig bas',!g.length,g.join('  '));
  ok('genvejstaster vælger spor',await p.evaluate(()=>{ const tast=n=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:n,code:'Digit'+n,bubbles:true})); tast('6'); const a=T.sel; T.setView('stack'); T.setLane('melody','closed'); tast('5'); return a==='samples'&&T.sel==='melody'&&!document.querySelector('.tabw.closed'); }));
  const vlq=v=>{ const o=[v&127]; while(v>>=7) o.unshift((v&127)|128); return o; };
  const midi=n=>{ const ev=[]; for(let i=0;i<n;i++) ev.push(0,0x90,60,100,...vlq(1920),0x80,60,0); ev.push(0,255,47,0); return Buffer.from([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,...[24,16,8,0].map(s=>(ev.length>>s)&255),...ev]); };
  for(const n of [3,64,300]){ await p.setInputFiles('#file',{name:'m.mid',mimeType:'audio/midi',buffer:midi(n)}); await p.waitForTimeout(300); const c=await p.evaluate(()=>Object.values(T.P.patterns).reduce((a,x)=>a+x.melody.length,0)); ok(`MIDI-fil med ${n} takter`,c===Math.min(n,256),c); }
  noErrors();
});
