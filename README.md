# Lebenshoroskop

Statische Seite mit berechnetem Geburtshimmel, interaktiver Himmelskarte und ausführlichen Texten.

- Texte: `src/content.html`, `src/texte.py` (dort steht auch der Vorname)
- `python build_data.py` berechnet die Himmelsdaten (pyswisseph, numpy, pillow, fonttools; `ephe/seas_18.se1` aus dem Repo aloistr/swisseph)
- `python build.py` baut `site/index.html`
- `node test.cjs <url> <ausgabeordner>` prüft die Seite im Browser (Playwright)
- Veröffentlichen: `git subtree push --prefix site origin gh-pages`

Mondkarte: NASA Scientific Visualization Studio. Schriften: Grenze Gotisch, Literata (OFL).
