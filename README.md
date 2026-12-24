# Blokbeat

En enkel musikmaskine i browseren. Klik trommer, bas, akkorder og melodi ind på et farvet gitter, optag din egen stemme over loopet, og eksportér som WAV, MP3, stems eller MIDI.

**Prøv den:** https://nkragbak.github.io/Blokbeat/

Blokbeat er en tidlig prototype af [Niels Kragbak](https://nkragbak.github.io/projekter.html).

## Sådan er den bygget

- Hele appen ligger i `index.html`, og der er intet byggetrin.
- De elektroniske lyde laves med Web Audio i browseren. De akustiske instrumenter bruger samples i `assets/samples/` ([MIT](assets/samples/LICENSE.txt)).
- `assets/` indeholder logoet og skrifttypen Rubik ([SIL Open Font License](assets/OFL.txt)).
- MP3-eksport henter [lamejs](https://github.com/zhuker/lamejs) fra jsDelivr, første gang den bruges.
- **Del sang** lægger hele sangen (uden optagelser) i linket efter `#`, så intet bliver sendt til en server.
- Sange gemmes i browserens localStorage. Optagede lyde gemmes i browserens IndexedDB og følger med i projektfiler.

## Test

Testene ligger i `test/` og åbner appen i en rigtig browser (Chromium via Playwright). De skal bruge Node og en engangsinstallation, som ikke bliver en del af projektet:

```bash
npm install --no-save --no-package-lock playwright && npx playwright install chromium
```

Kør dem alle (ca. et minut):

```bash
node test/run.js
```

Eller kun nogle af dem, fx:

```bash
node test/run.js deling sange
```

`test/data/` indeholder sange og links fra tidligere versioner. De må ikke laves om, for de viser, at brugernes gamle sange stadig kan åbnes. MP3-eksport og lyden af musikken bliver ikke testet.

## Udgivelse

Siden udgives med GitHub Pages fra `main`-branchen (Settings → Pages → Deploy from a branch → `main` / `(root)`).

Kør den lokalt med en simpel webserver, fx:

```bash
python3 -m http.server
```

Åbn derefter http://localhost:8000/. Mikrofonen virker kun via `localhost` eller `https`.
