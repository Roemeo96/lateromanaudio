# Arbeitspaket 5 · Laufzeit und Laden

## Messaufbau

Windows, Node 24.19.0, Vite 8.4.1 Preview, Playwright 1.66.1 mit Chromium Headless Shell. Der Ausgangsbuild enthielt bereits die Änderungen bis einschließlich Arbeitspaket 4. Git HEAD allein entspricht diesem Stand nicht. Die lokale Kopie liegt unter `$env:TEMP/lra-ap5-before`, solange Windows sie aufbewahrt. Für künftige Vergleiche den jeweiligen Ausgangsbuild vor den Änderungen in ein neues Verzeichnis kopieren.

```powershell
npm run qa
$env:COMPARE_BUILD = Join-Path $env:TEMP ("baseline-" + [guid]::NewGuid())
Copy-Item dist $env:COMPARE_BUILD -Recurse
# Nach den Änderungen
npm run qa
$tools = Join-Path $env:TEMP "lra-ap5-lh"
npm install --prefix $tools lighthouse@12.8.2 --ignore-scripts --no-audit --no-fund
node tests/performance.mjs dist "$tools/node_modules/lighthouse/core/index.js"
```

Ohne COMPARE_BUILD nur den aktuellen Build messen. Ohne letzten Parameter entfällt Lighthouse. Ports 4299, 4300 und 9307 freihalten. Je drei kalte Kontexte pro Build und Gerät, abwechselnd alt und neu. Desktop 1440 × 900 DPR 1, mobil 390 × 844 DPR 2 mit Touch. CDP mit 3-facher CPU-Verlangsamung, 80 ms Latenz, 5 Mbit/s abwärts und 1 Mbit/s aufwärts. Bewegung aktiviert. Erste fünf Sekunden ab Navigation-Commit einschließlich laufender Animation, danach Mausbewegung und 120 Frames von 0 bis 600 CSS-Pixel und zurück. Die WebGL-Sektion liegt außerhalb dieses Laufs.

Die Arrays initial und work enthalten TaskDuration, ScriptDuration, LayoutDuration, RecalcStyleDuration in ms sowie LayoutCount. Skript und Layout sind Teil der Task-Zeit. Die Instrumentierung zählt getBoundingClientRect an section[id] und #demos, keine vollständige Browser-Layoutstatistik. firstCircle misst den ersten OffscreenCanvas-Arc-Aufruf als Näherung für Partikelstart. Framezeiten basieren auf requestAnimationFrame, nicht auf GPU-Zeit. transferSize enthält Browser-Schätzungen für Header. CLS ist hier die Summe unerwarteter Verschiebungen im kurzen Fenster. Keine Feldmessung von Core Web Vitals, INP oder Energieverbrauch.

## Ergebnisse

Mediane der drei Läufe je Konfiguration, Zeiten in ms. Die beiden Geräteprofile haben denselben initialen Ressourcenumfang. Modell, HDRI und Viewer fehlen erwartungsgemäß in den Startanfragen. In den [Rohdaten](performance-results.txt) steht Port 4299 für den Ausgangsbuild und 4300 für den finalen Build.

| Messgröße | Desktop vorher | Desktop nachher | Mobil vorher | Mobil nachher |
|---|---:|---:|---:|---:|
| Anfragen | 16 | 9 | 16 | 9 |
| transferSize in Bytes | 313 514 | 296 263 | 313 514 | 296 263 |
| FCP | 612 | 592 | 548 | 572 |
| LCP | 672 | 652 | 568 | 592 |
| CLS | 0 | 0 | 0 | 0 |
| Erster gezeichneter Partikel | 1 723 | 1 040 | 1 692 | 1 028 |
| Hauptthread im Startfenster | 1 100 | 1 134 | 1 101 | 1 066 |
| JS im Startfenster | 329 | 336 | 231 | 208 |
| Layout im Startfenster | 209 | 194 | 204 | 223 |
| Stile im Startfenster | 47 | 50 | 54 | 52 |
| Hauptthread beim Scrollen | 628 | 589 | 472 | 416 |
| JS beim Scrollen | 200 | 157 | 128 | 91 |
| Frame p50 beim Scrollen | 16,6 | 16,9 | 16,7 | 16,6 |
| Frame p95 beim Scrollen | 19,4 | 18,9 | 18,5 | 18,3 |
| Abschnittsabfragen beim Scrollen | 590 | 0 | 590 | 0 |

Der Transfer sank um 17 251 Bytes (5,5 %). Die frühere Partikeldarstellung bedeutet mehr aktive Animationszeit im festen Startfenster. Auf dem Desktop stieg die Task-Zeit darin um 34 ms. Beim Scrollen sank die JS-Zeit um 21,5 % bzw. 28,9 %. In beiden Builds gab es dabei keine Layoutdurchläufe. Das Einsparen der DOM-Abfragen behebt also keinen nachgewiesenen Layout-Thrashing-Fehler. Ein Long Task von 53 ms beim mobilen Start im Ausgangsbuild, sonst keiner im gepaarten CDP-Lauf. Die kleinen Unterschiede bei FCP, LCP und Frames sind bei drei Stichproben kein belastbarer allgemeiner Geschwindigkeitsgewinn.

Separater Test ohne Drosselung, Standardfenster 1280 × 720, jeweils ein erneuter Aufruf im selben Browserkontext. Die Landingpage lud in dieser Konfiguration ein zusätzliches Bild (38 518 Bytes mit Headern). Erstbesuch 352 032 → 334 781 Bytes, Wiederholung 5 100 → 3 000 Bytes. Impressum 56 180, Datenschutz 60 041 und Handbuch 57 898 Bytes, jeweils vier Anfragen beim Erstaufruf und 1 200 Bytes beim erneuten Besuch. Alle drei Unterseiten blieben unverändert und laden weder Partikel- noch Viewer-JavaScript. Das lokale Revalidierungsverhalten von Vite lässt sich nicht auf den CDN-Cache übertragen.

Lighthouse 12.8.2 lief separat im mobilen Standardprofil mit eigener simulierter Drosselung. Die LH-Zeilen enthalten Score, FCP, LCP, TBT und CLS. Median vorher → nachher 99 → 99 Punkte, FCP 908 → 908 ms, LCP 2 109 → 2 110 ms, TBT 68 → 0 ms und CLS 0 → 0. Die TBT schwankte zwischen 0,5 und 73,4 ms bzw. 0 und 85 ms. Eine dauerhaft niedrigere Blockierzeit ist daraus nicht ableitbar.

## Entscheidungen

* **PERF-07.** Das Slim-Paket lud unter anderem Bilder, Links, andere Formen, Kollisionen und Klickinteraktionen. Jetzt werden Basic, Interaktivität, Repulse, quadratisches Easing und Wobble aus den bereits vorhandenen Paketen geladen. Die Kurve ease-out-quad bleibt erforderlich. Keine Änderungen an Dichte, 60-fps-Limit, Farbe, Opazität, Distanz, Geschwindigkeit oder Simulation. Die Simulation unterdrückt identische Ausgaben schon selbst. Ohne sichtbaren Container entfällt auch die Wobble-Schleife.
* Die Initialisierung bleibt im Idle-Zeitfenster. Tabwechsel und Reduced Motion werden vor dem Import und beim Start geprüft. Ein laufender Ladevorgang sperrt weitere Starts. Pausierte Canvas-Instanzen bleiben für einen flüssigen Wiedereinstieg erhalten, maximal eine je Abschnitt. Fehlerhafte Instanzen werden entfernt. Ein erneuter Versuch erfolgt beim nächsten Eintritt bzw. Sichtbarkeitswechsel. Ein dauerhaft nicht verfügbarer JS-Chunk kann einen Reload erfordern.
* Die zunächst getestete einzige Partikeldatei führte im gedrosselten Desktop-Lauf zu einem Long Task beim Canvas-Start. Der finale Build behält den dynamischen Import des Bewegungsplugins bei. Die übrigen Teile werden zusammen geladen. Keine statische Vorladung bei Reduced Motion. Der unveränderte Model Viewer (1 023 167 Bytes) bleibt hinter dem 250-px-Beobachter. Die Vite-Warnung bleibt sichtbar.
* **PERF-08.** Navigation misst Dokumentpositionen bei Layoutänderungen, inklusive der einzelnen Abschnitte, Header und Bildbereiche. Der erste ResizeObserver-Durchgang ersetzt die sofortige Messung. Beim Scrollen genügen der aktuelle Scrollwert und ein gebündeltes Update pro Frame. Die Parallaxe hatte bereits einen Cache. Sie beobachtet nun auch einzelne Größenänderungen und schreibt nur geänderte Offsets.
* **Bilder.** Das 64 472 Byte große Hero-WebP ist im HTML priorisiert und hat feste intrinsische Maße. 1440 bzw. 390 CSS-Pixel Breite entsprechen 1440 bzw. 780 Geräte-Pixeln. Bei 390 px und DPR 3 wären es 1170. Keine zusätzliche JPEG/WebP-Generation aus verlustbehafteten Quellen. Die 100-px-Galerievorschauen teilen die Quellen mit Hauptbild und Lightbox. Chromium lädt beide Fotos schon im ersten Fenster trotz nativem Lazy Loading. Separate Thumbnails könnten die zweite Vollauflösung (49 776 Bytes) verschieben, verursachen aber einen weiteren Abruf beim Wechsel. Kein belegter Vorteil ohne Verzögerung. Die übrigen Fotos bleiben lazy, die großen Abschnittsbilder asynchron dekodiert. Kein aktives Demo-Video oder redundanter Hero-Preload im Build.
* Ein lokaler Test mit ImageMagick 7.1.2-38 und WebP lossless Q100 reduzierte buried.png von 50 665 auf 48 082 Bytes bei null abweichenden Pixeln. Für 2 583 Bytes keine neue URL und keine Änderung der gemeinsam verwendeten Textur.

## Build und Regressionen

| Unkomprimierte Bytes | Vorher | Nachher |
|---|---:|---:|
| dist | 8 969 099 | 8 921 784 |
| JavaScript insgesamt | 1 203 128 | 1 155 813 |
| Einstieg | 33 144 | 33 740 |
| Partikel einschließlich aller Folgeimporte | 146 817 | 98 906 |
| CSS | 58 775 | 58 775 |
| HTML | 68 684 | 68 684 |

Der Einstieg wächst gzip-komprimiert von 11 724 auf 11 927 Bytes. 26 statt 33 Dateien. Die Budgets für Gesamtbuild und JS wurden gesenkt. Einzelwerte stehen in [README.md](README.md).

Vorher 19 Node- und 32 Browser-Tests, danach 19 und 36 bestanden. Alle zehn Referenzbilder blieben unverändert. Neu geprüft werden fehlgeschlagener Canvas-Transfer mit Wiederanlauf, aktive Navigation nach Größenänderungen, Parallaxe am Breakpoint sowie tatsächliche Partikelbewegung durch Pointer-Ereignisse und Pausen bei simuliertem Tabwechsel, Reduced Motion und Scrollen. Bestehende Tests prüfen Menü, Modell-Lazy-Loading, Kameras, Ersatzbild, Simulation und Audio.

## Auslieferung

Die GitHub-Pages-Action veröffentlicht dist ohne eigene Header-Konfiguration. Öffentliche Stichprobe über Cloudflare am bestehenden Produktionsstand, unabhängig vom lokalen Build. HEAD mit Accept-Encoding br, gzip. Ein Cache-Status beschreibt nur diese Anfrage am jeweiligen Standort.

| Ressource | Browser max-age | Cloudflare | Encoding |
|---|---:|---|---|
| / | 600 s | DYNAMIC | br |
| index-DImSunw7.js und index-CM2Oxp04.css | 14 400 s | MISS | gzip |
| buried.png und SOL_0014.webp | 14 400 s | REVALIDATED | keines |
| weltgeist.glb und forest.hdr | 600 s | DYNAMIC | gzip |

Keine externen Änderungen vorgenommen. Später nur für tatsächlich gehashte JS/CSS-Dateien lange Browser-TTL (z. B. ein Jahr und immutable) und eine eigene Edge-TTL erwägen. HTML kurz halten, alte Hash-Dateien beim Release berücksichtigen. Unversionierte Bilder und Modelle ohne immutable belassen. Vor längeren TTLs versionierte Dateinamen oder einen zuverlässigen Aktualisierungsprozess einführen. Für die öffentlichen Modellpfade Edge-Caching testweise explizit zulassen und mit mehreren GETs, Age, CF-Cache-Status, Range-Anfragen und tatsächlicher Übertragungsgröße überprüfen. Kompression für Text beibehalten, bei bereits komprimierten Bildern keinen zusätzlichen Gewinn voraussetzen. Siehe [Cache-Verhalten](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), [Browser- und Edge-TTL](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/) und [Kompression](https://developers.cloudflare.com/speed/optimization/content/compression/).
