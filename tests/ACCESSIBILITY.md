# Arbeitspaket 7 · Barrierefreie Bedienung

Stand 28.12.2026. Geprüft wurde der lokal erzeugte Produktionsbuild nach WCAG 2.2 A und AA. Die Ergebnisse sind eine Stichprobe der Bedienabläufe. Sie belegen keine vollständige Konformität.

## Baseline und Wiederholung

Vor den Website-Änderungen bestanden 23 Node- und 42 Playwright-Tests. Für den Vergleich lief axe-core 4.14.1 in Chromium bei 1280 × 960 und 320 × 240 CSS-Pixeln mit reduzierter Bewegung. Erfasst wurden die Tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` und `wcag22aa`. Die Zahlen zählen bestätigte axe-Verstöße je Breite. Manuell zu prüfende Meldungen sind darin nicht enthalten.

| Generierte Seite | Vorher breit / schmal | Nachher breit / schmal | Skip-Link und Reflow nachher |
|---|---|---|---|
| index.html | 1 / 1 | 0 / 0 | bestanden |
| imprint.html | 1 / 1 | 0 / 0 | bestanden |
| privacy.html | 1 / 1 | 0 / 0 | bestanden |
| weltgeist-manual.html | 1 / 1 | 0 / 0 | bestanden |
| expression-pedal-compatibility.html | 1 / 1 | 0 / 0 | bestanden |
| what-is-an-expression-pedal.html | 1 / 1 | 0 / 0 | bestanden |

Alle zwölf Treffer betrafen dieselbe Komponente. Der sichtbare Markenname „Late Roman Avdio“ war im Namen „Late Roman Audio – Home“ abweichend geschrieben. Die übrigen Befunde stammen aus Bedienversuchen, Geometriemessungen und Quellprüfung. Die Einstufung beschreibt die Auswirkung im Projekt. Hinweise auf Risiken und Vorsorgemaßnahmen sind keine bestätigten WCAG-Verstöße.

## Befunde und Korrekturen

| Komponente und Quelle | Kriterium und Priorität | Reproduktion und Ergebnis |
|---|---|---|
| Home-Link, `templates/partials/header.html`, `src/i18n/en.js` | 2.5.3 A · mittel | Schriftzug und zugänglichen Namen vergleichen. Der Name beginnt jetzt mit dem sichtbaren Wortlaut. |
| Menü und Sprungziele, `src/mobile-menu.js`, `templates/index.html`, `src/styles/base.css` | 2.4.3 A, 2.4.11 AA · hoch | Bei 320 × 240 Menü öffnen und Demos mit Enter wählen. Vorher blieb BODY aktiv, bei Tab hinter dem letzten Menüpunkt blieb die Navigation offen. Jetzt erhält das Ziel ohne zusätzlichen Tabstopp Fokus. Beim Verlassen schließt das Menü. Escape führt zum Schalter zurück. |
| Partikel, `src/main.js`, `src/section-particles.js`, `src/styles/particles.css` | 2.2.2 A · hoch | Ohne Bewegungsreduktion länger als fünf Sekunden im Intro oder Simulationsbereich bleiben. Die automatisch laufende Dekoration hatte keine Pause. Beide Schalter bedienen denselben Zustand und melden ihn mit aria-pressed. |
| Signalverlauf, `src/dynamics-transition.js` | 2.2.2 A · mittel, Vorsorge | Bei laufendem Signal auf reduzierte Bewegung wechseln. Die Einstellung wurde zuvor beim Zeichnen ignoriert. Nun erscheinen aktuelle Eingangs- und Ausgangspegel ohne wandernde Historie oder Scrollfreigabe. Die nutzergesteuerte Signalantwort bleibt sichtbar. |
| Kontraste, `src/styles/base.css`, `demo.css`, `simulation.css`, `pedal-showcase.css` im selben Ordner | 1.4.3 und 1.4.11 AA · hoch | Papierstruktur unter kleinen Texten ausmessen, inaktive Striche und Reglerkonturen mit dem Hintergrund vergleichen. Werte siehe unten. |
| Drehregler, `src/pedal-simulation.js`, `templates/index.html` | 2.5.7 AA · hoch | Mit einem Finger ohne Ziehen einen Schritt ändern. Vorher war das nur per Tastatur möglich. Oben oder unten tippen schaltet beim Loslassen einen nativen Schritt weiter oder zurück. Vertikales Ziehen bleibt möglich. |
| Eingabe, Meter und Visualisierung, `templates/index.html`, `src/pedal-simulation.js` | 1.1.1 A, 4.1.2 A, 4.1.3 AA · mittel, Ansagerisiko | Regler bewegen, Live Audio wählen und die Rollen prüfen. Native output-Elemente konnten Werte zusätzlich als Status melden. Redundante Anzeigen sind ausgeblendet für Hilfstechnik. Der Eingangsregler beschreibt die Skala 0–1, die vier Knöpfe zeigen und melden dieselbe Position auf 0–10. Das Meter liefert Prozent und Werttext auf 0–5. Die Werte im Definitionsverzeichnis bleiben ohne Live-Region lesbar. |
| 3D, `src/i18n/en.js`, `templates/index.html`, `src/styles/model-viewer.css` | 1.1.1 A, 2.1.1 A, 2.4.7 AA · mittel, Vorsorge | Aus Perspective rückwärts ins Modell tabben. Der sichtbare Hinweis nannte nur Zeigergesten. Modellbeschreibung, Pfeiltastenhinweis und äußerer Fokusrahmen ergänzt. |
| Demos, `src/demo-carousel.js`, `templates/partials/demo-carousel.html` | 2.4.3 A, 4.1.3 AA · mittel | Bis zum Ende weiterblättern. Deaktivieren des fokussierten Pfeils konnte den Fokus verlieren. Nun übernimmt das ausgewählte Vorschaubild. Je Auswahlgruppe ein Tabstopp statt acht. Pfeile, Pos1 und Ende wechseln die Auswahl. Inaktive Inhalte bleiben inert. Eine kurze Statusmeldung ersetzt die komplette Live-Beschriftung. |
| Fotos, `src/purchase.js`, `templates/index.html` | 2.4.3 A, 4.1.3 AA · mittel | Foto öffnen, wechseln, schließen und erneut öffnen. Der Dialog konnte ein anderes Bild als die markierte Vorschau zeigen. Er startet nun mit der Auswahl und meldet Position und Alternativtext. Vertikales Wischen und Mehrfingerstart wechseln das Foto nicht. |
| Textvergrößerung, `src/styles/content.css`, `src/styles/base.css`, `src/styles/simulation.css` | 1.4.4 und 1.4.10 AA · hoch | Grundschrift auf 200 % setzen. Die Startseite maß bei 320 Pixeln 333 und bei 1024 Pixeln 1033 Pixel. Flexible Spalten und Umbrüche beseitigen den Überlauf. |
| Warenkorb, `templates/partials/landing-navigation.html`, `src/mobile-menu.js` | 2.4.3 A, 4.1.2 A · mittel, Vorsorge | Cart mobil mit Enter öffnen. Der ausgeblendete Auslöser verlor den Fokus. Der Menüschalter übernimmt bis zur SDK-Übernahme. Der Zähler ist als Beschreibung zugeordnet. |

## Kontraste und sichtbare Änderungen

Die Farbwerte wurden über sRGB-Komposition und relative Luminanz verglichen. Für die Textur wurde unter anderem der Bereich von `.pedal-origin` bei 320 Pixeln mit transparenter Schrift als Screenshot abgetastet. Der dunkle Messpunkt #dedbd1 dient als lokaler Belastungsfall, nicht als Mittelwert der Seite. Richtwerte sind 4,5 zu 1 für normalen Text, 3 zu 1 für großen Text und erforderliche grafische Merkmale.

| Vergleich | Vorher | Nachher |
|---|---|---|
| Primärtext #11110f auf #dedbd1 | 13,65 | 13,65 |
| Sekundärtext der Startseite auf #dedbd1 | #65655f · 4,23 | #60605a · 4,57 |
| Akzent der Startseite auf #dedbd1 | #a4339c · 4,29 | #9e3096 · 4,57 |
| Roter Ausgangswert auf #dedbd1 | 6,18 | 6,18 |
| Inaktive Demoindikatoren und Mengenrahmen auf #f4f1e6 | 28 % · 1,88 | 55 % · 4,03 |
| Reglerkontur am dunklen Verlauf #ccc6b7 | 40 % · 2,38 | 55 % · 3,57 |
| Eingabespur und Mikrofon-Icon auf #f4f1e6 | 45 % · 2,98 | 55 % · 4,03 |

Der aktive Demostrich bleibt schwarz und doppelt so dick. Die Signal- und Basislinien sind kräftiger. Die Fokusfarbe #a4339c erreicht am dunklen Papierpunkt 4,29 zu 1. Deaktivierte Tasten und rein dekorative Linien wurden getrennt bewertet. Die Mengensteuerung ist im veröffentlichten Zustand verborgen.

Hinzu kommen kurze Bedienhinweise, die Pausenschalter nur bei normaler Bewegung und eine ruhige Signalansicht bei reduzierter Bewegung. Bei maximal 480 Pixeln Höhe scrollt der Kopf mit und die wiederholte Kaufleiste entfällt. Der Produktbereich bleibt erreichbar. Keine Bildreferenz wurde geändert. Die bestehenden zehn Screenshots bestanden mit unveränderter Toleranz.

## Browser- und Regressionsergebnisse

- `npm run qa` vor der Umsetzung 65/65, danach 78/78. Alle 23 Node-Tests und 55 Browserfälle bestanden. Davon sind 13 neue Fälle in `tests/browser/accessibility.spec.js`. Die Prüfung der laufenden Welle verwendet jetzt ausdrücklich normale Bewegung. Im Zwischenlauf erwartete sie unter der globalen Vorgabe reduce eine animierte Kurve. Alle bisherigen Assertions zur Welle bleiben erhalten.
- Die bestehenden Tests prüfen zusätzlich das tatsächliche Anhalten und Fortsetzen der Partikel, die Tastaturrotation und Touch-Auswahl im Viewer sowie den Wechsel zu reduce während einer Kamerafahrt. Intro, Parallax, Rahmenzeichnung, Galerie und CSS-Übergänge wurden auf Behandlung der Medienabfrage geprüft. Keine Veränderung an Signalberechnung, Kennlinien, 0,5-ms-Schritt, Initialwerten, Modell oder regulären Kamerazielen.
- Chromium prüfte alle Seiten bei 1280, 640 und 320 Pixeln sowie mit 200 % Grundschrift bei 320, 640, 1024 und 1280 Pixeln. In einem separaten temporären Edge-Profil wurde der echte Tab-Zoom von 100 auf 200 und 400 % gesetzt. Die sichtbaren Breiten betrugen 1256, 628 und 314 CSS-Pixel. Auf allen sechs Seiten entsprach die Dokumentbreite der sichtbaren Breite. Interner horizontaler Filmstreifen und verdeckte inaktive Slides sind beabsichtigt.
- Tab-Durchlauf der Startseite bei 320, 390, 1024 und 1440 Pixeln mit WebGL-Fallback. Der Mittelpunkt der fokussierten Elemente blieb im Trefferbereich. Skip-Link auf allen Seiten, Menü, Escape, Tab aus dem Menü, Abschnittswechsel, native Dialogöffnung und Fokusrückgabe per Escape und Schließen geprüft. Kein unbeabsichtigter Tastatureinschluss beobachtet.
- Bei 320 Pixeln waren die Demoziele 35 × 44, Knöpfe 52 × 52, Invert 44 × 24 und die klickbaren Radio-Labels 84 × 24 bzw. 130 × 24 CSS-Pixel groß. Für 2.5.8 AA zählen 24 × 24 oder zulässige Ausnahmen wie ausreichender Abstand und eingebettete Textlinks. Die sichtbare Strichhöhe ist nicht die Trefferfläche. Touch wurde in Chromium emuliert.
- Zusätzliche axe-Stichproben mit offenem Menü, Dialog, geladenem Modell sowie geöffneten Details und lokal eingeblendeter Mengensteuerung ergaben keine Verstöße. SwiftShader lud das GLB. Perspective, Controls, Connections und Reset erreichten die erwarteten Winkel. Ohne WebGL erscheinen Foto und Status, die Ansichten sind deaktiviert. Anschlussinformationen, Reglertexte und Handbuch bleiben unabhängig zugänglich.
- Manual, simulierte Mikrofonfreigabe, Ablehnung, Rückkehr und Abbruch wurden überprüft. Die SVG-Grafik und das Canvas sind ergänzend. Die Beschreibung am Eingangsregler erläutert die Zuordnung zu Pedalstellung und Ausgang. Die freie Fläche bleibt optional.
- Der kontrollierte Snipcart-Mock prüft verzögertes Laden, genau eine Wiederholung und Statusrücknahme. Ein zweiter Mock simuliert den Timeout. Die isoliert eingeblendete Mengensteuerung wurde mit 1–5 geprüft, während Add to cart deaktiviert blieb. Keine echte Bestellung oder Zahlung.
- Größen in Byte nach dem Build. Gesamt 8.952.857 / 9.150.000, JS 1.157.512 / 1.200.000, CSS 63.159 / 64.000, HTML 93.481 / 100.000, Einstieg gzip 12.414 / 20.000, CSS gzip 15.210 / 16.000. Alle Einzelbudgets bestanden. axe-core ist ausschließlich eine Testabhängigkeit.

## Offene Prüfungen

**Screenreader.** Keine echten Sprachausgaben verifiziert. NVDA war an den geprüften Installationsorten nicht vorhanden. Windows Narrator ist als Systemdatei vorhanden, war über die Desktop-Anbindung nicht als steuerbare Anwendung verfügbar. VoiceOver und mobile Screenreader standen in dieser Windows-Sitzung nicht bereit. Accessibility Tree und ARIA-Prüfungen ersetzen keinen Hörtest. Mit NVDA und Firefox/Chrome, VoiceOver und Safari auf macOS/iOS sowie TalkBack und Chrome auf Android insbesondere Formularmodus, Wertansagen, Mikrofonfehler, Dialogrückkehr, Slidewechsel, Modellfokus und Statusmeldungen testen. Ebenso echte Touchgesten, Pinch-Zoom und Scrollen neben Reglern prüfen.

**Medien.** Die acht Demos sind Platzhalter. Für veröffentlichte Einträge in `src/i18n/en.js` unterstützen `scripts/generate-pages.mjs`, `templates/partials/demo-slide.html` und `demo-card.html` jetzt optional `captions` als englische WebVTT-URL, `transcript` als Link und `differences` als Beschreibung der hörbaren Unterschiede. Vor Veröffentlichung Inhalt, Synchronität, Bedienung und gegebenenfalls Audiodeskription nach 1.2.2, 1.2.3 und 1.2.5 prüfen. Es wurden keine fiktiven Medieninhalte erstellt.

**Arbeitspaket 8.** Mit echtem Snipcart im Testmodus Dialogname, Fokusübernahme, Hintergrundsperre, Escape und Rückgabe auch aus dem mobilen Menü prüfen. Mengenänderung, Entfernen, Summen, Währung und Fehleransagen mit Screenreader kontrollieren. Danach Adressfelder, Autovervollständigung, redundante Eingaben, Authentifizierung, eingebettete Zahlungsfelder, Fehlerkorrektur, Bestellübersicht, Zoom und mobile Bildschirmtastatur prüfen. Die lokale Prüfung endet vor der echten Checkout-Oberfläche.
