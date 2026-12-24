// Mønstre og sangrækken: tilføj, træk, piletaster, Fortryd og hop under afspilning
const {run}=require('./harness');
run(async({open,ok,noErrors})=>{
  const p=await open(), sang=()=>p.evaluate(()=>T.P.song.join('')), blok=n=>`#song .chip:nth-child(${n})`, er=async(navn,x)=>{ const s=await sang(); ok(navn,s===x,s); }, træk=(a,b)=>p.dragAndDrop(a,b,{targetPosition:{x:4,y:15}});
  ok('Lav delen om er skjult i almindelige sange',!await p.isVisible('#redoPat'));
  await p.click('#newPat'); await p.fill('#patName','Omkvæd'); await p.selectOption('#pbars','4'); await p.click('#songAdd'); await er('nyt mønster tilføjet','AABAC'); ok('navnet vises i sangen',/Omkvæd/.test(await p.textContent('#song')));
  await træk('#pats [data-p=C]',blok(2)); await er('træk mønster ind','ACABAC'); await træk(blok(6),blok(1)); await er('flyt blok','CACABA');
  await p.focus(blok(1)+' .go'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await er('piletaster flytter','ACCABA'); await p.keyboard.press('Delete'); await er('Delete fjerner','ACABA');
  await p.click('#undo'); await er('Fortryd','ACCABA'); await p.click('#redo'); await er('Gendan','ACABA');
  await p.click(blok(4)+' .go'); ok('klik på blok viser mønstret',await p.evaluate(()=>T.P.cur==='B'&&!T.playing));
  await p.click('#mSong'); await p.click('#play'); await p.waitForTimeout(400); ok('sangen starter forfra',await p.evaluate(()=>T.nowIdx===0));
  await p.click(blok(4)+' .go'); await p.waitForTimeout(400); ok('klik under afspilning hopper',await p.evaluate(()=>T.nowIdx===3&&T.P.cur==='B'&&T.playing));
  await p.click(blok(1)+' button'); await p.waitForTimeout(400); ok('fjernes en tidligere blok, følger afspilningen med',await p.evaluate(()=>T.nowIdx===2&&T.P.cur==='B'));
  await p.click('#pause'); await p.click(blok(1)+' button'); await p.click('#pause'); await p.waitForTimeout(300); ok('også på pause',await p.evaluate(()=>T.nowIdx===1&&T.P.cur==='B'));
  await p.click('#pats [data-p=C]'); await p.waitForTimeout(500); ok('vælges et mønster under sangen, gentages det',await p.evaluate(()=>T.P.mode==='pattern'&&T.P.cur==='C'&&T.playing)); await p.click('#play');
  while(await p.locator('#song .chip').count()) await p.click('#song .chip button'); await p.click('#mSong'); ok('besked, når sangen er tom',/tom/i.test(await p.textContent('#toast')));
  await p.click('#songAdd'); await p.waitForTimeout(500); await p.reopen(); ok('gemmes i browseren',(await sang()).length===1&&await p.getAttribute('#mSong','aria-pressed')==='true');
  for(const b of [1280,390]){ await p.setViewportSize({width:b,height:800}); await p.waitForTimeout(150); ok(`siden kan ikke rulles sidelæns ved ${b} px`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)); }
  noErrors();
});
