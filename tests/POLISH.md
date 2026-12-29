# Editorial und Design – Late Roman Audio

## Texte

| Bisher | Jetzt | Grund |
| --- | --- | --- |
| Dig in. Open the filter. Let the note fade. Hear it close. | The Dynamics You Lost After Compression – Reborn as Control | Die ursprüngliche Headline wurde auf Wunsch wiederhergestellt. Der Absatz darunter erklärt den Abgriff vor dem Kompressor. |
| Why Weltgeist? | What can you control? | Die Überschrift benennt die Frage, die die Beispiele beantworten. |
| Dynamic Flanger Rate | Flanger rate | Die Beschreibung erklärt, wie der Anschlag die Geschwindigkeit verändert. |
| Buy | Price | Der Link führt im Coming-soon-Zustand zum Preis. |

„One input. Two expression outputs.“ bleibt erhalten. Der Text zu Explore the Pedal erläutert die getrennte Invertierung anhand von Filter und Delay. Die Demo-Texte, Reglerhilfen und Audiohinweise sind kürzer. Im Manual steht der Kompatibilitätshinweis vor dem Anschluss mit TRS-Kabel. Beide Ratgeber behalten die technischen Hinweise und ihre internen Links. Im Datenschutztext wurde nur die Formulierung zu Live Audio geglättet. Das Impressum bleibt unverändert. Beide rechtlichen Seiten enthalten noch Platzhalter für Straße, Hausnummer, PLZ und Ort.

## Gestaltung und Bedienung

- Die Landingpage zentriert Abschnittsüberschriften und kurze Claims. Längere Erklärungen in der Einführung und beim Modell beginnen links. Die gemeinsame maximale Lesebreite von 42rem gilt auch für Ratgeber und Rechtstexte. Technische Listen und Akkordeons bleiben linksbündig.
- Die drei normalen Links unter Technical Details stehen mittig mit 1,5rem Spaltenabstand. Sie dürfen umbrechen und stehen bis einschließlich 650px untereinander. Ziele und Linksemantik bleiben erhalten.
- Gemeinsame Unterstreichungsfarbe und ein Abstand von 0,2em verbinden Ratgeber, Manual und Rechtstexte. Farbwechsel in Kopf- und Fußnavigation dauern 180ms. Die kantigen Bedienelemente, runden Potis, LEDs und Positionsanzeigen, der A6-Blattschatten und das zentrierte Manualcover bleiben erhalten. Die Wortmarke auf dem Produktfoto folgt weiterhin der Bildkomposition.
- Ein 44 × 44px großer Button außerhalb des mobilen Menüs bedient beide Partikelflächen. Die SVG-Strichstärke entspricht dem Warenkorb. Pausebalken und Dreieck zeigen die mögliche Aktion. Der Name „Pause particles“ bleibt stabil, aria-pressed meldet die Pause, der native Tooltip wechselt auf „Resume particles“. Bei reduzierter Bewegung ist der Button ausgeblendet. Die manuelle Pause gilt für die geöffnete Seite, auch bei späterer Initialisierung und beim Wechsel der Systemeinstellung.
- Bis 350px gibt die Navigation bei regulärer Bewegung seitlich etwas Platz frei. Bei 320px bleiben Wortmarke und beide Tasten in einer Zeile.

## Bildvergleich

Vor und nach der Bearbeitung wurden die Ausschnitte mit gleicher Playwright-Konfiguration verglichen. Die Toleranz von 0,002 blieb unverändert. Die visuellen Tests laufen mit reduzierter Bewegung. Das neue Symbol wurde zusätzlich bei regulärer Bewegung geprüft.

| Referenzen in tests/browser/references | Entscheidung |
| --- | --- |
| landing-320, landing-390, landing-1024, landing-1440 | Aktualisiert wegen neuem Einführungstext und Umbruch, auf Desktop zusätzlich „Price“. Das Foto blieb unverändert. |
| controls-320, controls-768, controls-1440 | Aktualisiert nach Vergleich der Differenzbilder und Messung der relativen Positionen. Der Textfluss verschiebt die Oberkante des Ausschnitts auf andere Bruchteile eines Pixels. Die Rasterung an Beschriftungen, Reglern und Schalter ändert sich. Gruppenhöhe und interne Positionen bleiben gleich. |
| landing-768, controls-390, controls-1024 | Unverändert. |

Die Reglergruppe war bei 320, 390 und 768px jeweils 306px hoch, bei 1024px 184px und bei 1440px 196px. Die erste Reglerreihe begann jeweils 46px unter der Oberkante, die zweite, sofern vorhanden, bei 168px.

## Prüfung

Chromium zeigte auf allen sechs Seiten bei 320, 390 und 1440px keinen horizontalen Überlauf. Bei emuliertem Druckmedium passte der Inhalt auf alle vier A6-Seiten. Mobilprüfungen liefen in der Browseremulation. Es gab keinen neuen Test mit einem physischen Mobilgerät oder Screenreader.

Vorher bestand npm run qa mit 25 Node- und 63 Browsertests. Beim ersten Vergleich nach den Änderungen schlugen fünf visuelle Fälle und der bisherige Selektor für den TRS-Hinweis fehl. Der angepasste Test prüft den Kompatibilitätslink und die unmittelbar folgende TRS-Anweisung. Ein zusätzlicher Touch-Test prüft die globale Pause bei geschlossenem Menü, Scrollen, dynamischem Reduced Motion und späterem Start des zweiten Canvas. Der Desktoptest bedient den Schalter per Leertaste.

Der Abschlusslauf von npm run qa bestand mit 25 Node- und 64 Browsertests (89/89), einschließlich Accessibility, SEO/GEO, Sicherheit, Checkout-Mocks, Simulation, Viewer und aller zehn Bildvergleiche. Alle sechs HTML-Seiten wurden gebaut. Der Build umfasst 8.948.703 von 9.150.000 Bytes. CSS belegt 63.806 von 64.000 Bytes und komprimiert 15.335 von 16.000 Bytes. Alle Budgets sind unverändert. Die Vite-Warnung zu großen JavaScript-Chunks bleibt bestehen.
