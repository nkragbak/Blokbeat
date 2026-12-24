// Del sang: linket giver samme sang, beskytter modtagerens egen sang og kan ikke misbruges
const zlib=require('zlib'), {run,data,canon}=require('./harness');
run(async({open,ok,url,noErrors})=>{
  const gå=async(p,u)=>{ await p.goto('about:blank'); await p.goto(u); await p.waitForTimeout(700); }, sang=p=>p.evaluate(()=>T.shareSong());
  const g=await open(); await gå(g,url+data('link-sang1.txt')); ok('link fra en tidligere version giver samme sang',canon(await sang(g))===canon(JSON.parse(data('link-sang1.json'))));

  const p=await open(); await p.random('pop'); await p.click('#play'); await p.evaluate(()=>{ const e=document.getElementById('songName'); e.value='Æblegrød 🎵'; e.oninput({target:e}); });
  await p.click('#share'); await p.click('#shCopy'); const link=await p.evaluate(()=>navigator.clipboard.readText()), min=await sang(p); ok('linket er kopieret, og vinduet er lukket',link.startsWith(url+'#sang1=')&&!await p.isVisible('#sharing')); ok('linket er til at sende (under 4.000 tegn)',link.length<4000,link.length);
  const q=await open(); await gå(q,link); ok('ny modtager får samme sang uden spørgsmål',canon(await sang(q))===canon(min)&&!await q.isVisible('#shared')); ok('linket er fjernet fra adressen',!q.url().includes('#'));
  await q.click('#clear'); await q.waitForTimeout(400); const ændret=await q.strip(); await q.reopen(); ok('modtagerens ændringer overlever genindlæsning',ændret===await q.strip());

  const r=await open(); await r.click('#clearAll'); await r.evaluate(()=>{ const e=document.getElementById('songName'); e.value='Min'; e.oninput({target:e}); }); await r.waitForTimeout(500); const egen=await r.strip();
  await gå(r,link); ok('har man selv en sang, spørges der',await r.isVisible('#shared')); await r.keyboard.press('Space'); ok('mellemrum vælger det sikre: behold min sang',egen===await r.strip()&&!await r.isVisible('#shared')&&!await r.evaluate(()=>T.playing));
  await r.evaluate(h=>{ location.hash=h; },link.split('#')[1]); await r.waitForSelector('#shared[open]'); const fil=await r.save('#sdSave'); await r.waitForTimeout(400); ok('gem min sang, og åbn',JSON.parse(fil.data).name==='Min'&&await r.evaluate(()=>T.P.name)==='Æblegrød 🎵',fil.name);
  await r.click('#undo'); ok('Fortryd giver egen sang og navn tilbage',egen===await r.strip()); await r.click('#redo'); ok('Gendan',await r.evaluate(()=>T.P.name)==='Æblegrød 🎵');

  const pak=o=>url+'#sang1='+zlib.deflateRawSync(Buffer.from(typeof o==='string'?o:JSON.stringify(o))).toString('base64url'); let slemme=0;
  for(const u of [link.slice(0,-40),link.slice(0,900),url+'#sang1=',url+'#sang1=%%%',pak('[]'),pak('"'+'a'.repeat(3e7)+'"')]){ const før=await r.strip(); await gå(r,u); if(await r.isVisible('#shared')||før!==await r.strip()) slemme++; } ok('ødelagte og alt for store links ændrer intet',!slemme,slemme);
  const h='"><img src=x onerror="window.HACK=1">', s=await open(); await gå(s,pak({v:1,name:h,patterns:{A:{drums:[0,0,1,1,0,h,h,h,h,h]},[h]:{}},lyd:[h],pnames:{A:h},song:['A',h]}));
  ok('ondsindet link kører ikke',await s.evaluate(()=>!window.HACK&&T.P.patterns.A.drums.length===1&&T.P.song.join()==='A')); noErrors();
});
