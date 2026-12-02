# GenHup — desktop app (Python)

Parehong generator ng web version, pero native window at hindi na kailangan ng
browser. Pareho rin ang pinagkukunan ng mga linya: `data/templates.json`.

## Pagpapatakbo

```powershell
pip install -r python/requirements.txt
python -m genhup
```

Patakbuhin ito sa loob ng `python/` folder, o i-double-click ang `GenHup.bat`
sa root ng repo.

## Ano ang kaya

- 4 na tab: Feedback, Maintenance, Update, Online status
- Short / Long, tono (Chill / Hype / Pro), at Taglish / Tagalog / English —
  agad nagbabago ang post kapag pinalitan mo ang alinman sa mga ito
- Mentions na laging kasama sa post
- Photo mula sa file picker **o paste mula sa clipboard** (screenshot ng
  feedback, i-Ctrl+C lang tapos pindutin ang I-paste)
- Poster na 1080 × 1350, nase-save bilang PNG
- Contact footer at API key na naaalala sa susunod mong pagbukas
- AI mode (optional) na may fallback sa offline engine

## Mga file

```
genhup/templates.py   nagbabasa ng data/templates.json
genhup/generator.py   slot picking, anti-repeat, footer, hashtags
genhup/ai.py          optional Claude path (stdlib lang, walang requests)
genhup/poster.py      Pillow poster composer
genhup/settings.py    naaalalang settings
genhup/app.py         Tkinter UI
tests/                python -m unittest discover -s tests
```

## Saan naka-save ang settings

`%APPDATA%\GenHup\settings.json` (Windows). Nandito rin ang API key mo kapag
naglagay ka — wala ito sa repo at hindi napupunta sa git.

## Tandaan sa poster

Inaalis ang emoji sa teksto ng poster dahil kahon lang ang nilalabas ng mga
desktop font para dito. Ang caption na kinokopya mo para sa Facebook ay buo pa
rin ang emoji.

## Tests

```powershell
cd python
python -m unittest discover -s tests
```
