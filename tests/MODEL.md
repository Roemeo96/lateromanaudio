# Arbeitspaket 4 – Abschlussbericht

GLB 27 088 540 → 6 141 348 Bytes, HDR 1 887 560 → 925 957 Bytes. Zusammen 28 976 100 → 7 067 305 Bytes (−75,6 %), zusätzliche Decoder 0 Bytes. Lokales HTTP transferSize für beide Dateien einschließlich Overhead 28 764 813 → 6 967 804 Bytes. Unverändert wurden beim Scrollen auch der Viewer (287 916 Bytes) und zwei Galeriebilder (84 896 und 46 530 Bytes) geladen.

Je drei neue Browserkontexte, 1440×900, ohne Drosselung. Zeit vom Scrollen bis zum load-Ereignis 3721 / 3407 / 3439 ms gegenüber 2671 / 2783 / 2597 ms. Median −22,3 %. Nach drei weiteren Frames 4155 → 3384 ms im Median. Keine Prognose für Mobilgeräte.

Alle sieben Kameras, 35 Materialnamen und sämtliche Alpha-Werte stimmten überein. RGB-Abweichung auf sichtbaren Pixeln, Mittelwert und 99. Perzentil in Stufen von 255.

| Ansicht | MAE | p99 |
|---|---:|---:|
| Perspektive und Reset | 0,805 | 3 |
| Controls | 0,679 | 3 |
| Connections | 0,546 | 3 |
| Beschriftung | 2,687 | 10 |
| LEDs | 2,899 | 10 |
| Oberfläche | 2,581 | 13 |

Bei 30° keine auffällige Verschlechterung. Bei 12° wirkt die feine Körnung deutlich weicher. Schrift, Schalterkanten und LEDs bleiben erkennbar. Die Vergleiche prüfen das Gesamtrendering, keine isolierte Messung jedes einzelnen Materials.

npm run qa bestand vor und nach der letzten Optimierung mit je 19 Node- und 32 Browser-Tests einschließlich Lazy Loading, Kamerawechseln und WebGL-Ersatzbild. Der erste Lauf startete beim wiedergefundenen Zwischenstand von 7 917 412 Bytes. Für den ursprünglichen Export wurden die HTTP- und WebGL-Vergleiche separat durchgeführt. Budgets in Bytes für GLB / HDR / Gesamtbuild jetzt 6 250 000 / 950 000 / 9 200 000.

## Reproduce the WebGL comparison

Windows PowerShell, Node 24.19.0, ImageMagick 7.1.2-38 Q16-HDRI with WebP, Playwright 1.66.1 Chromium with SwiftShader. Use a fresh temporary directory. The converter checks the SHA-256 of both originals.

```powershell
npm run qa
$d = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
New-Item -ItemType Directory $d
git archive --format=zip -o "$d/input.zip" e34ccff public/models/weltgeist.glb public/models/environments/forest.hdr
Expand-Archive "$d/input.zip" "$d/input"
Copy-Item "$d/input/public/models/weltgeist.glb","$d/input/public/models/environments/forest.hdr" $d
node scripts/optimize-model.mjs "$d" "$d/out" --variants
Copy-Item dist "$d/http-original" -Recurse
Copy-Item "$d/weltgeist.glb" "$d/http-original/models"
Copy-Item "$d/forest.hdr" "$d/http-original/models/environments"
$env:MODEL_BUILD = "$d/http-original"
node tests/render-model.mjs "$d/before"
$env:MODEL_BUILD = "dist"
node tests/render-model.mjs "$d/after"
node tests/compare-model.mjs "$d/before" "$d/after"
```

Open after/comparison.html and hover to compare. For HTTP timings run node tests/render-model.mjs OUTPUT without overrides on each production build. Three fresh pages, scroll to load event, then three animation frames. Local transferSize includes HTTP overhead. The optional comparison checks camera coordinates, material names, alpha and absolute RGB differences over nontransparent pixels. Same-machine empirical thresholds, with separate allowances for approved softening at maximum zoom. Inspect specular highlights manually.

Compare the generated files in out with the active files using Get-FileHash. To render a variant run e.g. `node tests/render-model.mjs "$d/small" "$d/out/small.glb" "$d/forest.hdr"` then `node tests/compare-model.mjs "$d/before" "$d/small"`. Overrides use request interception and are for images only. Rejected variants can exceed thresholds and return a nonzero exit code.

## Befund am Blender-Export e34ccff

| Bild und Material | PNG 8 Bit, Bytes | WebP VP8L, Bytes |
|---|---:|---:|
| know_aluminium_normal, Knob_aluminium | 1024² RGBA 551 319 | 1024² 258 230 |
| knob_ribs_normal, Knob_Cream_Ribbed | 1024² RGBA 378 872 | 1024² 230 132 |
| Weltgeist_Normal_Baked, Material_1 und Enclosure_Black | 4096² RGB 21 875 673 | 2048² 3 067 362 |
| Weltgeist_BaseColor_Baked, Material_1 | 4096² RGB 334 246 | 4096² 42 108 |

Die Normalen des Gehäuses (1590BB2, zweiter UV-Satz) bestimmen das Streiflicht auf Deckel und Seiten. 16,78 Mio. Texel mit feiner, unregelmäßiger Körnung und 164 649 unterschiedlichen RGB-Werten lassen sich wesentlich schlechter verdichten als die gleich große Farbkarte mit 799 Farben. Die Beschriftung liegt in der Farbkarte. Beide RGBA-Bilder sind vollständig deckend. Die Materialparameter einschließlich Transmission, Specular und IOR bleiben erhalten.

ImageMagick WebP Methode 5, quality 100 mit Vergleich der dekodierten RGBA-Bytes für die drei unverkleinerten Bilder. Nur die Gehäusenormalen werden ohne Gammakorrektur kanalweise per Boxfilter halbiert und mit quality 75 nahezu verlustfrei kodiert. Gegenüber 4K spart diese Karte rechnerisch 48 MiB bei RGBA8 bzw. 64 MiB mit vollständigen Mipmaps. Kein gemessener GPU-Spitzenwert.

| Variante | GLB in Bytes | MAE Perspektive / LED-Ausschnitt |
|---|---:|---:|
| full 4096 Q100 | 22 883 200 | nur Größe |
| medium 3072 Q75 Triangle | 9 158 996 | 1,077 / 1,868 |
| small 1024 Q100 | 4 196 048 | 1,199 / 4,820 |
| exact2k 2048 Q100 | 7 917 412 | 0,036 / 2,712 |
| exact2k mit 720er HDR | 7 917 412 | 0,804 / 2,895 |
| aktiv 2048 Q75 mit 720er HDR | 6 141 348 | 0,805 / 2,899 |

Ohne Zusatz jeweils Original-HDR. Das 512×256-RGBE (479 448 Bytes, exact2k) erhöhte die Perspektivabweichung auf 0,910. Daher 720×360 statt 1024×512 mit derselben Ausrichtung und Belichtung. Die Reflexe weichen leicht ab. Referenz ist der bisherige Viewer, ein unabhängiges Blender-Rendering lag für diesen Vergleich nicht vor.

39 Meshes, 101 Primitives, 126 515 Vertices je Primitive aufsummiert, 459 996 Indices, 153 332 Dreiecke. Identische Daten und Accessor-Metadaten gemeinsam nutzen reduziert 270 Accessors auf 121 und 3 874 884 auf 2 498 228 Bytes. Zwei Texturverweise auf dasselbe Normalenbild wurden zusammengeführt. Keine Vereinfachung oder Quantisierung.

Neu erforderlich ist nur EXT_texture_webp. Der Browser dekodiert WebP direkt. Ohne WebP bleibt das vorhandene Ersatzbild. Die ursprünglichen KHR_materials_transmission, KHR_materials_specular und KHR_materials_ior bleiben aktiv. Lokale Three.js-Vergleichsgrößen vor HTTP-Kompression in examples/jsm/libs sind 32 392 Bytes für Meshopt, 250 876 für Draco-WASM samt Wrapper und 584 862 für Basis/KTX2 samt Transcoder. Meshopt benötigt Konfiguration, Draco und KTX2 verweisen hier standardmäßig auf gstatic. Diese Alternativen wurden anhand der Integration bewertet, ohne eigene Decoder-Laufzeitmessung. KTX2 könnte GPU-Speicher sparen, erfordert aber zusätzliche Tests der Normalen auf verschiedenen GPUs. Kein externer Abruf, kein neuer Worker oder WASM-Code im gewählten Pfad. Keine CSP im lokalen HTML gefunden, produktive HTTP-Header wurden nicht geprüft.
