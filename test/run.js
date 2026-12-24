// Kører alle test-filer (eller dem, der nævnes: node test/run.js deling sange), højst tre ad gangen.
const {spawn}=require('child_process'), fs=require('fs'), path=require('path');
const alle=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')).map(f=>f.slice(0,-8)), valgt=process.argv.slice(2), forkert=valgt.filter(x=>!alle.includes(x));
if(forkert.length){ console.log(`Ukendt test: ${forkert.join(', ')}. Vælg mellem: ${alle.join(', ')}`); process.exit(1); }
const kø=valgt.length?valgt:alle; let fejl=0, antal=0;
const kør=navn=>new Promise(r=>{ let ud=''; const c=spawn(process.execPath,[path.join(__dirname,navn+'.test.js')]), t=setTimeout(()=>{ ud+='FEJL tog over 90 sekunder\n'; c.kill(); },90000);
  c.stdout.on('data',d=>ud+=d); c.stderr.on('data',d=>ud+=d);
  c.on('close',kode=>{ clearTimeout(t); const n=(ud.match(/^OK  /gm)||[]).length; antal+=n; const dårlig=kode!==0||!n; if(dårlig) fejl++; console.log(`${dårlig?'FEJL':'OK  '} ${navn} (${n} bestået)`); if(dårlig) console.log(ud.replace(/^/gm,'     ')); r(); }); });
const arbejder=async()=>{ while(kø.length) await kør(kø.shift()); };
Promise.all([1,2,3].map(arbejder)).then(()=>{ console.log(fejl?`\n${fejl} testfil(er) fejlede`:`\nAlle ${antal} kontroller bestod`); process.exitCode=fejl?1:0; });
