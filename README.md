# GenHup

Isang maliit na app na tumatakbo **lokal sa PC mo** para gumawa ng mga ready-to-post
caption: client feedback, maintenance announcement, update announcement, at
"online na ako" status — short o long, Taglish / Tagalog / English — kasama ang
photo mula sa sarili mong files at ang contact / resellership footer mo.

Walang iinstall. Walang account. Walang internet na kailangan (maliban kung
bubuksan mo ang AI mode).

## Dalawang bersyon, iisang utak

| | Paano buksan | Kailan gamitin |
|---|---|---|
| **Web** (`index.html`) | I-double-click, o buksan ang [live link](https://sengarcia32-ux.github.io/genhup/) | Mabilis, kahit sa phone, walang iinstall |
| **Desktop .exe** | [I-download ang GenHup.exe](https://github.com/sengarcia32-ux/genhup/releases/latest) at i-double-click | Walang kahit anong iinstall — kahit walang Python ang PC |
| **Desktop (source)** | `python -m genhup`, o i-double-click ang `GenHup.bat` | Kung gusto mong baguhin ang code |

Pareho silang bumabasa ng iisang `data/templates.json`, kaya ang linyang
idadagdag mo doon ay lalabas sa dalawa. Tingnan ang [python/README.md](python/README.md)
para sa desktop version.

![type](https://img.shields.io/badge/runs-offline-22c55e) ![deps](https://img.shields.io/badge/dependencies-none-blue)

---

## Paano gamitin

1. I-download o i-clone ang folder na ito.
2. I-double-click ang **`index.html`**. Bubukas ito sa browser mo.
3. Pumili ng tab: **Feedback**, **Maintenance**, **Update**, o **Online**.
4. Punan ang mga detalye, pindutin ang **⚡ Generate**.
5. **📋 Copy caption** → i-paste sa Facebook, at **⬇️ Download PNG** kung gusto mo ng poster.

Hindi magugustuhan ang unang labas? Pindutin lang ang **🎲 Iba naman** — bagong
kombinasyon kada pindot. (Shortcut: `Ctrl + Enter`.)

Kapag pinalitan mo ang **lengguwahe, tono, haba o tab**, agad na nagbabago ang
post na nasa screen — hindi mo na kailangang pindutin ulit ang Generate. Dalawang
beses lang ito hindi awtomatiko: kapag ikaw mismo ang nag-edit ng caption (hindi
binubura ang sinulat mo) at kapag naka-on ang AI mode (may bayad kada generate,
kaya ikaw ang magpapasya).

> Kung mas gusto mo itong buksan bilang website (para magamit din sa phone sa
> parehong WiFi), patakbuhin ito sa loob ng folder:
>
> ```powershell
> python -m http.server 8123
> ```
>
> tapos buksan ang `http://localhost:8123`.

---

## Ano ang kaya nito

| | |
|---|---|
| **4 na post type** | Feedback / testimonial, maintenance notice, update announcement, online status |
| **Short at long** | Short = 2–3 linya. Long = 5–7 linya na may hook, detalye, urgency at CTA |
| **3 lengguwahe** | Taglish (default), Tagalog, English |
| **3 tono** | Chill, Hype 🔥, Pro (walang emoji) |
| **Mentions** | Isulat ang mga pangalan na pinaghiwalay ng comma — `ate jen, kuya mark` → `@Ate Jen at @Kuya Mark`, at laging kasama sa post |
| **Photo** | Pumili o i-drag mula sa PC mo. Binabasa lokal — hindi ito umaakyat kahit saan |
| **Poster** | 1080 × 1350 PNG. Pwedeng headline lang (kita ang photo), buong caption, o photo lang |
| **Footer** | Contact, resellership, payment, open hours — isang beses mo lang itatype, naaalala na |
| **Hashtags** | Awtomatiko bawat post type, pwedeng patayin |

Lahat ng setting (brand name, contact, tono, lengguwahe, API key) ay naka-save sa
browser ng PC na ito lang.

---

## Ang .exe

Nasa [Releases](https://github.com/sengarcia32-ux/genhup/releases/latest) ang
`GenHup.exe` — isang file, ~19 MB, walang installer at walang Python na
kailangan. I-download, i-double-click, ayun na.

- Pwede mo itong kopyahin sa USB o ipadala sa ibang Windows PC.
- Mga 2–3 segundo ang unang pagbukas; nag-aalis muna ito ng sarili sa temporary
  folder bago lumabas ang window.
- Baka magreklamo muna ang Windows SmartScreen o antivirus kapag bagong
  download: karaniwan ito sa mga .exe na walang bayad na code-signing
  certificate. **More info → Run anyway**, o i-build mo mismo:
  `python tools/build_exe.py`.
- Nasa `%APPDATA%\GenHup\settings.json` pa rin ang settings mo, hindi sa loob
  ng .exe, kaya hindi mawawala kapag pinalitan mo ng bagong bersyon.

## AI mode (optional)

Default ay **offline templates**: malaking bank ng mga linya na hinahalo kada
generate, at may memory para hindi agad maulit ang kalalabas pa lang. Libre,
instant, walang internet.

Kung gusto mo ng tunay na bagong sulat kada pindot:

1. Buksan ang **AI mode** na drawer.
2. Ilagay ang Claude API key mo (mula sa [console.anthropic.com](https://console.anthropic.com)).
3. I-check ang **Gamitin ang AI kapag nag-generate**.

Mahalaga:

- May **bayad** kada generate, ayon sa presyo ng Anthropic API.
- Ang key ay nasa `localStorage` ng browser na ito lang, at sa
  `api.anthropic.com` lang ipinapadala. Huwag gamitin ang AI mode sa PC na
  hindi sa iyo.
- Kapag may mali — walang internet, maling key, rate limit — awtomatikong
  babalik sa offline engine, kaya laging may lalabas na post.
- Ang footer at hashtags ay hindi kailanman ipinapasa sa AI: lokal na ikinakabit
  para hindi mabago ang contact details mo.

---

## Mga file

```
data/templates.json     ANG TEMPLATE BANK — dito ka magdagdag ng sariling linya
tools/build_templates.py  ginagawang assets/js/templates.js ang JSON sa itaas

index.html              ang buong web UI
assets/css/styles.css   itsura, light at dark
assets/js/templates.js  generated mula sa JSON — huwag i-edit nang direkta
assets/js/generator.js  slot picking, anti-repeat, footer, hashtags
assets/js/ai.js         optional Claude path, may fallback
assets/js/poster.js     canvas poster composer
assets/js/app.js        UI wiring at localStorage

python/genhup/          ang desktop app (Tkinter + Pillow)
python/tests/           python -m unittest discover -s tests
GenHup.bat              double-click para buksan ang desktop app
tools/build_exe.py      gumagawa ng dist/GenHup.exe (PyInstaller)
tools/make_icon.py      gumagawa ng assets/genhup.ico

tests/                  node --test
docs/superpowers/       design at implementation plan
```

### Pagdagdag ng sarili mong linya

Buksan ang **`data/templates.json`** — ito ang iisang pinagmumulan ng dalawang
app. Bawat post type at lengguwahe ay may `pools`; dagdagan mo lang ng string
ang alinmang pool:

```json
"hook": [
  "Another happy customer today! 🥰",
  "Dagdag mo dito ang sarili mong style. ✨"
]
```

Pagkatapos, patakbuhin ito para masundan ng web version:

```powershell
python tools/build_templates.py
```

Gumagana agad ang desktop app sa bagong linya — diretso itong nagbabasa ng JSON.

Ang mga `{brand}`, `{item}`, `{client}`, `{mentions}`, `{window}`, `{reason}`,
`{whatsnew}`, `{hours}` at `{slots}` ay pinapalitan ng nilagay mo sa form.
Kapag walang laman ang isang field, buong linya ang nilalaktawan — kaya hindi
lumalabas ang mga pangit na kalahating pangungusap.

---

## Tests

```powershell
npm test
```

```powershell
cd python; python -m unittest discover -s tests
```

(walang dependency na kailangan ang JS tests; Pillow lang ang sa Python)

---

## Privacy

- Ang photo ay binabasa gamit ang `FileReader` at hindi umaalis sa PC mo.
- Walang analytics, walang tracking, walang server.
- Tanging ang AI mode ang may padalang data palabas, at ikaw ang nagbubukas nito.

---

## Kapag nag-update ka ng code

Ang mga asset link sa `index.html` ay may `?v=1.1.0`. Kapag nagbago ka ng CSS o
JS at naka-publish ito sa GitHub Pages, taasan mo ang numerong iyon (hal.
`?v=1.1.1`) para hindi luma ang nakikita ng browser ng mga nagbubukas nito.
Hindi ito kailangan kung lokal mo lang binubuksan ang `index.html`.
