# Regler for arbejde på Blokbeat

Gælder for alle, der ændrer Blokbeat – mennesker og AI-agenter. Hver regel er
godkendt af Niels.

Blokbeat er en musikmaskine i browseren. Den har sit eget repo, så den ikke
roder i Niels' politiske site-repo (`nkragbak/nkragbak.github.io`).
Derovre findes kun kortet på `projekter.html`, som linker hertil.

## 1. Opbygning

- Hele appen ligger i `index.html`: HTML, CSS og JS i én fil. Der er intet
  byggetrin og ingen afhængigheder, der skal installeres.
- `assets/` indeholder logo og skrifttype (Rubik, SIL Open Font License i
  `assets/OFL.txt`). Nye filer lægges også der.
- De elektroniske lyde laves med Web Audio i browseren. De akustiske
  instrumenter bruger samples i `assets/samples/` (FluidR3 GM, MIT-licens),
  som laves med `assets/samples/tools/render.py`. Tilføj ikke flere lydfiler,
  medmindre Niels beder om det.
- Den eneste eksterne afhængighed er lamejs til MP3, som hentes fra
  jsDelivr, første gang den bruges. Tilføj ikke flere uden at spørge.

## 2. Udseende og sprog

- Blokbeat har sin egen visuelle identitet, adskilt fra det politiske site.
  Lån ikke farver, komponenter eller CSS derfra.
- Brugerfladen er på dansk med låneord, hvor de er mere naturlige
  (fx "Keyboard", "Drums", "Mute"). Undgå tunge fordanskninger.
- Blokbeat er lavet til store skærme. Brug ikke tid på mobillayout. Små
  skærme får en pop-up i stedet. Touch skal dog virke i gitteret: træk
  ruller, kort tryk sætter en node, og hold og træk tegner.

## 3. Bagudkompatibilitet

Brugernes sange må ikke gå tabt. Bevar derfor:

- localStorage-nøglen `loopbox.v1` og `blokbeat.view`.
- Sangkoder med præfikset `BLOKBEAT1:`. Gamle koder med `LOOPBOX1:` skal
  stadig kunne indlæses.
- Delte links med `#sang1=`. Ændres formatet, så brug et nyt præfiks, og
  bliv ved med at kunne åbne de gamle.
- Projektfiler og sange fra tidligere versioner. Fx bliver noder uden
  lydfelt (`i`) tildelt sporets lyd, når sangen indlæses.
- Optagelser i browserens IndexedDB (`blokbeat.lyde`).

Sange udefra og fra browserens lager skal altid gennem `cleanSong()`, som kun
lader kendte felter med gyldige værdier komme med. Får sangen et nyt felt,
skal det tilføjes der, ellers går det tabt ved indlæsning.

Ændrer du sangens dataformat, skal gamle sange stadig kunne indlæses.

## 4. Test før commit

- Åbn appen i en browser via en lokal server (`python3 -m http.server`).
  Mikrofonen virker kun via `localhost` eller `https`.
- Kør `node test/run.js` (se README). Alle test skal bestå før en commit.
  Tilføj en test, når du tilføjer en funktion eller retter en fejl, og ret
  aldrig filerne i `test/data/`: de er sange fra tidligere versioner.
- Der må ikke være fejl i konsollen.
- Afprøv det, du har ændret, og tjek, at afspilning, Fortryd og eksport
  (WAV, MIDI) stadig virker, hvis din ændring kan påvirke dem.
- Beskriv i pull requesten, hvad du har testet, og om udseendet er ændret.

## 5. Arbejdsgang: pull requests

- En agent laver sine ændringer på en separat branch og opretter en pull
  request mod `main`. Beskrivelsen skrives på dansk.
- En agent pusher aldrig direkte til `main` på eget initiativ – et push til
  `main` udgiver Blokbeat (afsnit 6). Ved meget små ændringer må agenten
  spørge, om den skal merge direkte.
- En pull request merges først, når Niels har sagt god for det.
- Er en pull request merget, er dens branch færdig: nyt arbejde starter på
  en frisk branch fra `main`.
- Ud over `main` og de branches, der arbejdes på lige nu, beholdes kun de
  **to senest mergede** branches som backup. Kan agenten ikke selv slette
  en branch, giver den Niels navnene og kommandoen, fx
  `git push origin --delete <branch>`.

## 6. Udgivelse

GitHub Pages udgiver `main` (mappen `/`) på
https://nkragbak.github.io/Blokbeat/ ved hvert push. Der er ingen workflow.
